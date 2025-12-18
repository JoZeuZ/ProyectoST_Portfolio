import Solicitud from '../models/solicitud.model.js';
import { enviarEmailSolicitud, enviarEmailCambioEstado } from '../config/email.js';
import logger from '../config/logger.js';

export const solicitudService = {
  // Obtener todas las solicitudes con paginación
  getAll: async (filtros = {}, options = {}) => {
    try {
      // Opciones de paginación
      const page = parseInt(options.page) || 1;
      const limit = parseInt(options.limit) || 10;
      const skip = (page - 1) * limit;
      
      // Si no hay paginación, retornar todas
      if (!options.page) {
        return await Solicitud.find(filtros).populate('servicio');
      }
      
      // Con paginación
      const solicitudes = await Solicitud.find(filtros)
        .populate('servicio')
        .limit(limit)
        .skip(skip)
        .sort({ createdAt: -1 });
      
      const total = await Solicitud.countDocuments(filtros);
      
      return {
        solicitudes,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit),
          limit
        }
      };
    } catch (error) {
      throw new Error(`Error al obtener solicitudes: ${error.message}`);
    }
  },

  // Obtener una solicitud por ID
  getById: async (id) => {
    try {
      const solicitud = await Solicitud.findById(id).populate('servicio');
      if (!solicitud) {
        throw new Error('Solicitud no encontrada');
      }
      return solicitud;
    } catch (error) {
      throw new Error(`Error al obtener solicitud: ${error.message}`);
    }
  },

  // Crear una nueva solicitud
  create: async (solicitudData) => {
    try {
      const nuevaSolicitud = new Solicitud(solicitudData);
      const solicitudGuardada = await nuevaSolicitud.save();
      
      // Poblar servicio para el email
      await solicitudGuardada.populate('servicio');
      
      // Enviar email de confirmación (no bloqueante)
      enviarEmailSolicitud(solicitudGuardada).catch(error => {
        logger.error(`Error enviando email de confirmación: ${error.message}`);
      });
      
      return solicitudGuardada;
    } catch (error) {
      throw new Error(`Error al crear solicitud: ${error.message}`);
    }
  },

  // Actualizar una solicitud existente
  update: async (id, solicitudData) => {
    try {
      const solicitudActualizada = await Solicitud.findByIdAndUpdate(
        id,
        solicitudData,
        { new: true, runValidators: true }
      ).populate('servicio');
      
      if (!solicitudActualizada) {
        throw new Error('Solicitud no encontrada');
      }
      
      return solicitudActualizada;
    } catch (error) {
      throw new Error(`Error al actualizar solicitud: ${error.message}`);
    }
  },

  // Actualizar el estado de una solicitud
  updateEstado: async (id, nuevoEstado) => {
    try {
      const solicitudActualizada = await Solicitud.findByIdAndUpdate(
        id,
        { estado: nuevoEstado },
        { new: true, runValidators: true }
      ).populate('servicio');
      
      if (!solicitudActualizada) {
        throw new Error('Solicitud no encontrada');
      }
      
      // Enviar email de cambio de estado (no bloqueante)
      enviarEmailCambioEstado(solicitudActualizada, nuevoEstado).catch(error => {
        logger.error(`Error enviando email de cambio de estado: ${error.message}`);
      });
      
      return solicitudActualizada;
    } catch (error) {
      throw new Error(`Error al actualizar estado: ${error.message}`);
    }
  },

  // Eliminar una solicitud
  delete: async (id) => {
    try {
      const solicitudEliminada = await Solicitud.findByIdAndDelete(id);
      
      if (!solicitudEliminada) {
        throw new Error('Solicitud no encontrada');
      }
      
      return { mensaje: 'Solicitud eliminada con éxito' };
    } catch (error) {
      throw new Error(`Error al eliminar solicitud: ${error.message}`);
    }
  },

  // Obtener solicitudes por cliente
  getByCliente: async (email) => {
    try {
      return await Solicitud.find({ email }).populate('servicio');
    } catch (error) {
      throw new Error(`Error al obtener solicitudes del cliente: ${error.message}`);
    }
  }
};

export default solicitudService;