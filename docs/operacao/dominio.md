# Domínio próprio `mestral-rpg.com.br` — Fly.io + registro.br

> Fonte dos valores abaixo: saída **real** de `flyctl ips list`, `flyctl certs setup` e `flyctl certs show` do app `mestral-rpg` em 30/12/2026 (v0.5.38). Nada aqui foi inventado. Registro da execução: `evidencia/pos-fase-b/dominio-dns.md`.

## 1 · Situação

| Item | Valor |
|---|---|
| App Fly | `mestral-rpg` (região `iad`, volume `mestral_data`) |
| IPv4 (shared) | `66.241.124.142` |
| IPv6 (dedicated) | `2a09:8280:1::272:b3c9:0` |
| Domínio canônico | **`https://mestral-rpg.com.br`** (apex) |
| Alias mantido | `https://mestral-rpg.fly.dev` (continua servindo; PWAs instalados, smoke e e2e apontam para ele) |
| `www` | `https://www.mestral-rpg.com.br` → **301** para o apex (GET/HEAD; ver §4) |
| Certificados TLS | `mestral-rpg.com.br` e `www.mestral-rpg.com.br` — **emitidos** em 30/12/2026 (Let's Encrypt, via Fly; ver §5.1 «Verificação») |
| Zona DNS (registro.br) | 5 registros salvos pelo dono em 30/12/2026 (A/AAAA apex, CNAME `www`, CNAME `_acme-challenge`, CNAME `_acme-challenge.www`) — propagados e verificados (§5.1) |

Certificados criados no D1 (saída de `flyctl certs list -a mestral-rpg` — estado naquele momento; emitidos depois, ver §5.1):

```
HOSTNAME                       SOURCE     STATUS
mestral-rpg.com.br             Fly        Not verified
www.mestral-rpg.com.br         Fly        Not verified
```

O certificado `*.fly.dev` do edge não foi tocado.

## 2 · Registros a digitar no registro.br (ZONA DNS · modo avançado)

No painel do registro.br: **ZONA DNS** → modo **avançado** → digitar cada linha abaixo → **SALVAR ALTERAÇÕES**.
O nome é relativo a `mestral-rpg.com.br` (o painel mostra o nome completo ao lado).

| TIPO | NOME | DADOS | Para quê |
|---|---|---|---|
| `A` | `@` (ou vazio / `mestral-rpg.com.br`) | `66.241.124.142` | IPv4 (shared ingress) do app Fly — tráfego do apex |
| `AAAA` | `@` (ou vazio / `mestral-rpg.com.br`) | `2a09:8280:1::272:b3c9:0` | IPv6 (dedicated ingress) do app Fly — tráfego do apex; também dispensa o TXT de posse |
| `CNAME` | `www` | `gndlrlk.mestral-rpg.fly.dev` | Aponta `www.mestral-rpg.com.br` para o app (alvo recomendado pelo `fly certs setup`; `mestral-rpg.fly.dev` resolve para os mesmos IPs e também funcionaria) |
| `CNAME` | `_acme-challenge` | `mestral-rpg.com.br.gndlrlk.flydns.net` | Validação ACME (DNS-01) do certificado do apex — pedido literal do `fly certs setup mestral-rpg.com.br` |
| `CNAME` | `_acme-challenge.www` | `www.mestral-rpg.com.br.gndlrlk.flydns.net` | Validação ACME (DNS-01) do certificado do `www` — pedido literal do `fly certs setup www.mestral-rpg.com.br` |

Notas:

- **Total: 5 registros** (`A`, `AAAA`, 3 × `CNAME`).
- Se o formulário do registro.br exigir ponto final nos destinos `CNAME`, use `gndlrlk.mestral-rpg.fly.dev.`, `mestral-rpg.com.br.gndlrlk.flydns.net.` e `www.mestral-rpg.com.br.gndlrlk.flydns.net.` — é o mesmo destino.
- Os dois `_acme-challenge` são o que o Fly pediu para emitir o certificado **antes** de o tráfego apontar para o app. Mantenha-os: com eles a emissão ocorre assim que o DNS propagar, sem esperar visita ao site.
- **Não** crie `CNAME` no apex (`@`): o registro.br não permite CNAME na raiz e o apex usa `A` + `AAAA`.
- **Opcional:** `TXT _fly-ownership` → `app-gndlrlk`. O próprio Fly diz que só é necessário sem IPv6 ou atrás de CDN/proxy; como o `AAAA` será cadastrado, **não é necessário** aqui.
- **TTL:** o padrão do registro.br é 3600 s (1 h). O Fly recomenda TTL baixo na migração, mas não é obrigatório; mudanças podem levar de **minutos a algumas horas** para propagar (cache dos resolvedores). Só depois disso o `flyctl certs check` tende a passar.
- **E-mail (MX/SPF/DKIM/DMARC) NÃO entra aqui.** Foi cadastrado depois, no card de e-mail/Resend (§7) — os nomes não conflitam com os registros acima.
- Não há registro `CAA` por enquanto; se um dia for adicionado, precisa liberar a emissão Let's Encrypt que o Fly usa.

## 3 · O que já está configurado no Fly

| Item | Comando | Resultado em 30/12/2026 |
|---|---|---|
| IPs | `flyctl ips list -a mestral-rpg` | `v4 66.241.124.142 (shared)` · `v6 2a09:8280:1::272:b3c9:0 (dedicated)` |
| Cert apex | `flyctl certs add mestral-rpg.com.br -a mestral-rpg` | `Certificate created` — status `Not verified` |
| Cert www | `flyctl certs add www.mestral-rpg.com.br -a mestral-rpg` | `Certificate created` — status `Not verified` |
| Env | `app/fly.toml` `[env]` | `CANONICAL_ORIGIN = "https://mestral-rpg.com.br"` (não é segredo; não há secret novo) |
| Release | `flyctl releases -a mestral-rpg` | `v7 complete` (imagem `deployment-01MB45GA2FYZJPXV1RNDR03SR2`), health `1 total, 1 passing` |

O `flyctl certs show` de ambos retorna `Status = Not verified` com o aviso padrão de `AAAA`—esperado, porque o DNS do registro.br ainda está vazio.

## 4 · Como o app aceita o domínio novo (e o canônico)

- **Validação de origem (CSRF):** o app não usa allowlist fixa — compara o **host** do header `Origin` com o header `Host` (`app/server/src/auth.js:11` `isOriginAllowed`, `app/server/src/app.js:125` `checkMutationOrigin`, handshake WS em `app/server/src/ws.js:418-432`). Como o Fly preserva `Host`, `https://mestral-rpg.com.br` e `https://www.mestral-rpg.com.br` já são aceitos para escrita `/api/*` sem remover `https://mestral-rpg.fly.dev` (host-equality é mais estrita que allowlist: qualquer domínio servido pelo app passa a funcionar automaticamente).
- **Links (estado pós-auth v2):** os links de **e-mail** usam a base fixa `CANONICAL_ORIGIN` (`https://mestral-rpg.com.br`, override `MAIL_LINK_BASE`; ADR-0023) — `/confirmar-email`, `/redefinir-senha`, `/convite/<token>`, `/entrar`, `/criar-conta`, `/privacidade`; os destinos pós-ação no cliente e o `manifest`/`start_url` do PWA seguem caminhos relativos.
- **Canônico e redirect:** `CANONICAL_ORIGIN` (`app/fly.toml` `[env]`) liga o redirect `www → apex`:
  - `GET`/`HEAD` em `www.mestral-rpg.com.br` (fora de `/api` e `/ws`) → **301** `Location: https://mestral-rpg.com.br<mesmo caminho e query>` (`app/server/src/app.js:199-218`).
  - `/api/*` e `/ws` **nunca** redirecionam (um 301 em POST quebraria a checagem `Origin` vs `Host`; o WS segue no host que o usuário abriu).
  - `mestral-rpg.fly.dev` **não** redireciona — fica como alias (PWA já instalado em `.fly.dev` continua válido; smoke/e2e continuam passando).
  - Sem `CANONICAL_ORIGIN` o recurso fica desligado (comportamento anterior).
- **Cookies:** `mestral_sid` é host-only, `HttpOnly; Secure; SameSite=Lax`; sessão aberta em `www` é válida em `www` e a navegação normal cai no apex após o 301 (o usuário faz login no apex). Nenhum cookie é compartilhado entre `.fly.dev` e o domínio novo (sessão nova no domínio novo — esperado).
- Testes: `app/server/test/dominio.test.js` cobre redirect (301 com caminho/query), não-redirect de apex/`fly.dev`/`/api/health`, desligamento sem env e CSRF com `Origin` nos três hosts.

## 5 · Como verificar depois (quando os registros estiverem no ar)

```bash
# 1) Propagação do DNS (server 8.8.8.8 para não pegar cache local)
nslookup mestral-rpg.com.br 8.8.8.8          # deve mostrar 66.241.124.142 e 2a09:8280:1::272:b3c9:0
nslookup www.mestral-rpg.com.br 8.8.8.8      # deve chegar aos mesmos IPs (via CNAME gndlrlk...)
nslookup -type=cname _acme-challenge.mestral-rpg.com.br 8.8.8.8
nslookup -type=cname _acme-challenge.www.mestral-rpg.com.br 8.8.8.8

# 2) Validação/emissão do certificado no Fly (sem -a é aceito; com -a é explícito)
flyctl certs check mestral-rpg.com.br -a mestral-rpg
flyctl certs check www.mestral-rpg.com.br -a mestral-rpg
flyctl certs list -a mestral-rpg             # esperado: Status = Issued nos dois

# 3) HTTP/HTTPS de ponta a ponta
curl -Is https://mestral-rpg.com.br | head -15            # 200 + HTML; TLS válido (sem -k)
curl -Is https://www.mestral-rpg.com.br | head -15        # 301 -> https://mestral-rpg.com.br/
curl -sS https://mestral-rpg.com.br/api/health            # {"status":"ok",...}
curl -Is https://mestral-rpg.fly.dev | head -5            # 200 (alias continua)
```

> No card D1 a emissão não foi verificada (os registros ainda não existiam). Ela foi conferida depois no card V — resultado na §5.

## 5.1 · Verificação (card V · 30/12/2026 16:19–16:25 BRT) — **OK**

Resultado da conferência após o dono salvar os registros no registro.br. Saídas completas em `evidencia/pos-fase-b/dominio-verificacao.md`.

| Item | Resultado |
|---|---|
| `A` apex @8.8.8.8 / 1.1.1.1 | `66.241.124.142` ✅ |
| `AAAA` apex @8.8.8.8 / 1.1.1.1 | `2a09:8280:1::272:b3c9:0` ✅ |
| `www` CNAME | `gndlrlk.mestral-rpg.fly.dev` → `66.241.124.142` / `2a09:8280:1::272:b3c9:0` ✅ |
| `_acme-challenge` / `_acme-challenge.www` | CNAMEs `…flydns.net` presentes ✅ |
| Cert apex (`flyctl certs check`) | `Issued` — Let's Encrypt, `rsa-2048,ecdsa-p384` ✅ (~3 min após a propagação) |
| Cert www (`flyctl certs check`) | `Issued` — Let's Encrypt, `rsa-2048,ecdsa-p384` ✅ |
| `https://mestral-rpg.com.br/` | **200** (serve o app; HTML 6044 bytes) ✅ |
| `https://www.mestral-rpg.com.br/` | **301** → `https://mestral-rpg.com.br/` (caminho/query preservados) ✅ |
| `https://mestral-rpg.com.br/api/health` | **200** `{"status":"ok",...}` ✅ |
| `https://www.mestral-rpg.com.br/api/health` | **200** (API não redireciona) ✅ |
| `https://mestral-rpg.fly.dev/` | **200** (alias mantido) ✅ |
| Cabeçalhos | `strict-transport-security: max-age=31536000; includeSubDomains` · CSP `default-src 'self' …; frame-ancestors 'none'` · `x-frame-options: DENY` ✅ |

Notas: o TTL 3600 do registro.br fez o `8.8.8.8`/`1.1.1.1` divergirem por alguns minutos no início (16:19 BRT); às 16:24 BRT tudo resolvia em ambos. `dig` não está instalado no host — consultas feitas com `nslookup` contra 8.8.8.8 e 1.1.1.1.

**Status: OK — sem pendências de DNS, certificado ou HTTPS.**

## 6 · Observações operacionais

- **E-mail** (Resend: MX/SPF/DKIM/DMARC) foi cadastrado depois — ver §7; nada nesta tabela o bloqueou.
- **Rollback do código do redirect:** remover `CANONICAL_ORIGIN` do `[env]` (ou reverter `app/server/src/app.js`, `config.js`, `test/dominio.test.js`) — sem impacto em dados/volume.
- **Novo domínio futuro:** basta `flyctl certs add <fqdn> -a mestral-rpg`, adicionar DNS e, se quiser, apontar `CANONICAL_ORIGIN`; a validação de origem já aceita qualquer host servido pelo app.

## 7 · Auth v2 — e-mail transacional (Resend) e Google no domínio canônico (card U4)

> **Status em 31/12/2026:** **os registros de e-mail já existem no registro.br** (conferido com `nslookup` contra 8.8.8.8: `_dmarc.mestral-rpg.com.br` → `v=DMARC1; p=none;`; `resend._domainkey.mestral-rpg.com.br` → `p=MIGfMA0…` chave pública DKIM; `send.mestral-rpg.com.br` → CNAME `send.forge.rmta.net` com `v=spf1 include:_spf.forge.rmta.net ~all`). `RESEND_API_KEY` e `MAIL_FROM` estão como Fly secrets `Deployed` e `/api/auth/status` responde `providers:"email":true`. **Falta**: confirmar o domínio como `Verified` no painel do Resend e fazer um envio real — entregabilidade ainda `[NV]`. A zona mantém os 5 registros do D1 (§2) sem conflito.

**Valores fixados pelo auth v2 (ADR-0016/0023):**

| Item | Valor |
|---|---|
| Domínio canônico dos links de e-mail | `https://mestral-rpg.com.br` (`/confirmar-email`, `/redefinir-senha`, `/convite/<token>`, `/entrar`, `/criar-conta`, `/privacidade`) |
| Remetente | `Mestral RPG <nao-responda@mestral-rpg.com.br>` (`MAIL_FROM`, `[env]`; sem `Reply-To`) |
| `GOOGLE_CLIENT_ID` (público, `[env]`) | `971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com` |
| Origens JS autorizadas no Google Cloud | `https://mestral-rpg.com.br`, `https://www.mestral-rpg.com.br`, `https://mestral-rpg.fly.dev`, `http://localhost:5173` (sem `redirect_uri` — fluxo GIS) |
| `RESEND_API_KEY` | **secret** (`flyctl secrets set`, permissão de envio restrita ao domínio) |

**Registros DNS a digitar no registro.br (ZONA DNS → avançado), com os valores que o painel do Resend mostrar** (não inventar valores; os nomes abaixo são os que o Resend usa para domínio próprio):

| TIPO | NOME (relativo a `mestral-rpg.com.br`) | DADOS | Para quê |
|---|---|---|---|
| `MX` | `send` (ou o subdomínio que o Resend indicar) | `feedback-smtp.<região>.amazonses.com` (prioridade 10) | devoluções/bounces do domínio de envio |
| `TXT` | `send` (mesmo nome do MX) | `v=spf1 include:amazonses.com ~all` (valor literal do painel) | **SPF** do domínio de envio |
| `TXT` | `resend._domainkey` | `p=<chave pública DKIM do painel>` | **DKIM** (assinatura dos e-mails) |
| `TXT` | `_dmarc` | `v=DMARC1; p=none; rua=mailto:<caixa do dono>` | **DMARC** (começar em `p=none`, observar relatórios; endurecer depois) |

- **Não** crie `MX`/`TXT` na raiz `@` por conta própria — só se o painel do Resend pedir explicitamente (o remetente é `nao-responda@mestral-rpg.com.br`, e o padrão Resend usa o subdomínio `send`).
- **Não** mexa nos 5 registros do D1 (`A`/`AAAA` apex, `CNAME www`, `_acme-challenge*`).
- **Verificação:** painel do Resend → domínio `Verified`; `nslookup -type=txt send.mestral-rpg.com.br 8.8.8.8`, `nslookup -type=txt resend._domainkey.mestral-rpg.com.br 8.8.8.8`, `nslookup -type=txt _dmarc.mestral-rpg.com.br 8.8.8.8`; depois, um cadastro/convite real de teste (`app/docs/fase-b/auth-v2/arquitetura-auth.md` §8.2).
- **Google Cloud Console:** o app precisa estar **publicado (Production)** e o `client_secret` exposto no chat **rotacionado/removido** (o fluxo GIS não o usa) — checklist §8.1 da `arquitetura-auth.md`. (`GOOGLE_CLIENT_ID` está no `[env]` de `app/fly.toml` e `providers.google=true` em produção.)
- **Canal de contato oficial** (DE-05): ainda pendente do dono; o e-mail de exclusão e o §7 da Política citam a Política de Privacidade até existir endereço.

## 8 · Varredura do domínio canônico e GitHub Pages (card DV · 31/12/2026)

**Varredura `mestral-rpg.fly.dev` → `mestral-rpg.com.br`** — `grep -rn --exclude-dir=node_modules --exclude-dir=.git "mestral-rpg\.fly\.dev" .` em 31/12/2026:

| Item | Valor |
|---|---|
| Antes | 117 linhas · 124 ocorrências da string · 42 arquivos |
| Trocadas (URL do produto/copy) | 24 linhas · 27 ocorrências · 8 arquivos: `README.md`, `index.html`, `gate-1/relatorio.md`, `app/docs/fase-b/{deploy-fly,plano-implementacao,pwa-instalacao,pwa-update}.md`, `docs/operacao/runbook.md` (URL pública + curls de health; o parágrafo do alias ficou) |
| Mantidas (factual/técnico) | 93 linhas · 97 ocorrências · 34 arquivos: `evidencia\**` (50 linhas, histórico não reescrito), este `dominio.md` (9), `runbook.md` (2: alias + origens JS), ADRs 0015/0016/0023 (6), `app/docs/fase-b/seguranca-pos-correcao.md` (12, relatório de auditoria datado), origens JS em `arquitetura-auth.md` (1), `app/fly.toml` (1), `dominio.test.js` (2), `.github/workflows/deploy.yml` (1) + `ci.md` (1) (`HEALTH_URL` pelo alias), `ux/13-auth-ux` (7, citações factuais), `ux/21-conta-membros` (1: lista de termos proibidos na UI) |

Motivo por arquivo e linha: `evidencia/pos-fase-b/sweep-dominio.md`. O `HEALTH_URL` do workflow de deploy continua no alias (infra, fora do escopo de docs) — nota em `sweep-dominio.md` §3.3.

**GitHub Pages:** **GitHub Pages** (conferido em 31/12/2026, após o push ff `434a86c..29e5000` da `main`):

| Item | Resultado |
|---|---|
| `gh api repos/VoidMainUser/mestral-rpg-app/pages` | `status: built` (source `main:/`, build type `legacy`, `https_enforced: true`) |
| `…/pages/builds/latest` | build `1524371410` · `status: built` · `commit: 29e5000b37e4a158ca914b4db0b4b4226bb10b56` (== `origin/main` no momento) · `2026-12-31T08:17:54Z → 08:18:32Z` (38,8 s) · sem erro |
| `https://voidmainuser.github.io/mestral-rpg-app/` | **200** · 5215 B · sha256 igual ao `index.html` local · já publica `https://mestral-rpg.com.br` (0 ocorrência de `fly.dev`) |
| `…/ux/04-wireframes/` | **200** · 532200 B · sha256 igual ao local · contém o auth v2 («Continuar com o Google», «Esqueci») |
| `…/ux/05-design-system/` | **200** · 822106 B · sha256 igual ao local |
| `…/ux/06-mockups/` | **200** · 426875 B · sha256 igual ao local |
| `…/ux/07-prototipo/` | **200** · 750573 B · sha256 igual ao local · contém o auth v2 («Continuar com o Google», «Esqueci») |

Ou seja: o Pages serve exatamente os arquivos do commit `29e5000` (títulos: «Mestral RPG — artefatos de design (Fase A)», «Mestral RPG · Wireframes lo-fi anotados (A4) — 1280×720 e 360×800», «Mestral RPG · Design system A5 — direção visual «Vela e tinta»», «Mestral RPG · Mockups hi-fi A6 — telas-chave em 360×800 e 1280×720», «Mestral RPG · Protótipo navegável (Card A7)»). O commit seguinte só registra esta conferência em docs — o Pages rebuilda e o conteúdo é o mesmo.

SOURCES
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` — auth v2: Google GIS, Resend, env/secrets e checklist do dono (§8).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0016-google-sign-in-gis.md` · `ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0023-dominio-canonico-e-links.md` — decisões de Google, e-mail e domínio canônico.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\dominio-verificacao.md` — verificação do card V (propagação DNS, certs `Issued`, HTTPS apex/www/.fly.dev, saídas reais)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\dominio-dns.md` — registro da execução do card D1 (comandos e saídas reais de IPs, certs, deploy v7, testes)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\runbook.md` — operação geral do app no Fly
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` — config do app (`CANONICAL_ORIGIN`, volume, healthcheck)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\app.js` — redirect www→apex e checagem de Origin
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` — leitura de `CANONICAL_ORIGIN`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\dominio.test.js` — testes do domínio próprio
