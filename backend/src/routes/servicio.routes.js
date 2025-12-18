import { Router } from 'express';
import servicioController from '../controllers/servicio.controller.js';
import validate from '../middlewares/validate.middleware.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';
import { createServicioSchema, updateServicioSchema, idSchema } from '../validations/servicio.validation.js';
import upload from '../middlewares/upload.middleware.js';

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

// Rutas de imágenes (solo admin)
router.post('/:id/image', 
  authenticate, 
  requireAdmin,
  (req, res, next) => {
    const uploadMiddleware = upload.single('imagen');
    uploadMiddleware(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: `Error al procesar imagen: ${err.message}`,
          error: err.code || err.name
        });
      }
      next();
    });
  },
  servicioController.uploadImage
);

router.delete('/:id/image', 
  authenticate, 
  requireAdmin,
  servicioController.deleteImage
);

export default router;