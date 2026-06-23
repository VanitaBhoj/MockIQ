import { Router } from 'express';
import { authenticate } from '../../../auth/middleware/authentication.middleware.js';
import { validateRequest } from '../../../middleware/validate-request.middleware.js';
import { ProfileController } from '../controllers/profile.controller.js';
import { updateProfileSchema } from '../validators/profile.validators.js';

const profileRouter = Router();
const profileController = new ProfileController();

profileRouter.get('/', authenticate, profileController.getProfile);
profileRouter.patch('/', authenticate, validateRequest({ body: updateProfileSchema }), profileController.updateProfile);

export { profileRouter };
