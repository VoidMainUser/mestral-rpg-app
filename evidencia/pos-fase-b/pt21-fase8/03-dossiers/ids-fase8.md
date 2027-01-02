# PT-21 · Fase 8 — os 120 ids do recorte (classes 12, subclasses 12, subspecies 24, backgrounds 4, traits 68)

Gerado do snapshot `app/server/catalog/srd-5.2.1.json` × overlay `app/server/catalog/pt-BR/catalog.pt-BR.json` (ordem de `index` dentro de cada categoria; os 5 blocos novos vão no fim do overlay, depois de `magic-items/wings-of-flying`). Contagem conferida: classes **12**, subclasses **12**, subspecies **24**, backgrounds **4**, traits **68** = **120** entradas novas (1.206 → **1.326**).

**Coluna «prosa (chars EN → PT)» (corrigida no FIX-PT-K, REV42-06):** o primeiro número é o comprimento do campo no **snapshot EN** (`description`) e o segundo o do `descricaoPt` no **overlay PT** (`catalog.pt-BR.json`) — ex.: `subclasses/champion` 308c EN → 336c PT. **Atualização (PT-23, `3e4cb96`):** as 16 linhas de `classes` (12) e `backgrounds` (4) que diziam «só `nomePt`: sem campo de prosa» têm agora `campos` — total **122 caminhos / 16.813 chars EN → 18.713 chars PT** (`evidencia/pos-fase-b/pt23-prosa-classes-backgrounds.md`; `regras.fase8b` do glossário); `subspecies` (24) seguem só com `nomePt`. As 80 linhas com `descricaoPt` (12 `subclasses` + 68 `traits`) seguem este formato; `campos.summary` e `campos.features[i].description` (só `subclasses`) aparecem listados sem contagem (volumes em `evidencia\pos-fase-b\pt21-fase8.md` e `03-dossiers\validacao.md`).

## `classes` — 12 registros

| id | name (EN) | nomePt | prosa (chars EN → PT) |
|---|---|---|---|
| `classes/barbarian` | Barbarian | Bárbaro | `campos` 3 caminhos: 156c EN → 174c PT |
| `classes/bard` | Bard | Bardo | `campos` 16 caminhos: 1.958c EN → 2.180c PT |
| `classes/cleric` | Cleric | Clérigo | `campos` 13 caminhos: 1.975c EN → 2.202c PT |
| `classes/druid` | Druid | Druida | `campos` 13 caminhos: 2.015c EN → 2.246c PT |
| `classes/fighter` | Fighter | Guerreiro | `campos` 3 caminhos: 334c EN → 378c PT |
| `classes/monk` | Monk | Monge | `campos` 9 caminhos: 399c EN → 457c PT |
| `classes/paladin` | Paladin | Paladino | `campos` 10 caminhos: 1.520c EN → 1.722c PT |
| `classes/ranger` | Ranger | Patrulheiro | `campos` 10 caminhos: 1.593c EN → 1.852c PT |
| `classes/rogue` | Rogue | Ladino | `campos` 3 caminhos: 265c EN → 278c PT |
| `classes/sorcerer` | Sorcerer | Feiticeiro | `campos` 12 caminhos: 1.932c EN → 2.184c PT |
| `classes/warlock` | Warlock | Bruxo | `campos` 13 caminhos: 2.187c EN → 2.339c PT |
| `classes/wizard` | Wizard | Mago | `campos` 12 caminhos: 1.951c EN → 2.129c PT |

## `subclasses` — 12 registros

| id | name (EN) | nomePt | prosa (chars EN → PT) |
|---|---|---|---|
| `subclasses/champion` | Champion | Campeão | `descricaoPt` 308c EN → 336c PT + `campos.summary` + 6 `campos.features[i].description` |
| `subclasses/circle-of-the-land` | Circle of the Land | Círculo da Terra | `descricaoPt` 278c EN → 302c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/college-of-lore` | College of Lore | Colégio do Conhecimento | `descricaoPt` 384c EN → 412c PT + `campos.summary` + 4 `campos.features[i].description` |
| `subclasses/draconic-sorcery` | Draconic Sorcery | Feitiçaria Dracônica | `descricaoPt` 364c EN → 362c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/evoker` | Evoker | Evocador | `descricaoPt` 330c EN → 388c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/fiend-patron` | Fiend Patron | Patrono Corruptor | `descricaoPt` 341c EN → 372c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/hunter` | Hunter | Caçador | `descricaoPt` 152c EN → 185c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/life-domain` | Life Domain | Domínio da Vida | `descricaoPt` 525c EN → 564c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/oath-of-devotion` | Oath of Devotion | Juramento de Devoção | `descricaoPt` 673c EN → 691c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/path-of-the-berserker` | Path of the Berserker | Caminho do Berserker | `descricaoPt` 220c EN → 222c PT + `campos.summary` + 4 `campos.features[i].description` |
| `subclasses/thief` | Thief | Ladrão | `descricaoPt` 251c EN → 267c PT + `campos.summary` + 5 `campos.features[i].description` |
| `subclasses/warrior-of-the-open-hand` | Warrior of the Open Hand | Guerreiro da Mão Aberta | `descricaoPt` 176c EN → 183c PT + `campos.summary` + 4 `campos.features[i].description` |

## `subspecies` — 24 registros

| id | name (EN) | nomePt | prosa (chars EN → PT) |
|---|---|---|---|
| `subspecies/draconic-ancestor-black` | Draconic Ancestor: Black | Ancestral dracônico: Negro | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-blue` | Draconic Ancestor: Blue | Ancestral dracônico: Azul | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-brass` | Draconic Ancestor: Brass | Ancestral dracônico: Latão | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-bronze` | Draconic Ancestor: Bronze | Ancestral dracônico: Bronze | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-copper` | Draconic Ancestor: Copper | Ancestral dracônico: Cobre | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-gold` | Draconic Ancestor: Gold | Ancestral dracônico: Ouro | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-green` | Draconic Ancestor: Green | Ancestral dracônico: Verde | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-red` | Draconic Ancestor: Red | Ancestral dracônico: Vermelho | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-silver` | Draconic Ancestor: Silver | Ancestral dracônico: Prata | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/draconic-ancestor-white` | Draconic Ancestor: White | Ancestral dracônico: Branco | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/elven-lineage-drow` | Elven Lineage: Drow | Linhagem élfica: Drow | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/elven-lineage-high-elf` | Elven Lineage: High Elf | Linhagem élfica: Alto elfo | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/elven-lineage-wood-elf` | Elven Lineage: Wood Elf | Linhagem élfica: Elfo da floresta | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/fiendish-legacy-abyssal` | Fiendish Legacy: Abyssal | Legado corruptor: Abissal | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/fiendish-legacy-chthonic` | Fiendish Legacy: Chthonic | Legado corruptor: Ctônico | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/fiendish-legacy-infernal` | Fiendish Legacy: Infernal | Legado corruptor: Infernal | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/giant-ancestry-clouds-jaunt` | Giant Ancestry: Cloud's Jaunt | Ancestralidade gigante: Escapada da nuvem | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/giant-ancestry-fires-burn` | Giant Ancestry: Fire's Burn | Ancestralidade gigante: Queimadura do fogo | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/giant-ancestry-frosts-chill` | Giant Ancestry: Frost's Chill | Ancestralidade gigante: Frieza do gelo | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/giant-ancestry-hills-tumble` | Giant Ancestry: Hill's Tumble | Ancestralidade gigante: Tombo da colina | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/giant-ancestry-stones-endurance` | Giant Ancestry: Stone's Endurance | Ancestralidade gigante: Vigor da pedra | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/giant-ancestry-storms-thunder` | Giant Ancestry: Storm's Thunder | Ancestralidade gigante: Trovão da tempestade | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/gnomish-lineage-forest-gnome` | Gnomish Lineage: Forest Gnome | Linhagem gnômica: Gnomo da floresta | — (só `nomePt`: sem campo de prosa)  |
| `subspecies/gnomish-lineage-rock-gnome` | Gnomish Lineage: Rock Gnome | Linhagem gnômica: Gnomo das rochas | — (só `nomePt`: sem campo de prosa)  |

## `backgrounds` — 4 registros

| id | name (EN) | nomePt | prosa (chars EN → PT) |
|---|---|---|---|
| `backgrounds/acolyte` | Acolyte | Acólito | `campos` 1 caminho: 120c EN → 128c PT |
| `backgrounds/criminal` | Criminal | Criminoso | `campos` 1 caminho: 105c EN → 119c PT |
| `backgrounds/sage` | Sage | Sábio | `campos` 1 caminho: 120c EN → 119c PT |
| `backgrounds/soldier` | Soldier | Soldado | `campos` 2 caminhos: 183c EN → 206c PT |

## `traits` — 68 registros

| id | name (EN) | nomePt | prosa (chars EN → PT) |
|---|---|---|---|
| `traits/adrenaline-rush` | Adrenaline Rush | Ímpeto de adrenalina | `descricaoPt` 283c EN → 327c PT |
| `traits/brave` | Brave | Corajoso | `descricaoPt` 86c EN → 98c PT |
| `traits/darkvision-120` | Darkvision (120 ft.) | Visão no Escuro (120 pés) | `descricaoPt` 45c EN → 48c PT |
| `traits/darkvision-60` | Darkvision (60 ft.) | Visão no Escuro (60 pés) | `descricaoPt` 44c EN → 47c PT |
| `traits/draconic-ancestry` | Draconic Ancestry | Ancestralidade dracônica | `descricaoPt` 382c EN → 388c PT |
| `traits/draconic-breath-weapon-acid` | Breath Weapon: Acid | Arma de sopro: ácido | `descricaoPt` 690c EN → 732c PT |
| `traits/draconic-breath-weapon-cold` | Breath Weapon: Cold | Arma de sopro: frio | `descricaoPt` 690c EN → 731c PT |
| `traits/draconic-breath-weapon-fire` | Breath Weapon: Fire | Arma de sopro: fogo | `descricaoPt` 690c EN → 731c PT |
| `traits/draconic-breath-weapon-lightning` | Breath Weapon: Lightning | Arma de sopro: relâmpago | `descricaoPt` 695c EN → 736c PT |
| `traits/draconic-breath-weapon-poison` | Breath Weapon: Poison | Arma de sopro: veneno | `descricaoPt` 692c EN → 733c PT |
| `traits/draconic-damage-resistance-acid` | Damage Resistance: Acid | Resistência a dano: ácido | `descricaoPt` 82c EN → 99c PT |
| `traits/draconic-damage-resistance-cold` | Damage Resistance: Cold | Resistência a dano: frio | `descricaoPt` 82c EN → 98c PT |
| `traits/draconic-damage-resistance-fire` | Damage Resistance: Fire | Resistência a dano: fogo | `descricaoPt` 82c EN → 98c PT |
| `traits/draconic-damage-resistance-lightning` | Damage Resistance: Lightning | Resistência a dano: relâmpago | `descricaoPt` 87c EN → 103c PT |
| `traits/draconic-damage-resistance-poison` | Damage Resistance: Poison | Resistência a dano: veneno | `descricaoPt` 84c EN → 100c PT |
| `traits/draconic-flight` | Draconic Flight | Voo dracônico | `descricaoPt` 480c EN → 519c PT |
| `traits/dwarven-resilience` | Dwarven Resilience | Resiliência anã | `descricaoPt` 127c EN → 143c PT |
| `traits/dwarven-toughness` | Dwarven Toughness | Robustez anã | `descricaoPt` 93c EN → 99c PT |
| `traits/elven-lineage` | Elven Lineage | Linhagem élfica | `descricaoPt` 1166c EN → 1286c PT |
| `traits/fey-ancestry` | Fey Ancestry | Ancestralidade feérica | `descricaoPt` 83c EN → 98c PT |
| `traits/fiendish-legacy` | Fiendish Legacy | Legado corruptor | `descricaoPt` 1107c EN → 1207c PT |
| `traits/giant-ancestry` | Giant Ancestry | Ancestralidade gigante | `descricaoPt` 1224c EN → 1387c PT |
| `traits/giant-ancestry-clouds-jaunt` | Giant Ancestry: Cloud's Jaunt | Ancestralidade gigante: Escapada da nuvem | `descricaoPt` 91c EN → 111c PT |
| `traits/giant-ancestry-fires-burn` | Giant Ancestry: Fire's Burn | Ancestralidade gigante: Queimadura do fogo | `descricaoPt` 115c EN → 129c PT |
| `traits/giant-ancestry-frosts-chill` | Giant Ancestry: Frost's Chill | Ancestralidade gigante: Frieza do gelo | `descricaoPt` 180c EN → 202c PT |
| `traits/giant-ancestry-hills-tumble` | Giant Ancestry: Hill's Tumble | Ancestralidade gigante: Tombo da colina | `descricaoPt` 129c EN → 136c PT |
| `traits/giant-ancestry-stones-endurance` | Giant Ancestry: Stone's Endurance | Ancestralidade gigante: Vigor da pedra | `descricaoPt` 148c EN → 152c PT |
| `traits/giant-ancestry-storms-thunder` | Giant Ancestry: Storm's Thunder | Ancestralidade gigante: Trovão da tempestade | `descricaoPt` 128c EN → 138c PT |
| `traits/gnomish-cunning` | Gnomish Cunning | Astúcia gnômica | `descricaoPt` 71c EN → 80c PT |
| `traits/gnomish-lineage` | Gnomish Lineage | Linhagem gnômica | `descricaoPt` 1467c EN → 1593c PT |
| `traits/gnomish-lineage-forest-gnome` | Gnomish Lineage: Forest Gnome | Linhagem gnômica: Gnomo da floresta | `descricaoPt` 265c EN → 304c PT |
| `traits/gnomish-lineage-rock-gnome` | Gnomish Lineage: Rock Gnome | Linhagem gnômica: Gnomo das rochas | `descricaoPt` 838c EN → 902c PT |
| `traits/halfling-nimbleness` | Halfling Nimbleness | Agilidade do pequenino | `descricaoPt` 116c EN → 124c PT |
| `traits/high-elf-cantrip-versatility` | High Elf: Cantrip Versatility | Alto elfo: Versatilidade de truque | `descricaoPt` 153c EN → 154c PT |
| `traits/keen-senses` | Keen Senses | Sentidos aguçados | `descricaoPt` 67c EN → 70c PT |
| `traits/large-form` | Large Form | Forma grande | `descricaoPt` 371c EN → 401c PT |
| `traits/lineage-resistance-fire` | Damage Resistance: Fire | Resistência a dano: fogo | `descricaoPt` 35c EN → 36c PT |
| `traits/lineage-resistance-necrotic` | Damage Resistance: Necrotic | Resistência a dano: necrótico | `descricaoPt` 39c EN → 38c PT |
| `traits/lineage-resistance-poison` | Damage Resistance: Poison | Resistência a dano: veneno | `descricaoPt` 37c EN → 38c PT |
| `traits/lineage-spell-chill-touch` | Chill Touch | Toque Gélido | `descricaoPt` 31c EN → 34c PT |
| `traits/lineage-spell-dancing-lights` | Dancing Lights | Luzes Dançantes | `descricaoPt` 34c EN → 37c PT |
| `traits/lineage-spell-darkness` | Darkness | Escuridão | `descricaoPt` 28c EN → 31c PT |
| `traits/lineage-spell-detect-magic` | Detect Magic | Detectar Magia | `descricaoPt` 32c EN → 36c PT |
| `traits/lineage-spell-druidcraft` | Druidcraft | Druidismo | `descricaoPt` 32c EN → 32c PT |
| `traits/lineage-spell-faerie-fire` | Faerie Fire | Fogo Feérico | `descricaoPt` 31c EN → 34c PT |
| `traits/lineage-spell-false-life` | False Life | Vida Falsa | `descricaoPt` 30c EN → 32c PT |
| `traits/lineage-spell-fire-bolt` | Fire Bolt | **sem `nomePt`** | `descricaoPt` 29c EN → 31c PT |
| `traits/lineage-spell-hellish-rebuke` | Hellish Rebuke | Repreensão Infernal | `descricaoPt` 34c EN → 41c PT |
| `traits/lineage-spell-hold-person` | Hold Person | Imobilizar Pessoa | `descricaoPt` 31c EN → 39c PT |
| `traits/lineage-spell-longstrider` | Longstrider | Passos Longos | `descricaoPt` 32c EN → 35c PT |
| `traits/lineage-spell-mending` | Mending | Consertar | `descricaoPt` 29c EN → 32c PT |
| `traits/lineage-spell-minor-illusion` | Minor Illusion | Ilusão Menor | `descricaoPt` 34c EN → 34c PT |
| `traits/lineage-spell-misty-step` | Misty Step | Passo Enevoado | `descricaoPt` 30c EN → 36c PT |
| `traits/lineage-spell-pass-without-trace` | Pass without Trace | Passar sem Deixar Rastro | `descricaoPt` 39c EN → 46c PT |
| `traits/lineage-spell-poison-spray` | Poison Spray | Rajada de Veneno | `descricaoPt` 32c EN → 38c PT |
| `traits/lineage-spell-ray-of-enfeeblement` | Ray of Enfeeblement | Raio de Enfraquecimento | `descricaoPt` 39c EN → 45c PT |
| `traits/lineage-spell-ray-of-sickness` | Ray of Sickness | Raio de Doença | `descricaoPt` 35c EN → 36c PT |
| `traits/luck` | Luck | Sorte | `descricaoPt` 98c EN → 109c PT |
| `traits/naturally-stealthy` | Naturally Stealthy | Furtividade natural | `descricaoPt` 117c EN → 144c PT |
| `traits/otherworldly-presence` | Otherworldly Presence | Presença sobrenatural | `descricaoPt` 152c EN → 163c PT |
| `traits/powerful-build` | Powerful Build | Porte poderoso | `descricaoPt` 154c EN → 173c PT |
| `traits/relentless-endurance` | Relentless Endurance | Vigor incansável | `descricaoPt` 175c EN → 209c PT |
| `traits/resourceful` | Resourceful | Engenhoso | `descricaoPt` 60c EN → 67c PT |
| `traits/skillful` | Skillful | Habilidoso | `descricaoPt` 49c EN → 53c PT |
| `traits/stonecunning` | Stonecunning | Conhecimento da pedra | `descricaoPt` 342c EN → 395c PT |
| `traits/trance` | Trance | Transe | `descricaoPt` 188c EN → 213c PT |
| `traits/versatile` | Versatile | Versátil | `descricaoPt` 77c EN → 90c PT |
| `traits/wood-elf-speed-increase` | Wood Elf: Movement Speed Increase | Elfo da floresta: Aumento de deslocamento | `descricaoPt` 32c EN → 37c PT |

