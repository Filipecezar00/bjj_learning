import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError("Token não fornecido",401);
  }

  const parts = authHeader.split(" ");

  if (parts.length !== 2) {
    throw new AppError("Erro no Formato do token",401);
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    throw new AppError("Token malformatado: esquema inválido",401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError("Token expirado", 401);
    }
    throw new AppError("Token inválido", 401);
  }

  const user = await User.findById(decoded.id).select("tokenVersion");
  if (!user || decoded.tokenVersion !== (user.tokenVersion ?? 0)) {
    throw new AppError("Token inválido", 401);
  }

  req.user = decoded;
  return next();
}
