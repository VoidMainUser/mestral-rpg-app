# 02 · Estado atual — rotas, telas, API, 401 e meta (o que existe hoje e o que não existe)

- **Card:** M1 · **Data:** 2026-12-30 · Evidência de código deste repo (linhas em `01-fontes-lidas.md`).

## 1 · Rotas do app hoje (`app\web\src\router.js:5-9`)

`/`, `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/convite/:token/aceitar`, `/licenca`, `/privacidade`, `/termos`, `/documentos`, `/campanhas`, `/campanhas/importar`, `/c/:id/{mesa,ficha,combate,caderno,biblioteca,campanha,ajuda}` (+ subrotas).

- **Não existem** no app (só nas specs): `/conta`, `/conta/excluir`, `/conta/excluida` (E1/E2), `/conta/definir-senha` (M1), `/trocar-senha` (U1), `/criar-conta`, `/criar-conta/enviado`, `/esqueci-senha`, `/esqueci-senha/enviado`, `/confirmar-email` (U1).
- `publicas` (`router.js:97`): `entrar, redefinir-senha, convite, convite-aceitar, licenca, privacidade, termos, documentos, nao-encontrada`. Qualquer outra rota sem `user` → `/entrar?voltar=<caminho>`.
- `checarAcesso` (`router.js:85-118`):
  - `raiz`: `setupRequired` → `/primeiro-acesso`; sem `user` → `/entrar`; com `user` → `/campanhas` (H3/U4 mudam esta regra para a landing/roteador de H1 — fora de M1).
  - `campanha-shell`: `rotaGm` inclui **`r.aba === 'campanha'` inteira** (`:103`) + `biblioteca/minha` + `caderno/notas/nova`… → não-GM numa dessas vai para `/c/:id/mesa` com aviso «Só o mestre da mesa faz isso.».
- `App.jsx:154-162`: títulos `«{título} · Mestral RPG»` por `rota.nome`; `campanha-shell` monta `aba` (`+ ' · ' + sub`). Sem `conta`.

## 2 · Telas atuais relevantes

| Tela | Estado hoje | Lacuna para M1 |
|---|---|---|
| `/campanhas` (`Publicas.jsx:492-600`) | lista; cartão da conta (`:584-590`) com avatar + nome + e-mail + **[Sair]** | não tem **[Sua conta]** (E1 delta) |
| `Ajuda` (`Ajuda.jsx:107-115`) | bloco «Conta»: nome · e-mail + **[Trocar senha]** (→ `/redefinir-senha`, `:111`) + **[Sair da conta]** (`:112`) | ponteiro errado; não tem **[Sua conta]**; sem método de login |
| `Campanha → Membros` (`Campanha.jsx:39-113`) | **só mestre**; `SubAbas` Membros/Convites/Ajustes; lista `{avatar, nome (você), papel, desde, personagens}`; botão **Remover** (`.ms-btn--destrutivo`, sem 48) só para jogadores; **modal `Dialogo`** (`:105-112`) com «O personagem dele fica na campanha. Dá para convidar de novo depois com um link novo.»; vazio pré-G1 («Gere um link de convite…», `:77`); `ap-nota` de desenvolvimento (`:101-103`); offline nota «membros guardados no aparelho» + botão desabilitado | modal → inline; sem [Transferir mestre]; sem «Sair da campanha»; sem visão do jogador; vazio desatualizado; não há `aria-label` contextual |
| `Campanha → Convites` (`Campanha.jsx:116-234`) | ainda o fluxo antigo de link (G1/G2/G3 em spec; U5 aplica) | fora de M1 (não tocar) |
| `Campanha → Ajustes` (`Campanha.jsx:236-350`) | renomear, arquivar/reabrir, exportar, **Excluir campanha** com `Dialogo` + digitar o nome (`:330-345`); offline: vazio «Ajustes precisam de conexão» | **nenhum delta** — é o destino do [Abrir Ajustes] |
| `/entrar` (`Publicas.jsx:88-155`) | `motivo`: `configurada`, `sessao` («Sua sessão expirou.» / «Entre de novo para continuar.»), `senha`, `saiu`; `voltar` aceito se `startsWith('/') && !startsWith('//')` (`:99`); login com `noAuthRedirect: true`; sem `perdidos`; vários links legais; [Trocar senha] no rodapé (pré-U1) | `voltar` sem sanitização de rotas de auth/limite; `motivo` não é removido da URL; sem `perdidos`; `autoFocus` no e-mail (U1 remove) |
| `/trocar-senha` (`Publicas.jsx:158-232` — ainda chamado `TrocarSenha` em `/redefinir-senha`) | formulário Senha atual + Nova; `noAuthRedirect` em `change-password` (`:174`); sem estado só-Google | U1 move para `/trocar-senha` e define o estado só-Google; M1 só aponta o botão certo |
| Cabeçalho da mesa (`Shells.jsx`) | `?` e `⚙`; `⚙` só quando `camp.gm` (o `router` também barra) | `⚙` para o jogador (Membro) |
| `/conta` | **não existe** | CM-01 |
| `/conta/definir-senha` | **não existe** | CM-02 (condicional) |

## 3 · API hoje (contrato + código)

| Método | Rota | Existe? | Observação |
|---|---|---|---|
| GET | `/api/auth/me` | sim (`auth.route.js`; `contrato-api.md:44`) | `{ user: { id, email, name } }` — **sem** `hasPassword`/`hasGoogle` |
| POST | `/api/auth/logout` | sim (`:43`) | `204` idempotente |
| POST | `/api/auth/change-password` | sim (`password-change.route.js`; `:45, :212`) | `{currentPassword, newPassword}`; `401 invalid_credentials`; revoga todas as sessões e emite cookie novo |
| GET | `/api/campaigns` | sim (`campaigns.route.js:107-122`) | `{ campaigns:[{id,name,system,status,role,createdAt}] }` |
| GET | `/api/campaigns/:id` | sim (`:124-141`) | devolve `members:[{userId,name,role,joinedAt}]` a **qualquer membro** |
| DELETE | `/api/campaigns/:id` | sim (`:153-172`) | cascata transacional; retratos apagados após commit |
| DELETE | `/api/campaigns/:id/members/:userId` | sim (`:180-199`) | GM; `400` self; `404 not_found`; `204`; **personagens ficam** |
| GET | `/api/campaigns/:id/characters` | sim (`:85` do contrato) | membro; `ownerUserId`, `ownerName` |
| POST | `/api/invites/:token/join` | sim na spec (`contrato-api.md:220-231`) / código `join.route.js` | 401 sem sessão → sessão expirada (M1) |
| — | `POST /api/campaigns/:id/transfer-gm` | **não existe** | M1 propõe |
| — | `DELETE /api/campaigns/:id/memberships/me` | **não existe** | M1 propõe |
| — | `POST /api/auth/set-password` | **não existe** (o contrato só tem `change-password` com `currentPassword`) | M1 propõe condicional (DM-03) |
| — | `hasPassword`, `hasGoogle` no `/me` | **não existe** | M1 propõe aditivo |
| — | rota de impacto/exclusão de conta (E1) | **não existe** | E1/U4 |

- `ADR-0012:37`: «Deixar o jogador sair da campanha … continua fora» — **emendado** pelo card M1; `ux\03:880` lista «sair da campanha pelo jogador» e «reset do GM» como mudanças que só o dono autoriza.
- `ux\15\01 §6.4`: «Transferir mestre sem excluir a conta e sair da mesa — continuam fora (ADR-0012:37)» — **emendado** por M1.

## 4 · Sessão expirada — o que o código faz hoje

1. `api.js:130-132`: em `res.status === 401 && !noAuthRedirect` → `window.dispatchEvent(new CustomEvent('mestral:nao-autorizado'))` e lança `ApiError`.
2. `AuthContext.jsx:105-120` (`on401`): lê `user`; se existe: `limparLocal(u.id)` (cache, snapshot, fila, ajuda, SW), `user:null`, `campanhas:[]`, **`toast('Sua sessão expirou.')`** (`:111`), e se `location.pathname !== '/entrar'`: `history.replaceState('/entrar?motivo=sessao&voltar=' + encodeURIComponent(pathname + search))` + evento de navegação.
3. `ws.js:64`: `ev.code === 4401` → `avisar('expirado')` + `onUnauthorized()` (mesmo evento de `CampaignContext:199`).
4. `Publicas.jsx:94-99`: `Entrar` lê `motivo=sessao` → `Aviso` «Sua sessão expirou.» / «Entre de novo para continuar.»; `voltar` bruto se começa com `/` e não `//`; após login `navegar(voltar || '/campanhas')` (`:110`).
5. Erros de rede são `ApiError(0, 'offline')` (`api.js:14-17, 122-127`) e **não** disparam o evento 401. Boot usa `noAuthRedirect` (`AuthContext.jsx:45-59`).

**Lacunas que M1 fecha:** toast duplicado; fila apagada sem aviso (sem `perdidos`); `motivo` permanece na URL; `voltar` aceita rotas de auth/`/` e não tem limite; o alvo de foco não é garantido (`autoFocus` no campo); a ação que recebe 401 pode exibir alerta genérico antes do redirect; `motivo=sessao` com sessão válida não é tratado como U1 §2.3 manda (com sessão → `/campanhas`/`voltar`).

## 5 · Meta/OG hoje (`app\web\index.html:5-21`)

```html
<html lang="pt-BR">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#12100d">
<title>Mestral RPG</title>                          ← H1 quer «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo»
<meta name="description" content="Mestral RPG — mesa online de D&D 5e 2024 (SRD 5.2.1) em pt-BR: feed ao vivo, fichas, combate, caderno e biblioteca.">   ← H1 quer outro literal
<link rel="manifest" href="/manifest.webmanifest">
（favicons …）
<script src="/tema.js"></script>
```

- **Não há** `link[rel=canonical]`, **nenhuma** tag `og:*` ou `twitter:*`, **nenhum** arquivo OG (`app\web\public\og\` não existe).
- `manifest.webmanifest`: `name: "Mestral RPG"`, `short_name: "Mestral"`, `id/start_url/scope: "/"`, `theme_color/background_color: "#12100d"`; `description` antiga.
- `<symbol id="i-dado">` em `index.html:26` (mesmo traço do símbolo da marca/splash — base do cartão OG).
- `App.jsx` não escreve `meta description`/OG; só `document.title`.

## 6 · Personagens quando alguém é removido (o que o código já garante)

- `DELETE /api/campaigns/:id/members/:userId` só apaga a linha em `memberships` (`campaigns.route.js:189-196`); o comentário do código diz: «Os personagens do removido ficam como estão (pertencem à campanha e ao usuário; o GM pode apagá-los pela rota de personagens) — "não perder dados por engano". O hub revalida membership a cada publish (MEL-20), então o removido deixa de receber eventos no próximo evento da campanha.»
- `GET /api/characters/:id/sheet`: membro; `PATCH`/`DELETE /api/characters/:id`: dono **ou** GM (`contrato-api.md:87-88, 94`).
- `DELETE /api/campaigns/:id`: cascata apaga personagens/fichas/eventos/notas/sessões/convites/uploads (retratos após commit) — `campaigns.route.js:153-172`.

## 7 · O que **não** existe (resumo)

Transferir mestre; sair da campanha; tela/rota `/conta` e `/conta/definir-senha` no app; `hasPassword`/`hasGoogle`; `set-password`; OG/canonical; [Sua conta] em `/campanhas` e Ajuda; `⚙` para jogador; `motivo`/`perdidos` limpos da URL; o [`Sua conta`] de E1/E2 em código (só spec); o `/trocar-senha` de U1 em código (hoje `/redefinir-senha` faz a troca autenticada).

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\01-fontes-lidas.md
 -> Lista completa de arquivos e linhas lidas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\01-onde-vive-ia-e-mapa-telas.md
 -> O que M1 decide a partir deste estado
