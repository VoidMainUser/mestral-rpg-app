# PT-9 — ids e cobertura do recorte (fase 3 = `equipment`, 182 registros do snapshot)

- Snapshot: `app/server/catalog/srd-5.2.1.json` (sha256 `20cab21f…`, somente leitura). `categories.equipment` = **182** registros.
- Armas (`equipment_categories` contém `weapons`): **38** · Armaduras/escudo (contém `armor`): **13** = **51** armas/armaduras (proposta.md:57).
- Com `description` (prosa no EN): **82**; sem prosa: **100** (armas/armaduras 51 + 49 ferramentas/focos/munição).

| # | id | name (EN) | nomePt | descricaoPt | prosa EN (chars) | prosa PT (chars) |
|---:|---|---|---|---|---:|---:|
| 1 | `equipment/acid` | Acid | Ácido | sim | 303 | 362 |
| 2 | `equipment/alchemists-fire` | Alchemist's Fire | Fogo do alquimista | sim | 357 | 421 |
| 3 | `equipment/alchemists-supplies` | Alchemist's Supplies | Suprimentos de alquimista | — | — | — |
| 4 | `equipment/amulet` | Amulet | Amuleto | sim | 308 | 359 |
| 5 | `equipment/antitoxin` | Antitoxin | Antitoxina | sim | 138 | 165 |
| 6 | `equipment/arrows` | Arrows | Flechas | — | — | — |
| 7 | `equipment/backpack` | Backpack | Mochila | sim | 87 | 83 |
| 8 | `equipment/bagpipes` | Bagpipes | Gaita de foles | — | — | — |
| 9 | `equipment/ball-bearings` | Ball Bearings | Esferas de metal | sim | 331 | 376 |
| 10 | `equipment/barrel` | Barrel | Barril | sim | 77 | 86 |
| 11 | `equipment/basket` | Basket | Cesto | sim | 51 | 49 |
| 12 | `equipment/battleaxe` | Battleaxe | Machado de batalha | — | — | — |
| 13 | `equipment/bedroll` | Bedroll | Saco de dormir | sim | 156 | 215 |
| 14 | `equipment/bell` | Bell | Sino | sim | 92 | 109 |
| 15 | `equipment/blanket` | Blanket | Cobertor | sim | 110 | 143 |
| 16 | `equipment/block-and-tackle` | Block and Tackle | Talha | sim | 89 | 90 |
| 17 | `equipment/blowgun` | Blowgun | Zarabatana | — | — | — |
| 18 | `equipment/book` | Book | Livro | sim | 207 | 227 |
| 19 | `equipment/bolts` | Bolts | Virotes | — | — | — |
| 20 | `equipment/bottle-glass` | Bottle, Glass | Garrafa de vidro | sim | 38 | 46 |
| 21 | `equipment/breastplate` | Breastplate | Peitoral | — | — | — |
| 22 | `equipment/brewers-supplies` | Brewer's Supplies | Suprimentos de cervejeiro | — | — | — |
| 23 | `equipment/bucket` | Bucket | Balde | sim | 51 | 49 |
| 24 | `equipment/bullets-firearm` | Bullets, Firearm | Balas de arma de fogo | — | — | — |
| 25 | `equipment/bullets-sling` | Bullets, Sling | Balas de funda | — | — | — |
| 26 | `equipment/burglars-pack` | Burglar's Pack | Pacote de ladrão | sim | 182 | 192 |
| 27 | `equipment/calligraphers-supplies` | Calligrapher's Supplies | Suprimentos de calígrafo | — | — | — |
| 28 | `equipment/caltrops` | Caltrops | Estrepes | sim | 362 | 411 |
| 29 | `equipment/candle` | Candle | Vela | sim | 102 | 93 |
| 30 | `equipment/carpenters-tools` | Carpenter's Tools | Ferramentas de carpinteiro | — | — | — |
| 31 | `equipment/cartographer-tools` | Cartographer's Tools | Ferramentas de cartógrafo | — | — | — |
| 32 | `equipment/case-crossbow-bolt` | Case, Crossbow Bolt | Estojo de virotes de besta | sim | 42 | 54 |
| 33 | `equipment/case-map-or-scroll` | Case, Map or Scroll | Estojo de mapa ou pergaminho | sim | 77 | 90 |
| 34 | `equipment/chain` | Chain | Corrente | sim | 505 | 535 |
| 35 | `equipment/chain-mail` | Chain Mail | Cota de malha | — | — | — |
| 36 | `equipment/chain-shirt` | Chain Shirt | Camisa de malha | — | — | — |
| 37 | `equipment/chest` | Chest | Baú | sim | 46 | 47 |
| 38 | `equipment/climbers-kit` | Climber's Kit | Kit de escalada | sim | 300 | 322 |
| 39 | `equipment/clothes-fine` | Clothes, Fine | Roupas finas | sim | 152 | 156 |
| 40 | `equipment/clothes-travelers` | Clothes, Traveler's | Roupas de viajante | sim | 86 | 90 |
| 41 | `equipment/club` | Club | Clava | — | — | — |
| 42 | `equipment/cobblers-tools` | Cobbler's Tools | Ferramentas de sapateiro | — | — | — |
| 43 | `equipment/component-pouch` | Component Pouch | Bolsa de componentes | sim | 119 | 137 |
| 44 | `equipment/cooks-utensils` | Cook's Utensils | Utensílios de cozinheiro | — | — | — |
| 45 | `equipment/costume` | Costume | Fantasia | sim | 132 | 169 |
| 46 | `equipment/crowbar` | Crowbar | Pé de cabra | sim | 99 | 115 |
| 47 | `equipment/crystal` | Crystal | Cristal | — | — | — |
| 48 | `equipment/dagger` | Dagger | Adaga | — | — | — |
| 49 | `equipment/dart` | Dart | Dardo | — | — | — |
| 50 | `equipment/dice` | Dice | Dados | — | — | — |
| 51 | `equipment/diplomat-pack` | Diplomat's Pack | Pacote de diplomata | sim | 197 | 230 |
| 52 | `equipment/disguise-kit` | Disguise Kit | Kit de disfarce | — | — | — |
| 53 | `equipment/dragonchess` | Dragonchess | Dragonchess | — | — | — |
| 54 | `equipment/drum` | Drum | Tambor | — | — | — |
| 55 | `equipment/dulcimer` | Dulcimer | Saltério | — | — | — |
| 56 | `equipment/dungeoneer-pack` | Dungeoneer's Pack | Pacote de explorador de masmorras | sim | 159 | 179 |
| 57 | `equipment/emblem` | Emblem | Emblema | sim | 308 | 359 |
| 58 | `equipment/entertainers-pack` | Entertainer's Pack | Pacote de artista | sim | 176 | 187 |
| 59 | `equipment/explorers-pack` | Explorer's Pack | Pacote de explorador | sim | 148 | 159 |
| 60 | `equipment/flail` | Flail | Mangual | — | — | — |
| 61 | `equipment/flask` | Flask | Frasco | sim | 27 | 31 |
| 62 | `equipment/flute` | Flute | Flauta | — | — | — |
| 63 | `equipment/forgery-kit` | Forgery Kit | Kit de falsificação | — | — | — |
| 64 | `equipment/glaive` | Glaive | Glaive | — | — | — |
| 65 | `equipment/glassblowers-tools` | Glassblower's Tools | Ferramentas de vidreiro | — | — | — |
| 66 | `equipment/grappling-hook` | Grappling Hook | Gancho de escalada | sim | 256 | 291 |
| 67 | `equipment/greataxe` | Greataxe | Machado grande | — | — | — |
| 68 | `equipment/greatclub` | Greatclub | Clava grande | — | — | — |
| 69 | `equipment/greatsword` | Greatsword | Espada grande | — | — | — |
| 70 | `equipment/halberd` | Halberd | Alabarda | — | — | — |
| 71 | `equipment/half-plate-armor` | Half Plate Armor | Meia armadura | — | — | — |
| 72 | `equipment/hand-crossbow` | Hand Crossbow | Besta de mão | — | — | — |
| 73 | `equipment/handaxe` | Handaxe | Machado de mão | — | — | — |
| 74 | `equipment/healers-kit` | Healer's Kit | Kit de cura | sim | 190 | 212 |
| 75 | `equipment/heavy-crossbow` | Heavy Crossbow | Besta pesada | — | — | — |
| 76 | `equipment/herbalism-kit` | Herbalism Kit | Kit de herbalismo | — | — | — |
| 77 | `equipment/hide-armor` | Hide Armor | Armadura de peles | — | — | — |
| 78 | `equipment/holy-water` | Holy Water | Água benta | sim | 333 | 390 |
| 79 | `equipment/horn` | Horn | Trompa | — | — | — |
| 80 | `equipment/hunting-trap` | Hunting Trap | Armadilha de caça | sim | 772 | 864 |
| 81 | `equipment/ink` | Ink | Tinta | sim | 82 | 100 |
| 82 | `equipment/ink-pen` | Ink Pen | Caneta de tinta | sim | 47 | 66 |
| 83 | `equipment/javelin` | Javelin | Azagaia | — | — | — |
| 84 | `equipment/jewelers-tools` | Jeweler's Tools | Ferramentas de joalheiro | — | — | — |
| 85 | `equipment/jug` | Jug | Jarro | sim | 27 | 30 |
| 86 | `equipment/ladder` | Ladder | Escada | sim | 75 | 106 |
| 87 | `equipment/lamp` | Lamp | Lâmpada | sim | 105 | 114 |
| 88 | `equipment/lance` | Lance | Lança de cavalaria | — | — | — |
| 89 | `equipment/lantern-bullseye` | Lantern, Bullseye | Lanterna olho de boi | sim | 116 | 128 |
| 90 | `equipment/lantern-hooded` | Lantern, Hooded | Lanterna coberta | sim | 230 | 254 |
| 91 | `equipment/leather-armor` | Leather Armor | Armadura de couro | — | — | — |
| 92 | `equipment/leatherworkers-tools` | Leatherworker's Tools | Ferramentas de curtidor | — | — | — |
| 93 | `equipment/light-crossbow` | Light Crossbow | Besta leve | — | — | — |
| 94 | `equipment/light-hammer` | Light Hammer | Martelo leve | — | — | — |
| 95 | `equipment/lock` | Lock | Fechadura | sim | 152 | 185 |
| 96 | `equipment/longbow` | Longbow | Arco longo | — | — | — |
| 97 | `equipment/longsword` | Longsword | Espada longa | — | — | — |
| 98 | `equipment/lute` | Lute | Alaúde | — | — | — |
| 99 | `equipment/lyre` | Lyre | Lira | — | — | — |
| 100 | `equipment/mace` | Mace | Maça | — | — | — |
| 101 | `equipment/magnifying-glass` | Magnifying Glass | Lupa | sim | 257 | 269 |
| 102 | `equipment/manacles` | Manacles | Algemas | sim | 754 | 843 |
| 103 | `equipment/masons-tools` | Mason's Tools | Ferramentas de pedreiro | — | — | — |
| 104 | `equipment/map` | Map | Mapa | sim | 137 | 154 |
| 105 | `equipment/mirror` | Mirror | Espelho | sim | 126 | 114 |
| 106 | `equipment/maul` | Maul | Marreta | — | — | — |
| 107 | `equipment/morningstar` | Morningstar | Estrela da manhã | — | — | — |
| 108 | `equipment/musket` | Musket | Mosquete | — | — | — |
| 109 | `equipment/navigators-tools` | Navigator's Tools | Ferramentas de navegador | — | — | — |
| 110 | `equipment/needles` | Needles | Agulhas | — | — | — |
| 111 | `equipment/net` | Net | Rede | sim | 661 | 712 |
| 112 | `equipment/oil` | Oil | Óleo | sim | 1212 | 1367 |
| 113 | `equipment/orb` | Orb | Orbe | — | — | — |
| 114 | `equipment/padded-armor` | Padded Armor | Armadura acolchoada | — | — | — |
| 115 | `equipment/painters-supplies` | Painter's Supplies | Suprimentos de pintor | — | — | — |
| 116 | `equipment/pan-flute` | Pan flute | Flauta de pã | — | — | — |
| 117 | `equipment/paper` | Paper | Papel | sim | 56 | 62 |
| 118 | `equipment/parchment` | Parchment | Pergaminho | sim | 60 | 67 |
| 119 | `equipment/perfume` | Perfume | Perfume | sim | 199 | 201 |
| 120 | `equipment/pike` | Pike | Pique | — | — | — |
| 121 | `equipment/pistol` | Pistol | Pistola | — | — | — |
| 122 | `equipment/poisoners-kit` | Poisoner's Kit | Kit de envenenador | — | — | — |
| 123 | `equipment/plate-armor` | Plate Armor | Armadura completa | — | — | — |
| 124 | `equipment/playing-cards` | Playing Cards | Baralho | — | — | — |
| 125 | `equipment/poison-basic` | Poison, Basic | Veneno básico | sim | 339 | 338 |
| 126 | `equipment/pole` | Pole | Vara | sim | 226 | 270 |
| 127 | `equipment/pot-iron` | Pot, Iron | Panela de ferro | sim | 33 | 41 |
| 128 | `equipment/potion-of-healing` | Potion of Healing | Poção de cura | sim | 216 | 213 |
| 129 | `equipment/potters-tools` | Potter's Tools | Ferramentas de oleiro | — | — | — |
| 130 | `equipment/pouch` | Pouch | Algibeira | sim | 62 | 62 |
| 131 | `equipment/priests-pack` | Priest's Pack | Pacote de sacerdote | sim | 122 | 135 |
| 132 | `equipment/quarterstaff` | Quarterstaff | Bordão | — | — | — |
| 133 | `equipment/quiver` | Quiver | Aljava | sim | 31 | 35 |
| 134 | `equipment/ram-portable` | Ram, Portable | Aríete portátil | sim | 187 | 198 |
| 135 | `equipment/rapier` | Rapier | Rapieira | — | — | — |
| 136 | `equipment/rations` | Rations | Rações | sim | 155 | 178 |
| 137 | `equipment/reliquary` | Reliquary | Relicário | sim | 308 | 359 |
| 138 | `equipment/ring-mail` | Ring Mail | Cota de anéis | — | — | — |
| 139 | `equipment/robe` | Robe | Robe | sim | 143 | 145 |
| 140 | `equipment/rod` | Rod | Bastão | — | — | — |
| 141 | `equipment/rope` | Rope | Corda | sim | 517 | 556 |
| 142 | `equipment/sack` | Sack | Saco | sim | 49 | 46 |
| 143 | `equipment/scale-mail` | Scale Mail | Cota de escamas | — | — | — |
| 144 | `equipment/scholars-pack` | Scholar's Pack | Pacote de estudioso | sim | 139 | 165 |
| 145 | `equipment/scimitar` | Scimitar | Cimitarra | — | — | — |
| 146 | `equipment/shawm` | Shawm | Charamela | — | — | — |
| 147 | `equipment/shield` | Shield | Escudo | — | — | — |
| 148 | `equipment/shortbow` | Shortbow | Arco curto | — | — | — |
| 149 | `equipment/shortsword` | Shortsword | Espada curta | — | — | — |
| 150 | `equipment/shovel` | Shovel | Pá | sim | 111 | 120 |
| 151 | `equipment/sickle` | Sickle | Foice | — | — | — |
| 152 | `equipment/signal-whistle` | Signal Whistle | Apito de sinal | sim | 104 | 121 |
| 153 | `equipment/sling` | Sling | Funda | — | — | — |
| 154 | `equipment/smiths-tools` | Smith's Tools | Ferramentas de ferreiro | — | — | — |
| 155 | `equipment/spear` | Spear | Lança | — | — | — |
| 156 | `equipment/spellbook` | Spellbook | Livro de magias | sim | 117 | 141 |
| 157 | `equipment/spell-scroll-cantrip` | Spell Scroll, Cantrip | Pergaminho de magia, truque | sim | 501 | 582 |
| 158 | `equipment/spell-scroll-level-1` | Spell Scroll, Level 1 | Pergaminho de magia, nível 1 | sim | 501 | 582 |
| 159 | `equipment/spikes-iron` | Spikes, Iron | Espetos de ferro | sim | 245 | 292 |
| 160 | `equipment/splint-armor` | Splint Armor | Armadura de talas | — | — | — |
| 161 | `equipment/sprig-of-mistletoe` | Sprig of Mistletoe | Ramo de visco | — | — | — |
| 162 | `equipment/spyglass` | Spyglass | Luneta | sim | 68 | 79 |
| 163 | `equipment/staff` | Staff | Cajado | — | — | — |
| 164 | `equipment/string` | String | Cordão | sim | 69 | 88 |
| 165 | `equipment/studded-leather-armor` | Studded Leather Armor | Armadura de couro batido | — | — | — |
| 166 | `equipment/tent` | Tent | Tenda | sim | 50 | 56 |
| 167 | `equipment/thieves-tools` | Thieves' Tools | Ferramentas de ladrão | — | — | — |
| 168 | `equipment/three-dragon-ante` | Three-Dragon Ante | Three-Dragon Ante | — | — | — |
| 169 | `equipment/tinderbox` | Tinderbox | Caixa de pederneira | sim | 282 | 337 |
| 170 | `equipment/tinkers-tools` | Tinker's Tools | Ferramentas de funileiro | — | — | — |
| 171 | `equipment/torch` | Torch | Tocha | sim | 248 | 255 |
| 172 | `equipment/trident` | Trident | Tridente | — | — | — |
| 173 | `equipment/vial` | Vial | Ampola | sim | 28 | 32 |
| 174 | `equipment/viol` | Viol | Viola de arco | — | — | — |
| 175 | `equipment/wand` | Wand | Varinha | — | — | — |
| 176 | `equipment/warhammer` | Warhammer | Martelo de guerra | — | — | — |
| 177 | `equipment/war-pick` | War Pick | Picareta de guerra | — | — | — |
| 178 | `equipment/waterskin` | Waterskin | Odre | sim | 114 | 125 |
| 179 | `equipment/weavers-tools` | Weaver's Tools | Ferramentas de tecelão | — | — | — |
| 180 | `equipment/whip` | Whip | Açoite | — | — | — |
| 181 | `equipment/woodcarvers-tools` | Woodcarver's Tools | Ferramentas de entalhador | — | — | — |
| 182 | `equipment/yew-wand` | Yew Wand | Varinha de teixo | — | — | — |

**Totais:** 82 prosas · EN 16426 chars × PT 18416 chars (razão 1.12).

## Termos novos do glossário (16) — recontagem pelo método `prosa`

| Termo EN | PT | ocorrenciasSnapshot |
|---|---|---:|
| Utilize action | ação de Utilizar | 38 |
| Holy Symbol | Símbolo Sagrado | 26 |
| Spellcasting Focus | Foco de Conjuração | 13 |
| Material components | componentes Materiais | 53 |
| Spell Scroll | Pergaminho de magia | 9 |
| Potion of Healing | Poção de cura | 5 |
| Holy Water | Água benta | 5 |
| Rations | Rações | 7 |
| Indifferent | Indiferente | 3 |
| attack bonus | bônus de ataque | 10 |
| Cleric | Clérigo | 35 |
| Paladin | Paladino | 24 |
| Fiend | Corruptor | 34 |
| Undead | Morto-vivo | 44 |
| Humanoid | Humanoide | 79 |
| Simple Melee weapon | arma corpo a corpo simples | 1 |
