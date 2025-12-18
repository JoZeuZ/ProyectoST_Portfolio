import servicioService from '../services/servicio.service.js';
import logger from '../config/logger.js';

export const servicioController = {
  // Obtener todos los servicios con paginación opcional
  getAll: async (req, res) => {
    try {
      // Extraer page y limit de query params
      const { page, limit, ...filtros } = req.query;
      const options = { page, limit };
      
      const result = await servicioService.getAll(filtros, options);
      
      return res.status(200).json({
        success: true,
        data: result.servicios || result,
        ...(result.pagination && { pagination: result.pagination })
      });
    } catch (error) {
      logger.error(`Error obteniendo servicios: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Obtener un servicio por ID
  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const servicio = await servicioService.getById(id);
      
      return res.status(200).json({
        success: true,
        data: servicio
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  },

  // Crear un nuevo servicio
  create: async (req, res) => {
    try {
      const nuevoServicio = await servicioService.create(req.body);
      
      return res.status(201).json({
        success: true,
        data: nuevoServicio,
        message: 'Servicio creado exitosamente'
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Actualizar un servicio
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const servicioActualizado = await servicioService.update(id, req.body);
      
      return res.status(200).json({
        success: true,
        data: servicioActualizado,
        message: 'Servicio actualizado exitosamente'
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Eliminar un servicio (desactivarlo)
  delete: async (req, res) => {
    try {
      const { id } = req.params;
      await servicioService.delete(id);
      
      logger.info(`Servicio ${id} desactivado`);
      return res.status(200).json({
        success: true,
        message: 'Servicio desactivado exitosamente'
      });
    } catch (error) {
      logger.error(`Error eliminando servicio: ${error.message}`);
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  },

  // Subir imagen para un servicio
  uploadImage: async (req, res) => {
    try {
      const { id } = req.params;
      
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No se proporcionó ninguna imagen'
        });
      }
      
      const servicio = await servicioService.uploadImage(id, req.file.path);
      
      logger.info(`Imagen subida para servicio ${id}`);
      return res.status(200).json({
        success: true,
        data: servicio,
        message: 'Imagen subida exitosamente'
      });
    } catch (error) {
      logger.error(`Error subiendo imagen: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Eliminar imagen de un servicio
  deleteImage: async (req, res) => {
    try {
      const { id } = req.params;
      const servicio = await servicioService.deleteImage(id);
      
      logger.info(`Imagen eliminada del servicio ${id}`);
      return res.status(200).json({
        success: true,
        data: servicio,
        message: 'Imagen eliminada exitosamente'
      });
    } catch (error) {
      logger.error(`Error eliminando imagen: ${error.message}`);
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
};

export default servicioController;