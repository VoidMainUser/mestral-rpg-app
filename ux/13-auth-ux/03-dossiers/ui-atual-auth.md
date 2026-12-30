# Dossier · UI de auth atual (código do app deste repo, lido — não alterado)

- **Card:** U1 · **Data:** 2026-12-30
- **Arquivos lidos:** `app\web\src\screens\Publicas.jsx`, `app\web\src\router.js`, `app\web\src\App.jsx`, `app\web\src\components\Shells.jsx`, `app\web\src\screens\Ajuda.jsx`, `app\e2e\tests\01-acesso.spec.mjs`.
- **Proibição respeitada:** o `web\` do original (`mestral-rpg-app`) não foi aberto.

## 1 · Tela `Entrar` atual — `Publicas.jsx:88-152`

| Linha | Conteúdo literal (resumido fiel) |
|---|---|
| `:88-92` | `Entrar({ query })`; estado `f = {email, senha}`, `erro`, `ocupado` |
| `:94-99` | `motivo`: `configurada` → «A mesa já está configurada.»; `sessao` → «Sua sessão expirou.»; `senha` → «Senha alterada.»; `saiu` → «Você saiu. Até a próxima noite de jogo.»; `voltar` aceito só se começa com `/` e não `//` |
| `:101-116` | `POST /api/auth/login`; `invalid_credentials` → «E-mail ou senha incorretos.»; `too_many_requests` → «Muitas tentativas. Espere N s e tente de novo.»; sucesso → `toast('Bem-vindo, ' + name)` e `navegar(voltar || '/campanhas')` |
| `:120-122` | Kicker «Mestral · D&D 5e 2024»; `<h1>Entrar na mesa</h1>`; aviso de `motivo` |
| `:123-132` | Alerta de boot offline (`data-boot="offline"`, «Sem conexão» + «Tentar de novo») |
| `:133-142` | Form: E-mail (`autoComplete="username"`, `inputMode="email"`, `:136` `autoFocus`), Senha (`autoComplete="current-password"`), botão «Entrar»/«Entrando…» |
| `:143-147` | Links: «Trocar senha» → `/redefinir-senha`; «Voltar ao convite» (se `voltar` contém `convite`); «Licença e créditos» |
| `:148` | «A senha só é trocada pelo próprio usuário conectado (em «Trocar senha»). O Mestral não envia e-mail nem gera código de redefinição pelo mestre.» |
| `:149` | Se `auth.setupRequired` → «A mesa ainda não foi configurada. Criar a conta de mestre.» |

**O que não existe na tela hoje:** botão Google; link «Esqueci minha senha»; link «Criar conta»; mostrar/ocultar senha; erro inline por campo (só um alerta único `:134`).

## 2 · `TrocarSenha` atual — `Publicas.jsx:156-211` (rota `/redefinir-senha`)

- `:156-211`: se **não** há sessão → `<h1>Trocar senha</h1>` + «Entre com a sua conta para trocar a senha…» + botão «Entrar para trocar a senha» → `/entrar?voltar=%2Fredefinir-senha` (`:189`).
- Com sessão → Senha atual + Nova senha (10–200), `POST /api/auth/change-password`; `invalid_credentials` → «Senha atual incorreta.»; sucesso → `toast('Senha alterada. As outras sessões desta conta foram encerradas.')` (`:174`).
- `App.jsx:152`: título da rota `'redefinir-senha': 'Trocar senha'`; `App.jsx:185`: `'redefinir-senha'` renderiza `<TrocarSenha />`.
- Ajuda → Conta (`Ajuda.jsx:104-113`): botão «Trocar senha» → `/redefinir-senha` (`:111`).

## 3 · `PrimeiroAcesso` atual — `Publicas.jsx:32-86`

| Linha | Conteúdo |
|---|---|
| `:67` | Kicker: «Primeiro acesso · 0 usuários» |
| `:68-69` | `<h1>Sua mesa começa aqui</h1>`; «Você é o primeiro a chegar: crie a conta de mestre. Depois a mesa guia convite → ficha → primeira rolagem.» |
| `:75-79` | Campos «Seu nome» (`autoComplete="name"`), «E-mail» (`type=email inputMode=email autoComplete=email`), «Senha» (dica «Pelo menos 10 caracteres.», `minLength=10`, `autoComplete="new-password"`); **sem** mostrar/ocultar |
| `:81` | Botão «Criar conta de mestre» / (ocupado) |
| `:82` | «Já tem uma mesa configurada? Entrar.» |
| `:56` | `409 setup_closed` → toast «A mesa já está configurada — entre com sua conta.» → `/entrar?motivo=configurada` |

## 4 · `Convite` / `ConviteAceitar` atuais — `Publicas.jsx:229-448`

- Prévia (`:229-317`): `GET /api/invites/:token`; `<h1>Você foi convidado para «{campaignName}»</h1>`; cartão Mesa · papel · validade; com sessão → aviso «Você já está na sua conta» + botão «Entrar nesta mesa» (`:304`, chama `POST …/join`); sem sessão → «Aceitar convite» (`:310`) + «Já tenho conta — entrar» → `/entrar?voltar=%2Fconvite%2F<token>` (`:311`) + nota `:312` «Aceitar cria sua conta nova nesta mesa… Se o seu e-mail já tem conta, use «Já tenho conta» — o convite é aceito com a sua conta.»
- 404 (`:272-284`): `<h1>Este convite não vale mais</h1>` + «Já tenho conta — entrar» (`:282`).
- Offline (`:263`): «O convite precisa de conexão para ser conferido» + «O convite não fica guardado no aparelho…».
- Aceite (`:319-448`): campos «Seu nome», «E-mail», «Senha» (`:435-439`), botão «Aceitar convite e entrar» (`:441`); `409 email_taken` (`:420-427`): cartão «E-mail já tem conta no Mestral» + botão «Já tenho conta — entrar» → `/entrar?voltar=…` + mensagem copiável ao mestre (`mensagemConviteMestre` `:214-216`).
- **Não existe** botão Google em nenhuma das duas telas.

## 5 · Shell público e rotas

- `Shells.jsx:33-51`: `PublicShell` — skip-link «Pular para o conteúdo», header com marca «Mestral» + `BotaoTema` (tema do dispositivo), `<main id="conteudo">`. **Sem** «? Ajuda», sem abas.
- `router.js:5-6`: rotas públicas `/`, `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/convite/:token/aceitar`, `/licenca`, `/campanhas`, `/campanhas/importar`.
- `router.js:85-95`: `/` → `setupRequired ? /primeiro-acesso : (user ? /campanhas : /entrar)`; `/primeiro-acesso` com `setupRequired:false` → `/entrar?motivo=configurada`; rota não pública sem `user` → `/entrar?voltar=<caminho>`.
- `App.jsx:183-187`: rotas públicas renderizadas; `'entrar'` recebe `rota.query`.

## 6 · Testes e2e atuais de acesso — `app\e2e\tests\01-acesso.spec.mjs:5-70`

1. splash some sozinho em ≤ 1,2 s e não reaparece na mesma sessão (`:6`)
2. splash fecha com Escape (`:21`)
3. login com senha errada mostra erro legível e não entra (`:31`)
4. login pela UI entra e cai em Minhas campanhas; teclado Tab/Enter (`:41`)
5. primeiro acesso com mesa já configurada redireciona para entrar (`:53`)
6. rota desconhecida mostra 404 com saída para campanhas (`:59`)
7. trocar senha: senha atual errada é recusada (logado) (`:67`)

## 7 · Fatos objetivos sobre a tela atual (sem recomendação)

- Palavras visíveis ao usuário em `/entrar`: «Trocar senha» (não «Esqueci minha senha»), «conta de mestre», «0 usuários» (setup), «O Mestral não envia e-mail nem gera código de redefinição pelo mestre» — a última frase promete ausência de e-mail que o v2 desfaz (`:148`).
- `/redefinir-senha` hoje é a tela **autenticada** de troca de senha; o nome da rota e o título (`App.jsx:152`, `:185`) divergem do que a rota significará no v2 (link do e-mail).
- O login não tem autofocus? — tem (`:136`): o teclado virtual sobe na chegada e cobre o terço inferior em 360×800.
- O foco inicial ao trocar de rota: `App.jsx:152` define títulos (`document.title`); não foi verificado no código se o foco vai ao `h1` nestas telas públicas (o `h1` tem `tabIndex=-1` em várias).

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md
 -> Índice de todas as fontes com `arquivo:linha`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> O que muda no v2 (telas, rotas, re-home de «Trocar senha»)
