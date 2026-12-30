# Dossier · API de auth hoje (o que existe / o que não existe)

- **Card:** U1 · **Data:** 2026-12-30
- **Fonte:** `docs\api\referencia.md` (conferida no código em 30/12/2026) · `app\docs\fase-b\contrato-api.md` · `decisoes\ADR-0011`, `ADR-0012` · listagem de `app\server\src\routes\`.
- **Uso:** base factual para a UX do v2 (o que precisa de rota nova fica dito para o U4).

## 1 · Rotas de acesso existentes (6)

| Método | Rota | Auth | Pedido / resposta | Erros | Evidência |
|---|---|---|---|---|---|
| GET | `/api/auth/status` | pública | → `{ setupRequired: boolean }` | — | `referencia.md:28` |
| POST | `/api/auth/setup` | pública + Origin | `{email, name 2–80, password 10–200}` → `201 {user}` + cookie `mestral_sid` | `400`, `403`, `409 setup_closed` | `referencia.md:29` |
| POST | `/api/auth/login` | pública + Origin; 5/min `ip:email` | `{email, password}` → `200 {user}` + cookie | `400`, `401 invalid_credentials`, `403`, `429` (+ `Retry-After`) | `referencia.md:30` |
| POST | `/api/auth/logout` | pública (idempotente) | → `204`, revoga sessão do cookie | — | `referencia.md:31` |
| GET | `/api/auth/me` | auth (`mestral_sid`) | → `{user:{id,email,name}}` | `401` | `referencia.md:32` |
| POST | `/api/auth/change-password` | auth + Origin; 120/min (família sensível) | `{currentPassword, newPassword 10–200}` → `200 {user}` + cookie novo; revoga **todas** as sessões antigas | `400`, `401 invalid_credentials`, `403`, `429` | `referencia.md:33` |

`user = {id, email, name}`. Cookie: `mestral_sid`, HttpOnly, SameSite=Lax, Secure em produção, `Path=/`, Max-Age = 30 d (`referencia.md:10`).

## 2 · Rotas de convite que tocam o auth (3 de 6)

| Método | Rota | Auth | Pedido / resposta | Erros | Evidência |
|---|---|---|---|---|---|
| GET | `/api/invites/:token` | pública | → `{campaignName, role, expiresAt}` | `404 invite_invalid` | `referencia.md:57` |
| POST | `/api/invites/:token/accept` | pública + Origin | `{email, name 2–80, password}` → `201 {user, campaignId}` + cookie (cria conta) | `400`, `403`, `404 invite_invalid`, `409 email_taken` | `referencia.md:58` |
| POST | `/api/invites/:token/join` | auth + Origin | `{requestId?}` → `200 {campaignId, campaignName, role, alreadyMember}` | `400`, `401`, `403`, `404 invite_invalid` | `referencia.md:59` |

## 3 · O que **não** existe hoje (verificado na referência e no contrato)

- **Sem registro público** (criar conta fora de setup/convite) — `referencia.md:28-35` lista 6 rotas de acesso; `legal`.
- **Sem esqueci-senha / reset por e-mail** — `referencia.md:35`: «Não existe rota de reset de senha (delegado ou pública) — removida no BF/S-01». Migração 012 (tabela `password_resets`) é só histórico (`referencia.md:212`, K5).
- **Sem Google / OAuth / qualquer provedor social** — nenhuma rota em `referencia.md:24-35`; nenhum `smtp`/`nodemailer` em `app\server\src` (busca textual 30/12/2026).
- **Sem envio de e-mail** (nenhum resquício de SMTP; o domínio `mestral-rpg.com.br` não aparece no repo).
- **Sem verificação de e-mail** (não há conceito de conta não-verificada no contrato; `/api/auth/me` devolve só `{id,email,name}`).
- **Sem 2FA, passkeys, magic link, sessões gerenciáveis pelo usuário** (só logout e `change-password` revoga tudo — `ADR-0011:21`).

## 4 · Restrições de segurança que a UX precisa respeitar

| Regra | Fato | Evidência |
|---|---|---|
| CSRF/Origin | Toda escrita `/api/*` com `Origin` divergente → `403`; em produção `Origin` ausente → `403` | `referencia.md:19`; `contrato-api.md:15,26` |
| `SameSite=Lax` | Cookie não viaja em POST cross-site; navegação GET de link externo (ex.: volta do Google) envia o cookie | `ADR-0011:19,24,39` |
| Senha | 10–200 na criação/troca; login aceita 1–200 | `referencia.md:20`; `ADR-0011:20` |
| Rate limit login | 5/min por `ip:email` → `429` + `Retry-After` | `referencia.md:18`; `contrato-api.md:25` |
| Hash | Argon2id; hash dummy para e-mail inexistente (anti-timing) | `ADR-0011:20` |
| Sem CORS | `default-src 'self'` na CSP (coordenado na B3) | `ADR-0011:31`; `contrato-api.md:15` |
| `setup` | Só com 0 usuários, em transação imediata; senão `409 setup_closed` | `ADR-0011:20`; `referencia.md:29` |

## 5 · Implicações materiais para o U4 (registro, não decisão de UI)

- O v2 exige rotas **novas** (proposta de nomes na análise; o U4 decide): cadastro público + verificação de e-mail; esqueci-senha; redefinir senha por token; iniciar/callback do Google; (opcional) reenviar verificação; estado «conta sem senha (só Google)».
- Envio de e-mail (SMTP transacional + `mestral-rpg.com.br`: SPF/DKIM/DMARC) é **dependência nova de infraestrutura**; a UX define o que a tela promete (30 min / 24 h, remetente «Mestral») e o U4 confirma.
- `auth/status`/`me` podem precisar de campo novo (ex.: `emailVerified`, `hasPassword`, `googleLinked`) — a UX só depende do comportamento, não do formato.

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md
 -> Linhas citadas de `docs\api\referencia.md`, `contrato-api.md` e ADRs
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Mapa de telas do v2 e dependências de API esperadas
