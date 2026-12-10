import { Component, ElementRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { CatalogoService } from '../../core/catalogo.service';
import { LojaService } from '../../core/loja.service';
import { ProgressoService } from '../../core/progresso.service';
import { COPIAS_EXTRAS_PARA_TROCA, TROCAS_MOEDAS } from '../../core/dados/eras';

/** Primeira janela da troca: "o que quero receber?" + "qual carta repetida entrego?". */
@Component({
  selector: 'app-modal-configuracao-troca',
  templateUrl: './modal-configuracao-troca.html',
  host: { '(document:keydown.escape)': 'loja.fecharConfiguracao()' },
})
export class ModalConfiguracaoTroca {
  protected readonly loja = inject(LojaService);
  protected readonly catalogo = inject(CatalogoService);
  protected readonly progresso = inject(ProgressoService);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly copias = COPIAS_EXTRAS_PARA_TROCA;
  protected readonly valores = TROCAS_MOEDAS;

  /** 'carta' = 1 carta nova; número = quantas moedas (100, 500, 1000). */
  protected readonly tipo = signal<'carta' | number>('carta');
  protected readonly busca = signal('');
  protected readonly idSelecionada = signal<string | null>(null);

  protected readonly usandoMoedas = computed(() => this.tipo() !== 'carta');

  protected readonly cartasFiltradas = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase();
    return this.loja
      .cartasRepetidas()
      .filter((c) => this.catalogo.nomeExibicao(c).toLocaleLowerCase().includes(termo));
  });

  protected readonly origem = computed(
    () => this.loja.cartasRepetidas().find((c) => c.id === this.idSelecionada()) ?? null,
  );

  /** Quantas cópias a troca escolhida exige. */
  protected readonly exigidas = computed(() => {
    const t = this.tipo();
    return t === 'carta'
      ? COPIAS_EXTRAS_PARA_TROCA
      : (TROCAS_MOEDAS.find((x) => x.moedas === t)?.quantidade ?? 0);
  });

  protected readonly extras = computed(() => {
    const o = this.origem();
    return o ? Math.max(0, this.progresso.quantidade(o.id) - 1) : 0;
  });

  protected readonly valido = computed(() => !!this.origem() && this.extras() >= this.exigidas());

  constructor() {
    effect(() => {
      const aberta = this.loja.configuracaoAberta();
      this.doc.body.classList.toggle(
        'modal-troca-aberto-rpg',
        aberta || !!this.loja.trocaPendente(),
      );
      if (!aberta) return;
      untracked(() => {
        this.tipo.set('carta');
        this.busca.set('');
        this.idSelecionada.set(this.loja.cartasRepetidas()[0]?.id ?? null);
      });
      setTimeout(() =>
        this.host.nativeElement
          .querySelector<HTMLElement>('.busca-cartas-repetidas-troca-rpg')
          ?.focus(),
      );
    });
  }

  protected escolherPrincipal(principal: 'carta' | 'moedas'): void {
    if (principal === 'carta') this.tipo.set('carta');
    else if (this.tipo() === 'carta') this.tipo.set(TROCAS_MOEDAS[0].moedas);
  }

  protected continuar(): void {
    const origem = this.origem();
    if (origem && this.valido()) this.loja.confirmarConfiguracao(origem, this.tipo());
  }

  protected fundo(evento: Event): void {
    if (evento.target === evento.currentTarget) this.loja.fecharConfiguracao();
  }
}
