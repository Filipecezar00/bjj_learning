import { askGroq } from "../services/groq.service.js";
import Memory from "../models/Memory.js";
import Video from "../models/Videos.js";
import { AppError } from "../utils/AppError.js";
import { buildChatPrompt } from "../services/prompt.service.js";
import { logLlmCall } from "../services/llmLogger.service.js";

const MAX_MEMORY_MESSAGES = 40;



async function getOrCreateMemory(userId) {
  let memory = await Memory.findOne({ userId });

  if (!memory) {
    memory = await Memory.create({ userId });
  }
  return memory;
}

export async function getHistory(req, res) {
  const userId = req.user?.id || req.user?._id;
  const memory = await Memory.findOne({ userId });
  if (!memory) {
    return res.json([]);
  }
  return res.json(memory.recentMessages);
}

export async function chat(req, res) {
    const { message,category,videoId } = req.body;

    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      throw new AppError("Usuário não identificado",401);
    }

    let video = null;
    if(videoId){
     video = await Video.findById(videoId).lean();
     if(!video){
      throw new AppError("Video não encontrado",404);
     }
    }

    const categoriaFinal = category || video?.category || "Geral";
    let memory = await getOrCreateMemory(userId);
    const priorHistory = memory.recentMessages.map(({role,content})=>({
      role,
      content,
    }));    

    const {messages} = buildChatPrompt({
      userMessage:message,
      video,
      category:categoriaFinal,
      memorySummary:memory.summary,
      recentHistory:priorHistory
    })

    const startedAt = Date.now();
    let result;

    try{
      result = await askGroq(messages);
    }catch(err){
      await logLlmCall({
        userId,
        model:process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        latencyMs:Date.now()-startedAt,
        messageChars:message.length,
        hasVideo:Boolean(video),
        success:false,
        errorMessage:err.message,
      });
      throw err
    }

    await logLlmCall({
      userId,
      model:result.model,
      latencyMs:Date.now() - startedAt,
      usage:result.usage,
      messageChars:message.length,
      responseChars:result.content.length,
      hasVideo:Boolean(video),
      success:true
    });

    memory.recentMessages.push({
      role:"user",
      content:message,
      category:categoriaFinal,
    });

    memory.recentMessages.push({
      role:"assistant",
      content:result.content,
      category:categoriaFinal
    })

    if(memory.recentMessages.length > MAX_MEMORY_MESSAGES){
      memory.recentMessages = memory.recentMessages.slice(-MAX_MEMORY_MESSAGES);
    }

    memory.markModified("recentMessages");
    await memory.save();

    return res.json({answer:result.content})

}
