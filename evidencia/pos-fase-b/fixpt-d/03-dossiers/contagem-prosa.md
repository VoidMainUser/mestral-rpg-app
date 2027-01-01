# FIX-PT-D · Dossiê — contagem na prosa dos 36 termos da fase 2 (REV21-02)

Método: valores string do snapshot `app\server\catalog\srd-5.2.1.json` (sem chaves de objeto), excluindo os campos `index`, `url`, `name` e `type`; sem diferenciar caixa; com limite de palavra. Declarado em `glossario.json` -> `ocorrencias` (`:334-348`). Script reproduzível em `evidencia\pos-fase-b\fixpt-d.md` §2.

| Termo EN | PT (glossário) | Antes (bruto) | Prosa | Depois (glossário) | Estado |
|---|---|---:|---:|---:|---|
| `spell save DC` | CD de resistência de magia | 106 | 106 | 106 | ok |
| `Cantrip Upgrade` | Aprimoramento de truque | 15 | 15 | 15 | ok |
| `attack roll` | jogada de ataque | 562 | 562 | 562 | ok |
| `damage roll` | jogada de dano | 4 | 4 | 4 | ok |
| `ability check` | teste de habilidade | 37 | 37 | 37 | ok |
| `Magic action` | ação de Magia | 165 | 165 | 165 | ok |
| `Study action` | ação de Estudo | 11 | 11 | 11 | ok |
| `Search action` | ação de Busca | 1 | 1 | 1 | ok |
| `Dash action` | ação de Disparada | 6 | 6 | 6 | ok |
| `Dodge action` | ação de Esquivar | 7 | 7 | 7 | ok |
| `Difficult Terrain` | Terreno Difícil | 33 | 33 | 33 | ok |
| `Temporary Hit Points` | pontos de vida temporários | 51 | 51 | 51 | ok |
| `Bright Light` | luz plena | 47 | 47 | 47 | ok |
| `Dim Light` | luz penumbra | 53 | 53 | 53 | ok |
| `Heavily Obscured` | Fortemente Obscurecido | 11 | 11 | 11 | ok |
| `Lightly Obscured` | Levemente Obscurecido | 4 | 4 | 4 | ok |
| `Emanation` | Emanação | 94 | 83 | 83 | recontado |
| `Blindsight` | Percepção às Cegas | 85 | 5 | 5 | recontado |
| `Truesight` | Visão Verdadeira | 32 | 13 | 13 | recontado |
| `Darkvision` | Visão no Escuro | 257 | 17 | 17 | recontado |
| `Unarmed Strike` | Ataque Desarmado | 9 | 9 | 9 | ok |
| `Opportunity Attack` | Ataque de Oportunidade | 10 | 10 | 10 | ok |
| `Short Rest` | Descanso Curto | 2 | 2 | 2 | ok |
| `Long Rest` | Descanso Longo | 81 | 81 | 81 | ok |
| `Half Cover` | Cobertura Média | 9 | 9 | 9 | ok |
| `Three-Quarters Cover` | Cobertura de Três Quartos | 4 | 4 | 4 | ok |
| `Fly Speed` | Deslocamento de Voo | 25 | 25 | 25 | ok |
| `Swim Speed` | Deslocamento de Natação | 12 | 12 | 12 | ok |
| `Climb Speed` | Deslocamento de Escalada | 7 | 7 | 7 | ok |
| `Challenge Rating` | Nível de Desafio | 11 | 11 | 11 | ok |
| `D20 Test` | Teste de d20 | 6 | 6 | 6 | ok |
| `spellcasting ability` | atributo de conjuração | 137 | 129 | 129 | recontado |
| `ranged spell attack` | ataque de magia à distância | 14 | 14 | 14 | ok |
| `melee spell attack` | ataque de magia corpo a corpo | 9 | 9 | 9 | ok |
| `Using a Higher-Level Spell Slot` | Usando um Espaço de Magia de Nível Superior | 6 | 6 | 6 | ok |
| `Death Saving Throw` | Teste de Resistência contra Morte | 2 | 2 | 2 | ok |

- **36/36** batem com a prosa depois da correção.
- **5 recontados** (linhas 226, 231, 236, 241 e 301 do `glossario.json`): `Emanation` 94->83, `Blindsight` 85->5, `Truesight` 32->13, `Darkvision` 257->17, `spellcasting ability` 137->129.
- **31** já batiam (0 alteração) e os **24** termos da fase 1 (`termos[0..23]`) não foram tocados (`git diff` contra `30fd786`: 0 diferença neles).

SOURCES (NAVEGAÇÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> valores string do snapshot (corpus da contagem)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> termos[] (60) e a chave ocorrencias (metodo, camposExcluidos)
