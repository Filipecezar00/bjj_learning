import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Preencha pelo menos dois caracteres"),
  email: z.string().email("Formato de E-mail inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().email("Formato de E-mail inválido"),
  password: z.string().min(1, "A senha é obrigatória"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Formato de E-mail inválido"),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});