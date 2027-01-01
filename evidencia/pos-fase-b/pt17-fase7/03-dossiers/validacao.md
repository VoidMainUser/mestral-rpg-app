# Validação — fase 7 (PT-17, `magic-items` A–L)

Execução real em 2027-01-01, de `app\server` (Windows, git-bash).

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_bytes_mismatch` → `manifest escrito: pt-BR\manifest.pt-BR.json (1052 entradas, sha256 2e27c97fe958…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1052 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0) |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1052/1052 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** — 1ª execução antes dos ajustes: 5 falhas (2 de contagem 929→1052 e 3 de estado/busca, todas esperadas); **0 assert afrouxado** |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B) |
| overlay × manifest | overlay `2e27c97fe958ddaaf57d03c0ad6535942204bf939e62c96bb501f51b55e9e757` (782.472 B, 6.105 linhas, 1.052 entradas) = `manifest.pt-BR.json.sha256`; manifesto `ab616fb6b227d7b416653eabbe9d19164affac747282c904da106882a3720365` (328 B, LF) |
| `glossario.json` | `3fc948c06cee97e12ce231ae656870b6f78ca1c6ac042e018096b9e44d75f5e9` (76.368 B, 1.175 linhas, 173 termos, +22; blob LF) |
| `nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (não alterado) |
| `git diff --numstat` | overlay 491/0 · glossário 136/3 · manifest 3/3 · `catalog-i18n.test.js` 48/24 · `i18n-lint.test.js` 3/3 (+ esta evidência e a pirâmide) — zero alteração em `app\server\src`, `app\server\scripts`, `app\web`, `app\e2e`, `nomes-canonicos-EN.json`, `srd-5.2.1.json` |
| verificador próprio (`check_chunk.py`, 7 lotes, EN×PT por item) | `OK` nos 7 chunks e `0 violacao` no agregado dos 123 itens (linhas, `|` por linha, `**`/`*`/`\*`, dados e números nas duas direções, termos proibidos, canônico, HTML, placeholder, apóstrofo curvo, razão de tamanho, palavras EN vazadas) |

## Probe de runtime (script temporário em scratch, apagado) — `catalog.js`

```
## q="armadura" total=100
magic-items/armor [Armadura]
spells/mage-armor [Armadura Arcana]
magic-items/adamantine-armor [Armadura de adamante]
magic-items/armor-1 [Armadura +1]
magic-items/armor-2 [Armadura +2]
magic-items/armor-3 [Armadura +3]
magic-items/armor-of-invulnerability [Armadura da invulnerabilidade]
magic-items/armor-of-resistance [Armadura de resistência]
magic-items/armor-of-vulnerability [Armadura da vulnerabilidade]
magic-items/demon-armor [Armadura demoníaca]
magic-items/dwarven-plate [Armadura completa anã]
magic-items/glamoured-studded-leather [Armadura de couro batido glamourosa]
equipment/hide-armor [Armadura de peles]
equipment/leather-armor [Armadura de couro]

## q="armadura" total=100
  ["magic-items/armor [Armadura]","spells/mage-armor [Armadura Arcana]","magic-items/adamantine-armor [Armadura de adamante]","magic-items/armor-1 [Armadura +1]","magic-items/armor-2 [Armadura +2]","magic-items/armor-3 [Armadura +3]","magic-items/armor-of-invulnerability [Armadura da invulnerabilidade]","magic-items/armor-of-resistance [Armadura de resistência]","magic-items/armor-of-vulnerability [Armadura da vulnerabilidade]","magic-items/demon-armor [Armadura demoníaca]","magic-items/dwarven-plate [Armadura completa anã]","magic-items/glamoured-studded-leather [Armadura de couro batido glamourosa]","equipment/hide-armor [Armadura de peles]","equipment/leather-armor [Armadura de couro]"]

## q="escudo" total=41
equipment/shield [Escudo]
spells/shield
spells/fire-shield [Escudo de Fogo]
spells/shield-of-faith [Escudo da Fé]
magic-items/animated-shield [Escudo animado]
magic-items/arrow-catching-shield [Escudo pega-flechas]
monsters/shield-guardian [Guardião escudo]
magic-items/shield
magic-items/shield-1
magic-items/shield-2
magic-items/shield-3
magic-items/shield-of-missile-attraction
magic-items/shield-of-the-cavalier
magic-items/brooch-of-shielding [Broche de proteção]

## q="escudo" total=41
  ["equipment/shield [Escudo]","spells/shield","spells/fire-shield [Escudo de Fogo]","spells/shield-of-faith [Escudo da Fé]","magic-items/animated-shield [Escudo animado]","magic-items/arrow-catching-shield [Escudo pega-flechas]","monsters/shield-guardian [Guardião escudo]","magic-items/shield","magic-items/shield-1","magic-items/shield-2","magic-items/shield-3","magic-items/shield-of-missile-attraction","magic-items/shield-of-the-cavalier","magic-items/brooch-of-shielding [Broche de proteção]"]

## q="shield" total=41
spells/shield
magic-items/shield
equipment/shield [Escudo]
spells/shield-of-faith [Escudo da Fé]
magic-items/shield-1
magic-items/shield-2
magic-items/shield-3
magic-items/shield-of-missile-attraction
magic-items/shield-of-the-cavalier
monsters/shield-guardian [Guardião escudo]
spells/fire-shield [Escudo de Fogo]
magic-items/animated-shield [Escudo animado]
magic-items/arrow-catching-shield [Escudo pega-flechas]
magic-items/brooch-of-shielding [Broche de proteção]

## q="shield" total=41
  ["spells/shield","magic-items/shield","equipment/shield [Escudo]","spells/shield-of-faith [Escudo da Fé]","magic-items/shield-1","magic-items/shield-2","magic-items/shield-3","magic-items/shield-of-missile-attraction","magic-items/shield-of-the-cavalier","monsters/shield-guardian [Guardião escudo]","spells/fire-shield [Escudo de Fogo]","magic-items/animated-shield [Escudo animado]","magic-items/arrow-catching-shield [Escudo pega-flechas]","magic-items/brooch-of-shielding [Broche de proteção]"]

## q="armor" total=102
magic-items/armor [Armadura]
magic-items/armor-1 [Armadura +1]
magic-items/armor-2 [Armadura +2]
magic-items/armor-3 [Armadura +3]
magic-items/armor-of-invulnerability [Armadura da invulnerabilidade]
magic-items/armor-of-resistance [Armadura de resistência]
magic-items/armor-of-vulnerability [Armadura da vulnerabilidade]
spells/mage-armor [Armadura Arcana]
magic-items/adamantine-armor [Armadura de adamante]
magic-items/demon-armor [Armadura demoníaca]
magic-items/mithral-armor
magic-items/plate-armor-of-etherealness
equipment/half-plate-armor [Meia armadura]
equipment/hide-armor [Armadura de peles]

## q="armor" total=102
  ["magic-items/armor [Armadura]","magic-items/armor-1 [Armadura +1]","magic-items/armor-2 [Armadura +2]","magic-items/armor-3 [Armadura +3]","magic-items/armor-of-invulnerability [Armadura da invulnerabilidade]","magic-items/armor-of-resistance [Armadura de resistência]","magic-items/armor-of-vulnerability [Armadura da vulnerabilidade]","spells/mage-armor [Armadura Arcana]","magic-items/adamantine-armor [Armadura de adamante]","magic-items/demon-armor [Armadura demoníaca]","magic-items/mithral-armor","magic-items/plate-armor-of-etherealness","equipment/half-plate-armor [Meia armadura]","equipment/hide-armor [Armadura de peles]"]

## q="fogo" total=188
spells/faerie-fire [Fogo Feérico]
spells/starry-wisp [Fogo-Fátuo Estelar]
equipment/alchemists-fire [Fogo do alquimista]
monsters/will-o-wisp [Fogo-fátuo]
spells/delayed-blast-fireball [Bola de Fogo com Atraso]
spells/fire-shield [Escudo de Fogo]
spells/fire-storm [Tempestade de Fogo]
spells/flaming-sphere [Esfera de Fogo]
spells/wall-of-fire [Parede de Fogo]
magic-items/brazier-of-commanding-fire-elementals [Braseiro de comando de elementais do fogo]
magic-items/flame-tongue [Língua de fogo]
equipment/bullets-firearm [Balas de arma de fogo]
monsters/fire-elemental [Elemental do fogo]
monsters/fire-giant [Gigante do fogo]

## q="fogo" total=188
  ["spells/faerie-fire [Fogo Feérico]","spells/starry-wisp [Fogo-Fátuo Estelar]","equipment/alchemists-fire [Fogo do alquimista]","monsters/will-o-wisp [Fogo-fátuo]","spells/delayed-blast-fireball [Bola de Fogo com Atraso]","spells/fire-shield [Escudo de Fogo]","spells/fire-storm [Tempestade de Fogo]","spells/flaming-sphere [Esfera de Fogo]","spells/wall-of-fire [Parede de Fogo]","magic-items/brazier-of-commanding-fire-elementals [Braseiro de comando de elementais do fogo]","magic-items/flame-tongue [Língua de fogo]","equipment/bullets-firearm [Balas de arma de fogo]","monsters/fire-elemental [Elemental do fogo]","monsters/fire-giant [Gigante do fogo]"]

## q="bola de fogo" total=18
spells/fireball
spells/delayed-blast-fireball [Bola de Fogo com Atraso]
magic-items/necklace-of-fireballs
magic-items/wand-of-fireballs
magic-items/hat-of-many-spells [Chapéu de muitas magias]
magic-items/helm-of-brilliance [Elmo do esplendor]
magic-items/ring-of-elemental-command
magic-items/staff-of-fire
magic-items/staff-of-power
magic-items/staff-of-the-magi
magic-items/wand-of-wonder
monsters/adult-red-dragon [Dragão vermelho adulto]
monsters/ancient-red-dragon [Dragão vermelho ancião]
monsters/lich

## q="bola de fogo" total=18
  ["spells/fireball","spells/delayed-blast-fireball [Bola de Fogo com Atraso]","magic-items/necklace-of-fireballs","magic-items/wand-of-fireballs","magic-items/hat-of-many-spells [Chapéu de muitas magias]","magic-items/helm-of-brilliance [Elmo do esplendor]","magic-items/ring-of-elemental-command","magic-items/staff-of-fire","magic-items/staff-of-power","magic-items/staff-of-the-magi","magic-items/wand-of-wonder","monsters/adult-red-dragon [Dragão vermelho adulto]","monsters/ancient-red-dragon [Dragão vermelho ancião]","monsters/lich"]

## q="fireball" total=18
spells/fireball
spells/delayed-blast-fireball [Bola de Fogo com Atraso]
magic-items/necklace-of-fireballs
magic-items/wand-of-fireballs
magic-items/hat-of-many-spells [Chapéu de muitas magias]
magic-items/helm-of-brilliance [Elmo do esplendor]
magic-items/ring-of-elemental-command
magic-items/staff-of-fire
magic-items/staff-of-power
magic-items/staff-of-the-magi
magic-items/wand-of-wonder
monsters/adult-red-dragon [Dragão vermelho adulto]
monsters/ancient-red-dragon [Dragão vermelho ancião]
monsters/lich

## q="fireball" total=18
  ["spells/fireball","spells/delayed-blast-fireball [Bola de Fogo com Atraso]","magic-items/necklace-of-fireballs","magic-items/wand-of-fireballs","magic-items/hat-of-many-spells [Chapéu de muitas magias]","magic-items/helm-of-brilliance [Elmo do esplendor]","magic-items/ring-of-elemental-command","magic-items/staff-of-fire","magic-items/staff-of-power","magic-items/staff-of-the-magi","magic-items/wand-of-wonder","monsters/adult-red-dragon [Dragão vermelho adulto]","monsters/ancient-red-dragon [Dragão vermelho ancião]","monsters/lich"]

## q="wish" total=17
spells/wish [Desejo]
magic-items/ring-of-three-wishes
spells/befuddlement [Embotamento]
spells/disintegrate [Desintegrar]
spells/divine-word [Palavra Divina]
spells/geas
spells/mind-blank [Mente em Branco]
magic-items/efreeti-bottle [Garrafa do efreeti]
magic-items/figurine-of-wondrous-power [Estatueta do poder maravilhoso]
magic-items/instant-fortress [Fortaleza instantânea]
magic-items/luck-blade [Lâmina da sorte]
magic-items/mysterious-deck
magic-items/potion-of-clairvoyance
magic-items/sovereign-glue

## q="wish" total=17
  ["spells/wish [Desejo]","magic-items/ring-of-three-wishes","spells/befuddlement [Embotamento]","spells/disintegrate [Desintegrar]","spells/divine-word [Palavra Divina]","spells/geas","spells/mind-blank [Mente em Branco]","magic-items/efreeti-bottle [Garrafa do efreeti]","magic-items/figurine-of-wondrous-power [Estatueta do poder maravilhoso]","magic-items/instant-fortress [Fortaleza instantânea]","magic-items/luck-blade [Lâmina da sorte]","magic-items/mysterious-deck","magic-items/potion-of-clairvoyance","magic-items/sovereign-glue"]

## q="curar ferimentos" total=13
spells/cure-wounds
spells/mass-cure-wounds [Curar Ferimentos em Massa]
magic-items/dragon-orb [Orbe de dragão]
magic-items/necklace-of-prayer-beads
magic-items/staff-of-healing
monsters/deva
monsters/guardian-naga [Naga guardiã]
monsters/planetar
monsters/solar
classes/cleric
classes/druid
classes/ranger
subclasses/life-domain

## q="curar ferimentos" total=13
  ["spells/cure-wounds","spells/mass-cure-wounds [Curar Ferimentos em Massa]","magic-items/dragon-orb [Orbe de dragão]","magic-items/necklace-of-prayer-beads","magic-items/staff-of-healing","monsters/deva","monsters/guardian-naga [Naga guardiã]","monsters/planetar","monsters/solar","classes/cleric","classes/druid","classes/ranger","subclasses/life-domain"]

## q="caido" total=93
conditions/prone [Caído]
spells/command [Comando]
spells/demiplane [Semiplano]
spells/earthquake [Terremoto]
spells/gaseous-form [Forma Gasosa]
spells/grease [Graxa]
spells/hideous-laughter [Riso Incontrolável]
spells/meld-into-stone [Fundir-se à Pedra]
spells/power-word-heal [Palavra de Poder: Curar]
spells/sleet-storm [Tempestade de Granizo]
spells/wind-walk [Caminhar no Vento]
magic-items/decanter-of-endless-water [Jarra de água sem fim]
magic-items/giant-slayer [Matadora de gigantes]
equipment/ball-bearings [Esferas de metal]

## q="caido" total=93
  ["conditions/prone [Caído]","spells/command [Comando]","spells/demiplane [Semiplano]","spells/earthquake [Terremoto]","spells/gaseous-form [Forma Gasosa]","spells/grease [Graxa]","spells/hideous-laughter [Riso Incontrolável]","spells/meld-into-stone [Fundir-se à Pedra]","spells/power-word-heal [Palavra de Poder: Curar]","spells/sleet-storm [Tempestade de Granizo]","spells/wind-walk [Caminhar no Vento]","magic-items/decanter-of-endless-water [Jarra de água sem fim]","magic-items/giant-slayer [Matadora de gigantes]","equipment/ball-bearings [Esferas de metal]"]

## q="palavra curativa" total=6
spells/healing-word [Palavra Curativa]
spells/mass-healing-word [Palavra Curativa em Massa]
monsters/priest [Sacerdote]
monsters/priest-acolyte [Acólito]
classes/bard
subclasses/life-domain

## q="palavra curativa" total=6
  ["spells/healing-word [Palavra Curativa]","spells/mass-healing-word [Palavra Curativa em Massa]","monsters/priest [Sacerdote]","monsters/priest-acolyte [Acólito]","classes/bard","subclasses/life-domain"]

## entries
magic-items/armor name=Armor i18n? true {"nomePt":"Armadura","desc":"Armadura (Qualquer armadura Leve, Média ou Pesada)\nVocê rece"}
magic-items/shield name=Shield i18n? false 
magic-items/bag-of-holding name=Bag of Holding i18n? true {"desc":"Item maravilhoso\nEste saco tem um espaço interior considerav"}
magic-items/vorpal-sword name=Vorpal Sword i18n? false 
magic-items/ring-of-invisibility name=Ring of Invisibility i18n? false 
monsters/aboleth name=Aboleth i18n? true {"desc":""}
```

