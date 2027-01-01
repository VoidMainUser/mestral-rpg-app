# FIX-PT-I · Resumo (1 tela)

**O que mudou:** 14 trocas de string em 8 campos `descricaoPt` do overlay (`magic-items/*` A–L) + 1 linha no glossário (`regras.fase7`: (12) anotada, (14) nova) + manifest regenerado (LF) + 3 pontos de rastreabilidade da evidência do PT-17 (`pt17-fase7.md:47`, `:56`; `amostras-e-anomalias.md:113`).

| REV40 | O que era | Correção |
|---|---|---|
| 01 (A) | e2e 18 fixava `defender` «sem tradução» | **fora do DESTINO** — o FIX-E2E18 (`84a9040`) passou para `vorpal-sword` e o **PT-19 (`2821d4d`) traduziu `vorpal-sword`** → rodei a spec: **12 passed · 2 failed** (`:110`) → card de e2e |
| 02 (A) | lint cego para `desc` array em `magic-items` | **fora do DESTINO** (`app\server\scripts\i18n-lint.mjs:80-85`) — segue só EN vazio nos 277 |
| 03 (P) | Force → «dano de energia» / `energia` em 3 itens | «dano de força» (`ammunition-of-slaying`, `bag-of-beans` 2×) e `\| 4 \| força \|` (`armor-of-resistance`) — 4 strings |
| 04 (P) | «vivos que respiram» (base, `-1`) × «vivos e que respiram» (`-2/-3/-4`) | forma única nas 5 = «guerreiros vivos e que respiram» — 2 strings (`:6046`, `:6050`) |
| 05 (P) | `deck-of-illusions` «Quem compra a carta» (2×) | «Quem saca a carta» / «quem saca a carta» — 2 strings |
| 06 (P) | caixa: `berserker/ettin/troll`, «Escalada de Aranha.», «**_Chamar Dragões._**»/«**_Destruindo um Orbe._**» | «Berserker»/«Ettin»/«Troll», «Escalada de aranha.», «**_Chamar dragões._**»/«**_Destruindo um orbe._**» — 6 strings |
| 07 (P) | 4.203/4.041 e 3.144/3.027; «dano de força restaurado» (não estava); `shield-of-missile-attraction` no recorte | 5.966/5.444 e 4.308/3.890; nota «efetivado no FIX-PT-I, REV40-03» (e trompas, REV40-04); 5 `animated-shield` + 3 `arrow-catching-shield` + 1 `bracers-of-defense` |

**Drift/decisão:** forma das trompas = `-2/-3/-4` (maioria); `magic-items` 277/277 traduzidos, então não há mais item mágico para o papel de «sem tradução» (sobra: 120 registros só EN — `classes` 12, `subclasses` 12, `subspecies` 24, `backgrounds` 4, `traits` 68; ex. `classes/fighter`).

**Verificação:** `catalog-ptbr --write` (manifest `7f91e2cd…`/912458 B) · `--check` 1206/1206 exit 0 · `i18n-lint` 1206/1206 exit 0 · `npm test` **35/35 arquivos · 325/325** · auditoria própria 123 A–L: dados/números/linhas/`|`/`**`/`*` 123/123; templates EN-idênticos: 13 grupos, 0 divergência; overlay 8/8 linhas, 1198/1206 entradas `deep-equal` ao HEAD; snapshot `20cab21f…` intocado; sem push.

**Aberto (código/teste, não tocado):** REV40-01 (e2e `18-pt2-traducao.spec.mjs` — novo exemplo «sem tradução», ex. `classes/fighter`), REV40-02 (`i18n-lint.mjs` `recordDescriptionEN` aceitar `desc`). Docs de estado (`README.md:3`, `:261`, `proposta.md:3`) seguem com drift de contagens (fora do DESTINO).
