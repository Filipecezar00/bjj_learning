export default function ChatMessage({type,text}){
    const isUser = type === "user";
    return(
        <div
        style={{
        backgroundColor:isUser ? "#d32f2f" : "#4a4a4a",
        color:"#fff",
        width:"fit-content",
        marginLeft:isUser ? "auto" : 0,
        marginRight:isUser ? 0 : "auto",
        textAlign:"left",
        wordBreak:"break-word",
        padding:"12px",
        borderRadius:"8px",
        marginBottom:"8px",
        maxWidth:"70%",
        }}>
            <strong>{isUser ? "Você" : "Treinador"}:</strong>
            <p style={{margin:"6px 0 0",whiteSpace:"pre-wrap"}}>{text}</p>
        </div>
    ); 
}