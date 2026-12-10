import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { CatalogoService } from '../../core/catalogo.service';
import { LojaService } from '../../core/loja.service';
import { TROCAS_MOEDAS, COPIAS_EXTRAS_PARA_TROCA } from '../../core/dados/eras';

interface ItemVitrine {
  imagem: string | null;
  icone: string;
  titulo: string;
  detalhe: string;
}

/**
 * A "vitrine" de trocas: uma faixa que anda sozinha. Clicou, abre a janela de troca.
 * A animação roda direto no DOM (requestAnimationFrame) porque muda 60x por segundo —
 * não vale a pena passar isso por signals.
 */
@Component({
  selector: 'app-monstruario-trocas',
  templateUrl: './monstruario-trocas.html',
})
export class MonstruarioTrocas {
  protected readonly loja = inject(LojaService);
  private readonly catalogo = inject(CatalogoService);
  private readonly faixa = viewChild<ElementRef<HTMLElement>>('faixa');

  /** Os itens aparecem duas vezes para a faixa poder "dar a volta" sem pular. */
  protected readonly itens = computed<ItemVitrine[]>(() => {
    const carta = (id: string): ItemVitrine => {
      const c = this.catalogo.buscar(id);
      return {
        imagem: c?.img ?? null,
        icone: '🃏',
        titulo: c ? this.catalogo.nomeExibicao(c) : 'Carta nova',
        detalhe: `${COPIAS_EXTRAS_PARA_TROCA} cópias repetidas`,
      };
    };
    const moedas = (i: number): ItemVitrine => {
      const t = TROCAS_MOEDAS[i];
      return {
        imagem: null,
        icone: t.icone,
        titulo: `${t.moedas === 1000 ? '1.000' : t.moedas} moedas`,
        detalhe: `${t.quantidade} cópias repetidas`,
      };
    };
    const lista = [
      carta('guerreiro'),
      moedas(0),
      carta('mago'),
      moedas(1),
      carta('goblin'),
      moedas(2),
      carta('cavaleiro'),
      moedas(0),
    ];
    return [...lista, ...lista];
  });

  private deslocamento = 0;
  private ultimoTempo = 0;

  constructor() {
    let quadro = 0;
    afterNextRender(() => {
      const mover = (tempo: number) => {
        const faixa = this.faixa()?.nativeElement;
        if (faixa) {
          if (!this.ultimoTempo) this.ultimoTempo = tempo;
          const delta = Math.min(64, tempo - this.ultimoTempo);
          this.ultimoTempo = tempo;
          if (!this.loja.carrosselPausado()) {
            this.deslocamento += delta * 0.055;
            const ciclo = faixa.scrollWidth / 2;
            if (ciclo > 0 && this.deslocamento >= ciclo) this.deslocamento -= ciclo;
            faixa.style.transform = `translate3d(${-this.deslocamento}px, 0, 0)`;
          }
        }
        quadro = requestAnimationFrame(mover);
      };
      quadro = requestAnimationFrame(mover);
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(quadro));
  }

  protected abrir(): void {
    this.loja.abrirConfiguracao();
  }

  protected abrirTeclado(evento: Event): void {
    evento.preventDefault();
    this.abrir();
  }
}
