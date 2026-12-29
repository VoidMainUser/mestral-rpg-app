# ADR-0013 — Testes de morte entram na Fase B: estado por combatente no DTO, rotas atômicas (`death-save`, `death-state`, `hp`, `skip-turn`) e evento `death_save`

- **Status:** **adotada** — decisão do arquiteto na abertura da Fase B, **ratificando o ADR-0007** (recomendação do Gate 0 aprovada pelo dono em 29/12/2026).
- **Data:** 2026-12-29
- **Decisores:** technical-architect (card B1); ratificação do dono no Gate 0 (`gate-0\relatorio.md` §3 item 2)
- **Contexto de origem:** card B1; `decisoes\ADR-0007-testes-de-morte.md`; `ux\10-testes-de-morte.md` §2–§6; `ux\03-arquitetura-informacao.md` §3.2/§3.3; `ux\08-criterios-aceite.md` AC-077/AC-085; protótipo `ux\07` (contador 3×3, banner «Turno de \<nome\> — Teste de morte», «Pular turno do caído», «Marcar à mão»).
- **Evidência:** `[V]` = lido no original `C:\Users\jonna\Documents\mestral-rpg-app\`; `[D]` = decisão desta arquitetura.

## Contexto

- O ADR-0007 (Fase A) adotou como convenção de mesa a regra 5e 2024 de testes de morte e o fluxo de UX: PV 0 → `Caída`; no **início do turno** do caído o banner vira «Teste de morte» e a ação primária é **Rolar teste de morte (1d20, CD 10)**; 3 sucessos = `Estável`; 3 falhas = `Morta`; nat 20 → 1 PV; nat 1 → 2 falhas; dano em 0 PV = 1 falha (2 em crítico); excedente ≥ PV máximo = morte imediata; cura > 0 zera contadores; o GM pode **rolar por**, **marcar à mão** (✓/✗/Estável/Morta) e **pular o turno**; encerrar, curar ou marcar antes **não cobra** o teste. Ficou pendente de **ratificação** e classificado como aumento de escopo da Fase B.
- O servidor do original **já tem metade do estado**: `hp.deathSaves { successes 0–3, failures 0–3 }` no schema da ficha (`sheet-schema.js:132-146`), `deathState` derivado (`sheet-calc-combat.js:102-106`), `hp.current = 0` preservado (`docs/fichas.md:7`), evento `hp` público com `deathState` (`sheets.route.js:96-123`).
- O servidor **não tem** o fluxo: nenhuma rota de teste de morte (rolar + gravar contador seriam 2 escritas não atômicas), o DTO de combate não expõe `deathState`/`deathSaves` (`combat.js:40-76`), não há `skip-turn` (só `advance` `next`/`previous`, `combat.js:360-391`), não há tipo de evento para o teste (`events.type` = 8 tipos, `009-hp-events.sql:10`), e as operações de dano/cura são aplicadas no cliente + `PUT /sheet` (o servidor recalcula derivados, não executa a operação — `ux\00:386`).
- O dono aprovou o Gate 0 ratificando o ADR-0007 e o aumento de escopo (`gate-0\relatorio.md` §3 item 2).

## Decisão

1. **Ratificar o ADR-0007** (regra 5e 2024 como convenção de mesa + fluxo desenhado em `ux\10`). A emenda de ratificação foi aposta no ADR-0007.
2. **Estado de morte derivado, por combatente, no DTO do combate (sem coluna nova):**
   - `linkedSheetSummary` (`combat.js:40-76`) passa a ler `derived.hp.deathState` e `derived.hp.deathSaves` e devolver `linked: { …, deathState, deathSaves: { successes, failures } }`;
   - `toCombat`/`listCombatants` expõem em **cada combatente** o atalho `deathState` (`'conscious' | 'dying' | 'stable' | 'dead'`; `null` para combatente avulso — avulso não tem PV/morte no modelo, AC-084 retificado);
   - **nada é copiado para `combatants`**: a ficha continua a única fonte (`007-combat-character-link.sql:1-10`); leitura de ficha e tracker não divergem.
3. **Rota atômica do teste — `POST /api/campaigns/:campaignId/characters/:characterId/death-save`:**
   - auth: dono da ficha ou GM (GM «rola por»); pré-condição: `hp.current === 0` e `deathState === 'dying'` → senão `409 not_dying`; permitida fora de combate (botão explícito da Ficha em PV 0);
   - numa **única transação**: `d20 = crypto.randomInt(1,21)`; aplica a regra (20 → 1 PV, zera contadores; 1 → +2 falhas; 10+ → +1 sucesso; 2–9 → +1 falha; 3 falhas → `dead`; 3 sucessos → `stable`), grava `characters.sheet_json` + `updated_at`, grava linha em `rolls` (`1d20`, `result_json` com `kept`, `visibility:'public'`, `event_id` = evento) para auditoria, grava evento público **`death_save`**, e um evento `hp` adicional se `hp.current` mudou (nat 20);
   - resposta: `{ character, sheet, derived, roll, event, hpEvent? }`; idempotente por `requestId` (índice único parcial novo).
4. **Marcação manual do GM — `POST /api/campaigns/:campaignId/characters/:characterId/death-state`** (`requireGm`): `mark ∈ { success, failure, stable, dead, dying }`; `dying` devolve «Morta/Estável» a `Caída` (zera contadores, PV continua 0); grava `sheet_json` + `updated_at` + evento `death_save` com `manual:true`, `mark`, contadores e estado (sem linha em `rolls`).
5. **Dano/cura/excedente no servidor — `POST /api/campaigns/:campaignId/characters/:characterId/hp`** (`op: damage|heal|temp`, `amount 0–999`, `critical?`):
   - `damage`: absorve `temp`; `amount - temp` vai para `current` (mín. 0); com `before > 0` e `current === 0` → `dying`; com `before === 0` e dano > 0 → +1 falha (2 se `critical`), **exceto** se `dano ≥ hp.max` → `failures = 3`, `dead` (morte imediata); 3 falhas → `dead`;
   - `heal`: `current = min(max, current+amount)`; `current > 0` → `successes = 0`, `failures = 0`, `conscious`;
   - `temp`: substitui `hp.temp` (não soma);
   - grava `sheet_json` + `updated_at` + evento `hp` (estendido) numa transação; idempotente por `requestId`;
   - **`PUT /sheet` continua existindo** (editor, descansos, template): valida, recalcula derivados e, se `hp.current` mudou, emite `hp` (sem regras de excedente/falha — cliente que usar `PUT` assume a regra). A UI usa `/hp` para tudo que é dano/cura ao vivo.
6. **Pular turno — `POST /api/campaigns/:campaignId/combat/skip-turn`** (GM): mesma aritmética de `advanceTurn` (`combat.js:360-391`), emitindo evento `combat` com `action:'turn_skipped'` e `{ skippedCombatantId, skippedName, round, currentTurn, currentCombatantId }`. É a escapatória do GM no turno do caído — **não** cobra teste. Idempotência: `requestId` com prefixo obrigatório `skip-` (índice parcial na migração 013).
7. **Evento `death_save` (novo tipo, público) e `events.type` na migração 013:** `CHECK(type IN ('message','roll','note','session','combat','whisper','handout','hp','death_save'))`, reconstrução no padrão da 009/011 (preserva `id`, `sqlite_sequence`, `recipient_user_id`, `request_id`); índices únicos parciais de idempotência para `death_save`, `hp` e `combat` `skip-%`; índice `idx_events_death_save_character` para o histórico de morte (SQL em `modelo-dados.md` §4).
8. **`hp` estendido:** payload ganha `deathSaves: { successes, failures }` e `cause: 'damage'|'heal'|'temp'|'death_save'|'manual'|'sheet_save'` (aditivo; campos antigos preservados).
9. **Cliente (B3) não recalcula morte:** usa `deathState`/`deathSaves` do DTO/evento; o banner `aria-live` «Turno de \<nome\> — Teste de morte» aparece quando `combat.currentCombatantId` tem `deathState === 'dying'`; a ação primária (48 px) chama `/death-save`; o GM tem «Pular turno do caído» (`/skip-turn`) e «Marcar à mão» (`/death-state`); **offline não enfileira** o teste (`ux\10` §4.5).
10. **Visibilidade:** teste, contador e marcação são **públicos** (feed e linha) — `ux\10` §6 pergunta 4 recomendada.

## Alternativas descartadas

- **Só marcação manual do GM (sem rota de teste)** — não responde «é cobrado na vez do jogador?», tira o gesto do jogador e não usa o modelo; o Gate 0 ratificou o fluxo completo.
- **Teste calculado no cliente + `PUT /sheet`** — duas escritas não atômicas (rolagem e contador podem divergir), o cliente controlaria o resultado do dado (sem autoridade do servidor) e o d20 não ficaria auditável em `rolls`.
- **Estado de morte em colunas de `combatants`** — duplicaria a fonte (ficha × tracker); `character_id` já é o único vínculo e PV/CA/condições já derivam por leitura (`combat.js:40-76`).
- **Nova tabela de testes de morte** — o contador já vive em `sheet_json.hp.deathSaves` e o d20 em `rolls`; uma tabela a mais sem ganho.
- **Reusar o evento `roll` para o teste** — o feed precisa distinguir «Teste de morte» de rolagem comum (cartão próprio com 3×3 e estado); um tipo `death_save` é aditivo e não muda o formato de `roll`.
- **Cobrança automática no servidor** (o `advance` dispara o teste) — tira o gesto do jogador e o timbre da regra (ele rola); o servidor não pode rolar por quem está ausente sem decisão do GM.
- **Evento `death_save` privado (só GM)** — contraria o drama compartilhado da mesa (`ux\10` §6 pergunta 4).
- **Morte imediata por 3 falhas sem contabilizar dano em 0 PV** — contraria a regra 5e 2024 adotada.

## Consequências

- **Positivas:** paridade com o desenho aprovado; uma transação por teste (dado + contador + eventos); auditabilidade do d20 em `rolls`; `deathState` visível no tracker sem duplicar estado; `hp`/`death_save` no feed unificado; regras de excedente/cura no servidor (testáveis).
- **Negativas / custos:** +4 rotas (76 no total) e 1 migração (013, reconstrução de `events`); +2 módulos (`death.js`, `hp.js`); o cliente precisa migrar o dano/cura de `PUT /sheet` para `/hp` (B3); `skip-turn` tem idempotência com prefixo `skip-` (regra extra validada na rota).
- **Compatibilidade:** `PUT /sheet`, evento `hp` e `deathState` existentes continuam; migração 013 preserva ids/sequência; `events` com `death_save` é ignorado por clientes antigos do original (não há clientes antigos: o repositório é recriado).
- **Testes (B2/B4):** unitários de `death.js`/`hp.js` (20, 1, 10+, 2–9, 3/3, excedente, crítico, cura, `temp`, marcações, `not_dying`), integração das 4 rotas, WS entregando `death_save`, e2e da tela do caído (AC-077/AC-085) e do `deathState` no DTO.

## Não decidido aqui / não verificado

- Texto do procedimento de teste de morte no SRD 5.2.1: **fora do catálogo local** (convenção de mesa ratificada pelo dono; `ux\10` §3).
- Condição `Inconsciente`/`Caído` permanece **manual** na ficha/tracker (o sistema não aplica condição automática em PV 0; o GN aplica se quiser — `ux\10` §2.1).
- Se o GM quiser **não** cobrar teste em combate, simplesmente avança o turno ou pula — não há regra de bloqueio no servidor.
- Evento de `turn_skipped` na idempotência com `requestId` sem prefixo → não idempotente (mesmo comportamento do `advance`).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0007-testes-de-morte.md` (emendado com a ratificação) · `ux\10-testes-de-morte.md`.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\sheet-schema.js:132-146` · `sheet-calc-combat.js:102-106` · `combat.js:40-76`, `:360-391` · `routes\sheets.route.js:96-123`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` §3.2–§3.5, §4.1–§4.3 · `modelo-dados.md` §4.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md` linha 11.
