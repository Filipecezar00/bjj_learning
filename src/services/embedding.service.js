import "dotenv/config"; 
import OpenAI from "openai";
import { AppError } from "../utils/AppError";

const EMBEDDING_MODEL = "text-embedding-3-small"; 
let client = null;

function getClient(){
    if(!process.env.OPENAI_API_KEY){
        throw new AppError("Chave de extensão não localizada",500); 
    }
    if(!client){
        client = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        })
    }
    return client;
}

export async function embedText(text){
if(typeof text !== "string" || !text.trim()){
throw new AppError("Texto inválido",400); 
}

const openai = getClient(); 

try{
const response = await openai.embeddings.create({
model:EMBEDDING_MODEL,
input:[text.trim()],
});

const vector = response.data[0].embedding;

return{
    vector,
    model:response.model,
    usage:{
        promptTokens: response.usage.prompt_tokens,
        totalTokens: response.usage.total_tokens,
    },
};
}catch(error){  
 console.log("Erro ao gerar embedding: ",error.message); 
 throw new AppError("Não foi possível gerar o embedding",503);
}
}


export async function embedBatch(texts,{batchSize = 100}={}){
if(!Array.isArray(texts) || texts.length === 0){
    return {vectors:[],model:process.env.EMBEDDING_MODEL,
        usage:{
            promptTokens:0,
            totalTokens:0
        }
    }
}
for(const item of texts){
    if(typeof item!=="string" || !item.trim()){
        throw new AppError("Item incompativel",400);
    }
}

if(!Number.isInteger(batchSize) || batchSize <= 0){
    throw new AppError("Batch size inválido",400); 
}

const openai = getClient(); 

const allVectors = [];
let totalPrompt = 0;
let totalTotal = 0; 

try{
    for(let i = 0; i<texts.length; i+=batchSize){
        const batch = texts.slice(i,i+batchSize).map(text=>text.trim());
        const response = await openai.embeddings.create({
            model:EMBEDDING_MODEL,
            input:batch
        });
        const orderedData = [...response.data].sort(
            (a,b)=>a.index - b.index
        );
        const vectors = orderedData.map(item=>item.embedding); 

        allVectors.push(...vectors); 
        totalPrompt += response.usage?.prompt_tokens ?? 0;
        totalTotal += response.usage?.total_tokens ?? 0;
    }

    return {
        vectors:allVectors,
        model:EMBEDDING_MODEL,
        usage:{
            promptTokens:totalPrompt,
            totalTokens:totalTotal
        }
    };
}catch(error){
console.error("Erro ao gerar embeddings em lote:",error.message); 
throw new AppError("Não foi possível processar os embeddings", 
    503
); 
}
<<<<<<< HEAD
=======

}

export async function embedBatch(texts,{batchSize=100}={}){
if(!Array.isArray(texts) || texts.length === 0){
    return {vectors:[],model:process.env.EMBEDDING_MODEL}
}
for(const item of texts){
    if(typeof item !== "string" || !item.trim()){
        throw new AppError("Item incompativel",400);
    }
}
if(!process.env.OPENAI_API_KEY){
    throw new AppError("Chave de conexão não localizada",500);
}

const client = new OpenAI({
    apiKey:process.env.OPENAI_API_KEY
})
>>>>>>> 6c50aa7 (corrige categorias de vídeos e atualiza descrições para consistência; adiciona dicas de aplicação por categoria)
}