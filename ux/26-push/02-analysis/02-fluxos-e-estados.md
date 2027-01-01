# 02 · Fluxos F-01…F-15, matriz de estados, regras de envio e erros

- **Card:** PU1 · **Data:** 2026-12-31 · **Base:** `01-onde-vive…`. **Evidência:** `[V]`/`[D]`/`[NV]` como no `00-index`.

## 0 · Regras que valem para todos os fluxos

- **R1 — Gesto obrigatório:** `Notification.requestPermission()` só é chamado a partir de um clique no interruptor-mestre «Receber notificações neste aparelho» (NP-01, estado A — o único controle) ou em **[Ativar avisos]** (NP-02), na **mesma** tarefa do clique. Nunca em `useEffect`, nunca no boot, nunca no primeiro carregamento, nunca em rota pública.
- **R2 — Suporte antes de tudo:** `suportado()` = `window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window`. Em iOS — **incluindo iPad com UA de computador** (`navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1` → tratar como iOS, REV24-15) — `suportado()` só é verdadeiro com `emModoApp()` (PWA instalado; `pwa.js:40-52`). `!isSecureContext` → variante **E** com o texto curto de F-11 («Neste navegador não dá para receber avisos do Mestral.»).
- **R3 — Servidor antes do prompt:** antes de pedir permissão, a UI já sabe que `configurado === true` e tem a `vapidPublicKey` (`GET /api/push/status`). Se não tem, não há botão (NP-01 G).
- **R4 — Estado real:** o estado do bloco NP-01 é derivado a cada abertura de `/conta` de: `suportado()` → `Notification.permission` → `GET /api/push/status` → `pushManager.getSubscription()` + `localStorage['mestral.push.id']`. Sem cache de estado.
- **R5 — Feedback num lugar só:** toda mudança bem-sucedida fala pela **região de feedback** `role="status"` — **uma por bloco**, separada da linha de estado persistente (que é `aria-describedby` do interruptor e **não** é live; estrutura em `04` §4, REV24-08): uma linha de texto, sem toast (`/conta` não usa toast para estados do cartão); a mensagem transitória esvazia depois de ~8 s ou quando a próxima ação começa. Todo erro fala por `role="alert"` (`.ms-alerta`, `AlertaAuth`). Depois do sucesso **o foco fica no controle acionado** (não pula para o `role="status"`).
- **R6 — Nada muda em erro:** falhou rede/`5xx`/`429` → o controle **volta** ao estado anterior; a mensagem diz «Nada mudou».
- **R7 — Sessão:** `401` em qualquer `/api/push/*` → não mostrar alerta próprio; o evento global de sessão do `AuthContext` leva para `/entrar?motivo=sessao&voltar=/conta` (`ux\21` CM-05).

## 1 · Fluxos

### F-01 · Ativar pelo cartão em `Sua conta` (NP-01 A → B)
| # | Ação | Resposta do app |
|---|---|---|
| 1 | Usuário abre `/conta` e rola até «Notificações» | NP-01 A: interruptor-mestre desligado, apoio, tipos desabilitados com nota (com `total === 0`; com `total > 0` outro aparelho recebe e os 3 tipos ficam habilitados — PU-28) |
| 2 | Aciona o interruptor-mestre «Receber notificações neste aparelho» (o **único** controle do estado A — não há botão extra) | Controle entra em `aria-busy`; chama `Notification.requestPermission()` |
| 3a | Navegador concede (`granted`) | `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidPublicKey })` → `POST /api/push/subscriptions { endpoint, expirationTime, keys }` → guarda `mestral.push.id` e `mestral.push.ativou='1'` → `PUT /api/push/prefs { convites:true, vez:true, sessao:true }` → NP-01 B; região de feedback `role="status"` «Avisos ativados neste aparelho.» Foco fica no interruptor |
| 3b | Navegador nega (`denied`) | NP-01 D; `role="alert"` «Os avisos estão bloqueados neste navegador.» + [Como desbloquear] (expande) |
| 3c | Usuário fecha o prompt sem escolher (`default` continua) | Nada muda; volta NP-01 A; uma linha `role="status"` «Nenhuma mudança. Você pode ativar quando quiser.» (sem culpa) |
| 3d | `subscribe()` lança erro (rede, chave VAPID inválida, SW ausente) | NP-01 A; `role="alert"` «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» + [Tentar de novo] |
| 3e | `POST` falha (rede/`5xx`/`429`) | Desfaz: `sub = await pushManager.getSubscription(); await sub.unsubscribe()` (não deixa assinatura órfã no navegador); erro como 3d (`429`: «Muitas tentativas. Aguarde {N} s e tente de novo.») |
| 3f | `POST` OK mas `PUT /prefs` falha | A assinatura existe, mas `prefs` continua **`null`** (nenhum tipo ligado → o usuário **não recebe nada**, nem os 3 tipos — consentimento específico preservado; REV24-01). O estado mostra B (este aparelho ativo) com o alerta `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + [Tentar de novo] (repete só o `PUT`, com a seleção pretendida pelo caminho: os 3 `true` no cartão); os 3 interruptores de tipo ficam desabilitados até o `PUT` resolver |

### F-02 · Ativar pelo banner contextual (NP-02, `PM-1…PM-3`)
| # | Ação | Resposta |
|---|---|---|
| 1 | Momento acontece: `PM-1` convite enviado com sucesso (mestre, tela Convites); `PM-2` combate ativo **com personagem do jogador entre os combatentes** (jogador, tela Combate — mesma regra do badge `Shells.jsx:95-100`; sem personagem na luta, não aparece); `PM-3` sessão marcada (jogador, tela Caderno → Sessões) | Se elegível (§NP-02 — inclui `visto.<momento> !== '1'`), o banner aparece inline no topo do conteúdo e grava `mestral.push.visto.<momento>='1'` na primeira exibição. `role="region"`, sem foco, sem `aria-live` na aparição |
| 2 | Clica **[Ativar avisos]** | Igual a F-01 2–3, com **um** delta: `PUT /api/push/prefs` com **só o tipo do momento = true**: quando `prefs === null` (nunca teve prefs) manda os outros dois `false`; quando `prefs !== null` (já escolheu em outro aparelho) mantém as existentes e liga só o tipo do momento |
| 3a | `granted` + `POST` + `PUT` OK | Banner some; região de feedback `role="status"` «Avisos ativados neste aparelho.» (linha no lugar do banner). Foco vai para o próximo elemento foco-ável natural (o botão que o acionou saiu do DOM → foco no início do conteúdo da tela: `h1` do bloco com `tabIndex=-1` ou o primeiro controle seguinte — PU2 escolhe o alvo estável; nunca `body`) |
| 3b | `denied` | O banner **vira** o estado bloqueado inline: «Os avisos estão bloqueados neste navegador.» + [Como desbloquear] + [Entendi] (fecha o banner e grava `dispensado='1'`) |
| 3c | fecha o prompt sem escolher | Banner continua **nesta visita**; nada muda. A primeira exibição já gravou `mestral.push.visto.<momento>='1'`: recarregar a tela do mesmo momento (ou voltar a ele depois) **não** reexibe aquele banner |
| 3d | falha | Igual F-01 3d–3f; o banner continua com o erro `role="alert"` logo abaixo |
| 4 | Clica **[Agora não]** | Banner some; `dispensado='1'`; nada mais acontece (nunca reabre neste aparelho) |
| 5 | Clica **[Como desbloquear]** (estado 3b) | Expande inline a instrução do navegador detectado; aparece **[Já desbloqueei, verificar]** → mesma lógica de F-09 |

### F-03 · Permissão negada no prompt (vindo de F-01 ou F-02)
Ver F-01 3b / F-02 3b. Depois: NP-01 D (ou banner bloqueado) com a instrução **do navegador detectado** (`03-copy-pt-br.md` §5) e o botão **[Já desbloqueei, verificar]** depois de expandir. A partir daqui, os banners **nunca mais** aparecem (`permission === 'denied'` reprova a elegibilidade) e o interruptor fica desabilitado.

### F-04 · Já bloqueado antes de abrir `/conta`
`Notification.permission === 'denied'` na carga → NP-01 D direto (sem passar por A). Se o servidor ainda tiver assinatura deste aparelho (usuário bloqueou depois de ativar), o bloco **não** pode mostrar «ativo»; mostra D + (se `total > 1`) a linha «outros aparelhos». A assinatura antiga deste aparelho segue até o servidor receber 410 (limpeza) — a UI não promete que ela sumiu.

### F-05 · Desativar neste aparelho (NP-01 B → C)
| # | Ação | Resposta |
|---|---|---|
| 1 | Desliga o interruptor «Receber notificações neste aparelho» | `aria-busy` no controle |
| 2 | Online: `const sub = await pushManager.getSubscription(); await sub?.unsubscribe()` → `DELETE /api/push/subscriptions/{id}` | `mestral.push.id` apagado; `mestral.push.ativou` **permanece** `'1'` (já ativou → banner não volta); NP-01 C; `role="status"` «Avisos desativados neste aparelho.» |
| 3 | Offline / `DELETE` falha | A assinatura local **já foi cancelada** (para de receber de fato) → `mestral.push.pendenteRemocao = id`; NP-01 C; `role="status"` «Avisos desativados neste aparelho. O servidor será avisado quando a conexão voltar.»; ao voltar `online` (ou no próximo boot) tenta o `DELETE` de novo; se `204`/`404` → limpa a pendência (sem mensagem) |
| 4 | `DELETE` responde `401` | Sessão expirada → fluxo global; a remoção local já aconteceu e fica (pendência fica para depois do login, se o mesmo usuário voltar) |
| 5 | Desligar com `permission === 'granted'` e sem assinatura | Só desabilita (não há o que cancelar); idempotente |

> Desligar **não** mexe nas prefs (os tipos continuam como estavam para os outros aparelhos).
>
> **Boot depois de desligar (R-PU1b-01):** ao fim de F-05 o aparelho fica em C com `mestral.push.id` **ausente** e `ativou` ainda `'1'`. O reparo do boot (F-08) exige `mestral.push.id` **presente** — então o próximo boot **não** re-assina em silêncio (0 chamadas a `subscribe`/`POST`; PU-59 d). Comportamento irmão em F-14 (revogado por outro aparelho) e no logout.

### F-06 · Desativar nos outros aparelhos
| # | Ação | Resposta |
|---|---|---|
| 1 | **Com este aparelho ativo** (`id` local em `aparelhos.itens` com `revogado:false`) e `total > 1` → linha «Você também recebe avisos em {N-1} outro(s) aparelho(s).» + **[Desativar nos outros aparelhos]**. **Sem este aparelho ativo** (`id` local ausente ou revogado) e `total > 0` → «Você recebe avisos em {N} aparelho(s).» (N = `total`) + **[Desativar em todos os aparelhos]** (REV24-07) | — |
| 2 | Clica | Sem confirmação (não é destrutivo de dados; reversível reativando em cada aparelho). Botão `aria-busy` → `POST /api/push/subscriptions/revoke-others { keep: localStorage['mestral.push.id'] \|\| null }` (`keep:null` no caso «todos») |
| 3 | `200 { revogadas: N }` | Linha some; região de feedback `role="status"`: «Avisos desativados nos outros aparelhos.» (`keep` com id) ou «Avisos desativados em todos os aparelhos.» (`keep:null`); N=0: «Não havia outros aparelhos com avisos.» |
| 4 | Erro | `role="alert"` «Não consegui desativar nos outros aparelhos. Nada mudou. Tente de novo.»; `429` com `Retry-After` |
| 5 | Este aparelho está desligado (`id` local ausente ou revogado) e `total > 0` | Ação disponível com `keep: null` → desativa em **todos**; a linha e o rótulo mudam para «Você recebe avisos em {N} aparelho(s).» + **[Desativar em todos os aparelhos]** — não promete manter este aparelho (que já está desligado) |

### F-07 · Mudar um tipo (opt-in/opt-out por tipo)
| # | Ação | Resposta |
|---|---|---|
| 1 | Liga/desliga «É sua vez», «Sessão marcada» ou «Convite aceito» | Controle `aria-busy`; `PUT /api/push/prefs { convites, vez, sessao }` com o objeto **completo** (estado local + o toggle) |
| 2 | `200` | Estado novo; `role="status"` curto: ««É sua vez» ligado.» / ««É sua vez» desligado.» (nome do tipo entre «») |
| 3 | Erro | Reverte o toggle; `role="alert"` «Não consegui salvar. Nada mudou. Tente de novo.»; `429` com espera |
| 4 | Dois toggles clicados em sequência rápida | Serializar (um `PUT` por vez; segundo clique fica desabilitado até o 1º terminar) — nunca sobrescrever com estado velho |
| 5 | `total === 0` (nenhum aparelho com avisos) | Toggles **desabilitados** + nota «Ative as notificações em um aparelho para escolher.» (as prefs existentes são preservadas; ao ativar em F-01/F-02 a linha é gravada conforme `01` §6) |

### F-08 · Assinatura perdida / expirada (autodiagnóstico e re-sincronização)
| Situação detectada no boot (ou ao abrir `/conta`) | Ação silenciosa | Se falhar |
|---|---|---|
| `permission === 'granted'` **e** `ativou === '1'` **e** `mestral.push.id` **presente** (estado B) **e** `pushManager.getSubscription()` → nula | `subscribe()` de novo → `POST /api/push/subscriptions` → atualiza `mestral.push.id` (sem prompt; nunca chama `requestPermission`) | NP-05 na campanha; em `/conta`, NP-01 C com a linha «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.» + `role="alert"` «Não consegui religar os avisos deste aparelho. Tente de novo.» |
| `permission === 'granted'` **e** `ativou === '1'` **e** `mestral.push.id` **presente** (estado B) **e** assinatura local existe **e** o `id` local **não** está em `aparelhos.itens` (nem com `revogado:true`) — o servidor limpou por 410/404 | Re-`POST` (upsert por endpoint) → novo `id` — **vale com `total === 0` e com `total > 0`** (REV24-04) | idem acima |
| `permission === 'granted'` **e** `ativou === '1'` **e** o `id` local está em `aparelhos.itens` **com `revogado: true`** (revogação deliberada: «Desativar nos outros aparelhos» em outro aparelho) | **Nada de re-assinar** (**precedência** sobre o reparo, mesmo com `getSubscription()` nula): `getSubscription()?.unsubscribe()` local → apaga `mestral.push.id` e `mestral.push.ativou` (mantém `dispensado`); em `/conta` o estado fica C (interruptor desligado); sem faixa | — |
| `permission === 'granted'` **e** `ativou === '1'` **e** `mestral.push.id` **ausente** (estado C legítimo — pós-F-05, pós-F-14 ou pós-logout) | **Nada** — o app **não** assina sozinho: 0 chamadas a `subscribe`/`POST`; o estado segue C (R-PU1b-01) | — |
| `permission !== 'granted'` (usuário revogou no navegador) | Nada (não pedir de novo). `ativou` fica; em `/conta`, D mostra o caminho. **Com `ativou === '1'` e `permission === 'denied'`:** a faixa NP-05 aparece no estado bloqueado — «Os avisos estão bloqueados neste navegador.» + **[Como desbloquear]** (sem **[Reativar]**) — em qualquer `/c/:id/*` (REV24-10) | — |
| `ativou !== '1'` (nunca ativou) | Nada — o app não assina sozinho e não faz `subscribe`/`POST` | — |
| Servidor responde `410/404` no envio | **Servidor** apaga a assinatura (contrato PU4); o cliente vê no `GET /status` que o `id` local (presente) **não está** em `itens` → linha 2 re-sincroniza no próximo boot | — |
| `configurado: false` | Nada; NP-01 G; banners suprimidos | — |

> A re-sincronização roda **uma vez por boot** (depois do login), com timeout curto e sem toast, sem mexer em prefs. **Condição de reparo (R-PU1b-01; regra única REV24-04, corrigida):** o reparo só existe com **`mestral.push.id` presente** no `localStorage` (estado B) e `permission==='granted'` + `ativou==='1'`. Em ordem: (i) o `id` local está em `aparelhos.itens` com `revogado:true` → `unsubscribe()` local, apaga `id`/`ativou` (mantém `dispensado`), fica em C, **não** re-assina (precedência); (ii) `getSubscription()` nula **ou** o `id` local ausente de `itens` (nem como revogado; ex. 410/404) → `subscribe()` (se nula) + `POST` → grava o novo `id` em silêncio — vale com `total===0` ou `total>0`; (iii) `id` local em `itens` com `revogado:false` e assinatura local presente → nada (saudável). **`mestral.push.id` ausente = estado C legítimo (pós-F-05, pós-F-14, pós-logout) → nada**: 0 chamadas a `subscribe`/`POST` — o app não assina sozinho. `ativou='1'` continua sendo a condição que separa «reparar o que o usuário já tinha» de «ativar sem consentimento»; com `ativou !== '1'` nunca há `subscribe` (PU-59). Limite conhecido (registrado): a linha revogada é retida por até 7 dias (`08` §3); um aparelho que só volte a abrir o app **depois** da purga — com `mestral.push.id` ainda presente e `ativou='1'` — vê o `id` ausente de `itens` e se re-assina uma vez (caso (ii)) — aceito e documentado em `05` (R5).

### F-09 · Desbloqueou no navegador fora do app
| # | Ação | Resposta |
|---|---|---|
| 1 | O usuário seguiu a instrução da Política/«Como desbloquear» nas configurações do navegador e voltou | NP-01 D continua até ele tocar em algo (releitura ao ganhar foco: `visibilitychange` com `document.visibilityState==='visible'` → relê `Notification.permission`; se virou `granted` → troca para C/A **sem recarregar** — mostra o interruptor acionável e os tipos habilitados; nunca chama `requestPermission` nesse evento) |
| 2 | Clica **[Já desbloqueei, verificar]** | Relê `Notification.permission`: `granted` → `subscribe()` + `POST` + `PUT prefs` (os 3 `true` se `prefs === null`) → NP-01 B, região de feedback `role="status"` «Avisos ativados neste aparelho.»; `denied` → `role="alert"` «Ainda está bloqueado. No Chrome/Edge: cadeado → Notificações → Permitir; depois toque em «Já desbloqueei, verificar» de novo.»; `default` → `role="alert"` «O navegador ainda não liberou os avisos. Ligue «Receber notificações neste aparelho» e confirme quando o navegador perguntar.» |

### F-10 · Receber e tocar a notificação (SW + app)
| # | Ação | Resposta |
|---|---|---|
| 1 | Servidor envia pelo push service; o navegador acorda o SW | `push` → `event.waitUntil(self.registration.showNotification(title, { body, icon, tag, data: { url, tipo, campanhaId }, renotify: false, requireInteraction: false }))` |
| 2 | Usuário toca | `notificationclick` → `event.notification.close()` → procura cliente aberto (`clients.matchAll({ type: 'window', includeUncontrolled: true })`); se achar, `client.focus()` + navega (`postMessage` ou `client.navigate(url)`); senão `clients.openWindow(url)` |
| 3 | App deslogado/sessão vencida | A rota protegida cai em `/entrar?motivo=sessao&voltar=<url>` (fluxo global, `ux\21` CM-05); depois do login volta **exatamente** à rota da notificação |
| 4 | Mesa onde não é mais membro | Tela de erro existente (`404 campaign_not_found`) — sem estado especial do push |
| 5 | App já na rota | Só foco; nada recarrega (não interrompe edição de ficha/composer) |
| 6 | Duas notificações do mesmo `tag` (`vez-{cid}`, `sessao-{cid}-{sid}`) | A mais recente **substitui** a anterior no SO (um aviso por vez) |

### F-11 · Não suportado
| Caso | NP-01 | Banner contextual |
|---|---|---|
| iOS Safari (ou qualquer navegador iOS) **fora** do PWA (`!emModoApp()`) — **inclui iPad com UA de computador** (`navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1`) | Variante **F** (frase + instrução de instalar + «Depois de instalar, abra o Mestral pelo ícone e ative aqui.») | não aparece |
| Desktop/Android sem `PushManager` ou sem `serviceWorker` | Variante **E** (1 frase) | não aparece |
| Contexto inseguro (`!isSecureContext`) | Variante **E** com o texto curto: «Neste navegador não dá para receber avisos do Mestral.» | não aparece |
| iOS **com** PWA instalado, versão sem Web Push (< 16.4) [!NV] | cai em **E** (a feature-detect decide; a copy não promete versão) | não aparece |

### F-12 · Indisponível no servidor (`configurado: false`, sem VAPID)
NP-01 **G**: «As notificações estão indisponíveis no momento.» — sem interruptor, sem botões, sem alerta. Banners suprimidos. Quem já tinha assinatura não recebe (o servidor nem envia); a assinatura fica no banco até o servidor voltar (não apagar por causa de `configurado: false`).

### F-13 · Sair da conta / excluir a conta / troca de usuário no mesmo navegador
| # | Ação | Resposta |
|---|---|---|
| 1 | **[Sair]** (em `/conta` ou Ajuda ou `/campanhas`) | **Ordem (REV24-03):** (a) o handler lê `pushId = localStorage['mestral.push.id'] \|\| null`; (b) `POST /api/auth/logout` com corpo `{ pushId }` — o servidor, ainda na mesma requisição autenticada, marca `revoked_at` na assinatura desse `pushId` (se for do usuário da sessão) e revoga a sessão → `204`; (c) **depois do `204`**: `sub = await getSubscription(); await sub?.unsubscribe()` (best-effort) e apaga `mestral.push.id`, `.ativou`, `.dispensado`, `.visto.PM-1`, `.visto.PM-2`, `.visto.PM-3` e `.pendenteRemocao` (o próximo usuário do navegador começa limpo); (d) segue o logout normal de `ux\21` F-04. Nenhum `DELETE` sai depois do `204` (o cookie já morreu) |
| 2 | **Excluir a conta** (E1, `/conta/excluir`) | Depois do 2xx da exclusão: mesmo cleanup local do item 1(c) (`unsubscribe()` + apagar as chaves `mestral.push.*`); no servidor, `push_subscriptions` e `notification_prefs` do usuário saem **em cascata** com a conta (FK `ON DELETE CASCADE`, PU4) |
| 3 | Sessão expirada (`401`/`4401`) | **Não** cancela a assinatura (a conta continua; o usuário só precisa entrar de novo). Se **outro** usuário entrar neste navegador, o `mestral.push.id` antigo não vale para ele: o boot de `/conta` compara `id` local com `aparelhos.itens` do usuário novo → não acha → não mostra «este aparelho ativo»; as chaves locais são substituídas no primeiro uso do novo usuário |
| 4 | Logout offline (falha de rede no `POST /api/auth/logout`) | Nada muda (`ux\21` F-04: sai só depois do `204`) — o `POST` falhou, logo a assinatura e as chaves locais ficam intactas; o usuário segue logado |

### F-14 · Vários aparelhos com o mesmo usuário
- Ativar em A e B → `aparelhos.total = 2`; prefs são da conta (mudar em A vale em B; B vê o novo estado ao abrir `/conta` ou recarregar).
- Desativar em A (interruptor) → `total = 1`; B segue recebendo; em A: NP-01 C.
- «Desativar nos outros aparelhos» em A → `total = 1` (sobra A); B para de receber e a linha de B fica com `revoked_at` — **aparece em `aparelhos.itens` com `revogado:true`** até a retenção de 7 dias. Em B, no boot: o `id` local está em `itens` com `revogado:true` → **B não re-assina**: `getSubscription()?.unsubscribe()` local, apaga `mestral.push.id` e `mestral.push.ativou` (mantém `dispensado`), bloco em C (interruptor desligado), nenhuma faixa. **Regra única (vale para F-08; R-PU1b-01):** com `id` local **presente** em `aparelhos.itens` com `revogado:true` → não re-assina (limpa e fica em C); com `id` local **presente** e **ausente** de `itens` (nem como revogado) + `permission==='granted'` + `ativou==='1'` → re-`POST` (upsert) em silêncio, qualquer que seja o `total`; com `mestral.push.id` **ausente** no `localStorage` (estado C — o próprio aparelho desligou em F-05, ou B já limpou em `revogado:true`, ou houve logout) → **nada** (0 chamadas a `subscribe`/`POST`). Limite conhecido: se B só voltar a abrir o app depois da purga da linha revogada (7 dias), ainda com `mestral.push.id` presente e `ativou='1'`, o `id` está ausente de `itens` e B se re-assina uma vez (registrado em `05` R5).
- Mesmo aparelho com 2 navegadores → 2 assinaturas distintas (2 `id`s).

### F-15 · Erros de rede, offline e `429` no bloco NP-01
| Onde | Situação | O que aparece |
|---|---|---|
| Carga do bloco | offline | NP-01 I: «Sem conexão» — «Abrir as notificações precisa de conexão.» + [Tentar de novo] (o resto de `/conta` segue como está: a página já tem seus estados de carga/erro próprios) |
| Carga do bloco | `5xx` | «Não consegui abrir suas notificações.» + [Tentar de novo] |
| Carga do bloco | `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» + botão desabilitado durante {N} s |
| Interruptor / tipo | offline | «Isto precisa de conexão. Nada mudou.» |
| Interruptor / tipo | `5xx` | «Não consegui salvar agora. Nada mudou. Tente de novo.» |
| Qualquer ação | `401` | Fluxo global de sessão expirada (R7) — o componente **não** mostra alerta próprio |
| Desativar este aparelho | offline | **funciona** localmente (F-05 item 3) |
| Excluir/navegar para fora | — | Nada do push bloqueia a tela; os fluxos de `/conta` (Sair, Excluir) não dependem de `/api/push/*` |

## 2 · Matriz de estados (modelo decisório)

**Eixos:** `S` = suporte (`ok` | `ios-sem-pwa` | `sem-suporte`) · `P` = `Notification.permission` (`default` | `granted` | `denied`) · `C` = `configurado` (`true` | `false`) · `A` = assinatura deste aparelho (`sim` | `nao`) · `T` = `aparelhos.total` (0 | 1 | >1).

| S | P | C | A | T | NP-01 | Interruptor | Tipos |
|---|---|---|---|---|---|---|---|
| ios-sem-pwa / sem-suporte | — | — | — | — | F / E | ausente | ausentes |
| ok | — | false | — | — | G | ausente (desabilitado) | ausente |
| ok | denied | true | — | — | D | desabilitado, `aria-checked=false` | desabilitados; via D não se edita (o usuário não está recebendo) |
| ok | default | true | não | 0 | A | ligado=false, clicável | desabilitados + nota |
| ok | default | true | não | >0 | A | ligado=false, clicável | habilitados (outro aparelho recebe) |
| ok | granted | true | não | 0 | C | ligado=false, clicável | desabilitados + nota |
| ok | granted | true | não | >0 | C | ligado=false, clicável | habilitados |
| ok | granted | true | sim | 1 | B | ligado=true | habilitados |
| ok | granted | true | sim | >1 | B + linha «outros aparelhos» | ligado=true | habilitados |
| (carga) | — | — | — | — | H / I | — | — |

**Tipos (interruptores de «O que você recebe»):** habilitados ⇔ `total > 0` (outro aparelho recebe) — vale em A e em C; com `total === 0` ficam desabilitados + nota (PU-28). Em B: habilitados quando `prefs !== null`; com `prefs: null` (o `PUT` falhou em F-01 3f) ficam desabilitados + alerta (PU-23). Em D: desabilitados.

**Texto de estado deste aparelho** (linha persistente abaixo do interruptor — **sem** `role="status"`, é o `aria-describedby` do interruptor; o feedback transitório vive na região `role="status"` separada, `04` §4): A «Avisos desligados neste aparelho.» · B «Avisos ativos neste aparelho.» · C «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.» · D «Os avisos estão bloqueados neste navegador.».

## 3 · Regras de envio no servidor (contrato que a UX exige do PU4)

1. **Gatilho:** só nos 3 eventos do catálogo (`01` §2) — o despacho é *fire-and-forget* depois do commit da transação; falha de push **nunca** reverte a ação do usuário (convite aceito, turno avançado, sessão salva).
2. **Desligado sem VAPID:** se `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY` ausentes → nada é enviado, `GET /api/push/status` devolve `configurado: false`, nada quebra (§F-12).
3. **Destinatários:** membros ativos da campanha; **≠ ator**; **≠ online na campanha** (`presenceSnapshot`, `ws.js:208-221`); com ≥1 assinatura não revogada; com o tipo ligado nas prefs — **sem linha em `notification_prefs` = nenhum tipo ligado → não envia** (nunca aplica defaults `true`, REV24-01).
4. **Dedupe/coalescência:** `vez` — não reenviar para a mesma dupla (combate, rodada, combatente) dentro de 30 s; `sessao` — um envio por evento (`created`/`updated`), nunca para `deleted`; `convites` — um por aceite.
5. **Limites:** no máximo 1 push por assinatura por evento; teto por usuário (ex.: 20/min — decisão do PU4) para não virar vetor de spam por ações repetidas do mestre; nunca retry infinito.
6. **Limpeza:** resposta `404` ou `410` do push service → **apagar** a assinatura (imediatamente; deixa de aparecer em `itens` → o cliente re-`POST` no próximo boot — só com `mestral.push.id` presente, PU-58/59); «Desativar nos outros»/`DELETE` → **marcar `revoked_at`** e **manter a linha** até a retenção (7 dias; `08` §3) para o outro aparelho poder ler `revogado:true` em `GET /status`; `429`/`5xx` do push service → descartar aquele envio (sem retry; registrar contagem); erro de rede → idem.
7. **Privacidade:** nunca logar `endpoint` inteiro, `p256dh`/`auth` nem chaves VAPID (logar `id` da assinatura e o prefixo do host do endpoint, no máximo); payload sem conteúdo privado (§`01` §6).
8. **Sem presença por aparelho:** o `presenceSnapshot` é por campanha (não por aparelho) — a supressão vale para todos os aparelhos do usuário online naquela campanha (decisão aceita; `DP-02`).
9. **Falha silenciosa para o usuário:** o envio nunca gera erro visível na tela de quem causou o evento (o mestre salva a sessão; o aviso aos jogadores é best-effort).
10. **Cron/lembrete:** não existe no v1 (DP-02).

## 4 · O que esta seção exclui
- Fila/outbox para push no cliente (não há escrita a enfileirar; `outbox.js` é para o feed).
- Retry de envio para falha de rede (não há; o próximo evento é a nova chance).
- Notificações de sistema para eventos de conta (senha alterada, login em outro aparelho) — outra feature (SES1/e-mail), fora do PU1.
