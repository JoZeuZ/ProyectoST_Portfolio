import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-CHANGE-IN-PRODUCTION';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '30d';

export const authService = {
  /**
   * Generar tokens JWT
   */
  generateTokens: (userId, rol) => {
    const accessToken = jwt.sign(
      { userId, rol },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    const refreshToken = jwt.sign(
      { userId, type: 'refresh' },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    );
    
    return { accessToken, refreshToken };
  },

  /**
   * Login de usuario
   */
  login: async (email, password) => {
    // Buscar usuario
    const user = await User.findOne({ email, activo: true });
    if (!user) {
      throw new Error('Credenciales inválidas');
    }
    
    // Verificar password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Credenciales inválidas');
    }
    
    // Actualizar último acceso
    user.ultimoAcceso = new Date();
    await user.save();
    
    // Generar tokens
    const tokens = authService.generateTokens(user._id, user.rol);
    
    return {
      user: {
        id: user._id,
        email: user.email,
        nombre: user.nombre,
        rol: user.rol
      },
      ...tokens
    };
  },

  /**
   * Registro de nuevo usuario (solo para crear admin inicial)
   */
  register: async (userData) => {
    // Verificar si el email ya existe
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }
    
    // Crear usuario
    const user = new User(userData);
    await user.save();
    
    // Generar tokens
    const tokens = authService.generateTokens(user._id, user.rol);
    
    return {
      user: {
        id: user._id,
        email: user.email,
        nombre: user.nombre,
        rol: user.rol
      },
      ...tokens
    };
  },

  /**
   * Verificar token JWT
   */
  verifyToken: (token) => {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Token inválido o expirado');
    }
  },

  /**
   * Refrescar access token
   */
  refreshAccessToken: async (refreshToken) => {
    try {
      const decoded = jwt.verify(refreshToken, JWT_SECRET);
      
      if (decoded.type !== 'refresh') {
        throw new Error('Token inválido');
      }
      
      // Buscar usuario
      const user = await User.findById(decoded.userId);
      if (!user || !user.activo) {
        throw new Error('Usuario no encontrado');
      }
      
      // Generar nuevo access token
      const accessToken = jwt.sign(
        { userId: user._id, rol: user.rol },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      
      return { accessToken };
    } catch (error) {
      throw new Error('Token de refresco inválido');
    }
  }
};

export default authService;
