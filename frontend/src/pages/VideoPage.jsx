import { useEffect, useRef } from "react";
import ChatMessage from "../components/ChatMessage";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useState } from "react";

export default function VideoPage({
  video,
  question,
  setQuestion,
  chatHistory,
  loading,
  error,
  onAsk,
  onBack,
}) {
  const chatEndRef = useRef(null);
  const [isFavoriting, setIsFavoriting] = useState(false);
  const [favorites,setFavorites] = useState(()=>{
    const stored = JSON.parse(localStorage.getItem("user")||"null");
    return stored?.favorites || [];
  });
  
  const isFavorite = favorites.some((fav)=>String(fav) === String(video._id));

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  const getEmbedUrl = (url) => {
    if (!url) return "";
    const videoId = url.includes("v=")
      ? url.split("v=")[1].split("&")[0]
      : url.split("/").pop();
    return `https://www.youtube.com/embed/${videoId}`;
  };


  async function handleFavorite() {
    if (isFavoriting) return;
    setIsFavoriting(true);

    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      const userId = storedUser?.id || storedUser?._id;

      if (!userId) {
        return toast.error("Você precisa estar logado para favoritar");
      }

      const response = await api.post("/users/favorites", {
        videoId:video._id,
      });

      const updatedFavorites = response.data.favorites;
      setFavorites(updatedFavorites);

      if(storedUser){
      storedUser.favorites = updatedFavorites
      localStorage.setItem("user", JSON.stringify(storedUser));
      }
      toast.success("Favoritos atualizados!");
    } catch (error) {
      toast.error(error.response?.data?.error||"Erro ao favoritar");
    } finally {
      setIsFavoriting(false);
    }
  }

  useEffect(() => {
    const registrarHistorico = async () => {
      if (video?._id) {
        try {
          await api.post(`/users/history/${video._id}`);
        } catch (error) {
          toast.error("Erro ao registrar historico: ", error.response?.data.error)
        } 
      }
    };
    registrarHistorico();
  }, [video?._id]);

  return (
    <div
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <h1>{video.title}</h1>
      {video.url && (
        <iframe
          width="560"
          height="315"
          src={getEmbedUrl(video.url)}
          title="Youtube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ borderRadius: "8px", margin: "20px 0" }}
        ></iframe>
      )}
      Favoritar Vídeo
      <Heart
        onClick={() => handleFavorite}
        size={24}
        fill={isFavorite ? "red" : "none"}
        color={isFavorite ? "red" : "white"}
        style={{ cursor: "pointer", transition: "0.3s" }}
      ></Heart>{" "}
      <h3>Chat bot treinador</h3>
      <input
        type="text"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Digite sua Dúvida"
        style={{ width: "300px", height: "150px" }}
      />
      <button onClick={onAsk} disabled={loading || !question.trim()}>
        {loading ? "Pensando" : "Perguntar"}
      </button>
      <div style={{ marginTop: "20px" }}>
        {chatHistory &&
          chatHistory.map((msg, index) => (
            <div key={msg._id || index}>
              <ChatMessage
                type={msg.role === "user" ? "user" : "bot"}
                text={
                  msg.content ||
                  `Erro: Sem conteúdo. Categoria: ${msg.category}`
                }
              />
            </div>
          ))}

        {loading && (
          <p style={{ fontStyle: "normal", color: "#ffff" }}>
            Treinador Preparando Resposta.....
          </p>
        )}

        {error && <p style={{ color: "red" }}>{error}</p>}
        <div ref={chatEndRef} />
      </div>
      <button onClick={onBack} style={{ marginTop: "20px" }}>
        Voltar para as Categorias
      </button>
    </div>
  );
}
