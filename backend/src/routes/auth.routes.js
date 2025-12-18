import express from 'express';
import { authService } from '../services/auth.service.js';
import { validate } from '../middlewares/validate.middleware.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { loginSchema, registerSchema, refreshTokenSchema } from '../validations/auth.validation.js';

const router = express.Router();

/**
 * POST /api/auth/login
 * Login de usuario
 */
router.post('/login', validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    
    res.json({
      success: true,
      data: result,
      message: 'Login exitoso'
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/auth/register
 * Registro de nuevo usuario admin (protegido - solo admin puede crear admins)
 * Para crear el primer admin, comentar temporalmente la protección
 */
router.post('/register', 
  // authenticate, requireAdmin, // Descomentar después de crear el primer admin
  validate(registerSchema), 
  async (req, res) => {
    try {
      const result = await authService.register(req.body);
      
      res.status(201).json({
        success: true,
        data: result,
        message: 'Usuario registrado exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
);

/**
 * POST /api/auth/refresh
 * Refrescar access token
 */
router.post('/refresh', validate(refreshTokenSchema), async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);
    
    res.json({
      success: true,
      data: result,
      message: 'Token refrescado exitosamente'
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/auth/me
 * Obtener información del usuario autenticado
 */
router.get('/me', authenticate, async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout (invalidación del lado del cliente)
 */
router.post('/logout', authenticate, async (req, res) => {
  // En una implementación más robusta, aquí se invalidaría el refresh token en una blacklist
  res.json({
    success: true,
    message: 'Logout exitoso'
  });
});

export default router;
