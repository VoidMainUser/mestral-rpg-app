# 04 · Contraste, alvos, overflow, foco e layout — o que foi medido (e o que não)

- **Card:** SES2 · **Data da medição:** 2027-01-01 · **Método:** `03-dossiers\medir.mjs` (Chromium headless/Playwright; 16 amostras × 360×800 e 1280×720 × 2 temas = **64 quadros** + folha de estados × 2 temas = **66 quadros**; 1:1). **Bruto:** `03-dossiers\prints\medicoes.json`. **Saída comentada:** `03-dossiers\medicoes-sessions-ui.md`. **Prints:** `03-dossiers\prints\*.png` (82).
- **Fórmula:** WCAG 2.x (luminância relativa sRGB). Texto ≥ 4,5:1; texto grande ≥ 3:1; UI/ícone/borda/anel ≥ 3:1; texto de botão ocupado/`aria-disabled` ≥ 3:1 (SES1 `04` §6). Isentos: esqueleto, divisórias decorativas (aqui **não** isentas — medidas em 3:1).
- **Cada quadro** é medido depois de rolar `.ms-auth__principal` até o bloco `#conta-sessoes` (como o print).

## 1 · Resumo `[V]`

| Medida | Valor | Limite |
|---|---|---|
| Quadros medidos | **66** (64 das amostras + 2 da folha de estados) | — |
| Prints gerados | **82** (64 + 16 `-rodape` + 2 estados) | — |
| Falhas de contraste de **texto** (AA 4,5:1) | **0** — menor **5.44:1** (nota TX-13 `ap-note` em `--cor-superficie-2`, escuro) | 0 |
| Falhas de contraste de **UI** (selo, divisória, bordas, ocupado, foco) | **0** — menor **3.23:1** (borda tracejada do botão ocupado em `--cor-superficie-2`, escuro) | 0 |
| Falhas de **anel de foco** | **0** — menor **5.22:1** (`--cor-foco` × fundo, claro) · escuro 11,99 | 0 |
| Botão ocupado «Saindo…» / [Cancelar] `aria-disabled` (texto) | **0 falhas** — menor **3,35:1** (claro «Sair…»/`Cancelar`) · borda 3,23 | ≥ 3 |
| Alvos < 44 px | **0** — menor lado de qualquer alvo = **48 px** | 0 |
| Botões do bloco < 48 px (`ms-btn--48`, `.ses-acao`, `.ses-em-massa__btn`) | **0** | 0 |
| Overflow horizontal / vazamento / alinhamento 1280 / respiro < 8 | **0** (documento, `.ms-auth__principal`, `.ses-bloco`, `.ses-linha__topo`, `.ses-linha__rotulo`) | 0 |
| Falhas de **aria/copy** (estrutura, aria-*, ids, literais, anti-copy) | **0** | 0 |
| Falhas de **reduced-motion** (transição > 1 ms nas peças novas) | **0** | 0 |
| **Salto A → B (1 outro)** | **360: 1 px** (A 480 → B 481) · **1280: 1 px** (A 390 → B 389) | ≤ 8 |
| Pares de tokens reprovados (`pares[]`, 33 pares × 2 temas) | **0** | 0 |
| `<button disabled>` nas raízes (REV26-02) | **0** (ocupado = `aria-disabled="true"` + `aria-busy="true"`) | 0 |
| **Total de falhas** | **0** | 0 |

## 2 · Por amostra (`menorTexto` / `menorUI` em :1)

| Amostra | Viewport | Tema | menor texto | menor UI | alvos (n) | alvo mín (px) | overflow | aria+copy |
|---|---|---|---|---|---|---|---|---|
| `ss-01-a` | 360 | escuro | 6,53 | 3,88 | 0 | None | 0 | ok |
| `ss-01-a` | 360 | claro | 5,64 | 3,27 | 0 | None | 0 | ok |
| `ss-01-a` | 1280 | escuro | 6,02 | 3,57 | 0 | None | 0 | ok |
| `ss-01-a` | 1280 | claro | 6,61 | 3,84 | 0 | None | 0 | ok |
| `ss-01-b` | 360 | escuro | 6,53 | 3,88 | 3 | 48 | 0 | ok |
| `ss-01-b` | 360 | claro | 5,64 | 3,27 | 3 | 48 | 0 | ok |
| `ss-01-b` | 1280 | escuro | 6,02 | 3,57 | 3 | 48 | 0 | ok |
| `ss-01-b` | 1280 | claro | 6,41 | 3,84 | 3 | 48 | 0 | ok |
| `ss-01-b-1-outro` | 360 | escuro | 6,53 | 3,88 | 2 | 48 | 0 | ok |
| `ss-01-b-1-outro` | 360 | claro | 5,64 | 3,27 | 2 | 48 | 0 | ok |
| `ss-01-b-1-outro` | 1280 | escuro | 6,02 | 3,57 | 2 | 48 | 0 | ok |
| `ss-01-b-1-outro` | 1280 | claro | 6,41 | 3,84 | 2 | 48 | 0 | ok |
| `ss-01-c` | 360 | escuro | 6,53 | 9,72 | 0 | None | 0 | ok |
| `ss-01-c` | 360 | claro | 5,64 | 5,11 | 0 | None | 0 | ok |
| `ss-01-c` | 1280 | escuro | 6,02 | 9,32 | 0 | None | 0 | ok |
| `ss-01-c` | 1280 | claro | 6,41 | 5,99 | 0 | None | 0 | ok |
| `ss-01-d-offline` | 360 | escuro | 6,53 | 4,13 | 1 | 48 | 0 | ok |
| `ss-01-d-offline` | 360 | claro | 5,64 | 4,59 | 1 | 48 | 0 | ok |
| `ss-01-d-offline` | 1280 | escuro | 6,02 | 4,13 | 1 | 48 | 0 | ok |
| `ss-01-d-offline` | 1280 | claro | 6,22 | 4,59 | 1 | 48 | 0 | ok |
| `ss-01-d-5xx` | 360 | escuro | 6,53 | 4,13 | 1 | 48 | 0 | ok |
| `ss-01-d-5xx` | 360 | claro | 5,64 | 4,59 | 1 | 48 | 0 | ok |
| `ss-01-d-5xx` | 1280 | escuro | 6,02 | 4,13 | 1 | 48 | 0 | ok |
| `ss-01-d-5xx` | 1280 | claro | 6,22 | 4,59 | 1 | 48 | 0 | ok |
| `ss-01-e-linha-saindo` | 360 | escuro | 6,53 | 3,23 | 3 | 48 | 0 | ok |
| `ss-01-e-linha-saindo` | 360 | claro | 5,64 | 3,27 | 3 | 48 | 0 | ok |
| `ss-01-e-linha-saindo` | 1280 | escuro | 6,02 | 3,23 | 3 | 48 | 0 | ok |
| `ss-01-e-linha-saindo` | 1280 | claro | 6,41 | 3,35 | 3 | 48 | 0 | ok |
| `ss-01-e-linha-removida` | 360 | escuro | 6,53 | 3,88 | 2 | 48 | 0 | ok |
| `ss-01-e-linha-removida` | 360 | claro | 5,64 | 3,27 | 2 | 48 | 0 | ok |
| `ss-01-e-linha-removida` | 1280 | escuro | 6,02 | 3,57 | 2 | 48 | 0 | ok |
| `ss-01-e-linha-removida` | 1280 | claro | 6,41 | 3,84 | 2 | 48 | 0 | ok |
| `ss-01-f-429` | 360 | escuro | 6,53 | 3,23 | 3 | 48 | 0 | ok |
| `ss-01-f-429` | 360 | claro | 5,64 | 3,27 | 3 | 48 | 0 | ok |
| `ss-01-f-429` | 1280 | escuro | 6,02 | 3,23 | 3 | 48 | 0 | ok |
| `ss-01-f-429` | 1280 | claro | 6,41 | 3,35 | 3 | 48 | 0 | ok |
| `ss-01-h-ja-nao-estava` | 360 | escuro | 6,53 | 3,88 | 2 | 48 | 0 | ok |
| `ss-01-h-ja-nao-estava` | 360 | claro | 5,64 | 3,27 | 2 | 48 | 0 | ok |
| `ss-01-h-ja-nao-estava` | 1280 | escuro | 6,02 | 3,57 | 2 | 48 | 0 | ok |
| `ss-01-h-ja-nao-estava` | 1280 | claro | 6,41 | 3,84 | 2 | 48 | 0 | ok |
| `ss-01-i-longos` | 360 | escuro | 6,53 | 3,88 | 6 | 48 | 0 | ok |
| `ss-01-i-longos` | 360 | claro | 5,64 | 3,27 | 6 | 48 | 0 | ok |
| `ss-01-i-longos` | 1280 | escuro | 6,02 | 3,57 | 6 | 48 | 0 | ok |
| `ss-01-i-longos` | 1280 | claro | 6,41 | 3,84 | 6 | 48 | 0 | ok |
| `ss-02-a-1-outro` | 360 | escuro | 6,53 | 3,83 | 3 | 48 | 0 | ok |
| `ss-02-a-1-outro` | 360 | claro | 5,64 | 3,27 | 3 | 48 | 0 | ok |
| `ss-02-a-1-outro` | 1280 | escuro | 6,02 | 3,57 | 3 | 48 | 0 | ok |
| `ss-02-a-1-outro` | 1280 | claro | 6,41 | 3,84 | 3 | 48 | 0 | ok |
| `ss-02-b-2-outros` | 360 | escuro | 5,44 | 3,83 | 4 | 48 | 0 | ok |
| `ss-02-b-2-outros` | 360 | claro | 5,64 | 3,27 | 4 | 48 | 0 | ok |
| `ss-02-b-2-outros` | 1280 | escuro | 5,44 | 3,57 | 4 | 48 | 0 | ok |
| `ss-02-b-2-outros` | 1280 | claro | 6,41 | 3,84 | 4 | 48 | 0 | ok |
| `ss-02-c-ocupado` | 360 | escuro | 5,44 | 3,23 | 4 | 48 | 0 | ok |
| `ss-02-c-ocupado` | 360 | claro | 5,64 | 3,27 | 4 | 48 | 0 | ok |
| `ss-02-c-ocupado` | 1280 | escuro | 5,44 | 3,23 | 4 | 48 | 0 | ok |
| `ss-02-c-ocupado` | 1280 | claro | 6,41 | 3,35 | 4 | 48 | 0 | ok |
| `ss-02-d-offline` | 360 | escuro | 5,44 | 3,83 | 5 | 48 | 0 | ok |
| `ss-02-d-offline` | 360 | claro | 5,64 | 3,27 | 5 | 48 | 0 | ok |
| `ss-02-d-offline` | 1280 | escuro | 5,44 | 3,57 | 5 | 48 | 0 | ok |
| `ss-02-d-offline` | 1280 | claro | 6,22 | 3,84 | 5 | 48 | 0 | ok |
| `ss-02-d-5xx` | 360 | escuro | 5,44 | 3,83 | 5 | 48 | 0 | ok |
| `ss-02-d-5xx` | 360 | claro | 5,64 | 3,27 | 5 | 48 | 0 | ok |
| `ss-02-d-5xx` | 1280 | escuro | 5,44 | 3,57 | 5 | 48 | 0 | ok |
| `ss-02-d-5xx` | 1280 | claro | 6,22 | 3,84 | 5 | 48 | 0 | ok |

- Todos os 64 quadros: `overflowDoc = 0`, `.ms-auth__principal` `over = 0`, `.ses-bloco` `over = 0`, sem vazamento da viewport (`[V]` `falhas[]` vazio).
- Folha de estados (`_estados`, 1100 px): escuro menor texto 5,44 / UI 3,23; claro 6,22 / 3,35; **21 alvos** (todos ≥ 44; botões `ms-btn--48` ≥ 48; inclui a célula «último uso há 4 h»); `overflow 0`; 0 falhas.

## 3 · Alvos e geometria medidos `[V]`

| Alvo | 360×800 | 1280×720 |
|---|---|---|
| `.ses-acao` («Sair deste aparelho») | **328×48** (largura da coluna) | **175×48** (à direita; fecha na borda do conteúdo, delta ≤ 1,5 px) |
| `.ses-em-massa__btn` | **328×48** | **241×48** (2 outros) · 218×48 (1 outro) |
| [Cancelar] / confirmar do SS-02 | **302×48** cada (empilhados) | **262×48** cada (lado a lado) |
| [Tentar de novo] (erro) | 100% × 48 | largura do texto × 48 |
| Selo «Este aparelho» (não clicável) | 105×24 | 105×24 |
| Respiro último botão de linha → ação em massa | **28 px** (16 da linha + 12 do gap `--esp-3`) | **28 px** |
| Linha `.ses-linha` (outro) — layout | info 328 acima do botão 328 (`empilhado: true`) | info 363 · ação 175 lado a lado; altura **81 px** (≥ 56) |
| Largura do bloco | 328 px | 558 px |
| Linha atual (C81) | rótulo + selo (flex-wrap) → metadados → nota; sem botão | rótulo + selo na mesma linha → metadados → nota; sem botão |

- **Rótulo longo em 360** (`ss-01-i-longos`, atual = «Samsung Internet · Android»): `scrollWidth ≤ clientWidth` em `.ses-linha__rotulo` e `.ses-linha__topo`; sem overflow de documento (0). O selo desce para baixo do rótulo quando não cabe (flex-wrap) — sem corte.
- **5+ aparelhos** (`ss-01-i-longos` = 6 linhas): bloco de 1022 px em 360 e 713 px em 1280; rola com a página (sem scroll interno); botão em massa e as notas TX-03/TX-03c depois de todas as linhas → 2º print `-rodape`.

## 4 · Foco e teclado `[V]`

- Anel: `2px solid` + `outline-offset: 2px` em todo controle do bloco (`foco.outline: "solid 2px"`, `fv: true`); cor `--cor-foco` — 11,05/6,12 (cartão) e 11,99/5,22 (página) `[V]` (ver `pares`).
- Ordem de Tab (DOM = visual): `ss-01-b` → «Sair deste aparelho — Chrome · Windows» → «Sair deste aparelho — Safari · iPhone» → «Sair dos outros aparelhos (2)»; `ss-02-b-2-outros` → idem + «Cancelar» → «Sair dos outros aparelhos (2)»; `ss-01-d-*` → «Tentar de novo».
- `ss-01-a` e `ss-01-c`: nenhum controle no bloco → `foco.naoAplicavel` (não há parada de Tab).
- `h2` do bloco (`tabindex="-1"`) tem anel próprio (`.ses-bloco__titulo:focus`, 2 px `--cor-foco`, offset 2) — para quando o foco vai ao título após a última linha sumir (SES5). Não foi exercitado por Tab (não é tabulável, por desenho).
- **REV26-02:** nenhum botão do bloco usa o atributo `disabled` (verificado em todas as raízes). Os estados ocupados usam `aria-disabled="true"` + `aria-busy="true"`; o foco permanece no botão (teste: `activeElement` após clique simulado é validado no SES5; aqui a marcação e o visual do `[aria-disabled="true"]` do DS foram medidos).
- **REV26-11:** a mensagem do 429 com contagem vive em `.ses-espera` **sem `role`/`aria-live`**; a região viva única (`ms-sr`, `role="status" aria-live="polite"`) recebe o texto **uma vez**. Verificado: **1** região de anúncio `[role="status"][aria-live="polite"]` (`.ms-sr`) por bloco em todos os estados e nenhum `aria-live` em `.ses-espera` (`[V]`). **Ressalva:** o estado A tem **2** `[role="status"]` por desenho — o esqueleto (`role="status" aria-busy="true"`, SES1 `03` §4/§8) e o `.ms-sr`; o `medir.mjs` conta a região de anúncio pelo par `[role="status"][aria-live="polite"]`.
- **TX-03c (`[V]`):** a nota «O último uso é atualizado a cada 5 minutos.» entra nas 16 amostras em `--cor-texto-3` (12 px) e é verificada por substring em cada uma; em A e D ela é o menor texto do quadro (6,53 / 5,64 · 6,02 / 6,61 — 360/1280, escuro/claro) — folga sobre 4,5:1.

## 5 · O que **não** foi verificado (`[NV]`)

- Inspeção visual humana dos 82 PNGs (o `vision_analyze` falhou por cota nesta sessão); a evidência é DOM/geometria/contraste medidos no Chromium + prints gerados.
- Leitor de tela real (NVDA/JAWS/VoiceOver/TalkBack) — árvore ARIA conferida por atributos.
- Safari/iOS (`safe-area`, `dvh`), Firefox, alto contraste do Windows, zoom 200 % / texto grande (o `overflow-wrap: anywhere` e o `white-space: normal` dos botões foram desenhados para isso, sem medição).
- App real com backend (`app\web`): amostras standalone com o CSS real (`ds.css` + `app.css` + `auth.css` + delta) e DOM equivalente; comportamento (fetch, guarda de clique, foco entre linhas, `Esc`, `visibilitychange`) é do SES5.
- O `title` do `<time>` (redundante) não foi lido por AT; o `<time datetime>` foi validado (`Date.parse` finito) em todos os metadados (`[V]`).

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\prints\medicoes.json` → números brutos (`resumo`, `pares`, `telas`, `estados`, `salto`, `foco`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\medir.mjs` → script que mede e exporta os PNGs
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\medicoes-sessions-ui.md` → saída comentada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\02-tokens-novos.md` → pares de token
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → exigências de a11y (SES1)
