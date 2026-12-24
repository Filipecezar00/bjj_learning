import "dotenv/config"; 
import OpenAI from "openai";
import { AppError } from "../utils/AppError";

const MODEL = "text-embedding-3-small"; 

const client = new OpenAI({
    apiKey:process.env.OPENAI_API_KEY
})

export async function embedText(text){

if(typeof text !== "string" || !text.trim()){
throw new AppError("texto inválido",400); 
}

if(!process.env.OPENAI_API_KEY){
throw new AppError("Chave de conexão não localizada",500);
}

try{
 const response = await client.embeddings.create({model:MODEL,input:[text]});
 const vector = response.data[0].embedding;

 return {
    vector,
    model:response.model,
    usage:{
        promptTokens: response.usage.prompt_tokens,
        totalTokens: response.usage.total_tokens,
    },
 };
}catch(error){
    console.error("Erro ao gerar embedding:",error.message);
    throw new AppError("Não foi possivel gerar o embedding",503);
}

}

export async function embedBatch(texts){


}