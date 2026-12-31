# Dossiê — invariantes EN×PT (PT-3 condições)

Método: script Python sobre o snapshot real (`categories.conditions`) × o overlay gerado. Contagens e saídas literais abaixo.

## 1 · Cobertura de ids

- Snapshot: 15 índices (`blinded … unconscious`). Overlay: 15 chaves `conditions/<index>`. Diferença simétrica: **vazia**.
- Chaves por entrada: só `nomePt` + `descricaoPt` (sem `campos`, sem chave mecânica).

## 2 · Números e negritos (multiconjuntos idênticos)

| Condição | nºs EN | nºs PT | blocos `**…**` EN | PT |
|---|---:|---:|---:|---:|
| blinded | 0 | 0 | 2 | 2 |
| charmed | 0 | 0 | 2 | 2 |
| deafened | 0 | 0 | 1 | 1 |
| exhaustion | 8 (1,6,20,20,2,5,1,0) | 8 | 4 | 4 |
| frightened | 0 | 0 | 2 | 2 |
| grappled | 3 (0,0,1) | 3 | 3 | 3 |
| incapacitated | 0 | 0 | 4 | 4 |
| invisible | 0 | 0 | 3 | 3 |
| paralyzed | 3 (0,0,5) | 3 | 5 | 5 |
| petrified | 2 (0,0) | 2 | 10 | 10 |
| poisoned | 0 | 0 | 1 | 1 |
| prone | 2 (0,5) | 2 | 2 | 2 |
| restrained | 2 (0,0) | 2 | 3 | 3 |
| stunned | 0 | 0 | 3 | 3 |
| unconscious | 3 (0,0,5) | 3 | 6 | 6 |

- Expressões de dado `\d+d\d+…`: **0 nas 15 condições EN e PT** (só «d20» como nome de teste em `exhaustion`, preservado).
- Termos proibidos no PT (`glossario.json:40`): `saving throw, spell slot, advantage, disadvantage` → **0 ocorrências** no texto PT; `armor class`, `hit points` → 0 (também 0 no EN deste recorte). Nomes EN das condições dentro do PT → 0 (referências usam o `nomePt`).
- Negrito preservado por bloco, na mesma ordem (inclusive repetição em `petrified` e o `**` aberto em `unconscious`).

## 3 · Amostras antes/depois (para conferência do dono)

### `conditions/prone` — Prone → Caído
- EN: `While you have the Prone condition, you experience the following effects. **Restricted Movement.** Your only movement options are to crawl or to spend an amount of movement equal to half your Speed (round down) to right yourself and thereby end the condition. If your Speed is 0, you can't right yourself. **Attacks Affected.** You have Disadvantage on attack rolls. An attack roll against you has Advantage if the attacker is within 5 feet of you. Otherwise, that attack roll has Disadvantage.`
- PT: `Enquanto você está com a condição Caído, você sofre os seguintes efeitos. **Movimento restrito.** Suas únicas opções de movimento são rastejar ou gastar uma quantidade de movimento igual à metade do seu deslocamento (arredondando para baixo) para se levantar e, com isso, terminar a condição. Se o seu deslocamento for 0, você não pode se levantar. **Ataques afetados.** Você tem desvantagem em jogadas de ataque. Uma jogada de ataque contra você tem vantagem se o atacante estiver a até 5 pés de você. Caso contrário, essa jogada de ataque tem desvantagem.`

### `conditions/charmed` — Charmed → Enfeitiçado
- EN: `**Can't Harm the Charmer.** You can't attack the charmer or target the charmer with damaging abilities or magical effects. **Social Advantage.** The charmer has Advantage on ability checks to interact socially with you.`
- PT: `**Não pode ferir quem enfeitiçou.** Você não pode atacar quem o enfeitiçou nem atingi-lo com habilidades ou efeitos mágicos que causem dano. **Vantagem social.** Quem o enfeitiçou tem vantagem em testes de habilidade para interagir socialmente com você.`

### `conditions/exhaustion` — Exhaustion → Exaustão
- EN: `**D20 Tests Affected.** When you make a D20 Test, the roll is reduced by 2 times your Exhaustion level. **Speed Reduced.** Your Speed is reduced by a number of feet equal to 5 times your Exhaustion level.`
- PT: `**Testes de d20 afetados.** Quando você faz um teste de d20, a rolagem é reduzida em 2 vezes o seu nível de exaustão. **Deslocamento reduzido.** Seu deslocamento é reduzido em um número de pés igual a 5 vezes o seu nível de exaustão.`
