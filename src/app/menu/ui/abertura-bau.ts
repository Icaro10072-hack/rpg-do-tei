import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BauService } from '../../core/bau.service';
import { ProgressoService } from '../../core/progresso.service';
import { ERAS } from '../../core/dados/eras';

/**
 * Overlay da animação do baú. A sequência é uma pequena "máquina de estados" feita
 * com signals: entrou -> prestes a abrir -> estourou (prêmio visível) -> saindo.
 */
@Component({
  selector: 'app-abertura-bau',
  templateUrl: './abertura-bau.html',
  host: { '(document:keydown.escape)': 'fechar()' },
})
export class AberturaBau {
  protected readonly baus = inject(BauService);
  private readonly progresso = inject(ProgressoService);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly entrou = signal(false);
  protected readonly prestes = signal(false);
  protected readonly revelou = signal(false);
  protected readonly saindo = signal(false);
  /** Mantém o overlay no DOM durante os 240ms da animação de saída. */
  protected readonly visivel = signal(false);

  private timers: ReturnType<typeof setTimeout>[] = [];

  protected readonly rotulo = computed(() => {
    const a = this.baus.abertura();
    if (!a) return '';
    if (a.era && ERAS[a.era]) return ERAS[a.era].nome.toUpperCase();
    return a.supremo ? 'BAÚ SUPREMO' : this.progresso.eraAtual().nome.toUpperCase();
  });

  constructor() {
    effect(() => {
      const abertura = this.baus.abertura();
      untracked(() => (abertura ? this.iniciar() : undefined));
    });
    inject(DestroyRef).onDestroy(() => this.limparTimers());
  }

  private iniciar(): void {
    this.limparTimers();
    this.entrou.set(false);
    this.prestes.set(false);
    this.revelou.set(false);
    this.saindo.set(false);
    this.visivel.set(true);
    this.doc.body.classList.add('modal-bau-aberto-rpg');

    this.timers.push(setTimeout(() => this.entrou.set(true), 16));
    this.timers.push(setTimeout(() => this.focar('.btn-pular-bau-rpg'), 30));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.revelar();
    } else {
      this.timers.push(setTimeout(() => this.prestes.set(true), 560));
      this.timers.push(setTimeout(() => this.revelar(), 1220));
    }
  }

  protected revelar(): void {
    if (this.revelou()) return;
    this.revelou.set(true);
    this.limparTimers();
    this.timers.push(setTimeout(() => this.focar('.btn-continuar-bau-rpg'), 80));
  }

  /** Primeiro clique/Esc revela o prêmio; o seguinte fecha. */
  protected fechar(): void {
    if (!this.baus.abertura()) return;
    if (!this.revelou()) return this.revelar();
    this.saindo.set(true);
    this.doc.body.classList.remove('modal-bau-aberto-rpg');
    this.timers.push(
      setTimeout(() => {
        this.baus.fecharAbertura();
        this.visivel.set(false);
      }, 240),
    );
  }

  protected fundo(evento: Event): void {
    if (evento.target === evento.currentTarget && this.revelou()) this.fechar();
  }

  private focar(seletor: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(seletor)?.focus();
  }

  private limparTimers(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}
