import User from "../models/User.js"
import { AppError } from "../utils/AppError.js";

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
    return res.status(200).json(usuario);
}

export const adicionarAoHistorico = async (req, res) => {
    const { videoId } = req.params;
    const userId = req.user.id || req.user._id;

    const usuarioId = await User.findById(userId);

    if (!usuarioId) {
        throw new AppError("Usuário não encontrado",404);
    }

    usuarioId.history = usuarioId.history.filter(
      (id) => String(id) !== String(videoId),
    );

    usuarioId.history.unshift(videoId);

    if (usuarioId.history.length > 20) {
      usuarioId.history.pop();
    }

    await usuarioId.save();

   return res.status(200).json({message:"Historico salvo com Sucesso"});
};

export async function toggleFavorite(req, res) {
    const { videoId} = req.body;
    const userId = req.user.id

    if (!videoId) {
      throw new AppError("ID do vídeo ausente.",400);
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new AppError("Usuário não encontrado.",404);
    }

    const isFavorite = user.favorites.includes(videoId);
    const update = isFavorite
      ? { $pull: { favorites: videoId } }
      : { $addToSet: { favorites: videoId }};

    const updatedUser = await User.findByIdAndUpdate(userId, update, {
      returnDocument: "after",
    });

   return res.json({ favorites: updatedUser.favorites });
  }
