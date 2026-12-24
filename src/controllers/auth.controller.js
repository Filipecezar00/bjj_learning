import User from "../models/User.js";
import bcrypt from "bcrypt";
import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { transport } from "../config/mailer.js";
import { AppError } from "../utils/AppError.js";

const passwordResetMessage =
  "Se o e-mail estiver cadastrado, você receberá um link de recuperação.";

const hashResetToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const generateTokens = (user) => {
  const tokenVersion = user.tokenVersion ?? 0;
  const accessToken = jwt.sign(
    { id: user._id, tokenVersion },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "24h" },
  );

  const refreshToken = jwt.sign(
    { id: user._id, tokenVersion },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  return { accessToken, refreshToken };
};
export async function register(req, res) {

    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new AppError("Este e-mail já está em uso.", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

     await User.create({
      name,
      email,
      password: hashedPassword,
    });
    res.status(201).json({ message: "Usuário criado com sucesso" });
}

export async function refresh(req, res) {
  const { refreshToken } = req.body;

  if (!refreshToken) return res.status(401).json("Refresh Token não enviado");
  const user = await User.findOne({ refreshToken });
  if (!user) return res.status(403).json("Refresh Token inválido");

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError
    ) {
      return res.status(403).json("Refresh Token inválido ou expirado");
    }
    throw error;
  }

  if (
    decoded.id !== String(user._id) ||
    (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)
  ) {
    return res.status(403).json("Refresh Token inválido");
  }

  const newAccessToken = jwt.sign(
    { id: user._id, tokenVersion: user.tokenVersion ?? 0 },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "1d" },
  );

  return res.json({ accessToken: newAccessToken });
}

export async function login(req, res) {
    const { email, password } = req.body;

    if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
      console.error("ERRO: Variáveis de Ambiente não carregadas!");
      throw new AppError("Erro interno no Servidor",500);
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError("Credenciais Inválidas", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError("Credenciais Inválidas", 401);
    }

    const {accessToken,refreshToken} = generateTokens(user);

 
    user.refreshToken = refreshToken;
    await user.save();

    return res.json({
      accessToken,
      refreshToken,
      user: { name: user.name, id: user._id, role: user.role },
    });  
}

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const resetToken = randomBytes(32).toString("hex");
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        passwordResetTokenHash: hashResetToken(resetToken),
        passwordResetExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    },
    { returnDocument: "after" },
  ).select("name email");

  if (user) {
    const resetUrl = `https://bjj-learning.vercel.app/reset-password/${resetToken}`;
    const safeName = escapeHtml(user.name);

    transport
      .sendMail({
        from: '"BJJ Learning" <noreply@bjjlearning.com>',
        to: user.email,
        subject: "Recuperação de Senha - BJJ Learning",
        html: `<div style="font-family:sans-serif; color:#222;">
      <h2>Olá, ${safeName}!</h2>
      <p>Você solicitou a redefinição de sua senha no BJJ learning.</p> 
      <p>Clique no botão abaixo para escolher uma nova senha:</p>
      <a href="${resetUrl}" style="background:#d32f2f; color:white; padding:10px 20px; text-decoration:none; border-radius:5px;">Redefinir Senha</a>
      <p>Este link é válido por apenas 15 minutos.</p> 
      <hr/> 
      <small>Se você não solicitou isso, ignore este e-mail.</small> 
      </div>
      `,
      })
      .catch((error) => {
        console.error("Erro ao enviar e-mail de redefinição de senha:", error);
      });
  }

  return res.status(200).json({ message: passwordResetMessage });
};

export const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!/^[\da-f]{64}$/i.test(token)) {
    return res.status(400).json({ message: "Link inválido ou expirado." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.findOneAndUpdate(
    {
      passwordResetTokenHash: hashResetToken(token),
      passwordResetExpiresAt: { $gt: new Date() },
    },
    {
      $set: { password: hashedPassword },
      $unset: {
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
        refreshToken: 1,
      },
      $inc: { tokenVersion: 1 },
    },
    { returnDocument: "after", runValidators: true },
  );

  if (!user) {
    return res.status(400).json({ message: "Link inválido ou expirado." });
  }

  return res.status(200).json({ message: "Senha alterada com sucesso!" });
};
