# 04 · Contraste AA, alvos, overflow, foco e reduced-motion — o que foi medido (e o que não)

- **Card:** PU2 · **Data da medição:** 2027-01-01 · **Motor:** Chromium headless (Playwright de `app\e2e\node_modules`).
- **Bruto:** `03-dossiers\prints\medicoes.json` · **Saída comentada:** `03-dossiers\medicoes-push-ui.md` · **Script:** `03-dossiers\medir.mjs`.
- **Escopo da medição:** 90 quadros = 22 telas × (360×800, 1280×720) × (escuro, claro) + folha `_estados` (1100×760 × 2 temas, print full page 1100×841). Em NP-01 o bloco é rolado até o topo do scroller (`.ms-auth__principal`) antes de medir/printar.

## 1 · Resumo [V]

| Métrica | Valor |
|---|---|
| Quadros medidos | **90** (22 telas × 4 + 2 da folha) |
| Prints 1:1 | **102** = 88 de tela + 12 `-rodape` + 2 da folha (+ `badge-96.png`) |
| Falhas de contraste de texto (AA 4,5:1 / grande 3:1) | **0** |
| Falhas de contraste de UI (3:1: borda do trilho, polegar × trilho, trilho ligado × fundo, anel de foco) | **0** |
| Alvos < 44 px | **0** |
| Ações primárias < 48 px (`--48`, `push-outros__btn`, `push-banner__primario`) | **0** |
| Quadros com rolagem horizontal (doc, scroller `.ms-auth__principal`/`.app-corpo`, blocos `.push-*`, vazamento da viewport) | **0** |
| Falhas de aria/estrutura | **0** |
| Falhas de `prefers-reduced-motion` | **0** |
| Pares de tokens fora do AA (24 pares × 2 temas) | **0** |
| Menor contraste de texto | **5.44:1** |
| Menor contraste de UI | **3.23:1** |
| Menor contraste do anel de foco | **5.22:1** |
| **Falhas totais** | **0** |

## 2 · Por tela (mínimos dos 2 temas; `alvos (n)` = alvos medidos no quadro — os mesmos no tema claro)

| Tela | Viewport | menor texto (escuro · claro) | menor UI (escuro · claro) | alvos (n) | menor alvo (px) | overflow | aria |
|---|---|---|---|---|---|---|---|
| `np-01-a` | 360x800 | 6.53 · 5.64 | 3.88 · 3.27 | 5 | 44 | 0 | ok |
| `np-01-a` | 1280x720 | 6.02 · 6.61 | 3.57 · 3.84 | 5 | 44 | 0 | ok |
| `np-01-a-outros` | 360x800 | 6.53 · 5.64 | 3.88 · 3.27 | 6 | 44 | 0 | ok |
| `np-01-a-outros` | 1280x720 | 6.02 · 6.61 | 3.57 · 3.84 | 6 | 44 | 0 | ok |
| `np-01-b` | 360x800 | 6.53 · 5.64 | 9.72 · 5.11 | 5 | 44 | 0 | ok |
| `np-01-b` | 1280x720 | 6.02 · 6.61 | 9.32 · 5.99 | 5 | 44 | 0 | ok |
| `np-01-b-outros` | 360x800 | 6.53 · 5.64 | 9.72 · 5.11 | 6 | 44 | 0 | ok |
| `np-01-b-outros` | 1280x720 | 6.02 · 6.61 | 9.32 · 5.99 | 6 | 44 | 0 | ok |
| `np-01-b-prefs-null` | 360x800 | 6.53 · 5.64 | 9.72 · 5.11 | 6 | 44 | 0 | ok |
| `np-01-b-prefs-null` | 1280x720 | 6.02 · 6.61 | 9.32 · 5.99 | 6 | 44 | 0 | ok |
| `np-01-c` | 360x800 | 6.53 · 5.64 | 3.88 · 3.27 | 6 | 44 | 0 | ok |
| `np-01-c` | 1280x720 | 6.02 · 6.61 | 3.57 · 3.84 | 6 | 44 | 0 | ok |
| `np-01-d` | 360x800 | 6.53 · 5.64 | 11.99 · 5.22 | 6 | 44 | 0 | ok |
| `np-01-d` | 1280x720 | 6.02 · 6.61 | 11.05 · 6.12 | 6 | 44 | 0 | ok |
| `np-01-d-expandido` | 360x800 | 6.53 · 5.64 | 11.99 · 5.22 | 7 | 44 | 0 | ok |
| `np-01-d-expandido` | 1280x720 | 6.02 · 6.61 | 11.05 · 6.12 | 7 | 44 | 0 | ok |
| `np-01-e` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | None | 0 | ok |
| `np-01-e` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | None | 0 | ok |
| `np-01-e-http` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | None | 0 | ok |
| `np-01-e-http` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | None | 0 | ok |
| `np-01-f` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | None | 0 | ok |
| `np-01-f` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | None | 0 | ok |
| `np-01-g` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | None | 0 | ok |
| `np-01-g` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | None | 0 | ok |
| `np-01-h` | 360x800 | 9.6 · 8.34 | 11.99 · 5.22 | 0 | None | 0 | ok |
| `np-01-h` | 1280x720 | 8.85 · 9.77 | 11.05 · 6.12 | 0 | None | 0 | ok |
| `np-01-i` | 360x800 | 8.45 · 6.22 | 11.99 · 5.22 | 1 | 48 | 0 | ok |
| `np-01-i` | 1280x720 | 8.45 · 6.22 | 11.05 · 6.12 | 1 | 48 | 0 | ok |
| `np-01-i-erro` | 360x800 | 8.45 · 6.22 | 11.99 · 5.22 | 1 | 48 | 0 | ok |
| `np-01-i-erro` | 1280x720 | 8.45 · 6.22 | 11.05 · 6.12 | 1 | 48 | 0 | ok |
| `np-02-pm1` | 360x800 | 7.99 · 6.41 | 9.98 · 6.49 | 2 | 44 | 0 | ok |
| `np-02-pm1` | 1280x720 | 7.99 · 6.41 | 9.98 · 6.49 | 2 | 44 | 0 | ok |
| `np-02-pm2` | 360x800 | 7.99 · 6.41 | 9.98 · 6.49 | 2 | 44 | 0 | ok |
| `np-02-pm2` | 1280x720 | 7.99 · 6.41 | 9.98 · 6.49 | 2 | 44 | 0 | ok |
| `np-02-pm3` | 360x800 | 7.99 · 6.41 | 9.98 · 6.49 | 2 | 44 | 0 | ok |
| `np-02-pm3` | 1280x720 | 7.99 · 6.41 | 9.98 · 6.49 | 2 | 44 | 0 | ok |
| `np-02-bloqueado` | 360x800 | 8.85 · 9.77 | 9.98 · 6.49 | 3 | 44 | 0 | ok |
| `np-02-bloqueado` | 1280x720 | 8.85 · 9.77 | 9.98 · 6.49 | 3 | 48 | 0 | ok |
| `np-02-erro` | 360x800 | 7.99 · 6.41 | 9.98 · 5.48 | 2 | 44 | 0 | ok |
| `np-02-erro` | 1280x720 | 7.99 · 6.41 | 9.98 · 5.48 | 2 | 44 | 0 | ok |
| `np-05` | 360x800 | 12.65 · 15.47 | 9.7 · 5.86 | 2 | 44 | 0 | ok |
| `np-05` | 1280x720 | 12.65 · 15.47 | 9.7 · 5.86 | 2 | 44 | 0 | ok |
| `np-05-bloqueado` | 360x800 | 8.85 · 9.77 | 9.7 · 5.86 | 3 | 44 | 0 | ok |
| `np-05-bloqueado` | 1280x720 | 8.85 · 9.77 | 9.7 · 5.86 | 3 | 44 | 0 | ok |
| `_estados` | 1100×841 | 5.44 | 3.23 | 10 | 48 | 0 | ok |
| `_estados` | 1100×841 | 7.02 | 3.27 | 10 | 48 | 0 | ok |

## 3 · Alvos medidos (por amostra, `alvos` do JSON; 360 e 1280, tema escuro) [V]

| Controle | Alvo | Regra |
|---|---|---|
| linha `role="switch"` (C71/C72; em A é o único controle) | 328×**48** (360) · 558×**48** (1280) em `np-01-*` | PU1: 48 × 48 / linha ≥ 48; trilho **52×30** (verificado em todos os `.ms-switch`) |
| `[Ativar avisos]` (NP-02 PM-1/2/3) | 291×**48** (360) · 129×**48** (1280) | 48 |
| `[Tentar de novo]` do banner (NP-02 erro; `aria-label` «Ativar avisos neste aparelho») | 291×**48** (360) · 146×**48** (1280) | 48 |
| `[Agora não]` (NP-02) | 291×**44** (360) · 90×**44** (1280) | 44 |
| `[Como desbloquear]` | 200×**48** (`np-01-d-expandido` 360/1280 · `np-05-bloqueado` 360/1280) · 291×**48** (`np-02-bloqueado` 360) · 171×**48** (`np-02-bloqueado` 1280) | 44–48 |
| `[Já desbloqueei, verificar]` | 209×**48** (`np-01-d-expandido` 360/1280 · `np-02-bloqueado` 1280) · 254×**48** (`np-02-bloqueado` 360) | 44–48 |
| `[Entendi]` | 254×**44** (`np-02-bloqueado` 360) · 71×**48** (`np-02-bloqueado` 1280 — largura do texto, altura do `.ms-btn` no banner) · 71×**44** (`np-05-bloqueado` 360/1280) | 44 |
| `[Desativar em todos os aparelhos]` | 328×**48** (`np-01-a-outros` · `np-01-c` 360) · 268×**48** (1280) | 48 |
| `[Desativar nos outros aparelhos]` | 328×**48** (`np-01-b-outros` 360) · 256×**48** (1280) | 48 |
| `[Tentar de novo]` (I offline · I 5xx · alerta de PU-23 em `np-01-b-prefs-null`) | 146×**48** (360 e 1280) | 48 |
| `[Reativar]` · `[×]` (NP-05) | 90×**44** · **44×44** | 44 |
| `Política de Privacidade` (link da nota) | 118×**44** | ≥ 44 (regra do `auth.css`) |

> Conferido item a item contra `telas.*.views.*.escuro.alvos` do `03-dossiers\prints\medicoes.json` (`REV29-07`). Nenhum alvo cai abaixo de 44 / 48; larguras variam por amostra e viewport (contenção do botão no banner em 360, `align-self`/texto em 1280).

**Espaço entre vizinhos:** `gap` 8 px (`.push-banner__acoes`, `.push-desbloq__acoes`, `.push-outros`, `.push-faixa .ms-banner__acoes`) e 12 px entre linhas do bloco (`.push-bloco`); linha de estado a 8 px do controle (`.push-mestre`).

## 4 · Contraste — como foi medido

- **Texto:** para cada nó de texto visível dentro de `.push-bloco/.push-banner/.push-info/.push-faixa/.push-banner-erro/.push-mestre/.push-tipos/.est-grade-2`, compara `color` computado com o primeiro fundo opaco do ancestral (`bgDe`) — WCAG 2.x (sRGB relativo). Texto grande (≥ 24 px ou ≥ 18,66 px com peso ≥ 700) tem mínimo 3:1; **nenhum** texto do pacote se qualifica (títulos ≤ 17 px).
- **UI (3:1):** borda do trilho × fundo da linha; polegar × trilho; trilho ligado × fundo da linha; anel de foco (`--cor-foco`) × fundo do bloco. O estado **desligado** e o **desabilitado** foram medidos nos 2 temas; o desabilitado é registrado como `ui-desab` (isento no WCAG 1.4.11), mas **passa mesmo assim** (3,35–4,07 no polegar; 3,27–3,88 na borda tracejada).
- **Pressionado:** como o fundo da linha sobe para `--cor-superficie-3`, a borda do trilho sobe para `--cor-texto-2` (6,87 escuro / 7,60 claro) — sem isso o par cairia a 2,78 / 2,98 (corrigido antes deste fechamento).
- **Hover:** a linha ganha `--cor-superficie-2` e a borda do trilho fica em `--cor-linha-forte` → 3,23 (escuro) / 4,07 (claro) ✓.

## 5 · Foco, teclado e aria (checagens automatizadas)

- `:focus-visible` real (Tab via teclado) em todos os controles do pacote: `outline: solid 2px`, offset 2 px, `matches(':focus-visible') = true` — medido no 1º controle de `.push-*` em cada quadro do tema escuro (`foco` no JSON).
- Ordem de Tab (tema escuro, 360): NP-01 B → `Receber notificações neste aparelho` → `«É sua vez» no combate` → `Sessão marcada pelo mestre` → `Convite aceito` → `Política de Privacidade`. NP-01 A → `Receber notificações neste aparelho` → `Política de Privacidade` (tipos disabled). NP-01 B com `prefs: null` → `Receber notificações neste aparelho` → `Tentar de novo` → `Política de Privacidade` (tipos disabled). NP-01 C → `Receber notificações neste aparelho` → 3 tipos → `Desativar avisos em todos os aparelhos` → `Política de Privacidade`. NP-01 D → `Como desbloquear` → `Política de Privacidade`. NP-02 → `Ativar avisos` → `Agora não`. NP-05 bloqueada → `Como desbloquear` → `Fechar aviso` → `Entendi`.
- **aria:** todos os `aria-labelledby`/`aria-describedby`/`aria-controls` resolvem para ids existentes; ids únicos; todo `[role=switch]` tem `aria-checked`; `aria-expanded` sincronizado com `hidden` do painel; `.push-bloco` tem `aria-labelledby`; `.push-banner` tem `role=region` + `aria-labelledby` válido (ou `role=alert` no bloqueado). **0 falhas.** Desde o `FIX-PU2`: em A/D/D2 os 3 `.push-tipo__btn` têm `aria-checked="false"` + `disabled` e o polegar na metade esquerda do trilho; todo `[role=switch]:disabled` das telas NP-01 tem `aria-checked="false"` (a folha `_estados` exclui-se — desenha o par «desabilitado · ligado» de propósito) (`REV29-01`).
- **Regiões vivas:** 1 `#conta-notif-feedback` (`.push-feedback`, `role=status`, esvazia em ~8 s) por bloco + `#conta-notif-estado` (`.push-este`) **sem** `role`; em H há também o `role="status" aria-busy` de carregamento; em D estático o `.ms-alerta--aviso` **não** tem `role` (o texto é lido pelo `aria-describedby` do interruptor desabilitado); quando o bloqueio vem de uma negação, o mesmo alerta recebe `role="alert"`.

## 6 · Overflow

- Documento (`documentElement.scrollWidth − clientWidth`), scroller `.ms-auth__principal` / `.app-corpo`, cada bloco `.push-*` (`scrollWidth − clientWidth`) e vazamento (`getBoundingClientRect().right > innerWidth`) → **0** em 90 quadros, nos 2 temas.
- 360: rótulo longo do interruptor («Receber notificações neste aparelho») quebra em 2 linhas (sem corte); a frase da C quebra em 2 linhas; a nota de privacidade quebra em 3 linhas; o link `Política de Privacidade` permanece inteiro na linha.
- 1280: o cartão do AuthShell continua com `max-width: 600px` (`--largura-conta-cartao`); o bloco tem 558 px de largura; o banner tem 880 px (`.app-col`).

## 7 · reduced-motion

Contexto Playwright `reducedMotion: 'reduce'` em 360, 2 temas: `transition-property: none` em `.ms-switch`, `.ms-switch__polegar` e `.push-switch` (o `auth.css` reduz `transition-duration` a 0,01 ms; o delta zera a transição). O painel de desbloqueio não anima (mostra/esconde na hora); o banner não desliza; nada pisca/pulsa (o esqueleto do H fica estático pelo `@media` do DS).

## 8 · O que NÃO foi verificado (`[NV]`)

- Leitor de tela real (NVDA / VoiceOver / TalkBack) — só houve checagem de atributos e ordem de foco.
- Aparelhos físicos (iOS/Android/desktop), zoom 200% (equivalente a ~640 CSS px) e reflow em fontes do sistema diferentes.
- Notificação do SO real (o desenho é do sistema; o badge 96×96 foi gerado e conferido como PNG RGBA 96×96, mas não aplicado em um SO).
- `429` com contagem no botão (estado de espera) e o estado «ativado» do banner (banner some + status na tela) — especificados na copy, sem tela dedicada.
- Mudança de foco programática (ex.: `h1` com `tabindex=-1` ao sumir o banner) — a ordem de Tab foi medida; o salto de foco por clique não.
