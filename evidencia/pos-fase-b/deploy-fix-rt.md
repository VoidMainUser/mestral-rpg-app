# DEP-RT · Deploy do FIX-RT (dedup no reimport) — push, CI, Fly v13 e smoke leve

- **Card:** `t_ff56023a` (DEP-RT) · **Data:** 2026-12-31 (BRT, 18:07–18:25) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, origin `VoidMainUser/mestral-rpg-app`)
- **Gate:** R13 (`t_1396e95c`) deu **AJUSTES** (REV14-01…04) → FIX-RT2 (`t_c8144dfe`, commit `c9cd07f`) corrigiu → R13b (`t_250ef0dc`) **APROVADO 4/4** (186/186) + liberação do orchestrator (comment de 18:05). Só então o deploy foi feito.
- **Escopo:** push ff de `main`, CI verde, `flyctl deploy` em `mestral-rpg` (`iad`), smoke leve do reimport (`SMOKE-RT`), conferência de SW/`VERSION`, este registro. Original somente leitura (`web\` do original não lido); sem `kanban_create`; nenhum segredo impresso; volume/dados preservados.
- **Estado anterior (prod):** release **v12**, imagem `deployment-01MB5HFN4ZR8KY0WAZ4CDEPAFZ` (U9).

## 1 · Push + CI

- **Push (fast-forward, sem force):** `1a58a81..58eb56e  main -> main` — 4 commits:
  - `57cbe9f` `fix(server): dedup no reimport de export` (FIX-RT)
  - `2d1c6d4` `docs(review): revisao do FIX-RT` (R13)
  - `c9cd07f` `fix(server): ajustes da revisao R13 (dedup legado, validacao, docs)` (FIX-RT2)
  - `58eb56e` `docs(review): re-review do FIX-RT2` (R13b)
- **CI run `53038443226`** (https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/53038443226, head `58eb56e`, evento `push`, branch `main`) — **success**:
  - `test-server`: success (21:07:20Z → 21:07:40Z)
  - `test-web`: success (21:07:16Z → 21:07:32Z)
  - `e2e`: success (21:07:17Z → 21:18:25Z)

## 2 · Deploy Fly

- Comando: `cd app && flyctl deploy --remote-only -a mestral-rpg` (contexto de build `app/`).
- **Release v13** (`flyctl releases`: `v13 complete`): imagem `registry.fly.io/mestral-rpg:deployment-01MB6ZKPDJTMDV4953J4EGV87Y` (136 MB), machine `8745346b67d008`, região `iad`, VERSION 13.
- `flyctl status` pós-deploy: STATE `started`, **CHECKS `1 total, 1 passing`** (o app tem `auto_stop_machines = "stop"` / `min_machines_running = 0` em `fly.toml`, então a machine suspende quando ociosa e acorda na requisição; durante o deploy ficou `started`).
- **Preservados:** volume `mestral_data` (`vol_v390nyo1k6d887xv`, 1 GB, `created`, anexado à machine `8745346b67d008`); secrets só nomes (`flyctl secrets list`): `MAIL_FROM` (Deployed), `RESEND_API_KEY` (Deployed) — valores nunca impressos. Nenhuma migração nova (schema segue `014-auth-v2.sql`).
- **Logs pós-deploy** (`flyctl logs`): healthcheck passando; só linhas `request` 200/301/401 (401 = minhas sondas sem sessão) e `ws_connected` de cliente real; sem `startup_failed`/`request_error`/`config_warning`.

## 3 · Smoke em produção (real, leve)

| Verificação (v13) | Resultado |
|---|---|
| `curl -I https://mestral-rpg.com.br` | **200** |
| `GET https://mestral-rpg.com.br/api/health` | **200** `{"status":"ok","rssMb":84,"wsClients":1,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":618496,"walBytes":160712,"schemaVersion":"014-auth-v2.sql","lastBackupAt":null}` |
| `https://www.mestral-rpg.com.br` | **301** → `https://mestral-rpg.com.br/` |
| `GET https://mestral-rpg.fly.dev/api/health` | **200** (mesmo payload) |
| `GET /api/auth/status` | **200** `{"setupRequired":false,"providers":{"google":true,"email":true}}` |
| `POST /api/campaigns/import` sem sessão | **401** `unauthorized` (rota nova no ar; log de app confirma a rota) |
| `GET /api/campaigns` sem sessão | **401** `unauthorized` |
| SW/`VERSION` | `sha1(/sw.js)` = **`489ba018e84ea0edc60db76da4962804e1b8dd9f`**, `const VERSION = '716d77e3e365'` — **idêntico ao v12** (o FIX-RT2 não tocou `app/web/`, esperado) |

### 3.1 Smoke autenticado do reimport — por que não em prod

O reimport (`GET /api/campaigns/:id/export` → `POST /api/campaigns/import`) exige sessão. Nesta sessão **não há credencial** para a conta de prod (o cofre voltou vazio: `browser_vault list` → `items: []`; a sessão do Chromium em `mestral-rpg.fly.dev` está anônima: `/api/auth/me` → `{"error":"unauthorized"}`). Criar conta de teste em prod exigiria confirmar e-mail (Resend, caixa inacessível) — e o card proíbe poluir prod. Fallback do card: validar numa **conta de teste** com o **mesmo código do HEAD implantado** (servidor efêmero, `DATA_DIR` temporário, zero resíduo em prod).

### 3.2 Smoke do reimport — execução real (script em scratch, fora do repo)

Script: `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-rt.mjs` · comando: `node smoke-rt.mjs <repo-root>` (sobe `app/server/src/server.js` com `NODE_ENV=test`, `DATA_DIR` temporário; HEAD `58eb56e` = release v13).

Saída real:

```
health 200 status=ok schemaVersion=014-auth-v2.sql
setup 201
campanha origem 201 id=a5d22dac-69d5-4c3c-b72c-c0d02099bcd6 | SMOKE-RT no banco=1
export#1 200 exportedAt=2026-12-31T21:11:24.898Z bytes=414
import#1 201 body={"campaign":{"id":"7154fe97-d86d-4672-98ba-e56462359999","name":"SMOKE-RT deploy fix-rt",...},"summary":{...}} | SMOKE-RT no banco=2
reimport (mesmo arquivo) 200 body={"campaignId":"7154fe97-d86d-4672-98ba-e56462359999","deduped":true} | SMOKE-RT no banco=2
export#2 200 exportedAt=2026-12-31T21:11:24.941Z (diferente=true)
reimport (reexport, exportedAt novo) 200 body={"campaignId":"7154fe97-d86d-4672-98ba-e56462359999","deduped":true} | SMOKE-RT no banco=2
delete a5d22dac-... -> 204
delete 7154fe97-... -> 204
limpeza: SMOKE-RT no banco=0
SMOKE-RT OK
```

Leitura: `import#1` **201** (1 campanha importada; total `SMOKE-RT` = 2 = origem + importada); reimport do **mesmo arquivo** → **200 `deduped:true`** no mesmo id; **reexport** (novo `exportedAt`) → **200 `deduped:true`** no mesmo id. **1 campanha importada, não 2.** Limpeza: as duas campanhas de teste apagadas (204), 0 resíduo.

- Resíduo em prod: **zero** (nenhuma conta/campanha criada em prod).

## 4 · `git status` e fechamento

- `git status --short --branch` após o push dos 4 commits: `## main...origin/main` (árvore limpa, sincronizada).
- Este arquivo (`evidencia/pos-fase-b/deploy-fix-rt.md`) foi commitado e empurrado em seguida (fast-forward).

## 5 · Não verificado / pendências

- **Reimport autenticado em prod** na conta real do dono: exige credencial/sessão (não disponível nesta sessão) — validado no mesmo código via conta de teste (`SMOKE-RT`, acima) e por rota no ar (`401` sem sessão). Se o dono quiser, um teste manual de 2 min em prod: exportar → importar → reimportar a mesma mesa.
- **Contas/conteúdo do dono** (fluxo Google real, e-mail Resend) seguem como no U9 — fora deste card.
- `auto_stop_machines = "stop"` explicou o estado `stopped`/1 warning observado antes do deploy (machine ociosa); depois do deploy `started` com check passing.

## SOURCES

- `evidencia\pos-fase-b\fix-rt.md` → evidência do FIX-RT (BETA-RT-02, dedup por conteúdo ignorando `exportedAt`).
- `evidencia\pos-fase-b\fix-rt2.md` → evidência do FIX-RT2 (REV14-01…04, promoção da chave legada, validação antes do dedup).
- `app\docs\fase-b\auth-v2\revisao-fix-rt.md` · `revisao-fix-rt2.md` → R13 (AJUSTES) e R13b (APROVADO 4/4).
- `app\server\src\routes\transfer.route.js` · `app\server\src\transfer\import.js` → rota de export/import e dedup implantados no v13.
- `evidencia\pos-fase-b\deploy-auth.md` → formato do registro anterior (U9, release v12) e baseline de `/sw.js`.
- `evidencia\pos-fase-b\fix-rt2.md` → suíte 186/186 antes do push.
- Scratch do smoke (fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-rt.mjs`.
