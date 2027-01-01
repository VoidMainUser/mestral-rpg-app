# R22b · Re-review curto do FIX-SES2 — confirmar os REV28-01…13 (UI das sessões em «Sua conta»)

- **Card:** R-SES2b (`t_4e75eb54`) · **DESTINO:** `ux\23-revisoes\R22b-SES2-fix.md` · **Data:** 2027-01-01.
- **Objeto (FIX-SES2):** commit `9d67fb15bad12bfae12f7a316a238c7b90a3f07e` — «docs(ui): ajustes da revisao R22 (SES2 sessoes UI)» (2027-01-01 01:27:18 −0300), **103 arquivos, +3359/−390**. O corpo é o esperado: `ux\29-sessions-ui\` (todos os `02-analysis\*.md`, `00-index.md`, `01-summary\resumo-ui.md`, `index.html`, `css\extensoes-sessoes.css` + `sessoes-ui.css` regerado, `telas\ss-*.html` 16 + `_estados.html`, `03-dossiers\gerar_catalogo.py`, `medir.mjs`, `medicoes-sessions-ui.md`, `medicoes.json`, 82 PNGs) + `evidencia\pos-fase-b\fixses2-r22.md`. **Observação de escopo (fora dos 13):** o mesmo commit leva `ux\04-wireframes\index.html`, `ux\05-design-system\index.html`, `ux\06-mockups\index.html`, `ux\07-prototipo\index.html` — conteúdo de **PU3 (push)** (ver `git show 9d67fb1 -- ux/04-wireframes/index.html`: «PU3 · PUSH — 6 telas»), não do SES2; e `evidencia\…fixses2-r22.md:70` descreve o commit como «só `ux\29-sessions-ui\` + esta evidência». Nada disso toca o bloco de sessões nem `ux\28`; `ux\04…07` seguiram evoluindo depois em `90c49e9` (push) e `3219c03` (sessões ativas, SES3). Fica registrado como higiene de commit (provável `git add .` com card paralelo), **não** como defeito do FIX.
- **HEAD revisado:** início `3219c032682e897720afd303cb3596c0990df8a3` («docs(ux): sessoes ativas nos artefatos»), fim `3219c032682e897720afd303cb3596c0990df8a3` — o HEAD **não** andou durante a revisão e `origin/main` = `3219c03` (nada ahead/behind); working tree limpo. `git log --oneline 9d67fb1..HEAD -- ux/29-sessions-ui` **vazio**: o pacote está exatamente como o FIX-SES2 o deixou (`git log -- ux/29-sessions-ui` → topo `9d67fb1`, depois `79fd17a`).
- **Li:** `ux\23-revisoes\R22-SES2-sessions-ui.md` (REV28-01…13), `evidencia\pos-fase-b\fixses2-r22.md`, e, em `ux\29-sessions-ui\` no HEAD: `index.html` (§3/§5), `00-index.md`, `01-summary\resumo-ui.md`, `02-analysis\01…06`, `css\extensoes-sessoes.css`, `telas\ss-*.html` + `_estados.html`, `03-dossiers\gerar_catalogo.py`, `medir.mjs`, `medicoes.json`. **Nada corrigido** — só este arquivo. Sem `web\` do original; sem `kanban_create`.

---

## 1 · Veredito do FIX-SES2: **APROVADO**

**13 CORRIGIDOS · 0 AINDA ABERTOS** (3 Atrito → REV28-01/02/03 fechados; 10 Polimentos → REV28-04…13 fechados). O FIX aplicou o que o R22 pedia — a `TX-03c` (SES-46 P0) nas 16 amostras **e** exigida pelo `medir.mjs`, os tokens do `index.html` §5 alinhados ao delta (`--cor-primaria` / `--cor-texto-sobre-primaria`), zero «disabled» residual fora das proibições — e, onde o R22 dava alternativa (esqueleto, `.ses-notas` em A/D, bucket «há N h», papel do esqueleto no `role=status`), decidiu com critério e re-mediu: o salto A→B continua **1 px** nos dois viewports com o esqueleto re-calibrado (134/107 px), confirmado por sonda própria. Nada aprovado no mérito foi redesenhado (C79–C88, 8 tokens, 16 amostras, 82 prints; delta com **0 hex**; `sessoes-ui.css` = `ds.css`+`app.css`+`auth.css` do HEAD + delta).

---

## 2 · Por REV28-xx — estado, evidência (`arquivo:linha` / medição)

Legenda: `01…06` = `ux\29-sessions-ui\02-analysis\01…06` · `idx` = `ux\29-sessions-ui\index.html` · `delta` = `css\extensoes-sessoes.css`.

| REV28 | Sev. | Estado | Evidência no HEAD (`arquivo:linha` / medição) |
|---|---|---|---|
| **REV28-01** — falta `TX-03c` (SES-46 P0) | Atrito | **CORRIGIDO** | **16/16 amostras** com «O último uso é atualizado a cada 5 minutos.» 1× cada (`grep -c` em `telas/ss-*.html` = 1 nas 16: `ss-01-a/b/b-1-outro/c/d-5xx/d-offline/e-linha-removida/e-linha-saindo/f-429/h-ja-nao-estava/i-longos`, `ss-02-a-1-outro/b-2-outros/c-ocupado/d-5xx/d-offline`); `telas\_estados.html` = **2** ocorrências (célula C84 vazio e 429); docs/catálogo: `01:131-132,173,212-223` (`.ses-notas`, TX-03+TX-03c, §7/§9/§12), `03:11-26,47,61`, `06` §2.3–2.5, `idx:90` (C84 «notas TX-03 e TX-03c») e `<pre>` de referência; **`medir.mjs:81-82`** — `const TX03C = '…'` e `for (const k of Object.keys(EXIGE)) EXIGE[k] = […EXIGE[k], TX03C]` (exigida nos 16 slugs). `medicoes.json.resumo.aria_falhas = 0`. **Sonda (Chromium):** `#conta-sessoes .ses-notas p` = 2 notas em cada uma das 7 amostras medidas (A, B(1), B, C, E, 429, SS-02 A) e `txc: true` em todas. |
| **REV28-02** — tokens do `idx` §5 errados | Atrito | **CORRIGIDO** | `idx:138` `--ses-selo-fundo` → `var(--cor-primaria)` · `idx:140` `--ses-selo-texto` → `var(--cor-texto-sobre-primaria)` (9,72 / 6,41:1) · `idx:142` `--ses-esqueleto-linha` → `134px` (360) / `107px` (≥768) = `delta:29,31,35-36` = `02:12-16` = `01:175` = `05:20` (D-SES2-10) = `resumo:41`. **Esqueleto coerente:** re-calibrado 157→134 / 122→107 (`delta:35-36,42,139`) porque `.ses-notas` agora existe em A **e** B; `medicoes.json.salto` = 360: 480→481 (Δ1) · 1280: 390→389 (Δ1) nos 2 temas; `resumo.salto_a_b_360 = salto_a_b_1280 = 1`; `salto_falhas: 0`. **Sonda própria:** altura `#conta-sessoes` A **480** / B(1) **481** (360) e A **390** / B(1) **389** (1280) → **Δ 1 px**; `ss-01-b.html` 616, `ss-01-c.html` 317, `ss-02-a` 657 — iguais a `04` / `medicoes.json`. Selo vivo: `background-color: rgb(240, 178, 74)` (`--cor-primaria`, **não** a variante suave rejeitada). `delta` com **0** hex. |
| **REV28-03** — «disabled» residual | Atrito | **CORRIGIDO** | `grep -rn disabled` em `ux\29-sessions-ui` (`.md/.html/.css/.py/.mjs`) excluindo `aria-disabled` e o concat `sessoes-ui.css` → **5 linhas, todas proibições/DS:** `resumo:23` («0 `<button disabled>`»), `06:57` («Sem `disabled`»), `medir.mjs:227,272` (`if (b.disabled) falha`), `delta:96` («disabled tira o foco — REV26-02»). Textos corrigidos: `idx:87` («saindo = botão `aria-disabled=\"true\" aria-busy=\"true\"` (nunca `disabled`)»), `telas\_estados.html` caption «C81 · outro · saindo (aria-disabled=\"true\" + aria-busy)», `01:214` (§12, `aria-disabled`+`aria-busy` no SS-02 C), caption de `ss-01-e-linha-saindo`, `delta` cabeçalho C81. `grep disabled` em `idx` e `telas/*.html` fora de `aria-disabled` = **0**. |
| **REV28-04** — `ss-02-a` sem TX-03 | Polimento | **CORRIGIDO** | `telas/ss-02-a-1-outro.html`: `.ses-notas` com TX-03 (`grep -c "O aparelho onde você está agora só sai pelo botão"` = **1**) e TX-03c (`1`), abaixo do grupo C85; `01:220`, `03:22`, `05` D-SES2-08 (A–D) coerentes. Sonda: `nNotas: 2`, `txc: true` em `ss-02-a-1-outro.html`. |
| **REV28-05** — `AC-310` obsoleta | Polimento | **CORRIGIDO** | `06:10`: «após as **AC-343** — o SES3 começa em **AC-344**»; `grep AC-310` em `ux\29` = **0**. |
| **REV28-06** — «D-SES2-01…14» × 15 | Polimento | **CORRIGIDO** | `05:1` «D-SES2-01…15»; `00-index:13,28,78` idem; `grep "D-SES2-01…14"` = **0**. |
| **REV28-07** — 16 px × 28 px / 26 px × 24 px | Polimento | **CORRIGIDO** | `01:130`: respiro «= **28 px** `[V]` (16 da linha + 12 do gap `--esp-3`)»; `01:100`: selo «**24 px** (`min-height: 24px` em border-box)». `medicoes.json` → `respiroUltimoBotaoAteMassa: 28` (4× em `ss-01-b` e 4× em `ss-01-b-1-outro`), `selo: {w:105,h:24}` (4×); `04:107-110` e `03` idem. |
| **REV28-08** — contagem de `-rodape` | Polimento | **CORRIGIDO** | `03:23` e `03:24`: «4 + **2** `-rodape` (360)»; `03:28`: total 16 com a lista `ss-01-i-longos` 4 · `ss-02-b-2-outros` 2 · `ss-02-c-ocupado` 2 · `ss-02-d-offline` 4 · `ss-02-d-5xx` 4 (**sem** `ss-02-a`). `ls 03-dossiers/prints/*-rodape.png | wc -l` = **16**; `medicoes.json.observacoes` com «rodape» = **16**. |
| **REV28-09** — «1 região viva em todos os estados» | Polimento | **CORRIGIDO** | `04:123`: «**1** região de anúncio `[role=\"status\"][aria-live=\"polite\"]` (`.ms-sr`) por bloco … **Ressalva:** o estado A tem **2** `[role=\"status\"]` por desenho — o esqueleto (`role=\"status\" aria-busy=\"true\"`, SES1 `03` §4/§8) e o `.ms-sr`». Sonda: `#conta-sessoes [role=status]` = `["ses-esqueleto", "ms-sr|polite"]` em `ss-01-a` e `["ms-sr|polite"]` nas demais (7 amostras × 2 viewports) — esqueleto **não** mudou. |
| **REV28-10** — comentários do delta / `.ses-vivo` | Polimento | **CORRIGIDO** | `grep ses-vivo\|alvos-medidos` em `css/` e `medir.mjs` = **0**; `medir.mjs` procura só `.ms-sr[role=\"status\"]`; `delta` C88 «SEM role/aria-live … `.ms-sr[role=\"status\"][aria-live=\"polite\"]`» e `04-contraste-alvos-medicoes.md` (nome certo). |
| **REV28-11** — «destruivo» / «Onde» do C84 | Polimento | **CORRIGIDO** | `grep destruivo` em `ux\29` (`.md/.html`) = **0**; `idx:90` («não destrutivo») e `01:21`: «SS-01 B, E, F, H, I · SS-02 D · C = só frase». |
| **REV28-12** — datas no futuro / bucket «há N h» | Polimento | **CORRIGIDO** | `05:21` (D-SES2-11) e `05:31` (DIV-01) reescritos para o regime único de SES-46 (`03:72`); caso medido em `telas\_estados.html`: «C81 · outro · último uso «há 4 h» (bucket 1–24 h)» (`Firefox · Android`, `há 4 h` · `Entrou em 26/12/2026`; `gerar_catalogo.py:102,385`); `medicoes.json.estados.{escuro,claro}.alvos` = **21** (era 20), falhas 0; `03:29,56` registram o caso. |
| **REV28-13** — FIX-SES1 descrito em curso | Polimento | **CORRIGIDO** | `00-index:4,15,62` (base `56870ed` = FIX-SES1, R21b APROVADO 13/13; «Sincronia com o FIX-SES1»), `01-summary\resumo-ui.md` e `05:3,31,34-35` (DIV-01/04/05 fechadas citando `56870ed`). `grep "c7b4c21\|em curso\|AC-310\|D-SES2-01…14"` em `ux\29` (`.md/.html`) = **0**. |

**Conferência transversal (re-verificada, não só declarada):**
- **`sessoes-ui.css` = base + delta:** o concat **termina** com o delta (`endswith` do `extensoes-sessoes.css` normalizado = verdadeiro, 11 808 chars) e contém `ds.css`/`app.css`/`auth.css` do **HEAD** (`git show HEAD:app/web/src/styles/…`) normalizados — os três presentes (143 053 chars no total).
- **Overflow:** sonda em 7 amostras × 2 viewports = **0** em `documentElement` e **0** em `.ses-bloco`; `medicoes.json.resumo.overflow = 0` nos 66 quadros.
- **`medicoes.json.resumo` (HEAD `3219c03`):** `quadros 66 · prints 82 · textos_falhas 0 · ui_falhas 0 · alvos_abaixo 0 · alvos_48_falhas 0 · overflow 0 · aria_falhas 0 · reduced_motion_falhas 0 · salto_a_b_360 1 · salto_a_b_1280 1 · salto_falhas 0 · pares_falhas 0 · menor_texto 5.44 · menor_ui 3.23 · menor_foco 5.22 · falhas_total 0`.
- **Fora dos 13 (observações, sem efeito no veredito):** (a) `05:3` traz «**Data:** 2026-01-01» — já era assim em `79fd17a` (pré-FIX; o FIX não introduziu nem corrigiu); (b) o commit `9d67fb1` mistura `ux\04…07` de PU3 (acima).

---

## 3 · HEAD, limites e o que não verifiquei

- **HEAD:** início = fim da coleta `3219c03`; **no ato do commit** o HEAD era `780c86e` — subiram `3612cb3` («docs(ux): fecha a evidencia do SES3 com sha256 do Pages», só `evidencia\pos-fase-b\ses3-sessions-artefatos.md`) e `780c86e` («docs(ux): evidencia do PU3 (commit e Pages)», só `evidencia\pos-fase-b\pu3-push-artefatos.md`); `git log --oneline 3219c03..780c86e -- ux/29-sessions-ui` **vazio**. Objeto = `9d67fb1`; `git log 9d67fb1..780c86e -- ux/29-sessions-ui` vazio. Working tree limpo no commit. Este card commita `9baddfd` (só `R22b-SES2-fix.md`) + a nota de HEAD que o acompanha, e empurra ff.
- **Método:** greps de contagem/ocorrência no HEAD (TX-03c 16/16 + `_estados` 2×; `disabled` residual; `ses-vivo`/`alvos-medidos`/`destruivo`/`c7b4c21`/`AC-310`/`D-SES2-01…14` = 0); leitura das linhas citadas de `01…06`, `00-index`, `resumo`, `index.html` §3/§5, `delta`; `medicoes.json` (resumo, `salto`, `estados`, `observacoes`, medidas de `ss-01-b`/`ss-01-b-1-outro`); conferência do concat por `git show HEAD:`; **sonda própria em Chromium** (2027-01-01, `browser_exec`/CDP, `file://` das amostras): alturas A/B(1)/B/C/E/429/SS-02 A em 360 e A/B(1) em 1280, overflow, `.ses-notas` × TX-03c, cor do selo, `[role=status]` por estado.
- **Não verifiquei:** reexecução do `medir.mjs` (depende do Playwright de `app\e2e`; os números do `medicoes.json` foram aceitos onde a sonda independente não alcançou — pares de token completos, folha de estados a 1100, reduced-motion); inspeção visual dos 82 PNGs (só dimensões/contagem herdadas do R22 e do FIX); leitor de tela real; Safari/iOS/Firefox/alto contraste/zoom 200 %; app real (`app\web`, SES5); o que SES3 (`ux\04…08`, `3219c03`) já propagou do pacote; `web\` do original (proibido).
- **Fronteira:** o FIX não toca `ux\28` (SES1), `app\`, `decisoes\` nem outro pacote de `ux\`; `ux\29-sessions-ui` não foi tocado por nenhum commit posterior.

---

## 4 · SOURCES (NAVEGAÇÃO — RE-REVIEW)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R22-SES2-sessions-ui.md
 -> Revisão-origem: REV28-01…13 (linha base deste re-review)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixses2-r22.md
 -> Evidência do FIX-SES2: status item a item, decisões (esqueleto 134/107, .ses-notas em A/D, «há 4 h»), verificação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\index.html:87,90,138,140,142
 -> Catálogo 1:1 §3 (C81 aria-disabled, C84 notas/Onde) e §5 (tokens)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md:21,100,130-132,173,175,212-223
 -> C84 Onde, selo 24 px, respiro 28 px, .ses-notas/TX-03c, esqueleto 134/107, matriz de estados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\02-tokens-novos.md:12,14,16,36,39
 -> Tokens do selo e do esqueleto (fonte do REV28-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\03-telas-e-estados.md:11-29,47,56,61,72
 -> Amostras, -rodape, notas em todos os estados, copy TX-03c, regime de datas e caso «há 4 h»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md:107-110,123
 -> Selo 105×24, respiro 28 px, região de anúncio e ressalva do estado A (REV28-09)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\05-decisoes-e-divergencias.md:1,3,20-21,31,34-35
 -> D-SES2-01…15, base 56870ed, D-SES2-10/11, DIV-01/04/05
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\06-handoff-ses3-ses5.md:10,57
 -> AC-343/AC-344, proibição de disabled
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\css\extensoes-sessoes.css:29-42,139,96 · css\sessoes-ui.css (concat)
 -> Tokens vivos, esqueleto 134/107, proibição/sem «disabled»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\medir.mjs:80-82,227,272 · prints\medicoes.json (resumo, salto, estados, observacoes)
 -> TX03C no EXIGE dos 16 slugs; guardas de disabled; medição
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\telas\ss-*.html (16) · _estados.html
 -> TX-03c 16/16 + 2× na folha; caption «aria-disabled»; caso «há 4 h»
```
