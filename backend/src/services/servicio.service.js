import Servicio from '../models/servicio.model.js';
import { uploadImage, deleteImage } from '../config/cloudinary.js';
import fs from 'fs/promises';

export const servicioService = {
  // Obtener todos los servicios con paginación
  getAll: async (filtro = {}, options = {}) => {
    try {
      // Si filtro incluye activo, convertir de string a boolean
      if (filtro.activo !== undefined) {
        filtro.activo = filtro.activo === 'true';
      }
      
      // Opciones de paginación
      const page = parseInt(options.page) || 1;
      const limit = parseInt(options.limit) || 10;
      const skip = (page - 1) * limit;
      
      // Si no hay paginación, retornar todos
      if (!options.page) {
        return await Servicio.find(filtro);
      }
      
      // Con paginación
      const servicios = await Servicio.find(filtro)
        .limit(limit)
        .skip(skip)
        .sort({ createdAt: -1 });
      
      const total = await Servicio.countDocuments(filtro);
      
      return {
        servicios,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit),
          limit
        }
      };
    } catch (error) {
      throw new Error(`Error al obtener servicios: ${error.message}`);
    }
  },

  // Obtener un servicio por ID
  getById: async (id) => {
    try {
      const servicio = await Servicio.findById(id);
      if (!servicio) {
        throw new Error('Servicio no encontrado');
      }
      return servicio;
    } catch (error) {
      throw new Error(`Error al obtener servicio: ${error.message}`);
    }
  },

  // Crear un nuevo servicio
  create: async (servicioData) => {
    try {
      const nuevoServicio = new Servicio(servicioData);
      return await nuevoServicio.save();
    } catch (error) {
      throw new Error(`Error al crear servicio: ${error.message}`);
    }
  },

  // Actualizar un servicio existente
  update: async (id, servicioData) => {
    try {
      const servicioActualizado = await Servicio.findByIdAndUpdate(
        id,
        servicioData,
        { new: true, runValidators: true }
      );
      
      if (!servicioActualizado) {
        throw new Error('Servicio no encontrado');
      }
      
      return servicioActualizado;
    } catch (error) {
      throw new Error(`Error al actualizar servicio: ${error.message}`);
    }
  },

  // Eliminar un servicio (borrado lógico cambiando activo a false)
  delete: async (id) => {
    try {
      const servicioEliminado = await Servicio.findByIdAndUpdate(
        id,
        { activo: false },
        { new: true }
      );
      
      if (!servicioEliminado) {
        throw new Error('Servicio no encontrado');
      }
      
      return servicioEliminado;
    } catch (error) {
      throw new Error(`Error al eliminar servicio: ${error.message}`);
    }
  },

  // Subir imagen para un servicio
  uploadImage: async (id, filePath) => {
    try {
      // Subir a Cloudinary
      const { url, publicId } = await uploadImage(filePath, 'servicios');
      
      // Obtener servicio actual
      const servicio = await Servicio.findById(id);
      if (!servicio) {
        // Eliminar imagen subida si el servicio no existe
        await deleteImage(publicId);
        throw new Error('Servicio no encontrado');
      }
      
      // Si ya tenía una imagen, eliminar la anterior
      if (servicio.imagenPublicId) {
        await deleteImage(servicio.imagenPublicId);
      }
      
      // Actualizar servicio con nueva imagen
      await Servicio.updateOne(
        { _id: id },
        { 
          $set: {
            imagenUrl: url,
            imagenPublicId: publicId
          }
        }
      );
      
      // Obtener el servicio actualizado
      const servicioActualizado = await Servicio.findById(id);
      
      if (!servicioActualizado) {
        throw new Error('No se pudo actualizar el servicio');
      }
      
      // Eliminar archivo temporal
      await fs.unlink(filePath);
      
      return servicioActualizado;
    } catch (error) {
      // Limpiar archivo temporal en caso de error
      try {
        await fs.unlink(filePath);
      } catch (unlinkError) {
        // Ignorar error al eliminar archivo
      }
      throw new Error(`Error al subir imagen: ${error.message}`);
    }
  },

  // Eliminar imagen de un servicio
  deleteImage: async (id) => {
    try {
      const servicio = await Servicio.findById(id);
      if (!servicio) {
        throw new Error('Servicio no encontrado');
      }
      
      // Eliminar de Cloudinary si existe
      if (servicio.imagenPublicId) {
        await deleteImage(servicio.imagenPublicId);
      }
      
      // Resetear a imagen por defecto
      servicio.imagenUrl = 'default-service.jpg';
      servicio.imagenPublicId = null;
      await servicio.save();
      
      return servicio;
    } catch (error) {
      throw new Error(`Error al eliminar imagen: ${error.message}`);
    }
  }
};

export default servicioService;