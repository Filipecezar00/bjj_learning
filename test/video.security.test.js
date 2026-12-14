import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import User from "../src/models/User.js";
import Video from "../src/models/Videos.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  await Video.deleteMany({});
});

describe("Segurança da Rota de Deletar Vídeo", () => {
  let videoId;

  beforeEach(async () => {
    const video = await Video.create({
      title: "Vídeo de Teste",
      url: "http://teste.com",
      category: "Guarda",
    });
    videoId = video._id;
  });

  it("Não deve deletar vídeo sem token (401)", async () => {
    const res = await request(app).delete(`/api/videos/${videoId}`);
    
    expect(res.statusCode).toEqual(401);
    expect(res.body.error).toBe("Token não fornecido");
  });

  it("Não deve deletar vídeo com token de usuário comum (403)", async () => {
    const user = await User.create({
      name: "Usuário Comum",
      email: "comum@teste.com",
      password: "senha123",
      role: "user",
    });

    const token = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET);

    const res = await request(app)
      .delete(`/api/videos/${videoId}`)
      .set("Authorization", `Bearer ${token}`);
    
    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toBe("Acesso restrito a administradores");
  });

  it("Deve permitir que um admin delete o vídeo (200)", async () => {
    const admin = await User.create({
      name: "Admin",
      email: "admin@teste.com",
      password: "senha123",
      role: "admin",
    });

    const token = jwt.sign({ id: admin._id }, process.env.ACCESS_TOKEN_SECRET);

    const res = await request(app)
      .delete(`/api/videos/${videoId}`)
      .set("Authorization", `Bearer ${token}`);
    
    expect(res.statusCode).toEqual(200);
    
    const videoDeletado = await Video.findById(videoId);
    expect(videoDeletado).toBeNull();
  });
});