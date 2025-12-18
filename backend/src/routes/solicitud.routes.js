import { Router } from 'express';
import solicitudController from '../controllers/solicitud.controller.js';
import validate from '../middlewares/validate.middleware.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';
import { createSolicitudSchema, updateSolicitudSchema, updateEstadoSchema } from '../validations/solicitud.validation.js';
import { idSchema } from '../validations/servicio.validation.js';

const router = Router();

// Rutas públicas
router.post('/', validate(createSolicitudSchema), solicitudController.create); // Cliente crea solicitud
router.get('/cliente/:email', solicitudController.getByCliente); // Cliente consulta sus solicitudes

// Rutas protegidas (solo admin)
router.get('/', authenticate, requireAdmin, solicitudController.getAll);
router.get('/:id', authenticate, requireAdmin, validate(idSchema, 'params'), solicitudController.getById);
router.put('/:id', authenticate, requireAdmin, validate(idSchema, 'params'), validate(updateSolicitudSchema), solicitudController.update);
router.patch('/:id/estado', authenticate, requireAdmin, validate(idSchema, 'params'), validate(updateEstadoSchema), solicitudController.updateEstado);
router.delete('/:id', authenticate, requireAdmin, validate(idSchema, 'params'), solicitudController.delete);

export default router;