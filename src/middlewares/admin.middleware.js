import User from "../models/User.js";
import {AppError} from "../utils/AppError.js"
export default async function verificarAdmin(req, res, next) {
  
  const usuario_id = req.user?.id || req.user?._id;

  if(!usuario_id){
    throw new AppError("Token inválido: usuário não identificado",401);
  }

  const user = await User.findById(usuario_id);


  if (!user || user.role !== "admin") {
     throw new AppError("Acesso restrito a administradores",403);
   }
   return next();
}
