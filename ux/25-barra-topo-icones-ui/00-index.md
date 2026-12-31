# 25 · Barra de topo — ícones (engrenagem real, sol/lua, `?`), botão de topo e «< Mesa» — índice da pirâmide

- **Card:** IB2 · UI da barra de topo (ícones SVG, botões de topo com até 3 botões, tema global, «< Mesa» nas configurações), 2 temas, 360×800 e 1280×720 · **Data:** 2026-12-31.
- **Cadeia:** IB1 (UX: `ux\24-barra-topo-icones\`) → **IB2 (esta UI)** → IB3 (artefatos + `ux\04…08`) → IB4 (implementação em `app\web\`) → IB5 (debug/varredura de rolagem).
- **Escopo:** forma visual dos 5 ícones do topo (`#i-engrenagem` refeito, `#i-sol`/`#i-lua` refeitos, `#i-ajuda` ajustado, `#i-seta-esquerda` mantido), do botão de topo C66 (44×44, glifo 24, estados), da barra C67 (campanha, 3 botões), das barras C70 (pública/conta, tema) e do «< Mesa» C69; amostras 1:1 standalone, catálogo offline, prints e medições; handoff IB3/IB4. **Fora:** implementação em `app\web`, alterar `ux\04…08`, rolagem (IB5), copy/taxonomia (IB1).
- **Fronteira:** só `ux\25-barra-topo-icones-ui\`. `ux\04…08`, `ux\24`, `app\web`, `decisoes` não foram alterados. Original `C:\Users\jonna\Documents\mestral-rpg-app\` não lido (e `web\` do original é proibido). Sem `kanban_create`.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Componentes novos:** `C66…C70` (continuação de C1–C65 do DS/`ux\22`): C66 botão de topo só-ícone, C67 barra de topo da campanha, C68 jogo de ícones do topo, C69 «< Mesa» (reuso de `.voltar-link`), C70 barra pública/conta com o tema.
- **Telas/estados:** `TB-01…TB-10` (os mesmos de IB1; amostras em `telas\*.html`).
- **Decisões de forma:** `D-IB2-01…13`; divergências/registros: `DIV-01…05`.
- **Evidência:** `[V]` = medido no browser neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada; `[NV]` = não verificado.

## Estrutura

```
ux\25-barra-topo-icones-ui\
├── 00-index.md                                   ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                       ← L1: veredito, números, decisões, o que muda p/ IB3/IB4
├── 02-analysis\                                  ← L2: por dimensão
│   ├── 01-icones-catalogo.md                     ← C68: os 5 símbolos, construção, máscara (furo/radiais/IoU), fonte SVG, antes × depois
│   ├── 02-botao-e-barra-topo.md                  ← C66/C67/C70: anatomia, 5 estados (+ desabilitado inexistente) + contraste, geometria 360/1280, aria/title, matriz TB
│   ├── 03-mesa-voltar-e-telas.md                 ← C69 «< Mesa», posição acima das sub-abas sticky, telas TB-01…TB-10, sync do tema
│   ├── 04-tokens-novos.md                        ← 3 tokens novos + reuso + pares medidos
│   ├── 05-contraste-alvos-medicoes.md            ← o que foi medido (AA, alvos, overflow, foco, faixa sticky, tema) e o que não
│   ├── 06-decisoes-e-divergencias.md             ← D-IB2-01…13, DIV-01…05, spec usada (IB1 corrigida 24d785d), riscos
│   └── 07-handoff-ib3-ib4.md                     ← handoff curto: o que IB3 copia, o que IB4 implementa (arquivo:linha + markup)
├── 03-dossiers\                                  ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── medicoes-barra-topo-ui.md                 ← saída comentada do medir.mjs
│   ├── prints\medicoes.json                      ← números brutos (resumo, ícones, IoU, pares, 36 quadros)
│   ├── prints\*.png                              ← 40 prints 1:1 (36 telas × viewport × tema + 2 do catálogo + 2 do hover do «← Campanhas»)
│   ├── gerar_icones.py                           ← gerador dos caminhos SVG (determinístico)
│   ├── gerar_catalogo.py                         ← gerador (CSS combinado + telas + catálogo; embute as medições)
│   ├── medir.mjs                                 ← medição/exportação Playwright/Chromium
│   └── sprite-topo.svg                           ← os 5 `<symbol>` prontos p/ copiar
├── css\
│   ├── barra-topo-ui.css                         ← FONTE ÚNICA do pacote (ds.css + app.css + auth.css + delta) — só catálogo/telas
│   └── extensoes-topo.css                        ← delta ENTREGÁVEL (3 tokens + C66/C67/C69/C70 + scroll-margin do h1; `--esp-topo: var(--esp-2)`)
├── index.html                                    ← catálogo offline (§1 direção · §2 C68 · §3 C66 · §4 C67/C70 · §5 telas · §6 tokens · §7 medições · §8 handoff)
└── telas\                                        ← 9 amostras 1:1 standalone (?tema=claro|escuro; botão de tema vivo)
    ├── mesa.html                                 ← TB-01
    ├── ajuda.html                                ← TB-02
    ├── membros-mestre.html                       ← TB-03
    ├── membros-jogador.html                      ← TB-04
    ├── convites.html                             ← TB-05
    ├── ajustes.html                              ← TB-06
    ├── sua-conta.html                            ← TB-07 (AuthShell)
    ├── minhas-campanhas.html                     ← TB-08 (PublicShell)
    └── campanha-carregando.html                  ← TB-10
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\06-decisoes-e-divergencias.md` |
| IB3 (artefatos + `ux\04…08`) | `02-analysis\07-handoff-ib3-ib4.md` §1 · `01-icones-catalogo.md` | `02-botao-e-barra-topo.md` · `03-mesa-voltar-e-telas.md` · `04-tokens-novos.md` |
| IB4 (implementação `app\web`) | `02-analysis\07-handoff-ib3-ib4.md` §2 · `css\extensoes-topo.css` | `03-dossiers\sprite-topo.svg` · `02-botao-e-barra-topo.md` §1–2 · `03-mesa…` §1 |
| Quem audita AA/alvos | `02-analysis\05-contraste-alvos-medicoes.md` | `03-dossiers\prints\medicoes.json` · `03-dossiers\medicoes-barra-topo-ui.md` |
| Quem abre o catálogo | `index.html` | `telas\*.html` · `03-dossiers\prints\*.png` |

## Proveniência e limites

- **Base lida (somente leitura):** `ux\24-barra-topo-icones\` (IB1 corrigido pelo FIX-IB1 `24d785d`: `00-index`, `01-summary`, `02-analysis\02,03,04,06,07,08`), `ux\23-revisoes\R14-IB1-topo-icones.md` e `R14b-IB1-fix.md` (APROVADO em `9305ae8`), `ux\05-design-system\` (`index.html`), `ux\22-conta-membros-ui\` (padrão de pacote: `00-index`, `01-componentes`, `04-contraste`, `telas\membros-mestre.html`), `app\web\index.html` (sprite 45–81), `app\web\src\components\Shells.jsx` (`BotaoTema` 16–30, `PublicShell` 32–50, `CampaignShell` 186–220, `VoltarLink` 239–245), `components\ui.jsx` (`Icon` 4–9, `Link` 12–22, `SubAbas` 146–180), `components\auth.jsx` (`AuthShell` 8–49), `screens\Ajuda.jsx` (40–60), `screens\Campanha.jsx` (205–235), `App.jsx` (170–186), `styles\ds.css` (tokens, `.ms-btn` 349–385, `.ms-tema` 1010–1034, `.ms-subabas` 511–519, `.ms-dock` 524–551), `styles\app.css` (`.app-cab` 47–58, `.app-subabas` 72, `@media` 78–81, `.voltar-link` 157, `.app-barra`/`.pub-tema` 469), `styles\auth.css` (`.ms-auth-topo` 35–43, `.ms-btn-link` 135–143).
- **Medido:** Chromium headless via Playwright (de `app\e2e\node_modules`), 36 quadros + métricas de máscara dos ícones + toque funcional do tema e do segmented (`03-dossiers\prints\medicoes.json`).
- **Spec usada:** IB1 **corrigido** — commit `24d785d` («docs(ux): ajustes da revisao R14 (IB1)»), re-review `R14b` **APROVADO** em `9305ae8` (REV16-01…06 fechados): Ajuda vinda das configurações → texto «Mesa» + **destino `/c/:id/mesa`**; `aria-current` por **`pathname`** (nunca pela prop `aba`); «< Mesa» **não sticky** acima das sub-abas sticky e `scroll-margin-top` do `h1` medido no IB2; `title` do tema em **literal única** (`Shells.jsx:25`).
- **Não lido (proibido):** `web\` do original; `docs\plano\`; `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\24`, `app\web` (há trabalho de outro card em `app\web\src\styles\auth.css` e `app\e2e\tests\` no working tree — não foi tocado), `decisoes\`, `docs\`, `evidencia\`.
- **O que o IB2 não decide:** taxonomia/ordem/rótulos/comportamento do tema (IB1); rolagem e `auth.css` (IB1 `03-rolagem` / IB5); testes de acessibilidade com AT real e MED-5S (`[NV]`). (`scroll-margin-top` do `h1` é medido e entregue por este pacote — REV16-03.)
- **Ferramentas/reprodutibilidade:** `python3 ux/25-barra-topo-icones-ui/03-dossiers/gerar_icones.py` → `python3 …/gerar_catalogo.py` → `node …/medir.mjs` → `python3 …/gerar_catalogo.py` (2º passe embute as medições no catálogo).
- **Contagem de referência:** 5 componentes (`C66…C70`), 9 telas, 40 prints, 36 quadros medidos, 3 tokens, 13 decisões de forma, 5 registros de divergência, 0 falhas de contraste / alvo / overflow / `getBBox` / hover.
- **Ajustes da revisão R15 (FIX-IB2, 2026-12-31):** `REV17-01…07` corrigidos — sprite extra dentro do `<svg>` (13 `<symbol>`, ícones das abas/dock/marca em todas as 9 telas) + asserção `getBBox().width > 0` em `medir.mjs`; handoff IB4 com as linhas certas de `app\web\index.html` (`:62,:63,:69,:70`); hover do `← Campanhas` com `.app-cab .app-cab__voltar:hover` (fundo muda, medido e em print); contraste de pressionado **11,21 / 12,54**; «5 estados + desabilitado inexistente»; `--esp-topo: var(--esp-2)` e geometria da barra registrada como fixa; frases do sol (r 7,1→9,6) e do piso de 20 px (furo + 4 cardeais + 4 pontas). Detalhe: `evidencia\pos-fase-b\fixib2-r15.md`.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\01-summary\resumo-ui.md
 -> L1: veredito, números, decisões de forma e o que muda para IB3/IB4

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\01-icones-catalogo.md
 -> C68: os 5 símbolos, construção, máscara (furo/radiais/IoU), fonte SVG literal, antes × depois

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\02-botao-e-barra-topo.md
 -> C66/C67/C70: anatomia, estados, contraste, geometria 360/1280, aria/title, matriz tela × controles

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\03-mesa-voltar-e-telas.md
 -> C69 «< Mesa» (posição, peso, alvo, foco, não sticky), telas TB-01…TB-10 e sincronização do tema

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\04-tokens-novos.md
 -> 3 tokens novos, reuso e pares de contraste medidos

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\05-contraste-alvos-medicoes.md
 -> o que foi medido (AA, alvos, overflow, foco, tema) e o que ficou [NV]

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\06-decisoes-e-divergencias.md
 -> D-IB2-01…13, DIV-01…05, spec usada (IB1 corrigida 24d785d), riscos e o que o IB2 não decidiu

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\07-handoff-ib3-ib4.md
 -> handoff curto IB3/IB4 com arquivo:linha, markup e mapeamento TO → evidência

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\medicoes-barra-topo-ui.md
 -> saída comentada das medições

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json
 -> números brutos (resumo, icones, iou, pares, 36 quadros)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\gerar_icones.py
 -> gerador dos caminhos SVG (engrenagem por parâmetros: dentes, raios, furo)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\gerar_catalogo.py
 -> gerador do CSS combinado, das 9 telas e do catálogo (2º passe embute medições)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\medir.mjs
 -> script Playwright que mede os 36 quadros, os ícones e exporta os prints

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg
 -> os 5 <symbol> prontos para app\web\index.html

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css
 -> delta entregável (3 tokens + C66/C67/C69/C70 + scroll-margin do h1)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\index.html
 -> catálogo offline 1:1 (iframes 360/1280 × 2 temas, medições embutidas)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\telas\
 -> 9 amostras standalone (mesa, ajuda, membros-mestre, membros-jogador, convites, ajustes, sua-conta, minhas-campanhas, campanha-carregando)
```
