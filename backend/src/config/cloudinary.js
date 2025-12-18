import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

// Configurar Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Verificar configuración
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  logger.warn('⚠️  Cloudinary no configurado completamente - El upload de imágenes estará deshabilitado');
} else {
  logger.info('✅ Cloudinary configurado correctamente');
  logger.info(`📁 Cloud Name: ${process.env.CLOUDINARY_CLOUD_NAME}`);
}

/**
 * Subir imagen a Cloudinary
 * @param {String} filePath - Ruta del archivo a subir
 * @param {String} folder - Carpeta en Cloudinary (opcional)
 * @returns {Promise} Resultado de la subida
 */
export const uploadImage = async (filePath, folder = 'servicios') => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: `st-portafolio/${folder}`,
      transformation: [
        { width: 800, height: 600, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    });
    
    return {
      url: result.secure_url,
      publicId: result.public_id
    };
  } catch (error) {
    logger.error(`❌ Error subiendo a Cloudinary: ${error.message}`);
    throw new Error(`Error subiendo imagen: ${error.message}`);
  }
};

/**
 * Eliminar imagen de Cloudinary
 * @param {String} publicId - ID público de la imagen
 * @returns {Promise} Resultado de la eliminación
 */
export const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    throw new Error(`Error eliminando imagen: ${error.message}`);
  }
};

export default cloudinary;
