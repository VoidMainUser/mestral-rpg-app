# 04 · Hierarquia, layout 360 → 1280, teclado, foco, `aria`, alvos, 2 temas e `prefers-reduced-motion`

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01` §1, `02` §1–5, `03` (textos). **A forma visual (cor, tipografia, espaçamento, ícone) é do SES2** — aqui vão só estrutura, ordem e comportamento ergonômico.
- **Convenção:** `[D]` decisão desta UX; medidas em px CSS.

## 1 · Hierarquia (contrato de interação)

| Nível | O que é | Peso | Regra |
|---|---|---|---|
| **1 — título** | `h2` «Onde você está conectado» | título de bloco, igual a «Senha»/«Sair» | único `h1` da página continua sendo «Sua conta» |
| **2 — a lista** | linhas de aparelho (rótulo + metadados) | informação primária do bloco | a linha **atual** se distingue pelo selo «Este aparelho» (texto + forma), nunca só por cor |
| **3 — ações** | [Sair deste aparelho] por linha (secundário 48) · [Sair dos outros aparelhos] abaixo da lista (secundário 48) | secundárias, nunca primárias | **não há ação primária** neste bloco (a primária da tela continua no fluxo do bloco em que a pessoa está); **não há ação destrutiva** (nada é apagado) |
| **fora do bloco** | «Sair» (bloco seguinte) e «Excluir minha conta» (bloco final) | inalterados | o bloco de sessões **não** cria um segundo destrutivo nem empurra o perigo para cima |

**Ação em massa fica depois da lista** (abaixo), não acima: a pessoa lê primeiro os aparelhos; a ação que atinge vários só aparece depois do que ela protege. No 360 ela é botão de largura total; no 1280, alinhada à direita sob a lista (mesma coluna de conteúdo).

**A linha atual não tem botão.** A única porta de saída do aparelho atual é o **[Sair]** do bloco seguinte — não duplicar o destrutivo de sessão (o «Sair» limpa cache/fila/snapshot; um botão só de revogar deixaria lixo local).

## 2 · Wireframe 360×800 (primeiro) — variante B (lista com outros)

```
┌────────────────────────────── 360 ──┐
│ ‹ Minhas campanhas                   │
│                                      │
│ Sua conta                            │  h1 (foco inicial)
│ ⬤ Nome da pessoa                     │
│ Seu e-mail · …                       │
│ Como você entra · …                  │
│ Senha            [Trocar senha]      │
│ Notificações (PU1) …                 │  ← se existir
├──────────────────────────────────────┤
│ Onde você está conectado             │  h2 (20/26)  TX-01
│ Estes são os aparelhos que entram na │  ap-p        TX-02
│ sua conta agora. Se você não reconhe-│
│ ce um deles, saia dele e troque a sua│
│ senha.                               │
│                                      │
│ Chrome · Android     [Este aparelho] │  linha atual (selo à direita ou abaixo)
│ Último uso agora mesmo · Entrou hoje │  13/18 ap-note
│ Para sair aqui, use Sair logo abaixo.│  TX-03/linha
│ ──────────────────────────────────── │  divisória 1 px
│ Chrome · Windows                     │  linha de outro aparelho
│ Último uso há 12 min ·               │
│ Entrou em 29/12/2026                 │
│ [ Sair deste aparelho        ]       │  48, largura total no 360 ou 2ª linha
│ ──────────────────────────────────── │
│ Safari · iPhone                      │
│ Último uso ontem, 21:04 ·            │
│ Entrou em 28/12/2026                 │
│ [ Sair deste aparelho        ]       │
│                                      │
│ [ Sair dos outros aparelhos (2) ]    │  48, largura total, abaixo da lista
│ O aparelho onde você está agora só   │  ap-note     TX-03
│ sai pelo botão Sair, logo abaixo.    │
├──────────────────────────────────────┤
│ Sair                                 │  bloco seguinte (inalterado)
│ Você sai neste aparelho. … [ Sair ]  │
│ Excluir minha conta                  │
└──────────────────────────────────────┘
```

- **Dobra a 360×800:** o `h2` do bloco de sessões **não precisa** aparecer na 1ª dobra (o `h1` + identidade + e-mail continuam donos da dobra, MC-04 inalterado). O bloco ocupa a largura toda do `AuthShell largo`, sem overflow horizontal; `scrollWidth <= clientWidth` com rótulo de 24 caracteres («Samsung Internet · Android») e nome de usuário de 80 caracteres.
- **Esqueleto (A):** 2 blocos de linha (título + 2 linhas de metadado), altura ≈ a de uma linha real — **não** há salto de layout perceptível (> 8 px) ao trocar para B; `aria-busy` no contêiner.
- **Vazio (C):** a linha atual + «Você só está conectado neste aparelho.» no lugar do botão em massa.
- **SS-02 (confirmação inline)** ocupa o lugar do botão em massa (empilha abaixo da lista):
```
│ [ Sair dos outros aparelhos (2) ]    │  ← gatilho some; grupo aparece no lugar
│ ┌──────────────────────────────────┐ │
│ │ Sair dos outros aparelhos?       │ │  TX-11
│ │ Você continua conectado neste    │ │  TX-12b
│ │ aparelho. Os 2 outros aparelhos  │ │
│ │ vão precisar entrar de novo.     │ │
│ │ Se algum deles tiver coisa ainda │ │  TX-13
│ │ não enviada na mesa, isso se     │ │
│ │ perde.                           │ │
│ │ [ Cancelar ]  [ Sair dos outros… ]│ │  foco inicial em Cancelar (autoFocus)
│ └──────────────────────────────────┘ │
```

## 3 · Wireframe 1280×720 — variante B

```
┌──────────────────────────────────────────────────────── 1280 ────┐
│                          ┌──────── conteúdo (AuthShell largo) ───┐│
│                          │ ‹ Minhas campanhas                    ││
│                          │ Sua conta                             ││
│                          │ …                                     ││
│                          │ Senha                    [Trocar senha]││
│                          │ Notificações (PU1) …                  ││
│                          │ ─────────────────────────────────────││
│                          │ Onde você está conectado              ││
│                          │ Estes são os aparelhos que entram…    ││
│                          │                                      ││
│                          │ Chrome · Android  [Este aparelho]     ││
│                          │ Último uso agora mesmo · Entrou hoje  ││
│                          │ Para sair aqui, use Sair logo abaixo. ││
│                          │ ─────────────────────────────────────││
│                          │ Chrome · Windows    [ Sair deste aparelho ] ││
│                          │ Último uso há 12 min · Entrou em 29/12││
│                          │ ─────────────────────────────────────││
│                          │ Safari · iPhone     [ Sair deste aparelho ] ││
│                          │ Último uso ontem, 21:04 · Entrou em 28/12 ││
│                          │                                      ││
│                          │            [ Sair dos outros aparelhos (2) ] ││
│                          │ O aparelho onde você está agora só…  ││
│                          │ ─────────────────────────────────────││
│                          │ Sair                          [ Sair ]││
│                          └──────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────────┘
```

- **1280:** a linha vira **2 colunas** — rótulo + metadados à esquerda, botão **[Sair deste aparelho]** à direita, alinhado ao topo da linha (`min-height` 56); o botão em massa fica à direita, na linha abaixo da lista. A largura da coluna de conteúdo segue o `AuthShell largo` atual (não inventar largura nova).
- **Alvo do clique do botão em massa:** ≥ 48 de altura e largura ≥ 160; no 360, largura total; separação ≥ 8 px de qualquer outro alvo (botão da última linha, `TX-03`).

## 4 · Teclado e foco

> **Texto canônico do foco (REV36-02 / FIX-SES2):** esta §4 é a fonte única para o comportamento de foco — `ux\29\06` §2.3 e `ux\28\09` §5.3 remetem para cá. Em erro de carga D e em erro de revogação com retry, o foco vai **programaticamente** para [Tentar de novo] (o usuário **não** precisa tabular); o `AlertaAuth` segue `foco={false}` (`03` §8).

| Momento | Foco vai para | Regra |
|---|---|---|
| Abrir `/conta` | `h1` «Sua conta» (`tabIndex=-1`) | inalterado (MC-06) |
| Tab até o bloco | primeiro botão **[Sair deste aparelho]** da 1ª linha que **não** é a atual → … → demais linhas → **[Sair dos outros aparelhos]** | a ordem de DOM = ordem visual: linhas primeiro, ação em massa depois. A linha atual não gera parada de Tab (não tem controle); o selo é texto. |
| Um botão por linha | `Enter`/`Espaço` disparam | botão nativo (não `div` clicável) |
| Clique em **[Sair deste aparelho]** (F-03) | — | durante: botão vira «Saindo…» com `aria-disabled="true"` + guarda no clique (**não** `disabled` nativo) e `aria-busy="true"`; o foco **permanece** nele (o botão segue no Tab); ao remover a linha: foco vai para o botão da **próxima** linha de outro aparelho; se não houver mais: para o `h2` do bloco (`tabIndex=-1`); **nunca** `document.body` |
| Abrir SS-02 | **[Cancelar]** (`autoFocus`) | como `Conta.jsx:124` |
| `Esc` em SS-02 | **[Sair dos outros aparelhos]** (gatilho) | fecha o grupo, nada é enviado |
| Confirmar SS-02 (sucesso) | `h2` do bloco | o gatilho e o grupo somem (lista vira C) |
| Erro inline (F-06) | **[Tentar de novo]** do alerta | o alerta tem `role="alert"` e recebe foco pelo botão; o texto é lido antes |
| Erro de carga (F-08) | **[Tentar de novo]** | idem |
| 429 (F-07) | permanece no botão (que fica `aria-disabled="true"` + guarda no clique até zerar — **não** `disabled`) | ao reabilitar, foco continua nele; o anúncio na região viva é 1× (N inicial) e a contagem visível fica fora dela |
| Voltar o foco à janela (F-10) | não rouba foco | `visibilitychange` só refaz `GET /api/auth/me`/`GET sessions` em silêncio; se 401, fluxo global navega |

- **Anel de foco:** 2 px visível nos 2 temas (do DS); `:focus-visible` em todo botão e no `h2` quando focado por script (`outline` perceptível mesmo no `h2`).
- **Sem hover-only:** todo botão e todo texto de estado aparecem sem hover; nenhuma informação escondida em `title`/tooltip (o `title` de `<time>` é redundante, não essencial).
- **Alvos ≥ 44:** botões de linha e em massa ≥ 48 de altura (`.ms-btn--48`); `[Cancelar]`/confirmar do grupo ≥ 48; espaçamento vertical entre alvo da linha e divisória ≥ 8; nenhum alvo é a linha inteira.
- **Botão ocupado (decisão REV26-02):** `aria-disabled="true"` + guarda no `onClick`, **nunca** `disabled` nativo — a sonda em Chromium mostrou que `disabled` joga `document.activeElement` para `BODY` (~300 ms); com `aria-disabled` o botão fica no Tab, o foco **permanece** nele e o leitor ouve o estado. Vale para o botão da linha, o botão em massa, [Cancelar] de SS-02 e a ação em espera de 429.

## 5 · `aria` e regiões

- `section[aria-labelledby="conta-sessoes-t"]`; `h2#conta-sessoes-t`.
- Lista: `ul` com `aria-label="Aparelhos conectados"`; cada `li` com rótulo visível + selo «Este aparelho» (`(onde você está agora)` em `ms-sr` para leitor de tela) e `<time dateTime>`.
- Região viva única por bloco: `<div class="ms-sr" role="status" aria-live="polite" aria-atomic="true"></div>` — presente desde o estado A; recebe os textos de `03` §7; **nunca** contém a lista nem os botões.
- Erros: `AlertaAuth`/`role="alert"` (assertive) — um por vez; some quando a ação tem sucesso.
- Esqueleto: `role="status" aria-busy="true" aria-label="Carregando onde você está conectado"` — o texto visível repete a informação (`03` §4) para quem não usa leitor de tela.
- `aria-label` do botão por linha inclui o aparelho (`Sair deste aparelho — Chrome · Android`) — evita «Sair deste aparelho» repetido N vezes na navegação de leitor de tela/controle por voz.
- O grupo SS-02: `role="group" aria-label="Confirmar saída dos outros aparelhos"` (não é `dialog`, sem `aria-modal`, sem foco preso).
- **Não usar** `aria-hidden` na linha atual: ela é conteúdo; só não tem botão.

## 6 · Dois temas («Vela e tinta») — o que medir (não escolher cor aqui)

- Tokens dos 2 temas (`escuro` padrão, `claro` opcional, troca sem flash; `ux\05`/ADR-0009). **Nenhum hex novo.**
- Contraste a provar (SES2/SES5, MED-CONTRASTE): texto de linha e `ap-note` ≥ 4,5:1; selo «Este aparelho» ≥ 4,5:1 no texto e ≥ 3:1 na borda/fundo contra a linha; botões secundários (texto e borda) ≥ 4,5:1 / 3:1; anel de foco ≥ 3:1 contra o fundo adjacente; estado ocupado (`aria-disabled="true"` + texto «Saindo…»; mesma aparência visual de desabilitado) legível (≥ 3:1) e distinguível de habilitado sem depender só de cor (texto muda para «Saindo…» + `aria-busy`).
- A linha atual **não** pode ser marcada só por cor de fundo: o selo textual «Este aparelho» é a marca (a cor é reforço opcional do SES2).
- A divisória entre linhas tem contraste ≥ 3:1 contra o fundo ou é redundante com o espaçamento (não é o único separador).

## 7 · Movimento e `prefers-reduced-motion`

- **Sem animação por padrão** na remoção da linha: a linha some no mesmo frame em que a lista nova é pintada (sem colapso/altura animada). No máximo um `fade` de 100–120 ms no novo botão em massa; com `prefers-reduced-motion: reduce`, **zero** transição (nem fade, nem `transition` de altura).
- Nada de *spinner*: carregando = esqueleto; ação em massa = texto «Saindo…» + `aria-busy` (sem giro obrigatório).
- Sem *scroll animado*, sem *toast* que desliza (os anúncios são na região viva e o resultado fica inline).
- A contagem regressiva do 429 atualiza 1×/s sem animação **num elemento não-live** (`aria-live="off"` / número com `aria-hidden="true"`); a região viva recebe a frase completa **uma vez** com o N inicial (`03` §6).

## 8 · Casos de borda visuais (resolver no desenho)

| Caso | O que o desenho precisa suportar |
|---|---|
| Rótulo longo | «Samsung Internet · Android» (26 chars) e «Aparelho desconhecido» — sem cortar; quebra em 2 linhas se precisar; botão nunca fica sobre o texto no 360 (empilha) |
| 5+ aparelhos | bloco rola com a página (sem lista com scroll interno, sem `max-height`); o botão em massa e a `TX-03` ficam sempre depois de todas as linhas |
| Nome do usuário com 80 chars / e-mail 254 | inalterado (MC-07) — o bloco de sessões não tem e-mail nem nome |
| Texto ampliado a 200% | linhas e botões quebram sem sobrepor; botão em massa continua visível |
| Mesmo rótulo repetido (2 × «Chrome · Android») | cada linha mantém seus metadados; não há numeração |
| Só a atual | C: sem botão em massa; altura do bloco encolhe sem animação |
| Erro de carga + resto de `/conta` | alerta dentro do bloco; `Sair` e `Excluir minha conta` continuam acima/abaixo e funcionais |
| Tema claro/escuro trocado com o bloco aberto | estado se mantém (lista, grupo aberto, contagem do 429) — nada recarrega |
