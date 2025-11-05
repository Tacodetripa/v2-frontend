// src/pages/Kardex.jsx
import React, { useState, useEffect } from 'react';
import { Search, Calendar, Download, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../services/api';

export default function Kardex() {
  const [productos, setProductos] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [kardexData, setKardexData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');

  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      const data = await api.getProductos();
      setProductos(data);
    } catch (error) {
      console.error('Error cargando productos:', error);
      alert('Error al cargar productos');
    }
  };

  const loadKardex = async (productoId) => {
    if (!productoId) return;
    
    try {
      setLoading(true);
      const data = await api.getKardex(productoId, fechaDesde, fechaHasta);
      setKardexData(Array.isArray(data) ? data : data.movimientos || []);
    } catch (error) {
      console.error('Error cargando kardex:', error);
      alert('Error al cargar el kardex');
      setKardexData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProducto = async (productoId) => {
    const producto = productos.find(p => p.id.toString() === productoId);
    setProductoSeleccionado(producto);
    if (producto) {
      await loadKardex(productoId);
    }
  };

  const handleFiltrarFechas = () => {
    if (productoSeleccionado) {
      loadKardex(productoSeleccionado.id);
    }
  };

  const handleLimpiarFiltros = () => {
    setFechaDesde('');
    setFechaHasta('');
    if (productoSeleccionado) {
      loadKardex(productoSeleccionado.id);
    }
  };

  const calcularSaldoAcumulado = () => {
    let saldo = productoSeleccionado ? Number(productoSeleccionado.stockActual) : 0;
    const movimientosInversos = [...kardexData].reverse();
    
    return kardexData.map((mov, index) => {
      const cantidad = Number(mov.cantidad);
      const movInverso = movimientosInversos[kardexData.length - 1 - index];
      
      if (index === 0) {
        saldo = mov.tipo === 'ENTRADA' 
          ? saldo - cantidad 
          : saldo + cantidad;
      } else {
        saldo = movInverso.tipo === 'ENTRADA'
          ? saldo + Number(movimientosInversos[kardexData.length - index].cantidad)
          : saldo - Number(movimientosInversos[kardexData.length - index].cantidad);
      }
      
      return {
        ...mov,
        saldo: saldo
      };
    });
  };

  const getChartData = () => {
    const movimientosConSaldo = calcularSaldoAcumulado();
    return movimientosConSaldo.map(mov => ({
      fecha: new Date(mov.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }),
      stock: Number(mov.saldo || 0).toFixed(0)
    }));
  };

  const productosFiltrados = productos.filter(p => 
    p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.codigo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTotales = () => {
    const entradas = kardexData
      .filter(m => m.tipo === 'ENTRADA')
      .reduce((sum, m) => sum + Number(m.cantidad), 0);
    
    const salidas = kardexData
      .filter(m => m.tipo === 'SALIDA')
      .reduce((sum, m) => sum + Number(m.cantidad), 0);

    return { entradas, salidas };
  };

  const totales = getTotales();

  return (
    <div>
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-3 mb-6">
          <BarChart3 className="h-8 w-8 text-indigo-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Kardex de Productos</h2>
            <p className="text-gray-600">Historial detallado de movimientos por producto</p>
          </div>
        </div>

        {/* Product Selection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar y seleccionar producto
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por código o nombre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            {searchQuery && (
              <div className="mt-2 max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-lg">
                {productosFiltrados.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      handleSelectProducto(p.id.toString());
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-indigo-50 border-b border-gray-100 last:border-b-0"
                  >
                    <p className="font-medium text-gray-900">{p.nombre}</p>
                    <p className="text-sm text-gray-600">Código: {p.codigo} | Stock: {Number(p.stockActual).toFixed(0)}</p>
                  </button>
                ))}
                {productosFiltrados.length === 0 && (
                  <p className="px-4 py-2 text-gray-500">No se encontraron productos</p>
                )}
              </div>
            )}
          </div>

          {/* Date Filters */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha desde
              </label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha hasta
              </label>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleFiltrarFechas}
              disabled={!productoSeleccionado}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <Calendar className="h-4 w-4 inline mr-2" />
              Filtrar
            </button>
            <button
              onClick={handleLimpiarFiltros}
              disabled={!productoSeleccionado}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Selected Product Info */}
      {productoSeleccionado && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-600">Producto</p>
              <p className="text-lg font-bold text-gray-900">{productoSeleccionado.nombre}</p>
              <p className="text-sm text-gray-500">Código: {productoSeleccionado.codigo}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Stock Actual</p>
              <p className="text-2xl font-bold text-indigo-600">
                {Number(productoSeleccionado.stockActual).toFixed(0)}
              </p>
              <p className="text-sm text-gray-500">{productoSeleccionado.unidad}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Entradas</p>
              <p className="text-2xl font-bold text-green-600">
                {totales.entradas.toFixed(0)}
              </p>
              <p className="text-sm text-gray-500">{kardexData.filter(m => m.tipo === 'ENTRADA').length} movimientos</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Salidas</p>
              <p className="text-2xl font-bold text-red-600">
                {totales.salidas.toFixed(0)}
              </p>
              <p className="text-sm text-gray-500">{kardexData.filter(m => m.tipo === 'SALIDA').length} movimientos</p>
            </div>
          </div>
        </div>
      )}

      {/* Chart */}
      {productoSeleccionado && kardexData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Evolución del Stock</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={getChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fecha" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="stock" 
                stroke="#4f46e5" 
                strokeWidth={2}
                name="Stock"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Kardex Table */}
      {productoSeleccionado && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Detalle de Movimientos ({kardexData.length})
            </h3>
            <button className="inline-flex items-center px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                <p className="mt-4 text-gray-600">Cargando kardex...</p>
              </div>
            </div>
          ) : kardexData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entrada</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salida</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referencia</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsable</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {calcularSaldoAcumulado().map((mov) => (
                    <tr key={mov.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(mov.fecha).toLocaleDateString('es-MX', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          mov.tipo === 'ENTRADA' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {mov.tipo === 'ENTRADA' ? (
                            <TrendingUp className="h-3 w-3 mr-1" />
                          ) : (
                            <TrendingDown className="h-3 w-3 mr-1" />
                          )}
                          {mov.tipo}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                        {mov.tipo === 'ENTRADA' ? Number(mov.cantidad).toFixed(2) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                        {mov.tipo === 'SALIDA' ? Number(mov.cantidad).toFixed(2) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-600">
                        {Number(mov.saldo || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {mov.referencia || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {mov.responsable || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No hay movimientos para este producto</p>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!productoSeleccionado && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Selecciona un Producto
          </h3>
          <p className="text-gray-600">
            Busca y selecciona un producto para ver su historial de movimientos
          </p>
        </div>
      )}
    </div>
  );
}