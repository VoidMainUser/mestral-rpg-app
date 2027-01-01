# 06 · Critérios de aceite UX — PU-01…PU-56 (testáveis, P0/P1)

- **Card:** PU1 · **Data:** 2026-12-31 · **Telas:** NP-01…NP-05 · **Momentos:** PM-1…PM-3 · **Base:** `01`–`05`, `08`.
- **Distribuição:** 56 critérios · **49 P0 · 7 P1** (P1 = PU-05, PU-09, PU-12, PU-25, PU-28, PU-42, PU-43).
- **Método:** `e2e` = Playwright com stubs de `Notification`/`PushManager`/`serviceWorker` e rotas `/api/push/*` interceptadas · `unit` = Vitest com módulo de push injetado · `dev` = revisão de DOM/código · `visual` = print 360×800 e 1280×720 nos 2 temas · `api` = teste do servidor (PU4).
- **Convenção:** «verificar X» = existe asserção ou evidência de print/DOM; `[NV]` = depende de aparelho real (não fecha em CI).
- **Para o PU3:** incorporar como AC-xxx…AC-xxx (numeração livre no `ux\08`; a faixa sugerida é a próxima após as AC-310 de M1 — conferir o maior AC vigente antes de numerar).

## A · Permissão, momentos e suporte (PU-01…PU-12)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **PU-01** | P0 | Com o usuário logado, permissão `default` e `configurado:true`, abrir `/`, `/entrar`, `/campanhas`, `/c/:id/mesa`, `/c/:id/combate`, `/c/:id/caderno/sessoes` e aguardar 5 s não produz **nenhuma** chamada a `Notification.requestPermission` nem a `pushManager.subscribe` | todas | e2e (spy) |
| **PU-02** | P0 | Em NP-01 variante A, o controle «Receber notificações neste aparelho» é acionável e o clique chama `Notification.requestPermission` **na mesma tarefa** do clique (stub devolve `granted` → `pushManager.subscribe` chamado com `userVisibleOnly:true` e `applicationServerKey` = `vapidPublicKey` do status) | NP-01 A | e2e |
| **PU-03** | P0 | Mestre, elegível, na tela **Convites**: o banner PM-1 aparece **somente após** o envio bem-sucedido de um convite, com o título «Avisar quando aceitarem o convite?», a frase de `03` §2, [Ativar avisos] e [Agora não]; não aparece ao abrir a tela antes de enviar | NP-02 PM-1 | e2e |
| **PU-04** | P0 | Jogador, elegível, em **Combate** com combate ativo: aparece o banner PM-2 (título «Avisar quando for sua vez?», texto de `03` §2); em Combate **sem** combate ativo, não aparece | NP-02 PM-2 | e2e |
| **PU-05** | P1 | Jogador, elegível, em **Caderno → Sessões** com ≥1 sessão marcada: aparece o banner PM-3 (título «Avisar quando marcarem sessão?»); sem sessões, não aparece | NP-02 PM-3 | e2e |
| **PU-06** | P0 | Clicar **[Agora não]** no banner o remove, grava `localStorage['mestral.push.dispensado']='1'` e o banner **não** reaparece em recarga nem ao visitar os outros dois momentos neste aparelho | NP-02 | e2e |
| **PU-07** | P0 | Com `Notification.permission==='denied'` **ou** `localStorage['mestral.push.ativou']==='1'`, nenhum dos 3 banners aparece em nenhum dos 3 momentos; com `configurado:false`, idem | NP-02 | e2e |
| **PU-08** | P0 | Com UA de iPhone/iPad **e** `emModoApp()` falso: NP-01 mostra a variante F — título «No iPhone e iPad, é preciso instalar o app», o texto de instalação de `instrucoesInstalacao()` (`pwa.js:65`) e «Depois de instalar, abra o Mestral pelo ícone e ative aqui.»; **sem** interruptor e **sem** botão; nenhum banner em nenhum momento | NP-01 F | e2e |
| **PU-09** | P1 | Sem `PushManager` (ou sem `serviceWorker`) no `window`: NP-01 mostra a variante E («Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.») sem botão, sem alerta; nenhum banner | NP-01 E | unit/e2e |
| **PU-10** | P0 | `GET /api/push/status` → `{configurado:false}`: NP-01 mostra «As notificações estão indisponíveis no momento.» sem interruptor/botões; o restante de `/conta` (identidade, e-mail, senha, sair, excluir) funciona igual | NP-01 G | e2e |
| **PU-11** | P0 | Com `Notification.permission==='denied'` na carga: NP-01 mostra a variante D — linha «Os avisos estão bloqueados neste navegador.», switch desabilitado com `aria-checked="false"`, **[Como desbloquear]** com `aria-expanded="false"`; ao clicar expande a instrução do **navegador detectado** (`03` §6) e mostra **[Já desbloqueei, verificar]**; sem botão de ativar permissão | NP-01 D | e2e |
| **PU-12** | P1 | Em NP-01 D, **[Já desbloqueei, verificar]** relê `Notification.permission`: se `granted` → assina e vai para B com «Avisos ativados neste aparelho.»; se `denied` → `role="alert"` «Ainda está bloqueado. …»; se `default` → `role="alert"` «O navegador ainda não deu permissão. Toque em «Ativar notificações neste aparelho».» (sem recarregar a página) | NP-01 D | e2e |

## B · Bloco NP-01 e estados (PU-13…PU-28)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **PU-13** | P0 | Em `/conta`, existe uma `<section>` com `aria-labelledby` apontando para um `h2` de texto «Notificações»; no DOM, essa seção vem **depois** da seção «Senha» e **antes** da seção «Sair» | NP-01 | dev/e2e |
| **PU-14** | P0 | Estado A (suportado, `default`, `configurado:true`, sem assinatura): o interruptor-mestre está `aria-checked="false"`, a linha de estado é «Avisos desligados neste aparelho.», os 3 tipos estão desabilitados, a nota é «Ative as notificações em um aparelho para escolher.» | NP-01 A | e2e |
| **PU-15** | P0 | Estado B (com assinatura deste aparelho): `aria-checked="true"`, linha «Avisos ativos neste aparelho.», 3 tipos habilitados com `aria-checked` igual às prefs devolvidas pelo servidor | NP-01 B | e2e |
| **PU-16** | P0 | Estado C (`granted`, sem assinatura deste aparelho): interruptor `aria-checked="false"`, linha «A permissão já está dada neste navegador. Ligue para voltar a receber.»; acioná-lo **não** exibe prompt e cria a assinatura + POST + PUT, indo para B | NP-01 C | e2e |
| **PU-17** | P0 | Enquanto `GET /api/push/status` não resolve, o bloco mostra esqueleto + `role="status"` com «Carregando notificações» e `aria-busy="true"`; não mostra estado A/B/C antes da resposta | NP-01 H | e2e |
| **PU-18** | P0 | Offline com `/api/push/status` falhando por rede: o bloco mostra «Sem conexão» + «Abrir as notificações precisa de conexão.» + **[Tentar de novo]** (`role="alert"`); o resto de `/conta` renderiza normal; o retry refaz a chamada | NP-01 I | e2e |
| **PU-19** | P0 | `500` em `/api/push/status`: bloco mostra «Não consegui abrir suas notificações» + «Tente de novo em instantes.» + **[Tentar de novo]**; clicar refaz o GET | NP-01 I | e2e |
| **PU-20** | P0 | Após ativar com sucesso: a região `role="status"` do bloco contém «Avisos ativados neste aparelho.»; `document.activeElement` continua sendo o controle que iniciou a ação (não vai ao status) | NP-01 A→B | e2e |
| **PU-21** | P0 | Se `pushManager.subscribe` rejeita: `role="alert"` com «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» + [Tentar de novo]; nenhum `POST /api/push/subscriptions` e nenhum `PUT /api/push/prefs` são feitos; o bloco permanece em A | NP-01 A | e2e |
| **PU-22** | P0 | Se `POST /api/push/subscriptions` falha (5xx/rede) depois do `subscribe()`: o app chama `subscription.unsubscribe()` (stub registra) e o bloco volta a A com o alerta de PU-21 | NP-01 A | e2e |
| **PU-23** | P0 | Se `POST` ok e `PUT /api/push/prefs` falha: o bloco vai a B e mostra `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + **[Tentar de novo]**; o botão repete **só** o `PUT` | NP-01 B | e2e |
| **PU-24** | P0 | **[Desativar]** (interruptor-mestre desligado) em B: chama `subscription.unsubscribe()` e `DELETE /api/push/subscriptions/{id}` (o `id` de `localStorage['mestral.push.id']`); vai a C; `role="status"` «Avisos desativados neste aparelho.»; `mestral.push.id` é removido; `mestral.push.ativou` continua `'1'`; as prefs **não** mudam | NP-01 B→C | e2e |
| **PU-25** | P1 | Desativar **offline** (DELETE falha por rede): `unsubscribe()` local é chamado na hora; vai a C; `role="status"` «Avisos desativados neste aparelho. O servidor será avisado quando a conexão voltar.»; `localStorage['mestral.push.pendenteRemocao']` guarda o `id`; ao disparar `online`, o `DELETE` é reenviado e a pendência é limpa (sem mensagem nova) | NP-01 B→C | e2e |
| **PU-26** | P0 | A linha «Você também recebe avisos em {N} outro(s) aparelho(s)» aparece **só** com `aparelhos.total > 1`, com N = total − 1 e concordância correta («em 1 outro aparelho» / «em 2 outros aparelhos»); some com total = 1 ou 0 | NP-01 B | e2e |
| **PU-27** | P0 | **[Desativar nos outros aparelhos]** chama `POST /api/push/subscriptions/revoke-others` com `{ keep: <id local ou null> }`; `200` → a linha some e `role="status"` «Avisos desativados nos outros aparelhos.» (`revogadas:0` → «Não havia outros aparelhos com avisos.»); erro → `role="alert"` «Não consegui desativar nos outros aparelhos. Nada mudou. Tente de novo.» | NP-01 B | e2e |
| **PU-28** | P1 | Com `total > 0` e `permission==='default'` (A), os 3 tipos estão habilitados; com `total === 0` estão desabilitados nos estados A e C | NP-01 A/C | e2e |

## C · Banner contextual NP-02 (PU-29…PU-36)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **PU-29** | P0 | O banner tem `role="region"`, `aria-labelledby` apontando para o título, exatamente 2 botões ([Ativar avisos], [Agora não]); **não** existe `dialog`, `aria-modal`, foco preso ou overlay no DOM enquanto ele está visível | NP-02 | dev/e2e |
| **PU-30** | P0 | Quando o banner aparece, `document.activeElement` não muda; o banner não tem `aria-live` (não é anunciado como interrupção) | NP-02 | e2e |
| **PU-31** | P0 | O banner PM-1 exibe exatamente: «Avisar quando aceitarem o convite?» · «Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta.» · [Ativar avisos] · [Agora não] | NP-02 PM-1 | e2e |
| **PU-32** | P0 | O banner PM-2 exibe exatamente: «Avisar quando for sua vez?» · «Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.» · [Ativar avisos] · [Agora não] | NP-02 PM-2 | e2e |
| **PU-33** | P0 | O banner PM-3 exibe exatamente: «Avisar quando marcarem sessão?» · «Mandamos um aviso quando o mestre marcar ou mudar uma sessão da mesa. Dá para desligar depois em Sua conta.» · [Ativar avisos] · [Agora não] | NP-02 PM-3 | e2e |
| **PU-34** | P0 | Ativar pelo banner, para quem **não tem** prefs no servidor, envia `PUT /api/push/prefs` com **apenas** o tipo do momento `true`: PM-1 → `{convites:true, vez:false, sessao:false}`; PM-2 → `{convites:false, vez:true, sessao:false}`; PM-3 → `{convites:false, vez:false, sessao:true}`. Para quem já tem prefs, mantém as existentes e liga só o tipo do momento | NP-02 | e2e |
| **PU-35** | P0 | Se o prompt do navegador é negado a partir do banner: o banner **vira** o estado bloqueado inline — `role="alert"` «Os avisos estão bloqueados neste navegador.» + **[Como desbloquear]** (expande a instrução do navegador) + **[Entendi]**; **[Entendi]** remove o banner e grava `dispensado='1'` | NP-02 | e2e |
| **PU-36** | P0 | Ativar pelo banner com sucesso: o banner some, aparece `role="status"` «Avisos ativados neste aparelho.», o foco vai para um elemento estável do conteúdo (ex.: `h1` da tela, `tabIndex=-1`) e **nunca** para `body`; `ativou='1'` gravado; o banner não reaparece | NP-02 | e2e |

## D · Preferências e múltiplos aparelhos (PU-37…PU-43)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **PU-37** | P0 | Cada um dos 3 interruptores de tipo envia `PUT /api/push/prefs` com o **objeto completo** `{convites, vez, sessao}` (o novo estado do clicado + os outros como estavam) e, no `200`, a região `role="status"` diz ««É sua vez» ligado.» / ««É sua vez» desligado.» (nome do tipo entre «») | NP-01 B | e2e |
| **PU-38** | P0 | Se o `PUT` de um tipo falha (`500`/rede): o interruptor **volta** ao estado anterior (`aria-checked` anterior) e `role="alert"` diz «Não consegui salvar. Nada mudou. Tente de novo.» | NP-01 B | e2e |
| **PU-39** | P0 | Dois cliques rápidos em tipos diferentes: o segundo interruptor fica `disabled`/`aria-busy` até o 1º `PUT` resolver; os `PUT` saem em sequência com o estado acumulado (o 2º inclui a mudança do 1º) | NP-01 B | e2e |
| **PU-40** | P0 | `429` (com `Retry-After: N`) em qualquer `PUT`/`POST`/`DELETE`: a mensagem é «Muitas tentativas. Aguarde {N} s e tente de novo.», o controle fica desabilitado durante a contagem e o estado anterior é preservado | NP-01 | e2e |
| **PU-41** | P0 | `401` em qualquer `/api/push/*`: o componente **não** mostra alerta próprio; a navegação vai para `/entrar?motivo=sessao&voltar=/conta` (fluxo global de `ux\21` CM-05) | todas | e2e |
| **PU-42** | P1 | Prefs são da conta: mudar um tipo em A e abrir `/conta` em B (recarregando) mostra o mesmo estado de tipos; `total` reflete os dois aparelhos | NP-01 | e2e |
| **PU-43** | P1 | Desativar este aparelho em A (interruptor): `total` cai para 1, as prefs não mudam e B continua ativo; em B, `aria-checked` do interruptor-mestre segue `true` e `ativou`/`id` locais de B não são tocados | NP-01 | e2e |

## E · Notificação, deep link e envio (PU-44…PU-52)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **PU-44** | P0 | O `sw.js` gerado contém `addEventListener('push')`; ao receber um payload `{tipo:'vez', …}`, chama `self.registration.showNotification(title, options)` com `title` = «É sua vez em «{campanha}»», `body` = «{personagem} · rodada {rodada}», `tag` = `vez-{campanhaId}`, `data.url` = `/c/{campanhaId}/combate`, `icon` = `/icons/icon-192.png`, `renotify:false`, `requireInteraction:false` | NP-03 | unit (SW) |
| **PU-45** | P0 | Os 4 payloads exibem exatamente os `title`/`body` de `03` §3: `vez`, `sessao` created («Sessão marcada em «{campanha}»» · «{título} · {data} DD/MM/AAAA»), `sessao` updated («Sessão alterada em «{campanha}»»), `convites` («Convite aceito em «{campanha}»» · «{nome} entrou na mesa.»); truncamento garante `title` ≤ 60 e `body` ≤ 120 | NP-03 | unit |
| **PU-46** | P0 | `notificationclick`: sem aba aberta → `clients.openWindow(data.url)`; com aba aberta → foco nessa aba e navegação para `data.url`; se a aba já está na rota → só foco, sem recarregar | NP-04 | unit (SW) |
| **PU-47** | P0 | Tocar uma notificação com a sessão expirada leva a `/entrar?motivo=sessao&voltar=<data.url>` e, após o login, volta **exatamente** para `<data.url>` (o destino da notificação, não `/campanhas`) | NP-04 | e2e |
| **PU-48** | P0 | `session` com `action:'deleted'` **não** gera push; `session` `updated` usa o mesmo `tag` (`sessao-{campanhaId}-{sessionId}`) e substitui a notificação de criação | NP-03 | api/unit |
| **PU-49** | P0 | Com o destinatário **online** naquela campanha (`presenceSnapshot`), o servidor não envia push para ele; com o destinatário terminal (offline), envia | envio | api |
| **PU-50** | P0 | O servidor não envia push para o **ator** do evento (quem convidou/avançou o turno/marcou a sessão), nem para membro sem assinatura, nem para quem tem o tipo desligado nas prefs (defaults do `01` §6) | envio | api |
| **PU-51** | P0 | Resposta `404` ou `410` do serviço de push a uma assinatura: ela é **apagada** e deixa de aparecer em `GET /api/push/status` (`aparelhos.total` cai) | envio | api |
| **PU-52** | P0 | Sem `VAPID_*` no env (configurado:false): nenhum envio é tentado, `GET /api/push/status` responde `200 {configurado:false, vapidPublicKey:null, …}`, e os eventos de origem continuam funcionando (aceite de convite, turno, sessão) sem erro | envio | api |

## F · Privacidade, copy e acessibilidade (PU-53…PU-56)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **PU-53** | P0 | Nenhum campo de payload de push contém texto de mensagem/sussurro, trecho de nota, ficha, e-mail, token ou id numérico cru; o payload tem só os campos do `01` §4.2; `GET /api/push/status` não inclui `endpoint`, `p256dh` nem `auth`; nenhum log registra `endpoint` inteiro nem chaves VAPID | envio/API | api + revisão de log |
| **PU-54** | P0 | `/privacidade` contém o bloco «Notificações (push)» do §1, a frase nova do §2, o item «Serviços de notificação do navegador» do §4 e a frase de revogação do §7 (texto de `08` §5); `VIGENCIA` atualizada para a data do deploy | `/privacidade` | dev/e2e |
| **PU-55** | P0 | Nos prints 360×800 e 1280×720, nos 2 temas: todos os controles do bloco NP-01, do banner e da faixa têm alvo ≥ 44×44 px (o switch e o botão primário ≥ 48 de altura); 0 overflow horizontal (`scrollWidth <= clientWidth`) no bloco e na página; contraste ≥ 4,5:1 texto e ≥ 3:1 controles/bordas, inclusive o switch **desligado**; nenhum estado depende só de cor (a linha de texto existe em A/B/C/D) | NP-01, NP-02, NP-05 | visual/medição |
| **PU-56** | P0 | Com `prefers-reduced-motion: reduce`: interruptor e expansão de «Como desbloquear» não têm transição (mudança instantânea), a faixa não anima; com teclado: ordem de Tab = `03…10` do `04` §3, `Space`/`Enter` alternam os switches, foco visível nos 2 temas em todos os controles (inclusive desligado/desabilitado não-tabuável), `aria-expanded` correto em [Como desbloquear], `Esc` fecha o painel; nenhum controle depende de hover | NP-01, NP-02 | e2e/visual |

## Resumo por prioridade
- **P0 (49):** PU-01…04, 06…08, 10, 11, 13…24, 26, 27, 29…41, 44…56.
- **P1 (7):** PU-05, 09, 12, 25, 28, 42, 43.

## O que fica para os outros donos (não é critério de UX deste card)
- Validação de payload/IDOR/rate-limit/ownership das rotas e `npm test` do servidor → **PU4**.
- Composição visual, tokens, prints e contraste medido → **PU2**.
- Numeração final no `ux\08` e artefatos → **PU3**.
- Implementação e e2e do app → **PU5**.
