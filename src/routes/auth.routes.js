import express from "express";
import {
  register,
  login,
  refresh,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";

import { validate } from "../middlewares/validate.middleware.js";
import { registerSchema,loginSchema,forgotPasswordSchema,resetPasswordSchema } from "../schemas/auth.schema.js";
const router = express.Router();

router.post("/register", validate(registerSchema),register);
router.post("/login", validate(loginSchema),login);
router.post("/refresh", refresh);
router.post("/forgot-password",validate(forgotPasswordSchema),forgotPassword);
router.post("/reset-password/:token", validate(resetPasswordSchema),resetPassword);

export default router;
