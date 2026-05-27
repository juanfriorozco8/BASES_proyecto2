import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail]       = useState('gerente@tienda.gt');
  const [password, setPassword] = useState('password');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const creds = [
    { rol: 'gerente',    email: 'gerente@tienda.gt' },
    { rol: 'vendedor',   email: 'vendedor@tienda.gt' },
    { rol: 'cajero',     email: 'cajero@tienda.gt' },
    { rol: 'bodeguero',  email: 'bodeguero@tienda.gt' },
    { rol: 'contador',   email: 'contador@tienda.gt' },
  ];

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-logo">
          <h1>SmartBuy</h1>
          <p>Sistema de Inventario y Ventas</p>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">EMAIL</label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="usuario@tienda.gt"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">CONTRASEÑA</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Ingresar →'}
          </button>
        </form>

        {/* Acceso rápido por rol */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Usuarios de prueba — contraseña: <strong style={{ color: 'var(--accent)' }}>password</strong>
          </div>
          {creds.map(c => (
            <button
              key={c.rol}
              onClick={() => { setEmail(c.email); setPassword('password'); }}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '6px 12px', marginBottom: 4,
                cursor: 'pointer', fontSize: 12, color: 'var(--text)',
              }}
            >
              <span className="badge badge-blue" style={{ fontSize: 10, textTransform: 'capitalize' }}>
                {c.rol}
              </span>
              <span style={{ color: 'var(--text2)' }}>{c.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
