# 04 · Contraste, alvos, overflow e foco — o que foi medido (e onde)

- **Card:** E2 · **Data:** 2026-12-30 · **Método:** Chromium headless (Playwright 1.66.1 de `app\e2e`), catálogo aberto por `file://`, 58 quadros × 2 temas, `*{transition:none!important;animation:none!important}` antes de ler `getComputedStyle`.
- **Script:** `03-dossiers\medir.mjs` · **saída bruta:** `03-dossiers\prints\medicoes.json` · **leitura longa:** `03-dossiers\medicoes-account-delete-ui.md`.
- **Métodos do E1 cobertos:** MED-CONTRASTE (2 temas), MED-ALVO, MED-360 (overflow), MED-FOCO parcial (telas standalone), MED-TEMA (troca de tema por quadro + `data-tema` antes do paint nas amostras), MED-DOM (atributos da tabela do E1 §3 conferidos no DOM das amostras).

## 1 · Varredura do DOM (todos os quadros, 2 temas)

| Medida | Escuro | Claro | Limite | Veredito |
|---|---|---|---|---|
| Nós de texto medidos (visíveis, fora de desabilitado/esqueleto/sr-only) | 2 000 | 2 000 | — | — |
| **Menor razão de texto** | **5,93:1** | **5,11:1** | ≥ 4,5:1 | AA ✓ |
| Onde | botão destrutivo «Excluir minha conta» (branco / `#b23a31`) | kicker «Sua conta» (`#82540a` / `#ece3d0`) | — | — |
| Falhas de texto | **0** | **0** | 0 | ✓ |
| Nós isentos (controles desabilitados / `aria-disabled` / esqueleto) | 30 | 30 | — | isento WCAG 1.4.3 |
| Menor isento | 4,07:1 | 2,70:1¹ | — | ver nota ¹ |
| Controles medidos (`a`, `button`, `input`, `select`) | 441 | 441 | — | — |
| **Menor lado de alvo** | **44 px** | **44 px** | ≥ 44 | ✓ |
| Onde | `a.ms-auth-topo__marca` «Mestral» 98×44 | idem | — | ✓ |
| Alvos < 44 px | **0** | **0** | 0 | ✓ |
| Ações `.ms-btn--48` com altura < 48 | **0** | **0** | 0 | ✓ |
| Quadros com rolagem horizontal (`scrollWidth > clientWidth`) | **0** | **0** | 0 | ✓ |

¹ **Artefato de medição, não de contraste:** o menor isento do claro é o botão [Mostrar] **desabilitado** (estado «enviando»). Ele é `background:transparent` sobre o campo, e o script sobe a árvore até achar um fundo opaco — acha `--cor-fundo` (`#ece3d0`), não o `--cor-superficie-2` (`#fffcf4`) do input que está atrás dele. O par visual real é **3,35:1** (texto desabilitado / S2), isento por WCAG 1.4.3. O mesmo vale para o texto do botão `disabled`: 4,07:1 (escuro) / 3,35:1 (claro).


## 1b · Molduras de componente (§2 do catálogo — C33…C41, cada uma no seu tema)

| Medida | Valor | Limite |
|---|---|---|
| Molduras varridas | 26 | — |
| Nós de texto medidos | 188 | — |
| Menor razão de texto | **5,11:1** (claro · `.ms-auth__kicker` «Mestral») | ≥ 4,5:1 |
| Falhas de texto | **0** | 0 |
| Controles | 70 | — |
| Menor lado de alvo | **44 px** | ≥ 44 |
| Alvos < 44 px | **0** | 0 |

> **Achado corrigido nesta rodada:** as regras `.cat-cartao p{color:var(--cat-texto-2)}` / `.cat-cartao p b{color:var(--cat-texto)}` do CSS do catálogo (copiado do U2) vazavam para dentro das molduras `.cat-est` e pintavam o texto com as cores do *catálogo* no tema claro (1,04:1 em «Não tem volta.»). O gerador agora escopa essas regras a `.cat-cartao > p`. As molduras passaram a ser varridas junto com os quadros — 0 falhas.

## 2 · Pares de token (38 pares, 2 temas)

| Par | Escuro | Claro | Limite |
|---|---|---|---|
| Texto principal / fundo · cartão (S1) · campo (S2) | 15,63 · 14,41 · 13,01 | 13,78 · 16,15 · 17,14 | 4,5 |
| Texto secundário / fundo · S1 · S2 (mesa) | 9,60 · 8,85 · 7,99 | 8,34 · 9,77 · 10,37 | 4,5 |
| Texto terciário (nota) / fundo · S1 · S2 | 6,53 · 6,02 · 5,44 | 5,64 · 6,61 · 7,02 | 4,5 |
| Rótulo do campo / S1 · placeholder / S2 | 8,85 · 5,44 | 9,77 · 7,02 | 4,5 |
| **Ícone do bloco de perigo** (`--cor-destrutivo-borda`) / S1 · fundo | **6,68 · 7,25** | **5,45 · 4,65** | 3 |
| Texto sobre destrutivo · hover · pressionado | 5,93 · **4,92** · 7,58 | 5,93 · **4,92** · 7,58 | 4,5 |
| Borda do botão destrutivo / S1 | 6,68 | 5,45 | 3 |
| Texto sobre primário (Entrar) | 9,72 | 6,41 | 4,5 |
| Botão-link / kicker sobre fundo · S1 | 10,10 · 9,32 | 5,11 · 5,99 | 4,5 |
| Inicial do avatar / primária suave | 6,97 | 5,33 | 4,5 |
| Erro de campo / S1 · S2 | 8,68 · 7,84 | 6,95 · 7,38 | 4,5 |
| Título do alerta / fundo de erro · texto / fundo de erro | 8,45 · 14,03 | 6,22 · 14,45 | 4,5 |
| Aviso / aviso-fundo · texto | 9,61 · 12,65 | 6,10 · 15,47 | 4,5 |
| Info / info-fundo · texto | 10,21 · 13,31 | 6,25 · 14,91 | 4,5 |
| Sucesso / sucesso-fundo · texto | 8,95 · 12,73 | 5,61 · 15,16 | 4,5 |
| Anel de foco / fundo · S1 | 11,99 · 11,05 | 5,22 · 6,12 | 3 |
| Borda do campo / S2 · S1 | **3,83** · 4,24 | 5,45 · 5,13 | 3 |
| Texto desabilitado / S2 (isento) | 4,07 | 3,35 | isento |
| Divisor `--cor-linha` / S1 (isento) | 1,47 | 1,51 | isento |
| Divisor forte `--cor-linha-forte` / S1 (isento) | 3,57 | 3,84 | isento |

**Menor par de texto:** 4,92:1 (hover do botão destrutivo). **Menor par de UI:** 3,83:1 (borda do campo no escuro). **0 falhas** nos 2 temas.

## 3 · Dobra em 360×800 (tema escuro, quadro 1:1)

| Tela | h1 | 1ª ação / bloco | Alvo do E1 | Veredito |
|---|---|---|---|---|
| SC-01 · padrão | 96 px | **248 px** ([Trocar senha]) | h1 + identidade + [Trocar senha] < 400 | ✓ |
| SC-02 · padrão | 96 px | **296 px** (h2 «O que é apagado») | h1 + intro + h2 + 1º item < 400 | ✓ |
| SC-03 · e-mail | 96 px | **382 px** ([Entrar]) | h1 + corpo + [Entrar] < 400 | ✓ |
| SC-02 · botão destrutivo | — | **2 447 px** | **não** estar na dobra | ✓ |

**1280×720:** SC-01 = 720 px (cabe), SC-03 = 720 px (cabe), deltas = 720 px (cabem), SC-02 = 2 150 px (**rola** — página longa por natureza).
**360×800:** 15 dos 29 quadros rolam dentro da moldura (SC-02 por desenho; estados de erro somam o alerta; os demais cabem em 800).

## 4 · Foco, DOM e validação viva (amostras standalone)

Medido em `telas\conta-excluir.html` (360×800) e `telas\dialogo-excluir.html`:

| Verificação | Resultado `[V]` |
|---|---|
| `document.activeElement` ao abrir SC-02 | `h1` (`tabindex="-1"`) |
| `h1` top | 96 px |
| `[autofocus]` no documento | 0 |
| `#f-senha` | `type=password`, `autocomplete=current-password` |
| `#f-excluir` | `autocapitalize=characters`, `maxlength=20` |
| `.ms-falta` | `role=status` (`aria-live=polite`) |
| `role=alert` no estado padrão | 0 |
| `[role=dialog]` / `[aria-modal]` no fluxo | **0** (ED-26) |
| `scrollWidth` | 360 = `innerWidth` (0 de overflow) |
| `excluir` (minúsculo) + senha + select escolhido | «Falta» vazia, botão **habilitado** (aceita `trim().toUpperCase()`) |
| `EXCLUIRX` | botão **desabilitado** |
| `excluir ` (espaço no fim) | botão **habilitado** |
| Diálogo C39: abrir | `open=true`, `:modal=true`, foco inicial = **«Cancelar»** |
| Diálogo C39: `Esc` | `open=false`, foco volta ao botão que abriu (`#abrir`) |
| Diálogo C39: senha + `EXCLUIR` | botão destrutivo habilitado |
| Tema: `?tema=claro` | aplicado antes do paint (script no `<head>`), sem flash |

**Ordem de foco de SC-02 (DOM):** `h1` → [← Sua conta] → `<select>` → [Exportar «…» (JSON)] → [Política de Privacidade] → `Senha atual` → [Mostrar] → `Digite EXCLUIR` → [Cancelar] → [Excluir minha conta].

## 5 · O que NÃO foi verificado

- Leitor de tela real (NVDA/VoiceOver/TalkBack) e árvore de acessibilidade via CDP (contagem de anúncios do `429` sem spam).
- Safari/iOS (safe-area, teclado virtual, `100dvh`), Firefox (`dialog::backdrop`, `color-mix`), zoom 200%, alto contraste do Windows.
- Rede real (offline/`429`/`409`/`5xx` dependem do U4/U5; a UI dos estados está desenhada e os atributos, medidos).
- Entregabilidade do e-mail e tempo de resposta.

## 6 · Como reproduzir

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven
python3 ux/16-auth-account-delete-ui/03-dossiers/gerar_catalogo.py   # CSS + index.html + telas/
node    ux/16-auth-account-delete-ui/03-dossiers/medir.mjs           # medicoes.json + 19 PNGs 1:1
python3 ux/16-auth-account-delete-ui/03-dossiers/gerar_catalogo.py   # injeta as tabelas medidas no catálogo
```
