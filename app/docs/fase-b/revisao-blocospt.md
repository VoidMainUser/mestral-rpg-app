# R-BLOCOSPT · Verificação curta do FIX-BLOCOSPT — rótulos da prosa aninhada no cartão PT (observação `blocosPt`, REV43)

- **Card:** R-BLOCOSPT (`t_c3d269e0`; DESTINO `app\docs\fase-b\revisao-blocospt.md`) · **Data:** 2027-01-02 (America/Sao_Paulo).
- **HEAD revisado (objeto):** `fa06448efe53c239ecaccb83f0371596eae90c78` — «fix(web): rotulos legiveis para a prosa aninhada de classes e backgrounds» (pai `cf065b9`). HEAD igual no início e no fim da conferência; `git status --short` vazio; `git diff --stat fa06448..HEAD -- app/web app/server evidencia` = **vazio**.
- **Escopo:** observação 3 de `app\docs\fase-b\traducao-srd\revisao-fase8c.md:109` (`blocosPt`), evidência `evidencia\pos-fase-b\fix-blocospt.md`, diff `fa06448`, `cd app\web && npm test`, e **probe próprio** da função `blocosPt` real + render do `RegistroCatalogo` (6 testes descartáveis, apagados antes do commit).
- **Regras:** nada corrigido; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito: **AJUSTES** — observação `blocosPt` **CORRIGIDO** · 0 B · 0 A · 1 P (REV44-01, só evidência)

**Observação `blocosPt` (`revisao-fase8c.md:109`) — CORRIGIDO.** O produto (código, testes, CSS) está correto e medido com a função real no HEAD: os 122 caminhos de prosa de `classes`/`backgrounds` deixam de virar rótulo cru no cartão PT (122/122 crus antes → **0/96** agora), os títulos saem legíveis e o conteúdo/dado continua o do overlay, byte a byte. Suíte web **34/34 arquivos · 425/425 testes**.

O que segura o APROVADO é **1 polimento de evidência** (REV44-01): a coluna «Antes» da tabela §1 da evidência (`fix-blocospt.md:15-17`) traz contagens que não fecham com a medição do código antigo (`cf065b9`) em 3 das 5 linhas (bard, monk, wizard). A coluna «Depois», as §2–§4, os testes e o contrato estão exatos. Nada no produto/overlay/testes depende dessas células.

---

## 2 · Observação `blocosPt` — CORRIGIDO (arquivo:linha)

| | |
|---|---|
| Onde foi observado | `app\docs\fase-b\traducao-srd\revisao-fase8c.md:109` (REV43, obs. 3 — apontava `Biblioteca.jsx:426-442` em `cf065b9`) |
| Onde foi corrigido | `app\web\src\screens\Biblioteca.jsx:422-574` — `rotuloDoCaminhoPt` `:497-531`, `blocosPt` `:536-574`; render `:796-806`; `app\web\src\styles\app.css:345` |
| Evidência | `evidencia\pos-fase-b\fix-blocospt.md` (83 linhas) |
| Diff | `fa06448` — 5 arquivos, **518/23**: `Biblioteca.jsx` 156/19 · `app.css` 2/0 · `test\fix-blocospt.test.jsx` 271/0 (novo) · `test\fix-textsrd.test.jsx` 6/4 · evidência 83/0 |

**Antes (código `cf065b9`, conferido em `git show cf065b9:...`):** `blocosPt` `:426-442` fazia `ROTULO_CAMPO_PT[caminho] || caminho` e só casava `^([a-z_]+)\[(\d+)\]\.(?:desc|description)$` (`:433`), então 91/122 caminhos saíam crus (`spellcasting.info[0].desc[0]`, `primary_ability.desc`, `multi_classing.proficiency_choices[0].desc`, os 5 `*.choice.desc` do monge) e 31/122 saíam `proficiency_choices · #1`, `starting_equipment_options · #1`, `equipment_options · #1`.

**Depois (medido no HEAD com a função real):**

| Registro | Caminhos → blocos | Rótulos (ordem do cartão) |
|---|---|---|
| `classes/fighter` | 3 → 3 | Característica principal — descrição · Escolhas de proficiência — descrição · Equipamento inicial — opção 1 |
| `backgrounds/sage` | 1 → 1 | Equipamento — opção 1 |
| `classes/bard` | 16 → 12 | Característica principal — descrição · Escolhas de proficiência — opção 1/2 · **Conjuração** (h3) → h4 Truques · Espaços de magia · Magias preparadas de 1º nível ou superior · Trocar as magias preparadas · Habilidade de conjuração · Foco de conjuração · Equipamento inicial — opção 1 · Multiclasse — escolha de proficiência 1/2 |
| **16 registros** | **122 → 96** | **19 rótulos distintos** + a seção «Conjuração» · **0** com `[`, `]`, `#`, `desc\b`, camelCase ou `_` · **0** texto do overlay faltando |

**Conteúdo/dados intactos (só apresentação):** o probe confere igualdade de **multiconjunto** entre os parágrafos dos blocos e os valores de `i18n.campos` (122/122 exatos: 96 = 122 − 72 parágrafos de `spellcasting.info[].desc[]` + 46 blocos `info[]`; os parágrafos de um mesmo `info[i]` viram um bloco com `\n\n`); nenhum arquivo de `app\server`, `app\e2e`, snapshot ou overlay está no diff (`git show --name-only fa06448`); no DOM, `fighter` 378c overlay = 378c de bloco e `sage` 119c = 119c (o `bard` dá +8c de 4 separadores `\n\n`).

---

## 3 · O que mudou no código (conferência linha a linha, HEAD `fa06448`)

| `arquivo:linha` | Mudança | Conferência |
|---|---|---|
| `Biblioteca.jsx:422-427` | comentário FIX-BLOCOSPT | descreve o defeito e a correção; confere |
| `:428` `NOME_INFO_CONJURACAO_PT` | EN→PT dos `spellcasting.info[].name` | os **6** nomes únicos do snapshot (`Cantrips`, `Changing Your Prepared Spells`, `Prepared Spells of Level 1+`, `Spell Slots`, `Spellcasting Ability`, `Spellcasting Focus`) estão todos mapeados; nome desconhecido cai no EN da fonte, nunca no caminho |
| `:439` `SEGMENTO_PT` · `:463` `rotuloGenericoPt` | fallback segmento a segmento | último recurso «Informação adicional»; **0** caminho fora da tabela nos 1.685 `campos` do overlay (não exercitado pelos dados) |
| `:482` `FAMILIA_CAMINHO` · `:490` `familiaDoCaminho` | ordem de leitura 10→60; resto 70 (ordem do overlay) | probe: ordem por registro confere |
| `:497` `rotuloDoCaminhoPt` | 8 templates + `ROTULO_CAMPO_PT` (`:521`) + regex de monstro (`:524`) + fallback (`:530`) | contagens por template = **12 / 15 / 2 / 72 / 12 / 1 / 2 / 4 / 2** (=122), iguais à §2.1 da evidência |
| `:536-574` `blocosPt` (exportado) | agrupa `spellcasting.info[i].desc[j]` em `conjuracao:i` (texto `[]` → `\n\n`), ordena por `(familia, ordem)` (sort estável); `descricaoPt` continua primeiro; devolve `{chave, rotulo, texto, secao}` | `monsters/aboleth` preserva chaves/ordem (`chave` = caminho) e `secao: null`; 16 registros sem perda de texto |
| `:796-806` render | `<Fragment key>` (já importado `:1`); `<h3 class="cat-pt__secao">` uma vez (`b.secao !== blocos[i-1]?.secao`) e `<h4 class="cat-pt__rotulo">` dentro da seção, `<h3>` fora | `wizard`: 1 `.cat-pt__secao`; `bard`: h3 «Conjuração» + h4 «Truques» |
| `app.css:345` | `.cat-pt__secao` | só tokens (`--fonte-dado`, `--t-md`, `--peso-medio`, `--cor-texto`) |
| `test\fix-blocospt.test.jsx` | arquivo novo, 271 linhas, **10 `it`** | dados reais snapshot+overlay; contrato 16/122/96; monstros |
| `test\fix-textsrd.test.jsx:467` | teste ajustado (fighter passou a ter cartão PT no PT-23); `textoOriginal()` `:451` | mesmas 5 asserções de texto EN; em `cf065b9` o teste velho quebrava (`.cat-pt` já existia e não há heading «Texto do SRD (inglês)») — inferido do código, baseline não reexecutado |

---

## 4 · Probe próprio (função `blocosPt` real + `RegistroCatalogo` real em jsdom, 6/6 passed)

| Verificação | Resultado |
|---|---|
| 3 registros pedidos | `fighter` 3 blocos · `sage` 1 bloco · `bard` 12 blocos — rótulos exatos, nenhum com `[`, `desc[`, camelCase; texto = `i18n.campos` byte a byte |
| 16 registros (`classes`+`backgrounds`) | 122 caminhos · **96 blocos** · 19 rótulos distintos · 0 cru · 0 faltando · `{barbarian 3, bard 12, cleric 9, druid 9, fighter 3, monk 9, paladin 8, ranger 8, rogue 3, sorcerer 9, warlock 9, wizard 9, acolyte 1, criminal 1, sage 1, soldier 2}` = `fix-blocospt.md:73` |
| Antes × depois (fórmula de `cf065b9` replicada) | **122/122** rótulos crus antes (ex.: `primary_ability.desc`, `proficiency_choices · #1`, `multi_classing.proficiency_choices[0].desc`) → **0/96** agora; o regex do teste não é tautológico |
| Overlay inteiro (1.326 entradas, 1.685 `campos`) | **0** rótulo mudou fora de `classes`/`backgrounds` (`monsters` 1.390, `subclasses` 70, `spells` 103 intactos; `aboleth` 11 títulos, «Ações · Tentacle», 0 `.cat-pt__secao`) |
| UI `RegistroCatalogo` (jsdom) | `fighter`/`sage`/`bard`: títulos exatos; `.cat-pt__bloco` sem `primary_ability`, `proficiency_choices`, `starting_equipment_options`, `equipment_options`, `multi_classing`, `spellcasting`, `.info[`, `desc[`, `· #`, `[0]`; `bard` h3 «Conjuração» + h4 «Truques»; `wizard` 1 seção |

---

## 5 · Números executados (reais, 2027-01-02 ~02:19–02:26)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` | **Test Files 34 passed (34) · Tests 425 passed (425)** (15,38 s) |
| `npx vitest run test/fix-blocospt.test.jsx` | **10 passed (10)** (2,50 s) — 10 `it` contados no arquivo |
| probe próprio (descartável, apagado) | **6 passed (6)** (4,09 s) |
| `git diff --stat fa06448..HEAD -- app/web app/server evidencia` | vazio |
| `git show --numstat fa06448` | 5 arquivos: 156/19 · 2/0 · 271/0 · 6/4 · 83/0 (= 518/23) |

---

## 6 · Achado

### REV44-01 · Polimento · dono: evidência (FIX-BLOCOSPT)

**Onde:** `evidencia\pos-fase-b\fix-blocospt.md:15-17` — coluna **«Antes (HEAD `cf065b9`)»** da tabela §1.

**O que falta:** os números da coluna «Antes» não fecham com a medição do código antigo (fórmula de `cf065b9` replicada no probe) em 3 das 5 linhas; as mesmas linhas omitem `primary_ability.desc` (cru) e, no bard, a 2.ª entrada de `multi_classing`:

| Linha / registro | Evidência («Antes») | Medido (rótulo antigo, `cf065b9`) |
|---|---|---|
| `:15` `classes/bard` (16 campos) | «10 blocos `spellcasting.info[N].desc[M]` + `multi_classing.proficiency_choices[0].desc` crus + **4** de 1º nível com `· #N`» | **13** crus = 10 conjuração + `primary_ability.desc` + `multi_classing.proficiency_choices[0]` **e `[1]`**; **3** com `· #N` (`proficiency_choices · #1/#2`, `starting_equipment_options · #1`) |
| `:16` `classes/monk` (9 campos) | «3 caminhos de 1º nível com `· #N` + **5** `*.choice.desc` aninhados crus» | 3 `· #N` ✓ + **6** crus (5 aninhados + `primary_ability.desc`); a linha «(9 campos)» só fecha com 6+3 |
| `:17` `classes/wizard` (12 campos) | «**9** caminhos crus de conjuração + **3** de 1º nível com `· #N`» | **10** crus (9 conjuração + `primary_ability.desc`) + **2** com `· #N` (`proficiency_choices · #1`, `starting_equipment_options · #1`) |

(`fighter` `:13` e `sage` `:14` estão exatos; «Depois», §2–§4, 12/15/2/72/12/1/2/4/2, 19 rótulos, 96 blocos, 122 e 122/122 antes também.)

**Por que polimento:** rastreabilidade da tabela «Antes»; nenhum número do produto, overlay, testes ou validação depende dessas células; a observação `blocosPt` está corrigida.

**Correção mínima:** reescrever as três células com os números medidos (ex.: bard «13 crus [10 conjuração + `primary_ability.desc` + 2 multiclasse] + 3 com `· #N`»; monk «6 crus + 3 com `· #N`»; wizard «10 crus [9 conjuração + `primary_ability.desc`] + 2 com `· #N`»). Miúdo da mesma linha: `:32` cita `:798-806` para o render — o `<Fragment>` abre em `:796`; trocar para `:796-806`.

---

## 7 · Observações (fora do objeto; não contam como aberto)

1. `rotuloGenericoPt` (`Biblioteca.jsx:463`) não é exercitado por nenhum dos 1.685 `campos` do overlay nem por teste dedicado; a garantia é indireta (teste de contrato dos 16). Se quiserem fechar o fallback, 1 `it` unitário (ex.: `foo.barBaz[0].desc` → «Foo — Bar baz — nº 1 — Descrição») resolve.
2. `ROTULO_CAMPO_PT` (`:404-409`) mantém «Nível superior (higher_level)», «Resumo (summary)», «Descrição (description)», «Notas (notes)» (com `_`/parênteses EN) — glossário aprovado na PT-2, intocado; 0 ocorrências nos 16.
3. `fix-textsrd.test.jsx` já quebrava antes do FIX (asserção «fighter sem cartão PT», obsoleta desde o PT-23); o diff corrige isso. O baseline `33/33 · 414/415` da evidência não foi reexecutado — confere por aritmética (+1 arquivo, +10 testes = 34/425).

---

## 8 · O que não verifiquei

- **e2e** (`app\e2e`, spec 18): não rodado; só a suíte `app\web` e os probes.
- **Navegador real:** não aberto; a ficha foi exercitada em jsdom (`RegistroCatalogo` com `fetch` stubado sobre snapshot + overlay reais).
- **`vite build`:** não rodado (evidência cita `✓ built`; `dist\` gitignored).
- **Baseline `cf065b9` reexecutado:** não; a falha de `fix-textsrd.test.jsx:467` antes do FIX foi inferida do código (o overlay do PT-23 já dava `campos` ao fighter → `.cat-pt` existia e o heading «Texto do SRD (inglês)» não existe mais).
- **Testes do servidor** (`app\server`): não rodados — o diff não toca `app\server` (`git show --name-only fa06448`).
- **`web\` do original:** não lido.
- **Conteúdo PT do overlay:** não re-auditado (fora do objeto; REV43-01/02 já estão no R-PT-23).

---

## 9 · HEAD e commit

- **HEAD no início e no fim:** `fa06448efe53c239ecaccb83f0371596eae90c78`; `git status --short` vazio antes e depois; `git diff --stat fa06448..HEAD` vazio.
- **Objeto verificado:** `fa06448efe53c239ecaccb83f0371596eae90c78` (pai `cf065b9`).
- **Commit desta verificação:** `docs(review): verificacao do FIX-BLOCOSPT` — **local, sem push**, só este arquivo (`app\docs\fase-b\revisao-blocospt.md`; sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8c.md
 -> observação blocosPt :109 (REV43, obs. 3) · veredito R-PT-23 :12-22 · notas :105-112
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-blocospt.md
 -> antes→depois :9-19 (coluna «Antes» :13-17) · correção/linhas :21-49 · testes :51-62 · execução :64-75 · observações :77-83
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> ROTULO_CAMPO_PT :404-409 · ROTULO_BLOCO_PT :410-420 · NOME_INFO_CONJURACAO_PT :428 · SEGMENTO_PT :439 · rotuloGenericoPt :463 · FAMILIA_CAMINHO :482 · familiaDoCaminho :490 · rotuloDoCaminhoPt :497-531 · blocosPt :536-574 · render :796-806 · uso :741
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> .cat-pt__secao :345 · .cat-pt__bloco/:rotulo :346-347
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\fix-blocospt.test.jsx
 -> 271 linhas, 10 it: fighter :102-136 · sage :138-157 · conjuração :159-206 · monge :208-225 · contrato 16/122/96 :227-251 · monstros :253-271
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\fix-textsrd.test.jsx
 -> textoOriginal :451 · fighter com cartão PT :467-481
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> snapshot EN (classes/backgrounds/monsters… usados no probe)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> overlay PT-BR (1.326 entradas, 1.685 campos; classes :6720-... ; backgrounds :7111-7135)
```
