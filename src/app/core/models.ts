/** Identificador de cada era do jogo. */
export type EraId = 'medieval' | 'moderna' | 'contemporanea';

/** Uma carta como vem do banco de dados (cartas.js antigo). */
export interface CartaBase {
  id: string;
  nome: string;
  vida: number;
  dano: number;
  img: string;
  /** Quantas cópias entram no baralho de batalha. */
  qtd: number;
}

/** Carta + informações que o menu precisa (era, tipo, descrição...). */
export interface CartaCatalogo extends CartaBase {
  era: EraId;
  /** Pontos em que a carta é garantida na trilha (null = só baú ou loja). */
  pontos: number | null;
  tipo: 'Tropa' | 'Suporte / Poção';
  descricao: string;
}

export interface Era {
  nome: string;
  icone: string;
  inicio: number;
  fim: number;
  texto: string;
}

export type TipoMarco = 'inicio' | 'carta' | 'bau' | 'moedas' | 'era' | 'fim';

export interface Marco {
  pontos: number;
  tipo: TipoMarco;
  titulo?: string;
  detalhe?: string;
  carta?: string;
  quantidade?: number;
  suporte?: boolean;
}

/** Duas cartas que contam como uma só na coleção (Ctrl C / Ctrl V...). */
export interface GrupoVariantes {
  principal: string;
  ids: string[];
  nome: string;
  descricao: string;
}

/** Tudo que é salvo no localStorage. */
export interface Progresso {
  pontos: number;
  vitorias: number;
  derrotas: number;
  baus: number;
  moedas: number;
  /** idDaCarta -> quantidade */
  colecao: Record<string, number>;
  recompensasRecebidas: string[];
  dataBaus: string;
  bausGanhosHoje: number;
  /** 'AAAA-MM-DD' -> ids das ofertas já resgatadas naquele dia */
  comprasLoja: Record<string, string[]>;
}

export interface Premio {
  tipo: 'carta' | 'moedas';
  etiqueta: string;
  titulo: string;
  descricao: string;
  texto: string;
  icone?: string;
  imagem?: string;
}

export type TipoOferta = 'gratis' | 'carta' | 'carta-vazia' | 'bau-era' | 'bau-supremo';

export interface Oferta {
  id: string;
  tipo: TipoOferta;
  etiqueta?: string;
  titulo: string;
  descricao: string;
  /** null = slot vazio (sem preço). */
  preco: number | null;
  era?: EraId;
  icone?: string;
  imagem?: string;
  carta?: CartaCatalogo;
}

export type ModoJogo = 'pvp' | 'pve-solo' | 'pve-monstro-solo' | 'pve-dupla';
