import { expect, jest } from "@jest/globals";

const sendMailMock = jest.fn().mockResolvedValue({});

await jest.unstable_mockModule("../src/config/mailer.js", () => ({
  transport: { sendMail: sendMailMock },
}));

const request = (await import("supertest")).default;
const mongoose = (await import("mongoose")).default;
const app = (await import("../src/app.js")).default;
const User = (await import("../src/models/User.js")).default;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

afterAll(async () => {
  await mongoose.disconnect();
});

afterEach(async () => {
  await User.deleteMany({});
  sendMailMock.mockReset().mockResolvedValue({});
});

describe("Recuperação segura de senha", () => {
  it("usa token de uso único, escapa o nome e revoga sessões após redefinir", async () => {
    const name = '<img src=x onerror="alert(1)">';
    await request(app).post("/api/auth/register").send({
      name,
      email: "security@teste.com",
      password: "senha123",
    });

    const login = await request(app).post("/api/auth/login").send({
      email: "security@teste.com",
      password: "senha123",
    });
    const { accessToken, refreshToken } = login.body;

    const forgot = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "security@teste.com" });

    expect(forgot.statusCode).toBe(200);
    expect(forgot.body.message).toMatch(/se o e-mail estiver cadastrado/i);
    expect(sendMailMock).toHaveBeenCalledTimes(1);

    const emailHtml = sendMailMock.mock.calls[0][0].html;
    expect(emailHtml).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(emailHtml).not.toContain(name);
    const resetUrl = emailHtml.match(/href="([^"]+)"/)[1];
    const resetToken = new URL(resetUrl).pathname.split("/").pop();

    const reset = await request(app)
      .post(`/api/auth/reset-password/${resetToken}`)
      .send({ password: "novaSenha123" });

    expect(reset.statusCode).toBe(200);

    const oldAccessTokenResponse = await request(app)
      .get("/api/users/profile")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(oldAccessTokenResponse.statusCode).toBe(401);

    const oldRefreshTokenResponse = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken });
    expect(oldRefreshTokenResponse.statusCode).toBe(403);

    const reusedTokenResponse = await request(app)
      .post(`/api/auth/reset-password/${resetToken}`)
      .send({ password: "outraSenha123" });
    expect(reusedTokenResponse.statusCode).toBe(400);

    const loginWithNewPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: "security@teste.com", password: "novaSenha123" });
    expect(loginWithNewPassword.statusCode).toBe(200);
  });

  it("retorna a mesma resposta para e-mails cadastrados e desconhecidos", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Usuário",
      email: "known@teste.com",
      password: "senha123",
    });

    const unknownEmail = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "unknown@teste.com" });
    const knownEmail = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "known@teste.com" });

    expect(unknownEmail.statusCode).toBe(200);
    expect(knownEmail.statusCode).toBe(200);
    expect(knownEmail.body).toEqual(unknownEmail.body);
    expect(sendMailMock).toHaveBeenCalledTimes(1);
  });

  it("não aceita um token de acesso como token de redefinição", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Usuário",
      email: "access-token@teste.com",
      password: "senha123",
    });
    const login = await request(app).post("/api/auth/login").send({
      email: "access-token@teste.com",
      password: "senha123",
    });

    const reset = await request(app)
      .post(`/api/auth/reset-password/${login.body.accessToken}`)
      .send({ password: "novaSenha123" });

    expect(reset.statusCode).toBe(400);
    const loginWithOriginalPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: "access-token@teste.com", password: "senha123" });
    expect(loginWithOriginalPassword.statusCode).toBe(200);
  });
});
