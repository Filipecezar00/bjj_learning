import { z } from "zod";

const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/,"Id do vídeo inválido")
export const chatSchema = z.object({
  message: z
    .string({ error: "É necessario digitar uma mensagem" })
    .trim()
    .min(1, "É necessario digitar uma mensagem"),
  category: z.string().optional(),
  videoId: mongoId.optional(),
});