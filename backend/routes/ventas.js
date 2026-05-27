const express = require('express');
const pool    = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/ventas  — gerente, vendedor, cajero
router.get('/', requireAuth, requireRole('gerente', 'vendedor', 'cajero'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT v.id, v.fecha, v.total, v.estado,
             c.nombre || ' ' || c.apellido AS cliente,
             e.nombre || ' ' || e.apellido AS empleado,
             (SELECT COUNT(*) FROM detalle_ventas WHERE venta_id = v.id) AS items
      FROM ventas v
      LEFT JOIN clientes c  ON c.id = v.cliente_id
      JOIN empleados e      ON e.id = v.empleado_id
      ORDER BY v.fecha DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
});

// GET /api/ventas/:id  — detalle completo
router.get('/:id', requireAuth, requireRole('gerente', 'vendedor', 'cajero'), async (req, res) => {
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
    if (venta.rows.length === 0)
      return res.status(404).json({ error: 'Venta no encontrada' });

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

// POST /api/ventas  — invoca SP sp_registrar_venta
// Roles: gerente, vendedor, cajero
router.post('/', requireAuth, requireRole('gerente', 'vendedor', 'cajero'), async (req, res) => {
  const { cliente_id, items } = req.body;
  const empleado_id = req.session.user.id;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Se requiere al menos 1 item en la venta' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Llamada al stored procedure
    const result = await client.query(
      `SELECT p_venta_id, p_total, p_error
       FROM sp_registrar_venta($1, $2, $3::json)`,
      [
        cliente_id || null,
        empleado_id,
        JSON.stringify(items),
      ]
    );

    const { p_venta_id, p_total, p_error } = result.rows[0];

    if (p_error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: p_error });
    }

    await client.query('COMMIT');
    res.status(201).json({
      message:  'Venta registrada exitosamente',
      venta_id: p_venta_id,
      total:    parseFloat(p_total),
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('ROLLBACK ejecutado:', err.message);
    res.status(500).json({ error: err.message || 'Error al registrar venta' });
  } finally {
    client.release();
  }
});

// PUT /api/ventas/:id/anular  — invoca SP sp_anular_venta
// Roles: gerente y vendedor
router.put('/:id/anular', requireAuth, requireRole('gerente', 'vendedor'), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Llamada al stored procedure
    const result = await client.query(
      'SELECT p_ok, p_error FROM sp_anular_venta($1)',
      [req.params.id]
    );

    const { p_ok, p_error } = result.rows[0];

    if (!p_ok) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: p_error });
    }

    await client.query('COMMIT');
    res.json({ message: 'Venta anulada y stock restaurado' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('ROLLBACK ejecutado:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
