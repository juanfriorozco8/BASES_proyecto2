const express = require('express');
const pool    = require('../db/pool');
const Cliente = require('../models/Cliente');
const { requireAuth, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/clientes  — gerente, vendedor, cajero
router.get('/', requireAuth, requireRole('gerente', 'vendedor', 'cajero'), async (req, res) => {
  try {
    // ORM: lista de clientes
    const clientes = await Cliente.findAll({ order: [['id', 'ASC']] });

    // SQL explícito para estadísticas de compras (consulta agregada)
    const stats = await pool.query(`
      SELECT c.id,
        COUNT(v.id)                                                          AS total_compras,
        COALESCE(SUM(v.total) FILTER (WHERE v.estado = 'completada'), 0)    AS monto_total
      FROM clientes c
      LEFT JOIN ventas v ON v.cliente_id = c.id
      GROUP BY c.id
    `);
    const statsMap = {};
    stats.rows.forEach(r => {
      statsMap[r.id] = {
        total_compras: parseInt(r.total_compras),
        monto_total:   parseFloat(r.monto_total),
      };
    });

    const data = clientes.map(c => ({
      ...c.toJSON(),
      total_compras: statsMap[c.id]?.total_compras || 0,
      monto_total:   statsMap[c.id]?.monto_total   || 0,
    }));
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

// GET /api/clientes/:id
router.get('/:id', requireAuth, requireRole('gerente', 'vendedor', 'cajero'), async (req, res) => {
  try {
    // ORM: buscar por PK
    const cliente = await Cliente.findByPk(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(cliente);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
});

// POST /api/clientes  — invoca SP sp_crear_cliente
router.post('/', requireAuth, requireRole('gerente', 'vendedor'), async (req, res) => {
  const { nombre, apellido, email, telefono, direccion } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Stored procedure: crea el cliente con validación
    const result = await client.query(
      'SELECT p_id, p_error FROM sp_crear_cliente($1, $2, $3, $4, $5)',
      [nombre, apellido, email || null, telefono || null, direccion || null]
    );
    const { p_id, p_error } = result.rows[0];

    if (p_error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: p_error });
    }

    await client.query('COMMIT');

    // ORM: devolver el registro recién creado
    const nuevo = await Cliente.findByPk(p_id);
    res.status(201).json(nuevo);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error al crear cliente' });
  } finally {
    client.release();
  }
});

// PUT /api/clientes/:id  — gerente y vendedor, via ORM
router.put('/:id', requireAuth, requireRole('gerente', 'vendedor'), async (req, res) => {
  const { nombre, apellido, email, telefono, direccion } = req.body;
  if (!nombre || !apellido) {
    return res.status(400).json({ error: 'Nombre y apellido son requeridos' });
  }
  try {
    // ORM: buscar y actualizar
    const cliente = await Cliente.findByPk(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
    await cliente.update({ nombre, apellido, email, telefono, direccion });
    res.json(cliente);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});

// DELETE /api/clientes/:id  — solo gerente, via ORM
router.delete('/:id', requireAuth, requireRole('gerente'), async (req, res) => {
  try {
    // ORM: buscar y eliminar
    const cliente = await Cliente.findByPk(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
    await cliente.destroy();
    res.json({ message: 'Cliente eliminado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar cliente. Puede tener ventas asociadas.' });
  }
});

module.exports = router;
