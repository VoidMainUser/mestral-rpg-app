# Dossier · Fontes lidas (evidência bruta, `arquivo:linha`)

- **Card:** U1 (UX do login v2 — planejamento) · **Data:** 2026-12-30
- **O que é:** registro fiel do que foi lido para a pirâmide `ux\13-auth-ux\`. Sem interpretação (interpretação fica em `02-analysis\`).
- **Regra seguida:** nada do `web\` do original (`C:\Users\jonna\Documents\mestral-rpg-app\web\`) nem de design anterior foi aberto. O código do app deste repositório (`app\`) foi **lido**, nunca alterado.

## 1 · Arquitetura de informação e entrada (Fase A)

| Arquivo:linha | O que está lá (texto ou fato) |
|---|---|
| `ux\03-arquitetura-informacao.md:28` | «Entrada: visitante do convite → `/convite/:token` → aceite → direto na Mesa; jogador → `/entrar` → `/campanhas` → Mesa; mestre de primeira vez → `/primeiro-acesso` → `/campanhas` (vazio «Criar campanha») → Mesa…» |
| `ux\03-arquitetura-informacao.md:83` | «Fora do shell: `/`, `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/licenca`, `/campanhas`, `/campanhas/importar` — sem barra de abas» |
| `ux\03-arquitetura-informacao.md:287` | Tabela 3.7: `/entrar` = «Entrar (E-mail, Senha, «Esqueci — preciso de um código do mestre» → `/redefinir-senha`)» |
| `ux\03-arquitetura-informacao.md:288` | `/redefinir-senha` = «Código + nova senha; sem token → instrução («peça ao mestre em Campanha → Membros»)» |
| `ux\03-arquitetura-informacao.md:289` | `/convite/:token` → `/convite/:token/aceitar`: «Prévia (nome da mesa, papel jogador, validade, «Já tenho conta — entrar») e aceite (Nome, E-mail, Senha; «O convite cria uma conta nova nesta mesa»)» |
| `ux\03-arquitetura-informacao.md:294` | «Sair: único lugar = `/campanhas` (conta). […] Não existe tela de troca de senha autenticada [V lacuna 00 §8] e ela não é desenhada» |
| `ux\03-arquitetura-informacao.md:330-357` | §6 Ajuda de 1º uso: 3 camadas (A cartão «Próximo passo», B apontamentos por aba, C vazio que ensina), «Nunca modal», «Nunca rouba foco», persistência local `mestral.ajuda.v1.<userId>` |
| `ux\03-arquitetura-informacao.md:375-388` | §7 rotas de entrada por papel; `:387` «Sessão expirada / revogada (4401) → `/entrar?motivo=sessao` («Sua sessão expirou. Entre de novo.»)» |
| `ux\03-arquitetura-informacao.md:393` | Regras de redação de estado: «erro = o que aconteceu + o que fazer…, nunca código; erro de campo = foco no campo, `aria-invalid`, `aria-describedby`; carregando = esqueleto…, `aria-busy`; vazio = frase que ensina + ação; offline = … «precisa de conexão» no que não é enfileirável» |
| `ux\03-arquitetura-informacao.md:395` | «Não são cacheados: catálogo, biblioteca de NPCs, convite, licença, **login**, export» |
| `ux\03-arquitetura-informacao.md:401-408` | §8.1 estados de `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/convite/:token/aceitar` (cópia literal em `02-analysis\02-fluxos-e-estados.md`) |
| `ux\03-arquitetura-informacao.md:476` | «Sessão expirada (4401) → `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo.»; se havia fila, avisa «N itens guardados serão perdidos ao sair»» |
| `ux\03-arquitetura-informacao.md:479-486` | §8.9 regras gerais de erro (1 a 7: o que aconteceu + o que fazer; nunca código; campo; 409 recarregar; 429 diz a espera e desabilita; fins alternativos; toda erro tem saída) |
| `ux\03-arquitetura-informacao.md:552-566` | Medidas 360×800: cabeçalho 56 + safe-area; alvos ≥ 44×44, linhas ≥ 56, espaçamento ≥ 8; campos com texto 16 px; hover nada; teclado virtual (`visualViewport`) não cobre o campo; `100dvh` |
| `ux\03-arquitetura-informacao.md:594-606` | §9.3 «Entender em ~5 segundos»: título no topo, estado, ação principal; «Nenhuma tela tem duas ações primárias lado a lado» |
| `ux\03-arquitetura-informacao.md:608-616` | §9.4 acessibilidade: `lang=pt-BR`, skip-link, ordem lógica, foco visível 2 px, `aria-live`, `role=status`/`alert`, rótulos, estado nunca só por cor, contraste AA, erros com `aria-invalid`/`aria-describedby` |
| `ux\03-arquitetura-informacao.md:630-647` | §10.1 rotas decididas (`/primeiro-acesso`, `/entrar`, `/redefinir-senha` (`?token=`), `/convite/:token`…); `:632` `/redefinir-senha` (`?token=`) já prevista como «Redefinir senha» |
| `ux\03-arquitetura-informacao.md:696` | «Mudanças que só o dono autoriza (exigem servidor): … aceite de convite com conta existente; …» |

## 2 · Jornadas

| Arquivo:linha | O que está lá |
|---|---|
| `ux\02-jornadas.md:72-129` | J01 (primeiro uso do mestre): setup com Nome/E-mail/Senha 10–200 e «Criar conta de mestre»; `:86` `409 setup_closed` → «a tela vira «Entrar» e explica «A mesa já está configurada — entre com a sua conta»» |
| `ux\02-jornadas.md:133-177` | J02 (jogador entra pelo convite): prévia sem cadastro + «Aceitar convite» + «Já tenho conta — entrar»; `:145` offline «O convite precisa de conexão para ser conferido»; `:148` `409 email_taken`; `:169` beco da conta existente |
| `ux\02-jornadas.md:748-783` | J15 (redefinir senha sem e-mail, código do GM): **superado** pelo ADR-0011 revisado (BF/S-01) — hoje não há código; `:779` «procurar "esqueci minha senha" por e-mail (não há SMTP)» era beco a evitar |
| `ux\02-jornadas.md:861-868` | Lista do que «só o dono autoriza»; `:865` «Aceitar convite com conta existente … hoje: 409 email_taken» |

## 3 · Critérios de aceite vigentes (Fase A)

| Arquivo:linha | O que está lá |
|---|---|
| `ux\08-criterios-aceite.md:27-37` | Prioridades P0/P1/P2; viewports 360×800 e 1280×720 |
| `ux\08-criterios-aceite.md:41-48` | Métodos: MED-360, MED-ALVO, MED-FOCO, MED-CONTRASTE, MED-TEMA |
| `ux\08-criterios-aceite.md:126` | AC-015 sub-abas por teclado |
| `ux\08-criterios-aceite.md:158-160` | AC-038 nenhum beco; AC-039 erro sem código e foco no campo; AC-041 offline |
| `ux\08-criterios-aceite.md:178` | AC-106 splash (cold start, ≤ 1,2 s, 1× por sessão, não bloqueia, `role=status`) |
| `ux\08-criterios-aceite.md:190-195` | AC-052 setup; AC-053 login; AC-054 redefinir senha (código do mestre — **obsoleto** no v2); AC-055 prévia do convite; AC-056 aceite do convite; AC-057 licença |
| `ux\08-criterios-aceite.md:48` | «O **claro** é uma preferência do dispositivo… `localStorage.mestral.tema`» (via MED-TEMA) |

## 4 · Splash, design system, tema

| Arquivo:linha | O que está lá |
|---|---|
| `ux\12-splashscreen.md:28-35` | Splash: «Só no cold start», «1× por sessão do app», «Auto-dispensa em ~1 s», «Nunca bloqueia — o app é renderizado por baixo desde o primeiro paint», «não prende foco (Tab segue para o app)», `role=status`, «offline: CPU/CSS puro… não espera servidor» |
| `ux\12-splashscreen.md:86-88` | PWA update («Nova versão disponível») não altera o splash |
| `ux\05-design-system\README.md:4-5` | «Vela e tinta»: escuro padrão, âmbar como única cor de ação, foco em luar azul, serifa nos títulos, sans do sistema; claro por sobrescrita de tokens; sem CDN/fontes externas |
| `ux\05-design-system\README.md:26-27` | Componentes C1–C23 (C1 botão 44/48; C2 campo; C15 confirmação destrutiva; C17 esqueleto; C18 alerta/banner; C23 splash) |
| `ux\05-design-system\README.md:48-54` | Base e limites; «Sem bibliotecas, sem CDN, sem fontes externas»; não verificado leitor de tela real, Safari/iOS |

## 5 · Decisões (ADRs)

| Arquivo:linha | O que está lá |
|---|---|
| `decisoes\ADR-0002-ajuda-primeiro-uso.md:24-39` | As 3 camadas de ajuda, «nunca modal», «nunca rouba foco», chave local `mestral.ajuda.v1.<userId>`, «Ajuda é dispensável de um toque e não reabre sozinha» |
| `decisoes\ADR-0002-ajuda-primeiro-uso.md:65` | «O que fica de fora: tour guiado, onboarding por e-mail (não há SMTP), notificação de dica…» |
| `decisoes\ADR-0011-sessao-auth.md:13` | «O produto não tem e-mail/SMTP (ADR-0005). ~~O reset era um código de 6 caracteres/30 min gerado pelo GM~~ **Revisado no BF (S-01/B5):** … removido. Senha é trocada só autenticada pelo próprio usuário (`POST /api/auth/change-password`…)» |
| `decisoes\ADR-0011-sessao-auth.md:19-21` | Cookie `mestral_sid` opaco HttpOnly/SameSite=Lax/Secure, Max-Age 30 d; Argon2id, política **10–200 caracteres**; login 5 tentativas/min `ip:email`; troca autenticada 120/min |
| `decisoes\ADR-0011-sessao-auth.md:43` | Alternativa descartada: «Reset por e-mail mágico — fora de escopo (sem SMTP)» (à época) |
| `decisoes\ADR-0012-aceite-convite-conta-existente.md:18-27` | `POST /api/invites/:token/join` (sessão; `alreadyMember`); `/accept` continua criando conta e devolvendo `409 email_taken`; «o cliente decide qual chamar: sem sessão → /accept; com sessão → /join»; `:25` «A prévia `/convite/:token` com sessão ativa mostra «Entrar nesta mesa»» |
| `decisoes\ADR-0015-deploy-github-fly.md:11-21` | App no Fly `mestral-rpg` (`https://mestral-rpg.fly.dev`); repo `VoidMainUser/mestral-rpg-app`; `COOKIE_SECURE=true`, `NODE_ENV=production` |

## 6 · API e código do app (estado atual, lido)

| Arquivo:linha | O que está lá |
|---|---|
| `docs\api\referencia.md:28-35` | Auth atual: 6 rotas (`/api/auth/status`, `setup`, `login`, `logout`, `me`, `change-password`); `:35` «**Não existe rota de reset de senha** (delegado ou pública) — removida no BF/S-01» |
| `docs\api\referencia.md:18` | Rate limit login 5/min por `ip:email`; `429` + `Retry-After` |
| `docs\api\referencia.md:20` | «Senha 10–200 chars (setup/convite/troca); login aceita 1–200 só para verificar» |
| `docs\api\referencia.md:57-61` | Convites: `GET /api/invites/:token` (público), `POST …/accept` (público, cria conta; `409 email_taken`), `POST …/join` (auth; `alreadyMember`) |
| `docs\api\referencia.md:19` | CSRF/Origin: toda escrita com `Origin` divergente → `403`; em produção `Origin` ausente → `403` |
| `docs\api\referencia.md:212` | K5: «tabela `password_resets` permanece só como histórico da migração 012»; sem `password-reset*.js` em `app\server\src\` |
| `app\docs\fase-b\contrato-api.md:25` | Rate limits (login 5/min; escritas 600/min IP, 300/min usuário, 120/min sensível; troca de senha autenticada 120/min) |
| `app\docs\fase-b\contrato-api.md:36-47` | Tabela 2.1 Acesso (5): status/setup/login/logout/me + change-password (BF/S-01) |
| `app\docs\fase-b\contrato-api.md:62-70` | Tabela 2.3 Convites (5) + `/join` novo da Fase B |
| `app\web\src\router.js:5-6` | Rotas públicas registradas: `/`, `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/convite/:token/aceitar`, `/licenca`, `/campanhas`, `/campanhas/importar` |
| `app\web\src\router.js:85-95` | `setupRequired` → `/primeiro-acesso`; `setupRequired:false` em `/primeiro-acesso` → `/entrar?motivo=configurada`; `publicas = ['entrar','redefinir-senha','convite','convite-aceitar','licenca','nao-encontrada']` |
| `app\web\src\App.jsx:152` | Títulos de rota: `entrar: 'Entrar'`, `'redefinir-senha': 'Trocar senha'` |
| `app\web\src\App.jsx:183-187` | `entrar` → `<Entrar query>`; `'redefinir-senha'` → `<TrocarSenha />` |
| `app\web\src\screens\Publicas.jsx:88-152` | Tela `Entrar` atual (campos E-mail, Senha; botão «Entrar»; links «Trocar senha» → `/redefinir-senha`, «Voltar ao convite», «Licença e créditos»; nota `:148` «O Mestral não envia e-mail nem gera código de redefinição pelo mestre.») |
| `app\web\src\screens\Publicas.jsx:136` | `autoFocus` no campo e-mail do login |
| `app\web\src\screens\Publicas.jsx:154-211` | `TrocarSenha` (senha atual + nova, 10–200; sem sessão → botão «Entrar para trocar a senha» → `/entrar?voltar=/redefinir-senha`) |
| `app\web\src\screens\Publicas.jsx:32-86` | `PrimeiroAcesso` (kicker `:67` «Primeiro acesso · 0 usuários»; Nome/E-mail/Senha; `409 setup_closed` → `/entrar?motivo=configurada`) |
| `app\web\src\screens\Publicas.jsx:229-317` | `Convite` (prévia; com sessão → «Entrar nesta mesa» `/join`; sem sessão → «Aceitar convite» + «Já tenho conta — entrar» → `/entrar?voltar=…`) |
| `app\web\src\screens\Publicas.jsx:319-448` | `ConviteAceitar` (Nome/E-mail/Senha; `409 email_taken` → «Já tenho conta — entrar» + mensagem copiável ao mestre) |
| `app\web\src\components\Shells.jsx:33-51` | `PublicShell`: skip-link, header com marca «Mestral», `BotaoTema` (tema do dispositivo), `<main id="conteudo">` |
| `app\web\src\screens\Ajuda.jsx:104-113` | Seção «Conta» da Ajuda: nome · e-mail; botões «Trocar senha» (`:111` → `/redefinir-senha`) e «Sair da conta» |
| `app\e2e\tests\01-acesso.spec.mjs:5-70` | Testes e2e atuais de acesso: splash, login com senha errada, login correto caindo em Minhas campanhas, primeiro acesso redireciona para entrar, 404, trocar senha logado |
| `app\server\src\routes\` | 18 arquivos, 75 rotas (`docs\api\referencia.md:3`) — nenhum de e-mail/Google/registro |

## 7 · Domínio de e-mail e domínio próprio (atualizado em 30/12/2026)

- **Busca inicial** (antes dos commits `30b9a51`/`09aa699`, 30/12/2026 16:08): `mestral-rpg.com.br` não aparecia em nenhum `.md/.js/.jsx/.toml` do repositório.
- **Depois desses commits (lidos):**
  - `docs\operacao\dominio.md:12-15` — «Domínio canônico **`https://mestral-rpg.com.br`** (apex)»; «Alias mantido `https://mestral-rpg.fly.dev`»; «`www` → 301 para o apex»; certificados criados no Fly (`Not verified` até o DNS); `:16` zona DNS do registro.br ainda vazia (registros a digitar pelo dono — §2 do doc: A/AAAA/CNAME + 2 `_acme-challenge`).
  - `docs\operacao\dominio.md:49` — «**E-mail (MX/SPF/DKIM/DMARC) NÃO entra aqui.** Serão definidos nos cards de e-mail (**Resend**: resgate de senha etc.)…»; `:101` repete «E-mail (Resend: MX/SPF/DKIM/DMARC) virá em cards próprios».
  - `app\fly.toml:20` — `CANONICAL_ORIGIN = "https://mestral-rpg.com.br"`.
  - `app\server\src\config.js:74` — leitura do `CANONICAL_ORIGIN` (vazio = desligado).
  - `app\server\test\dominio.test.js:4-72` — testes de redirect `www→apex` (301 em GET/HEAD fora de `/api`/`/ws`), `mestral-rpg.fly.dev` sem redirect e CSRF com `Origin` nos três hosts.
  - `docs\operacao\dominio.md:66-73` — CSRF compara `Origin` com `Host` (qualquer host servido funciona); cookies `mestral_sid` host-only (sessão nova no domínio novo), `Secure`, `SameSite=Lax`; nenhum cookie compartilhado entre `.fly.dev` e o domínio novo.
- **Implicação para o auth v2:** os links dos e-mails nascem em `https://mestral-rpg.com.br/…`; o `redirect_uri` do Google deve ser o do domínio canônico (e o alias, se o e2e rodar em `.fly.dev` — decisão do U4); a CSP `default-src 'self'` continua igual.

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\api-auth-hoje.md
 -> Retrato da API de auth atual (rotas, erros, limites) e o que não existe
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\ui-atual-auth.md
 -> Trechos literais das telas públicas atuais (`Publicas.jsx`) e problemas objetivos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\decisoes-e-criterios-vigentes.md
 -> Citações literais de ADR-0002/0011/0012/0015, `03 §7/§8.1` e `08 AC-052..056/AC-106`
