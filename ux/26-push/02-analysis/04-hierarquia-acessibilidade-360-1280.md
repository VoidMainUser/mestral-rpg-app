# 04 · Hierarquia, 360×800 / 1280×720, foco, Tab, aria, alvos, 2 temas e reduced-motion

- **Card:** PU1 · **Data:** 2026-12-31 · **Escopo:** estrutura e ergonomia (não é escolha visual: cor, tipografia, sombra, espaçamento e o desenho dos componentes são do **PU2 / UI Designer**; os tokens são os de «Vela e tinta», `ux\05`).
- **Regra de ouro:** 360×800 primeiro; nada depende de hover; alvos ≥ 44×44 px; foco visível; 2 temas (escuro padrão e claro); `prefers-reduced-motion` respeitado; zero overflow horizontal em 360 e 1280.

## 1 · Hierarquia e o que importa em ~5 segundos

### 1.1 Em `/conta` (NP-01)
- **Acima da dobra (1280×720):** identidade (avatar + nome) + «Seu e-mail» — inalterado desde M1. O bloco **Notificações fica abaixo da dobra** (depois de «Senha»), alcançado por rolagem natural; a ordem dos blocos é a de M1 + o novo bloco entre «Senha» e «Sair».
- **Acima da dobra (360×800):** identidade + «Seu e-mail» + início de «Como você entra». O bloco «Notificações» está a ~2 telas de rolagem; quem chega pelo caminho contextual (NP-02) já resolveu antes de vir aqui.
- **Dentro do bloco, do mais para o menos importante:** ① interruptor-mestre (o estado deste aparelho); ② os 3 tipos (o que você recebe); ③ a linha dos outros aparelhos e a ação de desligá-los; ④ a nota de privacidade/rodapé.
- **Nada compete com «Excluir minha conta»:** o bloco de notificações é neutro (sem `.conta-perigo`, sem destrutivo); o único botão «secundário 48» é o de desligar outros aparelhos.
- **Hierarquia de ação no bloco:** primário = ativar (quando é o próximo passo); secundário = desligar/tipos; terciário = links (Política, «Como desbloquear»).

### 1.2 No banner (NP-02)
- ① título em forma de pergunta; ② 1 frase com o benefício e a saída («Dá para desligar depois em Sua conta.»); ③ **[Ativar avisos]** (ação principal, primário); ④ **[Agora não]** (secundário, texto).
- **Não** cobre a tela: fica no fluxo, acima do conteúdo da página, com a mesma largura da coluna. Em 360, os dois botões empilham (primário primeiro), ambos com altura ≥ 48.

### 1.3 Na notificação do SO (NP-03)
- ① o evento + a campanha no título; ② o dado curto no corpo; ③ toque = abrir a tela do evento. Sem emoji, sem exclamação, sem «Você não pode perder!».

## 2 · Estruturas (ASCII — estrutura, não estilo)

### 2.1 NP-01 — 360×800 (estado **B**, ativo; dentro de `AuthShell largo`)
```
┌──────────────────────────────────────┐  ← viewport 360
│ ‹ Minhas campanhas                   │  (BackLink de M1)
│ Sua conta                             │  kicker
│ Sua conta                             │  h1 (foco ao trocar de rota)
│ (AV) {nome}                           │  conta-id
│ ────────────────────────────────────  │
│ Seu e-mail                            │  h2
│ {e-mail}                              │  somente leitura
│ ────────────────────────────────────  │
│ Como você entra                       │  h2
│ Você entra com e-mail e senha.        │
│ ────────────────────────────────────  │
│ Senha                                 │  h2
│ … [Trocar senha]                      │
│ ────────────────────────────────────  │
│ Notificações                          │  h2 (id=conta-notif-t)
│ Avisamos neste aparelho quando for    │  apoio (2 linhas em 360)
│ sua vez no combate, quando o mestre   │
│ marcar sessão e quando alguém aceitar │
│ o seu convite.                        │
│                                       │
│ Receber notificações neste aparelho   │
│ (ligado)                [ ●────── ]   │  switch 48×48 de alvo, rótulo à esquerda
│ Avisos ativos neste aparelho.         │  linha persistente (SEM live; aria-describedby)
│                                       │  região de feedback: role="status", vazia em repouso
│                                       │
│ O que você recebe                     │  h3 / legend
│ Vale para todos os aparelhos.         │  legenda
│ «É sua vez» no combate      [ ●── ]   │  switch + descrição abaixo
│ Quando o turno chegar ao seu          │
│ personagem, se você não estiver com   │
│ a mesa aberta.                        │
│ Sessão marcada pelo mestre  [ ●── ]   │
│ Quando o mestre marcar ou mudar uma   │
│ sessão da mesa.                       │
│ Convite aceito              [ ●── ]   │
│ Quando alguém que você convidou       │
│ entrar na mesa.                       │
│                                       │
│ Você também recebe avisos em 1 outro  │
│ aparelho.                             │
│ [ Desativar nos outros aparelhos ]    │  secundário, bloco, 48
│                                       │
│ Os avisos usam o serviço de           │  nota
│ notificações do seu navegador…        │
│ Detalhes na Política de Privacidade   │  link
│ ────────────────────────────────────  │
│ Sair                                  │  h2 (M1, inalterado)
│ … [Sair]                              │
│ ────────────────────────────────────  │
│ ⚠ Excluir minha conta                 │  bloco de perigo (M1)
└──────────────────────────────────────┘
```
Em 360: interruptor alinhado à direita, rótulo e descrição em bloco à esquerda (ou rótulo em cima e controle à direita na mesma linha, se o rótulo passar de 2 linhas → empilha: rótulo, depois controle alinhado à esquerda, alvo ≥48). Nada de duas colunas.

### 2.2 NP-01 — 1280×720 (estado **B**; `AuthShell largo` é uma coluna centrada)
```
┌───────────────────────────── 1280 ─────────────────────────────────┐
│                      ┌──────── coluna do AuthShell ────────┐       │
│                      │ ‹ Minhas campanhas                  │       │
│                      │ Sua conta · {nome}                  │       │
│                      │ (AV) {nome}          Seu e-mail     │       │  ← acima da dobra
│                      │                      …              │       │
│                      │ ───────────────────────────────     │       │
│                      │ Senha  …                            │       │
│                      │ ───────────────────────────────     │       │  ← abaixo da dobra
│                      │ Notificações                        │       │
│                      │ Avisamos neste aparelho quando for  │       │
│                      │ sua vez…                            │       │
│                      │ Receber notificações neste  [ ●── ] │       │
│                      │ aparelho                            │       │
│                      │ Avisos ativos neste aparelho.       │       │
│                      │ O que você recebe                   │       │
│                      │ Vale para todos os aparelhos.       │       │
│                      │ «É sua vez» no combate      [ ●── ] │       │
│                      │ Quando o turno chegar…              │       │
│                      │ …                                   │       │
│                      │ [ Desativar nos outros aparelhos ]  │       │
│                      └─────────────────────────────────────┘       │
└────────────────────────────────────────────────────────────────────┘
```
**Sem duas colunas em 1280:** o bloco segue o formulário de `/conta` (uma coluna); o switch fica à direita do rótulo, na mesma linha, quando couber. `max-width` do bloco = o da coluna existente (não alargar).

### 2.3 NP-01 — variante **D** (bloqueado) / **F** (iOS sem PWA) / **G** (indisponível)
```
│ Notificações                          │
│ Os avisos estão bloqueados neste      │  D: linha (sem switch clicável)
│ navegador.                            │
│ [ Como desbloquear ▾ ]                │  aria-expanded=false → true
│ ┌ (expandido) ────────────────────┐   │
│ │ Clique no cadeado ao lado do    │   │  instrução do navegador (§6 copy)
│ │ endereço → Notificações → …     │   │
│ │ [ Já desbloqueei, verificar ]   │   │
│ └─────────────────────────────────┘   │
│                                       │
│ (F) No iPhone e iPad, é preciso       │  título + instrução de instalar
│     instalar o app                    │  (instrucoesInstalacao)
│     As notificações só funcionam com  │
│     o Mestral instalado na Tela de    │
│     Início. No iPhone/iPad (Safari):  │
│     toque em Compartilhar → …         │
│                                       │
│ (G) As notificações estão             │  sem botão
│     indisponíveis no momento.         │
```
**Nenhum** ícone de alerta vermelho em E/F/G — são estados informativos, não erros. D usa o tom de aviso (`.ms-alerta` informativo), não o de erro.

### 2.4 NP-02 — banner contextual (360 e 1280)
```
360:                                      1280 (dentro da coluna de conteúdo):
┌──────────────────────────────┐          ┌───────────────────────────────────────────────┐
│ Avisar quando for sua vez?   │          │ Avisar quando for sua vez?                    │
│ Se você sair da mesa, mandamos│         │ Se você sair da mesa, mandamos um aviso       │
│ um aviso quando o turno chegar│         │ quando o turno chegar ao seu personagem.      │
│ ao seu personagem. Dá para    │          │ Dá para desligar depois em Sua conta.         │
│ desligar depois em Sua conta. │          │                 [ Ativar avisos ] [ Agora não ]│
│ [ Ativar avisos ]  (bloco 48) │          └───────────────────────────────────────────────┘
│ [ Agora não ]      (bloco 44) │
└──────────────────────────────┘
```
Posição: **primeiro elemento do conteúdo** da tela do momento (depois do título/kicker da página, antes do corpo). Em 360 empilha os botões (primário em cima).

### 2.5 NP-05 — faixa na campanha (360)
```
┌────────────────────────────────────────┐
│ Este aparelho parou de receber avisos. │
│ [ Reativar ]                     [ × ] │
└────────────────────────────────────────┘
```
Na ordem de `Banners` (`Shells.jsx:151`): depois de offline/WS/limite, antes de «nova versão». Não usa `role="alert"` (não interrompe); `role="status"`.
**Variante bloqueada (REV24-10 — `ativou='1'` e permissão virou `denied`):**
```
┌─────────────────────────────────────────────────┐
│ Os avisos estão bloqueados neste navegador.     │
│ [ Como desbloquear ▾ ]                   [ × ] │
└─────────────────────────────────────────────────┘
```
Sem [Reativar]; [Como desbloquear] expande a instrução do navegador (§6 do `03`) com [Entendi] para dispensar a faixa na sessão.

## 3 · Teclado, foco e ordem de Tab

**NP-01 (estado B) — ordem de Tab (DOM = ordem de leitura):**
1. `‹ Minhas campanhas` (link) — inalterado
2. `[Trocar senha]` / `[Definir senha]` — inalterado
3. **Interruptor-mestre** («Receber notificações neste aparelho») — **único** controle em A/B/C
4. **«É sua vez» no combate**
5. **Sessão marcada pelo mestre**
6. **Convite aceito**
7. **`[Desativar nos outros aparelhos]`** (com este aparelho ativo e T > 1) **ou `[Desativar em todos os aparelhos]`** (sem este aparelho ativo e T > 0) — ver F-06
8. **`[Política de Privacidade]`** (link da nota)
9. `[Sair]` (M1)
10. `[Excluir minha conta]` (M1)
- **`role="switch"` + `Space`/`Enter`** alternam; o foco não sai do controle após ativar; o status é anunciado pela região `role="status"` do bloco (não por mudança de foco).
- **Nenhum foco preso; nenhum `tabindex` positivo; nenhum controle só com hover.**
- **Estado A (REV24-09):** o interruptor-mestre é o **único** controle — o clique/`Space`/`Enter` nele pede a permissão na mesma tarefa (`aria-checked="false"` → `aria-busy` → `true`); **não existe botão «Ativar notificações neste aparelho»** (nem como rótulo do controle); Tab = 1 parada. Os tipos desabilitados ficam fora da ordem (`disabled`/`aria-disabled` sem `tabindex`) — quando `total === 0`; com `total > 0` (outro aparelho recebe) os 3 tipos ficam habilitados e entram na ordem (PU-28).
- **Estado D:** Tab = interruptor (desabilitado, fora da ordem) → **[Como desbloquear]** → (expandido) **[Já desbloqueei, verificar]** → link Política.
- **Banner (NP-02):** Tab = **[Ativar avisos]** → **[Agora não]** → resto da página. A aparição do banner **não** move o foco (não há overlay; não rouba foco de quem está digitando no composer). Ao sumir depois de ativado, o foco vai para o primeiro elemento estável do conteúdo da tela (ex.: o `h1` com `tabIndex={-1}` da tela, sem scroll) — nunca para o `body`.
- **Faixa NP-05:** **[Reativar]** → **[×]**; aparece sem mover foco; some sem mover foco.
- **Esc:** fecha o painel expandido «Como desbloquear» (devolve foco a [Como desbloquear]); não fecha o banner (não é modal).

## 4 · `aria` e semântica (contrato para o PU2/PU5)

| Peça | Semântica |
|---|---|
| Bloco NP-01 | `<section className="conta-sec" aria-labelledby="conta-notif-t">` · `<h2 className="conta-sec__titulo" id="conta-notif-t">Notificações</h2>` |
| Interruptor-mestre | `role="switch"` `aria-checked` `aria-busy` (durante) `aria-describedby="conta-notif-estado"` (linha de estado **persistente, não-live**) — `aria-checked` reflete **este aparelho**; desabilitado em D/G/E/F; em A é o único controle de ativação |
| Tipos | `role="switch"` `aria-checked` `aria-describedby` (a descrição do tipo); dentro de `role="group" aria-labelledby="conta-notif-tipos"` |
| Linha de estado persistente | `<p id="conta-notif-estado">` — **sem** `role="status"`/`aria-live`; muda com o estado; alvo do `aria-describedby` do interruptor (REV24-08) |
| Feedback de ação | **um** `<p role="status" aria-live="polite" aria-atomic="true">` por bloco, **separado** da linha persistente (sempre no DOM, vazio em repouso); recebe a mensagem transitória de sucesso e esvazia depois de ~8 s ou quando a próxima ação começa |
| Erro | `<div role="alert">` com o `.ms-alerta` existente (`AlertaAuth`) |
| Painel de desbloqueio | botão `aria-expanded` + `aria-controls`; painel `id` correspondente; `hidden` quando recolhido |
| Banner | `role="region"` `aria-labelledby="push-pm-t"` (id único por momento) |
| Faixa NP-05 | `role="status"`; botão `aria-label="Fechar aviso"` no × |
| Notificação | `title`/`body` do §3 da copy; `tag` para substituição; `data.url` |
| Imagens/ícones | decorativos: `aria-hidden="true"` (o nome acessível vem do texto) |

**Ordem de anúncio de sucesso:** a linha de estado muda depois do `fetch` resolver; nunca antes (nada de «ativado» otimista). Em erro, o `role="alert"` é annunciado e o foco **permanece** no controle.

## 5 · Alvos, ergonomia e medições a provar (PU2)

| Elemento | Alvo mínimo | Espaço entre vizinhos |
|---|---|---|
| Interruptor-mestre (linha inteira clicável? **sim** — o rótulo também alterna; alvo ≥ 48 de altura) | 48 × 48 (o controle) / linha ≥ 48 de altura | ≥ 8 px da linha de estado seguinte |
| Cada interruptor de tipo | 48 × 48 | ≥ 8 px; a descrição não é clicável (não alterna) |
| `[Ativar avisos]` (só no banner NP-02) | 48 de altura, largura do conteúdo (360) | ≥ 8 px |
| `[Agora não]` | 44 de altura (texto) | ≥ 8 px dos demais |
| `[Desativar nos outros aparelhos]` / `[Desativar em todos os aparelhos]` | 48 de altura, bloco (360) | ≥ 8 px |
| `[Como desbloquear]`, `[Já desbloqueei, verificar]`, `[Entendi]` | 44–48 | ≥ 8 px |
| `[Reativar]`, `[×]` da faixa | 44 | ≥ 8 px |
| Links (Política) | ≥ 44 de alvo (padding) | — |

**Contraste:** texto 4,5:1; controles/bordas de switch e foco 3:1 — **nos dois temas** (valores são do PU2; este card exige a medição no print). O estado do interruptor **nunca** pode depender só de cor: posição/ícone/`aria-checked` + a linha de estado em texto.

**Sem hover-only:** nada aparece só com hover (as descrições dos tipos são sempre visíveis; o `title` do navegador não é usado).

## 6 · `prefers-reduced-motion` e oscilação
- Interruptor **muda de estado sem animação** (sem deslizar) quando `prefers-reduced-motion: reduce`; o mesmo vale para a expansão de «Como desbloquear» (mostra/esconde na hora) e para a faixa NP-05.
- Nada de pulso, tremida ou contagem; o banner não entra com slide (ou entra com fade ≤ 120 ms, que é removido com reduced-motion).
- O `role="status"` não anima nem pisca.

## 7 · 2 temas (escuro padrão + claro)
- Todos os elementos novos usam **só tokens** de `ux\05` (superfície, texto, linha, primária, foco, alerta) — sem hex novo no CSS do push; o PU2 declara os tokens por estado (ligado/desligado/desabilitado/foco).
- O trilho e o polegar do `role="switch"` precisam de contraste 3:1 **nos dois temas** (inclusive no estado *desligado*, que é o que mais some); a linha de estado em texto é o par de segurança.
- O ícone da notificação do SO (`icon-192.png`) é um único arquivo (fundo tinta + traço âmbar) — não muda com o tema do SO; o **badge** (P1) é branco sobre transparente.
- Nada de `prefers-color-scheme` no push: o tema é do dispositivo (ADR-0009), controlado pelo botão sol/lua — o bloco obedece ao `data-tema` do documento.

## 8 · 360×800 × 1280×720 — o que provar em cada largura
| Verificação | 360×800 | 1280×720 |
|---|---|---|
| Overflow horizontal | 0 (`scrollWidth <= clientWidth` no bloco e na página) | 0 |
| Interruptor + rótulo longos («Receber notificações neste aparelho») | empilha quando o rótulo passa de 2 linhas; sem corte de texto | cabe na linha; sem corte |
| Botões | empilham, largura do conteúdo | lado a lado no banner; no bloco, o «desativar outros» é inline |
| Foco visível | anel do DS visível em todos os controles, inclusive no switch desligado | idem |
| Zoom 200% (equivalente a ~640 CSS px) | sem corte/overflow dos dois botões | — |
| Texto longo impossível (`overflow-wrap:anywhere`) | `{e-mail}` e nomes de campanha não empurram o layout | idem |
| Altura da dobra | bloco «Notificações» abaixo da dobra (~2 telas) | abaixo da dobra (informado em §1.1) |
