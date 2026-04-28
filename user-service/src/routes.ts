import express from 'express';
import { registerUser, loginUser, myProfile } from './controller.js';
import {authMiddleware} from './middleware.js';

const router = express.Router();

router.post('/user/register', registerUser);
router.post('/user/login', loginUser);
router.get('/user/profile', authMiddleware, myProfile);

export default router;