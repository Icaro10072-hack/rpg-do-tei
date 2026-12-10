import { Component, DestroyRef, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProgressoService } from '../core/progresso.service';
import { CartaModal } from './ui/carta-modal';
import { AberturaBau } from './ui/abertura-bau';
import { ModalTroca } from './ui/modal-troca';
import { ModalConfiguracaoTroca } from './ui/modal-configuracao-troca';

/** Moldura do menu: topo com placar, navegação de baixo e os modais. O miolo vem do router. */
@Component({
  selector: 'app-menu-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    CartaModal,
    AberturaBau,
    ModalTroca,
    ModalConfiguracaoTroca,
  ],
  templateUrl: './menu-shell.html',
})
export class MenuShell {
  protected readonly progresso = inject(ProgressoService);
  private readonly doc = inject(DOCUMENT);

  constructor() {
    // O CSS antigo pinta o fundo pela classe do <body>.
    this.doc.body.classList.add('tela-inicio-ativa');
    inject(DestroyRef).onDestroy(() => this.doc.body.classList.remove('tela-inicio-ativa'));
  }
}
