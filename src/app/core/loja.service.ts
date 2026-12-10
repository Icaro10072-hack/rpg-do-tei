import { Injectable, computed, inject, signal } from '@angular/core';
import { BauService } from './bau.service';
import { CatalogoService } from './catalogo.service';
import { ProgressoService } from './progresso.service';
import { CartaCatalogo, EraId, Oferta, Premio } from './models';
import {
  COPIAS_EXTRAS_PARA_TROCA,
  ERAS,
  ORDEM_ERAS,
  PRECOS_LOJA,
  TROCAS_MOEDAS,
} from './dados/eras';
import { dataLocal, hash } from './util';

/** Ofertas do dia, compras e trocas de cópias repetidas (por carta nova ou por moedas). */
@Injectable({ providedIn: 'root' })
export class LojaService {
  private readonly catalogo = inject(CatalogoService);
  private readonly progresso = inject(ProgressoService);
  private readonly baus = inject(BauService);

  readonly mensagem = signal('');
  readonly mensagemTroca = signal('');
  readonly copiasParaTroca = COPIAS_EXTRAS_PARA_TROCA;
  readonly trocasMoedas = TROCAS_MOEDAS;

  /** Janela "Escolha sua troca" (tipo de recompensa + carta repetida). */
  readonly configuracaoAberta = signal(false);
  /** Janela "Escolha sua nova carta"; guarda a carta repetida que será entregue. */
  readonly trocaPendente = signal<CartaCatalogo | null>(null);
  /** O carrossel do monstruário fica parado enquanto alguma janela de troca está aberta. */
  readonly carrosselPausado = computed(() => this.configuracaoAberta() || !!this.trocaPendente());

  // ---- ofertas do dia ---------------------------------------------------------
  readonly presente = computed<Oferta[]>(() => [
    {
      id: 'presente-diario',
      tipo: 'gratis',
      etiqueta: 'GRÁTIS UMA VEZ POR DIA',
      titulo: 'Presente diário',
      descricao: 'Pode trazer moedas ou um baú. O prêmio abre aqui mesmo.',
      icone: '🎁',
      preco: 0,
    },
  ]);

  /** 5 cartas já descobertas (sorteadas pelo dia). Slots sem carta ficam "bloqueados". */
  readonly cartas = computed<Oferta[]>(() => {
    const data = dataLocal();
    const eraAtual = this.progresso.eraAtualId();
    const possuidas = this.catalogo
      .unicasPorColecao(this.catalogo.catalogo)
      .filter((c) => this.progresso.quantidade(c.id) > 0)
      .map((carta) => ({ carta, ordem: hash(data + ':carta:' + carta.id) }))
      .sort((a, b) => a.ordem - b.ordem);

    return Array.from({ length: 5 }, (_, indice): Oferta => {
      const carta = possuidas[indice]?.carta;
      if (!carta) {
        return {
          id: `carta-vazia-${indice}`,
          tipo: 'carta-vazia',
          titulo: 'Espaço disponível',
          descricao: 'Desbloqueie uma carta para preencher este slot.',
          preco: null,
        };
      }
      return {
        id: `carta-${carta.id}`,
        tipo: 'carta',
        etiqueta: 'CARTA JÁ DESCOBERTA',
        titulo: this.catalogo.nomeExibicao(carta),
        descricao: `Mais 1 cópia · na coleção: x${this.progresso.quantidade(carta.id)}`,
        carta,
        preco: carta.era === eraAtual ? PRECOS_LOJA.cartaEraAtual : PRECOS_LOJA.cartaOutraEra,
      };
    });
  });

  /** Baús das 3 eras + Supremo. */
  readonly bausLoja = computed<Oferta[]>(() => {
    const eraAtual = this.progresso.eraAtualId();
    const ofertas: Oferta[] = ORDEM_ERAS.map((era): Oferta => {
      const distancia = this.catalogo.indiceEra(era) - this.catalogo.indiceEra(eraAtual);
      return {
        id: `bau-${era}`,
        tipo: 'bau-era',
        era,
        etiqueta: ERAS[era].nome,
        titulo: `Baú ${ERAS[era].nome.replace('Era ', '')}`,
        descricao:
          distancia === 0
            ? 'Baú da sua era · preço reduzido'
            : distancia < 0
              ? 'Baú da era anterior · preço menor'
              : 'Baú da próxima era · preço maior',
        imagem: 'fotos/bau-recompensa.png',
        preco: this.precoBau(era, eraAtual),
      };
    });
    ofertas.push({
      id: 'bau-supremo',
      tipo: 'bau-supremo',
      etiqueta: 'QUALQUER ERA',
      titulo: 'Baú Supremo',
      descricao: 'Pode trazer qualquer carta ou uma grande quantidade de moedas.',
      imagem: 'fotos/bau-recompensa.png',
      preco: PRECOS_LOJA.bauEraAtual * 2,
    });
    return ofertas;
  });

  private precoBau(era: EraId, eraAtual: EraId): number {
    const distancia = this.catalogo.indiceEra(era) - this.catalogo.indiceEra(eraAtual);
    if (distancia === 0) return PRECOS_LOJA.bauEraAtual;
    if (distancia < 0) return Math.max(50, PRECOS_LOJA.bauEraAtual - 40);
    return PRECOS_LOJA.bauEraAtual + 60;
  }

  foiComprada(oferta: Oferta): boolean {
    this.progresso.progresso(); // faz o template reagir quando uma compra é registrada
    return this.progresso.comprasDeHoje().includes(oferta.id);
  }

  comprar(oferta: Oferta): void {
    if (oferta.tipo === 'carta-vazia' || oferta.preco === null) return;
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
    let premioBau: Premio | null = null;
    if (oferta.tipo === 'gratis') {
      if (hash(data + ':presente') % 2 === 0) {
        const moedas = 55 + (hash(data + ':moedas') % 46);
        this.progresso.adicionarMoedas(moedas);
        texto = `🎁 O presente trouxe ${moedas} moedas!`;
      } else {
        // O baú do presente abre na hora (não vai mais para os espaços do início).
        premioBau = this.baus.concederPremio();
        texto = `🎁 O presente trouxe um baú: ${premioBau.texto}`;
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

  // ---- trocas ---------------------------------------------------------------------
  /** Cartas com pelo menos 1 cópia extra (a principal nunca é gasta). */
  readonly cartasRepetidas = computed(() => {
    this.progresso.progresso();
    return this.catalogo
      .unicasPorColecao(this.catalogo.catalogo)
      .filter((c) => this.progresso.quantidade(c.id) > 1);
  });

  /** Clique no monstruário. */
  abrirConfiguracao(): void {
    if (this.cartasRepetidas().length === 0) {
      this.mensagemTroca.set('Você ainda não possui cópias repetidas suficientes para uma troca.');
      return;
    }
    this.configuracaoAberta.set(true);
  }

  fecharConfiguracao(): void {
    this.configuracaoAberta.set(false);
  }

  /** "Continuar" na janela de troca: carta nova abre a escolha; moedas converte direto. */
  confirmarConfiguracao(origem: CartaCatalogo, tipo: 'carta' | number): void {
    this.configuracaoAberta.set(false);
    if (tipo === 'carta') this.abrirEscolhaCarta(origem);
    else {
      const troca = TROCAS_MOEDAS.find((t) => t.moedas === tipo);
      if (troca) this.converterPorMoedas(origem, troca.quantidade, troca.moedas);
    }
  }

  converterPorMoedas(origem: CartaCatalogo, quantidade: number, moedas: number): void {
    const atual = this.progresso.quantidade(origem.id);
    if (atual < quantidade + 1) {
      this.mensagemTroca.set(
        `Você precisa manter 1 carta e ter ${quantidade} cópias extras para essa troca.`,
      );
      return;
    }
    this.progresso.definirQuantidade(origem.id, atual - quantidade);
    this.progresso.adicionarMoedas(moedas);
    this.mensagemTroca.set(
      `🪙 Você trocou ${quantidade} cópias extras de ${this.catalogo.nomeExibicao(origem)} por ${moedas} moedas.`,
    );
  }

  abrirEscolhaCarta(origem: CartaCatalogo): void {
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
