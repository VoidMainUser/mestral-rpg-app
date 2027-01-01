# 02 · Fluxos F-01…F-15, matriz de estados, regras de envio e erros

- **Card:** PU1 · **Data:** 2026-12-31 · **Base:** `01-onde-vive…`. **Evidência:** `[V]`/`[D]`/`[NV]` como no `00-index`.

## 0 · Regras que valem para todos os fluxos

- **R1 — Gesto obrigatório:** `Notification.requestPermission()` só é chamado a partir de um clique em **[Ativar notificações neste aparelho]** (NP-01) ou **[Ativar avisos]** (NP-02), na **mesma** tarefa do clique. Nunca em `useEffect`, nunca no boot, nunca no primeiro carregamento, nunca em rota pública.
- **R2 — Suporte antes de tudo:** `suportado()` = `window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window`. Em iOS, `suportado()` só é verdadeiro com `emModoApp()` (PWA instalado; `pwa.js:40-52`).
- **R3 — Servidor antes do prompt:** antes de pedir permissão, a UI já sabe que `configurado === true` e tem a `vapidPublicKey` (`GET /api/push/status`). Se não tem, não há botão (NP-01 G).
- **R4 — Estado real:** o estado do bloco NP-01 é derivado a cada abertura de `/conta` de: `suportado()` → `Notification.permission` → `GET /api/push/status` → `pushManager.getSubscription()` + `localStorage['mestral.push.id']`. Sem cache de estado.
- **R5 — Feedback num lugar só:** toda mudança bem-sucedida fala por `role="status"` (`.ms-alerta--info`-free: uma linha de texto, sem toast — `/conta` não usa toast para estados do cartão); todo erro fala por `role="alert"` (`.ms-alerta`, `AlertaAuth`). Depois do sucesso **o foco fica no controle acionado** (não pula para o `role="status"`).
- **R6 — Nada muda em erro:** falhou rede/`5xx`/`429` → o controle **volta** ao estado anterior; a mensagem diz «Nada mudou».
- **R7 — Sessão:** `401` em qualquer `/api/push/*` → não mostrar alerta próprio; o evento global de sessão do `AuthContext` leva para `/entrar?motivo=sessao&voltar=/conta` (`ux\21` CM-05).

## 1 · Fluxos

### F-01 · Ativar pelo cartão em `Sua conta` (NP-01 A → B)
| # | Ação | Resposta do app |
|---|---|---|
| 1 | Usuário abre `/conta` e rola até «Notificações» | NP-01 A: interruptor-mestre desligado, apoio, tipos desabilitados com nota |
| 2 | Clica em **[Ativar notificações neste aparelho]** (ou no próprio interruptor) | Botão entra em `aria-busy`; chama `Notification.requestPermission()` |
| 3a | Navegador concede (`granted`) | `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidPublicKey })` → `POST /api/push/subscriptions { endpoint, expirationTime, keys }` → guarda `mestral.push.id` e `mestral.push.ativou='1'` → `PUT /api/push/prefs { convites:true, vez:true, sessao:true }` → NP-01 B; `role="status"` «Avisos ativados neste aparelho.» Foco fica no interruptor |
| 3b | Navegador nega (`denied`) | NP-01 D; `role="alert"` «Os avisos estão bloqueados neste navegador.» + [Como desbloquear] (expande) |
| 3c | Usuário fecha o prompt sem escolher (`default` continua) | Nada muda; volta NP-01 A; uma linha `role="status"` «Nenhuma mudança. Você pode ativar quando quiser.» (sem culpa) |
| 3d | `subscribe()` lança erro (rede, chave VAPID inválida, SW ausente) | NP-01 A; `role="alert"` «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» + [Tentar de novo] |
| 3e | `POST` falha (rede/`5xx`/`429`) | Desfaz: `sub = await pushManager.getSubscription(); await sub.unsubscribe()` (não deixa assinatura órfã no navegador); erro como 3d (`429`: «Muitas tentativas. Aguarde {N} s e tente de novo.») |
| 3f | `POST` OK mas `PUT /prefs` falha | A assinatura existe; o estado mostra B com um aviso `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + [Tentar de novo] (repete só o `PUT`) |

### F-02 · Ativar pelo banner contextual (NP-02, `PM-1…PM-3`)
| # | Ação | Resposta |
|---|---|---|
| 1 | Momento acontece: `PM-1` convite enviado com sucesso (mestre, tela Convites); `PM-2` combate ativo (jogador, tela Combate); `PM-3` sessão marcada (jogador, tela Caderno → Sessões) | Se elegível (§NP-02), o banner aparece inline no topo do conteúdo. `role="region"`, sem foco, sem `aria-live` na aparição |
| 2 | Clica **[Ativar avisos]** | Igual a F-01 2–3, com **um** delta: `PUT /api/push/prefs` com **só o tipo do momento = true** (e os outros `false` se o usuário nunca teve prefs; se já tinha prefs, mantém e liga só o tipo do momento) |
| 3a | `granted` + `POST` + `PUT` OK | Banner some; `role="status"` «Avisos ativados neste aparelho.» (linha no lugar do banner). Foco vai para o próximo elemento foco-ável natural (o botão que o acionou saiu do DOM → foco no início do conteúdo da tela: `h1` do bloco com `tabIndex=-1` ou o primeiro controle seguinte — PU2 escolhe o alvo estável; nunca `body`) |
| 3b | `denied` | O banner **vira** o estado bloqueado inline: «Os avisos estão bloqueados neste navegador.» + [Como desbloquear] + [Entendi] (fecha o banner e grava `dispensado='1'`) |
| 3c | fecha o prompt sem escolher | Banner continua; nada muda |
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

### F-06 · Desativar nos outros aparelhos
| # | Ação | Resposta |
|---|---|---|
| 1 | `total > 1` → linha «Você também recebe avisos em {N-1} outro(s) aparelho(s).» + **[Desativar nos outros aparelhos]** | — |
| 2 | Clica | Sem confirmação (não é destrutivo de dados; reversível reativando em cada aparelho). Botão `aria-busy` → `POST /api/push/subscriptions/revoke-others { keep: localStorage['mestral.push.id'] \|\| null }` |
| 3 | `200 { revogadas: N }` | Linha some; `role="status"` «Avisos desativados nos outros aparelhos.» (N=0: «Não havia outros aparelhos com avisos.») |
| 4 | Erro | `role="alert"` «Não consegui desativar nos outros aparelhos. Nada mudou. Tente de novo.»; `429` com `Retry-After` |
| 5 | Este aparelho está desligado (`id` local ausente) e `total > 0` | O botão fica disponível com `keep: null` → desativa em **todos** (inclusive os que existem); o rótulo **não** muda (a linha diz «outro(s)»; se `id` local é nulo, o servidor revoga todas — aceitável e documentado) |

### F-07 · Mudar um tipo (opt-in/opt-out por tipo)
| # | Ação | Resposta |
|---|---|---|
| 1 | Liga/desliga «É sua vez», «Sessão marcada» ou «Convite aceito» | Controle `aria-busy`; `PUT /api/push/prefs { convites, vez, sessao }` com o objeto **completo** (estado local + o toggle) |
| 2 | `200` | Estado novo; `role="status"` curto: ««É sua vez» ligado.» / ««É sua vez» desligado.» (nome do tipo entre «») |
| 3 | Erro | Reverte o toggle; `role="alert"` «Não consegui salvar. Nada mudou. Tente de novo.»; `429` com espera |
| 4 | Dois toggles clicados em sequência rápida | Serializar (um `PUT` por vez; segundo clique fica desabilitado até o 1º terminar) — nunca sobrescrever com estado velho |
| 5 | `total === 0` (nenhum aparelho com avisos) | Toggles **desabilitados** + nota «Ative as notificações em um aparelho para escolher.» (as prefs preservadas são gravadas de novo ao ativar em F-01/F-02) |

### F-08 · Assinatura perdida / expirada (autodiagnóstico e re-sincronização)
| Situação detectada no boot (ou ao abrir `/conta`) | Ação silenciosa | Se falhar |
|---|---|---|
| `permission === 'granted'` **e** `ativou === '1'` **e** `pushManager.getSubscription()` → nula | `subscribe()` de novo → `POST /api/push/subscriptions` → atualiza `mestral.push.id` | NP-05 na campanha; em `/conta`, NP-01 A com linha «A permissão já está dada neste navegador…» (C) + `role="alert"` «Não consegui religar os avisos deste aparelho. Tente de novo.» |
| `permission === 'granted'` **e** `ativou === '1'` **e** assinatura local existe **e** `GET /api/push/status` não tem o `id` local (`aparelhos.itens`) **e** `aparelhos.total === 0` (o servidor limpou por 410/404) | Re-`POST` (upsert por endpoint) → novo `id` | idem acima |
| `permission === 'granted'` **e** `ativou === '1'` **e** assinatura local existe **e** `id` local ausente do status **e** `aparelhos.total > 0` (outro aparelho ativo → revogação deliberada em «Desativar nos outros») | Nada — **não** re-assina; em `/conta` o estado fica C (interruptor desligado) | — |
| `permission !== 'granted'` (usuário revogou no navegador) | Nada (não pedir de novo). `ativou` fica; em `/conta`, D mostra o caminho | — |
| `ativou !== '1'` (nunca ativou) | Nada — o app não assina sozinho | — |
| Servidor responde `410/404` no envio | **Servidor** apaga a assinatura (contrato PU4); o cliente só descobre no próximo boot → linha 2 acima re-sincroniza | — |
| `configurado: false` | Nada; NP-01 G; banners suprimidos | — |

> A re-sincronização roda **uma vez por boot** (depois do login), com timeout curto e sem toast, sem mexer em prefs. `ativou='1'` é a condição que separa «reparar o que o usuário já tinha» de «ativar sem consentimento».

### F-09 · Desbloqueou no navegador fora do app
| # | Ação | Resposta |
|---|---|---|
| 1 | O usuário seguiu a instrução da Política/«Como desbloquear» nas configurações do navegador e voltou | NP-01 D continua até ele tocar em algo (releitura ao ganhar foco: `visibilitychange` → relê `Notification.permission`; se virou `granted` → NP-01 C/A e mostra **[Ativar notificações neste aparelho]** ou já oferece ativar) |
| 2 | Clica **[Já desbloqueei, verificar]** | Relê `Notification.permission`: `granted` → `subscribe()` + `POST` + `PUT prefs` (os 3 `true` se nunca teve prefs) → NP-01 B, `role="status"` «Avisos ativados neste aparelho.»; `denied` → `role="alert"` «Ainda está bloqueado. No Chrome/Edge: cadeado → Notificações → Permitir; depois toque em «Já desbloqueei, verificar» de novo.»; `default` → `role="alert"` «O navegador ainda não deu permissão. Toque em «Ativar notificações neste aparelho».» |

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
| iOS Safari (ou qualquer navegador iOS) **fora** do PWA (`!emModoApp()`) | Variante **F** (frase + instrução de instalar + «Depois de instalar, abra o Mestral pelo ícone e ative aqui.») | não aparece |
| Desktop/Android sem `PushManager` ou sem `serviceWorker` | Variante **E** (1 frase) | não aparece |
| Contexto inseguro (`!isSecureContext`) | Variante **E** | não aparece |
| iOS **com** PWA instalado, versão sem Web Push (< 16.4) [!NV] | cai em **E** (a feature-detect decide; a copy não promete versão) | não aparece |

### F-12 · Indisponível no servidor (`configurado: false`, sem VAPID)
NP-01 **G**: «As notificações estão indisponíveis no momento.» — sem interruptor, sem botões, sem alerta. Banners suprimidos. Quem já tinha assinatura não recebe (o servidor nem envia); a assinatura fica no banco até o servidor voltar (não apagar por causa de `configurado: false`).

### F-13 · Sair da conta / excluir a conta / troca de usuário no mesmo navegador
| # | Ação | Resposta |
|---|---|---|
| 1 | **[Sair]** (em `/conta` ou Ajuda ou `/campanhas`) | Depois do `204` do logout: `pushManager.getSubscription()` → se existir: `unsubscribe()` local + `DELETE /api/push/subscriptions/{id}` best-effort (se falhar, o `unsubscribe` local já basta: a entrega vira 410 e o servidor limpa); limpar `mestral.push.id`; **manter** `dispensado`/`ativou`? Não: **apagar** `ativou` e `dispensado` (o próximo usuário do navegador começa limpo) |
| 2 | **Excluir a conta** (E1, `/conta/excluir`) | Mesmo procedimento local do item 1; no servidor, `push_subscriptions` e `notification_prefs` do usuário saem **em cascata** com a conta (FK `ON DELETE CASCADE`, PU4) |
| 3 | Sessão expirada (`401`/`4401`) | **Não** cancela a assinatura (a conta continua; o usuário só precisa entrar de novo). Se **outro** usuário entrar neste navegador, o `mestral.push.id` antigo não vale para ele: o boot de `/conta` compara `id` local com `aparelhos.itens` do usuário novo → não acha → não mostra «este aparelho ativo»; o `DELETE` pendente do usuário antigo já foi feito no logout |
| 4 | Logout offline (falha de rede no `POST /api/auth/logout`) | Nada muda (`ux\21` F-04: sai só depois do `204`) — logo, assinatura intacta; o usuário segue logado |

### F-14 · Vários aparelhos com o mesmo usuário
- Ativar em A e B → `aparelhos.total = 2`; prefs são da conta (mudar em A vale em B; B vê o novo estado ao abrir `/conta` ou recarregar).
- Desativar em A (interruptor) → `total = 1`; B segue recebendo; em A: NP-01 C.
- «Desativar nos outros aparelhos» em A → `total = 1` (sobra A); B para de receber. Em B, ao abrir `/conta`, `permission==='granted'` e `ativou==='1'`, mas o `id` local de B **não** está em `aparelhos.itens` e `aparelhos.total > 0` → **B não re-assina** (foi revogação deliberada de A): o bloco fica em C (interruptor desligado) e o boot de F-08 não mexe em nada. **Regra única (vale para F-08):** o cliente só re-assina sozinho quando `permission==='granted'` **e** `ativou==='1'` **e** (`total === 0` **ou** a assinatura local sumiu); nunca quando `total > 0` e o `id` local apenas deixou de estar no status.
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

**Texto de estado deste aparelho** (linha abaixo do interruptor): A «Avisos desligados neste aparelho.» · B «Avisos ativos neste aparelho.» · C «A permissão já está dada neste navegador. Ligue para voltar a receber.» · D «Os avisos estão bloqueados neste navegador.».

## 3 · Regras de envio no servidor (contrato que a UX exige do PU4)

1. **Gatilho:** só nos 3 eventos do catálogo (`01` §2) — o despacho é *fire-and-forget* depois do commit da transação; falha de push **nunca** reverte a ação do usuário (convite aceito, turno avançado, sessão salva).
2. **Desligado sem VAPID:** se `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY` ausentes → nada é enviado, `GET /api/push/status` devolve `configurado: false`, nada quebra (§F-12).
3. **Destinatários:** membros ativos da campanha; **≠ ator**; **≠ online na campanha** (`presenceSnapshot`, `ws.js:208-221`); com ≥1 assinatura não revogada; com o tipo ligado nas prefs.
4. **Dedupe/coalescência:** `vez` — não reenviar para a mesma dupla (combate, rodada, combatente) dentro de 30 s; `sessao` — um envio por evento (`created`/`updated`), nunca para `deleted`; `convites` — um por aceite.
5. **Limites:** no máximo 1 push por assinatura por evento; teto por usuário (ex.: 20/min — decisão do PU4) para não virar vetor de spam por ações repetidas do mestre; nunca retry infinito.
6. **Limpeza:** resposta `404` ou `410` do push service → **apagar** a assinatura (imediatamente); `429`/`5xx` do push service → descartar aquele envio (sem retry; registrar contagem); erro de rede → idem.
7. **Privacidade:** nunca logar `endpoint` inteiro, `p256dh`/`auth` nem chaves VAPID (logar `id` da assinatura e o prefixo do host do endpoint, no máximo); payload sem conteúdo privado (§`01` §6).
8. **Sem presença por aparelho:** o `presenceSnapshot` é por campanha (não por aparelho) — a supressão vale para todos os aparelhos do usuário online naquela campanha (decisão aceita; `DP-02`).
9. **Falha silenciosa para o usuário:** o envio nunca gera erro visível na tela de quem causou o evento (o mestre salva a sessão; o aviso aos jogadores é best-effort).
10. **Cron/lembrete:** não existe no v1 (DP-02).

## 4 · O que esta seção exclui
- Fila/outbox para push no cliente (não há escrita a enfileirar; `outbox.js` é para o feed).
- Retry de envio para falha de rede (não há; o próximo evento é a nova chance).
- Notificações de sistema para eventos de conta (senha alterada, login em outro aparelho) — outra feature (SES1/e-mail), fora do PU1.
