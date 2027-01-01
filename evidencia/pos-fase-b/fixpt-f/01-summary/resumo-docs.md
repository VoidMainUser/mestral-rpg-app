# FIX-PT-F · Resumo (1 tela)

**6 dos 8 achados do PT-12 fechados** — só prosa do overlay, glossário, manifest e evidência. **2 ficam abertos por serem código web** (REV34-01 atrito e REV34-07): não toquei em `app\web`.

| REV34 | O que era | Feito |
|---|---|---|
| 01 | ficha web: «Ver original em inglês» sem `special_abilities` | **fora de escopo** (código `Biblioteca.jsx:76-101`) → card de UI |
| 02 | «Salto Longo» / «corrida de impulso» / caixa de «Salto em Distância» | «salto em distância» em `:3224` e `:2882`; «corrida preparatória» em `:2534` (3 strings) |
| 03 | `morto-vivo`/`humanoide` minúsculos como substantivo | `Morto-vivo` `:2353`/`:2364`, `Mortos-vivos` `:2365`, `Humanoide` `:2990` (4) |
| 04 | apóstrofo `’` em «d’água» | `'` em `:3081`, `:3286`, `:3287`, `:3377` — overlay em `’` = 0 (4) |
| 05 | 4 templates EN com 2 fórmulas PT | arredondando (`:1981`), realiza (`:2618`, `:2626`, `:3058`), concluir (`:2983`), sem exigir (`:2241`, `:2808`, `:2817`; + `dryad` `:2231`) (8) |
| 06 | 3 notas «em 773 campos» com N de outro escopo; «44 monstros» | 19 / 33 / 1 (`glossario.json:543`, `:597`, `:639`); `pt11-fase4.md:12` → «54 monstros» |
| 07 | rótulo «Ações especiais» (`Biblioteca.jsx:171`) | **fora de escopo** (código) → card de UI |
| 08 | 18 auto-homônimos sem registro | registrados em `regras.fase4` (11) (`glossario.json:17`); `nomePt` mantido |

**Números:** overlay `git diff --numstat` **20/20** linhas (20 strings); glossário 7/7; manifest 2/2; `pt11-fase4.md` 1/1. `manifest.pt-BR.json`: `entries: 683`, `bytes: 363766`, `sha256: 71279911d40a…`. Snapshot `20cab21f…` intacto.

**Validação real (`app\server`):** `catalog-ptbr.mjs --check` → `overlay valido: 683 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · `i18n-lint.mjs` → `invariantes ok: 683/683` · `npm test` → **35/35 arquivos · 323/323** (10,21 s) · auditoria EN×PT 773/773: dados/números/`**` idênticos.

**Gaps / decisões registradas:** «realiza a ação…» (maioria 7/10 campos `takes the … action`) · «salto em distância» em minúscula (termo do glossário) · `dryad` entrou na família «sem exigir» · `corrida inicial` mantido (EN «a 10-foot running start») · auto-homônimos: registrar, não remover `nomePt`.
