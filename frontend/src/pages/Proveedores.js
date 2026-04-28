import React, { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY = { nombre: '', telefono: '', email: '', direccion: '' };

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [editing, setEditing]         = useState(null);
  const [form, setForm]               = useState(EMPTY);
  const [error, setError]             = useState('');
  const [success, setSuccess]         = useState('');
  const [saving, setSaving]           = useState(false);

  const load = () => api.getProveedores().then(setProveedores).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openNew  = () => { setEditing(null); setForm(EMPTY); setError(''); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p.id);
    setForm({ nombre: p.nombre, telefono: p.telefono || '', email: p.email || '', direccion: p.direccion || '' });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nombre) return setError('El nombre es requerido');
    setSaving(true); setError('');
    try {
      if (editing) { await api.updateProveedor(editing, form); setSuccess('Proveedor actualizado'); }
      else         { await api.createProveedor(form);           setSuccess('Proveedor creado'); }
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar proveedor "${nombre}"?`)) return;
    try { await api.deleteProveedor(id); setSuccess('Proveedor eliminado'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch (err) { setError(err.message); }
  };

  if (loading) return <div className="loading">⟳ Cargando proveedores...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Proveedores</div>
          <div className="page-subtitle">{proveedores.length} proveedores</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Nuevo Proveedor</button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Nombre</th><th>Teléfono</th><th>Email</th><th>Dirección</th><th>Productos</th><th>Acciones</th></tr></thead>
            <tbody>
              {proveedores.map(p => (
                <tr key={p.id}>
                  <td className="num">{p.id}</td>
                  <td style={{ fontWeight: 500 }}>{p.nombre}</td>
                  <td>{p.telefono || '—'}</td>
                  <td>{p.email || '—'}</td>
                  <td style={{ color: 'var(--text2)', fontSize: 12 }}>{p.direccion || '—'}</td>
                  <td><span className="badge badge-blue">{p.num_productos}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.nombre)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>{editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">NOMBRE *</label>
                <input className="form-input" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">TELÉFONO</label>
                  <input className="form-input" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">EMAIL</label>
                  <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">DIRECCIÓN</label>
                <input className="form-input" value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : (editing ? 'Actualizar' : 'Crear')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
