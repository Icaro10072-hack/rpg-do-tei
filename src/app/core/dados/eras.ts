import { Era, EraId, GrupoVariantes, Marco } from '../models';

/** Regras gerais (antes eram constantes soltas no topo do menu.js). */
export const CHAVE_PROGRESSO = 'rpg-do-tei-progresso-v2';
export const PONTOS_VITORIA = 10;
export const PONTOS_DERROTA = 5;
export const LIMITE_PONTOS = 2026;
export const LIMITE_BAUS_DIA = 4;
export const CARTAS_INICIAIS: readonly string[] = ['guerreiro', 'barbaro', 'mago', 'escudo_item'];
export const COPIAS_EXTRAS_PARA_TROCA = 5;
/** Trocar cópias repetidas por moedas: quantas cópias extras -> quantas moedas. */
export const TROCAS_MOEDAS = [
  { quantidade: 15, moedas: 100, icone: '🪙' },
  { quantidade: 25, moedas: 500, icone: '💰' },
  { quantidade: 40, moedas: 1000, icone: '🏆' },
];
export const ORDEM_ERAS: readonly EraId[] = ['medieval', 'moderna', 'contemporanea'];

/** Valores provisórios da loja: ficam centralizados aqui para balancear depois. */
export const PRECOS_LOJA = {
  cartaEraAtual: 90,
  cartaOutraEra: 130,
  /** Baú da era atual. Anterior = este - 40, próxima = este + 60, Supremo = este x 2. */
  bauEraAtual: 160,
};

/** Cartas-irmãs que contam como uma só na coleção, nos baús e na loja. */
export const GRUPOS_VARIANTES: Record<string, GrupoVariantes> = {
  ctrlc: {
    principal: 'ctrlc',
    ids: ['ctrlc', 'ctrlv'],
    nome: 'Ctrl C / Ctrl V',
    descricao:
      'Duas formas da mesma gosma metamorfa. Elas copiam a passiva da última carta usada pelo oponente, recebendo a cópia com vida e dano reduzidos em 1. Se a carta copiada não tiver Especial, podem rolar o dado: ao tirar 3, ganham +1 de dano. Ao desbloquear esta carta, as duas formas entram no sorteio das batalhas.',
  },
  separado: {
    principal: 'separado',
    ids: ['separado', 'separado2'],
    nome: 'Separado / Separadois',
    descricao:
      'Duas formas da mesma carta de parceria. Ela escolhe uma carta aliada e passa a atacar junto dela. Ao tirar 6, o especial se torna permanente: em todas as rodadas seguintes, cada integrante da dupla pode atacar um alvo diferente, começando por qualquer uma das duas. Ao desbloquear esta carta, as duas formas entram no sorteio das batalhas.',
  },
};

export const ERAS: Record<EraId, Era> = {
  medieval: {
    nome: 'Era Medieval',
    icone: '🏰',
    inicio: 0,
    fim: 1452,
    texto: 'A era das tropas, fortalezas, magia antiga e combates corpo a corpo.',
  },
  moderna: {
    nome: 'Era Moderna',
    icone: '⚙️',
    inicio: 1453,
    fim: 1788,
    texto: 'Estratégia, invenções, pólvora e cartas que alteram o rumo da batalha.',
  },
  contemporanea: {
    nome: 'Era Contemporânea',
    icone: '💻',
    inicio: 1789,
    fim: 2026,
    texto: 'Tecnologia, manipulação do tempo, cópias e poderes capazes de mudar as regras.',
  },
};

/** Ordem das cartas dentro de cada era (define a ordem na enciclopédia). */
export const ORDEM_CARTAS_ERAS: Record<EraId, string[]> = {
  medieval: [
    'guerreiro',
    'barbaro',
    'mago',
    'escudo_item',
    'arqueiro',
    'goblin',
    'curandeiro',
    'ork',
    'necromante',
    'cavaleiro',
    'besta',
    'cavalotroia',
    'fogueira',
    'recuperida',
    'velux',
  ],
  moderna: [
    'ladrao',
    'triogoblin',
    'bruxo',
    'barril',
    'barrilbarbaro',
    'barrilgoblin',
    'mensageiro',
    'incendiario',
    'triobarbaros',
    'pocaotraicao',
    'adiv',
    'pocaogelo',
    'plus_life',
    'reviverta',
    'allsforms',
  ],
  contemporanea: [
    'unidao',
    'ctrlc',
    'ctrlv',
    'Bumerskeleton',
    'viajante',
    'criador',
    'separado',
    'separado2',
    'vampi7',
    'portable',
    'cracker',
    'dupliquetion',
    'auvex',
  ],
};

/** A trilha de recompensas por pontos de cada era. */
export const MARCOS_ERAS: Record<EraId, Marco[]> = {
  medieval: [
    {
      pontos: 0,
      tipo: 'inicio',
      titulo: 'Coleção inicial',
      detalhe: 'Guerreiro, Bárbaro, Mago e Escudo',
    },
    {
      pontos: 20,
      tipo: 'carta',
      carta: 'arqueiro',
    },
    {
      pontos: 60,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 120,
      tipo: 'moedas',
      quantidade: 60,
    },
    {
      pontos: 200,
      tipo: 'carta',
      carta: 'goblin',
    },
    {
      pontos: 300,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 420,
      tipo: 'moedas',
      quantidade: 90,
    },
    {
      pontos: 560,
      tipo: 'carta',
      carta: 'curandeiro',
    },
    {
      pontos: 720,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 900,
      tipo: 'moedas',
      quantidade: 140,
    },
    {
      pontos: 1080,
      tipo: 'carta',
      carta: 'cavaleiro',
    },
    {
      pontos: 1220,
      tipo: 'bau',
      quantidade: 2,
    },
    {
      pontos: 1350,
      tipo: 'moedas',
      quantidade: 220,
    },
    {
      pontos: 1453,
      tipo: 'era',
      titulo: 'Era Moderna',
    },
  ],
  moderna: [
    {
      pontos: 1453,
      tipo: 'inicio',
      titulo: 'Era Moderna',
      detalhe: 'Novas cartas disponíveis nos baús e na loja',
    },
    {
      pontos: 1490,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 1530,
      tipo: 'moedas',
      quantidade: 100,
    },
    {
      pontos: 1570,
      tipo: 'carta',
      carta: 'barril',
    },
    {
      pontos: 1610,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 1650,
      tipo: 'carta',
      carta: 'pocaotraicao',
      suporte: true,
    },
    {
      pontos: 1690,
      tipo: 'moedas',
      quantidade: 140,
    },
    {
      pontos: 1730,
      tipo: 'carta',
      carta: 'incendiario',
    },
    {
      pontos: 1760,
      tipo: 'bau',
      quantidade: 2,
    },
    {
      pontos: 1789,
      tipo: 'era',
      titulo: 'Era Contemporânea',
    },
  ],
  contemporanea: [
    {
      pontos: 1789,
      tipo: 'inicio',
      titulo: 'Era Contemporânea',
      detalhe: 'Tecnologia e controle das regras',
    },
    {
      pontos: 1820,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 1850,
      tipo: 'moedas',
      quantidade: 160,
    },
    {
      pontos: 1880,
      tipo: 'carta',
      carta: 'ctrlc',
    },
    {
      pontos: 1910,
      tipo: 'bau',
      quantidade: 1,
    },
    {
      pontos: 1940,
      tipo: 'carta',
      carta: 'cracker',
      suporte: true,
    },
    {
      pontos: 1970,
      tipo: 'moedas',
      quantidade: 220,
    },
    {
      pontos: 2000,
      tipo: 'carta',
      carta: 'viajante',
    },
    {
      pontos: 2026,
      tipo: 'fim',
      titulo: 'Jornada concluída',
    },
  ],
};
