# 03 · C69 «< Mesa» e telas/estados das amostras (TB-01…TB-10)

- **Card:** IB2 · **Data:** 2026-12-31 · **Contrato:** `ux\24-barra-topo-icones\02-taxonomia-e-barra-padrao.md` §3 (DT-04) e `04-fluxos…` §1 (F-04, F-05, F-07). **Medido:** `03-dossiers\prints\medicoes.json` (`[V]`).
- **Fonte de CSS:** `.voltar-link` (`app.css:157`, já existente) + `.voltar-mesa` (`css\extensoes-topo.css`, só alinhamento).

## 1 · C69 · «< Mesa» = `.voltar-link` reutilizado (sem redesenho)

O «< Mesa» **não é componente novo de forma**: é o `VoltarLink` da Ajuda / «Minhas campanhas» aplicado como **primeiro item do conteúdo** das configurações. O «<» do relato do dono é a seta (`#i-seta-esquerda`, 18 px); o texto visível é só **`Mesa`**.

```html
<main class="app-corpo" id="conteudo"><div class="app-col">
  <a class="voltar-link voltar-mesa" href="/c/1/mesa" aria-label="Voltar para a Mesa">
    <svg class="ms-icone" width="18" height="18" aria-hidden="true" focusable="false"><use href="#i-seta-esquerda"/></svg>Mesa
  </a>
  <!-- mestre: sub-abas aqui; jogador: kicker "Campanha · Membros" aqui -->
  <div class="app-subabas">…tablist Membros | Convites | Ajustes…</div>
  <p class="ap-kicker">Campanha · Membros</p>
  <h1 class="ap-h1" tabindex="-1">Membros</h1>
</div></main>
```

| Propriedade | Valor (herdado ± inteiro de `.voltar-link`, `app.css:157`) |
|---|---|
| Seta | `#i-seta-esquerda` 18 px, `gap: 6px` até o texto |
| Texto | **`Mesa`** — 13 px (`--t-sm`), peso **500** (`--peso-medio`), **sublinhado** (`underline-offset: 3px`), `--cor-texto-2` |
| Alvo (hit area) | **69 × 44 px** medido (padrão: altura ≥ 44, largura ≥ 44; `padding: 0 10px 0 4px`) |
| Hover | texto `--cor-texto` + fundo `--cor-superficie-1` |
| Foco | anel global `2px solid var(--cor-foco)` + `outline-offset: 2px` (11,05 / 6,12 contra o fundo); `scroll-margin-top` do `h1` = 53 px (ver §1.1) |
| `aria-label` | **`Voltar para a Mesa`** (o texto visível «Mesa» está contido no nome — WCAG 2.5.3) |
| Destino | `/c/:cid/mesa` — a **mesma** campanha aberta |
| Posição | **`position: static`** (medido): **não é sticky**; rola junto com o conteúdo |
| Papel | primeiro focável dentro do `<main>`; antes das sub-abas (mestre) e antes do kicker (jogador) |

**Posição medida (topo em px):**

| Tela | 360×800: «< Mesa» → sub-abas → `h1` | 1280×720: «< Mesa» → sub-abas → `h1` |
|---|---|---|
| Membros mestre (`TB-03`) | 68 → **124** → 211 | 125 → **181** → 268 |
| Convites (`TB-05`) | 68 → **124** → 211 | 125 → **181** → 268 |
| Ajustes (`TB-06`) | 68 → **124** → 211 | 125 → **181** → 268 |
| Membros jogador (`TB-04`) | 68 → (sem sub-abas) → 154 | 125 → (sem sub-abas) → 211 |
| Ajuda (`TB-02`, `VoltarLink` próprio) | 68 → — → 154 | 125 → — → 211 |

- **Acima das sub-abas sticky (REV16-03):** a barra de sub-abas é `position: sticky` no scroller (`.app-subabas`, `app.css:72` `top:0`; desktop `:86` `top:-20px`). O «< Mesa» fica **fora** dela, acima, e **não é sticky**: quando o conteúdo rola, o «< Mesa» sai de vista e as sub-abas ficam. **Faixa sticky medida** (tela rolada 400 px nas amostras `membros-mestre`/`convites`/`ajustes`): **45 px visíveis** em 360×800 (`top: 0px`) e **45 px visíveis** em 1280×720 (`top: -20px` sobre o padding-top de 20 px do `.app-corpo` → a faixa encosta no topo do scrollport com os 45 px). O delta entrega `--faixa-subabas-visivel: 45px` e `scroll-margin-top: calc(var(--faixa-subabas-visivel) + var(--esp-2))` = **53 px** no `h1[tabindex="-1"]`/`.ap-kicker`/`.cab-tela` dentro de `.app-corpo`. Com a tela rolada e foco no `h1`, medido: `h1` em 155 px e faixa terminando em 113 px (360); 163 px × 121 px (1280) → **foco abaixo da faixa**, sem cobertura.
- **Sem duplicação:** `← Campanhas` no cabeçalho sai da campanha (vai a `/campanhas`); o «< Mesa» volta à mesa. Alvos e rótulos diferentes.
- **Jogador:** `⚙` abre só Membros (sem sub-abas; DM-02); o «< Mesa» é a saída rápida para a mesa. `Sair da campanha` continua no fim do conteúdo.
- **Ajuda vinda das configurações (REV16-01, já na spec corrigida):** o `VoltarLink` da Ajuda quando a origem é `campanha` mostra «Mesa» e aponta para **`/c/:id/mesa`** — não para `/c/:id/campanha` (no baseline `Ajuda.jsx:48` monta o href com `origem='campanha'`; o IB4 normaliza a origem, não só o rótulo). A amostra `telas\ajuda.html` usa `/c/1/mesa` e `aria-label="Voltar para a Mesa"`. Vinda das configurações, nenhuma das 5 abas fica marcada (`aba='campanha'`) — aceitável; o `⚙` **não** recebe `aria-current` na Ajuda.
- **Onde NÃO aparece:** nas 5 abas (Mesa/Ficha/Combate/Caderno/Biblioteca), na própria Ajuda (tem o `VoltarLink`), nos shells de conta/campanhas/públicas.

## 2 · Telas e estados das amostras (1:1, 360×800 e 1280×720, escuro e claro)

Cada tela é um HTML standalone (`telas\*.html`, `?tema=claro|escuro`, botão de tema vivo). Os quadros do catálogo (`index.html` §5) são `iframe` na largura real — as media queries do app valem dentro do quadro.

| TB | Tela | Arquivo | O que prova na UI |
|---|---|---|---|
| TB-01 | Mesa (aba) | `telas\mesa.html` | Barra com 3 botões (tema, ?, ⚙), sem `aria-current`, sem «< Mesa»; abas desktop (1280) / dock (360) |
| TB-02 | Ajuda | `telas\ajuda.html` | `?` em `aria-current="page"` (fundo âmbar-suave + borda + barra); `VoltarLink` «Mesa» → `/c/1/mesa`; segmented «Escuro \| Claro» com `aria-pressed`, ícones sol/lua 18 px, `#tema-status` e sync ao vivo com o botão do topo |
| TB-03 | Membros — mestre | `telas\membros-mestre.html` | `⚙` atual; «< Mesa» **acima** das sub-abas Membros/Convites/Ajustes; papel «Mestre» |
| TB-04 | Membros — jogador | `telas\membros-jogador.html` | `⚙` atual; «< Mesa» acima do kicker; sem sub-abas; papel «Jogador» |
| TB-05 | Convites — mestre | `telas\convites.html` | Sub-aba Convites selecionada; «< Mesa» no mesmo lugar |
| TB-06 | Ajustes — mestre | `telas\ajustes.html` | Sub-aba Ajustes selecionada; «< Mesa» no mesmo lugar |
| TB-07 | Sua conta | `telas\sua-conta.html` | AuthShell: marca + **só tema** (`.ms-topo-btn pub-tema`, `margin-left:auto`), sem `?`/⚙ |
| TB-08 | Minhas campanhas | `telas\minhas-campanhas.html` | PublicShell: marca + avatar 44 + tema 44 |
| TB-10 | Campanha carregando | `telas\campanha-carregando.html` | Título «Campanha», **papel omitido**, 3 botões presentes, esqueleto |

**Estados cobertos pelas amostras:** padrão · hover · pressionado · foco · `aria-current` · tema escuro/claro · botão de tema (ícone = estado, nome = ação, sem `aria-pressed`) · segmented sincronizado (Ajuda) · carregando (TB-10) · campanha com nome que trunca em 360 · título «Campanha» sem papel.

**Funcional verificado no browser (`[V]`):** clicar no tema do topo na Ajuda troca `data-tema` (escuro → claro), o ícone (`#i-lua` → `#i-sol`), o `aria-label` (`Mudar para o tema claro` → `Mudar para o tema escuro`), o `title` (`Tema claro — toque para escuro`), o `aria-pressed` do segmented (`[true,false]` → `[false,true]`), o `#tema-status`, o anúncio (`Tema claro ativado — vale só neste aparelho.`), grava `localStorage['mestral.tema']='claro'` e **mantém o foco** no botão (`aria-label` = `Mudar para o tema escuro`). Clicar em «Escuro» no segmented volta tudo (ícone `#i-lua`, `aria-label` `Mudar para o tema claro`, status «Escuro selecionado (padrão)…»).

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\telas\` → 9 amostras 1:1 (fonte: `03-dossiers\gerar_catalogo.py`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\index.html` → catálogo (iframes 1:1 + medições embutidas)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\` → 36 prints das telas + 2 do catálogo + 2 do hover do «← Campanhas» (40)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → `mesaVoltar`, `subabas`, `h1`, `ordemFoco`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md` §3 → regra do «< Mesa» (DT-04)
