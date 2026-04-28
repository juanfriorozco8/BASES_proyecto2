const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const api = {
  // Auth
  login:   (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout:  ()                => request('/auth/logout', { method: 'POST' }),
  me:      ()                => request('/auth/me'),

  // Productos
  getProductos:    ()       => request('/productos'),
  getProducto:     (id)     => request(`/productos/${id}`),
  createProducto:  (data)   => request('/productos', { method: 'POST', body: JSON.stringify(data) }),
  updateProducto:  (id, d)  => request(`/productos/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteProducto:  (id)     => request(`/productos/${id}`, { method: 'DELETE' }),
  getStockBajo:    ()       => request('/productos/stock-bajo'),

  // Clientes
  getClientes:    ()       => request('/clientes'),
  createCliente:  (data)   => request('/clientes', { method: 'POST', body: JSON.stringify(data) }),
  updateCliente:  (id, d)  => request(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteCliente:  (id)     => request(`/clientes/${id}`, { method: 'DELETE' }),

  // Ventas
  getVentas:    ()      => request('/ventas'),
  getVenta:     (id)    => request(`/ventas/${id}`),
  createVenta:  (data)  => request('/ventas', { method: 'POST', body: JSON.stringify(data) }),
  anularVenta:  (id)    => request(`/ventas/${id}/anular`, { method: 'PUT' }),

  // Catálogos
  getCategorias:    ()      => request('/categorias'),
  createCategoria:  (data)  => request('/categorias', { method: 'POST', body: JSON.stringify(data) }),
  updateCategoria:  (id, d) => request(`/categorias/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteCategoria:  (id)    => request(`/categorias/${id}`, { method: 'DELETE' }),

  getProveedores:    ()      => request('/proveedores'),
  createProveedor:   (data)  => request('/proveedores', { method: 'POST', body: JSON.stringify(data) }),
  updateProveedor:   (id, d) => request(`/proveedores/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteProveedor:   (id)    => request(`/proveedores/${id}`, { method: 'DELETE' }),

  // Reportes
  getReporteCategoria:    () => request('/reportes/ventas-por-categoria'),
  getTopProductos:        () => request('/reportes/top-productos'),
  getClientesFrecuentes:  () => request('/reportes/clientes-frecuentes'),
  getVentasPorMes:        () => request('/reportes/ventas-por-mes'),
  getEmpleadosRendimiento:() => request('/reportes/empleados-rendimiento'),
  getProductosSinVentas:  () => request('/reportes/productos-sin-ventas'),
  getVistaDettalle:       () => request('/reportes/ventas-detalle-view'),

  exportCSV: (tipo) => {
    window.open(`${BASE}/reportes/export-csv/${tipo}`, '_blank');
  },
};
