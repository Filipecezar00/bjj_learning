import { z } from "zod";

export const createVideoSchema = z.object({
  title: z.string().min(1, "O título é obrigatório"),
  url: z.string().url("URL inválida"),
  category: z.string().min(1, "A categoria é obrigatória"),
  level: z.string().optional(),
  summary: z.string().optional(),
  applyTips: z.string().optional(),
});

const mongoId = z
  .string({ error: "ID inválido" })
  .regex(/^[0-9a-fA-F]{24}$/, "ID inválido");

export const deleteVideoParamsSchema = z.object({
  id: mongoId,
});

export const historyParamsSchema = z.object({
  videoId: mongoId,
});