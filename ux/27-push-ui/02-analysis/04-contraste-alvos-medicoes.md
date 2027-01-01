# 04 · Contraste AA, alvos, overflow, foco e reduced-motion — o que foi medido (e o que não)

- **Card:** PU2 · **Data da medição:** 2027-01-01 · **Motor:** Chromium headless (Playwright de `app\e2e\node_modules`).
- **Bruto:** `03-dossiers\prints\medicoes.json` · **Saída comentada:** `03-dossiers\medicoes-push-ui.md` · **Script:** `03-dossiers\medir.mjs`.
- **Escopo da medição:** 86 quadros = 21 telas × (360×800, 1280×720) × (escuro, claro) + folha `_estados` (1100×760 × 2 temas, print full page 1100×841). Em NP-01 o bloco é rolado até o topo do scroller (`.ms-auth__principal`) antes de medir/printar.

## 1 · Resumo [V]

| Métrica | Valor |
|---|---|
| Quadros medidos | **86** |
| Prints 1:1 | **92** (+ `badge-96.png`) |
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

## 2 · Por tela (mínimos dos 2 temas)

| Tela | Viewport | menor texto (escuro · claro) | menor UI (escuro · claro) | alvos (n) | menor alvo (px) | overflow | aria |
|---|---|---|---|---|---|---|---|
| `np-01-a` | 360x800 | 6.53 · 5.64 | 3.88 · 3.27 | 10 | 44 | 0 | ok |
| `np-01-a` | 1280x720 | 6.02 · 6.61 | 3.57 · 3.84 | 10 | 44 | 0 | ok |
| `np-01-a-outros` | 360x800 | 6.53 · 5.64 | 3.88 · 3.27 | 12 | 44 | 0 | ok |
| `np-01-a-outros` | 1280x720 | 6.02 · 6.61 | 3.57 · 3.84 | 12 | 44 | 0 | ok |
| `np-01-b` | 360x800 | 6.53 · 5.64 | 9.72 · 5.11 | 10 | 44 | 0 | ok |
| `np-01-b` | 1280x720 | 6.02 · 6.61 | 9.32 · 5.99 | 10 | 44 | 0 | ok |
| `np-01-b-outros` | 360x800 | 6.53 · 5.64 | 9.72 · 5.11 | 12 | 44 | 0 | ok |
| `np-01-b-outros` | 1280x720 | 6.02 · 6.61 | 9.32 · 5.99 | 12 | 44 | 0 | ok |
| `np-01-c` | 360x800 | 6.53 · 5.64 | 3.88 · 3.27 | 10 | 44 | 0 | ok |
| `np-01-c` | 1280x720 | 6.02 · 6.61 | 3.57 · 3.84 | 10 | 44 | 0 | ok |
| `np-01-d` | 360x800 | 6.53 · 5.64 | 11.99 · 5.22 | 12 | 44 | 0 | ok |
| `np-01-d` | 1280x720 | 6.02 · 6.61 | 11.05 · 6.12 | 12 | 44 | 0 | ok |
| `np-01-d-expandido` | 360x800 | 6.53 · 5.64 | 11.99 · 5.22 | 14 | 44 | 0 | ok |
| `np-01-d-expandido` | 1280x720 | 6.02 · 6.61 | 11.05 · 6.12 | 14 | 44 | 0 | ok |
| `np-01-e` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | — | 0 | ok |
| `np-01-e` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | — | 0 | ok |
| `np-01-e-http` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | — | 0 | ok |
| `np-01-e-http` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | — | 0 | ok |
| `np-01-f` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | — | 0 | ok |
| `np-01-f` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | — | 0 | ok |
| `np-01-g` | 360x800 | 7.99 · 10.37 | 9.98 · 5.22 | 0 | — | 0 | ok |
| `np-01-g` | 1280x720 | 7.99 · 10.37 | 9.98 · 6.12 | 0 | — | 0 | ok |
| `np-01-h` | 360x800 | 9.6 · 8.34 | 11.99 · 5.22 | 0 | — | 0 | ok |
| `np-01-h` | 1280x720 | 8.85 · 9.77 | 11.05 · 6.12 | 0 | — | 0 | ok |
| `np-01-i` | 360x800 | 8.45 · 6.22 | 11.99 · 5.22 | 2 | 48 | 0 | ok |
| `np-01-i` | 1280x720 | 8.45 · 6.22 | 11.05 · 6.12 | 2 | 48 | 0 | ok |
| `np-01-i-erro` | 360x800 | 8.45 · 6.22 | 11.99 · 5.22 | 2 | 48 | 0 | ok |
| `np-01-i-erro` | 1280x720 | 8.45 · 6.22 | 11.05 · 6.12 | 2 | 48 | 0 | ok |
| `np-02-pm1` | 360x800 | 7.99 · 6.41 | 9.98 · 6.49 | 4 | 44 | 0 | ok |
| `np-02-pm1` | 1280x720 | 7.99 · 6.41 | 9.98 · 6.49 | 4 | 44 | 0 | ok |
| `np-02-pm2` | 360x800 | 7.99 · 6.41 | 9.98 · 6.49 | 4 | 44 | 0 | ok |
| `np-02-pm2` | 1280x720 | 7.99 · 6.41 | 9.98 · 6.49 | 4 | 44 | 0 | ok |
| `np-02-pm3` | 360x800 | 7.99 · 6.41 | 9.98 · 6.49 | 4 | 44 | 0 | ok |
| `np-02-pm3` | 1280x720 | 7.99 · 6.41 | 9.98 · 6.49 | 4 | 44 | 0 | ok |
| `np-02-bloqueado` | 360x800 | 8.85 · 9.77 | 9.98 · 6.49 | 6 | 44 | 0 | ok |
| `np-02-bloqueado` | 1280x720 | 8.85 · 9.77 | 9.98 · 6.49 | 6 | 48 | 0 | ok |
| `np-02-erro` | 360x800 | 7.99 · 6.41 | 9.98 · 5.48 | 4 | 44 | 0 | ok |
| `np-02-erro` | 1280x720 | 7.99 · 6.41 | 9.98 · 5.48 | 4 | 44 | 0 | ok |
| `np-05` | 360x800 | 12.65 · 15.47 | 9.7 · 5.86 | 4 | 44 | 0 | ok |
| `np-05` | 1280x720 | 12.65 · 15.47 | 9.7 · 5.86 | 4 | 44 | 0 | ok |
| `np-05-bloqueado` | 360x800 | 8.85 · 9.77 | 9.7 · 5.86 | 6 | 44 | 0 | ok |
| `np-05-bloqueado` | 1280x720 | 8.85 · 9.77 | 9.7 · 5.86 | 6 | 44 | 0 | ok |
| `_estados` | 1100×841 | 5.44 | 3.23 | 10 | 48 | 0 | ok |
| `_estados` | 1100×841 | 7.02 | 3.27 | 10 | 48 | 0 | ok |

## 3 · Alvos medidos (360, tema escuro) [V]

| Controle | Alvo | Regra |
|---|---|---|
| linha `role="switch"` (C71/C72; em A é o único controle) | 328×**48** (558 de largura em 1280) | PU1: 48 × 48 / linha ≥ 48; trilho **52×30** (verificado em todos os `.ms-switch`) |
| `[Ativar avisos]` (NP-02) | 291×**48** (129×48 em 1280) | 48 |
| `[Agora não]` (NP-02) | 291×**44** (90×44 em 1280) | 44 |
| `[Como desbloquear]` | 200×**48** (no bloco e na faixa bloqueada) | 44–48 |
| `[Já desbloqueei, verificar]` | 254×**48** | 44–48 |
| `[Entendi]` | 254×**44** | 44 |
| `[Desativar nos outros aparelhos]` / `[Desativar em todos os aparelhos]` | 328×**48** (268×48 em 1280) | 48 |
| `[Reativar]` · `[×]` (NP-05) | 90×**44** · **44×44** | 44 |
| `[Entendi]` (faixa bloqueada) | 71×**44** | 44 |
| `[Tentar de novo]` (I) | 254×**48** | 48 |
| `Política de Privacidade` (link da nota) | 118×**44** | ≥ 44 (regra do `auth.css`) |

**Espaço entre vizinhos:** `gap` 8 px (`.push-banner__acoes`, `.push-desbloq__acoes`, `.push-outros`, `.push-faixa .ms-banner__acoes`) e 12 px entre linhas do bloco (`.push-bloco`); linha de estado a 8 px do controle (`.push-mestre`).

## 4 · Contraste — como foi medido

- **Texto:** para cada nó de texto visível dentro de `.push-bloco/.push-banner/.push-info/.push-faixa/.push-banner-erro/.push-mestre/.push-tipos/.est-grade-2`, compara `color` computado com o primeiro fundo opaco do ancestral (`bgDe`) — WCAG 2.x (sRGB relativo). Texto grande (≥ 24 px ou ≥ 18,66 px com peso ≥ 700) tem mínimo 3:1; **nenhum** texto do pacote se qualifica (títulos ≤ 17 px).
- **UI (3:1):** borda do trilho × fundo da linha; polegar × trilho; trilho ligado × fundo da linha; anel de foco (`--cor-foco`) × fundo do bloco. O estado **desligado** e o **desabilitado** foram medidos nos 2 temas; o desabilitado é registrado como `ui-desab` (isento no WCAG 1.4.11), mas **passa mesmo assim** (3,35–4,07 no polegar; 3,27–3,88 na borda tracejada).
- **Pressionado:** como o fundo da linha sobe para `--cor-superficie-3`, a borda do trilho sobe para `--cor-texto-2` (6,87 escuro / 7,60 claro) — sem isso o par cairia a 2,78 / 2,98 (corrigido antes deste fechamento).
- **Hover:** a linha ganha `--cor-superficie-2` e a borda do trilho fica em `--cor-linha-forte` → 3,23 (escuro) / 4,07 (claro) ✓.

## 5 · Foco, teclado e aria (checagens automatizadas)

- `:focus-visible` real (Tab via teclado) em todos os controles do pacote: `outline: solid 2px`, offset 2 px, `matches(':focus-visible') = true` — medido no 1º controle de `.push-*` em cada quadro do tema escuro (`foco` no JSON).
- Ordem de Tab (tema escuro, 360): NP-01 B → `Receber notificações neste aparelho` → `«É sua vez» no combate` → `Sessão marcada pelo mestre` → `Convite aceito` → `Política de Privacidade`. NP-01 A → `Receber notificações neste aparelho` → `Política de Privacidade` (tipos disabled). NP-01 D → `Como desbloquear` → `Política de Privacidade`. NP-02 → `Ativar avisos` → `Agora não`. NP-05 bloqueada → `Como desbloquear` → `Fechar aviso` → `Entendi`.
- **aria:** todos os `aria-labelledby`/`aria-describedby`/`aria-controls` resolvem para ids existentes; ids únicos; todo `[role=switch]` tem `aria-checked`; `aria-expanded` sincronizado com `hidden` do painel; `.push-bloco` tem `aria-labelledby`; `.push-banner` tem `role=region` + `aria-labelledby` válido (ou `role=alert` no bloqueado). **0 falhas.**
- **Regiões vivas:** 1 `#conta-notif-feedback` (`.push-feedback`, `role=status`, esvazia em ~8 s) por bloco + `#conta-notif-estado` (`.push-este`) **sem** `role`; em H há também o `role="status" aria-busy` de carregamento; em D estático o `.ms-alerta--aviso` **não** tem `role` (o texto é lido pelo `aria-describedby` do interruptor desabilitado); quando o bloqueio vem de uma negação, o mesmo alerta recebe `role="alert"`.

## 6 · Overflow

- Documento (`documentElement.scrollWidth − clientWidth`), scroller `.ms-auth__principal` / `.app-corpo`, cada bloco `.push-*` (`scrollWidth − clientWidth`) e vazamento (`getBoundingClientRect().right > innerWidth`) → **0** em 86 quadros, nos 2 temas.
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
