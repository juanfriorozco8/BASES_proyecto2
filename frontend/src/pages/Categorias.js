import React, { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY = { nombre: '', descripcion: '' };

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [editing, setEditing]       = useState(null);
  const [form, setForm]             = useState(EMPTY);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [saving, setSaving]         = useState(false);

  const load = () => api.getCategorias().then(setCategorias).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openNew  = () => { setEditing(null); setForm(EMPTY); setError(''); setShowModal(true); };
  const openEdit = (c) => { setEditing(c.id); setForm({ nombre: c.nombre, descripcion: c.descripcion || '' }); setError(''); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nombre) return setError('El nombre es requerido');
    setSaving(true); setError('');
    try {
      if (editing) { await api.updateCategoria(editing, form); setSuccess('Categoría actualizada'); }
      else         { await api.createCategoria(form);          setSuccess('Categoría creada'); }
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar categoría "${nombre}"?`)) return;
    try { await api.deleteCategoria(id); setSuccess('Categoría eliminada'); load(); setTimeout(() => setSuccess(''), 3000); }
    catch (err) { setError(err.message); }
  };

  if (loading) return <div className="loading">⟳ Cargando categorías...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Categorías</div>
          <div className="page-subtitle">{categorias.length} categorías</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Nueva Categoría</button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>#</th><th>Nombre</th><th>Descripción</th><th>Productos</th><th>Acciones</th></tr></thead>
            <tbody>
              {categorias.map(c => (
                <tr key={c.id}>
                  <td className="num">{c.id}</td>
                  <td style={{ fontWeight: 500 }}>{c.nombre}</td>
                  <td style={{ color: 'var(--text2)' }}>{c.descripcion || '—'}</td>
                  <td><span className="badge badge-blue">{c.num_productos}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id, c.nombre)}>Eliminar</button>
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
              <h2 className="modal-title" style={{ margin: 0 }}>{editing ? 'Editar Categoría' : 'Nueva Categoría'}</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">NOMBRE *</label>
                <input className="form-input" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">DESCRIPCIÓN</label>
                <textarea className="form-textarea" rows={3} value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} />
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
