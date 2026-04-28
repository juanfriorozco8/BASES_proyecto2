import React, { useState } from 'react';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar    from './components/Sidebar';
import Login      from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Productos  from './pages/Productos';
import Clientes   from './pages/Clientes';
import Ventas     from './pages/Ventas';
import Reportes   from './pages/Reportes';
import Categorias from './pages/Categorias';
import Proveedores from './pages/Proveedores';

function AppInner() {
  const { user, loading } = useAuth();
  const [page, setPage]   = useState('dashboard');

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ color: 'var(--accent)', fontFamily: 'var(--font)', fontSize: 20 }}>⟳ Cargando...</div>
      </div>
    );
  }

  if (!user) return <Login />;

  const pages = {
    dashboard:   <Dashboard />,
    productos:   <Productos />,
    clientes:    <Clientes />,
    ventas:      <Ventas />,
    reportes:    <Reportes />,
    categorias:  <Categorias />,
    proveedores: <Proveedores />,
  };

  return (
    <div className="layout">
      <Sidebar current={page} onNav={setPage} />
      <main className="main">
        {pages[page] || <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
