import { Router } from 'express';
import { requireAuth } from '../../../auth/middleware/authentication.middleware.js';
import { requireAdmin } from '../../../auth/middleware/authorization.middleware.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { PlacementContentController } from '../controllers/placement-content.controller.js';
import { placementContentUploadMiddleware } from '../middleware/placement-content-upload.middleware.js';
import {
  createPlacementContentSchema,
  createPlacementPdfSchema,
  placementContentIdSchema,
  placementContentListSchema,
  updatePlacementContentSchema,
} from '../validators/placement-content.validators.js';

const controller = new PlacementContentController();

export const adminPlacementContentRouter = Router();
adminPlacementContentRouter.use(requireAuth, requireAdmin);
adminPlacementContentRouter.post(
  '/pdf',
  placementContentUploadMiddleware,
  validateRequest({ body: createPlacementPdfSchema }),
  controller.createPdf,
);
adminPlacementContentRouter.post('/', validateRequest({ body: createPlacementContentSchema }), controller.create);
adminPlacementContentRouter.get('/', validateRequest({ query: placementContentListSchema }), controller.listAdmin);
adminPlacementContentRouter.put(
  '/:contentId',
  validateRequest({ params: placementContentIdSchema, body: updatePlacementContentSchema }),
  controller.update,
);
adminPlacementContentRouter.delete(
  '/:contentId',
  validateRequest({ params: placementContentIdSchema }),
  controller.delete,
);

export const placementContentRouter = Router();
placementContentRouter.use(requireAuth);
placementContentRouter.get('/', validateRequest({ query: placementContentListSchema }), controller.listUsers);
placementContentRouter.get('/:contentId/file', validateRequest({ params: placementContentIdSchema }), controller.openPdf);
