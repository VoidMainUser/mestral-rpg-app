# V · Verificação do domínio próprio `mestral-rpg.com.br` — DNS, certificados e HTTPS

- **Card:** t_1e846af1 (V) · **Data:** 2026-12-30 (16:19–16:25 BRT / 19:19–19:25 UTC) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`)
- **Escopo:** verificar propagação pública (8.8.8.8 / 1.1.1.1), emissão dos certificados no Fly e HTTPS de ponta a ponta (apex, `www`, `.fly.dev`). Nenhum código/config do app foi alterado.
- **Resultado:** **OK** — apex e `www` com certificados `Issued` (Let's Encrypt), apex 200, `www` 301 → apex (preservando caminho/query), `/api/health` 200 no apex e no `www`, `.fly.dev` 200.

## 1 · Propagação DNS pública

Saídas reais de `nslookup` (30/12/2026, ~16:24 BRT):

```
$ nslookup -type=A mestral-rpg.com.br 8.8.8.8
Nome:    mestral-rpg.com.br
Address:  66.241.124.142

$ nslookup -type=AAAA mestral-rpg.com.br 8.8.8.8
Nome:    mestral-rpg.com.br
Address:  2a09:8280:1::272:b3c9:0

$ nslookup www.mestral-rpg.com.br 8.8.8.8
Nome:    gndlrlk.mestral-rpg.fly.dev
Address:  66.241.124.142
Aliases:  www.mestral-rpg.com.br
```

Via `1.1.1.1` (16:19 BRT): apex A `66.241.124.142`, apex AAAA `2a09:8280:1::272:b3c9:0`, `www` CNAME `gndlrlk.mestral-rpg.fly.dev` → `66.241.124.142` / `2a09:8280:1::272:b3c9:0`.

CNAMEs ACME (16:24 BRT, `1.1.1.1`; já presentes em `8.8.8.8` às 16:19):

```
_acme-challenge.mestral-rpg.com.br    canonical name = mestral-rpg.com.br.gndlrlk.flydns.net
_acme-challenge.www.mestral-rpg.com.br canonical name = www.mestral-rpg.com.br.gndlrlk.flydns.net
```

Observação de propagação: às 16:19 BRT o `8.8.8.8` ainda retornava NXDOMAIN para `A www` e o `1.1.1.1` ainda retornava NXDOMAIN para os `_acme-challenge`; ambos passaram a resolver no mesmo período (cache de resolvedores, como o TTL 3600 previsto). Não havia `dig` instalado no host — usado `nslookup` contra 8.8.8.8 e 1.1.1.1.

## 2 · Certificados no Fly (`flyctl` v0.5.38)

`flyctl auth whoami` → `deus.inflames@gmail.com`.

Evolução registrada:
- 16:19 BRT: `certs list` → apex `Issuing...`, `www` `Issued`; `certs check www` → `Issued` (Let's Encrypt, `rsa-2048,ecdsa-p384`).
- 16:19–16:22 BRT: `certs check apex` repetido a cada ~30 s → `Issuing...`.
- 16:22 BRT (~3 min após a propagação): apex `Issued`.

Estado final (16:24 BRT):

```
$ flyctl certs list -a mestral-rpg
HOSTNAME                       SOURCE     STATUS
mestral-rpg.com.br             Fly        Issued
www.mestral-rpg.com.br         Fly        Issued
```

```
$ flyctl certs show mestral-rpg.com.br -a mestral-rpg
  Status                  = Issued
  Hostname                = mestral-rpg.com.br
  Certificate Authority   = Let's Encrypt
  Issued                  = rsa-2048,ecdsa-p384
  Added to App            = 2 minutes ago
  Expires                 = 2 months from now
✓ Certificate is verified and active

$ flyctl certs show www.mestral-rpg.com.br -a mestral-rpg
  Status                  = Issued
  Hostname                = www.mestral-rpg.com.br
  Certificate Authority   = Let's Encrypt
  Issued                  = rsa-2048,ecdsa-p384
  Added to App            = 6 minutes ago
  Expires                 = 2 months from now
✓ Certificate is verified and active
```

## 3 · HTTPS de ponta a ponta

### Apex — `https://mestral-rpg.com.br/` → **200**

```
$ curl -IsS https://mestral-rpg.com.br
HTTP/1.1 200 OK
content-type: text/html; charset=utf-8
content-length: 6044
cache-control: no-cache
x-content-type-options: nosniff
referrer-policy: same-origin
x-frame-options: DENY
content-security-policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
strict-transport-security: max-age=31536000; includeSubDomains
server: Fly/4477299af (2026-12-18)
via: 1.1 fly.io, 1.1 fly.io
fly-request-id: 01MB46JNY08TVHA9MNMK946VJZ-gru
```

TLS: handshake Schannel concluído sem `-k`, ALPN `http/1.1`; certificado Let's Encrypt emitido pelo Fly (`certs show` acima).

### Health no apex — **200**

```
$ curl -sS https://mestral-rpg.com.br/api/health
{"status":"ok","rssMb":87,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":479232,"walBytes":61832,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}
```

### `www` — **301 → apex** (caminho/query preservados)

```
$ curl -IsS 'https://www.mestral-rpg.com.br/rota?x=1'
HTTP/1.1 301 Moved Permanently
location: https://mestral-rpg.com.br/rota?x=1
content-security-policy: default-src 'self'; ...
strict-transport-security: max-age=31536000; includeSubDomains
```

```
$ curl -IsS https://www.mestral-rpg.com.br
HTTP/1.1 301 Moved Permanently
location: https://mestral-rpg.com.br/
```

### API no `www` — **não redireciona (200)**

```
$ curl -sS https://www.mestral-rpg.com.br/api/health
{"status":"ok","rssMb":87,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":479232,"walBytes":61832,"schemaVersion":"013-death-save-events.sql","lastBackupAt":null}
```

### `.fly.dev` — **200** (alias mantido)

```
$ curl -IsS https://mestral-rpg.fly.dev
HTTP/1.1 200 OK
content-type: text/html; charset=utf-8
content-length: 6044
server: Fly/4477299af (2026-12-18)
```

## 4 · Pendências / observações

- Nada pendente de DNS, certificado ou HTTPS nesta verificação.
- O registro `strict-transport-security` já vem com `max-age=31536000; includeSubDomains` no apex, `www` e `.fly.dev`.
- O host Windows retorna `curl: (23) client returned ERROR on write` ao usar `-o /dev/null` via MSYS; o código HTTP foi lido com `-w '%{http_code}'` e confirmado com `-IsS` (200). Não é erro do servidor.
- Fora do escopo (inalterado): registros de e-mail (Resend) e cookie/sessão compartilhada entre `.fly.dev` e domínio novo (sessões independentes por design).

SOURCES
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` — documentação operacional do domínio (atualizada com a seção «Verificação»)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\dominio-dns.md` — registro do card D1 (criação dos certs, tabela DNS, deploy v7)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` — config do app (`CANONICAL_ORIGIN`, ingress)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js` — redirect www→apex (fora de `/api`/`/ws`)
