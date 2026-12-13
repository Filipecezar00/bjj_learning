import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import verificarAdmin from "../middlewares/admin.middleware.js";
import {
  cadastrarVideo,
  deletarVideo,
  getVideos,
  getVideosByCategory,
} from "../controllers/video.controller.js";

const router = Router();

router.get("/", getVideos);
router.get("/category/:category", getVideosByCategory);
router.post("/", authMiddleware, verificarAdmin, cadastrarVideo);
router.delete("/:id", authMiddleware,verificarAdmin,deletarVideo);

export default router;
