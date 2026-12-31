# 01 · Fontes lidas (evidência `arquivo:linha`)

- **Card:** M1 · **Data:** 2026-12-30 · Caminhos relativos a `C:\Users\jonna\Documents\mestral-rpg-ui-driven\` salvo indicado. Tudo lido em modo somente leitura.

| Arquivo | Linhas | O que foi lido / para quê |
|---|---|---|
| `ux\03-arquitetura-informacao.md` | 18, 24, 28, 30, 32, 49, 69-70, 80-82, 87, 110, 198-199, 238-239, 294, 357-361, 412, 425-436, 450-451, 538, 619-626, 654, 880, 894 | 5 abas; Campanha/Ajuda em 2º nível; papel por campanha (§1.7); Membros (`:360`); Convites (`:361`); Ajuda (`:412`); rotas `/conta`, `/conta/excluir`, `/conta/excluida`, `/trocar-senha`, `/campanhas` (`:425-436`); estados (`:619-626`); sessão expirada (`:538`); mudanças que só o dono autoriza (`:880`); rotas do shell (`:820-826`) |
| `ux\02-jornadas.md` | 39-40, 53-54, 72-96, 133-177 | J01 (primeiro uso do mestre), J02 (jogador entra pelo convite) — base de contexto |
| `ux\08-criterios-aceite.md` | 831 linhas (numeração vigente até AC-252, citada por H3) | Base para a numeração AC-253+ e os MED (`:442-470`) |
| `ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md` | 29, 35, 38, 51, 114-123 | AV-01 (`/entrar`), AV-07, AV-10 (`/trocar-senha`); sessão expirada → `motivo=sessao` (`:51`); rotas novas de auth; `/me` pode ganhar `hasPassword`/`googleLinked` (`:119`); domínio canônico (`:123`) |
| `ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` | 12-21, 29-46, 126-145 | F-01 (entrar), Google, AV-01 estados; matriz de estados |
| `ux\13-auth-ux\02-analysis\03-copy-pt-br.md` | 23, 32, 43, 170-190 | Literais de `motivo` (`sessao` → «Sua sessão expirou. Entre de novo para continuar.»); AV-10 (`/trocar-senha`, só-Google → «Esqueci minha senha»); termos proibidos |
| `ux\13-auth-ux\02-analysis\05-ajuda-primeiro-uso.md` | 20-30 | Ajuda de operação; AV-10 conta só-Google |
| `ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md` | 1-15, 20-36, 44-73 | AX-01/04/05/07/08/12/16/17/22/25/30/34/35/36; MED definidos; AX-36 (`motivo=sessao` + `voltar`) |
| `ux\13-auth-ux\03-dossiers\api-auth-hoje.md` | 13-26 | Rotas de auth hoje (login, me, change-password) |
| `ux\15-auth-account-delete\00-index.md` | 1-65 | Estrutura e escopo (E1) |
| `ux\15-auth-account-delete\01-summary\resumo-ux.md` | 1-48 | Veredito de E1; SC-01 `/conta`; `/conta/excluir`; `ED`; DE |
| `ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md` | 40-140 | SC-01/SC-02/SC-03 (`:40`); deltas em telas existentes (cartão de `/campanhas`, Ajuda → Conta, `Ajuda.jsx:111` ponteiro errado, `:60-62`); cortes (`:6.4` transferir/sair fora); API esperada de E1 (`:82-84`); `onlyUser` |
| `ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md` | 53, 66, 92, 103-104, 134 | Estados de SC-01/SC-02; 401 → `/entrar?motivo=sessao`; outro aparelho; re-login |
| `ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md` | 1-100 | Copy de SC-01 (identidade, método, [Trocar senha], bloco de perigo, rodapé); SC-02; vocabulário fixo e proibidos |
| `ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md` | 73-86 | Efeitos de sessão/WS 4401/outro aparelho |
| `ux\15-auth-account-delete\02-analysis\06-heuristicas-e-riscos.md` | 26 | Consistência com «Excluir campanha», AV-10, `/trocar-senha` |
| `ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md` | 7, 28-38, 48, 58-61, 75 | ED-12 (copy), ED-14 (nenhum estado beco), ED-19 (jogador sai), ED-23, ED-26 (sem modal), ED-30 (sessões encerradas), ED-33 |
| `ux\15-auth-account-delete\02-analysis\08-decisoes-abertas.md` | (referenciado no resumo) | DE-01…DE-06 |
| `ux\15-auth-account-delete\02-analysis\09-handoff-e2-e3-u4.md` | 43, 54, 60 | Contrato de exclusão (transfers, 409) e testes |
| `ux\17-invite-email\00-index.md` | 1-63 | Pirâmide G1 e fronteiras |
| `ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md` | 118-133 | `POST …/join`; cache de convites; PII |
| `ux\17-invite-email\02-analysis\02-fluxos-e-estados.md` | 76, 120 | 401 no `/join` → `/entrar?motivo=sessao&voltar=/convite/<token>` (citado por MC-40) |
| `ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md` | 45, 58 | IV-24 (sessão expirada no meio do `/join`), IV-31 (copy) |
| `ux\19-landing\00-index.md` | 1-67 | Pirâmide H1; escopo/fora; fix2 R2 |
| `ux\19-landing\01-summary\resumo-ux.md` | 1-55 | Modelo de papéis; roteamento do `/`; avisos de meta/OG (item 5/FIX2) |
| `ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md` | 30, 40, 72, 103 | `/` landing × roteador; títulos; `App.jsx:154-162` |
| `ux\19-landing\02-analysis\03-copy-pt-br.md` | 25-35, 85, 125-133 | Literais de `<head>`/meta/OG de H1 (`title`, `description`, OG, Twitter; `og:image` só com captura real) |
| `ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md` | 204 | `theme-color` antes do paint (LA-16) |
| `ux\19-landing\02-analysis\06-criterios-aceite-la.md` | 17, 24, 35, 42, 51, 68 | LA-01, **LA-08** (meta/canônica; `og:image` só captura real), LA-16, LA-20, LA-26 (papel não global), LA-37 (copy) |
| `ux\19-landing\02-analysis\07-decisoes-abertas.md` | 17, 35 | FIX2 decidido; REV3-04 (`theme-color`) |
| `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` | 50, 67, 69, 75 | Handoff de meta/SEO; `tema.js`; componente `Landing`; `landing.spec` |
| `ux\19-landing\deltas-para-U4-U5-U6.md` | (arquivo) | Delta curto do H1 (citado como referência de formato) |
| `decisoes\ADR-0001-abas.md` | (citado por `ux\03`) | 5 abas; 2º nível pelo cabeçalho (Campanha, Ajuda) |
| `decisoes\ADR-0009-tema-claro.md` | (citado por `ux\03:32,87,504`) | Tema claro é do dispositivo; `localStorage`; `Ajuda → Este dispositivo` |
| `decisoes\ADR-0011-sessao-auth.md` | 9, 11-31, 39, 44 | Cookie/30 d; senha trocada só autenticada (BF); CSRF `Origin`; revalidação por requisição e WS (`:29`); cliente `401/4401 → /entrar?motivo=sessao` (`:9`); «não decidido»: multi-device (`:44`) |
| `decisoes\ADR-0012-aceite-convite-conta-existente.md` | 18-25, 37 | `/join`; «Deixar o jogador sair da campanha … continua fora» (`:37`) — **emendado por M1** |
| `app\docs\fase-b\contrato-api.md` | 15-28, 38-47, 51-58, 60-70, 81-88, 194-214, 218-231, 425, 435-470, 485-495 | Convenções; auth (`/me`, `logout`, `change-password`); campanhas (`:55` members a qualquer membro; `:56-58` PATCH/DELETE/members); `:214` BF/S-01 (reset delegado removido); `/join`; WS revalidação; catálogo de erros; matriz de papéis |
| `app\web\src\router.js` | 5-9, 44-80, 85-120 | `ROTAS` (sem `/conta`, sem `/trocar-senha`), `casarRota`, `checarAcesso` (`:97` publicas; `:103-114` `rotaGm` inclui `aba === 'campanha'` inteira) |
| `app\web\src\App.jsx` | 1-60, 130-220 | Lazy imports; `red`; títulos (`:154-162`); casos do switch (sem `conta`); `auth.erro && raiz` (`:180-182`) |
| `app\web\src\api.js` | 1-35, 76-99, 102-170 | `ApiError`/`offline` (`status===0`); `limparCacheLocal`; snapshot de sessão; `api()`: 401 dispara `mestral:nao-autorizado` se `!noAuthRedirect` (`:130-132`); `ehOffline` |
| `app\web\src\ws.js` | 1-10, 61-66 | `4401` → `onUnauthorized()` (`:64`) |
| `app\web\src\context\AuthContext.jsx` | 1-140 | `limparLocal` (`:23-31`); `iniciar` com `noAuthRedirect` e `offlineBoot`; `on401` (`:105-120`): limpa, **toast** «Sua sessão expirou.» (`:111`), `replaceState` para `motivo=sessao&voltar=` (`:114`) |
| `app\web\src\outbox.js` | 9-78, 111 | `lerFila`, `contarFila`, `limparFila` (para `perdidos=N`) |
| `app\web\src\components\Shells.jsx` | 1-140 | `PublicShell` (marca → `/campanhas` ou `/`), `CampaignShell`, abas, banners |
| `app\web\src\screens\Campanha.jsx` | 1-113, 116-235, 236-350 | `SubCampanha` (Membros/Convites/Ajustes); `Membros` (`:39-113`: modal `Dialogo`, vazio pré-G1 `:77`, `ap-nota` de dev `:101-103`, botão «Remover» sem 48 `:96`); `Convites` (G1 ainda não implementado); `Ajustes` (excluir campanha `:330-345`) |
| `app\web\src\screens\Ajuda.jsx` | 1-126 | Bloco «Conta» (`:107-115`): [Trocar senha] → `/redefinir-senha` (`:111`), [Sair da conta] (`:112`) |
| `app\web\src\screens\Publicas.jsx` | 52-56, 88-155, 156-232, 492-600 | `Entrar` (`:88-155`: `motivo` `:94-99`, `voltar` `:99`, `noAuthRedirect: true`; links; `Aviso`); `TrocarSenha` (`:158-232`; `noAuthRedirect` em `:174`); `Campanhas` (`:492-600`: cartão da conta `:584-590`, só [Sair]) |
| `app\web\src\components\ui.jsx` | 133-144 | `Aviso`: `role="alert"` para erro, `role="status"` para info/sucesso |
| `app\web\src\screens\Legais.jsx` | (citado por E1) | Política de Privacidade / Termos existentes |
| `app\web\index.html` | 1-40, 69-90 | `<head>` atual: `title` «Mestral RPG» (`:8`), `description` antiga (`:9`), sem canonical/OG; `<symbol id="i-dado">` (`:26`); splash C23 |
| `app\web\public\manifest.webmanifest` | 1-40 | `name`/`short_name`; `start_url: /`; `theme_color #12100d` |
| `app\server\src\routes\campaigns.route.js` | 100-225 | `GET /api/campaigns` (`:107-122`); `GET /api/campaigns/:id` devolve `members` a qualquer membro (`:124-141`); `PATCH`; `DELETE /api/campaigns/:id` (`:153-172`); `DELETE /members/:userId` (`:180-199`: `400` self, `404 not_found`, `204`, **personagens ficam**) |
| `app\server\src\routes\auth.route.js` / `password-change.route.js` | (via `contrato-api.md` §2.1/§2.17) | `logout` 204 idempotente; `me` `{id,email,name}`; `change-password` |
| `evidencia\pos-fase-b\` (H3/FIX2) | (citações do handoff) | Contexto do que já foi entregue (AC-252, LA-08/LA-10, LN-01…LN-08) |

**Não lido (proibido):** `C:\Users\jonna\Documents\mestral-rpg-app\web\`, designs anteriores, `docs\plano\`, `docs\investigacao\`, `mestral-rpg-app-design`.
**Não verificado (`[NV]`):** leitor de tela real, iOS/VoiceOver/TalkBack, validadores externos de OG (WhatsApp/Facebook/Discord/Telegram/X), tempos de resposta, WS 4401 real, entregabilidade de e-mail, medições de layout em navegador (janela/scroll).


SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\01-onde-vive-ia-e-mapa-telas.md
 -> Onde cada evidência vira decisão de IA/rotas (delta do router em §5)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\02-estado-atual-rotas-api-e-codigo.md
 -> Leitura consolidada do estado atual (rotas, telas, API, 401, meta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> Citações de ADRs e critérios vigentes (U1, G1, E1, H1, ux\03, ux\08)
