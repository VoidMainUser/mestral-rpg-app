# PT-11 · Validação (execução real, 2027-01-01, `app/server`)

| Comando | Resultado |
|---|---|
| `node scripts/catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_bytes_mismatch` (o manifesto é reescrito em seguida) → `manifest escrito: pt-BR\manifest.pt-BR.json (683 entradas, sha256 77335d4ec33a…)` |
| `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 683 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0; lista os 683 ids) |
| `node scripts/i18n-lint.mjs` | `invariantes ok: 683/683 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| `cd app/server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (9,7 s) |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado) |
| `sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json` | `77335d4ec33a9c6dc2682bc9820003b6e5a17c8aa38dd941c3994d5059c796ff` (= `manifest.pt-BR.json.sha256`, 363.761 B, 683 entradas) |
| `sha256sum app/server/catalog/pt-BR/glossario.json` | `f44d24d8cb026a131ca98043d6283d7527c615e1cd0752019d4e9bfbbe45fb84` (35.982 B, 854 linhas, 121 termos) |
| `sha256sum app/server/catalog/pt-BR/manifest.pt-BR.json` | `485201bf97c771285292d89e1a4575eab2fb239105ff19b301d24fd57b6837ee` (327 B) |
| `sha256sum app/server/catalog/pt-BR/nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (não alterado neste card) |
| `git diff --numstat app/server/catalog/pt-BR/catalog.pt-BR.json` | **2022 inserções, 0 remoções** (as 432 entradas anteriores ficaram byte a byte intactas; os 251 monstros vão no fim, depois de `equipment/yew-wand`) |

## Baseline dos testes (antes/depois dos ajustes)

- Os asserts de estado com contagem fixa (`REAL_ENTRIES` 432, `checked` 432, `invariantes ok: 432/432`) foram atualizados para 683 **antes** da primeira execução (`catalog-i18n.test.js:132`, `i18n-lint.test.js:65,:191`), + assert novo de grupo `monsters/` = 251 (`catalog-i18n.test.js:143`) e `monsters/` na lista de prefixos (`:145-155`).
- Primeira execução: **35 arquivos · 1 falha / 322 passes** — `REV31-01` (`catalog-i18n.test.js:268-287`, busca «armadura»): com os 251 monstros no índice, `monsters/animated-armor` («Armadura animada») entra em 8º e `equipment/half-plate-armor` («Meia armadura») passa a 9º; `magic-items/armor` e `armor-1..3` seguem fora do top-8 (intenção do teste preservada). Atualizado o top-8 esperado + assert de que `half-plate-armor` é o 9º (`:285`).
- Asserts de comportamento novos da fase 4 (não afrouxam nada): `monsters/goblin-warrior` tem `i18n.nomePt` e `campos` e a prosa/mecânica do snapshot segue igual; `monsters/owlbear` (nome canônico) sem `nomePt`; `monsters/aboleth` (CR 10, fora do recorte) continua **sem** `i18n` (`catalog-i18n.test.js:226-238`).
- Execução final: **35 arquivos · 323/323**.

## Probe de runtime (`node`, `src/catalog.js`)

```
overlay loaded 683
monsters/goblin-warrior locale,nomePt,campos nomePt=Goblin guerreiro campos=3
monsters/owlbear locale,campos (sem nomePt) campos=2
monsters/aboleth sem i18n
monsters/skeleton locale,nomePt,campos nomePt=Esqueleto campos=2
monsters/air-elemental locale,nomePt,campos nomePt=Elemental do ar campos=4
busca "esqueleto" → monsters/skeleton, monsters/minotaur-skeleton, monsters/warhorse-skeleton
busca "lobo atroz" → monsters/dire-wolf, spells/find-steed
busca "goblin guerreiro" → monsters/goblin-warrior, monsters/hobgoblin-warrior, classes/fighter
busca "owlbear" → monsters/owlbear
busca "bola de fogo" → spells/fireball, spells/delayed-blast-fireball, magic-items/necklace-of-fireballs
registro do snapshot não mutado: monsters/goblin-warrior.actions[0].desc = «Melee Attack Roll: +4, reach 5 ft. Hit: 5 (1d6 + 2) Slashing damage, plus 2 (1d4) Slashing damage if the attack roll had Advantage.»
```

## Verificação editorial própria (script de conferência, 773/773 campos)

- **Forma EN × PT, campo a campo, duas direções:** dados (`\d+d\d+`) 773/773 iguais; números (`\d+`) 773/773 EN ⊆ PT; `**` 0 no EN → 0 no PT; `\n` 0 → 0; `;` `+` `/` `:` preservados; nenhum texto igual ao EN; 0 tag HTML; 0 placeholder; todos ≤ 20.000 chars.
- **Cabeçalhos (contagem EN → PT):** `Melee Attack Roll:` 267 → «Jogada de ataque corpo a corpo:» 267; `Ranged Attack Roll:` 50 → «Jogada de ataque à distância:» 32 + 18 `Melee or Ranged` → «Jogada de ataque corpo a corpo ou à distância:» 18; `Hit:` 317 → «Acerto:» 317; `Constitution Saving Throw:` 38 → «Teste de resistência de Constituição:»; `Dexterity` 25, `Wisdom` 14, `Strength` 11, `Charisma` 2; `Failure:` → «Falha:», `Success:` → «Sucesso:», `First/Second Failure:` → «Primeira/Segunda falha:», `Failure or Success:` → «Falha ou sucesso:» (2), `Hit or Miss:` → «Acerto ou erro:» (2), `Trigger:` → «Gatilho:» 12, `Response:` → «Resposta:» 12; **0 cabeçalho EN remanescente**.
- **Termos do glossário (EN → PT no texto):** `Bloodied` 19 → «Sangrando» 19 · `Half damage` 30 → «[M]etade do dano» 30 · `escape DC` 26 → «CD N para escapar» 26 · `spell save DC` 17 → «CD de resistência de magia» 17 · `spellcasting ability` 29 → «atributo de conjuração» 29 · `Material components` 8 → «componentes Materiais» 8 · `Difficult Terrain` 6 → «Terreno Difícil» 6 · `Bright/Dim Light` 7/7 → «luz plena»/«luz penumbra» 7/7 · `Opportunity Attacks` 17 → «Ataques de Oportunidade» 17 · `Initiative` 2 → «Iniciativa» 2 · `Ethereal Plane` 5 → «Plano Etéreo» 5 · `Material Plane` 6 → «Plano Material» 6 · `Stable` 2 → «estável» 2 · `Disengage` 9 → «Desengajar» 9 · `Hide action` 10 → «Esconder-se» 10 · `GM` 12 → «Mestre» 12 · `Disadvantage` 14 → «desvantagem» 14 · `Advantage` 53 → «vantagem» 67 (inclui «vantagem» de outros EN como `with Advantage`) · `Hit Points` 71 → «pontos de vida» 82 · `Temporary Hit Points` 8 → 8.
- **Termos proibidos no PT:** 0 (`saving throw`, `spell slot`, `advantage`, `disadvantage`).
- **Nomes canônicos:** `Shield` do EN (1×, em `gladiator` Multiattack: «um uso de Shield Bash») preservado 1×; demais nomes da lista: 0 no recorte.
- **Nomes de ação/habilidade em EN por regra** (o validador só aceita `.desc`, `catalog-i18n.js:54-56`): Multiattack/Bite/Rend/Tail Spike/Spellcasting… citados em EN no corpo do texto.
