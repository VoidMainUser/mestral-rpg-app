# PT-4b · Re-review curto do FIX-PT (A+B) — confirmação dos REV15-01…08

- **Card:** PT-4b (`t_be934a15`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase1b.md`) · **Data:** 2026-12-31.
- **Revisão de origem:** `revisao-fase1.md` (PT-4, `t_ba66c1e6`, commit `1a894ce`) — **0 B · 4 A · 4 P**, REV15-01…08.
- **Objeto:** `374982f` (FIX-PT-A, servidor/conteúdo) e `8ada7ce` (FIX-PT-B, web); entre os dois entrou `a478432` (revisão do IB4, só `app\docs\fase-b\revisao-ib4-topo.md`).
- **HEAD revisado:** `8ada7ce9aebe30e1c389b92a73c59ce61a011a02` — «fix(web): ajustes da revisao PT-4 (toggle de traducao, licenca via modifications, summary)»; pai `a478432`.
- **Método:** leitura das duas evidências (`fixpt-a.md`, `fixpt-b.md`), dos diffs `1a894ce..HEAD` e dos arquivos citados no HEAD; **execução real** de `cd app\server && npm test`, `cd app\web && npm test`, `npm run lint:i18n -w server` (de `app/`), `node scripts\catalog-ptbr.mjs`, **probe próprio** do lint com overlay sintético e `E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs`; sha256 próprios do snapshot e do overlay; probe de busca/merge em `node -e`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push.

---

## 1 · Veredito: **APROVADO**

**8/8 corrigidos · 0 abertos · 0 bloqueadores · 0 atritos novos.**

Os dois commits fecham as 4 pendências de fechamento (REV15-01…04) e os 4 polimentos (REV15-05…08), sem afrouxar assert (o `fireball` segue sem `i18n` *e* com descrição EN fixada), sem tocar no snapshot (`20cab21f…` idêntico ao pin e ao `1a894ce`), sem mexer em campo mecânico e sem regressão: **server 32/32 arquivos · 229/229**, **web 21/21 · 220/220**, **e2e 18-pt2-traducao 10/10** (minha corrida).

---

## 2 · Por achado — estado no HEAD `8ada7ce`

| Achado | Estado | Correção (arquivo:linha no HEAD) | Prova |
|---|---|---|---|
| **REV15-01** · suíte server vermelha (216/218) | **CORRIGIDO** | `app\server\test\catalog-i18n.test.js:119-157` — `describe` renomeado («overlay real: 15 condições traduzidas»), `REAL_ENTRIES = Object.keys(overlayJson.entries).length` computado do arquivo e afirmado `15`; os 4 asserts (`:135`, `:140`, `:146`, `:156`) comparam com ele. `:179-198` — `prone` afirma `{locale:'pt-BR', nomePt:'Caído'}` + `name==='Prone'` + `description` = EN do snapshot; **`fireball` mantido** sem `i18n` (`:183`) e **reforçado** (`:184`, descrição = `rawRecord('spells','fireball').description`); `:196-197` novo assert de busca `prone` → `nomePt:'Caído'` | `cd app\server && npm test` → **32/32 arquivos · 229/229** (7,5 s) |
| **REV15-02** · `SRD_MODIFICATIONS` + `/licenca` + fixture | **CORRIGIDO** (servidor + web) | **Servidor:** `app\server\src\catalog-license.js:8-9` texto novo («parcialmente traduzidas e adaptadas para português brasileiro (PT-BR)… os nomes canônicos e os campos mecânicos permanecem em inglês… snapshot original é mantido intacto»), exposto em `:27`; testes `test\catalog.test.js:53-61` e `test\catalog-i18n.test.js:706-707`. **Web:** `app\web\src\screens\Publicas.jsx:345` lê `dados.modifications` (trim) e `:363-366` renderiza **integral** em `p[data-modificacoes]`, com fallback `:367-371` ao cartão anterior; crédito (`:360`) e links CC (`:361`) intactos; 0 `img`. **Fixture:** `app\web\test\pt2-catalogo.test.jsx:236` = texto novo; testes `:239-276` (parágrafo = `modifications` integral, e fallback com `modifications` vazio); e2e `:119-146` | `catalog.test.js` «modifications declara…» ok; web 220/220; e2e Licença 1280/360 ok (`[data-modificacoes]`, sem «nenhum texto do SRD foi traduzido ou alterado») |
| **REV15-03** · lint de invariantes §6.3 fora do repo/CI | **CORRIGIDO** | `app\server\scripts\i18n-lint.mjs` (novo, 286 linhas): `lintOverlayInvariants` `:135-200` (dados `\d+d\d+` EN⊆PT, números EN⊆PT, nomes canônicos EN preservados + `nomePt` só com `nomePtAprovado`, `termosProibidosNoPt` por `\b`, vazio/placeholder/id desconhecido); `lintCatalogDir` `:218-240` (valida snapshot/manifesto/hash + leitura estrita); CLI `:256-286` (exit 1 em violação). Script npm `server\package.json:15` (`lint:i18n`), `app\package.json:19`; **CI** `.github\workflows\ci.yml:63-68` passo «Lint de invariantes i18n (EN×PT)» no job `test-server` (`npm run lint:i18n -w server`, de `app/`). Testes `test\i18n-lint.test.js:61-225` (10: real 15/15, 7 sintéticos, absent, CLI exit 0 × exit 1) | `cd app && npm run lint:i18n -w server` → `invariantes ok: 15/15 entrada(s)… snapshot 20cab21f9836… intacto`; **probe próprio**: overlay sintético (`5 pés`→`10 pés` em `conditions/prone`, manifesto re-hasheado) → **exit 1**, `VIOLACAO [numero_ausente] conditions/prone: descricaoPt: numero «5» EN=1 PT=0` + `FALHA [error]: invariantes_i18n` |
| **REV15-04** · preferência local «exibir traduções» | **CORRIGIDO** | `app\web\src\traducoes.js` (novo, 40 linhas): chave `mestral.traducoes` `:6`, `lerTraducoes` `:10-12` (**padrão ligado**: apenas `'off'` desliga), `definirTraducoes` `:28-33` grava `'on'`/`'off'` e notifica, `assinarTraducoes` `:16-20`, sincroniza outra aba `:36-40`. UI `app\web\src\screens\Biblioteca.jsx:204-236` (`useTraducoes` + `ToggleTraducoes`): `<label>` «Exibir traduções», input real `type=checkbox role=switch` (`:222-229`) com `aria-describedby` e `checked=ativo`, trilha/polegar `aria-hidden` (`:230`); no cabeçalho do Catálogo `:269` e na ficha `:400`. Comportamento: ligado → `(nomePt)` na lista `:331` e cartão PT + «Ver original em inglês» na ficha `:412-427`; desligado → só EN `:331` e cartão «Texto do SRD (inglês)» `:428-433`. CSS `app\web\src\styles\app.css:344-355` (alvo ≥44 px `:347`, foco `:354`, só tokens). Testes `app\web\test\pt2-catalogo.test.jsx:303-311` (contrato CSS) e `:314-389` (padrão ligado/switch acessível; desligado omite PT, grava `'off'`, persiste ao remontar, religar volta; ficha desligada = cartão EN); e2e `:149-205` (on → off → reload → on, 2 temas) | web 220/220; e2e 10/10 — `PT2 toggle {"alvo":{"w":148,"h":44}}` nos 2 projetos (x780 em 1280, x16 em 360); `localStorage` `'off'` conferido na spec |
| **REV15-05** · `summary` sem marcador (`display:flex`) | **CORRIGIDO** | `app\web\src\styles\app.css:336-337` — `.cat-origem > summary{ display: list-item; min-height: 44px; … }` + `::marker` na cor primária; `:338` foco mantido. Contrato `pt2-catalogo.test.jsx:295-298` (exige `list-item`, proíbe `flex`); e2e `:66-76` (`display` computado, delta ≥ 8, h ≥ 44) | **minha corrida da spec 18:** `marcador {delta:15.9, h:44, display:"list-item"}`, `alturaSummary 44`, `summary {x:217,w:846,h:44}` (1280) e `{x:33,w:294,h:44}` (360), `overflow 0` — **delta 15,9 px ≠ 0** |
| **REV15-06** · `exhaustion` «Exaustão» × ficha «Exausto» | **CORRIGIDO** | `app\server\catalog\pt-BR\catalog.pt-BR.json:20-21` — `nomePt:"Exausto"` e 1ª frase «condição Exausto»; `glossario.json:30` ganha a entrada `exhaustion → exausto` (nota: substantivo «exaustão» permanece) e `:13` (`regras.consistencia`) registra a decisão; `srd.js:53` `'Exausto'` intocado. Aliases `exausto`/`exaustao` seguem achando | probe `node -e`: `exausto → ['exhaustion']`, `exaustao → ['exhaustion']`, `nomePt: Exausto`; manifest regenerado (sha `640d213f…` = sha256 próprio do arquivo, 8.593 bytes, 15 entradas) |
| **REV15-07** · concordância em `grappled`; «charmed» | **CORRIGIDO** | `catalog.pt-BR.json:29` — «pelo menos duas categorias **menores**»; `:13` — «nem **torná-lo alvo** de habilidades ou efeitos mágicos que causem dano» | lint 15/15 (números/dados inalterados) + leitura própria |
| **REV15-08** · «salvaguardas» × glossário «teste de resistência» | **CORRIGIDO** | `app\server\src\rulesets\dnd5e-2024\srd.js:79, 99, 104, 109, 151` — os 5 resumos (`paralyzed`, `restrained`, `stunned`, `unconscious`, `topple`) agora «testes de resistência»/«teste de resistência»; `grep salvaguarda` no `srd.js` = **0**; nota em `glossario.json:13` | suíte server 229/229 (nenhum teste fixava o texto antigo) |

---

## 3 · Testes e medições — rodados de verdade (HEAD `8ada7ce`)

| Suíte | Comando | Resultado |
|---|---|---|
| Servidor (Vitest) | `cd app\server && npm test` | **32/32 arquivos · 229/229** (7,5 s) — baseline do PT-4 era 216/218 |
| Web (Vitest/jsdom) | `cd app\web && npm test` | **21/21 arquivos · 220/220** (6,4 s) — baseline 215/215 |
| Lint i18n (npm, de `app/`) | `cd app && npm run lint:i18n -w server` | `invariantes ok: 15/15 entrada(s)… snapshot 20cab21f9836… intacto` (exit 0) |
| Lint i18n (CLI, sintético próprio) | `node scripts\i18n-lint.mjs --catalog-dir <tmp>` | **exit 1** — `VIOLACAO [numero_ausente] conditions/prone…` |
| Validador do overlay | `cd app\server && node scripts\catalog-ptbr.mjs` | `overlay valido: 15 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` |
| E2E `18-pt2-traducao` (2 projetos) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **10 passed em 24,1 s** (1280×720 e 360×800) |
| Hashes próprios | `sha256sum` + `git show 1a894ce:` | snapshot `20cab21f…` idêntico ao `1a894ce`; overlay `640d213f…` = `manifest.pt-BR.json:5` (8.593 bytes, 15 entradas) |
| Busca/merge | probe `node -e` | `exausto`/`exaustao` → `exhaustion`; `nomePt: Exausto`, `name: Exhaustion` |

---

## 4 · O que não verifiquei e observações

- **Suíte e2e completa (~164 testes):** não reexecutei; só a spec 18 (destino do FIX-PT-B), 10/10.
- **Leitor de tela real (NVDA/VoiceOver), Safari/iOS, zoom 200 %, contraste por razão:** não testados; acessibilidade do toggle conferida por marcação (label, `role=switch`, `aria-describedby`, `aria-hidden` na trilha, `:focus-visible`) e pelo e2e/unit.
- **Fases 2–5 / 67 registros da fase 1 da proposta:** fora deste recorte (overlay com as 15 condições).
- **`web\` do original:** não lido.
- **Observação de escopo (não é achado):** `app\web\src\ficha\dados.js:33`, `help.js:6,21`, `Ficha.jsx:379,390`, `FichaForm.jsx:112,163` ainda dizem «salvaguardas» como rótulo da UI (fora do REV15-08, que visava os 5 resumos do `srd.js`); fica registrado para uma passada editorial futura.
- **Nota de HEAD (outro card em paralelo):** durante a conferência, o card IB4/R18 commitou `d6babc7` (`test(e2e): tema em /conta e /campanhas + ajustes do R18`) sobre o `8ada7ce` — toca só `app\e2e\tests\17-icones-topo.spec.mjs`, `app\web\src\styles\topo.css` e evidências do IB4. **Não** sobrepõe nenhum arquivo do FIX-PT nem as referências de linha deste re-review; o pai deste commit é `d6babc7` e a árvore dos arquivos revisados é a do `8ada7ce`.

---

## 5 · HEAD, números e commits

- **HEAD revisado:** `8ada7ce9aebe30e1c389b92a73c59ce61a011a02` (`fix(web): ajustes da revisao PT-4 (toggle de traducao, licenca via modifications, summary)`); pai `a478432`; commits do objeto `374982f` (FIX-PT-A) e `8ada7ce` (FIX-PT-B).
- **Números:** server **229/229** (32 arquivos); web **220/220** (21 arquivos); e2e 18 **10/10** (24,1 s); lint i18n **15/15**; overlay sha `640d213f…` (15 entradas, 8.593 bytes); snapshot `20cab21f…` intacto; REV15 **8/8 corrigidos, 0 abertos**.
- **Commit desta revisão:** `docs(review): re-review do FIX-PT (traducao fase 1)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase1.md
 -> achados REV15-01…08 e correções mínimas (origem deste re-review)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-a.md
 -> FIX-PT-A: REV15-01, -02 (servidor), -03, -06, -07, -08
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-b.md
 -> FIX-PT-B: REV15-02 (web), -04, -05
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :119-157 asserts de 15 entradas; :179-198 fireball mantido/reforçado + prone com i18n; :706-707 license
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-license.js
 -> :8-9 SRD_MODIFICATIONS novo; :27 modifications
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :135-200 núcleo; :218-240 diretório; :256-286 CLI
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :61-225 10 testes (real, sintéticos, CLI exit 0/1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\ci.yml
 -> :63-68 passo Lint de invariantes i18n (EN×PT)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\package.json
 -> :15 lint:i18n; :16 catalog:check
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\package.json
 -> :19 lint:i18n (raiz)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :13 charmed; :20-21 exhaustion; :29 grappled
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :13 regras.consistencia; :30 exhaustion → exausto
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha 640d213f…, 8593 bytes, 15 entradas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\rulesets\dnd5e-2024\srd.js
 -> :53 Exausto; :79,99,104,109,151 testes de resistência (REV15-08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\traducoes.js
 -> :6 chave; :10-12 ler; :28-33 definir; :36-40 storage
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :204-236 hook/toggle; :269 cabeçalho; :331 lista; :400 ficha; :412-433 cartão PT × EN
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Publicas.jsx
 -> :345 leitura; :363-371 modifications + fallback
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :336-338 summary list-item + ::marker; :344-355 toggle
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\pt2-catalogo.test.jsx
 -> :236 fixture; :239-276 Licença; :290-311 contratos CSS; :314-389 toggle
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :66-76 marcador 15,9 px/44 px; :119-146 Licença; :149-205 toggle on/off/reload
```
