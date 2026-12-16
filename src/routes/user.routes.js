import express from 'express'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { obterPerfil,adicionarAoHistorico,toggleFavorite } from '../controllers/user.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { toggleFavoriteSchema } from '../schemas/user.schema.js';
import { historyParamsSchema } from '../schemas/video.schema.js';

const router = express.Router();

router.get("/profile", authMiddleware, obterPerfil);
router.post("/history/:videoId", authMiddleware,validate(historyParamsSchema,"params"),adicionarAoHistorico);
router.post("/favorites",authMiddleware,validate(toggleFavoriteSchema),toggleFavorite);

export default router;
