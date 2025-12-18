import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  IconFileText, 
  IconMessage2, 
  IconBriefcase,
  IconUsers,
  IconTrendingUp,
  IconClock
} from '@tabler/icons-react';
import SEO from '../../components/SEO';
import api from '../../utils/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    servicios: 0,
    solicitudes: 0,
    portfolio: 0,
    pendientes: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Obtener servicios (solo activos para el conteo)
      const serviciosRes = await api.get('/servicios', {}, false);
      const totalServicios = serviciosRes.success 
        ? serviciosRes.data.filter(s => s.activo).length 
        : 0;
      
      // Obtener solicitudes
      const solicitudesRes = await api.get('/solicitudes', {}, false);
      const totalSolicitudes = solicitudesRes.success ? solicitudesRes.data.length : 0;
      const pendientes = solicitudesRes.success 
        ? solicitudesRes.data.filter(s => s.estado === 'pendiente').length 
        : 0;
      
      setStats({
        servicios: totalServicios,
        solicitudes: totalSolicitudes,
        portfolio: 0, // Por ahora 0, se implementará en próxima fase
        pendientes: pendientes
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Servicios',
      value: stats.servicios,
      icon: IconFileText,
      color: 'blue',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400',
      link: '/gestion/servicios'
    },
    {
      title: 'Solicitudes',
      value: stats.solicitudes,
      icon: IconMessage2,
      color: 'green',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400',
      link: '/gestion/solicitudes'
    },
    {
      title: 'Portfolio',
      value: stats.portfolio,
      icon: IconBriefcase,
      color: 'purple',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400',
      link: '/gestion/portfolio'
    },
    {
      title: 'Pendientes',
      value: stats.pendientes,
      icon: IconClock,
      color: 'orange',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20',
      textColor: 'text-orange-600 dark:text-orange-400',
      link: '/gestion/solicitudes?estado=pendiente'
    }
  ];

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
        title="Dashboard - Panel de Gestión"
        description="Panel de administración"
        robots="noindex, nofollow"
      />

      <div className="space-y-6">
        {/* Welcome */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Bienvenido al Panel de Gestión
          </h2>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Resumen de tu sitio web
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => (
            <Link
              key={stat.title}
              to={stat.link}
              className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`w-8 h-8 ${stat.textColor}`} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Acciones Rápidas
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/gestion/servicios/nuevo"
              className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 
                       rounded-lg hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 
                       transition-colors group"
            >
              <IconFileText className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                Nuevo Servicio
              </span>
            </Link>
            
            <Link
              to="/gestion/portfolio/nuevo"
              className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 
                       rounded-lg hover:border-purple-500 dark:hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/10 
                       transition-colors group"
            >
              <IconBriefcase className="w-6 h-6 text-gray-400 group-hover:text-purple-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400">
                Nuevo Proyecto
              </span>
            </Link>
            
            <Link
              to="/gestion/solicitudes"
              className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 
                       rounded-lg hover:border-green-500 dark:hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/10 
                       transition-colors group"
            >
              <IconMessage2 className="w-6 h-6 text-gray-400 group-hover:text-green-500" />
              <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-green-600 dark:group-hover:text-green-400">
                Ver Solicitudes
              </span>
            </Link>
          </div>
        </div>

        {/* Recent Activity (Placeholder) */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Actividad Reciente
          </h3>
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <IconTrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hay actividad reciente</p>
          </div>
        </div>
      </div>
    </>
  );
}
