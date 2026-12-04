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
  getDocs,
  updateDoc
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Configuração do Firebase do seu projeto
const firebaseConfig = {
  apiKey: "AIzaSyDUFLQeW_lNO6rFWrc3ZQqIZVCKVY2XCzc",
  authDomain: "cronologia-marvel.firebaseapp.com",
  projectId: "cronologia-marvel",
  storageBucket: "cronologia-marvel.firebasestorage.app",
  messagingSenderId: "430932209056",
  appId: "1:430932209056:web:c17e8d17eaaf7cb20e08c5",
  measurementId: "G-H4TG449V6G"
};

// Defina aqui os e-mails que terão acesso ao Painel Admin
const ADMIN_EMAILS = [
  "admin@cronologiamarvel.com",
  "admin@ifce.edu.br"
];

const PHASES = [
  { id: "sec-xx", title: "Século XX e Primórdios" },
  { id: "fase-2010-2015", title: "Formação dos Vingadores e Início do MCU (2010–2015)" },
  { id: "fase-2016-2018", title: "A Ruptura dos Heróis e a Saga Urbana (2016–2018)" },
  { id: "multiverso", title: "A Saga do Multiverso e o Pós-Ultimato" },
  { id: "proximas", title: "Próximas Estreias e Fase Atual" }
];

function makeEpisodes(count, customPrefix = "Episódio") {
  return Array.from({ length: count }, (_, idx) => ({
    id: `ep-${idx + 1}`,
    number: idx + 1,
    title: `${customPrefix} ${idx + 1}`
  }));
}

const DEFAULT_CATALOG = [
  // Século XX e Primórdios
  { id: "cap-1", order: 1, phase: "sec-xx", type: "Filme", title: "Capitão América: O Primeiro Vingador", year: "Anos 1940", note: "Origem do Capitão América e do Tesseract.", initialWatched: true, episodes: [] },
  { id: "agente-carter", order: 2, phase: "sec-xx", type: "Série", title: "Agente Carter", year: "Anos 1940", note: "Série após os eventos da Segunda Guerra.", initialWatched: false, episodes: makeEpisodes(8) },
  { id: "capita-marvel", order: 3, phase: "sec-xx", type: "Filme", title: "Capitã Marvel", year: "1995", note: "História de Carol Danvers e o início da Iniciativa Vingadores.", initialWatched: true, episodes: [] },
  { id: "xmen-2000", order: 4, phase: "sec-xx", type: "Filme", title: "X-Men: O Filme", year: "2000", note: "Porta de entrada para o universo mutante clássico.", initialWatched: false, episodes: [] },
  { id: "xmen-2003", order: 5, phase: "sec-xx", type: "Filme", title: "X-Men 2", year: "2003", note: "Expansão do universo mutante e passado de Wolverine.", initialWatched: false, episodes: [] },
  { id: "q-fantastico-2005", order: 6, phase: "sec-xx", type: "Filme", title: "Quarteto Fantástico", year: "2005", note: "Primeira versão cinematográfica com Doutor Destino.", initialWatched: false, episodes: [] },
  { id: "xmen-2006", order: 7, phase: "sec-xx", type: "Filme", title: "X-Men: O Confronto Final", year: "2006", note: "Desfecho da trilogia mutante original.", initialWatched: false, episodes: [] },
  { id: "q-fantastico-2007", order: 8, phase: "sec-xx", type: "Filme", title: "Quarteto Fantástico e o Surfista Prateado", year: "2007", note: "Continuação da equipe clássica e ameaça cósmica.", initialWatched: false, episodes: [] },

  // Formação dos Vingadores e Início do MCU (2010–2015)
  { id: "im-1", order: 9, phase: "fase-2010-2015", type: "Filme", title: "Homem de Ferro", year: "2010", note: "Tony Stark inicia o MCU.", initialWatched: true, episodes: [] },
  { id: "im-2", order: 10, phase: "fase-2010-2015", type: "Filme", title: "Homem de Ferro 2", year: "2011", note: "Apresentação da Viúva Negra e Máquina de Combate.", initialWatched: true, episodes: [] },
  { id: "hulk-2011", order: 11, phase: "fase-2010-2015", type: "Filme", title: "O Incrível Hulk", year: "2011", note: "A jornada de Bruce Banner.", initialWatched: true, episodes: [] },
  { id: "thor-1", order: 12, phase: "fase-2010-2015", type: "Filme", title: "Thor", year: "2011", note: "Asgard e a conexão com Loki.", initialWatched: true, episodes: [] },
  { id: "avengers-1", order: 13, phase: "fase-2010-2015", type: "Filme", title: "Os Vingadores", year: "2012", note: "A primeira reunião da equipe contra Loki e os Chitauri.", initialWatched: true, episodes: [] },
  { id: "im-3", order: 14, phase: "fase-2010-2015", type: "Filme", title: "Homem de Ferro 3", year: "2012", note: "Consequências de Nova York para Tony Stark.", initialWatched: true, episodes: [] },
  { id: "aos-1-a", order: 15, phase: "fase-2010-2015", type: "Série", title: "Agents of S.H.I.E.L.D. (Temporada 1, Ep. 1 a 7)", year: "2013", note: "Primeiros episódios da equipe de Coulson.", initialWatched: false, episodes: makeEpisodes(7) },
  { id: "thor-2", order: 16, phase: "fase-2010-2015", type: "Filme", title: "Thor: O Mundo Sombrio", year: "2013", note: "O Éter e a Joia da Realidade.", initialWatched: true, episodes: [] },
  { id: "aos-1-b", order: 17, phase: "fase-2010-2015", type: "Série", title: "Agents of S.H.I.E.L.D. (Temporada 1, Ep. 8 a 16)", year: "2013–2014", note: "Desdobramentos da S.H.I.E.L.D.", initialWatched: false, episodes: makeEpisodes(9) },
  { id: "cap-2", order: 18, phase: "fase-2010-2015", type: "Filme", title: "Capitão América 2: O Soldado Invernal", year: "2014", note: "A queda da S.H.I.E.L.D. e o Soldado Invernal.", initialWatched: false, episodes: [] },
  { id: "xmen-dofp", order: 19, phase: "fase-2010-2015", type: "Filme", title: "X-Men: Dias de um Futuro Esquecido", year: "2014", note: "Chave para linhas do tempo alternativas e legado mutante.", initialWatched: false, episodes: [] },
  { id: "aos-1-c", order: 20, phase: "fase-2010-2015", type: "Série", title: "Agents of S.H.I.E.L.D. (Temporada 1, Ep. 17 a 22)", year: "2014", note: "Encerramento da primeira temporada.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "gotg-1", order: 21, phase: "fase-2010-2015", type: "Filme", title: "Guardiões da Galáxia Vol. 1", year: "2014", note: "A Joia do Poder e a equipe cósmica.", initialWatched: false, episodes: [] },
  { id: "groot-s1", order: 22, phase: "fase-2010-2015", type: "Curta", title: "Eu Sou Groot (Curtas - Temporada 1)", year: "2022", note: "Aventuras curtas do Baby Groot.", initialWatched: false, episodes: makeEpisodes(5, "Curta") },
  { id: "gotg-2", order: 23, phase: "fase-2010-2015", type: "Filme", title: "Guardiões da Galáxia Vol. 2", year: "2014", note: "As origens de Peter Quill.", initialWatched: false, episodes: [] },
  { id: "groot-s2", order: 24, phase: "fase-2010-2015", type: "Curta", title: "Eu Sou Groot (Curtas - Temporada 2)", year: "2023", note: "Novos curtas do Groot.", initialWatched: false, episodes: makeEpisodes(5, "Curta") },
  { id: "dd-s1", order: 25, phase: "fase-2010-2015", type: "Série", title: "Demolidor (Netflix - Temporada 1)", year: "2015", note: "Matt Murdock e o submundo de Hell's Kitchen.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "aos-s2", order: 26, phase: "fase-2010-2015", type: "Série", title: "Agents of S.H.I.E.L.D. (Temporada 2)", year: "2014–2015", note: "Reconstrução da equipe.", initialWatched: false, episodes: makeEpisodes(22) },
  { id: "avengers-2", order: 27, phase: "fase-2010-2015", type: "Filme", title: "Vingadores: Era de Ultron", year: "2015", note: "Ultron, Visão e Feiticeira Escarlate.", initialWatched: true, episodes: [] },
  { id: "q-fantastico-2015", order: 28, phase: "fase-2010-2015", type: "Filme", title: "Quarteto Fantástico", year: "2015", note: "Versão alternativa da equipe.", initialWatched: false, episodes: [] },
  { id: "antman-1", order: 29, phase: "fase-2010-2015", type: "Filme", title: "Homem-Formiga", year: "2015", note: "Scott Lang, Hank Pym e o Reino Quântico.", initialWatched: false, episodes: [] },
  { id: "jj-s1", order: 30, phase: "fase-2010-2015", type: "Série", title: "Jessica Jones (Netflix - Temporada 1)", year: "2015", note: "Investigação contra Kilgrave.", initialWatched: false, episodes: makeEpisodes(13) },

  // A Ruptura dos Heróis e a Saga Urbana (2016–2018)
  { id: "dd-s2", order: 31, phase: "fase-2016-2018", type: "Série", title: "Demolidor (Netflix - Temporada 2)", year: "2016", note: "Chegada do Justiceiro e Elektra.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "aos-s3", order: 32, phase: "fase-2016-2018", type: "Série", title: "Agents of S.H.I.E.L.D. (Temporada 3)", year: "2015–2016", note: "Guerra secreta e Inumanos.", initialWatched: false, episodes: makeEpisodes(22) },
  { id: "cap-3", order: 33, phase: "fase-2016-2018", type: "Filme", title: "Capitão América: Guerra Civil", year: "2016", note: "Acordos de Sokovia e divisão dos Vingadores.", initialWatched: true, episodes: [] },
  { id: "black-widow", order: 34, phase: "fase-2016-2018", type: "Filme", title: "Viúva Negra", year: "2016", note: "Passado de Natasha Romanoff e Sala Vermelha.", initialWatched: false, episodes: [] },
  { id: "black-panther-1", order: 35, phase: "fase-2016-2018", type: "Filme", title: "Pantera Negra", year: "2016", note: "T'Challa, Wakanda e Killmonger.", initialWatched: false, episodes: [] },
  { id: "sm-1", order: 36, phase: "fase-2016-2018", type: "Filme", title: "Homem-Aranha: De Volta ao Lar", year: "2016", note: "Peter Parker sob mentoria de Tony Stark.", initialWatched: true, episodes: [] },
  { id: "lc-s1", order: 37, phase: "fase-2016-2018", type: "Série", title: "Luke Cage (Netflix - Temporada 1)", year: "2016", note: "Harlem e o herói à prova de balas.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "ds-1", order: 38, phase: "fase-2016-2018", type: "Filme", title: "Doutor Estranho", year: "2016–2017", note: "Artes místicas e o multiverso inicial.", initialWatched: false, episodes: [] },
  { id: "if-s1", order: 39, phase: "fase-2016-2018", type: "Série", title: "Punho de Ferro (Netflix - Temporada 1)", year: "2017", note: "Danny Rand e K'un-Lun.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "defenders", order: 40, phase: "fase-2016-2018", type: "Série", title: "Os Defensores (Minissérie Netflix)", year: "2017", note: "União dos heróis urbanos de Nova York.", initialWatched: false, episodes: makeEpisodes(8) },
  { id: "punisher-s1", order: 41, phase: "fase-2016-2018", type: "Série", title: "O Justiceiro (Netflix - Temporada 1)", year: "2017", note: "Frank Castle em busca de justiça.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "cloak-dagger", order: 42, phase: "fase-2016-2018", type: "Série", title: "Cloak & Dagger (Manto e Adaga)", year: "2018–2019", note: "Tandy e Tyrone em Nova Orleans.", initialWatched: false, episodes: makeEpisodes(20) },
  { id: "runaways", order: 43, phase: "fase-2016-2018", type: "Série", title: "Runaways (Fugitivos)", year: "2017–2019", note: "Jovens descobrem segredos de suas famílias.", initialWatched: false, episodes: makeEpisodes(33) },
  { id: "aos-s4-s5", order: 44, phase: "fase-2016-2018", type: "Série", title: "Agents of S.H.I.E.L.D. (Temporadas 4 e 5)", year: "2016–2018", note: "Motoqueiro Fantasma, Framework e espaço.", initialWatched: false, episodes: makeEpisodes(44) },
  { id: "jj-s2-s3", order: 45, phase: "fase-2016-2018", type: "Série", title: "Jessica Jones (Temporadas 2 e 3)", year: "2018–2019", note: "Continuação da trajetória de Jessica.", initialWatched: false, episodes: makeEpisodes(26) },
  { id: "lc-s2", order: 46, phase: "fase-2016-2018", type: "Série", title: "Luke Cage (Temporada 2)", year: "2018", note: "Novos desafios em Harlem.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "if-s2", order: 47, phase: "fase-2016-2018", type: "Série", title: "Punho de Ferro (Temporada 2)", year: "2018", note: "Segunda temporada da série.", initialWatched: false, episodes: makeEpisodes(10) },
  { id: "dd-s3", order: 48, phase: "fase-2016-2018", type: "Série", title: "Demolidor (Temporada 3)", year: "2018", note: "O retorno de Wilson Fisk.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "punisher-s2", order: 49, phase: "fase-2016-2018", type: "Série", title: "O Justiceiro (Temporada 2)", year: "2019", note: "Segunda temporada de Frank Castle.", initialWatched: false, episodes: makeEpisodes(13) },
  { id: "thor-3", order: 50, phase: "fase-2016-2018", type: "Filme", title: "Thor: Ragnarok", year: "2017", note: "Sakaar, Hulk e o destino de Asgard.", initialWatched: true, episodes: [] },
  { id: "antman-2", order: 51, phase: "fase-2016-2018", type: "Filme", title: "Homem-Formiga e a Vespa", year: "2018", note: "Resgate de Janet van Dyne.", initialWatched: false, episodes: [] },
  { id: "avengers-3", order: 52, phase: "fase-2016-2018", type: "Filme", title: "Vingadores: Guerra Infinita", year: "2018", note: "A chegada de Thanos e o estalar de dedos.", initialWatched: true, episodes: [] },
  { id: "avengers-4", order: 53, phase: "fase-2016-2018", type: "Filme", title: "Vingadores: Ultimato e o Encore", year: "2018–2023", note: "A viagem no tempo e o clímax da Saga do Infinito.", initialWatched: true, episodes: [] },

  // A Saga do Multiverso e o Pós-Ultimato
  { id: "loki-s1-s2", order: 54, phase: "multiverso", type: "Série", title: "Loki (Temporadas 1 e 2)", year: "Fora do tempo físico", note: "TVA, linhas do tempo ramificadas e o Multiverso.", initialWatched: false, episodes: makeEpisodes(12) },
  { id: "what-if", order: 55, phase: "multiverso", type: "Série", title: "O Que Aconteceria Se...? (What If...?)", year: "Multiverso", note: "Realidades alternativas narradas pelo Vigia.", initialWatched: false, episodes: makeEpisodes(18) },
  { id: "wandavision", order: 56, phase: "multiverso", type: "Série", title: "WandaVision", year: "2023 (cronologia)", note: "Westview e a apresentação da Monica Rambeau adulta.", initialWatched: false, episodes: makeEpisodes(9) },
  { id: "shang-chi", order: 57, phase: "multiverso", type: "Filme", title: "Shang-Chi e a Lenda dos Dez Anéis", year: "2023/2024 (cronologia)", note: "Os Dez Anéis e Ta Lo.", initialWatched: false, episodes: [] },
  { id: "fatws", order: 58, phase: "multiverso", type: "Série", title: "O Falcão e o Soldado Invernal", year: "2024 (cronologia)", note: "O manto do Capitão América.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "eternals", order: 59, phase: "multiverso", type: "Filme", title: "Eternos", year: "2024 (cronologia)", note: "Os antigos protetores e os Celestiais.", initialWatched: false, episodes: [] },
  { id: "sm-2", order: 60, phase: "multiverso", type: "Filme", title: "Homem-Aranha: Longe de Casa", year: "2024 (cronologia)", note: "Viagem à Europa e identidade secreta exposta.", initialWatched: true, episodes: [] },
  { id: "sm-3", order: 61, phase: "multiverso", type: "Filme", title: "Homem-Aranha: Sem Volta Para Casa", year: "2024 (cronologia)", note: "O multiverso se abre para antigos Homens-Aranha e vilões.", initialWatched: true, episodes: [] },
  { id: "ds-2", order: 62, phase: "multiverso", type: "Filme", title: "Doutor Estranho no Multiverso da Loucura", year: "2024 (cronologia)", note: "America Chavez e incursões multiversais.", initialWatched: false, episodes: [] },
  { id: "hawkeye", order: 63, phase: "multiverso", type: "Série", title: "Gavião Arqueiro", year: "Natal de 2024 (cronologia)", note: "Clint Barton e Kate Bishop.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "echo", order: 64, phase: "multiverso", type: "Série", title: "Eco (Echo)", year: "2024 (cronologia)", note: "Maya Lopez volta a Oklahoma.", initialWatched: false, episodes: makeEpisodes(5) },
  { id: "moon-knight", order: 65, phase: "multiverso", type: "Série", title: "Cavaleiro da Lua", year: "2025 (cronologia)", note: "Marc Spector, Steven Grant e Khonshu.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "ms-marvel", order: 66, phase: "multiverso", type: "Série", title: "Ms. Marvel", year: "2025 (cronologia)", note: "Kamala Khan e suas origens.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "thor-4", order: 67, phase: "multiverso", type: "Filme", title: "Thor: Amor e Trovão", year: "2025 (cronologia)", note: "Gorr, o Carniceiro dos Deuses e Poderosa Thor.", initialWatched: false, episodes: [] },
  { id: "black-panther-2", order: 68, phase: "multiverso", type: "Filme", title: "Pantera Negra: Wakanda Para Sempre", year: "2025 (cronologia)", note: "Wakanda, Talokan e Namor.", initialWatched: false, episodes: [] },
  { id: "she-hulk", order: 69, phase: "multiverso", type: "Série", title: "She-Hulk: Defensora de Heróis", year: "2025 (cronologia)", note: "Jennifer Walters no direito sobre-humano.", initialWatched: false, episodes: makeEpisodes(9) },
  { id: "werewolf-night", order: 70, phase: "multiverso", type: "Especial", title: "Lobisomem na Noite", year: "Especial", note: "Especial de terror sobrenatural do MCU.", initialWatched: false, episodes: [] },
  { id: "gotg-holiday", order: 71, phase: "multiverso", type: "Especial", title: "Guardiões da Galáxia: Especial de Festas", year: "2025 (cronologia)", note: "Especial natalino dos Guardiões.", initialWatched: false, episodes: [] },
  { id: "antman-3", order: 72, phase: "multiverso", type: "Filme", title: "Homem-Formiga e a Vespa: Quantumania", year: "2025/2026 (cronologia)", note: "Exploração profunda do Reino Quântico.", initialWatched: false, episodes: [] },
  { id: "gotg-3", order: 73, phase: "multiverso", type: "Filme", title: "Guardiões da Galáxia Vol. 3", year: "2026 (cronologia)", note: "A história de Rocket e o encerramento da formação.", initialWatched: false, episodes: [] },
  { id: "secret-invasion", order: 74, phase: "multiverso", type: "Série", title: "Invasão Secreta", year: "2026 (cronologia)", note: "A infiltração Skrull na Terra.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "the-marvels", order: 75, phase: "multiverso", type: "Filme", title: "As Marvels", year: "Multiverso", note: "Carol Danvers, Monica Rambeau e Kamala Khan.", initialWatched: false, episodes: [] },
  { id: "deadpool-wolverine", order: 76, phase: "multiverso", type: "Filme", title: "Deadpool & Wolverine", year: "Multiverso", note: "A TVA e o encontro com o legado mutante.", initialWatched: false, episodes: [] },
  { id: "agatha-all-along", order: 77, phase: "multiverso", type: "Série", title: "Agatha Desde Sempre (Agatha All Along)", year: "Multiverso", note: "Agatha Harkness e o Caminho das Bruxas.", initialWatched: false, episodes: makeEpisodes(9) },

  // Próximas Estreias e Fase Atual
  { id: "cap-4", order: 78, phase: "proximas", type: "Filme", title: "Capitão América: Admirável Mundo Novo", year: "Em cartaz / Recente", note: "Sam Wilson como Capitão América.", initialWatched: false, episodes: [] },
  { id: "thunderbolts", order: 79, phase: "proximas", type: "Filme", title: "Thunderbolts", year: "Em cartaz / Recente", note: "Equipe de anti-heróis e agentes do MCU.", initialWatched: false, episodes: [] },
  { id: "dd-born-again", order: 80, phase: "proximas", type: "Série", title: "Demolidor: Renascido (Daredevil: Born Again)", year: "Em lançamento", note: "Nova fase de Matt Murdock e Wilson Fisk.", initialWatched: false, episodes: makeEpisodes(9) },
  { id: "ironheart", order: 81, phase: "proximas", type: "Série", title: "Coração de Ferro (Ironheart)", year: "Em lançamento", note: "Riri Williams e sua armadura.", initialWatched: false, episodes: makeEpisodes(6) },
  { id: "f4-first-steps", order: 82, phase: "proximas", type: "Filme", title: "Quarteto Fantástico: Primeiros Passos", year: "Fase Atual", note: "Chegada do Quarteto Fantástico e conexão com o cenário do Doutor Destino.", initialWatched: false, episodes: [] },
  { id: "wonder-man", order: 83, phase: "proximas", type: "Série", title: "Wonder Man", year: "Em lançamento", note: "Simon Williams em Hollywood.", initialWatched: false, episodes: makeEpisodes(8) },
  { id: "avengers-doomsday", order: 84, phase: "proximas", type: "Filme", title: "Vingadores: Doomsday", year: "Próxima grande estreia", note: "O embate central com o Doutor Destino.", initialWatched: false, episodes: [] },
  { id: "avengers-secret-wars", order: 85, phase: "proximas", type: "Filme", title: "Vingadores: Secret Wars", year: "Próxima grande estreia", note: "Clímax multiversal da saga.", initialWatched: false, episodes: [] }
];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const state = {
  user: null,
  isAdmin: false,
  catalog: [],
  progress: {}, // { [itemId]: { completed: boolean, episodesWatched: string[] } }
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
  // Modal episódios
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
  // Modal admin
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

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, 2800);
}

function checkIsAdmin(email) {
  if (!email) return false;
  return ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(email.toLowerCase());
}

function hasEpisodes(item) {
  return Array.isArray(item.episodes) && item.episodes.length > 0;
}

function getItemProgress(item) {
  const saved = state.progress[item.id];
  if (hasEpisodes(item)) {
    const totalEps = item.episodes.length;
    const validIds = new Set(item.episodes.map((ep) => ep.id));
    const watchedList = Array.isArray(saved?.episodesWatched)
      ? saved.episodesWatched.filter((id) => validIds.has(id))
      : [];
    const watchedCount = watchedList.length;
    // Só fica concluído quando todos os episódios forem marcados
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

function buildInitialProgressFromCatalog(catalogItems) {
  const map = {};
  catalogItems.forEach((item) => {
    if (hasEpisodes(item)) {
      map[item.id] = {
        completed: false,
        episodesWatched: []
      };
    } else {
      map[item.id] = {
        completed: Boolean(item.initialWatched),
        episodesWatched: []
      };
    }
  });
  return map;
}

function localCatalogKey() {
  return "mcu_tracker_catalog_v2";
}

function localUserKey(uid) {
  return `mcu_tracker_user_v2_${uid}`;
}

async function loadCatalogAndProgress(user) {
  els.syncBadge.textContent = "Carregando dados...";
  let catalogItems = [];

  try {
    const catalogSnap = await getDocs(collection(db, "marvelCatalog"));
    if (!catalogSnap.empty) {
      catalogItems = catalogSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } else {
      // Primeira execução: popula o catálogo padrão no Firestore e localmente
      catalogItems = DEFAULT_CATALOG.map((item) => ({ ...item }));
      for (const item of catalogItems) {
        const { id, ...payload } = item;
        await setDoc(doc(db, "marvelCatalog", id), payload);
      }
    }
  } catch (err) {
    console.warn("Firestore catálogo fallback local:", err);
    const savedLocalCat = localStorage.getItem(localCatalogKey());
    catalogItems = savedLocalCat
      ? JSON.parse(savedLocalCat)
      : DEFAULT_CATALOG.map((item) => ({ ...item }));
  }

  catalogItems.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  state.catalog = catalogItems;
  localStorage.setItem(localCatalogKey(), JSON.stringify(catalogItems));

  // Progresso do usuário
  const defaultProg = buildInitialProgressFromCatalog(catalogItems);
  let userProg = defaultProg;

  try {
    const userDocRef = doc(db, "userProgress", user.uid);
    const userSnap = await getDoc(userDocRef);
    if (userSnap.exists() && userSnap.data()?.items) {
      userProg = { ...defaultProg, ...userSnap.data().items };
    } else {
      const savedLocalUser = localStorage.getItem(localUserKey(user.uid));
      if (savedLocalUser) {
        userProg = { ...defaultProg, ...JSON.parse(savedLocalUser) };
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
    const savedLocalUser = localStorage.getItem(localUserKey(user.uid));
    if (savedLocalUser) {
      userProg = { ...defaultProg, ...JSON.parse(savedLocalUser) };
    }
  }

  state.progress = userProg;
  localStorage.setItem(localUserKey(user.uid), JSON.stringify(userProg));
  els.syncBadge.textContent = "Salvo na conta";
}

async function saveUserProgress() {
  if (!state.user) return;
  localStorage.setItem(localUserKey(state.user.uid), JSON.stringify(state.progress));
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
    console.warn("Erro ao salvar no Firestore, salvo localmente:", err);
    els.syncBadge.textContent = "Salvo localmente";
  }
}

async function saveCatalogItem(itemObj) {
  localStorage.setItem(localCatalogKey(), JSON.stringify(state.catalog));
  try {
    const { id, ...data } = itemObj;
    await setDoc(doc(db, "marvelCatalog", id), data, { merge: true });
  } catch (err) {
    console.warn("Erro ao salvar catálogo no Firestore:", err);
  }
}

function populateSelects() {
  const currentPhase = els.phaseFilter.value;
  els.phaseFilter.innerHTML = `<option value="all">Todas as fases</option>`;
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

  // Séries / curtas no select do admin
  const seriesItems = state.catalog.filter(
    (item) => item.type === "Série" || item.type === "Curta" || hasEpisodes(item)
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
    if (!byType[item.type]) byType[item.type] = { total: 0, done: 0 };
    byType[item.type].total += 1;
    if (prog.completed) byType[item.type].done += 1;
  });

  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  els.overallCounts.textContent = `${completedCount} de ${total} títulos concluídos`;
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

function matchesFilters(item) {
  const prog = getItemProgress(item);
  const query = els.searchInput.value.trim().toLowerCase();

  if (query) {
    const hay = `${item.title} ${item.year || ""} ${item.note || ""} ${item.type}`.toLowerCase();
    if (!hay.includes(query)) return false;
  }

  if (els.phaseFilter.value !== "all" && item.phase !== els.phaseFilter.value) {
    return false;
  }

  if (els.typeFilter.value !== "all" && item.type !== els.typeFilter.value) {
    return false;
  }

  const statusVal = els.statusFilter.value;
  if (statusVal === "completed" && !prog.completed) return false;
  if (statusVal === "pending" && (prog.completed || prog.watchedCount > 0)) return false;
  if (statusVal === "in-progress") {
    const inProg = !prog.completed && hasEpisodes(item) && prog.watchedCount > 0;
    if (!inProg) return false;
  }

  return true;
}

function renderTimeline() {
  populateSelects();
  renderStats();

  const phasesToRender =
    els.phaseFilter.value === "all"
      ? PHASES
      : PHASES.filter((p) => p.id === els.phaseFilter.value);

  const sectionsHtml = phasesToRender
    .map((phase) => {
      const phaseItemsAll = state.catalog.filter((item) => item.phase === phase.id);
      const filteredItems = phaseItemsAll.filter(matchesFilters);

      if (filteredItems.length === 0) return "";

      const phaseDone = phaseItemsAll.filter((item) => getItemProgress(item).completed).length;
      const phasePercent =
        phaseItemsAll.length > 0 ? Math.round((phaseDone / phaseItemsAll.length) * 100) : 0;

      const cardsHtml = filteredItems
        .map((item) => {
          const prog = getItemProgress(item);
          const itemHasEps = hasEpisodes(item);

          let statusBadge = `<span class="badge badge-pending">Pendente</span>`;
          if (prog.completed) {
            statusBadge = `<span class="badge badge-done">Conferido</span>`;
          } else if (itemHasEps && prog.watchedCount > 0) {
            statusBadge = `<span class="badge badge-progress">${prog.watchedCount}/${prog.totalEpisodes} ep.</span>`;
          }

          const customBadge = item.isCustom
            ? `<span class="badge badge-custom">Adicionado pelo Admin</span>`
            : "";

          const epInfoHtml = itemHasEps
            ? `<div class="ep-summary-inline">Episódios assistidos: ${prog.watchedCount} de ${prog.totalEpisodes}</div>`
            : "";

          const actionControlHtml = itemHasEps
            ? `
              <button type="button" class="btn btn-secondary btn-sm open-eps-btn" data-id="${item.id}">
                Episódios (${prog.watchedCount}/${prog.totalEpisodes})
              </button>
              <span class="checkbox-label" title="Conclui automaticamente ao marcar todos os episódios">
                <input type="checkbox" ${prog.completed ? "checked" : ""} disabled />
                <span>${prog.completed ? "Conferido" : "Incompleto"}</span>
              </span>
            `
            : `
              <label class="checkbox-label">
                <input type="checkbox" class="toggle-movie-cb" data-id="${item.id}" ${prog.completed ? "checked" : ""} />
                <span>Conferido</span>
              </label>
            `;

          return `
            <article class="media-card ${prog.completed ? "is-completed" : ""}">
              <div>
                <div class="card-top">
                  <span class="card-order">#${item.order}</span>
                  <div class="card-badges">
                    <span class="badge badge-type">${escapeHtml(item.type)}</span>
                    ${customBadge}
                    ${statusBadge}
                  </div>
                </div>
                <h4 class="card-title">${escapeHtml(item.title)}</h4>
                <div class="card-year">${escapeHtml(item.year || "")}</div>
                ${item.note ? `<p class="card-note">${escapeHtml(item.note)}</p>` : ""}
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
              <span>${phaseDone} / ${phaseItemsAll.length} concluídos</span>
              <strong>${phasePercent}%</strong>
            </div>
          </div>
          <div class="phase-progress-wrap">
            <div class="progress-track">
              <div class="progress-fill" style="width: ${phasePercent}%;"></div>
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
    `<div class="empty-state">Nenhum título encontrado com os filtros selecionados.</div>`;

  // Eventos dos checkboxes de filmes/especiais
  document.querySelectorAll(".toggle-movie-cb").forEach((cb) => {
    cb.addEventListener("change", async (e) => {
      const itemId = e.target.dataset.id;
      const checked = e.target.checked;
      state.progress[itemId] = {
        completed: checked,
        episodesWatched: []
      };
      await saveUserProgress();
      renderTimeline();
      showToast(checked ? "Marcado como conferido!" : "Marcação removida.");
    });
  });

  // Eventos para abrir episódios de séries/curtas
  document.querySelectorAll(".open-eps-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openEpisodesModal(btn.dataset.id);
    });
  });
}

function openEpisodesModal(itemId) {
  const item = state.catalog.find((c) => c.id === itemId);
  if (!item || !hasEpisodes(item)) return;

  state.activeEpisodeItemId = itemId;
  const phaseObj = PHASES.find((p) => p.id === item.phase);
  const prog = getItemProgress(item);

  els.epModalMeta.textContent = `${item.type} • ${phaseObj ? phaseObj.title : ""}`;
  els.epModalTitle.textContent = item.title;
  els.epModalSubtitle.textContent = `${prog.watchedCount} de ${prog.totalEpisodes} episódios assistidos${prog.completed ? " • Título conferido!" : ""}`;

  const pct = prog.totalEpisodes > 0 ? Math.round((prog.watchedCount / prog.totalEpisodes) * 100) : 0;
  els.epModalProgressBar.style.width = `${pct}%`;
  els.epModalPercent.textContent = `${pct}%`;

  const watchedSet = new Set(prog.episodesWatched);
  els.episodesList.innerHTML = item.episodes
    .map((ep) => {
      const isChecked = watchedSet.has(ep.id);
      return `
        <label class="ep-item ${isChecked ? "checked" : ""}">
          <input type="checkbox" class="ep-cb" data-ep-id="${ep.id}" ${isChecked ? "checked" : ""} />
          <div class="ep-item-text">
            <strong>Episódio ${ep.number}</strong>
            <span>${escapeHtml(ep.title || `Episódio ${ep.number}`)}</span>
          </div>
        </label>
      `;
    })
    .join("");

  document.querySelectorAll(".ep-cb").forEach((cb) => {
    cb.addEventListener("change", async () => {
      const selectedIds = Array.from(document.querySelectorAll(".ep-cb:checked")).map(
        (el) => el.dataset.epId
      );
      const isAllDone = selectedIds.length === item.episodes.length;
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

function closeEpisodesModal() {
  state.activeEpisodeItemId = null;
  els.episodesModal.classList.add("hidden");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Autenticação
function setAuthMode(mode) {
  authMode = mode;
  const isRegister = mode === "register";
  els.tabLogin.classList.toggle("active", !isRegister);
  els.tabRegister.classList.toggle("active", isRegister);
  els.nameFieldGroup.classList.toggle("hidden", !isRegister);
  els.authSubmitBtn.textContent = isRegister ? "Criar conta" : "Entrar";
  els.authError.classList.add("hidden");
}

els.tabLogin.addEventListener("click", () => setAuthMode("login"));
els.tabRegister.addEventListener("click", () => setAuthMode("register"));

els.authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  els.authError.classList.add("hidden");
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  const name = els.authName.value.trim();

  try {
    if (authMode === "register") {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name) {
        await updateProfile(cred.user, { displayName: name });
      }
      showToast("Conta criada com sucesso!");
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      showToast("Login realizado!");
    }
  } catch (err) {
    els.authError.textContent = `Não foi possível autenticar: ${err.message}`;
    els.authError.classList.remove("hidden");
  }
});

async function quickDemoSignIn(email, password, displayName) {
  els.authError.classList.add("hidden");
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName });
    } catch (err2) {
      els.authError.textContent = `Erro no acesso rápido: ${err2.message}`;
      els.authError.classList.remove("hidden");
    }
  }
}

els.demoUserBtn.addEventListener("click", () =>
  quickDemoSignIn("usuario.teste@cronologiamarvel.com", "Marvel123!", "Usuário Teste")
);

els.demoAdminBtn.addEventListener("click", () =>
  quickDemoSignIn("admin@cronologiamarvel.com", "AdminMarvel123!", "Administrador MCU")
);

els.logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  showToast("Você saiu da conta.");
});

// Filtros e ações
[els.searchInput, els.phaseFilter, els.typeFilter, els.statusFilter].forEach((input) => {
  input.addEventListener("input", renderTimeline);
  input.addEventListener("change", renderTimeline);
});

els.clearFiltersBtn.addEventListener("click", () => {
  els.searchInput.value = "";
  els.phaseFilter.value = "all";
  els.typeFilter.value = "all";
  els.statusFilter.value = "all";
  renderTimeline();
});

els.exportJsonBtn.addEventListener("click", () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    user: state.user?.email || "usuario",
    progress: state.progress
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cronologia-marvel-progresso.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Progresso exportado em .json!");
});

els.resetProgressBtn.addEventListener("click", async () => {
  if (!confirm("Deseja limpar todas as suas marcações de filmes e episódios?")) return;
  state.progress = buildInitialProgressFromCatalog(state.catalog);
  await saveUserProgress();
  renderTimeline();
  showToast("Suas marcações foram resetadas.");
});

// Modal de episódios
els.closeEpisodesModal.addEventListener("click", closeEpisodesModal);
els.doneEpisodesModal.addEventListener("click", closeEpisodesModal);
els.episodesModal.addEventListener("click", (e) => {
  if (e.target === els.episodesModal) closeEpisodesModal();
});

els.markAllEpsBtn.addEventListener("click", async () => {
  const item = state.catalog.find((c) => c.id === state.activeEpisodeItemId);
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

els.unmarkAllEpsBtn.addEventListener("click", async () => {
  const item = state.catalog.find((c) => c.id === state.activeEpisodeItemId);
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

// Painel Admin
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
  if (e.target === els.adminModal) els.adminModal.classList.add("hidden");
});

els.adminTabTitle.addEventListener("click", () => {
  els.adminTabTitle.classList.add("active");
  els.adminTabEpisode.classList.remove("active");
  els.adminNewTitleForm.classList.remove("hidden");
  els.adminAddEpForm.classList.add("hidden");
});

els.adminTabEpisode.addEventListener("click", () => {
  els.adminTabEpisode.classList.add("active");
  els.adminTabTitle.classList.remove("active");
  els.adminAddEpForm.classList.remove("hidden");
  els.adminNewTitleForm.classList.add("hidden");
});

els.newTitleType.addEventListener("change", () => {
  const showEps = els.newTitleType.value === "Série" || els.newTitleType.value === "Curta";
  els.newTitleEpCountGroup.classList.toggle("hidden", !showEps);
});

els.adminNewTitleForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.isAdmin) return;

  const title = els.newTitleName.value.trim();
  const type = els.newTitleType.value;
  const phase = els.newTitlePhase.value;
  const year = els.newTitleYear.value.trim() || "Marvel";
  const note = els.newTitleNote.value.trim();
  const epCount =
    type === "Série" || type === "Curta"
      ? Math.max(1, Number.parseInt(els.newTitleEpCount.value, 10) || 1)
      : 0;

  const nextOrder =
    state.catalog.reduce((max, item) => Math.max(max, Number(item.order) || 0), 0) + 1;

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
  els.adminTitleFeedback.textContent = `"${title}" foi adicionado ao catálogo!`;
  els.adminTitleFeedback.classList.remove("hidden");
  showToast("Novo título adicionado ao catálogo!");
});

els.adminAddEpForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.isAdmin) return;

  const seriesId = els.adminSeriesSelect.value;
  const customTitle = els.adminEpTitle.value.trim();
  const qty = Math.max(1, Number.parseInt(els.adminEpQuantity.value, 10) || 1);

  const targetItem = state.catalog.find((c) => c.id === seriesId);
  if (!targetItem) return;

  if (!Array.isArray(targetItem.episodes)) {
    targetItem.episodes = [];
  }

  for (let i = 0; i < qty; i += 1) {
    const epNum = targetItem.episodes.length + 1;
    const epLabel =
      qty === 1 && customTitle ? customTitle : customTitle ? `${customTitle} ${epNum}` : `Episódio ${epNum}`;
    targetItem.episodes.push({
      id: `ep-${Date.now()}-${epNum}-${i}`,
      number: epNum,
      title: epLabel
    });
  }

  // Como novos episódios entraram, o título não está mais 100% concluído
  const prevProg = state.progress[targetItem.id] || { episodesWatched: [] };
  const watchedIds = Array.isArray(prevProg.episodesWatched) ? prevProg.episodesWatched : [];
  state.progress[targetItem.id] = {
    completed: watchedIds.length === targetItem.episodes.length,
    episodesWatched: watchedIds
  };

  await saveCatalogItem(targetItem);
  await saveUserProgress();
  renderTimeline();

  els.adminEpTitle.value = "";
  els.adminEpQuantity.value = "1";
  els.adminEpFeedback.textContent = `${qty} novo(s) episódio(s) adicionado(s) em "${targetItem.title}" (total agora: ${targetItem.episodes.length}).`;
  els.adminEpFeedback.classList.remove("hidden");
  showToast("Novo(s) episódio(s) adicionado(s)!");
});

// Observador de autenticação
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

  els.currentUserName.textContent = user.displayName || user.email?.split("@")[0] || "Usuário";
  els.currentUserEmail.textContent = user.email || "";
  els.roleBadge.textContent = state.isAdmin ? "Admin" : "Usuário";
  els.roleBadge.className = `pill ${state.isAdmin ? "pill-admin" : "pill-user"}`;
  els.openAdminBtn.classList.toggle("hidden", !state.isAdmin);

  els.authScreen.classList.add("hidden");
  els.appShell.classList.remove("hidden");

  await loadCatalogAndProgress(user);
  renderTimeline();
});