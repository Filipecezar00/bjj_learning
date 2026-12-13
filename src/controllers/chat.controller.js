import { askGroq } from "../services/groq.service.js";
import Memory from "../models/Memory.js";
import { AppError } from "../utils/AppError.js";

async function getOrCreateMemory(userId) {
  let memory = await Memory.findOne({ userId });

  if (!memory) {
    memory = await Memory.create({ userId });
  }
  return memory;
}

export async function getHistory(req, res) {
  const userId = req.user.id;

  const memory = await Memory.findOne({ userId });
  if (!memory) {
    return res.json([]);
  }
  return res.json(memory.recentMessages);
}

export async function chat(req, res) {
    const { message, video, category } = req.body;

    const userId = req.user.id || req.user._id;

    const categoriaFinal = category || video?.category;

    if (!video || !video.category) {
      throw new AppError("Não há uma categoria selecionada",400);
    }
    if (!userId) {
      throw new AppError("Usuário não identificado",401);
    }
    if (!message || !message.trim()) {
      throw new AppError("É necessario digitar uma mensagem", 400);
    }

    let memory = await getOrCreateMemory(userId);

    const userMsg = {
      role: "user",
      content: message,
      category: categoriaFinal || "Geral",
    };

    memory.recentMessages.push(userMsg);

    const cleanHistory = memory.recentMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const messages = [
      {
        role: "system",
        content: `Você é um mestre faixa preta de jiu-jitsu que responde questões técnicas de jiu-jitsu`,
      },
      {
        role: "system",
        content: `Resumo da conversa: ${memory.summary} `,
      },
      ...cleanHistory,
    ];

    const aiResponse = await askGroq(messages);

    const assistantMsg = {
      role: "assistant",
      content: aiResponse,
      category: categoriaFinal || "Geral",
    };

    memory.recentMessages.push(assistantMsg);

    memory.markModified("recentMessages");
    await memory.save();

    return res.json({ answer: aiResponse });
  
}
