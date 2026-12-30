# 01 · Mapa de telas, rotas e cortes — Auth v2

- **Card:** U1 · UX do login v2 (planejamento) · **Data:** 2026-12-30
- **Escopo:** só telas públicas/de entrada do auth (fora do shell da campanha). O shell (5 abas) e as telas internas não mudam.
- **Evidência:** `[V]` = fato lido no código/doc deste repo (linha em `03-dossiers\fontes-lidas.md`); `[D]` = decisão desta análise (U1); `[NV]` = não verificado.

## 1 · Base que o v2 respeita (e o que ele muda)

| Regra vigente | Vem de | No v2 |
|---|---|---|
| Auth **fora do shell** (sem abas, sem `? Ajuda`, sem cartão «Próximo passo») | `03:83` | mantido |
| O auth vive **depois do splash** (1× por sessão, não bloqueia, não rouba foco; o app monta por baixo) | `12-splashscreen.md:28-35`; `AC-106` | mantido; deep link `?token=` continua intacto após o splash |
| Celular 360×800 primeiro; alvos ≥ 44; teclado virtual não cobre campo; 1280×720 depois | `03:552-566, 594-606` | mantido |
| PT-BR de mesa; erro = o que aconteceu + o que fazer; nunca código HTTP | `03:393, 479-486`; `01:49` | mantido |
| Nenhuma biblioteca/fonte/script externo; CSP `default-src 'self'` | `01:50`; `05-DS/README:53`; `ADR-0011:31` | mantido → **Google por redirect**, sem script `gsi/client` nem imagem externa (`[D]`) |
| Sessão = cookie `mestral_sid` 30 d; login 5/min `ip:email`; senha 10–200 | `ADR-0011:19-20`; `referencia.md:18,20` | mantido; a política de senha única do v2 é **≥ 10 caracteres, sem regra de composição** (`[D]` §2.5) |
| «A senha só é trocada pelo próprio usuário conectado» e «não há e-mail» | `Publicas.jsx:148` | **muda**: passa a haver link por e-mail (esqueci-senha) e a troca autenticada sai de `/redefinir-senha` para `/trocar-senha` (`[D]`) |
| Aceite de convite com conta existente = `POST …/join` (prévia com sessão → «Entrar nesta mesa») | `ADR-0012:18-25` | mantido; ganha o atalho Google e texto novo no `409 email_taken` (`[D]`) |
| Código de reset do mestre (6 chars/30 min) | removido no BF/S-01 (`ADR-0011:13`; `referencia.md:35`) | continua removido; não volta (`[D]`) |

## 2 · Mapa de telas (10 telas · IDs `AV-01…AV-10`)

Legenda de coluna **O que resolve**: a tarefa do usuário que a tela fecha. **Forma**: quantos campos e qual ação primária. Todas usam `PublicShell` (marca «Mestral», tema do dispositivo, skip-link) `[V Publicas.jsx:119; Shells.jsx:33-51]`.

### 2.1 Tabela mestra

| ID | Rota | Tela (h1) | O que resolve | Campos / ação primária | Situação | API esperada (proposta ao U4) |
|---|---|---|---|---|---|---|
| **AV-01** | `/entrar` (`?motivo=`, `?erro=`, `?voltar=`) | **Entrar na mesa** | Voltar para a conta: 1 toque no Google **ou** e-mail + senha; recebe motivo de sessão expirada/senha alterada/saída | 0 campos + botão Google (1ª ação); 2 campos (E-mail, Senha) + **Entrar**; links Esqueci / Criar conta / Voltar ao convite | **Reformada** (E2) | `POST /api/auth/login` (existe); `GET /api/auth/google/start?voltar=` (nova); login unverified → `403 email_not_verified` (nova) |
| **AV-02** | `/criar-conta` | **Criar conta** | Criar conta com qualquer e-mail + senha (sem convite) | 3 campos (Seu nome, E-mail, Senha) + **Criar conta**; «Continuar com o Google»; «Já tenho conta — entrar» | **Nova** | `POST /api/auth/signup` → `202` sempre (uniforme) |
| **AV-03** | `/criar-conta/enviado` | **Verifique seu e-mail** | Explicar o link enviado e o que falta (mesmo texto p/ e-mail novo ou existente) | 0 campos; **Reenviar link** (cooldown) + «Trocar e-mail» + «Já tenho conta — entrar» | **Nova** (mesmo componente de AV-05) | `POST /api/auth/signup/resend` (nova; uniforme) |
| **AV-04** | `/esqueci-senha` | **Esqueci minha senha** | Pedir o link para criar nova senha | 1 campo (E-mail) + **Enviar link**; «Voltar a entrar» | **Nova** | `POST /api/auth/forgot-password` (nova; `202` sempre) |
| **AV-05** | `/esqueci-senha/enviado` | **Verifique seu e-mail** | Confirmar que o pedido foi recebido, sem revelar se a conta existe | 0 campos; **Reenviar link** (cooldown) + «Usei outro e-mail» + «Voltar a entrar» | **Nova** (mesmo componente de AV-03) | idem AV-04 |
| **AV-06** | `/confirmar-email?token=…` | **Confirmar e-mail** | Ativar a conta criada em AV-02 e abrir a sessão | 0 campos; automático (estado) + **Continuar** | **Nova** (deep link do e-mail de cadastro) | `POST /api/auth/verify-email` (nova) |
| **AV-07** | `/redefinir-senha?token=…` | **Redefinir senha** | Criar nova senha pelo link do e-mail | 1 campo (Nova senha) + **Salvar nova senha**; «Pedir novo link»; «Voltar a entrar» | **Reformada** (E3 — deixa de ser «Trocar senha») | `POST /api/auth/reset-password` (nova) |
| **AV-08** | `/primeiro-acesso` | **Sua mesa começa aqui** | Instância vazia (0 usuários): criar a conta do mestre | 3 campos (Seu nome, E-mail, Senha) + **Criar conta de mestre**; «Já tem uma mesa? Entrar» | **Existente** (E1) — só ajustes de mensagem e mostrar/ocultar | `GET /api/auth/status`, `POST /api/auth/setup` (existem) |
| **AV-09** | `/convite/:token` · `/convite/:token/aceitar` | **Você foi convidado para «X»** · **Entrar em «X»** | Visitante do convite: ver a mesa e entrar (conta nova por e-mail/senha **ou** Google; ou conta existente → `/join`) | Prévia: 0 campos + **Aceitar convite** + «Já tenho conta — entrar»; Aceite: 3 campos + **Aceitar convite e entrar** + «Continuar com o Google»; com sessão: **Entrar nesta mesa** | **Existente** (E4/E5) + delta Google e texto | `GET /api/invites/:token`; `POST …/accept`; `POST …/join` (existem) |
| **AV-10** | `/trocar-senha` | **Trocar senha** | Conta autenticada: trocar a senha (senha atual + nova) — **sai de `/redefinir-senha`** | 2 campos (Senha atual, Nova senha) + **Trocar senha**; conta só-Google → estado próprio | **Movida** (era `/redefinir-senha`, `App.jsx:185`) | `POST /api/auth/change-password` (existe) |

### 2.2 Rotas que **não** mudam de comportamento

- `/` (roteador de entrada): `setupRequired:true` → `/primeiro-acesso`; sem sessão → `/entrar` (preservando `?voltar=` interno quando a rota original era protegida); com sessão → `/campanhas` `[V router.js:85-95]`.
- `/licenca`, `/campanhas`, `/campanhas/importar`, `/convite/:token/aceitar` (regras de sucesso/erro atuais).
- `/entrar` continua aceitando `?voltar=` **só caminho interno** (`/…`, nunca `//`) `[V Publicas.jsx:99]`.

### 2.3 Ajuste de regra do roteador (`[D]`, para U4/U5)

1. `setupRequired:true` → **apenas** `/primeiro-acesso` é alcançável: `/entrar`, `/criar-conta`, `/esqueci-senha`, `/redefinir-senha`, `/confirmar-email`, `/trocar-senha` e o início do Google redirecionam para `/primeiro-acesso`. Motivo: com conta de 0 usuários não existe conta para entrar nem e-mail para recuperar; e o bootstrap do mestre continua sendo `/setup` (só com 0 usuários, transação imediata — `ADR-0011:20`) `[D]`.
2. `setupRequired:false` (a partir do 1º usuário) → `/primeiro-acesso` → `/entrar?motivo=configurada` (já existe `[V router.js:89-90]`).
3. Com sessão ativa → `/entrar`, `/criar-conta`, `/esqueci-senha`, `/esqueci-senha/enviado`, `/criar-conta/enviado`, `/redefinir-senha`, `/confirmar-email` → `/campanhas` (ou `voltar`, se houver). Exceção: `/convite/:token` com sessão **continua** mostrando a prévia com «Entrar nesta mesa» (`ADR-0012:25`). `/trocar-senha` exige sessão (sem sessão → `/entrar?voltar=/trocar-senha`) `[D]`.
4. Sessão expirada em qualquer tela (401/4401) → `/entrar?motivo=sessao` (já existe `[V 03:387]`).

## 3 · Diagrama de entrada (v2)

```
/  (GET /api/auth/status + GET /api/auth/me)
├─ setupRequired=true  ─────────────────────────────► /primeiro-acesso  ──[201]──► /campanhas ─► /c/:id/mesa
│                                                      (AV-08; só e-mail+senha; sem Google)
├─ sem sessão ─┬─► /entrar  (AV-01)  ──[200 login]──► /campanhas ─► /c/:id/mesa
│              │      │  ├─[Google redirect]──► accounts.google.com ─► /api/auth/google/callback ─► voltar | /campanhas
│              │      │  ├─«Esqueci minha senha»──► /esqueci-senha (AV-04) ─[sempre 202]─► /esqueci-senha/enviado (AV-05)
│              │      │  └─«Criar conta»──────────► /criar-conta (AV-02) ──[sempre 202]──► /criar-conta/enviado (AV-03)
│              │      └─ «Continuar com o Google» idem
│              ├─► /criar-conta (AV-02) ──► /criar-conta/enviado (AV-03)
│              │        e-mail (link de ativação, 24 h) ──► /confirmar-email?token=… (AV-06) ──► /campanhas | voltar
│              ├─► /esqueci-senha (AV-04) ──► /esqueci-senha/enviado (AV-05)
│              │        e-mail (link de nova senha, 30 min) ──► /redefinir-senha?token=… (AV-07) ──► /entrar?motivo=senha
│              └─► /convite/:token (AV-09) ─┬─► /convite/:token/aceitar ──[201]──► /c/:id/mesa
│                                            ├─«Continuar com o Google» ──► volta à prévia com sessão ──► «Entrar nesta mesa» ──► Mesa
│                                            └─«Já tenho conta — entrar» ──► /entrar?voltar=/convite/:token ──► volta à prévia com sessão
└─ com sessão ──────────────────────────────────────► /campanhas   (exceto /convite/:token, que mostra a prévia com sessão)
```

Ponto crítico do desenho: **o e-mail nunca leva a uma rota que existe antes da sessão; cada link carrega o próprio token e o estado da tela decide o resultado** (AV-06 e AV-07 não precisam de sessão e, no sucesso, a de AV-06 abre sessão; AV-07 volta ao login).

## 4 · Interação com o convite — fluxo mínimo decidido (`[D]`)

| Chegada | O que vê | Ação | Fim |
|---|---|---|---|
| Visitante sem sessão em `/convite/:token` | Prévia pública (mesa, papel jogador, validade) + **Aceitar convite** + «Já tenho conta — entrar» (já existe) `[V Publicas.jsx:293-312]` | «Aceitar convite» → AV-09 aceite (Nome/E-mail/Senha + **Continuar com o Google**) | Conta nova → `/c/:id/mesa` direto `[V J02:150]` |
| Visitante sem sessão que **já tem conta** | idem | «Já tenho conta — entrar» → `/entrar?voltar=/convite/:token` → login (e-mail/senha **ou** Google) → **volta à prévia agora com sessão** | A prévia mostra «Você já está na sua conta» + **Entrar nesta mesa** (`POST …/join`, `ADR-0012:25`) → **1 toque** → `/c/:id/mesa` |
| Visitante que escolhe **Google no aceite** | formulário de aceite | «Continuar com o Google» → redirect Google → cria conta (1º acesso) → **volta à prévia com sessão** (não some com a prévia) | «Entrar nesta mesa» → Mesa. *Não* faz `join` automático: 1 toque explícito confirma a conta certa e o papel |
| Já membro da mesa | prévia com sessão | «Entrar nesta mesa» | `/join` devolve `alreadyMember:true` → Mesa, sem consumir convite (`ADR-0012:20`) |
| `409 email_taken` no aceite | cartão «E-mail já tem conta no Mestral» `[V Publicas.jsx:420-427]` | texto novo: «Seu convite continua valendo — entre com a sua conta e toque em **Entrar nesta mesa**.» + botão «Entrar» → `/entrar?voltar=/convite/:token` + «Copiar mensagem para o mestre» (mantido como último recurso) | Prévia com sessão → «Entrar nesta mesa» → Mesa |

**Por que não há `join` automático após login/Google vindo do convite:** (1) o visitante pode ter entrado na conta errada (o Google escolhido pode não ser o da mesa) e o join consome o convite (`ADR-0012:21`); (2) a prévia já existe e mostra quem está conectado («Conectado como …») `[V Publicas.jsx:303]`; (3) manter 1 toque explícito evita surpresa e é o desenho já aprovado no ADR-0012. Custo: 1 toque.

**Por que o aceite tem «Continuar com o Google»:** evita que o visitante precise sair da prévia, ir a `/entrar`, voltar — o botão leva ao mesmo fluxo Google (que cria conta se não existir) e o retorno à prévia resolve o resto. É exatamente o mesmo componente de botão do AV-01/AV-02.

## 5 · Política de senha única do v2 (`[D]`)

| Item | Decisão | Por quê |
|---|---|---|
| Mínimo | **10 caracteres** (máx. 200, como hoje) | mantém a política já verificada no servidor (`passwords.js` 10–200; `ADR-0011:20`; `referencia.md:20`) — uma só regra em setup, criar conta, aceite, redefinir e trocar; nenhuma migração de regra; 10 é comprimento de frase curta (uso real) |
| Composição | **nenhuma** exigência de maiúscula, número ou símbolo | NIST: comprimento pesa mais que composição; menos erro no cadastro; «Pode ser uma frase.» na ajuda |
| Ajuda visível | «Pelo menos 10 caracteres. Pode ser uma frase.» | regra à vista, sem medidor colorido |
| Mostrar/ocultar | **sempre** que houver campo de senha (botão de 44×44 dentro do campo, `aria-pressed`, rótulo «Mostrar senha»/«Ocultar senha») | evita erro de digitação no mobile; serve também para setup e aceite (hoje não têm `[V Publicas.jsx:78-80, 438-440]`) |
| Confirmação («repita a senha») | **não** existe em nenhuma tela | com mostrar/ocultar + gerenciador de senhas (`autocomplete=new-password`) o campo duplicado só adiciona erro e um 4º campo; esquecimento tem recuperação por e-mail |
| Colar | permitido | gerenciadores de senha preenchem/colam |
| Limite no login | campo aceita 1–200 (sem `minlength`) | `referencia.md:20` |
| Conta só-Google | não tem senha; 「Esqueci minha senha」 envia link e **cria** uma senha | fecha o caso «entrei pelo Google, quero senha» sem tela de gestão |
| Fluxo de link (validade) | **cadastro: 24 h** · **redefinição: 30 min** · uso único; valores visíveis nas telas e no e-mail (U4 confirma) | 24 h absorve o «vou ver o e-mail depois» do cadastro; 30 min limita a janela do link sensível de senha |

## 6 · API esperada (proposta ao U4 — não é spec)

Rotas que a UX assume (nomes a critério do U4; o comportamento é o que importa):

| Comportamento | Proposta | Resposta que a UI precisa | Erros que a UI trata |
|---|---|---|---|
| Cadastro uniforme | `POST /api/auth/signup` | **sempre** `202` (sem cookie) — exista ou não o e-mail | `400` (formato), `429` + `Retry-After` |
| Reenviar link de cadastro | `POST /api/auth/signup/resend` | **sempre** `202` | `429` |
| Confirmar e-mail | `POST /api/auth/verify-email` (do deep link) | `200 {user}` + cookie | `400/410 link_invalid`, `429` |
| Pedir link de senha | `POST /api/auth/forgot-password` | **sempre** `202` | `400`, `429` |
| Redefinir senha | `POST /api/auth/reset-password` | `200` (sem cookie; revoga sessões antigas) | `400/410 link_invalid`, `400 invalid_input`, `429` |
| Login (conta não ativada) | `POST /api/auth/login` | `401 invalid_credentials` (mantido) | **novo** `403 email_not_verified` |
| Reenviar ativação no login | `POST /api/auth/signup/resend` | `202` | `429` |
| Google — iniciar | `GET /api/auth/google/start?voltar=` (302 para `accounts.google.com`) | redirect + `state`/PKCE | — |
| Google — callback | `GET /api/auth/google/callback` (302 para `voltar` ou `/campanhas`) | cookie `mestral_sid` ou redirect com `?erro=` | `erro=google_cancelado|google_falhou|google_nao_verificado|google_sem_email|google_indisponivel` |
| `me` / `status` | `GET /api/auth/me`, `GET /api/auth/status` | pode ganhar `emailVerified` / `hasPassword` / `googleLinked` | — |

Regras de servidor que a UX exige (não é detalhe de UI): respostas **uniformes** (tempo e corpo) em `signup` e `forgot-password`; token de uso único com hash no banco; callback Google com `state` amarrado à sessão de OAuth; vínculo Google↔conta por **e-mail normalizado (minúsculas, trim) com `email_verified=true`**; callback Google não cria conta quando `setupRequired=true`.

**Origem canônica dos links e do callback (card D1, 30/12/2026):** `https://mestral-rpg.com.br` (apex; `www`→301; `https://mestral-rpg.fly.dev` continua como alias) — `docs\operacao\dominio.md:12-15`; `app\fly.toml:20`. Os links dos e-mails usam `https://mestral-rpg.com.br/…`; o `redirect_uri` do Google é `https://mestral-rpg.com.br/api/auth/google/callback` (registrar também o do alias se o e2e/deploy rodar em `.fly.dev` — U4). Cookies são host-only: sessão aberta em `.fly.dev` não vale no domínio novo (`dominio.md:73`).

## 7 · O que **não** entra (cortes do v2)

| Corte | Por quê (menos é mais) | O que fica no lugar |
|---|---|---|
| **2FA / código por app ou SMS** | nenhum 2FA no produto; exigiria tela de gestão e recuperação própria (tempestade de escopo) | senha ≥ 10 + Google + link de e-mail |
| **Magic link / login sem senha por e-mail** | duplica o reset; o link de reset já resolve e o Google cobre «1 toque» | «Continuar com o Google» e 「Esqueci minha senha」 |
| **Outros provedores (Apple, Microsoft, Discord, Facebook)** | cada um é uma nova superfície de vínculo, CSP e suporte | Google (pedido do dono); outros só com pedido novo |
| **CAPTCHA / Turnstile / hCaptcha** | é script de terceiro (fere CSP `default-src 'self'`, `ADR-0011:31`); o risco é hoje coberto por rate limit + resposta uniforme | rate limits (`login` 5/min `ip:email`; `signup`/`forgot` por IP), resposta uniforme; se abuso aparecer, decisão nova |
| **Botão/imagem/script oficial do Google (GIS, `accounts.google.com/gsi/client`)** | script e asset externos dentro do app; quebra «roda sem rede externa» (`01:50`) e CSP | botão próprio escrito **«Continuar com o Google»** (só texto; sem logo externo), que é um link para `/api/auth/google/start` |
| **Popup do Google** | bloqueador de popup no celular e webview; exige canal `postMessage` | **redirect** (único fluxo) |
| **Campo «Lembrar de mim»** | a sessão já é fixa de 30 dias (`ADR-0011:19`) | nada |
| **Campo «Repita a senha»** | ver §5 | mostrar/ocultar + gerenciador de senhas |
| **Medidor de força colorido** | ruído visual; a regra é comprimento | frase «Pelo menos 10 caracteres. Pode ser uma frase.» |
| **Google no Setup do 1º mestre (`/primeiro-acesso`)** | o bootstrap é uma transação única de 1 conta (`ADR-0011:20`); o dono vincula o Google depois ao entrar com ele | setup com e-mail + senha; login posterior com Google vincula (e-mail verificado) |
| **Tela «Sua conta / logins vinculados»** (vincular/desvincular Google, trocar e-mail, excluir conta) | raro; exigiria rotas novas e política própria | vínculo implícito no login Google; trocar senha em `/trocar-senha`; sair em Ajuda → Conta/`/campanhas` |
| **Encerrar sessões de outros dispositivos** | já acontece em `change-password` (revoga todas — `referencia.md:33`) e no reset | aviso na tela «As outras sessões desta conta foram encerradas.» |
| **Convite nominal por e-mail / reenviar convite por e-mail** | o convite é link entregue por fora (`01:75` corte 6) | link copiável do mestre (já existe) |
| **2ª conta com o mesmo e-mail (senha + Google separadas)** | confunde e-Ja-se verificado = mesma pessoa | vínculo automático (`AX-19`) |
| **Passkeys / biometria** | fora do pedido | Google + senha |
| **E-mail de boas-vindas / notificação ao mestre quando alguém entra** | sem infraestrutura de notificação; a lista de Membros já mostra `desde` (`ADR-0012:48`) | e-mails só transacionais de auth (ativação e nova senha) |
| **Tela dedicada de «Conta» dentro do shell** | mais uma rota para 2 ações raras | Ajuda → Conta (Trocar senha / Sair) `[V Ajuda.jsx:104-113]` |
| **Redefinição pelo código do mestre** (antigo J15) | removida no BF/S-01 por tomada de conta (`ADR-0011:13`) | link por e-mail (AV-04 → AV-07) |

## 8 · O que muda nos documentos existentes (para U3 / U4 / U5 — não alterado aqui)

- `ux\03-arquitetura-informacao.md`: §3.7 («/entrar» ganha Google/Criar conta/Esqueci; `/redefinir-senha` passa a ser o link do e-mail), §7 (rotas de entrada), §8.1 (estados), §10.1 (rotas + `AV-01..AV-10`).
- `ux\08-criterios-aceite.md`: **AC-054 substituído**; AC-053 e AC-056 estendidos; novos `AX-01…AX-36` (`07-criterios-aceite-ax.md`) a incorporar como AC-107+ pela U3.
- `ux\04`, `ux\06`, `ux\07`: novas telas AV-01..AV-07, AV-10 e delta de AV-08/AV-09 (U3).
- `app\web\src\router.js`, `App.jsx:152,185`, `Publicas.jsx`, `Ajuda.jsx:111`: rotas novas e re-home de «Trocar senha» (U5+).
- `app\server\src\routes\auth.route.js` + novas rotas/email/OAuth (`ADR-0011` será superseded por decisão do U4 sobre e-mail/OAuth) (U4).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> Fluxos F-01…F-09, estados por tela (vazio/carregando/erro/offline) e decisões do Google
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Copy final PT-BR de todas as telas e e-mails
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Hierarquia em ~5 s, ordem de foco, atributos, alvos, teclado, aria (360×800 → 1280×720)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\05-ajuda-primeiro-uso.md
 -> Encaixe nas 3 camadas de ajuda e não-insistência
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\06-heuristicas-e-riscos.md
 -> Checklist heurístico (Nielsen) e riscos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> Critérios de aceite UX AX-01…AX-36
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> Decisões para o dono, com recomendação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md
 -> Evidência bruta `arquivo:linha`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\api-auth-hoje.md
 -> API de auth atual e lacunas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\ui-atual-auth.md
 -> Telas públicas atuais (código lido)
