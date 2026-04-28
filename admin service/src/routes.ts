import express from 'express';
import { isAuth } from './middleware.js';
import { addAlbum } from './controller.js';
import multerUpload from './middleware.js';

const router = express.Router();

router.post('/album/new', isAuth, multerUpload, addAlbum);

export default router;