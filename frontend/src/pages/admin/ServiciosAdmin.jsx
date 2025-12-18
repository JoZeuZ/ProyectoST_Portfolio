import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  IconPlus, 
  IconEdit, 
  IconTrash, 
  IconEye,
  IconSearch,
  IconFilter
} from '@tabler/icons-react';
import SEO from '../../components/SEO';
import api from '../../utils/api';

export default function ServiciosAdmin() {
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState('todas');
  const [filterActivo, setFilterActivo] = useState('todos');

  const categorias = [
    { value: 'todas', label: 'Todas las categorías' },
    { value: 'formateo', label: 'Formateo' },
    { value: 'mantenimiento', label: 'Mantenimiento' },
    { value: 'reparacion', label: 'Reparación' },
    { value: 'instalacion', label: 'Instalación' },
    { value: 'limpieza', label: 'Limpieza' },
    { value: 'otro', label: 'Otro' }
  ];

  useEffect(() => {
    fetchServicios();
  }, []);

  const fetchServicios = async () => {
    try {
      setLoading(true);
      const response = await api.get('/servicios', {}, false); // Sin caché
      if (response.success) {
        setServicios(response.data);
      }
    } catch (error) {
      console.error('Error cargando servicios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar el servicio "${nombre}"?`)) {
      return;
    }

    try {
      const response = await api.delete(`/servicios/${id}`);
      if (response.success) {
        // El backend hace soft delete (marca activo: false)
        // Actualizar el servicio en el estado local
        setServicios(servicios.map(s => 
          s._id === id ? { ...s, activo: false } : s
        ));
        // Limpiar caché de servicios
        api.utils.clearCache('/servicios');
        alert('Servicio desactivado correctamente');
      }
    } catch (error) {
      console.error('Error eliminando servicio:', error);
      alert('Error al eliminar el servicio');
    }
  };

  const toggleActivo = async (servicio) => {
    try {
      const response = await api.put(`/servicios/${servicio._id}`, {
        ...servicio,
        activo: !servicio.activo
      });
      
      if (response.success) {
        setServicios(servicios.map(s => 
          s._id === servicio._id ? { ...s, activo: !s.activo } : s
        ));
        // Limpiar caché de servicios
        api.utils.clearCache('/servicios');
      }
    } catch (error) {
      console.error('Error actualizando servicio:', error);
      alert('Error al actualizar el servicio');
    }
  };

  // Filtrar servicios
  const serviciosFiltrados = servicios.filter(servicio => {
    const matchSearch = servicio.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       servicio.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategoria = filterCategoria === 'todas' || servicio.categoria === filterCategoria;
    const matchActivo = filterActivo === 'todos' || 
                       (filterActivo === 'activos' && servicio.activo) ||
                       (filterActivo === 'inactivos' && !servicio.activo);
    
    return matchSearch && matchCategoria && matchActivo;
  });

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
        title="Gestión de Servicios - Panel Admin"
        description="Administración de servicios"
        robots="noindex, nofollow"
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Gestión de Servicios
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {serviciosFiltrados.length} servicio{serviciosFiltrados.length !== 1 ? 's' : ''} encontrado{serviciosFiltrados.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link
            to="/gestion/servicios/nuevo"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 
                     text-white rounded-lg transition-colors"
          >
            <IconPlus className="w-5 h-5" />
            Nuevo Servicio
          </Link>
        </div>

        {/* Filtros */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Búsqueda */}
            <div className="relative">
              <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar servicios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filtro Categoría */}
            <div className="relative">
              <IconFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={filterCategoria}
                onChange={(e) => setFilterCategoria(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categorias.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Filtro Estado */}
            <div>
              <select
                value={filterActivo}
                onChange={(e) => setFilterActivo(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="todos">Todos los estados</option>
                <option value="activos">Solo activos</option>
                <option value="inactivos">Solo inactivos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tabla de Servicios */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          {serviciosFiltrados.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                No se encontraron servicios con los filtros aplicados
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Servicio
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Categoría
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Precio
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                  {serviciosFiltrados.map((servicio) => (
                    <tr key={servicio._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {servicio.nombre}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                            {servicio.descripcion}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-medium rounded-full
                                     bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                          {servicio.categoria}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">
                        ${servicio.precio.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleActivo(servicio)}
                          className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                            servicio.activo
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }`}
                        >
                          {servicio.activo ? 'Activo' : 'Inactivo'}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/servicios/${servicio._id}`}
                            target="_blank"
                            className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 
                                     rounded-lg transition-colors"
                            title="Ver en sitio público"
                          >
                            <IconEye className="w-5 h-5" />
                          </Link>
                          <Link
                            to={`/gestion/servicios/${servicio._id}/editar`}
                            className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 
                                     rounded-lg transition-colors"
                            title="Editar"
                          >
                            <IconEdit className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(servicio._id, servicio.nombre)}
                            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 
                                     rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <IconTrash className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
