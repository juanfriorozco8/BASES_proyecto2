import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard() {
  const [ventas, setVentas]         = useState([]);
  const [productos, setProductos]   = useState([]);
  const [stockBajo, setStockBajo]   = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.all([api.getVentas(), api.getProductos(), api.getStockBajo()])
      .then(([v, p, s]) => { setVentas(v); setProductos(p); setStockBajo(s); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">⟳ Cargando...</div>;

  const completadas = ventas.filter(v => v.estado === 'completada');
  const totalIngresos = completadas.reduce((s, v) => s + parseFloat(v.total), 0);
  const hoy = new Date().toDateString();
  const ventasHoy = completadas.filter(v => new Date(v.fecha).toDateString() === hoy);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Resumen general del negocio</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">Q{totalIngresos.toLocaleString('es-GT', {minimumFractionDigits: 2})}</div>
          <div className="stat-label">Ingresos totales</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{completadas.length}</div>
          <div className="stat-label">Ventas completadas</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{productos.length}</div>
          <div className="stat-label">Productos activos</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: stockBajo.length > 0 ? 'var(--warn)' : 'var(--accent)' }}>
            {stockBajo.length}
          </div>
          <div className="stat-label">Productos con stock bajo</div>
        </div>
      </div>

      {stockBajo.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">⚠ Alerta: Stock Bajo</div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Stock</th>
                  <th>Mínimo</th>
                  <th>Proveedor</th>
                </tr>
              </thead>
              <tbody>
                {stockBajo.map(p => (
                  <tr key={p.id}>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td><span className="badge badge-red">{p.stock}</span></td>
                    <td>{p.stock_minimo}</td>
                    <td>{p.proveedor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="card-title">Últimas Ventas</div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Empleado</th><th>Total</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {ventas.slice(0, 8).map(v => (
                <tr key={v.id}>
                  <td className="num">#{v.id}</td>
                  <td>{new Date(v.fecha).toLocaleDateString('es-GT')}</td>
                  <td>{v.cliente || '—'}</td>
                  <td>{v.empleado}</td>
                  <td className="num num-acc">Q{parseFloat(v.total).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${v.estado === 'completada' ? 'green' : 'red'}`}>
                      {v.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
