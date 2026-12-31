# ADR-0018 — Cadastro aberto com ativação por e-mail, política de senha única e vinculação automática de contas Google

- **Status:** **adotada** — decisão do arquiteto no card U4, seguindo as recomendações D-04/D-05/D-06/D-07 do U1 e o pedido do dono («cadastro aberto com qualquer e-mail + senha»).
- **Data:** 2026-12-30
- **Decisores:** technical-architect (card U4) · dono (escopo do auth v2, 30/12/2026)
- **Contexto de origem:** card U4; `ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` F-03/F-04, `08-decisoes-abertas.md` D-04…D-07; `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` §3 (itens 4–5); `decisoes\ADR-0011` (senha Argon2id, `change-password`), `ADR-0012` (aceite de convite), `ADR-0016` (GIS).
- **Evidência:** `[V]` lido no repositório (`app\server\src\auth.js`, `passwords.js`, `routes\auth.route.js`, `migrations\001-init.sql`); `[D]` decisão desta ADR.

## Contexto

- Hoje a única forma de criar conta é `POST /api/auth/setup` (só com 0 usuários) ou `POST /api/invites/:token/accept` (convite). **Não existe cadastro público** (`ux\13\03-dossiers\api-auth-hoje.md` §3) e `users.password_hash` é `NOT NULL` (`001-init.sql:1-7`).
- `users.email` é único com índice `COLLATE NOCASE` (`001-init.sql:8`) e `createUser` já normaliza com `trim().toLowerCase()` (`auth.js:25-41`).
- Com Google (ADR-0016) aparecem contas **sem senha** e a pergunta «o que fazer quando o e-mail do Google já é de uma conta por senha?». O U1 recomenda (D-05/D-06) cadastro uniforme com ativação e vínculo automático; o dono autorizou o cadastro aberto.
- O e-mail transacional é dependência nova (ADR-0017) e, sem ele, cadastro só com link deixaria o app sem primeira conta depois de aposentar o setup (DL-02 do H1).

## Decisão

1. **Cadastro público aberto** — `POST /api/auth/register { name, email, password }` (Zod `strictObject`; `name` 2–80, `email` `z.email()`, `password` 10–200; e-mail normalizado `trim().toLowerCase()`).
   - **Resposta sempre `202 { status: 'link_sent' }`** (sem cookie, sem sessão), qualquer que seja o caso:
     - **e-mail sem conta** → cria usuário **pendente** (`email_verified_at = NULL`, `password_hash` Argon2id) + token `email_verify` (24 h) + e-mail `verify_email` (assunto «Confirme seu e-mail no Mestral»; link `…/confirmar-email?token=…`);
     - **conta existente e pendente** → descarta a senha/nome enviados, revoga o token anterior e reenvia `verify_email`;
     - **conta existente e verificada** → **não** altera nada e envia `existing_account` (assunto «Você já tem conta no Mestral»; link para `https://mestral-rpg.com.br/entrar`, **sem token** e sem mudar senha) — para o remetente a resposta é idêntica.
   - `POST /api/auth/register/resend { email }` → mesma lógica e mesmo `202`, com cooldown **60 s por e-mail** (`429` + `Retry-After`).
   - Provedor de e-mail desligado → `503 mail_unavailable` sem criar estado (ADR-0017 §2).
2. **Ativação** — `POST /api/auth/verify-email { token }`: valida `auth_tokens` (`purpose='email_verify'`, não usado, não revogado, não expirado), marca `used_at`, define `users.email_verified_at = agora`, revoga os outros tokens do usuário, **cria sessão** (cookie `mestral_sid`) e responde `200 { user }`. Token inválido/expirado/usado → **`410 link_invalid`** (uniforme). **Login de conta pendente** → `403 email_not_verified` **somente depois de a senha conferir** (senha errada continua `401 invalid_credentials`, para não virar oráculo de existência).
3. **Senha:** política única **10–200** caracteres, sem exigência de símbolo/número/maiúscula (D-04), Argon2id (inalterado, `passwords.js`); login aceita 1–200; `change-password` mantém `currentPassword` + `newPassword` e revoga todas as sessões (ADR-0011). **`users.password_hash` passa a ser nullable** (conta só-Google).
4. **Contas Google sem senha** (`ADR-0016`): `password_hash = NULL`, `email_verified_at = agora`; `hasPassword=false` em `GET /api/auth/me`. A pessoa pode (a) criar a primeira senha autenticada em `POST /api/auth/set-password` (ADR-0022, DM-03) e (b) usar «Esqueci minha senha» (mesmo fluxo, cria a primeira senha). `POST /api/auth/change-password` em conta sem senha → **`409 password_not_set`**. Tentativa de login por senha em conta só-Google → hash dummy + `401 invalid_credentials` (sem vazar).
5. **Vínculo automático de contas (D-06):** Google com `email_verified === true` e e-mail normalizado igual ao de conta existente **entra na mesma conta** e adiciona a identidade `user_identities(provider='google', provider_sub=sub)` — **a senha antiga continua valendo**, o nome não muda; se a conta estava pendente, o Google a ativa (`email_verified_at = agora`). Google sem `email_verified` → `403 google_email_unverified` (não cria, não vincula).
   - **Risco registrado:** alguém poderia pré-cadastrar o e-mail de outra pessoa (conta pendente **sem verificação**) e depois o dono real entraria pelo Google — como o próprio dono do e-mail é quem vincula ao entrar pelo Google, **não há sequestro**; o pré-cadastro fica inerte (senha desconhecida por ele, conta sem verificação) e é neutralizado pela ativação do Google. O inverso — conta **verificada** por senha cujo e-mail foi tomado antes — é o risco genérico de qualquer cadastro por e-mail; a prova de posse é o próprio Google/ativação. **Mitigações:** (a) `email_verified_at` obrigatório para login por senha; (b) o e-mail de `register` para conta existente **não** contém token; (c) token de reset nunca é emitido por `register`; (d) conta pendente nunca recebe dados (não participa de mesa, não tem campanha) — só existe `users` sem verificação.
6. **Contas já existentes:** a migração 014 marca `email_verified_at = created_at` (foram criadas pelo setup do dono ou por convite aceito — considerar verificadas evita trancar quem já usa o app). `POST /api/auth/setup` (bootstrap de 0 usuários) e `POST /api/invites/:token/accept` também criam o usuário já **verificado** (o convite prova o endereço).
7. **`GET /api/auth/status`** passa a expor `{ setupRequired, providers: { google, email } }`; `setupRequired` **só** serve ao redirect de `/setup` e `/primeiro-acesso` (ADR-0021) — não gateia `/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email`, `/`.
8. **Sem campo de papel global:** `GET /api/auth/me` continua sem `role` (ADR-0021). Conta = identidade; papel nasce no `POST /api/campaigns` (`gm`) ou no aceite de convite (`player`).

## Alternativas descartadas

- **Cadastro com login imediato + `409 email_taken`** — enumera contas (qualquer pessoa descobre e-mails cadastrados) e é incompatível com a resposta uniforme do U1 (D-05).
- **Cadastro sem ativação (conta já verificada na hora)** — permitiria cadastrar e-mail alheio e (com o vínculo automático) bloquearia o dono real do endereço (o dono real entraria pelo Google e entraria na conta criada por terceiro, com senha do terceiro) — quebra o vínculo; a ativação é o que dá a prova de posse.
- **Exigir a senha atual para vincular o Google** (alternativa de D-06) — vira beco para quem esqueceu a senha; o e-mail verificado pelo Google já prova a posse.
- **Tabela `identities` genérica com mais provedores** — só Google existe; `user_identities` já nasce com `provider`/`provider_sub`, mas sem código para outros provedores.
- **Manter `password_hash NOT NULL` com string sentinela** — esconde a ausência de senha e arrisca verificação acidental de um hash falso; a coluna nullable é honesta (`modelo-auth.md` §2).
- **Sigla `signup` para a rota** (nome proposto no U1) — o card do dono e o contrato usam **`register`**; adota-se `POST /api/auth/register` como nome canônico (o `signup` do U1 é o mesmo endpoint; delta registrado no contrato §1).

## Consequências

- **Positivas:** qualquer pessoa cria conta sem convite; nenhuma enumeração; e-mail verificado é a base segura do vínculo com Google; conta só-Google e conta por senha convivem; a primeira conta nasce pelo cadastro comum (sem «conta de mestre»).
- **Negativas / custos:** cadastro tem **um passo a mais** (abrir o e-mail); a ativação exige provedor de e-mail no ar; migração mexe em `users` (rebuild com `password_hash` nullable + `email_verified_at`) e cria `user_identities`; testes existentes de `login`/`change-password` precisam refletir `403 email_not_verified`/`409 password_not_set`.
- **Riscos:** spam de cadastro (rate limit 10/min por IP, cooldown 60 s por e-mail, token 24 h de uso único; sem CAPTCHA por decisão do U1); e-mail de conta existente vira alvo de phishing residual (texto neutro, sem token, remetente do domínio próprio).
- **Testes (U6):** cadastro novo → 202 → outbox com link → `/confirmar-email` → sessão; cadastro com e-mail existente → 202 + e-mail `existing_account` **sem** token, senha antiga intacta; cadastro com e-mail pendente → 202 + novo `verify_email` (token anterior inválido); login pendente com senha certa → 403; login pendente com senha errada → 401; e-mail repetido com caixa/espacos → mesma conta; `register`/`forgot` 429 no cooldown.

## Não decidido aqui / não verificado

- CAPTCHA/hcaptcha (cortado no U1) e proteção a bots de cadastro além do rate limit — avaliar depois dos primeiros abusos.
- «Trocar e-mail» da conta — fora do escopo do auth v2 (não há rota nem tela).
- Reenvio de verificação por endpoint público (sem cadastro) — só existe `register/resend`.

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §3 (`/register`, `/verify-email`, `/login`, `/set-password`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` §2 (`users`, `user_identities`, `auth_tokens`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0016-google-sign-in-gis.md` · `ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0021-papeis-por-campanha-e-landing.md`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md` (D-04…D-07)
