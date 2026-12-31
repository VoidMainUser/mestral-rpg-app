# Evidência — FIX-W2 · `/redefinir-senha` confere o link na montagem (fecha U7-A1 / AX-29)

**Card:** FIX-W2 (`t_d3d18a02`) · **Data:** 2026-12-31
**Origem do achado:** R10b (`app\docs\fase-b\auth-v2\revisao-u6b.md`) — **U7-A1 (P0)**: token expirado ou usado **em outro aparelho** ainda abria o formulário (só o `410` do envio mostrava «não vale»); régua **AX-29** (`ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md:54`): nenhum campo de senha nos três modos ruins, com «Conferindo o link…» durante a validação.
**Dependência:** FIX-W1 (`t_dd763e92`, commit `ef86f0e`) — `GET /api/auth/reset-password/:token/verify` (contrato §3.12.1): público, só leitura, sempre `200 { valido: true }` ou `{ valido: false, motivo: 'invalido'|'expirado'|'usado' }`; `429` + `Retry-After` (20/min por IP e por token-hash); formato `^[A-Za-z0-9_-]{43}$`.
**HEAD de partida:** `ef86f0e` (árvore limpa).
**DESTINO editado:** `app\web\src\screens\Auth.jsx`, `app\web\test\auth-v2.test.jsx`, `app\e2e\tests\09-auth-v2.spec.mjs`, `evidencia\pos-fase-b\fixw2-u7a1.md` (este arquivo).
**Não tocado:** `app\server\`, `app\docs\`, `original` (somente leitura; `web\` do original nunca lido), `fly.toml`, migrações; **sem `kanban_create`**; **sem push**.

## 1 · O que mudou em `/redefinir-senha` (`src\screens\Auth.jsx`)

`RedefinirSenha` passou a ter uma máquina de estados `fase` — `sem-token | conferindo | invalido | erro | form`:

| Fase | Quando | Tela | Campo de senha? |
|---|---|---|---|
| `sem-token` | `?token=` ausente | «Link incompleto» + [Pedir novo link] + [Voltar a entrar] (inalterado) | não |
| `invalido` | token fora do formato `^[A-Za-z0-9_-]{43}$` (**sem chamar o servidor**) | «Este link não vale mais» + [Pedir novo link] + [Voltar a entrar] | não |
| `conferindo` | montagem com token bem formado: `GET /api/auth/reset-password/<token>/verify` | esqueleto do cartão + «Conferindo o link…» em `role="status"` `aria-busy="true"` `aria-live="polite"` | não |
| `invalido` | `200 { valido: false }` (qualquer `motivo`) | «Este link não vale mais» (mesma tela aprovada) | **não** |
| `erro` | rede / timeout (teto de 10 s do `comTeto` + `TETO_BOOT_MS`, `AbortController`) / `429` / 5xx | alerta com a razão + **[Tentar de novo]** (repete o GET) + [Pedir novo link] + [Voltar a entrar] | não |
| `form` | `200 { valido: true }` | formulário «Redefinir senha» (1 campo Nova senha + [Mostrar] + regra 10+), como antes | sim |

- **Chamada:** `comTeto(TETO_BOOT_MS, (signal) => get(urlVerificarToken(token), { signal, noAuthRedirect: true }))` — mesmos 10 s do `comTeto` do FIX-U6 (`AuthContext.jsx`), `credentials: 'same-origin'` herdado do `api()`, sem corpo/sem query. Efeito reexecuta ao clicar [Tentar de novo] (`tentativa`) e ao mudar `token`.
- **`valido:false` → «não vale»:** não ramifica por `motivo` (FIX-W1 §2: genérico; `usado`/`expirado`/`invalido` são auditoria).
- **`429`:** `iniciarEspera(err.retryAfter || 60)` (conta em segundos, `role="status"`, botão [Tentar de novo] desabilitado até zerar) — espelha o padrão de `ConfirmarEmail`.
- **Textos do estado de erro:** rede → «Redefinir senha precisa de conexão.»; `tempo_esgotado` → «O servidor demorou para responder. Tente de novo em instantes.»; `429` → «Muitas tentativas. Aguarde N s e tente de novo.»; demais → «Não consegui conferir o link agora. Tente de novo em instantes.».
- **Envio (POST):** inalterado; `410 link_invalid` no envio (corrida entre conferir e salvar) → `setFase('invalido')` («não vale», sem campo). Sucesso → `/entrar?motivo=senha`.
- **Formato:** `TOKEN_RE` apertado de `{20,200}` para `{43}` — o mesmo `isWellFormedAuthToken` do servidor (contrato §3.12.1). Lixo **não** chega ao GET (provado no Vitest: nenhuma chamada com `/verify`).

### Decisão sobre `localStorage['mestral.reset.usados']` — REMOVIDO

O GET de verificação cobre os dois casos que o atalho cobria (reabrir no mesmo aparelho e usar em outro aparelho) e ainda expirado/revogado. Mantê-lo seria um segundo estado a envelhecer e guardaria **token em claro** no aparelho sem necessidade. Removidos `tokenJaUsado`, `marcarTokenUsado` e as duas gravações (sucesso / 410). Provas: teste Vitest «Redefinir reaberto após sucesso…» exige 2 chamadas ao `/verify` e `localStorage.getItem('mestral.reset.usados') === null`.

## 2 · e2e 09 (`app\e2e\tests\09-auth-v2.spec.mjs`)

- **`'a'.repeat(43)` (formato válido, token inexistente/expirado):** antes asseverava o formulário e o `410` no envio; agora assevera o heading **«Este link não vale mais»** direto, campo `Nova senha` com contagem 0 e [Pedir novo link] → `/esqueci minha senha` — sem nunca renderizar o formulário. `?token=lixo123` segue igual (nem chama o GET).
- **Token usado em OUTRO contexto (2º browser/contexto, sem localStorage nem cookie):** novo bloco no teste 2 — depois do reset no contexto 1 e do reaberto no mesmo contexto, um `novoContext()` novo abre o mesmo `mail.path` → «Este link não vale mais», nenhum campo de senha, [Pedir novo link] visível.
- **Novos testes:** (a) «Conferindo o link…» observado de verdade travando a rota (`page.route` + promessa) → `role=status` com `aria-busy="true"`, `aria-live="polite"`, 0 campos; ao soltar com `{valido:false, motivo:'expirado'}` → «não vale» sem campo; (b) erro de rede (`route.abort`) → «Redefinir senha precisa de conexão.» + [Tentar de novo] sem campo; ao clicar [Tentar de novo] (rota liberada) → «não vale».
- **Adaptação no setup do teste 2 (FIX-S, não FIX-W2):** o aceite de convite por e-mail agora cria conta **pendente** e emite `verify_email` (SA3-01) e a confirmação zera a senha do aceite (SA-01); o `forgot-password` respeita 60 s desde o último `auth_token` (REV10-01). O teste passou a: aceitar → confirmar pelo link do stub (API) → esperar o cooldown (62 s, `setTimeout(180_000)` no teste) → pedir o link pela UI. Sem isso o `forgot-password` devolvia `429` antes de chegar ao `/redefinir-senha` e o novo caso de «outro contexto» nunca rodava.

## 3 · Verificações executadas (reais, nesta máquina)

- **`cd app\web && npm test`** (Vitest 5.1.2): **17 arquivos · 170/170 testes** (era 166/166 no HEAD; +4 casos em `auth-v2.test.jsx`). Novos/atualizados:
  - «Redefinir confere o link na montagem: «Conferindo o link…» (aria-busy) e só então o formulário» (promessa pendente segura a fase: status `aria-busy=true`, `aria-live=polite`, texto «Conferindo o link…», 0 campos; ao resolver `valido:true` → formulário);
  - «Redefinir com valido:false (usado/expirado em outro aparelho)…» → «não vale», sem campo;
  - «Redefinir: erro de rede ao conferir mostra [Tentar de novo] e não abre o formulário» (clique repete e, com `valido:true`, abre o formulário);
  - «Redefinir: 429 na conferência respeita Retry-After e não abre o formulário» (30 s, botão desabilitado);
  - «Redefinir com token de formato inválido… nem chamar a verificação» (nenhuma chamada com `/verify`);
  - «Redefinir com token válido no GET e 410 no envio…»;
  - «Redefinir reaberto após sucesso…» (2 chamadas ao `/verify`, `mestral.reset.usados` ausente).
- **`cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/09-auth-v2.spec.mjs`** (comando documentado no README = `npm run e2e`; `app\e2e\package.json` não tem script `test`): **8 passed · 4 failed (16 testes = 8 × 2 projetos desktop-1280x720 / mobile-360x800, 4,9 min)**.
  - **Passaram (2×):** `esqueci → redefinir → login` (inclui reabrir no mesmo contexto + **outro contexto**), `token inválido/expirado`, `Conferindo o link… (aria-busy)`, `erro de rede + [Tentar de novo]`.
  - **Falharam (2× cada) — PRÉ-EXISTENTES, quebra do FIX-S `c933ae7`, não do FIX-W2:**
    1. `criar conta → confirmar pelo link do stub → login com a conta nova` — corpo do teste **idêntico ao HEAD** (o diff deste card começa no teste 2). Depois de confirmar, SA-01 zera `password_hash` (`app\server\src\routes\auth.route.js:426-431`) → login com a senha do cadastro devolve `401 invalid_credentials` (snapshot: «Não foi possível entrar · E-mail ou senha não conferem»). Provado no servidor por `test\fix-u8-seguranca.test.js` («P1 … login 401»). O fluxo do teste deixou de existir como produto: a pessoa define a senha pelo link.
    2. `cadastro de e-mail que já tem conta é uniforme` — corpo **idêntico ao HEAD**. A conta existente acabou de nascer por convite (SA3-01 emite `email_verify`) → `emailCooldownSeconds` (60 s) → `POST /api/auth/register` devolve `429` (snapshot: «Muitas tentativas. Aguarde 59 s», fica em `/criar-conta`).
  - O próprio FIX-S registrou «**Não verificado (`[NV]`): `app\e2e` (será re-rodado no U9)» (`evidencia\pos-fase-b\fixs-u8.md`). Reconciliar esses dois testes com a semântica SA-01/SA3-01 é card de follow-up (não criado: este card proíbe `kanban_create`); nenhum dos dois toca `/redefinir-senha`.

## 4 · Limites honestos

- O tempo de 10 s (`comTeto`) na conferência foi coberto por herança do teste já existente do `comTeto` (`test\r10-ajustes.test.jsx`), não por um caso novo com fake timers em `RedefinirSenha`.
- `app\docs\fase-b\auth-v2\implementacao-web.md` (linha 60, «Preço de `/redefinir-senha` não pré-valida o token») ficou desatualizado — fora do DESTINO deste card (`app\web`, `app\e2e`, evidência).
- `app\docs\fase-b\auth-v2\revisao-u6b.md` (U7-A1) não foi reescrito (documento de revisão, imutável).
- Não rodei a suíte e2e inteira (`npm run e2e`, ~6 min): rodei spec 09 (o DESTINO) nos dois projetos. Outros specs que usam `criarContaVerificada`/convite podem ter o mesmo descompasso com SA3-01 (U9).

## 5 · Arquivos

- `app\web\src\screens\Auth.jsx` — `RedefinirSenha` (fases, GET de verificação na montagem com `comTeto`, estado `conferindo` com `aria-busy`/`aria-live`, estado `erro` com [Tentar de novo], `TOKEN_RE` de 43 chars, remoção do `localStorage['mestral.reset.usados']`).
- `app\web\test\auth-v2.test.jsx` — 6 casos atualizados/novos para `RedefinirSenha`.
- `app\e2e\tests\09-auth-v2.spec.mjs` — `'a'.repeat(43)` antes do formulário; «outro contexto»; `Conferindo o link…`; erro de rede + [Tentar de novo]; setup do teste 2 adaptado ao FIX-S.
- `evidencia\pos-fase-b\fixw2-u7a1.md` (este).
