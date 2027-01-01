# 05 · Decisões de forma e divergências — PU2

- **Card:** PU2 · **Data:** 2027-01-01 · **Base:** `ux\26-push` (**FIX-PU1**, commit `c830403`, sobre `80f4ae2`) + `ux\23-revisoes\R20-PU1-push-ux.md` (`2823688`, veredito **AJUSTES**) + nota do orquestrador.

## 1 · Versão da spec usada (importante)

O **FIX-PU1** é o commit `c830403` («docs(ux): ajustes da revisao R20 (PU1 push)», sobre `80f4ae2`), lido no working tree durante a geração e conferido no commit. A revisão **R20** (`ux\23-revisoes\R20-PU1-push-ux.md`, commit `2823688`) deu **AJUSTES** com `REV24-01…16` e o orquestrador repassou 5 pontos. O FIX fechou a estrutura (A = só o interruptor-mestre; ids `conta-notif-estado`/`conta-notif-tipos`; `prefs: null`; C78 dupla; NP-05 bloqueada; E sem HTTPS) e este pacote desenha **essa** versão. Onde o R20/FIX define forma ou copy, foi aplicado assim:

| Ponto (R20 / orquestrador) | O que o PU2 desenha |
|---|---|
| **REV24-01** `prefs` null quando não há linha; ausência = **nenhum tipo ligado** | Estado A e D: tipos **desligados** (`aria-checked="false"`) e `disabled`; B (ativado pelo cartão) = 3 ligados; C = exemplo de prefs mistas; o banner liga **só o tipo do momento** (mesmo componente, muda `aria-checked` + feedback) — `D-PU2-03` |
| **REV24-08** 2 textos para «avisos ativos» + 2 `role=status` | Linha de estado **persistente e NÃO-live** (`#conta-notif-estado`, alvo do `aria-describedby`) + **uma** região `role="status"` (`#conta-notif-feedback`, sempre no DOM, vazia em repouso, esvazia em ~8 s) — `D-PU2-02` |
| **REV24-09** switch **ou** botão (1 controle, 1 parada de Tab) | O FIX escolheu o **interruptor**: A/B/C/D = **só** a linha `role="switch"` (em A `aria-checked="false"`, o clique pede a permissão; em D `disabled`). **Não existe** botão «Ativar notificações neste aparelho» em nenhuma tela — `D-PU2-01` |
| **REV24-12** numeração do DS está em C1–C70 (sem C53) | Componentes **C71–C78** |
| **REV24-07** «outros aparelhos» × «todos os aparelhos» | C78 com as duas copy e `aria-label` correspondentes (`outros` = `T>1` com id local; `todos` = `T>0` sem id local) — `D-PU2-09` |
| **REV24-14** «permissão» como termo de UI | C: «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.»; vocabulário «avisos» em títulos/notas; «Ativar notificações neste aparelho» só no rótulo literal do botão (copy do PU1) |
| **REV24-15** iPad UA desktop / `!isSecureContext` | E padrão (`np-01-e.html`) + E sem HTTPS (`np-01-e-http.html`, «Neste navegador não dá para receber avisos do Mestral.») — ambas `.push-info` (1 frase) |
| **REV24-11** Microsoft/WNS | Não é literal de UI (é subprocessador da Política). Fica registrado no handoff a PU3/PU5: incluir «Microsoft (Edge no Windows)» na lista da Política (`Legais.jsx`, PU1 §08 §5) |
| **REV24-10** NP-05 com `denied` | Desenhada: `np-05-bloqueado.html` — `.push-faixa--bloqueada`, texto «Os avisos estão bloqueados neste navegador.», **sem `[Reativar]`**, `[Como desbloquear]` (C74, expande) + `[×]`, `[Entendi]` no painel para dispensar na sessão — `D-PU2-10` |
| **REV24-13** PM-2 exige personagem no combate | Não é literal de UI; a amostra PM-2 mostra o jogador com personagem na vez (Lira). A regra de elegibilidade é do PU5/FIX |

Se o FIX mudar literais (ex.: texto do `role="status"`, lista de navegadores), **o layout não muda** — PU5 lê o `ux\26-push` corrigido. O PU2 registra aqui qual versão usou: **`80f4ae2` + R20**.

## 2 · Decisões de forma (`D-PU2-xx`)

| ID | Decisão | Por quê / evidência |
|---|---|---|
| **D-PU2-01** | **Um controle por estado**: em A/B/C/D o controle é a linha `role="switch"` (48 de alvo, rótulo + trilho 52×30, `aria-describedby="conta-notif-estado"`). Em **A** ela é `aria-checked="false"` e o clique/`Space`/`Enter` pede a permissão na mesma tarefa (`aria-busy` → B); em **D** fica `disabled` (fora do Tab). **Não existe** botão «Ativar notificações neste aparelho». 1 parada de Tab por estado. | FIX-PU1 / R20 REV24-09 («só o switch»); evita 2 controles para a mesma ação |
| **D-PU2-02** | `#conta-notif-estado` (`.push-este`) = linha de estado persistente **sem `role`/`aria-live`** (alvo do `aria-describedby` do interruptor); `#conta-notif-feedback` (`.push-feedback`) = **a única** `role="status" aria-live="polite" aria-atomic="true"` do bloco, montada desde o início, vazia em repouso (altura 0) e esvaziada em ~8 s ou no início da próxima ação. | FIX-PU1 / R20 REV24-08; evita leitura dupla do mesmo estado |
| **D-PU2-03** | Prefs default = **nenhum tipo ligado**: A e D desenham os 3 tipos `aria-checked="false"` + `disabled`; B = 3 ligados (cartão manda `{true,true,true}`); C = prefs mistas (demonstra o opt-out por tipo); banner = só o tipo do momento. | R20/REV24-01 |
| **D-PU2-04** | Interruptor: trilho 52×30, borda 2 px, polegar 22, deslocamento 2 px do canto, linha 48; hover = linha `--cor-superficie-2`, active = `--cor-superficie-3`; **no active a borda do trilho sobe para `--cor-texto-2`**; foco = anel global 2 px. Geometria fixa (não tokenizada; os tamanhos são tokens). | WCAG 1.4.11; medido (6,87 / 7,60 no active; 3,57–3,88 / 3,27–3,84 no repouso) |
| **D-PU2-05** | Desligado = fill `--cor-superficie-2` + **borda 2 px `--cor-linha-forte`** (é a borda que carrega o 3:1, não o fill); polegar `--cor-texto-2`. Desabilitado = borda **tracejada** + polegar `--cor-texto-desabilitado`, **posição segue `aria-checked`**; o texto **não** rebaixa para `--cor-texto-desabilitado` (continua AA). | PU1 §4 §7; o desabilitado não some; texto legível mesmo quando o controle não age |
| **D-PU2-06** | Banner NP-02 = cartão `--cor-superficie-2` com barra esquerda 4 px `--cor-primaria`, sem ícone, sem tom de erro; 360 empilha (primário 48 + `[Agora não]` terciário 44, ambos largura do conteúdo); ≥768 lado a lado à direita. | PU1 §4 §2.4 (ASCII); o prompt não é alerta nem erro |
| **D-PU2-07** | D em `/conta` = `.ms-alerta ms-alerta--aviso ms-alerta--auth` (ícone `i-alerta` na cor de aviso), **sem `role`** no estado estático (F-04) e com `role="alert"` quando é consequência de negação (F-01 3b); a linha de bloqueio tem `id="conta-notif-estado"` (é o `aria-describedby` do interruptor desabilitado); o `[Como desbloquear]` (C74) fica na `.ms-alerta__acao`. Banner bloqueado usa `role="alert"` no contêiner. | PU1 §4 §2.3 e §4; evita dupla região viva no D estático |
| **D-PU2-08** | E/F/G = `.push-info` (superfície `--cor-superficie-2`, barra neutra `--cor-linha-forte`, sem ícone, sem botão, sem nota de privacidade). F tem `push-info__titulo` (título em `--fonte-titulo` 15/700). | PU1 §4 §2.3: «sem ícone de alerta vermelho em E/F/G» |
| **D-PU2-09** | C78 tem duas copy: «Você também recebe avisos em N outros aparelhos.» + `[Desativar nos outros aparelhos]` (`T>1` com id local) e «Você recebe avisos em N aparelhos.» + `[Desativar em todos os aparelhos]` (`T>0` sem id local, `keep:null`). Ambas com `aria-label` com «avisos». | R20/REV24-07 |
| **D-PU2-10** | NP-05 = `.app-banner.ms-banner.ms-banner--aviso.push-faixa` (`role="status"`) em `.app-banners`; `[Reativar]` 44 (`aria-label="Reativar avisos neste aparelho"`) e `[×]` 44×44 (`aria-label="Fechar aviso"`); × herda cor `--cor-texto-2` no ícone. Variante **bloqueada** (`.push-faixa--bloqueada`, `ativou='1'` + `denied`): sem `[Reativar]`, `[Como desbloquear]` 48 (`aria-expanded`/`aria-controls`, C74) + `[×]`, painel `flex: 1 1 100%` com a instrução + `[Entendi]` 44 (dispensa a faixa na sessão); mantém `role="status"` (não interrompe). | PU1 §4 §2.5 + FIX-PU1/REV24-10; `Shells.jsx` `Banners` |
| **D-PU2-11** | **Não existe** botão «Desconectar este aparelho» nem item de navegador em lista de dispositivos: desligar o interruptor-mestre (B → C, `unsubscribe()` local + `DELETE`) é desconectar; a lista de aparelhos (SES1) está fora do escopo v1 do PU1. | `ux\26` `fora_escopo` + handoff; PU1 §1 B |
| **D-PU2-12** | Foco: `[Como desbloquear]` expande inline (`aria-expanded`/`aria-controls`/`hidden`), **Esc** recolhe e devolve o foco; depois de sucesso o foco **fica no controle acionado** (não pula para a região de status); a aparição do banner não move o foco. | PU1 `04` §3, `02` R5 |
| **D-PU2-15** | Banner NP-02: grava `visto.PM-x` na 1ª exibição (quem grava é o cliente; a UI não muda); a elegibilidade do PM-2 exige personagem do jogador no combate. | FIX-PU1/REV24-06, REV24-13 |
| **D-PU2-13** | Badge P1 = vela branca sobre transparente, 96×96 (`badge-96.svg`, `prints\badge-96.png` RGBA). O ícone `icon-192.png` da notificação não é redesenhado (já existe no app). | PU1 §4 §7; `03` §3 |
| **D-PU2-14** | Textos: descrição de tipo = `--cor-texto-2` (15→13 px, 1,45); legenda/nota = `--cor-texto-3` (`ap-note`); linha de estado = `--cor-texto-2` (13); `[Agora não]` = `.ms-btn--terciario` (sublinhado, 44). | mantém AA (5,44 mínimo) e a hierarquia do cartão |

## 3 · Divergências e registros (`DIV-xx`)

| ID | Divergência / registro | Encaminhamento |
|---|---|---|
| **DIV-01** | **FIX-PU1** (`c830403`) fechou estrutura e copy; o pacote desenha essa versão. Se o FIX/PU3 mudar de novo algum literal (ex.: texto do feedback, instrução de desbloqueio), o layout não muda. | PU5 lê `ux\26\03` corrigido; nenhum componente novo |
| **DIV-02** | NP-05 bloqueada (REV24-10): o FIX fechou a regra (`ativou='1'` + `denied` → faixa bloqueada, sem `[Reativar]`) e o desenho está em `np-05-bloqueado.html`; `02` F-08/`01` NP-05 devem citar a linha (é PU1/PU3). | Amostra dedicada entregue; nada pendente para a UI |
| **DIV-03** | A versão anterior de PU1 `03` §1 descrevia, no estado A, interruptor **e** botão; `04` §4 dizia `role=status` na linha de estado. | Fechado pelo FIX-PU1 (`c830403`, `03`/`04`) e por D-PU2-01/02 |
| **DIV-04** | PU1 §2 dava `aria-label` da região (sem «?») **e** `aria-labelledby` (título com «?»). | Escolhido `aria-labelledby` (PU1 §4): nome acessível = título, ex.: «Avisar quando for sua vez?, região» |
| **DIV-05** | Em **H** (carregando) coexistem 2 `role=status` do push: o `aria-busy` «Carregando notificações» (exigido por PU1) e a região de feedback vazia. | Documentado; sem anúncio até haver texto |
| **DIV-06** | Bloco NP-01 **D** (360: 756 px) e **D expandido** (360: 924 · 1280: 791) excedem a viewport → 6 prints extras `-rodape`. | Informativo; registrado em `observacoes` do JSON |
| **DIV-07** | «Item de navegador na lista de dispositivos» (pedido no card) não se aplica: o PU1 deixou «lista de aparelhos (SES1)» fora do v1 e resolveu com a linha «outros aparelhos» (C78). | C78 cobre; nada de lista de aparelhos |

## 4 · Riscos e o que ficou de fora de propósito

- **Não desenhado (e por quê):** `429` com contagem no botão (estado de espera fungível pelo próprio `.ms-btn:disabled` existente); estado «ativado» do banner (some + status da tela); NP-04 (aterrissagem, sem copy nova); notificação do SO real (desenho do sistema).
- **Riscos:** (a) se o PU5 não usar a mesma ordem `linha de estado (persistente) → região de status (feedback)`, o leitor de tela pode ler duas vezes; (b) `:empty` não é usado — se o PU5 condicionar a montagem de `#conta-notif-feedback`, o anúncio pode se perder; (c) o `aria-describedby` do interruptor desabilitado em D depende de `id="conta-notif-estado"` estar no texto do alerta; (d) em 360 o bloco fica abaixo da dobra (~2 telas) — quem acha o bloco é a navegação natural ou o `[Sua conta]` do banner.
