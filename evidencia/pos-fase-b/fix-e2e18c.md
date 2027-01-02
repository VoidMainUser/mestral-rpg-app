# Evidência — FIX-E2E18c · e2e 18: «sem tradução» ficou sem objeto (1.326/1.326) — cenário reescrito com cobertura 1.326/1.326 (modo **b**)

**Card:** FIX-E2E18c (`t_37a2d55e`) · **Data:** 2027-01-01
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase8.md` (PT-22, commit `1b9e36b`) — **REV42-01** (Atrito, herdado do PT-21): `app\e2e\tests\18-pt2-traducao.spec.mjs` **12 passed · 2 failed** (`:117-167`, falha `:125`, desktop + mobile) porque o cenário «item sem tradução (Fighter, classe sem entrada no overlay)» não tem mais objeto — a fase 8 (PT-21, `8c2bded`) fechou o overlay em **1.326/1.326** e `classes/fighter` tem `nomePt: "Guerreiro"`.
**HEAD de partida:** `1b9e36b273d3aa674ed1bbfed592ebdf183b14ab` (`docs(review): revisao da fase 8 (traducao PT-BR completa — 1326)`).
**DESTINO editado:** `app\e2e\tests\18-pt2-traducao.spec.mjs` + `evidencia\pos-fase-b\fix-e2e18c.md` (este arquivo).
**Não tocado:** `app\server\` (snapshot, overlay, `src\`, `test\`), `app\web\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; **sem push** (commit local; o push+CI é do filho `t_582fcbae`).

## 0 · Modo escolhido: **(b)** — remover o cenário «sem tradução» e assertar 1.326/1.326

Dois motivos objetivos:

1. **O cenário «só EN» não existe mais no catálogo real** — o overlay cobre 1.326/1.326 registros do snapshot (14 categorias), todos com `nomePt`/`descricaoPt`/`campos` não vazios (conferido: 0 vazias, diferença simétrica de ids snapshot × overlay = 0). Um «exemplo sem tradução» é impossível de manter sem inventar dado falso no servidor real (proibido: não tocar `app\server\`).
2. **O fallback «sem entrada no overlay → só EN» já é contrato unitário fechado** (e foi rodado nesta máquina, verde):
   - **servidor** — `app\server\test\catalog-i18n.test.js` (`makeCatalogFixture` `:43`) tem `writeOverlay` + fixture sintética com item sem entrada: **`:647` «item sem entrada no overlay: nenhum bloco i18n (fallback EN)»** (`Object.hasOwn(blinded,'i18n') === false`) e **`:952` «GET entries de item sem tradução: i18n null e record EN intacto»**; e o overlay vazio `:562` («overlay com entries vazio: status loaded, 0 entradas, API sem i18n»). Arquivo: **38 passed (38)** (9,27 s).
   - **web** — `app\web\test\pt2-catalogo.test.jsx:150` **«item sem tradução na busca fica só com o nome EN (sem parênteses nem bloco PT)»**. Arquivo: **13 passed (13)** (5,59 s).

O modo **(a)** (catálogo sintético no e2e, subindo um 2.º servidor com `CATALOG_DIR` sintético) foi descartado: exigiria infraestrutura de servidor paralelo só para re-provar um contrato que o unit do servidor já prova com `makeCatalogFixture`/`writeOverlay` — e a tarefa proíbe mexer em `app\server`.

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV42-01** — o teste «item sem tradução (Fighter, classe sem entrada no overlay)» (`app\e2e\tests\18-pt2-traducao.spec.mjs:117-167` no HEAD) esperava `Fighter` sem `.cat-nome-pt`, `section.cat-pt` ausente, «Texto do SRD (inglês)» e busca «guerreiro» com «14 resultados»; no HEAD atual `classes/fighter` tem `i18n = { locale: 'pt-BR', nomePt: 'Guerreiro' }`, a lista mostra «Fighter (Guerreiro)» e a busca «guerreiro» dá **15 resultados** (a classe é o 1.º, nome PT exato) → **12 passed · 2 failed** (falha no filtro `hasText: /^Fighter$/`). | Cenário **removido** e substituído por **dois** testes: **(1) cobertura 1.326/1.326** — arquivo: snapshot `categories` = **1.326** ids e overlay `entries` = **1.326** chaves, diferença simétrica **0** nos dois sentidos, **0** entradas vazias (toda entrada tem `nomePt` ou `descricaoPt` ou `campos` não vazio); API: **1.326 GETs** `/api/catalog/entries/:type/:index` (12 em paralelo, cookie `gm`) e em **cada** um `entry.i18n` não nulo, `locale === 'pt-BR'` e com texto, mais a contagem por categoria (14 categorias: conditions 15, spells 339, skills 18, weapon-masteries 8, feats 17, species 9, equipment 182, monsters 341, magic-items 277, classes 12, subclasses 12, subspecies 24, backgrounds 4, traits 68). **(2) UI com a última categoria traduzida (`classes/fighter`)** — busca `fighter`: linha «Fighter (Guerreiro)», `[lang=en]` = `Fighter`, `.cat-nome-pt` = ` (Guerreiro)`, realce no `Fighter`, `.cat-tipo-rot` = `Classes`, `.ms-lista__meta` = `Dado de vida d10`, `href` `/c/<cid>/biblioteca/catalogo/classes/fighter`; busca `guerreiro`: **1.ª linha** = «Fighter (Guerreiro)» com `mark.cat-realce` = `Guerreiro` dentro de `.cat-nome-pt`; ficha: `h1` `Fighter`, kicker `Classes · SRD 5.2.1`, `.cat-nome-pt-linha` visível com `PT-BR` e `Guerreiro`; `expectNoHorizontalOverflow`. Comentário do bloco reescrito (`FIX-E2E18c`, histórico FIX-PT-C → FIX-R3(F) → FIX-E2E18 → FIX-E2E18b resumido; aponta os units que seguram o fallback) e **título do teste não fala mais «sem tradução (Fighter)»**. | `app\e2e\tests\18-pt2-traducao.spec.mjs` (imports `node:fs`/`node:path`/`node:url` + `CATALOG_DIR` `:4-9`; comentário `:90-114`; teste de cobertura `:112`; teste de UI `:161`; arquivo 368 linhas) | e2e `18` testes `:112` e `:161` (2 projetos) |

**Conferência de fonte (somente leitura; HEAD `1b9e36b`):**

- `app\server\catalog\srd-5.2.1.json`: soma das 14 categorias = **1.326** registros, todos com `index` → id `tipo/index` (probe Python: `sum(len(v) for v in categories.values()) = 1326`, `all('index' in r) = True`).
- `app\server\catalog\pt-BR\catalog.pt-BR.json`: **1.326** entradas; diferença simétrica com os ids do snapshot = **0**; entradas sem `nomePt`/`descricaoPt`/`campos` = **0**; `manifest.pt-BR.json` = `entries: 1326`.
- **Probe `node` (dados reais, `app/server/src/catalog.js`):**
  - `getCatalogEntry('classes','fighter')` → `i18n { locale: 'pt-BR', nomePt: 'Guerreiro' }`, `name: 'Fighter'` (só `nomePt` — `classes` não tem prosa traduzível; REV42-02, fora do DESTINO).
  - `searchCatalog({ q: 'fighter', limit: 5 })` → `total 2`: `classes/fighter` (1.º, `nomePt: 'Guerreiro'`, resumo «Dado de vida d10», rótulo «Classes») e `subclasses/champion` (2.º, `nomePt: 'Campeão'`).
  - `searchCatalog({ q: 'guerreiro', limit: 50 })` → `total 15`: **`classes/fighter` é o 1.º** (`nomePt: 'Guerreiro'`), seguido de 7 `monsters/*-warrior`, 5 `magic-items/*`, `subclasses/warrior-of-the-open-hand` e `subclasses/champion` (15.º).
- **Mecânica de UI (código lido, sem alteração):** `app\web\src\screens\Biblioteca.jsx:346-360` (linha: `.ms-lista__titulo` = `[lang="en"]` com `realcar(reg.name, q)` + `.cat-nome-pt` `' (' + realcar(reg.nomePt, q) + ')'` quando `traducoes && reg.nomePt`), `:412-415` (`p.ap-kicker` + `h1`), `:417-419` (`.cat-nome-pt-linha` «PT-BR Nome em português: …» quando `traducoes && i18n?.nomePt`), `:197-213` `blocosPt` (só `descricaoPt`/`campos` → no fighter, que só tem `nomePt`, não há `section.cat-pt`). Por isso o teste de UI **não fixa** qual bloco de corpo aparece abaixo do subtítulo (evita o 5.º ciclo se a lane de REV42-02/07 mudar a ficha de `classes`).
- **Nada em `app\server` nem em `app\web` precisou mudar** — o defeito era só do cenário e2e (produto correto).
- **Custo do teste de cobertura:** 1.326 GETs locais em 12 operárias → suíte inteira subiu de ~31,7 s (14 testes, FIX-E2E18b) para **45,3 s** (16 testes), dentro do `timeout` de 60 s por teste (o teste de cobertura roda em ~6 s por projeto).

## 2 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| **E2E `18-pt2-traducao` (2 projetos: `desktop-1280x720` e `mobile-360x800`)** | `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **16 passed (45,3 s)** — 8 testes × 2 projetos, 0 failures, 0 retries; 2.ª corrida **16 passed (45,4 s)**. Antes (HEAD `1b9e36b`): 12 passed · 2 failed. |
| **Servidor — fallback sem PT** | `cd app\server && npx vitest run test/catalog-i18n.test.js` | **38 passed (38)** — inclui `:647` e `:952` (fallback EN do item sem entrada no overlay). |
| **Web — fallback sem PT na busca** | `cd app\web && npx vitest run test/pt2-catalogo.test.jsx` | **13 passed (13)** — inclui `:150` («item sem tradução na busca fica só com o nome EN»). |

**Log real da corrida 1 do e2e (saída do Playwright, servidor efêmero próprio):**

```
[e2e] servidor em http://127.0.0.1:54799 (pid 31724) data=C:\Users\jonna\AppData\Local\Temp\mestral-e2e-SGGcct campanha=72ce73f6-5d52-49e5-a1f7-cd6e3d2b5034 ficha=951ab7fd-686b-43c1-ad92-58d734b613c0

Running 16 tests using 1 worker

[1/16] [desktop-1280x720] › tests\18-pt2-traducao.spec.mjs:21:3 › … busca em PT («caido») acha Prone (Caído) …
PT2 {"p":"desktop-1280x720","alturaSummary":44,"marcador":{"delta":15.9,"h":44,"display":"list-item"},"overflow":0,"h1":{"x":200,"w":880,"h":31},"pt":{"x":200,"w":880,"h":24},"summary":{"x":217,"w":846,"h":44},"tema":"claro"}
[2/16] [desktop-1280x720] › tests\18-pt2-traducao.spec.mjs:112:3 › … cobertura do overlay pt-BR (1.326/1.326): todo registro do snapshot tem bloco i18n no arquivo e na API do servidor
PT2 cobertura {"p":"desktop-1280x720","total":1326,"categorias":14,"faltando":0,"porTipo":{"conditions":15,"spells":339,"skills":18,"weapon-masteries":8,"feats":17,"species":9,"equipment":182,"monsters":341,"magic-items":277,"classes":12,"subclasses":12,"subspecies":24,"backgrounds":4,"traits":68}}
[3/16] [desktop-1280x720] › tests\18-pt2-traducao.spec.mjs:161:3 › … classe traduzida na fase 8 (Fighter → «Fighter (Guerreiro)»): busca em EN/PT com realce no nome PT e ficha com o nome PT-BR de apoio
[4/16] [desktop-1280x720] › … magia da fase 2 (Fireball, nv 3) …
[5/16] [desktop-1280x720] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[6/16] [desktop-1280x720] › … monstro com special_abilities (aboleth) …
[7/16] [desktop-1280x720] › … Licença … sem logos
[8/16] [desktop-1280x720] › … «Exibir traduções» (REV15-04) …
PT2 toggle {"p":"desktop-1280x720","alvo":{"w":148,"h":44,"x":780}}
[9/16] [mobile-360x800] › … busca em PT («caido») … → PT2 {"p":"mobile-360x800",…,"overflow":0,…,"tema":"claro"}
[10/16] [mobile-360x800] › tests\18-pt2-traducao.spec.mjs:112:3 › … cobertura do overlay pt-BR (1.326/1.326): todo registro do snapshot tem bloco i18n no arquivo e na API do servidor
PT2 cobertura {"p":"mobile-360x800","total":1326,"categorias":14,"faltando":0,"porTipo":{"conditions":15,"spells":339,"skills":18,"weapon-masteries":8,"feats":17,"species":9,"equipment":182,"monsters":341,"magic-items":277,"classes":12,"subclasses":12,"subspecies":24,"backgrounds":4,"traits":68}}
[11/16] [mobile-360x800] › tests\18-pt2-traducao.spec.mjs:161:3 › … classe traduzida na fase 8 (Fighter → «Fighter (Guerreiro)») …
[12/16] [mobile-360x800] › … magia da fase 2 (Fireball, nv 3) …
[13/16] [mobile-360x800] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[14/16] [mobile-360x800] › … monstro com special_abilities (aboleth) …
[15/16] [mobile-360x800] › … Licença … sem logos
[16/16] [mobile-360x800] › … «Exibir traduções» (REV15-04) …
PT2 toggle {"p":"mobile-360x800","alvo":{"w":148,"h":44,"x":16}}

[e2e] teardown: servidor 31724 encerrado, dataDir C:\Users\jonna\AppData\Local\Temp\mestral-e2e-SGGcct removido
  16 passed (45.3s)
```

**2.ª corrida (estabilidade):** `16 passed (45.4s)` (servidor efêmero `pid 9080`, dataDir `mestral-e2e-YnIYgp`, removido no teardown).

**Units citados (corrida real):**

```
app/server — npx vitest run test/catalog-i18n.test.js
 Test Files  1 passed (1)
      Tests  38 passed (38)
   Duration  9.27s

app/web — npx vitest run test/pt2-catalogo.test.jsx
 Test Files  1 passed (1)
      Tests  13 passed (13)
   Duration  5.59s
```

## 3 · Observações (fora do DESTINO — não tocadas)

- **REV42-02** (lane de código): `classes`/`backgrounds` só têm `nomePt` — a prosa EN (`spellcasting.info[].desc`…) fica EN. No e2e isso significa que `classes/fighter` tem subtítulo PT «Nome em português: Guerreiro» mas **sem** `section.cat-pt` (`blocosPt` só monta blocos de `descricaoPt`/`campos`); o teste novo não fixa o bloco de corpo.
- **REV42-07** (lane web): `textoSrd` sem ramo para `classes` devolve o JSON do snapshot em «Texto do SRD (inglês)» (o antigo comentário do teste registrava isso) — pré-existente, independente da tradução; o teste novo não asserta «não JSON cru» para a classe.
- **`t_582fcbae` (push + CI):** este card destrava o vermelho de `18-pt2-traducao` no próximo push (commit local, sem push daqui).
