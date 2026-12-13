import Video from "../models/Videos.js";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const getVideos = async (req, res) => {
    const videos = await Video.find();
    res.status(200).json(videos);
};

export const getVideosByCategory = async (req, res) => {
    const { category } = req.params;
    const videos = await Video.find({ category: category });
    res.status(200).json(videos);
};

export const cadastrarVideo = async (req, res) => {
    const { title, url, category, level, summary, applyTips } = req.body;

    const novoVideo = await Video.create({
      title,
      url,
      category,
      level,
      summary,
      applyTips,
    });

    return res.status(201).json({
      message: "Sucesso ao adicionar Video!",
      video: novoVideo,
    });
};

export const deletarVideo = async (req, res) => {
    const videoId = req.params.id;
    const result = await Video.findByIdAndDelete(videoId);
    if (!result) {
      throw new AppError("Video indisponível",404)
    } else {
      return res.status(200).send("Video Deletado com Sucesso!");
    }
};

export const adicionarAoHistorico = async (req, res) => {
    const { videoId } = req.params;
    const userId = req.user.id || req.user._id;

    const usuarioId = await User.findById(userId);

    if (!usuarioId) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    usuarioId.history = usuarioId.history.filter(
      (id) => String(id) !== String(videoId),
    );

    usuarioId.history.unshift(videoId);

    if (usuarioId.history.length > 20) {
      usuarioId.history.pop();
    }

    await usuarioId.save();

    console.log("Histórico atualizado para o usuário:", userId);
    return res.status(200).send("Historico salvo com Sucesso");
};

export const obterPerfil = async (req, res) => {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      throw new AppError("ID não encontrado no Token",400);
    }

    const usuario = await User.findById(userId)
      .populate({
        path: "history",
        options: { limit: 10 },
      })
      .select("-password");

    if (!usuario) {
      throw new AppError("Usuário não encontrado no banco de dados",404);
    }
    return res.status(200).json(usuario)
}
