const express = require('express');
const pool    = require('../db/pool');
const { requireAuth } = require('../middleware/auth');
const router  = express.Router();

// GET /api/ventas - JOIN múltiples tablas
router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT v.id, v.fecha, v.total, v.estado,
             c.nombre || ' ' || c.apellido AS cliente,
             e.nombre || ' ' || e.apellido AS empleado,
             (SELECT COUNT(*) FROM detalle_ventas WHERE venta_id = v.id) AS items
      FROM ventas v
      LEFT JOIN clientes c ON c.id = v.cliente_id
      JOIN empleados e     ON e.id = v.empleado_id
      ORDER BY v.fecha DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
});

// GET /api/ventas/:id - detalle completo de una venta
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const venta = await pool.query(`
      SELECT v.*, 
             c.nombre || ' ' || c.apellido AS cliente,
             e.nombre || ' ' || e.apellido AS empleado
      FROM ventas v
      LEFT JOIN clientes c ON c.id = v.cliente_id
      JOIN empleados e     ON e.id = v.empleado_id
      WHERE v.id = $1
    `, [req.params.id]);
    if (venta.rows.length === 0) return res.status(404).json({ error: 'Venta no encontrada' });

    const detalle = await pool.query(`
      SELECT dv.id, dv.cantidad, dv.precio_unit, dv.subtotal,
             p.nombre AS producto
      FROM detalle_ventas dv
      JOIN productos p ON p.id = dv.producto_id
      WHERE dv.venta_id = $1
    `, [req.params.id]);

    res.json({ ...venta.rows[0], detalle: detalle.rows });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener venta' });
  }
});

// POST /api/ventas - TRANSACCIÓN EXPLÍCITA con ROLLBACK
router.post('/', requireAuth, async (req, res) => {
  const { cliente_id, items } = req.body;
  const empleado_id = req.session.user.id;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Se requiere al menos 1 item en la venta' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Validar stock y calcular total
    let total = 0;
    for (const item of items) {
      if (!item.producto_id || !item.cantidad || item.cantidad <= 0) {
        throw new Error(`Item inválido: producto_id y cantidad > 0 son requeridos`);
      }
      const prod = await client.query(
        'SELECT id, nombre, precio, stock FROM productos WHERE id = $1 FOR UPDATE',
        [item.producto_id]
      );
      if (prod.rows.length === 0) {
        throw new Error(`Producto ID ${item.producto_id} no existe`);
      }
      if (prod.rows[0].stock < item.cantidad) {
        throw new Error(`Stock insuficiente para "${prod.rows[0].nombre}": disponible ${prod.rows[0].stock}, solicitado ${item.cantidad}`);
      }
      item._precio = parseFloat(prod.rows[0].precio);
      total += item._precio * item.cantidad;
    }

    // Crear la venta
    const ventaResult = await client.query(`
      INSERT INTO ventas (cliente_id, empleado_id, total, estado)
      VALUES ($1, $2, $3, 'completada') RETURNING id
    `, [cliente_id || null, empleado_id, total.toFixed(2)]);
    const ventaId = ventaResult.rows[0].id;

    // Insertar detalle y descontar stock
    for (const item of items) {
      await client.query(`
        INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unit)
        VALUES ($1, $2, $3, $4)
      `, [ventaId, item.producto_id, item.cantidad, item._precio]);

      await client.query(`
        UPDATE productos SET stock = stock - $1 WHERE id = $2
      `, [item.cantidad, item.producto_id]);
    }

    await client.query('COMMIT');
    res.status(201).json({ message: 'Venta registrada exitosamente', venta_id: ventaId, total });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('ROLLBACK ejecutado:', err.message);
    res.status(400).json({ error: err.message || 'Error al registrar venta, se realizó ROLLBACK' });
  } finally {
    client.release();
  }
});

// PUT /api/ventas/:id/anular - anular venta y restaurar stock
router.put('/:id/anular', requireAuth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const venta = await client.query(
      "SELECT * FROM ventas WHERE id = $1 FOR UPDATE",
      [req.params.id]
    );
    if (venta.rows.length === 0) throw new Error('Venta no encontrada');
    if (venta.rows[0].estado === 'anulada') throw new Error('La venta ya está anulada');

    const detalle = await client.query(
      'SELECT * FROM detalle_ventas WHERE venta_id = $1',
      [req.params.id]
    );

    // Restaurar stock
    for (const item of detalle.rows) {
      await client.query(
        'UPDATE productos SET stock = stock + $1 WHERE id = $2',
        [item.cantidad, item.producto_id]
      );
    }

    await client.query(
      "UPDATE ventas SET estado = 'anulada' WHERE id = $1",
      [req.params.id]
    );

    await client.query('COMMIT');
    res.json({ message: 'Venta anulada y stock restaurado' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
