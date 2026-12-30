# D1 · Domínio próprio `mestral-rpg.com.br` — Fly + registros DNS (registro.br) + ajuste de origem

- **Card:** t_250ed075 (D1) · **Data:** 2026-12-30 · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`)
- **Escopo:** criar certificados dos domínios no Fly, entregar a tabela de registros DNS do registro.br, aceitar o domínio novo no app, decidir canônico/redirect, deploy e documentação.
- **Não feito por decisão do card:** verificação/emissão do certificado (depende dos registros que o dono digitar no registro.br) e registros de e-mail (ficam para os cards de e-mail/Resend).

## 1 · Fly: IPs e certificados (saídas reais, 30/12/2026, flyctl v0.5.38)

```
$ flyctl ips list -a mestral-rpg
 VERSION │ IP                      │ TYPE                       │ REGION │ NETWORK │ CREATED AT
 v6      │ 2a09:8280:1::272:b3c9:0 │ public ingress (dedicated) │ global │         │ Dec 27 2026 04:57
 v4      │ 66.241.124.142          │ public ingress (shared)    │        │         │ N/A
```

```
$ flyctl certs add mestral-rpg.com.br -a mestral-rpg
✓ Certificate created for mestral-rpg.com.br
Recommended DNS setup:
  A    mestral-rpg.com.br → 66.241.124.142
  AAAA mestral-rpg.com.br → 2a09:8280:1::272:b3c9:0

$ flyctl certs add www.mestral-rpg.com.br -a mestral-rpg
✓ Certificate created for www.mestral-rpg.com.br
Recommended DNS setup:
  A    www.mestral-rpg.com.br → 66.241.124.142
  AAAA www.mestral-rpg.com.br → 2a09:8280:1::272:b3c9:0
```

```
$ flyctl certs show mestral-rpg.com.br -a mestral-rpg
  Status                  = Not verified
  Hostname                = mestral-rpg.com.br
! No AAAA records were found for your domain
  Add AAAA records pointing to your app's IPv6 addresses, or add a _fly-ownership TXT record to verify domain ownership

$ flyctl certs show www.mestral-rpg.com.br -a mestral-rpg
  Status                  = Not verified
  Hostname                = www.mestral-rpg.com.br
! No AAAA records were found for your domain
```

`flyctl certs setup` (registros exatamente como o Fly pede):

```
DNS Setup Options for mestral-rpg.com.br
  A    mestral-rpg.com.br → 66.241.124.142
  AAAA mestral-rpg.com.br → 2a09:8280:1::272:b3c9:0
  ACME DNS Challenge
     CNAME _acme-challenge.mestral-rpg.com.br → mestral-rpg.com.br.gndlrlk.flydns.net.
  Ownership TXT Record (só exigido sem IPv6 / atrás de CDN)
     TXT _fly-ownership.mestral-rpg.com.br → app-gndlrlk

DNS Setup Options for www.mestral-rpg.com.br
  2. CNAME Record
     CNAME www.mestral-rpg.com.br → gndlrlk.mestral-rpg.fly.dev
  ACME DNS Challenge
     CNAME _acme-challenge.www.mestral-rpg.com.br → www.mestral-rpg.com.br.gndlrlk.flydns.net.
  Ownership TXT Record (só exigido sem IPv6 / atrás de CDN)
     TXT _fly-ownership.www.mestral-rpg.com.br → app-gndlrlk
```

```
$ flyctl certs list -a mestral-rpg
HOSTNAME                       SOURCE     STATUS
mestral-rpg.com.br             Fly        Not verified
www.mestral-rpg.com.br         Fly        Not verified
```

- `nslookup mestral-rpg.fly.dev` e `nslookup gndlrlk.mestral-rpg.fly.dev` → ambos `66.241.124.142` / `2a09:8280:1::272:b3c9:0` (os dois alvos de CNAME do `www` funcionam; usamos o recomendado pelo Fly).
- Nenhum certificado `*.fly.dev` foi alterado; nenhum secret novo foi criado (`flyctl secrets list` vazio antes e depois — `CANONICAL_ORIGIN` é env não-secreto no `fly.toml`).

## 2 · Tabela entregue ao dono (registro.br, ZONA DNS modo avançado — 5 registros)

| TIPO | NOME | DADOS | Para quê |
|---|---|---|---|
| `A` | `@` | `66.241.124.142` | IPv4 shared do app (apex) |
| `AAAA` | `@` | `2a09:8280:1::272:b3c9:0` | IPv6 dedicated do app (apex) |
| `CNAME` | `www` | `gndlrlk.mestral-rpg.fly.dev` | `www` → app |
| `CNAME` | `_acme-challenge` | `mestral-rpg.com.br.gndlrlk.flydns.net` | validação ACME do certificado do apex |
| `CNAME` | `_acme-challenge.www` | `www.mestral-rpg.com.br.gndlrlk.flydns.net` | validação ACME do certificado do `www` |

Textos completos, notas de TTL, "SALVAR ALTERAÇÕES" e aviso de que MX/SPF/DKIM/DMARC virão nos cards de e-mail: `docs/operacao/dominio.md` §2.

## 3 · App — origem e canônico

- **Onde a origem é validada (achado):** não existe allowlist nem `PUBLIC_URL`/`BASE_URL`. `auth.js:11 isOriginAllowed`, `app.js:125 checkMutationOrigin` e `ws.js:418-432` comparam o **host** de `Origin` com o header `Host`. Logo, qualquer domínio que chegue ao app com `Host` preservado (o Fly preserva) é aceito — `https://mestral-rpg.com.br` e `https://www.mestral-rpg.com.br` funcionam sem remover `https://mestral-rpg.fly.dev`. Nenhuma alteração foi necessária na validação.
- **Decisão de canônico:** `CANONICAL_ORIGIN = "https://mestral-rpg.com.br"` em `app/fly.toml` `[env]`. Com isso o app faz **301 `www` → apex** em `GET`/`HEAD` fora de `/api` e `/ws`, preservando caminho e query (`app/server/src/app.js:199-218`; leitura em `config.js`). `/api/*` e `/ws` não redirecionam (301 em POST quebraria `Origin` × `Host`; WS fica no host aberto). `mestral-rpg.fly.dev` **não** redireciona: alias mantido (PWA instalado, smoke e e2e). Sem a env, o recurso fica desligado.
- **Arquivos alterados no app:** `app/server/src/config.js` (+`canonicalOrigin`/`canonicalHost`), `app/server/src/app.js` (+redirect), `app/server/test/dominio.test.js` (novo, 4 testes), `app/fly.toml` (+`CANONICAL_ORIGIN`).

## 4 · Testes e deploy

```
$ cd app/server && npm test
 Test Files  21 passed (21)
      Tests  115 passed (115)
   Duration  5.12s
```

(antes do card: 111 testes em 20 arquivos, conforme `evidencia/pos-fase-b/deploy-q.md`; agora 115 em 21 = +4 do `dominio.test.js`. A primeira execução falhou 1 assert do teste novo — `POST /api/auth/logout` sem sessão responde **204**, não 401 — corrigido para aceitar `204`/`401` e exigir "não 403"; reexecução 115/115 verdes.)

```
$ cd app && flyctl deploy --remote-only -a mestral-rpg
image: registry.fly.io/mestral-rpg:deployment-01MB45GA2FYZJPXV1RNDR03SR2
✔ Machine 8745346b67d008 is now in a good state
✓ DNS configuration verified
```

- `flyctl status -a mestral-rpg`: release **v7**, Machine `8745346b67d008` started, checks **1 total, 1 passing**.
- `curl -sSI https://mestral-rpg.fly.dev/` → **200**; `curl -sS https://mestral-rpg.fly.dev/api/health` → `{"status":"ok","db":{"ok":true,...},"schemaVersion":"013-death-save-events.sql",...}`.
- Volume `mestral_data` e segredos preservados (deploy rolou a Machine existente sem recriar; banco em `/data/fase-b/mestral.db` respondeu ok).
- Redirect `www` não verificável sobre HTTPS ainda (certificado `Not verified` sem DNS); o comportamento está coberto por teste de unidade/inject (`dominio.test.js`), e será exercitado no `curl -Is https://www.mestral-rpg.com.br` depois dos registros.

## 5 · Como verificar quando o dono cadastrar os registros

Ver `docs/operacao/dominio.md` §5: `nslookup` em 8.8.8.8 → `flyctl certs check mestral-rpg.com.br -a mestral-rpg` / `www` → `curl -Is https://mestral-rpg.com.br`, `curl -Is https://www.mestral-rpg.com.br`, `curl -sS https://mestral-rpg.com.br/api/health`, `curl -Is https://mestral-rpg.fly.dev`.

SOURCES
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` — tabela DNS, o que está no Fly, canônico/redirect e como verificar
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\runbook.md` — operação do app no Fly (URL pública e domínio próprio)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js` — hook de redirect e checagem de Origin
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` — `CANONICAL_ORIGIN`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\dominio.test.js` — testes
