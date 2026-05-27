const express = require('express');
const pool    = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');
const router  = express.Router();

// Todos los reportes: solo gerente y contador
const soloReportes = requireRole('gerente', 'contador');

// GET /api/reportes/ventas-por-categoria
router.get('/ventas-por-categoria', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT cat.nombre AS categoria,
             COUNT(DISTINCT v.id)    AS total_ventas,
             SUM(dv.cantidad)        AS unidades_vendidas,
             SUM(dv.subtotal)        AS ingresos_total,
             AVG(dv.subtotal)        AS promedio_subtotal
      FROM categorias cat
      JOIN productos p       ON p.categoria_id = cat.id
      JOIN detalle_ventas dv ON dv.producto_id  = p.id
      JOIN ventas v          ON v.id = dv.venta_id
      WHERE v.estado = 'completada'
      GROUP BY cat.id, cat.nombre
      HAVING SUM(dv.subtotal) > 0
      ORDER BY ingresos_total DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en reporte por categoría' });
  }
});

// GET /api/reportes/top-productos
router.get('/top-productos', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(`
      WITH ventas_por_producto AS (
        SELECT dv.producto_id,
               SUM(dv.cantidad) AS unidades,
               SUM(dv.subtotal) AS ingresos
        FROM detalle_ventas dv
        JOIN ventas v ON v.id = dv.venta_id
        WHERE v.estado = 'completada'
        GROUP BY dv.producto_id
      ),
      productos_rankeados AS (
        SELECT p.nombre AS producto,
               cat.nombre AS categoria,
               vpp.unidades,
               vpp.ingresos,
               RANK() OVER (ORDER BY vpp.ingresos DESC) AS ranking
        FROM ventas_por_producto vpp
        JOIN productos p    ON p.id  = vpp.producto_id
        JOIN categorias cat ON cat.id = p.categoria_id
      )
      SELECT * FROM productos_rankeados
      WHERE ranking <= 10
      ORDER BY ranking
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en reporte top productos' });
  }
});

// GET /api/reportes/clientes-frecuentes
router.get('/clientes-frecuentes', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.id, c.nombre || ' ' || c.apellido AS cliente,
             c.email, c.telefono,
             COUNT(v.id)  AS num_compras,
             SUM(v.total) AS total_gastado,
             MAX(v.fecha) AS ultima_compra
      FROM clientes c
      JOIN ventas v ON v.cliente_id = c.id
      WHERE v.estado = 'completada'
        AND EXISTS (
          SELECT 1 FROM ventas v2
          WHERE v2.cliente_id = c.id AND v2.estado = 'completada'
          HAVING COUNT(*) >= 1
        )
      GROUP BY c.id, c.nombre, c.apellido, c.email, c.telefono
      HAVING COUNT(v.id) >= 1
      ORDER BY num_compras DESC, total_gastado DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en reporte clientes frecuentes' });
  }
});

// GET /api/reportes/ventas-por-mes
router.get('/ventas-por-mes', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT TO_CHAR(fecha, 'YYYY-MM') AS mes,
             COUNT(*)       AS total_ventas,
             SUM(total)     AS ingresos,
             AVG(total)     AS promedio_venta,
             MAX(total)     AS venta_maxima
      FROM ventas
      WHERE estado = 'completada'
      GROUP BY TO_CHAR(fecha, 'YYYY-MM')
      ORDER BY mes DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en reporte ventas por mes' });
  }
});

// GET /api/reportes/empleados-rendimiento
router.get('/empleados-rendimiento', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.nombre || ' ' || e.apellido AS empleado,
             e.cargo,
             resumen.total_ventas,
             resumen.ingresos_generados,
             resumen.promedio_venta
      FROM empleados e
      JOIN (
        SELECT empleado_id,
               COUNT(*)   AS total_ventas,
               SUM(total) AS ingresos_generados,
               AVG(total) AS promedio_venta
        FROM ventas
        WHERE estado = 'completada'
        GROUP BY empleado_id
      ) resumen ON resumen.empleado_id = e.id
      ORDER BY resumen.ingresos_generados DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en reporte empleados' });
  }
});

// GET /api/reportes/productos-sin-ventas
router.get('/productos-sin-ventas', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.nombre, p.stock, p.precio, cat.nombre AS categoria
      FROM productos p
      JOIN categorias cat ON cat.id = p.categoria_id
      WHERE p.id NOT IN (
        SELECT DISTINCT producto_id FROM detalle_ventas
      )
      ORDER BY p.nombre
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en reporte productos sin ventas' });
  }
});

// GET /api/reportes/ventas-detalle-view
router.get('/ventas-detalle-view', requireAuth, soloReportes, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM vista_ventas_detalle ORDER BY fecha DESC LIMIT 100'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al consultar vista' });
  }
});

// GET /api/reportes/ventas-periodo?inicio=2026-01-01&fin=2026-03-31
// Invoca SP sp_reporte_ventas_periodo
router.get('/ventas-periodo', requireAuth, soloReportes, async (req, res) => {
  const { inicio, fin } = req.query;
  try {
    const result = await pool.query(
      'SELECT * FROM sp_reporte_ventas_periodo($1::date, $2::date)',
      [inicio || '2000-01-01', fin || '2099-12-31']
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// GET /api/reportes/export-csv/:tipo
router.get('/export-csv/:tipo', requireAuth, soloReportes, async (req, res) => {
  const { tipo } = req.params;
  let rows = [];
  let filename = 'reporte.csv';

  try {
    if (tipo === 'ventas') {
      const result = await pool.query(`
        SELECT v.id, TO_CHAR(v.fecha,'YYYY-MM-DD HH24:MI') AS fecha,
               c.nombre || ' ' || c.apellido AS cliente,
               e.nombre || ' ' || e.apellido AS empleado,
               v.total, v.estado
        FROM ventas v
        LEFT JOIN clientes c ON c.id = v.cliente_id
        JOIN empleados e     ON e.id = v.empleado_id
        ORDER BY v.fecha DESC
      `);
      rows = result.rows; filename = 'ventas.csv';
    } else if (tipo === 'productos') {
      const result = await pool.query(`
        SELECT p.id, p.nombre, p.precio, p.stock, p.stock_minimo,
               c.nombre AS categoria, pr.nombre AS proveedor
        FROM productos p
        JOIN categorias c  ON c.id  = p.categoria_id
        JOIN proveedores pr ON pr.id = p.proveedor_id
        ORDER BY p.nombre
      `);
      rows = result.rows; filename = 'productos.csv';
    } else if (tipo === 'top-productos') {
      const result = await pool.query(`
        WITH vpp AS (
          SELECT dv.producto_id,
                 SUM(dv.cantidad) AS unidades,
                 SUM(dv.subtotal) AS ingresos
          FROM detalle_ventas dv
          JOIN ventas v ON v.id = dv.venta_id
          WHERE v.estado = 'completada'
          GROUP BY dv.producto_id
        )
        SELECT p.nombre AS producto, cat.nombre AS categoria,
               vpp.unidades, vpp.ingresos
        FROM vpp
        JOIN productos p    ON p.id  = vpp.producto_id
        JOIN categorias cat ON cat.id = p.categoria_id
        ORDER BY vpp.ingresos DESC
      `);
      rows = result.rows; filename = 'top_productos.csv';
    } else {
      return res.status(400).json({ error: 'Tipo de reporte no válido' });
    }

    if (rows.length === 0)
      return res.status(404).json({ error: 'Sin datos para exportar' });

    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map(row =>
        headers.map(h => {
          const val = row[h] === null ? '' : String(row[h]);
          return val.includes(',') ? `"${val}"` : val;
        }).join(',')
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al exportar CSV' });
  }
});

module.exports = router;
