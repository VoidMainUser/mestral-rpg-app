# Dossier · Decisões e critérios vigentes (citações literais)

- **Card:** U1 · **Data:** 2026-12-30
- **Uso:** o que a UX do v2 **não pode contradizer** sem decisão explícita.

## 1 · Ajuda de 1º uso — `decisoes\ADR-0002-ajuda-primeiro-uso.md`

- `:24-30` — «1. Camada A — Cartão «Próximo passo» (só para o **mestre da mesa nova**, no topo do feed da Mesa…) … 2. Camada B — Apontamentos da aba (1 frase + «Entendi», no topo do conteúdo, na primeira visita a cada uma das 5 abas) … 3. Camada C — O vazio que ensina (permanente)…»
- `:34-39` — «Nunca modal, nunca overlay, nunca rouba foco (`role="note"`…) … Persistência local: chave `mestral.ajuda.v1.<userId>` … Ajuda é dispensável de um toque e não reabre sozinha; só volta se a pessoa pedir pelo «?».»
- `:65` — «O que fica de fora: Tour guiado, onboarding por e-mail (não há SMTP), notificação de dica, progresso gamificado…»

## 2 · Sessão e autenticação — `decisoes\ADR-0011-sessao-auth.md`

- `:13` — «O produto **não tem e-mail/SMTP** (ADR-0005). ~~O reset era um código de 6 caracteres/30 min gerado pelo GM…~~ **Revisado no BF (S-01/B5):** … foi removido. Senha é trocada só autenticada pelo próprio usuário (`POST /api/auth/change-password`, senha atual + nova, revoga sessões antigas). Não existe código de 6 chars nem token de reset.»
- `:19` — «cookie `mestral_sid` opaco (token aleatório 32 bytes base64url; só o SHA-256 no banco), **HttpOnly**, **SameSite=Lax**, **Secure** quando `COOKIE_SECURE=true` ou `NODE_ENV=production`, `Path=/`, `Max-Age = SESSION_TTL_DAYS × 86400` (**30 dias**)… Sem JWT…»
- `:20` — «**Senhas:** Argon2id…, política **10–200 caracteres**; verificação com hash dummy para e-mail inexistente (anti-timing); `setup` só com 0 usuários, em transação imediata; login limitado a **5 tentativas/min por `ip:email`**…»
- `:24` — «se `Origin` presente e diferente de `Host` → `403 forbidden`; em `NODE_ENV=production`, **`Origin` ausente → `403 forbidden`**…»
- `:31` — «`Content-Security-Policy` `default-src 'self'`…»
- `:33` — «**Cliente:** 401/4401 → `/entrar?motivo=sessao`; logout limpa cache escopado e outbox (avisa se há fila); nenhum token em URL.»
- `:43` — Alternativa descartada à época: «**Reset por e-mail mágico** — fora de escopo (sem SMTP)…» (o dono agora pediu o link por e-mail — decisão nova do dono na U1).

## 3 · Convite com conta existente — `decisoes\ADR-0012-aceite-convite-conta-existente.md`

- `:18-24` — «**Nova rota `POST /api/invites/:token/join`** (requer sessão; não exige membership) … se o usuário já é membro → `200 {… alreadyMember: true}` … senão, em transação imediata: marca `invites.used_at/used_by` … e insere `memberships (… 'player')` … **não** cria usuário, **não** emite novo cookie…»
- `:24` — «**A rota antiga permanece:** `POST /api/invites/:token/accept` continua criando conta nova e devolvendo `409 email_taken`… O cliente decide qual chamar: **sem sessão** → `/accept`; **com sessão** → `/join`. A prévia pública (`GET /api/invites/:token`) **não muda**; o cliente descobre a sessão por `GET /api/auth/me`.»
- `:25` — «**UX (sem redesenho):** a prévia `/convite/:token` com sessão ativa mostra «Entrar nesta mesa» … O fluxo sem sessão fica idêntico (aceitar → criar conta → direto na Mesa; ou «Já tenho conta — entrar» → `/entrar` → volta ao convite).»
- `:34` — «**Trocar e-mail no aceite / mesclar contas** — fora do escopo; risco de segurança.»

## 4 · Deploy e origem — `decisoes\ADR-0015-deploy-github-fly.md`

- `:11` — «O app original roda no Fly como **`mestral-rpg`** … em `https://mestral-rpg.fly.dev`»
- `:19` — «App novo é deployado no **mesmo app** `mestral-rpg` (região `iad`) … `COOKIE_SECURE=true`, `NODE_ENV=production`…»
- `:13` — «o projeto novo será publicado **no mesmo nome do Fly** e o repositório remoto antigo será apagado e recriado vazio»

## 5 · Entrada e estados — `ux\03-arquitetura-informacao.md`

- `:81-83` — «Fora do shell: `/`, `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/licenca`, `/campanhas`, `/campanhas/importar` — sem barra de abas»
- `:401` — `/primeiro-acesso`: «n/a (se `setupRequired:false` → `/entrar` com «A mesa já está configurada — entre com sua conta»); esqueleto dos 3 campos enquanto `auth/status` responde; botão desabilitado; validação local (nome 2–80, e-mail, senha 10–200); `409 setup_closed` → vira «Entrar»; `429` → espere; falha de rede → «Não consegui falar com o servidor» » e «Para configurar a mesa, conecte-se à internet»
- `:402` — `/entrar`: «n/a; links: «Redefinir senha» e «Voltar ao convite» (se veio de um) … esqueleto; botão «Entrando…» … `401 invalid_credentials` → «E-mail ou senha não conferem» (`role=alert`); `429` → «Muitas tentativas. Tente de novo em N s»; campos vazios → local … «Entrar precisa de conexão»»
- `:403` — `/redefinir-senha`: «sem token → instrução: «Peça ao mestre o código (Campanha → Membros)» + campos Código e Nova senha … `404 reset_invalid` → «Código inválido ou expirado. Peça um novo ao mestre»» — **substituído** no v2 pelo link por e-mail.
- `:404` — `/convite/:token`: «sem token → «Link de convite incompleto. Peça um novo ao mestre» … `404 invite_invalid` → «Este convite não vale mais (expirou, foi usado ou foi revogado). Peça um novo link ao mestre» + «Já tenho conta — entrar» … «O convite precisa de conexão para ser conferido»»
- `:405` — `/convite/:token/aceitar`: «`409 email_taken` → «Este e-mail já tem conta. Use Entrar e peça um novo convite ao mestre»; `404 invite_invalid` … mesma mensagem da prévia; `429`; validação local … «O aceite precisa de conexão»»
- `:608-616` — Acessibilidade desde o wireframe (ver fontes-lidas §1).
- `:696` — «Mudanças que só o dono autoriza (exigem servidor): … **aceite de convite com conta existente**; …»

## 6 · Critérios vigentes que o v2 herda ou substitui — `ux\08-criterios-aceite.md`

| AC | Título | Situação no v2 |
|---|---|---|
| AC-052 (`:190`) | Setup do mestre | herda; acrescenta mostrar/ocultar e retira «0 usuários» do kicker |
| AC-053 (`:191`) | Login | herda e estende (Google, Esqueci, Criar conta, mensagens de motivo) |
| AC-054 (`:192`) | Redefinir senha (código do mestre 6/30 min) | **substituído** por reset por e-mail (`AX-28..AX-30`) |
| AC-055 (`:193`) | Prévia do convite | herda, sem mudança de conteúdo |
| AC-056 (`:194`) | Aceite do convite | herda; texto de `409 email_taken` muda (aponta «Entrar nesta mesa») e ganha Google |
| AC-057 (`:195`) | Licença e créditos | herda |
| AC-038/039/041 (`:158-160`) | Sem beco / erro sem código / offline | herdam para todas as telas novas |
| AC-106 (`:178`) | Splash | herda: splash 1× por sessão, não bloqueia, auth vive depois dele |

## 7 · Direções de pesquisa que o v2 segue — `ux\01-pesquisa.md`

- `:36-50` — 13 princípios; em especial `:38` «Celular primeiro: 360×800 é o padrão», `:40` «Toda tela tem um próximo passo», `:45` «Pouca escolha, boa escolha», `:46` «Ajuda ensina fazendo e sai da frente», `:49` «Linguagem de mesa em PT-BR», `:50` «Tudo roda sem rede externa».
- `:57-59` — Anti-metas: «sem push/e-mail» (agora e-mail transacional entra pelo pedido do dono, só para auth), «Cadastro antes do valor», «Adivinhação», «Estado escondido».
- `:64` — «Fora de escopo (só com aprovação do dono): … push · e-mail/SMTP …» (aprovação dada na U1 para recuperação/login).

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md
 -> Quadro completo de fontes lidas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> O que o v2 muda face a estas decisões e o que depende do dono
