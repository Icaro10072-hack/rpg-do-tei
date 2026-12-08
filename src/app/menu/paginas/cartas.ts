import { Component, computed, inject, signal } from '@angular/core';
import { CatalogoService } from '../../core/catalogo.service';
import { DetalheCartaService } from '../../core/detalhe-carta.service';
import { ProgressoService } from '../../core/progresso.service';
import { CartaCatalogo, EraId } from '../../core/models';
import { ERAS } from '../../core/dados/eras';

type FiltroEra = 'todas' | EraId;

@Component({
  selector: 'app-cartas',
  templateUrl: './cartas.html',
})
export class Cartas {
  protected readonly catalogo = inject(CatalogoService);
  protected readonly progresso = inject(ProgressoService);
  private readonly detalhe = inject(DetalheCartaService);

  protected readonly eras = ERAS;
  protected readonly filtros: { id: FiltroEra; rotulo: string }[] = [
    { id: 'todas', rotulo: 'Todas' },
    { id: 'medieval', rotulo: 'Medieval' },
    { id: 'moderna', rotulo: 'Moderna' },
    { id: 'contemporanea', rotulo: 'Contemporânea' },
  ];

  // Estado da tela: dois signals. Todo o resto é derivado.
  protected readonly busca = signal('');
  protected readonly filtroEra = signal<FiltroEra>('todas');

  private readonly todasUnicas = this.catalogo.unicasPorColecao(this.catalogo.catalogo);

  protected readonly filtradas = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    const era = this.filtroEra();
    return this.todasUnicas.filter((carta) => {
      if (era !== 'todas' && carta.era !== era) return false;
      if (!termo) return true;
      const grupo = this.catalogo.grupoDe(carta.id);
      const variantes = this.catalogo.variantesDe(carta);
      const texto = [
        this.catalogo.nomeExibicao(carta),
        grupo?.descricao ?? carta.descricao,
        ...variantes.flatMap((v) => [v.nome, v.descricao]),
      ]
        .join(' ')
        .toLocaleLowerCase('pt-BR');
      return texto.includes(termo);
    });
  });

  protected readonly resumo = computed(() => {
    const possuidas = this.todasUnicas.filter((c) => this.progresso.quantidade(c.id) > 0).length;
    return `${this.filtradas().length} carta(s) encontrada(s) · ${possuidas}/${this.todasUnicas.length} possuídas`;
  });

  protected abrir(carta: CartaCatalogo, evento: Event): void {
    this.detalhe.abrir(carta, evento.currentTarget as HTMLElement);
  }

  protected abrirTeclado(carta: CartaCatalogo, evento: Event): void {
    evento.preventDefault();
    this.abrir(carta, evento);
  }

  protected nomeEraCurto(carta: CartaCatalogo): string {
    return ERAS[carta.era].nome.replace('Era ', '');
  }
}
