# 08 · Handoff — o que UI Designer, artefatos, U4, U5 e U6 consomem daqui

- **Card:** M1 · **Data:** 2026-12-30 · **Base:** `01`–`07` desta pirâmide. **Delta operacional curto:** `../deltas-para-U4-U5-U6.md`.

## 1 · Para o UI Designer (UI das telas e do cartão OG)

**Telas a desenhar (360×800 primeiro; 1280×720; 2 temas):**
1. **CM-01 `/conta`** — identificação (avatar inicial + nome), «Seu e-mail» somente leitura, «Como você entra» (3 variações), «Senha» ([Trocar senha]; [Definir senha] só-Google; e a variação sem botão se DM-03 não passar), «Sair» (+ confirmação inline com fila), bloco final de perigo (E1, inalterado), rodapé legal. Estados: carregando/erro/offline/429.
2. **CM-02 `/conta/definir-senha`** — formulário de 1 campo + estado «Esta conta já tem senha.» + erros/estados.
3. **CM-03 Membros (mestre)** — lista com papel em palavra/selo; ações [Transferir mestre] + [Remover] na linha do jogador (empilhando em 360 quando não couber); confirmação inline de remover; painel inline de transferir com checkbox; bloco «Sair da mesa» (mestre único com [Abrir Ajustes] × mestre com jogadores sem botão); vazio (0 jogadores) com o convite por e-mail; offline com ações desabilitadas; loading/erro.
4. **CM-04 Membros (jogador)** — a mesma lista somente leitura (sem sub-abas, sem [Ir para Convites]) + bloco final «Sair da campanha» com confirmação inline (com/sem personagem).
5. **CM-05 `/entrar?motivo=sessao`** — o Aviso (título + texto + linhas opcionais de `voltar` e `perdidos`) acima do formulário AV-01 já desenhado por U2/U3.
6. **Cartão OG `og/mestral-rpg-1200x630.png`** — símbolo `#i-dado` + wordmark «Mestral RPG», fundo escuro «Vela e tinta», margem ≥ 64 px, wordmark com caixa ≥ 60 px, contraste 4,5:1/3:1, PNG opaco ≤ 300 KB. **Cor, tipografia, traço e brilho são do UI Designer** (tokens do DS; o traço do símbolo é o do `<symbol id="i-dado">` de `index.html:26`). Sem nada além dos dois elementos.

**Reuso obrigatório:** `PublicShell`, `CampaignShell`, `SubAbas`, `Avatar`, `Selo`, `Campo`, `Vazio`, `BlocoErro`, `EsqueletoLinhas`, `Aviso`/`.ms-alerta`, `BotaoTema`, `.ms-btn--primario/--secundario/--destrutivo--48`; padrão de confirmação inline de G2 (`ux\18-invite-email-ui`, revogar convite). **Proibido:** `Dialogo`/`<dialog>`/`aria-modal` em Membros; campo/e-mail editável em `/conta`; ações destrutivas como primárias ou como 1º foco.
**Componentes novos sugeridos (nomes de trabalho):** «grupo de confirmação inline» (título + consequência + ações, foco inicial em Cancelar), «linha de membro com ações» (empilha em 360), «bloco de perigo» (já em E2), «checkbox com rótulo e ajuda», «cartão OG».
**Medições que o UI precisa deixar prontas:** dobras (`01 §1`), alvos ≥ 44/48 com ≥ 8 px entre vizinhos, ordem de foco (`04 §3`), contraste nos 2 temas, zero overflow 360/1280, estados de `02 §2`. **Não** escolher nomes de rota, status HTTP ou copy — já estão fixos em `01`/`03`.

## 2 · Para o card de artefatos + `ux\08` (o que incorporar/emendar)

- **Wireframes/mockups/protótipo:** grupo novo **CM-01…CM-05** (com os estados principais de `02 §2`, 2 temas; o cartão OG como prancha própria fora do fluxo de telas, em 1200×630 + prévias 300×157 e 1:1). Protótipo: `#/conta`, `#/conta/definir-senha` (se DM-03), `#/c/:id/campanha` (mestre e jogador), `#/entrar?motivo=sessao&voltar=…`; ligar `/campanhas` → [Sua conta], Ajuda → [Sua conta] e o `⚙` do jogador.
- **`ux\08`:** incorporar **MC-01…MC-58 como AC-253…AC-310** (35 P0 / 23 P1; MC-09 e MC-15…MC-19 condicionais a DM-03; MC-58 condicional a DM-07); acrescentar os MED novos (MED-401, MED-4401, MED-CONTA, MED-OG, MED-VOLTA, MED-COPY); **emendar LA-08** no AC correspondente (cartão OG de marca; `twitter:card=summary_large_image`); **LA-10 intacto**; **AC-140/AV-10** ganha a linha de CM-02 se DM-03; **AC-143+** (E1) ganha a nota de que `/conta` foi ampliada (não reabre ED-01…ED-36).
- **`ux\03` (emendas [D]):**
  - §3.6 **Membros**: passa a ser de **todos os membros**; mestre vê [Transferir mestre]/[Remover] (inline), jogador vê só a lista + «Sair da campanha»; vazio novo («Convide seus jogadores pelo e-mail…»); some o parágrafo de dev; `⚙` visível ao jogador abre só Membros; `Convites`/`Ajustes` seguem só mestre.
  - §7/§10.1 **rotas**: `/conta` (com o conteúdo ampliado), `/conta/definir-senha`; `⚙` → Membros para jogador; `/entrar` com `perdidos` e `voltar` sanitizado.
  - §3.6 **Ajuda → Conta**: [Sua conta] + [Trocar senha] → `/trocar-senha` (corrige ponteiro) + [Sair da conta].
  - §7 **Sair**: além de `/campanhas`, também em `/conta` (e segue na Ajuda) — DM-05.
  - §8.1/§8.7: estados de Membros (mestre/jogador), de `/conta`, de `/conta/definir-senha` e de `/entrar?motivo=sessao` (com `perdidos`).
  - §10.1 **modelo de papéis**: nada muda (papel por campanha); membros listados na mesa não são rótulo da conta.
- **`ux\13` (emendas):** §2.3 regra 4 (401 → `motivo=sessao` com `voltar` sanitizado + `perdidos`; `motivo` some da URL; toast não duplica); AV-01/AV-10 (linha de CM-02 quando DM-03); AX-36 referencia MC-39…MC-48.
- **`ux\17` (G1):** nada muda (IV-24 continua valendo e é citado em MC-40).
- **`ux\15` (E1):** §6.4 «transferir mestre fora / sair da mesa fora» **deixa de valer** (autorizado pelo card): transferência/saída vivem em Membros; o fluxo de exclusão continua usando a mesma regra para `transfers` (F-05/F-07/F-08). ED-01…ED-36 seguem.
- **`ux\19` (H1):** LA-08 emendado; `deltas-para-U4-U5-U6.md` de H1 ganha a nota de que o `<head>` estático já traz os literais + OG (CM-OG); nada mais muda.
- **`ux\02`:** J01/J02 não mudam; acrescentar a jornada «jogador sai da mesa» / «mestre passa o papel» se o card de artefatos criar a seção.

## 3 · Para o U4 (spec técnica — o que ratificar)

**Contrato (proposta; ver `01 §6`):**
1. `GET /api/auth/me` → `{ user: { id, email, name, hasPassword, hasGoogle } }` (aditivo; sem `role`; `hasGoogle` substitui o `googleLinked` de U1 — um campo só).
2. `POST /api/campaigns/:campaignId/transfer-gm` → corpo estrito `{ toUserId: uuid, leave?: boolean }`; `200 { campaign, members, left }`; transação imediata (chamador `gm`; alvo `player` da mesa; gm→player; player→gm; `leave` apaga a membership do chamador); nunca 0 `gm`; sem evento; erros `400`/`403`/`404 campaign_not_found`/`404 not_found`/`429`/`5xx`; `Origin` + rate limit de escrita.
3. `DELETE /api/campaigns/:campaignId/memberships/me` → `204`; só `player`; `gm` → `409 { error: 'gm_must_transfer' }`; não-membro → `404 campaign_not_found`; sem evento; `Origin` + rate limit.
4. `POST /api/auth/set-password` (**só se DM-03**) → `{ newPassword: 10–200 }` → `200 { user, hasPassword: true }` + cookie novo; `409 password_set`; `401` sessão; `429`; revoga as **outras** sessões; `Origin`; família sensível.
5. `DELETE /api/campaigns/:campaignId/members/:userId` — **como está** (`400` self; `404 not_found`; `204`; personagens ficam). Não mudar.
6. `POST /api/auth/logout` — `204` idempotente (como está); a UI só limpa o aparelho depois do `204` — rede/`5xx` mantém estado/cache/fila e mostra alerta + [Tentar de novo] (F-04; MC-10).
7. **E1:** `GET /api/auth/account/impact` e `POST /api/auth/account/delete` continuam como em `ux\15`; a regra de transferência do `transfers` deve ser **a mesma** de `transfer-gm` (alvo `player`, transação, nunca 0 `gm`).
8. **Cliente/estado:** `voltar` em `/entrar` (interno, ≤ 512, rotas de auth/`/` descartadas) e `perdidos=N` (inteiro 1–99); `motivo`/`perdidos` consumidos e removidos da URL (`replaceState`), `voltar` mantido até o login; `/join` 401 → sessão expirada (não é `noAuthRedirect`). O **callback do servidor** do Google aplica a **mesma** sanitização ao `voltar` que viaja no `state` (AX-20/AX-32; MC-57).
9. **Meta/OG:** `<head>` estático de `app\web\index.html` com os literais de `03 §8`; asset público `app\web\public\og\mestral-rpg-1200x630.png` servido em `/og/…` sem sessão/CSP; o servidor SPA continua devolvendo o mesmo `index.html` em `/`.
10. **Títulos de aba (contrato único — REV6-08):** `App.jsx` ganha `conta: 'Sua conta'`, `conta-definir-senha: 'Definir senha'`, `campanha: 'Membros'` + os de E1 (`conta-excluir`, `conta-excluida`), e **mantém** o sufixo global `t + ' · Mestral RPG'` (`App.jsx:154-162`) → «Sua conta · Mestral RPG», «Definir senha · Mestral RPG», «Membros · Mestral RPG», «Entrar · Mestral RPG»; **nunca** «· Mestral». O `<title>` estático da landing (H1 LA-01) não é sufixo e não muda. (`ux\15`/`ux\13` ainda dizem «· Mestral» — o card X alinha.)
11. **401:** o componente da ação que receber `401` **não** deve renderizar alerta próprio (o evento global de sessão prevalece); revisar handlers que hoje fazem `setErro(mensagemErro(err))` para ignorar `err.status === 401` quando veio do fluxo de sessão.
12. **Rate limits:** `transfer-gm` e `memberships/me` na família de escrita (300/min por usuário) ou sensível (120/min) — decisão do U4; a UI trata `429` com `Retry-After` em qualquer caso.

**Testes que o U4 deve prever:** transferência atômica (com e sem `leave`; alvo inválido; concorrente sai); nunca 0 `gm`; sair sendo GM → `409`; sair como player → `204` e perde acesso (rotas da campanha → `404`; WS corta na próxima publicação); remover preserva personagens/mensagens; `set-password` só com `hasPassword=false`, `409` depois de criada, revoga outras sessões; `/me` com os 2 campos sem `role`; `/join` sem sessão → `401` com sessão expirada no cliente; `/og/...png` 200 sem cookie; head estático em `/` sem JS.

## 4 · Para o U5 (implementação no app — deltas de código)

| Arquivo | Delta | Critério |
|---|---|---|
| `app\web\src\router.js` | `ROTAS` += **4 rotas de conta**: `/conta`, `/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`; `casarRota` casa `seg[0]==='conta'` com `seg.length` exato (`['conta']` `conta`, `['conta','definir-senha']` `conta-definir-senha`, `['conta','excluir']` `conta-excluir`, `['conta','excluida']` `conta-excluida`); `publicas` **+= `conta-excluida`** (E1 `15\09-handoff:74`); `/conta`, `/conta/definir-senha` e `/conta/excluir` exigem sessão (`/entrar?voltar=<caminho>`); sem DM-03 `/conta/definir-senha` não é registrada (acesso → redirect `replace` `/conta`, nunca 404); `checarAcesso`: `rotaGm` deixa de incluir `aba==='campanha'` inteira — só `campanha` com `sub === 'convites' \| 'ajustes'` | MC-01/02/09/29/30/31 |
| `app\web\src\App.jsx` | lazy imports de `Conta`, `DefinirSenha`; casos `conta` e `conta-definir-senha` (+ `conta-excluir`/`conta-excluida` de E1); títulos (`conta` → «Sua conta», `conta-definir-senha` → «Definir senha», `campanha` → «Membros»); **manter** o sufixo `' · Mestral RPG'` (`:162`) | MC-01/29 |
| `app\web\src\context\AuthContext.jsx` | `on401`: **remover o toast**; contar a fila **antes** de `limparLocal` (`contarFila(lerFila(uid))`); montar `/entrar?motivo=sessao&voltar=<encodeURIComponent(pathname+search)>` + `&perdidos=N` se N≥1; `replaceState`; guardar `user=null`; não reagir se `user` já é `null`; não reagir quando a rota é `/entrar`; **`sair`**: só `limparLocal`/sessão/`limparSessaoLocal` quando `POST /api/auth/logout` responde `204` — em rede/`5xx` (ou `429`) manter tudo e propagar o erro para o bloco «Sair» (F-04; MC-10) | MC-10/11/39…MC-45 |
| `app\web\src\api.js` | nada no 401 (já dispara `mestral:nao-autorizado` para `!noAuthRedirect`); conferir que `noAuthRedirect` está em `/auth/me` (boot), `/auth/status`, `/auth/login`, `/auth/logout`, `/auth/change-password` e **não** em `/invites/:token/join`; handlers das ações ignoram `401` de sessão | MC-42/46 |
| `app\web\src\ws.js` | `4401` já chama `onUnauthorized` (`ws.js:64`) — conferir que o handler não dispara toast nem banner antes; nada mais | MC-43 |
| `app\web\src\screens\Publicas.jsx` | `Entrar`: aviso `motivo=sessao` com as linhas de `voltar`/`perdidos` (`role="status"`), sanitizar `voltar` (interno, ≤512, sem auth/`/`), remover `motivo`/`perdidos` da URL após anunciar, manter `voltar` até o login, foco no `h1`; `TrocarSenha`: estado só-Google aponta [Definir senha] se DM-03; `Campanhas`: [Sua conta] antes de [Sair] no cartão da conta | MC-40/44/45; E1 §4 |
| `app\web\src\screens\Ajuda.jsx` | `:111` [Trocar senha] → `/trocar-senha`; adicionar [Sua conta] → `/conta` antes de [Sair da conta]; bloco «Conta» sem exclusão | MC-13/14 |
| `app\web\src\screens\Campanha.jsx` | `Membros`: ramo por `camp.uid`/papel — mestre (sub-abas, [Ir para Convites], ações por linha, painel de transferir, bloco «Sair da mesa», vazio novo) e jogador (sem sub-abas, lista somente leitura, bloco «Sair da campanha»); **remover `Dialogo` de remover** e o `ap-nota` de dev; `[Remover]` destrutivo 48 com `aria-label`; inline `role="group"` com foco em [Cancelar]/`Esc`; ações novas: `del('/api/campaigns/:cid/memberships/me')`, `post('/api/campaigns/:cid/transfer-gm', {toUserId, leave})`; recarregar campanhas/`auth.carregarCampanhas()`; estados de erro literais de `03 §3–4` | MC-20…MC-38 |
| `app\web\src\components\Shells.jsx` | `⚙`/link «Campanha» visível a todos os membros (aria-label «Campanha»); nada mais | MC-29 |
| rota do callback Google (spec U4) | sanitizar o `voltar` do `state` com a mesma regra do `/entrar` antes do 302 (AX-20/AX-32) | MC-57 |
| `app\web\src\screens\Conta.jsx` (novo) e `DefinirSenha` | CM-01 e CM-02 conforme `03`/`04`; `GET /api/auth/me` com `hasPassword`/`hasGoogle`; [Sair] com aviso de fila; link para E1 `/conta/excluir`; aviso de sucesso de CM-02 (uma vez, `sessionStorage` ou estado de navegação) | MC-07…MC-19 |
| `app\web\index.html` | `<title>`, `meta description`, `canonical`, OG e Twitter literais de `03 §8`; manter `theme-color`, manifest, favicons e `tema.js` | MC-49/50/52 |
| `app\web\public\og\mestral-rpg-1200x630.png` | asset novo (UI Designer) | MC-51 |
| `app\web\src\context\CampaignContext.jsx` | sem delta obrigatório; opcional: refetch ao voltar foco/visibilidade (como convites) para o novo mestre reconhecer o papel | MC-28 |

**Ordem sugerida:** (1) U4 rotas + `/me`; (2) U5 `AuthContext`/`Publicas.Entrar` (CM-05 e `voltar`/`perdidos`); (3) UI/implementação de CM-01/CM-02; (4) `Membros` mestre/jogador + `router`/`Shells`; (5) head/OG + asset.

## 5 · Para o U6 (e2e Playwright — roteiro mínimo)

1. **`conta.spec`** — MC-01…MC-14 (entradas, e-mail somente leitura, método por tipo de conta, [Sair] sem/com fila, estados).
2. **`definir-senha.spec`** (se DM-03) — MC-15…MC-19 (conta só-Google cria senha; entra por senha e Google; 409; 401).
3. **`membros-mestre.spec`** — MC-20…MC-28 + MC-58 (remover com 0/1/3 personagens, inline + foco; transferir sem/com `leave`; erros; 2 contextos; mesa arquivada).
4. **`membros-jogador.spec`** — MC-29…MC-38 (⚙ do jogador; sair; 409 vira mestre; personagens/mensagens ficam; coerência com `/conta/excluir`).
5. **`sessao-expirada.spec`** — MC-39…MC-48 + MC-57 (MED-401 em GET e escrita; `voltar` e sua sanitização, **inclusive pelo Google/callback do servidor**; `perdidos`; offline/5xx/403/429/`invalid_credentials` **não** disparam; WS 4401; boot com cookie inválido; já logado).
6. **`og.spec`** — MC-49…MC-53 (`curl` sem JS/cookie; tags literais; PNG 200, 1200×630, ≤ 300 KB, sem `.fly.dev`).
7. **Copy** — MC-54/55/56 (grep de proibições em todos os estados; estado sem saída; nada do que não existe).

**Contas de teste:** sempre **descartáveis** (seed/e2e); nunca a conta do dono. As de sessão expirada podem reusar o harness de logout em 2º contexto de U1/U7.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\deltas-para-U4-U5-U6.md
 -> Versão curta e operacional deste handoff (para colar no card do U4/U5)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> Critérios citados por arquivo/delta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\02-estado-atual-rotas-api-e-codigo.md
 -> Linhas atuais do código que vão mudar
