import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function Ventas() {
  const [ventas, setVentas]       = useState([]);
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [saving, setSaving]       = useState(false);

  // Formulario de nueva venta
  const [clienteId, setClienteId] = useState('');
  const [items, setItems]         = useState([{ producto_id: '', cantidad: 1 }]);

  const load = () => {
    Promise.all([api.getVentas(), api.getProductos(), api.getClientes()])
      .then(([v, p, c]) => { setVentas(v); setProductos(p); setClientes(c); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const addItem = () => setItems([...items, { producto_id: '', cantidad: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const copy = [...items];
    copy[i][field] = val;
    setItems(copy);
  };

  const calcTotal = () => items.reduce((sum, item) => {
    const prod = productos.find(p => String(p.id) === String(item.producto_id));
    return sum + (prod ? parseFloat(prod.precio) * (parseInt(item.cantidad) || 0) : 0);
  }, 0);

  const handleNewVenta = async (e) => {
    e.preventDefault();
    const validItems = items.filter(i => i.producto_id && i.cantidad > 0);
    if (validItems.length === 0) return setError('Agrega al menos 1 producto');
    setSaving(true); setError('');
    try {
      const res = await api.createVenta({
        cliente_id: clienteId || null,
        items: validItems.map(i => ({ producto_id: parseInt(i.producto_id), cantidad: parseInt(i.cantidad) }))
      });
      setSuccess(`Venta #${res.venta_id} registrada por Q${res.total.toFixed(2)}`);
      setShowModal(false);
      setItems([{ producto_id: '', cantidad: 1 }]);
      setClienteId('');
      load();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(`❌ ROLLBACK: ${err.message}`);
    } finally { setSaving(false); }
  };

  const handleAnular = async (id) => {
    if (!window.confirm('¿Anular esta venta? Se restaurará el stock.')) return;
    try {
      await api.anularVenta(id);
      setSuccess('Venta anulada y stock restaurado');
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.message); }
  };

  const verDetalle = async (id) => {
    setShowDetail(id);
    const data = await api.getVenta(id);
    setDetailData(data);
  };

  if (loading) return <div className="loading">⟳ Cargando ventas...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Ventas</div>
          <div className="page-subtitle">{ventas.length} ventas registradas</div>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowModal(true); setError(''); }}>
          + Nueva Venta
        </button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Empleado</th><th>Items</th><th>Total</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {ventas.map(v => (
                <tr key={v.id}>
                  <td className="num">#{v.id}</td>
                  <td>{new Date(v.fecha).toLocaleString('es-GT')}</td>
                  <td>{v.cliente || <span style={{color:'var(--text2)'}}>Sin cliente</span>}</td>
                  <td>{v.empleado}</td>
                  <td><span className="badge badge-blue">{v.items} items</span></td>
                  <td className="num num-acc">Q{parseFloat(v.total).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${v.estado === 'completada' ? 'green' : 'red'}`}>
                      {v.estado}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => verDetalle(v.id)}>Ver</button>
                      {v.estado === 'completada' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleAnular(v.id)}>Anular</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal nueva venta */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ width: 640 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>Nueva Venta</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <form onSubmit={handleNewVenta}>
              <div className="form-group">
                <label className="form-label">CLIENTE (opcional)</label>
                <select className="form-select" value={clienteId} onChange={e => setClienteId(e.target.value)}>
                  <option value="">— Sin cliente —</option>
                  {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label className="form-label" style={{ margin: 0 }}>PRODUCTOS</label>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>+ Agregar</button>
                </div>
                {items.map((item, i) => {
                  const prod = productos.find(p => String(p.id) === String(item.producto_id));
                  return (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                      <select className="form-select" style={{ flex: 2 }} value={item.producto_id}
                        onChange={e => updateItem(i, 'producto_id', e.target.value)}>
                        <option value="">Seleccionar producto...</option>
                        {productos.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre} (Q{parseFloat(p.precio).toFixed(2)}) - Stock: {p.stock}</option>
                        ))}
                      </select>
                      <input className="form-input" style={{ width: 80 }} type="number" min="1"
                        value={item.cantidad} onChange={e => updateItem(i, 'cantidad', e.target.value)} />
                      <span style={{ fontSize: 13, color: 'var(--accent)', minWidth: 80, textAlign: 'right' }}>
                        {prod ? `Q${(parseFloat(prod.precio) * (parseInt(item.cantidad)||0)).toFixed(2)}` : '—'}
                      </span>
                      {items.length > 1 && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(i)}>✕</button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ textAlign: 'right', fontSize: 20, fontFamily: 'var(--font)', color: 'var(--accent)', marginBottom: 16 }}>
                Total: Q{calcTotal().toFixed(2)}
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Procesando...' : 'Registrar Venta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal detalle */}
      {showDetail && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowDetail(null)}>
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>Venta #{showDetail}</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowDetail(null)}>✕</button>
            </div>
            {!detailData ? <div className="loading">Cargando...</div> : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                  <div><span style={{color:'var(--text2)',fontSize:12}}>CLIENTE</span><div>{detailData.cliente || '—'}</div></div>
                  <div><span style={{color:'var(--text2)',fontSize:12}}>EMPLEADO</span><div>{detailData.empleado}</div></div>
                  <div><span style={{color:'var(--text2)',fontSize:12}}>FECHA</span><div>{new Date(detailData.fecha).toLocaleString('es-GT')}</div></div>
                  <div><span style={{color:'var(--text2)',fontSize:12}}>ESTADO</span><div>
                    <span className={`badge badge-${detailData.estado === 'completada' ? 'green' : 'red'}`}>{detailData.estado}</span>
                  </div></div>
                </div>
                <table>
                  <thead><tr><th>Producto</th><th>Cant.</th><th>Precio Unit.</th><th>Subtotal</th></tr></thead>
                  <tbody>
                    {detailData.detalle?.map((d,i) => (
                      <tr key={i}>
                        <td>{d.producto}</td>
                        <td>{d.cantidad}</td>
                        <td>Q{parseFloat(d.precio_unit).toFixed(2)}</td>
                        <td className="num num-acc">Q{parseFloat(d.subtotal).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ textAlign: 'right', marginTop: 16, fontSize: 20, fontFamily: 'var(--font)', color: 'var(--accent)' }}>
                  Total: Q{parseFloat(detailData.total).toFixed(2)}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
