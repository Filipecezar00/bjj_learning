import { extractYoutubeId } from "../src/services/transcript.service.js";
import { AppError } from "../src/utils/AppError.js";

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

  it("lança AppError 400 para entrada inválida", () => {
    expect(() => extractYoutubeId("")).toThrow(AppError);
    expect(() => extractYoutubeId("https://vimeo.com/123456")).toThrow(AppError);
    expect(() => extractYoutubeId("abc123")).toThrow(AppError);
    try {
      extractYoutubeId("abc123");
    } catch (err) {
      expect(err.statusCode).toBe(400);
    }
  });
});