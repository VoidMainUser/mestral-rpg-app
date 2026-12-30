# 04 · Contraste, alvos, overflow e foco — o que foi medido (e o que não foi)

- **Card:** G2 · **Data:** 2026-12-30 · **Ferramenta:** `node ux/18-invite-email-ui/03-dossiers/medir.mjs` (Playwright/Chromium headless de `app/e2e`; viewport 1440×1000; `file://` no `index.html`).
- **Bruto:** `03-dossiers\prints\medicoes.json` · **saída comentada:** `03-dossiers\medicoes-invite-email-ui.md`.
- **Convenção:** `[V]` = medido nesta execução; `[NV]` = não verificado.

## 1 · Como se mede

1. **Pares de token** (`PARES` no `medir.mjs`): razão WCAG 2.x (luminância relativa) entre dois custom properties, lidos de `:root` (escuro) e de `[data-tema="claro"]` — 35 pares (34 com limite: 4,5:1 para texto, 3:1 para UI; 1 isento).
2. **Varredura do DOM**: para cada um dos 70 quadros, em cada tema, cada nó de texto **visível** tem a cor computada comparada com o **fundo efetivo** (primeiro ancestral com `background-color` opaco). Nós dentro de `[disabled]`, `[aria-disabled]`, `.is-desabilitado`, `.is-carregando`, `.ms-esqueleto` são contados à parte como **isentos** (WCAG 1.4.3).
3. **Alvos**: `getBoundingClientRect()` de todo `a, button, input, select` visível; `≤ 44` de exceção = falha; `.ms-btn--48` e `.ms-btn-google` com altura `h < 48` = falha.
4. **Overflow horizontal**: `scrollWidth − clientWidth` do quadro (`.fr__tela`) — falha se `> 1`.
5. **Roteiro vivo**: Playwright clica/digita/pressiona `Esc` em `telas\convites.html` e nas 4 telas públicas em 360×800, registrando `activeElement`, atributos e textos.

## 2 · Resultado — 70 quadros × 2 temas `[V]`

| Medida | Escuro | Claro | Limite | Veredito |
|---|---|---|---|---|
| Nós de texto medidos | 1 630 | 1 630 | — | — |
| **Menor razão de texto** | **5,93:1** — `[Revogar convite]` (branco sobre `--cor-destrutivo`) | **5,11:1** — kicker «Campanha · só mestre» (`--cor-primaria` sobre `--cor-fundo`) | ≥ 4,5:1 | **0 falhas** |
| Nós isentos (menor razão) | 18 · 4,07:1 (texto desabilitado sobre S2) | 18 · 3,35:1 | isento (1.4.3) | — |
| Controles medidos | 626 | 626 | — | — |
| **Menor lado de alvo** | **44 px** — `← Campanhas` (112×44); `[Ajuda]` 44×44; `[Mostrar]` 44 | 44 px | ≥ 44 | **0 abaixo** |
| Ações `.ms-btn--48` / Google com `h < 48` | 0 | 0 | 0 | ok |
| Quadros com rolagem horizontal | **0** | **0** | 0 | ok |
| Molduras de componente (`.cat-est`, 40) | 233 textos · mín. **5,45:1** (`[Revogar]` contorno no claro) · 73 controles · mín. **44 px** · 0 falhas | (mesmas molduras, cada uma no seu tema) | — | ok |

**Onde estão os menores casos de texto:**
- escuro: `[Revogar convite]` (destrutivo, branco/bordô) 5,93:1 e `[Revogar]` contorno 6,68:1;
- claro: kicker `--cor-primaria` sobre fundo 5,11:1, `[Revogar]` contorno 5,45:1, selo Aceito 5,61:1.

## 3 · Pares de token (34 com limite, 1 isento) `[V]`

| Par | Escuro | Claro | Limite |
|---|---|---|---|
| Texto principal / fundo · S1 · S2 | 15,63 · 14,41 · 13,01 | 13,78 · 16,15 · 17,14 | 4,5 |
| Texto secundário / fundo · S1 · S2 | 9,60 · 8,85 · 7,99 | 8,34 · 9,77 · 10,37 | 4,5 |
| Texto terciário (meta/nota) / fundo · S1 | 6,53 · 6,02 | 5,64 · 6,61 | 4,5 |
| Placeholder / campo (S2) | 5,44 | 7,02 | 4,5 |
| Kicker · botão-link / fundo · S1 | 10,10 · 9,32 | **5,11** · 5,99 | 4,5 |
| Texto sobre primário (normal · hover) | 9,72 · 11,36 | 6,41 · 8,29 | 4,5 |
| Texto sobre destrutivo (normal · hover) | 5,93 · 4,92 | 5,93 · 4,92 | 4,5 |
| `[Revogar]` contorno (texto/borda) / S1 · fundo · hover erro-fundo | 6,68 · 7,25 · 6,50 | 5,45 · **4,65** · 4,88 | 4,5 |
| Selo Pendente / S1 | 8,85 | 9,77 | 4,5 |
| Selo Aceito / sucesso-fundo | 8,95 | 5,61 | 4,5 |
| Selo Revogado / erro-fundo | 8,45 | 6,22 | 4,5 |
| Selo Expirado / aviso-fundo | 9,61 | 6,10 | 4,5 |
| Selo Jogador / info-fundo | 10,21 | 6,25 | 4,5 |
| Aviso «e-mail não saiu» / S1 | 10,95 | 6,36 | 4,5 |
| Confirmação inline (texto / erro-fundo) | 14,03 | 14,45 | 4,5 |
| Bloco enviado (corpo / sucesso-fundo) | 12,73 | 15,16 | 4,5 |
| Aviso de sessão (a) / info-fundo | 13,31 | 14,91 | 4,5 |
| Aviso de sessão (b) / aviso-fundo | 12,65 | 15,47 | 4,5 |
| Frase-chave «Peça…» / primária-suave | 10,78 | 14,36 | 4,5 |
| Borda do campo / S2 | 3,83 | 5,45 | 3 |
| Borda de painel (`--cor-linha-forte`) / S1 | **3,57** | 3,84 | 3 |
| Anel de foco / fundo · S1 | 11,99 · 11,05 | 5,22 · 6,12 | 3 |
| Texto desabilitado / S2 *(isento)* | 4,07 | 3,35 | — |
| Divisor (`--cor-linha`) / S1 *(isento)* | 1,47 | 1,51 | — |

- **Menor par de texto:** `--cor-destrutivo-borda / --cor-fundo` — **4,65:1 no claro** (o `[Revogar]` quando está sobre o fundo, não sobre o cartão; na linha ele fica sobre S1 = 5,45:1).
- **Menor par de UI:** 3,57:1 (`--cor-linha-forte` sobre S1, escuro) e 3,84:1 (claro).

## 4 · Foco e teclado `[V]`

**`telas\convites.html` (360×800):** `activeElement = h1` na abertura; `h1` top 169 px; `overflow = 0`; 0 `role=alert`/`aria-busy` no estado inicial (o `role=status` só existe quando há algo a anunciar).
Ordem tabulável (DOM): `← Campanhas → [Ajuda] → Membros → Convites → Ajustes → #f-email → #f-apelido → summary «Mais opções» → #f-validade → [Enviar convite] → [Atualizar] → [Reenviar] (ana) → [Revogar] (ana) → [Convidar de novo] (caio) → [Convidar de novo] (davi)`.

| Passo | Resultado medido |
|---|---|
| submit vazio | erro inline «Digite o e-mail do jogador.», `aria-invalid="true"`, `activeElement = f-email` |
| `ana@exemplo` + submit | «Use um e-mail como nome@exemplo.com.», `activeElement = f-email` |
| `nova@exemplo.com` + `Nova` + submit (simulado 0,7 s) | `role=status` «Convite enviado para nova@exemplo.com… vale até 06/01/2027, 20:00.», `activeElement` = «Enviar outro convite», lista com 5 linhas, campo vazio, `aria-busy` removido |
| `[Reenviar]` na linha nova (simulado 0,6 s) | status «Convite reenviado para nova@exemplo.com.»; botão «Reenviar em 0:45» `disabled`, `aria-describedby = meta-…` (a meta ganha «pode reenviar a partir de 20:03»); o contador decrementa **sem** `aria-live`; ao chegar a 0: `[Reenviar]` reabilitado + status «Pode reenviar para nova@exemplo.com de novo.» |
| `[Revogar]` na linha `ana@exemplo.com` | `role=group` + `aria-label="Confirmar revogação"`, `activeElement` = «Cancelar» |
| `Esc` | grupo removido, `activeElement` = «Revogar convite para ana@exemplo.com» |
| `[Revogar]` → `[Revogar convite]` (simulado 0,7 s) | selo «Revogado», meta «revogado em 30/12, 20:02», ação «Convidar de novo», `activeElement = h3.ms-conv-linha__email` («ana@exemplo.com»), status «Convite revogado.» |
| `[Convidar de novo]` | `#f-email` = «ana@exemplo.com» e `activeElement = f-email` |

**Telas públicas (360×800):** `convite.html` foco `h1` (top 96), overflow 0, altura 800 · `convite-aceitar.html` foco `h1`, altura 843, `[Mostrar]` presente · `convite-sessao.html` foco `h1`, 800 · `convite-invalido.html` foco `h1`, 800.

**Anúncios por estado (`[V]`, contagem no DOM dos quadros):** `role=alert` em 429, 5xx, offline, «não saiu» (IV-01) e no 409 de IV-04; `role=status` em enviado, duplicado, carregando e offline-lista (IV-01), em IV-05 (a)/(b); `aria-busy="true"` em enviando, carregando (IV-01) e IV-03 carregando; `role=group` em IV-02 confirmando. Nenhum estado tem mais de um `role=alert`.

## 5 · O que NÃO foi verificado `[NV]`

- Leitor de tela real (NVDA, VoiceOver, TalkBack) e a ordem de fala dos `role=status`/`role=alert`.
- Safari/iOS (`safe-area`, `100dvh`, `color-scheme` antes do paint, zoom de campo) e Firefox — só Chromium (Playwright) foi medido.
- Zoom 200% e alto contraste do Windows.
- Toque real (os alvos foram medidos por retângulo; não houve teste com dedo).
- **E-mail (IV-E1):** não renderizado — clientes reais (Gmail, Outlook, Apple Mail), `prefers-color-scheme`, entregabilidade (Resend, SPF/DKIM/DMARC) e links de rodapé.
- Tempos de resposta: o cooldown de 60 s e o envio foram **simulados** no cliente (45 s de contagem, 0,6–0,9 s de espera).
- Cache/offline reais e o refetch no foco da janela (só o estado estático + o banner de offline foram desenhados).
- Leitura por régua de contraste em PDF/impressão e daltonismo (a cor nunca é o único sinal: selo usa palavra, erro usa ícone + texto, confirmação usa «Revogar…?»).

## 6 · Rastreio requisito → medida (o que o G1 §9 pede)

| Requisito do G1 | Como foi verificado | Resultado |
|---|---|---|
| `h1`/estado/ação na dobra | `getBoundingClientRect().top` em 360×800 e 1280×720 | `[V]` §9 do `03`; **desvio**: `h1` 169 px e botão 683 px no 360 de IV-01 (ver `06` §1) |
| Zero rolagem horizontal | `scrollWidth − clientWidth` nos 70 quadros × 2 temas, com e-mail de 253, apelido de 40 e mesa de 120 | **0** |
| Alvos ≥ 44; ações ≥ 48 | retângulo de 626 controles × 2 temas | **mín. 44, 0 falhas** |
| Foco | `activeElement` ao abrir + roteiro de teclado | `[V]` §4 |
| Teclado | submit, erros, Esc, conferência | `[V]` §4 |
| Anúncios | contagem de `role=alert/status`, `aria-busy`, `role=group` no DOM | `[V]` §4 |
| Contraste | 35 pares de token + 1 630 nós de texto × 2 temas + 233 nós nas molduras | **0 falhas** |
| Tema | `?tema=claro`, `localStorage.mestral.tema`, sem flash | `[V]` nas amostras e no catálogo (por quadro e global) |
| E-mail | layout descrito (não renderizado) | `[NV]` §5; nota em `05-handoff` §5 |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\medicoes-invite-email-ui.md
 -> saída comentada completa (inclui altura de cada um dos 35 quadros 360)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\prints\medicoes.json
 -> números brutos (pares, quadros, molduras, foco)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\medir.mjs
 -> script reproduzível (Playwright/Chromium)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> requisitos de dobra, alvos, foco e anúncios do G1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md
 -> desvios registrados (dobra de 400 px)
