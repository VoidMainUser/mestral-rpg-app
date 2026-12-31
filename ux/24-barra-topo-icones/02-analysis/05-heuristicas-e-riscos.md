# 05 · Heurísticas de Nielsen e riscos — barra de topo, tema, «< Mesa» e rolagem

> **Pergunta desta dimensão:** o que as 10 heurísticas dizem do estado atual e do desenho proposto, e o que pode dar errado?
> **Base:** `01-inventario-topo-por-tela.md` (fatos `[V]`/`[M]`), `02-taxonomia-e-barra-padrao.md` (contrato), `03-rolagem-documento-de-referencia.md`. Severidade: **S3** = bloqueia/enganoso, **S2** = atrito relevante, **S1** = polimento.

## 1 · As 10 heurísticas — antes × depois

| # | Heurística | Estado atual (`app\web`) | Depois (contrato) |
|---|---|---|---|
| **H1** | **Visibilidade do estado do sistema** | O tema só é visível/acionável fora do shell da campanha (`Shells.jsx:43`, `auth.jsx:24`); na campanha, nenhum indicador de tema. `?`/`⚙` não marcam o destino atual (`aria-current` ausente). Papel «Jogador» aparece para o mestre enquanto carrega (`Shells.jsx:190`, `CampaignContext.jsx:55–60`) — estado **errado**, não só ausente. | Tema sempre no topo (ícone = estado atual); `aria-current="page"` em `?` (Ajuda) e `⚙` (configurações); papel só quando conhecido; banner de estado preservado. **S3 no antes → 0 no depois.** |
| **H2** | **Correspondência com o mundo real** | `#i-engrenagem` é um círculo com 8 raios — lê-se «sol» (`index.html:63`, print `[M]`); o `?` ao lado pode ser lido como «troca de tema» pelo contexto (não há sol/lua na tela). «Campanha» como nome do `⚙` é a seção, não «configurações». | Engrenagem com dentes = configurações; sol/lua = tema; `?` = Ajuda; `aria-label="Configurações da campanha"`. **S3 no antes → 0.** |
| **H3** | **Controle e liberdade do usuário** | Sem «< Mesa» em Membros/Convites/Ajustes (`Campanha.jsx`); a saída é o dock (celular) ou a aba Mesa (desktop) — funciona, mas não segue o padrão da Ajuda (`Ajuda.jsx:48`) e o `← Campanhas` leva para **fora** da campanha, não para a mesa. Em `/conta`, o último bloco é inalcançável (rolagem presa) — o usuário não consegue nem chegar a «Excluir minha conta»/rodapé. | «< Mesa» em todas as configurações, acima das sub-abas (mestre e jogador), mesmo padrão de `VoltarLink`; rolagem restaurada em `/conta` e nas telas AuthShell (TO-17, TO-25). **S3 (rolagem) e S2 (voltar) → 0.** |
| **H4** | **Consistência e padrões** | Tema existe em dois shells e falta no terceiro; duas formas de trocar tema (botão sol/lua em `Shells.jsx:16–30` vs segmented em `Ajuda.jsx:56–59`) sem sincronia; `VoltarLink` só na Ajuda. | 3 botões no shell da campanha na ordem tema → Ajuda → ⚙; tema em **todo** shell; dois controles do tema **sincronizados**; «< Mesa» segue a anatomia do `VoltarLink`; rótulos padronizados. **S2 → 0.** |
| **H5** | **Reconhecimento em vez de memória** | Ícones só, sem `title`; `⚙` ambíguo com sol; o dono precisou **descobrir** que o `?` não era tema. | Glifos distinguíveis em 20 px (TO-01/02); nomes acessíveis claros; `aria-current` marca onde você está. **S3 → 0 (a validar com 5 pessoas; dono: prints 1:1 do IB2, rodada MED-5S do IB6 — ou antes do aceite do IB4; `[NV]` até lá).** |
| **H6** | **Prevenção de erros** | Trocar tema é sem risco (local), mas a confusão leva a pessoa a abrir a tela errada (Ajuda achando que é tema; configurações achando que é sol). | Ícones/rótulos inequívocos; nada de ação destrutiva no topo (tema/ajuda/⚙ não destroem); «< Mesa» é saída segura, não ação destrutiva. **S2 → 0.** |
| **H7** | **Flexibilidade e eficiência** | Tema = 2+ toques (abrir Ajuda → rolar até Aparência ou usar segmented) dentro da campanha; 1 toque em «Sua conta». | Tema = 1 toque em qualquer tela, mestre ou jogador; atalho de volta à mesa em 1 toque nas configurações; o segmented continua para quem já está na Ajuda. **S2 → 0.** |
| **H8** | **Estética e minimalismo** | O topo já sustenta 2 botões + voltar; adicionar 3 sem critério apertaria o título em 360. | No máximo **3** botões pequenos à direita + `←` à esquerda; nada de 6ª aba nem novo menu; massa visual contida (15–20% do header em 360 — medir no IB2). **Sem piora; ganho de clareza.** |
| **H9** | **Recuperar-se de erros** | Rolagem «quebrada» não dá erro nem dica: o conteúdo simplesmente não aparece (`/conta`). O usuário não sabe se é bug ou se o bloco não existe. | Rolagem consistente (um scroller por tela, MED-SCROLL); se algo falhar ao carregar a campanha, o cabeçalho continua e o `⚙` leva à tela com erro próprio; `aria-current` evita se perder em telas de segundo nível. **S3 → 0.** |
| **H10** | **Ajuda e documentação** | `?` sempre visível no shell da campanha; mas o próprio `?` foi confundido com o tema porque o tema não estava lá. | `?` permanece visível em todo o shell; o tema ganha o próprio botão; a Ajuda continua com «Este dispositivo → Aparência» e a nota de contexto (ADR-0009). A Ajuda explica o que cada botão faz? — o bloco «Como usar» pode citar os 3 botões do topo (delta opcional do IB3). **S2 → 0.** |

## 2 · Riscos e mitigação (o que testar antes de declarar pronto)

| # | Risco | Por que importa | Mitigação / critério |
|---|---|---|---|
| **R-01** | O novo ícone de engrenagem continuar parecendo sol (ou virar «flor»/«roda») | É o defeito original; o dono precisa reconhecer sem legenda | Redesenho com dentes e furo central, sem raios; teste lado a lado com `#i-sol` em 20 e 24 px, 2 temas, **5 pessoas** ≥ 4/5 (TO-01/TO-02). **Dono:** o IB2 entrega prints 1:1 lado a lado (`ux\25`); a rodada com 5 pessoas é do **IB6** (ou antes do aceite do IB4); até ocorrer, TO-02 fica `[NV]` no relatório — nunca aprovado por inspeção (REV16-05). |
| **R-02** | 4 alvos de 44 px + título em 360 estourar ou apertar demais o nome da campanha | Header de 360 é o caso real do dono | Medir LARGURA disponível no IB2 (≥ 96–144 px para o título), truncar com `…`; MED-ALVO e MED-360 com nome de 80 chars (TO-10). Se faltar espaço, não encolher alvo: reduzir gap do header (6→4) ou empilhar papel/título como hoje, nunca esconder botão. |
| **R-03** | Duas fontes de estado do tema (topo e Ajuda) divergirem | Na Ajuda os dois coexistem; bug visível e contraditório | Estado compartilhado (evento/subscribe em `theme.js` ou contexto); TO-14 testa as duas direções (topo→Ajuda e Ajuda→topo). Sem `useState` local independente. |
| **R-04** | Acessibilidade: leitor de tela ouvir «Campanha, link» e o usuário achar que é o nome da mesa; ou ouvir «Tema» sem ação | O nome acessível é a única informação do botão só-ícone | `aria-label` por ação e por destino (tabela `04` §3.1); TO-22 na árvore de acessibilidade; NVDA/VoiceOver/TalkBack reais `[NV]` até alguém testar (TO-24). |
| **R-05** | `aria-pressed` no botão único + nome mutável = leitura confusa | Bug clássico de toggle | **Não** usar `aria-pressed` no botão único (DT-03); o segmented mantém `aria-pressed` (ADR-0009). TO-15/TO-22. |
| **R-06** | Correção de rolagem quebrar a Mesa ou criar rolagem dupla | Mesa é o coração do app e tem scroller próprio (feed) | R-05/R-03: não tocar em `.mesa-corpo`/`.mesa-feed` (`app.css:91,102`); corrigir só o `AuthShell` (`auth.css:34,44`); varredura do IB5 em todas as rotas (TO-25…TO-29). |
| **R-07** | Sticky das sub-abas (`app.css:72`, desktop `top:-20px` em `:86`) cobrir o `h1` ao rolar/ao receber foco | O «< Mesa» fica acima das sub-abas e rola para fora; ao tabular até o `h1` com a tela rolada o foco pode ficar sob a faixa | **Esperado:** «< Mesa» **não** é sticky (rola para fora); sub-abas fixam no topo do scroller; `scroll-margin-top` no `h1`/alvos ≥ altura **visível** da faixa sticky em cada viewport (medir; não presumir 0); testar com Tab até o `h1` após trocar de sub-aba rolada, em 360 e 1280 — alvo ≥ 44 e foco visível nos 2 temas (TO-18/TO-27; REV16-03). |
| **R-08** | Reset de rolagem (R-06) não existir e a aba abrir «no meio» (ex.: Membros rolada → Mesa) | Parece bug e esconde o topo da tela | Implementar reset do scroller na troca de rota (`App.jsx:162–165` hoje só zera `window`/feed); TO-28. |
| **R-09** | `aria-current="page"` num link que aponta para a própria página ser lido como erro/desabilitado — ou marcado no botão errado | Semântica: é o correto, mas o visual precisa indicar «atual» e o clique continua válido; derivar de `aba` marcaria o `⚙` na Ajuda (`aba={origem}` pode ser `campanha`, `Ajuda.jsx:47`) | Não usar `aria-disabled`/`disabled`; realce visual além de cor (barra/peso) — IB2; derivar o `aria-current` do **`pathname`** (`rotaAtualPath()`, `router.js:111–113`), nunca da prop `aba`; TO-09/TO-23/TO-24 (REV16-02). |
| **R-10** | Regressão em testes/roteiros que buscam `aria-label="Campanha"` ou o header com 2 botões | `ux\08` e testes de UI podem depender do nome antigo | Buscar `aria-label="Campanha"` e `aria-label="Ajuda"` no repo de testes no IB4; atualizar asserções; o IB3 emenda AC-013/AC-024; TO-31/TO-33. |
| **R-11** | A superação do ADR-0009 §5 não ser registrada e alguém «corrigir de volta» (tirar o tema do cabeçalho) | Conflito documental | Registrado no `00-index` (Proveniência) e no delta (`07` §1/§5): ADR-0009 §5 e AC-024 perdem a cláusula «sem botão no cabeçalho»; o segmented permanece. |
| **R-12** | iOS/Safari: `100dvh` + scroller interno + `overscroll-behavior` não se comportarem como no Chromium | O dono testa no **celular** (provável iOS/Android) | IB5 registra aparelho/navegador real ou marca `[NV]` (TO-30); não aprovar por inspeção de CSS. |
| **R-13** | `meta[name=theme-color]`/flash de tema ao navegar entre shells | Percepção de «tema trocando sozinho» | `theme.js` já aplica antes do paint; o botão do topo usa o mesmo `definirTema`; TO-13 (F5 nos 2 temas). |
| **R-14** | `voltar` da Ajuda com texto «Mesa» e destino `/c/:id/campanha` (`Ajuda.jsx:21` × `:48`, origem `campanha` gravada por `App.jsx:178–180`) | Link mente para onde vai e leva a Membros em vez da Mesa | Normalizar a **origem**, não só o rótulo: `origem='campanha'` → texto «Mesa», `to=/c/:id/mesa`, `aria-label="Voltar para a Mesa"`; TO-19 exige conferir o `href` antes de acionar (REV16-01). |

## 3 · O que se evita deliberadamente (cortes registrados)

- **Não** transformar o tema em ajuste de campanha (Ajustes) nem em dado de conta/servidor — é do aparelho (ADR-0009).
- **Não** criar 6ª aba, menu «⋯» ou dropdown para tema/ajuda/⚙ — o dono autorizou até 3 botões pequenos; nada além.
- **Não** colocar rótulo visível «Tema»/«Ajuda»/«Configurações» no topo em 360 — só ícone + `aria-label`; o IB2 pode avaliar tooltip nativo (`title`) sem depender dele.
- **Não** usar `?` como atalho para o tema nem o sol/lua como «aparência da campanha».
- **Não** redesenhar a Mesa, o compositor, o dock ou as abas; a única mudança de layout fora do topo é a **rolagem do AuthShell** (e o «< Mesa» no conteúdo das configurações).
- **Não** alterar o segmented da Ajuda para um botão único: os dois controles coexistem e sincronizam.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Evidência das heurísticas H1–H10 no código atual

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> Contrato que fecha as lacunas (tema, barra, «< Mesa»)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Detalhe da causa/ correção que fecha H3/H9

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> Critérios que provam a mitigação de cada risco
```
