import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import User from "../src/models/User.js";
import Video from "../src/models/Videos.js";

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

afterAll(async () => {
  await mongoose.disconnect();
});

afterEach(async () => {
  await User.deleteMany({});
  await Video.deleteMany({});
});

describe("User Controller", () => {
  let token, userId, videoId;

  beforeEach(async () => {
    const user = await User.create({
      name: "Usuário Teste",
      email: "user@teste.com",
      password: "senha_fake_123",
    });
    userId = user._id;
    token = jwt.sign(
      { id: user._id, tokenVersion: user.tokenVersion },
      process.env.ACCESS_TOKEN_SECRET,
    );

    const video = await Video.create({
      title: "Vídeo Teste",
      url: "http://teste.com/video",
      category: "Guarda",
    });
    videoId = video._id;
  });

  it("Deve alternar favorito: adiciona e remove", async () => {
    const res1 = await request(app)
      .post("/api/users/favorites")
      .set("Authorization", `Bearer ${token}`)
      .send({ videoId: String(videoId) });

    expect(res1.statusCode).toEqual(200);
    expect(res1.body.favorites).toContain(String(videoId));

    const res2 = await request(app)
      .post("/api/users/favorites")
      .set("Authorization", `Bearer ${token}`)
      .send({ videoId: String(videoId) });

    expect(res2.statusCode).toEqual(200);
    expect(res2.body.favorites).not.toContain(String(videoId));
  });

  it("Deve adicionar vídeo ao histórico", async () => {
    const res = await request(app)
      .post(`/api/users/history/${videoId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toBe("Histórico salvo com sucesso");

    const user = await User.findById(userId);
    expect(user.history.map(String)).toContain(String(videoId));
  });

  it("Deve limitar o histórico a 20 itens", async () => {
    const videos = [];
    for (let i = 0; i < 25; i++) {
      const v = await Video.create({
        title: `Vídeo ${i}`,
        url: `http://teste.com/${i}`,
        category: "Guarda",
      });
      videos.push(v._id);
    }

    for (const v of videos) {
      await request(app)
        .post(`/api/users/history/${v}`)
        .set("Authorization", `Bearer ${token}`);
    }

    const user = await User.findById(userId);
    expect(user.history.length).toBeLessThanOrEqual(20);
  });

  it("Deve retornar o perfil do usuário sem senha", async () => {
    const res = await request(app)
      .get("/api/users/profile")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.email).toBe("user@teste.com");
    expect(res.body.password).toBeUndefined();
  });

  it("Deve bloquear requisição sem token (401)", async () => {
    const res = await request(app).get("/api/users/profile");
    expect(res.statusCode).toEqual(401);
  });
});