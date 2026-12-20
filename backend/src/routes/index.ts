import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { AppointmentController } from '../controllers/AppointmentController';
import { authMiddleware } from '../middlewares/authMiddleware';

const routes = Router();
const authController = new AuthController();
const appointmentController = new AppointmentController();

// Rotas Públicas
routes.post('/auth/register', authController.register);
routes.post('/auth/login', authController.login);
routes.get('/services', appointmentController.listServices);

// Rotas Protegidas (Exigem Token JWT)
routes.post('/services', authMiddleware, appointmentController.createService);
routes.post('/appointments', authMiddleware, appointmentController.create);
routes.get('/appointments', authMiddleware, appointmentController.list);

export { routes };

