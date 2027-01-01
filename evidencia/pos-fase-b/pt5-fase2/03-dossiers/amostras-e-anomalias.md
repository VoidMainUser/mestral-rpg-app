# PT-5 · Amostras EN → PT-BR e anomalias preservadas

## Amostras (3 de 183)

### 1. `spells/fireball` — `Fireball` (nv 3, canonical: sem `nomePt`)
EN `description` (início):
> A bright streak flashes from you to a point you choose within range and then blossoms with a low roar into a fiery explosion. Each creature in a 20-foot-radius Sphere centered on that point makes a Dexterity saving throw, taking 8d6 Fire damage on a failed save or half as much damage on a successful one.

PT `descricaoPt`:
> Um feixe brilhante relampeja de você até um ponto à sua escolha dentro do alcance e então explode com um estrondo baixo em uma explosão de fogo. Cada criatura em uma Esfera de 20 pés de raio centrada nesse ponto faz um teste de resistência de Destreza, sofrendo 8d6 de dano de fogo em uma falha ou metade desse dano em um sucesso.

EN `higher_level`: `The damage increases by 1d6 for each spell slot level above 3.` → PT `campos.higher_level`: «O dano aumenta em 1d6 para cada nível de espaço de magia acima de 3.»

### 2. `spells/sleep` — `Sleep` → nomePt «Sono» (nv 1)
EN (início):
> Each creature of your choice in a 5-foot-radius Sphere centered on a point within range must succeed on a Wisdom saving throw or have the Incapacitated condition until the end of its next turn, at which point it must repeat the save. If the target fails the second save, the target has the Unconscious condition for the duration.

PT:
> Cada criatura à sua escolha em uma Esfera de 5 pés de raio centrada em um ponto dentro do alcance deve ser bem-sucedida em um teste de resistência de Sabedoria ou fica com a condição Incapacitado até o fim do seu próximo turno, momento em que deve repetir o teste de resistência. Se o alvo falhar no segundo teste, o alvo fica com a condição Inconsciente pela duração.

### 3. `spells/invisibility` — `Invisibility` → nomePt «Invisibilidade» (nv 2)
EN: `A creature you touch has the Invisible condition until the spell ends. The spell ends early immediately after the target makes an attack roll, deals damage, or casts a spell.` + HL `You can target one additional creature for each spell slot level above 2.`
PT: «Uma criatura que você toca fica com a condição Invisível até a magia terminar. A magia termina antes imediatamente depois que o alvo fizer uma jogada de ataque, causar dano ou conjurar uma magia.» + HL «Você pode escolher uma criatura adicional como alvo para cada nível de espaço de magia acima de 2.»

## Termos que ficaram em EN no texto PT
- Nomes de magia canônicos (lista `nomes-canonicos-EN.json`): `Fireball`, `Cure Wounds`, `Shield`, `Magic Missile`, `Fire Bolt` — sem `nomePt`.
- Referências a magias **fora** da fase 2: `Hallow` (`detect-evil-and-good`), `Raise Dead` (`gentle-repose`), `Polymorph` (`moonbeam`).
- Referência canônica dentro de texto PT: `Magic Missile` em `shield`.
- Abreviações fixas: `CA`, `CD`, `ND`, `MOD`, `RES`, `XP`, `BP` (stat block de `find-steed`).
- `nomePt` ausente em `shillelagh` e `hex` (nome EN consagrado).

## Anomalias do EN preservadas (checagem por script, campo a campo EN × PT)
| Anomalia | Itens (EN = PT) |
|---|---|
| espaço inicial na `description` | `dancing-lights`, `message`, `knock`, `flame-blade`, `heat-metal`, `misty-step`, `moonbeam`, `rope-trick`, `fly`, `plant-growth` (10) |
| parágrafo separado por `\n   ` (3 espaços) em vez de `\n  ` | `hunters-mark`, `call-lightning`, `stinking-cloud` (3) |
| parágrafo `\n  ` normal | 105 descrições com quebra de linha; mesmo número de separadores no PT (conferido nos 183) |
| bloco inline «… pés.   Usando um Espaço de Magia de Nível Superior…» (EN `   Using…`) | `thunderwave`, `dragons-breath`, `prayer-of-healing` (3) |
| «Using a Higher-Level Spell Slot» dentro da `description` (não em `higher_level`) | `cure-wounds`, `ray-of-sickness`, `thunderwave`, `dragons-breath`, `prayer-of-healing`, `shatter` (6) |
| tabela em texto | `augury` — título `Presságios`, cabeçalho `Presságio \| Para Resultados Que Serão ...` e linhas `Favor \| Bons` etc. (mesmas 8 linhas do EN) |
| bloco de estatísticas em markdown no `higher_level` | `find-steed` — `Corcel Sobrenatural` (mesmos 40 separadores de coluna do EN; tabela de atributos, Traços, Ações, Ações Bônus) |
| pontuação atípica | `animate-dead`: `(veja "Monstros." para os blocos de estatísticas)`; `—` e `•` preservados |

## Dúvidas de tradução (para o dono)
- `nomePt` inventivo nas 176 magias fora da lista canônica: `Eldritch Blast` → «Rajada Mística», `Hideous Laughter` → «Riso Incontrolável», `Tiny Hut` → «Cabana Minúscula», `Goodberry` → «Baga Curativa», `Guiding Bolt` → «Raio Guia», `Sleet Storm` → «Tempestade de Granizo», `Color Spray` → «Leque Cromático», `Acid Arrow` → «Flecha Ácida».
- Locuções de ação 2024 em maiúscula: «ação de Magia», «ação de Estudo», «ação de Busca», «ação de Disparada», «ação de Esquivar».
- `Find Steed`: bloco «Corcel Sobrenatural» traduzido integralmente (inclui `Traços`/`Ações`/`Ações Bônus` e o rodapé `ND Nenhum (XP 0; BP igual ao seu Bônus de Proficiência)`).
