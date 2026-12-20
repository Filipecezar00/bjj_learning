import Groq from "groq-sdk"; 
import { AppError } from "../utils/AppError.js";

let groqClient = null;

const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const TEMPERATURE = Number(process.env.GROQ_TEMPERATURE ?? 0.3);
const MAX_TOKENS = Number(process.env.GROQ_MAX_TOKENS ?? 1024);

export async function askGroq(messages){
    if(!process.env.GROQ_API_KEY){
        console.error("A chave da API não foi encontrada");
        throw new AppError("Configuração de IA não encontrada",500) 
    }

    if(!groqClient){
        groqClient = new Groq({apiKey:process.env.GROQ_API_KEY})
    }

    try{
     const completion = await groqClient.chat.completions.create({
     model:MODEL, 
     messages,
     temperature:TEMPERATURE,
     max_completion_tokens:MAX_TOKENS,
     reasoning_effort:"low" 
     });

     const content = completion.choices?.[0]?.message?.content ?? "";
     const usage = completion.usage || {};
     return{
        content,
        model:MODEL,
        usage:{
            promptToken: usage.prompt_tokens ?? null,
            completionTokens: usage.completion_tokens ?? null,
            totalTokens: usage.total_tokens ?? null,
        }
     }
    }catch(error){
     console.error("Erro na API do Groq:",error.message);
     throw new AppError("A IA está indisponível no momento. já voltamos",503)
    }
};

