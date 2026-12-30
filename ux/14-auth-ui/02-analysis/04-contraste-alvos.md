# 04 · Contraste AA e alvos ≥ 44 (medidos nos dois temas)

- **Card:** U2 · **Data:** 2026-12-30 · **Saída bruta:** `03-dossiers\medicoes-auth-ui.md` + `03-dossiers\prints\medicoes.json`
- **Ferramenta:** Chromium 159 headless (Playwright 1.62), janela 1440×900, sem cache, com transições/animações desligadas.
- **Método (dois):**
  1. **Pares de token** — razão WCAG 2.x entre os valores de `:root` e de `[data-tema="claro"]` (texto ≥ 4,5:1; UI/gráfico ≥ 3:1).
  2. **Varredura do DOM** — para cada um dos **84 quadros × 2 temas**: todo nó de texto visível (cor computada × fundo efetivo subindo a árvore até um fundo opaco) e todo controle (`a`, `button`, `input`) com `getBoundingClientRect()`. Isentos: `[disabled]`, `[aria-disabled]`, `.ms-esqueleto`, `.ms-sr`.

## 1 · Resultado em uma linha

| | Escuro | Claro | Limite |
|---|---|---|---|
| Menor razão de **texto** (pares de token) | **5,44:1** | **5,11:1** | ≥ 4,5:1 |
| Menor razão de **texto** (varredura do DOM) | **6,02:1** | **5,11:1** | ≥ 4,5:1 |
| Menor razão de **UI** (pares de token) | **3,83:1** | **3,55:1** | ≥ 3:1 |
| Falhas | **0** | **0** | 0 |
| Menor lado de alvo | **44 px** | **44 px** | ≥ 44 px |
| Alvos < 44 px | **0** | **0** | 0 |
| Ações de 48 px com altura < 48 | **0** de 110 | **0** de 110 | 0 |

## 2 · Pares de token (41)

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

- **Menor texto:** `--cor-texto-3` sobre `--cor-superficie-1` — 6,02:1 (escuro) / 6,61:1 (claro). É o divisor «ou» e a nota dos requisitos dentro do cartão.
- **Menor texto sobre o fundo (360):** `--cor-primaria` sobre `--cor-fundo` — 10,10:1 / 5,11:1 (kicker e botão-link).
- **Menor UI:** `--cor-borda-campo` sobre `--cor-superficie-2` — 3,83:1 (escuro) / 5,45:1 (claro) — a borda do campo é o limite do componente.
- **Isentos (documentados):** texto desabilitado (4,07:1 / 3,35:1 — WCAG 1.4.3, controle inativo), linhas do divisor «ou» (1,47–1,59:1 — decorativas, a informação é o texto), superfície do botão Google contra o cartão (1,06:1 / 1,09:1 — o limite é a borda, 5,50:1 / 4,16:1), logotipo G (WCAG 1.4.3).
- Todos os pares do DS usados no auth (texto, superfície, primária, erro/aviso/info/sucesso) batem com os números publicados no `ux\05-design-system` §3 — nenhuma regressão.

## 3 · Varredura do DOM (84 quadros × 2 temas)

| Medida | Escuro | Claro |
|---|---|---|
| Nós de texto visíveis medidos | 858 | 858 |
| Menor razão | 6,02:1 (`fr-av-01-padrao-1280`, «ou entre com e-mail e senha») | 5,11:1 (`fr-av-01-padrao-360`, «Mestral · D&D 5e 2024») |
| Falhas (< 4,5:1 em texto normal; < 3:1 em texto grande) | 0 | 0 |
| Controles medidos | 576 | 576 |
| Menor lado | 44 px | 44 px |
| Abaixo de 44 px | 0 | 0 |
| Ações de 48 px (submit, Google, `--bloco`) | 110 | 110 |
| Ações de 48 px abaixo de 48 | 0 | 0 |

**Alvos medidos incluem:** botão Google (48), submits (48), botão de tema (44), [Mostrar]/[Ocultar] (44×~70), links de saída (44 de altura), «Licença e créditos» (44), botões dentro de alerta (44), links de `role="status"`. Nenhum controle abaixo de 44 em nenhum dos dois temas.

**Foco visível:** regra global `:focus-visible{outline:2px solid var(--cor-foco);outline-offset:2px}` — 11,99:1 (escuro) e 5,22:1 (claro) sobre o fundo; 11,05:1 / 6,12:1 sobre o cartão. Exceção registrada: `h1` (destino de foco, não controle).

## 4 · Dobra em 360×800 (AX-01)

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
| AV-09 | 72 | 225 (Google) · 609 (submit) | Google é a 1ª ação (FIX0/REV-07); 3 campos antes do submit: o botão fica em 609 px, dentro dos 800 |
| AV-10 | 96 | 426 | 2 campos antes do submit |

## 5 · Rolagem interna das molduras 1:1

16 dos 84 quadros passam de 800/720 px de altura e **rolam dentro da própria moldura** (a legenda marca «rola»). Em 360, só estados com alerta (o bloco `role="alert"` soma 60–150 px). Em 1280×720: as 3 telas de 3 campos e os estados com alerta de AV-01.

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

- **Em 360** todos os estados padrão cabem em 800 px (AV-01 800, AV-02 ~800). A dobra de AX-01 (título + estado + ação) fica sempre nos primeiros ~300 px.
- **Em 1280×720** o cartão de AV-01 padrão cabe inteiro (527 px). AV-02 (834 px), AV-08 (767 px) e AV-09 (857 px, depois do reordenamento REV-07) passam de 720 px — achado §6.4-2 do handoff (o U1 precisa decidir entre aceitar a rolagem ou mudar a ordem dos campos).
- **Não há rolagem horizontal** em nenhum quadro (`scrollWidth <= clientWidth` em todos) nem na página do catálogo (`1440 = 1440`).

## 6 · Verificação das amostras standalone (`telas\*.html`)

| Verificação | Resultado |
|---|---|
| 360×800 e 1280×720 sem rolagem horizontal | ✓ (`scrollWidth == clientWidth`) |
| 360: marca no cabeçalho, cartão plano (`background: transparente`) | ✓ |
| 1280: marca no cartão, cartão 440 px com `--cor-superficie-1` | ✓ |
| `?tema=claro` aplica o tema antes do paint | ✓ (`data-tema="claro"`, `color-scheme: light`) |
| Foco inicial no `h1` (não em campo) | ✓ (`activeElement` = `H1.ms-auth__titulo`) |
| [Mostrar] alterna `type`, rótulo, `aria-pressed` e `aria-label` | ✓ (`password→text`, «Mostrar»→«Ocultar», `false→true`) |
| Requisitos: 10 caracteres ligam `.is-ok` e trocam `#i-circulo` por `#i-check` | ✓ |
| Botão de tema alterna `html[data-tema]` e grava `localStorage.mestral.tema` | ✓ |
| Erros de console/JS | 0 |

## 7 · Não verificado

Leitor de tela real (NVDA/VoiceOver/TalkBack); Safari/iOS (`safe-area`, `100dvh`, teclado virtual, `visualViewport`, zoom de campo); Firefox (`color-mix`, `@container`); zoom 200 % e alto contraste do Windows; contraste de `<use>`/SVG do símbolo em modo de alto contraste forçado; tempo real de resposta e entregabilidade de e-mail (dependem do U4/dono).
