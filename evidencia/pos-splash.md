# Revalidação do card S — splashscreen com o símbolo da marca

- **Data:** 2026-12-29
- **Alvos:** `ux\07-prototipo\index.html` (splash real), `ux\06-mockups\index.html` (S0/S0C), `ux\04-wireframes\index.html` (S0), `ux\05-design-system\index.html` (C23/tokens).
- **Navegador:** Chromium headless `HeadlessChrome/156.0.8078.4` (Windows 11), via **Playwright** (`chromium_headless_shell` 1248). Viewports: **1280×720** (DPR 1) e **360×800** (DPR 2). Temas: escuro (padrão) e claro (`localStorage.mestral.tema = claro` antes do load).
- **Servidor:** `python3 -m http.server 8817 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven`, encerrado ao fim do script (porta livre). Script de medição **fora do repositório** (scratch do perfil); nada de harness no projeto.
- **Como cada medição foi feita:** `addInitScript` instala um laço `requestAnimationFrame` que marca o primeiro frame com `#splash` visível e o primeiro frame em que ele está oculto (`hidden`/`display:none`); o JS do protótipo usa `--splash-duracao: 1000ms` + fade de `--dur-media` (180 ms). Cores lidas de `getComputedStyle`; caixas de `getBoundingClientRect()`. `pageerror` + `console.error` coletados em todas as páginas → **0 erros JS**.
- **Arquivo bruto das medições:** `evidencia\pos-splash\medicoes.json`.

## 1 · Protótipo — splash real no cold start (aba/sessão nova)

| Viewport · tema | Splash visível | Do início da navegação até sumir | Fundo computado | Símbolo (`#i-dado`) | Wordmark | Caixa / centro | Overflow X | `#app` montado por baixo | Erros JS |
|---|---|---|---|---|---|---|---|---|---|
| 360×800 · escuro | **1006 ms** | 1115 ms | `rgb(18,16,13)` | `rgb(240,178,74)` · 96×96 px · `use #i-dado` | «Mestral» `rgb(242,232,213)` · Georgia 34 px | 240 px · centro **180/360** | 0 | sim | 0 |
| 360×800 · claro | **998 ms** | 1051 ms | `rgb(236,227,208)` | `rgb(130,84,10)` · 96×96 px · `use #i-dado` | «Mestral» `rgb(31,24,14)` · Georgia 34 px | 240 px · centro **180/360** | 0 | sim | 0 |
| 1280×720 · escuro | **1006 ms** | 1059 ms | `rgb(18,16,13)` | `rgb(240,178,74)` · 96×96 px · `use #i-dado` | «Mestral» `rgb(242,232,213)` · Georgia 34 px | 240 px · centro **640/1280** | 0 | sim | 0 |
| 1280×720 · claro | **987 ms** | 1045 ms | `rgb(236,227,208)` | `rgb(130,84,10)` · 96×96 px · `use #i-dado` | «Mestral» `rgb(31,24,14)` · Georgia 34 px | 240 px · centro **640/1280** | 0 | sim | 0 |

- **Auto-dispensa:** máximo medido de splash **visível** = **1006 ms** (≤ 1,2 s do AC-106); do início da navegação (0 ms) até sumir: máximo **1115 ms**.
- **ARIA:** `role="status"`, `aria-label="Mestral — abrindo"`, texto `.ms-sr` «Abrindo o Mestral…» presentes nos quatro casos; nenhum controle focável dentro do splash; `#app` já renderizado enquanto o splash está visível (título `Minhas campanhas · Mestral RPG`).
- **Contraste (pares do lockup):** símbolo/fundo — escuro **10,10:1**, claro **5,11:1**; wordmark/fundo — escuro **15,63:1**, claro **13,78:1** (pares já medidos na tabela 3 do DS; cores computadas conferidas acima).

### Frequência — 1× por sessão do app

| Ação | Resultado medido |
|---|---|
| 1ª abertura (sessão nova, 360×800) | splash aparece; `sessionStorage['mestral.splash.visto'] = "1"`; auto-dispensa em 1006 ms |
| **F5** na mesma aba | **não aparece**: `html.sem-splash`, `#splash.hidden = true`, `display:none`; `#app` montado |
| **Aba nova** (mesmo contexto/navegador) | **aparece de novo** (sessão nova): `visível = true`; some sozinho em 992 ms (`hiddenAt 1048,7 ms − firstVisible 56,5 ms`) |

### Dispensa manual (cold start, 360×800, medido até `#splash.hidden`)

| Gesto | Splash oculto após | App depois | Foco depois |
|---|---|---|---|
| **Toque/clique** (mouse em 180,400) | **199 ms** | `#/campanhas` montado | `BODY` (o clique não deixa foco preso no splash) |
| **Enter** | **199 ms** | `#/campanhas` montado | `H1` (foco do app, AC-016) |
| **Esc** | **182 ms** | `#/campanhas` montado | `H1` |

(O tempo inclui o fade de 180 ms; a camada continua interceptando ponteiros durante o fade — sem click-through acidental.)

### `prefers-reduced-motion: reduce` (emulado pelo Playwright)

| Medição | Resultado |
|---|---|
| `matchMedia('(prefers-reduced-motion: reduce)')` | `true` |
| `getComputedStyle(.ms-splash .ms-marca).animationName` | **`none`** |
| `getComputedStyle(.ms-splash).animationName` | **`none`** |
| Dispensa manual (Esc) | oculto em **44 ms** (poll de 30 ms; **sem fade**, `is-saindo` ausente) |
| Auto-dispensa (1280×720) | splash visível **986 ms** → some sozinho (sem animação) |

### Replay (Demo → Abertura → Rever splash / Roteiro passo 12)

- `window.SPLASH.mostrar()` reexibe o splash real (`position: fixed`, `z-index: 70`, visível), e `dispensar()` o oculta (`hidden = true`).
- `ROTEIRO.length = 12` (novo passo 12 = splash); o diálogo do Roteiro diz «12 paradas».
- `SPLASH.duracaoTotal()` lê `--splash-duracao` (1000 ms) do `:root`.

## 2 · Mockups (`ux\06-mockups\index.html`)

- Contadores vivos: **25 telas · 50 quadros** (`#mk-n-telas` 25, `#mk-n-quadros` 50, `#mk-idx-n` 25, **100 links** no índice); 50 `div.fr` (25 × 360×800, 25 × 1280×720), todos com caixa exata (1:1), **0 rolagem horizontal** em 1440.
- Temas: **10 quadros claros** (M3, C1, C2, C5 + **S0C**) e **40 escuros**; alternadores: 50 grupos / 100 botões.
- **S0 (escuro)**: 360×800 e 1280×720 — fundo `rgb(18,16,13)`, símbolo `rgb(240,178,74)`, `use #i-dado`, wordmark «Mestral» `rgb(242,232,213)`, lockup centralizado (180/360 e 640/1280), `.ms-splash` `position:absolute` dentro do frame, animação `none`.
- **S0C (claro)**: fundo `rgb(236,227,208)`, símbolo `rgb(130,84,10)`, wordmark `rgb(31,24,14)`, mesmo `#i-dado`, mesma centralização.
- Prints: `mockup-S0-escuro-360.png`, `mockup-S0-escuro-1280.png`, `mockup-S0C-claro-360.png`, `mockup-S0C-claro-1280.png`.

## 3 · Wireframes (`ux\04-wireframes\index.html`)

- **58 seções** (`section.screen`), 58 links no índice, `[data-total-telas]` = **58**; **0 rolagem horizontal** em 1440.
- **S0** presente (grupo Abertura, antes de E1): 2 frames (360×800 e 1280×720), símbolo lo-fi (mesma geometria do `#i-dado`, em cinza), wordmark «Mestral», nota de comportamento, **8 blocos de anotação** (em ~5 s, foco, comportamento, segundo nível, marcadores, quatro estados, 360×800/alvos, próximas telas). Print: `wireframe-S0-360.png`.

## 4 · Design system (`ux\05-design-system\index.html`)

- Contadores vivos: **100 tokens** no `:root` (97 + `--splash-simbolo`, `--splash-duracao`, `--z-splash`), **23 componentes** (C1…C23); tabela de contraste **53 × 2** e alvos **18 × 2** continuam passando no próprio JS (0 falhas, sem pares novos).
- **C23** presente: título «Marca «Vela e tinta» e splash de abertura (cold start)»; marca com `use #i-dado` (96 px, `rgb(240,178,74)`) + «Mestral» (Georgia 34 px, `rgb(242,232,213)`); mini-palco do splash com fundo `rgb(18,16,13)` e `position: absolute` (contido no palco, sem cobrir a página); ícone exportável (72 px).
- Tema claro aplicado na página: símbolo `rgb(130,84,10)`, wordmark `rgb(31,24,14)`, splash `rgb(236,227,208)` — os mesmos nomes de token.
- **0 overflow horizontal** em 1440. Print: `ds-C23.png`.

## 5 · Prints (11 PNG em `evidencia\pos-splash\`)

- `360x800-splash-escuro.png` · `360x800-splash-claro.png` · `1280x720-splash-escuro.png` · `1280x720-splash-claro.png` — splash real do protótipo nos dois viewports e temas.
- `360x800-reduced-motion-apos-dispensa.png` — app depois da dispensa com `prefers-reduced-motion`.
- `mockup-S0-escuro-360.png` · `mockup-S0-escuro-1280.png` · `mockup-S0C-claro-360.png` · `mockup-S0C-claro-1280.png` — quadros 1:1 dos mockups.
- `wireframe-S0-360.png` — wireframe lo-fi do S0.
- `ds-C23.png` — bloco C23 no design system.

## 6 · O que esta revalidação **não** verificou

- **Leitor de tela real** (NVDA/VoiceOver/TalkBack): só atributos/`aria` e texto `.ms-sr` conferidos em DOM.
- **`safe-area` real** e **Safari/iOS**: `env(safe-area-inset-*)` está no CSS do splash; sem aparelho com recorte não foi medido.
- **PWA instalado**: splash nativo do sistema operacional na abertura de um PWA instalado e o manifest real (ícone 192/512) são da **Fase B** (sem build nesta fase); o SVG exportável está no C23.
- **Toque real em aparelho físico**: dispensa testada por clique de mouse e teclado (Chrome headless) — o evento é `pointerdown`.
- **Firefox / zoom 200% / alto contraste**: não testados (seguem como no restante do pacote).

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md
 -> Spec do splash (símbolo, frequência, tempo, dispensa, acessibilidade, PWA)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html
 -> `#splash`, `SPLASH` (12b), script do `<head>` (`mestral.splash.visto`), Demo «Rever splash», Roteiro passo 12
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash\medicoes.json
 -> valores brutos de todas as medições desta página
