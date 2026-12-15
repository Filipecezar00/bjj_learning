import request from "supertest";
import mongoose from "mongoose";
import jwt from 'jsonwebtoken';
import app from "../src/app.js";
import User from "../src/models/User.js";
import Video from "../src/models/Videos.js"

let mongoServer;

beforeAll(async()=>{
  await mongoose.connect(process.env.MONGO_URI_TEST);
})

afterAll(async ()=>{
  await mongoose.disconnect();
})
afterEach(async () => {
  await User.deleteMany({});
});

describe("Fluxo de Autenticação", () => {
  
  it("Deve registrar um novo usuário com sucesso", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Filipe Teste",
      email: "filipe@teste.com",
      password: "senha123",
    });

    expect(res.statusCode).toEqual(201);
    expect(res.body.message).toBe("Usuário criado com sucesso");
    
    const user = await User.findOne({ email: "filipe@teste.com" });
    expect(user).toBeTruthy();
  });

  it("Não deve registrar usuário com e-mail duplicado", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Filipe Teste",
      email: "filipe@teste.com",
      password: "senha123",
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "Outro Nome",
      email: "filipe@teste.com",
      password: "outrasenha",
    });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toBe("Este e-mail já está em uso.");
  });

    it("Deve fazer login com sucesso e retornar tokens", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Filipe Login",
      email: "login@teste.com",
      password: "senha123",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "login@teste.com",
      password: "senha123",
    });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty("accessToken");
    expect(res.body).toHaveProperty("refreshToken");
    expect(res.body.user.email).toBeUndefined(); 
    expect(res.body.user.name).toBe("Filipe Login");
  });

  it("Não deve fazer login com senha incorreta (401)", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Filipe Login",
      email: "login@teste.com",
      password: "senha123",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "login@teste.com",
      password: "senha_errada",
    });

    expect(res.statusCode).toEqual(401);
    expect(res.body.error).toBe("Credenciais Inválidas");
  });

  it("Não deve fazer login com e-mail inexistente (401)", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "naoexiste@teste.com",
      password: "senha123",
    });

    expect(res.statusCode).toEqual(401);
    expect(res.body.error).toBe("Credenciais Inválidas");
  }); 
});