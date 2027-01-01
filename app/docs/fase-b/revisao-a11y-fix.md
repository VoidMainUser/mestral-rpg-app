# R-A11Y · Re-review curto do FIX-A11Y — confirmação dos A11Y-01…07

- **Card:** R-A11Y (`t_9a010dbe`; DESTINO `app\docs\fase-b\revisao-a11y-fix.md`) · **Data:** 2027-01-01 (America/Sao_Paulo).
- **Revisão de origem:** `evidencia\pos-fase-b\a11y-auditoria.md` (A11Y1, `t_3f62f89a`, commit `8930a4e`) — **0 B · 4 A · 3 P**, achados A11Y-01…07 (`:117-155`).
- **Objeto:** commit `ad42a8f2c38006e76f1dd6a425f1b17787e99c62` — «fix(web): ajustes da auditoria de acessibilidade (labels, h1 na Mesa, aria-current)» + evidência `evidencia\pos-fase-b\fix-a11y.md` (13 arquivos, +547 −13).
- **HEAD revisado:** `570a312feb806579943998be8f892eb96879be0e` («docs(review): re-review do FIX-PU1 (push UX)»). O main andou durante a revisão (`dc0098d` → `570a312`: 7 commits de outros cards — sessões no servidor, reviews, specs de UI; depois ainda `760bf5a`, doc de outro card, antes do meu commit); **nenhum arquivo do recorte mudou**: `git diff --name-only ad42a8f HEAD -- app/web app/e2e app/docs/fase-b/implementacao-web.md` = **vazio** (no HEAD pai deste commit; e `evidencia\pos-fase-b\fix-a11y.md` idem). O worktree estava sujo no início (WIP de sessões do outro card, depois commitado em `4f4cf9a`); nada disso é meu.
- **Método:** leitura de `a11y-auditoria.md`, `fix-a11y.md`, `git show ad42a8f` (código, testes, CSS, doc); leitura do estado atual dos arquivos citados; **`cd app\web && npm test`**; **axe-core 4.14.1 próprio** no app real (build + servidor + seed por API + CSP ativa, `addInitScript`) em 3 rotas × 2 viewports × 2 temas = **12 execuções**, com medição de DOM no mesmo passo (h1, `aria-current`, chips, `<section>`, botão de destinatário) e o fluxo **Biblioteca → Ajuda** clicando no botão «?»; **e2e `tests/20-a11y-ajustes.spec.mjs`** (8/8, `E2E_SKIP_BUILD=1` no dist já com o fix); cálculo WCAG de contraste próprio; `getComputedStyle` com `contrast:'more'` em Chromium real. Scripts em scratch do reviewer (`C:\Users\jonna\AppData\Local\Temp\a11y-r\`, fora do repo; cópia do `lib.mjs` do A11Y1 com o caminho do `axe-core`). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito: **APROVADO**

**6/7 corrigidos · 1 documentado · 0 abertos · 0 bloqueadores · 0 achados novos** (4 observações P, nenhuma pede mudança).

- **A11Y-01** fechado: `Biblioteca.jsx:305` `aria-label={t.label + ' ' + t.count + ' registros no catálogo'}` + `:306` `<b>{t.label}</b> <span>{t.count}</span>` (nó de espaço). DOM real: 14 chips, **0** com nome que não comece pelo texto visível; «Magias 339» → «Magias 339 registros no catálogo».
- **A11Y-02** fechado: `Compositor.jsx:54` `aria-label={'Para: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}`; visível `:57` «Para: a mesa ▾» / «Para: <nome> ▾»; `aria-haspopup="dialog"` em `:53`.
- **A11Y-03** fechado: `Mesa.jsx:249` `<h1 className="ap-h1 ms-sr">Mesa</h1>` — 1 `h1` em 12/12 execuções, sem título visível «Mesa» duplicado, dentro de `main#conteudo`.
- **A11Y-04** fechado: `Shells.jsx:231` `const abaAtiva = naAjuda ? null : aba` (`:263`/`:271`); a Ajuda marca **só** o botão «?» (`:249`) — **1** `aria-current="page"` na carga direta **e** vindo da Biblioteca (0 `.is-ativa`); `/mesa` e `/biblioteca` seguem marcando aba+dock.
- **A11Y-05** fechado: `Ajuda.jsx:71` `<section … aria-labelledby="ajuda-inst-t">` (fecho `:92`); `div[aria-labelledby]` = **0**, sem `aria-prohibited-attr`.
- **A11Y-06** documentado (comportamento mantido): bullet em `app/docs/fase-b/implementacao-web.md:90`; nenhum código de foco/rota tocado.
- **A11Y-07** fechado: `ds.css:1121-1134` bloco `@media (prefers-contrast: more)` com 4 tokens × 2 temas; tokens aplicados de fato em Chromium (`contrast:'more'`) e as razões do fix conferem (ex.: `--cor-texto-3`/fundo 6,53→10,22 escuro, 5,64→10,01 claro).

**axe próprio (12 execuções): 0 violações** — `label-content-name-mismatch` 14→0 (biblioteca), 1→0 (mesa), `page-has-heading-one` 1→0 (mesa), `aria-prohibited-attr` 0 incomplete (ajuda). **`npm test` 25 arquivos · 252/252.**

---

## 2 · Por achado — estado no HEAD `570a312`

| Achado | Estado | Correção (arquivo:linha no HEAD) | Prova própria (medição) |
|---|---|---|---|
| **A11Y-01** · chips `.cat-tipo` — nome acessível ≠ texto visível (WCAG 2.5.3, atrito) | **CORRIGIDO** | `Biblioteca.jsx:305` `aria-label={t.label + ' ' + t.count + ' registros no catálogo'}`; `:306` `<b>{t.label}</b> <span>{t.count}</span>` (nó de espaço, comentário `:302-304`) | axe 4.14.1, 12 execuções: **0** `label-content-name-mismatch` (eram 14 nós × 2 no desktop) e 0 incomplete; **14 chips** em todas as execuções, **0** com `aria-label` fora do prefixo do texto visível; amostras: «Magias 339» → «Magias 339 registros no catálogo», «Itens mágicos 277» → «Itens mágicos 277 registros no catálogo»; e2e 20-A11Y-01 ✓ nos 2 viewports |
| **A11Y-02** · botão de destinatário do Compositor (WCAG 2.5.3, atrito) | **CORRIGIDO** | `Compositor.jsx:54` `aria-label={'Para: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}`; texto visível `:57` «Para: a mesa ▾» / «Para: <nome> ▾»; `aria-haspopup="dialog"` `:53`; `:51` classe `ms-chip--ligado` no sussurro | medição na Mesa (4 execuções): `aria-label` = «Para: a mesa», `innerText` sem `▾` = «Para: a mesa» — idênticos; axe `label-content-name-mismatch` = **0** na Mesa em 12/12 (era 1 nó × 4); sussurro: unit `a11y-ajustes.test.jsx:134-142` (nome «Para: sussurro para o mestre» × visível «Para: o mestre»), e2e 20-A11Y-02 abre o diálogo, escolhe a jogadora e volta a «a mesa» ✓ 2 vp; `03-mesa.spec.mjs:52` e `07-…:86,93` atualizados |
| **A11Y-03** · Mesa sem `<h1>` (`page-has-heading-one`, atrito) | **CORRIGIDO** | `Mesa.jsx:249` `<h1 className="ap-h1 ms-sr">Mesa</h1>` (comentário `:247-248`), logo após a abertura do `CampaignShell` (`:246`); `.ms-sr` = `ds.css:1073` (`position:absolute !important; width:1px; height:1px; clip:rect(0 0 0 0)`) | `h1` = `["Mesa"]` e classe `ap-h1 ms-sr` em **12/12**; axe `page-has-heading-one` = **0** (era 4/4); `grep <h1` em `Mesa.jsx` = só `:249`; `<h2>` da tela: «Próximo passo…» `:43` e «Instalar o Mestral como app» `:63` (o vazio «A mesa ainda está em silêncio» é `Vazio` em `:205/:229`, não é título «Mesa») — **sem duplicar visível**; dentro de `main#conteudo` (`Shells.jsx:267-268`); e2e 20-A11Y-03: caixa ≤ 2 px, `clip != auto`, 0 títulos visíveis «Mesa», skip-link 1º Tab → `main#conteudo` ✓ 2 vp |
| **A11Y-04** · Ajuda com `aria-current="page"` duplicado (atrito) | **CORRIGIDO** | `Shells.jsx:231` `const abaAtiva = naAjuda ? null : aba` (comentário `:228-230`); `:263` `<AbasDesktop ativa={abaAtiva} />`; `:271` `<DockCelular ativa={abaAtiva} />`; `:226` `naAjuda` por pathname; `:249` `aria-current={naAjuda ? 'page' : undefined}` só no botão «Ajuda»; `Ajuda.jsx:52` `aba={origem}` (só origem do «Voltar», `:25-27/:53`) | 12 execuções em `/c/:id/ajuda`: `[aria-current="page"]` = `["Ajuda"]` (**1**) e `.ms-aba.is-ativa, .ms-dock__item.is-ativa` = **0** em 12/12; **carga direta** → `voltar=/c/:id/mesa`; **vindo da Biblioteca** (clique em `a[aria-label="Ajuda"]` a partir de `/c/:id/biblioteca`, 4 execuções) → `atuais=["Ajuda"]`, `isAtivas=0`, `voltar=/c/:id/biblioteca`; regressão: `/biblioteca` = `["Biblioteca","Biblioteca"]` (aba+dock), `/mesa` = `["Mesa","Mesa"]`; e2e 20-A11Y-04 cobre os 3 passos ✓ 2 vp |
| **A11Y-05** · `div[aria-labelledby]` na Ajuda (`aria-prohibited-attr`, polimento) | **CORRIGIDO** | `Ajuda.jsx:71` `<section className="mesa-instalar ajuda-instalar" aria-labelledby="ajuda-inst-t">` … `:92` `</section>` (comentário `:70`); `#ajuda-inst-t` segue no `<b>` `:72`; CSS só por classe (`.mesa-instalar` `app.css:489`, `.ajuda-instalar` `:493`) | `[aria-labelledby="ajuda-inst-t"]` = `["SECTION"]` e `div[aria-labelledby]` = **0** em 12/12; axe em `/ajuda`: **0** violações e **0** incomplete (o `aria-prohibited-attr` incomplete do A11Y1 §9 sumiu) |
| **A11Y-06** · skip-link não é o 1º Tab em 6 telas auth/conta (polimento) | **DOCUMENTADO** (comportamento mantido; decisão do A11Y1) | `app/docs/fase-b/implementacao-web.md:90` — bullet «**Acessibilidade — skip-link × foco de rota (A11Y-06 da auditoria A11Y1, decisão mantida):**…» (6 rotas, motivo, caminho alternativo `#conteudo`) | `git show --stat ad42a8f`: só doc nesse ponto — `components/auth.jsx`/router **não** aparecem no commit (diff do commit: 13 arquivos, nenhum de foco de rota); texto confere com a auditoria (`:148-151`) |
| **A11Y-07** · `prefers-contrast: more` não tratado; `forced-colors` sem ajuste (polimento) | **CORRIGIDO** | `ds.css:1121-1134` — `@media (prefers-contrast: more){ :root{…} html[data-tema="claro"]{…} }` (`:1122-1127` escuro: texto-2 `#e2d8c2`, texto-3 `#c9bda4`, linha `#5c5342`, borda-campo `#b7a688`; `:1128-1133` claro: `#2c2418`, `#3a3124`, `#a99a7e`, `#5c4e38`), último bloco do arquivo (`wc -l` 1136); `forced-colors` intocado | Chromium real `emulateMedia({contrast:'more'})`: tokens mudam nos 2 temas (escuro texto-3 `#a3967e`→`#c9bda4`; claro `#615642`→`#3a3124`; t2/linha/borda idem); cálculo WCAG próprio reproduz o fix — escuro: texto-3/fundo 6,53→**10,22**, texto-3/sup1 6,02→**9,42**, borda/sup1 4,24→**7,36**, linha/fundo 1,59→**2,51**; claro: 5,64→**10,01**, 6,61→**11,74**, 5,13→**7,42**, 1,28→**2,16** (linha é decorativa, segue < 3 como no base); `web/test/contraste.test.js` passa na suíte (252/252) |

**Resumo:** CORRIGIDO 6 (A11Y-01, 02, 03, 04, 05, 07) · DOCUMENTADO 1 (A11Y-06) · **AINDA ABERTO 0**.

---

## 3 · Testes e medições — rodados de verdade (2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (unit) | `cd app\web && npm test` (00:49) | **25 arquivos · 252/252** (9,73 s, Vitest 5.1.2) — igual ao declarado em `fix-a11y.md:94` (era 24 · 244; +1 arquivo / +8 em `a11y-ajustes.test.jsx`) |
| E2E do recorte | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/20-a11y-ajustes.spec.mjs` | **8/8** (19,4 s; 4 testes × desktop-1280x720 + mobile-360x800). `E2E_SKIP_BUILD=1`: dist de 00:40 já tem o fix (chunk `Biblioteca-*.js` com «registros no catálogo»; 0 `Destinatário: ` nos chunks) e nada de `app/web` mudou desde `ad42a8f` |
| axe-core 4.14.1 (próprio) | `node 02-axe-r.mjs` (build real + `app/server` + seed por API + CSP ativa, 3 rotas × 2 vp × 2 temas = **12 execuções**, tags wcag2a/2aa/21a/21aa/22aa/best-practice) | **0 violações em 12/12**; 0 incomplete, exceto `color-contrast` em `select` na `biblioteca` (1 nó × 4) = o falso positivo já esclarecido no A11Y1 §9 (seta SVG `.ms-selecao`); `h1`/`aria-current`/chips/`<section>`/destinatário medidos no mesmo passo (coluna «Prova» da §2) |
| `prefers-contrast` | `emulateMedia`/context `contrast:'more'` em Chromium (escuro e claro) | tokens reforçados aplicados nos 2 temas; base sem a preferência |
| Contraste (cálculo próprio) | `node -e` (WCAG 2.x, luminância relativa) | todos os pares do fix conferem exatamente; **nenhum** par novo abaixo do limite para texto (≥ 4,5) ou borda de campo (≥ 3) |
| Full e2e / suíte inteira | — | **não** reexecutei (só o spec 20; os 17/19/03/07 que o fix declara ter rodado não foram repetidos) |

- **Os testes novos pegam o defeito?** Sim: `a11y-ajustes.test.jsx:89-198` cobre A11Y-01…04 (chip `aria-label` = `texto + ' registros no catálogo'` sem `:`; `Para: …`; 1 `h1` `.ap-h1.ms-sr` em `main#conteudo`; 1 `aria-current` = Ajuda para origens `mesa`/`biblioteca`/`campanha` + regressão da Mesa) e o e2e 20 repete os 4 no app real. Os asserts antigos que buscavam `/Destinatário/` foram atualizados, não afrouxados (`compositor.test.jsx` 3×; `03-mesa.spec.mjs:52`; `07-…:86,93`).
- **Regressão:** nenhuma observada — `npm test` 252/252; nas 3 rotas que rodei (`mesa`, `ajuda`, `biblioteca`) + o retorno a `/c/:id/biblioteca` pelo «Voltar» (clique no botão «?») o `aria-current`/`h1` segue o esperado (Mesa: 2 marcados; Biblioteca: 2; Ajuda: 1); `git diff ad42a8f^ ad42a8f -- app/web/src` só toca os 5 `.jsx` + `ds.css`.

---

## 4 · Observações (P, não bloqueiam) e o que não verifiquei

**Observações**
1. **A11Y-02 no sussurro** — o nome acessível «Para: sussurro para <nome>» **passa** no axe (subsequência contígua de tokens) e é **literalmente** a correção sugerida pela auditoria (`a11y-auditoria.md:126`). Na leitura estrita da WCAG 2.5.3 (rótulo visível como sequência contínua dentro do nome), «Para: <nome>» não aparece literalmente porque o «sussurro» entra entre «Para:» e «para <nome>». Se um dia quiserem fechar a leitura estrita, a alternativa é `aria-label={'Para: ' + destNome + ' — sussurro'}` (contém o texto visível contíguo e acrescenta a palavra). Não peço mudança agora.
2. **`fix-a11y.md:55`** diz «(3 elementos marcados; **a auditoria media 2**)» — a auditoria também contou **3** elementos (`a11y-auditoria.md:136`: Ajuda + aba + dock). É imprecisão só da evidência; a medição pós-fix (1) está certa.
3. **`fix-a11y.md:34`** «o espaço não muda o layout» — não remedi largura dos chips; o argumento é o CSS Flexbox (nó de espaço em `inline-flex` não vira item; `ds.css:467-468` `gap:6px`) e os 14 chips renderizam com o mesmo texto visível. Alvos ≥ 44 px do A11Y1 não foram remedidos aqui.
4. **`Ajuda.jsx:52`** ainda passa `aba={origem}` a `CampaignShell`; pós-fix a prop é só origem (comentário em `Shells.jsx:228-230` explica). Nome da prop ficou enganoso — cosmético.

**O que não verifiquei**
- **Leitor de tela real** (NVDA/VoiceOver/Narrator), anúncio do `h1` a cada troca de rota SPA, timing de `aria-live`/`aria-current` com AT — segue `NV` do A11Y1 §10 (não automatiza aqui).
- **`forced-colors` com o tema Alto Contraste do SO** (só a emulação do A11Y1 §6; nada foi mudado aí; `forced-colors` segue sem regra dedicada, como o fix declara em `fix-a11y.md:89`).
- **Zoom de texto 200 % (WCAG 1.4.4), reflow 320 px, alvos ≥ 44 px, `prefers-reduced-motion`** — não remedidos; nenhum arquivo de layout/estilo mudou além do bloco `prefers-contrast` e do `div`→`section` (CSS por classe).
- **Suíte e2e inteira** (só o spec 20) e as rotas fora do recorte (`ficha`, `combate`, `caderno`, `catalogo-pt-*`) — o A11Y1 já as recomenda para um A11Y2.
- **Dist**: confiei no dist de 00:40 (contém o fix; `app/web` inalterado desde `ad42a8f`) para o axe e o e2e (`E2E_SKIP_BUILD=1`); não rebuildei.

---

## 5 · HEAD, números e commits

- **HEAD revisado:** `570a312feb806579943998be8f892eb96879be0e` (início da revisão em `dc0098d`; `git diff --name-only ad42a8f 570a312 -- app/web app/e2e app/docs/fase-b/implementacao-web.md` = vazio).
- **Commit do objeto:** `ad42a8f2c38006e76f1dd6a425f1b17787e99c62` (13 arquivos, +547 −13) — `Biblioteca.jsx`, `Compositor.jsx`, `Shells.jsx`, `Ajuda.jsx`, `Mesa.jsx`, `ds.css`, `a11y-ajustes.test.jsx` (novo), `compositor.test.jsx`, `20-a11y-ajustes.spec.mjs` (novo), `03-mesa.spec.mjs`, `07-biblioteca-tema-offline.spec.mjs`, `implementacao-web.md`, `fix-a11y.md`.
- **Números:** A11Y **6 corrigidos · 1 documentado · 0 abertos**; `npm test` **25 arquivos · 252/252**; e2e 20 **8/8**; axe próprio **12 execuções · 0 violações** (0 incomplete relevante).
- **Commit desta revisão:** `docs(review): re-review do FIX-A11Y` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\a11y-auditoria.md
 -> A11Y1: achados A11Y-01…07 (:117-155); matriz axe (:72-111); §9 incompletos (:296-304); §10 NV (:307-320)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-a11y.md
 -> FIX-A11Y: resumo (:7-17); A11Y-01 (:19-36); A11Y-02 (:38-44); A11Y-03 (:46-51); A11Y-04 (:53-65); A11Y-05 (:67-70); A11Y-06 (:72-74); A11Y-07 (:76-89); verificação (:91-121)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :302-304 comentário A11Y-01; :305 aria-label; :306 <b>…</b> <span>…</span> com nó de espaço
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Compositor.jsx
 -> :47-48 comentário A11Y-02; :53 aria-haspopup; :54 aria-label «Para: …»; :57 texto visível «Para: … ▾»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Mesa.jsx
 -> :247-248 comentário A11Y-03; :249 <h1 className="ap-h1 ms-sr">Mesa</h1>; :43/:63 <h2>; :205/:229 Vazio «A mesa ainda está em silêncio»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx
 -> :226 naAjuda; :228-230 comentário A11Y-04; :231 abaAtiva; :249 aria-current do botão «Ajuda»; :263 AbasDesktop; :271 DockCelular; :105-149 AbasDesktop/DockCelular (is-ativa/aria-current); :267-268 main#conteudo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Ajuda.jsx
 -> :52 aba={origem}; :19-27 origem/nomeOrigem/destinoOrigem; :70 comentário A11Y-05; :71 <section aria-labelledby>; :72 #ajuda-inst-t; :92 </section>
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\ds.css
 -> :1073 .ms-sr; :467-468 .ms-chip (inline-flex, gap 6px); :1121-1134 @media (prefers-contrast: more) (tokens :1122-1127 e :1128-1133); :11-23/:143-155 tokens base
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\implementacao-web.md
 -> :90 bullet A11Y-06 (skip-link × foco no h1; decisão mantida)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\a11y-ajustes.test.jsx
 -> :89-116 A11Y-01; :118-143 A11Y-02; :145-164 A11Y-03; :166-198 A11Y-04 (+ regressão)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\20-a11y-ajustes.spec.mjs
 -> :37 A11Y-03; :83 A11Y-02; :107 A11Y-01; :127 A11Y-04 (carga direta, vinda da Biblioteca, regressão)
Fora do repo (scratch do reviewer): C:\Users\jonna\AppData\Local\Temp\a11y-r\
 -> lib.mjs (cópia do A11Y1, AXE_PATH apontando o axe-core 4.14.1 do qa-engineer), 01-seed.mjs, 02-axe-r.mjs, check-contrast.mjs, out\axe-r.json (12 execuções + fluxo Biblioteca→Ajuda), state.json
```
