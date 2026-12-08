import { Component, ElementRef, computed, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { CatalogoService } from '../../core/catalogo.service';
import { DetalheCartaService } from '../../core/detalhe-carta.service';
import { ProgressoService } from '../../core/progresso.service';
import { ERAS } from '../../core/dados/eras';

@Component({
  selector: 'app-carta-modal',
  templateUrl: './carta-modal.html',
  host: { '(document:keydown.escape)': 'detalhe.fechar()' },
})
export class CartaModal {
  protected readonly detalhe = inject(DetalheCartaService);
  protected readonly catalogo = inject(CatalogoService);
  private readonly progresso = inject(ProgressoService);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Tudo que o modal mostra, calculado a partir da carta aberta. */
  protected readonly info = computed(() => {
    const carta = this.detalhe.carta();
    if (!carta) return null;
    const quantidade = this.progresso.quantidade(carta.id);
    return {
      carta,
      nome: this.catalogo.nomeExibicao(carta),
      descricao: this.catalogo.descricaoExibicao(carta),
      variantes: this.catalogo.variantesDe(carta),
      grupo: this.catalogo.grupoDe(carta.id),
      quantidade,
      liberada: quantidade > 0,
      era: ERAS[carta.era].nome,
      requisito:
        carta.pontos !== null
          ? `Desbloqueio garantido aos ${carta.pontos} pontos.`
          : 'Pode ser encontrada em baús ou na loja.',
    };
  });

  constructor() {
    effect(() => {
      const aberto = !!this.detalhe.carta();
      this.doc.body.classList.toggle('modal-carta-aberto-rpg', aberto);
      if (aberto)
        setTimeout(() =>
          this.host.nativeElement.querySelector<HTMLElement>('#fechar-modal-carta-rpg')?.focus(),
        );
    });
  }

  protected fecharNoFundo(evento: Event): void {
    if (evento.target === evento.currentTarget) this.detalhe.fechar();
  }
}
