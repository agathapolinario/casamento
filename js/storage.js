/* ==========================================================================
   storage.js
   Camada única de acesso ao localStorage.
   Todos os outros módulos leem/gravam dados através destas funções.
   ========================================================================== */

const PREFIX = 'wj_'; // The Wedding Journal namespace

export const KEYS = {
  USERS: PREFIX + 'users',
  SESSION: PREFIX + 'session',
  BOARDS: PREFIX + 'boards',
  PINS: PREFIX + 'pins',
  PRAYERS: PREFIX + 'prayers',
  DIARY: PREFIX + 'diary',
  TIMELINE: PREFIX + 'timeline',
  CHECKLIST: PREFIX + 'checklist',
  SEEDED: PREFIX + 'seeded_v1'
};

/** Lê e faz parse de um valor JSON salvo no localStorage. */
export function getItem(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    if(raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  }catch(err){
    console.error('Erro ao ler storage:', key, err);
    return fallback;
  }
}

/** Grava um valor (será convertido para JSON) no localStorage. */
export function setItem(key, value){
  try{
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  }catch(err){
    console.error('Erro ao gravar storage:', key, err);
    return false;
  }
}

export function removeItem(key){
  localStorage.removeItem(key);
}

/** Gera um id único simples baseado em timestamp + aleatório. */
export function generateId(){
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

/** Formata uma data ISO para o padrão brasileiro (dd/mm/aaaa). */
export function formatDate(isoDate){
  if(!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  if(!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

/** Retorna a data de hoje no formato yyyy-mm-dd (para inputs type="date"). */
export function todayISO(){
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}

/* ==========================================================================
   SEED — dados iniciais criados apenas uma vez, na primeira execução
   ========================================================================== */
export function seedInitialData(){
  if(getItem(KEYS.SEEDED, false)) return;

  // Usuários padrão do casal
  setItem(KEYS.USERS, {
    'Ana':    { password: 'casamento' },
    'Isaque': { password: 'casamento' }
  });

  // Boards padrão
  const defaultBoards = [
    { id: generateId(), name: 'Vestido',        description: 'Inspirações para o vestido dos sonhos.', cover: null, createdAt: todayISO() },
    { id: generateId(), name: 'Decoração',       description: 'Flores, mesas, cores e ambientação.',     cover: null, createdAt: todayISO() },
    { id: generateId(), name: 'Cerimônia',       description: 'Ideias para o altar e votos.',            cover: null, createdAt: todayISO() },
    { id: generateId(), name: 'Festa',           description: 'Música, pista de dança e recepção.',      cover: null, createdAt: todayISO() },
    { id: generateId(), name: 'Lua de Mel',      description: 'Destinos e planos para depois do sim.',   cover: null, createdAt: todayISO() },
    { id: generateId(), name: 'Ideias Gerais',   description: 'Tudo aquilo que ainda não tem uma casa.', cover: null, createdAt: todayISO() }
  ];
  setItem(KEYS.BOARDS, defaultBoards);
  setItem(KEYS.PINS, []);
  setItem(KEYS.PRAYERS, []);
  setItem(KEYS.DIARY, []);
  setItem(KEYS.TIMELINE, [
    { id: generateId(), title: 'Primeiro encontro', description: 'O dia em que tudo começou.', date: todayISO(), icon: '💛' },
  ]);
  setItem(KEYS.CHECKLIST, [
    { id: generateId(), task: 'Definir a data do casamento', done: false, category: 'Planejamento' },
    { id: generateId(), task: 'Escolher o local da cerimônia', done: false, category: 'Planejamento' }
  ]);

  setItem(KEYS.SEEDED, true);
}
