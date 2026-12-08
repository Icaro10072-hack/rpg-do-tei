import { Component, computed, inject } from '@angular/core';
import { CatalogoService } from '../../core/catalogo.service';
import { ProgressoService } from '../../core/progresso.service';
import { CartaCatalogo, EraId, Marco } from '../../core/models';
import { ERAS, MARCOS_ERAS, ORDEM_ERAS } from '../../core/dados/eras';

interface MarcoView {
  recebido: boolean;
  carta: CartaCatalogo | null;
  icone: string;
  titulo: string;
  pontos: number;
  suporte: boolean;
}

interface BlocoEra {
  id: EraId;
  numero: number;
  nome: string;
  icone: string;
  texto: string;
  liberadas: number;
  total: number;
  marcos: MarcoView[];
}

@Component({
  selector: 'app-eras',
  templateUrl: './eras.html',
})
export class Eras {
  private readonly catalogo = inject(CatalogoService);
  private readonly progresso = inject(ProgressoService);

  /** Tudo que a tela mostra, calculado a partir do progresso. Muda o progresso -> muda a tela. */
  protected readonly blocos = computed<BlocoEra[]>(() =>
    ORDEM_ERAS.map((id, indice) => {
      const era = ERAS[id];
      const cartasEra = this.catalogo.unicasPorColecao(
        this.catalogo.catalogo.filter((c) => c.era === id),
      );
      const liberadas = cartasEra.filter((c) => this.progresso.quantidade(c.id) > 0).length;
      const marcos = MARCOS_ERAS[id].map((marco): MarcoView => {
        const carta = marco.carta ? (this.catalogo.buscar(marco.carta) ?? null) : null;
        return {
          recebido: marco.pontos <= this.progresso.pontos(),
          carta,
          icone: this.icone(marco),
          titulo: carta ? this.catalogo.nomeExibicao(carta) : this.titulo(marco),
          pontos: marco.pontos,
          suporte: !!marco.suporte,
        };
      });
      return {
        id,
        numero: indice + 1,
        nome: era.nome,
        icone: era.icone,
        texto: era.texto,
        liberadas,
        total: cartasEra.length,
        marcos,
      };
    }),
  );

  private icone(marco: Marco): string {
    if (marco.tipo === 'carta') return marco.suporte ? '🧪' : '🃏';
    if (marco.tipo === 'moedas') return '🪙';
    if (marco.tipo === 'bau') return '📦';
    if (marco.tipo === 'era') return '🚪';
    if (marco.tipo === 'fim') return '🏆';
    return '⚔️';
  }

  private titulo(marco: Marco): string {
    if (marco.tipo === 'moedas') return `${marco.quantidade} moedas`;
    if (marco.tipo === 'bau')
      return `${marco.quantidade || 1} ${(marco.quantidade || 1) === 1 ? 'baú' : 'baús'}`;
    return marco.titulo || 'Nova recompensa';
  }
}
