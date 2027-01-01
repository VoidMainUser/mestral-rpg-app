# PT-15 · Amostras EN → PT, anomalias preservadas e harmonizações editoriais

## 1 · Amostras (3)

### 1.1 `spells/banishment` (nv 4, `nomePt` «Banimento» — descrição + `higher_level`)

**EN (`description`)** — `srd-5.2.1.json`:
> One creature that you can see within range must succeed on a Charisma saving throw or be transported to a harmless demiplane for the duration. While there, the target has the Incapacitated condition. When the spell ends, the target reappears in the space it left or in the nearest unoccupied space if that space is occupied.
>   If the target is an Aberration, a Celestial, an Elemental, a Fey, or a Fiend, the target doesn't return if the spell lasts for 1 minute. The target is instead transported to a random location on a plane (GM's choice) associated with its creature type.

**PT (`descricaoPt`)** — overlay `spells/banishment`:
> Uma criatura que você possa ver dentro do alcance deve ser bem-sucedida em um teste de resistência de Carisma ou é transportada para um semiplano inofensivo pela duração. Enquanto estiver lá, o alvo tem a condição Incapacitado. Quando a magia termina, o alvo reaparece no espaço que deixou ou no espaço desocupado mais próximo, se esse espaço estiver ocupado.
>   Se o alvo for uma Aberração, um Celestial, um Elemental, um Feérico ou um Corruptor, ele não retorna se a magia durar 1 minuto. Em vez disso, o alvo é transportado para um local aleatório em um plano (à escolha do Mestre) associado ao seu tipo de criatura.

**EN (`higher_level`)** → **PT (`campos.higher_level`)**:
> You can target one additional creature for each spell slot level above 4.
> → Você pode escolher uma criatura adicional como alvo para cada nível de espaço de magia acima de 4.

Checagem: 1=1 no dado (`1`), nenhum número a mais; `saving throw` → «teste de resistência»; tipos de criatura em maiúscula; `demiplane` → «semiplano» (fase 5c); `GM` → «Mestre».

### 1.2 `spells/giant-insect` (nv 4, `nomePt` «Inseto Gigante» — `higher_level` com bloco de estatísticas)

**EN (`higher_level`, trecho)**:
> Use the spell slot's level for the spell's level in the stat block.
> Giant Insect
> Large Beast, Unaligned
> AC 11 + the spell's level
> HP 30 + 10 for each spell level above 4
> Speed 40 ft., Climb 40 ft., Fly 40 ft. (Wasp only)
> | Ability | Score | MOD | SAVE |
> |---|---|---|---|
> | Str | 17 | +3 | +3 |
> …
> CR None (XP 0; PB equals your Proficiency Bonus)
> Traits
> Spider Climb. The insect can climb difficult surfaces, including along ceilings, without needing to make an ability check.
> Actions
> Multiattack. The insect makes a number of attacks equal to half this spell's level (round down). Poison Jab. Melee Attack Roll: Bonus equals your spell attack modifier, reach 10 ft. Hit: 1d6 + 3 plus the spell's level Piercing damage plus 1d4 Poison damage. Web Bolt (Spider Only). Ranged Attack Roll: … Hit: 1d10 + 3 plus the spell's level Bludgeoning damage, and the target's Speed is reduced to 0 until the start of the insect's next turn.

**PT (`campos.higher_level`, trecho)**:
> Use o nível do espaço de magia como o nível da magia no bloco de estatísticas.
> Inseto Gigante
> Grande Fera, Sem Tendência
> CA 11 + o nível da magia
> PV 30 + 10 para cada nível de magia acima de 4
> Deslocamento 40 pés, Escalada 40 pés, Voo 40 pés (apenas vespa)
> | Atributo | Valor | MOD | RES |
> |---|---|---|---|
> | For | 17 | +3 | +3 |
> …
> Sentidos Visão no Escuro 60 pés; Percepção Passiva 12
> Idiomas Entende os idiomas que você conhece
> ND Nenhum (XP 0; BP igual ao seu Bônus de Proficiência)
> Traços
> Escalada de Aranha. O inseto pode escalar superfícies difíceis, incluindo tetos, sem precisar fazer um teste de habilidade.
> Ações
> Ataque Múltiplo. O inseto faz um número de ataques igual à metade do nível desta magia (arredondado para baixo). Picada Venenosa. Jogada de Ataque Corpo a Corpo: Bônus igual ao modificador do seu ataque de magia, alcance 10 pés. Acerto: 1d6 + 3 mais o nível da magia de dano perfurante mais 1d4 de dano de veneno. Virote de Teia (apenas aranha). Jogada de Ataque à Distância: … Acerto: 1d10 + 3 mais o nível da magia de dano contundente, e o Deslocamento do alvo é reduzido a 0 até o início do próximo turno do inseto.

Checagem: 8 linhas de tabela / 40 `|` iguais; `| For | 17 | +3 | +3 |` numera idêntico; convenção do `spells/find-steed` (fase 2) para CA/PV/MOD/RES/ND/BP e títulos; nomes de traços/ações do bloco traduzidos; `Unaligned` → «Sem Tendência» (igual a `spells/animate-objects`; o `Neutral` de `summon-dragon` é que fica «Neutro»).

### 1.3 `spells/prismatic-wall` (nv 9, `nomePt` «Parede Prismática» — tabela de 7 camadas)

**EN (`description`, trecho da tabela)**:
> 1 | Red. Failed Save: 12d6 Fire damage. Successful Save: Half as much damage. Additional Effects: Nonmagical ranged attacks can't pass through this layer, which is destroyed if it takes at least 25 Cold damage.
> 6 | Indigo. Failed Save: The target has the Restrained condition and makes a Constitution saving throw at the end of each of its turns. …
> 7 | Violet. Failed Save: The target has the Blinded condition and makes a Wisdom saving throw at the start of your next turn. …

**PT (`descricaoPt`, trecho da tabela)**:
> Camadas Prismáticas
> Ordem | Efeitos
> 1 | Vermelho. Falha: 12d6 de dano de fogo. Sucesso: Metade desse dano. Efeitos Adicionais: ataques à distância não mágicos não podem atravessar esta camada, que é destruída se sofrer pelo menos 25 de dano de frio.
> …
> 6 | Anil. Falha: O alvo tem a condição Impedido e faz um teste de resistência de Constituição no fim de cada um dos seus turnos. Se for bem-sucedido três vezes, a condição termina. Se falhar três vezes, ele tem a condição Petrificado até ser libertado por um efeito como a magia Restauração Maior. Os sucessos e as falhas não precisam ser consecutivos; acompanhe ambos até o alvo acumular três de cada. Efeitos Adicionais: magias não podem ser conjuradas através desta camada, que é destruída pela luz plena emitida pela magia Luz do Dia.
> 7 | Violeta. Falha: O alvo tem a condição Cego e faz um teste de resistência de Sabedoria no início do seu próximo turno. … Efeitos Adicionais: esta camada é destruída por Dissipar Magia.

Checagem: 8 linhas com `|` / 8 `|` iguais; todos os números/dados (`12d6`, `25`, `60`, `3`, `7`, `1`, `30`, `90`, `100`, `20`, `1`, `10`) preservados; referências cruzadas em PT (`Gust of Wind` → Rajada de Vento; `Passwall` → Passagem na Pedra; `Daylight` → Luz do Dia; `Dispel Magic` → Dissipar Magia 2=2; `Antimagic Field` → Campo Antimagia; `Greater Restoration` → Restauração Maior); opções `Red.`/`Indigo.`/`Violet.` → «Vermelho.»/«Anil.»/«Violeta.».

## 2 · Anomalias do EN preservadas (conferidas por script, 200/200 campos)

| Anomalia | Onde | EN = PT |
|---|---|---|
| espaço inicial na descrição | `charm-monster`, `clone`, `demiplane`, `geas`, `greater-invisibility`, `planar-binding`, `resurrection`, `simulacrum` | 8 = 8 (espaço preservado) |
| separador de parágrafo com **3 espaços** (`\n   `) | `astral-projection`, `fabricate`, `maze`, `teleport`, `true-polymorph`, `weird` | 6 = 6, 0 divergente |
| linha em branco (`\n\n`) antes de tabela | `creation`, `divine-word`, `reincarnate`, `teleport` | 4 = 4 |
| tabelas em texto | `confusion`, `control-water`, `control-weather`, `creation`, `divine-word`, `prismatic-spray`, `prismatic-wall`, `scrying`, `teleport` + 3 blocos de estatísticas (`giant-insect`, `summon-dragon`, `animate-objects`) | 12 campos · **292 `\|`** = 292 · linhas iguais |
| bullets `•` | `commune-with-nature`, `greater-restoration`, `guards-and-wards`, `private-sanctum`, `teleport` | 5 campos · **27 `•`** = 27 |
| travessão `—` | `teleport` mantém **8 = 8**; o total PT de **27** nos 200 campos = 8 do `teleport` + **19 novos** em 10 campos (aposto com `—` espaçado, como na fase 2: a citação é de `teleportation-circle`, «uma sequência de sigilos única — uma fileira de runas…») | 8 EN ≤ 27 PT |
| hífen-aposto do EN virou `—` | **10 campos**: `contingency`, `fabricate`, `locate-creature`, `mass-suggestion`, `prismatic-wall`, `resilient-sphere` (0 → 2 cada) + `astral-projection`, `mind-blank`, `raise-dead` (0 → 2) e `teleportation-circle` (0 → 1) | convenção da fase 2 |
| `1/2`, `10+` | `1/2` **2 = 2** em `forcecage`; `10+` **1 = 1** em `commune-with-nature` (`5+`/`20+` não ocorrem no recorte; `giant-insect` e `blade-barrier` não têm nenhum dos três) | idênticos |
| milhar `1,000` → `1.000` | `planar-ally`, `wish`, `prismatic-wall` | convenção das fases 2–5 |
| `GP` → `PO` (moeda) | `planar-ally` (100 PO/min, 1.000 PO/h, 10.000 PO/dia), `simulacrum` (100 PO), `wish` (25.000 PO) | 5 = 5, sigla registrada |
| apóstrofo curvo `’` | 0 no EN e 0 no PT | 0 = 0 |
| `*` / `**` | 0 no EN e 0 no PT | 0 = 0 |

## 3 · Cabeçalhos e opções nomeadas

- `Failed Save:` → «Falha:» · `Successful Save:` → «Sucesso:» · `Half as much damage.` → «Metade desse dano.» (prismatic-spray/wall; 5 ocorrências no wall, 5 no spray).
- `Additional Effects:` → «Efeitos Adicionais:» · `Special.` → «Especial.» · `Set the Trigger.` → «Definir o Gatilho.» (symbol).
- Opções de `hallow`: `Darkness.`/`Daylight.`/`Silence.`/`Tongues.`/`Fear.`/`Resistance.`/`Vulnerability.` → «Escuridão.»/«Luz do Dia.»/«Silêncio.»/«Línguas.»/«Medo.»/«Resistência.»/«Vulnerabilidade.».
- Opções de `symbol`: Death, Discord, Fear, Pain, Sleep, Stunning → «Morte, Discórdia, Medo, Dor, Sono, Atordoamento».
- Opções de `wish` (ex.: `Object Creation` → «Criação de Objeto», `Reshape Reality` → «Remodelar a Realidade», `Instant Health` → «Saúde Instantânea», `Sudden Learning` → «Aprendizado Repentino», `Roll Redo` → «Nova Rolagem», `Spell Immunity` → «Imunidade a Magias»).
- Blocos de estatísticas: `Melee Attack Roll:` → «Jogada de Ataque Corpo a Corpo:» · `Ranged Attack Roll:` → «Jogada de Ataque à Distância:» · `Hit:` → «Acerto:» · `Dexterity Saving Throw:` → «Teste de Resistência de Destreza:» · `Failure:`/`Success:` → «Falha:»/«Sucesso:» (Title Case, convenção do `find-steed` da fase 2).

## 4 · Revisão editorial própria — 34 harmonizações em 23 magias

### 4.1 Templates unificados (frases EN idênticas com PT divergente)

| EN | PT único adotado | Magias ajustadas |
|---|---|---|
| `A creature makes this save only once per turn.` | «Uma criatura faz esse teste de resistência apenas uma vez por turno.» | cloudkill, incendiary-cloud |
| `A creature must also make this save when the Sphere moves into its space and when it enters the Sphere or ends its turn there.` | «Uma criatura também deve fazer esse teste de resistência quando a Esfera se move para o espaço dela e quando entra na Esfera ou termina o turno ali.» | cloudkill, incendiary-cloud |
| `…there is a cumulative 25 percent chance … that you get no answer.` | «…chance cumulativa … de você não receber resposta.» (= commune) | divination |
| `The creature is an ally to you and your allies.` | «A criatura é um aliado para você e seus aliados.» | giant-insect |
| `If you don't issue any, it takes the Dodge action and uses its movement to avoid danger.` | «Se você não der nenhuma ordem, ela realiza a ação de Esquivar e usa o deslocamento dela para evitar perigo.» | giant-insect, summon-dragon |
| `These Temporary Hit Points vanish if any remain when the spell ends.` | «Esses pontos de vida temporários desaparecem se restar algum quando a magia terminar.» | polymorph, animal-shapes |
| `The target is limited in the actions it can perform by the anatomy of its new form…` | «O alvo fica limitado nas ações que pode realizar pela anatomia da sua nova forma, e não pode falar nem conjurar magias.» | polymorph |
| `The creature can't use or otherwise benefit from any of that equipment.` | «A criatura não pode usar nem se beneficiar de nenhuma forma desse equipamento.» | polymorph, true-polymorph |
| `If you issue no commands, the creature takes the Dodge action and moves only to avoid harm.` | «Se você não der nenhum comando, a criatura realiza a ação de Esquivar…» | create-undead |
| `…at the time of death` / `Every time the target finishes a Long Rest…` | «no momento da morte» / «Sempre que o alvo termina um Descanso Longo…» (= raise-dead) | resurrection |
| `Each panel must be contiguous with another panel.` | «Cada painel deve ser contíguo a outro painel.» | wall-of-ice |
| `The successes and failures needn't be consecutive…` | «…acompanhe ambos até o alvo acumular três de cada.» (= prismatic-spray) | prismatic-wall |
| `Successful Save: Half as much damage.` | «Sucesso: Metade desse dano.» | prismatic-wall (×5) |
| `…The target has the Restrained/Blinded condition…` | «…O alvo tem a condição Impedido/Cego…» (= prismatic-spray) | prismatic-wall |
| `…since things can pass through it…` / `…against your spell save DC` / `…any noise it makes…` | «já que as coisas podem atravessá-la» / «contra sua CD de resistência de magia» / «qualquer ruído que a ilusão faça soa oco» (= programmed-illusion) | project-image |
| `Hit Point Dice` | «Dados de Vida» (= `spells/find-steed` da fase 2) | magic-jar, shapechange, true-polymorph |
| `Unaligned` | «Sem Tendência» | giant-insect (fechamento) |
| `alignment` | «tendência» | polymorph |
| `Friendly` | «Amistosa» (= `spells/charm-person` da fase 2) | charm-monster |
| `Exhaustion` (condição) / `level of Exhaustion` | «Exausto» / «1 nível de exaustão» (= `conditions/exhaustion`) | animate-objects, greater-restoration |

**FIX-PT-H (revisão PT-16, REV38-03):** dois grupos de frase EN idêntica com PT divergente que a tabela acima não cobria foram alinhados ao base — trio Dominate (`dominate-beast`/`dominate-person`/`dominate-monster`, 5 frases: vantagem no teste de resistência, comandos citados, «faz o melhor que pode para obedecer», «Se cumprir uma ordem…», reação) e a frase do lago de `hallucinatory-terrain`/`mirage-arcane` (forma de `hallucinatory-terrain`). Depois do FIX-PT-H a comparação por frase (script próprio, 200 campos, sentence split) só acusa o `Multiattack.` de `giant-insect` × `summon-dragon` (EN diferentes) e «ele» × «ela» por antecedente (`harm` × `sunbeam`/`sunburst`) — ver `evidencia\pos-fase-b\fixpt-h.md` §2.2.

### 4.2 Ajuste no fechamento (amostra 1.2)

`spells/giant-insect` traz `Large Beast, Unaligned` no EN: o bloco foi harmonizado para «Grande Fera, Sem Tendência» (mesma forma de `spells/animate-objects`), enquanto `spells/summon-dragon` (`Large Dragon, Neutral`) fica «Grande Dragão, Neutro» — `Unaligned` ≠ `Neutral`, dois termos distintos. Foi a **34ª harmonização** (no fechamento, depois da 2ª rodada); `--write`, `--check`, `i18n-lint` e `npm test` rodados de novo depois dela.

### 4.3 Decisões de opção sem tabela fixa (não são harmonizações)

`eyebite` («Adormecido.», «Em Pânico.», «Enojado.») · `imprisonment` («Sepultamento», «Acorrentamento», «Prisão Cercada», «Contenção Mínima») · `teleport` («Incidente», «Área Semelhante», «Fora do Alvo», «No Alvo», «Familiaridade») · `control-water` («Separar Água», «Redirecionar Fluxo», «Enchente», «Redemoinho») · `create-undead` («Carniçal», «Ghasts», «Wights», «Múmias» — os nomes EN de `monsters/ghast`/`monsters/wight` desde o FIX-PT-H, REV38-04) · `reincarnate` (Draconato, Anão, Elfo, Gnomo, Golias, Pequenino, Humano, Orc, Tiefling).
