import { Injectable } from '@angular/core';
import { CartaCatalogo, EraId, GrupoVariantes } from './models';
import { BANCO_DE_CARTAS, SUPORTES_REAIS } from './dados/cartas';
import { DESCRICOES_CARTAS } from './dados/descricoes';
import { GRUPOS_VARIANTES, MARCOS_ERAS, ORDEM_CARTAS_ERAS, ORDEM_ERAS } from './dados/eras';

/**
 * Catálogo estático: sabe tudo sobre as cartas que NÃO muda durante o jogo
 * (era, tipo, descrição, variantes). Quem guarda "quantas eu tenho" é o
 * ProgressoService.
 */
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  /** Mapa variante -> carta principal (ctrlv -> ctrlc, separado2 -> separado). */
  private readonly variantePraPrincipal: Record<string, string> = Object.values(
    GRUPOS_VARIANTES,
  ).reduce(
    (mapa, grupo) => {
      grupo.ids.forEach((id) => (mapa[id] = grupo.principal));
      return mapa;
    },
    {} as Record<string, string>,
  );

  readonly catalogo: CartaCatalogo[] = this.montar();

  private montar(): CartaCatalogo[] {
    const pontosGarantidos: Record<string, number> = {};
    Object.values(MARCOS_ERAS)
      .flat()
      .forEach((marco) => {
        if (marco.tipo === 'carta' && marco.carta) pontosGarantidos[marco.carta] = marco.pontos;
      });

    return BANCO_DE_CARTAS.map((carta): CartaCatalogo => {
      const era = this.eraDaCarta(carta.id);
      return {
        ...carta,
        era,
        pontos: pontosGarantidos[carta.id] ?? null,
        tipo: SUPORTES_REAIS.includes(carta.id) ? 'Suporte / Poção' : 'Tropa',
        descricao:
          DESCRICOES_CARTAS[carta.id] ?? 'Carta tática com efeito próprio durante a batalha.',
      };
    }).sort((a, b) => {
      const era = this.indiceEra(a.era) - this.indiceEra(b.era);
      if (era !== 0) return era;
      return ORDEM_CARTAS_ERAS[a.era].indexOf(a.id) - ORDEM_CARTAS_ERAS[b.era].indexOf(b.id);
    });
  }

  buscar(id: string): CartaCatalogo | undefined {
    return this.catalogo.find((c) => c.id === id);
  }

  eraDaCarta(idCarta: string): EraId {
    return ORDEM_ERAS.find((era) => ORDEM_CARTAS_ERAS[era].includes(idCarta)) ?? 'contemporanea';
  }

  indiceEra(era: EraId): number {
    return ORDEM_ERAS.indexOf(era);
  }

  /** Ctrl V conta como Ctrl C na coleção, por exemplo. */
  idCanonico(idCarta: string): string {
    return this.variantePraPrincipal[idCarta] ?? idCarta;
  }

  grupoDe(idCarta: string): GrupoVariantes | null {
    return GRUPOS_VARIANTES[this.idCanonico(idCarta)] ?? null;
  }

  /** As cartas do grupo (ou só ela mesma, se não tem variante). */
  variantesDe(carta: CartaCatalogo): CartaCatalogo[] {
    const grupo = this.grupoDe(carta.id);
    return grupo
      ? grupo.ids.map((id) => this.buscar(id)).filter((c): c is CartaCatalogo => !!c)
      : [carta];
  }

  nomeExibicao(cartaOuId: CartaCatalogo | string): string {
    const id = typeof cartaOuId === 'string' ? cartaOuId : cartaOuId.id;
    const grupo = this.grupoDe(id);
    if (grupo) return grupo.nome;
    const carta = typeof cartaOuId === 'string' ? this.buscar(id) : cartaOuId;
    return carta?.nome ?? 'Carta';
  }

  descricaoExibicao(carta: CartaCatalogo): string {
    return this.grupoDe(carta.id)?.descricao ?? carta.descricao;
  }

  /** Remove as variantes repetidas, deixando uma carta por grupo. */
  unicasPorColecao(cartas: CartaCatalogo[]): CartaCatalogo[] {
    const vistos = new Set<string>();
    return cartas.filter((carta) => {
      const canonico = this.idCanonico(carta.id);
      if (vistos.has(canonico)) return false;
      vistos.add(canonico);
      return true;
    });
  }
}
