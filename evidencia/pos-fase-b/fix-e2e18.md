# Evidência — FIX-E2E18 · e2e 18: «item sem tradução» troca `magic-items/defender` (PT-17 traduziu «Defensora») por `magic-items/vorpal-sword` — REV40-01

**Card:** FIX-E2E18 (`t_f5d2a593`) · **Data:** 2027-01-01
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase7.md` (PT-18, `t_e7d83d7c`, commit `9c75a38`) — **REV40-01 (Atrito)**.
**CI vermelho que originou o card:** run `53120902464` sobre `98e6b84` → `254 passed / 2 failed`, as 2 falhas em `tests/18-pt2-traducao.spec.mjs` («item sem tradução (Defender…)», `:101`, desktop + mobile).
**HEAD de partida:** `9c75a38` (`docs(review): revisao da fase 7 da traducao PT-BR`) — objeto traduzido `2c8a70d` (PT-17) + `98e6b84` (DEP-R3b) abaixo.
**DESTINO editado:** `app\e2e\tests\18-pt2-traducao.spec.mjs` + `evidencia\pos-fase-b\fix-e2e18.md` (este arquivo).
**Não tocado:** `app\server\` (inclui `catalog.pt-BR.json`, `srd-5.2.1.json`, `src/`, `scripts/`, `test/`), `app\web\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; **sem push** (commit local; o push+CI é do filho `t_582fcbae`).

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV40-01** (Atrito) — `tests/18-pt2-traducao.spec.mjs:85-120` fixava `magic-items/defender` como «item sem tradução» (comentário `:88-92`: «os 277 itens mágicos não têm `nomePt`/`descricaoPt`/`i18n`»). O **PT-17** (`2c8a70d`, fase 7 — magic-items A–L) deu `nomePt: "Defensora"` + `descricaoPt` a `magic-items/defender` (`catalog.pt-BR.json:5860`) → a lista mostra «Defender (Defensora)» e a ficha tem `section.cat-pt` + «Ver original em inglês». O `hasText: /^Defender$/` (`:101`) deixa de casar → **12 passed · 2 failed** (desktop + mobile; PT-18) e o CI reprova no próximo push. | O teste «item sem tradução» passou a usar **`Vorpal Sword`** (`magic-items/vorpal-sword`, item mágico **M–Z**, fora do recorte A–L da fase 7 — **não** tem chave em `catalog.pt-BR.json`; `getCatalogEntry('magic-items','vorpal-sword')` **não tem** `i18n`). Busca `vorpal` (1 resultado no catálogo), linha com `.ms-lista__titulo` exato `Vorpal Sword`, `[lang="en"]` = `Vorpal Sword`, **zero** `.cat-nome-pt`, `mark.cat-realce` = `Vorpal`, `href` canônico `/c/<cid>/biblioteca/catalogo/magic-items/vorpal-sword`; ficha: `h1` `Vorpal Sword`, heading «Texto do SRD (inglês)» visível, **zero** `section.cat-pt`, **zero** `.cat-nome-pt-linha`, **zero** «Ver original em inglês»; EN legível do SRD (`desc[1]` inteiro: «You gain a +3 bonus to attack rolls and damage rolls made with this magic weapon. In addition, the weapon ignores Resistance to Slashing damage.»), não JSON cru; `expectNoHorizontalOverflow`. Comentário do bloco atualizado (`FIX-E2E18`, histórico FIX-PT-C/FIX-R3(F) preservado). | `app\e2e\tests\18-pt2-traducao.spec.mjs:93-129` (comentário `:93-101`, `test(` `:102`) | e2e `18` teste `:102` (2 projetos) |

**Conferência de fonte (somente leitura; overlay + probe `node` sobre `app/server/src/catalog.js`):**

- `app\server\catalog\pt-BR\catalog.pt-BR.json` (HEAD `9c75a38`): **1052 entradas**; `magic-items/*` = **123** (A–L da fase 7 + `horn-of-valhalla-1`); **154 de 277** itens mágicos do snapshot continuam **fora** do overlay (`nomePt`/`descricaoPt`/`i18n` ausentes). **`magic-items/vorpal-sword` não é chave do overlay** (`/^vorpal/` em qualquer entrada → 0).
- `magic-items/defender` = `{nomePt: "Defensora", descricaoPt: "Arma (Qualquer arma corpo a corpo)…"}` (a causa do vermelho).
- `magic-items/vorpal-sword` no snapshot: `name: "Vorpal Sword"`, `rarity: Legendary`, `attunement: true`, `desc` = 3 linhas (`["Weapon (Glaive, Greatsword, Longsword, or Scimitar)", "You gain a +3 bonus… Slashing damage.", "When you use this weapon to attack a creature that has at least one head…"]`).
- **Probe `node` (dados reais, HEAD):**
  - `getCatalogEntry('magic-items','vorpal-sword')` → `hasI18n: false` (`Object.hasOwn(vor, 'i18n')`), `name: "Vorpal Sword"`.
  - `getCatalogEntry('magic-items','defender')` → `def_hasI18n: true`, `def_nomePt: "Defensora"`.
  - `searchCatalog({q:'vorpal', limit:5})` → **total 1** (`magic-items/vorpal-sword | Vorpal Sword`); `searchCatalog({q:'vorpal sword', limit:5})` → **total 1** idem. (Sem outro resultado que case `^Vorpal Sword$`; por isso o `filter` da linha é só salvaguarda, como antes.)
- **Contrato do servidor que fixa o mesmo id como «só EN»:** `app\server\test\catalog-i18n.test.js:283-285` — `getCatalogEntry('magic-items', 'vorpal-sword')` com `name: 'Vorpal Sword'` e `Object.hasOwn(vorpalSword, 'i18n') === false` (bloco PT-17, comentário `:282` «Fora do recorte (M–Z) `magic-items` continua «só EN»: sem bloco i18n»). O e2e e o teste do servidor passam a apontar para o mesmo registro.
- **Mecânica de UI (código lido, sem alteração):** `app\web\src\screens\Biblioteca.jsx:346-349` (título `[lang="en"]` + `.cat-nome-pt` só quando `traducoes && reg.nomePt`), `:144-173` `realcar` (realce sem caixa/acento → `mark.cat-realce`), `:445-451` ramo **sem** `i18n`: «Texto do SRD (inglês)» + `p.ap-p.sr-text[lang="en"]` com `textoSrd(record)` = `desc.join('\n')` (`:114-130`, ramo genérico `:127`) — é o parágrafo que o teste lê em `:125-127`.
- **Nada em `app\server` nem em `app\web` precisou mudar** (o overlay é lido dinamicamente; o teste só troca o exemplo e os literais).

## 2 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| E2E `18-pt2-traducao` (2 projetos: `desktop-1280x720` e `mobile-360x800`) | `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **14 passed (33,5 s)** — 7 testes × 2 projetos, 0 retries, 0 failures. Antes (PT-18, `9c75a38`): 12 passed · 2 failed (`:101`, «Defender» → «Defender (Defensora)»). |
| Web (`app\web`) | — | **não rodado**: `app\web` não foi tocado neste card (critério do card: `npm test` do web só se mudar web). A única mudança de produto é o spec e2e. |

**Observação de ambiente (real, encontrada nesta corrida):** o primeiro `npx playwright test` abortou com `browserType.launch: Executable doesn't exist at C:\Users\jonna\AppData\Local\hermes\tools\chromium_headless_shell-1260\…` porque `PLAYWRIGHT_BROWSERS_PATH` desta sessão aponta para `%LOCALAPPDATA%\hermes\tools` (só tem `chromium-1208`/`chromium-1254`), enquanto o navegador do `@playwright/test 1.66.1` está em `%LOCALAPPDATA%\ms-playwright\chromium_headless_shell-1260\…` (existente). Rodado com `env -u PLAYWRIGHT_BROWSERS_PATH` para usar o cache padrão; **nenhuma mudança de config/repo** por causa disso.

**Log real da corrida (console do Playwright):**

```
[e2e] servidor em http://127.0.0.1:49217 (pid 16600) data=C:\Users\jonna\AppData\Local\Temp\mestral-e2e-KO12jw campanha=755773c2-37dc-4b1e-b214-6edbf1500d8d ficha=0988e8f8-4795-4b3d-ae8b-3d660794e2a9

Running 14 tests using 1 worker

[1/14] [desktop-1280x720] › … busca em PT («caido») acha Prone (Caído) …
PT2 {"p":"desktop-1280x720","alturaSummary":44,"marcador":{"delta":15.9,"h":44,"display":"list-item"},"overflow":0,"h1":{"x":200,"w":880,"h":31},"pt":{"x":200,"w":880,"h":24},"summary":{"x":217,"w":846,"h":44},"tema":"claro"}
[2/14] [desktop-1280x720] › … item sem tradução (Vorpal Sword, item mágico M–Z sem entrada no overlay) …
[3/14] [desktop-1280x720] › … magia da fase 2 (Fireball, nv 3) …
[4/14] [desktop-1280x720] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[5/14] [desktop-1280x720] › … monstro com special_abilities (aboleth) …
[6/14] [desktop-1280x720] › … Licença: mantém o crédito … sem logos
[7/14] [desktop-1280x720] › … «Exibir traduções» (REV15-04) …
PT2 toggle {"p":"desktop-1280x720","alvo":{"w":148,"h":44,"x":780}}
[8/14] [mobile-360x800] › … busca em PT («caido») …   → PT2 {"p":"mobile-360x800",…,"overflow":0,…,"tema":"claro"}
[9/14] [mobile-360x800] › … item sem tradução (Vorpal Sword, item mágico M–Z sem entrada no overlay) …
[10/14] [mobile-360x800] › … magia da fase 2 (Fireball, nv 3) …
[11/14] [mobile-360x800] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[12/14] [mobile-360x800] › … monstro com special_abilities (aboleth) …
[13/14] [mobile-360x800] › … Licença … sem logos
[14/14] [mobile-360x800] › … «Exibir traduções» (REV15-04) …
PT2 toggle {"p":"mobile-360x800","alvo":{"w":148,"h":44,"x":16}}
[e2e] teardown: servidor 16600 encerrado, dataDir C:\Users\jonna\AppData\Local\Temp\mestral-e2e-KO12jw removido
  14 passed (33.5s)
```

**O que o teste `:102` garante (asserções, 2 projetos):** `buscar('vorpal')` → linha com `.ms-lista__titulo` texto exato `Vorpal Sword` (`hasText /^Vorpal Sword$/`); `titulo [lang="en"]` = `Vorpal Sword`; zero `.cat-nome-pt`; `mark.cat-realce` = `Vorpal`; `href` = `/c/<cid>/biblioteca/catalogo/magic-items/vorpal-sword`; ficha: `h1` `Vorpal Sword`, «Texto do SRD (inglês)» visível, zero `section.cat-pt` / `.cat-nome-pt-linha` / «Ver original em inglês»; `p.sr-text[lang="en"]` contém o `desc[1]` completo e não começa com `{`; overflow horizontal 0. O bloco do **Defender PT** (cartão `section.cat-pt` + «Defensora» + «Ver original em inglês») era **opcional** em REV40-01 e não foi criado: o card pede a troca do exemplo; o caminho «item com `i18n` na ficha» já tem cobertura (Fireball `:131`, Aboleth `:181`, toggle `:241`).

## 3 · Observações de escopo

- **Só `app\e2e\tests\18-pt2-traducao.spec.mjs` mudou no produto** (`git diff --numstat` → `19 10`; +9 linhas líquidas: 9 linhas de comentário novas + literais trocados). **Nenhuma mudança em `app\web`/`app\server`/`ux`** → `npm test` do web não executado.
- Varredura: nenhum outro spec/helper referencia `defender` (`grep -rn "efender" app/e2e/tests app/e2e/helpers` → só o spec 18, e só nos comentários `:91/:94/:95`); `vorpal` aparece só no spec 18 e em `app/server/test/catalog-i18n.test.js`.
- `E2E_SKIP_BUILD=1` usado como o card manda; `app\web\dist\index.html` é de 01/01 05:50 e nenhum arquivo de `app/web/src` ou `app/server/src` é mais novo (`find … -newer`) → dist fresco, sem rebuild.
- **Hotspot (registrado no handoff):** o worktree está compartilhado (`dir`); no momento desta corrida `git status --short` tinha **só** ` M app/e2e/tests/18-pt2-traducao.spec.mjs` → o commit leva apenas esse arquivo + esta evidência (sem `-a`). `.e2e-state.json` estava obsoleto (pid 3104/porta 65092 mortos) e nenhum `node.exe` rodava; a corrida subiu servidor próprio (pid 16600, porta 49217) e o teardown removeu o `dataDir`.
- Testes que NÃO rodei (fora do DESTINO): suíte e2e completa, `npm test` de servidor/web, lint do overlay — o card só pede a spec 18 (e o web se tocado). O CI do push (filho `t_582fcbae`) valida o restante.
- `web\` do original não lido; sem push; sem `kanban_create`; sem `kanban_block`; `app\server\`, `ux\` intocados.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\traducao-srd\revisao-fase7.md` → §2 `REV40-01` (achado, prova 12 passed · 2 failed em `:101`, correção mínima sugerindo `magic-items/vorpal-sword`), §4 (tabela de testes), §6 (números).
- `app\e2e\tests\18-pt2-traducao.spec.mjs` → `:85-92` histórico (FIX-PT-C/FIX-R3(F), «Wish → Defender»), `:93-101` comentário `FIX-E2E18`, `:102-129` teste «item sem tradução (Vorpal Sword…)»; `:8-13` helper `buscar`; `:131-162` Fireball PT; `:181-209` Aboleth PT/EN.
- `app\server\catalog\pt-BR\catalog.pt-BR.json` → 1052 entradas; `magic-items/*` 123 (`:5613-6101`); `magic-items/defender` `:5860` (`nomePt: "Defensora"`); **ausência** de `magic-items/vorpal-sword`.
- `app\server\catalog\srd-5.2.1.json` → `categories.magic-items` (277; `vorpal-sword`: `name`, `rarity`, `attunement`, `desc` 3 linhas; `defender`: A–L).
- `app\server\src\catalog.js` → `scoreEntry` (`:310-323`), `searchCatalog` (`:386+`), `getCatalogEntry`, `applyOverlayEntry` (overlay aplicado dinamicamente; sem `i18n` quando a chave não existe).
- `app\server\test\catalog-i18n.test.js:283-285` → contrato «M–Z `magic-items` sem `i18n`» (`vorpal-sword`).
- `app\web\src\screens\Biblioteca.jsx` → `textoSrd` (`:76-131`; `:127` `push(record.desc)`), `realcar` (`:138-173`), lista `:330-363` (título EN + `.cat-nome-pt` condicional a `traducoes && reg.nomePt`), ficha `:411-451` (ramo sem `i18n`: «Texto do SRD (inglês)» + `p.sr-text[lang="en"]`).
- `evidencia\pos-fase-b\fixpt-c.md` → formato da evidência anterior do mesmo ciclo («item sem tradução» Fireball → Wish, REV21-01).
- `evidencia\pos-fase-b\fix-r3.md` → histórico do FIX-R3(F) (Wish → Defender) — o passo anterior desta troca.
