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

const EMPTY = { nombre: '', descripcion: '', precio: '', stock: '', stock_minimo: '5', categoria_id: '', proveedor_id: '' };

export default function Productos() {
  const [productos, setProductos]     = useState([]);
  const [categorias, setCategorias]   = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [editing, setEditing]         = useState(null);
  const [form, setForm]               = useState(EMPTY);
  const [error, setError]             = useState('');
  const [success, setSuccess]         = useState('');
  const [search, setSearch]           = useState('');
  const [saving, setSaving]           = useState(false);

  const { user } = useAuth();
  const load = () => {
    Promise.all([api.getProductos(), api.getCategorias(), api.getProveedores()])
      .then(([p, c, pr]) => { setProductos(p); setCategorias(c); setProveedores(pr); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null); setForm(EMPTY); setError(''); setShowModal(true);
  };
  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      nombre: p.nombre, descripcion: p.descripcion || '',
      precio: p.precio, stock: p.stock, stock_minimo: p.stock_minimo,
      categoria_id: p.categoria_id, proveedor_id: p.proveedor_id
    });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.precio || !form.categoria_id || !form.proveedor_id) {
      return setError('Completa todos los campos requeridos');
    }
    setSaving(true); setError('');
    try {
      if (editing) {
        await api.updateProducto(editing, form);
        setSuccess('Producto actualizado');
      } else {
        await api.createProducto(form);
        setSuccess('Producto creado');
      }
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar "${nombre}"?`)) return;
    try {
      await api.deleteProducto(id);
      setSuccess('Producto eliminado'); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.message); }
  };

  const filtered = productos.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    p.categoria.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading">⟳ Cargando productos...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Productos</div>
          <div className="page-subtitle">{productos.length} productos en inventario</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Nuevo Producto</button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <div className="card">
        <div className="card-header">
          <input
            className="form-input" style={{ width: 280 }}
            placeholder="Buscar producto o categoría..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
          <div style={{ color: 'var(--text2)', fontSize: 13 }}>{filtered.length} resultados</div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Nombre</th><th>Categoría</th><th>Proveedor</th>
                <th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td className="num">{p.id}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.nombre}</div>
                    {p.descripcion && <div style={{ fontSize: 11, color: 'var(--text2)' }}>{p.descripcion.slice(0,50)}</div>}
                  </td>
                  <td>{p.categoria}</td>
                  <td>{p.proveedor}</td>
                  <td className="num num-acc">Q{parseFloat(p.precio).toFixed(2)}</td>
                  <td>
                    <span className="num">{p.stock}</span>
                    {parseInt(p.stock) <= parseInt(p.stock_minimo) && (
                      <span className="badge badge-yellow" style={{ marginLeft: 6, fontSize: 10 }}>BAJO</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge badge-${parseInt(p.stock) > 0 ? 'green' : 'red'}`}>
                      {parseInt(p.stock) > 0 ? 'disponible' : 'sin stock'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Editar</button>
                      {user?.rol === 'admin' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.nombre)}>Eliminar</button>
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
        <Modal title={editing ? 'Editar Producto' : 'Nuevo Producto'} onClose={() => setShowModal(false)}>
          {error && <div className="alert alert-error">⚠ {error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">NOMBRE *</label>
              <input className="form-input" value={form.nombre}
                onChange={e => setForm({...form, nombre: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">DESCRIPCIÓN</label>
              <textarea className="form-textarea" rows={2} value={form.descripcion}
                onChange={e => setForm({...form, descripcion: e.target.value})} />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">PRECIO (Q) *</label>
                <input className="form-input" type="number" step="0.01" min="0" value={form.precio}
                  onChange={e => setForm({...form, precio: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">STOCK</label>
                <input className="form-input" type="number" min="0" value={form.stock}
                  onChange={e => setForm({...form, stock: e.target.value})} />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">CATEGORÍA *</label>
                <select className="form-select" value={form.categoria_id}
                  onChange={e => setForm({...form, categoria_id: e.target.value})} required>
                  <option value="">Seleccionar...</option>
                  {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">PROVEEDOR *</label>
                <select className="form-select" value={form.proveedor_id}
                  onChange={e => setForm({...form, proveedor_id: e.target.value})} required>
                  <option value="">Seleccionar...</option>
                  {proveedores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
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
