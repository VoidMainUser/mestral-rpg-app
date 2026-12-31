# ADR-0016 — Google Sign-In via Google Identity Services (ID token) no servidor: sem Firebase e sem `client_secret`

- **Status:** **adotada** — decisão do dono (30/12/2026) ratificada pelo arquiteto no card U4.
- **Data:** 2026-12-30
- **Decisores:** dono (projeto GCP `mestral-rpg`, OAuth Client Web criado em 30/12/2026) · technical-architect (card U4 `t_5a1f0760`)
- **Contexto de origem:** card U4; comentário do orchestrator de 30/12/2026 16:38 (`GOOGLE_CLIENT_ID`); `ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` §0 (decisões do Google), `01-mapa-telas-rotas-e-cortes.md` §6/§7; `ux\08-criterios-aceite.md` AC-122…AC-124; `app\docs\fase-b\seguranca.md` §1 (modelo de ameaças), `contrato-api.md` §7 (CSRF/CSP).
- **Evidência:** `[V]` lido no repositório; `[D]` decisão desta ADR; `[O]` decisão do dono.

## Contexto

- O auth v2 tem de oferecer «Continuar com o Google» em `/entrar`, `/criar-conta` e no aceite do convite (`ux\13` §0; AC-122).
- O desenho original do U1 (`ux\13\02\02` §0) previa **redirect puro** (Authorization Code + PKCE, `GET /api/auth/google/start` → `GET /api/auth/google/callback`, `state` no servidor). Esse fluxo **exige trocar o `code` por token no servidor**, e a chamada de troca usa `client_secret` (o Google não emite `client_secret` para apps web; o Authorization Code de cliente "Web" sempre o exige).
- Em 30/12/2026 o dono criou o OAuth Client (Web) do projeto GCP `mestral-rpg` e, **no mesmo dia**, o `client_secret` apareceu no chat do board — precisa ser rotacionado/removido. O dono decidiu manter o fluxo que **não usa** segredo: Google Identity Services (GIS) com **ID token** validado no servidor.
- O `client_id` é público e já está definido: `971150384877-2gpum1mlom3od9tbui7shmehr3dav8r0.apps.googleusercontent.com`; origens JS autorizadas: `https://mestral-rpg.com.br`, `https://www.mestral-rpg.com.br`, `https://mestral-rpg.fly.dev`, `http://localhost:5173`.
- Restrições do app que o desenho tem de respeitar: CSP `default-src 'self'` (`app\server\src\app.js:116-123`), sessão opaca em cookie `mestral_sid` (ADR-0011), sem CORS, escrita `/api/*` com `Origin` = `Host`, e — consequência do GIS — **uma** exceção de CSP para o script do Google.

## Decisão

1. **GIS direto, sem Firebase e sem `client_secret`.** A web carrega sob demanda `https://accounts.google.com/gsi/client` (só nas telas de entrada: `/entrar`, `/criar-conta`, `/convite/:token/aceitar`), inicializa `google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback })` e chama `google.accounts.id.prompt()` a partir do botão próprio «Continuar com o Google» (texto, sem imagem/logo externo). O callback recebe `response.credential` (JWT/ID token) e a web o envia em `POST /api/auth/google { credential }`. **Não existem** `GET /api/auth/google/start` nem `GET /api/auth/google/callback`; não há `state`/PKCE no servidor.
2. **Validação do ID token no servidor** (`server\src\google-auth.js`, JS puro com `node:crypto` — zero dependência nova; alternativa `jose` descartada abaixo):
   - assinatura: `alg` **somente** `RS256` (nada de `none`/`HS*`); chave pela `kid` do header no JWKS `https://www.googleapis.com/oauth2/v3/certs` (cache em memória honrando `Cache-Control: max-age`, piso 5 min, teto 24 h; refetch por `kid` desconhecido no máximo 1×/min; timeout 3 s; falha → `503 google_unavailable`, *fail-closed*);
   - claims: `iss` ∈ {`https://accounts.google.com`, `accounts.google.com`}; `aud === GOOGLE_CLIENT_ID` (e `azp`, se presente, igual ao `client_id`); `exp` > agora (sem folga); `iat` não pode estar > 5 min no futuro; `sub` string não vazia; `email` string não vazia; **`email_verified === true`** (senão `403 google_email_unverified`);
   - `nonce`: **não é emitido** (não há estado pré-auth no servidor); risco aceito e registrado (§Consequências).
3. **Mapear o token ao usuário (transação `IMMEDIATE`):**
   - `user_identities (provider='google', provider_sub=sub)` existe → entra nessa conta;
   - não existe, mas há usuário com o e-mail normalizado do token → **vincula** (insere a identidade; conta existente ganha login Google; **a senha antiga continua valendo**; se a conta estava pendente de ativação, o Google **a ativa** — ADR-0018);
   - não há conta → **cria conta verificada** (`password_hash = NULL`, conta só-Google; `name` do token, fallback parte antes do `@`; `email_verified_at = agora`) + identidade.
4. **Sessão:** o mesmo cookie opaco `mestral_sid` de sempre (ADR-0011), criado por `createSession`; resposta `200 { user: { id, email, name, hasPassword, hasGoogle }, created, linked }`. Erros: `400 invalid_input`, `401 google_token_invalid`, `403 google_email_unverified`, `429 too_many_requests` (20/min por IP), `503 google_unavailable`.
5. **CSP e privacidade:** a CSP do app ganha exceções **mínimas e nomeadas** para o GIS:
   - `script-src 'self' https://accounts.google.com/gsi/client`;
   - `frame-src https://accounts.google.com/gsi/`;
   - `connect-src 'self' https://accounts.google.com/gsi/`.
   Nada de `unsafe-inline`/`unsafe-eval`; nenhum outro domínio. O script é carregado **lazy** (import dinâmico no clique da tela) e não existe em nenhuma outra rota.
6. **`GOOGLE_CLIENT_ID` é configuração pública** (`app\fly.toml [env]`, `app\server\src\config.js`), **não** é segredo; ausente → `providers.google=false` em `GET /api/auth/status` e `POST /api/auth/google` → `503 google_unavailable`.
7. **Delta registrado face ao U1 (`ux\13`, `ux\08` AC-122/AC-123):** o fluxo GIS **substitui** o «redirect puro». AC-123 (navegação de topo + `/api/auth/google/callback`) e a parte de AC-122 que exige «zero requisição a `accounts.google.com/gsi/`» ficam **superadas** por esta ADR; mantém-se de AC-122 o rótulo literal «Continuar com o Google», o alvo ≥ 48 px e a ausência de imagem externa. Os textos de erro (`google_cancelado`, `google_falhou`, `google_nao_verificado`, `google_sem_email`, `google_indisponivel`) viram o mapa dos erros do `POST /api/auth/google` + falha de carregamento do script (contrato §4). O `voltar` deixou de viajar em `state` do servidor: é sanitizado **no cliente** (mesma regra, um único módulo — ADR-0022 §6).

## Alternativas descartadas

- **Firebase Auth** (SDK extra, projeto GCP adicional, dependência de `firebase-admin` no servidor, faturamento/quotas próprios) — resolveria o mesmo problema com muito mais superfície; o dono já tem o OAuth Client e não quer um segundo projeto.
- **Authorization Code + PKCE com `client_secret`** (o desenho do U1) — obriga a guardar um segredo que **já vazou** e a manter rota de callback/`state`; o `client_secret` não agregaria segurança real para um cliente público SPA (o código de troca é servidor, mas o segredo vive no mesmo servidor do cookie).
- **Validar JWT do Google sem biblioteca (feito à mão) vs. `jose`** — mantido `node:crypto` (RS256 + importação JWK nativa no Node 22); `jose` seria ~1 dependência a mais sem ganho (3 funções: parse, JWKS cache, `crypto.verify`).
- **One Tap automático no carregamento** (sem clique) — prompts intrusivos, rejeitados pela UX; o `prompt()` só é chamado a partir do botão.
- **Emitir `nonce` num endpoint pré-auth** (ex.: `GET /api/auth/google/nonce` + cookie) — custo de estado e de um round-trip extra; o ganho (anti-replay de ID token) é pequeno face ao HTTPS/HSTS e à validade curta do token.
- **Trocar `email_verified` ausente por recusa silenciosa** — descartado: recusa explícita com saída (`403 google_email_unverified` → mensagem de AV-01 e formulário disponível).

## Consequências

- **Positivas:** sem segredo em repouso e sem `client_secret`; sem rota de callback, sem `state`/PKCE no servidor; uma única rota nova (`POST /api/auth/google`); a validação é local (JWKS em cache) e testável com chaves sintéticas; o vínculo por e-mail verificado resolve o caso «e-mail já tem conta».
- **Negativas / custos:** exceção de CSP para `accounts.google.com` (3 diretivas) e **1 script de terceiro** carregado só nas telas de entrada; o botão próprio dispara o `prompt()` do GIS (a UI do prompt é do Google); se o script não carregar (rede/bloqueador) o botão falha com mensagem e o formulário continua.
- **Riscos:** (a) ID token capturado em trânsito pode ser reenviado até `exp` (≤ 1 h) — mitigado por HTTPS/HSTS e log de `auth.google` por `sub`; aceito neste escopo (sem `nonce`); (b) `email_verified` do Google prova posse do endereço — base do vínculo automático (ADR-0018); (c) JWKS indisponível → login Google `503` e senha continua funcionando (sem bloqueio total).
- **Testes (U6):** ID token válido entra; token com `aud` errado/`iss` errado/`exp` vencido/assinatura inválida → `401 google_token_invalid`; `email_verified:false` → `403 google_email_unverified`; e-mail existente por senha → mesma conta com `hasGoogle=true` e senha antiga válida; conta nova → `created:true`; `nonce`/`kid` desconhecido → refetch (com stub de JWKS local); CSP: 1 request a `accounts.google.com/gsi/client` e nenhum outro domínio externo.

## Não decidido aqui / não verificado

- Confirmar no Google Cloud Console que o app está **publicado (Production)** e que o `client_secret` exposto foi rotacionado/removido (checklist do dono, `arquitetura-auth.md` §8) — sem isso o prompt do GIS funciona em teste, mas pode mostrar aviso de app não verificado.
- Comportamento do `prompt()` em navegadores com bloqueador/FedCM desligado (`[NV]` até o e2e/U5 com duplo).
- Lighthouse/CSP em produção com o script do Google (medição no U9).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` §2–§5
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §3 (`POST /api/auth/google`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` §0
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0011-sessao-auth.md` · `ADR-0018-cadastro-ativacao-vinculo.md` · `ADR-0022-conta-membros-e-sessao-expirada.md`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\fly.toml` (`CANONICAL_ORIGIN`; `GOOGLE_CLIENT_ID` entra aqui)
