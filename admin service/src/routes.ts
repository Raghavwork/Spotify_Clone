import express from 'express';
import { isAuth } from './middleware.js';
import { addAlbum, addSong, addSongThumbnail, deleteAlbum, deleteSong } from './controller.js';
import multerUpload from './middleware.js';

const router = express.Router();

router.post('/album/new', isAuth, multerUpload, addAlbum);
router.post('/song/new', isAuth, multerUpload, addSong);
router.patch('/addSongThumbnail/:id', isAuth, multerUpload, addSongThumbnail);
router.delete('/deleteSong/:id', isAuth, multerUpload, deleteSong);
router.delete('/deleteAlbum/:id', isAuth, multerUpload, deleteAlbum);

export default router;