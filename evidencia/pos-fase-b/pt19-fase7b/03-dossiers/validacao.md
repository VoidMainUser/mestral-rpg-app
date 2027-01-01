# Validação — fase 7b (PT-19, `magic-items` M–Z)

Execução real em 2027-01-01, de `app\server` (Windows, git-bash).

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_bytes_mismatch` → `manifest escrito: pt-BR\manifest.pt-BR.json (1206 entradas, sha256 833502ab1f9d…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0; lista os 1206 ids) |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** — 1ª execução antes dos ajustes: 7 falhas (2 de contagem 1052→1206 e 5 de estado/busca, todas esperadas); **0 assert afrouxado** |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B) |
| overlay × manifest | overlay `833502ab1f9d1174a5d4cecc3295ba13a5b0b5f4255b17a82c229bec8d5f22ef` (912.462 B, 6.721 linhas, 1.206 entradas) = `manifest.pt-BR.json.sha256`; manifesto `c089000d79590897d82ed065265671a0d2e78a6d87bd599a818552aa46086331` (328 B, LF) |
| `glossario.json` | `faa51a81d59bc36e35b526d3d7a63700ec06ed00a522a6a8790ccc9a25a70083` (86.642 B, 1.278 linhas, 190 termos, +17; blob LF) |
| `nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (não alterado) |
| `git diff --numstat` | overlay 616/0 · glossário 106/3 · manifest 3/3 · `catalog-i18n.test.js` 42/24 · `i18n-lint.test.js` 3/3 (+ esta evidência e a pirâmide) — zero alteração em `app\server\src`, `app\server\scripts`, `app\web`, `app\e2e`, `nomes-canonicos-EN.json`, `srd-5.2.1.json` |
| verificador próprio (`check_chunk.py`, 10 lotes, EN×PT por item) | `OK` nos 10 chunks (`OK: 12/12`, `8/8`, `25/25`, `19/19`, `16/16`, `19/19`, `10/10`, `16/16`, `19/19`, `10/10` itens, `0 violacao`) e `0 violacao` no agregado dos 154 itens (linhas, `|` por linha, `**`/`*`/`\*`, dados e números nas duas direções, termos proibidos, canônico, HTML, placeholder, apóstrofo curvo, razão de tamanho, palavras EN vazadas) |
| agregado (script temporário em scratch, apagado) | linhas 754 = 754 · `|` 762 = 762 · `**` 192 = 192 · `*` 444 = 444 · `\*` 0 = 0 · `–` 83 = 83 · `−` 1 = 1 · `—` 9 = 9 · 22 tabelas / 215 linhas `|` · razão média 1,082 (mín. 0,962 `ring-of-feather-falling`; máx. 1,289 `ring-of-water-walking`) · campo PT mais longo `mysterious-deck` 8.847 (EN 8.094) · 0 HTML, 0 placeholder, 0 apóstrofo curvo, 0 linha igual ao EN, 0 termo proibido |

## Baseline e ajuste dos testes (`npm test`)

1ª execução (antes de ajustar expectativas): **33/35 arquivos · 318/325** — 7 falhas, todas por contagem/estado/busca decorrentes do novo bloco de 154 itens:
`i18n-lint.test.js` (2): `checked` 1052 e CLI `invariantes ok: 1052/1052`;
`catalog-i18n.test.js` (5): `REAL_ENTRIES` 1052; `magic-items/vorpal-sword` agora com `i18n`; «escudo» `results[0]` = `magic-items/shield` (nome PT exato «Escudo»); «armadura» `results[13]` = `magic-items/mithral-armor` e `equipment/hide-armor` em 15º; `FIX-SEARCH` `escudo[0]` = `magic-items/shield`.

Expectativas atualizadas ao comportamento real (probe abaixo); 2ª execução: **35/35 · 325/325**.

## Probe de runtime (script temporário em scratch, apagado) — `catalog.js`

```
ESCUDO total 41
  0 magic-items/shield [Escudo]
  1 equipment/shield [Escudo]
  2 spells/shield
  3 spells/fire-shield [Escudo de Fogo]
  4 spells/shield-of-faith [Escudo da Fé]
  5 magic-items/animated-shield [Escudo animado]
  6 magic-items/arrow-catching-shield [Escudo pega-flechas]
  7 magic-items/sentinel-shield [Escudo sentinela]
  8 magic-items/shield-1 [Escudo +1]
  9 magic-items/shield-2 [Escudo +2]
  10 magic-items/shield-3 [Escudo +3]
  11 magic-items/shield-of-missile-attraction [Escudo de atração de projéteis]
onlyEquip [
  'equipment/shield [Escudo]',
  'equipment/amulet [Amuleto]',
  'equipment/emblem [Emblema]'
]
ARMADURA total 100
  0 magic-items/armor [Armadura]
  1 spells/mage-armor [Armadura Arcana]
  2 magic-items/adamantine-armor [Armadura de adamante]
  3 magic-items/armor-1 [Armadura +1]
  4 magic-items/armor-2 [Armadura +2]
  5 magic-items/armor-3 [Armadura +3]
  6 magic-items/armor-of-invulnerability [Armadura da invulnerabilidade]
  7 magic-items/armor-of-resistance [Armadura de resistência]
  8 magic-items/armor-of-vulnerability [Armadura da vulnerabilidade]
  9 magic-items/demon-armor [Armadura demoníaca]
  10 magic-items/dwarven-plate [Armadura completa anã]
  11 magic-items/glamoured-studded-leather [Armadura de couro batido glamourosa]
  12 magic-items/mithral-armor [Armadura de mitral]
  13 magic-items/plate-armor-of-etherealness [Armadura completa de etereidade]
  14 equipment/hide-armor [Armadura de peles]
  15 equipment/leather-armor [Armadura de couro]
  16 equipment/padded-armor [Armadura acolchoada]
  17 equipment/plate-armor [Armadura completa]
  18 equipment/splint-armor [Armadura de talas]
  19 equipment/studded-leather-armor [Armadura de couro batido]
  20 monsters/animated-armor [Armadura animada]
  21 equipment/half-plate-armor [Meia armadura]
BOLA total 18
  0 spells/fireball
  1 spells/delayed-blast-fireball [Bola de Fogo com Atraso]
  2 magic-items/necklace-of-fireballs [Colar de bolas de fogo]
  3 magic-items/wand-of-fireballs [Varinha de bolas de fogo]
  4 magic-items/hat-of-many-spells [Chapéu de muitas magias]
  5 magic-items/helm-of-brilliance [Elmo do esplendor]
  6 magic-items/ring-of-elemental-command [Anel de comando elemental]
  7 magic-items/staff-of-fire [Cajado de fogo]
  8 magic-items/staff-of-power [Cajado do poder]
  9 magic-items/staff-of-the-magi [Cajado dos magos]
  10 magic-items/wand-of-wonder [Varinha das maravilhas]
  11 monsters/adult-red-dragon [Dragão vermelho adulto]
onlySpells 2
FOGO [
  'spells/faerie-fire [Fogo Feérico]',
  'spells/starry-wisp [Fogo-Fátuo Estelar]',
  'equipment/alchemists-fire [Fogo do alquimista]',
  'monsters/will-o-wisp [Fogo-fátuo]',
  'spells/delayed-blast-fireball [Bola de Fogo com Atraso]',
  'spells/fire-shield [Escudo de Fogo]',
  'spells/fire-storm [Tempestade de Fogo]',
  'spells/flaming-sphere [Esfera de Fogo]',
  'spells/wall-of-fire [Parede de Fogo]',
  'magic-items/brazier-of-commanding-fire-elementals [Braseiro de comando de elementais do fogo]',
  'magic-items/flame-tongue [Língua de fogo]',
  'magic-items/necklace-of-fireballs [Colar de bolas de fogo]'
]
SHIELD [
  'spells/shield',
  'magic-items/shield [Escudo]',
  'equipment/shield [Escudo]',
  'spells/shield-of-faith [Escudo da Fé]',
  'magic-items/shield-1 [Escudo +1]',
  'magic-items/shield-2 [Escudo +2]'
]
ARMOR [
  'magic-items/armor [Armadura]',
  'magic-items/armor-1 [Armadura +1]',
  'magic-items/armor-2 [Armadura +2]'
]
CURA [
  'spells/cure-wounds',
  'spells/mass-cure-wounds [Curar Ferimentos em Massa]',
  'magic-items/staff-of-healing [Cajado de cura]',
  'magic-items/dragon-orb [Orbe de dragão]',
  'magic-items/necklace-of-prayer-beads [Colar de contas de oração]'
]
CAIDO [
  'conditions/prone [Caído]',
  'spells/command [Comando]',
  'spells/demiplane [Semiplano]'
]
ESCUDO10 [
  'magic-items/shield [Escudo]',
  'equipment/shield [Escudo]',
  'spells/shield',
  'spells/fire-shield [Escudo de Fogo]',
  'spells/shield-of-faith [Escudo da Fé]',
  'magic-items/animated-shield [Escudo animado]',
  'magic-items/arrow-catching-shield [Escudo pega-flechas]',
  'magic-items/sentinel-shield [Escudo sentinela]',
  'magic-items/shield-1 [Escudo +1]',
  'magic-items/shield-2 [Escudo +2]'
]
VORPAL i18n true Espada vorpal
WEAPON Arma
```

(No probe: `fmt(r)` = `type/index [nomePt]`; `clearCatalogCache()` antes das consultas.)
