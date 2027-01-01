# FIX-PT-D · Validação (saídas reais)

Diretório `app\server` · Node `v26.15.1` · Windows · 2026-12-31 23:52–23:55 (local).

```
$ node scripts/catalog-ptbr.mjs --check          # exit 0
overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto
  - conditions/blinded
  - conditions/charmed
  ... (198 ids listados)
```

```
$ node scripts/i18n-lint.mjs                     # exit 0
invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto
```

```
$ cd app\server && npm test                      # exit 0
 Test Files  32 passed (32)
      Tests  235 passed (235)
   Start at  23:55:36
   Duration  7.74s
```

Baseline **antes** da edição (23:51, mesmo worktree): `32 passed (32) · 235 passed (235)` (8,87 s). A revisão PT-6 registrou `229/229` no HEAD `6bdf020`; desde então outros cards somaram testes no worktree compartilhado (não é deste card).

```
$ sha256sum catalog/srd-5.2.1.json catalog/pt-BR/catalog.pt-BR.json catalog/pt-BR/manifest.pt-BR.json catalog/pt-BR/glossario.json
20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b *catalog/srd-5.2.1.json
fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083 *catalog/pt-BR/catalog.pt-BR.json
cbf4490c3d302cd6d2003cc925ace41c4aa9213856a285dc2466c49362504639 *catalog/pt-BR/manifest.pt-BR.json
227488f3a7ad05da0667d01b0494cd042e71b314bb1ff5f89e4268d8c39c48ad *catalog/pt-BR/glossario.json
```

`glossario.json` antes da edição: sha256 `983155ba7941466928c66ec332907e5e030abe8e83acd512d7cfdceb3225a1da` (10.444 bytes) → depois `227488f3…` (13.333 bytes).

```
$ git diff --numstat -- app/server/catalog/pt-BR/glossario.json evidencia/pos-fase-b/pt5-fase2.md
73	5	app/server/catalog/pt-BR/glossario.json
1	1	evidencia/pos-fase-b/pt5-fase2.md
```

```
$ git diff -U0 -- app/server/catalog/pt-BR/glossario.json | grep '^@@'
@@ -226 +226 @@
@@ -231 +231 @@
@@ -236 +236 @@
@@ -241 +241 @@
@@ -301 +301 @@
@@ -332,0 +333,68 @@
```

Scripts de verificação (rodados nesta sessão):
- contagem na prosa: `36/36` termos da fase 2 batem; `bad: []`; `git diff` dos 24 termos antigos = 0.
- siglas: `{'CA': 1, 'CD': 2, 'PV': 1, 'MOD': 1, 'RES': 1, 'XP': 1, 'ND': 1, 'BP': 1}` no `higher_level` de `spells/find-steed`; no overlay PT inteiro: CA 8, CD 14, PV 1, MOD 1, RES 1, XP 1, ND 1, BP 1.
- `node -e` no glossário: `termos` = 60; `ocorrencias.metodo` = `prosa`; `siglas` = `CA/CD/PV/MOD/RES/XP/ND/BP`.

SOURCES (NAVEGAÇÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\catalog-ptbr.mjs
 -> validador do overlay/manifesto/glossário (--check)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> lint de invariantes EN×PT
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> arquivo editado (5 números + ocorrencias + siglas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-d.md
 -> evidência espelho com o script da contagem (§2)
