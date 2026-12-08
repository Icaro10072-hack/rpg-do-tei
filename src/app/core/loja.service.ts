import { Injectable, computed, inject, signal } from '@angular/core';
import { BauService } from './bau.service';
import { CatalogoService } from './catalogo.service';
import { ProgressoService } from './progresso.service';
import { CartaCatalogo, Oferta } from './models';
import { COPIAS_EXTRAS_PARA_TROCA, ERAS, ORDEM_ERAS, PRECOS_LOJA } from './dados/eras';
import { dataLocal, hash } from './util';

/** Ofertas do dia, compras e troca de cartas repetidas. */
@Injectable({ providedIn: 'root' })
export class LojaService {
  private readonly catalogo = inject(CatalogoService);
  private readonly progresso = inject(ProgressoService);
  private readonly baus = inject(BauService);

  readonly mensagem = signal('');
  readonly mensagemTroca = signal('');
  readonly copiasParaTroca = COPIAS_EXTRAS_PARA_TROCA;

  /** Carta de origem da troca em andamento (abre o modal de escolha). */
  readonly trocaPendente = signal<CartaCatalogo | null>(null);

  /** As 6 ofertas do dia. Recalcula sozinha quando coleção/era/compras mudam. */
  readonly ofertas = computed<Oferta[]>(() => {
    this.progresso.progresso(); // dependência: refaz quando o progresso mudar
    const data = dataLocal();
    const eraAtual = this.progresso.eraAtualId();

    const possuidas = this.catalogo
      .unicasPorColecao(this.catalogo.catalogo)
      .filter((c) => this.progresso.quantidade(c.id) > 0)
      .map((carta) => ({ carta, ordem: hash(data + ':carta:' + carta.id) }))
      .sort((a, b) => a.ordem - b.ordem);
    const cartaDoDia = possuidas[0]?.carta ?? this.catalogo.buscar('guerreiro')!;
    const precoCarta =
      cartaDoDia.era === eraAtual ? PRECOS_LOJA.cartaEraAtual : PRECOS_LOJA.cartaOutraEra;

    const ofertas: Oferta[] = [
      {
        id: 'presente-diario',
        tipo: 'gratis',
        etiqueta: 'GRÁTIS UMA VEZ POR DIA',
        titulo: 'Presente diário',
        descricao: 'Pode trazer moedas ou um baú.',
        icone: '🎁',
        preco: 0,
      },
      {
        id: `carta-${cartaDoDia.id}`,
        tipo: 'carta',
        etiqueta: 'CARTA JÁ DESCOBERTA',
        titulo: this.catalogo.nomeExibicao(cartaDoDia),
        descricao: `Mais 1 cópia · na coleção: x${this.progresso.quantidade(cartaDoDia.id)}`,
        carta: cartaDoDia,
        preco: precoCarta,
      },
    ];

    for (const era of ORDEM_ERAS) {
      const distancia = this.catalogo.indiceEra(era) - this.catalogo.indiceEra(eraAtual);
      const preco =
        distancia === 0
          ? PRECOS_LOJA.bauEraAtual
          : distancia > 0
            ? PRECOS_LOJA.bauEraFutura
            : PRECOS_LOJA.bauOutraEra;
      ofertas.push({
        id: `bau-${era}`,
        tipo: 'bau-era',
        era,
        etiqueta: ERAS[era].nome,
        titulo: `Baú ${ERAS[era].nome.replace('Era ', '')}`,
        descricao:
          distancia === 0 ? 'Baú da sua era · preço reduzido' : 'Pode trazer cartas desta era',
        imagem: 'fotos/bau-recompensa.png',
        preco,
      });
    }

    ofertas.push({
      id: 'bau-supremo',
      tipo: 'bau-supremo',
      etiqueta: 'QUALQUER ERA',
      titulo: 'Baú Supremo',
      descricao: 'Pode trazer qualquer carta ou uma grande quantidade de moedas.',
      imagem: 'fotos/bau-recompensa.png',
      preco: PRECOS_LOJA.bauSupremo,
    });
    return ofertas;
  });

  foiComprada(oferta: Oferta): boolean {
    this.progresso.progresso();
    return this.progresso.comprasDeHoje().includes(oferta.id);
  }

  comprar(oferta: Oferta): void {
    const data = dataLocal();
    if (this.progresso.comprasDeHoje().includes(oferta.id)) {
      this.mensagem.set('Essa oferta já foi resgatada hoje.');
      return;
    }
    if (oferta.preco > 0 && this.progresso.moedas() < oferta.preco) {
      this.mensagem.set('Moedas insuficientes. Abra baús para conseguir mais.');
      return;
    }

    let texto = '';
    let premioBau = null;
    if (oferta.tipo === 'gratis') {
      if (hash(data + ':presente') % 2 === 0) {
        const moedas = 55 + (hash(data + ':moedas') % 46);
        this.progresso.adicionarMoedas(moedas);
        texto = `🎁 O presente trouxe ${moedas} moedas!`;
      } else {
        this.progresso.adicionarBaus(1);
        texto = '🎁 O presente trouxe 1 baú! Ele foi colocado nos espaços da tela inicial.';
      }
    } else {
      this.progresso.gastarMoedas(oferta.preco);
      if (oferta.tipo === 'carta' && oferta.carta) {
        this.progresso.adicionarCarta(oferta.carta.id, 1);
        texto = `🃏 Você comprou mais 1 cópia de ${this.catalogo.nomeExibicao(oferta.carta)}.`;
      } else if (oferta.tipo === 'bau-era') {
        premioBau = this.baus.concederPremio({ era: oferta.era });
        texto = `📦 ${oferta.titulo} aberto: ${premioBau.texto}`;
      } else if (oferta.tipo === 'bau-supremo') {
        premioBau = this.baus.concederPremio({ supremo: true });
        texto = `👑 Baú Supremo aberto: ${premioBau.texto}`;
      }
    }

    this.progresso.registrarCompra(oferta.id);
    this.mensagem.set(texto);
    if (premioBau) {
      this.baus.mostrarAbertura(premioBau, {
        era: oferta.era ?? null,
        supremo: oferta.tipo === 'bau-supremo',
      });
    }
  }

  // ---- troca de cartas repetidas ---------------------------------------------
  /** Cartas com cópias suficientes para trocar. */
  readonly elegiveisParaTroca = computed(() => {
    this.progresso.progresso();
    return this.catalogo
      .unicasPorColecao(this.catalogo.catalogo)
      .filter((c) => this.progresso.quantidade(c.id) >= COPIAS_EXTRAS_PARA_TROCA + 1);
  });

  readonly existemNovasParaTroca = computed(() => {
    this.progresso.progresso();
    return this.baus.cartasPermitidasNaEra().some((c) => this.progresso.quantidade(c.id) === 0);
  });

  abrirTroca(origem: CartaCatalogo): void {
    if (this.progresso.quantidade(origem.id) < COPIAS_EXTRAS_PARA_TROCA + 1) {
      this.mensagemTroca.set(
        `Você precisa manter 1 carta e juntar ${COPIAS_EXTRAS_PARA_TROCA} cópias extras.`,
      );
      return;
    }
    if (this.baus.novasCartasParaTroca().length === 0) {
      this.mensagemTroca.set('Você já descobriu todas as cartas disponíveis nas eras alcançadas.');
      return;
    }
    this.trocaPendente.set(origem);
  }

  cancelarTroca(): void {
    this.trocaPendente.set(null);
  }

  confirmarTroca(idCartaNova: string): void {
    const origem = this.trocaPendente();
    if (!origem) return;
    const quantidadeAtual = this.progresso.quantidade(origem.id);
    const nova = this.baus
      .novasCartasParaTroca()
      .find((c) => this.catalogo.idCanonico(c.id) === this.catalogo.idCanonico(idCartaNova));
    this.trocaPendente.set(null);

    if (quantidadeAtual < COPIAS_EXTRAS_PARA_TROCA + 1) {
      this.mensagemTroca.set(
        `Você precisa manter 1 carta e juntar ${COPIAS_EXTRAS_PARA_TROCA} cópias extras.`,
      );
      return;
    }
    if (!nova) {
      this.mensagemTroca.set(
        'Essa carta não está mais disponível para a troca. Escolha novamente.',
      );
      return;
    }
    this.progresso.definirQuantidade(origem.id, quantidadeAtual - COPIAS_EXTRAS_PARA_TROCA);
    this.progresso.adicionarCarta(nova.id, 1);
    this.mensagemTroca.set(
      `✨ Você escolheu ${this.catalogo.nomeExibicao(nova)}! ${COPIAS_EXTRAS_PARA_TROCA} cópias extras de ${this.catalogo.nomeExibicao(origem)} foram usadas na troca.`,
    );
  }
}
