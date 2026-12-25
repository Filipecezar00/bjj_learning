import mongoose from "mongoose";
import dotenv from "dotenv";
import Video from "../models/Videos.js";

dotenv.config();

const applyTipsByCategory = {
  Finalizações:
    "Pratique lentamente com parceiro cooperativo e sob supervisão do professor. Não force a articulação e solte imediatamente ao sinal de desistência.",
  Defesas:
    "Treine com parceiro cooperativo e resistência gradual. Interrompa se houver pressão desconfortável no pescoço ou na coluna.",
  Quedas:
    "Pratique em tatame adequado, após aquecimento, com parceiro cooperativo e supervisão do professor.",
  Drills:
    "Priorize a qualidade do movimento; aumente a velocidade apenas quando conseguir manter controle e postura.",
  Raspagens:
    "Comece sem resistência, concentre-se no equilíbrio e pratique com supervisão antes de aumentar a intensidade.",
  Guarda:
    "Comece sem resistência, mantenha comunicação com o parceiro e pratique sob orientação do professor.",
  Passagem:
    "Comece sem resistência, mantenha equilíbrio e controle do parceiro; aumente a intensidade gradualmente.",
};

const makeVideo = (id, title, category, level, channel, summary) => ({
  title,
  url: `https://www.youtube.com/watch?v=${id}`,
  category,
  level,
  description: `Vídeo público do canal ${channel}; confira o idioma original no player.`,
  summary,
  applyTips: applyTipsByCategory[category],
});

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
  makeVideo(
    "u1GRf9N_904",
    "Chave de braço da montada (armbar)",
    "Finalizações",
    "Iniciante",
    "Juan Bastardo",
    "Demonstração de uma finalização por chave de braço partindo da montada. Observe os controles e as transições apresentados pelo instrutor.",
  ),
  makeVideo(
    "q4n2iVMOQgI",
    "Triângulo, triângulo invertido, kimura e armbar",
    "Finalizações",
    "Intermediário",
    "Dark Horse Martial Arts",
    "Apresenta opções de finalização a partir de diferentes ângulos. Use o vídeo para comparar posições e reconhecer as transições entre ataques.",
  ),
  makeVideo(
    "iN_pTJwg-hs",
    "Kimura a partir do controle lateral",
    "Finalizações",
    "Iniciante",
    "Força Martial Arts & Fitness",
    "Roger Gracie demonstra uma kimura a partir do controle lateral. Observe como a posição e o controle são mantidos durante a explicação.",
  ),
  makeVideo(
    "20j7LcZ5xRY",
    "Triângulo na guarda: fundamentos",
    "Finalizações",
    "Iniciante",
    "Matt Arroyo Jiu Jitsu",
    "Aula introdutória sobre o triângulo no Jiu-Jitsu, apresentada como uma visão geral dos fundamentos da posição.",
  ),
  makeVideo(
    "ALEeReC3u5Y",
    "Dez finalizações de Jiu-Jitsu para aprender primeiro",
    "Finalizações",
    "Iniciante",
    "Jedi Does Jiujitsu",
    "Panorama de finalizações recomendadas para quem está começando. Pode servir como lista de tópicos para estudar com o professor.",
  ),
  makeVideo(
    "yPHEGRnRem0",
    "Uma chave de braço surpresa",
    "Finalizações",
    "Intermediário",
    "Matt Arroyo Jiu Jitsu",
    "Demonstração de uma variação de chave de braço. Observe o contexto posicional e confirme a aplicação com seu professor.",
  ),
  makeVideo(
    "Hy0XYZMV0vo",
    "Combinação simples de corte de joelho",
    "Passagem",
    "Iniciante",
    "JonThomasBJJ",
    "Apresenta uma combinação de passagem com corte de joelho. Observe o encadeamento da passagem e a busca por estabilização.",
  ),
  makeVideo(
    "CBXEruE_hgo",
    "Três formas de passar a guarda toreando",
    "Passagem",
    "Iniciante",
    "Tales Perfeito",
    "Demonstra variações da passagem toreando. Compare como o instrutor direciona as pernas e progride para a posição de controle.",
  ),
  makeVideo(
    "bOJ2txGsZxQ",
    "Seis passagens da guarda aberta",
    "Passagem",
    "Intermediário",
    "Prism Jiu Jitsu",
    "Reúne opções de passagem contra guarda aberta. Use o material para reconhecer diferentes caminhos, sem tentar acelerar a execução.",
  ),
  makeVideo(
    "Uk6uKEb-EIc",
    "Entrada para a passagem over-under",
    "Passagem",
    "Intermediário",
    "RVV BJJ",
    "Demonstra uma entrada para a passagem over-under. Observe os controles de posição apresentados e pratique de forma progressiva.",
  ),
  makeVideo(
    "u6d8_QqbqGM",
    "Passando a guarda aberta",
    "Passagem",
    "Intermediário",
    "Atos Jiu-Jitsu HQ",
    "André Galvão apresenta conceitos de passagem contra guarda aberta. A aula pode ajudar a estudar postura e progressão de posição.",
  ),
  makeVideo(
    "TStaSK0_P0g",
    "Passagem de corte de joelho contra guarda fechada",
    "Passagem",
    "Intermediário",
    "Six Blades NOVA Emil Takeuchi",
    "Parte de uma série sobre passagem da guarda fechada, com foco no corte de joelho. Observe os detalhes de posicionamento demonstrados.",
  ),
  makeVideo(
    "xB69wZRMsNI",
    "Meia-guarda, knee shield e meia-guarda borboleta",
    "Guarda",
    "Intermediário",
    "Firefighter Jiu Jitsu Club",
    "Apresenta relações entre meia-guarda, knee shield e meia-guarda borboleta para estudo das opções de guarda.",
  ),
  makeVideo(
    "VNyxhMzzRP4",
    "Como atacar a partir da meia-guarda borboleta",
    "Guarda",
    "Intermediário",
    "Boston Submission Fighting",
    "Aula sobre possibilidades de ataque a partir da meia-guarda borboleta. Use como referência para identificar opções e perguntas para o professor.",
  ),
  makeVideo(
    "-wftJg6jm3E",
    "Guia de guarda borboleta com e sem kimono",
    "Guarda",
    "Iniciante",
    "Jordan Teaches Jiujitsu",
    "Introdução aos fundamentos da guarda borboleta em situações com e sem kimono.",
  ),
  makeVideo(
    "ocqwWmhRo8E",
    "Técnicas de meia-guarda borboleta para vários níveis",
    "Guarda",
    "Intermediário",
    "Learn Faster BJJ - Jiu Jitsu Breakdowns",
    "Reúne técnicas de meia-guarda borboleta apresentadas para diferentes níveis de experiência.",
  ),
  makeVideo(
    "w9942Ooymh8",
    "Como usar a guarda fechada",
    "Guarda",
    "Iniciante",
    "BJJ Study Hall",
    "Visão geral da guarda fechada e de como estudá-la como uma posição ofensiva e de controle.",
  ),
  makeVideo(
    "0WG1MYvgXAM",
    "Princípios importantes da guarda borboleta",
    "Guarda",
    "Intermediário",
    "Bernardo Faria BJJ Fanatics",
    "Marcelo Garcia apresenta princípios da guarda borboleta. Foque nos conceitos demonstrados e peça ao professor para relacioná-los ao seu jogo.",
  ),
  makeVideo(
    "3fLyJl739mI",
    "Defesa e fuga das costas",
    "Defesas",
    "Iniciante",
    "Matt Arroyo Jiu Jitsu",
    "Demonstra uma fuga da posição das costas. Estude a sequência visualmente e pratique devagar com supervisão.",
  ),
  makeVideo(
    "N6lKNqUOZoY",
    "Sistema de fuga das costas",
    "Defesas",
    "Iniciante",
    "Matt Arroyo Jiu Jitsu",
    "Apresenta um sistema de fuga da posição das costas. Observe os princípios gerais e adapte o estudo com orientação do professor.",
  ),
  makeVideo(
    "SYel-mVSMAI",
    "Três fugas da montada para aprender primeiro",
    "Defesas",
    "Iniciante",
    "Brandon Mccaghren",
    "Aula introdutória que reúne três opções de fuga da montada para estudo progressivo.",
  ),
  makeVideo(
    "HuWBCy6GUJw",
    "Quatro fugas do controle lateral",
    "Defesas",
    "Iniciante",
    "Dubious Dom",
    "Apresenta alternativas de fuga do controle lateral. Compare as opções e pratique sem resistência antes de aumentar o ritmo.",
  ),
  makeVideo(
    "775gXyYzB08",
    "Cinco fugas básicas do Jiu-Jitsu",
    "Defesas",
    "Iniciante",
    "Knight Jiu-Jitsu",
    "Panorama de fugas básicas voltado a quem está aprendendo Jiu-Jitsu. Pode servir como roteiro para revisar fundamentos.",
  ),
  makeVideo(
    "KH2HMzwzjyo",
    "Fugas essenciais do controle lateral",
    "Defesas",
    "Iniciante",
    "ROYDEAN",
    "Demonstra fugas do controle lateral. Use o conteúdo para reconhecer opções de recuperação de posição, com treino supervisionado.",
  ),
  makeVideo(
    "dhZgpDHCARw",
    "Queda double leg para BJJ e MMA",
    "Quedas",
    "Iniciante",
    "Gavin Boardman - Predators MMA and BJJ Manchester",
    "Demonstra a queda de duas pernas em contexto de grappling. Treine os movimentos em ambiente apropriado e com parceiro cooperativo.",
  ),
  makeVideo(
    "3sTp4tCp74Q",
    "Fundamentos da queda double leg",
    "Quedas",
    "Iniciante",
    "Manual do Jiu-Jitsu",
    "Aula em português sobre fundamentos da queda double leg e erros comuns a observar durante o estudo.",
  ),
  makeVideo(
    "6IR4jZzR7AQ",
    "Fundamentos de single leg e double leg",
    "Quedas",
    "Iniciante",
    "William Abreu",
    "Apresenta fundamentos de duas entradas de queda comuns no grappling, para estudo gradual com orientação.",
  ),
  makeVideo(
    "AjiLapXnns4",
    "Exercício solo de double leg",
    "Quedas",
    "Iniciante",
    "Azamat Ozzy Dugulubgov",
    "Demonstra uma prática individual de movimentação relacionada à queda double leg. Faça o exercício em espaço livre e sem impacto.",
  ),
  makeVideo(
    "vFvl1tdr8l4",
    "Movimentação de double leg com Cary Kolat",
    "Quedas",
    "Intermediário",
    "Cary Kolat",
    "Conteúdo de wrestling com foco em movimentação de double leg, útil como referência complementar para praticantes de grappling.",
  ),
  makeVideo(
    "64z25NDWlQo",
    "Queda single leg com kimono",
    "Quedas",
    "Iniciante",
    "Chewjitsu",
    "Demonstra uma opção de single leg com kimono. Estude a posição e treine com parceiro cooperativo em tatame apropriado.",
  ),
  makeVideo(
    "Wwhuorkm4oA",
    "Drill solo de fuga de quadril",
    "Drills",
    "Iniciante",
    "Bellingham BJJ",
    "Exercício individual de fuga de quadril, movimento usado em diferentes situações de defesa e reposicionamento.",
  ),
  makeVideo(
    "Qq_yUhdYCUY",
    "Drills solo de ponte e movimento de quadril",
    "Drills",
    "Iniciante",
    "Muller BJJ HQ",
    "Sequência individual com movimentos de ponte e quadril para praticar coordenação e controle corporal.",
  ),
  makeVideo(
    "4rvYP8PPO54",
    "Drill solo de levantada técnica",
    "Drills",
    "Iniciante",
    "Alexandre Bueno Brazilian Jiu Jitsu",
    "Demonstra uma repetição individual da levantada técnica para familiarização com o movimento.",
  ),
  makeVideo(
    "Ggnz7_9uQkY",
    "Levantada técnica: drill individual",
    "Drills",
    "Iniciante",
    "Roger Gracie Academy",
    "Exercício individual de levantada técnica para praticar equilíbrio e coordenação.",
  ),
  makeVideo(
    "yC_sSqO4Vx0",
    "Fundamentos da levantada técnica",
    "Drills",
    "Iniciante",
    "Ritchie Yip",
    "Demonstração dos fundamentos da levantada técnica como exercício básico de Jiu-Jitsu.",
  ),
  makeVideo(
    "yX9JuiVqDlM",
    "Drill solo: ponte e fuga de quadril",
    "Drills",
    "Iniciante",
    "Kristen DeBruycker",
    "Demonstra uma sequência individual que combina ponte e fuga de quadril para revisão de movimentos fundamentais.",
  ),
  makeVideo(
    "f-XA5la4CoQ",
    "Raspagem borboleta com overhook",
    "Raspagens",
    "Intermediário",
    "Cobrinha Online",
    "Demonstra uma raspagem borboleta com overhook a partir da guarda fechada. Observe o desequilíbrio e a progressão para a posição superior.",
  ),
  makeVideo(
    "Q4_QGSjVXoc",
    "Raspagem tripod de Adam Wardziński",
    "Raspagens",
    "Intermediário",
    "FloGrappling",
    "Apresenta a raspagem tripod associada a Adam Wardziński. Estude a demonstração com atenção ao equilíbrio e ao controle.",
  ),
  makeVideo(
    "mkd15hdSTn4",
    "Três variações de raspagem tesoura",
    "Raspagens",
    "Iniciante",
    "Malachy Friedman",
    "Aula que apresenta variações da raspagem tesoura para ampliar o repertório de quem está começando.",
  ),
  makeVideo(
    "syG08dTK6dM",
    "Raspagem tripod contra oponente em pé",
    "Raspagens",
    "Intermediário",
    "RVV BJJ",
    "Demonstra uma opção de raspagem tripod contra um oponente em pé. Pratique primeiro com cooperação e supervisão.",
  ),
  makeVideo(
    "neL9HC24GMU",
    "Raspagem de meia-guarda",
    "Raspagens",
    "Iniciante",
    "Prism Jiu Jitsu",
    "Demonstra uma raspagem partindo da meia-guarda. Use o vídeo para revisar a posição e treine com resistência gradual.",
  ),
  makeVideo(
    "LgxGGP9W9x0",
    "Raspagem simples da guarda fechada",
    "Raspagens",
    "Iniciante",
    "Prism Jiu Jitsu",
    "Apresenta uma raspagem introdutória da guarda fechada, indicada como ponto de partida para estudar a posição.",
  ),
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
    if (unexpectedCategories.length) {
      throw new Error(
        `Categorias desconhecidas no banco: ${unexpectedCategories.join(", ")}.`,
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
      console.log("O catálogo já está atualizado; nenhuma alteração feita.");
      return;
    }

    const additionsByCategory = newVideos.reduce((counts, video) => {
      counts[video.category] = (counts[video.category] || 0) + 1;
      return counts;
    }, {});

    if (process.argv.includes("--dry-run")) {
      console.log(
        `Dry run: ${newVideos.length} vídeos seriam adicionados.`,
        additionsByCategory,
      );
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
