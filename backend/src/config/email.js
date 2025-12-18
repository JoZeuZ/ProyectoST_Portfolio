import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

// Verificar si el email está configurado
const isEmailConfigured = () => {
  return process.env.EMAIL_USER && 
         process.env.EMAIL_PASSWORD && 
         process.env.EMAIL_USER !== 'your-email@gmail.com';
};

// Variable para almacenar el transporter
let transporter = null;
let emailEnabled = false;

// Configurar transporter solo si las credenciales están disponibles
if (isEmailConfigured()) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true para 465, false para otros puertos
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  // Verificar configuración
  transporter.verify((error) => {
    if (error) {
      logger.error(`Error en configuración de email: ${error.message}`);
      emailEnabled = false;
    } else {
      logger.info('✅ Servidor de email configurado correctamente');
      emailEnabled = true;
    }
  });
} else {
  logger.warn('⚠️  Email no configurado - Las notificaciones por email están deshabilitadas');
  emailEnabled = false;
}

/**
 * Enviar email de confirmación de solicitud
 * @param {Object} solicitud - Datos de la solicitud
 * @returns {Promise} Resultado del envío
 */
export const enviarEmailSolicitud = async (solicitud) => {
  // Si el email no está habilitado, solo logueamos
  if (!emailEnabled) {
    logger.info(`📧 Email simulado (deshabilitado): Confirmación de solicitud ${solicitud._id} → ${solicitud.cliente.email}`);
    return { success: true, message: 'Email deshabilitado en desarrollo' };
  }

  const mailOptions = {
    from: `"TecniService" <${process.env.EMAIL_USER}>`,
    to: solicitud.cliente.email,
    subject: `Solicitud ${solicitud._id} recibida - TecniService`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">¡Solicitud Recibida!</h2>
        <p>Hola <strong>${solicitud.cliente.nombre}</strong>,</p>
        <p>Hemos recibido tu solicitud de servicio. A continuación los detalles:</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>ID de Solicitud:</strong> ${solicitud._id}</p>
          <p><strong>Servicio:</strong> ${solicitud.servicio?.nombre || 'N/A'}</p>
          <p><strong>Tipo de Equipo:</strong> ${solicitud.tipoEquipo}</p>
          <p><strong>Estado:</strong> <span style="color: #ea580c; font-weight: bold;">${solicitud.estado}</span></p>
        </div>
        
        <p><strong>Descripción del problema:</strong></p>
        <p style="background-color: #f9fafb; padding: 15px; border-left: 4px solid #2563eb;">
          ${solicitud.descripcion}
        </p>
        
        <p>Te contactaremos pronto para coordinar el servicio.</p>
        
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
          Para consultar el estado de tu solicitud, ingresa a: 
          <a href="${process.env.FRONTEND_URL}/seguimiento">Ver Estado</a>
        </p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #9ca3af; font-size: 12px; text-align: center;">
          TecniService - Servicios Técnicos de Computadores<br>
          Los Ángeles, Región del Biobío
        </p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email enviado a ${solicitud.cliente.email}: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Error enviando email: ${error.message}`);
    throw error;
  }
};

/**
 * Enviar email de cambio de estado
 * @param {Object} solicitud - Datos de la solicitud
 * @param {String} nuevoEstado - Nuevo estado
 * @returns {Promise} Resultado del envío
 */
export const enviarEmailCambioEstado = async (solicitud, nuevoEstado) => {
  // Si el email no está habilitado, solo logueamos
  if (!emailEnabled) {
    logger.info(`📧 Email simulado (deshabilitado): Cambio de estado ${solicitud._id} a "${nuevoEstado}" → ${solicitud.cliente.email}`);
    return { success: true, message: 'Email deshabilitado en desarrollo' };
  }

  const estadoColores = {
    'pendiente': '#ea580c',
    'en proceso': '#2563eb',
    'completado': '#16a34a',
    'cancelado': '#dc2626'
  };

  const mailOptions = {
    from: `"TecniService" <${process.env.EMAIL_USER}>`,
    to: solicitud.cliente.email,
    subject: `Estado de Solicitud ${solicitud._id} actualizado - TecniService`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Estado de Solicitud Actualizado</h2>
        <p>Hola <strong>${solicitud.cliente.nombre}</strong>,</p>
        <p>El estado de tu solicitud ha sido actualizado.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="font-size: 18px; margin-bottom: 10px;"><strong>Nuevo Estado:</strong></p>
          <p style="font-size: 24px; font-weight: bold; color: ${estadoColores[nuevoEstado]}; margin: 0;">
            ${nuevoEstado.toUpperCase()}
          </p>
        </div>
        
        <p><strong>Servicio:</strong> ${solicitud.servicio?.nombre || 'N/A'}</p>
        <p><strong>ID de Solicitud:</strong> ${solicitud._id}</p>
        
        ${nuevoEstado === 'completado' ? `
          <div style="background-color: #dcfce7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #16a34a; margin: 0;"><strong>¡Servicio Completado!</strong></p>
            <p style="margin: 10px 0 0 0;">Gracias por confiar en TecniService. Esperamos haber resuelto tu problema satisfactoriamente.</p>
          </div>
        ` : ''}
        
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
          Para más detalles, ingresa a: 
          <a href="${process.env.FRONTEND_URL}/seguimiento">Ver Estado</a>
        </p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #9ca3af; font-size: 12px; text-align: center;">
          TecniService - Servicios Técnicos de Computadores<br>
          Los Ángeles, Región del Biobío
        </p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email de cambio de estado enviado a ${solicitud.cliente.email}: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Error enviando email de cambio de estado: ${error.message}`);
    throw error;
  }
};

export default transporter;
