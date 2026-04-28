import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail]       = useState('admin@tienda.gt');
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
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar →'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '12px', background: 'rgba(232,255,71,0.06)', borderRadius: 6, fontSize: 12, color: 'var(--text2)' }}>
          <strong style={{ color: 'var(--accent)' }}>Credenciales de prueba:</strong><br/>
          Admin: admin@tienda.gt / password<br/>
          Vendedor: maria@tienda.gt / password
        </div>
      </div>
    </div>
  );
}
