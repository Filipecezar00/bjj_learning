import Groq from "groq-sdk"; 
import { AppError } from "../utils/AppError.js";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY  
}); 
export async function askGroq(messages){
    if(!process.env.GROQ_API_KEY){
        throw new AppError("Configuração de IA não encontrada",404) 
    }

    try{
     const completion = await groq.chat.completions.create({
     model:"llama-3.1-8b-instant", 
     messages:messages,
     temperature:0.3,
     max_completion_tokens:300 
     });    
    return completion.choices[0].message.content; 
    }catch(error){
     console.error("Erro na API do Groq:",error.message);
     throw new AppError("A IA está indisponível no momento. já voltamos",503)
    }
 
};

