# 12 · Splashscreen de abertura — marca «Vela e tinta» (card S)

> **O que é.** A abertura do app (web e mobile, e no PWA instalado) com o **símbolo da marca**: o **hexágono em linha** ao lado do wordmark **«Mestral»**, sobre o fundo «Vela e tinta». Foi pedido pelo dono depois do Gate 0. Este documento é a spec curta; o componente é o **C23** do design system (`ux\05-design-system\index.html`), o desenho está nos wireframes (`S0`, `ux\04`), nos mockups (`S0`/`S0C`, `ux\06`) e o splash **real** está no protótipo (`ux\07`, `#splash`). Critério: **AC-106** em `ux\08-criterios-aceite.md`.

## 1 · O símbolo usado (e onde ele está)

**Não foi criado nenhum símbolo novo.** O símbolo é o que já existia no pacote:

| Onde | O que é |
|---|---|
| `ux\05-design-system\index.html` — sprite, `<symbol id="i-dado" viewBox="0 0 24 24">` (3 `<path>`) | **Fonte da geometria**: contorno hexagonal «pointy-top» + hexágono concêntrico + 6 nervuras radiais, traço 1,8, `currentColor`. É o glifo que já desenha o ícone de rolagem e o **lockup da marca** nos cabeçalhos. |
| `ux\06-mockups\index.html` — `pl-marca` (cabeçalhos públicos) e `ic('dado', 22)` | Lockup já desenhado: `<use href="#i-dado">` em `--cor-primaria` + «Mestral» em `--fonte-titulo` `--peso-maximo`. **É a mesma dupla que o dono mandou na imagem de referência** (hexágono âmbar à esquerda + «Mestral» em serifa; inspiração visual, não copiada para o projeto). |
| `ux\07-prototipo\index.html` — `.pub-marca` (mesmo `ic('dado', 22)` + «Mestral») | Mesmo lockup no shell público do protótipo. |
| `ux\05-design-system\index.html` — **C23** (`.ms-marca`, `.ms-splash`, `.ms-marca__simbolo`, `.ms-marca__nome`) | Componente novo do splash, consumindo **o mesmo `#i-dado`** (<use>). O SVG exportável do ícone PWA (mesmos 3 `path`, fundo tinta + traço âmbar) está na anatomia do C23. |
| Capas: `ux\12` (este), `wireframes\S0`, `mockups\S0` (escuro) e `S0C` (claro), protótipo `#splash` | Todos usam a mesma geometria; o wireframe lo-fi só a desenha em cinza (sem cor de marca). |

**Composição do splash (decidida):** símbolo (hexágono) à esquerda + wordmark **«Mestral»** à direita, alinhados pelo centro. **Sem subtítulo «RPG»** — a marca é «Mestral» (o título do documento e o rodapé dizem «Mestral RPG»); o `aria-label` diz «Mestral — abrindo». Nada de slogan, moldura, gradiente ou sombra.

**Cores / tokens (só tokens, nenhum hex solto):**
- Escuro (padrão): símbolo `--cor-primaria` `#f0b24a` sobre `--cor-fundo` `#12100d` — **10,10:1**; wordmark `--cor-texto` `#f2e8d5` sobre fundo — **15,63:1** (pares já medidos na tabela 3 do DS).
- Claro (`html[data-tema="claro"]`, opção do dispositivo — ADR-0009): símbolo `--cor-primaria` `#82540a` sobre `--cor-fundo` `#ece3d0` — **5,11:1**; wordmark `--cor-texto` `#1f180e` — **13,78:1**. AA nos dois temas.
- Tamanho: símbolo `--splash-simbolo: 96px`; wordmark `--t-3xl` 34px (o display de abertura da escala tipográfica). Largura total do lockup ≈ 235 px → cabe em 360 px com margem.

## 2 · Spec do splash

| Item | Decisão |
|---|---|
| **Quando aparece** | Só no **cold start**: abrir o app (web ou mobile) ou abrir uma **sessão nova**. **1× por sessão do app** — chave `sessionStorage.mestral.splash.visto = "1"` (nova aba/janela = sessão nova; recarregar a mesma aba = **não** repete; navegação interna nunca repete). A decisão é tomada no `<head>`, antes do primeiro paint. |
| **Duração** | **Auto-dispensa em ~1 s**: `--splash-duracao: 1000ms` de exibição total, incluindo o fade de saída (`--dur-media` 180 ms começa em 820 ms) — dentro do teto de **1,2 s** do AC-106. Medido no protótipo: ver `evidencia\pos-splash.md`. |
| **Dispensa manual** | **Toque/clique** em qualquer ponto da tela; **Enter**, **Esc** ou **Espaço** (global). Enter/Espaço fazem `preventDefault` para não acionar por acidente o primeiro controle do app. Ao sair, a camada é escondida (`hidden`) e o foco **não** é roubado. |
| **Nunca bloqueia** | O app é renderizado **por baixo** desde o primeiro paint; o splash é só uma camada `position: fixed; inset: 0; z-index: var(--z-splash)` irmã do `#app`. Não é diálogo, não desabilita o app, não prende foco (Tab segue para o app). Ao dispensar, a tela seguinte (Entrar/Campanhas/Mesa) já está pronta e assume. |
| **Temas** | Escuro (padrão) e claro (`html[data-tema="claro"]`) pelos **mesmos tokens**. O tema é aplicado no `<head>` antes do paint (ADR-0009) → o splash **nasce no tema certo, sem piscar**. |
| **`prefers-reduced-motion`** | `reduce` → **sem animação**: sem escala/fade de entrada do lockup, sem fade de saída (removido direto no fim do tempo). Regra global do DS + regra explícita em `.ms-splash`. |
| **Não pisca** | Fundo do splash é opaco desde o primeiro paint (sem fade-in do fundo); a sessão e o tema são decididos no `<head>` (classe `.sem-splash` esconde o splash antes de qualquer paint; `data-tema` já posto). |
| **Acessibilidade** | Contêiner `role="status"` + `aria-label="Mestral — abrindo"`; o lockup visual é `aria-hidden` e há texto `.ms-sr` «Abrindo o Mestral…». Não é `role="dialog"`, sem `aria-modal`, **sem armadilha de foco**. Nenhum controle focável dentro do splash. Contraste AA medido nos dois temas (acima). Sem animação essencial. |
| **Safe-area** | `padding` do splash soma `env(safe-area-inset-top)` e `env(safe-area-inset-bottom)`; o lockup fica centralizado na área útil. |
| **Offline** | CPU/CSS puro: sprite SVG inline, fontes do sistema, zero rede. O splash aparece e some igualmente sem conexão; não espera servidor e não bloqueia a leitura guardada no aparelho. O splash **não depende** de service worker (Fase B). |
| **PWA** | O mesmo símbolo (`#i-dado`, 3 paths) é o **ícone instalável** do manifest — SVG exportável no C23 (192 e 512 px, fundo tinta, traço âmbar). Splash nativo do SO no PWA instalado é a Fase B; o fluxo in-app é este. |
| **Frequência (decisão)** | **1× por sessão do app** (`sessionStorage`). Alternativas descartadas abaixo. |

## 3 · Onde está cada artefato

- **DS** (`ux\05-design-system\index.html`): tokens novos `--splash-simbolo: 96px`, `--splash-duracao: 1000ms`, `--z-splash: 70`; componente **C23** (`.ms-marca`, `.ms-splash`, `.ms-sr`) com palco, anatomia (`aria`, foco, SVG exportável) e estado nos dois temas; §2.8/2.10 atualizados; README do DS com C23.
- **Wireframes** (`ux\04-wireframes\index.html`): tela **S0 — Splashscreen — abertura (cold start)** no grupo **Abertura** (antes de E1), nos dois viewports (360×800 e 1280×720), com anotação completa (em ~5 s, foco, comportamento, estados, alvos, próximo). `58 telas` (JS conta; meta/README atualizados).
- **Mockups** (`ux\06-mockups\index.html`): **S0 — Splash (escuro, padrão)** e **S0C — Splash (claro)** no grupo Abertura, cada um em 360×800 e 1280×720 (quadros 1:1, estáticos); `25 telas · 50 quadros`; README atualizado.
- **Protótipo** (`ux\07-prototipo\index.html`): splash **real** no carregamento (`#splash`, C23), com tema claro/escuro, dispensável, `prefers-reduced-motion`; **Demo → Abertura (splash) → Rever splash** e **Roteiro, passo 12**; README atualizado.
- **Critérios** (`ux\08-criterios-aceite.md`): **AC-106** (novo) + passo **P-64** no roteiro.
- **Evidência**: `evidencia\pos-splash.md` (+ prints em `evidencia\pos-splash\`).

## 4 · Nota de decisão (não é ADR)

**Decisão:** splash de abertura **não modal**, com o lockup da marca, **1× por sessão**, auto-dispensa em ~1 s e dispensa manual, nos dois temas, sem bloquear o app.

**Alternativas consideradas:**
1. **Sem splash** (abrir direto no app). Simples, mas o dono pediu o splash e a abertura é o primeiro contato com a marca; descartada.
2. **Splash como tela de espera até o app carregar** (bloqueante, spinner até o boot). Contraria «nunca bloqueia o app» e transforma uma abertura de ~0 ms (arquivo único local) em espera artificial; descartada.
3. **Splash em toda navegação/rota** (`location.hash`). Vira ruído e atrasa 1 gesto de mesa; descartada — só cold start.
4. **Splash a cada recarregamento** (`localStorage`/sem `sessionStorage`). F5 durante a noite repetiria a abertura toda vez; descartada — **1× por sessão do app** (`sessionStorage`, nova aba = sessão nova).
5. **Wordmark «Mestral RPG» em duas linhas / com subtítulo «RPG»**. O dono mandou a imagem com **«Mestral»** em serifa ao lado do hexágono; mantém-se a marca como ela é, sem subtítulo (menos é mais); descartada.
6. **Novo símbolo / outro ícone**. Proibido pela direção: o símbolo é o existente (`#i-dado`) — o mesmo do lockup dos cabeçalhos e do ícone PWA; descartada.

**Por que a escolhida vence:** cumpre o pedido do dono com **zero desenho novo**, usa **só tokens** (dois temas de graça), **não bloqueia** (o app monta por baixo), respeita `prefers-reduced-motion`, é acessível (status, sem armadilha de foco, AA) e tem custo de um arquivo estático (sem rede, sem build).

**Fronteira (não é ADR):** não altera arquitetura de informação, abas, tema claro (ADR-0009) nem direção visual (ADR-0006); é uma camada de abertura do componente C23.

## 5 · Verificação e limites

Revalidado em **Chromium headless (Playwright, 159/156)** nos viewports **360×800** e **1280×720**, nos dois temas: splash aparece no cold start, dispensa sozinho em ≤ 1,2 s (medido), dispensa por click/Enter/Esc, **não** repete na mesma sessão (F5) e repete em sessão nova; `prefers-reduced-motion` sem animação; 0 erro JS; 0 overflow horizontal; contraste dos pares do lockup nos dois temas (10,10:1 / 5,11:1; wordmark 15,63:1 / 13,78:1). Números em `evidencia\pos-splash.md`.

**Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), `safe-area` real em aparelho com recorte, Safari/iOS, splash nativo do SO na abertura de um PWA instalado (Fase B), PWA/manifest real (sem build nesta fase).

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html
 -> C23 (marca + splash), `#i-dado` (sprite), tokens `--splash-simbolo`, `--splash-duracao`, `--z-splash`; SVG exportável do ícone PWA na anatomia do C23
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html
 -> tela S0 (grupo Abertura), anotação de foco/comportamento/estados; `frame()` modo `splash`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html
 -> quadros S0 (escuro) e S0C (claro) em 360×800 e 1280×720
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html · README.md
 -> `#splash`, `SPLASH` (12b), head script da sessão, Demo «Rever splash», Roteiro passo 12
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md
 -> AC-106 e P-64
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash.md
 -> medições e prints da revalidação

## 6 · Nota de atualização do app instalado (card PU — não muda o splash)

O ciclo de atualização do PWA (service worker novo em espera → aviso «Nova versão disponível» / «Há uma nova versão.» com `aria-live="polite"` → reload único após o usuário confirmar) está descrito em `app\docs\fase-b\pwa-update.md` e medido em `evidencia\pos-fase-b\pwa-update.md`. O aviso usa a mesma família visual de sistema (`.ms-banner`/`.ms-toast`/tokens de superfície e informação) e **não altera** o splashscreen, o C23 nem o fluxo de abertura descritos neste documento.
