import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import verificarAdmin from "../middlewares/admin.middleware.js";
import {
  cadastrarVideo,
  deletarVideo,
  getVideos,
  getVideosByCategory,
} from "../controllers/video.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createVideoSchema,deleteVideoParamsSchema } from "../schemas/video.schema.js";

const router = Router();

router.get("/", getVideos);
router.get("/category/:category", getVideosByCategory);
router.post("/", authMiddleware, verificarAdmin, validate(createVideoSchema),cadastrarVideo);
router.delete("/:id", authMiddleware,verificarAdmin,validate(deleteVideoParamsSchema,"params"),deletarVideo);

export default router;
