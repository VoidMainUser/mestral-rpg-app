# PT-21 · Fase 8 — tradução PT-BR da última leva só-EN do catálogo SRD 5.2.1: `classes` 12, `subclasses` 12, `subspecies` 24, `backgrounds` 4, `traits` 68 (120 registros)

**Card:** PT-21 (`t_ab46938d`) · **Data:** 2027-01-01 · **Fase:** 5 da proposta — **recorte 5d (classes/subclasses/espécies/traços)** — fecha o overlay (1.326/1.326 registros do snapshot)
**Fonte:** `app\docs\fase-b\traducao-srd\proposta.md` (§2 linhas 22–39: contagem e prosa por categoria; §3 `:59` fase 5 = «Resto» e `:64` «Fase 5 pode ser quebrada em 5a (`magic-items`), 5b (`spells` nv 4–9), 5c (`monsters` CR > 5), 5d (classes/subclasses/espécies/traços) — cada uma é entregável sozinha»; §4 formato do overlay; §5 glossário/não-traduzir; §6.3 lint). Antes deste card: **1.206 entradas** (PT-17/PT-19: `magic-items` 277/277; PT-20 `revisao-fase7c.md` e FIX-PT-I apontavam os **120 registros só-EN** = `classes` 12, `subclasses` 12, `subspecies` 24, `backgrounds` 4, `traits` 68).
**Pirâmide:** `evidencia\pos-fase-b\pt21-fase8\00-index.md` (resumo em 1 tela, mapa doc↔código, dossiês com os 120 ids, validação e amostras).

---

## 1 · Escopo — o que faltava

- O overlay do HEAD (`0cf62e6a…`, 1.206 entradas, 9 categorias) não tinha **nenhuma** chave de `classes`, `subclasses`, `subspecies`, `backgrounds` ou `traits`. Medido no snapshot (`srd-5.2.1.json`, `counts`): `classes` **12**, `subclasses` **12**, `subspecies` **24**, `backgrounds` **4**, `traits` **68** = **120** (= 1.326 − 1.206). Lista real em `03-dossiers\ids-fase8.md` (120 linhas, ordem de `index`).
- **Forma de prosa por categoria** (medida no snapshot, não suposta):
  | categoria | `name` | campo de prosa | onde entra no overlay | campos |
  |---|---|---|---|---:|
  | `classes` | 12 | — (sem `description`/`desc`) | só `nomePt` (12) | 0 |
  | `subclasses` | 12 | `description`, `summary`, `features[].description` | `descricaoPt` (12) + `campos.summary` (12) + `campos.features[i].description` (58) | 82 |
  | `subspecies` | 24 | — (só referências a `traits`) | só `nomePt` (24) | 0 |
  | `backgrounds` | 4 | — (prosa dentro de `equipment_options[].desc`/`proficiency_choices[].desc`) | só `nomePt` (4) | 0 |
  | `traits` | 68 | `description` | `descricaoPt` (68) | 68 |
  | **total** | **120** | | | **150** |
- **Por que `classes`/`backgrounds`/`subspecies` são só `nomePt`:** o validador aceita `campos` apenas em `OVERLAY_PROSE_FIELDS` (`description`, `higher_level`, `summary`, `notes`) e em arrays de `OVERLAY_PROSE_ARRAYS` (`special_abilities`, `actions`, `reactions`, `bonus_actions`, `legendary_actions`, `features`) — `app\server\src\catalog-i18n.js:40-56`. A prosa de `classes` fica em `spellcasting.info[].desc[]` (72 itens, 13.528 chars EN), `proficiency_choices[].desc` (14) e `starting_equipment_options[].desc` (12) — nenhum desses paths é aceito (a lista é fechada; ver §5). Mesma decisão já tomada em `species` (fase 1b, `glossario.json` `regras.fase1b`: «o registro de `species` não tem `description` → só `nomePt`»).
- **Volume:** 150 campos de prosa · **40.201 chars EN → 44.018 chars PT** (razão 1,095; `subclasses` 24.931 → 27.300; `traits` 15.270 → 16.718) · **322 linhas = 322 do EN** · `nomePt` em **119/120** (o único sem é `traits/lineage-spell-fire-bolt`, nome canônico `Fire Bolt`).
- **Glossário:** 191 → **213 termos** (+22, os termos de mecânica de classe: Fúria, Ataque Imprudente, Inspiração de Bardo, Canalizar Divindade, Forma Selvagem, Rajada de Golpes, Passo do Vento, Artes Marciais, Pontos de Foco, Pontos de Feitiçaria, Magia de Pacto, Aura de Proteção, Golpe Astuto, Inspiração Heroica, Estilo de Luta, Druídico, talento de Origem, Sentido Sísmico, Arma de sopro, Ancestralidade dracônica, Magias do Círculo, Resistência a dano) + `regras.fase8` + `ocorrencias.aplicaSe`/`card`.

## 2 · Arquivos alterados (só catálogo, testes de estado e evidência)

| Arquivo | Mudança |
|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | **+120 entradas** no fim do arquivo, em ordem de `index` por categoria: `classes/*` 12 (`:6720`), `subclasses/*` 12 (`:6756`), `subspecies/*` 24 (`:6898`), `backgrounds/*` 4 (`:6970`), `traits/*` 68 (`:6982` … `:7249`). Total **1.206 → 1.326** entradas; 912.458 → **973.194 B**; 6.721 → **7.254 linhas**; sha256 `0cf62e6a3ddebdae…` → **`9290abd21158156020ef0b4e18c27a92e968f3ff87c0e2cfd4cfaffac8f30ff6`**. `git diff --numstat` = **533 inserções, 0 remoções** (as 1.206 entradas anteriores byte a byte intactas). Blob LF (0 CR). |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | `entries: 1326`, `bytes: 973194`, `sha256: 9290abd21158…`, `sourceSnapshotSha256: 20cab21f…` (328 B; sha do arquivo `6bcc5cf57521fc5a…`; LF). |
| `app\server\catalog\pt-BR\glossario.json` | +22 termos (`termos` 191 → **213**; bloco novo no fim da lista, `:1091` `Rage` … `:1217-1221` `Damage Resistance`) + `regras.fase8` (`:22`) + `ocorrencias.aplicaSe`/`card`. 90.129 → **103.999 B**, 1.417 linhas; sha256 `8384014bc94b77b1…` → **`e392e39a057f8c9eb1feb5b77314c4211a62d3408bbffd846bd22a1190f0b29a`** (LF). `git diff --numstat` = 136/3. |
| `app\server\test\catalog-i18n.test.js` | `REAL_ENTRIES` 1.206 → **1.326** (`:132`), títulos (`:119-120`), comentário das fases (`:136-140`), grupos novos (`:150-154`) e prefixos (`:167-171`), **+1 teste** PT-21 (`:313-367`) com o contrato de `getCatalogEntry` das 5 categorias e 4 probes de busca. `70/4`. |
| `app\server\test\i18n-lint.test.js` | `checked` 1.206 → **1.326** (`:115`, `:292`), título (`:112`, `:289`) e linha do CLI (`:241`). `5/5`. |
| `evidencia\pos-fase-b\pt21-fase8.md` + `evidencia\pos-fase-b\pt21-fase8\**` | esta evidência e a pirâmide (`00-index`, `01-summary/resumo-docs`, `02-analysis/mapa-codigo-doc`, `03-dossiers/{ids-fase8, amostras-e-anomalias, validacao}`). |

**Intocados (verificado):** `app\server\catalog\srd-5.2.1.json` (sha `20cab21f9836c747…`, 1.966.533 B), `app\server\catalog\manifest.json`, `app\server\catalog\pt-BR\nomes-canonicos-EN.json` (`da887e489a7c1de0…`), `app\server\src\**`, `app\server\scripts\**`, `app\web\**`, `app\e2e\**`, `web\` do original (não lido). **Nenhuma mudança de código/UI**: o overlay é lido dinamicamente (`app\server\src\catalog.js:472` `applyOverlayEntry`) e a UI já renderiza `i18n.descricaoPt` e `i18n.campos` (`app\web\src\screens\Biblioteca.jsx:201`, `:202-212`).

## 3 · Decisões de termo e nome (fase 8; `glossario.json` → `regras.fase8`)

1. **Glossário fixo aplicado:** teste de resistência, vantagem/desvantagem, espaço de magia, pontos de vida (temporários), máximo de pontos de vida, Bônus de Proficiência, CD de resistência de magia, ação bônus / reação / ação de Magia / ação de Utilizar / ação de Ataque / ação de Disparada / ação de Esconder-se, Descanso Curto/Longo, Emanação, Cone, Linha, Esfera, Cubo, Cobertura Média/Três Quartos/Total, Deslocamento de Voo/Escalada, Ataque Desarmado, Ataque de Oportunidade, Acerto Crítico, Teste de Resistência contra Morte, Sangrando, pontos de vida temporários, luz plena/luz penumbra, resistência/imunidade/vulnerabilidade, Visão no Escuro, Símbolo Sagrado, componentes Materiais, Ferramentas de ladrão, Corruptor, Morto-vivo, não exige ação, espaço desocupado, plano de existência, tipo de dano em minúscula («dano de ácido», «dano trovejante»).
2. **Nomes das 12 classes** = rótulos `pt` de `CLASSES` (`app\web\src\ficha\dados.js:34-105`): Bárbaro, Bardo, Clérigo, Druida, Guerreiro, Monge, Paladino, Patrulheiro, Ladino, Feiticeiro, Bruxo, Mago.
3. **Backgrounds (4):** Acólito, Criminoso (`ANTECEDENTES`, `dados.js:121-126`) + Sábio (`Sage`) e Soldado (`Soldier`), novos.
4. **Subspecies (24):** `Ancestral dracônico: Negro/Azul/Latão/Bronze/Cobre/Ouro/Verde/Vermelho/Prata/Branco` (as cores dos dragões vêm do `monsters`: «Dragão negro/azul/de latão/de bronze/de cobre/de ouro/verde/vermelho/de prata/branco»); `Linhagem élfica: Drow/Alto elfo/Elfo da floresta`; `Linhagem gnômica: Gnomo da floresta/Gnomo das rochas`; `Ancestralidade gigante: Escapada da nuvem/Queimadura do fogo/Frieza do gelo/Tombo da colina/Vigor da pedra/Trovão da tempestade`; `Legado corruptor: Abissal/Ctônico/Infernal`.
5. **Subclasses (12):** Caminho do Berserker, Colégio do Conhecimento, Domínio da Vida, Círculo da Terra, Campeão, Guerreiro da Mão Aberta, Juramento de Devoção, Caçador, Ladrão, Feitiçaria Dracônica, Patrono Corruptor, Evocador.
6. **Traits (68):** caixa de frase («Arma de sopro: ácido», «Resistência a dano: fogo», «Visão no Escuro (60 pés)», «Ancestralidade dracônica», «Linhagem élfica», «Legado corruptor», «Conhecimento da pedra», «Vigor incansável», «Furtividade natural», «Porte poderoso», «Sentidos aguçados», «Transe», «Versátil»). `traits/lineage-spell-*` (17) usam o `nomePt` da magia de `spells` (Toque Gélido, Luzes Dançantes, Escuridão, Druidismo, Detectar Magia, Fogo Feérico, Vida Falsa, Repreensão Infernal, Imobilizar Pessoa, Passos Longos, Consertar, Ilusão Menor, Passo Enevoado, Passar sem Deixar Rastro, Rajada de Veneno, Raio de Enfraquecimento, Raio de Doença). **`traits/lineage-spell-fire-bolt` fica SEM `nomePt`** (o `name` é `Fire Bolt`, canônico EN sem `nomePtAprovado` → o lint reprovaria `nome_canonico_sem_aprovacao`). Homônimos aceitos como no PT-19 («Escudo»): `traits/skillful` → «Habilidoso» (= `feats/skilled`); `traits/draconic-damage-resistance-fire` e `traits/lineage-resistance-fire` (mesmo `name` EN) → «Resistência a dano: fogo».
7. **Termos de mecânica de classe que NÃO são `name` de registro do snapshot** (base-class features ausentes do SRD empacotado; sem path no overlay) vão em **PT** com termo novo no glossário (22): Fúria, Ataque Imprudente, Inspiração de Bardo, Canalizar Divindade, Forma Selvagem, Rajada de Golpes, Passo do Vento, Artes Marciais, Pontos de Foco, Pontos de Feitiçaria, Magia de Pacto, Aura de Proteção, Golpe Astuto, Inspiração Heroica, Estilo de Luta, Druídico, talento de Origem, Sentido Sísmico, Arma de sopro, Ancestralidade dracônica, Magias do Círculo, Resistência a dano. **Nomes de características da própria subclasse** (`features[].name`, títulos que a UI mostra em EN — `Frenzy`, `Mindless Rage`, `Nature's Ward`) ficam EN no corpo (`seu Nature's Ward`, `conforme mostrado na tabela Nature’s Ward`); **nomes de magia** no corpo usam o `nomePt` do overlay (Marca do Caçador, Castigo Divino, Convocar Dragão). *(A lista `features[].name` de `subclasses` é o único lugar onde os títulos de característica existem — o validador não os traduz.)*
8. **Canônicos:** `Fireball` 2× (tabelas de `circle-of-the-land` e `fiend-patron`), `Fire Bolt` 3× (`circle-of-the-land`, `fiendish-legacy`, `lineage-spell-fire-bolt`), `Cure Wounds` 1× (tabela de `life-domain`) ficam em EN; `Mass Cure Wounds` → «Curar Ferimentos em Massa», `Shield of Faith` → «Escudo da Fé», `Fire Shield` → «Escudo de Fogo», `Dragon’s Breath` → «Sopro do Dragão», `Geas` fica EN (auto-homônimo sem `nomePt`).
9. **Tabelas em texto (dentro de `campos.features[].description` e de `descricaoPt`):** rótulos traduzidos e **quebras de linha do EN preservadas** (`Magias do Domínio da Vida` / `Nível de Clérigo` / `Magias Preparadas`; `Magias do Juramento de Devoção`; `Magias Dracônicas` / `Feiticeiro` / `Nível Magias`; `Terra Árida|Polar|Temperada|Tropical` com `Nível de Druida Magias do Círculo`; `Nature’s Ward`; `Magias do Corruptor`; `Ancestrais dracônicos` / `Dragão / Tipo de dano`; `Linhagens élficas`; `Legados corruptores`). `Nature’s Ward` mantém o apóstrofo curvo do EN no título e `Nature's Ward` (reto) em EN no corpo.
10. **Anomalias de formatação do EN preservadas:** 322 linhas = 322; indentação de continuação (`  `) em 150/150; o espaço único de « Push.» (`warrior-of-the-open-hand` f0, linha 3) preservado; `some-for better or worse-hold` (`oath-of-devotion`) resolvido com vírgulas, sem pontuação nova.

## 4 · Invariantes, validação (execução real, 2027-01-01)

| Verificação | Comando | Resultado |
|---|---|---|
| Validador estrito | `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| Lint §6.3 | `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Servidor | `cd app\server && npm test` | **35/35 arquivos · 334/334** (baseline do HEAD 333; +1 teste novo) |
| Web | `cd app\web && npm test` | **32/32 · 391/391** (inalterado) |
| E2E spec 18 (informativa) | `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **12 passed · 2 failed** — o teste «item sem tradução (Fighter…)» (`:117`/`:125`) perdeu o objeto: `classes/fighter` agora tem `nomePt` «Guerreiro» |
| Auditoria própria EN×PT | script próprio (Python) | 150/150 campos: linhas 322 = 322, dados/números/canônicos/termos proibidos/HTML/placeholder **0 violação**; 0 resíduo EN; 0 `nomePt` canônico sem aprovação |
| Probe runtime | `node` (arquivo temporário apagado) | `classes/fighter` → `{locale, nomePt:'Guerreiro'}`; `subclasses/life-domain` → `descricaoPt` 564c + `campos` (summary + 5 features); `traits/lineage-spell-fire-bolt` → só `descricaoPt`; buscas «guerreiro» (`classes/fighter` 1º), «bárbaro», «fúria», «conhecimento da pedra», «evocador», «acólito», «paladino» |
| Hashes (blob LF) | `sha256sum` | overlay `9290abd2…` (973.194 B, 7.254 linhas, 1.326) · glossário `e392e39a…` (103.999 B, 213 termos) · manifesto `6bcc5cf5…` (328 B) · snapshot `20cab21f…` (intocado) · canônicos `da887e48…` (intocado); 0 CR |

Detalhes em `03-dossiers\validacao.md`; 3 amostras lidas EN×PT e anomalias em `03-dossiers\amostras-e-anomalias.md`; os 120 ids em `03-dossiers\ids-fase8.md`.

## 5 · Findings e abertos (não corrigidos aqui — fora do DESTINO)

1. **REV42-01 · Atrito (teste/e2e) — spec `18-pt2-traducao.spec.mjs` `:117-167` (comentário `:93-116`):** o cenário «item sem tradução» usava `classes/fighter` desde o `b7baa4e` (porque o PT-19 traduziu `magic-items/vorpal-sword`). Com o PT-21, **não existe mais registro sem `i18n`** (1.326/1.326) — o teste falha em desktop e mobile (`:125`, `hasText: /^Fighter$/` × «Fighter (Guerreiro)»). Não há troca de id possível: a sugestão é **reescrever** o cenário com catálogo sintético (o padrão `makeCatalogFixture`/`writeOverlay` de `test/catalog-i18n.test.js`) ou removê-lo e assertar a cobertura completa. Lane de código/teste (e2e fora do DESTINO).
2. **REV42-02 · Lacuna de cobertura do overlay (lane de código):** `classes` tem 16.285 chars de prosa EN (a maior parte em `spellcasting.info[].desc[]`, 72 itens/13.528 chars; `proficiency_choices[].desc` 14/1.106; `starting_equipment_options[].desc` 12/1.374) e `backgrounds` 528 chars em `equipment_options[].desc`/`proficiency_choices[].desc` — nenhum path aceito por `OVERLAY_PROSE_ARRAYS` (`catalog-i18n.js:46-53`) nem pelo `PROSE_ARRAY_PATH` (`:54-56`). Traduzir essa prosa exige ampliar a lista fechada (código) ou modelar esses textos como `descricaoPt` (não recomendado: a UI rotularia como «Descrição (PT-BR)» texto de tabela de conjuração). Até lá, essas duas categorias ficam com **nome PT + prosa EN** — decisão registrada em `regras.fase8` (1).
3. **REV42-03 · Drift de documentação (fora do DESTINO):** `README.md:3`/`:261` e `proposta.md:3` seguem com «432 entradas / fases 1–3» (já registrado em PT-7…PT-20); agora também o estado «1.206 / 5d só EN» do `proposta.md:3` está superado (1.326 = 100%).
4. **REV42-04 · Homônimos de `nomePt` (aceitos, para o dono decidir):** «Habilidoso» (`feats/skilled` × `traits/skillful`), «Resistência a dano: fogo/veneno» (`draconic-damage-resistance-*` × `lineage-resistance-*`), «Auxílio»×? (não há), «Ancestralidade dracônica» (`traits/draconic-ancestry`) × «Ancestral dracônico: Negro» (`subspecies`) — homônimos já aconteciam («Escudo» no PT-19). Buscas afetadas não regrediram (probe em `validacao.md` §3).
5. **REV42-05 · Proposta × reality (informativo):** `proposta.md:22-39` dá «prosa» de `classes` 16.285, `subspecies` 4.868 e `backgrounds` 528 chars — o snapshot não tem `description`/`desc` nesses tipos; a contagem da proposta incluiu os `*.desc` de escolhas (`spellcasting.info[].desc[]`, `size_options.desc`, `equipment_options[].desc`…). Só `subclasses` (24.931) e `traits` (15.270) têm prosa traduzível hoje.

## 6 · Números e commits

- **Overlay:** 1.206 → **1.326** entradas · 912.458 → **973.194 B** · 6.721 → **7.254 linhas** · sha `9290abd2…` · `+533/−0` linhas.
- **Recorte:** **classes 12/12 · subclasses 12/12 · subspecies 24/24 · backgrounds 4/4 · traits 68/68** = **120/120** · 150 campos de prosa · 40.201 → 44.018 chars PT (1,095) · 322 = 322 linhas · `nomePt` 119/120.
- **Glossário:** 191 → **213** termos · `regras.fase8` · sha `e392e39a…`.
- **Testes:** servidor **35/35 · 334/334** · web **32/32 · 391/391** · e2e spec 18 **12/14** (REV42-01).
- **Commit:** `feat(catalog): traducao pt-BR das classes, subclasses, subspecies, backgrounds e traits (120)` — **local, sem push** (sha em `metadata.commits` do `kanban_complete`), só os arquivos deste card.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §2 tabela por categoria (:22-39); §3 fase 5 e 5a–5d (:59, :64); §4 overlay/validador (:68-122); §5 glossário (:125-157); §6.3 lint (:165-168)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7c.md
 -> PT-20: os 120 só-EN (:146, Observação 2); REV40-01/02
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> :30 OVERLAY_ENTRY_KEYS; :40-56 OVERLAY_PROSE_FIELDS/OVERLAY_PROSE_ARRAYS/PROSE_ARRAY_PATH; :118-143 validateCampos; :216-233 validateOverlayDocument; :322-325 applyOverlayEntry
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :472 applyOverlayEntry (getCatalogEntry); busca/searchCatalog
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :86-93 recordDescriptionEN; :186-217 checkProsePair/checkDescriptionLines; :221-293 lintOverlayInvariants
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> bloco novo :6720-7253 (classes :6720, subclasses :6756, subspecies :6898, backgrounds :6970, traits :6982-7253)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regras.fase8 :22; termos novos :1091-1222 (Rage :1091 … Damage Resistance :1217); ocorrencias :1233
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha 9290abd2…, 973194 bytes, 1326 entradas, snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :132 1326; :150-154 grupos; :167-171 prefixos; :313-367 teste PT-21
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :112/:115 1326; :241 CLI 1326/1326; :289-292 REV40-02
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :117-167 cenário «item sem tradução (Fighter)» — falha (:125, `hasText: /^Fighter$/`); comentário datado :93-116 → REV42-01
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :197-213 blocosPt (descricaoPt :201; campos :202-212) — UI já cobre as 5 categorias
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\ficha\dados.js
 -> :34-105 CLASSES (rótulos pt); :108-119 ESPECIES; :121-126 ANTECEDENTES
```
