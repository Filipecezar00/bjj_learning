import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import User from "../src/models/User.js";

let mongoServer;
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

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
});