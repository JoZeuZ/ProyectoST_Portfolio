import Joi from 'joi';

// Validación para login
export const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'El formato del email no es válido',
      'any.required': 'El email es obligatorio',
      'string.empty': 'El email no puede estar vacío'
    }),
  
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'La contraseña es obligatoria',
      'string.empty': 'La contraseña no puede estar vacía'
    })
});

// Validación para registro
export const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'El formato del email no es válido',
      'any.required': 'El email es obligatorio',
      'string.empty': 'El email no puede estar vacío'
    }),
  
  password: Joi.string()
    .min(8)
    .required()
    .messages({
      'string.min': 'La contraseña debe tener al menos {#limit} caracteres',
      'any.required': 'La contraseña es obligatoria',
      'string.empty': 'La contraseña no puede estar vacía'
    }),
  
  nombre: Joi.string()
    .trim()
    .min(3)
    .required()
    .messages({
      'string.min': 'El nombre debe tener al menos {#limit} caracteres',
      'any.required': 'El nombre es obligatorio',
      'string.empty': 'El nombre no puede estar vacío'
    }),
  
  rol: Joi.string()
    .valid('admin', 'cliente')
    .default('admin')
    .messages({
      'any.only': 'El rol debe ser admin o cliente'
    })
});

// Validación para refresh token
export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .required()
    .messages({
      'any.required': 'El refresh token es obligatorio',
      'string.empty': 'El refresh token no puede estar vacío'
    })
});
