# IB2 · UI da barra de topo — resumo (L1)

- **Card:** IB2 · **Data:** 2026-12-31 · **Pacote:** `ux\25-barra-topo-icones-ui\` · **Base:** `ux\24-barra-topo-icones\` (IB1 corrigido, `24d785d` / R14b `9305ae8`) + `ux\05-design-system\` («Vela e tinta»).
- **Em uma frase:** engrenagem de verdade (coroa de 8 dentes + furo), par de tema sol/lua cheio e distinto, `?` refinado, botão de topo único de 44×44 com glifo de 24 em ordem tema → Ajuda → ⚙, e «< Mesa» como primeiro item do conteúdo das configurações — medido em 9 telas × 360/1280 × 2 temas, sem falha de contraste, de alvo nem de overflow.

## 1 · Veredito

| Entregável | Situação |
|---|---|
| 5 símbolos do sprite (`#i-engrenagem` **refeito**, `#i-sol` e `#i-lua` **refeitos**, `#i-ajuda` ajustado, `#i-seta-esquerda` mantido) | prontos em `03-dossiers\sprite-topo.svg` e no catálogo `index.html` §2 |
| Botão de topo C66 (44×44, glifo 24, 5 estados + desabilitado inexistente, `aria-current` com barra) | `css\extensoes-topo.css` + catálogo §3 (`catalogo-estados-botao-topo.png`) |
| Barra C67 (campanha: 3 botões, gap 8) e C70 (pública/conta: tema) | catálogo §4 + `telas\*.html` |
| «< Mesa» C69 (`.voltar-link` reutilizado, 69×44, não sticky, acima das sub-abas) | `telas\membros-mestre.html`, `convites.html`, `ajustes.html`, `membros-jogador.html` |
| 3 tokens novos (`--icone-topo`, `--esp-topo: var(--esp-2)`, `--faixa-subabas-visivel`) + `scroll-margin-top` do `h1` = 53 px | `02-analysis\04-tokens-novos.md` |
| 9 telas 1:1 + catálogo + 40 prints + medições | `telas\`, `index.html`, `03-dossiers\prints\` (36 telas + 2 catálogo + 2 hover do «← Campanhas»), `medicoes.json` |
| Handoff IB3/IB4 | `02-analysis\07-handoff-ib3-ib4.md` |

## 2 · Números (todos `[V]`, Chromium headless 1:1)

- **36 quadros** (9 telas × 2 viewports × 2 temas) + **2 prints** do catálogo + **2 prints** do hover do «← Campanhas» = **40 prints**.
- **0** falhas de contraste de texto (menor **8,34:1**), **0** de ícone/borda (menor **5,33:1**), **0** de anel de foco (menor **5,22:1**).
- **0** alvos < 44 px; **0** quadros com rolagem horizontal; **8/8 px** de respiro entre os 3 botões do topo.
- Cabeçalho 56 px em 360 e 1280; em 360 o título fica com **140 px** e trunca com «…» («Crônicas do Vale» = 147 px); papel legível (8,85 / 9,77).
- Engrenagem: cobertura **44,1 %**, **furo central**, **18 radiais** (8 dentes) · sol: **25,0 %**, sem furo, **16 radiais** (8 raios) · IoU **0,432** em 24 px / **0,530** em 20 px.
- «< Mesa»: **69×44**, y 68 acima das sub-abas (y 124) no 360; y 125 / 181 no 1280; `position: static`. Faixa sticky das sub-abas: **45 px visíveis** nos dois viewports; `scroll-margin-top` do `h1` = **53 px** (`45 + 8`); com a tela rolada e foco no `h1`, ele fica **abaixo** da faixa (155 > 113 no 360; 163 > 121 no 1280).
- Tema (amostra da Ajuda): toggle do topo ↔ segmented sincronizam nos dois sentidos, ícone/`aria-label`/`title`/status/anúncio/`localStorage` certos, foco mantido no botão.
- Sprite nas telas: **0** `<use>` com `getBBox()` 0×0 (342 usos visíveis nos 36 quadros + 44 no catálogo; 142 ocultos pelo viewport — abas/dock do outro breakpoint). Hover do «← Campanhas»: fundo muda de `--cor-superficie-1` para `--cor-superficie-2` (escuro `rgb(28,25,21)`→`rgb(38,34,28)`; claro `rgb(250,245,233)`→`rgb(255,252,244)`). Pressionado do botão de topo: **11,21 / 12,54** (borda em pressionado: 6,89 / 7,59).

## 3 · Decisões de forma que o IB3/IB4 precisam conhecer

1. **Glifo 24 px** no botão de 44 (`--icone-topo`), não 20.
2. **Engrenagem, sol e lua cheios** (`fill="currentColor"`), exceção documentada ao DS de traço; `?` e seta em traço.
3. **Um só** `.ms-topo-btn` para tema/Ajuda/⚙ e para o tema de PublicShell/AuthShell.
4. Destino atual = **fundo + borda + barra 16×3** (forma, não só cor); segue clicável.
5. Botão único do tema **sem `aria-pressed`** (DT-03); `aria-pressed` fica no segmented da Ajuda, sincronizado.
6. «< Mesa» = `.voltar-link` **sem redesenho**, não sticky, acima das sub-abas sticky.
7. `aria-current` por **`pathname`** (nunca pela prop `aba`); `title` do tema = literal atual de `Shells.jsx:25`.
8. Ajuda aberta das configurações: `VoltarLink` «Mesa» → **`/c/:id/mesa`** (REV16-01, já na spec corrigida `24d785d`).
9. `h1`/kicker sob sub-abas sticky: `scroll-margin-top: calc(var(--faixa-subabas-visivel) + var(--esp-2))` = **53 px** (faixa medida: 45 px em 360 e 1280 — REV16-03).

## 4 · O que NÃO foi verificado (`[NV]`)

- Teste de reconhecimento com 5 pessoas sem legenda (MED-5S / TO-01, TO-02) — evidência aqui é geométrica + print 1:1.
- Leitor de tela real, Safari/iOS, Firefox, alto contraste do Windows, zoom 200 %.
- App real com backend (amostras standalone com o CSS real do app); rolagem de `/conta` é do IB5.

## 5 · Próximo passo

- **IB3:** copiar C66–C70 + C68 + 3 tokens (e o `scroll-margin-top` de 53 px) para `ux\05`, refletir em `ux\04/06/07`, manter TO/emendas do IB1 em `ux\08`.
- **IB4:** implementar na ordem de `02-analysis\07-handoff-ib3-ib4.md` §2 (sprite → CSS delta → `Shells.jsx` → `Ajuda.jsx` → `Campanha.jsx`), com testes de header/tema/«< Mesa».

## 6 · Ajustes da revisão R15 (FIX-IB2, 2026-12-31)

`REV17-01…07` (0 B / 3 Atrito / 4 Polimento) corrigidos sem redesenhar o topo: (01) os 13 `<symbol>` extras agora ficam dentro do `<svg>` do sprite — abas/dock/marca com ícone nas 9 telas, 36 quadros e 48 iframes; `medir.mjs` falha se algum `<use>` visível tiver `getBBox()` 0×0 (**0 vazios**); (02) handoff IB4 com `app\web\index.html:63,69,70,62`; (03) hover do `← Campanhas` em `.app-cab .app-cab__voltar:hover` (fundo vai a `--cor-superficie-2`, 13,01 / 17,14 em hover; print + medição); (04) pressionado **11,21 / 12,54** + par no `medicoes.json`; (05) «5 estados + desabilitado inexistente»; (06) `--esp-topo: var(--esp-2)` e barra 16×3 registrada como geometria fixa (D-IB2-04); (07) sol r **7,1→9,6** e piso de 20 px (furo + 4 dentes cardeais + 4 pontas). Detalhe: `evidencia\pos-fase-b\fixib2-r15.md`.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\00-index.md` → índice da pirâmide
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\index.html` → catálogo 1:1
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\05-contraste-alvos-medicoes.md` → o que foi medido
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\06-decisoes-e-divergencias.md` → decisões e divergências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\07-handoff-ib3-ib4.md` → handoff
