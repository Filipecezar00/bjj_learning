import { z } from "zod";

export const chatSchema = z.object({
  message: z
    .string({ error: "É necessario digitar uma mensagem" })
    .trim()
    .min(1, "É necessario digitar uma mensagem"),
  category: z.string().optional(),
  video: z
    .object({
      category: z.string().optional(),
    })
    .optional(),
});