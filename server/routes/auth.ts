
import { Router } from 'express';
import { handleRegister } from '../controllers/authController';

const router = Router();

router.post('/register', handleRegister);

export default router;
