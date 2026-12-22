export function chunkTranscript(segments,options={}){
    const {maxChars = 700,overlapChars = 140} = options;

    if(!Array.isArray(segments) || segments.length === 0 ){
        return [];
    }
    const cleanSegments = segments.filter((seg)=>seg && typeof seg.text === "string")
    .map((seg)=>({
        ...seg,
        text:seg.text.replace(/\s+/g," ").trim(),
    }))
    .filter((seg)=>seg.text.length > 0);

    if(cleanSegments.length === 0) return [];

    const chunks = []; 
    let currentText = ""; 
    let currentStart = cleanSegments[0].offset ?? 0; 
    let currentEnd = 0; 

    for (const seg of cleanSegments){
       const candidateText = currentText ? `${currentText} ${seg.text}` : seg.text;
       const segmentEnd = (seg.offset ?? 0) + (seg.duration ?? 0);
       if(currentText && candidateText.length> maxChars){
            chunks.push({
            chunkIndex:chunks.length,
            text:currentText,
            startTime:currentStart,
            endTime:currentEnd
            })
         const tail = overlapChars > 0 ? currentText.slice(-overlapChars) : "";
         const ratio = tail ? tail.length / currentText.length : 0;
         const tailStartTime = currentStart + (currentEnd - currentStart) * (1 - ratio);
         currentText = tail ? `${tail} ${seg.text}` : seg.text;
         currentStart = tail ? tailStartTime : (seg.offset ?? 0);
         currentEnd = (seg.offset ?? 0) + (seg.duration ?? 0); 
        }else{
            currentText = candidateText;
            currentEnd = (seg.offset ?? 0) + (seg.duration ?? 0);
        }     }

    if(currentText){
        chunks.push({
            chunkIndex:chunks.length,
            text:currentText,
            startTime:currentStart,
            endTime: currentEnd
        }); 
    }
return chunks
}