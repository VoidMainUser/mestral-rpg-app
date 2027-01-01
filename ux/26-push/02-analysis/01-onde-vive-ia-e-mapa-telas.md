# 01 · Onde vive a peça, catálogo de eventos, telas NP-01…NP-05, rotas e contrato esperado

- **Card:** PU1 · **Data:** 2026-12-31 · **Base:** `03-dossiers\01-fontes-lidas.md` e `02…`. **Evidência:** `[V]` lido no repo; `[D]` decisão desta UX; `[NV]` não verificado.

## 0 · Tese

O push do Mestral tem **uma casa** (`Sua conta → Notificações`, em `/conta`), **três momentos** contextuais de pedido (banner inline, uma vez por **momento** e por aparelho) e **três tipos** de aviso. Nada disso cria rota nova no cliente: a única superfície persistente é um bloco a mais em `/conta`; o resto é efêmero (banner) ou vive no SO (a notificação). O servidor ganha 5 rotas `/api/push/*`, duas tabelas e um despachante disparado pelos eventos que já existem (`session`, `combat`) e pelo aceite de convite.

## 1 · Onde cada peça mora (IA)

| Peça | Onde vive | Rota / tela | Por quê |
|---|---|---|---|
| Interruptor-mestre por aparelho + 3 tipos + «outros aparelhos» | `Sua conta`, bloco `conta-sec` **«Notificações»** entre «Senha» e «Sair» | `/conta` (rota existente, `router.js:76`) | É a casa da conta (`ux\21`), já tem `AuthShell largo` e a lista de blocos `conta-sec`; sem 6ª aba, sem tela nova |
| Banner contextual de ativação (`PM-1…PM-3`) | Dentro do **conteúdo** da tela que originou o momento: `Convites` (mestre), `Combate` (jogador), `Caderno → Sessões` (jogador) | `/c/:id/campanha/convites` · `/c/:id/combate` · `/c/:id/caderno/sessoes` | O pedido aparece onde o valor é claro e a ação que o justificou acabou de acontecer; é inline (não modal) e some depois de usado ou dispensado |
| Notificação do SO | Service worker (`push` + `notificationclick`) | — (SO) | O SW já é o dono do ciclo offline/PWA (`sw-template.js`); notificação é dele |
| Aterrissagem ao tocar | Rota-destino de cada tipo; se não há sessão, cai no fluxo global `401/4401 → /entrar?motivo=sessao&voltar=…` (`ux\21` CM-05) | `/c/:id/combate` · `/c/:id/caderno/sessoes` · `/c/:id/campanha` | Aprofunda no lugar da ação, não na home |
| Faixa «este aparelho parou de receber» (NP-05) | `CampaignShell` — mesma família de `Shells.jsx:151` (`Banners`) | qualquer `/c/:id/*` | Só aparece para quem já tinha ativado e a re-sincronização falhou; sem toast, sem modal |
| Nota curta em `Ajuda → Este dispositivo` (P1) | Um parágrafo «Notificações» + link para `/conta` | `/c/:id/ajuda#este-dispositivo` | Quem procura «como ativar» na Ajuda acha; o lugar de ligar continua sendo `/conta` |
| Texto legal | Política de Privacidade §1 (dados), §2 (finalidade), §4 (subprocessadores), §7 (revogação) | `/privacidade` (`Legais.jsx`) | O que o push guarda e por onde passa precisa estar dito ali (`08-privacidade-lgpd-e-nota-adr.md` §5) |

**Não muda:** a ordem das 5 abas; `Campanha`/`Ajuda` no topo (`ux\24`); `CM-01` fora do shell; nenhuma rota nova; nenhum campo novo em `/api/auth/me`.

## 2 · Catálogo de eventos → o que vira (ou não vira) push

Critério: (a) o app **já gera** o fato; (b) o destinatário **não é o ator**; (c) o aviso tem valor **fora do app**; (d) o conteúdo **não é privado** (tela bloqueada).

| # | Fato no app (fonte) | Destinatário | Tipo v1 | Por que sim/não |
|---|---|---|---|---|
| 1 | Convite **aceito** (`invites.route.js:462` `accept`; `join.route.js`) | quem criou o convite (`invites.created_by`), se ainda membro; `acceptedByName` disponível | **`convites`** | O mestre está fora do app; saber que alguém entrou fecha o ciclo do convite. Não carrega segredo |
| 2 | Mudança de turno → `currentCombatantId` cujo combatente tem `characterId` de personagem do usuário: `combat` `action` ∈ {`created` (1º turno), `turn_advanced`, `turn_skipped`, `turn_retreated`} (`contrato-api.md:436-438`; regra do badge `Shells.jsx:95-100`) | dono do personagem (≠ ator) | **`vez`** | É o aviso que hoje só existe com a aba aberta (badge «Sua vez») |
| 3 | Sessão **criada** ou **alterada** pelo mestre (`sessions.route.js:93-104, 134-145`) | demais membros da campanha (≠ ator) | **`sessao`** | Marcação de sessão é o compromisso da mesa; título e data não são privados |
| 4 | Sessão **excluída** (`action: 'deleted'`) | — | não | Silêncio é menos ruidoso que «sessão cancelada»; o Caderno mostra |
| 5 | **Convite recebido** (e-mail enviado ao convidado) | convidado | **não** (DP-05) | Já é notificação (e-mail, Resend/ADR-0017); o token só existe em hash (`invites.route.js:255-263`; `ADR-0020`) → não há URL para abrir; o push só diria «olhe o e-mail» |
| 6 | `whisper` / `message` (feed) | membros | **não** | Conteúdo privado em tela bloqueada; o app já mostra no feed; risco de vazar sussurro em conteúdo de notificação |
| 7 | `roll`, `hp`, `death_save`, `handout`, `note` | membros | **não** | Frequência alta, valor baixo fora do app |
| 8 | `combat` `ended` / `combatant_added` / condição | membros | **não** | Ruído; o turno (`vez`) cobre o essencial |
| 9 | Lembrete «sua sessão é amanhã» | membros | **não no v1** (DP-02) | Exige agendador + fuso; `date` é só `YYYY-MM-DD` (`sessions.route.js:15`) |
| 10 | Remoção da mesa / convite revogado / «você saiu» | membro removido | **não** | Não pode gerar push para quem perdeu acesso à mesa (mesma regra de audiência do feed, `events.js:105-114`) |

**Chaves técnicas dos tipos (contrato):** `convites`, `vez`, `sessao` — strings fixas, minúsculas, sem acento. O objeto `prefs` é sempre `{ convites: bool, vez: bool, sessao: bool }` quando existe (todas presentes; ausência de campo = `false` no servidor). **Usuário sem linha em `notification_prefs` não tem prefs:** `GET /api/push/status` devolve `prefs: null`, e linha ausente = **nenhum tipo ligado** (nada é enviado; ver §6).

**Regras de destinatário (valem para os 3):** só membros da campanha; nunca o ator; nunca quem está **online naquela campanha** (`presenceSnapshot`, `ws.js:208-221`); nunca quem não tem assinatura ativa; nunca quem desligou o tipo.

## 3 · Telas e estados

### NP-01 — Bloco «Notificações» em `/conta` (a casa)
Um `<section class="conta-sec">` com `h2` «Notificações», entre «Senha» e «Sair» (`Conta.jsx` :109/:111). O conteúdo do bloco depende de **dois eixos**: (a) **suporte+permissão do navegador** e (b) **estado desta assinatura + prefs no servidor**. As 9 variantes:

| Variante | Suporte | Permissão | Servidor | O que o bloco mostra |
|---|---|---|---|---|
| **A** — desligado, permissão padrão | suportado | `default` | `configurado: true` | Apoio (1 frase) + interruptor-mestre **desligado** («Receber notificações neste aparelho», `aria-checked=false` — é o **único** controle: acioná-lo pede a permissão, REV24-09) + linha «Avisos desligados neste aparelho.» + tipos desabilitados com nota «Ative as notificações em um aparelho para escolher.» quando `total === 0`; com `total > 0` (outro aparelho recebe) os 3 tipos ficam habilitados (PU-28) |
| **B** — ativo | suportado | `granted` | assinatura deste aparelho válida | Interruptor-mestre **ligado** + tipos (3) com o estado real (`prefs`; se `prefs: null`, os tipos aparecem desabilitados com o alerta de falha do `PUT` — F-01 3f) + «Este aparelho»: linha persistente «Avisos ativos neste aparelho.» + linha/ação de outros aparelhos conforme F-06 (`total > 1` com este ativo → «outros»; `total > 0` sem este ativo → «todos») |
| **C** — permissão dada, avisos desligados | suportado | `granted` | sem assinatura deste aparelho | Interruptor **desligado** + «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.» + tipos conforme prefs (habilitados se `total > 0`; desabilitados + nota se `total === 0` — PU-28) |
| **D** — bloqueado | suportado | `denied` | qualquer | «Os avisos estão bloqueados neste navegador.» + **[Como desbloquear]** (expande instrução do navegador) + depois de expandir **[Já desbloqueei, verificar]**; **sem** interruptor clicável (desabilitado, `aria-checked=false`) |
| **E** — não suportado (desktop/Android antigo) | não | — | `configurado: true` | 1 frase: «Este navegador não recebe notificações…» — sem botão, sem alerta (em `!isSecureContext`: «Neste navegador não dá para receber avisos do Mestral.») |
| **F** — iOS fora do PWA instalado | não (precisa instalar) | — | `configurado: true` | «No iPhone e iPad, as notificações só funcionam com o Mestral instalado na Tela de Início.» + instrução (`instrucoesInstalacao`) + «Depois de instalar, abra o Mestral pelo ícone e ative aqui.» — **inclui iPad com UA de computador** (`navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1` → iOS) |
| **G** — indisponível no servidor | suportado | qualquer | `configurado: false` | «As notificações estão indisponíveis no momento.» — sem botão (o servidor não tem VAPID) |
| **H** — carregando | — | — | — | esqueleto de 2 linhas + `role="status"` «Carregando notificações» (`aria-busy=true`) |
| **I** — erro / offline | — | — | — | `role="alert"` «Não consegui abrir suas notificações.» / «Sem conexão» + **[Tentar de novo]**; nenhum estado é alterado |

> Variantes combinam: D vence sobre qualquer servidor; G vence sobre A–C; E/F vencem sobre G (se o navegador não suporta, não importa o servidor). **Ordem de precedência:** F/E → G → D → (A/B/C por permissão+assinatura) → H/I.

### NP-02 — Banner contextual de ativação (3 momentos, `PM-1…PM-3`)
Bloco inline no topo do conteúdo da tela do momento, `role="region"`, `aria-labelledby`. Título + 1 frase + **[Ativar avisos]** (primário) + **[Agora não]** (secundário). Não é modal, não rouba foco, não bloqueia a tela. Ao clicar [Ativar avisos] → pede a permissão (gesto do usuário) → cria a assinatura → liga **só** o tipo do momento (`prefs === null` → `PUT` com só o tipo do momento `true`; `prefs !== null` → mantém e liga só o do momento). Recusa no prompt do navegador → o banner vira estado inline de bloqueado (instrução + [Como desbloquear] + [Entendi]).
**Elegibilidade (todas):** suportado; `permission === 'default'`; sem assinatura deste aparelho; `localStorage['mestral.push.dispensado'] !== '1'`; `localStorage['mestral.push.ativou'] !== '1'`; `localStorage['mestral.push.visto.<momento>'] !== '1'` (PM-1/PM-2/PM-3 — **uma exibição por momento e por aparelho**, no máximo 3 banners ao todo; a primeira exibição grava `visto.<momento>='1'`, REV24-06); `configurado === true`; **e, no PM-2**, o usuário tem personagem vinculado a um combatente do combate ativo (mesma regra de `Shells.jsx:95-100`: `atual.characterId` → `personagens[].ownerUserId === uid`, REV24-13). **[Agora não]** grava `dispensado='1'` (para sempre neste aparelho, nos 3 momentos). Qualquer ativação grava `ativou='1'`.

### NP-03 — Notificação no SO (peça, não tela)
4 payloads (cópia final em `03-copy-pt-br.md` §3): `vez` · `sessao` (criada) · `sessao` (alterada, mesmo `tag`, substitui) · `convites` (aceito). Ícone `/icons/icon-192.png`; sem som/vibração próprios; `requireInteraction: false`; `renotify: false`; `silent: false`; `tag` por campanha/alvo; `data.url` = rota-destino. Badge monocromático `/icons/badge-96.png` é **P1** (PU2 desenha; PU5 gera).

### NP-04 — Aterrissagem pelo deep link
| Tipo | `data.url` | O que acontece ao tocar |
|---|---|---|
| `vez` | `/c/{campanhaId}/combate` | SW faz `clients.openWindow` ou foca a aba existente e navega; a aba combate abre com o turno atual |
| `sessao` | `/c/{campanhaId}/caderno/sessoes` | idem; lista de sessões com a marcada no topo |
| `convites` | `/c/{campanhaId}/campanha` | idem; Membros (lista com o novo membro) |
| casos de borda | — | (1) sem sessão → o app já trata `401`/`4401`: `/entrar?motivo=sessao&voltar=<url>` (`ux\21` CM-05; `AuthContext.on401`); (2) mesa onde o usuário não é mais membro → tela de erro existente (`404 campaign_not_found`); (3) app já aberto na mesma rota → só foco, sem recarregar |

### NP-05 — Faixa «este aparelho parou de receber» (na campanha)
Só para quem **já tinha ativado** neste aparelho (`mestral.push.ativou === '1'`), com **`mestral.push.id` presente** e a re-sincronização automática falhou (servidor sem a assinatura / `pushManager` a devolveu nula e o `POST` falhou; R-PU1b-01). Faixa inline curta no topo do conteúdo — «Este aparelho parou de receber avisos. [Reativar]» + [×] (dispensa na sessão). Não aparece para quem nunca ativou, nem no estado C legítimo (`mestral.push.id` ausente, pós-F-05 — não há reparo a falhar), nem em `/conta`; não substitui nem empilha com os banners existentes (offline/limite/atualização) — entra depois deles na ordem de `Banners` (`Shells.jsx:151`).
**Regra do estado `denied` (REV24-10):** com `ativou === '1'` **e** `Notification.permission === 'denied'` (o usuário bloqueou o navegador depois de ter ativado), a faixa aparece no estado bloqueado — «Os avisos estão bloqueados neste navegador.» + **[Como desbloquear]** (expande a instrução do navegador), **sem [Reativar]**; some em [Entendi] (dispensa na sessão) ou some sozinha quando a permissão voltar a `granted`. Com `ativou !== '1'`, nada aparece mesmo em `denied`.

### O que NÃO é tela
- Nenhuma rota nova; nenhuma aba; nenhum modal; nenhum «testar notificação»; nenhuma tela de «canais» fora de `/conta`; nenhuma preferência de quiet hours (não existe no v1).

## 4 · Rotas, dados e contrato que esta UX pressupõe (para PU4/PU5)

### 4.1 Cliente → servidor (5 rotas `/api/push/*`, todas autenticadas, escopo do próprio usuário + o delta aditivo no `POST /api/auth/logout`)

| Método e rota | Corpo | Resposta | Uso na UI |
|---|---|---|---|
| `GET /api/push/status` | — | `200 { configurado: bool, vapidPublicKey: string\|null, prefs: { convites, vez, sessao } \| null, aparelhos: { total: number, itens: [{ id, criadoEm, ultimoUsoEm, revogado: bool }] } }` | Decide NP-01 (A–I); `vapidPublicKey` só quando `configurado`. **`prefs: null` = o usuário não tem linha em `notification_prefs` (nunca escolheu)** — REV24-01; `total` = assinaturas **ativas** (`revogado:false`); `itens` lista as ativas (`revogado:false`) **e** as revogadas ainda retidas (`revogado:true`, até a retenção de 7 dias) — REV24-04. **Nunca** devolve `endpoint`/`p256dh`/`auth` (são segredo de entrega); «este aparelho» é resolvido pelo `id` guardado localmente em `localStorage['mestral.push.id']` (ver §4.3): o cliente procura esse `id` em `itens` |
| `POST /api/push/subscriptions` | `{ endpoint, expirationTime, keys: { p256dh, auth } }` (estrito; `endpoint` https ≤ 2048; chaves base64url) | `201 { id }` (novo) / `200 { id }` (upsert do mesmo `endpoint`) | Ativar ou re-sincronizar; guarda o `id` local. **Não grava prefs** (a linha de `notification_prefs` nasce no `PUT /prefs`) |
| `DELETE /api/push/subscriptions/:id` | — | `204` (idempotente; `404` se não é do usuário — não usar 403 para não dar oráculo) | Desativar neste aparelho |
| `POST /api/push/subscriptions/revoke-others` | `{ keep: string\|null }` (`keep` = id desta assinatura, ou `null`) | `200 { revogadas: number }` | «Desativar nos outros aparelhos» (`keep: id` local) **ou** «Desativar em todos os aparelhos» (`keep: null`) |
| `PUT /api/push/prefs` | `{ convites: bool, vez: bool, sessao: bool }` (estrito, os 3 obrigatórios) | `200 { prefs: { convites, vez, sessao } }` | Mudar um tipo; ativar pelo cartão (`{true,true,true}`) ou pelo banner (só o tipo do momento) |
| `POST /api/auth/logout` (rota existente, delta) | corpo opcional `{ pushId?: string }` | `204` (sempre; corpo ausente/inválido = comportamento atual) | REV24-03: no logout da conta, o `pushId` local viaja no corpo; o servidor revoga essa assinatura **na mesma requisição, autenticado** (se o `pushId` for do usuário da sessão) antes de revogar a sessão |

**Erros:** `400 invalid_input`; `401 unauthorized` (→ fluxo global de sessão expirada, `ux\21` CM-05); `429 too_many_requests` + `Retry-After` (sensível: 120/min ou escrita: 300/min — decisão do PU4); `5xx`. `403` não deve existir nestas rotas (só o próprio usuário; id alheio → `404`).
**CSRF:** `Origin` igual ao `Host` nas escritas (padrão do contrato, `ADR-0011`).

### 4.2 Servidor → push service (despacho)

| Evento de origem | Tipo | Destinatários | Payload (`Notification` no SW) |
|---|---|---|---|
| convite aceito (`accept`/`join`) | `convites` | `invites.created_by` (se ainda membro e ≠ ator) | `{ tipo: 'convites', campanhaId, campanha: '<nome>', inviteId, nome: '<quem entrou>', url: '/c/{id}/campanha' }` — **`inviteId`** = `invites.id` do convite aceito (REV24-02; o `tag` é `convite-{inviteId}`) |
| `combat` (1º turno / `turn_advanced` / `turn_skipped` / `turn_retreated`) | `vez` | dono do personagem do combatente atual (≠ ator) | `{ tipo: 'vez', campanhaId, campanha, personagem, rodada, url: '/c/{id}/combate' }` |
| `session` `created` / `updated` | `sessao` | membros da campanha (≠ ator) | `{ tipo: 'sessao', campanhaId, campanha, titulo, data: 'DD/MM/AAAA', acao: 'created'\|'updated', sessionId, url: '/c/{id}/caderno/sessoes' }` |

O **texto final** (título/corpo) é montado **no servidor a partir do payload** (o SW só exibe o que recebe: `title`, `body`, `tag`, `icon`, `data`), ou no SW a partir de `data` — decisão do PU4/PU5; o que vale é a cópia de `03-copy-pt-br.md` §3 e os limites (título ≤ 60, corpo ≤ 120 caracteres; truncar com «…»).

### 4.3 Estado local do cliente (`localStorage`, por navegador)
| Chave | Conteúdo | Quando muda |
|---|---|---|
| `mestral.push.id` | id da assinatura **deste** aparelho (devolvido pelo `POST`) | ao ativar/re-sincronizar; apagada ao desativar, ao sair/excluir e quando `GET /status` devolve o `id` com `revogado:true` |
| `mestral.push.ativou` | `'1'` | primeira ativação bem-sucedida; permanece (nunca mais mostra banner); **apagada** ao sair/excluir e em `revogado:true` |
| `mestral.push.dispensado` | `'1'` | clique em [Agora não] no banner (nunca mais mostra banner neste aparelho, em nenhum momento); apagada ao sair/excluir; **mantida** em `revogado:true` |
| `mestral.push.visto.<momento>` | `'1'` (`visto.PM-1`, `visto.PM-2`, `visto.PM-3`) | gravada na **primeira exibição** do banner daquele momento (REV24-06): aquele momento não aparece de novo neste aparelho; apagada ao sair/excluir |
| `mestral.push.pendenteRemocao` | id (ou `'1'`) | `DELETE` falhou (offline) — reenviado ao voltar online (F-05); apagada ao sair/excluir |

**Não** se guarda permissão nem prefs em `localStorage` — o estado real é `Notification.permission` + `GET /api/push/status`.

## 5 · Deltas de código que o PU5 aplica (mapa; details em `09-handoff` §5)

| Arquivo | Delta |
|---|---|
| `app\web\sw\sw-template.js` | + listener `push` (mostra a notificação) e `notificationclick` (foca/abre `data.url`); **não tocar** em `install`/`activate`/`message`/`fetch` |
| `app\web\src\pwa.js` (ou novo `push.js`) | módulo de push: `suportado()`, `estadoPermissao()`, `ativar({ tipoDoMomento? })`, `desativarEste()`, `desativarOutros()`, `sincronizar()` no boot (só re-assina com `mestral.push.id` presente — R-PU1b-01; `id` local ausente = C → nada), `lerPrefs()`, `gravarPrefs()` |
| `app\web\src\screens\Conta.jsx` | + `<section className="conta-sec" aria-labelledby="conta-notif-t">` entre «Senha» (:109) e «Sair» (:111) — NP-01 nas 9 variantes |
| `app\web\src\screens\Campanha.jsx` (Convites) | + NP-02 `PM-1` após convite enviado com sucesso |
| `app\web\src\screens\Combate.jsx` | + NP-02 `PM-2` com combate ativo **e** personagem do jogador entre os combatentes (`Shells.jsx:95-100`) |
| `app\web\src\screens\Caderno.jsx` | + NP-02 `PM-3` em Sessões com sessão marcada |
| `app\web\src\components\Shells.jsx` (`Banners`) | + NP-05 (faixa «parou de receber»), só com `ativou==='1'` + falha de sincronização; e a variante bloqueada (`denied` + `ativou==='1'`, REV24-10) |
| `app\web\src\context\AuthContext.jsx` | ao sair: manda `pushId` no corpo do `POST /api/auth/logout` (o servidor revoga a assinatura na mesma requisição) e, **depois do `204`**, `getSubscription()?.unsubscribe()` + apaga `mestral.push.*` (F-13); excluir: mesmo cleanup local depois do 2xx; sessão expirada: **não** cancela |
| `app\web\src\screens\Ajuda.jsx` | (P1) 1 parágrafo «Notificações» em «Este dispositivo» apontando `/conta` |
| `app\web\src\screens\Legais.jsx` | texto de `08` §5 (Privacidade §1, §2, §4, §7) + `VIGENCIA` (DP-10) |

## 6 · Defaults e invariantes

- **Prefs (`notification_prefs`) — REV24-01:** linha ausente = **nenhum tipo ligado**; o banco **não** tem default `true` (colunas `DEFAULT 0`). `GET /api/push/status` devolve `prefs: null` quando o usuário não tem linha (nunca `{true,true,true}`). A linha nasce no primeiro `PUT /api/push/prefs` (ativar pelo cartão ou pelo banner). Despachante: **sem linha — ou com os três `false` — não envia nada.**
- **Ativar pelo cartão (NP-01):** `PUT /api/push/prefs { convites: true, vez: true, sessao: true }`.
- **Ativar pelo banner (`PM-1` `convites`, `PM-2` `vez`, `PM-3` `sessao`):** `PUT /api/push/prefs` com **só** o tipo do momento `true` e os outros `false` **quando `prefs === null`** (nunca teve prefs); se já tem prefs (`prefs !== null`, outro aparelho), mantém o que existe e liga o tipo do momento.
- **Invariante de consentimento específico (atomicidade):** `POST /subscriptions` ok + `PUT /prefs` falhou → a assinatura existe, mas `prefs` continua `null` → o usuário **não recebe nada** (nem os 3 tipos). O banner prometeu 1 tipo e só recebe quando o `PUT` concluir; a UI mostra B com `role="alert"` + [Tentar de novo] (repete só o `PUT`, F-01 3f). Nenhum caminho deixa assinatura + `{true,true,true}` sem o usuário ter pedido.
- **Invariante de privacidade:** nenhum payload de push carrega texto de mensagem, sussurro, nota, ficha ou token; só o mínimo do evento (nome da campanha, personagem, título/data da sessão, nome de quem entrou, ids internos do `data`).
- **Invariante de audiência:** o destinatário é sempre revalidado como membro ativo da campanha no momento do envio (`ws.js` já faz isso por socket; o despachante faz por destinatário).
- **Invariante de silêncio:** usuário online na campanha (`presenceSnapshot`) **não** recebe push.
