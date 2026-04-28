import React from 'react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { section: 'PRINCIPAL' },
  { path: 'dashboard',   label: 'Dashboard',    icon: '◈' },
  { section: 'INVENTARIO' },
  { path: 'productos',   label: 'Productos',    icon: '◻' },
  { path: 'categorias',  label: 'Categorías',   icon: '◈', adminOnly: true },
  { path: 'proveedores', label: 'Proveedores',  icon: '◉', adminOnly: true },
  { section: 'VENTAS' },
  { path: 'ventas',      label: 'Ventas',       icon: '◈' },
  { path: 'clientes',    label: 'Clientes',     icon: '◻' },
  { section: 'ANÁLISIS' },
  { path: 'reportes',    label: 'Reportes',     icon: '▤', adminOnly: true },
];

export default function Sidebar({ current, onNav }) {
  const { user, logout } = useAuth();

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>SmartBuy</h1>
        <span>Inventario &amp; Ventas</span>
      </div>

      <nav>
        {NAV.filter(item => !item.adminOnly || user?.rol === 'admin').map((item, i) => {
          if (item.section) {
            return <div key={i} className="nav-section">{item.section}</div>;
          }
          return (
            <button
              key={item.path}
              className={`nav-link${current === item.path ? ' active' : ''}`}
              onClick={() => onNav(item.path)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <strong>{user?.nombre} {user?.apellido}</strong>
          <span className="badge badge-blue" style={{ fontSize: 10 }}>{user?.rol}</span>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={logout} style={{ width: '100%', justifyContent: 'center' }}>
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
