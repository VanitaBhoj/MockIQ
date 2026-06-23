import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.middleware.js';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authentication.middleware.js';
import { googleLoginSchema, loginSchema, logoutSchema, refreshTokenSchema, registerSchema } from '../validators/auth.validators.js';

const authRouter = Router();
const authController = new AuthController();

authRouter.post('/register', validateRequest({ body: registerSchema }), authController.register);
authRouter.post('/login', validateRequest({ body: loginSchema }), authController.login);
authRouter.post('/google', validateRequest({ body: googleLoginSchema }), authController.googleLogin);
authRouter.post('/logout', validateRequest({ body: logoutSchema }), authController.logout);
authRouter.post('/refresh-token', validateRequest({ body: refreshTokenSchema }), authController.refreshToken);
authRouter.get('/me', authenticate, authController.me);

export { authRouter };
