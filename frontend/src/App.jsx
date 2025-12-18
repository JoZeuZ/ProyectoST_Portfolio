import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import { WhatsappButton } from './components/WspButton';
import BackToTop from './components/BackToTop';
import { ThemeProvider } from './contexts/ThemeContext';

// Carga perezosa de las páginas públicas
const Home = lazy(() => import('./pages/Home'));
const Servicios = lazy(() => import('./pages/Servicios'));
const ServicioDetalle = lazy(() => import('./pages/ServicioDetalle'));
const SeguimientoSolicitud = lazy(() => import('./pages/SeguimientoSolicitud'));
const Portfolio = lazy(() => import('./pages/Portfolio'));

// Carga perezosa del panel admin (no impacta al usuario público)
const Login = lazy(() => import('./pages/admin/Login'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ServiciosAdmin = lazy(() => import('./pages/admin/ServiciosAdmin'));
const NuevoServicio = lazy(() => import('./pages/admin/NuevoServicio'));
const EditarServicio = lazy(() => import('./pages/admin/EditarServicio'));
const SolicitudesAdmin = lazy(() => import('./pages/admin/SolicitudesAdmin'));
const DetalleSolicitud = lazy(() => import('./pages/admin/DetalleSolicitud'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'));

// Componente de carga para páginas con Suspense
function PageLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="text-center">
        <div className="inline-block w-10 h-10 border-3 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300 text-sm">Cargando página...</p>
      </div>
    </div>
  );
}

function App() {
  const location = useLocation();
  // Verificar si estamos en una ruta del panel admin
  const isAdminRoute = location.pathname.startsWith('/gestion');

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white transition-colors duration-300">
        {/* Mostrar NavBar solo en rutas públicas */}
        {!isAdminRoute && <NavBar />}
        
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<Home />} />
            <Route path="/servicios" element={<Servicios />} />
            <Route path="/servicios/:id" element={<ServicioDetalle />} />
            <Route path="/seguimiento" element={<SeguimientoSolicitud />} />
            <Route path="/dev" element={<Portfolio />} />
            
            {/* Rutas de administración (ocultas) */}
            <Route path="/gestion/login" element={<Login />} />
            <Route path="/gestion" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="servicios" element={<ServiciosAdmin />} />
                <Route path="servicios/nuevo" element={<NuevoServicio />} />
                <Route path="servicios/:id/editar" element={<EditarServicio />} />
                <Route path="solicitudes" element={<SolicitudesAdmin />} />
                <Route path="solicitudes/:id" element={<DetalleSolicitud />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
        
        {/* Mostrar WhatsApp y BackToTop solo en rutas públicas */}
        {!isAdminRoute && (
          <>
            <WhatsappButton number="123456789" />
            <BackToTop />
          </>
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;