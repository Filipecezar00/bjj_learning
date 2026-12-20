import { expect, jest } from "@jest/globals";

const askGroqMock = jest.fn().mockResolvedValue({
  content:"Resposta mockada da IA",
  model:"openai/gpt-oss-20b",
  usage:{promptTokens:10,completionTokens:20,totalTokens:30},
})

await jest.unstable_mockModule("../src/services/groq.service.js", () => ({
  askGroq: askGroqMock,
}));


const request = (await import("supertest")).default;
const mongoose = (await import("mongoose")).default;
const jwt = (await import("jsonwebtoken")).default;
const app = (await import("../src/app.js")).default;
const User = (await import("../src/models/User.js")).default;
const Memory = (await import("../src/models/Memory.js")).default;
const LlmLog = (await import("../src/models/LlmLog.js")).default;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

afterAll(async () => {
  await mongoose.disconnect();
});

afterEach(async () => {
  await User.deleteMany({});
  await Memory.deleteMany({});
  await LlmLog.deleteMany({});
});

describe("Chat Controller", () => {
  let token, userId;

  beforeEach(async () => {
    const user = await User.create({
      name: "Chat User",
      email: "chat@teste.com",
      password: "senha_fake_123",
    });
    userId = user._id;
    token = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET);
  });

  it("Deve responder a mensagem e salvar memória", async () => {
    const res = await request(app)
      .post("/api/chat")
      .set("Authorization", `Bearer ${token}`)
      .send({ message: "Como fazer a guarda fechada?", category: "Guarda" });

    expect(res.statusCode).toEqual(200);
    expect(res.body.answer).toBe("Resposta mockada da IA");

    const memory = await Memory.findOne({ userId });
    expect(memory).toBeTruthy();
    expect(memory.recentMessages.length).toBe(2);
    expect(memory.recentMessages[0].role).toBe("user");
    expect(memory.recentMessages[1].role).toBe("assistant");
  });

  it("Deve retornar 400 com mensagem vazia", async () => {
    const res = await request(app)
      .post("/api/chat")
      .set("Authorization", `Bearer ${token}`)
      .send({ message: "   " });

    expect(res.statusCode).toEqual(400);
  });

  it("Deve retornar histórico vazio para usuário sem memória", async () => {
    const res = await request(app)
      .get("/api/chat/history")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([]);
  });

  it("Deve retornar histórico com mensagens após enviar", async () => {
    await request(app)
      .post("/api/chat")
      .set("Authorization", `Bearer ${token}`)
      .send({ message: "Pergunta teste", category:"Geral" });

    const res = await request(app)
      .get("/api/chat/history")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBe(2);
  });

  it("Deve montar prompt com system + user e não usar prompt do frontend",async()=>{
    askGroqMock.mockClear();
    await request(app)
    .post("/api/chat")
    .set("Authorization",`Bearer ${token}`)
    .send({message:"Como fazer a guarda fechada?",category:"Guarda"});

    expect(askGroqMock).toHaveBeenCalledTimes(1);
    const messages = askGroqMock.mock.calls[0][0];

    expect(messages[0].role).toBe("system");
    expect(messages[1].role).toBe("system");
    const last = messages[messages.length -1];
    expect(last.role).toBe("user");
    expect(last.content).toBe("Como fazer a guarda fechada?");
  });
});