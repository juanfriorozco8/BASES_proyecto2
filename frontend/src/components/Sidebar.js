import React from 'react';
import { useAuth } from '../context/AuthContext';

// roles: qué roles pueden ver cada item del menú
const NAV = [
  { section: 'PRINCIPAL' },
  {
    path:  'dashboard',
    label: 'Dashboard',
    icon:  '◈',
    roles: ['gerente', 'vendedor', 'cajero', 'bodeguero', 'contador'],
  },
  { section: 'INVENTARIO' },
  {
    path:  'productos',
    label: 'Productos',
    icon:  '◻',
    roles: ['gerente', 'vendedor', 'cajero', 'bodeguero', 'contador'],
  },
  {
    path:  'categorias',
    label: 'Categorías',
    icon:  '◈',
    roles: ['gerente', 'bodeguero'],
  },
  {
    path:  'proveedores',
    label: 'Proveedores',
    icon:  '◉',
    roles: ['gerente', 'bodeguero'],
  },
  { section: 'VENTAS' },
  {
    path:  'ventas',
    label: 'Ventas',
    icon:  '◈',
    roles: ['gerente', 'vendedor', 'cajero'],
  },
  {
    path:  'clientes',
    label: 'Clientes',
    icon:  '◻',
    roles: ['gerente', 'vendedor'],
  },
  { section: 'ANÁLISIS' },
  {
    path:  'reportes',
    label: 'Reportes',
    icon:  '▤',
    roles: ['gerente', 'contador'],
  },
];

export default function Sidebar({ current, onNav }) {
  const { user, logout } = useAuth();

  const itemsVisibles = NAV.filter(
    item => !item.roles || item.roles.includes(user?.rol)
  );

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>SmartBuy</h1>
        <span>Inventario &amp; Ventas</span>
      </div>

      <nav>
        {itemsVisibles.map((item, i) => {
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
          <span className="badge badge-blue" style={{ fontSize: 10 }}>
            {user?.rol}
          </span>
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={logout}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
