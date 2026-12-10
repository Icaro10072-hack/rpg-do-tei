import { Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LojaService } from '../../core/loja.service';
import { Oferta } from '../../core/models';
import { MonstruarioTrocas } from '../ui/monstruario-trocas';

@Component({
  selector: 'app-loja',
  imports: [NgTemplateOutlet, MonstruarioTrocas],
  templateUrl: './loja.html',
})
export class Loja {
  protected readonly loja = inject(LojaService);

  /** Pacotes de moedas "de verdade": só vitrine por enquanto. */
  protected readonly pacotes = ['1.000', '5.000', '12.000'];

  protected classesOferta(oferta: Oferta): string {
    return `oferta-${oferta.tipo}-rpg${oferta.era ? ' loja-era-' + oferta.era : ''}`;
  }

  protected rotulo(oferta: Oferta, comprada: boolean): string {
    if (oferta.tipo === 'carta-vazia') return 'Bloqueado';
    if (comprada) return 'Resgatado';
    return oferta.preco === 0 ? 'Resgatar grátis' : `🪙 ${oferta.preco}`;
  }
}
