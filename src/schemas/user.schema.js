import { z } from "zod";

export const toggleFavoriteSchema = z.object({
  videoId: z
    .string({ error: "ID do vídeo ausente." })
    .regex(/^[0-9a-fA-F]{24}$/, "ID do vídeo inválido."),
});