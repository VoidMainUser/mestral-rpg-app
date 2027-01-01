# PT-15 · Validação (saídas reais, `app/server`, 2027-01-01)

## Comandos do projeto

| Comando | Saída real |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `{"level":"warn",...,"code":"overlay_manifest_bytes_mismatch",...}` (esperado: o manifesto ainda apontava a versão anterior) → `manifest escrito: pt-BR\manifest.pt-BR.json (929 entradas, sha256 c949f6a5a6c3…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0; lista os 929 ids, incluindo `spells/arcane-eye` … `spells/wish`) |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| `cd app\server && npm test` (2ª execução) | `Test Files  35 passed (35)` · `Tests  323 passed (323)` (9,36 s) |
| `cd app\server && npm test` (1ª execução, baseline) | `Test Files  1 failed | 34 passed (35)` · `Tests  2 failed | 321 passed (323)` — só as 2 expectativas de ranking de busca («escudo» e «bola de fogo»), atualizadas em §6.1 da evidência |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 B, intocado) |
| `sha256sum app/server/catalog/pt-BR/*.json` | overlay `c949f6a5a6c323e67860f227b4f98e42d6203b9b9182b923e37fbb17e625b863` (668.164 B) · glossário `4489651f38dd92262a68049c48f35f16e50c5bdb1003104bb2fb9d308eecaa9f` (58.869 B) · manifesto `122bca56851171359cfd148b9f4cada51d998522b3b7998b11ada5aa117d4b15` (327 B) · canônicos `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (766 B, inalterado) |
| `git diff --numstat` | `753 0` overlay · `88 3` glossário · `3 3` manifesto · `31 9` `catalog-i18n.test.js` · `3 3` `i18n-lint.test.js` |

**Pós-FIX-PT-H (revisão PT-16, REV38-02…07; 2027-01-01):** overlay `668.126 B` / sha256 `30c74bddc79e087b30161c90324aa615303509d952c481ef3e3dbee4daa09896` (5.614 linhas, LF; = `manifest.pt-BR.json`) · glossário `60.526 B` / `09e32e0e936370e3cebc3f122c1a4c5bd8b652347d6973d768a7f7ef995c632c` (1.042 linhas; `regras.fase6` ganhou (12)) · manifesto `35ccfaf68cb23f19589a742d3e9c79a9e7a8b7f122e8665b6f6742baad5e2992` (327 B) · snapshot e canônicos intocados. Saídas reais em `evidencia\pos-fase-b\fixpt-h.md` §4.

## Verificação editorial própria (script, 200/200 campos)

| Critério | Resultado |
|---|---|
| multiconjunto de dados EN = PT (nas duas direções) | **200/200** |
| multiconjunto de números EN = PT (nas duas direções) | **200/200** |
| separadores de parágrafo `\n` + espaços idênticos | **200/200** (6 campos com `\n   `; 4 com `\n\n`; total `\n` 438 EN = 438 PT) |
| linhas de tabela / `|` idênticos | **200/200** (12 campos, 292 `|`) |
| `•` bullets | **200/200** (5 campos, 27 `•`) |
| `—` do EN presentes (PT pode ter a mais) | ok (8 EN → 27 PT; `–`/`−` não ocorrem no recorte) |
| texto igual ao EN | 0 |
| HTML / placeholder / `**` / `*` | 0 |
| apóstrofo curvo `’` no PT | 0 |
| maior campo PT | `spells/wish` `descricaoPt` 3.748 chars (EN 3.464) |
| razão PT/EN | média 1,077 nos **200 campos** · mín. 0,934 (`spells/arcane-hand` `higher_level`) · máx. 1,342 (`spells/banishment`/`charm-monster`/`freedom-of-movement`/`hold-monster` `higher_level`); nas **156 `descricaoPt`**: mín. 0,967 (`spells/prismatic-spray`) · máx. 1,227 (`spells/blight`) (REV38-05) |
| grupos de frase-template EN com PT divergente | 20 antes → **0** depois das 34 harmonizações (sobram só diferenças de gênero/pronome) |

## Probe `catalog.js` (script temporário, apagado depois)

```
overlay loaded 929 {"locale":"pt-BR","status":"loaded","code":null,"entries":929}
spells/wish | name: Wish | i18n: locale,nomePt,descricaoPt | nomePt: Desejo | campos: 0
spells/banishment | name: Banishment | i18n: locale,nomePt,descricaoPt,campos | nomePt: Banimento | campos: 1
spells/geas | name: Geas | i18n: locale,descricaoPt,campos | nomePt: - | campos: 1
spells/giant-insect | name: Giant Insect | i18n: locale,nomePt,descricaoPt,campos | nomePt: Inseto Gigante | campos: 1
spells/clone | name: Clone | i18n: locale,descricaoPt | nomePt: - | campos: 0
monsters/aboleth | name: Aboleth | i18n: locale,campos | nomePt: - | campos: 11
banishment.description EN intacta: One creature that you can see within range must succeed on a
banishment.higher_level EN intacta: You can target one additional creature for each spell slot l
desejo -> spells/wish [Desejo] | spells/befuddlement [Embotamento] | spells/disintegrate [Desintegrar]
banimento -> spells/banishment [Banimento]
parede de fogo -> spells/wall-of-fire [Parede de Fogo] | magic-items/helm-of-brilliance | magic-items/ring-of-elemental-command
bola de fogo -> spells/delayed-blast-fireball [Bola de Fogo com Atraso] | spells/fireball | magic-items/necklace-of-fireballs
restauração maior -> spells/greater-restoration [Restauração Maior] | spells/befuddlement [Embotamento] | spells/contact-other-plane [Contatar Outro Plano]
enxame de meteoros -> spells/meteor-swarm [Enxame de Meteoros]
tempestade de gelo -> spells/ice-storm [Tempestade de Gelo] | spells/ice-knife [Faca de Gelo] | magic-items/frost-brand
```

## Lotes (verificador próprio `check_chunk.py`, todos `OK`)

| Chunk | Magias | Campos | Chars EN | Faixa | Checker |
|---:|---:|---:|---:|---|---|
| 1 | 25 | 35 | 17.630 | `spells/arcane-eye` … `spells/locate-creature` | `OK spells=25 fields=35 missing_ids=0 violations=0` |
| 2 | 21 | 31 | 17.335 | `spells/phantasmal-killer` … `spells/creation` | `OK spells=21 fields=31 missing_ids=0 violations=0` |
| 3 | 20 | 29 | 17.716 | `spells/dispel-evil-and-good` … `spells/summon-dragon` | `OK spells=20 fields=29 missing_ids=0 violations=0` |
| 4 | 19 | 26 | 17.123 | `spells/telekinesis` … `spells/globe-of-invulnerability` | `OK spells=19 fields=26 missing_ids=0 violations=0` |
| 5 | 19 | 23 | 17.288 | `spells/guards-and-wards` … `spells/arcane-sword` | `OK spells=19 fields=23 missing_ids=0 violations=0` |
| 6 | 18 | 21 | 17.687 | `spells/conjure-celestial` … `spells/symbol` | `OK spells=18 fields=21 missing_ids=0 violations=0` |
| 7 | 19 | 20 | 17.093 | `spells/teleport` … `spells/astral-projection` | `OK spells=19 fields=20 missing_ids=0 violations=0` |
| 8 | 15 | 15 | 17.370 | `spells/foresight` … `spells/wish` | `OK spells=15 fields=15 missing_ids=0 violations=0` |
| **Total** | **156** | **200** | **139.242** | | |
