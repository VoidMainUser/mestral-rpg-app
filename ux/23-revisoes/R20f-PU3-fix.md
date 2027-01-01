# R20f · Re-review curto do FIX-PU3 — confirmar REV33-01…16 (artefatos push)

- **Card:** R-PU3b (`t_4392a7ef`) · **DESTINO:** `ux\23-revisoes\R20f-PU3-fix.md` · **Data:** 2027-01-01.
- **Objeto:** `f4211c70d43da989bd4f2048965ceed8eec3a27f` — «docs(ux): ajustes da revisao R20e (PU3 artefatos)» (10 arquivos, +312/−82) e `3cc68d09e7224cab7d78accb9ed56a8ccb672709` — «docs(ux): evidencia do FIX-PU3 (commit e Pages)» (1 arquivo, +15/−3). **Revisão-base:** `ux\23-revisoes\R20e-PU3-push-artefatos.md` (commit `5102384`) — REV33-01…16 (2 B / 10 A / 4 P). Evidência do FIX: `evidencia\pos-fase-b\fixpu3-r20e.md`.
- **HEAD revisado:** início **`04ae1e0927b10b913cb16bfe2087d066f7adf693`**; durante a revisão o HEAD andou com `263da27` (revisão fase 4), `c184703` (feat(web) SES5), `6909a9c` (revisão PU5) e `dd7d1bb` (fix catálogo) — **nenhum toca `ux\03…08` nem a evidência do PU3** (`git log 04ae1e0..HEAD -- <arquivos PU3>` vazio); **fechamento = HEAD no ato do commit deste arquivo**. Working tree: nenhum arquivo do PU3 modificado (só `app\server\catalog\pt-BR\*` e `evidencia\pos-fase-b\pt11-fase4.md`/`fixpt-f.md`, de outros cards).
- **Método:** leitura de R20e e da evidência; **sonda própria em Chromium headless** (Playwright de `app\e2e`, `python3 -m http.server` local) no protótipo (1280×720 e 360×800, escuro/claro; `#/conta` A→B→C→B→var-A/B/C/D/Bnull/T=0/1/2, A→D por negação, `#/c/cr/combate` PM-2 como jogador e mestre, `#/c/cr/caderno/sessoes` PM-3 com e sem sessão, `#/c/cr/mesa` faixa bloqueada, `#/privacidade`), nos mockups (147/294, 17 NP, 96 switches, 4 quadros D, geometria do polegar), nos wireframes (103/206) e no DS (`window.__medicao`); `urllib` + sha256 dos 7 arquivos do Pages contra `git show HEAD:`; `git show --stat`/`git log`. Nada corrigido — só este arquivo.
- **Sem ver a olho:** `vision_analyze` = **429** (limite mensal) nesta sessão — o exame visual foi por DOM/atributos/estilos computados/geometria, não por print.

---

## 1 · Veredito do FIX-PU3: **AJUSTES**

**15 CORRIGIDOS · 1 AINDA ABERTO (REV33-01, parcial).**

O FIX fecha **15 dos 16** REV33 como o R-PU3 pedia e não reabre nada que estava certo: DS **143 tokens · 87 componentes · 107 pares × 2 temas · 79 alvos × 2 · 0 falhas** (mín. texto 4,68 / UI 3,17; `--push-trilho-largura` 52px); wireframes **103/206**; mockups **147/294 · 17 telas NP · 96 switches, 0 `disabled`+`aria-checked="true"`**; `ux\08` **452 ACs únicos**; **Pages 200 + sha256 == HEAD** nos 7 arquivos.

**O que ainda segura o APROVADO:** o **`ux\07-prototipo\index.html` não tem o delta CSS do push**. As classes `.push-*`/`.ms-switch` estão no markup, mas `--push-*` e os seletores `.ms-switch`/`.push-*` têm **0 ocorrências** no arquivo (`</style>` termina em `:2958`) — medido: trilho `.ms-switch` **0×15 px**, polegar **0×0**. Sem isso, o item obrigatório do **REV33-01 — «polegar à esquerda»** — não é confirmável no protótipo (no mockup está certo: trilho 52×30, polegar 22 px, `leftRel` 4 px = metade esquerda). É anterior ao FIX (o protótipo nunca teve esse CSS em `9d67fb1`/`90c49e9`/`f4211c7`), mas o resultado do FIX-PU3 não cumpre o critério pedido. Ver **N-1**.

**Contagem:** CORRIGIDOS **15** (REV33-02…16) · ABERTOS **1** (REV33-01, parcial — causa em N-1) · observações novas: **N-1** (CSS do push ausente no protótipo — bloqueador, causa do aberto), **N-2** (banner: [Já desbloqueei, verificar] sem retorno quando segue `denied`), **N-3** (`05\README.md:91`, histórico «121 → 124»).

---

## 2 · REV33-01…16 — item a item (`arquivo:linha` / medição)

Legenda: `07` = `ux\07-prototipo\index.html` · `06` = `ux\06-mockups\index.html` · `04` = `ux\04-wireframes\index.html` · `05` = `ux\05-design-system\` (`index.html`/`README.md`) · `08` = `ux\08-criterios-aceite.md` · `ev` = `evidencia\pos-fase-b\`.

| REV33 | Status | Evidência / medição |
|---|---|---|
| **REV33-01** (B) — A inicial com 3 tipos `aria-checked="true"` + `disabled` | **AINDA ABERTO (parcial)** | **Corrigido no contrato de estado:** `07:4314` default `prefs:null, outros:0`; `:4364` `tiposDesab = bloqueado \|\| bnull \|\| (!ativo && p.outros === 0)`; `:4394` `var on = !tiposDesab && !!p.prefs && p.prefs[t[0]] === true`. **Medido (1280 e 360, escuro/claro)** A inicial: MESTRE `false` habilitado · convites/vez/sessão `false`+`disabled` ×3; A→B (`:8581-8597`): 4 switches `true` habilitados; B→C: mestre `false`, 3 tipos `true` habilitados, C78 «…1 aparelho.»; C→B; `var-A` → A de novo (`false`+disabled ×3 + nota); `var-C`: `true,true,false` habilitados; `var-D`: 4× `false`+disabled; **0** `[role=switch][disabled][aria-checked="true"]` em A/B/C/D/claro/escuro. **Mas «polegar à esquerda» não é verificável no protótipo:** `grep -c -- '--push-'` = **0**, `.ms-switch` = **0** em `07`; sonda: `.ms-switch` 0×15 px, `.ms-switch__polegar` 0×0, `--push-trilho-largura` vazio, `.push-switch` 232×21 com borda nativa `outset`. No **mockup** o polegar está certo: NP-01A/AC track **52×30**, thumb **22**, `leftRel 4` nos 3 tipos (metade esquerda); em C os `true` vão a `leftRel 26`. **Correção mínima:** ver N-1 (colar o delta CSS do push no `07`). |
| **REV33-02** (B) — faixa bloqueada com `aria-controls` para painel inexistente (beco) | **CORRIGIDO** | `07:4458-4460` painel `id="push-faixa-painel" role="region" aria-labelledby="push-faixa-desbloq"` com `hidden` até abrir (+ instrução + `[Entendi] data-act="push-faixa-entendi"`); `:4453` `aria-expanded`/`aria-controls`; `:8607-8612` alterna `p.painel` e devolve o foco ao gatilho. **Medido** (`#/c/cr/mesa`, faixa bloqueada): `getElementById('push-faixa-painel') !== null`; `controlsExists=true`; `hidden:true` → clique → `hidden:false`, `aria-expanded="true"`, foco `push-faixa-desbloq`; 2.º clique → `hidden:true`, `expanded=false`, foco no gatilho; `[Entendi]` → faixa removida, foco no `h1`; `[×]` idem. **Mockups:** `06:5887-5893` painel `…-dp` (hidden); 8/8 `aria-controls` do push resolvem no DOM (`unresolved: []`). |
| **REV33-03** (A) — B com `prefs: null` (PU-23) inexistente | **CORRIGIDO** | `07:4355-4356` `bnull`/`ativo = v === 'B' \|\| bnull`; `:4377-4378` alerta antes dos tipos; `:4332-4334` alerta `role="alert"` + `[Tentar de novo]` (`data-act="push-tentar"`); `:4654` chip «B · prefs null (PU-23)» `data-v="var-Bnull"`; `:8683` estado; `:8633-8642` tentar. **Medido `var-Bnull`:** MESTRE `true` habilitado, 3 tipos `false`+disabled, 1 alerta `role=alert` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.», sem C78 e sem nota; `[Tentar de novo]` → B, 3 tipos `true` habilitados, feedback «Avisos ativados neste aparelho.», foco `#conta-notif-mestre`. **Mockups:** NP-01BN/BNC (`06:5949`, `:5956`), `data-variante="BN"`, `sw [true, falseD×3]`, 1 alerta `role=alert`; 0 C78. |
| **REV33-04** (A) — `[Entendi]` fora de `.push-desbloq__acoes`; faltava `[Já desbloqueei, verificar]` | **CORRIGIDO** | `07:4428-4434`: `.push-banner__acoes` só com `[Como desbloquear]`; `.push-desbloq__acoes` = `[Já desbloqueei, verificar]` (`data-act="push-verificar"`) + `[Entendi]` (`data-act="push-banner-entendi"`). **Medido** (`#/c/cr/combate`, jogador, `prompt: negar`, `[Ativar avisos]`): `.push-banner--bloqueado` `role=alert`; `acoes ["Como desbloquear"]`; `painelBtns ["Já desbloqueei, verificar","Entendi"]`; `painelHidden true`; 1 painel; `[Como desbloquear]` → `hidden:false`, `aria-expanded=true`, foco `push-banner-desbloq`; `[Entendi]` remove o banner. **Mockup:** `06:5852-5856` idem. |
| **REV33-05** (A) — D com `#conta-notif-estado` oculto + `-b` visível | **CORRIGIDO** | `07:4367-4374` (em `bloqueado` não emite o `<p id="conta-notif-estado" hidden>`); `:4382` o id vive no parágrafo do alerta (o `-b` sumiu); `:4371-4372` `aria-describedby="conta-notif-estado"`. **Medido `var-D` e A→D por negação:** `#conta-notif-estado` = **1**, visível (dentro de `.ms-alerta__texto`), `-b` ausente, `aria-describedby` aponta o visível. **Mockup D:** 1 `…-estado` visível por quadro (4 quadros). |
| **REV33-06** (A) — PM-2 sem personagem; PM-3 sem sessão | **CORRIGIDO** | `07:6478-6484` PM-2 só com `!gm && meuNoCombate` (`cb.combatentes.some(cbt => personagemPorId(c, cbt.fichaId)?.dono === S.db.usuario)`); `:6887-6889` PM-3 só com `!gm && demo !== 'vazio' && lista.length > 0`; `:7815` PM-1 só depois do envio. **Medido** (`banner visível`): Combate mestre → **0**; Combate jogador Rafa → `data-pm="PM-2"`; Caderno→Sessões jogador (2) → `data-pm="PM-3"`; Sessões `vazio` → **0**; Sessões mestre → **0**. |
| **REV33-07** (A) — C com T=2 `disabled` | **CORRIGIDO** | `07:4364` `tiposDesab` deriva de `p.outros === 0` (A/C), não de `liberado`. **Medido `var-C` (T=2):** MESTRE `false` habilitado, tipos `true:on true:on false:on` (habilitados), C78 «Você recebe avisos em 2 aparelhos.»; **A com T=2** (`var-A`+`outros-2`): 3 tipos `false` habilitados + C78; **A com T=0**: `false`+disabled ×3 + nota. **Mockup NP-01C/CC:** `sw [false, true, true, false]` habilitados; `aria-label="Desativar avisos em todos os aparelhos"`. |
| **REV33-08** (A) — mockups sem C, sem B null e sem PM-1/PM-3 | **CORRIGIDO** | `06:5935-5956` NP-01C/CC/BN/BNC; `:6019-6026` NP-02B (PM-1 em Convites, PM-3 em Sessões; `pushBannerHTML(…,'PM-1'|'PM-3',…)`). **Medido:** **147** `.mk-tela` · **294** `.mk-quadro`; **17** telas NP (`np01a/ac/b/bc/c/cc/bn/bnc/d/dc/e/ec · 02/02b/02c · 05/05c`); 0 erro de console; 0 overflow (1440/360); 0 `<p>undefined</p>`; 96 switches, **0** `disabled`+`true`; `<use>` 1 804, **0 visível zero**. |
| **REV33-09** (A) — `ux\08`: P-86/§3.19 inexistente, matriz e total | **CORRIGIDO** | `08:1053-1057` **§3.19** com **P-86**; `:1083` linha do push em **§3.14**; `:1145-1151` **7 linhas** §2.1.8 A–G na matriz **§3.15**; `:31` «Proveniência (PU3)» + «Total: 452 ACs»; `:24` «Como ler» cita P-86; `:718…795` subseções A–G **antes** dos blocos + «Total de Notificações push… 61 critérios — 54 P0 e 7 P1». **Script meu:** §2.1.8 = **61** ACs contíguos AC-392…452, **54 P0 / 7 P1** (396/400/403/416/419/433/434); doc = **452** bullets `- **AC-` únicos = {AC-001…AC-452} (sem lacuna). |
| **REV33-10** (A) — AC-443 com code span quebrado pelo `**` | **CORRIGIDO** | `08:779` — `200 {configurado:false, vapidPublicKey:null, prefs: {convites,vez,sessao} \| null, aparelhos:{total,itens}}` (literal de `ux\26-push\02-analysis\06-criterios-aceite-pu.md:84`, sem `**`). |
| **REV33-11** (A) — evidência §5 com proveniência errada | **CORRIGIDO** | `ev\pu3-push-artefatos.md:45-47` reescrita: `90c49e9` = 5 arquivos, +97/−6 (**conferido:** `git show --stat 90c49e9` = evidência + 4 READMEs, 97 insertions/6 deletions); delta em `9d67fb1` + `61dfee4`; hotspot registrado; «8 520 B» → **9 058 B** (atual 10 305). |
| **REV33-12** (A) — Edge/WNS só por indireção; `#/privacidade` defasada | **CORRIGIDO** | `08:783` AC-445 com os **4 subprocessadores** (Google/FCM, Mozilla/autopush, Apple/APNs, **Microsoft/WNS no Edge do Windows**); `ux\03-arquitetura-informacao.md:972` §13 bullet de privacidade; `04` PU-01E cita WNS; protótipo `07:8493-8507` — medido em `#/privacidade`: «Notificações (push)» ✓, §2 ✓, «Serviços de notificação do navegador» com os 4 ✓, frase de revogação do §7 ✓; 0 overflow 360. |
| **REV33-13** (P) — `05\README.md` 124/74 e enumerações que não somam | **CORRIGIDO** | `05\README.md:24` «49 de **143**»; `:25` 53+7+8+7+2+11+2+12+5 = **107**; `:26` 18+5+8+11+6+11+5+10+5 = **79**; `:92` «**79** alvos × 2». `window.__medicao`: 107 contraste ×2, 79 alvos ×2, 87 componentes, 0 falhas. *(Ressalva N-3: `:91` «121 → 124» — histórico do IB1.)* |
| **REV33-14** (P) — `role="alert"` no D estático do mockup | **CORRIGIDO** | `06:5795` `.push-alerta` do D sem `role`; medido nos 4 quadros D: `role:null`; `role=alert` só no D pós-negação (protótipo `negar_AD` → `role=alert`). |
| **REV33-15** (P) — textos (plural, `aria-label`, feedback novo) | **CORRIGIDO** | `04` «tipos desabilitados» ✓ (singular = 0); mockup `aria-label="Desativar avisos nos outros aparelhos"` / `"…em todos os aparelhos"` (medido); protótipo feedback «Avisos ativados neste aparelho.» (medido A→B/B→C; «Preferências salvas.» só no comentário `07:8635`). |
| **REV33-16** (P) — foco caindo no `body` (C78, A→D) | **CORRIGIDO** | `07:8624-8632` → `pushFocar('#conta-notif-mestre')` (fallback `#conta-notif-t`, `tabindex="-1"` em `:4338`); `:8586` A→D foca `#conta-notif-t`; `:8611` devolve o foco ao gatilho. **Medido:** `[Desativar em todos]` → `#conta-notif-mestre`; A→D por negação → `H2#conta-notif-t`; Bnull `[Tentar de novo]` → `#conta-notif-mestre`; `[Como desbloquear]` → `push-faixa-desbloq` / `push-banner-desbloq`; `[Entendi]`/`[×]` → `h1`. |

---

## 3 · Revalidações e observações novas

**N-1 (Bloqueador — causa do REV33-01 aberto): o `ux\07-prototipo\index.html` não tem o delta CSS do push.**
`grep -c` no arquivo: `--push-` **0**, `.ms-switch` **0**, `.push-bloco` **0**, `.push-banner` **0**, `.push-faixa` **0**, `.push-tipos` **0**, `.push-desbloq` **0** (o `<style>` termina em `07:2958`); o protótipo embute os deltas dos outros cards (`--ses-` 18 ocorrências, `:2758-2796`; topo, conta-membros, landing…), e o mockup traz os do push (`06:2340+`, `--push-` 21, `.ms-switch` 10). **Sonda:** `.ms-switch` trilho **0×15 px**, polegar **0×0**, `--push-trilho-largura` = `` (vazio), `.push-switch` 232×21 com `border-style: outset` (botão nativo). **Efeito:** o bloco NP-01, o banner NP-02 e o painel C74 do protótipo não desenham o interruptor C71 (52×30/polegar 22) nem o cartão do banner — em A (e em A–I) não há «polegar à esquerda» visível; os estados só se leem pelo `aria-checked`/texto. **Correção mínima:** colar no `<style>` do `07` (antes de `:2958`) o delta de `ux\27-push-ui\css\extensoes-push.css` (tokens `--push-*` + `.ms-switch`/`.push-*`), como já feito com `--ses-*`, e re-medir (`leftRel` 4 / trilho 52×30). **Não veio no FIX:** `git show f4211c7 -- ux/07-prototipo/index.html` só toca markup/JS; `--push-` = 0 em `9d67fb1`, `90c49e9`, `61dfee4`, `f4211c7` e no HEAD atual (o PU3 nunca o trouxe).

**N-2 (P, comportamento; não reabre REV33-04):** no **banner** bloqueado, `[Já desbloqueei, verificar]` com `perm === 'denied'` grava `p.alerta` (`07:8620`) mas o ramo bloqueado do `pushBanner` (`:4425-4436`) não renderiza `p.alerta` — medido: o DOM não muda após o clique (0 alerta; foco → `BODY`). Em **NP-01 D** (`#/conta`) o alerta aparece: «Ainda está bloqueado. Mude «Notificações» para «Permitir» no cadeado do endereço e tente de novo.» (medido). O markup de referência (`ux\27-push-ui\telas\np-02-bloqueado.html`) também não tem slot de alerta → lacuna da fonte/handoff (AC-403/PU-12 fala «Em NP-01 D»), não do FIX.

**N-3 (P, redação):** `05\README.md:91` (seção «Barra de topo» — histórico do IB1) ainda diz «**121 → 124** tokens no `:root`»; a contagem viva (`:92` e a de sessões) diz **143**. É histórico do IB1, não o achado do REV33-13 (que era «124»/«74» em `:24` e `:92`).

**Conferências de base (medidas):** DS `window.__medicao`: 107 contraste ×2, 79 alvos ×2, 87 componentes, 0 falhas (mín. texto 4,68 / UI 3,17); 0 `<p>undefined</p>` em 04/06/07; `<use>`: protótipo 8 (6 visíveis, 0 zero), mockups 1 804 (0 zero), wireframes 0, DS 277 com os 10 zeros ocultos; 0 erro de console em 04/05/06/07; `scrollWidth == innerWidth` em 360 (`#/conta` A e C, `#/privacidade`, `#/c/cr/mesa` com faixa bloqueada) e 1280; estados A/C/D idênticos em escuro e claro. Wireframes: `[data-total-telas]` = **103**, `.wf` = **206**.

**Pages 200 + sha256 == HEAD (7 arquivos, `urllib` + `git show HEAD:`, 2027-01-01):**

| URL (base `https://voidmainuser.github.io/mestral-rpg-app/`) | HTTP | Bytes | sha256 (12) | == HEAD |
|---|---|---|---|---|
| `/ux/04-wireframes/index.html` | 200 | 595 764 | `f238ecfce66a` | ✓ |
| `/ux/05-design-system/README.md` | 200 | 20 052 | `6e07e474853e` | ✓ |
| `/ux/06-mockups/index.html` | 200 | 524 600 | `05a5cdf95d25` | ✓ |
| `/ux/07-prototipo/index.html` | 200 | 820 853 | `861ffc83a653` | ✓ |
| `/ux/08-criterios-aceite.md` | 200 | 367 752 | `a2c576789368` | ✓ |
| `/evidencia/pos-fase-b/fixpu3-r20e.md` | 200 | 15 309 | `c34e3713c753` | ✓ |
| `/evidencia/pos-fase-b/pu3-push-artefatos.md` | 200 | 10 305 | `36aab0ff40bd` | ✓ |

---

## 4 · HEAD, escopo e o que não verifiquei

- **Escopo do FIX:** `f4211c7` = 10 arquivos, +312/−82 — `ux\03-arquitetura-informacao.md` (+1/−0), `ux\04-wireframes\index.html` (+2/−2), `ux\05-design-system\README.md` (+4/−4), `ux\06-mockups\index.html` (+76/−25) + `README.md` (+2/−2), `ux\07-prototipo\index.html` (+96/−33) + `README.md` (+6/−4), `ux\08-criterios-aceite.md` (+35/−10), `ev\pu3-push-artefatos.md` (+3/−2, §5), `ev\fixpu3-r20e.md` (novo, 87 linhas); + `3cc68d0` (`ev\fixpu3-r20e.md`, +15/−3, sha256/Pages). Nada em `ux\26-push`, `ux\27-push-ui`, `ux\28`/`ux\29`, `app\`, `decisoes\`, `web\` do original. `git diff f4211c7 HEAD -- <arquivos do PU3>` = só `ev\fixpu3-r20e.md` (+15/−3, o próprio `3cc68d0`).
- **HEAD:** início **`04ae1e0`**; durante `263da27`, `c184703` (feat(web) SES5), `6909a9c` (revisão PU5), `dd7d1bb` (fix catálogo) — nenhum toca os arquivos do PU3; **fechamento = HEAD no ato do commit** (registrado no metadata). O commit deste arquivo é path-limited (`ux\23-revisoes\R20f-PU3-fix.md`) e o push é ff.
- **O que não verifiquei:** leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos (iOS/iPad/Android), Firefox/Safari, zoom 200%, notificação do SO real (`sw.js` é do PU5), `prefers-reduced-motion` por emulação, PNGs/prints a olho (`vision_analyze` 429), o script de «17 asserts» do PU3 (não está no repositório — a conferência é a sonda própria), `app\` (SES5/PU5) fora deste card, `web\` do original (proibido).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R20e-PU3-push-artefatos.md:31-110
 -> Revisão-base: REV33-01…16 (defeito original e correção mínima pedida)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu3-r20e.md:10-25,83-99
 -> Evidência do FIX-PU3 (status por achado, medição, Pages)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:4310-4462
 -> REV33-01/02/03/04/05/07: default, tiposDesab, on, banner bloqueado, faixa + painel 4458
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:8581-8690
 -> REV33-01/16: handlers push-mestre/tipo/desbloquear/verificar/desativar-outros/tentar; pushFocar
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:6478-6484,6887-6889,7815
 -> REV33-06: portões PM-2 (personagem na luta), PM-3 (≥ 1 sessão), PM-1 (pós-envio)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:8493-8507 · ux\03-arquitetura-informacao.md:972
 -> REV33-12: #/privacidade blocos (a)–(d), 4 subprocessadores, WNS
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:30-2958 (grep) · 07:8635
 -> N-1: --push-* / .ms-switch / .push-* = 0 no arquivo; style termina em 2958
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:2340-2561,5749-5893,5914-5966,6019-6026
 -> REV33-08/02/03/04/14/15: CSS do push, pushBloco (BN), pushBannerHTML, pushFaixaHTML, NP-01C/BN, NP-02B
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html:1162 (data-total-telas), PU-01E
 -> REV33-15 (plural «tipos desabilitados»), REV33-12 (WNS), 103/206
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md:24-26,91-92
 -> REV33-13 (143/107/79), N-3 (121→124 histórico); DS `window.__medicao` 107/79/87/0 falhas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:24,31,718-795,779,783,1053-1057,1083,1145-1151
 -> REV33-09/10/12: P-86 §3.19, §3.14, §3.15 A–G, Total 452, AC-443, AC-445
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pu3-push-artefatos.md:45-47
 -> REV33-11: §5 reescrita (90c49e9 = 5 arquivos, +97/−6; delta em 9d67fb1 + 61dfee4)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\css\extensoes-push.css · telas\np-01-a.html · np-02-bloqueado.html · np-05-bloqueado.html
 -> régua do C71 (52×30, polegar 22) e do markup bloqueado (N-1/N-2)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\rpu3b_{proto,b,c,d}.mjs / .json
 -> sondas Chromium desta re-review (descartáveis, fora do repo)
```
