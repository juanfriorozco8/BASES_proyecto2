import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>{title}</h2>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const EMPTY = { nombre: '', apellido: '', email: '', telefono: '', direccion: '' };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [search, setSearch]     = useState('');
  const [saving, setSaving]     = useState(false);

  const { user } = useAuth();
  const load = () => api.getClientes()
    .then(setClientes).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openNew  = () => { setEditing(null); setForm(EMPTY); setError(''); setShowModal(true); };
  const openEdit = (c) => {
    setEditing(c.id);
    setForm({ nombre: c.nombre, apellido: c.apellido, email: c.email || '', telefono: c.telefono || '', direccion: c.direccion || '' });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.apellido) return setError('Nombre y apellido son requeridos');
    setSaving(true); setError('');
    try {
      if (editing) { await api.updateCliente(editing, form); setSuccess('Cliente actualizado'); }
      else         { await api.createCliente(form);          setSuccess('Cliente creado'); }
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar a ${nombre}?`)) return;
    try { await api.deleteCliente(id); setSuccess('Cliente eliminado'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch (err) { setError(err.message); }
  };

  const filtered = clientes.filter(c =>
    `${c.nombre} ${c.apellido} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading">⟳ Cargando clientes...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Clientes</div>
          <div className="page-subtitle">{clientes.length} clientes registrados</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Nuevo Cliente</button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <div className="card">
        <div className="card-header">
          <input className="form-input" style={{ width: 280 }}
            placeholder="Buscar cliente..." value={search} onChange={e => setSearch(e.target.value)} />
          <span style={{ color: 'var(--text2)', fontSize: 13 }}>{filtered.length} resultados</span>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Compras</th><th>Total gastado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td className="num">{c.id}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{c.nombre} {c.apellido}</div>
                    {c.direccion && <div style={{ fontSize: 11, color: 'var(--text2)' }}>{c.direccion}</div>}
                  </td>
                  <td>{c.email || '—'}</td>
                  <td>{c.telefono || '—'}</td>
                  <td><span className="badge badge-blue">{c.total_compras}</span></td>
                  <td className="num num-acc">Q{parseFloat(c.monto_total).toFixed(2)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Editar</button>
                      {user?.rol === 'admin' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id, `${c.nombre} ${c.apellido}`)}>Eliminar</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty"><div className="empty-icon">◻</div>Sin resultados</div>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Editar Cliente' : 'Nuevo Cliente'} onClose={() => setShowModal(false)}>
          {error && <div className="alert alert-error">⚠ {error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">NOMBRE *</label>
                <input className="form-input" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">APELLIDO *</label>
                <input className="form-input" value={form.apellido} onChange={e => setForm({...form, apellido: e.target.value})} required />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">EMAIL</label>
                <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">TELÉFONO</label>
                <input className="form-input" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">DIRECCIÓN</label>
              <input className="form-input" value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : (editing ? 'Actualizar' : 'Crear')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
