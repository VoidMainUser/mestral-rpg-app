# R20d · Re-review curto do FIX-PU2 — confirmar REV29-01…09 (UI do push)

- **Card:** R-PU2b (`t_8392923d`) · **DESTINO:** `ux\23-revisoes\R20d-PU2-fix.md` · **Data:** 2027-01-01.
- **Objeto:** commit `fb74289cb6300696bbb8accf51dcb2c0e0debb95` — «docs(ui): ajustes da revisao R20c (PU2 push UI)» (2027-01-01 01:28:32 −0300), **76 arquivos, +2917/−365**: 75 em `ux\27-push-ui\` (docs, gerador, `medir.mjs`, 22 telas + `_estados`, `extensoes-push.css`/`push-ui.css`, `medicoes.json`, 102 prints regerados/novos) + `evidencia\pos-fase-b\fixpu2-r20c.md`. Nada em `app\`, `ux\26-push`, `ux\28`/`ux\29`, `ux\04…08`, `decisoes\` ou no `web\` do original. É o **último commit que toca `ux\27-push-ui`** (`git log fb74289..HEAD -- ux/27-push-ui` vazio).
- **HEAD revisado:** início da sessão `ba482ba` (topo), registro `61dfee4`; durante a revisão entraram `90c49e9`/`3219c03`/`3612cb3`/`780c86e` (PU3/SES3 — `ux\03`, `ux\04…08`, `evidencia`), `9baddfd`/`13cca86` (R-PU4b/R22b, `ux\23-revisoes\R22b-SES2-fix.md`) e `a63f29e` (revisão da fase 3 da tradução, `app\docs\fase-b\traducao-srd\revisao-fase3.md`); nenhum toca `ux\27-push-ui`. Fechamento **`a63f29e`** (no ato do commit), `origin/main` = `13cca86`; `git status --short ux/27-push-ui` limpo; `git log fb74289..HEAD -- ux/27-push-ui` vazio.
- **Método:** leitura do FIX (`fixpu2-r20c.md`, diffs de docs/gerador/`medir.mjs`); **sonda DOM própria em Chromium** (Playwright de `app\e2e`, `file://`, 360×800 e 1280×720, escuro) em `np-01-a`, `np-01-d`, `np-01-c`, `np-01-b`, `np-01-b-prefs-null` (switches, polegar, ids, `role="alert"`, alvos, overflow, Tab); **reexecução do `medir.mjs` inteiro em cópia** em scratch (41 s, exit 0; ver §3) + **teste de mutação** (A com um tipo `aria-checked="true"` → exit 1, 12 falhas `aria`); IHDR dos 103 PNGs; agregação de `alvos`/`corte` do `medicoes.json`; greps de contagens. Nada corrigido — só este arquivo.
- **Sem ver a olho:** `vision_analyze` segue **429** (limite mensal) — os prints foram conferidos por bytes (reexecução) e por geometria/DOM, não a olho.

---

## 1 · Veredito do FIX-PU2: **APROVADO**

**9 CORRIGIDOS · 0 AINDA ABERTOS.** O FIX fecha os 9 achados `REV29-01…09` sem reabrir nada aprovado no mérito (desenho C71–C78, copy do `ux\26`, 1 região `role="status"`, 2 temas, 0 overflow, contraste 24 pares = 0 falhas). `04` §2 (6.53·5.64 / 9.72·5.11 → 44 / 0), `resumo` e `medicoes.json` continuam `falhas_total = 0`; a reexecução do `medir.mjs` deu **exit 0** com os mesmos números.

**Contagem:** CORRIGIDOS **9** (REV29-01…09) · ABERTOS **0** · observações novas não bloqueantes: **2** (§2).

---

## 2 · REV29-01…09 — item a item (`arquivo:linha` / medição)

Legenda: `t` = `telas\…` (HTML minificado, tudo na linha 42) · `g` = `03-dossiers\gerar_catalogo.py` · `m` = `03-dossiers\medir.mjs` · `02` = `02-analysis\02-telas-e-estados.md` · `01` = `02-analysis\01-componentes-push.md` · `04` = `02-analysis\04-contraste-alvos-medicoes.md` · `05` = `02-analysis\05-decisoes-e-divergencias.md` · `06` = `02-analysis\06-handoff-pu3-pu5.md` · `css` = `css\extensoes-push.css`.

| Achado | Status | Evidência / medição |
|---|---|---|
| **REV29-01** (Bloqueador) — estado A com 3 tipos `aria-checked="true"` + polegar à direita | **CORRIGIDO** | `g:189-197` — `checked=None` passa a derivar de `habilitados` (`(False,False,False)` quando desabilitado); `g:264` — ramo A chama `tipos_group(habilitados=False, checked=(False, False, False))`. **`t\np-01-a.html:42`**: grep `aria-checked="true"` = **0**, `aria-checked="false"` = **4** (1 mestre + 3 tipos). **Medido por mim (Chromium, 360 e 1280):** `np-01-a` → 4 switches, todos `aria-checked="false"`; os 3 tipos `disabled`, borda `dashed`, **polegar centro 15 px em trilho 52 (metade esquerda)**; mestre 15 (habilitado). Contraste: `np-01-b` = 37 (`dir`), `np-01-c` = 37/15/37, `np-01-d` = 15 nos 4. **Asserção em `m:165-187`** (variante A/D/D2: 3 tipos `false`+`disabled`+polegar na metade esquerda; qualquer `[role=switch]:disabled` do bloco com `aria-checked="true"` → falha; folha `_estados` fora): **provada por mutação** em cópia — trocado um tipo de A para `true` → `medir.mjs` sai **exit 1**, `aria: 12` (`variante A tipo com aria-checked != false` · `polegar à direita (ligado) em tipo desligado` · `switch disabled com aria-checked="true"`). `medicoes.json`: `ariaVariante` de `np-01-a`/`-d`/`-d-expandido`/`b-prefs-null` = 3× `{checked:"false", disabled:true, polegar:{centro:15, trilho:52, lado:"esq"}}`. **Prints refeitos:** `np-01-a-{360,1280}--{escuro,claro}.png` são `M` no commit; a minha reexecução do `medir.mjs` regerou-os **byte-idênticos** aos do HEAD (103 PNGs: 99 idênticos; 4 `np-01-h` diferem por animação do esqueleto — N-2). |
| **REV29-02** (Atrito) — C (T=1, sem id local) não mostrava o C78 «todos» | **CORRIGIDO** | `g:287` — ramo C emite `outros("todos", 1)`; `g:218` `outros()` com singular/plural. **`t\np-01-c.html:42`** → `.push-outros__texto` = «Você recebe avisos em 1 aparelho.» + botão «Desativar em todos os aparelhos» (`aria-label="Desativar avisos em todos os aparelhos"`); **medido**: 328×48 (360) · 268×48 (1280); Tab em C = `Receber…` → 3 tipos → `Desativar avisos em todos os aparelhos` → `Política de Privacidade` (bate com `foco.ordem` do JSON). Docs: `02:17` (linha C da tabela), `02:76` (matriz), `02:86` (§4 C78), `02:97` (mapa); `01:169, 213`. |
| **REV29-03** (Atrito) — `[Entendi]` no `.push-banner__acoes` do handoff (`06:120` no R20c) | **CORRIGIDO** | `06:128-143` reescrito no markup literal: `.push-banner__acoes` só com `[Como desbloquear]` (`06:132-134`); `[Já desbloqueei, verificar]` **e** `[Entendi]` em `.push-desbloq__acoes`, dentro do painel `hidden={!aberto}` (`06:137-140`). Amostra `t\np-02-bloqueado.html`: `push-banner__acoes` (offset 6735) só tem o C74; `push-desbloq__acoes` (7338) traz os 2 botões, `[Entendi]` dentro. `01:80` já era o comentário explícito. |
| **REV29-04** (Atrito) — `id="conta-notif-estado"` declarado 2× no JSX do bloco | **CORRIGIDO** | `06:40` — `{!bloqueado && <p className="push-este" id="conta-notif-estado">{linhaDeEstado …}</p>}` (comentário `:39` «em D vive no alerta — NUNCA os dois»); `06:58` — id no alerta do D; regra reforçada em `06:108`. **Medido**: `np-01-d.html` tem **1** `#conta-notif-estado` (dentro do `.ms-alerta__texto`), `np-01-a/b/c/b-prefs-null` idem; **0 ids duplicados** nos 5 HTMLs; `m:155-156` acusa `aria: id duplicado`. |
| **REV29-09** (Atrito) — falta o estado **B com `prefs: null`** (PU-23/P0) | **CORRIGIDO** | Nova amostra **`t\np-01-b-prefs-null.html:42`** (`gerar_catalogo :289-300` ramo `BN`, `TELAS :628`; `data-variante="BN"`). **Medido (360 e 1280):** mestre `aria-checked="true"` (37, `dir`) + «Avisos ativos neste aparelho.»; 3 tipos `false`/`disabled`/`dashed`/15 (`esq`), **sem** `.push-tipos__nota` (`com_nota=False`); **1** `role="alert"` com o literal «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» e `[Tentar de novo]` **146×48**; ordem DOM: `.push-mestre` (6595) → `.ms-alerta` (7017) → `.push-tipos` (7541) → `.push-feedback` (9116) → `.push-nota` (9231); Tab: `Receber…` → `Tentar de novo` → `Política de Privacidade`; overflow 0. Handoff `06:43-52` (JSX do alerta com `variante === 'B' && prefs === null`); regra `06:106` (a linha que era `06:92` no R20c): «em B/C, habilitados se `T > 0` **e `prefs !== null`**; **B com `prefs === null` → desabilitados + alerta de PU-23**»; `02:16` (linha na tabela), `02:34` (parágrafo do alerta), `02:79` (matriz), `02:84`; `01:46, 168, 212`; `05:30` (D-PU2-03) e `05:55` (DIV-08). Prints: 8 novos (`b-prefs-null` 360/1280 × escuro/claro + 4 `-rodape`), `A` no commit. |
| **REV29-05** (Polimento) — contagens, «12 estados», alturas | **CORRIGIDO** (ver N-1) | Conferido contra disco/JSON: **22** telas (+ `_estados`), **90** quadros (`22×4+2`), **102** prints (`88+12+2`) + `badge-96.png` = **103** PNGs (52× 360×800 · 48× 1280×720 · 2× 1100×841 · 1× 96×96 RGBA); **12** `-rodape` (`observacoes` = 12). `index.html:121` e `00-index.md:13`: **15 estados** NP-01. `grep` dos números velhos (`12 estados`, `18 amostras`, `11 tokens`, `14 amostras`, `21 telas`, `86 quadros`, `92 prints`) em `ux/27-push-ui` = **0**. **Alturas em base única** `corte.fim − corte.topo`, conferidas no JSON: 360 → A 674 · A+outros 730 · B 643 · B+outros 730 · BN 808 · C 749 · D 748 · D-exp 916; 1280 → 599 · 656 · 568 · 656 · 711 · 656 · 654 · 783 = exatamente `01:164` e `02:38`. |
| **REV29-06** (Polimento) — comentários do delta CSS anteriores ao FIX-PU1 | **CORRIGIDO** | `css:33-39` — linha persistente `.push-este` **NÃO-live** e «a única região `role="status"` do bloco é o feedback transitório `#conta-notif-feedback`»; em A/D polegar à esquerda (`REV29-01`). `css:86-92` — «a MESMA linha `role="switch"` em A–D; `disabled` só em D» + ordem com o alerta de PU-23. `grep "A: botão"` em `css` = **0**; `REV29-01`/`NÃO-live` propagados a `css\push-ui.css` (1 ocorrência cada). |
| **REV29-07** (Polimento) — larguras do `04` §3 × `medicoes.json` | **CORRIGIDO** | Agreguei `alvos` de `telas.*.views.*.escuro` e comparei com `04:81-92`: `[Tentar de novo]` **146×48** (só); `[Entendi]` 254×44 · 71×48 · 71×44; `[Já desbloqueei, verificar]` 209×48 · 254×48; `[Como desbloquear]` 171×48 · 200×48 · 291×48; `[Desativar em todos os aparelhos]` 268×48 · 328×48; `[Desativar nos outros aparelhos]` 256×48 · 328×48; `[Reativar]` 90×44 · `[×]` 44×44; `Política de Privacidade` 118×44 — **bate 1:1**, nenhum < 44/48. `01:212-213` alinhada. |
| **REV29-08** (Polimento) — clone de `/conta` sem «Excluir minha conta» nem BackLink | **CORRIGIDO** | `g:389` — `.conta-acoes` com `<a class="ms-btn ms-btn--destrutivo ms-btn--48" href="/conta/excluir">Excluir minha conta</a>` (cf. `Conta.jsx:139`); `g:393` — `.ms-auth__links` «Minhas campanhas» (cf. `Conta.jsx:144`). `grep` em `np-01-a.html`: `Excluir minha conta</a>` = 1, `ms-auth__links` = 1. **Medido (Tab em A):** … → `Política de Privacidade` → `Sair` → `Excluir minha conta` → … → `Minhas campanhas`. |

**Nada aprovado no mérito foi reaberto:** reconferi em 5 amostras (360/1280) `0 overflow`, trilho 52×30, 0 ids duplicados; `resumo` do JSON = `{quadros:90, prints:102, falhas 0, menor_texto 5.44, menor_ui 3.23, menor_foco 5.22}`.

**Observações novas (não bloqueiam):**
- **N-1 (P, redação):** a fórmula dos prints ficou como «88 quadros de tela × 2 temas + 12 `-rodape` + 2 da folha» em `00-index.md:33`, `01-summary\resumo-ui.md:13` e `02:108` — lido ao pé da letra dá 176; o correto é **44 quadros × 2 temas = 88 prints** (é o que `00-index.md:82` e `04:12` escrevem: «88 de tela + 12 + 2»). O total 102 está certo em todos; só a expressão engana. Para quem passar por esses arquivos numa próxima vez.
- **N-2 (P, determinismo):** 4 prints de carregamento (`np-01-h-{360,1280}--{escuro,claro}.png`) **não são reproduzíveis byte a byte** entre execuções do `medir.mjs` (animação do esqueleto na hora do screenshot) — os outros 99 são. Sem efeito na medição (`reduced-motion` ignora transição de esqueleto; nenhum achado depende deles).

---

## 3 · Contagens, escopo e HEAD

- **Fronteira do FIX:** `git show --shortstat fb74289` = 76 arquivos, +2917/−365 — 75 `ux/27-push-ui/*` + `evidencia/pos-fase-b/fixpu2-r20c.md`; nada em `app/`, `ux/26-push`, `ux/28`, `ux/29`, `ux/04…08`, `decisoes/`, `web/` do original. Depois de `fb74289`, `ux/27-push-ui` não mudou (`git log fb74289..HEAD -- ux/27-push-ui` vazio; `git status` limpo; `git diff fb74289..HEAD -- ux/27-push-ui evidencia/pos-fase-b/fixpu2-r20c.md` vazio).
- **Reexecução do `medir.mjs` (cópia em scratch, HEAD + `app\e2e\node_modules` por junction):** 41 s, **exit 0** → `quadros: 90 | prints: 102 | falhas texto: 0 | ui: 0 | alvos<44: 0 | alvos<48: 0 | overflow: 0 | aria: 0 | reduced-motion: 0 | pares: 0 | total: 0` · `menores — texto: 5.44 | ui: 3.23 | foco: 5.22`. `medicoes.json` regerado = **byte-idêntico** ao do HEAD; 99/103 PNGs byte-idênticos (N-2 nos 4 `np-01-h`). **Mutação:** 1 tipo de A com `aria-checked="true"` → **exit 1**, `aria: 12`. A cópia foi apagada; a árvore do repo não foi tocada.
- **HEAD:** início `ba482ba` (topo) → registrado em `61dfee4`; durante: `90c49e9`, `3219c03`, `3612cb3`, `780c86e` (PU3/SES3), `9baddfd`, `13cca86` (R-PU4b/R22b), `a63f29e` (tradução fase 3) = **fechamento**; `origin/main` = `13cca86`; nenhum toca `ux/27-push-ui` (`git log fb74289..HEAD -- ux/27-push-ui` vazio). O commit desta revisão é filho do HEAD do ato do commit e o push é ff.
- **O que não verifiquei:** os prints **a olho** (`vision_analyze` 429); leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos, zoom 200%, notificação do SO; o `gerar_catalogo.py` não foi reexecutado (a conferência do gerador foi por leitura; o que foi reexecutado foi o `medir.mjs` sobre as telas já geradas); `ux/04…08` depois do PU3 (`90c49e9`) não revisado (outro card); `web\` do original não lido (proibido); o `app\web` em trabalho paralelo não revisado.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20c-PU2-push-ui.md:23-61
 -> Revisão-base: REV29-01…09 (defeito original, medições e correção mínima pedida)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu2-r20c.md:8-22,36-71
 -> Evidência do FIX-PU2: status por achado, decisões, arquivos alterados, verificação declarada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\telas\np-01-a.html:42 · np-01-c.html:42 · np-01-d.html:42 · np-01-b-prefs-null.html:42 · np-02-bloqueado.html:42
 -> REV29-01/02/04/09/03: amostras medidas nesta revisão (sonda DOM em Chromium)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\gerar_catalogo.py:189-197,218,264,287-300,389,393,628
 -> REV29-01 (default derivado de habilitados; A checked=False), REV29-02 (outros todos,1), REV29-09 (ramo BN), REV29-08 (CTA + BackLink)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\medir.mjs:155-187
 -> Asserção REV29-01 (ariaVariante + falhas), id duplicado; provada por mutação (exit 1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\06-handoff-pu3-pu5.md:39-52,58,106-108,128-143
 -> REV29-04 (id condicional), REV29-09 (JSX do alerta + regra prefs !== null, era :92), REV29-03 ([Entendi] no painel)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\02-telas-e-estados.md:16-17,34,38,76,79,84,86,97,108
 -> REV29-09/02/05: tabela e matriz, alerta PU-23, C78 no C, alturas, total de prints
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\01-componentes-push.md:46,164,168,212-213
 -> C72 disabled (prefs !== null), alturas em base única, B prefs null, tabela de alvos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\04-contraste-alvos-medicoes.md:81-92 · 05-decisoes-e-divergencias.md:30,55
 -> REV29-07 (larguras por amostra) · D-PU2-03 e DIV-08 (REV29-09)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\css\extensoes-push.css:33-39,86-92 · css\push-ui.css
 -> REV29-06: comentários do C71 (não-live) e do C77 (mesma linha role=switch em A–D)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\prints\medicoes.json
 -> resumo (90/102, 0 falhas), ariaVariante, alvos, corte.fim/topo — base das medições desta revisão
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\00-index.md:13,33,82 · 01-summary\resumo-ui.md:13 · index.html:121
 -> REV29-05: 15 estados, 102 prints (N-1 na :33/:13/:108), 90 quadros
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\26-push\02-analysis\03-copy-pt-br.md:28 · 02-fluxos-e-estados.md:27; app\web\src\screens\Conta.jsx:139,144
 -> Régua do C78 «todos» (REV29-02 / PU-23) e CTA/BackLink do clone (REV29-08)
```
