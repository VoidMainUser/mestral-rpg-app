# Evidência — SES3 · Sessões ativas em «Sua conta» nos artefatos (DS, wireframes, mockups, protótipo, IA e critérios) + Pages

**Card:** SES3 (`t_67c8fd3c`) · **Data:** 2027-01-01 · **Depende de:** SES1 (`ux\28-sessions\`, `c7b4c21`; FIX-SES1 `6db960c`) e SES2 (`ux\29-sessions-ui\`, `79fd17a`)
**Escopo:** `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo` (index + README), `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md` e este arquivo.
**Fora do escopo (não tocado):** `app\`, `ux\28`, `ux\29`, `ux\21…27`, `decisoes\`, `docs\`; `web\` do original nunca lido. Sem `kanban_create`.
**Aviso do orchestrator (R-SES2 = AJUSTES) acatado:** (1) **`TX-03c`** «O último uso é atualizado a cada 5 minutos.» entrou no bloco em `/conta` (wireframe CM-01 + SS-01, mockups CM-01 + SS-01*/SS-02*, DS C79/C84, protótipo `#/conta`) e no critério **AC-389 (SES-46)**; (2) o selo «Este aparelho» usa `--cor-primaria` + `--cor-texto-sobre-primaria` e `--ses-esqueleto-linha` 134/107 px — **não** usa `--cor-primaria-suave` (variante rejeitada, 1,34:1); (3) **`aria-disabled="true"` + `aria-busy`** em todo botão ocupado/aguardando, **sem `disabled`** (0 ocorrências de `button[disabled]` no bloco em 04/05/06/07).
**Fonte da forma:** `ux\29-sessions-ui\css\extensoes-sessoes.css` (delta C79–C88 + 8 tokens), `02-analysis\01-componentes-sessoes.md`, `03-telas-e-estados.md`, `04-contraste-alvos-medicoes.md`, `05-decisoes-e-divergencias.md` e `06-handoff-ses3-ses5.md` §1. Copy literal de `ux\28-sessions\02-analysis\03-copy-pt-br.md` (não reescrita).

## 1 · O que mudou, por arquivo

| Arquivo | O que entrou |
|---|---|
| `ux\05-design-system\index.html` | **8 tokens novos** no `:root` (§2.20, 9 declarações: `--ses-divisoria`, `--ses-selo-fundo`, `--ses-selo-borda`, `--ses-selo-texto`, `--ses-alvo`, `--ses-esqueleto-linha` 134/107 px, `--ses-confirmar-fundo`, `--ses-confirmar-borda`) — nenhum hex novo; redeclarados em `[data-tema="claro"]` para os frames de tema claro fora do `<html>`. **10 fichas novas `article.ds-comp` C79…C88** (bloco, lista, linha de sessão, selo, botão por linha, ação em massa + vazio C + notas, confirmação SS-02, esqueleto, erro de carga, 429 + região viva), com palco de estados e anatomia (estrutura, aria/teclado, medidas `[V]` do SES2, consumo). **CSS do delta** copiado de `extensoes-sessoes.css` (adaptado `.ms-conta-sec.ses-bloco`; `.ses-demo` das amostras ficou fora). **+5 pares de contraste** (selo texto 9,72/6,41 · fundo/borda × cartão 9,32/5,99 · × fundo 10,10/5,11 · borda do SS-02 × cartão 3,57/3,84 · fundo do SS-02 × cartão isento 1,11/1,06) e **+5 alvos** ([Sair deste aparelho] 48, [Sair dos outros aparelhos (N)] 48, [Cancelar] 48, [Sair dos outros aparelhos (2)] 48, [Tentar de novo] 44). Contagens e prosa atualizadas com a camada combinada. |
| `ux\04-wireframes\index.html` | **CM-01** ganha o bloco «Onde você está conectado» na col. 2 (e abaixo de «Senha» no 360), **entre «Senha» e «Sair»** — **sem tela nova de `/conta`** (o desenho normativo continua CM-01; E19 segue ponteiro). **2 telas novas no grupo «Conta e membros»**: **SS-01** (estados A carregando · B lista · C só este · D erro offline/5xx · E saindo/removida · F 429 · H já não estava · I borda com 6 aparelhos e rótulo longo) e **SS-02** (A 1 outro · B 2+ outros · C ocupando · D erro com o grupo aberto), com anotações `five/focus/beh/second/marks/st/mob/next`, helper lo-fi `wfSesLinha`, e a nota sobre o bloco na CM-01 (`why`/`beh`). Texto do grupo/rastreabilidade atualizado (10 telas; MC-01…MC-58 · AC-253…AC-310 · SES-01…SES-48 · AC-344…AC-391). |
| `ux\06-mockups\index.html` | **CM-01 e CM-01C** (escuro e claro) recebem o bloco (`section.ms-conta-sec.ses-bloco`) entre «Senha» e «Sair». **14 telas novas / 28 quadros** no grupo **Sessões · aparelhos**: `ss01` / `ss01c` (B · lista), `ss01a` / `ss01ac` (A esqueleto), `ss01v` / `ss01vc` (C vazio), `ss01d` / `ss01dc` (D offline), `ss01r` / `ss01rc` (E após encerrar), `ss01f` / `ss01fc` (F 429), `ss02` / `ss02c` (SS-02 B 2+ outros) — **recortes do bloco dentro do cartão de CM-01** (`sesRecorte`; a nota diz que não há segundo corpo de `/conta`), 360×800 e 1280×720. CSS do delta + tokens no `:root` + redeclaração no `[data-tema="claro"]`. Prosa de conferência atualizada (142 telas · 284 quadros com a camada do push). |
| `ux\07-prototipo\index.html` | **`#/conta` com o bloco real** (`sesBlocoContaHTML`, `<section id="conta-sessoes">`, `h2 tabindex="-1"`) entre «Senha» e «Sair»; estado `S.db.sessoes` (seed `sessoesDemo()`), `UI.ses*` efêmero. **Fluxos:** [Sair deste aparelho] → linha some, **região viva única** (`#ses-anuncio`, `role=status`, nasce vazia e recebe o texto após o render → 1 mutação) anuncia «Você saiu de {rótulo}…», foco no próximo botão ou no `h2`; [Sair dos outros aparelhos (N)] → **SS-02 inline** (`role=group`, [Cancelar] focado, `Esc` fecha e devolve o foco ao gatilho) → lista vira C («Você só está conectado neste aparelho.») + anúncio (N=0/1/N≥2) + foco no `h2`; estados **A** (esqueleto, resolve em 1,2 s), **D** offline/5xx + [Tentar de novo], **F 429** (anúncio 1× + contagem não-live de 27 s, botão `aria-disabled` sem contagem), **409**, 6 aparelhos (borda I). **Demo:** seção «Sessões / aparelhos em Sua conta» (lista normal · carregando · offline · 5xx · só este · 6 aparelhos · erro simulado da próxima revogação 429/5xx/409). **Roteiro: 22 paradas** (`rot-sessoes` = parada 21; `rot-push` = 22 — corrigido no FIX-SES3). Todo botão ocupado usa `aria-disabled` + `aria-busy` (o clique nesses `data-act="ses-*"` é entregue ao handler, que tem a guarda — nunca `disabled`). |
| `ux\03-arquitetura-informacao.md` | **§0:** parágrafo «Sessões ativas em «Sua conta» (SES1/SES2/SES3, 2027-01-01)» (bloco, selo, SS-02 inline, região viva, `aria-disabled`, 429 não-live, estados A–I, SS-03 = CM-05, AC-344…AC-391). **§3.7:** linha `/conta` (CM-01) e tabela «Sua conta» com o bloco C79–C88. **§8.1:** linha `/conta` com os estados do bloco (A · C · D offline/5xx · F 429 · SS-02 D · 409). **§10.1:** `/conta` anota «sem rota nova; `/api/auth/sessions*` são chamadas». **§11:** linha de rastreabilidade SES1/SES2/SES3 → AC-344…AC-391. **§12:** bloco «Aplicado no SES1/SES2/SES3» + o que fica para SES4/SES5 + `[NV]`. |
| `ux\08-criterios-aceite.md` | **§2.1.7 Sessões ativas em «Sua conta» — AC-344…AC-391** = **SES-01…SES-48 um a um** (AC-344 = SES-01 … AC-391 = SES-48; **40 P0 · 8 P1** — AC-349/364/373/375/381/385/390/391), com origem, telas SS-01/SS-02/SS-03, métodos novos (**MED-SES**, **MED-429**, **MED-LIVE**) e `[NV]` declarados; **MC-56 emendado** (sai «não existe gerenciar sessões/aparelhos, sair de todos os aparelhos»). **AC-389 (SES-46)** exige a nota `TX-03c` visível. **Roteiro P-82**; cobertura §3.14 + matriz §3.15 (7 sub-linhas A–G) + proveniência (**391 ACs**, 343 anteriores + 48). |
| `ux\04…07\README.md` | Seção «Sessões ativas em «Sua conta»» em cada um (o que entrou, copy, contagens, o que foi medido). No `05`, as contagens vivas passam às combinadas (143 tokens · 87 componentes · 107 pares × 2 · 79 alvos × 2). |

## 2 · Contagens

| | Antes | Agora (só SES3) | Combinado no worktree (com o push do PU3) |
|---|---|---|---|
| DS `:root` (escuro) | 124 | **+9 declarações** (8 tokens `--ses-*`) | **143** |
| DS componentes (`.ds-comp`) | 69 | **+10** (C79–C88) | **87** (C1–C88 − C53) |
| DS pares de contraste (por tema) | 90 | **+5** | **107 × 2**, 0 falhas (menor texto 4,68 / 4,65 · UI 3,17 / 3,27) |
| DS alvos (por tema) | 64 | **+5** | **79 × 2**, 0 falhas, menor lado 44 |
| Wireframes (telas / quadros) | 95 / 190 | **+2 / +4** (97 / 194) | **103 / 206** |
| Mockups (telas / quadros) | 116 / 232 | **+14 / +28** (130 / 260) | **142 / 284** |
| Critérios de aceite | 343 | **+48** (AC-344…AC-391 = SES-01…SES-48; 40 P0 · 8 P1) | **391** |
| Roteiro | P-01…P-81 | **+P-82** | P-01…P-82 |
| Protótipo | 49 rotas + 404 · Roteiro 20 | — (sem rota nova) · Roteiro **21** + seção no Demo | — |

## 3 · Revalidação em Chromium (Playwright de `app\e2e`, `python3 -m http.server` em 127.0.0.1:8171)

### 3.1 DS (`05-design-system/index.html`, 1440×1000 e 360×800, 2 temas)
- **0 erro de console / 0 `pageerror`**; 0 overflow em 1440 e 360.
- `window.__medicao` (camada combinada no arquivo): **143** tokens · **87** componentes · **107 × 2** pares (**0 falhas**; escuro mín. texto 4,68 / UI 3,17; claro 4,65 / 3,27) · **79 × 2** alvos (mín. 44, 0 falhas) · `c79` e `c88` presentes · os 9 tokens `--ses-*` resolvem (`--ses-selo-fundo` #f0b24a · `--ses-selo-texto` #1b1405 · `--ses-esqueleto-linha` 122 px em 1440).
- Alvos medidos dos exemplos vivos: `ses-acao` 175×48 (1280) · `ses-em-massa` 241×48 · `ses-conf-cancelar` 598×48 · `ses-conf-confirmar` 598×48 · `ses-tentar` 146×44 (AlertaAuth mantém 44).

### 3.2 Wireframes (`04-wireframes/index.html`, 1440 e 360)
- `node --check` no instrução inline: OK. **103** `.screen` (97 só do SES3) · **206** `.wf` · **0 `undefined`/`NaN`** · **0 erro de console** · 0 overflow (1440 e 360).
- `SS-01` e `SS-02` no grupo «Conta e membros» com 2 `.wf` cada; CM-01 traz «Onde você está conectado» + selo «Este aparelho» + «Sair dos outros aparelhos (2)».

### 3.3 Mockups (`06-mockups/index.html`, 1440 e 360)
- `node --check` OK. **142** `.mk-tela` (130 só do SES3) · **284** `.fr` · 0 quadro fora de 360×800/1280×720 · **0 erro de console** · 0 overflow de página (1440/360) e 0 de quadro.
- **28 quadros novos** (`t-ss01…t-ss02c`, 2 viewports cada): 0 `button[disabled]`; 0 `<a>`/`<button>` < 44 px; 0 `.ms-btn--48` < 48 px de altura exceto os 4 do `[Tentar de novo]` do AlertaAuth (44, contrato do alerta; medido no DS como 44); **354 nós de texto por tema, 0 falhas AA** — escuro mínimo **5,44:1** («Se algum deles tiver coisa ainda não enviada…», SS-02) e claro mínimo **5,11:1** («Minhas campanhas» do AuthShell no recorte).
- CM-01 (escuro) contém o bloco e o selo «Este aparelho».

### 3.4 Protótipo (`07-prototipo/index.html`) — fluxo exercitado com cliques reais
- `node --check` nos 2 scripts: OK. **32/32 PASS** (`chk_07.mjs`): bloco em `#/conta` (h2 exato + `tabindex=-1`; 3 linhas, 1 atual, selo com o texto `ms-sr`; 2 botões com `aria-label` «Sair deste aparelho — {rótulo}»; «Sair dos outros aparelhos (2)»; notas TX-03 e **TX-03c**; região viva única `status/polite`; 0 `disabled`; bloco entre «Senha» e «Sair»); sair de 1 (linha some, massa sem contagem, anúncio exato na região viva, foco no botão da próxima linha); SS-02 (`role=group`, 0 `dialog`/`[role=dialog]`, TX-11/TX-12a/b, [Cancelar] focado, `Esc` devolve o foco ao gatilho); confirmar (C: 1 linha + «Você só está conectado neste aparelho.», sem botão, anúncio, foco no `h2`, `data-variante="C"`); A carregando (esqueleto `role=status aria-busy`, resolve para lista em 1,2 s); D offline e 5xx (título/texto/[Tentar de novo] `role=alert`; retry recupera); **429** (anúncio 1× na região viva — MutationObserver = 0 após o anúncio; contagem não-live descendo; botão `aria-disabled="true"` sem contagem; linha intacta); SS-02 D 5xx (alerta acima do grupo, grupo aberto, [Tentar de novo] repete e a lista vira C); 6 aparelhos (borda I: «(5)», «Aparelho desconhecido») e SS-02 B (TX-12b + TX-13 + «(5)»).
- **Medido em `#/conta` (bloco `#conta-sessoes`)** — 360×800 e 1280×900, 2 temas, com `transition:none` injetado antes de trocar o tema: **0 falhas AA** (escuro mín. 6,02 no cartão / 6,53 no fundo; claro mín. 6,41 / 5,64); **0 alvo < 44** (48 nos 3 botões); **0 overflow horizontal**; **0 erro de console**.

### 3.5 Critérios (`ux\08`)
- 391 linhas `- **AC-` (AC-001…AC-391), únicas e sem lacuna; os 343 ACs anteriores **não mudaram** de texto (conferido contra o backup); 48 novos = SES-01…SES-48 na ordem (AC-344 = SES-01 … AC-391 = SES-48); `P-82` no roteiro; `[NV]` declarados nos 4 P1 que dependem de app/backend/leitor.

## 4 · Decisões e divergências

- **Nada redesenhado:** C79–C88, tokens, copy e medidas são os do SES2 (`ux\29-sessions-ui\`); a única adaptação foi o seletor da seção de conta (`conta-sec` nas amostras → `ms-conta-sec` no DS/mockups/protótipo) e a redeclaração dos `--ses-*` em `[data-tema="claro"]` (necessária porque em CSS o `var()` de um token declarado no `:root` resolve no elemento que o declara; num frame claro fora do `<html>` o apelido ficaria com o valor escuro — medido: o selo e o grupo SS-02 liam 1,11:1 antes do ajuste, e 6,41:1 / 17,14:1 depois).
- **TX-03c (aviso do orchestrator):** a nota «O último uso é atualizado a cada 5 minutos.» foi acrescentada como segundo `ap-note` do bloco (junto da TX-03) em 4/5/6/7 e é exigida em **AC-389 (SES-46)**; o FIX-SES2 (ui-designer) está aplicando a mesma nota no pacote `ux\29` em paralelo — o texto é o literal de `ux\28\03` (§1, TX-03c).
- **Selo:** `--cor-primaria` + `--cor-texto-sobre-primaria` (9,72/6,41), fundo/borda contra cartão 9,32/5,99 — a variante `--cor-primaria-suave` (1,34:1) não é usada.
- **`aria-disabled`, nunca `disabled`:** 0 `button[disabled]` no bloco em 04/05/06/07; o protótipo entrega cliques de `data-act="ses-*"` mesmo com `aria-disabled="true"` ao handler, que tem a guarda (o clique repetido não dispara outra ação).
- **Região viva do protótipo:** `render()` substitui `#app`; para o leitor de tela anunciar, a região nasce **vazia** no render e o texto entra em seguida (`sesPublicarAnuncio`, ~30 ms) — 1 mutação por ação. O 429 usa o mesmo caminho; a contagem desce em `#ses-espera-txt` (sem `role`/`aria-live`, fora da região viva).
- **Mockups:** as telas SS-01*/SS-02* são **recortes do bloco** dentro do cartão de CM-01 (nota na tela); CM-01/CM-01C seguem sendo o único corpo de `/conta` (sem duplicação).
- **Wireframes:** SS-01/SS-02 são telas de estados (mesmo padrão de CM-01E), não uma segunda `/conta`.
- **FIX-SES2 aplicado (commit `9d67fb1`, ui-designer):** os artefatos seguem o pacote corrigido — `--ses-esqueleto-linha` **134 px** (360) / **107 px** (≥ 768) e as duas notas (TX-03 + TX-03c) juntas em `.ses-notas` (a TX-03c com `ses-em-massa__nota-uso`); os blocos dos mockups foram reextraídos das 16 amostras atualizadas de `ux\29-sessions-ui\telas\`. O `.ses-espera` do 429 segue **sem** `role`/`aria-live` (o anúncio é da região viva única).
- **Hotspot (paralelismo no mesmo workspace):** o card **PU3** (`t_c688f0c1`) editou os **mesmos** artefatos (`ux\04`, `ux\05`, `ux\06`, `ux\07`) ao mesmo tempo. Combinado por comentário nos dois cards: **§2.19 = push (C71–C78)** e **§2.20 = sessões (C79–C88)**; contagens e prosa com os números combinados (143/87/107/79 no DS; 103/206 na 04; 142/284 na 06). O commit deste card leva o **estado combinado** dos artefatos no worktree (a camada do PU3 que estava no index entrou junto; a separação por hunk era impossível nos parágrafos que os dois editam). Nada do `ux\27` (prints/WIP do PU3) nem do `ux\29` (FIX-SES2) entrou neste commit.
- **`ux\21` MC-56:** a emenda está declarada no critério (item 2.1.7) e no `ux\08`; o arquivo `ux\21` não faz parte deste destino.

## 5 · Limites e o que **não** foi verificado (`[NV]`)

- Leitor de tela real (NVDA/VoiceOver/TalkBack) — verificado só DOM/atributos (`role=status`, `aria-live`, `aria-atomic`, `aria-label`, `aria-disabled`/`aria-busy`).
- Safari/iOS, Firefox, alto contraste do Windows, zoom 200% (AC-390) e aparelho real (AC-373/375 dependem do backend real).
- App real com backend (`app\server\` SES4, `app\web\` SES5): as chamadas `GET/DELETE/POST /api/auth/sessions*`, o 409 real, o 429 com `Retry-After`, 401 e a revalidação no `visibilitychange` são do SES4/SES5 — aqui são simulados por estado do protótipo.
- Inspeção visual humana dos PNGs (os prints 82 do bloco ficam em `ux\29-sessions-ui\03-dossiers\prints\`); evidência por DOM/geometria/contraste medidos no Chromium.
- Contraste remedido só nos quadros novos de mockups e em `#/conta` do protótipo (as 116 telas anteriores do `ux\06` mantêm os números do M3/IB3).

## 6 · Como reproduzir

```bash
python3 -m http.server 8171 --bind 127.0.0.1 --directory ux
# DS          http://127.0.0.1:8171/05-design-system/index.html   (#c79 … #c88, #tokens-sessoes)
# wireframes  http://127.0.0.1:8171/04-wireframes/index.html      (#cm01, #ss01, #ss02)
# mockups     http://127.0.0.1:8171/06-mockups/index.html         (#t-ss01 … #t-ss02c, #t-cm01)
# protótipo   http://127.0.0.1:8171/07-prototipo/index.html#/conta  (Demo → «Sessões / aparelhos»; Roteiro, parada 21)
```

Scripts de medição (scratch do agente, fora do repositório): `chk_ds.mjs`, `chk_04.mjs`, `chk_06.mjs`, `medir_06.mjs` (contraste dos 28 quadros), `chk_07.mjs` (32 checagens de fluxo), `medir_07.mjs` (contraste/alvo/overflow em `#/conta`).

## 7 · Publicação (GitHub Pages)

- **Commit:** `docs(ux): sessoes ativas nos artefatos` sobre `90c49e9` (HEAD da `main` no fechamento); **push fast-forward** para `origin main`. O commit leva os 10 arquivos dos artefatos + esta evidência (não leva `ux\27`, `ux\29`, `app\` nem a evidência do PU3).
- **URLs conferidas após o push** (`curl -sS` em 2027-01-01, `http_code` + `sha256sum` do arquivo baixado × `git show HEAD:<path> | sha256sum`) — **todas HTTP 200 e sha256 idêntico ao HEAD `3219c03`**:
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/04-wireframes/index.html` — 200 · `411d5e4264ce64a1c5f75fbaafb03af085d20fe714c7ed83322b9cd96f6787ed` (595 240 B) · **SAME**
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/05-design-system/index.html` — 200 · `7a919ed215f7eba48ec93849f04506de0e24cf7c7ff5a20aa0ae965af65cc296` (1 023 961 B) · **SAME**
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/06-mockups/index.html` — 200 · `8dac58190ddb61c550fb15f2b313eee9b11a5ad2dda9729cf2fbb12d08f6f005` (517 291 B) · **SAME**
  - `https://voidmainuser.github.io/mestral-rpg-app/ux/07-prototipo/index.html` — 200 · `fafb765c39b01f222202c45b70ebc64ca4fb00d09a5b8940386f4de2f545632b` (812 469 B) · **SAME**
  - Hub: `https://voidmainuser.github.io/mestral-rpg-app/` — 200.
- **Resultado registrado no `metadata` do card (`pages_ok`, `http`, `sha256`, `commits`).** Domínio canônico: `https://mestral-rpg.com.br`.
