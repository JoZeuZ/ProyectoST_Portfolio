import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  IconEye,
  IconSearch,
  IconFilter,
  IconClock,
  IconCheck,
  IconX,
  IconAlertCircle
} from '@tabler/icons-react';
import SEO from '../../components/SEO';
import api from '../../utils/api';

export default function SolicitudesAdmin() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('todos');

  const estados = [
    { value: 'todos', label: 'Todos los estados' },
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'en_revisión', label: 'En Revisión' },
    { value: 'diagnosticado', label: 'Diagnosticado' },
    { value: 'en_reparación', label: 'En Reparación' },
    { value: 'completado', label: 'Completado' },
    { value: 'entregado', label: 'Entregado' },
    { value: 'cancelado', label: 'Cancelado' }
  ];

  const getEstadoConfig = (estado) => {
    const configs = {
      'pendiente': { 
        color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
        icon: IconClock
      },
      'en_revisión': { 
        color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        icon: IconAlertCircle
      },
      'diagnosticado': { 
        color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300',
        icon: IconAlertCircle
      },
      'en_reparación': { 
        color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
        icon: IconClock
      },
      'completado': { 
        color: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
        icon: IconCheck
      },
      'entregado': { 
        color: 'bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300',
        icon: IconCheck
      },
      'cancelado': { 
        color: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
        icon: IconX
      }
    };
    return configs[estado] || configs['pendiente'];
  };

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const fetchSolicitudes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/solicitudes', {}, false);
      if (response.success) {
        setSolicitudes(response.data);
      }
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar solicitudes
  const solicitudesFiltradas = solicitudes.filter(solicitud => {
    const matchSearch = 
      solicitud.nombreCliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      solicitud.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      solicitud.telefono.includes(searchTerm) ||
      solicitud.detalleProblema.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchEstado = filterEstado === 'todos' || solicitud.estado === filterEstado;
    
    return matchSearch && matchEstado;
  });

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title="Gestión de Solicitudes - Panel Admin"
        description="Administración de solicitudes de clientes"
        robots="noindex, nofollow"
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Gestión de Solicitudes
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {solicitudesFiltradas.length} solicitud{solicitudesFiltradas.length !== 1 ? 'es' : ''} encontrada{solicitudesFiltradas.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Búsqueda */}
            <div className="relative">
              <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por cliente, email, teléfono o problema..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filtro Estado */}
            <div className="relative">
              <IconFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {estados.map(est => (
                  <option key={est.value} value={est.value}>{est.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tabla de Solicitudes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          {solicitudesFiltradas.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                No se encontraron solicitudes con los filtros aplicados
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Contacto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Problema
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                  {solicitudesFiltradas.map((solicitud) => {
                    const estadoConfig = getEstadoConfig(solicitud.estado);
                    const EstadoIcon = estadoConfig.icon;
                    
                    return (
                      <tr key={solicitud._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">
                              {solicitud.nombreCliente}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {solicitud.tipoEquipo}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="text-gray-900 dark:text-white">{solicitud.email}</div>
                            <div className="text-gray-500 dark:text-gray-400">{solicitud.telefono}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white line-clamp-2 max-w-xs">
                            {solicitud.detalleProblema}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${estadoConfig.color}`}>
                            <EstadoIcon className="w-3 h-3" />
                            {solicitud.estado.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(solicitud.createdAt)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/gestion/solicitudes/${solicitud._id}`}
                              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 
                                       rounded-lg transition-colors"
                              title="Ver detalles"
                            >
                              <IconEye className="w-5 h-5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Resumen por Estado */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {estados.slice(1).map(estado => {
            const count = solicitudes.filter(s => s.estado === estado.value).length;
            const config = getEstadoConfig(estado.value);
            return (
              <button
                key={estado.value}
                onClick={() => setFilterEstado(estado.value)}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  filterEstado === estado.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{count}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{estado.label}</div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
