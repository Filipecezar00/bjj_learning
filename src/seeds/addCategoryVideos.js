import mongoose from "mongoose";
import dotenv from "dotenv";
import Video from "../models/Videos.js";

dotenv.config();

const videos = [
  {
    title: "How to escape the Rear Naked Choke",
    url: "https://www.youtube.com/watch?v=f6Mnv7Tfr3A",
    category: "Defesas",
    level: "Iniciante",
    description: "Escapada do mata-leão no Jiu-Jitsu.",
    summary: "Demonstra uma defesa contra o mata-leão.",
    applyTips:
      "Treine com resistência progressiva e sob supervisão do professor. Interrompa se houver pressão desconfortável no pescoço.",
  },
  {
    title: "3 Jiu Jitsu Solo Drills",
    url: "https://www.youtube.com/watch?v=2d9bRNLx6_o",
    category: "Drills",
    level: "Iniciante",
    description: "Três exercícios individuais de Jiu-Jitsu.",
    summary: "Apresenta três drills solo para praticar movimentos de Jiu-Jitsu.",
    applyTips:
      "Comece devagar, mantenha a qualidade dos movimentos e aumente o ritmo apenas quando a execução estiver controlada.",
  },
  {
    title: "Fundamental Armbar from Full Guard for Beginners in BJJ",
    url: "https://www.youtube.com/watch?v=XUrxSihViJI",
    category: "Finalizações",
    level: "Iniciante",
    description: "Chave de braço fundamental partindo da guarda fechada.",
    summary:
      "Introdução à finalização de chave de braço a partir da guarda fechada.",
    applyTips:
      "Pratique com um parceiro cooperativo, aplique a finalização progressivamente e solte imediatamente ao sinal de desistência.",
  },
  {
    title: "The 5 Main Toreando Guard Pass Variations",
    url: "https://www.youtube.com/watch?v=Cfc6Jo1QDOY",
    category: "Passagem",
    level: "Intermediário",
    description: "Cinco variações da passagem de guarda toreando.",
    summary:
      "Apresenta cinco variações de passagem toreando para avançar a guarda.",
    applyTips:
      "Treine primeiro sem resistência, mantendo controle e equilíbrio; aumente a resistência gradualmente.",
  },
  {
    title:
      "How to Do a Double Leg Takedown | Step-by-Step Wrestling Technique for BJJ & MMA",
    url: "https://www.youtube.com/watch?v=eadLe5C3ygA",
    category: "Quedas",
    level: "Iniciante",
    description: "Queda de duas pernas explicada em etapas para BJJ e MMA.",
    summary:
      "Explica a execução da queda de duas pernas em uma sequência passo a passo.",
    applyTips:
      "Pratique em área segura com um parceiro cooperativo e sob supervisão do professor.",
  },
  {
    title: "A White Belts Guide To Sweeps - From Open Guard",
    url: "https://www.youtube.com/watch?v=OzLAxuD3Vfo",
    category: "Raspagens",
    level: "Iniciante",
    description: "Introdução às raspagens partindo da guarda aberta.",
    summary:
      "Guia introdutório de raspagens de guarda aberta para praticantes iniciantes.",
    applyTips:
      "Priorize o desequilíbrio e o controle da posição; comece sem resistência e pratique com supervisão.",
  },
];

const getYoutubeVideoId = (rawUrl) => {
  const parsedUrl = new URL(rawUrl);
  const hostname = parsedUrl.hostname.toLowerCase();

  if (hostname === "youtu.be") {
    return parsedUrl.pathname.split("/").filter(Boolean)[0] || null;
  }

  if (
    hostname === "youtube.com" ||
    hostname === "www.youtube.com" ||
    hostname === "m.youtube.com"
  ) {
    return (
      parsedUrl.searchParams.get("v") ||
      parsedUrl.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ||
      null
    );
  }

  return null;
};

const seedCategoryVideos = async () => {
  if (!process.env.MONGO_URL) {
    throw new Error("Variável MONGO_URL não definida no .env.");
  }

  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Conectado ao banco de dados.");

    const categories = await Video.distinct("category");
    const expectedCategories = new Set(videos.map((video) => video.category));
    const unexpectedCategories = categories.filter(
      (category) => !expectedCategories.has(category),
    );
    const missingCategories = [...expectedCategories].filter(
      (category) => !categories.includes(category),
    );

    if (unexpectedCategories.length || missingCategories.length) {
      throw new Error(
        `Categorias inesperadas. Ausentes: ${missingCategories.join(", ") || "nenhuma"}. ` +
          `Não reconhecidas: ${unexpectedCategories.join(", ") || "nenhuma"}.`,
      );
    }

    const currentVideos = await Video.find({}, { url: 1, _id: 0 }).lean();
    const existingVideoIds = new Set(
      currentVideos.map(({ url }) => getYoutubeVideoId(url)).filter(Boolean),
    );
    const newVideos = videos.filter(
      (video) => !existingVideoIds.has(getYoutubeVideoId(video.url)),
    );

    if (newVideos.length === 0) {
      console.log("Os seis vídeos já estão cadastrados; nenhuma alteração feita.");
      return;
    }

    const operations = newVideos.map((video) => ({
      updateOne: {
        filter: { url: video.url },
        update: { $setOnInsert: video },
        upsert: true,
      },
    }));

    const result = await Video.bulkWrite(operations, { ordered: true });

    console.log(
      `Seed concluído: ${result.upsertedCount} vídeos adicionados; ` +
        `${videos.length - result.upsertedCount} já estavam cadastrados.`,
    );
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

seedCategoryVideos().catch((error) => {
  console.error("Erro ao adicionar vídeos por categoria:", error);
  process.exitCode = 1;
});
