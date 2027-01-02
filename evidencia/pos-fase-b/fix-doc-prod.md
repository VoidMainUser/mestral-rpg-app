# FIX-DOC-PROD · Frase de produção real pós-deploy (v18/1.326) + observações do R-PT-K (REV42-03)

**Card:** FIX-DOC-PROD (`t_c67ca20d`) · **Data:** 2027-01-02 (BRT)
**Origem:** R-PT-K (`app\docs\fase-b\traducao-srd\revisao-fase8b.md:43-59`, commit `d65c25a`) — **REV42-03 aberto (parcial)**: a frase de produção do README (`:3`, `:229`, `:261`) dizia «no ar a release v14 … 432 entradas — fases 4–8 ainda sem deploy».
**HEAD de partida:** `cf67f8e` (`docs(evidencia): numeros da coluna Antes do FIX-BLOCOSPT (REV44-01)`); `git status --porcelain` inicial = só `M evidencia/pos-fase-b/deploy-r3b.md` (registro do DEP-R3b, incluído neste commit, como pediu o orchestrator).
**DESTINO editado:** `README.md` · `app\server\catalog\pt-BR\glossario.json` · `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md` · `evidencia\pos-fase-b\deploy-r3b.md` (já modificado pelo card pai) · esta evidência.
**Intocado:** `app\server\src\**`, `app\server\scripts\**`, `app\server\test\**`, `app\web\**`, `app\e2e\**`, `catalog.pt-BR.json`, `manifest.pt-BR.json`, `srd-5.2.1.json`; `web\` do original (não lido); sem `kanban_create`; **commit local, sem push**.

---

## 1 · Estado real de produção (lido da evidência de deploy mais recente)

Fonte: `evidencia\pos-fase-b\deploy-r3b.md` §6 (linhas 125–234, DEP-R3b `t_d2e89306`, fechado 02/01/2027) + `app\server\catalog\pt-BR\manifest.pt-BR.json` do HEAD.

| Fato | Valor real | Evidência |
|---|---|---|
| Release no ar | **v18** `complete` (`iad`), imagem `registry.fly.io/mestral-rpg:deployment-01MBAFQB4MEM9831Y27W2NSW13` | `deploy-r3b.md:191-195` |
| Commit no ar = HEAD | **`cf67f8e`** (`cf67f8ee7f76da7c9cc5f8b60f9d6a902c92c1af`) | `deploy-r3b.md:191`, `:223-226` |
| Entradas no overlay em produção | **1.326** (= catálogo completo, 14 categorias, **fases 1–8**) | `manifest.pt-BR.json` (`entries: 1326`, sha256 `045ddbfa…`, 998.488 B); `deploy-r3b.md:253`; `i18n-lint` 1326/1326 |
| Fases no ar × só no repo | **todas (1–8) no ar** — nenhuma fase da tradução pendente de deploy | idem |
| Schema do banco | `017-sessions-user-agent.sql` | `deploy-r3b.md:196` (`/api/health`) |
| CI do commit no ar | run `53254849204` verde (test-server 347, test-web 425, e2e 258/0/0, i18n-lint 1326/1326) | `deploy-r3b.md:162-171` |
| Smoke v18 | 7/7 PASS, 0 bloqueadores | `deploy-r3b.md:199-213` |

**Contra o texto antigo:** v14 era 31/12/2026 (`37defc1`, **15** entradas — `revisao-fase8b.md:55`); v17 (01/01/2027, `497773c`, 929 entradas = fases 1–6) e v18 (02/01/2027, `cf67f8e`, 1.326 = fases 1–8) já levaram fases 4, 5c, 6, 7, 7b e 8 ao ar. A afirmação «432 entradas» e «fases 4–8 sem deploy» era falsa nas duas pontas.

---

## 2 · REV42-03 — frase de produção corrigida (`README.md`)

| Linha | Antes | Depois | Evidência do fato |
|---|---|---|---|
| `README.md:3` | «Estado atual (31/12/2026) … no ar a release **v14** de 31/12/2026 BRT, com 432 entradas — as fases 4–8 estão no repositório, ainda sem deploy» | «Estado atual (**02/01/2027**) … **no ar a release v18** de 02/01/2027 BRT (commit `cf67f8e`), com as **1.326 entradas** — fases 1–8 todas em produção, nada da tradução pendente de deploy; `evidencia\pos-fase-b\deploy-r3b.md` §6.4» | `deploy-r3b.md:191-196`, `manifest.pt-BR.json` |
| `README.md:229` | «**Pós-Fase B no ar:** … (fases 1, 1b, 2 e 3 = 432 entradas na release v14). **No repositório:** … fases 1–8 com revisão independente (ainda sem deploy)» | «**Pós-Fase B no ar:** … — **catálogo completo (1.326/1.326 entradas, fases 1–8)** na release **v18** de 02/01/2027 (commit `cf67f8e`; … §6.4). **No repositório:** … fases 1–8 com revisão independente; **toda ela já no ar** (nada da tradução pendente de deploy)» | idem |
| `README.md:261` | «… no ar só a release v14 (fases 1–3 = 432 entradas) — proposta em …» | «… **no ar a release v18** (02/01/2027, commit `cf67f8e`) com as **1.326 entradas** (fases 1–8) — proposta em …» | idem |
| `README.md:7` *(linha vizinha do mesmo fato)* | «release **v14** (31/12/2026) … schema **`014-auth-v2.sql`**» | «release **v18** (02/01/2027) … schema **`017-sessions-user-agent.sql`**» | `deploy-r3b.md:196`, `:191-195` |

- `app\docs\fase-b\traducao-srd\proposta.md:3` **não** diz o mesmo: seu carimbo já é «Status (02/01/2027)» e não cita release/entradas de produção (`grep -n "v14\|432\|sem deploy"` = 0 linhas) → **sem edição** (registro apenas).
- `README.md:7` entrou por ser a mesma afirmação de produção (release + schema) na tabela «Onde/Endereço»; deixá-la em v14 ao lado do `:3`/`:229`/`:261` em v18 criaria contradição interna.

---

## 3 · Observações (baratas) do R-PT-K

| # | Onde | Antes | Depois | Por que |
|---|---|---|---|---|
| 1 | `README.md:227` «Última entrega registrada» | fase 3 (PT-9, `0feb6fb`, 31/12/2026) + FIX-PT-E; «antes dela … deploy v14» | deploy **v18** (DEP-R3b, 02/01/2027, `cf67f8e`, 1.326 entradas no ar) ← FIX-BLOCOSPT (`fa06448`) ← PT-23 (`3e4cb96`); antes deploy v17, FIX-R3 (`497773c`), FIX-SEARCH (`99d2652`) | `deploy-r3b.md:136-160` (tabela dos 25 commits), `fix-blocospt.md`, `pt23-prosa-classes-backgrounds.md` |
| 2 | `glossario.json:22` `regras.fase8` (1) | «`classes` (12), `backgrounds` (4) e `subspecies` (24) só têm `nomePt` … paths fora da lista fechada do validador (`catalog-i18n.js:40-56`)» | «`classes` (12) e `backgrounds` (4) só tinham `nomePt` no PT-21 … a prosa aninhada deles (122 caminhos, 16.813 chars EN → 18.713 chars PT) foi aberta pelo FIX-I18N-PATHS (`5066310`, `OVERLAY_PROSE_DEEP_PATHS` em `catalog-i18n.js:69-79`, aceita em `isOverlayProsePath` `:116-121`) e traduzida no PT-23 (`regras.fase8b`), com `campos` nos 16 registros; `subspecies` (24) só têm `nomePt` porque a prosa deles é só referência a `traits`» | `app\server\src\catalog-i18n.js:69-79` (`OVERLAY_PROSE_DEEP_PATHS`, 9 templates) e `:116-121` (`isOverlayProsePath`); `regras.fase8b` `:23`; overlay real: 16 registros com chaves `nomePt,campos`; `subspecies` 24/24 só `nomePt` |
| 3 | `ids-fase8.md` `:11-22` (12 `classes`) e `:74-77` (4 `backgrounds`) | 16 linhas «— (só `nomePt`: sem campo de prosa)» | cada linha com `campos` N caminhos e chars EN → PT (ex.: `classes/barbarian` 3 / 156 → 174; `classes/bard` 16 / 1.958 → 2.180; `backgrounds/soldier` 2 / 183 → 206), medidos no snapshot × overlay do HEAD | probe Node (mesmas funções de resolução do validador): **122 caminhos / 16.813 → 18.713 chars** — bate com `pt23-prosa-classes-backgrounds.md:14-27` |
| 4 | `ids-fase8.md:5` (nota de método) | só «As 80 linhas com `descricaoPt` … seguem este formato» | nota nova «**Atualização (PT-23, `3e4cb96`):** as 16 linhas de `classes`/`backgrounds` … têm agora `campos` — total **122 caminhos / 16.813 chars EN → 18.713 chars PT** …; `subspecies` (24) seguem só com `nomePt`» | idem |

**Medição por registro (snapshot × overlay, HEAD `cf67f8e`):**

| Registro | Caminhos `campos` | Chars EN → PT | | Registro | Caminhos | Chars EN → PT |
|---|---:|---:|---|---|---:|---:|
| `classes/barbarian` | 3 | 156 → 174 | | `classes/rogue` | 3 | 265 → 278 |
| `classes/bard` | 16 | 1.958 → 2.180 | | `classes/sorcerer` | 12 | 1.932 → 2.184 |
| `classes/cleric` | 13 | 1.975 → 2.202 | | `classes/warlock` | 13 | 2.187 → 2.339 |
| `classes/druid` | 13 | 2.015 → 2.246 | | `classes/wizard` | 12 | 1.951 → 2.129 |
| `classes/fighter` | 3 | 334 → 378 | | `backgrounds/acolyte` | 1 | 120 → 128 |
| `classes/monk` | 9 | 399 → 457 | | `backgrounds/criminal` | 1 | 105 → 119 |
| `classes/paladin` | 10 | 1.520 → 1.722 | | `backgrounds/sage` | 1 | 120 → 119 |
| `classes/ranger` | 10 | 1.593 → 1.852 | | `backgrounds/soldier` | 2 | 183 → 206 |
| **Total** | **122** | **16.813 → 18.713** | | | | |

---

## 4 · Validação (execução real, 02/01/2027)

| Verificação | Comando | Resultado |
|---|---|---|
| Lint de invariantes | `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **rc 0** |
| Validador estrito | `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **rc 0** |
| Overlay/manifest/snapshot | `git diff --stat` | **0 mudança** em `catalog.pt-BR.json`, `manifest.pt-BR.json`, `srd-5.2.1.json` (só README, glossário, ids-fase8, deploy-r3b, esta evidência) |
| JSON | `python json.load(glossario.json)` | válido |
| EOL | bytes dos 4 arquivos editados | **LF** (0 CRLF) |
| Varredura da frase antiga | `grep -n "v14\|432\|sem deploy" README.md app\docs\fase-b\traducao-srd\proposta.md` | **0** linhas |
| Linhas «só `nomePt`» em `ids-fase8.md` | `grep -c` | **24** (só `subspecies`) + 1 na nota explicativa |

---

## 5 · Observações fora do DESTINO (não corrigidas)

- **Contagens de testes no README estão defasadas** (mesmo tipo de drift, outro card): `README.md:42` («35 arquivos · 319/319; web 24 arquivos · 241/241»), `:94`, `:95`, `:219`, `:271` × CI real do `cf67f8e` (**server 35 arquivos · 347**, **web 34 arquivos · 425** — `deploy-r3b.md:166-167`).
- **Carimbos de outras seções do README** seguem «31/12/2026»: `:145` («Pendências do dono (estado em 31/12/2026)»), `:207` («Contagens resumidas (conferidas no disco em 2026-12-31)»), `:233` («Propostas futuras (em aberto — 31/12/2026)») — o card pedia só o carimbo «Estado atual».
- `README.md:261` cita «polimentos em `fixpt-a`…`fixpt-k`» — depois dele há `fixpt-l` (`cf065b9`) e `fix-blocospt` (`fa06448`).
- `README.md:112`/`:166` «88 rotas» × «96 rotas HTTP» (`:94`, `:218`) — divergência pré-existente entre `docs/api/referencia.md` e a contagem do contrato; não medida nesta rodada.
- `app\docs\fase-b\traducao-srd\revisao-fase8b.md` (R-PT-K) não foi tocado: o veredito de REV42-03 fecha na revisão seguinte, não aqui.

---

## 6 · Diff e commit

- `git diff --stat`: `README.md` 5/5 (5 edições em 5 linhas) · `glossario.json` 1/1 (1 linha) · `ids-fase8.md` 17/17 (17 linhas: 16 do corpo + a nota `:5`) · `deploy-r3b.md` 123/2 (incluído como estava no working tree, herdado do DEP-R3b, sem edição minha) · esta evidência (nova).
- **Commit local** (sem push): `docs: frase de producao real (vN/entradas/fases) e observacoes do R-PT-K`.
- **REV42-03 fechado:** a frase de produção (release, commit, entradas, fases no ar × só no repo) passa a dizer a realidade pós-DEP-R3b — **v18 / `cf67f8e` / 1.326 entradas / fases 1–8 todas no ar** — nas 4 linhas do README que afirmavam o estado de produção.
