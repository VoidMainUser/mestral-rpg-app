# Implementação — Frontend do Auth v2 (Mestral RPG, Fase B)

- **Card:** U6 (`t_b6b9f989`) + acréscimos do orchestrator (exclusão da conta, convite por e-mail, landing/papéis, Minha conta/Membros/sessão expirada/OG) · **Data:** 2026-12-31 · **Status:** implementado e testado; **em produção desde o U9** (release v12 em 31/12/2026 — `evidencia\pos-fase-b\deploy-auth.md`) e com a rodada IB/PT depois (release v14).
- **Base de leitura:** `ux\13-auth-ux`, `ux\14-auth-ui`, `ux\15-auth-account-delete`, `ux\16-auth-account-delete-ui`, `ux\17-invite-email`, `ux\18-invite-email-ui`, `ux\19-landing`, `ux\20-landing-ui`, `ux\21-conta-membros`, `ux\22-conta-membros-ui`, `app\docs\fase-b\auth-v2\contrato-auth.md` (U4), `implementacao-backend.md` (U5) e `app\server\src` (contrato real).
- **Alcance:** `app\web` (telas, roteador, contextos, componentes, CSS, meta/OG, assets), `app\e2e` (harness + specs), esta doc e `evidencia\pos-fase-b\auth-web.md`. **`app\server` não foi alterado** (nenhuma rota/CSP/env nova necessária; ver §4).
- **Convenção:** caminhos relativos a `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\`.

---

## 1 · Mapa tela/rota → componente → arquivo

| Rota | Tela (h1) | Componente | Arquivo |
|---|---|---|---|
| `/` | Landing «Mestral RPG» (deslogado); logado → Mesa (1 ativa) ou `/campanhas` | `Landing` | `web\src\screens\Landing.jsx` |
| `/entrar` | Entrar na mesa (Google + e-mail/senha; `?motivo=`, `?erro=`, `?voltar=`, `?perdidos=`) | `Entrar` | `web\src\screens\Auth.jsx` |
| `/criar-conta` | Criar conta | `CriarConta` | `web\src\screens\Auth.jsx` |
| `/criar-conta/enviado` | Verifique seu e-mail (cadastro; reenvio com cooldown) | `CriarContaEnviado` → `LinkEnviado` | `web\src\screens\Auth.jsx` |
| `/esqueci-senha` | Esqueci minha senha | `EsqueciSenha` | `web\src\screens\Auth.jsx` |
| `/esqueci-senha/enviado` | Verifique seu e-mail (redefinição; mensagem uniforme) | `EsqueciSenhaEnviado` → `LinkEnviado` | `web\src\screens\Auth.jsx` |
| `/confirmar-email?token=…` | Confirmar e-mail (confirma → «E-mail confirmado» + Continuar) | `ConfirmarEmail` | `web\src\screens\Auth.jsx` |
| `/redefinir-senha?token=…` | Redefinir senha (nova senha → `/entrar?motivo=senha`) | `RedefinirSenha` | `web\src\screens\Auth.jsx` |
| `/trocar-senha` | Trocar senha (autenticada; conta só-Google → estado próprio) | `TrocarSenha` | `web\src\screens\Auth.jsx` |
| `/conta` | Sua conta (e-mail, como entra, senha, sair, excluir) | `Conta` | `web\src\screens\Conta.jsx` |
| `/conta/definir-senha` | Definir senha (conta só-Google; `POST /api/auth/set-password`) | `DefinirSenha` | `web\src\screens\Conta.jsx` |
| `/conta/excluir` | Excluir minha conta (impacto + confirmação forte) | `ExcluirConta` | `web\src\screens\Conta.jsx` |
| `/conta/excluida` | Sua conta foi excluída (pública; dados em memória) | `ContaExcluida` | `web\src\screens\Conta.jsx` |
| `/convite/:token` | Convite (prévia pública; com sessão: entrar / já membro / outro e-mail) | `Convite` | `web\src\screens\Publicas.jsx` |
| `/convite/:token/aceitar` | Entrar em «mesa» (conta nova por e-mail/senha ou Google; 409 email_taken) | `ConviteAceitar` | `web\src\screens\Publicas.jsx` |
| `/campanhas` | Minhas campanhas (vazia com 2 caminhos; «Tenho um convite»; L-04) | `Campanhas` | `web\src\screens\Publicas.jsx` |
| `/campanhas/importar` | Importar campanha | `Importar` | `web\src\screens\Publicas.jsx` |
| `/c/:id/campanha` | Membros (mestre: remover/transferir/sair bloqueado; jogador: sair) | `Membros` | `web\src\screens\Campanha.jsx` |
| `/c/:id/campanha/convites` | Convites por e-mail (form, lista com status, reenviar/revogar) | `Convites` | `web\src\screens\Campanha.jsx` |
| `/c/:id/campanha/ajustes` | Ajustes (inalterado) | `Ajustes` | `web\src\screens\Campanha.jsx` |
| `/setup`, `/primeiro-acesso` | sem tela: redirecionam (`/criar-conta` se 0 contas; `/entrar` se ≥ 1) | — (router) | `web\src\router.js` |
| rotas públicas legais | `/licenca`, `/privacidade`, `/termos`, `/documentos` | `Licenca`, `Privacidade`, `Termos`, `Documentos` | `Publicas.jsx` / `Legais.jsx` (E3) |

**Infraestrutura do cliente**

| Módulo | Papel |
|---|---|
| `web\src\router.js` | Rotas novas, `destinoRaizLogado`, `checarAcesso` (landing/auth v2/setup aposentado/Membros do jogador). |
| `web\src\auth\voltar.js` | `voltarSeguro` (regra única §4.3), `destinoPosLogin`, `textoPerdidos`, `rotuloVoltar`. |
| `web\src\auth\gsi.js` | Carrega `https://accounts.google.com/gsi/client` sob demanda (script dinâmico), `client_id` em runtime (`/config.json` ou `window.__MESTRAL_CONFIG__`), `iniciarGoogle` (initialize + prompt + callback). |
| `web\src\context\AuthContext.jsx` | `providers` do `/api/auth/status`; 401 → `lerFila` antes de limpar + `replaceState('/entrar?motivo=sessao&voltar=…&perdidos=N')` sem toast; logout só limpa após `204`; `esquecerSessao` para a exclusão. |
| `web\src\components\auth.jsx` | C24 `AuthShell`; C25 `BotaoGoogle`; C26 `CampoSenha` (Mostrar/Ocultar, `aria-pressed`); C27 requisitos; C28 `AlertaAuth` (foco em `role=alert`); C29 `StatusBanner`; C30 `.ms-btn-link`; C31 `BotaoEnviar`; `useEspera` (429), `mensagem429`, `mensagemRede`. |
| `web\src\styles\auth.css` · `landing.css` | Tokens novos (`--largura-auth-cartao`, `--cor-google-*` escuro/claro), C24–C32, conta/membros/convites, landing. |
| `web\src\components\Shells.jsx` | ⚙ «Campanha» visível também ao jogador (`aria-label="Campanha"`); `Campanha.jsx` esconde sub-abas Convites/Ajustes do jogador. |
| `web\src\screens\Ajuda.jsx` | Bloco Conta: [Sua conta] → `/conta`, [Trocar senha] → `/trocar-senha`, [Sair da conta] com erro legível. |
| `web\src\theme.js` | `aplicarTema` troca `meta[name=theme-color]` (`#12100d` ↔ `#ece3d0`). |
| `web\index.html` | `title`/`description`/`canonical`/`og:*`/`twitter:*`/`robots` (M1 §8) + sprite `#i-circulo`. |
| `web\public\og\mestral-rpg-1200x630.png` | Cartão OG (copiado de `ux\22-conta-membros-ui\og\`), servido em `/og/mestral-rpg-1200x630.png`. |
| `web\public\config.json` | `{ "googleClientId": "…apps.googleusercontent.com" }` — config de runtime (público, **não** bundle). |

---

## 2 · O que diferiu do protótipo / da UX (com razão)

1. **Google = GIS (script oficial)** e não redirect (`ux\13` previa redirect; ADR-0016 e o contrato U4 fixaram GIS com `POST /api/auth/google`). Botão C25 mantém rótulo «Continuar com o Google», 4 cores oficiais e raio 4 px; `providers.google=false` → botão desabilitado com a razão em texto («O acesso pelo Google está indisponível agora. Entre com e-mail e senha.»).
2. **Client ID do Google**: o `/api/auth/status` do U5 expõe `providers.google` (booleano), **não** o `GOOGLE_CLIENT_ID`; e não foi permitido tocar `app\server`. O cliente lê o ID de `/config.json` (arquivo estático em `web\public`, copiado no build) em runtime — nada de hardcode no bundle JS. Se o backend passar a devolver `googleClientId` no status, `gsi.js` pode preferi-lo (`window.__MESTRAL_CONFIG__` também é aceito). **Registrado para o U8/U9**: mover o valor para o status/config do servidor se desejado (o valor já é público em `fly.toml [env]`).
3. **Preço de `/redefinir-senha` não pré-valida o token**: o contrato não tem `GET` de conferência; o formulário é exibido direto e o `410 link_invalid` aparece ao enviar («Este link não vale mais»). O estado «Conferindo o link…» da UX virou o estado de envio.
4. **`/confirmar-email`** mostra a tela «E-mail confirmado» com botão **[Continuar]** (fallback previsto na copy) em vez de redirecionar sozinho — o redirecionamento automático fica para `Continuar` (voltar seguro aplicado).
5. **Mensagem de «link enviado» (AV-03)**: a copy do U1 citava «Se ele já tem conta… o link serve para entrar e criar uma nova senha»; o U4/ADR-0018 fez o `register` de conta verificada enviar `existing_account` **sem token** (link só para `/entrar`). A tela manteve o texto uniforme do U1 (não denuncia existência) — divergência textual registrada; ajustar copy no U8 se desejado (não há vazamento de existência na tela).
6. **Convites**: `expiresInDays` (1/3/7; padrão 7) no lugar de horas; **sem link/token na tela**; `400` de campo, `429` com `Retry-After`, cooldown de reenvio por `resendAvailableAt` (m:ss), «Reenviar» rotaciona o token (o anterior cai em «não vale mais»); 409 `invite_not_pending` recarrega a lista. O cartão «Copiar mensagem para o mestre» do 409 `email_taken` do aceite foi **removido** (G1 §4.2).
7. **Membros** (`/c/:id/campanha`): agora acessível ao jogador (Membros sem sub-abas + bloco «Sair da campanha»); o ⚙ do shell aparece a todos; confirmações são inline (`role="group"`, foco inicial em [Cancelar]), não `<dialog>`.
8. **Exclusão da conta**: confirmação na **página** `/conta/excluir` (ED-26 / E2 §5) e não em diálogo modal; `[Cancelar]` (link para `/conta`) precede o destrutivo no DOM; linha `role="status"` «Falta: …».
9. **Sessão expirada**: sem toast duplicado (o aviso é o banner de `/entrar?motivo=sessao`), `perdidos=N` (1–99) via `lerFila` antes de limpar, `voltar` sanitizado. O botão de login redireciona para `voltar` válido ou `/campanhas`.
10. **Landing**: a seção «A mesa por dentro» (2 figuras reais) **não** foi incluída — não há capturas reais versionadas em `web\public`; a copy e o resto dos blocos seguem H1 §1. A landing não promete nada fora de §1.3.
11. **Sair** (account/Conta/Campanhas/Ajuda): `POST /logout` só limpa o aparelho após `204`; em rede/5xx/429 a tela mostra «Não foi possível sair agora. Nada mudou. Tente de novo.».
12. **Tema**: `theme-color` sincronizado em `tema.js` (LA-16).

---

## 3 · Acessibilidade e estados (implementados)

- **Foco**: `h1` recebe foco ao abrir (`tabIndex=-1`, sem anel); erro geral `role="alert"` + `tabIndex=-1` recebe foco; campo inválido recebe foco; confirmações com foco inicial em [Cancelar]; ao remover/transferir, foco no `h1` com `role="status"` da mensagem.
- **`aria-live`**: erro de ação = `role="alert"`; motivo/sucesso/cooldown/falta = `role="status" aria-live="polite"`; carregando = `aria-busy` + `role="status"`.
- **Campos**: `autocomplete` correto (`username`, `current-password`, `new-password`, `email`, `name`), `inputMode`, `autocapitalize`, `spellCheck=false`, `aria-invalid`, `aria-describedby`; mostrar/ocultar senha com `aria-pressed` + `aria-controls` (botão de texto ≥44 px).
- **Alvos**: botões/link `.ms-btn-link`/toggle ≥ 44 px; ações 48 px; `.ms-btn--48`; checkbox de transferência com `.ms-caixa`.
- **2 temas**: todos os componentes leem tokens; `--cor-google-*` têm variante clara; `prefers-reduced-motion` desliga giro/pulso/transições.
- **Estados cobertos**: enviando (texto de progresso + `aria-busy` + disabled), erro de campo, erro geral, 429 com contagem e botão desabilitado até zerar, offline (mensagem específica por ação; campos preservados), 409/410/503 mapeados do catálogo §5 do contrato, link inválido/expirado, sem token, cooldown, fila perdida no 401.

---

## 4 · Envs / configuração do cliente

| Item | Onde | Observação |
|---|---|---|
| `googleClientId` | `web\public\config.json` (→ `dist\config.json`) | Público (mesmo valor de `app\fly.toml [env] GOOGLE_CLIENT_ID`). Lido em runtime por `gsi.js`; `VITE_*` não é usado (nada de segredo no bundle). |
| `providers.google` / `providers.email` | `GET /api/auth/status` | `google=false` → botão Google desabilitado com razão; `email` disponível para estados honestos futuros (as telas já mostram o 503 `mail_unavailable`). |
| CSP | `app\server\src\app.js` (U5) | Já permite `script-src https://accounts.google.com/gsi/client`, `frame-src`/`connect-src https://accounts.google.com/gsi/`. **Nada mudou no server.** O GIS só é carregado nas telas de entrada e sob demanda (clique). |
| `og:image` | `web\public\og\mestral-rpg-1200x630.png` | Servido pela regra estática já existente (`@fastify/static`, `no-cache`). |

Nenhuma variável nova de servidor foi necessária; nenhuma rota foi adicionada/alterada em `app\server`.

---

## 5 · e2e (`app\e2e`)

- **Harness**: `helpers\supervisor.mjs` sobe o servidor com `NODE_ENV=e2e`, `MAIL_TRANSPORT=memory`, `MAIL_FROM`, `MAIL_LINK_BASE=http://127.0.0.1:<porta>` e `GOOGLE_CLIENT_ID=e2e-stub-client…` (provider Google ligado para o stub do GIS). `helpers\global-setup.mjs` semeia via API + **mailer stub** (`GET /api/test/mail-outbox`): convite por e-mail para `jogador@e2e.local` (token lido do texto do e-mail), aceite, visitante em campanha temporária. `helpers\fixtures.mjs` ganhou `lerOutbox`, `esperarMail`, `convidarPorEmail`, `criarContaVerificada`.
- **Specs atualizados**: `01-acesso` (copy nova, `/setup`, `/trocar-senha`, mostrar/ocultar), `02-convites` (convite por e-mail + stub), `06-privacidade` (convite por e-mail), `08-beta-q2` (form de convite por e-mail / offline).
- **Specs novos**: `09-auth-v2` (cadastro → confirmação pelo stub → login; esqueci → redefinir → login; token inválido; cadastro de e-mail existente uniforme), `10-google-stub` (GIS interceptado: client_id de `/config.json`, callback → POST, 401 mapeado, sucesso → sessão), `11-landing-papeis` (landing, campanhas vazia + L-03, criar 1ª campanha → mestre, `/` logado → Mesa, setup aposentado), `12-conta-membros-sessao-og` (Minha conta, remover/sair/transferir/GM único, sessão expirada, meta/OG + `/og/*.png`), `13-exclusao` (confirmação forte, senha errada não apaga, conta excluída → login falha), `14-convite-email` (form/lista/duplicado/cooldown/revogar/convidar de novo, aceite com conta existente, outro e-mail logado, uniformidade do e-mail).
- **Números reais**: ver §7.

---

## 6 · Não verificado / limites

- **Conta Google real**: o fluxo GIS foi exercitado com script e resposta **stubados** no e2e e com `fetch` mockado no Vitest. Nenhum ID token real do GIS nem JWKS de produção foi usado (coberto pelo U5 só com chaves locais). Origens JS autorizadas/consent screen seguem checklist do dono.
- **Envio real de e-mail (Resend)**: e2e usa o mailer stub (`memory`); entregabilidade em produção não foi verificada aqui.
- **Leitor de tela real (NVDA/VoiceOver), Safari/iOS, Firefox**: não executados; validação foi Chromium headless (Playwright) + medições.
- **Capturas da landing** («A mesa por dentro»): não incluídas (sem capturas reais versionadas).
- **Convite expirado por tempo**: não é criável via API pública (mínimo 1 dia); o status `expired` é derivado e coberto pelos testes do servidor; no e2e cobre-se revogado/inválido/aceito/pendente.
- **Deploy, `fly secrets`, domínio/OG em crawler real**: fora do U6 (U9 publica).
- **`password_resets` (012)** e demais rotas do servidor: intocados.

---

## 7 · Resultados reais das suítes (2026-12-31)

- `cd app\web && npm test` → **15 arquivos · 149 testes · 149 pass · 0 fail**.
- `cd app\web && npm run build` → **ok** (Vite 8.4.6 + `pwa-build`: `sw.js` versionado, `dist/config.json` e `dist/og/mestral-rpg-1200x630.png` presentes).
- `cd app\e2e && npm run e2e` → **128 passed · 0 failed** (64 testes × 2 projetos `desktop-1280x720`/`mobile-360x800`, 5,6 min). Antes da correção final do harness foram 3 rodadas de depuração (falhas de seletor estrito, cooldown de 60 s do `forgot` derivado de token recente, `/join` que consome o convite e bucket de auth por IP no harness — ver §5).
- `evidencia\pos-fase-b\auth-web.md`: 52 capturas (13 telas × 2 viewports × 2 temas), **0 overflow**, **0 alvos < 44 px** após corrigir links inline (12 quadros na 1ª passada), `theme-color` `#12100d`/`#ece3d0` conferido.

### 7.1 Ajustes no harness e2e (sem tocar `app\server`)

- `supervisor.mjs`: `NODE_ENV=e2e`, `MAIL_TRANSPORT=memory`, `MAIL_FROM`, `MAIL_LINK_BASE`, `GOOGLE_CLIENT_ID` stub e `AUTH_RATE_LIMIT_PER_IP=100000` (o bucket por IP é configurável; os limites por rota — login 5/min ip:email, register 10/min etc. — continuam valendo). O e2e faz mais chamadas de auth por minuto que um humano e estourava o bucket de 30/min.
- Contas de apoio criadas por **convite** (`criarContaVerificada` → convite + aceite + GM apaga a mesa temporária) para não consumir os buckets fixos de `register` (10/min) e `verify-email` (10/min) nem o cooldown de 60 s do `forgot-password` derivado de `auth_tokens.created_at`.
- `GET /api/invites/:token` com sessão: coberto no e2e para sessão de mesmo e-mail («Você está conectado como…» + [Entrar nesta mesa]) e de outro e-mail (aviso + [Sair e usar outra conta]).
- **Divergência registrada (U5/ADR-0012)**: `POST /api/invites/:token/join` **consome** o convite (`used_at`), então reabrir o mesmo link depois de entrar cai em «Este convite não vale mais»; o estado «Você já está nesta mesa» (`alreadyMember`) do GET só aparece enquanto o convite ainda vale. O e2e cobre esse comportamento real (não o idealizado).

---

## SOURCES (navegação)

- `app\docs\fase-b\auth-v2\contrato-auth.md` — contrato das rotas, erros e regra do `voltar` (§4).
- `app\docs\fase-b\auth-v2\implementacao-backend.md` — rotas reais, mailer stub (`/api/test/mail-outbox`), envs (U5).
- `ux\13-auth-ux`, `ux\14-auth-ui` — telas AV-01…AV-10, C24–C32, copy e AX.
- `ux\15-auth-account-delete`, `ux\16-auth-account-delete-ui` — SC-01…SC-03, confirmação forte (página), C33–C41.
- `ux\17-invite-email`, `ux\18-invite-email-ui` — IV-01…IV-06, convite por e-mail.
- `ux\19-landing`, `ux\20-landing-ui` — landing, `/campanhas` vazia, papéis por campanha.
- `ux\21-conta-membros`, `ux\22-conta-membros-ui` — CM-01…CM-05, meta/OG.
- `app\web\src\…` e `app\web\test\auth-v2.test.jsx`, `test\router.test.js`.
- `app\e2e\tests\01…14-*.spec.mjs`, `app\e2e\helpers\{fixtures,global-setup,supervisor}.mjs`.
- `evidencia\pos-fase-b\auth-web.md` — prints/medições 2 viewports × 2 temas.
