# PT-21 · Fase 8 — 3 amostras editoriais EN×PT (leitura integral) e anomalias preservadas

Revisão editorial própria: 3 amostras lidas EN×PT campo a campo (descrição da subclasse, tabela de magias em `campos.features[1].description` e tabela de opções de traço em `descricaoPt`), cobrindo os 3 formatos do recorte: texto corrido, tabela de magias e tabela de variantes com escolhas nomeadas.

## Amostra 1 — `subclasses/path-of-the-berserker` «Caminho do Berserker» (texto corrido)

**`nomePt`:** «Caminho do Berserker» · **`campos.summary`:** «Canalize a Fúria em fúria violenta» (EN: «Channel Rage into Violent Fury»)

**EN — `description`**

> Barbarians who walk the Path of the Berserker direct their Rage primarily toward violence. Their path is one of untrammeled fury, and they thrill in the chaos of battle as they allow their Rage to seize and empower them.

**PT — `descricaoPt`**

> Os bárbaros que seguem o Caminho do Berserker direcionam sua Fúria principalmente para a violência. Seu caminho é de fúria sem freios, e eles vibram com o caos da batalha ao permitir que sua Fúria os domine e os fortaleça.

| # | EN (`features[i].description`) | PT (`campos.features[i].description`) |
|---|---|---|
| 0 · `Frenzy` (nv 3) | If you use Reckless Attack while your Rage is active, you deal extra damage to the first target you hit on your turn with a Strength-based attack. To determine the extra damage, roll a number of d6s equal to your Rage Damage bonus, and add them together. The damage has the same type as the weapon or Unarmed Strike used for the attack. | Se você usar Ataque Imprudente enquanto sua Fúria estiver ativa, você causa dano extra ao primeiro alvo que acertar no seu turno com um ataque baseado em Força. Para determinar o dano extra, role uma quantidade de d6 igual ao seu bônus de dano de Fúria e some-os. O dano tem o mesmo tipo da arma ou do Ataque Desarmado usado no ataque. |
| 1 · `Mindless Rage` (nv 6) | You have Immunity to the Charmed and Frightened conditions while your Rage is active. If you're Charmed or Frightened when you enter your Rage, the condition ends on you. | Você tem imunidade às condições Enfeitiçado e Amedrontado enquanto sua Fúria estiver ativa. Se você estiver Enfeitiçado ou Amedrontado ao entrar em Fúria, a condição termina em você. |
| 2 · `Retaliation` (nv 10) | When you take damage from a creature that is within 5 feet of you, you can take a Reaction to make one melee attack against that creature, using a weapon or an Unarmed Strike. | Quando você sofre dano de uma criatura que esteja a até 5 pés de você, você pode usar uma reação para fazer um ataque corpo a corpo contra essa criatura, usando uma arma ou um Ataque Desarmado. |
| 3 · `Intimidating Presence` (nv 14) | As a Bonus Action, you can strike terror into others with your menacing presence and primal power. ⏎ When you do so, each creature of your choice in a 30-foot Emanation originating from you must make a Wisdom saving throw (DC 8 plus your Strength modifier and Proficiency Bonus). On a failed save, a creature has the Frightened condition for 1 minute. At the end of each of the Frightened creature's turns, the creature repeats the save, ending the effect on itself on a success. ⏎   Once you use this feature, you can't use it again until you finish a Long Rest unless you expend a use of your Rage (no action required) to restore your use of it. | Como uma ação bônus, você pode espalhar terror com sua presença ameaçadora e seu poder primordial. ⏎ Ao fazer isso, cada criatura à sua escolha em uma Emanação de 30 pés com origem em você deve fazer um teste de resistência de Sabedoria (CD 8 mais o modificador de Força e seu Bônus de Proficiência). Em uma falha, a criatura fica com a condição Amedrontado por 1 minuto. No final de cada turno da criatura Amedrontada, ela repete o teste, encerrando o efeito em si mesma em um sucesso. ⏎   Depois de usar esta característica, você não pode usá-la novamente até terminar um Descanso Longo, a menos que gaste uma utilização de Fúria (não exige ação) para recuperar o uso dela. |

## Amostra 2 — `subclasses/life-domain` «Domínio da Vida» (tabela de magias em `campos`)

**`nomePt`:** «Domínio da Vida» · **`campos.summary`:** «Acalme as feridas do mundo»

**EN — `description`**

> The Life Domain focuses on the positive energy that helps sustain all life in the multiverse. Clerics who tap into this domain are masters of healing, using that life force to cure many hurts.
>   Existence itself relies on the positive energy associated with this domain, so a Cleric of almost any religious tradition might choose it. This domain is particularly associated with agricultural deities, gods of healing or endurance, and gods of home and community. Religious orders of healing also seek the magic of this domain.

**PT — `descricaoPt`**

> O Domínio da Vida concentra-se na energia positiva que ajuda a sustentar toda a vida no multiverso. Os clérigos que recorrem a esse domínio são mestres da cura, usando essa força vital para curar muitas feridas.
>   A própria existência depende da energia positiva associada a este domínio, por isso um clérigo de quase qualquer tradição religiosa pode escolhê-lo. Este domínio está particularmente associado a divindades da agricultura, deuses da cura ou da resistência e deuses do lar e da comunidade. Ordens religiosas de cura também buscam a magia deste domínio.

**EN — `features[1].description` (tabela de magias)**

```text
Your connection to this divine domain ensures you always have certain spells ready. When you reach a Cleric level specified in the Life Domain Spells table, you thereafter always have the listed spells prepared.
Life Domain Spells
Cleric Level
Prepared Spells
3 Aid, Bless, Cure Wounds,
Lesser Restoration
5 Mass Healing Word, Revivify
7 Aura of Life, Death Ward
9 Greater Restoration, Mass Cure Wounds
```

**PT — `campos['features[1].description']`**

```text
Sua conexão com este domínio divino garante que você sempre tenha certas magias prontas. Quando você alcançar um nível de Clérigo especificado na tabela de Magias do Domínio da Vida, você passa a ter sempre as magias listadas preparadas.
Magias do Domínio da Vida
Nível de Clérigo
Magias Preparadas
3 Auxílio, Bênção, Cure Wounds,
Restauração Menor
5 Palavra Curativa em Massa, Revivificar
7 Aura de Vida, Proteção contra a Morte
9 Restauração Maior, Curar Ferimentos em Massa
```

Conferido: 11 linhas = 11 do EN; `Cure Wounds` (canônico) mantido em EN e `Mass Cure Wounds` → «Curar Ferimentos em Massa»; `3/5/7/9` idênticos; `Lesser Restoration` → «Restauração Menor», `Revivify` → «Revivificar», `Aura of Life` → «Aura de Vida», `Death Ward` → «Proteção contra a Morte».

**EN — `features[2].description` (`Preserve Life`)**

> As a Magic action, you present your Holy Symbol and expend a use of your Channel Divinity to evoke healing energy that can restore a number of Hit Points equal to five times your Cleric level. Choose Bloodied creatures within 30 feet of yourself (which can include you), and divide those Hit Points among them. This feature can restore a creature to no more than half its Hit Point maximum.

**PT**

> Como uma ação de Magia, você apresenta seu Símbolo Sagrado e gasta uma utilização de Canalizar Divindade para evocar energia curativa que pode restaurar uma quantidade de pontos de vida igual a cinco vezes o seu nível de Clérigo. Escolha criaturas Sangrando a até 30 pés de você (o que pode incluir você) e divida esses pontos de vida entre elas. Esta característica não pode restaurar uma criatura a mais da metade do máximo de pontos de vida dela.

## Amostra 3 — `traits/giant-ancestry` «Ancestralidade gigante» (tabela de 6 benefícios em `descricaoPt`)

**`nomePt`:** «Ancestralidade gigante»

**EN — `description`**

```text
You are descended from Giants. Choose one of the following benefits—a supernatural boon from your ancestry; you can use the chosen benefit a number of times equal to your Proficiency Bonus, and you regain all expended uses when you finish a Long Rest:
Cloud's Jaunt (Cloud Giant). As a Bonus Action, you magically teleport up to 30 feet to an unoccupied space you can see.
Fire's Burn (Fire Giant). When you hit a target with an attack roll and deal damage to it, you can also deal 1d10 Fire damage to that target.
Frost's Chill (Frost Giant). When you hit a target with an attack roll and deal damage to it, you can also deal 1d6 Cold damage to that target and reduce its Speed by 10 feet until the start of your next turn.
Hill's Tumble (Hill Giant). When you hit a Large or smaller creature with an attack roll and deal damage to it, you can give that target the Prone condition.
Stone's Endurance (Stone Giant). When you take damage, you can take a Reaction to roll 1d12. Add your Constitution modifier to the number rolled and reduce the damage by that total.
Storm's Thunder (Storm Giant). When you take damage from a creature within 60 feet of you, you can take a Reaction to deal 1d8 Thunder damage to that creature.
```

**PT — `descricaoPt`**

```text
Você é descendente de gigantes. Escolha um dos seguintes benefícios — uma dádiva sobrenatural da sua ancestralidade; você pode usar o benefício escolhido um número de vezes igual ao seu Bônus de Proficiência, e você recupera todos os usos gastos quando termina um Descanso Longo:
Escapada da nuvem (gigante das nuvens). Como uma ação bônus, você se teletransporta magicamente até 30 pés para um espaço desocupado que você pode ver.
Queimadura do fogo (gigante do fogo). Quando você acerta um alvo com uma jogada de ataque e causa dano a ele, você também pode causar 1d10 de dano de fogo a esse alvo.
Frieza do gelo (gigante do gelo). Quando você acerta um alvo com uma jogada de ataque e causa dano a ele, você também pode causar 1d6 de dano de frio a esse alvo e reduzir o Deslocamento dele em 10 pés até o início do seu próximo turno.
Tombo da colina (gigante das colinas). Quando você acerta uma criatura Grande ou menor com uma jogada de ataque e causa dano a ela, você pode dar a esse alvo a condição Caído.
Vigor da pedra (gigante das pedras). Quando você sofre dano, você pode usar uma reação para rolar 1d12. Some seu modificador de Constituição ao número obtido e reduza o dano por esse total.
Trovão da tempestade (gigante da tempestade). Quando você sofre dano de uma criatura a até 60 pés de você, você pode usar uma reação para causar 1d8 de dano trovejante a essa criatura.
```

Conferido: 7 linhas = 7 do EN; dados `1d10`, `1d6`, `1d12`, `1d8` e números `30`, `10`, `60` idênticos; as 6 opções usam os nomes PT de `subspecies/giant-ancestry-*` (Escapada da nuvem, Queimadura do fogo, Frieza do gelo, Tombo da colina, Vigor da pedra, Trovão da tempestade) e os nomes de monstro do overlay (gigante das nuvens/do fogo/do gelo/das colinas/das pedras/da tempestade); condições `Caído`; `dano trovejante`/`dano de fogo`/`dano de frio` em minúscula.

## Anomalias do EN preservadas (ou sem correspondência no PT)

- `Nature’s Ward` (apóstrofo curvo U+2019 do EN)** preservado no título da tabela de `circle-of-the-land` (`campos['features[3].description']`, 2×) e `Nature's Ward` (reto) mantido em EN no corpo (`features[3]`, `features[4]`).
- `Dragon’s Breath` (U+2019 no EN, `draconic-sorcery`) → «Sopro do Dragão» (o `nomePt` da magia `spells/dragons-breath`; o apóstrofo curvo não se aplica a nome PT).
- `spell’s` (U+2019, `gnomish-lineage-rock-gnome`) → «da magia».
- Quebras/indentação do EN preservadas: `\n` e o `  ` (dois espaços) de continuação de parágrafo (`path-of-the-berserker` f3, `college-of-lore` f2, `life-domain` description, `champion` f5, `warrior-of-the-open-hand` f1/f3, `circle-of-the-land` f1/f2/f4, `oath-of-devotion` description, `fiend-patron` f2/f4, `evoker` f0/f4; `adrenaline-rush`, `draconic-breath-weapon-*`, `stonecunning`); 150 campos com o mesmo nº de linhas (322 = 322).
- `some-for better or worse-hold` (`oath-of-devotion`, description) não tem travessões no EN: o PT usa vírgulas («e, alguns, para o bem ou para o mal, impõem…»), sem inserir pontuação nova.
- ` Push.` (`warrior-of-the-open-hand`, `features[0]`, linha 3) tem **1** espaço inicial no EN (as outras linhas de opção têm 2): o PT preserva o espaço único (« Empurrar. O alvo…»).
- `Nightmare landscape`, `Lower Planes` → «Planos Inferiores» (termo fixado nessa fase), `yoke`/`Fiend` → «Corruptor» (glossário), `Undead` → «Morto-vivo» (glossário).
- `Fireball` (2), `Fire Bolt` (3) e `Cure Wounds` (1) ficam em EN (nomes canônicos de `nomes-canonicos-EN.json`); `Shield of Faith`/`Fire Shield` (longer names que contêm `Shield`) usam o `nomePt` das magias («Escudo da Fé»/«Escudo de Fogo»).
- `traits/lineage-spell-fire-bolt` fica SEM `nomePt` (nome canônico `Fire Bolt`, sem `nomePtAprovado`) — único registro dos 120 sem `nomePt`.
