# PT-11 · Amostras (antes/depois) e anomalias do EN

## 1 · Três amostras EN → PT (revisão editorial própria)

### 1.1 `monsters/skeleton` — «Esqueleto», ataque padrão (2 campos)

**EN (`actions[0].desc`, Shortsword):** «Melee Attack Roll: +5, reach 5 ft. Hit: 6 (1d6 + 3) Piercing damage.»
**PT:** «Jogada de ataque corpo a corpo: +5, alcance 5 pés. Acerto: 6 (1d6 + 3) de dano perfurante.»

**EN (`actions[1].desc`, Shortbow):** «Ranged Attack Roll: +5, range 80/320 ft. Hit: 6 (1d6 + 3) Piercing damage.»
**PT:** «Jogada de ataque à distância: +5, alcance 80/320 pés. Acerto: 6 (1d6 + 3) de dano perfurante.»

**Conferido:** `+5`, `6 (1d6 + 3)`, `80/320` idênticos; `5 ft.` → «5 pés», `range` → «alcance»; tipo de dano em minúscula; cabeçalho `Melee Attack Roll:` → «Jogada de ataque corpo a corpo:».

### 1.2 `monsters/basilisk` — «Basilisco», `bonus_actions[0].desc` (Petrifying Gaze: área, falhas encadeadas, condições)

**EN:** «Constitution Saving Throw: DC 12, each creature in a 30-foot Cone. If the basilisk sees its reflection in the Cone, the basilisk must make this save. First Failure: The target has the Restrained condition and repeats the save at the end of its next turn if it is still Restrained, ending the effect on itself on a success. Second Failure: The target has the Petrified condition instead of the Restrained condition.»

**PT:** «Teste de resistência de Constituição: CD 12, cada criatura em um Cone de 30 pés. Se o basilisco vir seu reflexo no Cone, o basilisco deve fazer este teste de resistência. Primeira falha: O alvo tem a condição Impedido e repete o teste de resistência no final do próximo turno dele se ainda estiver Impedido, encerrando o efeito em si mesmo em um sucesso. Segunda falha: O alvo tem a condição Petrificado em vez da condição Impedido.»

**Conferido:** `CD 12`, `30`/`Cone de 30 pés`; condições «Impedido» (Restrained) e «Petrificado» (Petrified) — nomes do PT-3; «teste de resistência de Constituição» (termo obrigatório); cabeçalhos `First Failure:`/`Second Failure:` → «Primeira falha:»/«Segunda falha:».

### 1.3 `monsters/black-pudding` — «Pudim negro», `reactions[0].desc` (Split: `Trigger:`/`Response:`, `Bloodied`, `10+`, tamanho, Iniciativa)

**EN:** «Trigger: While the pudding is Large or Medium and has 10+ Hit Points, it becomes Bloodied or is subjected to Lightning or Slashing damage. Response: The pudding splits into two new Black Puddings. Each new pudding is one size smaller than the original pudding and acts on its Initiative. The original pudding’s Hit Points are divided evenly between the new puddings (round down).»

**PT:** «Gatilho: Enquanto o pudim for Grande ou Médio e tiver 10+ pontos de vida, ele fica Sangrando ou fica sujeito a dano de relâmpago ou cortante. Resposta: O pudim se divide em dois novos pudins negros. Cada novo pudim é um tamanho menor que o pudim original e age na Iniciativa dele. Os pontos de vida do pudim original são divididos igualmente entre os novos pudins (arredonde para baixo).»

**Conferido:** `10+` preservado; «Sangrando» (Bloodied, termo novo); «dano de relâmpago ou cortante» (tipos em minúscula); tamanhos «Grande ou Médio»; «Iniciativa»; `(round down)` → «(arredonde para baixo)».

### 1.4 Amostra extra de revisão: `monsters/gladiator` `actions[0].desc` (Multiattack + nome de ação + `Shield` canônico)

**EN:** «The gladiator makes three Spear attacks. It can replace one attack with a use of Shield Bash.»
**PT:** «O gladiador realiza três ataques de Spear. Ele pode substituir um ataque por um uso de Shield Bash.»

**Conferido:** o nome da ação («Spear», «Shield Bash») fica em EN (o validador só aceita `.desc`, `catalog-i18n.js:54-56`); a palavra `Shield` do EN foi preservada (exigência do nome canônico — `i18n-lint.mjs:123-130`); `three` → «três» (sem número no EN).

### 1.5 Amostra extra: `monsters/air-elemental` — «Elemental do ar», 4 campos

**EN (`actions[2].desc`):** «Strength Saving Throw: DC 13, one Medium or smaller creature in the elemental’s space. Failure: 24 (4d10 + 2) Thunder damage, and the target is pushed up to 20 feet straight away from the elemental and has the Prone condition. Success: Half damage.»
**PT:** «Teste de resistência de Força: CD 13, uma criatura Média ou menor no espaço do elemental. Falha: 24 (4d10 + 2) de dano trovejante, e o alvo é empurrado até 20 pés em linha reta para longe do elemental e tem a condição Caído. Sucesso: Metade do dano.»

**Conferido:** `CD 13`, `24 (4d10 + 2)`, `20 pés`; «condição Caído» (Prone); «Metade do dano» (Half damage); «Média ou menor»; «dano trovejante» (Thunder).

## 2 · Anomalias do EN preservadas (ou registradas)

- **Sinais tipográficos distintos nos dados:** `monsters/baboon` usa **`−` (U+2212)** em `1 (1d4 − 1)` e `monsters/jackal` usa **`–` (U+2013)** em `1 (1d4 – 1)` — os dois preservados como no EN (PT: «1 (1d4 − 1)» e «1 (1d4 – 1)»). `monsters/black-pudding` e `monsters/gray-ooze` mantêm `−1`/`−5` (U+2212) em «penalidade de −1 na CA».
- **Travessão do EN:** `monsters/rust-monster` traz `—armor or a weapon—` sem espaços; o PT usa « — armadura ou arma — » (convenção PT). Não altera número nem dado.
- **`10+` em `monsters/black-pudding`, `monsters/ochre-jelly` e `monsters/minotaur-of-baphomet`:** preservado como `10+` (o `+` e o `10` contam na invariante de números).
- **`−1`/`−5` em `black-pudding`, `gray-ooze` e `rust-monster`:** mantidos com U+2212 e o sinal, no meio da frase («penalidade de −1 na CA»).
- **`Hit or Miss:` (2×)** — `monsters/merfolk-skirmisher` e `monsters/salamander`: na mesma descrição também há `Hit: …`; o PT manteve «Acerto:» e «Acerto ou erro:» (prefixo `Miss:` não tem «Erro:» próprio porque no EN ele existe só dentro de `Hit or Miss:`).
- **`Failure or Success:` (2×)** — `monsters/steam-mephit` e `monsters/succubus`: «Falha ou sucesso:».
- **`Subsequent Failures:` (1×)** — `monsters/death-dog`: «Falhas subsequentes:».
- **`First Failure:`/`Second Failure:` (5×/5×)** — `basilisk`, `cockatrice`, `death-dog`, `gorgon`, `silver-dragon-wyrmling`: «Primeira falha:»/«Segunda falha:».
- **`legendary_actions` neste recorte:** só `monsters/unicorn` (2 ações lendárias — `Charging Horn`, `Shimmering Shield`).
- **Monstros sem `nomePt` (EN mantido, decisão registrada em `regras.fase4`):** `owlbear` (nome canônico da lista — `nomePt` exigiria `nomePtAprovado`), `wight`, `ghast`, `stirge`, `dretch`, `grimlock`.
- **Nomes compostos de licantropo:** `wererat-human` «Homem-rato, forma humana»; `wererat-rat` «Homem-rato, forma de rato»; `werewolf-*`, `wereboar-*`, `weretiger-*`, `werebear-*` idem (12 registros, 4 criaturas × 3 formas).
- **Filhotes de dragão (10):** «Filhote de dragão negro/azul/verde/vermelho/branco» e «de latão/bronze/cobre/ouro/prata» — o EN usa `Wyrmling`.
- **Compostos que ficam EN + modificador PT:** «Goblin lacaio/guerreiro», «Chefe goblin», «Kobold guerreiro», «Gnoll guerreiro», «Hobgoblin guerreiro/capitão», «Bugbear guerreiro/espreitador», «Merfolk escaramuçador», «Guerreiro sahuagin», «Sentinela azer», «Mephit de poeira/gelo/magma/vapor».
- **`GM` → «Mestre»** (12×) — `GM’s control` → «sob o controle do Mestre».
- **Correções de revisão editorial próprias (46 campos ajustados após a 1ª passada):** removidos enchimentos que a 1ª passada inseriu só para forçar acento («é capaz de realizar» → «realiza»; «Em sua ação, o X» → «O X»; «nesta ação»/«um após o outro»/«além de»/«e também usa» removidos); «ação Correr»/«ação Desengajar» alinhados ao glossário («ação de Disparada», «ação de Desengajar»); «Água Sagrada» → «Água benta»; «sob a luz do sol» → «à luz do sol»; nomes de criatura no meio da frase em minúscula («um homem-urso», «um espectro», «um membro de troll»); `monsters/mule` reescrito («A mula conta como uma categoria de tamanho maior para determinar sua capacidade de carga.»).
