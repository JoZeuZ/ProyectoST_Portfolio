import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
  IconArrowLeft, 
  IconDeviceFloppy,
  IconUser,
  IconMail,
  IconPhone,
  IconDeviceDesktop,
  IconCalendar,
  IconCurrencyDollar,
  IconFileText,
  IconTrash
} from '@tabler/icons-react';
import SEO from '../../components/SEO';
import api from '../../utils/api';

export default function DetalleSolicitud() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [solicitud, setSolicitud] = useState(null);
  const [servicio, setServicio] = useState(null);
  
  const [formData, setFormData] = useState({
    estado: '',
    fechaCita: '',
    presupuesto: '',
    notas: ''
  });

  const estados = [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'en_revisión', label: 'En Revisión' },
    { value: 'diagnosticado', label: 'Diagnosticado' },
    { value: 'en_reparación', label: 'En Reparación' },
    { value: 'completado', label: 'Completado' },
    { value: 'entregado', label: 'Entregado' },
    { value: 'cancelado', label: 'Cancelado' }
  ];

  const tiposEquipo = {
    'desktop': 'PC de Escritorio',
    'laptop': 'Laptop/Notebook',
    'tablet': 'Tablet',
    'smartphone': 'Smartphone',
    'impresora': 'Impresora',
    'otro': 'Otro'
  };

  useEffect(() => {
    fetchSolicitud();
  }, [id]);

  const fetchSolicitud = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/solicitudes/${id}`, {}, false);
      
      if (response.success) {
        const sol = response.data;
        setSolicitud(sol);
        
        // Cargar información del servicio si existe
        if (sol.servicio) {
          const servicioId = typeof sol.servicio === 'object' ? sol.servicio._id : sol.servicio;
          const servicioRes = await api.get(`/servicios/${servicioId}`, {}, false);
          if (servicioRes.success) {
            setServicio(servicioRes.data);
          }
        }
        
        setFormData({
          estado: sol.estado || 'pendiente',
          fechaCita: sol.fechaCita ? new Date(sol.fechaCita).toISOString().slice(0, 16) : '',
          presupuesto: sol.presupuesto || '',
          notas: sol.notas || ''
        });
      } else {
        alert('Solicitud no encontrada');
        navigate('/gestion/solicitudes');
      }
    } catch (error) {
      console.error('Error cargando solicitud:', error);
      alert('Error al cargar la solicitud');
      navigate('/gestion/solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      
      const dataToSend = {
        estado: formData.estado,
        fechaCita: formData.fechaCita || null,
        presupuesto: formData.presupuesto ? Number(formData.presupuesto) : null,
        notas: formData.notas
      };

      const response = await api.put(`/solicitudes/${id}`, dataToSend);

      if (response.success) {
        alert('Solicitud actualizada correctamente');
        navigate('/gestion/solicitudes');
      } else {
        alert(response.message || 'Error al actualizar la solicitud');
      }
    } catch (error) {
      console.error('Error actualizando solicitud:', error);
      alert('Error al actualizar la solicitud');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`¿Estás seguro de eliminar esta solicitud de ${solicitud.nombreCliente}?`)) {
      return;
    }

    try {
      const response = await api.delete(`/solicitudes/${id}`);
      if (response.success) {
        alert('Solicitud eliminada correctamente');
        navigate('/gestion/solicitudes');
      }
    } catch (error) {
      console.error('Error eliminando solicitud:', error);
      alert('Error al eliminar la solicitud');
    }
  };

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

  if (!solicitud) return null;

  return (
    <>
      <SEO 
        title={`Solicitud de ${solicitud.nombreCliente} - Panel Admin`}
        description="Detalle de solicitud"
        robots="noindex, nofollow"
      />

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/gestion/solicitudes')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <IconArrowLeft className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Solicitud de {solicitud.nombreCliente}
              </h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Creada el {formatDate(solicitud.createdAt)}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 text-red-600 dark:text-red-400 
                     hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <IconTrash className="w-5 h-5" />
            Eliminar
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información del Cliente */}
          <div className="lg:col-span-2 space-y-6">
            {/* Datos del Cliente */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Información del Cliente
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <IconUser className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Nombre</div>
                    <div className="font-medium text-gray-900 dark:text-white">{solicitud.nombreCliente}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <IconMail className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Email</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      <a href={`mailto:${solicitud.email}`} className="hover:text-blue-600">
                        {solicitud.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <IconPhone className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Teléfono</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      <a href={`tel:${solicitud.telefono}`} className="hover:text-blue-600">
                        {solicitud.telefono}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                    <IconDeviceDesktop className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Tipo de Equipo</div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {tiposEquipo[solicitud.tipoEquipo]}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Descripción del Problema */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Descripción del Problema
              </h2>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                  {solicitud.detalleProblema}
                </p>
              </div>
            </div>

            {/* Servicio Solicitado */}
            {servicio && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Servicio Solicitado
                </h2>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">{servicio.nombre}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{servicio.descripcion}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Precio: <span className="font-medium text-gray-900 dark:text-white">
                          ${servicio.precio.toLocaleString()}
                        </span>
                      </span>
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                        {servicio.categoria}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Formulario de Gestión */}
          <div className="lg:col-span-1">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-4 sticky top-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Gestión de Solicitud
              </h2>

              {/* Estado */}
              <div>
                <label htmlFor="estado" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Estado *
                </label>
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {estados.map(est => (
                    <option key={est.value} value={est.value}>{est.label}</option>
                  ))}
                </select>
              </div>

              {/* Fecha de Cita */}
              <div>
                <label htmlFor="fechaCita" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <IconCalendar className="inline w-4 h-4 mr-1" />
                  Fecha de Cita
                </label>
                <input
                  type="datetime-local"
                  id="fechaCita"
                  name="fechaCita"
                  value={formData.fechaCita}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Presupuesto */}
              <div>
                <label htmlFor="presupuesto" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <IconCurrencyDollar className="inline w-4 h-4 mr-1" />
                  Presupuesto
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    id="presupuesto"
                    name="presupuesto"
                    value={formData.presupuesto}
                    onChange={handleChange}
                    min="0"
                    step="1000"
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                             focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Notas */}
              <div>
                <label htmlFor="notas" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <IconFileText className="inline w-4 h-4 mr-1" />
                  Notas Internas
                </label>
                <textarea
                  id="notas"
                  name="notas"
                  value={formData.notas}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Notas sobre el diagnóstico, reparación, etc..."
                />
              </div>

              {/* Botón Guardar */}
              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 
                         text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <IconDeviceFloppy className="w-5 h-5" />
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
