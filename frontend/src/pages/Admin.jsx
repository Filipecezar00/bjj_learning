import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash } from "lucide-react";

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
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        flexWrap: "wrap",
      }}
    >
      <h1>Gestão de Vídeos - Plataforma BJJ Learning</h1>
      <form
        onSubmit={enviarFormulario}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: "0.5em",
        }}
      >
        <label htmlFor="title">Titulo:</label>
        <input
          id="title"
          type="text"
          name="title"
          value={videoData.title}
          onChange={handleChange}
          required
        />
        <label htmlFor="url">Url do video:</label>
        <input
          id="url"
          type="url"
          value={videoData.url}
          onChange={handleChange}
          name="url"
          required
        />

        <label htmlFor="category">Categoria:</label>

        <select
          id="category"
          name="category"
          value={videoData.category}
          onChange={handleChange}
          required
        >
          <option value="">Selecione...</option>
          <option value="Finalização">Finalização</option>
          <option value="Passagem">Passagem</option>
          <option value="Guarda">Guarda</option>
          <option value="Defesa">Defesa</option>
          <option value="Queda">Queda</option>
          <option value="Drill">Drill</option>
          <option value="Rapagem">Raspagem</option>
        </select>
        <label htmlFor="level">Nível:</label>
        <select name="level" id="level" value={videoData.level} onChange={handleChange}>
          <option value="Iniciante">Iniciante</option>
          <option value="Intermediario">Intermediario</option>
          <option value="Avançado">Avançado</option>
        </select>

        <label htmlFor="summary">Resumo técnico:</label>
        <textarea
          id="summary"
          name="summary"
          value={videoData.summary}
          onChange={handleChange}
        ></textarea>

        <label htmlFor="applyTips">Dicas:</label>
        <input
          id="applyTips"
          type="text"
          name="applyTips"
          value={videoData.applyTips}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading} style={{ margin: "10px" }}>
          {loading ? "Cadastrando..." : "Cadastrar Video"}
        </button>
      </form>
      <button
        onClick={() => navigate("/home")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "none",
          border: "none",
          color: "#aaa",
          cursor: "pointer",
          marginBottom: "20px",
          fontSize: "1rem",
        }}
        type="button"
      >
        <ArrowLeft size={20} /> Voltar para a Vitrine
      </button>
      <h2>Gerenciar Vídeos Cadastrados</h2>
      {loadingVideos ? (
        <p>Carregando vídeos...</p>
      ):videos.length===0?(
        <p>Nenhum vídeo cadastrado ainda.</p>
      ):(
    <div className="admin-video-list">
        {videos.map((video) => (
          <div
            key={video._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems:"center",
              padding: "10px",
              borderBottom: "1px solid #ccc",
              minWidth:"320px"
            }}
          >
            <span>{video.title}</span>
            <button
              onClick={() => handleDeletar(video._id)}
              style={{ color: "red",cursor:"pointer"}}
              aria-label={`Deletar ${video.title}`}
            >
              <Trash />
            </button>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
