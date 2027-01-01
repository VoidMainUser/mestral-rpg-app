# 06 · Critérios de aceite UX — SES-01…SES-48 (testáveis, P0/P1)

- **Card:** SES1 · **Data:** 2026-01-01 · **Telas:** `SS-01` (A–H), `SS-02` (A–D), `SS-03` (reuso) · **Base:** `01`–`05`.
- **Distribuição:** **48 critérios · 40 P0 · 8 P1** (P1 = SES-06, 21, 30, 32, 38, 42, 47, 48). Conferir a contagem com `06-criterios-aceite-ses.md` (tabela de resumo no fim).
- **Método:** `e2e` = Playwright com `/api/auth/sessions*` interceptado e cookie/estado controlados · `unit` = Vitest no servidor (SES4) · `dev` = revisão de DOM/código · `visual` = print 360×800 e 1280×720 nos 2 temas · `api` = teste de rota do servidor.
- **Para o SES3:** incorporar ao `ux\08` na próxima faixa livre de AC **depois de AC-343** (o `ux\08` atual vai até AC-343; o SES3 começa em **AC-344** — conferir o maior AC vigente antes de numerar); **anotar que MC-56 (`ux\21`) perde a menção «gerenciar sessões/aparelhos, sair de todos os aparelhos»** — o bloco passa a existir.

## A · Transversal, IA e encaixe em `/conta` (SES-01…SES-07)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-01** | P0 | Em `/conta` existe uma `<section aria-labelledby>` cujo `h2` tem o texto exato «Onde você está conectado»; no DOM essa seção vem **depois** da seção «Notificações» (quando PU1 estiver no código; senão depois de «Senha») e **antes** da seção «Sair» | SS-01 | dev/e2e |
| **SES-02** | P0 | Nenhuma rota nova: `ROTAS` do router não muda; `/conta` deslogado → `/entrar?voltar=%2Fconta` (sem `motivo`); `document.title` = «Sua conta · Mestral RPG»; `h1` = «Sua conta»; nenhuma 6ª aba nem ícone novo no topo | SS-01 | dev/e2e |
| **SES-03** | P0 | Ao abrir `/conta`, `document.activeElement` é o `h1`; a ordem de Tab atravessa as linhas na ordem visual (botões «Sair deste aparelho» das linhas não atuais, na ordem de cima para baixo) **e só depois** o botão «Sair dos outros aparelhos»; o `h2` do bloco tem `tabIndex="-1"` e nenhuma linha atual gera parada de Tab | SS-01 | e2e |
| **SES-04** | P0 | 360×800 com rótulo «Samsung Internet · Android» e 5 sessões: `document.documentElement.scrollWidth <= clientWidth`; nenhum botão sobrepõe texto; o `h2` do bloco pode ficar abaixo da 1ª dobra; em 1280×720 a linha vira 2 colunas (rótulo/metadados à esquerda, botão à direita) e o botão em massa fica à direita abaixo da lista | SS-01 | visual |
| **SES-05** | P0 | Só tokens de `ux\05`/ADR-0009 aparecem no CSS do bloco (zero hex novo); nos 2 temas: texto de linha e `ap-note` ≥ 4,5:1; selo «Este aparelho» com texto ≥ 4,5:1 e borda/fundo ≥ 3:1; botões ≥ 4,5:1/3:1; anel de foco ≥ 3:1; estado ocupado (`aria-disabled="true"` + texto «Saindo…», sem `disabled` nativo) distinguível sem cor (texto muda) | SS-01, SS-02 | visual/dev |
| **SES-06** | P1 | Com `prefers-reduced-motion: reduce`, remover uma linha não tem transição/altura animada; sem `reduce`, nenhuma animação dura > 120 ms; não há spinner girando | SS-01 | dev/e2e |
| **SES-07** | P0 | O bloco carrega sozinho: com `GET /api/auth/sessions` pendurado por 10 s, o resto de `/conta` (identidade, e-mail, senha, notificações, «Sair», «Excluir minha conta») está renderizado e funcional; o bloco mostra o esqueleto e nenhum botão | SS-01 A | e2e |

## B · Lista, linha atual e revogar um aparelho (SES-08…SES-16)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-08** | P0 | Com 200 `{sessions:[…3], total:3}`, o bloco abre `GET /api/auth/sessions` **uma vez** e renderiza 3 linhas na ordem: a marcada `atual:true` primeiro (com o selo «Este aparelho»), as demais por `ultimoUsoEm` decrescente; cada linha mostra `rotulo`, «Último uso {quando}» e «Entrou em {data}»; datas em `<time dateTime="…">`; linha sem `rotulo` usa «Aparelho desconhecido»; dois aparelhos com o mesmo rótulo aparecem os dois, sem numeração inventada | SS-01 B | e2e |
| **SES-09** | P0 | Enquanto o `GET` está pendente: esqueleto com `role="status" aria-busy="true"` e texto visível «Carregando onde você está conectado…»; nenhum botão do bloco no DOM; ao chegar a lista, a altura do bloco muda < 8 px (sem salto) | SS-01 A | e2e/visual |
| **SES-10** | P0 | Com 200 `total:1`: aparece só a linha «Este aparelho» (selo) e a frase «Você só está conectado neste aparelho.»; **não** existe botão «Sair dos outros aparelhos» nem qualquer botão na linha; `TX-03` continua visível | SS-01 C | e2e |
| **SES-11** | P0 | A linha com `atual:true` **nunca** tem botão/link de sair; mostra a nota «Para sair aqui, use **Sair** logo abaixo.»; o `aria-label`/texto do selo informa «(onde você está agora)» a leitor de tela | SS-01 B | dev/e2e |
| **SES-12** | P0 | Linha não atual tem botão «Sair deste aparelho» com `aria-label="Sair deste aparelho — {rotulo}"`; 1 clique (sem confirmação) dispara `DELETE /api/auth/sessions/{id}` exatamente uma vez, com `Origin`/cookie; nenhum elemento `dialog` ou `aria-modal` aparece | SS-01 B | e2e |
| **SES-13** | P0 | Durante o `DELETE`, o botão da linha vira «Saindo…» com `aria-disabled="true"` + `aria-busy="true"` e **sem o atributo `disabled`** (guarda no clique: clique/Enter repetido não dispara outro `DELETE`); `document.activeElement` continua sendo esse botão (foco permanece nele) e ele segue no próximo Tab; os botões das outras linhas e o botão em massa seguem habilitados | SS-01 E | e2e |
| **SES-14** | P0 | Em `204`: a linha some; a região viva (`role="status"`) contém exatamente «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (ou o texto de aparelho desconhecido de `03` §7); as outras linhas e a atual permanecem; a posição da linha atual não muda. Vale também para o **`204` idempotente** (sessão do próprio usuário já revogada/expirada, SES-39 — o cliente não distingue «nova» de «já revogada»; o estado H fica no `404`, SES-16) | SS-01 B→E | e2e |
| **SES-15** | P0 | Depois de remover a linha gatilho: o foco vai para o botão «Sair deste aparelho» da próxima linha de outro aparelho; se não houver mais outro aparelho, para o `h2` do bloco (`activeElement`), **nunca** `document.body`; se a última linha de outro aparelho saiu, o botão em massa some e `TX-03b` (vazio C: «Você só está conectado neste aparelho.») aparece | SS-01 E→B/C | e2e |
| **SES-16** | P0 | `DELETE` de linha que já não existe, em dois ramos (REV36-04): **(a) `404 not_found`** (id inexistente/de outro usuário) → estado H: o bloco remove a linha, anuncia «Esse aparelho já não estava conectado. A lista foi atualizada.», refaz `GET` e **não** mostra alerta de erro; **(b) 204 idempotente** (sessão do próprio usuário já revogada/expirada, SES-39) → sucesso normal de F-03: remove a linha, anuncia «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (fallback de `03` §7), refaz `GET`, sem alerta. O cliente não distingue «revogou agora» de «já estava revogada» (`sessoes.jsx:270-273`) | SS-01 E/H | e2e |

## C · «Sair dos outros aparelhos» e confirmação inline (SES-17…SES-21)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-17** | P0 | Com 2+ outros aparelhos, o botão em massa tem texto «Sair dos outros aparelhos ({N})» (ex.: «Sair dos outros aparelhos (2)»), fica **depois** de todas as linhas (DOM e visual), altura ≥ 48; com 1 outro, texto «Sair dos outros aparelhos» (sem contagem) | SS-01 B | dev/e2e |
| **SES-18** | P0 | Clicar no botão em massa **não** envia requisição: abre o grupo inline `.ms-confirmar` com `role="group"` e `aria-label="Confirmar saída dos outros aparelhos"`, título «Sair dos outros aparelhos?», o corpo de `TX-12a`/`TX-12b`, [Cancelar] e [Sair dos outros aparelhos]; foco inicial em [Cancelar]; `Esc` ou [Cancelar] fecham o grupo, devolvem o foco ao gatilho e nada é enviado | SS-02 A/B | e2e |
| **SES-19** | P0 | Confirmar dispara `POST /api/auth/sessions/revoke-others` (corpo `{}`); `200 {revogadas:2}` → a lista passa a mostrar só a linha atual + «Você só está conectado neste aparelho.», o grupo e o botão em massa somem, a região viva contém «Você saiu dos 2 outros aparelhos. Eles vão precisar entrar de novo.», o foco vai para o `h2` do bloco; nenhum pedido a `/api/auth/logout` e a sessão atual continua (o próximo `GET /api/auth/me` → 200) | SS-02 B→C | e2e |
| **SES-20** | P0 | `200 {revogadas:0}`: região viva «Não havia outros aparelhos conectados.», lista refeita via `GET` (C), sem erro; `revogadas:1` → «Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.» | SS-02 → C | e2e |
| **SES-21** | P1 | No grupo com 1 outro: texto `TX-12a` (com o rótulo entre parênteses) e botão «Sair do aparelho»; com 2+: `TX-12b` + nota `TX-13` («Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.») e botão «Sair dos outros aparelhos ({N})»; a nota `TX-13` **não** aparece com 1 outro | SS-02 A/B | e2e |

## D · Erros, 429, 401 e concorrência (SES-22…SES-27)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-22** | P0 | `GET` offline (Network Offline): alerta inline `role="alert"` com título «Sem conexão» e texto «Ver os aparelhos conectados precisa de conexão. Nada mudou.» + [Tentar de novo]; nenhuma lista antiga é mostrada (nem de cache); `Sair` e excluir conta seguem funcionando; o retry refaz **só** o `GET` | SS-01 D | e2e |
| **SES-23** | P0 | `GET` responde 500: alerta «Não consegui ver seus aparelhos» + «Nada mudou. Tente de novo em instantes.» + [Tentar de novo]; o retry refaz o `GET` e, se 200, a lista aparece | SS-01 D | e2e |
| **SES-24** | P0 | Falha de rede ou 500 em `DELETE`/`POST revoke-others`: a lista **não muda** (nada some), alerta `role="alert"` com o texto exato de `03` §6 (inclui a palavra «Nada mudou»), [Tentar de novo] repete **a mesma** chamada; se era o grupo em massa, ele continua aberto | SS-01, SS-02 D | e2e |
| **SES-25** | P0 | `429` com `Retry-After: 12` em `DELETE` ou no `POST`: o texto «Muitas tentativas. Aguarde 12 s e tente de novo.» é anunciado **uma vez** na região viva (`role="status"`, com o N inicial); a contagem visível desce 1×/s num elemento **fora** da região viva (`aria-hidden="true"`/`aria-live="off"` no número que muda) e não gera novo anúncio; o botão fica `aria-disabled="true"` + guarda no clique (sem `disabled` nativo), o foco permanece nele, e ao zerar reabilita sem recarregar a página; nenhuma requisição extra é enviada durante a espera | SS-01 F, SS-02 | e2e |
| **SES-26** | P0 | `401` em qualquer chamada do bloco (ou `/api/auth/me`, ou WS `4401`): **sem toast** e sem alerta só do bloco; o fluxo global de M1 navega para `/entrar?motivo=sessao&voltar=%2Fconta` (com `&perdidos=N` se havia fila) e limpa o aparelho | SS-03 | e2e |
| **SES-27** | P0 | `409 current_session` num `DELETE` (forçado por stub para um id marcado `atual`): alerta «Esse é o aparelho onde você está» + «Para sair aqui, use Sair.», a linha não some, refaz o `GET`; nenhum outro erro é exibido | SS-01 | e2e |

## E · Comportamento da sessão revogada, SLA e «Sair» (SES-28…SES-32)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-28** | P0 | **SLA = 1 requisição:** sessão B revogada pela sessão A; a primeira requisição `/api/*` de B recebe `401` (servidor revalida em `requireAuth`) e B vai para `/entrar?motivo=sessao&voltar=…`; nenhum cron/temporizador/revogação preguiçosa foi adicionado | SS-03 | e2e/unit |
| **SES-29** | P0 | Ao voltar para a aba (`visibilitychange` para visível) ou foco da janela, com o app aberto e usuário logado, o cliente chama `GET /api/auth/me` com `noAuthRedirect:true` (no máximo 1× a cada 30 s): `200` → nada visível muda; `401` → fluxo global (SS-03). Não há `setInterval` nem chamada com a aba oculta | SS-03 | e2e (spy) |
| **SES-30** | P1 | Com a aba da mesa aberta e WS conectado, revogar a sessão em outro aparelho fecha o WS com código `4401` no próximo publish e o cliente cai no fluxo global de sessão expirada | SS-03 | e2e |
| **SES-31** | P0 | «Este aparelho nunca é afetado»: depois de «Sair deste aparelho» (em outra linha) e de «Sair dos outros aparelhos», o `GET /api/auth/me` seguinte → 200, `/campanhas` carrega, o snapshot `mestral.sessao.v1` e a fila (`outbox`) continuam intactos neste aparelho | SS-01 | e2e |
| **SES-32** | P1 | O bloco «Sair» não muda: [Sair] sem fila dispara `POST /api/auth/logout` direto (sem confirmação), e o `logout` revoga **só** a sessão do cookie — as demais sessões do usuário continuam válidas no `GET /api/auth/sessions` feito por outro aparelho | SS-01 | e2e/unit |

## F · Contrato, posse, privacidade e rótulo (SES-33…SES-42)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-33** | P0 | `GET /api/auth/sessions` devolve **apenas**: `id, atual, aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm` (+ `total` no envelope); nunca `token_hash`, `user_agent` bruto, `ip`, `user_id` nem `expires_at`; `atual:true` em exatamente **uma** linha | API | api/unit |
| **SES-34** | P0 | Banco: nenhuma coluna de IP é criada em `sessions`; a migração adiciona `user_agent TEXT` (nullable) e grava o UA truncado em ≤ 256 chars nas **7** origens de `createSession`; sessão com `user_agent NULL` (anterior à migração) rende `aparelho:'desconhecido'`, `rotulo:'Aparelho desconhecido'` e continua revogável | API/DB | unit |
| **SES-35** | P0 | Na tela não aparecem as palavras «sessão», «token», «user agent», «IP» nem UA bruto (`Mozilla/5.0…`); o rótulo é «{navegador} · {sistema}», «{navegador}» (quando não há sistema) ou «Aparelho desconhecido»; nenhuma linha mostra localização | SS-01 | dev/e2e |
| **SES-36** | P0 | Posse: `DELETE /api/auth/sessions/{id}` com id de outro usuário responde `404 not_found` (idêntico a id inexistente); `GET /api/auth/sessions` nunca lista sessão de outro usuário; `POST revoke-others` só toca linhas do usuário da sessão | API | unit |
| **SES-37** | P0 | `DELETE` do id marcado `atual` → `409 current_session` (nunca `204`/`200`); `POST revoke-others` preserva a atual (`revoked_at IS NULL` nela) e devolve `revogadas` = número das demais efetivamente revogadas | API | unit |
| **SES-38** | P1 | `GET /api/auth/sessions` lista só sessões ativas (`revoked_at IS NULL AND expires_at > now`), ordenadas por `atual` primeiro e `last_seen_at DESC`; sessão expirada/revogada não aparece | API | unit |
| **SES-39** | P0 | `DELETE /api/auth/sessions/:id` é idempotente: já revogada/expirada → `204` com corpo vazio (indistinguível de `204` novo no cliente — `204` = sucesso normal de SES-14; só `404` = estado H de SES-16); `:id` que não é uuid → `400 invalid_input`; escrita sem `Origin` correto em produção → `403 forbidden` (hook global) | API | unit/api |
| **SES-40** | P0 | `POST /api/auth/sessions/revoke-others` exige corpo vazio estrito (`{}`; qualquer campo extra → `400 invalid_input`), responde `200 {revogadas:N}` (N ≥ 0) | API | unit |
| **SES-41** | P0 | `DELETE` e `POST` entram no balde geral de escrita (300/min/usuário): rajada acima do limite → `429 {error:'too_many_requests'}` + header `Retry-After` ≥ 1; `GET /api/auth/sessions` não é bloqueado por `checkWrite` | API | unit |
| **SES-42** | P1 | Servidor recebe `GET` com 2 sessões ativas + 1 revogada + 1 expirada → `total:2`; com 0 linhas ativas além da atual → `total:1`; nunca `total:0` (a atual sempre existe) | API | unit |

## G · Acessibilidade, datas e conteúdo (SES-43…SES-48)

| ID | P | Critério verificável | Onde | Método |
|---|---|---|---|---|
| **SES-43** | P0 | Existe **uma** região `<div class="ms-sr" role="status" aria-live="polite" aria-atomic="true">` no bloco, presente desde o estado A e vazia na carga; ela nunca contém a lista nem botões; recebe os textos de `03` §7 ao fim de cada ação; erros usam `role="alert"` | SS-01 | dev/e2e |
| **SES-44** | P0 | Alvos: botões de linha e botão em massa ≥ 48 px de altura; [Cancelar]/confirmar do grupo ≥ 48; espaço vertical ≥ 8 px entre botão da linha e divisória/alvo vizinho; anel de foco 2 px visível nos 2 temas em botões e no `h2` focado por script (`:focus-visible`) | SS-01, SS-02 | visual/dev |
| **SES-45** | P0 | Teclado: `Enter`/`Espaço` ativam cada botão (nativos, sem `div` clicável); `Esc` fecha SS-02 e devolve o foco ao gatilho; não há armadilha de foco; o grupo SS-02 não tem `aria-modal`/`Dialogo` | SS-01, SS-02 | e2e |
| **SES-46** | P0 | Datas (**regime único** de `03` §2): «agora mesmo» (< 60 s), «há N min» (< 60 min), «há N h» (< 24 h), «ontem, HH:MM», «dd/mm/aaaa, HH:MM» (sem bucket «hoje, HH:MM»); `criadaEm` = «hoje»/«ontem»/«dd/mm/aaaa»; relógio adiantado (data futura) → «agora mesmo»; tudo em `<time dateTime="{ISO}">`; fuso local, nunca UTC na tela; o «Último uso» é aproximado (`last_seen_at` com histerese de 5 min) e a nota `TX-03c` «O último uso é atualizado a cada 5 minutos.» está visível no bloco | SS-01 | unit/e2e |
| **SES-47** | P1 | Zoom de texto a 200% e 5+ sessões: linhas e botões quebram sem sobreposição; a lista cresce com a página (sem `max-height`/scroll interno); botão em massa e `TX-03` continuam depois de todas as linhas | SS-01 | visual |
| **SES-48** | P1 | Política de Privacidade (`/privacidade`) ganha o parágrafo de `08-privacidade-lgpd…` §5 (navegador/modelo aproximado da sessão, finalidade de segurança, retenção pela validade da sessão, sem IP) e a tela não promete nada além disso; «Ajuda → Conta» não muda | Legais/`/conta` | dev |

## Resumo para o SES3

| Grupo | IDs | Total | P0 | P1 |
|---|---|---|---|---|
| A · transversal/IA/encaixe | SES-01…07 | 7 | 6 | 1 (06) |
| B · lista/linha atual/um aparelho | SES-08…16 | 9 | 9 | 0 |
| C · em massa/confirmação | SES-17…21 | 5 | 4 | 1 (21) |
| D · erros/429/401/concorrência | SES-22…27 | 6 | 6 | 0 |
| E · SLA/WS/«Sair» | SES-28…32 | 5 | 3 | 2 (30, 32) |
| F · contrato/posse/privacidade/rate | SES-33…42 | 10 | 8 | 2 (38, 42) |
| G · a11y/datas/conteúdo | SES-43…48 | 6 | 4 | 2 (47, 48) |
| **Total** | **SES-01…SES-48** | **48** | **40** | **8** |

**Substituição declarada:** `ux\21\02-analysis\06-criterios-aceite-mc.md` **MC-56** deixa de valer na parte «não existe gerenciar sessões/aparelhos, sair de todos os aparelhos»; o resto de MC-56 continua. **Não reabre** MC-01…MC-55, MC-57, MC-58.
