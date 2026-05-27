const express = require('express');
const pool    = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');
const router  = express.Router();

// GET /api/productos  — todos los roles autenticados
router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.nombre, p.descripcion, p.precio, p.stock, p.stock_minimo,
             p.creado_en,
             c.id  AS categoria_id, c.nombre  AS categoria,
             pr.id AS proveedor_id, pr.nombre AS proveedor
      FROM productos p
      JOIN categorias c   ON c.id  = p.categoria_id
      JOIN proveedores pr ON pr.id = p.proveedor_id
      ORDER BY p.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// GET /api/productos/stock-bajo  — todos los roles autenticados
router.get('/stock-bajo', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM vista_stock_bajo ORDER BY stock ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener stock bajo' });
  }
});

// GET /api/productos/:id  — todos los roles autenticados
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.nombre AS categoria, pr.nombre AS proveedor
      FROM productos p
      JOIN categorias c   ON c.id  = p.categoria_id
      JOIN proveedores pr ON pr.id = p.proveedor_id
      WHERE p.id = $1
    `, [req.params.id]);
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener producto' });
  }
});

// POST /api/productos  — invoca SP sp_upsert_producto (INSERT)
router.post('/', requireAuth, requireRole('gerente', 'bodeguero'), async (req, res) => {
  const { nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT p_result_id, p_error
       FROM sp_upsert_producto(NULL, $1, $2, $3, $4, $5, $6, $7)`,
      [nombre, descripcion || null, precio, stock || 0,
       stock_minimo || 5, categoria_id, proveedor_id]
    );
    const { p_result_id, p_error } = result.rows[0];

    if (p_error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: p_error });
    }

    await client.query('COMMIT');

    // Devolver el producto completo con joins
    const prod = await pool.query(`
      SELECT p.*, c.nombre AS categoria, pr.nombre AS proveedor
      FROM productos p
      JOIN categorias c   ON c.id  = p.categoria_id
      JOIN proveedores pr ON pr.id = p.proveedor_id
      WHERE p.id = $1
    `, [p_result_id]);
    res.status(201).json(prod.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error al crear producto' });
  } finally {
    client.release();
  }
});

// PUT /api/productos/:id  — invoca SP sp_upsert_producto (UPDATE)
router.put('/:id', requireAuth, requireRole('gerente', 'bodeguero'), async (req, res) => {
  const { nombre, descripcion, precio, stock, stock_minimo, categoria_id, proveedor_id } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT p_result_id, p_error
       FROM sp_upsert_producto($1, $2, $3, $4, $5, $6, $7, $8)`,
      [req.params.id, nombre, descripcion || null, precio,
       stock, stock_minimo, categoria_id, proveedor_id]
    );
    const { p_result_id, p_error } = result.rows[0];

    if (p_error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: p_error });
    }

    await client.query('COMMIT');

    const prod = await pool.query(`
      SELECT p.*, c.nombre AS categoria, pr.nombre AS proveedor
      FROM productos p
      JOIN categorias c   ON c.id  = p.categoria_id
      JOIN proveedores pr ON pr.id = p.proveedor_id
      WHERE p.id = $1
    `, [p_result_id]);
    res.json(prod.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar producto' });
  } finally {
    client.release();
  }
});

// DELETE /api/productos/:id  — solo gerente
router.delete('/:id', requireAuth, requireRole('gerente'), async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM productos WHERE id=$1 RETURNING id',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ message: 'Producto eliminado', id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar producto. Puede tener ventas asociadas.' });
  }
});

module.exports = router;
