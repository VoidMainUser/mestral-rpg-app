# 20 · UI · 05 · Contraste, alvos, overflow e foco — o que foi medido (e o que não foi)

- **Card:** H2 · FIX4 (remedição pós-R3) · **Data:** 2026-12-30 · **Lê antes:** H1 `ux\19-landing\02-analysis\04` §5–6 (alvos, pares herdados do DS); DS `ux\05` §3 (75 pares); `ux\18-invite-email-ui\02-analysis\04` (formato de referência).
- **Ferramenta:** `node ux\20-landing-ui\03-dossiers\medir.mjs` — Chromium headless via Playwright (`@playwright/test` de `app\e2e`), `getComputedStyle` + fundo efetivo (caminha até o primeiro `backgroundColor` opaco), WCAG 2.x, nos **2 temas**. **Cada quadro é medido no seu próprio tema** (12 escuro + 12 claro; REV4-07). Raiz: `03-dossiers\prints\medicoes.json`.
- **Convenção:** `[V]` medido agora; `[NV]` não verificado.

## 1 · Contraste — 21 pares de token [V]

| Par | Tipo | Escuro | Claro | Limite | AA |
|---|---|---|---|---|---|
| Texto principal / fundo | texto | 15,63 | 13,78 | 4,5 | ✓ |
| Texto 2 — frase, crédito / fundo | texto | 9,60 | 8,34 | 4,5 | ✓ |
| Texto 2 / superfície 1 | texto | 8,85 | 9,77 | 4,5 | ✓ |
| Texto 2 / superfície 2 | texto | 7,99 | 10,37 | 4,5 | ✓ |
| Texto / superfície 1 (fecho) | texto | 14,41 | 16,15 | 4,5 | ✓ |
| Texto / superfície 2 | texto | 13,01 | 17,14 | 4,5 | ✓ |
| Primária — kicker, rodapé / fundo | texto | 10,10 | **5,11** | 4,5 | ✓ |
| Primária / superfície 1 | texto | 9,32 | 5,99 | 4,5 | ✓ |
| Primária hover / superfície 1 | texto | 10,88 | 7,75 | 4,5 | ✓ |
| Texto sobre primária / primária (CTA primário) | texto | 9,72 | 6,41 | 4,5 | ✓ |
| Texto sobre primária / primária hover | texto | 11,36 | 8,29 | 4,5 | ✓ |
| Texto sobre primária / primária pressionada | texto | **7,33** | 10,57 | 4,5 | ✓ |
| Texto / info-fundo (faixa offline) | texto | 13,31 | 14,91 | 4,5 | ✓ |
| Info / info-fundo (ícone da faixa) | UI | 10,21 | 6,25 | 3 | ✓ |
| Texto / erro-fundo (faixa de erro) | texto | 14,03 | 14,45 | 4,5 | ✓ |
| Erro / erro-fundo (ícone da faixa) | UI | 8,45 | 6,22 | 3 | ✓ |
| Borda do secundário / fundo | UI | 4,60 | **4,38** | 3 | ✓ |
| Borda do secundário / superfície 1 (fecho) | UI | 4,24 | 5,13 | 3 | ✓ |
| Borda do secundário / erro-fundo ([Tentar de novo]) | UI | **4,13** | 4,59 | 3 | ✓ |
| Anel de foco / fundo | UI | 11,99 | 5,22 | 3 | ✓ |
| Anel de foco / superfície 1 | UI | 11,05 | 6,12 | 3 | ✓ |

**Mínimos:** texto — escuro **7,33:1** (texto sobre primária pressionada), claro **5,11:1** (kicker/rodapé âmbar sobre fundo); UI — escuro **4,13:1** (borda do secundário sobre erro-fundo), claro **4,38:1** (borda do secundário sobre fundo). **Falhas AA: 0** nos 2 temas.

## 2 · Contraste — nós de texto dos 24 quadros [V]

Varredura de **todos** os nós de texto visíveis (TreeWalker, fora `script/style/svg/.ms-sr/[hidden]`), cada quadro no seu tema:

| Tema | Quadros | Nós de texto | Mínimo | Onde | Falhas < 4,5 |
|---|---|---|---|---|---|
| escuro | 12 | 290 | **9,6:1** | `ms-land-hero__frase` («A mesa do seu grupo de D&D 5e 2024, …» — `--cor-texto-2` sobre fundo) | **0** |
| claro | 12 | 290 | **5,11:1** | `ms-land-kicker` «D&D 5e 2024 · SRD 5.2.1» (`--cor-primaria` sobre fundo) | **0** |

- O nó mais apertado do escuro agora é a frase do hero (9,6). O antigo mínimo (`ms-evento__hora` «20:41», `--cor-texto-3` sobre S1 = 6,02) era da arte ilustrativa e **saiu com a seção de prova** (REV4-03). O crédito do rodapé usa `--cor-texto-2` (9,60) e não `texto-3` (LD-10).
- Nenhum nó isento (não há `disabled`, `is-carregando`, `ms-esqueleto` na landing).

## 3 · Alvos [V]

| Medida | Valor |
|---|---|
| Controles medidos (a + button, 24 quadros — 92 escuro + 92 claro) | **184** |
| Menor lado encontrado | **44 px** — `a.ms-land-topo__marca` «Mestral» (98×44) |
| CTAs `.ms-btn--48` (altura mínima) | **48 px** |
| Controles < 44 | **0** |
| Ações (`.ms-btn--48`) com altura < 48 | **0** |
| Botão de tema (ícone) | 44×44 |
| Skip-link | h 47 (`padding 12 16` + linha) |
| Links do rodapé | min-height 44 (largura do texto + padding) |
| [Tentar de novo] (LN-04) | 48 |

Conferido no catálogo (§4 do `index.html` → §5 medidas) e no JSON (`alvos`).

## 4 · Overflow e dobra [V]

- **Overflow horizontal:** 0 em todos os 24 quadros (`.fr__tela` `scrollWidth − clientWidth`), 0 nas 4 amostras standalone (`documentElement.scrollWidth − innerWidth`, 360 e 1280).
- **Dobra** (quadros de dobra, 800/720): ver tabela em `04-telas-e-estados.md` §3 — 360: `h1` 108/172/228; [Criar conta] 244/308/364 (< 400 sem faixa; **< 520 com faixa**: 308/364 ✓); [Entrar] 304/368/424 (< 560). 1280: `h1` 102/149/175; CTA 245/292/318 (< 720); `h2` «O que tem na mesa» em **381** (≤ 720).
- **Alturas reais:** LN-01 360 → 1661 · 1280 → 1058; LN-03 360 → 1725 · 1280 → 1105; LN-04 360 → 1781 · 1280 → 1131. Alimentam as molduras «página inteira» do catálogo.
- **Prova:** `figure`/`img` = **0** em 360 e 1280 (REV4-03).

## 5 · Foco, teclado, tema e movimento [V]

Medido na amostra `telas\landing.html` (360; a 1280 é a mesma ordem):

| Medida | Resultado |
|---|---|
| Ordem de Tab (10 tabuláveis) | Pular para o conteúdo → Mestral — início → Mudar para o tema claro → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos → `body` |
| Armadilha de foco | **0** (12º passo cai em `BODY`) |
| `document.activeElement` ao abrir | **BODY** (sem autofocus) |
| Skip-link no 1º Tab | focado, `left 0`, `top 0`, `h 47` (visível) |
| Tema (clique) | `data-tema` escuro→claro; `aria-label` «Mudar para o tema claro»→«Mudar para o tema escuro»; `meta[name=theme-color]` `#12100d` → **`#ece3d0`** |
| `?tema=claro` | `data-tema=claro` e `theme-color` **`#ece3d0`** já no `<head>` (antes do paint — LA-16) |
| `prefers-reduced-motion: reduce` | `.ms-land-hero__marca` `animation-name: none` |
| `<title>` / canonical (amostra) | «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» · `https://mestral-rpg.com.br/` |
| Símbolo do hero / prancha | `#i-dado` 40×40 visível em **360 e 1280**; prancha 240×182 em 1280 (oculta em 360) |
| Com faixa (360) | offline: faixa 64 px, CTA1 308; erro: faixa 120 px, CTA1 364 (teto LA-02 com faixa: < 520 ✓) |

Foco visível: anel global 2 px `--cor-foco` offset 2 (pares medidos: 11,99/5,22 sobre fundo; 11,05/6,12 sobre S1). Quadro LN-05 usa `.is-foco` (mesma regra, forçada) para mostrar o estado nos 2 temas.

## 6 · O que não foi verificado [NV]

- Leitor de tela real (NVDA, JAWS, VoiceOver) — só atributos/ordem conferidos por DOM.
- Safari/iOS (WebKit) e Firefox — só Chromium headless; `@container`, `text-wrap: pretty`, `:focus-visible` têm suporte moderno mas não foram exercitados nesses motores.
- LCP/CLS reais (sem rede, sem bundle) — a landing é estática e sem imagem; não medido campo.
- Teste de ~5 s com pessoas (LA-09).
- Contraste em telas físicas de baixo brilho / modo alto contraste do SO.
- Redirects HTTP do SPA e entregabilidade de e-mail — fora do H2.
- `prefers-color-scheme` (não usado de propósito — ADR-0009: só escolha do dispositivo).
- Capturas reais da Mesa/Ficha — a seção de prova não existe neste pacote (LA-10).

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → todos os números (`contraste`, `alvos`, `dobra`, `com_faixa`, `foco`, `standalone`, `por_quadro`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medicoes-landing-ui.md` → saída comentada do `medir.mjs`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medir.mjs` → script reprodutível
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html` → §5 (tabelas preenchidas a partir do JSON)
