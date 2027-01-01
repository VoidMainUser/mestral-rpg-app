# PT-9 · Amostras (antes/depois) e anomalias do EN

## 1 · Três amostras EN → PT (revisão editorial própria)

### 1.1 `equipment/chain` — nome «Corrente», prosa com condições + testes de perícia com CD fixa + dois rompimentos

**EN:** «As a Utilize action, you can wrap a Chain around an unwilling creature within 5 feet of yourself that has the Grappled, Incapacitated, or Restrained condition if you succeed on a DC 13 Strength (Athletics) check. If the creature's legs are bound, the creature has the Restrained condition until it escapes. Escaping the Chain requires the creature to make a successful DC 18 Dexterity (Acrobatics) check as an action. Bursting the Chain requires a successful DC 20 Strength (Athletics) check as an action.»

**PT:** «Como uma ação de Utilizar, você pode enrolar uma Corrente em uma criatura involuntária a até 5 pés de você que tenha as condições Agarrado, Incapacitado ou Impedido, se você for bem-sucedido em um teste de Força (Atletismo) de CD 13. Se as pernas da criatura forem amarradas, a criatura fica com a condição Impedido até escapar. Escapar da Corrente exige que a criatura faça um teste de Destreza (Acrobacia) de CD 18 bem-sucedido como uma ação. Romper a Corrente exige um teste de Força (Atletismo) de CD 20 bem-sucedido como uma ação.»

**Conferido:** `5 pés`, `CD 13`, `CD 18`, `CD 20`; condições «Agarrado, Incapacitado ou Impedido» (nomes do PT-3); perícias «Atletismo», «Acrobacia» (rótulos de `SKILLS`); «ação de Utilizar» (termo novo, 38×).

### 1.2 `equipment/oil` — nome «Óleo», 4 parágrafos, 3 títulos em negrito, `**` e `\n` idênticos ao EN

**EN (início):** «You can douse a creature, object, or space with Oil or use it as fuel, as detailed below.\n**Dousing a Creature or an Object.** When you take the Attack action, … (DC 8 plus your Dexterity modifier and Proficiency Bonus) or be covered in oil. If the target takes Fire damage before the oil dries (after 1 minute), the target takes an extra 5 Fire damage from burning oil.\n**Dousing a Space.** … cover a 5-foot-square area within 5 feet of yourself. If lit, the oil burns until the end of the turn 2 rounds from when the oil was lit (or 12 seconds) and deals 5 Fire damage …\n**Fuel.**  Oil serves as fuel for Lamps and Lanterns. … burns for 6 hours … (as a Utilize action) … a total of 6 hours»

**PT (início):** «Você pode encharcar uma criatura, um objeto ou um espaço com Óleo ou usá-lo como combustível, conforme detalhado abaixo.\n**Encharcar uma Criatura ou um Objeto.** Quando você realiza a ação de Ataque, … (CD 8 mais o seu modificador de Destreza e seu Bônus de Proficiência) ou fica coberto de óleo. Se o alvo sofrer dano de fogo antes de o óleo secar (após 1 minuto), o alvo sofre 5 de dano de fogo extra por causa do óleo em chamas.\n**Encharcar um Espaço.** … cobrindo uma área de 5 pés quadrados a até 5 pés de você. Se aceso, o óleo queima até o fim do turno 2 rodadas após ter sido aceso (ou 12 segundos) e causa 5 de dano de fogo …\n**Combustível.**  Óleo serve como combustível para Lâmpadas e Lanternas. … queima por 6 horas … (como uma ação de Utilizar) … um total de 6 horas»

**Conferido:** 3 blocos em negrito (6 marcadores `**`), 3 quebras `\n`, dois espaços depois de «**Combustível.**» (como o EN), **sem ponto final** no último parágrafo (como o EN); números `20/8/1/5/5/5/2/12/5/6/6` idênticos.

### 1.3 `equipment/ladder` — artefato do EN preservado («Lamp (5 SP)»)

**EN:** «A Ladder is 10 feet tall. You must climb to move up or down it. Lamp (5 SP)»

**PT:** «Uma Escada tem 10 pés de altura. Você deve escalá-la para se mover para cima ou para baixo. Lâmpada (5 SP)»

**Conferido:** o `Lamp (5 SP)` é a linha da tabela de Lâmpada que o dump do SRD colou no fim da descrição (a `equipment/lamp` custa 5 SP — `cost: {quantity:5, unit:"sp"}`). Preservado literalmente (tradução do nome do item, `5` e a sigla `SP`); a sigla `SP` está registrada em `glossario.json` → `siglas` (`:592`).

### 1.4 `equipment/shield` — nome canônico × item

**EN:** «Shield» (registro sem `description`; `armor_class.base 2`).

**PT:** `{ "nomePt": "Escudo" }` — `nomePtAprovado.Shield` em `nomes-canonicos-EN.json:19-20`. A magia `spells/shield` segue **sem** `nomePt` (título EN `Shield`).

## 2 · Anomalias do EN preservadas / registradas

| id | Anomalia no EN | O que foi feito |
|---|---|---|
| `equipment/ladder` | linha de tabela colada no texto: «… or down it. Lamp (5 SP)» | preservada: «… para baixo. Lâmpada (5 SP)» (sigla `SP` em `glossario.json` `siglas`) |
| `equipment/bottle-glass` | «up to 11/2 pints» (`11/2` em vez de 1½) | preservado: «até 11/2 pintas» (não normalizado) |
| `equipment/ball-bearings` | erro de grafia «10-footsquare area» (falta hífen) | «uma área plana de 10 pés quadrados» (o número 10 fica; a grafia não carrega regra) |
| `equipment/lamp` | frase termina sem ponto | terminada sem ponto no PT |
| `equipment/oil` | último parágrafo sem ponto; dois espaços depois de «**Fuel.**» | preservados |
| `equipment/amulet`, `emblem`, `reliquary` | texto idêntico nos três (Holy Symbol) | mesmo `descricaoPt` nos três |
| `equipment/spell-scroll-cantrip`, `spell-scroll-level-1` | texto idêntico nos dois | mesmo `descricaoPt`; itálico `*Pergaminho de magia*` 2× |
| `equipment/rope` | 2º parágrafo começa com espaço | preservado |
| `equipment/manacles` | 2 parágrafos | preservado |
| `equipment/lance` | `notes: ["Two-handed unless mounted"]` (array) | **não traduzido** — `catalog-i18n.js:124` só aceita `notes` string; registrado em `regras.fase3` (8) e §8 da evidência |
| `equipment/alchemists-supplies` (e demais ferramentas) | `ability`, `craft`, `utilize` (`Start a fire`…) são mecânicos | fora dos paths de prosa → EN |
| `equipment/amulet`, `emblem`, `reliquary` | nome canônico `Shield` no EN («or a Shield») | «ou em um Escudo (Shield)» — ajuda de leitura do §5.2.3, exigida pelo lint (`nome_canonico_ausente`) |
| todos | prefixo «a/an» | naturalizado («Uma Mochila», «Um Barril»…); sem efeito em números |
