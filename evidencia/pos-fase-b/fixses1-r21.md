# Evidência — FIX-SES1 · Ajustes da revisão R-SES1 (SES1 — `ux\28-sessions\`)

**Card:** FIX-SES1 (`t_ef548c36`) · **Data:** 2027-01-01
**Base:** `ux\23-revisoes\R21-SES1-sessions-ux.md` (commit `6db960c`) — veredito **AJUSTES** ao SES1 (`c7b4c21`): **0 Bloqueador / 3 Atrito / 10 Polimento** = `REV26-01…13`.
**Escopo escrito:** só `ux\28-sessions\` (10 arquivos) e esta evidência. **Não tocados:** `ux\29-sessions-ui\` (SES2), `ux\27\` (PU2), `ux\26-push\` (PU1), `ux\21…25\`, `ux\04…08`, `decisoes\`, `app\`, `docs\`, `web\` do original; sem `kanban_create`.
**Não reaberto (aprovado no mérito pelo R-SES1):** bloco em `/conta` entre «Notificações» e «Sair»; linha atual sem botão + selo «Este aparelho»; confirmação inline só em massa; SLA de 1 requisição + `visibilitychange` (30 s); sem IP / UA truncado ≤ 256; contrato das 3 rotas; LGPD; 48 critérios (40 P0 · 8 P1). Só os 13 achados.

## 1 · REV26 → status → onde → como verificar (13 corrigidos · 0 justificados)

| REV26 | Sev. | Status | O que foi feito / onde | Como verificar |
|---|---|---|---|---|
| **REV26-01** | Atrito | **corrigido** | **Um só regime de datas = `03` §2 + SES-46.** `02-fluxos-e-estados.md` §5.6 reescrito: último uso «agora mesmo» (< 60 s) → «há 1 min»/«há {N} min» (< 60 min) → «há 1 h»/«há {N} h» (< 24 h) → «ontem, {HH:MM}» → «{dd/mm/aaaa}, {HH:MM}» (**removido o bucket «hoje, {HH:MM}»**); `criadaEm` «hoje» → «ontem» → «{dd/mm/aaaa}» (corrigida a frase duplicada do «entrou em»; forma na linha «Entrou em 29/12/2026» · «Entrou hoje»). SES-46 reforçado como regime único (sem bucket «hoje, HH:MM»). | `grep -rn "hoje, {HH\|hoje, HH" ux/28-sessions` → só a proibição em `02` §5.6 e SES-46; `grep -n "regime único" ux/28-sessions/02-analysis/{02-fluxos-e-estados,06-criterios-aceite-ses}.md` |
| **REV26-02** | Atrito | **corrigido** | **Decisão: `aria-disabled="true"` + guarda no `onClick` — nunca `disabled` nativo.** Sonda do R-SES1 (Chromium): `disabled` derruba `document.activeElement` para `BODY`; com `aria-disabled` o botão fica no Tab e o foco permanece nele. Aplicado em: `03` §3 (botão em massa ocupado), §4 E linha e em massa ([Cancelar]), §8 (nova linha «Botão ocupado»), §6 (`429`); `04` §4 (linha do clique por linha + nova regra «Botão ocupado (decisão REV26-02)»), §6 (estado ocupado); `02` §1 E/F, §2 SS-02 C, §5 nova regra **9**; **SES-13 (P0)** reescrito (sem `disabled`, guarda no clique, `activeElement` permanece, segue no próximo Tab); SES-05, SES-25; `01-summary` (decisão 8); `05` (H5, R-429, «o que se evita»); `09` §1 (prova do SES2) e §5.4. | `grep -rn 'aria-disabled' ux/28-sessions` → `02` (§1 E/F, §2 C, §5.9), `03` (§3, §4, §6, §8), `04` (§4 ×2, §6), `06` (SES-05, 13, 25), `01-summary`, `05`, `09`, `00-index`; `grep -n "disabled nativo\|sem o atributo .disabled." ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` → SES-05 e SES-13 |
| **REV26-03** | Atrito | **corrigido** | **Histerese de 5 min registrada em L2.** `02` §5.6 e `03` §2 (Datas): `ultimoUsoEm` = `sessions.last_seen_at`, gravado só quando ≥ 5 min desde o toque anterior (`auth.js:165` `LAST_SEEN_TOUCH_INTERVAL_MS`, `:183-185`; `ADR-0011:19`) → o valor é **aproximado** (até ~5 min defasado; o próprio aparelho atual pode mostrar «há 4 min»). **Escolha:** manter os buckets de formatação e mostrar sempre a nota **`TX-03c`** «O último uso é atualizado a cada 5 minutos.» (`ap-note`, junto de `TX-03`) — em vez do rótulo alternativo «Último sinal». `03` §1 ganha `TX-03c`; `06` SES-46 cita a nota; `01-summary`, `09` §5.5; nada de tocar `last_seen_at` no `GET`. | `grep -rn "histerese\|TX-03c\|atualizado a cada 5 minutos" ux/28-sessions` → `02` §5.6, `03` §1/§2/§4, `06` SES-46, `01-summary`, `09` §5, `00-index` |
| **REV26-04** | Polimento | **corrigido** | Criado **`TX-03b`** = «Você só está conectado neste aparelho.» em `03` §1; citado em `03` §4 C, `02` §1 C e **SES-15** (no lugar do `TX-10` errado). `TX-10` segue sendo só o `role="group" aria-label` da confirmação (`03` §5). | `grep -rn "TX-03b" ux/28-sessions` → `03` §1/§4, `02` §1, `06` SES-15, `00-index`; `grep -n "TX-10" ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` → **0** |
| **REV26-05** | Polimento | **corrigido** | Linha F do resumo (`06`): `10 | 9 | 1 (38)` → `10 | 8 | 2 (38, 42)`; soma agora fecha 40 P0 / 8 P1 (P1 = 06, 21, 30, 32, 38, 42, 47, 48). | `grep -n "SES-33…42" ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` |
| **REV26-06** | Polimento | **corrigido** | `06` cabeçalho e `09` §2: «depois de AC-343; o SES3 começa em **AC-344**» (no lugar de «depois das AC-310»); `01-summary` idem. | `grep -rn "AC-343\|AC-344" ux/28-sessions` → `06`, `09`, `01-summary`; `grep -rn "AC-310" ux/28-sessions` → **0** |
| **REV26-07** | Polimento | **corrigido** | `03` §8: «`AlertaAuth` (`role="alert"`) com **`foco={false}`**» (padrão de `Conta.jsx:115,422`; `AlertaAuth` tem `foco=true` por padrão, não `autoFocus`) e ponteiro para **`04` §4**; `09` §5.3 repete `foco={false}` e aponta `04` §4; foco em [Tentar de novo] já em `04` §4 (erro inline e erro de carga) — um só dono do foco. | `grep -rn "foco={false}" ux/28-sessions/02-analysis` → `03` §8 e `09` §5.3; `grep -rn "sem .autoFocus." ux/28-sessions/02-analysis` → **0** |
| **REV26-08** | Polimento | **corrigido** | Wireframes 360 e 1280 (`04` §2 e §3): «Para sair aqui, use **Sair** logo abaixo.» (literal de `03` `TX-03`/`TX-03b` linha). | `grep -n "Sair logo abaixo" ux/28-sessions/02-analysis/04-hierarquia-acessibilidade-360-1280.md` → 2 linhas de wireframe (+ `TX-03` em §2) |
| **REV26-09** | Polimento | **corrigido** | `03` §4 E: removidos «?»/«**Não**»; agora «demais ações do bloco **ficam habilitadas** — só o botão daquela linha fica ocupado (`aria-disabled` + guarda); o botão em massa segue habilitado». | `grep -n "ficam habilitadas? \|habilitadas? \*\*Não\*\*" ux/28-sessions/02-analysis/03-copy-pt-br.md` → **0** |
| **REV26-10** | Polimento | **corrigido** | `01` §3: (a) `aparelho`: `iPhone`/`iPod` **ou** `Android` **com** `Mobile`/`Mobi` → celular; `Android` sem `Mobile`/`Mobi` → tablet; anotado **iPad com UA `Macintosh` → computador/macOS**; (b) `sistema` desconhecido → **`null`** (sem `'Outro'`); (c) `rotulo` = `navegador + (sistema ? ' · ' + sistema : '')`, sistema `null` → só «{navegador}», sem navegador → «Aparelho desconhecido»; (d) **SES-35** admite «{navegador} · {sistema}», «{navegador}» (sem sistema) ou «Aparelho desconhecido». `01-summary` e `05` (risco do rótulo) alinhados; `09` §3 já dizia «sem sistema → só navegador». | `grep -n "iPhone\|iPad com UA\|sistema .null." ux/28-sessions/02-analysis/01-onde-vive-ia-e-mapa-telas.md`; `grep -n "SES-35" ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` |
| **REV26-11** | Polimento | **corrigido** | **429:** a frase «Muitas tentativas. Aguarde {N} s e tente de novo.» vai **uma vez** para a região viva (`role="status"`) com o N inicial; a contagem que desce 1×/s fica visível num elemento **não-live** (`aria-live="off"`/número com `aria-hidden="true"`). Em: `02` §1 F, F-07, §4 (linha 429); `03` §4 F, §6 (linha 429 + nota «429 sem reanúncio»), §7 (linha 429 «uma vez» + linha «Atualização da contagem — não entra na região viva»); `04` §4 (linha 429) e §7; **SES-25**; `01-summary`; `05` R-429. | `grep -rn "uma vez\|1×" ux/28-sessions/02-analysis` → `02` §1 F/F-07/§4, `03` §4/§6/§7, `04` §4/§7, `06` SES-25 |
| **REV26-12** | Polimento | **corrigido** | `09` §1: «`ux\25` vai até C70; PU2 usa **C71–C78** (`ux\27`); **o SES2 começa em C79**» (a frase «C71+» removida); `01-summary` alinhado. | `grep -rn "C71+\|C79" ux/28-sessions` → só `C79` (`09`, `01-summary`, `00-index`) |
| **REV26-13** | Polimento | **corrigido** | `01` §4: linha do `POST /api/auth/sessions/revoke-others` passa a listar **`400 invalid_input`** · `401` · `429` · `5xx` (igual a `09` §3 e SES-40). | `grep -n "revoke-others" ux/28-sessions/02-analysis/01-onde-vive-ia-e-mapa-telas.md` → linha com `400 invalid_input` |

**Resumo:** 13 achados → **13 corrigidos** (3 Atrito, 10 Polimento) · **0 justificados**. Nenhum item aprovado no mérito reaberto; contagens mantidas (**48 critérios · 40 P0 · 8 P1**; 3 telas; 12 fluxos; 7 decisões abertas).

## 2 · Decisões tomadas onde o R-SES1 dava alternativa

| Item | Escolha | Por quê |
|---|---|---|
| REV26-01 | Regime único = o de `03` §2/SES-46; `02` §5.6 reescrito nele | `03` §2 + SES-46 já concordavam entre si; o `02` era o divergente (bucket «hoje, HH:MM») — uma só fonte evita o SES5 escolher |
| REV26-02 | **`aria-disabled="true"` + `aria-busy="true"` + guarda no `onClick`** (não `disabled` nativo, não reescrever SES-13 para repor foco) | é a única opção que cumpre a promessa original («foco permanece no botão») sem perder o estado acessível; vale para linha, em massa, [Cancelar] e 429 |
| REV26-03 | Nota fixa **`TX-03c`** «O último uso é atualizado a cada 5 minutos.» (`ap-note` junto de `TX-03`), mantendo «Último uso {quando}» | honestidade sem trocar o rótulo já aprovado («Último sinal» mudaria o texto de `03` §2 e SES-08); menor raio de mudança |
| REV26-04 | Criar **`TX-03b`** para a frase do vazio C (em vez de só citar «`03` §4 C») | dá ID citável em SES-15 e SES-10 sem reescrever a frase |
| REV26-10 | `sistema` desconhecido → **`null`** (não `'Outro'`); `navegador` desconhecido segue `'Outro'` (o rótulo fica «Outro» ou «Outro · Android»); iPad desktop (`Macintosh`) fica anotado como computador/macOS | evita «Chrome · Outro»; mínima mudança no contrato; o caso iPad desktop já era risco aceito (`05:28`) e agora está na tabela |
| REV26-11 | Anunciar **1×** com o N inicial e contar num elemento **não-live** (`aria-hidden` no número que muda) | mantém a contagem visível 1×/s pedida por SES-25 sem reanúncio por segundo; alternativa «atualizar a cada 5 s» perderia a contagem por segundo |

## 3 · Arquivos alterados / criados

| Arquivo | Mudança |
|---|---|
| `ux\28-sessions\00-index.md` | Bloco «Ajustes da revisão R-SES1 (FIX-SES1)» na proveniência (os 13 achados). |
| `ux\28-sessions\01-summary\resumo-ux.md` | Decisão 6 (sistema `null`), decisão 8 (`aria-disabled`, 429 1× + não-live, `TX-03c`), decisão 4 (`TX-03b`), «muda para SES2» (C79), «SES3» (AC-343/AC-344). |
| `02-analysis\01-onde-vive-ia-e-mapa-telas.md` | §3 tabela de derivação (`aparelho`, `sistema` null, `rotulo`); §4 `400 invalid_input` no `POST revoke-others`. |
| `02-analysis\02-fluxos-e-estados.md` | §1 C (TX-03b)/E/F; §2 SS-02 C; F-07 (SES-25); §4 linha 429; §5.6 datas + histerese; nova regra §5.9 (`aria-disabled`). |
| `02-analysis\03-copy-pt-br.md` | §1 `TX-03b`/`TX-03c`; §2 histerese; §3 botão em massa ocupado; §4 C/E/F; §6 429 (+ nota «429 sem reanúncio»); §7 429 1×; §8 `AlertaAuth foco={false}` + `04` §4 + linha «Botão ocupado». |
| `02-analysis\04-hierarquia-acessibilidade-360-1280.md` | §2/§3 wireframes «Sair logo abaixo»; §4 foco no botão ocupado + regra decisão REV26-02 + linha 429; §6 estado ocupado; §7 contagem 429 não-live. |
| `02-analysis\05-heuristicas-e-riscos.md` | H5; risco do rótulo; risco do 429; «o que se evita» (`aria-disabled` + texto). |
| `02-analysis\06-criterios-aceite-ses.md` | AC-343/AC-344; SES-05; **SES-13**; SES-15 (`TX-03b`); **SES-25**; SES-35; SES-46; linha F 10|8|2 (38, 42). |
| `02-analysis\09-handoff-ses2-ses3-ses4-ses5.md` | §1 C79; §1 prova (`aria-disabled`/ocupado); §2 AC-343/AC-344; §5.3 `foco={false}`; §5.4 `aria-disabled`; §5.5 datas/histerese/`TX-03c` + 429 1×/não-live. |
| `evidencia\pos-fase-b\fixses1-r21.md` | Esta evidência (novo). |

## 4 · Verificação (grep + git + Pages)

- **Contagens de controle (em `ux/28-sessions`, sem `03-dossiers`):** `TX-10` em `06-criterios-aceite-ses.md` = **0**; `C71+` = **0**; `AC-310` = **0**; «Sair abaixo» (sem «logo») = **0** (2 linhas «Sair logo abaixo» em `04`); `hoje, {HH` / `hoje, HH` = **0** (fora das proibições explícitas); «habilitadas? **Não**» = **0**; «sem `autoFocus`» = **0**; toda ocorrência de `disabled` fora de `aria-disabled`/`disabled nativo` foi revisada (sobram só: proibição «sem `disabled` nativo», `Conta.jsx` citado e o `disabled` de dossiê — contrato).
- **Soma dos critérios:** linhas A…G = P0 6+9+4+6+3+**8**+4 = **40**; P1 1+0+1+0+2+**2**+2 = **8** — fecha com o total.
- **Fronteira:** `git status` — só `ux/28-sessions/**` (10 arquivos) e `evidencia/pos-fase-b/fixses1-r21.md` entraram no commit; `ux/29-sessions-ui/`, `ux/27-push-ui/`, `ux/26-push/`, `app/**` (working tree suja de outros cards) ficaram intocados.
- **Publicação:** commit `56870ed` — `docs(ux): ajustes da revisao R21 (SES1 sessoes)` — + `git push origin main` **fast-forward** `c830403..56870ed`. **GitHub Pages conferido por HTTP (`curl`, após ~25 s):** `200` em `/ux/28-sessions/00-index.md`, `/ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` e `/ux/28-sessions/02-analysis/03-copy-pt-br.md`, com os marcadores novos no corpo (`FIX-SES1`; `aria-disabled`; `TX-03c`). `pages_ok = true`.
- **Não verificado (`[NV]`):** Chromium rodando de novo a sonda de foco (a base é a sonda do R-SES1); leitor de tela real nos novos comportamentos (`aria-disabled`, 429 1× + não-live); o SES2/SES4/SES5 aplicarem as mudanças (esta é a spec).

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `ux\23-revisoes\R21-SES1-sessions-ux.md` → REV26-01…13 (achado e correção mínima do R-SES1)
- `ux\28-sessions\02-analysis\02-fluxos-e-estados.md` → §5.6 datas + histerese; §5.9 `aria-disabled`; §4 anúncios
- `ux\28-sessions\02-analysis\03-copy-pt-br.md` → `TX-03b`, `TX-03c`, §4 E, §6/§7 429, §8 `foco={false}`
- `ux\28-sessions\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → §4 teclado/foco, §6 temas, §7 reduced-motion
- `ux\28-sessions\02-analysis\06-criterios-aceite-ses.md` → SES-05, 13, 15, 25, 35, 46 e tabela resumo
- `ux\28-sessions\02-analysis\01-onde-vive-ia-e-mapa-telas.md` → §3 derivação do rótulo, §4 contrato (`400`)
- `ux\28-sessions\02-analysis\09-handoff-ses2-ses3-ses4-ses5.md` → §1/§2 C79/AC-344, §5.3–5.5
