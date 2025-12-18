import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { rateLimit } from "express-rate-limit";
import connectDB from "./config/db.js";
import { isDatabaseEmpty, seedDatabase } from "./config/seed.js";
import servicioRoutes from "./routes/servicio.routes.js";
import solicitudRoutes from "./routes/solicitud.routes.js";
import authRoutes from "./routes/auth.routes.js";

// Cargar variables de entorno
dotenv.config();

// Conectar a la base de datos y hacer seed si está vacía
const initializeDatabase = async () => {
  await connectDB();
  
  // Auto-seed solo en desarrollo y si BD está vacía
  if (process.env.NODE_ENV !== 'production') {
    const isEmpty = await isDatabaseEmpty();
    if (isEmpty) {
      console.log('\n🌱 Base de datos vacía detectada. Creando datos de prueba...\n');
      await seedDatabase();
    }
  }
};

initializeDatabase();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173", 
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  })
);
app.use(helmet());
app.use(express.json());

// ===========================
// RATE LIMITING (Protección DDoS)
// ===========================

// Rate limiter general para toda la API
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  // En desarrollo, límite más alto para permitir hot reload de React
  limit: process.env.NODE_ENV === 'development' 
    ? 1000 // Dev: 1000 requests/15min
    : parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // Prod: 100 requests/15min
  standardHeaders: 'draft-8', // RateLimit-* headers según estándar IETF
  legacyHeaders: false, // Deshabilitar X-RateLimit-* headers antiguos
  message: {
    success: false,
    message: 'Demasiadas solicitudes desde esta IP. Por favor, intente más tarde.'
  },
  // Skipear rate limit en desarrollo para la ruta de prueba
  skip: (req) => process.env.NODE_ENV === 'development' && req.path.startsWith('/api/test')
});

// Rate limiter estricto para endpoints de creación/modificación
const strictLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_STRICT_WINDOW_MS) || 60 * 60 * 1000, // 1 hora
  // En desarrollo, límite más alto
  limit: process.env.NODE_ENV === 'development'
    ? 200 // Dev: 200 requests/1h
    : parseInt(process.env.RATE_LIMIT_STRICT_MAX_REQUESTS) || 20, // Prod: 20 requests/1h
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Ha excedido el límite de solicitudes de creación. Intente en 1 hora.'
  }
});

// Rate limiter muy estricto para login (prevenir brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  // En desarrollo, límite más alto para testing
  limit: process.env.NODE_ENV === 'development' ? 50 : 5, // Dev: 50, Prod: 5 intentos
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Por favor, intente en 15 minutos.'
  }
});

// Aplicar rate limiters
app.use('/api/', generalLimiter); // Todas las rutas API

// Ruta de prueba
app.get("/api/test", (req, res) => {
  res.status(200).json({ status: "OK", message: "API funcionando correctamente" });
});

// Registrar las rutas
app.use("/api/auth", authLimiter, authRoutes); // Rate limit estricto para login
app.use("/api/servicios", servicioRoutes);
app.use("/api/solicitudes", solicitudRoutes);

// Aplicar rate limiter estricto solo a POST de solicitudes (público)
app.post('/api/solicitudes', strictLimiter);

// Middleware para manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Error interno del servidor",
    error: process.env.NODE_ENV === "development" ? err.message : {}
  });
});

// Middleware para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Ruta no encontrada"
  });
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});

export default app;
