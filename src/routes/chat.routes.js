import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { chatSchema } from "../schemas/chat.schema.js";
import { chat, getHistory } from "../controllers/chat.controller.js";

const router = express.Router();

router.get("/history", authMiddleware, getHistory);
router.post("/", authMiddleware, validate(chatSchema), chat);

export default router;