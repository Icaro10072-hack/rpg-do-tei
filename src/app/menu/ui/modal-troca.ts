import { Component, ElementRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BauService } from '../../core/bau.service';
import { CatalogoService } from '../../core/catalogo.service';
import { LojaService } from '../../core/loja.service';
import { CartaCatalogo } from '../../core/models';
import { ERAS } from '../../core/dados/eras';

@Component({
  selector: 'app-modal-troca',
  templateUrl: './modal-troca.html',
  host: { '(document:keydown.escape)': 'loja.cancelarTroca()' },
})
export class ModalTroca {
  protected readonly loja = inject(LojaService);
  protected readonly catalogo = inject(CatalogoService);
  private readonly baus = inject(BauService);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly eras = ERAS;
  protected readonly selecionada = signal<CartaCatalogo | null>(null);
  protected readonly opcoes = computed(() =>
    this.loja.trocaPendente() ? this.baus.novasCartasParaTroca() : [],
  );

  constructor() {
    effect(() => {
      const aberta = !!this.loja.trocaPendente();
      this.doc.body.classList.toggle('modal-troca-aberto-rpg', aberta);
      untracked(() => this.selecionada.set(null));
      if (aberta)
        setTimeout(() =>
          this.host.nativeElement.querySelector<HTMLElement>('.opcao-troca-rpg')?.focus(),
        );
    });
  }

  protected confirmar(): void {
    const carta = this.selecionada();
    if (carta) this.loja.confirmarTroca(carta.id);
  }

  protected fundo(evento: Event): void {
    if (evento.target === evento.currentTarget) this.loja.cancelarTroca();
  }
}
