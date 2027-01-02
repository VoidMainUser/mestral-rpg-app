# PT-23 · Conteúdo — prosa aninhada de `classes` e `backgrounds` em PT-BR (REV42-02 · fecha 100 % da prosa)

**Card:** PT-23 (`t_792604e0`) · **Data:** 2027-01-02 (BRT) · **Commit:** `feat(catalog): prosa aninhada de classes e backgrounds em PT (REV42-02)` — local, sem push.
**Origem:** REV42-02 de `app\docs\fase-b\traducao-srd\revisao-fase8.md:29` (:38-40) — a prosa EN de `classes` (16.285 chars) e `backgrounds` (528) não tinha path aceito; o **FIX-I18N-PATHS** (`t_105da344`, `5066310`, evidência `evidencia\pos-fase-b\fix-i18n-paths.md`) abriu **9 templates / 122 caminhos / 16.813 chars / 16 registros** e mediu «falta traduzir: 16 registros, 122 caminhos, 16.813 chars» (lá `:57-61`, `:82`).
**HEAD de partida:** `65eb132` (`docs(review): verificacao do FIX-TEXTSRD`; antecessores `77ffaa0` FIX-PT-K, `5066310` FIX-I18N-PATHS).
**Pirâmide:** `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds\00-index.md` (resumo em 1 tela, mapa doc↔código, dossiês de validação e amostras).
**DESTINO editado:** `app\server\catalog\pt-BR\catalog.pt-BR.json`, `manifest.pt-BR.json`, `glossario.json`; testes de ESTADO que travavam o overlay real (`app\server\test\catalog-i18n.test.js`, `i18n-lint.test.js`); docs de estado que passaram a mentir (`app\docs\fase-b\traducao-srd\proposta.md:3`, `README.md:261`); esta evidência.
**Intocado (verificado):** `app\server\catalog\srd-5.2.1.json` (sha256 `20cab21f9836c747…`, 1.966.533 B), `app\server\catalog\manifest.json`, `nomes-canonicos-EN.json`, `app\server\src\**`, `app\server\scripts\**`, `app\web\**`, `app\e2e\**`, `web\` do original (não lido); sem `kanban_create`; **commits locais, sem push**.

---

## 1 · O que faltava (medido antes de traduzir)

Probe com as funções do próprio validador (`isOverlayProsePath`/`resolveProsePath`, `app\server\src\catalog-i18n.js:58-121`) sobre o snapshot e o overlay reais (01/01/2027, HEAD `65eb132`): **122 caminhos / 16.813 chars EN**, `campos` ausente nos 16 registros (`Object.keys(entry)` = `['nomePt']` em 16/16), **0 char PT**. O número bate com o do FIX-I18N-PATHS (`fix-i18n-paths.md:57-61`).

| Template (forma-modelo) | Registros | Caminhos | Chars EN | Chars PT |
|---|---:|---:|---:|---:|
| `spellcasting.info[].desc[]` | 8 classes | 72 | 13.528 | 15.158 |
| `starting_equipment_options[].desc` | 12 classes | 12 | 1.374 | 1.518 |
| `proficiency_choices[].desc` | 12 classes + 1 background (`soldier`) = 13 | 15 | 1.153 | 1.227 |
| `equipment_options[].desc` | 4 backgrounds | 4 | 481 | 515 |
| `primary_ability.desc` | 12 classes | 12 | 147 | 136 |
| `starting_equipment_options[].from.options[].items[].choice.desc` | 1 (monk) | 1 | 37 | 45 |
| `starting_equipment_options[].from.options[].items[].choice.from.options[].choice.desc` | 1 (monk) | 2 | 37 | 47 |
| `proficiency_choices[].from.options[].choice.desc` | 1 (monk) | 2 | 33 | 41 |
| `multi_classing.proficiency_choices[].desc` | 1 (bard) | 2 | 23 | 26 |
| **Total** | **16 (12+4)** | **122 (117+5)** | **16.813 (16.285+528)** | **18.713 (17.480+567)** |

Razão PT/EN **1,113** (fase 8/PT-21 foi 1,095). Campos por registro: barbarian 3, bard 16, cleric 13, druid 13, fighter 3, monk 9, paladin 10, ranger 10, rogue 3, sorcerer 12, warlock 13, wizard 12 (= 117 classes) + acolyte 1, criminal 1, sage 1, soldier 2 (= 5 backgrounds).

**Fora da lista fechada (continua EN, de propósito):** `spellcasting.info[].name` («Cantrips», «Spellcasting Ability»…), `name` de itens/proeficiências (`*.item.name`, `*.of.name`), `index`/`url`/`option_type` (mecânica) — `fix-i18n-paths.md:37`.

## 2 · Arquivos alterados

| Arquivo | Mudança | Números |
|---|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | `campos` novo nos **16 registros** (`"classes/barbarian"` `:6720` … `"backgrounds/soldier"` `:7129`); `nomePt` de cada um intacto; **122 caminhos** PT. `git diff --numstat` 170/16. | 973.192 → **998.488 B** · 7.254 → **7.408 linhas** · sha256 `57d12e95…` → **`8c168ef01f4b…`** · LF (0 CR) |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | regenerado por `node scripts\catalog-ptbr.mjs --write`: `entries 1326`, `bytes 998488`, `sha256 8c168ef01f4b…`, `sourceSnapshotSha256 20cab21f…` | 328 B · sha `eb10ac93…` · LF |
| `app\server\catalog\pt-BR\glossario.json` | +**12 termos** (`"en": "feature"` `:1224` … `"en": "Pact Magic spell slots"` `:1290`), `regras.fase8b` `:23`, `ocorrencias.aplicaSe` `:1317` / `recontadoEm` `:1318` / `card` `:1319` | 104.393 → **113.296 B** · 1.417 → **1.490 linhas** · sha `98073262…` · LF |
| `app\server\test\catalog-i18n.test.js` | 3 asserções de ESTADO do overlay real atualizadas (travavam «só `nomePt`» / «0 chars PT»): `:324` (`fighter.i18n.campos` 3), `:1265-1280` (`realBard`/`realSage` agora com `campos`), `:1411-1427` (16 registros `['nomePt','campos']`, 122 caminhos, 18.713 chars) + título `:1365` | 32/14 (nenhuma lógica) |
| `app\server\test\i18n-lint.test.js` | só o título `:525` («com a prosa PT do PT-23»); asserções intactas | 1/1 |
| `app\docs\fase-b\traducao-srd\proposta.md` | `:3` — «a única prosa que segue EN é a de `classes` (12) e `backgrounds` (4) …» → «a prosa aninhada … foi traduzida no PT-23 … **não sobra prosa EN**»; sha do manifesto `57d12e95…` → `8c168ef0…`; evidência `pt23-prosa-classes-backgrounds.md` na lista | 1/1 |
| `README.md` | `:261` — «só a prosa de `classes` (12) e `backgrounds` (4) segue EN …» → traduzida no PT-23 (`regras.fase8b`) | 1/1 |
| `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md` | esta evidência | — |

**Por que testes/docs entraram:** o card pede «não toque em código» (nenhuma linha de `src/`, `scripts/`, `web/`, `e2e/` mudou). Mas 3 asserções de `catalog-i18n.test.js` travavam, por desenho do FIX-I18N-PATHS, o estado **anterior** («overlay real ainda não traz nenhum deles», `:1365-1427` original) — com a prosa PT elas ficam falsas; mesma correção de estado que o PT-21 fez (`8c2bded`, `:116-171`, `:310-367`). E `proposta.md:3`/`README.md:261` afirmavam «a única prosa que segue EN…» — drift criado por este card (REV42-03 já atualizara o resto em `77ffaa0`).

## 3 · Decisões de termo e forma (`glossario.json` → `regras.fase8b`)

1. **Glossário fixo aplicado:** espaço de magia, truque, Descanso Longo/Curto, atributo de conjuração, Foco de Conjuração, Símbolo Sagrado, Pontos de vida, CD/PO (siglas: `GP` → `PO`, `spells/planar-ally`), `level 1+` → «nível 1+» (como `spells/find-steed`), perícias = rótulos PT de `SKILLS` (`app\server\src\rulesets\dnd5e-2024\srd.js:12-31`: Acrobacia, Adestrar Animais, Arcanismo, Atletismo, Enganação, História, Intuição, Intimidação, Investigação, Medicina, Natureza, Percepção, Atuação, Persuasão, Religião, Prestidigitação = Sleight of Hand, Furtividade = Stealth, Sobrevivência).
2. **Equipamento inicial** usa o `nomePt` de `equipment` da fase 3, em minúscula na lista: Machado grande, Machado de mão, Pacote de explorador, Armadura de couro, Adaga, Pacote de artista, Camisa de malha, Escudo, Maça, Pacote de sacerdote, Foice, Bordão (Quarterstaff), Kit de herbalismo, Cota de malha, Espada grande, Mangual, Azagaia, Pacote de explorador de masmorras, Armadura de couro batido, Cimitarra, Espada curta, Arco longo, Flechas, Aljava, Ferramentas de ladrão, Pacote de ladrão, Arco curto, Livro, Pacote de estudioso, Livro de magias, Robe, Suprimentos de calígrafo, Pergaminho, Pé de cabra, Algibeira, Roupas de viajante, Kit de cura, Ramo de visco (sprig of mistletoe). Focos/conjuntos sem registro de `equipment` seguem o termo: **Foco druídico**, **Foco arcano** (cristal/orbe/Bordão), **Instrumento musical**, **Ferramentas de Artesão**, **Conjunto de jogos**.
3. **Magias citadas** usam o `nomePt` do overlay (Luzes Dançantes, Zombaria Cruel, Orientação, Chama Sagrada, Taumaturgia, Druidismo, Produzir Chama, Amizade Animal, Fogo Feérico, Onda Trovejante, Leque Cromático, Sussurros Dissonantes, Palavra Curativa, Bênção, Raio Guia, Escudo da Fé, Heroísmo, Castigo Flamejante, Golpe Enredante, Mãos Flamejantes, Detectar Magia, Enfeitiçar Pessoa, Rajada Mística, Luz, Prestidigitação, Toque Chocante, Explosão Feiticeira, Mão Mágica, Raio de Gelo). **Ficam EN:** `Cure Wounds` (nome canônico de `nomes-canonicos-EN.json`, 3×) e `Hex` (sem `nomePt`, fase 2, 1×); `Shield` → «Escudo» (`nomePtAprovado`).
4. **Colunas/tabelas:** `X Features table` → «tabela de Características do X» (padrão que já estava em `subclasses/college-of-lore`: «tabela de Características do Bardo»); `Cantrips column` → «coluna Truques»; `Prepared Spells column` → «coluna Magias Preparadas»; `Slot Level column` → «coluna Nível do Espaço»; `The Warlock table` (sem «Features») → «A tabela do Bruxo».
5. **Caixa e números:** `GP` → `PO`; faixas `1-5`/`1-3` com o hífen do EN; `level four` (wizard) → «nível quatro»; numerais escritos por extenso («duas», «três», «quatro», «seis»); `1d…` não ocorre neste recorte (0 dado); 122/122 caminhos com **multiconjunto de números EN ⊆ PT**.
6. **Referências do livro:** `see "Equipment"` (soldier) → «veja "Equipamento"» (padrão `veja "Monstros"` / `veja "Glossário de Regras"`).
7. **12 termos novos** (fim de `termos`, `ocorrenciasSnapshot` pelo método `prosa`): `feature` 47, `Features table` 25, `Cantrips` 23, `Prepared Spells` 19, `expended` 75, `regain` 60, `Druidic Focus` 4, `Arcane Focus` 6, `musical instrument` 8, `artisan's tools` 2, `Gaming Set` 2, `Pact Magic spell slots` 1. `Pact Magic` e `spell slot` já eram termos; o FIX-PT-K tinha fixado «espaço de Magia de Pacto» em `subclasses/fiend-patron`.

## 4 · Anomalias do EN e defeitos normalizados

| ID | EN | PT | Decisão |
|---|---|---|---|
| `classes/druid` `starting_equipment_options[0].desc` | `… or (a) 50 GP` (opção repetida) | `… ou (a) 50 PO` | **preservada** (anomalia lógica do EN, não é erro de cópia) |
| `classes/warlock` `spellcasting.info[0].desc[0]` | `You know two Warlock cantrips of your.` | «Você conhece dois truques de Bruxo de sua.» | **preservada** (frase truncada) |
| `classes/warlock` `spellcasting.info[1].desc[0]` | `The Warlock table shows…` | «A tabela do Bruxo mostra…» | preservada a ausência de «Features» |
| `classes/monk` `proficiency_choices[1].desc` | `artisanâ€™s tools` (mojibake do EN) | «ferramentas de artesão» | **normalizado** — não há contraparte em PT; a palavra PT é «artesão» (o EN do snapshot fica como está) |
| `classes/cleric` `spellcasting.info[2].desc[1]` | `a level for which oyu have spell slots` | «um nível para o qual você tenha espaços de magia» | **normalizado** — typo `oyu` = `you`, sem reflexo possível em PT |

## 5 · Revisão editorial própria (3 amostras)

1. **Bardo — `spellcasting.info[2].desc[0]`** (`classes/bard`, overlay `:6728`+): EN «You prepare the list of level 1+ spells that are available for you to cast with this feature. To start, choose four level 1 spells from the Bard spell list. Charm Person, Color Spray, Dissonant Whispers, and Healing Word are recommended.» → PT «Você prepara a lista de magias de nível 1+ disponíveis para você conjurar com esta característica. Para começar, escolha quatro magias de nível 1 da lista de magias de Bardo. Enfeitiçar Pessoa, Leque Cromático, Sussurros Dissonantes e Palavra Curativa são recomendadas.» — «quatro»/«nível 1»/«1+» preservados; magias pelo `nomePt` do overlay; «recomendadas» no feminino (magias).
2. **Druida — `starting_equipment_options[0].desc`** (`classes/druid`, `:6767`+): EN «(a) Leather Armor, Shield, Sickle, Druidic Focus (Quarterstaff), Explorer's Pack, Herbalism Kit, and 9 GP; or (a) 50 GP» → PT «(a) Armadura de couro, Escudo, Foice, Foco druídico (Bordão), Pacote de explorador, Kit de herbalismo e 9 PO; ou (a) 50 PO» — números 9/50 idênticos, `GP` → `PO`, o segundo «(a)» do EN preservado (ver §4).
3. **Soldado — `equipment_options[0].desc` + `proficiency_choices[0].desc`** (`backgrounds/soldier`, `:7129`+): EN «Choose A or B: (A) Spear, Shortbow, 20 Arrows, Gaming Set (same as above), Healer's Kit, Quiver, Traveler's Clothes, 14 GP; or (B) 50 GP» → PT «Escolha A ou B: (A) Lança, Arco curto, 20 Flechas, Conjunto de jogos (o mesmo de acima), Kit de cura, Aljava, Roupas de viajante, 14 PO; ou (B) 50 PO»; e «Choose one kind of Gaming Set (see "Equipment")» → «Escolha um tipo de Conjunto de jogos (veja "Equipamento")» — 20/14/50 idênticos; «Gaming Set» é termo novo (§3.7).

**Checagens automáticas do próprio revisor (Python, sobre os 122 pares):** números/dados EN ⊆ PT **0 violação** · termos proibidos (`termosProibidosNoPt`: saving throw, spell slot, advantage, disadvantage) **0** · canônicos (`Fireball`, `Cure Wounds`, `Shield`→«Escudo», `Magic Missile`, `Fire Bolt`, `Beholder`, `Mind Flayer`, `Tarrasque`, `Owlbear`, `Bag of Holding`) **0 ausente** · placeholder/TODO **0** · vazio **0** · **templates EN idênticos → PT idêntico**: 87 grupos normalizados (`{C}` no nome de classe, dígito → `#`), **0 grupo divergente** · resíduo de inglês: só `Cure Wounds` (3×, canônico) e `Hex` (1×, sem `nomePt`).

## 6 · Validação (execução real, 2027-01-02)

| Verificação | Comando | Resultado |
|---|---|---|
| Validador estrito | `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| Lint §6.3 | `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Manifesto | `cd app\server && node scripts\catalog-ptbr.mjs --write` | `overlay_manifest_bytes_mismatch` (esperado, overlay novo × manifesto antigo) → `manifest escrito: pt-BR\manifest.pt-BR.json (1326 entradas, sha256 8c168ef01f4b…)` |
| Servidor | `cd app\server && npm test` | **35/35 arquivos · 347/347** (baseline do HEAD idêntico: 35/35 · 347/347; 0 teste novo, 3 asserções de estado reescritas) |
| Auditoria própria EN×PT | script próprio | 122/122 pares, **0 issue** (§5) |

**Antes × depois dos testes:** com o overlay novo e SEM tocar nos testes → `34 passed | 1 failed (35)` · `344 passed | 3 failed (347)` — as 3 falhas eram exatamente as asserções de estado listadas em §2 (`catalog-i18n.test.js:1263`, `:1406`, e `fighter.i18n`/`acolyte.i18n` no bloco PT-21). Nenhuma falha de busca/ranking: as buscas por `guerreiro`, `bárbaro`, `evocador`, `fighter` continuam com o mesmo top-N.

**Não rodado (fora do DESTINO):** `app\web` (sem mudança de código/UI), `app\e2e` (spec 18 — a prosa de `classes` agora é PT; o cenário de `18-pt2-traducao.spec.mjs` foi visto pelo PT-22/REV42-01 e é lane de teste E2E), `push` (proibido neste card).

## 7 · Diff e commit

- `git diff --numstat` (só estes arquivos): `catalog.pt-BR.json` 170/16 · `glossario.json` 77/4 · `manifest.pt-BR.json` 2/2 · `catalog-i18n.test.js` 32/14 · `i18n-lint.test.js` 1/1 · `README.md` 1/1 · `proposta.md` 1/1 (+ esta evidência). **Zero** em `app\server\src\**`, `app\server\scripts\**`, `app\web\**`, `app\e2e\**`, `srd-5.2.1.json`.
- **Commit local** (sem push): `feat(catalog): prosa aninhada de classes e backgrounds em PT (REV42-02)`.
- **REV42-02 fechado:** 16/16 registros, 122/122 caminhos, 16.813 → 18.713 chars PT; overlay 1.326/1.326 com **0 prosa EN** em `classes`/`backgrounds`.
