const express   = require('express');
const pool      = require('../db/pool');
const Categoria = require('../models/Categoria');
const Proveedor = require('../models/Proveedor');
const { requireAuth, requireRole } = require('../middleware/auth');
const router = express.Router();

// ============================================================
// CATEGORÍAS  — CRUD via ORM (Sequelize)
// ============================================================

// GET /api/categorias
router.get('/categorias', requireAuth, async (req, res) => {
  try {
    // ORM: lista de categorías
    const cats = await Categoria.findAll({ order: [['nombre', 'ASC']] });

    // SQL explícito solo para el conteo de productos (consulta agregada)
    const counts = await pool.query(`
      SELECT categoria_id, COUNT(*) AS num_productos
      FROM productos
      GROUP BY categoria_id
    `);
    const countMap = {};
    counts.rows.forEach(r => { countMap[r.categoria_id] = parseInt(r.num_productos); });

    const data = cats.map(c => ({
      ...c.toJSON(),
      num_productos: countMap[c.id] || 0,
    }));
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
});

// POST /api/categorias  — solo gerente y bodeguero
router.post('/categorias', requireAuth, requireRole('gerente', 'bodeguero'), async (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    // ORM: crear categoría
    const cat = await Categoria.create({ nombre, descripcion });
    res.status(201).json(cat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear categoría' });
  }
});

// PUT /api/categorias/:id  — solo gerente y bodeguero
router.put('/categorias/:id', requireAuth, requireRole('gerente', 'bodeguero'), async (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    // ORM: buscar y actualizar
    const cat = await Categoria.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' });
    await cat.update({ nombre, descripcion });
    res.json(cat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar categoría' });
  }
});

// DELETE /api/categorias/:id  — solo gerente
router.delete('/categorias/:id', requireAuth, requireRole('gerente'), async (req, res) => {
  try {
    // ORM: buscar y eliminar
    const cat = await Categoria.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' });
    await cat.destroy();
    res.json({ message: 'Categoría eliminada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se puede eliminar: tiene productos asociados' });
  }
});

// ============================================================
// PROVEEDORES  — CRUD via ORM (Sequelize)
// ============================================================

// GET /api/proveedores
router.get('/proveedores', requireAuth, async (req, res) => {
  try {
    // ORM: lista de proveedores
    const provs = await Proveedor.findAll({ order: [['nombre', 'ASC']] });

    // SQL explícito para el conteo de productos
    const counts = await pool.query(`
      SELECT proveedor_id, COUNT(*) AS num_productos
      FROM productos
      GROUP BY proveedor_id
    `);
    const countMap = {};
    counts.rows.forEach(r => { countMap[r.proveedor_id] = parseInt(r.num_productos); });

    res.json(provs.map(p => ({
      ...p.toJSON(),
      num_productos: countMap[p.id] || 0,
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener proveedores' });
  }
});

// POST /api/proveedores  — solo gerente y bodeguero
router.post('/proveedores', requireAuth, requireRole('gerente', 'bodeguero'), async (req, res) => {
  const { nombre, telefono, email, direccion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    // ORM: crear proveedor
    const prov = await Proveedor.create({ nombre, telefono, email, direccion });
    res.status(201).json(prov);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear proveedor' });
  }
});

// PUT /api/proveedores/:id  — solo gerente y bodeguero
router.put('/proveedores/:id', requireAuth, requireRole('gerente', 'bodeguero'), async (req, res) => {
  const { nombre, telefono, email, direccion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    // ORM: buscar y actualizar
    const prov = await Proveedor.findByPk(req.params.id);
    if (!prov) return res.status(404).json({ error: 'Proveedor no encontrado' });
    await prov.update({ nombre, telefono, email, direccion });
    res.json(prov);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar proveedor' });
  }
});

// DELETE /api/proveedores/:id  — solo gerente
router.delete('/proveedores/:id', requireAuth, requireRole('gerente'), async (req, res) => {
  try {
    // ORM: buscar y eliminar
    const prov = await Proveedor.findByPk(req.params.id);
    if (!prov) return res.status(404).json({ error: 'Proveedor no encontrado' });
    await prov.destroy();
    res.json({ message: 'Proveedor eliminado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se puede eliminar: tiene productos asociados' });
  }
});

module.exports = router;
