import { Component, computed, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ProgressoService } from '../core/progresso.service';

@Component({
  selector: 'app-arena-legada',
  template: `
    <iframe
      class="arena-legada"
      [src]="url()"
      title="Arena de batalha"
      allow="autoplay; fullscreen"
    ></iframe>
  `,
  styles: `
    :host {
      display: block;
    }
    .arena-legada {
      position: fixed;
      inset: 0;
      z-index: 9999;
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

  protected readonly url = computed<SafeResourceUrl>(() => {
    const modo = this.rota.snapshot.paramMap.get('modo') ?? 'pvp';
    const baseHref = document.querySelector('base')?.getAttribute('href') ?? '/';
    const baseNormalizada = baseHref.endsWith('/') ? baseHref : `${baseHref}/`;
    const destino = `${baseNormalizada}legacy/index.html?modo=${encodeURIComponent(modo)}`;

    return this.sanitizer.bypassSecurityTrustResourceUrl(destino);
  });

  protected aoReceberMensagem(evento: MessageEvent): void {
    if (evento.origin !== location.origin || evento.data?.tipo !== 'rpg-sair') return;
    this.progresso.recarregar();
    this.router.navigateByUrl('/');
  }
}