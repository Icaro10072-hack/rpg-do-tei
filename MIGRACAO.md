# Migração do RPG do T&Í para Angular — Fase 1 (menu)

## O que já é Angular de verdade
Tudo da tela inicial: **Início, Jornada das eras, Cartas (enciclopédia + modal), Baús e a Loja nova** (ofertas do dia, monstruário de trocas com carrossel, troca por carta nova ou por moedas, baús por era, pacotes de moedas "em breve"),
animação de abertura de baú, progresso salvo no `localStorage` (mesma chave de antes: `rpg-do-tei-progresso-v2`, então o save antigo continua valendo).

## O que ainda é o jogo antigo (Fases 2+)
A **arena** (`main.js`, `habilidades.js`, `bot.js`, `modo-inimigo.js`) roda em `public/legacy/` dentro de um `<iframe>`
(`src/app/arena/arena-legada.ts`). Ele grava o progresso no mesmo localStorage e, ao clicar em "Voltar ao menu",
avisa o Angular (`postMessage`) que relê os pontos/baús. A única mudança nos arquivos antigos foi:
`menu.js` (2x `location.reload()` → `window.sairDaArenaRpg()`), `index.html` (caminhos `legacy/...`) e o novo `ponte.js`.

## Mapa: onde foi parar cada coisa
| Antes (JS puro)                                   | Agora (Angular)                                              |
|---------------------------------------------------|--------------------------------------------------------------|
| `fotos/cartas.js` (`bancoDeCartas`, `suportesReais`) | `core/dados/cartas.ts`                                       |
| `RPG_ERAS`, `RPG_MARCOS_ERAS`, preços, regras      | `core/dados/eras.ts`                                         |
| `RPG_DESCRICOES_CARTAS`                            | `core/dados/descricoes.ts`                                   |
| tipos implícitos (objetos soltos)                  | `core/models.ts` (interfaces TypeScript)                     |
| `rpgProgresso`, `salvarProgressoRpg`, pontos, trilha | `core/progresso.service.ts` (signals + computed)             |
| `montarCatalogoRpg`, variantes (Ctrl C/V...)       | `core/catalogo.service.ts`                                   |
| `concederPremioBauRpg`, `abrirBauRpg`              | `core/bau.service.ts`                                        |
| `ofertasLojaRpg`, `comprarOfertaLojaRpg`, trocas   | `core/loja.service.ts` + `menu/paginas/loja` + `menu/ui/monstruario-trocas` e `modal-configuracao-troca` |
| `index.html` (as 5 `<section>`)                    | `menu/paginas/*.html` (uma página = um componente + uma rota) |
| `renderizar...()` com `innerHTML`                  | templates com `@for` / `@if` / `{{ }}`                        |
| `getElementById(...).textContent = ...`            | `computed()` — a tela atualiza sozinha                       |
| `addEventListener` / `onclick`                     | `(click)="..."`                                              |
| `abrirPaginaMenuRpg('loja')`                       | rotas: `/`, `/eras`, `/cartas`, `/loja`, `/baus` (`app.routes.ts`) |
| modais criados com `document.createElement`        | `menu/ui/carta-modal`, `abertura-bau`, `modal-troca`          |

## CSS
Por enquanto o CSS do menu foi copiado inteiro para `src/styles.css` (global), para a tela ficar idêntica ao original
(conferi por comparação de imagem com o menu original: 0% de pixels diferentes em todas as telas, inclusive na loja nova). Um bom exercício depois é mover
cada bloco para o `.css` do componente dele.

## Próximas fases (sugestão)
2. **Estado da partida**: `PartidaService` com mãos, campo, turnos, dado e vida/dano como signals (substitui os ~100 `let` globais do `main.js`).
3. **Arena na tela**: componentes `Campo`, `Mao`, `CartaBatalha` e o ataque/dano.
4. **Habilidades**, uma carta por vez (padrão "estratégia": cada carta registra sua passiva/especial).
5. **Bot** e **modo ondas**. Aí a pasta `public/legacy` e a ponte são apagadas.

## Como rodar
```bash
npm install
npm start        # http://localhost:4200
```
