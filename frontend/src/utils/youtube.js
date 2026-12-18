export function getYoutubeId(url){
    if(!url) return "";
    try{
        if(url.includes("watch?v=")) return url.split("v=")[1].split("&")[0];
        if(url.includes("youtu.be/")) return url.split("youtu.be/")[1].split("?")[0];
        if(url.includes("embed/")) return url.split("embed/")[1].split("?")[0];
        return url.split("/").pop();
    }catch{
        return "";
    }
}

export function getEmbedUrl(url){
    const id = getYoutubeId(url);
    return id ? `https://www.youtube.com/embed/${id}` : "";
}

export function getThumbnailUrl(url){
    const id = getYoutubeId(url);
    return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : "";
}