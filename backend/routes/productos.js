const express = require('express');
const pool    = require('../db/pool');
const { requireAuth } = require('../middleware/auth');
const router  = express.Router();

// GET /api/productos - con JOIN (categoria + proveedor)
router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.nombre, p.descripcion, p.precio, p.stock, p.stock_minimo,
             p.creado_en,
             c.id AS categoria_id, c.nombre AS categoria,
             pr.id AS proveedor_id, pr.nombre AS proveedor
      FROM productos p
      JOIN categorias c  ON c.id = p.categoria_id
      JOIN proveedores pr ON pr.id = p.proveedor_id
      ORDER BY p.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// GET /api/productos/stock-bajo - usa VIEW
router.get('/stock-bajo', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vista_stock_bajo ORDER BY stock ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener stock bajo' });
  }
});

// GET /api/productos/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.nombre AS categoria, pr.nombre AS proveedor
      FROM productos p
      JOIN categorias c   ON c.id = p.categoria_id
      JOIN proveedores pr  ON pr.id = p.proveedor_id
      WHERE p.id = $1
    `, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener producto' });
  }
});

// POST /api/productos
router.post('/', requireAuth, async (req, res) => {
  const { nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id } = req.body;
  if (!nombre || !precio || !categoria_id || !proveedor_id) {
    return res.status(400).json({ error: 'Campos requeridos: nombre, precio, categoria_id, proveedor_id' });
  }
  try {
    const result = await pool.query(`
      INSERT INTO productos (nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *
    `, [nombre, descripcion, precio, stock || 0, stock_minimo || 5, categoria_id, proveedor_id]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

// PUT /api/productos/:id
router.put('/:id', requireAuth, async (req, res) => {
  const { nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id } = req.body;
  if (!nombre || !precio || !categoria_id || !proveedor_id) {
    return res.status(400).json({ error: 'Campos requeridos: nombre, precio, categoria_id, proveedor_id' });
  }
  try {
    const result = await pool.query(`
      UPDATE productos SET nombre=$1, descripcion=$2, precio=$3, stock=$4,
        stock_minimo=$5, categoria_id=$6, proveedor_id=$7
      WHERE id=$8 RETURNING *
    `, [nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id, req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

// DELETE /api/productos/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM productos WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ message: 'Producto eliminado', id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar producto. Puede tener ventas asociadas.' });
  }
});

module.exports = router;
