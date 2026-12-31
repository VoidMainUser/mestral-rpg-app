# 24 · Barra de topo (engrenagem × sol/lua, tema global, «< Mesa» nas configurações) e rolagem — índice da pirâmide

- **Card:** IB1 · UX dos ícones/botões do topo, do tema claro/escuro em todo o app, do «< Mesa» acima das abas de configurações da campanha e da referência de rolagem em telas longas · **Data:** 2026-12-31
- **Cadeia:** IB1 (este) → IB2 (UI: `ux\25-barra-topo-icones-ui\`) → IB3 (artefatos + `ux\04…08`) → IB4 (implementação em `app\web\`) → IB5 (debug/varredura de rolagem em `app\web\`).
- **Escopo:** (A) inventário do topo atual por tela, com `arquivo:linha`, do que existe hoje (`⚙`, `?`, tema, `< Mesa`, abas); (B) decisão de UX da taxonomia de ícones e da barra de topo padrão (até 3 botões: tema, ajuda, ⚙ quando aplicável), por tela e por papel (mestre × jogador); (C) regra do «< Mesa» nas configurações da campanha; (D) documento de referência de rolagem em telas longas (hipótese medida + padrão esperado + critério de aceite); (E) fluxos, estados, copy PT-BR, acessibilidade e critérios **`TO-01…TO-33`**; (F) deltas explícitos para `ux\03`, `ux\04…08` e `app\web`; handoff para IB2, IB3, IB4 e IB5. **Fora:** implementação, CSS/UI visual (paleta, tipografia, sombras, SVG final são do UI Designer), alterar `ux\04…08`, `ux\13…22`, `decisoes\` ou `app\web\`.
- **Fronteira:** só `ux\24-barra-topo-icones\`. Nada fora desta pasta foi alterado. Sem `kanban_create`. Original `C:\Users\jonna\Documents\mestral-rpg-app` não lido (e `web\` do original é proibido).
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Telas/estados cobertos:** `TB-01…TB-10` (TB = topo/barra).
- **Fluxos:** `F-01…F-08`.
- **Critérios de aceite UX:** `TO-01…TO-33` (prefixo pedido pelo card).
- **Decisões tomadas nesta análise:** `DT-01…DT-07` (não são decisões abertas: o card do dono já autoriza; ficam registradas para o IB2/IB3/IB4).
- **Evidência:** `[V]` = fato lido no código/doc deste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[M]` = medido em navegador real via sonda (ver `03-dossiers\02-sonda-rolagem-medicoes.md`); `[D]` = decisão de design desta análise (IB1); `[NV]` = não verificado (registrado, nunca aprovado por inspeção).

## Estrutura

```
ux\24-barra-topo-icones\
├── 00-index.md                                        ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ux.md                            ← L1: veredito, fricções confirmadas, decisões DT-01…DT-07 (1 tela)
├── 02-analysis\                                       ← L2: por dimensão (comece pela sua pergunta)
│   ├── 01-inventario-topo-por-tela.md                 ← o que existe hoje: cada ícone/botão por tela, arquivo:linha, por que ⚙ parece sol, onde está / falta o tema, onde falta «< Mesa», o que a rolagem faz hoje
│   ├── 02-taxonomia-e-barra-padrao.md                 ← taxonomia dos ícones, barra padrão (até 3 botões), matriz tela × papel, regra do «< Mesa», tema (ícone/aria/sync), estados do cabeçalho
│   ├── 03-rolagem-documento-de-referencia.md          ← referência de rolagem (modelo, regras R-01…R-08, correção esperada por shell, critério, MED-SCROLL)
│   ├── 04-fluxos-estados-copy-acessibilidade.md       ← F-01…F-08, estados, copy PT-BR literal, foco/Tab/aria, reduced-motion
│   ├── 05-heuristicas-e-riscos.md                     ← 10 heurísticas de Nielsen (antes × depois), riscos e mitigação
│   ├── 06-criterios-aceite-to.md                      ← TO-01…TO-33 testáveis (método, esperado, P0/P1) + rastreabilidade
│   ├── 07-deltas-ux03-04-08-app-web.md                ← deltas explícitos: ux\03, ux\04…08, ux\19…22, app\web (por arquivo:linha), decisoes, ux\25
│   └── 08-handoff-ui-artefatos-implementacao.md       ← handoff curto: IB2 (UI), IB3 (artefatos), IB4 (implementação), IB5 (debug de rolagem)
└── 03-dossiers\                                       ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                             ← tudo que foi lido, com `arquivo:linha`, e o que NÃO foi lido
    ├── 02-sonda-rolagem-medicoes.md                   ← sonda de rolagem: método, medições antes/depois (360 e 1280), limites
    ├── 03-sprite-e-codigo-bruto.md                    ← trechos literais: sprite SVG, cabeçalho, BotaoTema, AuthShell, CSS de altura/overflow
    ├── sonda-scroll.html                              ← sonda HTML usada nas medições (cópia; CSS real por file://)
    └── icones-topo-atuais-2x.png                      ← print 2x dos 4 ícones atuais (engrenagem × sol lado a lado)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\02-taxonomia-e-barra-padrao.md` §1–2 · `03-rolagem…` §1 |
| IB2 (UI Designer) | `02-taxonomia-e-barra-padrao.md` · `04-fluxos…` §3–4 | `03-dossiers\icones-topo-atuais-2x.png` · `01-inventario…` §2 |
| IB3 (artefatos + `ux\08`) | `07-deltas-ux03-04-08-app-web.md` · `06-criterios-aceite-to.md` | `04-fluxos…` §3 · `02-analysis\02…` §2 |
| IB4 (implementação) | `07-deltas…` §5 · `02-taxonomia…` §4 | `03-rolagem…` · `06-criterios…` |
| IB5 (debug de rolagem) | **`03-rolagem-documento-de-referencia.md`** | `03-dossiers\02-sonda-rolagem-medicoes.md` · `03-dossiers\sonda-scroll.html` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `app\web\index.html` (sprite `#i-…`, linhas 45–81), `app\web\src\components\Shells.jsx` (BotaoTema 16–30, PublicShell 32–50, ABAS 52–58, CampaignShell 186–220, VoltarLink 239–245), `components\ui.jsx` (Icon 4–9, Link 12–22, SubAbas 146–180), `components\auth.jsx` (AuthShell 8–49), `screens\Ajuda.jsx`, `screens\Campanha.jsx` (SubCampanha 35–44; usos em 209–226, 537–541, 685–693, 740–741), `screens\Conta.jsx` (AuthShell em 73, 243…), `screens\Publicas.jsx` (Campanhas 403–606, `direita` 480–484, PublicShell 576), `screens\Auth.jsx`, `screens\Landing.jsx`, `screens\Legais.jsx`, `App.jsx` (títulos/scroll 162–181; TelaCampanha 71–114), `router.js` (rotas 7–28; guarda `rotaGm` 165–178), `theme.js` (1–34), `context\CampaignContext.jsx` (papel/gm 40–60), `styles\app.css` (corpo/#app 6–15; `.app` 33; `.pub-corpo` 42; `.app-cab` 47–58; `.app-corpo` 64–67; `.mesa-corpo` 91), `styles\auth.css` (`.ms-auth` 34; `.ms-auth-topo` 35–43; `.ms-auth__principal` 44), `styles\ds.css` (`html[data-tema]` 141/203–205; `.ms-subabas` 511–519; `.ms-tema` 1010–1034); `ux\03-arquitetura-informacao.md` (§2.2, §3.6, §6.4, §9.1, §9.2), `ux\08-criterios-aceite.md` (AC-001…AC-034 e §3.15–3.16), `decisoes\ADR-0009-tema-claro.md`, `decisoes\ADR-0001-abas.md` (item 3 com emenda DM-02), `ux\21-conta-membros\` (deltas de M1), `ux\22-conta-membros-ui\` (índice), `app\docs\fase-b\auth-v2\arquitetura-auth.md` (DM-02), `evidencia\pos-fase-b\cf-dec.md`.
- **Medido:** sonda de rolagem (`03-dossiers\02-sonda-rolagem-medicoes.md`) e print dos ícones atuais (`03-dossiers\icones-topo-atuais-2x.png`). A sonda usa o **CSS real** de `app\web\src\styles\` e o DOM exato do `AuthShell`; **não** é o app rodando com backend — a confirmação em `/conta` de verdade é do IB5.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`; designs anteriores; `docs\plano\`; `docs\investigacao\`.
- **Não alterado:** `ux\03`, `ux\04…08`, `ux\13…22`, `decisoes\`, `app\`, `docs\`, `evidencia\`.
- **O que o IB1 não decide:** forma visual final (paleta, traço, tamanho de ícone em px, sombra, foco visual) — do IB2; nomes exatos de classes/tokens novos — do IB2/IB4; causa raiz definitiva e varredura de rolagem de todas as rotas — do IB5.
- **Decisões que o card do dono já autoriza (não reabertas):** troca de tema (sol/lua) em todo o app; engrenagem como ícone de engrenagem de verdade; até 3 botões pequenos no topo (tema, ajuda/informações, ⚙); «< Mesa» nas configurações da campanha; refletir em wireframes, mockups e protótipo. Também valem: `⚙` visível ao jogador abrindo só Membros (DM-02, confirmada), 2 temas com escuro padrão (ADR-0009), alvos ≥ 44 px, AA, 360×800 e 1280×720, `aria-label` em botão só-ícone, sem hover-only, `prefers-reduced-motion`.
- **Superação registrada (fora desta fronteira editar):** `ADR-0009` §5 e `ux\03` §6.4 diziam «o controle de tema vive só em Ajuda e **não** há botão de tema no cabeçalho»; `ux\08` **AC-024** repetia «nenhum botão de tema no cabeçalho». O pedido do dono de 31/12/2026 supera essa cláusula: o tema passa a ter botão em todos os cabeçalhos **e** o segmented de Ajuda permanece. Emenda sugerida em `07-deltas…` §1 e §5 (ADR-0009/ADR-0001/`ux\21` não são editados por este card).
- **Ajustes da revisão R14 (FIX-IB1, 2026-12-31):** aplicados os 6 achados `REV16-01…06` de `ux\23-revisoes\R14-IB1-topo-icones.md` (commit `6181950`): (01) voltar da Ajuda vinda das configurações normaliza **destino** `/c/:id/mesa` (não só o rótulo) — DT-04/F-06/TO-19/delta §7.4; (02) `aria-current` pelo **pathname**, nunca pela prop `aba` — §2.5/delta §7.2; (03) «< Mesa» **não** sticky × sub-abas sticky com `scroll-margin-top` no `h1` — §3/TO-18/R-07; (04) `title` do tema em literal única (`Shells.jsx:25`) — TO-15; (05) TO-02/MED-5S com dono (prints 1:1 no IB2; rodada no IB6/antes do aceite do IB4; `[NV]` até lá); (06) TO-27 inclui `/conta` explicitamente (skip-link → `#conteudo`, `h1` com foco visível dentro de `.ms-auth__principal`). Evidência: `evidencia\pos-fase-b\fixib1-r14.md`.
- **Contagem de referência:** 10 telas/estados (`TB-01…TB-10`), 8 fluxos (`F-01…F-08`), 33 critérios (`TO-01…TO-33`), 7 decisões tomadas (`DT-01…DT-07`), 0 decisões abertas bloqueantes.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\01-summary\resumo-ux.md
 -> L1: veredito direto, fricções confirmadas e decisões DT-01…DT-07 (1 tela)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> inventário do topo hoje, arquivo:linha, por que a engrenagem parece sol, tema por shell, ausência de «< Mesa»

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> taxonomia de ícones, barra padrão, matriz tela × papel, regra do «< Mesa», contrato do tema e estados do cabeçalho

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> referência de rolagem: modelo, regras, causa medida, correção esperada, MED-SCROLL

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\04-fluxos-estados-copy-acessibilidade.md
 -> fluxos F-01…F-08, estados, copy PT-BR literal, teclado/foco/aria

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\05-heuristicas-e-riscos.md
 -> heurísticas de Nielsen antes × depois, riscos e mitigação

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-01…TO-33 (P0/P1, método, esperado) e rastreabilidade tela × fluxo

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md
 -> deltas explícitos para ux\03, ux\04…08, ux\19…22, app\web, decisoes e ux\25

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\08-handoff-ui-artefatos-implementacao.md
 -> handoff curto para IB2 (UI), IB3 (artefatos), IB4 (implementação) e IB5 (debug)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\01-fontes-lidas.md
 -> fontes lidas com arquivo:linha e o que não foi lido

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\02-sonda-rolagem-medicoes.md
 -> medições brutas da sonda de rolagem (antes/depois, 360 e 1280) e limites

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\03-sprite-e-codigo-bruto.md
 -> trechos literais do sprite, cabeçalho, BotaoTema, AuthShell e CSS de rolagem

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\sonda-scroll.html
 -> sonda HTML reproduzível (CSS real por file://)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\icones-topo-atuais-2x.png
 -> print 2× dos ícones atuais do sprite (engrenagem × sol lado a lado)
```
