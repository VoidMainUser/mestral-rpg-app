# Evidência — FIX-BLOCOSPT · Cartão PT com rótulos legíveis para a prosa aninhada de `classes`/`backgrounds` — REV43 (observação do R-PT-23)

**Card:** FIX-BLOCOSPT (`t_482ad030`) · **Data:** 2027-01-02
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase8c.md:109` (R-PT-23, observação fora do objeto): `app\web\src\screens\Biblioteca.jsx:426-442` (`blocosPt`) — os 122 caminhos de prosa que o PT-23 (`3e4cb96`) pôs em `classes`/`backgrounds` viravam **rótulo cru** no cartão PT (`spellcasting.info[0].desc[0]`, `primary_ability.desc`, `multi_classing.proficiency_choices[0].desc`, os 5 `*.choice.desc` do monge) e os 31 de 1º nível viravam `proficiency_choices · #1`, `starting_equipment_options · #1`, `equipment_options · #1`.
**HEAD de partida:** `cf065b9` (`fix(catalog): polimentos do R-PT-23`).
**DESTINO editado:** `app\web\src\screens\Biblioteca.jsx` · `app\web\src\styles\app.css` · `app\web\test\fix-blocospt.test.jsx` (novo) · `app\web\test\fix-textsrd.test.jsx` (1 asserção obsoleta) · `evidencia\pos-fase-b\fix-blocospt.md` (este arquivo).
**Não tocado:** `app\server\` (overlay, snapshot, manifest, `src\`, `test\`), `app\e2e\`, `ux\`, `web\` do original (não lido); `i18n-lint`/overlay intactos; sem `kanban_create`; **sem push** (commit local).

## 1 · Antes → depois (função real, snapshot + overlay reais)

| Registro | Antes (HEAD `cf065b9`) | Depois |
|---|---|---|
| `classes/fighter` (3 campos) | `primary_ability.desc` · `proficiency_choices · #1` · `starting_equipment_options · #1` | **Característica principal — descrição** · **Escolhas de proficiência — descrição** · **Equipamento inicial — opção 1** |
| `backgrounds/sage` (1 campo) | `equipment_options · #1` | **Equipamento — opção 1** |
| `classes/bard` (16 campos) | **13** crus: 10 blocos `spellcasting.info[N].desc[M]` + `primary_ability.desc` + `multi_classing.proficiency_choices[0].desc` e `[1].desc`; **3** de 1º nível com `· #N` (`proficiency_choices · #1/#2`, `starting_equipment_options · #1`) | **Característica principal — descrição** · **Escolhas de proficiência — opção 1/2** · seção **Conjuração** (6 blocos: Truques · Espaços de magia · Magias preparadas de 1º nível ou superior · Trocar as magias preparadas · Habilidade de conjuração · Foco de conjuração) · **Equipamento inicial — opção 1** · **Multiclasse — escolha de proficiência 1/2** |
| `classes/monk` (9 campos) | **6** crus (5 `*.choice.desc` aninhados + `primary_ability.desc`) + **3** de 1º nível com `· #N` (`proficiency_choices · #1/#2`, `starting_equipment_options · #1`) | **Característica principal — descrição** · **Escolhas de proficiência — opção 1/2** · **Escolhas de proficiência — opção 2 · alternativa 1/2** · **Equipamento inicial — opção 1** · **Equipamento inicial — opção 1 · item 3 · escolha** · **… · alternativa 1/2** |
| `classes/wizard` (12 campos) | **10** crus (9 caminhos crus de conjuração + `primary_ability.desc`) + **2** de 1º nível com `· #N` (`proficiency_choices · #1`, `starting_equipment_options · #1`) | 3 blocos + seção **Conjuração** com 6 blocos (h3 «Conjuração» → h4 «Truques» …) |

**Medição no overlay real (16 registros):** `classes` 117 caminhos + `backgrounds` 5 = **122**; saída **96 blocos** (122 − 72 parágrafos de `spellcasting.info[].desc[]` + 46 blocos `info[]`, porque os parágrafos de um mesmo `info[i]` viram UM bloco) = `117 − 72 + 46` + `5` = 91 + 5. **19 rótulos distintos** + a seção «Conjuração». **0** rótulo com `[`, `]`, `#`, `desc`, camelCase ou `snake_case` de caminho.

## 2 · Correção aplicada (`app\web\src\screens\Biblioteca.jsx`)

Só apresentação: cada bloco continua com o **texto do overlay** (`i18n.campos[caminho]`), byte a byte (teste de contrato: `texto.includes(campos[caminho])` 122/122). Nada de dado, tradução ou conteúdo foi alterado — o overlay e o snapshot não foram tocados.

| Linhas | Peça | Papel |
|---|---|---|
| `:428` `NOME_INFO_CONJURACAO_PT` | tabela EN→PT dos `spellcasting.info[].name` do snapshot | `Cantrips`→Truques · `Changing Your Prepared Spells`→Trocar as magias preparadas · `Prepared Spells of Level 1+`→Magias preparadas de 1º nível ou superior · `Spell Slots`→Espaços de magia · `Spellcasting Ability`→Habilidade de conjuração · `Spellcasting Focus`→Foco de conjuração (nome desconhecido segue o EN da fonte; sem nome → «Informações N») |
| `:439` `SEGMENTO_PT` + `:463` `rotuloGenericoPt` | fallback | caminho fora da tabela vira rótulo por segmento (`nº N` para índices) — **nunca** o caminho cru; último recurso «Informação adicional» |
| `:482` `FAMILIA_CAMINHO` / `:490` `familiaDoCaminho` | ordem de leitura | característica principal (10) → escolhas de proficiência (20) → conjuração (30) → equipamento inicial (40) → equipamento (50) → multiclasse (60) → resto (70, mantém a ordem do overlay) |
| `:497` `rotuloDoCaminhoPt` | tabela de rótulos por template | ver §2.1 |
| `:536` `blocosPt` (exportado) | montagem | devolve `{ chave, rotulo, texto, secao }`; agrupa `spellcasting.info[i].desc[j]` em um bloco por `info[i]` (parágrafos unidos por `\n\n`), com `secao: 'Conjuração'`, na ordem do `info[]` (nível) |
| `:796-806` render | `RegistroCatalogo` | `<h3 className="cat-pt__secao">Conjuração</h3>` uma vez + `<h4 className="cat-pt__rotulo">` dentro da seção e `<h3 className="cat-pt__rotulo">` fora (monstros e demais intactos) |
| `app\web\src\styles\app.css:345` | `.cat-pt__secao` | só tokens (2 temas), junto de `.cat-pt__bloco`/`.cat-pt__rotulo` |

### 2.1 Tabela de rótulos por template (× medição)

| Template de caminho | Rótulo PT | Caminhos |
|---|---|---|
| `primary_ability.desc` | Característica principal — descrição | 12 |
| `proficiency_choices[].desc` | Escolhas de proficiência — descrição (1 no registro) / — opção N (2+ no registro) | 15 |
| `proficiency_choices[].from.options[].choice.desc` | Escolhas de proficiência — opção N · alternativa M | 2 |
| `spellcasting.info[].desc[]` | seção **Conjuração** + nome PT do `info[].name` | 72 → 46 blocos |
| `starting_equipment_options[].desc` | Equipamento inicial — opção N | 12 |
| `starting_equipment_options[].from.options[].items[].choice.desc` | Equipamento inicial — opção N · item M · escolha | 1 |
| `starting_equipment_options[].from.options[].items[].choice.from.options[].choice.desc` | Equipamento inicial — opção N · item M · alternativa K | 2 |
| `equipment_options[].desc` | Equipamento — opção N | 4 |
| `multi_classing.proficiency_choices[].desc` | Multiclasse — escolha de proficiência N | 2 |
| `([a-z_]+)\[i\].(desc\|description)` (monstros) | nome do bloco PT + nome EN do item («Ações · Tentacle») — **como antes (REV34)**; sem `name` → «· opção N» (não mais `· #N`) | 1.390 |
| qualquer outro | `rotuloGenericoPt` (segmento a segmento) | 0 hoje |

## 3 · Testes novos (`app\web\test\fix-blocospt.test.jsx`, 10 testes, dados reais do snapshot + overlay)

- **`classes/fighter`:** `blocosPt` devolve os 3 rótulos exatos e o texto de cada bloco é `=== i18n.campos[...]`; nenhum rótulo casa `/\[|\]|#|desc\b|[a-z][A-Z]|_/`. Na ficha (`RegistroCatalogo`): `.cat-pt__rotulo` = os 3 títulos; `.cat-pt` sem `primary_ability`/`proficiency_choices`/`starting_equipment_options`/`[0]`/`· #`.
- **`backgrounds/sage`:** 1 bloco «Equipamento — opção 1»; ficha sem `equipment_options`/`[0]`, com o texto do overlay («Escolha A ou B»).
- **Conjuração (bard):** 6 blocos na ordem do `info[]` com nomes PT e as chaves `conjuracao:0..5`; 10 parágrafos do overlay agrupados 3/1/3/1/1/1 em `\n\n`; ordem global: principal → proficiência → conjuração → equipamento → multiclasse.
- **Conjuração (wizard, ficha):** `getByRole('heading', {level:3, name:'Conjuração'})` uma vez (`.cat-pt__secao` = 1) e `h4 «Truques»`; nenhum título com `spellcasting`/`desc[`.
- **Monge:** os 9 rótulos exatos (2 `choice.desc` de proficiência + 3 `choice.desc` de equipamento + `item 3`), sem caminho cru.
- **Contrato (16 registros):** 122 caminhos, 96 blocos, **0** rótulo cru, **0** texto faltando (os 122 textos do overlay presentes no cartão) → só apresentação mudou.
- **Monstros não regridem:** `actions[0].desc` → «Ações · Tentacle»; `monsters/aboleth` mantém ordem/chaves do overlay e `secao: null` (compatível com `fix-mon-ui.test.jsx` e e2e 18).
- Corrida isolada: **10 passed (10)**.

**Ajuste em teste existente:** `app\web\test\fix-textsrd.test.jsx:467` afirmava «classes/fighter (sem cartão PT — i18n só nomePt)» — verdadeiro antes do PT-23, que deu `campos` ao fighter; com o cartão PT presente o teste já falhava no HEAD (`getByRole('heading', {name:'Texto do SRD (inglês)'})`). Passou a esperar o cartão PT + «Ver original em inglês» e lê o EN em `textoOriginal()` (mesmas 6 asserções de texto EN).

## 4 · Testes — execução real (esta máquina, 2027-01-02)

| Suíte | Comando | Resultado |
|---|---|---|
| **Web (baseline `cf065b9`, antes da mudança)** | `cd app\web && npx vitest run` | 33/33 arquivos · 414/415 testes — **1 falha pré-existente** (`fix-textsrd.test.jsx:471`, a asserção obsoleta acima) |
| **Web (suíte inteira, depois)** | `cd app\web && npm test` | **34/34 arquivos · 425/425 testes** (12,80 s) — +1 arquivo, +10 testes, 0 falha |
| **Web (arquivo novo)** | `cd app\web && npx vitest run test/fix-blocospt.test.jsx` | **10 passed (10)** (2,28 s) |
| **Build web** | `cd app\web && npx vite build` | `✓ built in 437ms` (`dist/` é gitignored) |

**Probe de varredura (função real, 16 registros):** rótulos distintos = 19 + seção «Conjuração»; 0 com `[`/`]`/`#`/`desc`/camelCase; saída por registro: barbarian 3, bard 12, cleric 9, druid 9, fighter 3, monk 9, paladin 8, ranger 8, rogue 3, sorcerer 9, warlock 9, wizard 9, acolyte 1, criminal 1, sage 1, soldier 2 = **96 blocos**.

**Prova da sonda (implementação ANTIGA inline em node, mesmos dados):** `caminhos 122 · rótulos crus 122` — ex.: `classes/barbarian: primary_ability.desc`, `proficiency_choices · #1`, `classes/bard: multi_classing.proficiency_choices[0].desc`. O mesmo regex `ROTULO_CRU` do teste (`/\[|\]|#|desc\b|desc\[|[a-z][A-Z]|_/`) pega 122/122 no código velho e **0/96** no novo — o teste não é tautológico.

## 5 · Observações (fora do DESTINO — não tocadas)

- **Não alterei o overlay nem o servidor** (o FIX-PT-L está no overlay): os 6 nomes de `spellcasting.info[].name` que existem no snapshot estão todos mapeados; se o overlay ganhar um `info[]` novo, o rótulo cai no EN da fonte (nome canônico) — nunca no caminho.
- **`multi_classing.proficiency_choices` do bard** traz textos-fragmento («perícia», «instrumento musical»); o rótulo numerado («Multiclasse — escolha de proficiência 1/2») é o que os distingue — texto não mudou.
- **`ROTULO_CAMPO_PT` mantém «Nível superior (higher_level)»/«Descrição (description)»** (glossário aprovado na PT-2); não mexi nesses rótulos antigos.
- **`fix-textsrd.test.jsx`** era o único teste que ainda assumia `classes/fighter` sem cartão PT; outros testes de `classes`/`backgrounds` já usavam `textoEnSemPt()` (que casa `.ms-cartao p.sr-text[lang="en"]` dentro do `<details>`) e seguem verdes.
- **`dist/` foi recompilado** para o build de verificação (gitignored; 0 efeito no `git status`).
