import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BauService } from '../../core/bau.service';
import { ProgressoService } from '../../core/progresso.service';
import { CatalogoService } from '../../core/catalogo.service';
import { ModoJogo, Marco } from '../../core/models';
import { LIMITE_BAUS_DIA } from '../../core/dados/eras';

interface ModoCard {
  modo: ModoJogo;
  classe: string;
  icone: string;
  tipo: string;
  titulo: string;
  texto: string;
  itens: string[];
  botao: string;
  principal?: boolean;
  desabilitado?: boolean;
}

/** Os 4 cartões de modo. Antes eram 4 blocos de HTML copiados; agora é um @for em cima de dados. */
const MODOS: ModoCard[] = [
  {
    modo: 'pvp',
    classe: 'modo-pvp',
    icone: '⚔️',
    tipo: 'DUELO LOCAL',
    titulo: 'Player vs Player',
    texto:
      'Dois jogadores no mesmo dispositivo. Atributos são mantidos quando uma carta retorna para a mão.',
    itens: [
      '4 tipos iniciais • mão com 5 cartas',
      'Ao menos 1 suporte na mão',
      'Vitória: +10 pontos • Derrota: -5 pontos',
    ],
    botao: 'Jogar PvP',
  },
  {
    modo: 'pve-solo',
    classe: 'modo-pve',
    icone: '👹',
    tipo: 'CAÇADA SOLO',
    titulo: 'Player vs Inimigo — 1v1',
    texto:
      'Enfrente as cartas controladas pelo inimigo. A dificuldade cresce conforme as derrotas dele.',
    itens: ['Oponente automático', 'Derrote todas as cartas do monstro'],
    botao: 'Jogar 1v1',
    principal: true,
  },
  {
    modo: 'pve-monstro-solo',
    classe: 'modo-invasao',
    icone: '🌊',
    tipo: 'INVASÃO SOLO',
    titulo: 'Player vs Monstro — Ondas',
    texto:
      'O monstro começa com um Slime grande. Ao derrotar uma onda inteira, a próxima recebe mais um inimigo.',
    itens: [
      '5 famílias de Slimes: ondas de 1, 2 e 2',
      'Cada Slime se divide até chegar a quatro unidades',
    ],
    botao: 'Enfrentar ondas',
    principal: true,
  },
  {
    modo: 'pve-dupla',
    classe: 'modo-dupla',
    icone: '🛡️',
    tipo: 'CAÇADA EM DUPLA',
    titulo: 'Players vs Inimigo — 2v1',
    texto:
      'Dois aliados contra um monstro com 10 cartas. Começa com 2 inimigos e aumenta a onda em mais 2.',
    itens: ['Ondas planejadas: 2, 4 e 4 cartas', 'Dois jogadores aliados'],
    botao: 'Em desenvolvimento',
    desabilitado: true,
  },
];

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly progresso = inject(ProgressoService);
  protected readonly baus = inject(BauService);
  private readonly catalogo = inject(CatalogoService);
  private readonly router = inject(Router);

  protected readonly modos = MODOS;
  protected readonly slots = [0, 1, 2, 3];
  /** Qual slot está rodando a animação de "abrindo". */
  protected readonly slotAbrindo = signal<number | null>(null);

  protected readonly pontosPct = computed(() => Math.round(this.progresso.percentualFaixa()));

  protected readonly textoProximaRecompensa = computed(() => {
    const proximo = this.progresso.proximoMarco();
    return proximo
      ? `Próxima recompensa: ${this.tituloMarco(proximo)}, aos ${proximo.pontos} pontos.`
      : 'Todas as recompensas configuradas foram alcançadas.';
  });

  protected readonly preenchidos = computed(() => Math.min(4, this.progresso.baus()));

  protected readonly textoBaus = computed(() => {
    const extras = Math.max(0, this.progresso.baus() - 4);
    const guardados = extras > 0 ? ` Mais ${extras} guardado(s) no cofre.` : '';
    return `${this.preenchidos()}/4 espaços ocupados. Você ainda pode conquistar ${this.progresso.bausRestantesHoje()} hoje.${guardados}`;
  });

  protected readonly limiteBaus = LIMITE_BAUS_DIA;

  private tituloMarco(marco: Marco): string {
    if (marco.tipo === 'carta') {
      const carta = marco.carta ? this.catalogo.buscar(marco.carta) : undefined;
      return carta ? this.catalogo.nomeExibicao(carta) : 'Nova carta';
    }
    if (marco.tipo === 'moedas') return `${marco.quantidade} moedas`;
    if (marco.tipo === 'bau')
      return `${marco.quantidade || 1} ${(marco.quantidade || 1) === 1 ? 'baú' : 'baús'}`;
    return marco.titulo || 'Nova recompensa';
  }

  protected abrirBau(indice: number): void {
    if (this.baus.abertura()) return;
    this.slotAbrindo.set(null);
    this.baus.abrirBau();
    // reinicia a animação do slot clicado
    setTimeout(() => {
      this.slotAbrindo.set(indice);
      setTimeout(() => this.slotAbrindo.set(null), 900);
    });
  }

  protected jogar(modo: ModoCard): void {
    if (modo.desabilitado) return;
    this.router.navigate(['/arena', modo.modo]);
  }
}
