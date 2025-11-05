// src/services/api.js
const API_BASE = 'http://localhost:3000';

class ApiService {
  // Productos
  async getProductos(params = {}) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE}/productos?${query}`);
    if (!response.ok) throw new Error('Error al cargar productos');
    return response.json();
  }

  async getProducto(id) {
    const response = await fetch(`${API_BASE}/productos/${id}`);
    if (!response.ok) throw new Error('Error al cargar producto');
    return response.json();
  }

  async createProducto(data) {
    const response = await fetch(`${API_BASE}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al crear producto');
    return response.json();
  }

  async updateProducto(id, data) {
    const response = await fetch(`${API_BASE}/productos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al actualizar producto');
    return response.json();
  }

  async getAlertasStock() {
    const response = await fetch(`${API_BASE}/productos/alertas`);
    if (!response.ok) throw new Error('Error al cargar alertas');
    return response.json();
  }

  // Movimientos
  async getMovimientos(params = {}) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE}/movimientos?${query}`);
    if (!response.ok) throw new Error('Error al cargar movimientos');
    return response.json();
  }

  async createMovimiento(data) {
    const response = await fetch(`${API_BASE}/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al crear movimiento');
    return response.json();
  }

  async getKardex(productoId, desde, hasta) {
    const params = new URLSearchParams();
    if (desde) params.append('desde', desde);
    if (hasta) params.append('hasta', hasta);
    const response = await fetch(`${API_BASE}/movimientos/kardex/${productoId}?${params}`);
    if (!response.ok) throw new Error('Error al cargar kardex');
    return response.json();
  }

  // Proveedores
  async getProveedores() {
    const response = await fetch(`${API_BASE}/proveedores`);
    if (!response.ok) throw new Error('Error al cargar proveedores');
    return response.json();
  }

  async getProveedor(id) {
    const response = await fetch(`${API_BASE}/proveedores/${id}`);
    if (!response.ok) throw new Error('Error al cargar proveedor');
    return response.json();
  }

  async createProveedor(data) {
    const response = await fetch(`${API_BASE}/proveedores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al crear proveedor');
    return response.json();
  }

  async updateProveedor(id, data) {
    const response = await fetch(`${API_BASE}/proveedores/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al actualizar proveedor');
    return response.json();
  }

  // Clientes
  async getClientes() {
    const response = await fetch(`${API_BASE}/clientes`);
    if (!response.ok) throw new Error('Error al cargar clientes');
    return response.json();
  }

  async getCliente(id) {
    const response = await fetch(`${API_BASE}/clientes/${id}`);
    if (!response.ok) throw new Error('Error al cargar cliente');
    return response.json();
  }

  async createCliente(data) {
    const response = await fetch(`${API_BASE}/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al crear cliente');
    return response.json();
  }

  async updateCliente(id, data) {
    const response = await fetch(`${API_BASE}/clientes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Error al actualizar cliente');
    return response.json();
  }
}

export default new ApiService();