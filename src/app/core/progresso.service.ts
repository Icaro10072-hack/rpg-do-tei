import { Injectable, computed, inject, signal } from '@angular/core';
import { CatalogoService } from './catalogo.service';
import { EraId, Marco, ModoJogo, Progresso } from './models';
import {
  CARTAS_INICIAIS,
  CHAVE_PROGRESSO,
  ERAS,
  GRUPOS_VARIANTES,
  LIMITE_BAUS_DIA,
  LIMITE_PONTOS,
  MARCOS_ERAS,
  ORDEM_ERAS,
  PONTOS_DERROTA,
  PONTOS_VITORIA,
} from './dados/eras';
import { dataLocal } from './util';

/**
 * Guarda o progresso do jogador (pontos, moedas, baús, coleção) e salva no
 * localStorage. Tudo que a tela precisa ler é um `signal`/`computed`: quando o
 * valor muda, o Angular atualiza sozinho só o que depende dele — é o fim dos
 * `document.getElementById(...).textContent = ...` do menu.js.
 */
@Injectable({ providedIn: 'root' })
export class ProgressoService {
  private readonly catalogo = inject(CatalogoService);

  private readonly _progresso = signal<Progresso>(this.carregar());
  /** Leitura pública (somente leitura). */
  readonly progresso = this._progresso.asReadonly();

  // ---- valores derivados (computed) -----------------------------------
  readonly pontos = computed(() => this._progresso().pontos);
  readonly moedas = computed(() => this._progresso().moedas);
  readonly baus = computed(() => this._progresso().baus);

  readonly eraAtualId = computed<EraId>(() => this.eraPorPontos(this.pontos()));
  readonly eraAtual = computed(() => ERAS[this.eraAtualId()]);

  readonly bausRestantesHoje = computed(() =>
    Math.max(0, LIMITE_BAUS_DIA - this._progresso().bausGanhosHoje),
  );

  private readonly todosMarcos: Marco[] = Object.values(MARCOS_ERAS).flat();

  readonly proximoMarco = computed<Marco | null>(
    () =>
      this.todosMarcos
        .filter((m) => m.pontos > this.pontos())
        .sort((a, b) => a.pontos - b.pontos)[0] ?? null,
  );

  /** 0–100: quanto falta entre o último marco e o próximo. */
  readonly percentualFaixa = computed(() => {
    const proximo = this.proximoMarco();
    if (!proximo) return 100;
    const passados = this.todosMarcos
      .filter((m) => m.pontos <= this.pontos())
      .sort((a, b) => b.pontos - a.pontos);
    const inicio = passados[0]?.pontos ?? 0;
    const tamanho = Math.max(1, proximo.pontos - inicio);
    return Math.min(100, ((this.pontos() - inicio) / tamanho) * 100);
  });

  constructor() {
    // Ao abrir o app: vira o dia (zera limite de baús) e entrega o que já foi conquistado.
    this.atualizarLimiteDiario();
    this.sincronizarRecompensas();
  }

  // ---- coleção ----------------------------------------------------------
  quantidade(idCarta: string): number {
    const canonico = this.catalogo.idCanonico(idCarta);
    return Math.max(0, Number(this._progresso().colecao[canonico]) || 0);
  }

  adicionarCarta(idCarta: string, quantidade = 1): void {
    const canonico = this.catalogo.idCanonico(idCarta);
    this.alterar((p) => ({
      ...p,
      colecao: { ...p.colecao, [canonico]: this.quantidade(canonico) + quantidade },
    }));
  }

  definirQuantidade(idCarta: string, quantidade: number): void {
    const canonico = this.catalogo.idCanonico(idCarta);
    this.alterar((p) => ({ ...p, colecao: { ...p.colecao, [canonico]: quantidade } }));
  }

  // ---- moedas e baús -----------------------------------------------------
  adicionarMoedas(valor: number): void {
    this.alterar((p) => ({ ...p, moedas: p.moedas + valor }));
  }

  gastarMoedas(valor: number): void {
    this.alterar((p) => ({ ...p, moedas: p.moedas - valor }));
  }

  adicionarBaus(valor: number): void {
    this.alterar((p) => ({ ...p, baus: p.baus + valor }));
  }

  consumirBau(): void {
    this.alterar((p) => ({ ...p, baus: p.baus - 1 }));
  }

  // ---- loja ---------------------------------------------------------------
  comprasDeHoje(): string[] {
    return this._progresso().comprasLoja[dataLocal()] ?? [];
  }

  registrarCompra(idOferta: string): void {
    const data = dataLocal();
    this.alterar((p) => ({
      ...p,
      comprasLoja: { ...p.comprasLoja, [data]: [...(p.comprasLoja[data] ?? []), idOferta] },
    }));
  }

  // ---- eras e trilha -------------------------------------------------------
  eraPorPontos(pontos: number): EraId {
    if (pontos >= ERAS.contemporanea.inicio) return 'contemporanea';
    if (pontos >= ERAS.moderna.inicio) return 'moderna';
    return 'medieval';
  }

  private chaveMarco(era: string, marco: Marco): string {
    return `${era}:${marco.pontos}:${marco.tipo}:${marco.carta || marco.titulo || marco.quantidade || 'recompensa'}`;
  }

  /** Entrega ao jogador as recompensas da trilha que ele já alcançou e ainda não recebeu. */
  sincronizarRecompensas(): void {
    let p = structuredClone(this._progresso());
    const quant = (id: string) => Math.max(0, Number(p.colecao[this.catalogo.idCanonico(id)]) || 0);

    for (const era of ORDEM_ERAS) {
      const marcos = MARCOS_ERAS[era];
      const garantidasDaEra = marcos.filter((m) => m.tipo === 'carta').map((m) => m.carta!);
      for (const marco of marcos) {
        const chave = this.chaveMarco(era, marco);
        if (marco.pontos > p.pontos || p.recompensasRecebidas.includes(chave)) continue;

        if (marco.tipo === 'carta' && marco.carta) {
          // Se a carta do marco veio antes num baú/loja, entrega outra garantida ainda ausente.
          const idPremio =
            quant(marco.carta) === 0 ? marco.carta : garantidasDaEra.find((id) => quant(id) === 0);
          const canon = this.catalogo.idCanonico(idPremio ?? marco.carta);
          p.colecao[canon] = quant(canon) + 1;
        } else if (marco.tipo === 'moedas') {
          p.moedas += marco.quantidade ?? 0;
        } else if (marco.tipo === 'bau') {
          // Baús da trilha não consomem o limite de 4 baús ganhos por vitórias no dia.
          p.baus += marco.quantidade || 1;
        }
        p.recompensasRecebidas.push(chave);
      }
    }
    this._progresso.set(p);
    this.salvar();
  }

  atualizarLimiteDiario(): void {
    const hoje = dataLocal();
    if (this._progresso().dataBaus === hoje) return;
    this.alterar((p) => ({ ...p, dataBaus: hoje, bausGanhosHoje: 0 }));
  }

  /**
   * Aplica o resultado de uma partida. (Na Fase 1 quem chama é a ponte com a arena
   * antiga; na Fase 2 será o próprio jogo em Angular.)
   */
  registrarResultado(
    modo: ModoJogo,
    jogadorVenceu: boolean,
    ajusteInvasao?: number,
  ): { pontos: number; bau: boolean } {
    this.atualizarLimiteDiario();
    const pontuado = modo === 'pvp' || modo === 'pve-solo' || modo === 'pve-monstro-solo';
    if (!pontuado) return { pontos: 0, bau: false };

    const antes = this.pontos();
    const ajuste = ajusteInvasao ?? (jogadorVenceu ? PONTOS_VITORIA : -PONTOS_DERROTA);
    const novos = Math.min(LIMITE_PONTOS, Math.max(0, antes + ajuste));
    let bau = false;

    this.alterar((p) => {
      const prox = { ...p, pontos: novos };
      if (jogadorVenceu) {
        prox.vitorias++;
        if (prox.bausGanhosHoje < LIMITE_BAUS_DIA) {
          prox.baus++;
          prox.bausGanhosHoje++;
          bau = true;
        }
      } else {
        prox.derrotas++;
      }
      return prox;
    });
    if (novos - antes > 0) this.sincronizarRecompensas();
    return { pontos: novos - antes, bau };
  }

  /** Relê do localStorage (a arena antiga grava lá quando uma partida termina). */
  recarregar(): void {
    this._progresso.set(this.carregar());
    this.sincronizarRecompensas();
  }

  // ---- persistência --------------------------------------------------------
  /** Atualiza o estado de forma imutável e salva. */
  private alterar(fn: (p: Progresso) => Progresso): void {
    this._progresso.update(fn);
    this.salvar();
  }

  private salvar(): void {
    try {
      localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(this._progresso()));
    } catch (erro) {
      console.warn('Não foi possível salvar o progresso local.', erro);
    }
  }

  private progressoInicial(): Progresso {
    return {
      pontos: 0,
      vitorias: 0,
      derrotas: 0,
      baus: 0,
      moedas: 0,
      colecao: { guerreiro: 1, barbaro: 1, mago: 1, escudo_item: 1 },
      recompensasRecebidas: [],
      dataBaus: dataLocal(),
      bausGanhosHoje: 0,
      comprasLoja: {},
    };
  }

  private carregar(): Progresso {
    const padrao = this.progressoInicial();
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_PROGRESSO) ?? 'null');
      if (!salvo || typeof salvo !== 'object') return padrao;
      const p: Progresso = {
        ...padrao,
        ...salvo,
        pontos: Math.min(LIMITE_PONTOS, Math.max(0, Number(salvo.pontos) || 0)),
        vitorias: Math.max(0, Number(salvo.vitorias) || 0),
        derrotas: Math.max(0, Number(salvo.derrotas) || 0),
        baus: Math.max(0, Number(salvo.baus) || 0),
        moedas: Math.max(0, Number(salvo.moedas) || 0),
        colecao: { ...padrao.colecao, ...(salvo.colecao || {}) },
        recompensasRecebidas: Array.isArray(salvo.recompensasRecebidas)
          ? salvo.recompensasRecebidas
          : [],
        comprasLoja:
          salvo.comprasLoja && typeof salvo.comprasLoja === 'object' ? salvo.comprasLoja : {},
      };
      if (p.dataBaus !== dataLocal()) {
        p.dataBaus = dataLocal();
        p.bausGanhosHoje = 0;
      }
      CARTAS_INICIAIS.forEach((id) => {
        if (!p.colecao[id]) p.colecao[id] = 1;
      });
      this.normalizarVariantes(p.colecao);
      return p;
    } catch {
      return padrao;
    }
  }

  /** Se o save antigo tinha ctrlv, soma tudo em ctrlc (e igual para separado). */
  private normalizarVariantes(colecao: Record<string, number>): void {
    Object.values(GRUPOS_VARIANTES).forEach((grupo) => {
      const maior = Math.max(0, ...grupo.ids.map((id) => Number(colecao[id]) || 0));
      if (maior > 0) colecao[grupo.principal] = maior;
      grupo.ids.forEach((id) => {
        if (id !== grupo.principal) delete colecao[id];
      });
    });
  }
}
