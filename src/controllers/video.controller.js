import Video from "../models/Videos.js";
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
      return res.status(200).json({message:"Video Deletado com Sucesso!"});
    }
};

