import { Component, computed, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ProgressoService } from '../core/progresso.service';

/**
 * PONTE TEMPORÁRIA (Fase 1): a arena ainda é o jogo em JS puro, que mora em
 * `public/legacy`. Ele roda dentro de um <iframe> na mesma origem, então grava o
 * progresso no MESMO localStorage que o Angular lê. Quando a partida acaba e o
 * jogador clica em "Voltar ao menu", o jogo antigo avisa (postMessage) e o
 * Angular relê o progresso. Nas próximas fases esta tela é substituída pela
 * arena em Angular.
 */
@Component({
  selector: 'app-arena-legada',
  template: `<iframe class="arena-legada" [src]="url()" title="Arena de batalha"></iframe>`,
  styles: `
    :host {
      display: block;
    }
    .arena-legada {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
      background: #1a1512;
    }
  `,
  host: { '(window:message)': 'aoReceberMensagem($event)' },
})
export class ArenaLegada {
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly progresso = inject(ProgressoService);

  protected readonly url = computed(() => {
    const modo = this.rota.snapshot.paramMap.get('modo') ?? 'pvp';
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `legacy/index.html?modo=${encodeURIComponent(modo)}`,
    );
  });

  protected aoReceberMensagem(evento: MessageEvent): void {
    if (evento.origin !== location.origin || evento.data?.tipo !== 'rpg-sair') return;
    this.progresso.recarregar();
    this.router.navigateByUrl('/');
  }
}
