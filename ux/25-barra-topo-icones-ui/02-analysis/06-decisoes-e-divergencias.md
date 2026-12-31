# 06 · Decisões visuais, divergências e limites

- **Card:** IB2 · **Data:** 2026-12-31 · **Natureza:** decisões de **forma** que o IB1 deixou para o IB2 (`ux\24…\08-handoff…` §1) e os `scroll-margin-top` medidos (REV16-03). Não reabre taxonomia, ordem, rótulos, «< Mesa» nem rolagem.
- **Regra:** decisão = `D-IB2-nn`; registro/divergência = `DIV-nn`; não verificado = `[NV]`. **Spec usada:** IB1 **corrigido pelo FIX-IB1** (`24d785d`, re-review `R14b` **APROVADO** em `9305ae8`, REV16-01…06 fechados).

## 1 · Decisões de forma (D-IB2)

| ID | Decisão | Por quê / evidência |
|---|---|---|
| D-IB2-01 | Glifo do botão de topo = **24 px** (`--icone-topo`) dentro do alvo de 44 | No `viewBox 24`, 1 unidade = 1 px → traço 1,8 px real; em 24 px os 8 dentes da engrenagem leem-se (vale visível ~1 px); em 20 px ficam o furo + 4 dentes cardeais + 4 pontas (piso medido); 16 px não |
| D-IB2-02 | **Engrenagem, sol e lua cheios** (`fill="currentColor"`); `?` e seta em traço | Contorno com 8 dentes + furo vira serrilhado em 20 px e compete com o sol; o par sol/lua cheio é mais robusto que contorno (crescente em traço vira «C») |
| D-IB2-03 | Um único componente `.ms-topo-btn` para tema, Ajuda, ⚙ **e** para o tema de PublicShell/AuthShell (C70) | IB1 §2.3/§4.1: «mesma aparência base». Hoje o tema era `ms-btn--terciario` (sem borda) e `?`/⚙ `ms-btn--secundario` (com borda) — dois desenhos para a mesma barra |
| D-IB2-04 | Destino atual (`aria-current`) = fundo `--cor-primaria-suave` + borda `--cor-primaria` + **barra 16×3 px** embaixo (`::after`, `bottom: 4px`, raio 2) | AC-021: não depender de cor; a barra é a marca de forma; continua clicável e não sai da barra. A geometria da barra (16×3, `bottom: 4px`, raio 2) é **fixa e não tokenizada** — registrada aqui (REV17-06); não é um 4º token |
| D-IB2-05 | Botão único do tema **sem `aria-pressed`**; segmented da Ajuda **com** `aria-pressed` | DT-03 (IB1). O card citava «aria-pressed do tema» em geral — o contrato do pai fecha: o estado do botão é o ícone (lua/sol) + nome de ação; `aria-pressed` só no segmentado |
| D-IB2-06 | «< Mesa» = **reuso literal de `.voltar-link`** + classe de alinhamento `.voltar-mesa` (sem nova forma) | IB1 §3: «mesmo padrão visual do VoltarLink»; medido 69×44, 13 px/500/sublinhado, igual à Ajuda |
| D-IB2-07 | «< Mesa» **não sticky**, acima das sub-abas sticky; nada de `top` novo | Aviso R14/IB1; `.app-subabas` é sticky (`app.css:72`, `:86`) e o «< Mesa» rola com o conteúdo |
| D-IB2-08 | `aria-current` derivado de **`location.pathname`** | Aviso R14/IB1: a prop `aba` vale `campanha` na Ajuda e marcaria o ⚙ por engano |
| D-IB2-09 | `title` do botão de tema = **literal atual do código** (`Shells.jsx:25`): `Tema escuro — toque para claro` / `Tema claro — toque para escuro` | Aviso R14/IB1: não inventar segundo literal (o `aria-label` é a fonte; o `title` só ajuda o mouse) |
| D-IB2-10 | No 360 o respiro título ↔ grupo é 6 px (já era `gap: 6px` do `.app-cab`) e **entre** os botões é 8 px; o título trunca com «…» | Única forma de manter 4 alvos de 44 em 360 sem esconder botão (IB1 §2.1) |
| D-IB2-11 | Hover do `← Campanhas` em `.app-cab .app-cab__voltar:hover` (0,3,0, no delta; vence `.ms-btn--terciario:hover:not(:disabled)` do `ds.css`) ganha fundo `--cor-superficie-2` | O hover herdado (`--cor-superficie-1`) era igual ao fundo do cabeçalho — invisível. O seletor antigo (0,2,0) perdia em especificidade; medido em hover real: fundo `rgb(28,25,21)`→`rgb(38,34,28)` (escuro) e `rgb(250,245,233)`→`rgb(255,252,244)` (claro), texto 13,01 / 17,14 — print `hover-voltar-1280--*.png` (REV17-03) |
| D-IB2-12 | O tema da PublicShell/AuthShell mantém a classe gancho `.pub-tema` (além de `.ms-topo-btn`) | As regras de margem existentes (`auth.css:43`, `app.css:469`) continuam valendo com ajuste mínimo |
| D-IB2-13 | `--faixa-subabas-visivel: 45px` (medida) e `scroll-margin-top: calc(var(--faixa-subabas-visivel) + var(--esp-2))` = **53 px** no `h1[tabindex="-1"]`/`.ap-kicker`/`.cab-tela` | REV16-03/TO-18: a faixa sticky tem 45 px visíveis em 360 e em 1280; `45 + 8` cobre a faixa + anel (2 + 2) + folga; com a tela rolada e foco no `h1`, o `h1` fica abaixo da faixa (155 > 113 em 360; 163 > 121 em 1280) |

## 2 · Divergências com o texto do IB1 e como foram tratadas (DIV)

| ID | Ponto do texto antigo do IB1 (`3a43034`) / R14 | O que esta UI faz (já refletido no FIX-IB1 `24d785d`) | Fonte |
|---|---|---|---|
| DIV-01 | IB1 §3 dizia que, aberta das configurações, a Ajuda «resolve para Mesa hoje … isso está correto e deve ser preservado» | O link vai para **`/c/:id/mesa`** (no baseline `Ajuda.jsx:48` monta `/c/:id/campanha`). A amostra `telas\ajuda.html` aponta para `/c/1/mesa`; o FIX-IB1 normalizou a origem, não só o rótulo | R14 REV16-01 · `24d785d` |
| DIV-02 | IB1 §2.5 e `07-deltas` derivavam `aria-current` da prop `aba` | `aria-current` por **`location.pathname`** (`rotaAtualPath()`), nunca pela prop `aba` | R14 REV16-02 · `24d785d` |
| DIV-03 | Card do IB2 pede «estados (hover/foco/`aria-pressed` do tema)» | No botão do topo **não** há `aria-pressed` (DT-03); o `aria-pressed` está no segmented «Aparência» (amostra `ajuda.html`, sync ao vivo) | DT-03 (IB1) + D-IB2-05 |
| DIV-04 | `title` do botão de tema admitia duas redações | Usado o **literal único de `Shells.jsx:25`** (`Tema escuro — toque para claro` / `Tema claro — toque para escuro`) | R14 REV16-04 · `24d785d` |
| DIV-05 | Header usava `Icon s=20` no `?`/`⚙` | Passa a **24 px** (D-IB2-01); o IB3 atualiza onde citar 20 | D-IB2-01 |

**Spec usada:** `ux\24-barra-topo-icones\` no commit **`24d785d`** («docs(ux): ajustes da revisao R14 (IB1)», re-review `R14b` APROVADO em `9305ae8`), que já incorpora REV16-01…06 (Ajuda → `/c/:id/mesa`; `aria-current` por pathname; «< Mesa» não sticky + `scroll-margin-top` medido no IB2 — entregue aqui: 45 px de faixa / 53 px de margem; `title` literal única). O pacote começou a ser construído sobre `3a43034`, foi ajustado ao FIX-IB1 e não precisa de novo ajuste se a spec corrigida permanecer como está.

## 3 · O que o IB2 **não** decidiu

- Taxonomia (engrenagem = configurações, sol/lua = tema, `?` = Ajuda, seta+texto = voltar) — DT-01.
- Ordem dos botões (tema → Ajuda → ⚙) — DT-02.
- Rótulos/`aria-label` e copy do anúncio — IB1 `04` §3.
- Comportamento do tema (persistência, padrão escuro, sync, `tema.js`) — DT-03 / ADR-0009.
- Correção de rolagem (`auth.css`, variante C) — IB1 `03-rolagem` / IB5.
- `scroll-margin-top` do `h1` sob sub-abas sticky: o IB1 manda **medir e entregar o valor** (REV16-03); o valor (45 px de faixa → 53 px de margem) é D-IB2-13.

## 4 · Riscos e mitigação

| Risco | Mitigação nesta UI |
|---|---|
| O `⚙` continuar parecendo sol | Construção oposta (massa + furo × raios soltos), IoU 0,43 em 24 px, print antes × depois; piso de 20 px (furo + 4 cardeais + 4 pontas); MED-5S ainda `[NV]` |
| Engrenagem cheia destoar do DS de traço | Exceção documentada (D-IB2-02) para o IB3 registrar em `ux\05`; `?` e seta seguem em traço |
| Três botões espremerem o título em 360 | Medido: título 140 px, trunca com «…»; papel legível; nenhum alvo < 44; 0 overflow |
| `aria-current` marcar o botão errado | Vem do `pathname` (D-IB2-08), nunca da prop `aba` |
| Tema e segmented divergirem | Amostra funcional: os dois controles leem/escrevem o mesmo `data-tema` + `localStorage`; verificado nos dois sentidos (`05-contraste…` §7) |
| «< Mesa» atrapalhar as sub-abas sticky | «< Mesa» estático acima; sub-abas ocupam o sticky; posições medidas (68 → 124 → h1 211) |
| Foco invisível no claro | Anel `--cor-foco` 6,12:1 no claro; ring medido em todos os quadros |

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md` → contrato de comportamento (DT-01…DT-07)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R14-IB1-topo-icones.md` → revisão que gerou o aviso (lida via handoff do orquestrador)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → evidência das decisões medidas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx` → `BotaoTema` (16–30) e `CampaignShell` (186–220)
