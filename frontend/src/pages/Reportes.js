import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#e8ff47','#47ffe8','#ff47a0','#ff9947','#47a0ff','#a047ff'];

export default function Reportes() {
  const [tab, setTab] = useState('categoria');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'categoria',   label: 'Por Categoría' },
    { id: 'top',         label: 'Top Productos' },
    { id: 'clientes',    label: 'Clientes Frecuentes' },
    { id: 'mes',         label: 'Por Mes' },
    { id: 'empleados',   label: 'Empleados' },
    { id: 'sinventas',   label: 'Sin Ventas' },
    { id: 'vista',       label: 'Vista SQL' },
  ];

  useEffect(() => {
    setLoading(true);
    const loaders = {
      categoria: api.getReporteCategoria,
      top:       api.getTopProductos,
      clientes:  api.getClientesFrecuentes,
      mes:       api.getVentasPorMes,
      empleados: api.getEmpleadosRendimiento,
      sinventas: api.getProductosSinVentas,
      vista:     api.getVistaDettalle,
    };
    loaders[tab]().then(setData).finally(() => setLoading(false));
  }, [tab]);

  const renderTabContent = () => {
    if (loading) return <div className="loading">⟳ Ejecutando consulta SQL...</div>;
    if (!data.length) return <div className="empty"><div className="empty-icon">▤</div>Sin datos</div>;

    if (tab === 'categoria') return (
      <>
        <div style={{ marginBottom: 24 }}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data}>
              <XAxis dataKey="categoria" tick={{ fill: '#8888aa', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8888aa', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #2a2a3a', borderRadius: 6 }} />
              <Bar dataKey="ingresos_total" fill="#e8ff47" radius={[4,4,0,0]} name="Ingresos (Q)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <table>
          <thead><tr><th>Categoría</th><th>Ventas</th><th>Unidades</th><th>Ingresos</th><th>Promedio</th></tr></thead>
          <tbody>{data.map((r,i) => (
            <tr key={i}>
              <td>{r.categoria}</td>
              <td>{r.total_ventas}</td>
              <td>{r.unidades_vendidas}</td>
              <td className="num num-acc">Q{parseFloat(r.ingresos_total).toFixed(2)}</td>
              <td>Q{parseFloat(r.promedio_subtotal).toFixed(2)}</td>
            </tr>
          ))}</tbody>
        </table>
      </>
    );

    if (tab === 'top') return (
      <>
        <div style={{ marginBottom: 24 }}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.slice(0,8)} layout="vertical">
              <XAxis type="number" tick={{ fill: '#8888aa', fontSize: 11 }} />
              <YAxis dataKey="producto" type="category" width={150} tick={{ fill: '#8888aa', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #2a2a3a' }} />
              <Bar dataKey="ingresos" fill="#47ffe8" name="Ingresos (Q)" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <table>
          <thead><tr><th>Ranking</th><th>Producto</th><th>Categoría</th><th>Unidades</th><th>Ingresos</th></tr></thead>
          <tbody>{data.map((r,i) => (
            <tr key={i}>
              <td><span className="badge badge-yellow">#{r.ranking}</span></td>
              <td>{r.producto}</td><td>{r.categoria}</td>
              <td>{r.unidades}</td>
              <td className="num num-acc">Q{parseFloat(r.ingresos).toFixed(2)}</td>
            </tr>
          ))}</tbody>
        </table>
      </>
    );

    if (tab === 'mes') return (
      <>
        <div style={{ marginBottom: 24 }}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={[...data].reverse()}>
              <XAxis dataKey="mes" tick={{ fill: '#8888aa', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8888aa', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #2a2a3a' }} />
              <Bar dataKey="ingresos" fill="#e8ff47" name="Ingresos" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <table>
          <thead><tr><th>Mes</th><th>Ventas</th><th>Ingresos</th><th>Promedio</th><th>Máxima</th></tr></thead>
          <tbody>{data.map((r,i) => (
            <tr key={i}>
              <td>{r.mes}</td><td>{r.total_ventas}</td>
              <td className="num num-acc">Q{parseFloat(r.ingresos).toFixed(2)}</td>
              <td>Q{parseFloat(r.promedio_venta).toFixed(2)}</td>
              <td>Q{parseFloat(r.venta_maxima).toFixed(2)}</td>
            </tr>
          ))}</tbody>
        </table>
      </>
    );

    if (tab === 'clientes') return (
      <table>
        <thead><tr><th>Cliente</th><th>Email</th><th>Compras</th><th>Total gastado</th><th>Última compra</th></tr></thead>
        <tbody>{data.map((r,i) => (
          <tr key={i}>
            <td>{r.cliente}</td><td>{r.email}</td>
            <td><span className="badge badge-blue">{r.num_compras}</span></td>
            <td className="num num-acc">Q{parseFloat(r.total_gastado).toFixed(2)}</td>
            <td>{new Date(r.ultima_compra).toLocaleDateString('es-GT')}</td>
          </tr>
        ))}</tbody>
      </table>
    );

    if (tab === 'empleados') return (
      <table>
        <thead><tr><th>Empleado</th><th>Cargo</th><th>Ventas</th><th>Ingresos generados</th><th>Promedio</th></tr></thead>
        <tbody>{data.map((r,i) => (
          <tr key={i}>
            <td>{r.empleado}</td><td>{r.cargo}</td>
            <td>{r.total_ventas}</td>
            <td className="num num-acc">Q{parseFloat(r.ingresos_generados).toFixed(2)}</td>
            <td>Q{parseFloat(r.promedio_venta).toFixed(2)}</td>
          </tr>
        ))}</tbody>
      </table>
    );

    if (tab === 'sinventas') return (
      <table>
        <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th></tr></thead>
        <tbody>{data.map((r,i) => (
          <tr key={i}>
            <td>{r.nombre}</td><td>{r.categoria}</td>
            <td>Q{parseFloat(r.precio).toFixed(2)}</td>
            <td>{r.stock}</td>
          </tr>
        ))}</tbody>
      </table>
    );

    if (tab === 'vista') return (
      <>
        <div className="alert alert-warn" style={{ marginBottom: 16 }}>
          ▤ Datos obtenidos desde la VIEW <code>vista_ventas_detalle</code> — consulta SQL directa a la vista
        </div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Venta</th><th>Fecha</th><th>Cliente</th><th>Empleado</th><th>Producto</th><th>Cant.</th><th>Subtotal</th><th>Estado</th></tr></thead>
            <tbody>{data.map((r,i) => (
              <tr key={i}>
                <td>#{r.venta_id}</td>
                <td>{new Date(r.fecha).toLocaleDateString('es-GT')}</td>
                <td>{r.cliente || '—'}</td>
                <td>{r.empleado}</td>
                <td>{r.producto}</td>
                <td>{r.cantidad}</td>
                <td className="num num-acc">Q{parseFloat(r.subtotal).toFixed(2)}</td>
                <td><span className={`badge badge-${r.estado === 'completada' ? 'green' : 'red'}`}>{r.estado}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </>
    );
  };

  const csvTypes = { categoria: null, top: 'top-productos', clientes: null, mes: null, empleados: null, sinventas: null, vista: 'ventas' };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Reportes</div>
          <div className="page-subtitle">Consultas SQL avanzadas con GROUP BY, CTE, subqueries y VIEWs</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => api.exportCSV('ventas')}>↓ CSV Ventas</button>
          <button className="btn btn-secondary" onClick={() => api.exportCSV('productos')}>↓ CSV Productos</button>
          <button className="btn btn-secondary" onClick={() => api.exportCSV('top-productos')}>↓ CSV Top</button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(t => (
          <button key={t.id} className={`tab${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card">
        {renderTabContent()}
      </div>
    </div>
  );
}
