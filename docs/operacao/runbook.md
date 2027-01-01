# Runbook de operação — Mestral RPG em produção (Fly.io)

> Operar o app publicado **sem inventar procedimento**: cada fato abaixo foi conferido no código/config versionado em 30/12/2026 (citação `arquivo:linha` em cada seção). Destinatário: quem opera (dono/manutenção). Comandos `flyctl` foram conferidos `flyctl version` v0.5.38 e `--help` reais; onde o CLI não oferece o comando, o runbook diz isso explicitamente em vez de inventar.

## 1. O que é o sistema e onde roda

- **App:** uma única Machine no Fly app `mestral-rpg`, região primária `iad`, URL pública `https://mestral-rpg.com.br` (`app/fly.toml:1-2`; hostname live confirmado por `flyctl status` em 30/12/2026).
- **Domínio próprio (D1):** canônico `https://mestral-rpg.com.br` (apex), `www.mestral-rpg.com.br` → 301 apex (GET/HEAD; `/api` e `/ws` não redirecionam; `CANONICAL_ORIGIN` em `app/fly.toml`), `https://mestral-rpg.fly.dev` segue como alias. Registros DNS do registro.br, certificados no Fly e como verificar: **`docs/operacao/dominio.md`**. Os certificados `mestral-rpg.com.br` e `www.mestral-rpg.com.br` foram emitidos em 30/12/2026 (`Issued`, Let's Encrypt) e o HTTP foi verificado no card V (`dominio.md` §5.1).
- **Processo:** `node scripts/start-runtime.mjs` (`app/Dockerfile:62`) → por padrão `node server/src/server.js`; com `LITESTREAM_ENABLED=true` → `litestream replicate -config litestream.yml -exec "node server/src/server.js"` (`app/scripts/start-runtime.mjs:12-21`). O entrypoint ajusta o dono de `/data` e desce para o usuário `node` via `gosu` (`app/Dockerfile:43-47`, `:61`).
- **Imagem:** multi-stage `node:22-bookworm-slim` (build Vite+PWA → runtime enxuto); contexto de build = pasta `app/` (`app/fly.toml:4-5`; `app/Dockerfile:1-18`, `:32-55`). Testes/docs ficam fora da imagem (`app/Dockerfile:48-55`).
- **Recursos:** `shared-cpu-1x`, 512 MB (`app/fly.toml:40-42`); porta interna 3000, HTTPS forçado (`app/fly.toml:26-28`).
- **Auto-stop/start:** `auto_stop_machines = "stop"`, `auto_start_machines = true`, `min_machines_running = 0` (`app/fly.toml:29-31`) — a Machine parada acorda sob demanda; sockets WS caem e o cliente reconecta (ver §7).
- **Healthcheck do Fly:** `GET /api/health` a cada 30 s, timeout 5 s, grace 10 s (`app/fly.toml:33-38`); o Docker tem `HEALTHCHECK` equivalente (`app/Dockerfile:59-60`).

Estado ao vivo (31/12/2026, `flyctl`): release **`v14` complete** (imagem `deployment-01MB7EG48Y2WN3MMTDTNWBDS20`, schema `014-auth-v2.sql`); releases `v1`–`v14` completas; volume `mestral_data` 1 GB em `iad`, criptografado, anexado à Machine `8745346b67d008` (parada por auto-stop, checks 1 total / 1 warning — o warning é esperado com a Machine parada).

## 2. Deploy

### 2.1 Manual (o caminho vigente)

De `app/` (contexto de build; `fly.toml`/`Dockerfile` vivem lá):

```bash
cd app
flyctl deploy --remote-only -a mestral-rpg
```

- `--remote-only` constrói no builder remoto do Fly (mesmo comando do workflow, `.github/workflows/deploy.yml:71-75`; fato do deploy anterior em `app/docs/fase-b/deploy-fly.md:141-143`).
- O `flyctl deploy` espera o release ficar saudável antes de concluir; em seguida confira o HTTP público:

```bash
curl -fsS https://mestral-rpg.com.br/api/health   # deve conter "status":"ok"
flyctl releases -a mestral-rpg                     # novo release no topo, status complete
flyctl logs -a mestral-rpg                         # sem startup_failed/fatal
```

- **Primeiro boot com banco novo:** as migrações `001`–`014` rodam no boot (`app/server/src/db.js:18-58`, aplicada em `openDb` `:60-71`); banco recém-criado em `/data/fase-b/mestral.db` nasce limpo e `/data/mestral.db` (antigo) fica intacto (`app/fly.toml:11-15`). A **014** é do auth v2 (card U4): `users` (`password_hash` nullable, `email_verified_at`), `user_identities`, `auth_tokens`, FKs de exclusão de conta em `events`/`rolls`/`messages`/`notes`/`campaign_sessions`/`combat_sessions` e convite por e-mail em `invites` — SQL em `app/docs/fase-b/auth-v2/modelo-auth.md` §3. **Rollback de versão NÃO reverte migrações já aplicadas** — voltar código sem conferir o schema pode quebrar; ver §3.

### 2.2 Pelo workflow (preparado e DESLIGADO)

`.github/workflows/deploy.yml` só roda por `workflow_dispatch` (`deploy.yml:32-36`) e **falha cedo se o secret `FLY_API_TOKEN` não existir** (`deploy.yml:61-68`). Em 30/12/2026 o secret não existe no repo (`docs/operacao/ci.md:105-110`). Para ativar: criar token de deploy limitado ao app (`flyctl tokens create deploy -a mestral-rpg`), gravar como secret do repositório com o nome `FLY_API_TOKEN` e disparar manualmente — passo a passo em `docs/operacao/ci.md:75-98`. O job roda o mesmo `flyctl deploy --remote-only -a mestral-rpg` de `app/` e confere `/api/health` por ~60 s (`deploy.yml:71-90`).

> Não há deploy automático em push (decisão ADR-0015, `.github/workflows/deploy.yml:3-8`). CI (testes/build/e2e) é `docs/operacao/ci.md`.

## 3. Rollback

**Não existe `flyctl rollback`** neste CLI (v0.5.38: `Error: unknown command "rollback"` — verificado). Rollback = recolocar a imagem de um release anterior:

```bash
flyctl releases -a mestral-rpg                 # anote a imagem do release anterior
flyctl deploy --image <imagem-do-release-anterior> -a mestral-rpg
```

É o procedimento já documentado em `.github/workflows/deploy.yml:27` e em `app/docs/fase-b/deploy-fly.md:28`, `:145`. Limites (importante):

- Rollback **não** reverte dados, config nem secrets (`app/docs/fase-b/deploy-fly.md:28`).
- Se o release ruim aplicou migração nova (001–014), a imagem anterior sobe contra o schema novo: confira `/api/health` (`schemaVersion`) e os logs antes de declarar encerrado; se divergir, restaure o banco de um backup (§5) **antes** de insistir no rollback de código.
- Depois do rollback, `flyctl releases` deve mostrar o novo deploy no topo; anote no histórico do incidente (§9).

## 4. Dados: volume, SQLite WAL e caminhos

| Dado | Caminho em produção | Evidência |
|---|---|---|
| Volume | `mestral_data` (1 GB, `iad`, criptografado) montado em `/data` | `app/fly.toml:22-24`; `flyctl volumes list` 30/12/2026 |
| Banco (novo) | `/data/fase-b/mestral.db` | `app/fly.toml:13` (`DB_PATH`) |
| Banco (antigo, intacto) | `/data/mestral.db` — **nunca** abrir com o app novo | `app/fly.toml:11-12` |
| Retratos (uploads) | `/data/fase-b/uploads` | `app/fly.toml:14` (`UPLOADS_DIR`) |
| Backups locais | `/data/fase-b/backups` | `app/fly.toml:15` (`BACKUPS_DIR`) |
| Modo do SQLite | WAL (`journal_mode = WAL`), `busy_timeout = 5000`, `synchronous = NORMAL`, FK ligadas | `app/server/src/db.js:65-68` |
| Defaults fora do Fly | `./data`, `./data/mestral.db`, `./data/uploads`, `./data/backups` | `app/server/src/config.js:32-35` |

- `DATA_DIR` é a raiz lógica; `DB_PATH`/`UPLOADS_DIR`/`BACKUPS_DIR` têm precedência quando definidos (`config.js:33-35`). Em produção os três apontam para a subpasta `fase-b` (isolamento do DB antigo).
- **WAL:** com `journal_mode=WAL` existem arquivos laterais `<db>-wal` e `<db>-shm` ao lado do banco; o `/api/health` expõe `walBytes` (`app/server/src/routes/health.route.js:125`, `:151`). **Nunca copie só o `.db` com o servidor escrevendo** — use o backup do §5 (que faz `VACUUM INTO`, consistente) ou pare a Machine antes de copiar o conjunto (`.db` + `-wal` + `-shm`).
- O boot corre `ANALYZE` + `PRAGMA optimize` e `foreign_key_check` após migrações (`db.js:48-57`); falha de boot aparece como `startup_failed` nos logs (`app/server/src/server.js:238-241`).

## 5. Backup e restore

### 5.1 Backup local (no volume, agendável manualmente)

```bash
# dentro do container (fly ssh console, §8) ou localmente com os mesmos env:
npm run backup        # app/package.json:20 -> app/scripts/backup.mjs
```

- O que faz: `VACUUM INTO` (cópia consistente mesmo com WAL ativo) + `PRAGMA integrity_check` + gzip em `BACKUPS_DIR/mestral-AAAAMMDDHHMMSS.db.gz` (`app/scripts/backup.mjs:1-4`, `:67-130`). Retenção automática por união: **7 diários + 4 semanais (ISO UTC) + 12 mensais** (`backup.mjs:2-3`, `:61-64`).
- O `/api/health` mostra o `lastBackupAt` mais recente (`health.route.js:83-99`, `:153`) — confira antes/depois de um backup manual.
- **Limite honesto:** backup local mora **no mesmo volume** que o banco. Protege contra corrupção/erro de escrita, não contra perda do volume/app. Backup externo (workflow diário baixando do Fly) **não existe neste repo** — está em `docs/operacao/ci.md` §4 como pendência do dono (ver §6; drift D3/D4 em `docs/auditoria-drift.md`).

### 5.2 Copiar um arquivo do volume com segurança

A Machine precisa estar **started** (auto-stop desligado na hora, ou `flyctl machine start` — §8). Duas vias conferidas no `flyctl` v0.5.38:

```bash
# via SFTP (recomendado para um .db.gz já consistente do backup local)
flyctl ssh sftp get /data/fase-b/backups/mestral-AAAAAAAAAAAAAA.db.gz ./ --app mestral-rpg

# via comando único (imprime no stdout; bom para conferir, não para binário grande)
flyctl ssh console -a mestral-rpg -C "ls -la /data/fase-b/backups"
```

(`flyctl ssh console`/`sftp` existem com `--app`/`-C`/`get`/`put` — conferido no `--help` em 30/12/2026.)

Regras: nunca copie o `.db` “vivo” sem o procedimento acima; prefira baixar um `mestral-*.db.gz` produzido por `npm run backup` (já passou por `integrity_check`). Guarde a cópia fora do repo (contém todos os dados da mesa; nunca commitar).

### 5.3 Restore (script versionado)

```bash
node scripts/restore.mjs <backup.db.gz> <dir> --force   # de app/; recusa sobrescrever sem --force
# equivalente: npm run restore -- <backup.db.gz> <dir> --force   (app/package.json:21)
```

- O que faz: descompacta, valida `integrity_check` e as tabelas obrigatórias (`schema_migrations`, `users`, `campaigns`) e escreve `<dir>/mestral.db` via temporário atômico (`app/scripts/restore.mjs:1-4`, `:21-58`).
- **Ordem segura em produção:** (1) backup do estado atual; (2) `flyctl machine stop` (auto-stop pode religar — considere `min_machines_running`/`scale count 0` durante a janela, §8); (3) copie o `.db` restaurado para `/data/fase-b/mestral.db` via `flyctl ssh sftp put` (remova `-wal`/`-shm` órfãos do par anterior); (4) suba e confira `/api/health` + logs. Nunca restaure por cima do banco antigo `/data/mestral.db`.

### 5.4 Litestream (opcional, desligado por padrão)

O binário v0.5.21 (SHA-256 fixado) entra na imagem (`app/Dockerfile:20-30`, `:54`) e `app/litestream.yml` replica **só** `/data/fase-b/mestral.db` para S3/R2 (`app/litestream.yml:3-13`, sync 1 s, retenção ligada `:14-15`) — mas só roda com `LITESTREAM_ENABLED=true` (`app/scripts/start-runtime.mjs:12-14`), que **não** está no `fly.toml`. Sem os secrets do §6, ligar a chave quebra o boot do replicador; mantenha desligado até o bucket existir.

## 6. Segredos (só nomes — nunca valores)

Estado ao vivo em 31/12/2026 (após o deploy do auth v2, U9): `flyctl secrets list -a mestral-rpg` mostra **`MAIL_FROM` e `RESEND_API_KEY`** (status `Deployed`, só nomes/digests); `GOOGLE_CLIENT_ID` mora no `[env]` do `app/fly.toml`. O app não tem segredo de sessão — token opaco em banco.

| Nome | Onde mora | Para que serve | Estado |
|---|---|---|---|
| `FLY_API_TOKEN` | GitHub Actions secret (não é Fly secret) |acorda/baixa backup e deploy pelo `deploy.yml` | **ausente** no repo em 30/12/2026 (`docs/operacao/ci.md:105-110`) |
| `LITESTREAM_BUCKET`, `LITESTREAM_ENDPOINT`, `LITESTREAM_REGION`, `LITESTREAM_ACCESS_KEY_ID`, `LITESTREAM_SECRET_ACCESS_KEY` | Fly secrets (`flyctl secrets set NOME=… -a mestral-rpg`) | destino S3/R2 do Litestream (§5.4) | não configurados; só necessários se ligar o Litestream (`app/litestream.yml:6-11`) |
| `GOOGLE_CLIENT_ID` | `[env]` do `app/fly.toml` (**não é segredo**) | `aud` do ID token do Google (auth v2, ADR-0016) | **definido** em `app/fly.toml`: `971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com` (client Web criado pelo dono em 30/12/2026). Vazio ⇒ `providers.google=false` em `/api/auth/status` e `503 google_unavailable` |
| `RESEND_API_KEY` | **Fly secret** (`flyctl secrets set RESEND_API_KEY=… -a mestral-rpg`) | envio de e-mail (verificação, redefinição, convite, exclusão — ADR-0017) | **Deployed** (dono, 30/12/2026). Ausente em produção ⇒ `providers.email=false` e `503 mail_unavailable` nas rotas de envio |
| `MAIL_FROM` | **Fly secret** (`flyctl secrets set MAIL_FROM=… -a mestral-rpg`) — a arquitetura previa `[env]`, o dono gravou como secret | remetente dos e-mails | **Deployed** (dono, 30/12/2026), valor `Mestral RPG <nao-responda@mestral-rpg.com.br>`. Ausente ⇒ `email=false` / `503 mail_unavailable` |
| `MAIL_LINK_BASE` | `[env]` (opcional) | base dos links de e-mail | padrão = `CANONICAL_ORIGIN` (`https://mestral-rpg.com.br`); em produção, cair em `localhost` (sem `MAIL_LINK_BASE` nem `CANONICAL_ORIGIN`) desliga o provedor e loga `config_warning` (`app/server/src/config.js` FIX-S/SA-09) |

> **Ordem de implantação do auth v2 (DL-02, `app/docs/fase-b/auth-v2/arquitetura-auth.md` §8):** publicar `GOOGLE_CLIENT_ID`/`MAIL_FROM` no `[env]` e `RESEND_API_KEY` nos secrets **antes** de subir a imagem com a 014; testar cadastro/convite reais; só então o cliente aposenta o setup. Guardar os registros DNS de e-mail no registro.br conforme `docs/operacao/dominio.md` §7.

### 6.1 Auth v2 — envs, consoles e fluxo de e-mail (operado em 31/12/2026)

**Envs que ligam o auth v2** (`app/server/src/config.js:94-141`; nada disso derruba o boot — valor ausente desliga o recurso):

- `GOOGLE_CLIENT_ID` (público, `[env]` do `fly.toml`) → `providers.google`. Fluxo por **ID token** do GIS: **não** usa `client_secret` e **não** há `redirect_uri`.
- `RESEND_API_KEY` (Fly secret) + `MAIL_FROM` (Fly secret) → `providers.email`. Em `NODE_ENV=production` o transporte é **sempre** `resend`; `MAIL_TRANSPORT`/`MAIL_STUB_FILE` são ignorados em produção (stub `memory`/`file` **só** em teste/e2e, para capturar os links em `/api/test/mail-outbox`).
- `MAIL_LINK_BASE` (opcional; padrão `CANONICAL_ORIGIN`) → links dos e-mails apontam para `https://mestral-rpg.com.br`.

**Conferir o estado (só nomes, nunca valores):**

```bash
flyctl secrets list -a mestral-rpg          # MAIL_FROM, RESEND_API_KEY (Deployed)
curl -sS https://mestral-rpg.com.br/api/auth/status
# esperado: {"setupRequired":false,"providers":{"google":true,"email":true}}
```

**Console do Google (identidade):** Cloud Console → *APIs & Services → Credentials* → OAuth 2.0 Client ID tipo **Web** `971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0…`:

- **Origens JavaScript autorizadas:** `https://mestral-rpg.com.br`, `https://www.mestral-rpg.com.br`, `https://mestral-rpg.fly.dev`, `http://localhost:5173` (sem `redirect_uri` — o GIS devolve ID token no popup). Origem ausente ⇒ o botão «Continuar com o Google» falha no GIS (`401 google_token_invalid`/erro de origem).
- O app precisa estar **publicado (Production)** no app OAuth (senão só contas de teste entram), e o `client_secret` que circulou no chat deve ser **rotacionado/removido** — o GIS não o usa (`docs/operacao/dominio.md` §7; checklist §8.1 da `arquitetura-auth.md`).
- Falha do Google em runtime: `503 google_unavailable` (JWKS `www.googleapis.com/oauth2/v3/certs` fora/timeout) — o login por e-mail e senha não depende do Google (§9 item 8).
- **CSP e GIS:** o header CSP libera `script-src https://accounts.google.com/gsi/client`, `frame-src`/`connect-src https://accounts.google.com/gsi/`, `style-src https://accounts.google.com/gsi/style` e o hash `'sha256-88QphsXJQwxKP9xXR175ZSMzpaq6Swzj9u3QQ+G2Wig='` do `<style>` inline que o próprio GIS injeta ao abrir o prompt (achado e correção do U9 em `app/server/src/app.js`; **sem** `unsafe-inline`). Se o Google mudar esse CSS, o console do browser mostra violação de `style-src` — copiar o hash sugerido na mensagem e atualizar o header; não usar `unsafe-inline`.

**Console do Resend (e-mail):** painel → *Domains*: o domínio de envio precisa estar **Verified**; os registros DNS (MX/SPF/DKIM/DMARC) são os que o painel mostrar, conforme `docs/operacao/dominio.md` §7 (não inventar valores; não tocar nos 5 registros do D1). API key só com permissão de envio, restrita ao domínio, gravada como `RESEND_API_KEY` (§6). Sem isso os e-mails não chegam, mas o app responde `202` uniforme nas rotas públicas e loga `mail.failed` (§9 item 7).

**Links de e-mail e redefinição de senha:** os links usam `https://mestral-rpg.com.br` (`/confirmar-email?token=…`, `/redefinir-senha?token=…`, `/convite/<token>`). A tela `/redefinir-senha` **confere o token na montagem** por `GET /api/auth/reset-password/:token/verify` (FIX-W1 — público, só leitura, sempre `200 {valido:true}` ou `{valido:false,motivo}`, sem consumir) e só abre o formulário com `valido:true`; o `POST /api/auth/reset-password` consome o token (single-use, 30 min) e devolve `410 link_invalid` para inválido/expirado/usado. Token fora do formato (`^[A-Za-z0-9_-]{43}$`) é recusado no cliente sem chamar o servidor.

```bash
flyctl secrets list -a mestral-rpg          # SÓ nomes/digests — nunca imprima valor
flyctl secrets set NOME=valor -a mestral-rpg # grava e reinicia as Machines gerenciadas
```

Nunca coloque valor de segredo em doc, log, commit ou comentário; registre só o nome, como em `app/docs/fase-b/deploy-fly.md:153-165`.

## 7. Logs e observabilidade

- **Logs do app:** JSON estruturado em stdout, um objeto por linha (`ts`, `level`, `request_id`, `user_id`, `campaign_id`, `method`, `route`, `status`, `duration_ms`, `code`, `msg`) — `app/server/src/logger.js:59-66`; formato por requisição em `app/server/src/app.js:269-279`; nível via `LOG_LEVEL` (padrão `info`, `app/server/src/config.js:68`). Em produção `LOG_LEVEL=info` (`app/fly.toml:17`).
- **Ver:** `flyctl logs -a mestral-rpg`. Mensagens-chave: `server_started`/`server_stopped` (`server.js:67`, `:113`), `startup_failed` (`server.js:239`), `shutdown_timeout`/`shutdown_error` (`server.js:100`, `:116`), `request_error` 5xx (`app.js:269-284`), `ws_connected`/`ws_disconnected`/`ws_connection_rejected` (`ws.js:363-427`).
- **Health:** `GET /api/health` público (cache 5 s, 120/min por IP) — `200 {status:"ok", rssMb, wsClients, db:{ok,readonly,writable}, dbBytes, walBytes, schemaVersion, lastBackupAt}` ou `503` quando DB ilegível/readonly/não-gravável ou `DATA_DIR` não-gravável (`health.route.js:119-156`, `:310-313`; sonda de escrita real `:23-53`). É o mesmo endpoint do healthcheck do Fly e do Docker (§1).
- **Métricas:** `GET /api/metrics` em texto Prometheus (`mestral_up`, `mestral_db_bytes`, `mestral_ws_clients`, HTTP por status/código…) — `health.route.js:179-295`, `:318-322`. Público e só com agregados operacionais (sem ids/conteúdo) — risco aceito documentado em `health.route.js:176-178`. **Não há** alerta `MestralOOM`/Grafana neste repo (ver drift em `docs/auditoria-drift.md`): o sinal disponível é `rssMb` no health e `mestral_rss_bytes` nas métricas.
- **Checklist de conferência rápida:** `curl -fsS https://mestral-rpg.com.br/api/health` → `status:"ok"`; `flyctl status -a mestral-rpg` → checks sem falha (1 warning com Machine parada é o auto-stop); `flyctl logs -a mestral-rpg` sem `startup_failed`/`request_error` recorrente.

## 8. Escalar, parar, iniciar, reiniciar

Atenção ao desenho: **1 Machine process group `app`** com volume SQLite — o banco é arquivo único no volume; escalar para `count > 1` criaria Machines sem o mesmo volume (não compartilhar o `.db`). Só aumente count com decisão arquitetural própria (fora deste runbook).

```bash
flyctl scale show -a mestral-rpg                 # tamanho/contagem atuais
flyctl machine list -a mestral-rpg               # id/estado da Machine app
flyctl machine start <id> -a mestral-rpg         # acordar manualmente (auto-start faz o mesmo sob tráfego)
flyctl machine stop <id> -a mestral-rpg          # parar (auto-stop também para sozinho)
flyctl machine restart <id> -a mestral-rpg       # reinício gracioso (SIGTERM -> close com teto 10 s, server.js:12,77-126)
flyctl scale count 0 -a mestral-rpg              # parar tudo (destrói Machines; volume permanece) — janela de manutenção
flyctl scale vm shared-cpu-1x -a mestral-rpg     # redimensionar (512 MB é o [[vm]] de fly.toml:40-42)
```

Comandos conferidos no `--help` do flyctl v0.5.38 (`scale show/count/vm`, `machine start/stop/restart/list`). Encerramento do app é gracioso com teto `SHUTDOWN_TIMEOUT_MS` (padrão 10 s) e sai 1 se estourar (`app/server/src/server.js:12`, `:31`, `:138-230`) — é o que o Fly espera ao parar/substituir a Machine.

## 9. Incidente — checklist curto

1. **Confirme:** `curl -fsS https://mestral-rpg.com.br/api/health`; `flyctl status -a mestral-rpg`; `flyctl logs -a mestral-rpg` (procure `startup_failed`, `request_error`, `shutdown_timeout`).
2. **Health 503 / DB:** olhe `db.readonly`/`db.writable`, `dbBytes`/`walBytes` e `schemaVersion` no corpo; volume cheio ou montado RO derruba o 200 (`health.route.js:128-131`). Não edite o `.db` à mão.
3. **Release ruim:** rollback pela imagem anterior (§3) — **sem** `flyctl rollback` (não existe). Se houve migração, confira schema antes; em último caso restaure backup (§5.3) com a Machine parada.
4. **Dados:** antes de qualquer troca, `npm run backup` (§5.1) e baixe o `.db.gz` (§5.2). Nunca copie o `.db` vivo sem `VACUUM INTO`/parada.
5. **Segredos:** só nomes via `flyctl secrets list` (§6); valor vazado = rotacionar com `flyctl secrets set` e registrar o nome.
6. **WS mudo:** cliente reconecta e refaz `subscribe` + replay por `after` (contrato em `docs/api/referencia.md` §WS); no servidor, veja `wsClients` no health e `ws_connection_rejected` nos logs (4401 sessão, 4403 origin, 4408 teto de sockets).
7. **E-mail não chega (auth v2):** `flyctl secrets list -a mestral-rpg` mostra `RESEND_API_KEY`? (ausente ⇒ `503 mail_unavailable` nas rotas de envio, `providers.email=false` em `/api/auth/status`). `flyctl logs` procura `mail.failed`/`mail.provider_missing` (nunca contém o destinatário). DNS: `nslookup -type=txt <nome>.mestral-rpg.com.br 8.8.8.8` para SPF/DKIM e `_dmarc` (valores conforme `docs/operacao/dominio.md` §7). Para convite: a lista de convites mostra `emailSentLast=false` (o GM usa «Reenviar»).
8. **Google indisponível (`503 google_unavailable`):** conferir `GOOGLE_CLIENT_ID` no `[env]` e `flyctl logs` por `auth.google`/`google_unavailable` (JWKS `www.googleapis.com/oauth2/v3/certs` fora do ar/timeout). O login por e-mail e senha não depende do Google — avisar os usuários e aguardar; o JWKS é recapado automaticamente.
9. **Encerre registrando:** release afetada (`flyctl releases`), causa (código/dados/config), ação tomada e o que conferir depois (health + logs limpos por alguns minutos).

## 10. Catálogo SRD e tradução PT-BR (fases 1 e 2 — condições e magias nv 0–3)

- **Onde vive:** o snapshot EN canônico é `app/server/catalog/srd-5.2.1.json` (intocado); a tradução é um **overlay separado** em `app/server/catalog/pt-BR/catalog.pt-BR.json` (**198 entradas**: fase 1 = 15 condições; fase 2 = 183 magias nv 0–3, 176 com `nomePt` + 183 `descricaoPt` + 59 `campos.higher_level`; manifesto com sha256 em `manifest.pt-BR.json`, `entries: 198`). Ainda só EN: 52 registros restantes da fase 1 (skills 18, weapon-masteries 8, feats 17, species 9) e as fases 3–5. O contrato está em `app/docs/fase-b/traducao-srd/proposta.md`.
- **API (aditiva):** buscas e fichas ganham `nomePt` (em `results[]`) e `entry.i18n` (`locale`, `nomePt`, `descricaoPt`, `campos`); `entry.name` e `entry.record` seguem em EN. `GET /api/catalog/license` (público) traz em `modifications` a indicação de tradução parcial (exigência CC BY 4.0) — a página `/licenca` exibe o mesmo texto.
- **Gate:** `npm run lint:i18n -w server` (dentro do job `test-server` do CI) valida o overlay (números EN ⊆ PT, nomes canônicos EN preservados, sem placeholder). Ver `docs/operacao/ci.md` §1.1.
- **Conferir em produção (só leitura):** `curl -s https://mestral-rpg.com.br/api/catalog/license` (público) e, autenticado, `GET /api/catalog/search?q=caido` → 1º resultado `Prone`/`nomePt: "Caído"`; `GET /api/catalog/entries/conditions/prone` → `i18n.locale = "pt-BR"` com `name`/`record` em EN. As rotas de catálogo exigem sessão (sem cookie → `401`).
- **Não fazer:** editar o snapshot EN ou os campos mecânicos do overlay para "consertar" tradução — o gate e os testes de invariantes apontam o erro; corrigir o overlay (`catalog.pt-BR.json` + `manifest.pt-BR.json` sha256) e rodar `lint:i18n` + testes.

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` → auth v2 (env/secrets, Google, Resend, checklist do dono).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` → rotas do auth v2 e código de erro que aparece nos logs.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` → app/região/env/volume/healthcheck/VM.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\Dockerfile` → estágios, entrypoint gosu, `CMD start-runtime`, healthcheck Docker.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\scripts\start-runtime.mjs` · `backup.mjs` · `restore.mjs` → processo, backup VACUUM+retenção, restore validado.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` · `db.js` · `logger.js` · `server.js` → env/defaults, WAL/migrações, logs JSON, shutdown gracioso.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\health.route.js` → `/api/health` e `/api/metrics`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\deploy.yml` · `docs\operacao\ci.md` → deploy desligado, `FLY_API_TOKEN`, health pós-deploy.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` → fatos herdados do app Fly original e rollback por imagem.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\api\referencia.md` → contrato HTTP/WS consumido pelos clientes (retomada WS).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md` → proposta do overlay `pt-BR` (formato, regra de não-traduzir, CC BY 4.0, gate `lint:i18n`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json` · `manifest.pt-BR.json` · `nomes-canonicos-EN.json` · `glossario.json` → overlay das fases 1–2, manifesto e glossário fixo.
