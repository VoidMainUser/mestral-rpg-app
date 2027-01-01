# Evidência — RL1 · Rótulo da rolagem (`label`) viaja no evento `roll` (servidor)

**Card:** RL1 (`t_162ae5f3`) · **Data:** 2026-12-31
**Fonte:** `README.md` (propostas futuras: «Rótulo da rolagem («Furtividade») viajar para todos no evento»).
**DESTINO editado:** `app\server\migrations\015-roll-label.sql` (novo), `app\server\src\routes\rolls.route.js`, `app\server\test\rolls.test.js`, `app\server\test\ws.test.js`, `app\server\test\migrations.test.js`, `app\server\test\auth-security.test.js`, `app\server\test\backup-restore.test.js`, `app\server\test\correcoes-seguranca.test.js` (só o literal do schema mais recente: `014-auth-v2.sql` → `015-roll-label.sql`), `app\docs\fase-b\contrato-api.md` (§1, §2.8, §5.4), `app\docs\fase-b\modelo-dados.md` (§2.1 + nota), `app\docs\fase-b\paridade-escopo.md` (linha do rótulo), `README.md` (linha da proposta + contagem do servidor), `app\README.md` (001–015), `evidencia\pos-fase-b\rl1-roll-label.md` (este arquivo).
**Não tocado:** `app\web\` (é o RL2), `app\server\catalog\` (snapshot `20cab21f…` intocado), `ux\`, `web\` do original (não lido); sem `kanban_create`; commits locais, sem push.

## 1 · Migração 015 (`015-roll-label.sql`) — nº seguinte ao 014

```sql
ALTER TABLE rolls ADD COLUMN label TEXT NULL;
```

- Próximo número livre conferido em `app\server\migrations\` (001…014 presentes; 014 = `014-auth-v2.sql`).
- **Aditiva, idempotente e sem backfill:** o runner (`src\db.js:18-58`) registra o arquivo em `schema_migrations` e não reaplica; `ALTER TABLE … ADD COLUMN` roda uma única vez por banco. Nenhuma linha de `rolls`, `events` ou outra tabela é reescrita — rolagens antigas ficam `label = NULL`.
- Não reconstruí `rolls` (não precisava: a 014 já o fez) nem toquei em `events` (o `label` do evento mora no `payload_json`, mesma convenção do `dc`).

## 2 · API (`src\routes\rolls.route.js`)

- **Rota:** `POST /api/campaigns/:campaignId/rolls` (a rota real; `label` é só mais uma chave opcional do mesmo corpo `.strict()`).
- **Validação (`rollLabelSchema`, `rolls.route.js:9-25`, campo em `:36`):**
  - `label` **opcional / `null`** (`.nullish()`) — nunca obrigatório; ausente ou `null` = exatamente o comportamento anterior.
  - não-string → `400 invalid_input` (sem coerção);
  - `transform`: remove `[\r\n\t\0]` e aplica `trim`;
  - após sanitizar, `> 60` chars → `400 invalid_input` (`ROLL_LABEL_MAX = 60`, limite inclusivo: 60 vale, 61 não);
  - resultado vazio (ou só CR/LF/TAB/NUL/espaços) → `null` → **sem a chave `label`** no DTO e no payload.
- **Persistência:** `rolls.label = label` (`INSERT` em `:152-164`; `NULL` quando ausente) e `payload.label = label` **só quando não-nulo** (`:138-142`).
- **DTO `roll` (`toRollDto` `:50-78`; resposta `:171-185`):** ganha `label` **apenas quando presente** (`...(row.label != null ? { label: row.label } : {})`). Retry idempotente (`200`) devolve o `label` persistido, lido da coluna (`ROLL_SELECT` agora traz `r.label AS label`).
- **O que NÃO muda:** `expression`, `result` (`groups[].dice[{ sides, value, kept }]`), `total`, `kept`, `dc`, `visibility`, `requestId`/`x-request-id`, códigos de erro (`invalid_notation`, `invalid_input`, `forbidden`, `401`), limites e o `INSERT` de `death.js` (coluna implícita `NULL`). **ADR-0014 intacto:** o rótulo é cosmético — dois d20 e `kept` continuam como estavam.
- O comentário do corpo estrito foi ajustado: «as 4 chaves de sempre + `label` opcional».

### Forma do payload (para o RL2 / cliente)

```jsonc
// evento `roll` (DTO de evento: { id, campaignId, type:'roll', visibility, actor, payload, createdAt })
"payload": {
  "rollId": "…", "expression": "2d20kh1", "result": { … }, "visibility": "public",
  "dc": 12,            // opcional, como antes
  "label": "Furtividade" // ADITIVO: só aparece quando o cliente manda um rótulo não-vazio
}
// DTO `roll` da resposta HTTP: { id, campaignId, userId, expression, result, dc?, label?, visibility, eventId, createdAt }
```

- **Nome do campo:** `label` (string ≤ 60, já sanitizada). Mesmo nome no corpo (`POST …/rolls`), no DTO `roll` e em `event.payload`.
- **HTTP:** `POST /api/campaigns/:campaignId/rolls` com `{ expression, dc?, label?, visibility?, requestId? }` → `201 { roll, event }` / retry `200 { roll, event }`.
- **Feed HTTP:** `GET /api/campaigns/:campaignId/events` devolve o evento com `payload.label` (é o mesmo `payload_json`).
- **WS:** frame `{ type:'event', event }` — `event.payload.label` chega a **todos** os membros para `visibility:'public'` e **só ao GM** para `visibility:'gm'` (mesma audiência do evento; nenhum frame novo).
- **Ausência:** sem `label` a chave **não existe** (`'label' in payload === false`) — não é `null`. O cliente deve usar `event.payload.label ?? null` / checar a presença.
- **Idempotência:** mandar `label` no retry não altera nada — vale o `label` da primeira tentativa (persistido em `rolls.label`).

## 3 · Contrato

- `app\docs\fase-b\contrato-api.md` §2.8: linha da rota (schema do corpo com `label`), novo bullet **`label` (RL1 — aditivo, migração `015-roll-label.sql`)** com regras/códigos, payload do evento `{ …, dc?, label? }` e DTO `roll` com `label?`. §1 atualizado (referência de linhas do `.strict()`). §5.4 ganhou o bullet do payload `roll` no WS (mesmo DTO, sem frame novo).
- `app\docs\fase-b\modelo-dados.md`: linha da tabela `rolls` + nota do RL1 (015 é só `ALTER TABLE`).
- `app\docs\fase-b\paridade-escopo.md`: linha «Rótulo da rolagem viajar para todos» deixou de ser «Adiado».
- `README.md`: linha da proposta marcada como implementada; contagem do servidor (`migrações 001–015`, `32 arquivos · 235`). `app\README.md`: `001–015`.

## 4 · Testes

- **`cd app\server && npm test` → 32 arquivos · 235/235** (base: 32 · 229; **+6** testes: +5 em `rolls.test.js`, +1 em `migrations.test.js`; `ws.test.js` teve asserção nova dentro do teste de audiência existente — 4 testes).
- `test\rolls.test.js` (13/13) — novos:
  1. **com `label`:** `2d20kh1` com `dc:12` e `label:'Furtividade'` → `dice` `[5,18]`, `kept` `[false,true]`, `total 18`, `dc 12` (ADR-0014 intacto); `dto.label` e `event.payload.label` = `'Furtividade'`; `rolls.label` persistido; `GET /events` devolve o mesmo payload com `label`.
  2. **sem `label`** (ausente, `null`, `''`, `'   '`): `201`, DTO e payload **sem** a chave `label` (e sem `dc`), coluna `NULL`.
  3. **sanitização/validação:** `'\t Furti\r\nvidade\0  '` → `'Furtividade'`; 60 chars ok; 61 chars → `400 invalid_input`; `123` e `{text:'x'}` → `400 invalid_input`; nenhuma dessas cria evento `roll`.
  4. **retry idempotente:** `200`, mesmo `id`, `label:'Percepcao'` devolvido mesmo sem mandar `label` no retry.
  5. **rolagem existente (legada):** linha inserida direto em `rolls` **sem a coluna** (`label NULL`) + evento `roll` sem `label` → retry `200` sem a chave `label` (`result.total` lido normal) e `GET /events?tail=1` traz o evento sem `label`.
  - Os 8 testes anteriores (dc, V/D, idempotência, privada, 401/403/400) passam sem alteração.
- `test\ws.test.js` (4/4): no teste de audiência, rolagem pública com `label:'  Furtividade \r\n'` → os **três** sockets (GM, P1, P2) recebem `{ type:'event', event }` com `event.payload.label === 'Furtividade'`.
- `test\migrations.test.js` (5/5): contagens atualizadas para 15/`015-roll-label.sql` (zero → 015) + teste novo **«015 sobre banco migrado até 014 COM ROLAGENS»**: coluna ausente antes, `label TEXT NULL` depois (`notnull 0`), linha antiga intacta (`label:null`, `result_json` igual), `UPDATE … label` aceito, `migrate()` de novo é no-op (15 migrações, `integrity_check ok`, `foreign_key_check []`).
- Testes que fixavam o nome da migração mais recente (`auth-security`, `backup-restore`, `correcoes-seguranca` — `GET /api/health.schemaVersion`, último `schema_migrations`) atualizados para `015-roll-label.sql`.
- `npm run lint:i18n` → `198/198` invariantes ok, snapshot `20cab21f…` intacto (não tocado pelo card).

## 5 · Fechamento

- `git status`: só os arquivos do card (mais o WIP de outros cards no worktree, não commitado por mim).
- **Commit local** `feat(server): rotulo (label) da rolagem no evento` — sem push.
- Handoff ao RL2 (`app\web\`): campo `label` no corpo de `POST …/rolls`, `roll.label?` na resposta e `event.payload.label?` no feed/WS; ausente = sem rótulo (chave omitida).
