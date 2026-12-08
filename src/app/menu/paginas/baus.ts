import { Component, inject, signal } from '@angular/core';
import { BauService } from '../../core/bau.service';
import { ProgressoService } from '../../core/progresso.service';

@Component({
  selector: 'app-baus',
  templateUrl: './baus.html',
})
export class Baus {
  protected readonly progresso = inject(ProgressoService);
  protected readonly baus = inject(BauService);
  protected readonly abrindo = signal(false);

  protected abrir(): void {
    if (this.baus.abertura()) return;
    this.baus.abrirBau();
    this.abrindo.set(false);
    setTimeout(() => {
      this.abrindo.set(true);
      setTimeout(() => this.abrindo.set(false), 900);
    });
  }
}
