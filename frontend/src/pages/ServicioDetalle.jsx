import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import SEO from '../components/SEO';

export default function ServicioDetalle() {
  const { id } = useParams();
  const [servicio, setServicio] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    const obtenerServicio = async () => {
      try {
        setCargando(true);
        setError(null);
        
        // Validar que el ID existe y no es undefined
        if (!id || id === 'undefined') {
          setError('ID de servicio no válido');
          setCargando(false);
          return;
        }
        
        const response = await api.servicios.getById(id);
        
        if (response.success) {
          setServicio(response.data);
          
          // Precargar la imagen
          if (response.data.imagenUrl) {
            const img = new Image();
            img.src = response.data.imagenUrl;
            img.onload = () => setImgLoaded(true);
          } else {
            setImgLoaded(true);
          }
        } else {
          setError('No se pudo cargar el servicio');
        }
      } catch (error) {
        console.error('Error:', error);
        setError('Error al cargar el servicio. Intente nuevamente más tarde.');
      } finally {
        setCargando(false);
      }
    };

    if (id && id !== 'undefined') {
      obtenerServicio();
    } else {
      setError('ID de servicio no válido');
      setCargando(false);
    }

    // Retornar al inicio de la página cuando se carga el componente
    window.scrollTo(0, 0);
  }, [id]);

  if (cargando) {
    return (
      <div className="pt-16 min-h-screen flex justify-center items-center bg-neutral-50 dark:bg-neutral-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !servicio) {
    return (
      <div className="pt-24 px-4 min-h-screen bg-neutral-50 dark:bg-neutral-900">
        <div className="container mx-auto max-w-3xl text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-800 dark:text-neutral-200 mb-4">
            {error || 'Servicio no encontrado'}
          </h1>
          <Link to="/servicios" className="btn-primary">
            Volver a servicios
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 transition-colors duration-300">
      <SEO 
        title={`${servicio.nombre} - Servicio Técnico`}
        description={servicio.descripcion}
        canonicalUrl={`/servicios/${id}`}
        keywords={[servicio.nombre, servicio.categoria, 'servicio técnico', 'reparación', 'Los Ángeles']}
      />
      
      {/* Hero Section con imagen de fondo */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
        {/* Imagen de fondo */}
        <div className="absolute inset-0">
          <img 
            src={servicio.imagenUrl || "https://placehold.co/1200x600/3B82F6/FFFFFF/png?text=Servicio"}
            className={`w-full h-full object-cover transition-opacity duration-700 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            alt={servicio.nombre}
            onLoad={() => setImgLoaded(true)}
          />
          {/* Overlay oscuro */}
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-900/70 via-neutral-900/50 to-neutral-900/80"></div>
        </div>
        
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-800">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
          </div>
        )}
        
        {/* Contenido del hero */}
        <div className="relative h-full container mx-auto px-4 flex flex-col justify-end pb-12">
          {/* Breadcrumbs */}
          <div className="flex items-center mb-4 text-sm text-white/80">
            <Link to="/" className="hover:text-white transition-colors">Inicio</Link>
            <span className="mx-2">/</span>
            <Link to="/servicios" className="hover:text-white transition-colors">Servicios</Link>
            <span className="mx-2">/</span>
            <span className="text-white font-medium">{servicio.nombre}</span>
          </div>
          
          {/* Categoría badge */}
          <div className="mb-3">
            <span className="inline-block bg-accent/90 text-white px-4 py-1 rounded-full text-sm font-semibold">
              {servicio.categoria === 'reparacion' && 'Reparación'}
              {servicio.categoria === 'mantenimiento' && 'Mantenimiento'}
              {servicio.categoria === 'formateo' && 'Formateo'}
              {servicio.categoria === 'limpieza' && 'Limpieza'}
              {servicio.categoria === 'instalacion' && 'Instalación'}
              {servicio.categoria === 'otro' && 'Otro servicio'}
            </span>
          </div>
          
          {/* Título */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 font-serif max-w-3xl">
            {servicio.nombre}
          </h1>
          
          {/* Precio y duración */}
          <div className="flex flex-wrap items-center gap-4 text-white">
            <div className="flex items-center gap-2">
              <span className="i-carbon-currency text-2xl"></span>
              <span className="text-3xl font-bold">${servicio.precio.toLocaleString()}</span>
            </div>
            {servicio.duracionEstimada && (
              <>
                <span className="text-white/40">•</span>
                <div className="flex items-center gap-2">
                  <span className="i-carbon-time text-xl"></span>
                  <span className="text-lg">{servicio.duracionEstimada}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Contenido principal */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Columna principal - Descripción */}
            <div className="md:col-span-2 space-y-8">
              {/* Descripción */}
              <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-6 sm:p-8">
                <h2 className="text-2xl font-bold mb-4 text-neutral-900 dark:text-white flex items-center gap-2">
                  <span className="i-carbon-information text-primary"></span>
                  Descripción del Servicio
                </h2>
                <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed text-lg">
                  {servicio.descripcion}
                </p>
              </div>
              
              {/* Características incluidas */}
              <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-6 sm:p-8">
                <h2 className="text-2xl font-bold mb-6 text-neutral-900 dark:text-white flex items-center gap-2">
                  <span className="i-carbon-checkmark-outline text-primary"></span>
                  ¿Qué incluye?
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <span className="i-carbon-checkmark-filled text-green-500 text-xl mt-1 flex-shrink-0"></span>
                    <span className="text-neutral-600 dark:text-neutral-300">Diagnóstico completo</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="i-carbon-checkmark-filled text-green-500 text-xl mt-1 flex-shrink-0"></span>
                    <span className="text-neutral-600 dark:text-neutral-300">Garantía del servicio</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="i-carbon-checkmark-filled text-green-500 text-xl mt-1 flex-shrink-0"></span>
                    <span className="text-neutral-600 dark:text-neutral-300">Asesoría técnica</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="i-carbon-checkmark-filled text-green-500 text-xl mt-1 flex-shrink-0"></span>
                    <span className="text-neutral-600 dark:text-neutral-300">Soporte post-servicio</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Sidebar - CTA y detalles */}
            <div className="md:col-span-1 space-y-6">
              {/* Card de solicitud */}
              <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-6 sticky top-24">
                <div className="text-center mb-6">
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-2">Precio del servicio</p>
                  <p className="text-4xl font-bold text-primary mb-4">${servicio.precio.toLocaleString()}</p>
                  <div className="h-px bg-neutral-200 dark:bg-neutral-700"></div>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600 dark:text-neutral-400">Categoría</span>
                    <span className="font-semibold text-neutral-900 dark:text-white capitalize">
                      {servicio.categoria}
                    </span>
                  </div>
                  {servicio.duracionEstimada && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-neutral-600 dark:text-neutral-400">Duración</span>
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {servicio.duracionEstimada}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600 dark:text-neutral-400">Disponibilidad</span>
                    <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 font-semibold">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      Disponible
                    </span>
                  </div>
                </div>
                
                <Link 
                  to="/#contacto" 
                  className="btn-primary w-full text-center mb-3 flex items-center justify-center gap-2"
                >
                  <span className="i-carbon-send"></span>
                  Solicitar Servicio
                </Link>
                
                <Link 
                  to="/servicios" 
                  className="btn bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600 w-full text-center flex items-center justify-center gap-2"
                >
                  <span className="i-carbon-arrow-left"></span>
                  Ver más servicios
                </Link>
              </div>
              
              {/* Card de contacto */}
              <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-6 border-2 border-primary-200 dark:border-primary-800">
                <div className="flex items-start gap-3 mb-3">
                  <span className="i-carbon-help text-primary text-2xl"></span>
                  <div>
                    <h3 className="font-bold text-neutral-900 dark:text-white mb-1">¿Tienes dudas?</h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-300">
                      Contáctanos y te ayudaremos con cualquier consulta sobre este servicio.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}