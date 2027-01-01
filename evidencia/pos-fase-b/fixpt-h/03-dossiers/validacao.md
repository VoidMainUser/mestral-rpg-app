# FIX-PT-H · Validação (execução real, 2027-01-01, `app/server`)

Arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json` (6 campos, 14 trocas de string), `glossario.json` (`regras.fase6` (12)), `manifest.pt-BR.json` (regenerado).

| Comando | Resultado |
|---|---|
| `node scripts/catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (929 entradas, sha256 30c74bddc79e…)` |
| `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts/i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (10,17 s) — igual ao baseline do PT-15 (35/323); 0 teste alterado |
| `sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json` | `30c74bddc79e087b30161c90324aa615303509d952c481ef3e3dbee4daa09896` (668.126 B, 929 entradas, 5.614 linhas, LF) = `manifest.pt-BR.json.sha256` |
| `sha256sum app/server/catalog/pt-BR/glossario.json` | `09e32e0e936370e3cebc3f122c1a4c5bd8b652347d6973d768a7f7ef995c632c` (60.526 B, 1.042 linhas, 151 termos) |
| `sha256sum app/server/catalog/pt-BR/manifest.pt-BR.json` | `35ccfaf68cb23f19589a742d3e9c79a9e7a8b7f122e8665b6f6742baad5e2992` (327 B; `entries 929`, `bytes 668126`) |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B) |
| `sha256sum app/server/catalog/pt-BR/nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (não alterado) |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **6/6** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt15-fase6.md` 10/10 · `pt15-fase6\00-index.md` 1/1 · `resumo-docs.md` 1/1 · `amostras-e-anomalias.md` 7/5 · `validacao.md` 3/1 (+ `fixpt-h.md`, `fixpt-h/**`) |

## Antes (HEAD `8445a1a`)

- overlay `c949f6a5a6c323e67860f227b4f98e42d6203b9b9182b923e37fbb17e625b863` · **668.164 B** · 5.614 linhas (LF)
- glossário `4489651f38dd92262a68049c48f35f16e50c5bdb1003104bb2fb9d308eecaa9f` · **58.869 B** · 1.042 linhas
- manifesto `122bca56851171359cfd148b9f4cada51d998522b3b7998b11ada5aa117d4b15` · 327 B · `bytes 668164`

## Auditoria EN×PT pós-fix (script próprio)

- 6 entradas alteradas (`spells/awaken`, `spells/create-undead`, `spells/dominate-monster`, `spells/dominate-person`, `spells/mirage-arcane`, `spells/reincarnate`) — 6 campos, 14 trocas de string; as outras **923** entradas `deep-equal` ao HEAD `8445a1a`, mesma ordem e mesmas chaves; `spells/wish` segue com `i18n` (`:5609-5611`).
- Paridade nos 6 campos: multiconjunto de dados (`\d+d\d+`) 6/6 igual; números 6/6 iguais nas duas direções; `|`/`\n`/`**` 6/6 preservados; `git diff` só nas 6 linhas (round-trip JSON em LF conferido).
- Comparação por frase (200 campos, split `(?<=[.!?])\s+`): 60 frases EN repetidas entre campos → 2 grupos divergentes, ambos legítimos: `Multiattack.` de `giant-insect` × `summon-dragon` (frases EN diferentes) e «ele» × «ela» (`harm` × `sunbeam`/`sunburst`). Dominate trio e frase do lago: 0 divergência.
- Reconferência: chars EN 139.242 → PT 148.521 (desc 140.258 + hl 8.263; pré-fix 148.555 = 140.264 + 8.291); palavras 26.548 × 25.104; razão 1,077 (min 0,934 `arcane-hand` hl; max 1,342 `banishment`/`charm-monster`/`freedom-of-movement`/`hold-monster` hl; descrições 0,967–1,227); `—` EN 8 / PT 27 (10 campos novos; `teleport` 8 = 8); `1/2` 2=2 (`forcecage`); `10+` 1=1 (`commune-with-nature`); `5+`/`20+` 0=0.
- Contagens de termos (§2.6 do `fixpt-h.md`; `\b`, caixa insensível, PT aceita plural): saving throw 105→138 · advantage 9→9 · disadvantage 9→9 · spell slot 51→52 · Hit Points 51→58 · Temporary Hit Points 9→9 · Hit Point maximum 6→7 · Bright Light 6→6 · Dim Light 4→4 · Emanation 11→11 · Cylinder 13→13 · Sphere 32→32 · Cube 14→17 · Difficult Terrain 10→11 · GM 25→25 · Bonus Action 10→10 · Concentration 7→7 · Long Rest 8→8 · spell save DC 12→12 · spellcasting ability 9→9 · Challenge Rating 9→9 · Darkvision 4→4 · Truesight 3→3 · Blindsight 2→2.
