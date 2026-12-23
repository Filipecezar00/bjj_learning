import { useState, useEffect } from "react";
import CategoryCard from "../components/CategoryCard";
import VideoPage from "./VideoPage";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import toast from "react-hot-toast";
import { getEmbedUrl } from "../utils/youtube.js";
import { Search, X } from "lucide-react";
import "./Home.css";

export function Home() {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videos, setVideos] = useState([]);
  const [Categories, setCategories] = useState([]);

  const [chatHistory, setChatHistory] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [recentVideos, setRecentVideos] = useState([]);

  useEffect(() => {
    async function carregarHistorico() {
      try {
        const response = await api.get("/users/profile");

        if (response.data?.history) {
          setRecentVideos(response.data.history);
        }
      } catch (error) {
        console.error("Erro detalhado:", error.response);
      }
    }
    carregarHistorico();
  }, []);

  useEffect(() => {
    async function fetchVideosAndCategories() {
      try {
        const response = await api.get("/videos");
        setVideos(response.data);

        const uniqueCategories = [
          ...new Set(response.data.map((video) => video.category)),
        ];
        setCategories(uniqueCategories);

        if (uniqueCategories.length > 0) {
          setSelectedCategory("");
        }
      } catch (error) {
        console.error("Erro ao carregar videos/categories:", error);
        toast.error("Não foi possivel carregar os videos.");
      }
    }
    fetchVideosAndCategories();
  }, []);

  const handleVideoSelect = (videoObject) => {
    setSelectedVideo(videoObject);
  };

  const levels = [
    ...new Set(videos.map((video) => video.level).filter(Boolean)),
  ];
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("pt-BR");
  const filteredVideos = videos.filter((video) => {
    const matchesCategory =
      !selectedCategory || video.category === selectedCategory;
    const matchesLevel = !selectedLevel || video.level === selectedLevel;
    const matchesQuery =
      !normalizedQuery ||
      video.title.toLocaleLowerCase("pt-BR").includes(normalizedQuery);

    return matchesCategory && matchesLevel && matchesQuery;
  });

  async function enviarPergunta() {
    if (!selectedVideo || !question.trim()) return;
    const categoria = selectedVideo.category || selectedCategory;
    setLoading(true);
    try {
      const response = await api.post("/chat", {
        message: question,
        category: categoria,
        videoId: selectedVideo._id,
      });

      const data = response.data;

      if (data.answer) {
        const userMsg = {
          role: "user",
          content: question,
          category: categoria,
        };

        const aiMsg = {
          role: "assistant",
          content: data.answer,
          category: categoria,
        };

        setChatHistory((prev) => [...prev, userMsg, aiMsg]);
      }
      setQuestion("");
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao falar com o treinador")
    } finally {
      setLoading(false);
    }
  }

  if (selectedVideo) {
    const historicoFiltrado = chatHistory.filter(
      (msg) => msg.category === (selectedVideo.category || selectedCategory),
    );

    return (
      <Layout>
        <VideoPage
          video={selectedVideo}
          question={question}
          setQuestion={setQuestion}
          chatHistory={historicoFiltrado}
          onBack={() => setSelectedVideo(null)}
          onAsk={() => enviarPergunta()}
          loading={loading}
        ></VideoPage>
      </Layout>
    );
  }
  return (
    <Layout>
      {recentVideos.length > 0 && (
        <section className="home-recent-section">
          <h2 className="home-section-title">Continuar Treinando...</h2>
          <div className="home-recent-track">
            {recentVideos.map((video) => (
              <div
                key={video._id}
                className="home-recent-card"
                onClick={() => handleVideoSelect(video)}
              >
                <img
                  className="home-recent-thumb"
                  src={`https://img.youtube.com/vi/${getEmbedUrl(video.url)
                    .split("/")
                    .pop()}/mqdefault.jpg`}
                  alt={video.title}
                />
                <h4 className="home-recent-title">{video.title}</h4>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="home-main-panel">
        <header className="home-header">
          <div className="home-heading">
            <p className="home-eyebrow">Sua jornada no Jiu-Jitsu</p>
            <h1 className="home-title">BJJ Learning</h1>
            <p className="home-tagline">
              Estude técnicas. Evolua no tatame.
            </p>
          </div>
          <nav>
            {user?.role === "admin" && (
              <button
                type="button"
                className="home-admin-btn"
                onClick={() => navigate("/admin")}
              >
                Painel Admin
              </button>
            )}
          </nav>
        </header>

        <section
          className="home-catalog-controls"
          aria-label="Buscar e filtrar vídeos"
        >
          <div className="home-search">
            <Search size={18} aria-hidden="true" />
            <label className="visually-hidden" htmlFor="home-video-search">
              Buscar por título
            </label>
            <input
              id="home-video-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar técnica pelo título..."
            />
            {searchQuery && (
              <button
                type="button"
                className="home-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Limpar busca"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <label className="home-level-filter">
            <span>Nível</span>
            <select
              value={selectedLevel}
              onChange={(event) => setSelectedLevel(event.target.value)}
              aria-label="Filtrar por nível"
            >
              <option value="">Todos os níveis</option>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>
        </section>

        <div className="home-categories" aria-label="Filtrar por categoria">
          <CategoryCard
            name="Todas"
            active={!selectedCategory}
            onClick={() => setSelectedCategory("")}
          />
          {Categories.map((cat) => (
            <CategoryCard
              key={cat}
              name={cat}
              active={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            ></CategoryCard>
          ))}
        </div>

        <div className="home-videos-section">
          <div>
            <div className="home-results-heading">
              <h2 className="home-section-title">
                {selectedCategory
                  ? `Técnicas de ${selectedCategory}`
                  : "Todas as técnicas"}
              </h2>
              <span className="home-results-count" aria-live="polite">
                {filteredVideos.length}{" "}
                {filteredVideos.length === 1 ? "vídeo" : "vídeos"}
              </span>
            </div>

            {filteredVideos.length > 0 ? (
              <div className="home-videos-grid">
                {filteredVideos.map((video) => (
                  <article key={video._id} className="home-video-card">
                    <div className="home-video-embed">
                      <iframe
                        src={getEmbedUrl(video.url)}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                    <h3 className="home-video-title">{video.title}</h3>

                    <div className="home-video-actions">
                      <button
                        type="button"
                        className="home-btn-primary"
                        onClick={() => handleVideoSelect(video)}
                      >
                        Estudar Video com Treinador
                      </button>

                      <button
                        type="button"
                        className="home-btn-secondary"
                        onClick={() => navigate("/favorites")}
                      >
                        Videos Favoritados
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="home-empty-results">
                <h3>Nenhum vídeo encontrado</h3>
                <p>Tente mudar a busca ou os filtros selecionados.</p>
                <button
                  type="button"
                  className="home-btn-secondary"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("");
                    setSelectedLevel("");
                  }}
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
