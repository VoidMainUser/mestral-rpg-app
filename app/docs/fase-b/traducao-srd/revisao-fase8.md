# PT-22 · Revisão da fase 8 da tradução PT-BR — última leva (`classes` 12, `subclasses` 12, `subspecies` 24, `backgrounds` 4, `traits` 68 = 120) e fechamento do catálogo (1.326/1.326)

- **Card:** PT-22 (`t_9c6e978d`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase8.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `8c2bded2629f6a0370fcd5e005419d2cbafb54c6` — «feat(catalog): traducao pt-BR das classes, subclasses, subspecies, backgrounds e traits (120)» (**PT-21**), pai `c2ade32c46b9002d465d047d25389661914e2ccc` («docs(review): verificacao do FIX-LINT»). HEAD no início e no fim: `8c2bded` (`git status --short` vazio nos dois momentos).
- **Objeto (1 commit, `git show --numstat 8c2bded`):** `catalog.pt-BR.json` **533/0** · `glossario.json` **136/3** · `manifest.pt-BR.json` **3/3** · `test/catalog-i18n.test.js` **70/4** · `test/i18n-lint.test.js` **5/5** · `evidencia/pos-fase-b/pt21-fase8.md` +112 · pirâmide `pt21-fase8\**` (`00-index` 9, `01-summary/resumo-docs` 9, `02-analysis/mapa-codigo-doc` 34, `03-dossiers/{amostras-e-anomalias 116, ids-fase8 149, validacao 75}`) — 12 arquivos. **Zero** em `app\server\src`, `app\server\scripts`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `nomes-canonicos-EN.json` e `catalog\manifest.json`.
- **Método:** leitura de `proposta.md`, dos padrões anteriores (`revisao-fase7c.md`, `revisao-fase7d.md`, `revisao-lint.md`), de `evidencia\pos-fase-b\pt21-fase8.md` + pirâmide e do diff do commit; **script próprio** (Python) — 1.326 ids do overlay × snapshot (diferença simétrica vazia); 120 novas (12/12/24/4/68); 1.206 anteriores `deep-equal` ao pai e na mesma ordem; chaves permitidas; 150 campos EN×PT nas duas direções (dígitos em multiconjunto e em sequência, `**`, `*`, `|`, `#`, `–`, `—`, `−`, linhas, indentação, tabelas em texto); grupos de EN idêntico (exato e normalizado) com PT divergente; PT de EN diferente (cópias); resíduo EN; termos proibidos; nomes canônicos; referências a magias contra o `nomePt` de `spells`; glossário (213 termos; 22 novos reconferidos pelo método `prosa` e contagens das `notas`); `ids-fase8.md` (120 linhas) × overlay/snapshot; `sha256` próprio + CR/LF; execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`, `cd app\web && npm test` e da spec e2e `18-pt2-traducao.spec.mjs`; **probe `node`** sobre `catalog.js` real (`getCatalogEntry` das 6 amostras + 20 buscas); **probe da função real `textoSrd`** (extraída de `Biblioteca.jsx:62-136`) sobre os 5 tipos; leitura editorial EN×PT **integral dos 150 campos** (12 subclasses — `description`, `summary` e 58 `features[i].description` — e 68 `traits`: 40.201 chars EN → 44.018 PT). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push; sem `kanban_block`.

---

## 1 · Veredito: **AJUSTES**

**0 Bloqueadores · 2 Atritos · 3 Polimentos.**

A fase 8 e o fechamento do catálogo passam com folga: **120/120** registros no overlay (**classes 12/12 · subclasses 12/12 · subspecies 24/24 · backgrounds 4/4 · traits 68/68**), somados aos 1.206 anteriores = **1.326/1.326** entradas = os 1.326 registros do snapshot (14 categorias, diferença simétrica **vazia**; 0 sem PT). O commit `8c2bded` é **só aditivo** (533/0): as 1.206 entradas anteriores ficaram `deep-equal` ao pai `c2ade32` e na mesma ordem; as 120 novas vão no fim, em ordem de `index` (`classes/barbarian :6720` … `traits/wood-elf-speed-increase :7249`); chaves só `nomePt` (119), `descricaoPt` (80) e `campos` (12) — 40 entradas só `{nomePt}` (classes/subspecies/backgrounds), 67 `{nomePt, descricaoPt}`, 1 só `{descricaoPt}` (`traits/lineage-spell-fire-bolt`), 12 `{nomePt, descricaoPt, campos}` (subclasses). Snapshot **byte a byte intocado** (`20cab21f…`, 1.966.533 B); overlay `9290abd2…` (973.194 B, 7.254 linhas, LF) = `manifest.pt-BR.json:5-9`; glossário 191 → **213** termos (+22, os 191 anteriores `deep-equal`); lint **1326/1326** (exit 0), validador **1326/1326** (exit 0), servidor **35/35 arquivos · 334/334**, web **32/32 · 391/391**.

A paridade EN×PT nos **150/150** campos não acha um delta: dígitos **150/150** (multiconjunto) e em sequência 150/150 (1 reordenação de sintaxe conferida à mão, `subclasses/fiend-patron` f0: «reduzir a 0 … um inimigo a até 10 pés» × EN «within 10 feet … to 0 Hit Points» — mesmo conteúdo); linhas **322 = 322**; indentação de continuação **0 divergência** (inclui o ` Push.` de 1 espaço de `warrior-of-the-open-hand`); `**`, `*`, `|`, `#`, `–`, `—`, `−` 0 delta; 0 resíduo EN (só falsos positivos: «for» = verbo ser, «as», «use» imperativo); 0 termo proibido; canônicos preservados (`Fireball` 2, `Fire Bolt` 3, `Cure Wounds` 1, `Geas` 1 — só canônicos/`geas` em EN no PT, nenhum nome de magia EN fora deles); 0 grupo de EN idêntico com PT divergente; 0 PT igual para EN diferente; glossário coerente (**22/22** `ocorrenciasSnapshot` pelo método `prosa` e **22/22** contagens das `notas` reproduzidas). Leitura editorial integral dos 150 campos: 0 erro de sentido, dado ou número.

O que segura o APROVADO são **dois atritos fora do texto do overlay**: (1) **REV42-01** — a spec e2e `18-pt2-traducao` está **vermelha** (rodei: **12 passed · 2 failed**, desktop + mobile, já no `:125`): o cenário «item sem tradução» usava `classes/fighter` e agora **não existe registro sem `i18n`** (1.326/1.326) — o produto está correto, o cenário precisa ser reescrito; (2) **REV42-07** — a ficha de detalhe mostra o cartão PT completo das 5 categorias, mas o «Ver original em inglês» (`textoSrd`) não cobre `subclasses` (só `description`; das 82 entradas de prosa só 12 aparecem — as 58 `features[].description` e o `summary` EN ficam de fora), cai no ramo monstro por causa do array `traits` em `subspecies` («AC — · HP — · Speed —») e devolve JSON cru em `classes`/`backgrounds` (pré-existente, lane web). Os 3 polimentos são 1 de evidência (chars EN rotulados como `descricaoPt` em `ids-fase8.md`) e 2 de léxico (`espaço de magia de Magia de Pacto`; `Ataque Furtivo` para *Stealth Attack*). Nenhum muda número, dado ou regra.

---

## 2 · Achados `REV42-xx`

### 2.1 Herdados do PT-21 (lista da evidência, confirmados nesta revisão)

| # | Achado | Estado | `arquivo:linha` (HEAD) |
|---|---|---|---|
| REV42-01 | e2e spec 18 «item sem tradução (Fighter)» falha: não sobrou registro sem `i18n` | **CONFIRMADO (aberto) — Atrito** | `app\e2e\tests\18-pt2-traducao.spec.mjs:117-167` (falha `:125`; comentário datado `:93-116`) |
| REV42-02 | prosa de `classes` (16.285 chars EN) e `backgrounds` (528) sem path aceito na lista fechada do validador | **CONFIRMADO (aberto — lane de código)** | `app\server\src\catalog-i18n.js:40-56`; `app\server\catalog\pt-BR\glossario.json:22` (`regras.fase8` (1)) |
| REV42-03 | docs de estado atrás do real (432 entradas / «fases 4–5 só EN») | **CONFIRMADO (aberto — fora do DESTINO)** | `README.md:3`, `:229`, `:261`; `app\docs\fase-b\traducao-srd\proposta.md:3` |
| REV42-04 | homônimos de `nomePt` aceitos | **CONFIRMADO (informativo)** | `catalog.pt-BR.json:6757` (`Campeão`), `:6947`/`:7071` (séries `Ancestralidade gigante: …`), `:7250`; ver §5 |
| REV42-05 | contagem de «prosa» da proposta §2 infla `classes`/`subspecies`/`backgrounds` com `*.desc` de escolhas | **CONFIRMADO (informativo)** | `proposta.md:22-39` |

### REV42-01 · Atrito · dono: e2e (`tests/18-pt2-traducao.spec.mjs`) / lane de código
**O que falta:** o cenário «item sem tradução (Fighter, classe sem entrada no overlay)» (`app\e2e\tests\18-pt2-traducao.spec.mjs:117-167`) ficou preso ao estado anterior à fase 8. No HEAD, `classes/fighter` tem `i18n` (`catalog.pt-BR.json:6732-6734`: `nomePt` «Guerreiro»; probe `getCatalogEntry('classes','fighter')` → `{locale:'pt-BR', nomePt:'Guerreiro'}`), e **não existe mais nenhum registro sem `i18n`** (1.326/1.326; 0 sem PT). A lista mostra «Fighter (Guerreiro)» (`.cat-nome-pt`) e a ficha mostra `section.cat-pt` + «Ver original em inglês»; o teste espera o contrário (`:124-160`, já no `:125`, `hasText: /^Fighter$/`). **Rodei:** `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` → **12 passed · 2 failed** (2,1 min), as 2 falhas são o mesmo teste (desktop e mobile). É o 4.º ciclo do formato (REV21-01/Fireball, REV38-01/Wish, REV40-01/Defender). Nenhum texto do overlay ou regra é afetado.
**Correção mínima:** reescrever o cenário com **catálogo sintético** (o padrão `makeCatalogFixture`/`writeOverlay` de `app\server\test\catalog-i18n.test.js`) ou removê-lo e assertar a cobertura completa (1.326/1.326) — atualizar o comentário `:93-116`. Nada a mudar em `app\server`/`app\web`.

### REV42-02 · Aberto (lane de código) · dono: validador/loader (`catalog-i18n.js`) + card de produto
**O que falta:** a prosa de `classes` e `backgrounds` continua EN. Medido de novo no snapshot: `classes` = `spellcasting.info[].desc[]` **72 itens / 13.528 chars** + `proficiency_choices[].desc` **14 / 1.106** + `starting_equipment_options[].desc` **12 / 1.374** + `primary_ability.desc` 147 + outros `*.desc` 130 = **16.285 chars**; `backgrounds` = `equipment_options[].desc` + `proficiency_choices[].desc` **5 descs / 528 chars**. Nenhum desses paths entra em `OVERLAY_PROSE_FIELDS` (`catalog-i18n.js:40-45`), `OVERLAY_PROSE_ARRAYS` (`:46-53`) ou `PROSE_ARRAY_PATH` (`:54-56`): `campos` com `spellcasting.info[0].desc` dá `overlay_invalid_path`. Então essas duas categorias ficam com **nome PT + prosa EN** (decisão registrada em `regras.fase8` (1), `glossario.json:22`) — o «0 sem PT» do fechamento vale por registro (todo registro tem ao menos `nomePt`), não «100 % da prosa».
**Por que registro, não bloqueio:** é decisão de escopo com o validador fechado; nada no commit desta fase o agrava. Fica como card de código (ampliar a lista fechada — ex.: `spellcasting.info[].desc`, `equipment_options[].desc`, `proficiency_choices[].desc` — ou modelar como campo próprio de UI).

### REV42-03 · Aberto (fora do DESTINO) · dono: docs de estado
**O que falta:** `README.md:3` e `:261` ainda dizem «432 entradas» e «ainda só EN: as fases 4–5»; `README.md:229` repete «fases 1, 1b, 2 e 3 = 432 entradas»; `proposta.md:3` («em execução/entregue em parte» … fase 3) está superado por **1.326/1.326**. Drift já registrado em PT-7…PT-20; a fase 8 apenas fecha a conta.
**Correção mínima:** atualizar os 4 pontos (estado 1.326/1.326, 14 categorias; fases 4–5 entregues).

### REV42-04 · Informativo · dono: dono do projeto
**O que falta:** `nomePt` duplicados no overlay (31 valores repetidos; a maioria homônimos naturais). **Novos** nesta fase: «Mago» (`monsters/mage` × `classes/wizard`), «Druida» (`monsters/druid` × `classes/druid`), «Acólito» (`monsters/priest-acolyte` × `backgrounds/acolyte`), «Habilidoso» (`feats/skilled` × `traits/skillful`), «Resistência a dano: fogo» e «: veneno» (`draconic-damage-resistance-*` × `lineage-resistance-*`), séries `Ancestralidade gigante: …` (6) e `Linhagem gnômica: …` (2) em `subspecies` × `traits`, além dos 17 `lineage-spell-*` (= `spells/*`). Sem colisão de chave; a busca desempata por `TYPE_ORDER` (ver §5).

### REV42-05 · Informativo · dono: dono do projeto
**O que falta:** `proposta.md:22-39` dá «prosa» de `classes` 16.285, `subspecies` 4.868 e `backgrounds` 528 chars; o snapshot não tem `description`/`desc` nesses tipos — a contagem incluiu `*.desc` de escolhas (`spellcasting.info[].desc[]`, `size_options.desc`, `equipment_options[].desc`…). Só `subclasses` (24.931) e `traits` (15.270) têm prosa traduzível hoje; o volume de prosa traduzida nesta fase é **150 campos / 40.201 EN → 44.018 PT**.

### REV42-06 · Polimento · dono: evidência (PT-21)
**O que falta:** `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md` rotula, na coluna «prosa», **comprimentos EN** como `descricaoPt` (`NNc`) — 80 linhas (`:26-37`, `:81-149`). Ex.: `subclasses/champion` (`:26`) «`descricaoPt` (308c)» — o `descricaoPt` tem **336c** e o EN 308c; `traits/brave` (`:82`) 86c × **98c** PT; `traits/stonecunning` 342c EN × **395c** PT (`validacao.md:38` já usa 395). Conferido: **80/80** números são `len(EN)`, 0 são `len(PT)`. E `glossario.json:22` (`regras.fase8` (3)) cita `web/src/ficha/dados.js:35-105` para `CLASSES` (real `:34-104`; o `mapa-codigo-doc.md:15` cita `:34-105`).
**Por que polimento:** rastreabilidade; o overlay está correto.
**Correção mínima:** rotular «EN (NNc)» (ou trocar pelos chars PT) nas 80 linhas; alinhar a linha `dados.js:34-104` em `regras.fase8` (3).

### REV42-07 · Atrito · dono: lane web (pré-existente) — `app\web\src\screens\Biblioteca.jsx`
**O que falta:** o «Ver original em inglês» (`textoSrd`, `Biblioteca.jsx:76-136`) não foi feito para as 5 categorias novas; **probe com a função real** (extraída de `:62-136`, snapshot real):
- `subclasses/champion`: devolve só `description` (308c) — as **58 `features[].description` EN e o `summary`** (70 dos 82 campos de prosa de `subclasses`) não aparecem no cartão «Ver original em inglês», embora o cartão PT (`blocosPt`, `:197-215`) mostre as traduções com o rótulo «Características · <name EN>»;
- `subspecies/draconic-ancestor-black`: entra no **ramo monstro** porque o registro tem array `traits[]` (`Biblioteca.jsx:81`) → imprime «`AC — · HP — · Speed —` + `Traits` `- Breath Weapon: Acid.`» (106c; os traços são referências, sem texto);
- `classes/fighter`: JSON cru **10.382c / 366 linhas**; `backgrounds/sage`: JSON cru **3.179c / 118 linhas** (pré-existente; já anotado no próprio spec e2e `:150-157`);
- `traits/brave`: correto (`description`); `subclasses` só com `description` como acima.
**Por que atrito:** agora o cartão PT da ficha das 5 categorias é completo e o «original EN sempre acessível» (proposta §4) não cobre `subclasses` (70/82 campos), `subspecies` (mostra um statblock falso) e `classes`/`backgrounds` (JSON cru). Nada disso foi alterado pelo `8c2bded` (0 em `app\web`) — é dívida de UI exposta pelo fechamento do catálogo.
**Correção mínima (lane web):** em `textoSrd`, ramos por tipo: `subclasses` = `description` + `features[]` (`name`: `description`); `subspecies` = `name` + traços referenciados; `classes`/`backgrounds` = resumo legível (não `JSON.stringify`). Teste de UI novo (`app\web\test`).

### REV42-08 · Polimento · dono: conteúdo (fase 8)
**O que falta:** `subclasses/fiend-patron` `features[4].description` (`catalog.pt-BR.json:6825`): «a menos que gaste um **espaço de magia de Magia de Pacto** (não exige ação)» (EN «unless you expend a Pact Magic spell slot»). Duplo «de» + «Magia de Pacto» repetido; o glossário registra `Pact Magic` → «Magia de Pacto» (`glossario.json:1151`) e `spell slot` → «espaço de magia».
**Por que polimento:** léxico; 1 string; dados/números intactos.
**Correção mínima:** «espaço de magia de Magia de Pacto» → «espaço de Magia de Pacto» (ou «espaço de magia de Pacto»).

### REV42-09 · Polimento · dono: conteúdo (fase 8) + glossário
**O que falta:** `subclasses/thief` `features[2].description` (`catalog.pt-BR.json:6882`): «**Ataque Furtivo** (Custo: 1d6).» para «Stealth Attack (Cost: 1d6)» (opção do Golpe Astuto). «Ataque Furtivo» é o rótulo habitual de *Sneak Attack* na mesa BR e o EN aqui é *Stealth Attack* (outro nome; `Sneak Attack` 0× no snapshot, `Stealth Attack` 1×; `Stealth` no glossário é «Furtividade»). Sem colisão dentro do catálogo (o snapshot não tem `Sneak Attack`), mas dois termos EN distintos convergem no mesmo PT.
**Por que polimento:** léxico; números intactos (`1d6`).
**Correção mínima:** «Ataque Furtivo» → «Ataque da Furtividade» (ou «Ataque sorrateiro») — ou registrar em `regras.fase8` a decisão de manter «Ataque Furtivo» para *Stealth Attack*.

| Achado | Severidade | Arquivo:linha | Correção mínima | Dono |
|---|---|---|---|---|
| REV42-01 e2e «item sem tradução (Fighter)» — 12 passed · 2 failed | Atrito | `e2e\tests\18-pt2-traducao.spec.mjs:117-167` (`:125`) | cenário sintético ou remover e assertar 1.326/1.326 | e2e |
| REV42-07 `textoSrd`: `subclasses` sem features EN (70/82), `subspecies` statblock falso, `classes`/`backgrounds` JSON | Atrito (pré-existente) | `app\web\src\screens\Biblioteca.jsx:76-136` (`:81`, `:127`) | ramos por tipo no `textoSrd` + teste web | web |
| REV42-06 `ids-fase8.md`: 80 chars EN rotulados como `descricaoPt`; `dados.js:35-105` × real `:34-104` | Polimento | `ids-fase8.md:26-37`, `:81-149`; `glossario.json:22` | rotular EN / alinhar linha | evidência |
| REV42-08 «espaço de magia de Magia de Pacto» (`fiend-patron`) | Polimento | `catalog.pt-BR.json:6825` | «espaço de Magia de Pacto» (1 string) | conteúdo 8 |
| REV42-09 «Ataque Furtivo» para *Stealth Attack* (`thief`) | Polimento | `catalog.pt-BR.json:6882` | 1 string ou registrar em `regras.fase8` | conteúdo 8 |

---

## 3 · Checklist

| Item | Estado | Evidência |
|---|---|---|
| `srd-5.2.1.json` intocado | ☑ | sha256 próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 B = `manifest.json`; `git show --name-only 8c2bded` não o inclui; `--check` → «snapshot 20cab21f9836… intacto» |
| Overlay só aditivo em `8c2bded` | ☑ | numstat **533/0**; as **1.206** entradas anteriores `deep-equal` ao pai `c2ade32` e na mesma ordem; 120 novas no fim, em ordem de `index` (`classes/barbarian :6720` … `traits/wood-elf-speed-increase :7249`); 1.206 → **1.326**; 973.194 B; 7.254 linhas; LF (0 CR); sha `9290abd2…` = `manifest.pt-BR.json:5` |
| **120/120** (12/12/24/4/68) | ☑ | script próprio: overlay `classes/` 12, `subclasses/` 12, `subspecies/` 24, `backgrounds/` 4, `traits/` 68; união = os 120 ids que faltavam; diferença simétrica com o snapshot **vazia**; 0 faltando, 0 sobrando |
| **0 sem PT** (fechamento 1.326/1.326) | ☑ | 1.326/1.326 entradas com ao menos `nomePt`/`descricaoPt`/`campos` (0 vazias/placeholder); 14/14 categorias; formas das 120: `{nomePt}` 40 (classes 12 + subspecies 24 + backgrounds 4), `{nomePt, descricaoPt}` 67, `{descricaoPt}` 1 (`traits/lineage-spell-fire-bolt`), `{nomePt, descricaoPt, campos}` 12 (subclasses) |
| Chaves permitidas | ☑ | só `nomePt` (119), `descricaoPt` (80), `campos` (12); `campos` só `summary` (12) e `features[N].description` (58) — 0 chave mecânica; validador aceita 1.326/1.326 |
| Forma de cada categoria preservada | ☑ | `classes`/`subspecies`/`backgrounds`: só `nomePt` (snapshot sem `description`/`desc`; conferido por varredura); `subclasses`: `descricaoPt` (12 = `description`) + `campos.summary` 12 + `campos.features[i].description` **58** = 82 campos (features por índice; `features` 58 itens no snapshot); `traits`: `descricaoPt` 68 = `description` |
| Glossário coerente | ☑ | `termos` 191 → **213** (+22; os 191 anteriores `deep-equal`; bloco novo `:1091-1222` `Rage`…`Damage Resistance`); **22/22** `ocorrenciasSnapshot` pelo método `prosa` (exclusão só `index/url/name/type`, `\b`, caixa insensível) e **22/22** contagens das `notas` no recorte (150 campos); `regras.fase8` (`:22`), `ocorrencias.aplicaSe`/`card` (`:1244`, `:1246`); `regras.fase7b` só mudou a vírgula; `termosProibidosNoPt`/`siglas`/`naoTraduzir`/`propriedadesDeArma`/`maestriasDeArma` intactos; termos aplicados no texto: Fúria 8=8, Ataque Imprudente 1, Inspiração de Bardo 5, Canalizar Divindade 3, Forma Selvagem 2, Rajada de Golpes 1, Passo do Vento 2, Artes Marciais 1, Pontos de Foco 1, Pontos de Feitiçaria 1, Magia de Pacto 1, Aura de Proteção 3, Golpe Astuto 1, Inspiração Heroica 2, Estilo de Luta 1, Druídico 1, talento de Origem 1, Sentido Sísmico 2, Arma de sopro 7, Ancestralidade dracônica 5, Magias do Círculo 6, Resistência a dano 1 |
| Números/dados/negritos iguais ao EN | ☑ | script próprio 150/150: dígitos multiconjunto **150/150**; sequência de dígitos 150/150 (só `fiend-patron` f0 reordena por sintaxe — conteúdo igual); linhas **322 = 322**; `**`/`*`/`|`/`#`/`–`/`—`/`−` 0 delta; indentação de continuação **0 divergência** (inclui ` Push.` 1 espaço); `Nature’s Ward` (U+2019) no título e `Nature's Ward` no corpo preservados; 0 resíduo EN; 0 termo proibido; canônicos `Fireball` 2, `Fire Bolt` 3, `Cure Wounds` 1, `Geas` 1; 0 nome EN de magia fora de canônicas/`geas`; referências a magias 100 % no `nomePt` do overlay (Marca do Caçador, Castigo Divino, Convocar Dragão…); 0 grupo de EN idêntico com PT divergente; 0 PT igual para EN diferente |
| `i18n-lint` cobre e passa | ☑ | `node scripts\i18n-lint.mjs` → `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Validador estrito | ☑ | `node scripts\catalog-ptbr.mjs --check` → `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** (confere manifesto/sha/bytes) |
| Manifest/sha LF | ☑ | `manifest.pt-BR.json` 328 B, 10 linhas, sha `6bcc5cf57521fc5a…`, `entries 1326`, `bytes 973194`, `sha256 9290abd2…`, `sourceSnapshotSha256 20cab21f…`; 0 CR nos 3 arquivos; terminam em LF; glossário `e392e39a…` (103.999 B, 1.417 linhas); canônicos `da887e48…` e `catalog\manifest.json` `10ab89cc…` intocados |
| Contagem / testes | ☑ (com REV42-01 no e2e) | servidor **35/35 arquivos · 334/334** (baseline 333; +1 teste PT-21, `catalog-i18n.test.js:313-367`: contrato das 5 categorias + 4 buscas); web **32/32 · 391/391**; diff dos testes: asserts de estado 1206 → **1326** (`catalog-i18n.test.js:132`, `:150-154`, `:167-171`; `i18n-lint.test.js:115`, `:241`, `:292`) — **0 assert removido/afrouxado**; e2e spec 18 **12 passed · 2 failed** (REV42-01, `:125`) |
| **Amostra auditada** | ☑ | **150/150 campos EN×PT (100 % do recorte; 40.201 chars EN → 44.018 PT; 322 = 322 linhas)**: 12/12 subclasses (`description` + `summary` + **58/58** `features[i].description`) e **68/68** `traits`, lidos integralmente; + auditoria automática dos 150 e reconferência dos números da evidência (150 campos; 40.201→44.018; razão 1,095; subclasses 24.931→27.300; traits 15.270→16.718; 119/120 `nomePt`). Resultado: 0 erro de sentido, dado ou número; 2 polimentos de léxico (REV42-08/09) |
| **Fechamento do catálogo** | ☑ | **1.326/1.326** registros no overlay = 1.326 do snapshot (14 categorias; diferença simétrica vazia; 0 sem PT); único caso sem `nomePt` é `traits/lineage-spell-fire-bolt` (canônico `Fire Bolt`, sem `nomePtAprovado` — correto) |
| **Busca/UI nas 5 categorias** | ◐ (REV42-07) | tipos: `/api/catalog/types` = 14 com rótulos (`Classes`, `Subclasses`, `Subespécies`, `Antecedentes`, `Traços`) — as 5 aparecem na lista/filtro da Biblioteca; busca: `/api/catalog/search` indexa os 1.326; probe real: «guerreiro» → `classes/fighter` 1.º, «bárbaro» → `classes/barbarian` + `subclasses/path-of-the-berserker`, «fúria» → `subclasses/path-of-the-berserker` 2.º, «conhecimento da pedra» → `traits/stonecunning` 1.º, «evocador»/«campeão»/«caçador»/«ladrão»/«transe»/«furtivo» → 1.º, «drow» → `subspecies/elven-lineage-drow` 1.º, «criminoso» → `backgrounds/criminal` 1.º; ficha: rota genérica `/c/:id/biblioteca/catalogo/:tipo/:slug` (`router.js:20`; `App.jsx:97`) atende os 5 tipos (probe `getCatalogEntry`); **as 5 têm tela de detalhe**; dívida: `textoSrd` (REV42-07) |

---

## 4 · Testes e medições — rodados de verdade

| Suíte / comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| `cd app\server && npm test` | **35/35 arquivos · 334/334 testes** (17,9 s) — baseline 333 + 1 teste novo |
| `cd app\web && npm test` | **32/32 arquivos · 391/391 testes** (19,4 s) — inalterado |
| `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **12 passed · 2 failed** (2,1 min) — as 2 falhas são o teste `:117` (desktop + mobile) já no `:125` (`/^Fighter$/` × «Fighter (Guerreiro)») → REV42-01 |
| `git show --numstat 8c2bded` | overlay **533/0** · glossário **136/3** · manifesto **3/3** · `catalog-i18n.test.js` 70/4 · `i18n-lint.test.js` 5/5 · evidência 112/0 + pirâmide (9+9+34+116+149+75) — 12 arquivos; 0 em `src`/`scripts`/`web`/`e2e` |
| Script próprio (diff/paridade/glossário/ids) | 1.206 `deep-equal` + 120 novas; 150/150 dígitos/linhas/indentação/marcadores; 0 divergência de template; 0 resíduo EN; 22/22 glossário (`prosa` + recorte); 0 divergência em `ids-fase8.md` (120 ids, nomes, `nomePt`) |
| Probe `node` (`catalog.js` real) | `getCatalogEntry` de `classes/fighter`, `subclasses/life-domain`, `subspecies/elven-lineage-drow`, `backgrounds/sage`, `traits/stonecunning`, `traits/lineage-spell-fire-bolt` (os 6 conforme a evidência); 20 buscas PT (ver checklist) |
| Probe `textoSrd` real (`Biblioteca.jsx:62-136`, snapshot real) | `subclasses/champion` 308c (só `description`; faltam 58 features + summary); `subspecies/draconic-ancestor-black` 106c (ramo monstro: «AC — · HP — · Speed —»); `classes/fighter` 10.382c (JSON); `backgrounds/sage` 3.179c (JSON); `traits/brave` 86c (ok) → REV42-07 |
| Hashes (blob LF) | overlay `9290abd2…` (973.194 B, 7.254 linhas, 1.326) · glossário `e392e39a…` (103.999 B, 1.417 linhas, 213 termos) · manifesto `6bcc5cf5…` (328 B) · snapshot `20cab21f…` (intocado) · canônicos `da887e48…` · `catalog\manifest.json` `10ab89cc…` — 0 CR |

---

## 5 · O que não verifiquei e observações

- **Não rodei a suíte e2e inteira** (só a spec 18, como o PT-21) nem abri navegador: a UI foi conferida por leitura de `Biblioteca.jsx`/`router.js`, pelos testes web e pelo probe com a função real `textoSrd`. `web\` do original não lido. Licença/créditos não mudaram (fora do diff).
- **Não refiz a auditoria das 1.206 entradas anteriores**: elas estão `deep-equal` ao pai `c2ade32` (verificado); valem as revisões das fases 1–7b.
- **Busca — desempate de homônimos PT (observação para o dono):** com os `nomePt` novos, três buscas PT exatas empatam com monstros já existentes e, por `TYPE_ORDER`, o monstro vem antes: «mago» → `monsters/mage` 1.º, `classes/wizard` 2.º; «druida» → `monsters/druid` 1.º, `classes/druid` 2.º; «acólito» → `monsters/priest-acolyte` 1.º, `backgrounds/acolyte` 2.º. Não é regressão (antes a classe ficava abaixo) e o filtro por tipo resolve; se quiserem a classe na frente, é decisão de ranking (`scoreEntry`/`TYPE_ORDER`, `catalog.js:303-330`).
- **`regras.fase8` (6) (`glossario.json:22`) — precisão:** cita `Mindless Rage` como exemplo de `features[].name` que «fica EN no corpo» — `Mindless Rage` não é citado em nenhum corpo; o caso real é `Nature's Ward` (`circle-of-the-land` f4). Os nomes de **opção inline** (ex.: `Defy Death.`, `Colossus Slayer.`→«Abatedor de Colosso.», `Addle.`→«Confundir.») foram traduzidos — é texto de `description`, não `features[].name`; coerente com a regra, mas a regra poderia dizer isso explicitamente.
- **`traits/wood-elf-speed-increase` (`catalog.pt-BR.json:7250`)**: `nomePt` «Elfo da floresta: Aumento de deslocamento» (minúscula, caixa de frase, como `magic-items/cloak-of-displacement` «Manto de deslocamento») × «Deslocamento» maiúsculo no corpo — sem ação.
- **`traits/gnomish-lineage` (`:7100`, `:7108`)**: «efeito de acender-apagar fogo» para `ignite-extinguish effect` (o EN traz o hyphen, sem «fogo»); leitura legível, o efeito da magia em PT é «Brincar com fogo. Você acende ou apaga instantaneamente…» — sem ação.
- **`traits/lineage-spell-fire-bolt` sem `nomePt`** é o único caso: correto (`Fire Bolt` é canônico sem `nomePtAprovado`; lint reprovaria `nome_canonico_sem_aprovacao`).
- **`traits/versatile`**: `(veja "Talentos")` = rótulo `Talentos` de `/api/catalog/types` para `feats`; `Habilidoso` = `nomePt` de `feats/skilled` — coerente.
- **e2e, comentário datado:** `18-pt2-traducao.spec.mjs:93-116` descreve o estado «1.206 entradas / `classes/fighter` fora de qualquer fase» — atualizar junto com o cenário (REV42-01).
- **Fora do escopo (inalterado):** `README.md:3`/`:229`/`:261` e `proposta.md:3` (REV42-03); prosa `classes`/`backgrounds` sem path (REV42-02).

---

## 6 · HEAD, números e commit

- **HEAD:** `8c2bded2629f6a0370fcd5e005419d2cbafb54c6` — «feat(catalog): traducao pt-BR das classes, subclasses, subspecies, backgrounds e traits (120)» (pai `c2ade32c…`); `git status --short` vazio no início e no fim.
- **Números:** **120/120** (12/12/24/4/68) · **1.326/1.326** entradas no overlay (14 categorias; 0 sem PT) · 150 campos de prosa (40.201 EN → 44.018 PT; razão 1,095; 322=322 linhas) · `nomePt` 119/120 · glossário 213 termos (+22; 22/22 `prosa`; 22/22 notas) · lint **1326/1326** (exit 0) · validador **1326/1326** (exit 0) · servidor **35/35 · 334/334** · web **32/32 · 391/391** · e2e spec 18 **12/14** (REV42-01) · overlay `9290abd2…` (973.194 B, 7.254 linhas) · glossário `e392e39a…` (103.999 B, 1.417 linhas) · manifesto `6bcc5cf5…` (328 B) · snapshot `20cab21f…` intacto · paridade EN×PT 150/150 **0 issue** (1 reordenação de sintaxe conferida) · **Veredito AJUSTES: 0 B · 2 A · 3 P**.
- **Commit desta verificação:** `docs(review): revisao da fase 8 (traducao PT-BR completa — 1326)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`), só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase8.md`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §2 números por categoria (:22-39); §3 fases 5/5d (:59, :64); §4 overlay/validador (:68-122); §5 glossário (:125-157); §6.3 lint (:165-168)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7c.md
 -> PT-20 (padrão de revisão de fase; REV41-01…08); revisao-fase7d.md (verificação curta FIX-PT-J)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt21-fase8.md
 -> PT-21: escopo (:9-23), arquivos (:25-36), decisões (:38-49), validação (:51-64), findings (:66-72), números (:74-80)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt21-fase8\00-index.md
 -> índice da pirâmide (abertos REV42-01…05 em :9)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md
 -> 120 ids; chars EN rotulados como `descricaoPt` (:26-37, :81-149) — REV42-06
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt21-fase8\03-dossiers\validacao.md
 -> saídas reais (:7-15), suítes (:19-29), probe (:33-54), auditoria (:56-63), hashes (:65-75)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> bloco novo :6720-7253 (classes/barbarian :6720 · classes/wizard :6753 · subclasses/champion :6756 · warrior-of-the-open-hand :6887 · subspecies :6898 · backgrounds/acolyte :6970 · traits/adrenaline-rush :6982 · traits/wood-elf-speed-increase :7249-7252) · fiend-patron features[4] :6825 (REV42-08) · thief features[2] :6882 (REV42-09) · gnomish-lineage :7100/:7108 · wood-elf nomePt :7250
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regras.fase8 :22 · termos novos :1091-1222 (Rage :1091 … Damage Resistance :1217) · ocorrencias :1234-1246 (aplicaSe :1244, card :1246)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5 sha 9290abd2… · :6 bytes 973194 · :7 entries 1326 · :9 snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> :30 OVERLAY_ENTRY_KEYS · :40-56 lista fechada de paths · :118-143 validateCampos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :235-241 listCatalogTypes · :310-327 scoreEntry/SCORE · :348-383 catalogEntrySummary · :386-461 searchCatalog · :463-475 getCatalogEntry
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\catalog.route.js
 -> :43-65 search · :67-73 types · :75-101 entries/:type/:index (entry.i18n + entry.record)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\rulesets\dnd5e-2024\catalog-data.js
 -> :17-102 CATALOG_TYPES (14 tipos e rótulos: Classes, Subclasses, Subespécies, Antecedentes, Traços)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :62-136 valCa/valDesloc/textoSrd (REV42-07: :81 ramo monstro, :126 push(record.description)) · :197-215 blocosPt · :253-330 Catalogo · :370-470 RegistroCatalogo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\router.js
 -> :20 rota da ficha `/c/:id/biblioteca/catalogo/:tipo/:slug`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\App.jsx
 -> :97 RegistroCatalogo (tipo/slug genéricos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :93-116 comentário datado · :117-167 cenário «item sem tradução (Fighter)» (falha :125) — REV42-01
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :132 REAL_ENTRIES 1326 · :150-154 grupos · :167-171 prefixos · :313-367 teste PT-21
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :112/:115 1326 · :241 CLI 1326/1326 · :289-292 REV40-02
```
