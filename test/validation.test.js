import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import User from "../src/models/User.js";

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

afterAll(async () => {
  await mongoose.disconnect();
});

afterEach(async () => {
  await User.deleteMany({});
});

describe("Validação com Zod", () => {
  let token;

  beforeEach(async () => {
    const user = await User.create({
      name: "Validação User",
      email: "validacao@teste.com",
      password: "hash_fake",
    });
    token = jwt.sign(
      { id: user._id, tokenVersion: user.tokenVersion },
      process.env.ACCESS_TOKEN_SECRET,
    );
  });

  it("Login com e-mail inválido deve retornar 400", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nao-e-email", password: "123456" });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toMatch(/email/i);
  });

  it("Cadastro de vídeo sem título deve retornar 400", async () => {
    const admin = await User.create({
      name: "Admin Val",
      email: "adminval@teste.com",
      password: "hash_fake",
      role: "admin",
    });
    const adminToken = jwt.sign(
      { id: admin._id, tokenVersion: admin.tokenVersion },
      process.env.ACCESS_TOKEN_SECRET,
    );

    const res = await request(app)
      .post("/api/videos")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ url: "http://teste.com", category: "Guarda" });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toMatch(/title/i);
  });

  it("Favoritar com videoId inválido deve retornar 400", async () => {
    const res = await request(app)
      .post("/api/users/favorites")
      .set("Authorization", `Bearer ${token}`)
      .send({ videoId: "id-invalido" });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toMatch(/videoId/i);
  });

  it("Chat com mensagem vazia deve retornar 400", async () => {
    const res = await request(app)
      .post("/api/chat")
      .set("Authorization", `Bearer ${token}`)
      .send({ message: "   " });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toMatch(/mensagem/i);
  });

  it("Chat com videoId inválido deve retornar 400", async () => {
    const res = await request(app)
      .post("/api/chat")
      .set("Authorization", `Bearer ${token}`)
      .send({ message: "Explique a técnica", videoId: "id-invalido" });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toMatch(/vídeo/i);
  });
});