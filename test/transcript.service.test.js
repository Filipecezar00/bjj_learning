import { jest } from "@jest/globals";
import { AppError } from "../src/utils/AppError.js";

const fetchTranscriptMock = jest.fn();

await jest.unstable_mockModule("youtube-transcript-api-ts", () => ({
  YoutubeTranscript: {
    fetchTranscript: fetchTranscriptMock,
  },
}));

const { extractYoutubeId, fetchTranscript } = await import(
  "../src/services/transcript.service.js"
);

describe("extractYoutubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120s", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?si=abc", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("extrai ID de %s", (input, expected) => {
    expect(extractYoutubeId(input)).toBe(expected);
  });

  it("lança AppError 400 para entradas inválidas", () => {
    expect(() => extractYoutubeId("")).toThrow(AppError);
    expect(() => extractYoutubeId("https://vimeo.com/123456")).toThrow(AppError);
    expect(() => extractYoutubeId("abc123")).toThrow(AppError);
  });
});

describe("fetchTranscript", () => {
  beforeEach(() => {
    fetchTranscriptMock.mockReset();
  });

  it("normaliza segmentos retornados pela lib", async () => {
    fetchTranscriptMock.mockResolvedValue([
      { text: "Olá pessoal", offset: 0.5, duration: 2.1, lang: "pt" },
      { text: "guarda fechada", offset: 2.6, duration: 1.5, lang: "pt" },
    ]);

    const result = await fetchTranscript("dQw4w9WgXcQ");
    expect(fetchTranscriptMock).toHaveBeenCalledWith("dQw4w9WgXcQ", {
      lang: "pt",
      format: "object",
    });
    expect(result).toEqual([
      { text: "Olá pessoal", offset: 0.5, duration: 2.1 },
      { text: "guarda fechada", offset: 2.6, duration: 1.5 },
    ]);
  });

  it("converte erro da lib em AppError 422", async () => {
    fetchTranscriptMock.mockRejectedValue(new Error("Transcript is disabled"));

    await expect(fetchTranscript("dQw4w9WgXcQ")).rejects.toThrow(AppError);
    try {
      await fetchTranscript("dQw4w9WgXcQ");
    } catch (err) {
      expect(err.statusCode).toBe(422);
    }
  });

  it("lança AppError 400 para ID inválido sem chamar a lib", async () => {
    await expect(fetchTranscript("invalido")).rejects.toThrow(AppError);
    expect(fetchTranscriptMock).not.toHaveBeenCalled();
  });
});