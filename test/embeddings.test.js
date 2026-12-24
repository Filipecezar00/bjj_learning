import { jest } from "@jest/globals";
import { AppError } from "../src/utils/AppError.js";

const createMock = jest.fn();

await jest.unstable_mockModule("openai", () => ({
  default: jest.fn(() => ({
    embeddings: { create: createMock },
  })),
}));

const { embedText, embedBatch } = await import(
  "../src/services/embeddings.service.js"
);

const fakeVector = Array.from({ length: 1536 }, () => 0.01);

beforeEach(() => {
  createMock.mockReset();
  process.env.OPENAI_API_KEY = "test-key";
});

describe("embedText", () => {
  it("retorna vetor e metadados para um texto", async () => {
    createMock.mockResolvedValue({
      data: [{ embedding: fakeVector, index: 0 }],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 7, total_tokens: 7 },
    });

    const res = await embedText("guarda fechada");

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(res.vector).toHaveLength(1536);
    expect(res.model).toBe("text-embedding-3-small");
    expect(res.usage.promptTokens).toBe(7);
  });

  it("lança AppError 400 para texto vazio", async () => {
    await expect(embedText("   ")).rejects.toThrow(AppError);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("lança AppError 500 se OPENAI_API_KEY ausente", async () => {
    delete process.env.OPENAI_API_KEY;
    await expect(embedText("qualquer")).rejects.toThrow(AppError);
  });
});

describe("embedBatch", () => {
  it("retorna array vazio sem chamar API quando input é vazio", async () => {
    const res = await embedBatch([]);
    expect(res.vectors).toEqual([]);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("envia todos os textos numa única chamada quando dentro do limite", async () => {
    createMock.mockResolvedValue({
      data: [
        { embedding: fakeVector, index: 0 },
        { embedding: fakeVector, index: 1 },
        { embedding: fakeVector, index: 2 },
      ],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 15, total_tokens: 15 },
    });

    const res = await embedBatch(["a", "b", "c"]);
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(res.vectors).toHaveLength(3);
    expect(res.usage.totalTokens).toBe(15);
  });

  it("divide em múltiplas chamadas quando passa do batchSize", async () => {
    createMock.mockResolvedValue({
      data: [
        { embedding: fakeVector, index: 0 },
        { embedding: fakeVector, index: 1 },
      ],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 4, total_tokens: 4 },
    });

   
    createMock.mockResolvedValueOnce({
      data: [
        { embedding: fakeVector, index: 0 },
        { embedding: fakeVector, index: 1 },
      ],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 4, total_tokens: 4 },
    });
    createMock.mockResolvedValueOnce({
      data: [
        { embedding: fakeVector, index: 0 },
        { embedding: fakeVector, index: 1 },
      ],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 4, total_tokens: 4 },
    });
    createMock.mockResolvedValueOnce({
      data: [{ embedding: fakeVector, index: 0 }],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 2, total_tokens: 2 },
    });

    const res = await embedBatch(["a", "b", "c", "d", "e"], { batchSize: 2 });
    expect(createMock).toHaveBeenCalledTimes(3);
    expect(res.vectors).toHaveLength(5);
  });

  it("converte erro do SDK em AppError 503", async () => {
    createMock.mockRejectedValue(new Error("429 rate limit"));
    await expect(embedBatch(["a"])).rejects.toThrow(AppError);
    try {
      await embedBatch(["a"]);
    } catch (err) {
      expect(err.statusCode).toBe(503);
    }
  });

  it("lança 400 se algum texto for vazio", async () => {
    await expect(embedBatch(["ok", "   ", "ok"])).rejects.toThrow(AppError);
    expect(createMock).not.toHaveBeenCalled();
  });
});