# Evidência — FIX-RL-A · Ajustes do RL3 (servidor/docs): sanitização de `label` ampliada, contrato e contagens

**Card:** FIX-RL-A (`t_fffc94fc`) · **Data:** 2027-01-01
**Fonte:** `app\docs\fase-b\revisao-rl-roll-label.md` (RL3, commit local `7691e94`) — REV22-01, REV22-02 e REV22-03 (lado servidor).
**DESTINO editado:** `app\server\src\routes\rolls.route.js`, `app\server\test\rolls.test.js`, `app\docs\fase-b\contrato-api.md`, `README.md`, `app\README.md`, `evidencia\pos-fase-b\fixrl-a.md` (este arquivo).
**Não tocado:** `app\web\` (é o FIX-RL-B, `t_be8f33da`), `app\server\migrations\016-push.sql` e o WIP do PU4 em `app\server` (`push.js`, `push.route.js`, `app.js`, `config.js`, `ws.js`, `package.json`, testes alterados), `ux\`, `web\` do original (não lido); sem `kanban_create`; commit local, sem push.

---

## 1 · REV22-03 (servidor) — sanitização do `label` ampliada

- **Antes (`rolls.route.js:18`):** `raw.replace(/[\r\n\t\u0000]/g, '').trim()` — só CR, LF, TAB e NUL; C0 não listados (`\x0B`, `\x0C`…), DEL, NEL (U+0085), U+2028/U+2029, zero-width e controles bidi passavam intactos.
- **Depois (`rolls.route.js:18`):**

```js
raw.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()
```

  - Remove: C0 `\u0000-\u001f` (inclui CR/LF/TAB/NUL/VT/FF), DEL `\u007f`, NEL `\u0085`, U+2028/U+2029, zero-width `\u200b-\u200f` (ZWSP…RLM), bidi `\u202a-\u202e` (LRE…RLO) e `\u2066-\u2069` (LRI…PDI). **U+FEFF ficou fora** (o regex mínimo do RL3 não o inclui).
  - **Mantido sem mudança:** `ROLL_LABEL_MAX = 60` após sanitizar, `trim`, vazio → `null` (sem a chave `label` no DTO/payload), não-string → `400 invalid_input`, `.nullish()` (ausente/`null` retrocompatível).
  - O comentário de regras (`:9-14`) foi reescrito **com a mesma contagem de linhas** — o `rollSchema` continua em `:28-39` e o campo `label` em `:36`, então as faixas do contrato seguem válidas.
  - **Espelho no cliente (FIX-RL-B):** `app\web\src\context\CampaignContext.jsx:19` `ROTULO_INVISIVEIS` — **literal idêntico**, conferido programaticamente pelo frontend-engineer (`iguais? true`, mesma ordem de faixas); a classe não foi alterada depois disso.
- **Prova (Node):** sonda do RL3 `'Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel'` → `'Furtividadebidivtdelnel'` (U+2028, U+202E, U+000B, U+007F e U+0085 removidos); `'  Percepção (visão)  '` → `'Percepção (visão)'` (só trim).
- **Teste novo (`app\server\test\rolls.test.js:238-268`) — «RL1: sanitizacao remove bidi/zero-width/C0/DEL/NEL/U+2028-2029 (sonda do RL3); rotulo normal intacto»:**
  1. sonda do RL3 → `event.payload.label`, `roll.label` e coluna `rolls.label` = `'Furtividadebidivtdelnel'`;
  2. zero-width `\u200b-\u200f`, bidi `\u202a-\u202e`/`\u2066-\u2069` e C0 não listados (`\u0001`, `\u001f`) → `'Percepcao'`;
  3. caso normal `'  Percepção (visão)  '` → `'Percepção (visão)'` (acento e espaço interno preservados).
  - `rolls.test.js`: 13 → **14** testes. Nenhum assert existente removido/afrouxado.

## 2 · REV22-02 — contrato (`app\docs\fase-b\contrato-api.md`)

| Ponto | Antes | Depois | Conferência no código (`rolls.route.js`/`ws.test.js`) |
|---|---|---|---|
| `:118` (rota `POST /rolls`) | `rolls.route.js:28-41`, `:90-186`; `strip [\\r\\n\\t\\0]` | `rolls.route.js:28-39`, `:90-187`; «strip de C0/DEL/U+0085/U+2028-2029/zero-width/bidi + trim» | `rollSchema` = `:28-39` (`ROLL_SELECT` começa em `:41`); handler `app.post(` = `:90-187` |
| `:120` (sem `mode`) | `rolls.route.js:28-41` | `rolls.route.js:28-39` | mesma faixa errada de `:118` (não citada explicitamente pelo RL3) |
| `:122` (bullet `label`) | `rolls.route.js:9-25`; «remove `[\\r\\n\\t\\0]`» | `rolls.route.js:9-21`; «remove controles invisíveis — C0 `\u0000-\u001f`, DEL `\u007f`, U+0085, U+2028/U+2029, zero-width `\u200b-\u200f` e bidi (`\u202a-\u202e`, `\u2066-\u2069`)» | comentário + `rollLabelSchema` = `:9-21`; `:36` = campo `label` (confere) |
| `:410` (publicação WS após commit) | `rolls.route.js:169-170` | `rolls.route.js:168-169` | `create()` = `:168`; `app.hub.publish(event)` = `:169` |
| `:411` (payload do `roll` no WS) | `Teste: ws.test.js («RL1: o rotulo da rolagem viaja no payload do evento roll (WS) para todos»)` — **`it` inexistente** | `Teste: ws.test.js:144` (teste «entrega por audiencia: publico, sussurro, rolagem gm, handout gm_only e death_save»), bloco RL1 em `ws.test.js:182-195` | `ws.test.js:144` é o `it` real; `:182-195` é o bloco RL1 (`frame.event.payload.label === 'Furtividade'` para GM, P1 e P2) |
| `:411` (DTO do frame) | «o frame `event` leva o MESMO DTO do HTTP (§2.8)» | «o frame `event` (DTO de evento, §2.9) leva o MESMO `payload` do HTTP (§2.8)» | observação do RL3 (§ Observações): o frame leva o DTO de evento `{ id, campaignId, type, visibility, actor, payload, createdAt }`; só o `payload` coincide |
| `:16` (§1, `.strict()`) | `rolls.route.js:28-41` (2×) | `rolls.route.js:28-39` (2×) | mesmo erro de faixa de `:118`/`:120`, não citado pelo RL3 |

- `grep 'rolls.route.js:28-41' contrato-api.md` → **0** ocorrências após a correção.
- **Fora do escopo (não tocadas; faixas antigas que o RL3 não listou como deslocadas):** `:358` (`rolls.route.js:12-22`), `:424` (`rolls.route.js:84-86`) e `:447` (`rolls.route.js:96-104`) — registradas aqui para quem quiser um card de varredura de faixas.

## 3 · REV22-01 — contagens e migrações nos READMEs

| Arquivo:linha | Antes | Depois |
|---|---|---|
| `README.md:42` | «server: 32 arquivos · 229/229 testes; web: 22 arquivos · 223/223 testes» | «server: 32 arquivos · **235/235** testes; web: **24 arquivos · 241/241** testes (real, 31/12/2026)» |
| `README.md:95` | «testes (22 arquivos · 223)» | «testes (24 arquivos · 241; inclui o WIP `aj2-viewport.test.jsx` no worktree)» |
| `README.md:219` | «server 32 arquivos · 229/229 · web 22 arquivos · 223/223» | «server 32 arquivos · **235/235** · web **24 arquivos · 241/241** (real, 31/12/2026; a contagem web inclui o WIP `aj2-viewport.test.jsx`, 7 testes, no worktree)» |
| `README.md:271` | «(229 + 223 testes, medido em 31/12/2026)» | «(235 + 241 testes, medido em 31/12/2026)» |
| `app\README.md:80` | «server 32 arquivos · 229/229 e web 22 arquivos · 223/223» | «server 32 arquivos · **235/235** e web **24 arquivos · 241/241**» + nota do WIP `aj2-viewport.test.jsx` (7 testes) no worktree |
| `app\README.md:109` | «001–014 (…; 014 = auth v2)» | «**001–015** (…; 014 = auth v2, **015 = rótulo da rolagem**)» |
| `app\README.md:111` | «(32 arquivos, 229 testes)» | «(32 arquivos, **235 testes**)» |
| `app\README.md:114` | «(22 arquivos, 223 testes)» | «(**24 arquivos, 241 testes**)» |

- Já corretos pelo RL1 (não tocados): `README.md:94` («migrações 001–015 … 32 arquivos · 235») e `app\README.md:39` («001–015»).
- `grep -E '229|223|001.014' README.md app\README.md` → **0** ocorrências após a correção.
- **Nota sobre a contagem web:** 24 · 241 é o número medido pelo RL3 em 31/12/2026 — inclui `app\web\test\aj2-viewport.test.jsx` (WIP do AJ2, não versionado, 7 testes); no HEAD só, sem esse WIP, são 23 arquivos. O FIX-RL-B acrescentou depois +3 testes em `rl2-rotulo.test.jsx` (web 24 · 244 no estado do worktree pós-FIX-RL-B, declarado na evidência dele). O README segue o número pedido pelo card (24 · 241).
- **Fora do escopo (não tocados):** `docs\operacao\ci.md:19-20`, `docs\auditoria-drift.md:3` e `app\docs\fase-b\arquitetura.md:4` ainda citam 229/223/001–014 — não são README nem foram citados pelo RL3.

## 4 · Testes — rodados de verdade

| Verificação | Comando | Resultado |
|---|---|---|
| Suíte do servidor (worktree) | `cd app\server && npm test` (01/01/2027 00:16) | **33 arquivos · 262/262** passaram (10,5 s) — inclui o WIP do PU4 no worktree: `app\server\test\push.test.js` (não versionado, 25 testes), +1 em `migrations.test.js` (teste da 016) e `migrations\016-push.sql` |
| Suíte do servidor **sem o WIP do PU4** | aritmética conferida por contagem (`235 + 1 + 25 + 1 = 262`) | **32 arquivos · 236/236** = 235 do HEAD + 1 novo em `rolls.test.js` (o 236 só vale para HEAD + este card; não reexecutei em checkout limpo para não mexer no WIP alheio) |
| `rolls.test.js` | `npx vitest run test/rolls.test.js` | **14/14** (1,5 s; era 13/13) |
| Sonda Node do regex final | `node -e` com a classe final | `'Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel'` → `'Furtividadebidivtdelnel'`; `'  Percepção (visão)  '` → `'Percepção (visão)'` |
| Web | não rodado por mim (dono é o FIX-RL-B) | declarado pelo FIX-RL-B: 24 arquivos · 244/244 (+3 em `rl2-rotulo.test.jsx`) |

- **Os testes pegam o defeito?** Sim: com o regex antigo (`[\r\n\t\u0000]`), o teste novo falha nas três rolagens (U+2028/U+202E/U+000B/U+007F/U+0085 e zero-width/bidi ficariam no rótulo); o caso normal falharia se o `trim`/preservação de acento quebrasse.

## 5 · Fechamento

- `git status`: só os 6 arquivos deste card (mais o WIP de outros cards no worktree — PU4: `016-push.sql`, `push.js`, `push.route.js`, `push.test.js`, `app.js`, `config.js`, `ws.js`, `tests/*`, `package.json`; AJ2: `main.jsx`, `viewport.js`, `aj2-viewport.test.jsx`, `oclusao.mjs`, `13-exclusao.spec.mjs`; FIX-RL-B: `app\web\` — todos intocados por mim).
- **Commit local** `fix(server,doc): ajustes da revisao RL3 (label bidi/C0, contrato, contagens)` — sem push.
- **Regex final (para o FIX-RL-B / contrato / revisão):**

```js
/[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g
```

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-rl-roll-label.md
 -> RL3: achados REV22-01 (contagens), REV22-02 (contrato), REV22-03 (sanitização), REV22-04 (frontend)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\rolls.route.js
 -> :9-14 comentário das regras; :18 regex final; :15-21 rollLabelSchema; :28-39 rollSchema; :36 label; :90-187 handler; :168-169 commit+publish
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\rolls.test.js
 -> :238-268 teste novo (sonda do RL3 + zero-width/bidi/C0 + caso normal); :205-236 teste de sanitização do RL1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\ws.test.js
 -> :144 teste de audiência; :182-195 bloco RL1 (payload.label no WS)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> :16, :118, :120, :122, :410, :411 (REV22-02 e regra do strip)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md · C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\README.md
 -> README.md:42,:95,:219,:271; app\README.md:80,:109,:111,:114 (REV22-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\rl1-roll-label.md
 -> RL1: evidência original do rótulo (base das contagens 32 · 235)
```
