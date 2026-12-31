# ADR-0017 — Recuperação de senha por e-mail: Resend (API HTTP) + token de uso único com hash no banco

- **Status:** **adotada** — decisão do dono (provedor Resend) ratificada pelo arquiteto no card U4.
- **Data:** 2026-12-30
- **Decisores:** dono (remetente/domínio + provedor) · technical-architect (card U4)
- **Contexto de origem:** card U4; `ux\13-auth-ux\01-summary` (decisão 4), `02-analysis\02-fluxos-e-estados.md` F-05/F-06, `08-decisoes-abertas.md` D-02; `docs\operacao\dominio.md` §2 nota (e-mail MX/SPF/DKIM/DMARC virá nos cards de e-mail) e §6; `app\docs\fase-b\contrato-api.md` §2.17 (reset delegado removido no BF/S-01); `decisoes\ADR-0011` (sessão/CSRF).
- **Evidência:** `[V]` lido no repositório; `[D]` decisão desta ADR.

## Contexto

- Hoje **não existe** recuperação de senha: o reset delegado ao GM foi removido no BF/S-01 (permitia tomada de conta global), `POST /api/auth/change-password` exige a senha atual, e a tabela `password_resets` da migração 012 (com `campaign_id NOT NULL` e `created_by NOT NULL`) ficou apenas como histórico (`contrato-api.md` §2.17; `app\docs\fase-b\arquitetura.md` §7).
- O domínio próprio `mestral-rpg.com.br` está no ar (apex 200, `www` 301, certs emitidos — `docs\operacao\dominio.md` §5.1), ainda **sem** MX/SPF/DKIM/DMARC.
- O U1 fixou: `/esqueci-senha` responde **sempre** o mesmo estado (`202` → `/esqueci-senha/enviado`), link de **30 min**, uso único, e «Esqueci minha senha» também serve para a conta só-Google **criar** a primeira senha (`ux\13\02\02` F-05/F-06). Cadastro (`ADR-0018`) usa o mesmo canal com link de **24 h**.
- Requisitos: sem enumeração de contas (resposta, texto e tempo uniformes), token só em hash no banco, revogação de **todas** as sessões na redefinição, rate limit, logs sem PII, enviar de verdade só em produção.

## Decisão

1. **Provedor: Resend por API HTTP** — `POST https://api.resend.com/emails`, `Authorization: Bearer $RESEND_API_KEY`, `Content-Type: application/json`, corpo `{ from: MAIL_FROM, to: [destinatário], subject, text, html }`; timeout 5 s (`AbortSignal.timeout`), **sem retry automático** (evita duplicata; a pessoa tem «Reenviar»). Remetente `MAIL_FROM = Mestral RPG <nao-responda@mestral-rpg.com.br>`, **sem `Reply-To`**.
2. **Configuração por env:**
   - `RESEND_API_KEY` — **secret** (`flyctl secrets set`) — ausente em produção ⇒ provedor desligado;
   - `MAIL_FROM` — público (`fly.toml [env]`), opcional no dev;
   - `MAIL_LINK_BASE` — opcional; padrão `CANONICAL_ORIGIN` (`https://mestral-rpg.com.br`) e, fora de produção, `http://localhost:3000`;
   - **fora de produção** (`NODE_ENV !== 'production'`) sem `RESEND_API_KEY`: provedor **stub** (`mail.stub` no log, sem PII; se `MAIL_STUB_FILE` estiver definido, anexa uma linha JSON `{ template, to, subject, text, html, token? }` ao arquivo — é o «duplo» do e2e/U6, MED-EMAIL).
   - **Provedor desligado** (`providers.email=false` em `GET /api/auth/status`): as rotas que dependem de envio respondem **`503 mail_unavailable`** e **não** criam estado (nenhuma conta pendente, nenhum token, nenhum convite criado) — *fail-closed*, para não haver fluxo «prometido» sem entrega (DL-02).
3. **Tabela nova `auth_tokens`** (migração 014, `modelo-auth.md` §2): `id, user_id (FK CASCADE), purpose CHECK IN ('password_reset','email_verify'), token_hash UNIQUE (sha256 hex), expires_at, used_at, revoked_at, created_at`. Token em claro: `randomBytes(32).toString('base64url')` (43 chars), **nunca** armazenado nem logado; o banco só tem o hash. TTL: `password_reset` **30 min**, `email_verify` **24 h**. A tabela legada `password_resets` (012) **não** é usada nem alterada (fica como histórico; remoção futura fora deste escopo).
4. **Criação do token:** em transação `IMMEDIATE` — revoga (`revoked_at = agora`) todos os tokens `password_reset` ainda abertos do usuário e insere o novo (um aberto por vez; automaticamente invalida os outros, como pede o card).
5. **`POST /api/auth/forgot-password { email }`** — **sempre** `202 { status: 'link_sent' }`:
   - conta **verificada** (com ou sem senha) → cria token `password_reset` e envia `password_reset` (assunto «Crie uma nova senha no Mestral»; link `https://mestral-rpg.com.br/redefinir-senha?token=<token>`; texto «O link vale por 30 minutos e serve uma vez só.», 10+ caracteres, «Se você não pediu, ignore»);
   - conta **pendente** (e-mail não ativado) → cria token `email_verify` e envia `verify_email`;
   - sem conta (ou conta excluída) → **nada é enviado**, mas a resposta é a mesma `202`; o handler executa trabalho de custo comparável (hash dummy + agendamento do envio) para não vazar por tempo;
   - cooldown **60 s por e-mail** (`429` + `Retry-After`), 10/min por IP; o envio acontece **fora** do caminho de resposta (agendado; a resposta sai sem esperar o Resend).
6. **`POST /api/auth/reset-password { token, newPassword }`** → `200 { status: 'password_changed' }` **sem cookie** (não faz login automático; a tela volta a `/entrar?motivo=senha`):
   - valida `token_hash`, `purpose='password_reset'`, `used_at IS NULL`, `revoked_at IS NULL`, `expires_at > agora` → senão **`410 link_invalid`** (uniforme para inválido/expirado/usado);
   - grava `used_at`, revoga os demais tokens abertos do usuário, atualiza `password_hash` (Argon2id, 10–200), **revoga TODAS as sessões** do usuário (`sessions.revoked_at`), tudo em transação `IMMEDIATE`;
   - senha fora da política → `400 invalid_input`; `429` 10/min por IP.
7. **Sem enumeração em todas as respostas** das rotas `register`, `register/resend`, `forgot-password` (`202` idêntico; mesmo corpo `{ status: 'link_sent' }`; nenhum campo de existência de conta). `verify-email`/`reset-password` não identificam usuário no erro (`410 link_invalid`).
8. **E-mails** (`server\src\mailer.js` + `server\src\mail-templates.js`): `multipart/alternative` texto + HTML simples (≈ 600 px, sem imagem remota/pixel/UTM, um único CTA, link também em texto puro, rodapé Privacidade/Termos), interpolação **escapada** no HTML, datas em `America/Sao_Paulo`. Templates desta ADR: `password_reset`, `verify_email`, `existing_account`, `invite` (ADR-0020) e `account_deleted` (ADR-0019).
9. **Observabilidade sem PII:** eventos `auth.forgot` (outcome `sent|noop`), `auth.reset` (outcome `ok|link_invalid`), `mail.sent` / `mail.failed` / `mail.stub` / `mail.provider_missing` com `template`, `request_id`, `status` do provedor e `user_id` (nulo quando não há conta) — **nunca** e-mail, token, link ou corpo.

## Alternativas descartadas

- **SMTP cru (`nodemailer` + servidor do registro.br/outro)** — entrega/entregabilidade piores (IP compartilhado, sem DKIM/feedback), mais configuração e um cliente SMTP a mais; o domínio ainda não tem MX.
- **Brevo/SendGrid/Postmark/SES** — viáveis, mas a operação já registrou o rumo **Resend** (`docs\operacao\dominio.md:49`) e o dono forneceu o domínio; Resend tem API mínima (um `POST`), domínio grátis com DKIM e log de entrega.
- **Token no banco em claro** — vazamento do banco vira sequestro de conta; hash SHA-256 basta (entropia de 256 bits, não é senha).
- **JWT assinado de reset (stateless)** — revogação/uso único exigem estado de qualquer forma; a tabela é mais simples e auditável.
- **Link de reset que faz login automático** — sessão sem digitar a senha nova; o U1 manda voltar a `/entrar?motivo=senha`.
- **Cadastro com login imediato + `409` para e-mail existente** (D-05 alternativa do U1) — enumera contas; descartado em ADR-0018.
- **Reutilizar `password_resets` (012)** — `campaign_id NOT NULL`/`created_by NOT NULL` (resquício do fluxo do GM) tornam a tabela incompatível; recriar exigiria rebuild sem ganho.

## Consequências

- **Positivas:** fecha o buraco de «esqueci minha senha» sem reabrir o reset delegado (S-01); token só em hash, uso único, TTL curto; revoga todas as sessões; um único `mailer` atende recuperação, cadastro, convite e exclusão; stub permite e2e sem provedor.
- **Negativas / custos:** dependência externa (Resend) e DNS de e-mail no registro.br (MX/SPF/DKIM/DMARC) para entrega real; `503 mail_unavailable` enquanto o provedor não estiver configurado (bloqueia cadastro/cadastro-por-convite de conta nova — a ordem de implantação é DL-02: e-mail no ar **antes** de aposentar o setup); sem retry automático (falha → a pessoa pede de novo).
- **Riscos:** (a) tempo de entrega/spam — depende de SPF/DKIM/DMARC (checklist do dono); (b) dois pedidos simultâneos de `/forgot` para o mesmo e-mail → cooldown 60 s segura; (c) conta excluída com mesmo e-mail → `forgot` responde `202` e nada é enviado (uniforme, E1 F-06).
- **Testes (U6):** `forgot` para e-mail existente e inexistente → mesmo status/corpo; outbox (stub) tem 1 e-mail só no caso existente; link abre `/redefinir-senha`; reset revoga sessões (outro contexto cai em 401/4401); reuso do token → `410 link_invalid`; token expirado (viagem de tempo) → `410`; `429` por cooldown; `503 mail_unavailable` sem provedor.

## Não decidido aqui / não verificado

- Entregabilidade real (SPF/DKIM/DMARC, caixa de spam, DMARC `rua`) — `[NV]` até o dono colar os registros no registro.br e enviar um teste.
- Canal de contato oficial (`DE-05`) — o texto do e-mail `account_deleted` aponta para a Política de Privacidade até o dono definir o endereço.
- Limpeza periódica de `auth_tokens` expirados/usados (pode entrar no `housekeeping.js` em U5; sem PII, custo desprezível).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §3 (`/forgot-password`, `/reset-password`, `/register`, `/verify-email`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` §2 (`auth_tokens`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` §5 (mailer) e §8 (checklist do dono/Resend)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0018-cadastro-ativacao-vinculo.md` · `ADR-0019-exclusao-conta.md` · `ADR-0020-convite-por-email.md`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` §2 (nota de e-mail), §6
