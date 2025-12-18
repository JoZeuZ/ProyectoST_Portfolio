import { authService } from '../services/auth.service.js';
import User from '../models/user.model.js';

/**
 * Middleware de autenticación
 * Verifica que el request tenga un token JWT válido
 */
export const authenticate = async (req, res, next) => {
  try {
    // Obtener token del header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No se proporcionó token de autenticación'
      });
    }
    
    // Extraer token (remover "Bearer ")
    const token = authHeader.substring(7);
    
    // Verificar token
    const decoded = authService.verifyToken(token);
    
    // Verificar que el usuario aún existe y está activo
    const user = await User.findById(decoded.userId);
    if (!user || !user.activo) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado o inactivo'
      });
    }
    
    // Agregar datos del usuario al request
    req.user = {
      userId: decoded.userId,
      rol: decoded.rol,
      email: user.email,
      nombre: user.nombre
    };
    
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Token inválido o expirado'
    });
  }
};

/**
 * Middleware para verificar rol de administrador
 * Debe usarse después de authenticate
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autenticación requerida'
    });
  }
  
  if (req.user.rol !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requieren permisos de administrador.'
    });
  }
  
  next();
};

/**
 * Middleware opcional de autenticación
 * Intenta autenticar pero no falla si no hay token
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = authService.verifyToken(token);
      
      const user = await User.findById(decoded.userId);
      if (user && user.activo) {
        req.user = {
          userId: decoded.userId,
          rol: decoded.rol,
          email: user.email,
          nombre: user.nombre
        };
      }
    }
  } catch (error) {
    // Ignorar errores en autenticación opcional
  }
  
  next();
};
