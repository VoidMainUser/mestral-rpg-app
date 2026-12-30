# ADR-0011 — Sessão e autenticação da Fase B: cookie opaco httpOnly/SameSite/Secure, TTL 30 dias, CSRF por SameSite + Origin e reset sem e-mail

- **Status:** **adotada** — decisão do arquiteto na abertura da Fase B (Gate 0 aprovado pelo dono em 29/12/2026).
- **Data:** 2026-12-29
- **Decisores:** technical-architect (card B1)
- **Contexto de origem:** card B1 (`t_42c472d1`); `ux\00-inventario-funcional.md` §1.1 (`auth.js`, `config.js`, `passwords.js`, rotas de auth); `ux\03-arquitetura-informacao.md` §7 (rotas de entrada por papel), §8.1 (estados de entrada); protótipo `ux\07` (`#/primeiro-acesso`, `#/entrar`, `#/redefinir-senha`, sessão expirada → `#/entrar?motivo=sessao`).
- **Evidência:** `[V]` = lido no original; `[D]` = decisão desta arquitetura.

## Contexto

- O original usa **sessão opaca em banco** (`sessions.token_hash = sha256(token)`), cookie `mestral_sid` com `HttpOnly`, `SameSite=Lax`, `Secure` em produção, `Max-Age = SESSION_TTL_DAYS × 86400` (padrão **30 dias**) e senha com **Argon2id** (10–200 chars) (`[V]` `auth.js:5`, `:89-127`, `:165-173`; `passwords.js:3-13`; `config.js:37-38`).
- Rotas públicas de escrita (`setup`, `login`, `accept`) já exigiam `Origin` igual ao `Host` (`isOriginAllowed`, `auth.js:11-23`); o WS exige `Origin` igual ao `Host` (4403) e sessão válida (4401) (`ws.js:353-384`).
- O produto **não tem e-mail/SMTP** (ADR-0005). ~~O reset era um código de 6 caracteres/30 min gerado pelo GM para um jogador da mesa.~~ **Revisado no BF (S-01/B5):** o reset delegado permitia tomada de conta global (o GM gerava e consumia o código); foi removido. Senha é trocada só autenticada pelo próprio usuário (`POST /api/auth/change-password`, senha atual + nova, revoga sessões antigas). Não existe código de 6 chars nem token de reset.
- A Fase A definiu: sessão expirada/revogada → `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo.» (`ux\03:387`); sem sessão não há entrada offline; o logout vive em `/campanhas` (limpa cache e fila); tema e apontamentos são do dispositivo, **nunca** do servidor.
- A Fase B acrescenta o aceite de convite com conta existente (`/join`, ADR-0012) — uma escrita autenticada por cookie, que também precisa de proteção CSRF.

## Decisão

1. **Manter o modelo do original:** cookie `mestral_sid` opaco (token aleatório 32 bytes base64url; só o SHA-256 no banco), **HttpOnly**, **SameSite=Lax**, **Secure** quando `COOKIE_SECURE=true` ou `NODE_ENV=production`, `Path=/`, `Max-Age = SESSION_TTL_DAYS × 86400` (**30 dias**), expiração fixa por `expires_at`, revogação por `revoked_at`; `last_seen_at` atualizado com histerese (5 min). **Sem JWT**, sem segredo de assinatura, sem sessão em `localStorage`.
2. **Senhas:** Argon2id (`@node-rs/argon2`), política 10–200 caracteres; verificação com hash dummy para e-mail inexistente (anti-timing); `setup` só com 0 usuários, em transação imediata; login limitado a 5 tentativas/min por `ip:email` (atrás do proxy do Fly com `trustProxy` só no salto 0 — `app.js:80-89`).
3. **Reset sem e-mail (revisado no BF/S-01):** ~~mantém o código de 6 chars/30 min gerado pelo GM (hash no banco, uso único, revoga sessões antigas e abre nova); a rota pública de reset é limitada a 10/min por IP e responde `404 reset_invalid` sem distinguir o motivo.~~ **Decisão corrigida:** o reset delegado violava a fronteira de conta (papel por campanha, conta global). Troca de senha é `POST /api/auth/change-password` autenticado, com `currentPassword` + `newPassword` (10–200, Zod estrito), 120/min na família sensível; senha atual errada → `401 invalid_credentials`; sucesso revoga TODAS as sessões do usuário e abre nova; `403` se `Origin` divergente. As rotas antigas de geração/consumo de código não existem mais. A implementação antiga emitia token base64url de 43 chars (não 6), como apontado em S-08.
4. **CSRF (decisão nova, complementar):**
   - `SameSite=Lax` no cookie (bloqueia envio cross-site em POST/PUT/PATCH/DELETE);
   - **hook global `onRequest`** em `app.js`, para todo `POST|PUT|PATCH|DELETE` em `/api/*`: se `Origin` presente e diferente de `Host` → `403 forbidden`; em `NODE_ENV=production`, **`Origin` ausente → `403 forbidden`**; em dev/teste sem `Origin`, permitido (ferramentas);
   - rotas públicas de escrita mantêm `isOriginAllowed`;
   - **sem CORS** (nenhum `Access-Control-Allow-*`; sem preflight);
   - corpo JSON com `Content-Type: application/json` e Zod `.strict()`;
   - WS: `Origin` == `Host` (4403) + cookie válido (4401).
5. **Revalidação contínua:** toda requisição revalida a sessão no banco (`getSessionUser`); WS faz sweep de sessão/membership a cada `publish` (sessão revogada → fecha 4401; perdeu papel → corta entrega). Sem cache de autorização entre eventos.
6. **Autorização:** papéis fixos `gm`/`player`; `requireAuth` → `requireMember`/`requireGm`/`canManageCharacter`; não-membro → `404 campaign_not_found` (não revela existência); papel insuficiente → `403 forbidden`; documento de dono (ficha/retrato) fora do alcance → `404 not_found`.
7. **Headers mínimos** (coordenados com B3 na CSP): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`, `Content-Security-Policy` `default-src 'self'` (script de tema/splash antes do paint via arquivo próprio ou hash; sem `unsafe-eval`), `Strict-Transport-Security` (Fly já força HTTPS).
8. **Logs** nunca incluem token de sessão, senha, token de convite/reset, `privateNotes` ou corpo de sussurro.
9. **Cliente:** 401/4401 → `/entrar?motivo=sessao`; logout limpa cache escopado e outbox (avisa se há fila); nenhum token em URL.

## Alternativas descartadas

- **JWT/stateless** — revogação imediata (sessão derrubada fecha WS, logout revoga) fica difícil sem estado; o original já tem sessão em banco e o volume é pequeno; ainda exigiria segredo de assinatura.
- **Token de sessão em `localStorage` + `Authorization`** — exposto a XSS; cookie `HttpOnly` é o padrão seguro do original e do ADR.
- **`SameSite=Strict`** — quebraria a navegação vinda de link de convite (cookie não enviado no primeiro GET cross-site→same-site); `Lax` + `Origin` cobre CSRF sem sacrificar UX.
- **Só `SameSite` sem verificação de `Origin`** — `SameSite` é defesa em profundidade, não prova de origem (navegadores/versões/fluxos atípicos); o hook custa uma linha por requisição.
- **Double-submit cookie / token CSRF por formulário** — estado/roteiro extra no SPA sem ganho real sobre `SameSite=Lax + Origin` com API JSON mesma-origem.
- **CORS aberto para cliente separado** — não há cliente separado; abrir CORS criaria superfície sem necessidade.
- **Reset por e-mail mágico** — fora de escopo (sem SMTP). O código gerado pelo GM (fluxo aprovado na Fase A) foi **descartado no BF/S-01** por permitir tomada de conta global; resta a troca autenticada de senha.
- **Sessão “deslizante” infinita** — TTL fixo de 30 dias é previsível e não acumula sessões eternas.

## Consequências

- **Positivas:** mesmas garantias do original (já testadas em `server\test\auth*.test.js`), zero segredo novo para operar, revogação imediata, alinhado às telas (`ux\03` §7/§8.1).
- **Negativas / custos:** hook global de `Origin` exige que todo cliente (incluindo smoke/e2e e futuras ferramentas) envie `Origin` em produção — documentado no contrato (§7) e no smoke; `SameSite=Lax` exige que o link de convite abra em GET normal (é o desenho).
- **Impacto em rotas:** `/join` (ADR-0012) nasce com `Origin` + sessão; `POST /logout` idempotente (204 mesmo sem sessão).
- **Segurança a verificar em B5:** CSP (e o script de tema/splash), fixação de sessão no `/join` (mantém a sessão atual — correto, é o mesmo usuário), expiração/revogação no WS, rate limits, `Origin` em produção.

## Não decidido aqui / não verificado

- Tempo exato de duração do `Max-Age` no navegador vs. `expires_at` no banco (usam o mesmo valor; relógio do cliente fora de sincronia é tratado por 401 → login).
- CSP definitiva (hash vs. arquivo externo para o script de tema/splash) — decidida entre B2 e B3 e revisada em B5.
- `npm audit`/dependências vulneráveis — no card B5.
- Multi-device/sessões ativas por usuário (não há tela de gerenciar sessões; só revogação no logout/reset).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\auth.js` · `passwords.js` · `config.js` · `routes\auth.route.js` · `routes\password-reset.route.js` · `ws.js:353-384` — base reusada.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` §7; `contrato-api.md` §1 e §7.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` §7, §8.1, §3.7.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0012-aceite-convite-conta-existente.md`.
