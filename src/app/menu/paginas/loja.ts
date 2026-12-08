import { Component, inject } from '@angular/core';
import { CatalogoService } from '../../core/catalogo.service';
import { LojaService } from '../../core/loja.service';
import { ProgressoService } from '../../core/progresso.service';
import { CartaCatalogo } from '../../core/models';

@Component({
  selector: 'app-loja',
  templateUrl: './loja.html',
})
export class Loja {
  protected readonly loja = inject(LojaService);
  protected readonly catalogo = inject(CatalogoService);
  protected readonly progresso = inject(ProgressoService);

  protected trocar(carta: CartaCatalogo): void {
    this.loja.abrirTroca(carta);
  }
}
