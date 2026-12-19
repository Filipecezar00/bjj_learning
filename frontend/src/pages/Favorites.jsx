import { useState, useEffect } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookMarked } from "lucide-react";
import toast from "react-hot-toast";
import { getEmbedUrl } from "../utils/youtube";
import "./Favorites.css";

export function Favorites() {
  const [favoriteVideos, setFavoriteVideos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadFavorites() {
      try {
        const response = await api.get("/users/profile");
        setFavoriteVideos(response.data.favorites || []);
      } catch (err) {
        toast.error(err.response?.data?.error || "Erro ao carregar favoritos");
      }
    }
    loadFavorites();
  }, []);

  return (
    <Layout>
      <div className="favorites-page">
        <div className="favorites-topbar">
          <button
            type="button"
            className="favorites-back-btn"
            onClick={() => navigate("/home")}
          >
            <ArrowLeft size={18} />
            Voltar para o Início
          </button>
        </div>

        <header className="favorites-header">
          <h1 className="favorites-title">
            <BookMarked color="var(--accent-gold)" />
            Meus Estudos
          </h1>
          {favoriteVideos.length > 0 && (
            <span className="favorites-count">
              {favoriteVideos.length}{" "}
              {favoriteVideos.length === 1 ? "vídeo" : "vídeos"}
            </span>
          )}
        </header>

        {favoriteVideos.length === 0 ? (
          <div className="favorites-empty">
            <p>Você ainda não favoritou nenhum vídeo.</p>
            <button
              type="button"
              className="favorites-explore-btn"
              onClick={() => navigate("/home")}
            >
              Explorar Vídeos
            </button>
          </div>
        ) : (
          <div className="favorites-grid">
            {favoriteVideos.map((video) => (
              <article key={video._id} className="favorites-card">
                <div className="favorites-embed">
                  <iframe
                    src={getEmbedUrl(video.url)}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <h3 className="favorites-card-title">{video.title}</h3>
                {(video.category || video.level) && (
                  <div className="favorites-badges">
                    {video.category && (
                      <span className="favorites-badge favorites-badge--accent">
                        {video.category}
                      </span>
                    )}
                    {video.level && (
                      <span className="favorites-badge">
                        Nível: {video.level}
                      </span>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
