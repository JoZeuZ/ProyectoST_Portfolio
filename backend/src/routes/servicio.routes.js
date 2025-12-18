import { Router } from 'express';
import servicioController from '../controllers/servicio.controller.js';
import validate from '../middlewares/validate.middleware.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';
import { createServicioSchema, updateServicioSchema, idSchema } from '../validations/servicio.validation.js';

const router = Router();

// Rutas públicas
router.get('/', servicioController.getAll);
router.get('/:id', validate(idSchema, 'params'), servicioController.getById);

// Rutas protegidas (solo admin)
router.post('/', 
  authenticate, 
  requireAdmin, 
  validate(createServicioSchema), 
  servicioController.create
);

router.put('/:id', 
  authenticate, 
  requireAdmin, 
  validate(idSchema, 'params'), 
  validate(updateServicioSchema), 
  servicioController.update
);

router.delete('/:id', 
  authenticate, 
  requireAdmin, 
  validate(idSchema, 'params'), 
  servicioController.delete
);

export default router;