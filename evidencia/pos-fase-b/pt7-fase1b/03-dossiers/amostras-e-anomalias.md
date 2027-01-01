# PT-7 · Amostras EN → PT-BR e anomalias preservadas

## Amostras (3 de 52; uma por grupo com prosa + uma de espécie)

### 1. `skills/stealth` — `Stealth` → nomePt «Furtividade»
- EN `description`: `Escape notice by moving quietly and hiding behind things.`
- PT `descricaoPt`: «Passe despercebido movendo-se em silêncio e escondendo-se atrás de coisas.»
- `nomePt` = rótulo de `SKILLS` (`srd.js:29`); mesmo critério para as 18 perícias.

### 2. `weapon-masteries/topple` — `Topple` → nomePt «Derrubar»
- EN `description`: `If you hit a creature with this weapon, you can force the creature to make a Constitution saving throw (DC 8 plus the ability modifier used to make the attack roll and your Proficiency Bonus). On a failed save, the creature has the Prone condition.`
- PT `descricaoPt`: «Se você acertar uma criatura com esta arma, você pode forçar a criatura a fazer um teste de resistência de Constituição (CD 8 mais o modificador de atributo usado para fazer a jogada de ataque e seu Bônus de Proficiência). Em uma falha, a criatura fica com a condição Caído.»
- Números: `8` preservado; `saving throw` → teste de resistência; `DC 8` → `CD 8`; `Prone condition` → «condição Caído».

### 3. `feats/alert` — `Alert` → nomePt «Alerta»
- EN `description`:
  > You gain the following benefits.\n**Initiative Proficiency.** When you roll Initiative, you can add your Proficiency Bonus to the roll.\n**Initiative Swap.** Immediately after you roll Initiative, you can swap your Initiative with the Initiative of one willing ally in the same combat. You can't make this swap if you or the ally has the Incapacitated condition.
- PT `descricaoPt`:
  > Você recebe os seguintes benefícios.\n**Proficiência em Iniciativa.** Quando você rola Iniciativa, você pode somar seu Bônus de Proficiência à rolagem.\n**Troca de Iniciativa.** Imediatamente depois de rolar Iniciativa, você pode trocar sua Iniciativa com a Iniciativa de um aliado disposto no mesmo combate. Você não pode fazer essa troca se você ou o aliado estiver com a condição Incapacitado.
- Paridade: 2 `\n` e 4 `**` no EN e no PT; sem número no EN (nada a preservar).

### 4. `species/halfling` — `Halfling` → nomePt «Pequenino» (só `nomePt`)
- EN: registro sem `description` (`index`, `url`, `name`, `type`, `size`, `speed`, `traits[]` que são referências à categoria `traits`) → entrada do overlay `{ "nomePt": "Pequenino" }`.
- Nome PT da ficha (`app/web/src/ficha/dados.js:114`, `:255`); `species` não tem `descricaoPt` em nenhuma das 9 entradas.

## Termos que ficaram em EN no texto PT
- Nenhum termo inglês remanescente no corpo PT dos 43 textos com prosa (fora de notação como `d20`).
- `species/orc` e `species/tiefling`: `nomePt` igual à grafia EN («Orc», «Tiefling»), como na ficha (`dados.js:116-117`, `:256`).
- Nenhum nome da lista `nomes-canonicos-EN.json` aparece nestes 4 grupos (lista: Fireball, Cure Wounds, Shield, Magic Missile, Fire Bolt, Beholder, Mind Flayer, Tarrasque, Owlbear, Bag of Holding).
- `srd.js` mantém `MASTERIES[].label` em EN (Cleave…Vex) — o overlay não altera o ruleset.

## Anomalias do EN preservadas (checagem por script, campo a campo EN × PT)
| Anomalia | Itens (EN = PT) |
|---|---|
| prosa de uma linha, sem negrito | `skills` 18 + `weapon-masteries` 8 (0 `\n`, 0 `**`) |
| markdown com `**negrito.**` e parágrafos `\n` | `feats` **10** com benefícios — mesmas contagens de `\n` e `**` do EN (`alert` 2/4, `magic-initiate` 3/6, `grappler` 4/8, 5 `boons` 2/4 e 2 `boons` 3/6) |
| talentos de uma linha (sem negrito) | `savage-attacker`, `skilled`, `ability-score-improvement`, `archery`, `defense`, `great-weapon-fighting`, `two-weapon-fighting` (7) |
| campo `repeatable` em EN (fora do overlay) | `magic-initiate`, `skilled`, `ability-score-improvement` (3) — `repeatable` não é path de prosa permitido (`catalog-i18n.js:40-56`) |
| `species` sem `description` | 9/9 — só `nomePt` |

## Dúvidas de tradução (para o dono)
- `nomePt` das maestrias: `Fender`, `Raspar`, `Corte Rápido`, `Empurrar`, `Debilitar`, `Desacelerar`, `Derrubar`, `Atormentar`.
- `nomePt` dos talentos: «Alerta», «Iniciado em Magia», «Atacante Selvagem», «Habilidoso», «Aprimoramento de Valor de Atributo», «Agarrador», «Arquearia», «Defesa», «Combate com Arma Grande», «Combate com Duas Armas», «Dádiva de Proeza em Combate», «Dádiva de Viagem Dimensional», «Dádiva do Destino», «Dádiva de Ofensiva Irresistível», «Dádiva de Recordação de Magias», «Dádiva do Espírito da Noite», «Dádiva da Visão Verdadeira».
- Textos de maestria em **pés** (5/10 pés), como no EN e no glossário; os resumos do ruleset (`srd.js:117-158`) usam metros (3 m) — divergência de unidade registrada, não resolvida aqui.
