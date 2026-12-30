# 02 · Fluxos e estados — Auth v2 (Google, cadastro, recuperação, setup, convite, trocar senha)

- **Card:** U1 · **Data:** 2026-12-30
- **Lê antes:** `01-mapa-telas-rotas-e-cortes.md` (IDs AV-01…AV-10, rotas, decisões).
- **Convenção:** `→` = navegação; `[ ]` = ação/toque; `(estado)` = estado da tela; *Itálico* = retorno imediato.
- **Regra de ouro:** o servidor é a verdade (`02-jornadas.md:31`); nada de «quase lá»/«enviado» sem resposta; o que já foi digitado **nunca** se perde quando um erro de ação acontece.

## 0 · Decisões do Google (com justificativa)

| Pergunta | Decisão `[D]` | Por quê |
|---|---|---|
| Popup ou redirect? | **Redirect (Authorization Code + PKCE, estado no servidor)**; `GET /api/auth/google/start?voltar=…` → 302 `accounts.google.com` → `GET /api/auth/google/callback` → 302 destino. **Sem popup** | bloqueador de popup no celular/webview; popup exigiria mensagem via `window.opener`; redirect funciona no PWA instalado e no Safari iOS; o callback é GET de topo → o cookie `SameSite=Lax` é gravado normalmente (`ADR-0011:24,39`). Não existe estado «popup bloqueado» porque não há popup |
| Conta Google com e-mail que **já tem conta por senha** | **Vincula automaticamente** (mesma conta): `email_verified=true` do Google + e-mail normalizado igual ao da conta → adiciona a identidade Google; **a senha antiga continua valendo**; nenhuma pergunta | o e-mail verificado pelo Google prova a posse do endereço; perguntar senha criaria um beco para quem a esqueceu; pedir «criar outra conta» violaria a regra de não duplicar e-mail. Se a conta existente estiver **com cadastro pendente** (e-mail não confirmado), a confirmação do Google também a ativa |
| Google sem e-mail verificado | **Recusa** (não cria, não vincula) → `/entrar?erro=google_nao_verificado` | prova de posse ausente; não há como garantir que o e-mail é da pessoa |
| Google sem e-mail no retorno | **Recusa** → `/entrar?erro=google_sem_email` | caso de borda do provedor; o formulário continua como saída |
| Primeiro acesso Google (sem conta) | **Cria conta** (nome = nome do perfil Google; fallback: parte antes do `@`), e-mail verificado, **sem senha**; cai em `voltar` ou `/campanhas` | é o pedido do dono («entrar com o Google»); senha pode ser criada depois via 「Esqueci minha senha」 |
| `setupRequired=true` (0 usuários) | Início do Google, `/entrar`, `/criar-conta`, `/esqueci-senha` → `/primeiro-acesso` | bootstrap é uma transação de 1 conta (`ADR-0011:20`); ver `01` §7 (corte «Google no setup») |
| `voltar` | Levado no `state` do OAuth (não em cookie); **só caminho interno** `/…` (nunca `//`, `http`) | após o callback o usuário volta à prévia do convite ou à rota protegida que pediu login |
| Cancelou o consentimento | Google volta com `error=access_denied` → `/entrar?erro=google_cancelado` | mensagem informativa + foco no `h1`; nada criado |
| Falha técnica (troca de código, 5xx, rede) | `/entrar?erro=google_falhou` | mensagem + tentar de novo; nada criado |
| Provedor desligado/sem config | `/entrar?erro=google_indisponivel` (o botão só aparece quando o servidor diz que está configurado? **Não**: o botão aparece sempre que `setupRequired=false`; o erro só ocorre se o servidor recusar — `[D]` manter simples) | evita `status` com flags de UI; 1 estado de erro cobre |
| Rótulo do botão | **«Continuar com o Google»** em AV-01, AV-02 e AV-09 (aceite) — **um** label, **um** componente; só texto, sem logo/script externo | funciona para «entrar» e «criar conta»; evita dependência externa; opção literal «Entrar com o Google» em `08-decisoes-abertas.md` (D-03) |

## 1 · Fluxos (9)

### F-01 · Entrar com e-mail e senha · AV-01

- **Ator / pré:** pessoa com conta; `setupRequired=false`; rede.
- **Passos:** Abre `/entrar` (ou é levada por `?motivo=sessao|senha|saiu|configurada` / `?voltar=`) → vê `h1` «Entrar na mesa», (mensagem de motivo, se houver), **[Continuar com o Google]**, «ou entre com e-mail e senha», E-mail, Senha [Mostrar], **[Entrar]**, links.
  1. Foca o E-mail (toque; **sem autofocus** — o teclado não sobe sozinho) → teclado com `enterkeyhint=next`.
  2. Digita e-mail → Tab/Próximo → Senha (`enterkeyhint=send`).
  3. [Entrar] → *botão «Entrando…» desabilitado (1 envio); campos travados*.
- **Sucesso:** `200 {user}` + cookie → *toast «Bem-vindo, {nome}!»* → `voltar` (se interno) ou `/campanhas` → fim. (Se `voltar=/convite/:token`: vai a AV-09 com sessão.)
- **Erros:** campo vazio → erro inline no campo, foco no primeiro inválido (`01` §4/`03` §8.9); `401 invalid_credentials` → alerta «E-mail ou senha não conferem. Confira e tente de novo.» (`role=alert`), e-mail preservado, foco no alerta, senha selecionada para re-digitar; `403 email_not_verified` → aviso + **[Reenviar link de ativação]** (cooldown 60 s); `429` → «Muitas tentativas. Aguarde N s e tente de novo.» com **[Entrar]** desabilitado até `N` zerar (contagem em `aria-live=polite`, sem anunciar cada segundo); `5xx`/rede → alerta «Não consegui falar com o servidor agora. Tente de novo em instantes.»; offline → «Entrar precisa de conexão. Tente de novo quando o sinal voltar.» (campos preservados).
- **Cliques/taps:** 1 (Entrar). **Becos evitados:** credencial errada não limpa e-mail; não há tela «meio logado»; `voltar` externo é descartado.
- **Estados:** (vazio) n/a · (carregando inicial) esqueleto do cartão enquanto `status`/`me` respondem, botões desabilitados · (carregando envio) «Entrando…» · (erro) acima · (offline) acima.

### F-02 · Entrar ou criar conta com o Google · AV-01/AV-02/AV-09 → callback

- **Ator / pré:** `setupRequired=false`; rede; Google configurado no servidor.
- **Passos:** [Continuar com o Google] → *botão muda para «Abrindo o Google…» (desabilitado)* → navegação de topo para `accounts.google.com` (fora do app) → consentimento → `GET /api/auth/google/callback` (servidor valida `state`, troca código, lê `email_verified`, cria conta **ou** vincula **ou** entra) → 302 para `voltar` ou `/campanhas` (cookie novo).
- **Retorno imediato:** o botão muda ao toque; a volta já chega autenticada. Se voltou a `/entrar?voltar=/convite/:token`… não: o callback vai **direto** a `voltar` (`/convite/:token`), que renderiza a prévia com sessão.
- **Sucesso:** (1º acesso) conta criada + sessão → `voltar` | `/campanhas`; (conta existente) sessão → `voltar` | `/campanhas`; (convite) prévia com sessão → «Entrar nesta mesa» (1 toque).
- **Erros / fins alternativos:** `?erro=google_cancelado` → aviso «Você cancelou o acesso pelo Google. Tente de novo ou entre com e-mail e senha.» (`role=status`); `google_falhou` → alerta «Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.»; `google_nao_verificado` → «Sua conta do Google não tem e-mail verificado. Verifique no Google e tente de novo, ou entre com e-mail e senha.»; `google_sem_email` → «O Google não devolveu seu e-mail. Entre com e-mail e senha.»; `google_indisponivel` → «O acesso pelo Google está indisponível agora. Entre com e-mail e senha.». Em **todos**: o formulário e-mail/senha e o botão Google continuam na tela (sem beco); URL fica limpa do `?erro=` após o anúncio (*replaceState*).
- **Offline:** com `navigator.onLine === false` (ou clique detecta falha de rede antes de navegar) → não navega; mostra «Continuar com o Google precisa de conexão.» ao lado do botão; formulário continua.
- **Cliques/taps:** 1 no app + consentimento no Google. **Becos evitados:** popup bloqueado (não existe); e-mail não verificado (recusa com saída); conta duplicada (vincula); `state` vencido/replay → `google_falhou` (mesma saída); usuário volta pelo botão «Voltar» do navegador → cai em `/entrar` sem erro (histórico: `start` → Google → callback 302 → destino; o callback não fica no histórico).
- **Estados:** (carregando) «Abrindo o Google…» no botão; (erro) acima; (offline) acima.

### F-03 · Criar conta com e-mail e senha · AV-02 → AV-03

- **Ator / pré:** `setupRequired=false`; rede.
- **Passos:** [Criar conta] (link em AV-01) → `/criar-conta`: `h1` «Criar conta», «Sua conta serve para todas as mesas.»; **Seu nome** (`autocomplete=name`), **E-mail** (`autocomplete=email inputmode=email`), **Senha** (`autocomplete=new-password`, dica «Pelo menos 10 caracteres. Pode ser uma frase.», [Mostrar]); **[Criar conta]**; «ou»; **[Continuar com o Google]**; «Já tem conta? **Entrar**».
  1. Preenche os 3 campos (validação só no submit/blur; nunca envia com campo inválido).
  2. [Criar conta] → «Criando conta…» (desabilitado).
- **Sucesso (uniforme):** **sempre** `202` → `/criar-conta/enviado` (AV-03) com o e-mail digitado em memória (`sessionStorage.mestral.auth.emailPendente`, não vai na URL): `h1` «Verifique seu e-mail», «Mandamos um link para **{e-mail}**. Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha. O link vale por 24 horas. Não achou? Olhe em Spam ou Lixo eletrônico.» + **[Reenviar link]** (cooldown 60 s) + «Trocar e-mail» (volta a AV-02 com campos preenchidos) + «Já tenho conta — entrar» (→ AV-01). **Ninguém entra logado aqui** — é isso que impede saber se o e-mail já existia.
- **Fim:** e-mail chega; o link leva a F-04 (conta nova) ou a AV-01 com aviso (conta existente, no e-mail).
- **Erros:** nome vazio/<2/>80, e-mail vazio/formato, senha <10 → inline no campo + foco no primeiro; `429` → «Muitas tentativas. Aguarde N s e tente de novo.» com botão desabilitado até zerar; `5xx`/rede → «Não consegui criar sua conta agora. Tente de novo.» (campos preservados); offline → «Criar conta precisa de conexão.»
- **Cliques/taps:** 1 (Criar conta). **Becos evitados:** e-mail inválido digitado com espaço/maiúscula → normalizado (trim + minúsculas) antes de enviar; e-mail já cadastrado → **mesma tela e mesmos textos** (zero enumeração); usuário que fecha o e-mail → «Reenviar link» ou refaz AV-02 (sem beco).
- **Estados:** (carregando) «Criando conta…» · (erro) acima · (offline) acima.

### F-04 · Confirmar e-mail (link do cadastro) · AV-06

- **Ator / pré:** pessoa com o link do e-mail de cadastro (24 h, uso único); qualquer aparelho.
- **Passos:** abre `/confirmar-email?token=…` (cold start: splash ~1 s cobre; o token fica intacto) → *esqueleto «Confirmando seu e-mail…»* → `POST /api/auth/verify-email {token}`.
- **Sucesso:** `200 {user}` + cookie → *redireciona para `voltar` (se veio de convite/rota protegida) ou `/campanhas`, com aviso/toast «E-mail confirmado. Você já está na sua conta.»*. Falha de redirect → tela «E-mail confirmado. Sua conta está pronta.» + **[Continuar]**.
- **Erros:** token expirado, já usado ou inválido (mesma resposta, sem distinguir) → `h1` «Não deu para confirmar este e-mail», «Este link expirou ou já foi usado. Entre com a sua conta; se ainda não ativou, peça outro link ao entrar.» + **[Ir para Entrar]** (→ AV-01) + **[Criar conta de novo]** (→ AV-02). Sem token (`/confirmar-email`) → «Link incompleto. Abra o link do e-mail de novo.» + **[Ir para Entrar]**. `429` → espere. `5xx`/rede → «Não consegui confirmar seu e-mail agora.» + **[Tentar de novo]**; offline → «Confirmar e-mail precisa de conexão. Abra o link de novo quando a internet voltar.» + **[Tentar de novo]**.
- **Cliques/taps:** 0 (automático). **Becos evitados:** link aberto 2× → 2ª vez cai no erro com saída para Entrar; pessoa que já entrou antes de clicar → token continua válido até ser usado/expirar (o link apenas ativa).
- **Estados:** (carregando) «Confirmando seu e-mail…» com `aria-busy` · (erro) acima · (offline) acima.

### F-05 · Esqueci minha senha (pedir o link) · AV-04 → AV-05

- **Ator / pré:** qualquer pessoa; `setupRequired=false`; rede.
- **Passos:** [Esqueci minha senha] (link em AV-01, abaixo da Senha) → `/esqueci-senha`: `h1` «Esqueci minha senha», «Digite o e-mail da sua conta. Mandamos um link para você criar uma nova senha.»; **E-mail**; **[Enviar link]**; «Lembrou? **Voltar a entrar**».
  1. Digita e-mail → [Enviar link] → «Enviando…».
- **Sucesso (uniforme):** **sempre** `202` → `/esqueci-senha/enviado` (AV-05): `h1` «Verifique seu e-mail», «Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. O link vale por 30 minutos. Não achou? Olhe em Spam ou Lixo eletrônico.» + **[Reenviar link]** (cooldown 60 s) + «Usei outro e-mail» (→ AV-04) + «Voltar a entrar» (→ AV-01). E-mail digitado ecoado só em memória (ex.: «Se existir uma conta com **voce@…**, …»); após refresh, sem o e-mail.
- **Fim:** e-mail chega (se a conta existir) → F-06.
- **Erros:** vazio «Digite o e-mail da sua conta.» / formato «Use um e-mail como nome@exemplo.com.» (inline); `429` → «Muitas tentativas. Aguarde N s e tente de novo.» + botão desabilitado até zerar (também no reenvio de AV-05); `5xx`/rede → «Não consegui enviar o link agora. Tente de novo.»; offline → «Enviar o link precisa de conexão.»
- **Nota de privacidade:** a tela AV-05 é idêntica para e-mail que existe e que não existe (copy, layout, tempo de resposta do servidor equalizado pelo U4 — `[D]`; `[NV]` o tempo real).
- **Cliques/taps:** 1. **Becos evitados:** conta só-Google → o mesmo fluxo serve para criar a primeira senha (o e-mail diz «crie uma nova senha»).
- **Estados:** (carregando) «Enviando…» · (erro) acima · (offline) acima.

### F-06 · Redefinir senha pelo link · AV-07

- **Ator / pré:** link do e-mail de AV-05 (30 min, uso único), qualquer aparelho.
- **Passos:** abre `/redefinir-senha?token=…` (splash ~1 s, token intacto) → *esqueleto «Conferindo o link…» (`aria-busy`)* → valida o token (servidor: `GET` leve ou o próprio submit valida; `[D]` preferir validar no carregamento para não deixar digitar à toa — U4 decide a rota).
  - **Válido:** `h1` «Redefinir senha», «Crie uma nova senha para a sua conta. Ao salvar, as outras sessões desta conta serão encerradas.» → 1 campo **Nova senha** (`autocomplete=new-password`, dica «Pelo menos 10 caracteres. Pode ser uma frase.», [Mostrar]) → **[Salvar nova senha]** → «Salvando…» → `200` (sem cookie; revoga todas as sessões da conta) → `/entrar?motivo=senha` («Senha alterada. Entre com a nova senha.»).
  - **Sem token** (`/redefinir-senha`): `h1` «Link incompleto», «Abra o link do e-mail de novo, ou peça um novo.» + **[Pedir novo link]** (→ AV-04) + **[Voltar a entrar]** (→ AV-01).
  - **Token inválido, expirado ou já usado** (mesma mensagem): `h1` «Este link não vale mais», «Ele expirou ou já foi usado. Peça um novo link para criar a sua senha.» + **[Pedir novo link]** + **[Voltar a entrar]**.
- **Erros no envio:** senha <10 → inline; `400/410` (token venceu enquanto digitava) → mesmo estado «não vale mais» (sem perder o texto? o campo some; a saída é pedir novo link); `429` → espere; `5xx`/rede → «Não consegui salvar a nova senha agora. Tente de novo.» (campo preservado); offline → «Redefinir senha precisa de conexão.»
- **Quantos cliques:** 1 (Salvar) + 1 (Entrar depois). **Becos evitados:** link aberto 2× → 2ª vez «não vale mais» com saída; sessão antiga não continua viva (revogação dita na tela); não faz login automático (volta ao login com motivo — coerente com «sucesso → login» e evita sessão sem senha digitada).
- **Estados:** (carregando link) esqueleto · (carregando envio) «Salvando…» · (erro) acima · (offline) acima.

### F-07 · Setup do 1º mestre · AV-08

- **Ator / pré:** `GET /api/auth/status` → `setupRequired=true` (0 usuários); rede.
- **Passos:** `/` → `/primeiro-acesso`. `h1` «Sua mesa começa aqui»; kicker «Primeiro acesso» (**sem** «0 usuários»); «Você é o primeiro a chegar: crie a conta de mestre. Depois a mesa guia convite → ficha → primeira rolagem.»; **Seu nome**, **E-mail**, **Senha** (dica 10+, [Mostrar]); **[Criar conta de mestre]**; «Já tem uma mesa configurada? **Entrar**». **Sem botão Google** (`01` §7).
- **Sucesso:** `201 {user}` + cookie → `/campanhas` (vazio «Sua mesa ainda não tem campanhas» + Criar campanha) → fluxo J01 `[V 02:88-91]`.
- **Erros:** inline (nome 2–80, e-mail, senha 10–200); `409 setup_closed` → toast «A mesa já está configurada — entre com sua conta.» → `/entrar?motivo=configurada` (já existe `[V Publicas.jsx:56]`); `429` → espere; rede → «Não consegui falar com o servidor agora. Tente de novo em instantes.»; offline → «Para configurar a mesa, conecte-se à internet.»
- **O que muda face à tela atual:** kicker sem «0 usuários»; [Mostrar] na senha; foco no `h1` (não no campo); link «Entrar» mantido. **Nada mais muda.**
- **Estados:** (carregando) esqueleto dos 3 campos + botão desabilitado enquanto `status` responde · (vazio) n/a · (erro) acima.

### F-08 · Convite com Google ou conta existente · AV-09

- **Fluxo mínimo:** `01` §4. Resumo dos caminhos:
  - **Conta nova (sem Google):** prévia → [Aceitar convite] → AV-09 aceite (Nome/E-mail/Senha, [Mostrar]) → [Aceitar convite e entrar] → `201` → `/c/:id/mesa` (já existe `[V J02:147-151]`).
  - **Conta nova (Google):** prévia → [Aceitar convite] → aceite → [Continuar com o Google] → Google → callback → **volta a `/convite/:token` com sessão** → [Entrar nesta mesa] (`/join`) → Mesa. (2 toques no app + consentimento.)
  - **Conta existente (senha ou Google):** prévia → [Já tenho conta — entrar] → `/entrar?voltar=/convite/:token` → login (F-01 ou F-02) → **volta à prévia com sessão** → [Entrar nesta mesa] → Mesa.
  - **`409 email_taken` no aceite:** cartão «E-mail já tem conta no Mestral» + «Seu convite continua valendo — entre com a sua conta e toque em **Entrar nesta mesa**.» + [Entrar] → `/entrar?voltar=/convite/:token` + [Copiar mensagem para o mestre] (último recurso, mantido).
  - **Já membro:** `/join` → `alreadyMember:true` → Mesa direto (não consome convite).
- **Estados:** iguais aos existentes (`03` §8.1 linhas 404-405) + «Continuar com o Google» segue os erros/offline de F-02; `404 invite_invalid` → «Este convite não vale mais…» + [Já tenho conta — entrar] (se sem sessão) ou [Ir para Minhas campanhas] (com sessão).
- **Offline:** «O convite precisa de conexão para ser conferido» (prévia) e «O aceite precisa de conexão» (aceite) — já existentes `[V Publicas.jsx:263,375]`.

### F-09 · Trocar senha (conta autenticada) · AV-10 `/trocar-senha`

- **Por que existe:** hoje é a tela `TrocarSenha` em `/redefinir-senha` `[V App.jsx:185]`; no v2 `/redefinir-senha` é o link do e-mail (AV-07) → a troca autenticada muda de rota e é alcançada por **Ajuda → Conta → [Trocar senha]** `[V Ajuda.jsx:111]` (e pelo botão equivalente de `/campanhas` se existir).
- **Passos:** [Trocar senha] → `/trocar-senha` (exige sessão; sem sessão → `/entrar?voltar=/trocar-senha`): `h1` «Trocar senha», «Sua conta: {nome} · {e-mail}»; **Senha atual** (`autocomplete=current-password`), **Nova senha** (`autocomplete=new-password`, 10+, [Mostrar]); **[Trocar senha]** → «Salvando…».
- **Sucesso:** `200 {user}` + cookie novo; `toast` «Senha alterada. As outras sessões desta conta foram encerradas.» (já existe `[V Publicas.jsx:174]`); fica na tela ou volta para Ajuda → Conta (`[D]`: `navigate(-1)`/Ajuda).
- **Erros:** senha atual vazia/errada → inline no campo («Senha atual incorreta.») e foco nele; nova <10 → inline; `429`; rede/offline → «Trocar senha precisa de conexão.»
- **Conta só-Google (sem senha):** em vez do formulário → «Sua conta entra pelo Google e ainda não tem senha. Para criar uma, use «Esqueci minha senha» — mandamos um link no seu e-mail.» + [Ir para Esqueci minha senha] (`/esqueci-senha`). (Não há senha atual a pedir.)
- **Estados:** (carregando) «Salvando…» · (erro) acima · (offline) acima.

## 2 · Matriz de estados por tela (vazio · carregando · erro · offline)

| Tela | Vazio | Carregando | Erro (resumo) | Offline |
|---|---|---|---|---|
| **AV-01** `/entrar` | n/a (links de saída sempre visíveis: Esqueci, Criar conta, Voltar ao convite quando houver, Licença) | esqueleto do cartão enquanto `status`/`me` respondem; envio → «Entrando…» e botões desabilitados | inline por campo; `401` alerta genérico; `403 email_not_verified` + reenviar; `429` com espera; `5xx`/rede; `?erro=google_*` (5) | «Entrar precisa de conexão» (sem cache de sessão); campos preservados; Google não navega |
| **AV-02** `/criar-conta` | n/a | «Criando conta…» | inline (nome/e-mail/senha); `429`; `5xx`/rede (campos preservados) | «Criar conta precisa de conexão» |
| **AV-03** `/criar-conta/enviado` | sem e-mail em memória → copy sem o endereço | «Reenviando…»; botão de reenvio em cooldown «Reenviar em N s» | `429` no reenvio (espera); `5xx`/rede | botão diz «Reenviar link precisa de conexão»; página legível |
| **AV-04** `/esqueci-senha` | n/a | «Enviando…» | inline; `429`; `5xx`/rede | «Enviar o link precisa de conexão» |
| **AV-05** `/esqueci-senha/enviado` | sem e-mail em memória → copy sem o endereço | «Reenviando…»; cooldown | `429`; `5xx`/rede | «Reenviar link precisa de conexão» |
| **AV-06** `/confirmar-email` | sem token → «Link incompleto» | «Confirmando seu e-mail…» (`aria-busy`) | expirado/usado/inválido (uniforme) → [Ir para Entrar] + [Criar conta de novo]; `429`; `5xx` | «Confirmar e-mail precisa de conexão» + [Tentar de novo] |
| **AV-07** `/redefinir-senha` | sem token → «Link incompleto» (saídas) | «Conferindo o link…»; envio «Salvando…» | link expirado/usado/inválido (uniforme) → [Pedir novo link] + [Voltar a entrar]; inline senha <10; `429`; `5xx` | «Redefinir senha precisa de conexão» + [Tentar de novo] |
| **AV-08** `/primeiro-acesso` | n/a (link «Já tem uma mesa? Entrar») | esqueleto dos 3 campos; «Criando conta…» | inline; `409 setup_closed` → `/entrar?motivo=configurada` (fim alternativo); `429`; `5xx` | «Para configurar a mesa, conecte-se à internet» |
| **AV-09** `/convite/:token` · `/aceitar` | n/a; `404 invite_invalid` com saídas | esqueleto do cartão; «Criando…»/«Entrando…» | `404`, `409 email_taken` (texto novo), `429`, inline, Google erros (F-02) | «O convite precisa de conexão…» / «O aceite precisa de conexão» |
| **AV-10** `/trocar-senha` | conta só-Google → estado com [Ir para Esqueci minha senha] | «Salvando…» | inline (senha atual incorreta / nova <10); `429`; `5xx` | «Trocar senha precisa de conexão» |

**Transversal de rede:** todas as 10 telas são **não cacheáveis** para efeito de sessão (`03:395`); o shell do PWA pode estar em cache e renderizar a página — as ações dizem «precisa de conexão» e nada é enfileirado (não há outbox de auth). Nenhuma tela mostra spinner infinito: falha de rede vira estado de erro com saída em ≤ 10 s (`[D]`; timeout do cliente definido pelo U4).

## 3 · Tabela de saídas (prova de «sem beco», base do AX-15)

| Estado | Saída nomeada |
|---|---|
| `/entrar` credencial errada / `429` / rede | [Entrar] de novo (quando liberado) · [Esqueci minha senha] · [Criar conta] |
| `/entrar` conta não ativada | [Reenviar link de ativação] · [Criar conta] |
| `/entrar?erro=google_*` (5) | [Continuar com o Google] · formulário e-mail/senha · [Criar conta] |
| `/criar-conta` erro | [Criar conta] de novo · [Entrar] |
| `/criar-conta/enviado` | [Reenviar link] · [Trocar e-mail] · [Já tenho conta — entrar] |
| `/esqueci-senha/enviado` | [Reenviar link] · [Usei outro e-mail] · [Voltar a entrar] |
| `/confirmar-email` expirado/usado | [Ir para Entrar] · [Criar conta de novo] |
| `/redefinir-senha` sem token / link inválido | [Pedir novo link] · [Voltar a entrar] |
| `/redefinir-senha` sucesso | `/entrar?motivo=senha` (login) |
| `/primeiro-acesso` `409 setup_closed` | `/entrar?motivo=configurada` |
| `/convite/:token` inválido | [Já tenho conta — entrar] (sem sessão) · [Ir para Minhas campanhas] (com sessão) |
| `/convite/:token/aceitar` `409 email_taken` | [Entrar] (`?voltar=`) · [Copiar mensagem para o mestre] |
| `/trocar-senha` conta só-Google | [Ir para Esqueci minha senha] |

## 4 · E-mails transacionais (conteúdo mínimo — o layout é do U2/U3)

| E-mail | Assunto | Conteúdo | Link |
|---|---|---|---|
| Ativação de cadastro (novo) | «Confirme seu e-mail no Mestral» | remetente **Mestral** `nao-responda@mestral-rpg.com.br`; «Você pediu para criar sua conta. Toque no botão para ativar. Vale por 24 horas e serve uma vez só. Se não foi você, ignore este e-mail.» | `https://mestral-rpg.com.br/confirmar-email?token=…` |
| Cadastro com e-mail que **já tem conta** | «Você já tem conta no Mestral» | «Alguém (provavelmente você) tentou criar uma conta com este e-mail, que já existe. Entre com a sua conta ou crie uma nova senha. Se não foi você, ignore este e-mail.» | `https://mestral-rpg.com.br/entrar` e `…/esqueci-senha` |
| Redefinição de senha | «Crie uma nova senha no Mestral» | «Recebemos um pedido para criar uma nova senha. O link vale por 30 minutos e serve uma vez só. Ao salvar, as outras sessões da conta serão encerradas. Se não foi você, ignore este e-mail — sua senha continua a mesma.» | `https://mestral-rpg.com.br/redefinir-senha?token=…` |
| Conta só-Google (mesmo pedido) | idem («Crie uma nova senha no Mestral») | **mesmo texto genérico** do e-mail de redefinição — não revela se a conta é Google ou tem senha; a pessoa cria a primeira senha pelo mesmo link | `https://mestral-rpg.com.br/redefinir-senha?token=…` |

Regras: sem rastreio/abertura, sem imagens remotas, sem dados da mesa, remetente e URL no domínio canônico **`mestral-rpg.com.br`** (card D1 — `docs\operacao\dominio.md:12-15`; DNS/MX pendentes, D-02), `Reply-To` desativado (`nao-responda@`). `[D]` — o conteúdo exato do HTML é do U3; aqui vai o texto.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Rotas, IDs AV, API esperada, cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Toda a copy final (botões, erros, ajudas, motivos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> Critérios testáveis derivados destes fluxos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\api-auth-hoje.md
 -> O que a API faz hoje e o que falta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\decisoes-e-criterios-vigentes.md
 -> AC-052…AC-056, ADR-0011/0012 citados
