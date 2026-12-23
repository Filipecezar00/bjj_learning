import { AppError } from "../utils/AppError.js";
import { YoutubeTranscript } from "youtube-transcript-api-ts";

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function extractYoutubeId(input){
    if(typeof input!=="string"){
        throw new AppError("Erro ao validar entrada das transcrição",400);
    }
    const trimmed = input.trim(); 
    if(!trimmed){
        throw new AppError("URL/ID do Youtube inválido",400);
    }

    if(YOUTUBE_ID_REGEX.test(trimmed)){
        return trimmed;
    }

    let url;
    try{
        url =  new URL(trimmed);
    }catch{
        throw new AppError("URL/ID do Youtube inválido",400);
    }

    const host = url.hostname.replace(/^www\./,"");
    let candidateId = null; 

    if(host === "youtu.be"){
        candidateId = url.pathname.split("/")[1];
    }else if(host==="youtube.com" || host==="m.youtube.com"){
        if(url.pathname==="/watch"){
            candidateId = url.searchParams.get("v");
        }else if(url.pathname.startsWith("/embed/")){
            candidateId = url.pathname.split("/")[2]
        }else if(url.pathname.startsWith("/shorts/")){
            candidateId = url.pathname.split("/")[2];
        }
    }

    if(!candidateId || !YOUTUBE_ID_REGEX.test(candidateId)){
        throw new AppError("URL/ID do Youtube inválido",400)
    }
    
    return candidateId;
}

export async function fetchTranscript(input){
    const videoId = extractYoutubeId(input); 

    try{
        const raw = await YoutubeTranscript.fetchTranscript(videoId,{
            lang:"pt",
            format:"object",
        }); 
        if(!Array.isArray(raw) || raw.length === 0){
            throw new AppError("Transcrição indisponível para este vídeo",422);
        }

        return raw.map((seg)=>({
            text:String(seg.text ?? ""),
            offset:Number(seg.offset ?? 0),
            duration: Number(seg.duration ?? 0),
        }));
    }catch(err){
        if(err instanceof AppError) throw err; 
        throw new AppError("Transcrição indisponível para este vídeo",422);
    }
}