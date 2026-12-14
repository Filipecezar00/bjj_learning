import express from 'express'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { obterPerfil,adicionarAoHistorico,toggleFavorite } from '../controllers/user.controller.js';

const router = express.Router();

router.get("/profile", authMiddleware, obterPerfil);
router.post("/history/:videoId", authMiddleware, adicionarAoHistorico);
router.post("/favorites",authMiddleware,toggleFavorite);

export default router;
