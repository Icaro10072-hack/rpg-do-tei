/** Texto "como funciona" de cada carta, mostrado na enciclopédia. */
export const DESCRICOES_CARTAS: Record<string, string> = {
  guerreiro: 'Pode levantar um escudo que anula completamente o próximo ataque recebido.',
  barbaro:
    'Tropa direta e resistente, sem habilidade especial. Usa vida e dano para pressionar o campo.',
  arqueiro:
    'Ao atacar, rola o dado: resultados de 1 a 3 concedem +1 de dano; de 4 a 6 concedem +3.',
  goblin:
    'Na passiva, ao tirar 2, ganha dano dobrado. No especial, ao tirar 1 ou 2, rouba 1 ponto de dano de uma carta do oponente.',
  ork: 'Quando é derrotado, transforma-se em dois Goblins que continuam lutando no mesmo lado da arena.',
  curandeiro: 'Cura uma carta aliada. Seu especial também pode fortalecer o próprio ataque.',
  necromante: 'Ao entrar em campo, invoca duas cartas aleatórias para reforçar o lado do seu dono.',
  cavaleiro:
    'Seus golpes atingem o alvo principal e cartas próximas. O especial libera uma arma de área ainda maior.',
  triogoblin:
    'Três Goblins atacam como uma equipe. Ao perder unidades, sua vida e seu dano diminuem.',
  barril:
    'Protege uma carta aliada como guarda-costas. Ao quebrar, sua passiva pode transformá-lo em um Barril de Goblins ao tirar 3 ou em um Barril de Bárbaro ao tirar 5.',
  barrilbarbaro:
    'Rola contra um alvo, causa o ataque do barril e depois se quebra, revelando um Bárbaro 2/2.',
  barrilgoblin:
    'É lançado sobre um alvo e o vincula a três Goblins, que causam dano periódico até serem derrotados.',
  besta:
    'Concede +1 de ataque por 1 rodada. Quando equipada no Arqueiro, concede +2 de ataque por 1 rodada.',
  cavalotroia:
    'Não pode ser atacado. Após 2 rodadas, desaparece e causa 1 de dano a todas as cartas inimigas.',
  ladrao:
    'Rouba vida ou ataque de uma carta inimiga e entrega o atributo retirado a uma carta aliada.',
  bruxo: 'Usa poções mágicas para transformar uma carta inimiga ou roubá-la para o próprio lado.',
  mensageiro:
    'Se tirar 6 no especial, entra em Modo Área e seus ataques passam a causar 2 de dano a todos os inimigos.',
  criador:
    'Ícaro transforma uma carta em outra; Thiago pode apagar ou desenhar 1 ponto de um atributo.',
  separado:
    'Escolhe uma parceira e passa a atacar junto dela. Ao tirar 6, o especial fica permanente: a dupla pode atacar dois alvos diferentes em todas as rodadas, começando por qualquer integrante.',
  separado2:
    'Forma dupla com outra carta e acompanha seus ataques. Ao tirar 6, o ataque dividido fica permanente e pode começar por qualquer integrante; também pode trocar de parceira.',
  incendiario:
    'Espalha pólvora nos inimigos. Seu ataque atual é dividido igualmente entre duas queimadas; se ganhar ou perder ataque, o dano de cada fogo acompanha a mudança.',
  mago: 'Em resultados 1, 4 ou 6, envenena um alvo: ele sofre 0,5 de dano extra por 2 rodadas.',
  triobarbaros:
    'Três Bárbaros com 3 de vida cada atacam em equipe com dano regressivo: 3, depois 2 e por fim 1.',
  escudo_item: 'Entrega a uma tropa aliada um escudo que bloqueia completamente o próximo ataque.',
  fogueira:
    'Permanece acesa por um período e, ao final do efeito, recupera 1 de vida de todas as tropas aliadas.',
  recuperida: 'Poção de cura que concede +1 de vida permanentemente a uma carta aliada.',
  velux: 'Concede velocidade a uma carta, permitindo que ela ataque duas vezes na rodada.',
  pocaotraicao: 'Faz uma carta inimiga atacar pelas costas uma carta do próprio time.',
  unidao:
    'Reúne a força dos aliados e adiciona ao seu dano o maior ataque encontrado no próprio campo.',
  ctrlc:
    'Copia a passiva da última carta usada pelo oponente, mas recebe a cópia com vida e dano reduzidos em 1. Se ela não possuir Especial, tirar 3 no dado concede +1 de dano.',
  ctrlv:
    'Assim como o Ctrl C, assume a passiva da última carta inimiga usada com redução de 1 nos atributos. Se ela não possuir Especial, tirar 3 no dado concede +1 de dano.',
  Bumerskeleton:
    'Lança um bumerangue em sequência. O especial pode fazê-lo voltar, incendiar ou congelar os alvos.',
  viajante:
    'Rebobina o próprio time, restaurando Habilidades, Especiais e Passivas já usadas sem alterar vida ou dano. Sua própria viagem continua sendo de uso único. O especial pode prender uma carta inimiga no tempo.',
  pocaogelo: 'Congela uma carta por 1 rodada. Se tirar 5, congela todas as cartas do inimigo.',
  adiv: 'Poção ofensiva que remove imediatamente 1 ponto de vida de uma carta escolhida.',
  vampi7:
    'Ataca junto das tropas aliadas e absorve vida. Com menos de 3 de vida fica intangível enquanto possui aliados. Se for a última carta do time, perde a intangibilidade e recebe +1 de ataque enquanto estiver sozinho.',
  portable:
    'Por 2 rodadas, dispara junto de qualquer ataque aliado. Quando a bateria termina, cai e sai do campo.',
  plus_life:
    'Aprimoramento de resistência que concede +2 de vida permanentemente a uma carta aliada.',
  reviverta:
    'Escolhe uma carta do cemitério e a traz de volta para a mão com os atributos originais.',
  cracker:
    'Infecta e rouba uma carta adversária. Cartas retiradas do campo voltam com os atributos originais.',
  allsforms: 'Todas as tropas do próprio lado recebem +3 de ataque durante 1 rodada.',
  dupliquetion:
    'Cria na própria mão uma cópia da tropa escolhida com metade da vida e metade do dano atuais.',
  auvex: 'Um aprimoramento elétrico que concede +1 de ataque permanente a uma tropa aliada.',
};
