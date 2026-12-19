import { useEffect, useRef, useState } from "react";
import ChatMessage from "../components/ChatMessage";
import { ArrowLeft, Heart } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { getEmbedUrl } from "../../src/utils/youtube.js";
import "./VideoPage.css";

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

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!loading && question.trim()) {
      onAsk();
    }
  };

  return (
    <div className="video-page">
      <div className="video-page-topbar">
        <button type="button" className="video-back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Voltar para as Categorias
        </button>

        <button
          type="button"
          className={`video-fav-btn ${isFavorite ? "is-favorite" : ""}`}
          onClick={handleFavorite}
          disabled={isFavoriting}
          aria-pressed={isFavorite}
        >
          <Heart
            size={18}
            fill={isFavorite ? "var(--accent-primary)" : "none"}
            color={isFavorite ? "var(--accent-primary)" : "currentColor"}
          />
          {isFavorite ? "Favoritado" : "Favoritar Vídeo"}
        </button>
      </div>

      <header className="video-page-header">
        <h1 className="video-page-title">{video.title}</h1>
        {(video.category || video.level) && (
          <div className="video-badges">
            {video.category && (
              <span className="video-badge video-badge--accent">
                {video.category}
              </span>
            )}
            {video.level && (
              <span className="video-badge">Nível: {video.level}</span>
            )}
          </div>
        )}
      </header>

      <div className="video-study-grid">
        <div className="video-main-column">
          {video.url && (
            <div className="video-player-wrapper">
              <iframe
                src={getEmbedUrl(video.url)}
                title={video.title || "Youtube video player"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          )}

          {(video.summary || video.applyTips) && (
            <section className="video-notes-card">
              {video.summary && (
                <div className="video-notes-block">
                  <h4>Resumo Técnico</h4>
                  <p>{video.summary}</p>
                </div>
              )}
              {video.applyTips && (
                <div className="video-notes-block">
                  <h4>Dicas de Aplicação</h4>
                  <p>{video.applyTips}</p>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="video-chat-panel">
          <div className="video-chat-header">
            <h3>Chat Bot Treinador</h3>
            <span>Tire dúvidas técnicas sobre esta posição</span>
          </div>

          <div className="video-chat-messages">
            {(!chatHistory || chatHistory.length === 0) && !loading && (
              <p className="video-chat-empty">
                Envie sua dúvida abaixo para conversar com o treinador sobre
                esta técnica.
              </p>
            )}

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
              <p className="video-chat-status">
                Treinador preparando resposta...
              </p>
            )}

            {error && <p className="video-chat-error">{error}</p>}
            <div ref={chatEndRef} />
          </div>

          <form className="video-chat-form" onSubmit={handleChatSubmit}>
            <textarea
              className="video-chat-input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (!loading && question.trim()) onAsk();
                }
              }}
              placeholder="Digite sua dúvida sobre a posição..."
            />
            <button
              type="submit"
              className="video-chat-submit"
              disabled={loading || !question.trim()}
            >
              {loading ? "Pensando..." : "Perguntar"}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
