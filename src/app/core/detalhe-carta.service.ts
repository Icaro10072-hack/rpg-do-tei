import { Injectable, signal } from '@angular/core';
import { CartaCatalogo } from './models';

/** Controla qual carta está aberta no modal de detalhes (e devolve o foco ao fechar). */
@Injectable({ providedIn: 'root' })
export class DetalheCartaService {
  readonly carta = signal<CartaCatalogo | null>(null);
  private focoAnterior: HTMLElement | null = null;

  abrir(carta: CartaCatalogo, origem?: HTMLElement | null): void {
    this.focoAnterior = origem ?? (document.activeElement as HTMLElement | null);
    this.carta.set(carta);
  }

  fechar(): void {
    if (!this.carta()) return;
    this.carta.set(null);
    this.focoAnterior?.focus?.();
    this.focoAnterior = null;
  }
}
