# Medições — Auth UI (U2) · dados brutos

- **Card:** U2 · **Data:** 2026-12-30 · **Ambiente:** Windows 11 · Chromium 159 (Playwright 1.62, headless) · janela **1440×900** no catálogo · amostras em **360×800** e **1280×720**.
- **Alvo:** `ux\14-auth-ui\index.html` (84 quadros `.fr`, cada um com `.fr__tela[data-tema]` 360×800 ou 1280×720) e `ux\14-auth-ui\telas\*.html`.
- **Dados brutos:** `ux\14-auth-ui\03-dossiers\prints\medicoes.json` (por quadro e por tema: cada nó de texto com razão e tamanho, cada controle com largura/altura, `scrollHeight`, alturas de `h1` e 1ª ação).
- **Antes de medir:** `*,*::before,*::after{transition:none!important;animation:none!important}` (senão `getComputedStyle` devolve o valor em trânsito da cor — foi uma armadilha real).

## 1 · Método da varredura do DOM

Para cada quadro (`#fr-…`) e cada tema (`escuro`, `claro`):

1. `tela.setAttribute('data-tema', tema)` e espera o layout assentar.
2. Percorre `NodeFilter.SHOW_TEXT` dentro de `.fr__tela`:
   - ignora texto vazio, `display:none`, `visibility:hidden` e `.ms-sr`;
   - pega `getComputedStyle(el).color` e o **fundo efetivo** subindo a árvore até o primeiro `background-color` com alfa > 0,05;
   - razão WCAG 2.x (luminância relativa);
   - limite: 3:1 se `font-size ≥ 24 px` ou (`≥ 18,66 px` e `font-weight ≥ 700`); senão 4,5:1;
   - isenta `[disabled]`, `[aria-disabled]`, `.is-desabilitado`, `.ms-esqueleto` (registra a razão, não conta como falha).
3. Percorre `a, button, input, select, textarea` visíveis: `getBoundingClientRect()` → menor lado; marca `< 44` e, para `.ms-btn--48`/`.ms-btn-google`, marca altura `< 48`.
4. Registra `h1` e 1ª ação (`.ms-btn-google`, `.ms-btn--primario`, `.ms-auth__acoes .ms-btn`) com `top` relativo à moldura; `scrollHeight`/`clientHeight` e `scrollWidth`/`clientWidth` da moldura.

## 2 · Pares de token (fórmula WCAG 2.x sobre os valores de token)

| Par | Tokens | Escuro | Veredito | Claro | Veredito |
|---|---|---|---|---|---|
| Texto principal sobre fundo | `--cor-texto` / `--cor-fundo` | 15,63:1 | AA ✓ | 13,78:1 | AA ✓ |
| Texto principal sobre cartão (S1) | `--cor-texto` / `--cor-superficie-1` | 14,41:1 | AA ✓ | 16,15:1 | AA ✓ |
| Texto principal sobre campo (S2) | `--cor-texto` / `--cor-superficie-2` | 13,01:1 | AA ✓ | 17,14:1 | AA ✓ |
| Texto secundário (apoio) sobre fundo | `--cor-texto-2` / `--cor-fundo` | 9,60:1 | AA ✓ | 8,34:1 | AA ✓ |
| Texto secundário sobre cartão (S1) | `--cor-texto-2` / `--cor-superficie-1` | 8,85:1 | AA ✓ | 9,77:1 | AA ✓ |
| Texto secundário sobre campo (S2) | `--cor-texto-2` / `--cor-superficie-2` | 7,99:1 | AA ✓ | 10,37:1 | AA ✓ |
| Texto terciário (divisor, dica) sobre fundo | `--cor-texto-3` / `--cor-fundo` | 6,53:1 | AA ✓ | 5,64:1 | AA ✓ |
| Texto terciário (nota, divisor) sobre cartão (S1) | `--cor-texto-3` / `--cor-superficie-1` | 6,02:1 | AA ✓ | 6,61:1 | AA ✓ |
| Placeholder sobre campo (S2) | `--cor-texto-3` / `--cor-superficie-2` | 5,44:1 | AA ✓ | 7,02:1 | AA ✓ |
| Rótulo do campo sobre cartão (S1) | `--cor-texto-2` / `--cor-superficie-1` | 8,85:1 | AA ✓ | 9,77:1 | AA ✓ |
| Texto sobre botão primário (Entrar / Criar conta) | `--cor-texto-sobre-primaria` / `--cor-primaria` | 9,72:1 | AA ✓ | 6,41:1 | AA ✓ |
| Texto sobre primário em hover | `--cor-texto-sobre-primaria` / `--cor-primaria-hover` | 11,36:1 | AA ✓ | 8,29:1 | AA ✓ |
| Texto sobre primário pressionado | `--cor-texto-sobre-primaria` / `--cor-primaria-pressionada` | 7,33:1 | AA ✓ | 10,57:1 | AA ✓ |
| Botão-link / kicker sobre fundo (360) | `--cor-primaria` / `--cor-fundo` | 10,10:1 | AA ✓ | 5,11:1 | AA ✓ |
| Botão-link / kicker sobre cartão (S1, 1280) | `--cor-primaria` / `--cor-superficie-1` | 9,32:1 | AA ✓ | 5,99:1 | AA ✓ |
| Botão-link em hover sobre cartão (S1) | `--cor-primaria-hover` / `--cor-superficie-1` | 10,88:1 | AA ✓ | 7,75:1 | AA ✓ |
| Google: rótulo sobre a superfície do botão | `--cor-google-texto` / `--cor-google-fundo` | 14,47:1 | AA ✓ | 16,63:1 | AA ✓ |
| Google: rótulo em hover | `--cor-google-texto` / `--cor-google-fundo-hover` | 12,83:1 | AA ✓ | 15,78:1 | AA ✓ |
| Erro de campo sobre cartão (S1) | `--cor-erro` / `--cor-superficie-1` | 8,68:1 | AA ✓ | 6,95:1 | AA ✓ |
| Erro de campo sobre fundo (360) | `--cor-erro` / `--cor-fundo` | 9,42:1 | AA ✓ | 5,93:1 | AA ✓ |
| Título do alerta sobre fundo de erro | `--cor-erro` / `--cor-erro-fundo` | 8,45:1 | AA ✓ | 6,22:1 | AA ✓ |
| Texto do alerta sobre fundo de erro | `--cor-texto` / `--cor-erro-fundo` | 14,03:1 | AA ✓ | 14,45:1 | AA ✓ |
| Aviso (403) sobre fundo de aviso | `--cor-aviso` / `--cor-aviso-fundo` | 9,61:1 | AA ✓ | 6,10:1 | AA ✓ |
| Texto do aviso sobre fundo de aviso | `--cor-texto` / `--cor-aviso-fundo` | 12,65:1 | AA ✓ | 15,47:1 | AA ✓ |
| Sucesso sobre fundo de sucesso | `--cor-sucesso` / `--cor-sucesso-fundo` | 8,95:1 | AA ✓ | 5,61:1 | AA ✓ |
| Texto do sucesso sobre fundo de sucesso | `--cor-texto` / `--cor-sucesso-fundo` | 12,73:1 | AA ✓ | 15,16:1 | AA ✓ |
| Info (motivo) sobre fundo de info | `--cor-info` / `--cor-info-fundo` | 10,21:1 | AA ✓ | 6,25:1 | AA ✓ |
| Texto do motivo sobre fundo de info | `--cor-texto` / `--cor-info-fundo` | 13,31:1 | AA ✓ | 14,91:1 | AA ✓ |
| Requisito cumprido: ✓ sobre cartão (S1) | `--cor-sucesso` / `--cor-superficie-1` | 10,13:1 | AA ✓ | 5,98:1 | AA ✓ |
| Requisito pendente: círculo sobre cartão (S1) | `--cor-texto-3` / `--cor-superficie-1` | 6,02:1 | AA ✓ | 6,61:1 | AA ✓ |
| Texto desabilitado sobre S2 (isento — WCAG 1.4.3) | `--cor-texto-desabilitado` / `--cor-superficie-2` | 4,07:1 | isento | 3,35:1 | isento |
| Anel de foco sobre fundo | `--cor-foco` / `--cor-fundo` | 11,99:1 | AA ✓ | 5,22:1 | AA ✓ |
| Anel de foco sobre cartão (S1) | `--cor-foco` / `--cor-superficie-1` | 11,05:1 | AA ✓ | 6,12:1 | AA ✓ |
| Anel de foco sobre campo (S2) | `--cor-foco` / `--cor-superficie-2` | 9,98:1 | AA ✓ | 6,49:1 | AA ✓ |
| Borda do campo sobre o próprio campo (S2) | `--cor-borda-campo` / `--cor-superficie-2` | 3,83:1 | AA ✓ | 5,45:1 | AA ✓ |
| Borda do campo sobre cartão (S1) | `--cor-borda-campo` / `--cor-superficie-1` | 4,24:1 | AA ✓ | 5,13:1 | AA ✓ |
| Borda de erro do campo sobre S2 | `--cor-erro` / `--cor-superficie-2` | 7,84:1 | AA ✓ | 7,38:1 | AA ✓ |
| Linha do divisor «ou» sobre fundo | `--cor-linha` / `--cor-fundo` | 1,59:1 | isento | 1,28:1 | isento |
| Linha do divisor sobre cartão (S1) | `--cor-linha` / `--cor-superficie-1` | 1,47:1 | isento | 1,51:1 | isento |
| Google: borda do botão sobre cartão (S1) | `--cor-google-borda` / `--cor-superficie-1` | 5,50:1 | AA ✓ | 4,16:1 | AA ✓ |
| Google: borda do botão sobre fundo (360) | `--cor-google-borda` / `--cor-fundo` | 5,97:1 | AA ✓ | 3,55:1 | AA ✓ |
| Google: superfície do botão sobre cartão (S1) | `--cor-google-fundo` / `--cor-superficie-1` | 1,06:1 | isento | 1,09:1 | isento |

## 3 · Varredura do DOM — totais

| | Escuro | Claro |
|---|---|---|
| Quadros varridos | 84 | 84 |
| Nós de texto visíveis | 858 | 858 |
| Menor razão | 6,02:1 | 5,11:1 |
| Falhas (< 4,5:1 / < 3:1 grande) | 0 | 0 |
| Controles medidos | 576 | 576 |
| Menor lado | 44 px | 44 px |
| Controles < 44 px | 0 | 0 |
| Ações de 48 px | 110 | 110 |
| Ações de 48 px com altura < 48 | 0 | 0 |
| `scrollWidth > clientWidth` | 0 | 0 |
| Quadros que rolam na vertical | 16 | 16 |

**Onde estão as menores razões:**
- Escuro 6,02:1 — «ou entre com e-mail e senha» (`.ms-auth-divisor`, `--cor-texto-3` sobre `--cor-superficie-1` no cartão de `fr-av-01-padrao-1280`).
- Claro 5,11:1 — «Mestral · D&D 5e 2024» (`.ms-auth__kicker`, `--cor-primaria` sobre `--cor-fundo` em `fr-av-01-padrao-360`) e «Licença e créditos».

**Contagens por componente (controles):** botões Google 48 · submits 48 · botão de tema 44 · [Mostrar]/[Ocultar] 44×~70 · links de saída 44 de altura · rodapé 44 · botões dentro de alerta 44.

## 4 · Dobra em 360×800 (estado padrão de cada tela)

| Tela | h1 (px) | 1ª ação (px) | Observação |
|---|---|---|---|
| AV-01 | 96 | 142 | Google é o 1º alvo — 1 ação principal visível em ~5 s |
| AV-02 | 72 | 463 | 3 campos antes do submit (U1 §2): a ação fica em 463 px, dentro dos 800 |
| AV-03 | 72 | 236 | [Reenviar link] |
| AV-04 | 72 | 252 | [Enviar link] |
| AV-05 | 72 | 214 | [Reenviar link] |
| AV-06 | 72 | — | automático (sem ação) — o esqueleto/estado é a ação |
| AV-07 | 72 | 296 | 1 campo antes do submit |
| AV-08 | 96 | 509 | 3 campos antes do submit (U1 §2) |
| AV-09 | 72 | 519 | 3 campos antes do submit (U1 §2) |
| AV-10 | 96 | 426 | 2 campos antes do submit |

## 5 · Quadros que rolam dentro da moldura

| Quadro | Rola (excesso) |
|---|---|
| `fr-av-09-email-taken-1280` | +302 px |
| `fr-av-02-erro-geral-1280` | +197 px |
| `fr-av-02-erro-campo-1280` | +163 px |
| `fr-av-09-email-taken-360` | +146 px |
| `fr-av-09-padrao-1280` | +145 px |
| `fr-av-02-padrao-1280` | +114 px |
| `fr-av-02-enviando-1280` | +114 px |
| `fr-av-01-erro-403-1280` | +107 px |
| `fr-av-08-erro-campo-1280` | +97 px |
| `fr-av-01-erro-campo-1280` | +49 px |
| `fr-av-08-padrao-1280` | +47 px |
| `fr-av-02-erro-geral-360` | +46 px |
| `fr-av-01-erro-google-1280` | +33 px |
| `fr-av-01-erro-geral-1280` | +31 px |
| `fr-av-02-erro-campo-360` | +13 px |
| `fr-av-01-erro-429-1280` | +11 px |

## 6 · Testes de interação nas amostras standalone

| Teste | Entrada | Resultado |
|---|---|---|
| [Mostrar] → [Ocultar] | `telas\entrar.html`, `#f-senha` = «mesa longa 24» | `type: password→text`, texto «Mostrar»→«Ocultar», `aria-pressed` `false→true`, `aria-label` «Mostrar senha»→«Ocultar senha»; volta ao estado inicial no 2º clique |
| Tema | clique em `#btn-tema` | `html[data-tema]` = `claro`, `localStorage.mestral.tema` = `claro`, `aria-label` «Tema: escuro» |
| Requisitos | `#f-senha` = «mesa longa» (10) / «mesa longa 24» (13) | `.ms-req-senha__item.is-ok` e `<use href="#i-check">` |
| Foco inicial | `telas\entrar.html` | `document.activeElement` = `H1.ms-auth__titulo` (não um campo) |
| 360 / 1280 | `telas\entrar.html` e `?tema=claro` | `scrollWidth == clientWidth`; 360 → marca no topo, cartão transparente; 1280 → marca no cartão, 440 px, `rgb(28,25,21)` / `rgb(250,245,233)` |
| `?tema=claro` | URL | `html[data-tema="claro"]` aplicado antes do paint |
| Console | catálogo + amostras | 0 erros |

## 7 · Limites

- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack) e árvore de acessibilidade do CDP; Safari/iOS (`safe-area`, `100dvh`, teclado virtual, `visualViewport`, zoom de campo); Firefox (`color-mix`, `@container`); zoom 200 %; alto contraste do Windows; tempo real de resposta do servidor e entregabilidade de e-mail (U4/dono); splash nativo do PWA (Fase B).
- A varredura mede **quadros estáticos** (estado congelado). Interação viva foi testada só nas 10 amostras standalone (tabela §6).
- `medicoes.json` é a fonte de todos os números deste arquivo e do `index.html` §5.
