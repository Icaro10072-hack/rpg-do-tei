import { Injectable, inject, signal } from '@angular/core';
import { CatalogoService } from './catalogo.service';
import { ProgressoService } from './progresso.service';
import { EraId, Premio } from './models';
import { escolherAleatorio } from './util';

export interface AberturaBau {
  premio: Premio;
  era: EraId | null;
  supremo: boolean;
}

/** Sorteia prêmios de baú e controla a animação de abertura. */
@Injectable({ providedIn: 'root' })
export class BauService {
  private readonly catalogo = inject(CatalogoService);
  private readonly progresso = inject(ProgressoService);

  /** Mensagem mostrada na tela de baús / início. */
  readonly mensagem = signal('');
  /** Enquanto tiver valor, o overlay de abertura aparece. */
  readonly abertura = signal<AberturaBau | null>(null);

  /** Cartas que a era atual (e as anteriores) permitem sortear. */
  cartasPermitidasNaEra() {
    const limite = this.catalogo.indiceEra(this.progresso.eraAtualId());
    return this.catalogo.unicasPorColecao(
      this.catalogo.catalogo.filter((c) => this.catalogo.indiceEra(c.era) <= limite),
    );
  }

  /** Cartas novas disponíveis para a troca de repetidas. */
  novasCartasParaTroca() {
    return this.cartasPermitidasNaEra().filter((c) => this.progresso.quantidade(c.id) === 0);
  }

  abrirBau(): void {
    if (this.progresso.baus() <= 0) {
      this.mensagem.set('Vença uma partida 1v1 para conquistar seu próximo baú.');
      return;
    }
    if (this.abertura()) return;

    this.progresso.consumirBau();
    const premio = this.concederPremio();
    this.mensagem.set(premio.texto);
    this.mostrarAbertura(premio);
  }

  mostrarAbertura(premio: Premio, opcoes: { era?: EraId | null; supremo?: boolean } = {}): void {
    this.abertura.set({ premio, era: opcoes.era ?? null, supremo: opcoes.supremo ?? false });
  }

  fecharAbertura(): void {
    this.abertura.set(null);
  }

  /** Sorteia e JÁ ENTREGA o prêmio (moedas ou carta) ao jogador. */
  concederPremio({
    era = null,
    supremo = false,
  }: { era?: EraId | null; supremo?: boolean } = {}): Premio {
    let permitidas = supremo
      ? [...this.catalogo.catalogo]
      : era
        ? this.catalogo.catalogo.filter((c) => c.era === era)
        : this.cartasPermitidasNaEra();
    permitidas = this.catalogo.unicasPorColecao(permitidas);

    const novas = permitidas.filter((c) => this.progresso.quantidade(c.id) === 0);
    const repetidas = permitidas.filter((c) => this.progresso.quantidade(c.id) > 0);
    const sorteio = Math.random();

    const premioMoedas = (moedas: number): Premio => {
      this.progresso.adicionarMoedas(moedas);
      return {
        tipo: 'moedas',
        icone: '🪙',
        etiqueta: 'MOEDAS',
        titulo: `${moedas} moedas`,
        descricao: 'As moedas foram adicionadas ao seu saldo.',
        texto: `🪙 O baú trouxe ${moedas} moedas!`,
      };
    };

    if (sorteio < (supremo ? 0.3 : 0.4) || (novas.length === 0 && repetidas.length === 0)) {
      const minimo = supremo ? 350 : 45;
      const variacao = supremo ? 451 : 56;
      return premioMoedas(minimo + Math.floor(Math.random() * variacao));
    }

    if (sorteio < (supremo ? 0.72 : 0.75) && novas.length > 0) {
      const carta = escolherAleatorio(novas)!;
      this.progresso.adicionarCarta(carta.id, 1);
      const nome = this.catalogo.nomeExibicao(carta);
      return {
        tipo: 'carta',
        imagem: carta.img,
        etiqueta: 'NOVA CARTA',
        titulo: nome,
        descricao: 'Ela foi desbloqueada e adicionada à sua coleção.',
        texto: `✨ Nova carta: ${nome}!`,
      };
    }

    const carta = escolherAleatorio(repetidas.length ? repetidas : novas);
    if (!carta) return premioMoedas(supremo ? 500 : 60);

    const quantidade = supremo ? 2 : 1;
    this.progresso.adicionarCarta(carta.id, quantidade);
    const total = this.progresso.quantidade(carta.id);
    const ehNova = total === quantidade;
    const nome = this.catalogo.nomeExibicao(carta);
    return {
      tipo: 'carta',
      imagem: carta.img,
      etiqueta: ehNova ? 'NOVA CARTA' : quantidade > 1 ? `+${quantidade} CÓPIAS` : 'CARTA REPETIDA',
      titulo: nome,
      descricao: ehNova
        ? 'Ela foi desbloqueada e adicionada à sua coleção.'
        : `Agora você possui ${total} cópia(s) desta carta.`,
      texto: ehNova
        ? `✨ Nova carta: ${nome}!`
        : `🃏 ${quantidade} cópia(s) de ${nome}! Agora está x${total}.`,
    };
  }
}
