import mongoose from "mongoose";
import dotenv from "dotenv";
import Video from "../models/Videos.js";

dotenv.config();
const videos = [
  {
    title: "Arm-lock da guarda aranha",
    url: "https://youtu.be/ptGUSziGkL4?si=U_4A31We4DRxCFh0",
    category: "Finalizações",
    level: "Intermediário",
    description: "Como finalizar com arm-lock partindo da guarda aranha.",
    summary:
      "Ataque de chave de braço (arm-lock) aproveitando a pegada de mangas e o controle do bíceps na guarda aranha para quebrar a postura e criar ângulo de ataque.",
    applyTips:
      "Mantenha o quadril vivo, controle a manga oposta com firmeza e feche os joelhos na hora da extensão para evitar que o oponente escape o cotovelo.",
  },
  {
    title: "Passagem toureando",
    url: "https://youtu.be/k_rBA6wQIUY?si=yiDjULsIl_t4jQg4",
    category: "Passagem",
    level: "Iniciante",
    description: "Como fazer a passagem toureando de maneira eficaz.",
    summary:
      "Passagem dinâmica de guarda aberta usando controle na altura dos joelhos ou calça para direcionar as pernas do oponente para um lado e avançar o quadril para o lado oposto.",
    applyTips:
      "Não fique inclinado demais para frente; use deslocamento lateral rápido e estabilize imediatamente os 100kg controlando o quadril e a cabeça.",
  },
  {
    title: "Defesa do estrangulamento",
    url: "https://youtu.be/31aOSlMgPHk?si=_RREP6Puqv-CvUCJ",
    category: "Defesas",
    level: "Iniciante",
    description: "Defesa básica contra estrangulamentos.",
    summary:
      "Fundamentos de proteção do pescoço, leitura imediata da pegada dominante e criação de espaço para aliviar a pressão e recuperar posição segura.",
    applyTips:
      "Mantenha o queixo colado no peito, proteja sempre o lado da mão que ataca a gola e ataque primeiro a pegada que gera mais pressão.",
  },
  {
    title: "Double leg para iniciantes",
    url: "https://youtu.be/N5A82-b_lOI?si=iUJI4L3ZeD-fT-AR",
    category: "Quedas",
    level: "Iniciante",
    description: "Entrada de Double Leg (baiana) para iniciantes.",
    summary:
      "Entrada clássica de queda atacando as duas pernas do oponente com troca de nível, passo de penetração entre as bases e postura firme para concluir a derrubada.",
    applyTips:
      "Baixe o nível dobrando os joelhos (não as costas), mantenha a cabeça encaixada no tronco do oponente para evitar guilhotina e siga empurrando no ângulo diagonal.",
  },
  {
    title: "Drills para iniciantes",
    url: "https://youtu.be/pcgo4QnByVk?si=7bOxdltcVCLDf_nm",
    category: "Drills",
    level: "Iniciante",
    description: "Drills essenciais para iniciantes no jiu-jitsu.",
    summary:
      "Sequência de exercícios repetitivos para desenvolver coordenação motora, fuga de quadril, base, equilíbrio e fluidez nas movimentações fundamentais.",
    applyTips:
      "Priorize execução limpa antes de acelerar; faça blocos curtos de repetição constante no aquecimento para fixar a memória muscular.",
  },
  {
    title: "Raspagem da Guarda Aranha",
    url: "https://youtu.be/GevMAUs3JDE?si=1IwLM9bWjG51O18y",
    category: "Raspagens",
    level: "Intermediário",
    description: "Técnica de raspagem partindo da guarda aranha.",
    summary:
      "Raspagem explorando a tensão nas mangas e o gancho no bíceps para desequilibrar a base do oponente e inverter a posição terminando por cima.",
    applyTips:
      "Trabalhe o pé no bíceps junto com a puxada de manga para quebrar o apoio lateral e suba imediatamente para não perder a estabilização.",
  },
];

const normalizeUrlKey = (rawUrl) => {
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete("si");
    return parsed.toString();
  } catch {
    return rawUrl.trim();
  }
};

const seedVideos = async () => {
  if (!process.env.MONGO_URL) {
    console.error("Erro: variável MONGO_URL não definida no .env.");
    process.exit(1);
  }

  let succeeded = false;

  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Conectado ao DB para seed.");

    const operations = videos.map((video) => {
      const cleanUrl = normalizeUrlKey(video.url);
      return {
        updateOne: {
          filter: { url: { $in: [video.url, cleanUrl] } },
          update: {
            $set: {
              title: video.title,
              url: cleanUrl,
              category: video.category,
              level: video.level,
              description: video.description,
              summary: video.summary,
              applyTips: video.applyTips,
            },
          },
          upsert: true,
        },
      };
    });

    const result = await Video.bulkWrite(operations);
    succeeded = true;

    const byCategory = videos.reduce((acc, video) => {
      acc[video.category] = (acc[video.category] || 0) + 1;
      return acc;
    }, {});

    console.log(
      `Seed concluído: ${result.upsertedCount} inseridos, ${result.modifiedCount} atualizados, ${result.matchedCount} já existentes.`,
    );
    console.log("Resumo por categoria:", byCategory);
  } catch (error) {
    console.error("Erro ao executar a inserção com seed:", error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    if (succeeded) {
      console.log("Conexão encerrada com sucesso.");
    }
  }
};

seedVideos();
