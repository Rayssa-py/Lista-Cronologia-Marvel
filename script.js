import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDUFLQeW_lNO6rFWrc3ZQqIZVCKVY2XCzc",
  authDomain: "cronologia-marvel.firebaseapp.com",
  projectId: "cronologia-marvel",
  storageBucket: "cronologia-marvel.firebasestorage.app",
  messagingSenderId: "430932209056",
  appId: "1:430932209056:web:c17e8d17eaaf7cb20e08c5",
  measurementId: "G-H4TG449V6G"
};

// Administradores
const ADMIN_EMAILS = [
  "admin@cronologiamarvel.com",
  "admin@ifce.edu.br"
];

// Fases da cronologia
const PHASES = [
  {
    id: "sec-xx",
    title: "Século XX e Primórdios"
  },
  {
    id: "fase-2010-2015",
    title: "Formação dos Vingadores e Início do MCU (2010–2015)"
  },
  {
    id: "fase-2016-2018",
    title: "A Ruptura dos Heróis e a Saga Urbana (2016–2018)"
  },
  {
    id: "multiverso",
    title: "A Saga do Multiverso e o Pós-Ultimato"
  },
  {
    id: "proximas",
    title: "Próximas Estreias e Fase Atual"
  }
];

// Criação dos episódios
function makeEpisodes(count, customPrefix = "Episódio") {
  return Array.from({ length: count }, (_, idx) => ({
    id: `ep-${idx + 1}`,
    number: idx + 1,
    title: `${customPrefix} ${idx + 1}`
  }));
}

// CATÁLOGO COMPLETO
// Formato: ID, título, ano, descrição, episódios, assistido, tipo.

const CATALOG_DATA = [

  // 1 a 8 — Século XX e Primórdios

  ["cap-1", "Capitão América: O Primeiro Vingador", "Anos 1940", "Origem do Capitão América e do Tesseract.", 0, 1],

  ["agente-carter", "Agente Carter", "Anos 1940", "Série após os eventos da Segunda Guerra.", 8, 0],

  ["capita-marvel", "Capitã Marvel", "1995", "História de Carol Danvers e o início da Iniciativa Vingadores.", 0, 1],

  ["xmen-2000", "X-Men: O Filme", "2000", "Porta de entrada para o universo mutante clássico.", 0, 0],

  ["xmen-2003", "X-Men 2", "2003", "Expansão do universo mutante e passado de Wolverine.", 0, 0],

  ["q-fantastico-2005", "Quarteto Fantástico", "2005", "Primeira versão cinematográfica com Doutor Destino.", 0, 0],

  ["xmen-2006", "X-Men: O Confronto Final", "2006", "Desfecho da trilogia mutante original.", 0, 0],

  ["q-fantastico-2007", "Quarteto Fantástico e o Surfista Prateado", "2007", "Continuação da equipe clássica e ameaça cósmica.", 0, 0],

  // 9 a 30 — Formação dos Vingadores

  ["im-1", "Homem de Ferro", "2010", "Tony Stark inicia o MCU.", 0, 1],

  ["im-2", "Homem de Ferro 2", "2011", "Apresentação da Viúva Negra e Máquina de Combate.", 0, 1],

  ["hulk-2011", "O Incrível Hulk", "2011", "A jornada de Bruce Banner.", 0, 1],

  ["thor-1", "Thor", "2011", "Asgard e a conexão com Loki.", 0, 1],

  ["avengers-1", "Os Vingadores", "2012", "A primeira reunião da equipe contra Loki e os Chitauri.", 0, 1],

  ["im-3", "Homem de Ferro 3", "2012", "Consequências de Nova York para Tony Stark.", 0, 1],

  ["aos-1-a", "Agents of S.H.I.E.L.D. (Temporada 1, Ep. 1 a 7)", "2013", "Primeiros episódios da equipe de Coulson.", 7, 0],

  ["thor-2", "Thor: O Mundo Sombrio", "2013", "O Éter e a Joia da Realidade.", 0, 1],

  ["aos-1-b", "Agents of S.H.I.E.L.D. (Temporada 1, Ep. 8 a 16)", "2013–2014", "Desdobramentos da S.H.I.E.L.D.", 9, 0],

  ["cap-2", "Capitão América 2: O Soldado Invernal", "2014", "A queda da S.H.I.E.L.D. e o Soldado Invernal.", 0, 0],

  ["xmen-dofp", "X-Men: Dias de um Futuro Esquecido", "2014", "Chave para linhas do tempo alternativas e legado mutante.", 0, 0],

  ["aos-1-c", "Agents of S.H.I.E.L.D. (Temporada 1, Ep. 17 a 22)", "2014", "Encerramento da primeira temporada.", 6, 0],

  ["gotg-1", "Guardiões da Galáxia Vol. 1", "2014", "A Joia do Poder e a equipe cósmica.", 0, 0],

  ["groot-s1", "Eu Sou Groot (Curtas - Temporada 1)", "2022", "Aventuras curtas do Baby Groot.", 5, 0, "Curta"],

  ["gotg-2", "Guardiões da Galáxia Vol. 2", "2014", "As origens de Peter Quill.", 0, 0],

  ["groot-s2", "Eu Sou Groot (Curtas - Temporada 2)", "2023", "Novos curtas do Groot.", 5, 0, "Curta"],

  ["dd-s1", "Demolidor (Netflix - Temporada 1)", "2015", "Matt Murdock e o submundo de Hell's Kitchen.", 13, 0],

  ["aos-s2", "Agents of S.H.I.E.L.D. (Temporada 2)", "2014–2015", "Reconstrução da equipe.", 22, 0],

  ["avengers-2", "Vingadores: Era de Ultron", "2015", "Ultron, Visão e Feiticeira Escarlate.", 0, 1],

  ["q-fantastico-2015", "Quarteto Fantástico", "2015", "Versão alternativa da equipe.", 0, 0],

  ["antman-1", "Homem-Formiga", "2015", "Scott Lang, Hank Pym e o Reino Quântico.", 0, 0],

  ["jj-s1", "Jessica Jones (Netflix - Temporada 1)", "2015", "Investigação contra Kilgrave.", 13, 0],

  // 31 a 53 — A Ruptura dos Heróis

  ["dd-s2", "Demolidor (Netflix - Temporada 2)", "2016", "Chegada do Justiceiro e Elektra.", 13, 0],

  ["aos-s3", "Agents of S.H.I.E.L.D. (Temporada 3)", "2015–2016", "Guerra secreta e Inumanos.", 22, 0],

  ["cap-3", "Capitão América: Guerra Civil", "2016", "Acordos de Sokovia e divisão dos Vingadores.", 0, 1],

  ["black-widow", "Viúva Negra", "2016", "Passado de Natasha Romanoff e Sala Vermelha.", 0, 0],

  ["black-panther-1", "Pantera Negra", "2016", "T'Challa, Wakanda e Killmonger.", 0, 0],

  ["sm-1", "Homem-Aranha: De Volta ao Lar", "2016", "Peter Parker sob mentoria de Tony Stark.", 0, 1],

  ["lc-s1", "Luke Cage (Netflix - Temporada 1)", "2016", "Harlem e o herói à prova de balas.", 13, 0],

  ["ds-1", "Doutor Estranho", "2016–2017", "Artes místicas e o multiverso inicial.", 0, 0],

  ["if-s1", "Punho de Ferro (Netflix - Temporada 1)", "2017", "Danny Rand e K'un-Lun.", 13, 0],

  ["defenders", "Os Defensores (Minissérie Netflix)", "2017", "União dos heróis urbanos de Nova York.", 8, 0],

  ["punisher-s1", "O Justiceiro (Netflix - Temporada 1)", "2017", "Frank Castle em busca de justiça.", 13, 0],

  ["cloak-dagger", "Cloak & Dagger (Manto e Adaga)", "2018–2019", "Tandy e Tyrone em Nova Orleans.", 20, 0],

  ["runaways", "Runaways (Fugitivos)", "2017–2019", "Jovens descobrem segredos de suas famílias.", 33, 0],

  ["aos-s4-s5", "Agents of S.H.I.E.L.D. (Temporadas 4 e 5)", "2016–2018", "Motoqueiro Fantasma, Framework e espaço.", 44, 0],

  ["jj-s2-s3", "Jessica Jones (Temporadas 2 e 3)", "2018–2019", "Continuação da trajetória de Jessica.", 26, 0],

  ["lc-s2", "Luke Cage (Temporada 2)", "2018", "Novos desafios em Harlem.", 13, 0],

  ["if-s2", "Punho de Ferro (Temporada 2)", "2018", "Segunda temporada da série.", 10, 0],

  ["dd-s3", "Demolidor (Temporada 3)", "2018", "O retorno de Wilson Fisk.", 13, 0],

  ["punisher-s2", "O Justiceiro (Temporada 2)", "2019", "Segunda temporada de Frank Castle.", 13, 0],

  ["thor-3", "Thor: Ragnarok", "2017", "Sakaar, Hulk e o destino de Asgard.", 0, 1],

  ["antman-2", "Homem-Formiga e a Vespa", "2018", "Resgate de Janet van Dyne.", 0, 0],

  ["avengers-3", "Vingadores: Guerra Infinita", "2018", "A chegada de Thanos e o estalar de dedos.", 0, 1],

  ["avengers-4", "Vingadores: Ultimato e o Encore", "2018–2023", "A viagem no tempo e o clímax da Saga do Infinito.", 0, 1],

  // 54 a 77 — A Saga do Multiverso

  ["loki-s1-s2", "Loki (Temporadas 1 e 2)", "Fora do tempo físico", "TVA, linhas do tempo ramificadas e o Multiverso.", 12, 0],

  ["what-if", "O Que Aconteceria Se...? (What If...?)", "Multiverso", "Realidades alternativas narradas pelo Vigia.", 18, 0],

  ["wandavision", "WandaVision", "2023 (cronologia)", "Westview e a apresentação da Monica Rambeau adulta.", 9, 0],

  ["shang-chi", "Shang-Chi e a Lenda dos Dez Anéis", "2023/2024 (cronologia)", "Os Dez Anéis e Ta Lo.", 0, 0],

  ["fatws", "O Falcão e o Soldado Invernal", "2024 (cronologia)", "O manto do Capitão América.", 6, 0],

  ["eternals", "Eternos", "2024 (cronologia)", "Os antigos protetores e os Celestiais.", 0, 0],

  ["sm-2", "Homem-Aranha: Longe de Casa", "2024 (cronologia)", "Viagem à Europa e identidade secreta exposta.", 0, 1],

  ["sm-3", "Homem-Aranha: Sem Volta Para Casa", "2024 (cronologia)", "O multiverso se abre para antigos Homens-Aranha e vilões.", 0, 1],

  ["ds-2", "Doutor Estranho no Multiverso da Loucura", "2024 (cronologia)", "America Chavez e incursões multiversais.", 0, 0],

  ["hawkeye", "Gavião Arqueiro", "Natal de 2024 (cronologia)", "Clint Barton e Kate Bishop.", 6, 0],

  ["echo", "Eco (Echo)", "2024 (cronologia)", "Maya Lopez volta a Oklahoma.", 5, 0],

  ["moon-knight", "Cavaleiro da Lua", "2025 (cronologia)", "Marc Spector, Steven Grant e Khonshu.", 6, 0],

  ["ms-marvel", "Ms. Marvel", "2025 (cronologia)", "Kamala Khan e suas origens.", 6, 0],

  ["thor-4", "Thor: Amor e Trovão", "2025 (cronologia)", "Gorr, o Carniceiro dos Deuses e Poderosa Thor.", 0, 0],

  ["black-panther-2", "Pantera Negra: Wakanda Para Sempre", "2025 (cronologia)", "Wakanda, Talokan e Namor.", 0, 0],

  ["she-hulk", "She-Hulk: Defensora de Heróis", "2025 (cronologia)", "Jennifer Walters no direito sobre-humano.", 9, 0],

  ["werewolf-night", "Lobisomem na Noite", "Especial", "Especial de terror sobrenatural do MCU.", 0, 0, "Especial"],

  ["gotg-holiday", "Guardiões da Galáxia: Especial de Festas", "2025 (cronologia)", "Especial natalino dos Guardiões.", 0, 0, "Especial"],

  ["antman-3", "Homem-Formiga e a Vespa: Quantumania", "2025/2026 (cronologia)", "Exploração profunda do Reino Quântico.", 0, 0],

  ["gotg-3", "Guardiões da Galáxia Vol. 3", "2026 (cronologia)", "A história de Rocket e o encerramento da formação.", 0, 0],

  ["secret-invasion", "Invasão Secreta", "2026 (cronologia)", "A infiltração Skrull na Terra.", 6, 0],

  ["the-marvels", "As Marvels", "Multiverso", "Carol Danvers, Monica Rambeau e Kamala Khan.", 0, 0],

  ["deadpool-wolverine", "Deadpool & Wolverine", "Multiverso", "A TVA e o encontro com o legado mutante.", 0, 0],

  ["agatha-all-along", "Agatha Desde Sempre (Agatha All Along)", "Multiverso", "Agatha Harkness e o Caminho das Bruxas.", 9, 0],

  // 78 a 85 — Próximas Estreias e Fase Atual

  ["cap-4", "Capitão América: Admirável Mundo Novo", "Em cartaz / Recente", "Sam Wilson como Capitão América.", 0, 0],

  ["thunderbolts", "Thunderbolts", "Em cartaz / Recente", "Equipe de anti-heróis e agentes do MCU.", 0, 0],

  ["dd-born-again", "Demolidor: Renascido (Daredevil: Born Again)", "Em lançamento", "Nova fase de Matt Murdock e Wilson Fisk.", 9, 0],

  ["ironheart", "Coração de Ferro (Ironheart)", "Em lançamento", "Riri Williams e sua armadura.", 6, 0],

  ["f4-first-steps", "Quarteto Fantástico: Primeiros Passos", "Fase Atual", "Chegada do Quarteto Fantástico e conexão com o cenário do Doutor Destino.", 0, 0],

  ["wonder-man", "Wonder Man", "Em lançamento", "Simon Williams em Hollywood.", 8, 0],

  ["avengers-doomsday", "Vingadores: Doomsday", "Próxima grande estreia", "O embate central com o Doutor Destino.", 0, 0],

  ["avengers-secret-wars", "Vingadores: Secret Wars", "Próxima grande estreia", "Clímax multiversal da saga.", 0, 0]
];

// Converte os dados em objetos para a aplicação
const DEFAULT_CATALOG = CATALOG_DATA.map((data, index) => {
  const [id, title, year, note, count, watched, customType] = data;
  const order = index + 1;

  let phase;

  if (order <= 8) {
    phase = "sec-xx";
  } else if (order <= 30) {
    phase = "fase-2010-2015";
  } else if (order <= 53) {
    phase = "fase-2016-2018";
  } else if (order <= 77) {
    phase = "multiverso";
  } else {
    phase = "proximas";
  }

  const type = customType || (count > 0 ? "Série" : "Filme");

  return {
    id,
    order,
    phase,
    type,
    title,
    year,
    note,
    initialWatched: Boolean(watched),
    episodes: makeEpisodes(
      count,
      type === "Curta" ? "Curta" : "Episódio"
    )
  };
});

// Inicialização do Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Estado da aplicação
const state = {
  user: null,
  isAdmin: false,
  catalog: [],
  progress: {},
  filters: {
    search: "",
    phase: "all",
    type: "all",
    status: "all"
  },
  activeEpisodeItemId: null
};

// Elementos da interface
const els = {
  authScreen: document.getElementById("auth-screen"),
  appShell: document.getElementById("app-shell"),
  tabLogin: document.getElementById("tab-login"),
  tabRegister: document.getElementById("tab-register"),
  authForm: document.getElementById("auth-form"),
  nameFieldGroup: document.getElementById("name-field-group"),
  authName: document.getElementById("auth-name"),
  authEmail: document.getElementById("auth-email"),
  authPassword: document.getElementById("auth-password"),
  authError: document.getElementById("auth-error"),
  authSubmitBtn: document.getElementById("auth-submit-btn"),
  demoUserBtn: document.getElementById("demo-user-btn"),
  demoAdminBtn: document.getElementById("demo-admin-btn"),
  authModeNote: document.getElementById("auth-mode-note"),
  currentUserName: document.getElementById("current-user-name"),
  currentUserEmail: document.getElementById("current-user-email"),
  roleBadge: document.getElementById("role-badge"),
  syncBadge: document.getElementById("sync-badge"),
  openAdminBtn: document.getElementById("open-admin-btn"),
  logoutBtn: document.getElementById("logout-btn"),
  overallCounts: document.getElementById("overall-counts"),
  overallPercent: document.getElementById("overall-percent"),
  overallProgressBar: document.getElementById("overall-progress-bar"),
  mediaStats: document.getElementById("media-stats"),
  searchInput: document.getElementById("search-input"),
  phaseFilter: document.getElementById("phase-filter"),
  typeFilter: document.getElementById("type-filter"),
  statusFilter: document.getElementById("status-filter"),
  clearFiltersBtn: document.getElementById("clear-filters-btn"),
  exportJsonBtn: document.getElementById("export-json-btn"),
  resetProgressBtn: document.getElementById("reset-progress-btn"),
  timelineContainer: document.getElementById("timeline-container"),

  // Modal de episódios
  episodesModal: document.getElementById("episodes-modal"),
  epModalMeta: document.getElementById("ep-modal-meta"),
  epModalTitle: document.getElementById("ep-modal-title"),
  epModalSubtitle: document.getElementById("ep-modal-subtitle"),
  epModalProgressBar: document.getElementById("ep-modal-progress-bar"),
  epModalPercent: document.getElementById("ep-modal-percent"),
  markAllEpsBtn: document.getElementById("mark-all-eps-btn"),
  unmarkAllEpsBtn: document.getElementById("unmark-all-eps-btn"),
  episodesList: document.getElementById("episodes-list"),
  closeEpisodesModal: document.getElementById("close-episodes-modal"),
  doneEpisodesModal: document.getElementById("done-episodes-modal"),

  // Painel administrativo
  adminModal: document.getElementById("admin-modal"),
  closeAdminModal: document.getElementById("close-admin-modal"),
  adminTabTitle: document.getElementById("admin-tab-title"),
  adminTabEpisode: document.getElementById("admin-tab-episode"),
  adminNewTitleForm: document.getElementById("admin-new-title-form"),
  newTitleName: document.getElementById("new-title-name"),
  newTitleType: document.getElementById("new-title-type"),
  newTitlePhase: document.getElementById("new-title-phase"),
  newTitleYear: document.getElementById("new-title-year"),
  newTitleEpCountGroup: document.getElementById("new-title-ep-count-group"),
  newTitleEpCount: document.getElementById("new-title-ep-count"),
  newTitleNote: document.getElementById("new-title-note"),
  adminTitleFeedback: document.getElementById("admin-title-feedback"),
  adminAddEpForm: document.getElementById("admin-add-ep-form"),
  adminSeriesSelect: document.getElementById("admin-series-select"),
  adminEpTitle: document.getElementById("admin-ep-title"),
  adminEpQuantity: document.getElementById("admin-ep-quantity"),
  adminEpFeedback: document.getElementById("admin-ep-feedback"),
  toast: document.getElementById("toast")
};

let authMode = "login";
let toastTimeout = null;

// Notificações
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, 2800);
}

// Verificação de administrador
function checkIsAdmin(email) {
  if (!email) return false;

  return ADMIN_EMAILS
    .map((e) => e.toLowerCase())
    .includes(email.toLowerCase());
}

// Verificação de episódios
function hasEpisodes(item) {
  return Array.isArray(item.episodes) && item.episodes.length > 0;
}

// Progresso individual
function getItemProgress(item) {
  const saved = state.progress[item.id];

  if (hasEpisodes(item)) {
    const totalEps = item.episodes.length;
    const validIds = new Set(item.episodes.map((ep) => ep.id));

    const watchedList = Array.isArray(saved?.episodesWatched)
      ? saved.episodesWatched.filter((id) => validIds.has(id))
      : [];

    const watchedCount = watchedList.length;
    const completed = totalEps > 0 && watchedCount === totalEps;

    return {
      completed,
      watchedCount,
      totalEpisodes: totalEps,
      episodesWatched: watchedList
    };
  }

  return {
    completed: Boolean(saved?.completed),
    watchedCount: saved?.completed ? 1 : 0,
    totalEpisodes: 0,
    episodesWatched: []
  };
}

// Progresso inicial
function buildInitialProgressFromCatalog(catalogItems) {
  const map = {};

  catalogItems.forEach((item) => {
    map[item.id] = {
      completed: hasEpisodes(item)
        ? false
        : Boolean(item.initialWatched),

      episodesWatched: []
    };
  });

  return map;
}

// Chaves do armazenamento local
function localCatalogKey() {
  return "mcu_tracker_catalog_v2";
}

function localUserKey(uid) {
  return `mcu_tracker_user_v2_${uid}`;
}

// ===================================================
// CORREÇÃO DO CATÁLOGO
// Reúne os dados padrão, locais e do Firebase.
// ===================================================

function mergeCatalogs(defaultItems, localItems, cloudItems) {
  const itemsById = new Map();

  function addItem(item, isDefault = false) {
    if (!item || typeof item.id !== "string" || !item.id) return;

    const previous = itemsById.get(item.id);
    const episodes = new Map();

    for (const source of [previous?.episodes, item.episodes]) {
      if (!Array.isArray(source)) continue;

      for (const episode of source) {
        if (episode?.id) {
          episodes.set(episode.id, { ...episode });
        }
      }
    }

    // Os dados oficiais têm prioridade.
    const merged = previous && previous.isDefault
      ? { ...item, ...previous.item }
      : { ...previous?.item, ...item };

    // Preserva episódios adicionados pelo administrador.
    merged.episodes = [...episodes.values()].sort(
      (a, b) => (a.number ?? 999) - (b.number ?? 999)
    );

    itemsById.set(item.id, {
      item: merged,
      episodes: merged.episodes,
      isDefault: isDefault || Boolean(previous?.isDefault)
    });
  }

  // Sempre carrega os 85 títulos oficiais.
  defaultItems.forEach((item) => addItem(item, true));

  // Preserva títulos existentes no armazenamento local.
  localItems.forEach((item) => addItem(item));

  // Preserva títulos cadastrados no Firebase.
  cloudItems.forEach((item) => addItem(item));

  const official = [];
  const extras = [];

  for (const entry of itemsById.values()) {
    (entry.isDefault ? official : extras).push(entry.item);
  }

  const byOrder = (a, b) =>
    (a.order ?? 999) - (b.order ?? 999);

  official.sort(byOrder);
  extras.sort(byOrder);

  const lastOrder = official.reduce(
    (max, item) => Math.max(max, item.order || 0),
    0
  );

  return [
    ...official,
    ...extras.map((item, index) => ({
      ...item,
      order: lastOrder + index + 1
    }))
  ];
}

// Carregamento do catálogo e progresso
async function loadCatalogAndProgress(user) {
  els.syncBadge.textContent = "Carregando dados...";

  let localItems = [];
  let cloudItems = [];

  // Carrega o catálogo salvo localmente.
  try {
    const saved = JSON.parse(
      localStorage.getItem(localCatalogKey()) || "[]"
    );

    if (Array.isArray(saved)) {
      localItems = saved;
    }
  } catch (err) {
    console.warn("Cache do catálogo inválido:", err);
  }

  // Carrega o catálogo do Firebase.
  try {
    const catalogSnap = await getDocs(
      collection(db, "marvelCatalog")
    );

    cloudItems = catalogSnap.docs.map((d) => ({
      ...d.data(),
      id: d.id
    }));
  } catch (err) {
    console.warn("Firestore catálogo fallback local:", err);
  }

  // Combina os catálogos sem duplicar títulos por ID.
  const catalogItems = mergeCatalogs(
    DEFAULT_CATALOG,
    localItems,
    cloudItems
  );

  state.catalog = catalogItems;

  localStorage.setItem(
    localCatalogKey(),
    JSON.stringify(catalogItems)
  );

  // Progresso do usuário
  const defaultProg = buildInitialProgressFromCatalog(catalogItems);

  let userProg = defaultProg;

  try {
    const userDocRef = doc(db, "userProgress", user.uid);
    const userSnap = await getDoc(userDocRef);

    if (userSnap.exists() && userSnap.data()?.items) {
      userProg = {
        ...defaultProg,
        ...userSnap.data().items
      };
    } else {
      const savedLocalUser = localStorage.getItem(
        localUserKey(user.uid)
      );

      if (savedLocalUser) {
        userProg = {
          ...defaultProg,
          ...JSON.parse(savedLocalUser)
        };
      }

      await setDoc(userDocRef, {
        email: user.email || "",
        name: user.displayName || user.email || "Usuário",
        items: userProg,
        updatedAt: Date.now()
      });
    }
  } catch (err) {
    console.warn("Firestore progresso fallback local:", err);

    const savedLocalUser = localStorage.getItem(
      localUserKey(user.uid)
    );

    if (savedLocalUser) {
      userProg = {
        ...defaultProg,
        ...JSON.parse(savedLocalUser)
      };
    }
  }

  state.progress = userProg;

  localStorage.setItem(
    localUserKey(user.uid),
    JSON.stringify(userProg)
  );

  els.syncBadge.textContent = "Salvo na conta";
}

// Salvamento do progresso
async function saveUserProgress() {
  if (!state.user) return;

  localStorage.setItem(
    localUserKey(state.user.uid),
    JSON.stringify(state.progress)
  );

  els.syncBadge.textContent = "Salvando...";

  try {
    await setDoc(
      doc(db, "userProgress", state.user.uid),
      {
        email: state.user.email || "",
        name: state.user.displayName || state.user.email || "Usuário",
        items: state.progress,
        updatedAt: Date.now()
      },
      { merge: true }
    );

    els.syncBadge.textContent = "Salvo na nuvem";
  } catch (err) {
    console.warn("Erro ao salvar no Firestore:", err);
    els.syncBadge.textContent = "Salvo localmente";
  }
}

// Salva títulos adicionados pelo administrador
async function saveCatalogItem(itemObj) {
  localStorage.setItem(
    localCatalogKey(),
    JSON.stringify(state.catalog)
  );

  try {
    const { id, ...data } = itemObj;

    await setDoc(
      doc(db, "marvelCatalog", id),
      data,
      { merge: true }
    );
  } catch (err) {
    console.warn("Erro ao salvar catálogo no Firestore:", err);
  }
}

// Preenchimento dos filtros
function populateSelects() {
  const currentPhase = els.phaseFilter.value;

  els.phaseFilter.innerHTML =
    '<option value="all">Todas as fases</option>';

  els.newTitlePhase.innerHTML = "";

  PHASES.forEach((p) => {
    const opt1 = document.createElement("option");

    opt1.value = p.id;
    opt1.textContent = p.title;

    els.phaseFilter.appendChild(opt1);

    const opt2 = document.createElement("option");

    opt2.value = p.id;
    opt2.textContent = p.title;

    els.newTitlePhase.appendChild(opt2);
  });

  if (currentPhase) {
    els.phaseFilter.value = currentPhase;
  }

  const seriesItems = state.catalog.filter(
    (item) =>
      item.type === "Série" ||
      item.type === "Curta" ||
      hasEpisodes(item)
  );

  els.adminSeriesSelect.innerHTML = "";

  seriesItems.forEach((item) => {
    const opt = document.createElement("option");

    opt.value = item.id;

    const epCount = item.episodes?.length || 0;

    opt.textContent = `${item.title} (${epCount} ep.)`;

    els.adminSeriesSelect.appendChild(opt);
  });
}

// Estatísticas
function renderStats() {
  const total = state.catalog.length;

  let completedCount = 0;

  const byType = {
    Filme: { total: 0, done: 0 },
    Série: { total: 0, done: 0 },
    Curta: { total: 0, done: 0 },
    Especial: { total: 0, done: 0 }
  };

  state.catalog.forEach((item) => {
    const prog = getItemProgress(item);

    if (prog.completed) completedCount += 1;

    if (!byType[item.type]) {
      byType[item.type] = { total: 0, done: 0 };
    }

    byType[item.type].total += 1;

    if (prog.completed) {
      byType[item.type].done += 1;
    }
  });

  const percent = total > 0
    ? Math.round((completedCount / total) * 100)
    : 0;

  els.overallCounts.textContent =
    `${completedCount} de ${total} títulos concluídos`;

  els.overallPercent.textContent = `${percent}%`;
  els.overallProgressBar.style.width = `${percent}%`;

  els.mediaStats.innerHTML = Object.entries(byType)
    .filter(([, stats]) => stats.total > 0)
    .map(([type, stats]) => {
      const label = type === "Série" ? "Séries" : `${type}s`;

      return `
        <div class="stat-chip">
          <strong>${stats.done} / ${stats.total}</strong>
          <span>${label} concluídos</span>
        </div>
      `;
    })
    .join("");
}

// Verificação dos filtros
function matchesFilters(item) {
  const prog = getItemProgress(item);
  const query = els.searchInput.value.trim().toLowerCase();

  if (query) {
    const hay = `
      ${item.title}
      ${item.year || ""}
      ${item.note || ""}
      ${item.type}
    `.toLowerCase();

    if (!hay.includes(query)) return false;
  }

  if (
    els.phaseFilter.value !== "all" &&
    item.phase !== els.phaseFilter.value
  ) {
    return false;
  }

  if (
    els.typeFilter.value !== "all" &&
    item.type !== els.typeFilter.value
  ) {
    return false;
  }

  const statusVal = els.statusFilter.value;

  if (statusVal === "completed" && !prog.completed) {
    return false;
  }

  if (
    statusVal === "pending" &&
    (prog.completed || prog.watchedCount > 0)
  ) {
    return false;
  }

  if (statusVal === "in-progress") {
    const inProg =
      !prog.completed &&
      hasEpisodes(item) &&
      prog.watchedCount > 0;

    if (!inProg) return false;
  }

  return true;
}

// Renderização da cronologia
function renderTimeline() {
  populateSelects();
  renderStats();

  const phasesToRender =
    els.phaseFilter.value === "all"
      ? PHASES
      : PHASES.filter((p) => p.id === els.phaseFilter.value);

  const sectionsHtml = phasesToRender
    .map((phase) => {
      const phaseItemsAll = state.catalog.filter(
        (item) => item.phase === phase.id
      );

      const filteredItems = phaseItemsAll.filter(matchesFilters);

      if (filteredItems.length === 0) return "";

      const phaseDone = phaseItemsAll.filter(
        (item) => getItemProgress(item).completed
      ).length;

      const phasePercent = phaseItemsAll.length > 0
        ? Math.round((phaseDone / phaseItemsAll.length) * 100)
        : 0;

      const cardsHtml = filteredItems
        .map((item) => {
          const prog = getItemProgress(item);
          const itemHasEps = hasEpisodes(item);

          let statusBadge =
            '<span class="badge badge-pending">Pendente</span>';

          if (prog.completed) {
            statusBadge =
              '<span class="badge badge-done">Conferido</span>';
          } else if (itemHasEps && prog.watchedCount > 0) {
            statusBadge = `
              <span class="badge badge-progress">
                ${prog.watchedCount}/${prog.totalEpisodes} ep.
              </span>
            `;
          }

          const customBadge = item.isCustom
            ? '<span class="badge badge-custom">Adicionado pelo Admin</span>'
            : "";

          const epInfoHtml = itemHasEps
            ? `
              <div class="ep-summary-inline">
                Episódios assistidos: ${prog.watchedCount} de ${prog.totalEpisodes}
              </div>
            `
            : "";

          const actionControlHtml = itemHasEps
            ? `
              <button
                type="button"
                class="btn btn-secondary btn-sm open-eps-btn"
                data-id="${escapeHtml(item.id)}"
              >
                Episódios (${prog.watchedCount}/${prog.totalEpisodes})
              </button>

              <span class="checkbox-label"
                title="Conclui automaticamente ao marcar todos os episódios">

                <input
                  type="checkbox"
                  ${prog.completed ? "checked" : ""}
                  disabled
                />

                <span>
                  ${prog.completed ? "Conferido" : "Incompleto"}
                </span>
              </span>
            `
            : `
              <label class="checkbox-label">
                <input
                  type="checkbox"
                  class="toggle-movie-cb"
                  data-id="${escapeHtml(item.id)}"
                  ${prog.completed ? "checked" : ""}
                />

                <span>Conferido</span>
              </label>
            `;

          return `
            <article class="media-card ${prog.completed ? "is-completed" : ""}">

              <div>
                <div class="card-top">

                  <span class="card-order">
                    #${item.order}
                  </span>

                  <div class="card-badges">
                    <span class="badge badge-type">
                      ${escapeHtml(item.type)}
                    </span>

                    ${customBadge}
                    ${statusBadge}
                  </div>
                </div>

                <h4 class="card-title">
                  ${escapeHtml(item.title)}
                </h4>

                <div class="card-year">
                  ${escapeHtml(item.year || "")}
                </div>

                ${item.note
                  ? `<p class="card-note">${escapeHtml(item.note)}</p>`
                  : ""
                }

                ${epInfoHtml}

              </div>

              <div class="card-footer">
                ${actionControlHtml}
              </div>

            </article>
          `;
        })
        .join("");

      return `
        <section class="phase-section">

          <div class="phase-header">
            <h3>${escapeHtml(phase.title)}</h3>

            <div class="phase-meta">
              <span>
                ${phaseDone} / ${phaseItemsAll.length} concluídos
              </span>

              <strong>${phasePercent}%</strong>
            </div>
          </div>

          <div class="phase-progress-wrap">
            <div class="progress-track">
              <div
                class="progress-fill"
                style="width: ${phasePercent}%;">
              </div>
            </div>
          </div>

          <div class="cards-grid">
            ${cardsHtml}
          </div>

        </section>
      `;
    })
    .filter(Boolean)
    .join("");

  els.timelineContainer.innerHTML =
    sectionsHtml ||
    '<div class="empty-state">Nenhum título encontrado com os filtros selecionados.</div>';

  // Marcação de filmes
  document.querySelectorAll(".toggle-movie-cb")
    .forEach((cb) => {
      cb.addEventListener("change", async (e) => {
        const itemId = e.target.dataset.id;
        const checked = e.target.checked;

        state.progress[itemId] = {
          completed: checked,
          episodesWatched: []
        };

        await saveUserProgress();

        renderTimeline();

        showToast(
          checked
            ? "Marcado como conferido!"
            : "Marcação removida."
        );
      });
    });

  // Botões dos episódios
  document.querySelectorAll(".open-eps-btn")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        openEpisodesModal(btn.dataset.id);
      });
    });
}

// Modal de episódios
function openEpisodesModal(itemId) {
  const item = state.catalog.find((c) => c.id === itemId);

  if (!item || !hasEpisodes(item)) return;

  state.activeEpisodeItemId = itemId;

  const phaseObj = PHASES.find((p) => p.id === item.phase);
  const prog = getItemProgress(item);

  els.epModalMeta.textContent =
    `${item.type} • ${phaseObj ? phaseObj.title : ""}`;

  els.epModalTitle.textContent = item.title;

  els.epModalSubtitle.textContent =
    `${prog.watchedCount} de ${prog.totalEpisodes} episódios assistidos${prog.completed ? " • Título conferido!" : ""}`;

  const pct = prog.totalEpisodes > 0
    ? Math.round((prog.watchedCount / prog.totalEpisodes) * 100)
    : 0;

  els.epModalProgressBar.style.width = `${pct}%`;
  els.epModalPercent.textContent = `${pct}%`;

  const watchedSet = new Set(prog.episodesWatched);

  els.episodesList.innerHTML = item.episodes
    .map((ep) => {
      const isChecked = watchedSet.has(ep.id);

      return `
        <label class="ep-item ${isChecked ? "checked" : ""}">

          <input
            type="checkbox"
            class="ep-cb"
            data-ep-id="${escapeHtml(ep.id)}"
            ${isChecked ? "checked" : ""}
          />

          <div class="ep-item-text">
            <strong>Episódio ${ep.number}</strong>

            <span>
              ${escapeHtml(ep.title || `Episódio ${ep.number}`)}
            </span>
          </div>

        </label>
      `;
    })
    .join("");

  document.querySelectorAll(".ep-cb")
    .forEach((cb) => {
      cb.addEventListener("change", async () => {
        const selectedIds = Array.from(
          document.querySelectorAll(".ep-cb:checked")
        ).map((el) => el.dataset.epId);

        const isAllDone =
          selectedIds.length === item.episodes.length;

        state.progress[item.id] = {
          completed: isAllDone,
          episodesWatched: selectedIds
        };

        await saveUserProgress();

        openEpisodesModal(item.id);
        renderTimeline();
      });
    });

  els.episodesModal.classList.remove("hidden");
}

// Fecha o modal de episódios
function closeEpisodesModal() {
  state.activeEpisodeItemId = null;
  els.episodesModal.classList.add("hidden");
}

// Proteção de textos HTML
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ===================================================
// AUTENTICAÇÃO
// ===================================================

function setAuthMode(mode) {
  authMode = mode;

  const isRegister = mode === "register";

  els.tabLogin.classList.toggle("active", !isRegister);
  els.tabRegister.classList.toggle("active", isRegister);
  els.nameFieldGroup.classList.toggle("hidden", !isRegister);

  els.authSubmitBtn.textContent = isRegister
    ? "Criar conta"
    : "Entrar";

  els.authError.classList.add("hidden");
}

els.tabLogin.addEventListener("click", () => {
  setAuthMode("login");
});

els.tabRegister.addEventListener("click", () => {
  setAuthMode("register");
});

// Login e cadastro
els.authForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  els.authError.classList.add("hidden");

  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  const name = els.authName.value.trim();

  try {
    if (authMode === "register") {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      if (name) {
        await updateProfile(cred.user, {
          displayName: name
        });
      }

      showToast("Conta criada com sucesso!");
    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showToast("Login realizado!");
    }
  } catch (err) {
    els.authError.textContent =
      `Não foi possível autenticar: ${err.message}`;

    els.authError.classList.remove("hidden");
  }
});

// Login de demonstração
async function quickDemoSignIn(email, password, displayName) {
  els.authError.classList.add("hidden");

  try {
    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
  } catch {
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(cred.user, {
        displayName
      });
    } catch (err2) {
      els.authError.textContent =
        `Erro no acesso rápido: ${err2.message}`;

      els.authError.classList.remove("hidden");
    }
  }
}

els.demoUserBtn.addEventListener("click", () => {
  quickDemoSignIn(
    "usuario.teste@cronologiamarvel.com",
    "Marvel123!",
    "Usuário Teste"
  );
});

els.demoAdminBtn.addEventListener("click", () => {
  quickDemoSignIn(
    "admin@cronologiamarvel.com",
    "AdminMarvel123!",
    "Administrador MCU"
  );
});

// Logout
els.logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  showToast("Você saiu da conta.");
});

// ===================================================
// FILTROS E AÇÕES
// ===================================================

[
  els.searchInput,
  els.phaseFilter,
  els.typeFilter,
  els.statusFilter
].forEach((input) => {
  input.addEventListener("input", renderTimeline);
  input.addEventListener("change", renderTimeline);
});

// Limpar filtros
els.clearFiltersBtn.addEventListener("click", () => {
  els.searchInput.value = "";
  els.phaseFilter.value = "all";
  els.typeFilter.value = "all";
  els.statusFilter.value = "all";

  renderTimeline();
});

// Exportar progresso
els.exportJsonBtn.addEventListener("click", () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    user: state.user?.email || "usuario",
    progress: state.progress
  };

  const blob = new Blob(
    [JSON.stringify(payload, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "cronologia-marvel-progresso.json";

  a.click();

  URL.revokeObjectURL(url);

  showToast("Progresso exportado em .json!");
});

// Resetar progresso
els.resetProgressBtn.addEventListener("click", async () => {
  if (!confirm("Deseja restaurar as marcações iniciais?")) {
    return;
  }

  state.progress = buildInitialProgressFromCatalog(
    state.catalog
  );

  await saveUserProgress();

  renderTimeline();

  showToast("Suas marcações foram resetadas.");
});

// ===================================================
// EVENTOS DO MODAL DE EPISÓDIOS
// ===================================================

els.closeEpisodesModal.addEventListener(
  "click",
  closeEpisodesModal
);

els.doneEpisodesModal.addEventListener(
  "click",
  closeEpisodesModal
);

els.episodesModal.addEventListener("click", (e) => {
  if (e.target === els.episodesModal) {
    closeEpisodesModal();
  }
});

// Marcar todos os episódios
els.markAllEpsBtn.addEventListener("click", async () => {
  const item = state.catalog.find(
    (c) => c.id === state.activeEpisodeItemId
  );

  if (!item || !hasEpisodes(item)) return;

  state.progress[item.id] = {
    completed: true,
    episodesWatched: item.episodes.map((ep) => ep.id)
  };

  await saveUserProgress();

  openEpisodesModal(item.id);
  renderTimeline();

  showToast("Todos os episódios marcados! Título conferido.");
});

// Desmarcar todos os episódios
els.unmarkAllEpsBtn.addEventListener("click", async () => {
  const item = state.catalog.find(
    (c) => c.id === state.activeEpisodeItemId
  );

  if (!item || !hasEpisodes(item)) return;

  state.progress[item.id] = {
    completed: false,
    episodesWatched: []
  };

  await saveUserProgress();

  openEpisodesModal(item.id);
  renderTimeline();

  showToast("Episódios desmarcados.");
});

// ===================================================
// PAINEL ADMINISTRATIVO
// ===================================================

els.openAdminBtn.addEventListener("click", () => {
  populateSelects();

  els.adminTitleFeedback.classList.add("hidden");
  els.adminEpFeedback.classList.add("hidden");
  els.adminModal.classList.remove("hidden");
});

els.closeAdminModal.addEventListener("click", () => {
  els.adminModal.classList.add("hidden");
});

els.adminModal.addEventListener("click", (e) => {
  if (e.target === els.adminModal) {
    els.adminModal.classList.add("hidden");
  }
});

// Aba de novo título
els.adminTabTitle.addEventListener("click", () => {
  els.adminTabTitle.classList.add("active");
  els.adminTabEpisode.classList.remove("active");

  els.adminNewTitleForm.classList.remove("hidden");
  els.adminAddEpForm.classList.add("hidden");
});

// Aba de adicionar episódios
els.adminTabEpisode.addEventListener("click", () => {
  els.adminTabEpisode.classList.add("active");
  els.adminTabTitle.classList.remove("active");

  els.adminAddEpForm.classList.remove("hidden");
  els.adminNewTitleForm.classList.add("hidden");
});

els.newTitleType.addEventListener("change", () => {
  const showEps =
    els.newTitleType.value === "Série" ||
    els.newTitleType.value === "Curta";

  els.newTitleEpCountGroup.classList.toggle(
    "hidden",
    !showEps
  );
});

// Adicionar novo título
els.adminNewTitleForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!state.isAdmin) return;

  const title = els.newTitleName.value.trim();
  const type = els.newTitleType.value;
  const phase = els.newTitlePhase.value;

  const year =
    els.newTitleYear.value.trim() || "Marvel";

  const note = els.newTitleNote.value.trim();

  const epCount =
    type === "Série" || type === "Curta"
      ? Math.max(
          1,
          Number.parseInt(els.newTitleEpCount.value, 10) || 1
        )
      : 0;

  const nextOrder = state.catalog.reduce(
    (max, item) => Math.max(max, Number(item.order) || 0),
    0
  ) + 1;

  const newItem = {
    id: `custom-${Date.now()}`,
    order: nextOrder,
    phase,
    type,
    title,
    year,
    note,
    isCustom: true,
    initialWatched: false,
    episodes: epCount > 0 ? makeEpisodes(epCount) : []
  };

  state.catalog.push(newItem);

  state.progress[newItem.id] = {
    completed: false,
    episodesWatched: []
  };

  await saveCatalogItem(newItem);
  await saveUserProgress();

  renderTimeline();

  els.adminNewTitleForm.reset();
  els.newTitleEpCount.value = "8";

  els.adminTitleFeedback.textContent =
    `"${title}" foi adicionado ao catálogo!`;

  els.adminTitleFeedback.classList.remove("hidden");

  showToast("Novo título adicionado ao catálogo!");
});

// Adicionar episódios a uma série existente
els.adminAddEpForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!state.isAdmin) return;

  const seriesId = els.adminSeriesSelect.value;
  const customTitle = els.adminEpTitle.value.trim();

  const qty = Math.max(
    1,
    Number.parseInt(els.adminEpQuantity.value, 10) || 1
  );

  const targetItem = state.catalog.find(
    (c) => c.id === seriesId
  );

  if (!targetItem) return;

  if (!Array.isArray(targetItem.episodes)) {
    targetItem.episodes = [];
  }

  for (let i = 0; i < qty; i += 1) {
    const epNum = targetItem.episodes.length + 1;

    const epLabel =
      qty === 1 && customTitle
        ? customTitle
        : customTitle
          ? `${customTitle} ${epNum}`
          : `Episódio ${epNum}`;

    targetItem.episodes.push({
      id: `ep-${Date.now()}-${epNum}-${i}`,
      number: epNum,
      title: epLabel
    });
  }

  const prevProg = state.progress[targetItem.id] || {
    episodesWatched: []
  };

  const watchedIds = Array.isArray(prevProg.episodesWatched)
    ? prevProg.episodesWatched
    : [];

  state.progress[targetItem.id] = {
    completed:
      watchedIds.length === targetItem.episodes.length,

    episodesWatched: watchedIds
  };

  await saveCatalogItem(targetItem);
  await saveUserProgress();

  renderTimeline();

  els.adminEpTitle.value = "";
  els.adminEpQuantity.value = "1";

  els.adminEpFeedback.textContent =
    `${qty} novo(s) episódio(s) adicionado(s) em "${targetItem.title}" (total agora: ${targetItem.episodes.length}).`;

  els.adminEpFeedback.classList.remove("hidden");

  showToast("Novo(s) episódio(s) adicionado(s)!");
});

// ===================================================
// OBSERVADOR DE AUTENTICAÇÃO
// ===================================================

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    state.user = null;
    state.isAdmin = false;

    els.appShell.classList.add("hidden");
    els.authScreen.classList.remove("hidden");

    return;
  }

  state.user = user;
  state.isAdmin = checkIsAdmin(user.email);

  els.currentUserName.textContent =
    user.displayName ||
    user.email?.split("@")[0] ||
    "Usuário";

  els.currentUserEmail.textContent = user.email || "";

  els.roleBadge.textContent =
    state.isAdmin ? "Admin" : "Usuário";

  els.roleBadge.className =
    `pill ${state.isAdmin ? "pill-admin" : "pill-user"}`;

  els.openAdminBtn.classList.toggle(
    "hidden",
    !state.isAdmin
  );

  els.authScreen.classList.add("hidden");
  els.appShell.classList.remove("hidden");

  await loadCatalogAndProgress(user);

  renderTimeline();
});
