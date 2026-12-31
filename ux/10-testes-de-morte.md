# 10 · Testes de morte (PV = 0) — conferência, regra 5e 2024 e fluxo de UX

> **Card D** (depende de A5/G) · Fase A (UX) · base: `ux\00-inventario-funcional.md` [V], `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\index.html`.
> **Resposta curta às 3 dúvidas do dono:** (a) **vive na mesma área de PV** (folha de PV da Ficha/Combate, sem tela nova); (b) com PV 0 a linha do combatente ganha o selo **Caída** + contador **3×3** de sucessos/falhas, e o banner de turno troca para **«Turno de <nome> — Teste de morte»** com o botão principal **Rolar teste de morte (1d20)**; (c) **o teste é cobrado automaticamente quando o turno chega ao combatente caído** (ordem de iniciativa, GM avança o turno), mas **só vira cobrança se o GM não encerrar, não curar/marcar estável/morto e não pular o turno antes** — e o GM pode marcar sucesso/falha/estável/morto à mão.

---

## 1 · Conferência (evidência) — o que já existia

| Onde | O que dizia | Veredito |
|---|---|---|
| `ux\03` :215 | Ficha guarda «estado de morte (`consciente`/`morrendo`/`estável`/`morto`)» | citado, sem fluxo |
| `ux\03` :217 | «Cuidar ao vivo: folha de PV (dano, cura, PV temporários, **testes contra a morte**)» | citado, sem fluxo |
| `ux\03` :223–231 (§3.3 Combate) | ordem, turno, condições, ações do GM | **ausente**: nada sobre PV 0 / caído / morte / teste no Combate |
| `ux\03` :398–413 (§8.3/§8.4 estados) | estados de Ficha e Combate | **ausente**: nenhuma linha para PV 0 / teste de morte |
| `ux\04` F1 (linha 1936) | nota «Em 0 PV: estado de morte (consciente → morrendo → estável → morto) e testes contra a morte na folha de PV» | só uma frase de rodapé |
| `ux\04` F4 (linhas 2877, 2979, 2984 no HEAD do passe X) | «Em 0 PV: **testes contra a morte** (3 sucessos / 3 falhas)»; «a folha mostra o estado de morte (morrendo → estável com 3 sucessos → morto com 3 falhas) e os testes contra a morte» | citado, **sem desenho do estado**: a folha F4 só foi desenhada com PV 9/12; não há contador 3×3, nem gesto de teste, nem como o resultado entra no feed |
| `ux\04` C1–C6 (linhas 2198–2400) | combate ativo, jogador, vazio, iniciar, ações, combatente | **ausente**: nenhuma linha em 0 PV, nenhum selo Caída/Estável/Morta, nenhum banner de teste de morte, nenhum contador |
| `ux\04` M1/M3/Mesa | feed com cartão `hp` («PV · Lira · 12 → 9 de 12», M3) | `hp` existe; **ausente** cartão de teste de morte e estado `deathState` no cartão |
| `ux\00` :374, :383 | `deathState` derivado; evento `hp` carrega `deathState` | **existe no servidor** e não estava desenhado |

**Conclusão:** o conceito existia como **uma frase** (herdada do inventário), não como fluxo. Não havia: onde o teste é disparado, quem dispara, como a tela muda, o que aparece no feed, o que o GM pode fazer. Havia também contradição de vocabulário: a Ficha dizia «testes **contra** a morte» (herança) e a ficha do servidor usa `deathState`; o rótulo de mesa adotado aqui é **Teste de morte** (nome da regra 5e 2024).

---

## 2 · O que o servidor suporta hoje (e o que não existe)

### 2.1 Existe (verificado)

| Fato | Evidência |
|---|---|
| Ficha guarda `hp { current 0–999, temp 0–999, hitDiceUsed, deathSaves { successes 0–3, failures 0–3 } }` — Zod estrito | `ux\00` :350; `server\src\sheet-schema.js:132-146` |
| `deathState` é **derivado no servidor**: `dead` (exaustão 6 ou 3 falhas) · `conscious` (`current > 0`) · `stable` (3 sucessos) · `dying` (padrão com 0 PV) | `ux\00` :374; `server\src\sheet-calc-combat.js:102-106` |
| `PUT /api/characters/:characterId/sheet` — **dono da ficha ou GM**; se `hp.current` muda, grava evento público `hp` com `{ before, after, max, deathState }` | `ux\00` :163, :311, :383; `server\src\routes\sheets.route.js:96-123` |
| `hp.current = 0` é preservado na leitura (não é reescrito para o padrão) | `ux\00` :357; `docs/fichas.md:7` |
| Operações de dano/cura/PV temporários/descansos/**morte** são **aplicadas no cliente** e validadas no `PUT`; o servidor recalcula derivados, não executa operações | `ux\00` :386; `docs/fichas.md:38, :75, :84` |
| Exaustão nível 6 = `dead` | `ux\00` :350; `docs/fichas.md:69` |
| Condições do catálogo incluem **Inconsciente** (`unconscious`: Incapacitado + Caído; ataques contra têm vantagem; corpo a corpo a 5 pés é crítico) e **Caído** (`prone`); são **manuais** (ficha ou tracker de combate), não automáticas em 0 PV | `server\src\rulesets\dnd5e-2024\srd.js:35-111`; `ux\00` :29 |
| Combate: `round`, `currentTurn`, `currentCombatantId`; **só o GM avança/recua o turno** (manual, `POST /combat/advance` com `direction`); jogador em mutação → `403` | `ux\00` :406, :413; `server\src\combat.js:360-391` |
| Combatente vinculado: PV/CA/condições da ficha derivados a cada leitura | `ux\00` :408; `server\src\combat.js:40-76` |
| Encerrar combate existe (`POST /combat/end`); não há histórico à parte | `ux\00` :300-311; `server\src\combat.js:397+` |
| Rolagem 2D determinística no servidor: `POST /rolls { expression, dc?, visibility?, requestId? }`; sem CD o total é neutro; com CD o veredito é **do cliente** | `ux\00` :176, :390, :392; `server\src\routes\rolls.route.js:12-22` |

### 2.2 Não existe — lacuna de paridade para a Fase B

- **Nenhuma rota de "teste de morte"**: não há endpoint que role 1d20 (CD 10) e atualize `hp.deathSaves` na mesma transação. Hoje o teste seria: `POST /rolls { expression:'1d20', dc:10 }` + `PUT /sheet` com `deathSaves` novo — **duas escritas, não atômicas** (o cliente calcula 10+ / 1 / 20 e altera o contador).
- **O DTO de combate não expõe `deathState` nem `deathSaves`**: `linkedSheetSummary` devolve só `hp { current, max, temp }` e `conditions` (`server\src\combat.js:40-76`; `ux\00` :408). O painel de combate não sabe se o vinculado está `dying`/`stable`/`dead`.
- **Nenhum estado por combatente** (`caído`/`estável`/`morto`/contadores) na tabela `combatants` nem no DTO (`ux\00` :404–405; `server\src\combat.js:147-164`).
- **Nenhuma cobrança por turno**: o servidor só avança o índice de turno; não dispara evento nem exige teste de quem está em 0 PV (`server\src\combat.js:360-391`).
- **Não existe "pular turno"** (o GM só avança ou recua; recuar no turno 0 da rodada 1 não muda nada).
- **Sem automação de morte imediata** (dano excedente ≥ PV máximo), **sem reset de contadores** em cura > 0, **sem 1 falha a cada dano em 0 PV** — tudo isso seria regra de cliente (hoje inexistente).
- **Sem evento de teste de morte** no feed: `events.type` tem 8 tipos (`ux\00` :23, :300–311) e nenhum é `death_save`; o `hp` já leva `deathState`, o que permite um cartão informativo sem nova coluna, mas não registra o teste em si.

### 2.3 Catálogo SRD 5.2.1 (14 tipos, 1.326 registros)

- `srd-5.2.1.json` é um arquivo de **uma linha** (1966533 bytes), com `categories` = spells, magic-items, equipment, monsters, classes, subclasses, species, subspecies, backgrounds, feats, conditions, weapon-masteries, skills, traits — **não há capítulo de regras** (como "Playing the Game" / "Death Saving Throws").
- "Death Saving" aparece **5 vezes**, todas incidentais (condição/efeito de outros registros): `spells` beacon-of-hope; `magic-items` mysterious-deck, periapt-of-wound-closure; `subclasses` Champion (Defy Death). Isso **confirma o conceito** de "Death Saving Throw" no SRD 5.2.1, mas **não** o procedimento (d20 CD 10, 3 sucessos/3 falhas).
- A condição `unconscious` no catálogo descreve: Incapacitado + Caído, ataques contra têm vantagem, crítico corpo a corpo a 5 pés (coerente com a regra de mesa de "ataque a caído").

---

## 3 · Regra 5e 2024 (SRD 5.2.1) — convenção de mesa

> **Não verificável no SRD local:** o procedimento de Teste de Morte **não está** no `srd-5.2.1.json` (catálogo de 14 tipos, sem capítulo de regras). O que segue é a **regra padrão 5e 2024**, declarada como **convenção de mesa** (confirmar com o dono — pergunta 1 §6). O que o catálogo sustenta: a condição Inconsciente e "ataques contra têm vantagem / crítico a 5 pés".

| Situação | Regra adotada (convenção de mesa, 5e 2024) |
|---|---|
| PV chega a 0 | Personagem fica **caído/inconsciente** (`dying`); não age, não mantém concentração |
| Início do turno do caído | **Teste de morte**: `d20` puro, **CD 10**; **10+ = sucesso**, 1–9 = falha |
| d20 natural **20** | Sucesso crítico: recupera **1 PV** e volta consciente (contadores zeram) |
| d20 natural **1** | Conta **2 falhas** |
| **3 sucessos** | **Estável** (`stable`): para de testar; segue inconsciente até curar ou sofrer dano |
| **3 falhas** | **Morto** (`dead`) — estado final até o GM reverter manualmente |
| Dano levado com 0 PV | **1 falha** (2 falhas em golpe crítico) |
| Dano excedente ≥ PV máximo | **Morte imediata** (sem contar falhas) |
| Cura > 0 PV | Volta consciente e **zera os contadores** (e deixa de estar caído/estável) |
| Descanso longo | PV = máximo, zera `deathSaves` (já no modelo do servidor — `docs/fichas.md:43`) |
| Dano em estável | Volta a `dying` e conta falha como dano em 0 PV |

---

## 4 · Fluxo de UX proposto

### 4.1 (a) Onde vive — mesma área de PV, sem tela nova

- **Ficha** (F1/F4): a folha de PV («Cuidar de Lira») já tem `estado` no topo; em PV 0 ela ganha o bloco de morte (contador 3×3 + botão «Rolar teste de morte» + «Marcar à mão» para GM + «Curar»). **Não há aba, rota nem tela nova.**
- **Combate** (C1/C2): a linha do combatente vinculado, que já mostra `PV 9/12`, passa a mostrar **`PV 0/12` + selo `Caída`** e o contador 3×3 quando `PV = 0`. O banner de turno (que já existe) muda para «Teste de morte». Ação de dano/cura continua sendo a folha de PV da Ficha (F4), aberta ao tocar no PV.
- **Mesa** (feed): o cartão `hp` existente passa a escrever o estado (`Caída · 2 sucessos · 1 falha`) e o **teste** entra como cartão próprio «Teste de morte» (mesmo cartão de rolagem, selo no topo).

### 4.2 (b) O que muda quando PV chega a 0

| | 360×800 (celular) | 1280×720 (desktop) |
|---|---|---|
| **Linha do combatente** | `Lira · de Rafa` → selo **Caída**; `PV 0/12`; contador 3×3 em 2 linhas de 3 quadrados (✓ sucessos, ✗ falhas) com texto «2 de 3 sucessos · 1 de 3 falhas»; a linha fica com borda dupla | Idem na coluna de 880 px; contador à direita, na mesma linha do selo |
| **Rosto/personagem** | Avatar hachurado ganha selo textual **Caída / Estável / Morta** (não só cor) | Idem |
| **Banner de turno** | Faixa fixa sob o cabeçalho: **«Turno de Lira — Teste de morte»** + «role 1d20 · CD 10» | Mesma faixa, largura da coluna |
| **Ação principal** | Barra de 48 no polegar: jogador dono da caída → **Rolar teste de morte (1d20)**; mestre → **Rolar por Lira** (e «Marcar à mão» na folha) | Mesma barra no rodapé da coluna |
| **GM × jogador** | GM vê além: 「⋯」 → Pular turno · Encerrar combate; folha C6 do caído ganha os botões manuais **✓ Sucesso · ✗ Falha · Estável · Morta** e **Curar** (abre F4). Jogador só vê o teste (quando é o dono) e lê o resto | Idem, com os botões lado a lado na folha |

### 4.3 (c) Como o teste é cobrado (o fluxo)

1. **PV chega a 0** (dano na folha F4, na Ficha ou via PV do combatente): o evento `hp` sai no feed e o estado `dying` aparece. A linha muda para **Caída**. Nada mais acontece — o teste **não** é cobrado na hora.
2. **O turno chega ao caído** pela ordem de iniciativa: quando o GM toca **Próximo turno** e o combatente atual é um vinculado com `PV = 0`, `dying`: o banner vira **«Turno de <nome> — Teste de morte»** (e «Sua vez — Teste de morte» para o dono). O botão principal vira **Rolar teste de morte (1d20)**.
3. **1 gesto do jogador** (ou do GM, «Rolar por Lira»): `POST /rolls { expression:'1d20', dc:10, requestId }` → o cartão **Teste de morte** entra no feed **visível a todos** («Lira · Teste de morte · 1d20 → 12 · **Sucesso** (2 de 3)» / «1d20 → 1 · **Falha crítica** (2 falhas)» / «20 · Sucesso crítico — volta com 1 PV»). O contador 3×3 atualiza na linha e na folha; 3º sucesso → **Estável**; 3ª falha → **Morta**.
4. **O turno segue**: o GM avança («Próximo turno»). Um caído não age; o teste é a única ação do turno dele.
5. **Não há cobrança** (o teste não é exigido) se, **antes** do passo 3, o GM: **encerrar o combate** (⋯ → Encerrar); **curar** a ponto de PV > 0 (volta consciente, contadores zeram); **marcar Estável ou Morta** à mão; ou **pular o turno** do caído (⋯ → «Pular turno do caído»). Nesses casos o banner volta ao normal.
6. **GM pode intervir sempre**: na folha do combatente (C6) ou no bloco de morte da folha de PV (F4), 1 toque marca **✓ Sucesso**, **✗ Falha**, **Estável** ou **Morta**; «Curar» abre o dano/cura. A marcação manual também gera cartão no feed (ex.: «Lira marcada **Estável** pelo mestre»).
7. **Fora de combate** (sem turno): a Ficha em PV 0 mostra o mesmo bloco, com o estado (`Caída — role o teste quando a mesa pedir`), o contador, o botão **Rolar teste de morte (1d20)** e **Abrir dano/cura**. Sem turno não há cobrança automática; o botão é a ação explícita e nunca some.
8. **Nenhum beco**: em todo estado há uma próxima ação — Caída (rolar teste / curar / marcar), Estável (curar / dano / marcar), Morta (marcar de volta «Caída» ou «Curar» pelo GM/descanso; a ficha continua acessível; o feed registra).

### 4.4 Estados (a máquina de estados da linha/banner)

| Estado | PV | Contador | Selo | Banner / ação |
|---|---|---|---|---|
| **Normal** | > 0 | — | — | «Turno de X» normal; PV tocável |
| **Caída · aguardando teste** | 0 | 0✓ / 0✗ | `Caída` | «Turno de X — Teste de morte» + **Rolar teste de morte** |
| **Caída · em curso** | 0 | 0–2✓ / 0–2✗ | `Caída · 2✓ 1✗` | igual; botão de 1 gesto (desabilitado enquanto envia) |
| **Estável** | 0 | 3✓ | `Estável` | banner normal (sem cobrança); folha oferece Curar/Marcar dano |
| **Morta** | 0 | 3✗ | `Morta` | banner normal; ficha mostra «Morta»; GM pode reverter à mão |
| **Curada** | > 0 | zerados | — | «Volta consciente · contadores zerados» no feed; linha normal |

### 4.5 Acessibilidade e celular

- Contador 3×3: **não só cor** — símbolos ✓/✗ + `role="group"` com `aria-label="Testes de morte: 2 de 3 sucessos, 1 de 3 falhas"`; leitor de tela anuncia o grupo.
- Banner de turno com `aria-live="polite"` (já é o padrão da faixa); o resultado do teste chega como cartão em `aria-live="polite"` (um anúncio por rolagem).
- Botão de teste: 48 de altura, largura total, no polegar; alvos manuais do GM ≥ 44×44; o contador no GM é tocável (sucesso/falha) só na folha, nunca por toque acidental na linha.
- Foco: banner → linha → contador (leitura) → ação principal → abas; a folha devolve foco ao botão que a abriu. Nada depende de hover.
- `prefers-reduced-motion`: sem animação no contador; só o texto do estado muda.
- **Offline**: o teste **não enfileira** (muda estado da ficha/combate) — o botão diz «precisa de conexão», como o resto da ficha (diferente de rolagem solta, que enfileira). A leitura em cache continua mostrando o estado e o contador.

### 4.6 O que aparece no feed

- **`hp` (já existe, ganha texto de estado):** «PV · Lira · 12 → 0 de 12 · **Caída** (testes de morte)» (o payload já leva `deathState`).
- **Teste de morte (cartão de rolagem com selo «Teste de morte»):** `💀 Lira · Teste de morte · 1d20 → 12 · Sucesso · 2/3` ou «Falha · 1/3»; nat 1 «Falha crítica · 2 falhas»; nat 20 «Sucesso crítico · volta com 1 PV»; 3/3 «**Estável**»; 3 falhas «**Morta**». O cartão mostra o 3×3 inline (✓✓· / ✗··), legível para todos.
- **Marcação manual do GM:** «Combate · Lira · estado **Estável** (marcado pelo mestre)» (evento de combate ou `hp`).
- **Cura:** «PV · Lira · 0 → 4 de 12 · **Consciente** (contadores zerados)».

---

## 5 · Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| **Só marcação manual do GM** (sem teste) | Menos automático, mas não responde ao dono («é cobrado na vez do jogador?») e tira do jogador o momento mais dramático da regra; some a auditoria do d20 no feed. Fica como **intervenção** do GM, não como fluxo padrão |
| **Teste automático pelo servidor sem ação do jogador** | O servidor não tem rota de morte nem estado por combatente (lacuna §2.2); fan-out sem gesto tira do jogador a única decisão do turno e o problema do dado não autorizado; e o dono pediu «1 gesto» como filosofia da Mesa (ADR-0004) |
| **Ignorar morte e o GM narrar** | Descarta `hp.deathSaves`/`deathState` que já existem no modelo; o estado ficaria invisível para o jogador que chega depois; contraria «toda ação com começo, retorno e fim» |
| **Tela nova «Morte»** | Contradiz «menos é mais» e «aba é assento fixo»; o dado já mora na folha de PV, a ordem já mora no Combate |

**Escolhida:** regra 5e 2024 + auto-cobrança **no turno** do caído (com escapatórias do GM) + intervenção manual do GM + mesma área de PV.

---

## 6 · Impacto, escopo e decisão para o dono

**(a) Só UX agora?** Sim: este card é desenho (docs + ADR + wireframes); não entrou na lista herdada de escopo — por isso vai como **proposta** com decisão registrada (ADR-0007).

**(b) Aumento de escopo na Fase B?** **Sim**, explicitamente:
- Estado por combatente/personagem: `deathSaves` (já existe na ficha) exposto no DTO de combate e `deathState` derivado no painel;
- Novo evento no feed (`death_save` ou extensão do `hp`) ou rota atômica «teste de morte» que rode 1d20 (CD 10) e grave o contador (hoje seriam 2 escritas não atômicas);
- Ação «Pular turno do caído» e marcação manual de estado (sucesso/falha/estável/morto) pelo GM;
- Regra de dano em 0 PV, morte imediata por excedente e reset na cura (hoje o servidor não executa operações de ficha; seria cliente + PUT);
- Critérios de aceite, protótipo e paridade (o original não tem teste de morte — `docs/fichas.md:38` só registra sucessos/falhas no editor).

**Perguntas para o dono (com recomendação):**

1. **Adotar a regra 5e 2024 de testes de morte** (d20 CD 10, 3/3, dano em 0 = 1 falha, cura zera)? — **Recomendo sim** (é D&D 5e 2024; o modelo já tem os campos).
2. **Gatilho:** cobrar no **início do turno do caído** (ordem de iniciativa), com escapatórias (GM encerra / cura / marca estável ou morto / pula o turno)? — **Recomendo sim** (é o que o dono hipotetizou e preserva a autoridade do GM).
3. **Quem rola:** o **jogador dono** do caído (1 gesto), com o GM podendo **rolar por ele** ou **marcar à mão** (sucesso/falha/estável/morto)? — **Recomendo sim**.
4. **Visibilidade:** teste e contadores **visíveis a todos** no feed e na linha? — **Recomendo sim** (o drama é da mesa; não é segredo).
5. **Fora de combate:** PV 0 mostra o mesmo bloco com botão explícito (sem cobrança automática)? — **Recomendo sim**.
6. **Escopo Fase B:** aceitar o aumento (novo evento/rota atômica, estado no DTO de combate, «pular turno», regras de dano/cura) ou ficar só com o mínimo (contador manual + `deathState` no cartão `hp`)? — **Recomendo o fluxo completo**; se o dono quiser cortar, o fallback é a alternativa «só marcação manual».

---

## Não verificável

- Procedimento 5e 2024 dos testes de morte: **fora do catálogo local** (`srd-5.2.1.json` não tem capítulo de regras) — adotado como convenção de mesa, à confirmação do dono.
- Comportamento de versões futuras das rotas de combate para 0 PV: não existe hoje; nada neste doc afirma que exista.

## Referências de evidência (arquivo:linha)

- `ux\00-inventario-funcional.md`: :23, :29, :163, :176, :300-311, :350, :357, :374, :383, :386, :390, :392, :404-413
- `ux\03-arquitetura-informacao.md`: :215, :217, :223-231, :398-413
- `ux\04-wireframes\index.html`: :1936, :1945, :2046, :2051, :2054, :2198-2400, :1637
- Original permitido: `server\src\sheet-schema.js:132-146`; `server\src\sheet-calc-combat.js:102-106`; `server\src\routes\sheets.route.js:96-123`; `server\src\combat.js:40-76, :147-164, :360-391`; `server\src\routes\rolls.route.js:12-22`; `server\src\rulesets\dnd5e-2024\srd.js:35-111`; `docs\fichas.md:7, :38, :43, :69, :75, :84`; `server\catalog\srd-5.2.1.json` (categories — 14 tipos; "Death Saving" em 4 registros: beacon-of-hope, mysterious-deck, periapt-of-wound-closure, Champion).
