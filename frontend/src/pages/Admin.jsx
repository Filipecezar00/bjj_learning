import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash } from "lucide-react";
import Layout from "../components/Layout";
import "./Admin.css";

const EMPTY_VIDEO = {
  title:"",
  url:"",
  category:"",
  level:"Iniciante",
  summary:"",
  applyTips:"",
}

export function AdminDashboard() {
  const [loading, setLoading] = useState(false);
  const [loadingVideos,setLoadingVideos] = useState(true);
  const [videoData, setVideoData] = useState(EMPTY_VIDEO);
  const [videos, setVideos] = useState([]);
  const navigate = useNavigate();


  const fetchVideos = useCallback(async()=>{
    setLoadingVideos(true);
    try{
      const response = await api.get("/videos");
      setVideos(response.data);
    }catch(err){
      toast.error(err.response?.data?.error || "Erro ao carregar vídeos")
    }finally {
      setLoadingVideos(false);
    }
  },[]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setVideoData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function handleDeletar(idDoVideo) {
    if (!confirm("Deseja deletar o Video?")) return;

      try {
          await api.delete(`/videos/${idDoVideo}`);
          setVideos((prev) => prev.filter((v) => v._id !== idDoVideo));
          toast.success("Video deletado com Sucesso!");
      } catch (error) {
        toast.error(error.response?.data?.error||"Erro ao realizar a exclusão do video");
      } 
  }

  async function enviarFormulario(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/videos", videoData);
      toast.success("Video Cadastrado com Sucesso!");

      if(response.data?.video){
        setVideos((prev)=>[response.data.video,...prev]);
      }
      
      setVideoData(EMPTY_VIDEO);
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao Cadastrar: Verifique se você é um admin");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="admin-page">
        <div className="admin-topbar">
          <button
            className="admin-back-btn"
            onClick={() => navigate("/home")}
            type="button"
          >
            <ArrowLeft size={18} /> Voltar para a Vitrine
          </button>
        </div>

        <header className="admin-header">
          <div>
            <h1 className="admin-title">
              Gestão de Vídeos - Plataforma BJJ Learning
            </h1>
            <p className="admin-subtitle">
              Cadastre novas técnicas e gerencie o catálogo de estudos.
            </p>
          </div>
          {!loadingVideos && (
            <span className="admin-count">
              {videos.length} {videos.length === 1 ? "vídeo" : "vídeos"}
            </span>
          )}
        </header>

        <div className="admin-grid">
          <section className="admin-form-card">
            <h2 className="admin-card-title">Cadastrar Novo Vídeo</h2>
            <form className="admin-form" onSubmit={enviarFormulario}>
              <div className="admin-field">
                <label className="admin-label" htmlFor="title">
                  Título
                </label>
                <input
                  id="title"
                  className="admin-input"
                  type="text"
                  name="title"
                  placeholder="Ex.: Passagem toreando passo a passo"
                  value={videoData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-field">
                <label className="admin-label" htmlFor="url">
                  URL do vídeo
                </label>
                <input
                  id="url"
                  className="admin-input"
                  type="url"
                  name="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={videoData.url}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-field-row">
                <div className="admin-field">
                  <label className="admin-label" htmlFor="category">
                    Categoria
                  </label>
                  <select
                    id="category"
                    className="admin-select"
                    name="category"
                    value={videoData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione...</option>
                    <option value="Finalizações">Finalizações</option>
                    <option value="Passagem">Passagem</option>
                    <option value="Guarda">Guarda</option>
                    <option value="Defesas">Defesas</option>
                    <option value="Quedas">Quedas</option>
                    <option value="Drills">Drills</option>
                    <option value="Raspagens">Raspagens</option>
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label" htmlFor="level">
                    Nível
                  </label>
                  <select
                    id="level"
                    className="admin-select"
                    name="level"
                    value={videoData.level}
                    onChange={handleChange}
                  >
                    <option value="Iniciante">Iniciante</option>
                    <option value="Intermediário">Intermediário</option>
                    <option value="Avançado">Avançado</option>
                  </select>
                </div>
              </div>

              <div className="admin-field">
                <label className="admin-label" htmlFor="summary">
                  Resumo técnico
                </label>
                <textarea
                  id="summary"
                  className="admin-textarea"
                  name="summary"
                  placeholder="Descreva os conceitos principais da posição..."
                  value={videoData.summary}
                  onChange={handleChange}
                ></textarea>
              </div>

              <div className="admin-field">
                <label className="admin-label" htmlFor="applyTips">
                  Dicas de aplicação
                </label>
                <input
                  id="applyTips"
                  className="admin-input"
                  type="text"
                  name="applyTips"
                  placeholder="Ex.: Controle as lapelas antes de girar"
                  value={videoData.applyTips}
                  onChange={handleChange}
                />
              </div>

              <button
                className="admin-submit-btn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Cadastrando..." : "Cadastrar Vídeo"}
              </button>
            </form>
          </section>

          <section className="admin-list-card">
            <h2 className="admin-card-title">Gerenciar Vídeos Cadastrados</h2>
            {loadingVideos ? (
              <p className="admin-status-text">Carregando vídeos...</p>
            ) : videos.length === 0 ? (
              <p className="admin-status-text">Nenhum vídeo cadastrado ainda.</p>
            ) : (
              <div className="admin-video-list">
                {videos.map((video) => (
                  <article key={video._id} className="admin-video-item">
                    <div className="admin-video-info">
                      <span className="admin-video-title">{video.title}</span>
                      {(video.category || video.level) && (
                        <div className="admin-video-badges">
                          {video.category && (
                            <span className="admin-badge admin-badge--accent">
                              {video.category}
                            </span>
                          )}
                          {video.level && (
                            <span className="admin-badge">
                              Nível: {video.level}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="admin-delete-btn"
                      onClick={() => handleDeletar(video._id)}
                      aria-label={`Deletar ${video.title}`}
                    >
                      <Trash size={18} />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
}
