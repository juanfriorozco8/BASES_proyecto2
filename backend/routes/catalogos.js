const express = require('express');
const pool    = require('../db/pool');
const { requireAuth } = require('../middleware/auth');
const router  = express.Router();

// ===== CATEGORIAS =====
router.get('/categorias', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT cat.*, COUNT(p.id) AS num_productos
      FROM categorias cat
      LEFT JOIN productos p ON p.categoria_id = cat.id
      GROUP BY cat.id ORDER BY cat.nombre
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Error al obtener categorías' }); }
});

router.post('/categorias', requireAuth, async (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const result = await pool.query(
      'INSERT INTO categorias (nombre, descripcion) VALUES ($1,$2) RETURNING *',
      [nombre, descripcion]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Error al crear categoría' }); }
});

router.put('/categorias/:id', requireAuth, async (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const result = await pool.query(
      'UPDATE categorias SET nombre=$1, descripcion=$2 WHERE id=$3 RETURNING *',
      [nombre, descripcion, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Error al actualizar categoría' }); }
});

router.delete('/categorias/:id', requireAuth, async (req, res) => {
  try {
    await pool.query('DELETE FROM categorias WHERE id=$1', [req.params.id]);
    res.json({ message: 'Categoría eliminada' });
  } catch (err) { res.status(500).json({ error: 'No se puede eliminar: tiene productos asociados' }); }
});

// ===== PROVEEDORES =====
router.get('/proveedores', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT pr.*, COUNT(p.id) AS num_productos
      FROM proveedores pr
      LEFT JOIN productos p ON p.proveedor_id = pr.id
      GROUP BY pr.id ORDER BY pr.nombre
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: 'Error al obtener proveedores' }); }
});

router.post('/proveedores', requireAuth, async (req, res) => {
  const { nombre, telefono, email, direccion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const result = await pool.query(
      'INSERT INTO proveedores (nombre, telefono, email, direccion) VALUES ($1,$2,$3,$4) RETURNING *',
      [nombre, telefono, email, direccion]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Error al crear proveedor' }); }
});

router.put('/proveedores/:id', requireAuth, async (req, res) => {
  const { nombre, telefono, email, direccion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const result = await pool.query(
      'UPDATE proveedores SET nombre=$1, telefono=$2, email=$3, direccion=$4 WHERE id=$5 RETURNING *',
      [nombre, telefono, email, direccion, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Proveedor no encontrado' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: 'Error al actualizar proveedor' }); }
});

router.delete('/proveedores/:id', requireAuth, async (req, res) => {
  try {
    await pool.query('DELETE FROM proveedores WHERE id=$1', [req.params.id]);
    res.json({ message: 'Proveedor eliminado' });
  } catch (err) { res.status(500).json({ error: 'No se puede eliminar: tiene productos asociados' }); }
});

module.exports = router;
