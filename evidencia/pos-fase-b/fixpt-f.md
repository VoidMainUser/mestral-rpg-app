# FIX-PT-F · Ajustes do PT-12 — fase 4 (`monsters` CR ≤ 5): REV34-01…08

**Card:** FIX-PT-F (`t_c96eb74a`) · **Data:** 2027-01-01 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase4.md` (PT-12, commit `263da27` — **AJUSTES: 0 B · 1 A · 7 P**, `REV34-01…08`).
**Escopo:** 6 dos 8 achados corrigidos aqui (**REV34-02…06 e REV34-08**): prosa do overlay `catalog.pt-BR.json`, `glossario.json` (notas + `regras.fase4` + `ocorrencias.card`), `manifest.pt-BR.json` regenerado (`--write`) e `evidencia\pos-fase-b\pt11-fase4.md`. **REV34-01 e REV34-07 são de código web** (`app\web\src\screens\Biblioteca.jsx`) — fora do DESTINO deste card (não toquei em código): ficam para um card de UI (ver §4).
**Regras cumpridas:** origem (snapshot) **somente leitura** (`web\` do original não lido); `app\web\**`, `app\server\src\**`, `app\server\scripts\**`, `app\server\test\**` intocados; sem `kanban_create`; commit local, sem push.

## 1 · Placar REV34 → corrigido → como verificar

| Achado | Sev. | Dono no PT-12 | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|---|
| REV34-01 ficha: «Ver original em inglês» sem `special_abilities` | Atrito | web | **ABERTO — fora de escopo (código `app\web`)** | `app\web\src\screens\Biblioteca.jsx:76-101` (`:96`), `:83` | não mexido; ver §4 |
| REV34-02 «Salto Longo» × glossário; «corrida de impulso»; caixa de «Salto em Distância» | P | conteúdo | **CORRIGIDO** (3 strings) | `catalog.pt-BR.json:3224`, `:2534`, `:2882` | §2.1 |
| REV34-03 tipos de criatura em minúscula como substantivo | P | conteúdo | **CORRIGIDO** (4 strings) | `:2353`, `:2364`, `:2365`, `:2990` | §2.2 |
| REV34-04 apóstrofo `’` × `'` em «d’água» | P | conteúdo | **CORRIGIDO** (4 strings; total do overlay em `’` = 0) | `:3081`, `:3286`, `:3287`, `:3377` | §2.3 |
| REV34-05 fórmulas PT diferentes para EN idêntico (4 pares) | P | conteúdo | **CORRIGIDO** (8 strings: 6 do achado + 2 da mesma família) | `:1981`, `:2618`, `:2626`, `:3058`, `:2983`, `:2241`, `:2808`, `:2817` (+ `:2231`) | §2.4 |
| REV34-06 3 notas do glossário «em 773 campos» com contagem de outra ordem; evidência «44 monstros» | P | glossário/evidência | **CORRIGIDO** (3 notas recontadas + «44»→«54») | `glossario.json:543`, `:597`, `:639`; `pt11-fase4.md:12` | §2.5 |
| REV34-07 rótulo PT de `special_abilities` = «Ações especiais» | P | web | **ABERTO — fora de escopo (código `app\web`)** | `Biblioteca.jsx:171` (`:194`) | não mexido; ver §4 |
| REV34-08 18 auto-homônimos sem registro em `regras.fase4` | P | conteúdo/glossário | **CORRIGIDO** (registrado; `nomePt` mantido nos 18) | `glossario.json:17` (`regras.fase4` (11)); ex.: `catalog.pt-BR.json:1831` (Ankheg), `:3479` (Troll), `:3800` (Xorn) | §2.6 |

**Números:** **6 de 8 aplicados** (REV34-02…06 + 08); **2 fora de escopo** (REV34-01, REV34-07 — código `app\web`, §4). Overlay: `git diff --numstat` = **20/20 linhas** (20 strings, só prosa PT; 0 número/dado/chave/estrutura). Glossário 7/7. Manifest 2/2. `pt11-fase4.md` 1/1.

## 2 · O que mudou (antes → depois)

### 2.1 · REV34-02 — salto (3 strings)

| `arquivo:linha` | antes | depois | resto |
|---|---|---|---|
| `catalog.pt-BR.json:3224` (`monsters/saber-toothed-tiger` `special_abilities[0].desc`) | «…o tigre pode fazer um **Salto Longo** de até 25 pés.» | «…o tigre pode fazer um **salto em distância** de até 25 pés.» | `10 pés`, `25 pés` intactos |
| `:2882` (`monsters/lion` `special_abilities[1].desc`) | «…o leão pode fazer um **Salto em Distância** de até 25 pés.» | «…o leão pode fazer um **salto em distância** de até 25 pés.» | idem |
| `:2534` (`monsters/giant-toad` `special_abilities[1].desc`) | «…com ou sem **corrida de impulso**.» | «…com ou sem **corrida preparatória**.» | `20 pés`, `10 pés` intactos |

Decisão (caixa): o termo do glossário é `Long Jump → salto em distância` (minúsculo, `glossario.json:648-651`) e 3 dos 5 campos do grupo já usavam minúscula (frog/giant-frog/giant-toad) → **minúscula em todos**; `lion:2882` e `saber-toothed-tiger:3224` alinhados.
Decisão (running start): `running start` agora tem **corrida preparatória** (frog `:2328`, giant-frog `:2449`, giant-toad `:2534`). **Mantido «corrida inicial»** em `lion:2882` e `saber-toothed-tiger:3224` porque o EN é outra construção («With a 10-foot running start») e o PT-12 não marcou esses 2 campos — registrado como observação (§5).
Efeito no glossário (coerência do exemplo citado): a nota de `Long Jump` (`glossario.json:651`) passou a «faz um **salto em distância** de até 25 pés» e a de `High Jump` (`:657`) a «faz um **salto em altura** de até 10 pés» (exemplo ilustrativo, antes capitalizado).

### 2.2 · REV34-03 — tipos de criatura com maiúscula como substantivo (4 strings; regra `regras.fase4` (6), `glossario.json:17`)

| `arquivo:linha` | antes | depois |
|---|---|---|
| `:2353` (`monsters/ghast` `actions[1].desc`) | «Se o alvo for uma criatura que não seja **morto-vivo**, …» | «… que não seja **Morto-vivo**, …» |
| `:2364` (`monsters/ghost` `actions[3].desc`) | «…que pode ver o fantasma e não é um **morto-vivo**.» | «… e não é um **Morto-vivo**.» |
| `:2365` (`monsters/ghost` `actions[4].desc`) | «…exceto os que visam especificamente **mortos-vivos**.» | «… **Mortos-vivos**.» |
| `:2990` (`monsters/night-hag` `bonus_actions[0].desc`) | «…se transforma em um **humanoide** Pequeno ou Médio…» | «…um **Humanoide** Pequeno ou Médio…» |

Varredura pós-fix dos 773 campos: `morto-vivo/mortos-vivos` em minúscula = **0**; `humanoide` em minúscula só resta em **uso adjetival** aceito pelo PT-12 (híbridos de licantropo: «híbrido de lobo e humanoide Grande», «forma humanoide verdadeira» — 8 monstros `were*`, 15 ocorrências) e «vozes humanoides» (`green-hag` `special_abilities[2].desc`, adjetivo). Nada mais a capitalizar.

### 2.3 · REV34-04 — apóstrofo reto (4 strings)

| `arquivo:linha` | antes | depois |
|---|---|---|
| `:3081` (`monsters/piranha` `special_abilities[0].desc`) | `debaixo d’água` (U+2019) | `debaixo d'água` (`'`) |
| `:3286` (`monsters/seahorse` `special_abilities[0].desc`) | idem | idem |
| `:3287` (`monsters/seahorse` `actions[0].desc`) | `Debaixo d’água, …` | `Debaixo d'água, …` |
| `:3377` (`monsters/steam-mephit` `actions[1].desc`) | `…Estar debaixo d’água não concede…` | `…Estar debaixo d'água não concede…` |

Convenção: `'` (como os 8 campos restantes do recorte e as fases 2/3 — `spells/alter-self :491`, `spells/water-breathing :959`, `equipment/component-pouch :1321`). Pós-fix: `’` no overlay = **0**. A anomalia de EN 262 × PT 4 deixa de existir (PT 0; o EN do snapshot não muda).

### 2.4 · REV34-05 — 1 fórmula PT por template EN (6 strings do achado + 2 da mesma família)

| EN (idêntico nos campos do grupo) | antes | depois | campos alterados |
|---|---|---|---|
| `(round down)` | «(arredonde para baixo)» (`black-pudding`) × «(arredondando para baixo)» (`ochre-jelly`, `animated-rug-of-smothering`) | **«(arredondando para baixo)»** nos 3 | `black-pudding` `:1981` |
| `takes the Disengage or Hide action.` | «**realiza** a ação…» (`goblin-boss`, `tiger`, `saber-toothed-tiger`) × «**usa** a ação…» (`goblin-minion`, `goblin-warrior`, `panther`) | **«realiza a ação de …»** nos 10 campos `takes the … action` do recorte | `goblin-minion` `:2618`, `goblin-warrior` `:2626`, `panther` `:3058` |
| `must finish a Long Rest` | «**concluir** um Descanso Longo» (`green-hag`, `sea-hag`) × «**completar** um Descanso Longo» (`night-hag`) | **«concluir um Descanso Longo»** nos 3 | `night-hag` `:2983` |
| `requiring no spell components` | «**sem exigir** componentes de magia» 9× × «**não exigindo** componentes de magia» 3× (`dust-mephit`, `ice-mephit`, `imp`) | **«sem exigir componentes de magia»** nos 12 | `dust-mephit` `:2241`, `ice-mephit` `:2808`, `imp` `:2817` (+ `dryad` `:2231`, `requiring no Material components` → «sem exigir componentes Materiais»: era a única das 8 da família sem «sem exigir» — 7 já usavam; 8/8 agora) |

Decisão (realiza × usa): escolhi **«realiza a ação de …»** por ser a maioria do recorte (7 de 10 campos `takes the … action` já usavam «realiza», incluindo `goblin-boss`, os dois tigres, `spy` (as três ações), `shadow` e os dois `vampire-*`) e alinhar os 3 goblins entre si (`goblin-boss/minion/warrior`). `spy`, `shadow`, `vampire-familiar` e `vampire-spawn` já usavam «realiza» — não tocados. `rust-monster` «usa a ação Antennae» (EN `uses Antennae`, não é o template) — mantido.
Verificação pós-fix: «arredondando para baixo» 3×, «arredonde para» 0; «usa a ação» só em `rust-monster` (fora do template); «completar um Descanso» 0; «não exigindo» 0; «sem exigir componentes» 20× (12 `spell components` + 8 `Material components`).

### 2.5 · REV34-06 — 3 notas do glossário recontadas + «44»→«54» na evidência

Método (o mesmo das outras 22 notas da fase 4 e do `ocorrencias.metodo = prosa`): ocorrências do **termo EN** (case-insensitive, `\b`) nos **773 campos de prosa** (`*.desc`) dos 251 monstros do recorte. Script próprio recontou os 25 termos novos: 22 batem; 3 não (`Cube`, `Swarm`, `Telepathy` — a contagem antiga incluía nomes de habilidades e `languages`):

| termo | `glossario.json` | antes | depois (recorte dos 773 campos) | o que sobrava de fora |
|---|---|---|---|---|
| `Cube` (`pt: Cubo`) | `:543` | 20 | **19** | 1 nome de habilidade «Ooze Cube» (`gelatinous-cube`, `special_abilities[].name`) |
| `Swarm` (`pt: Enxame`) | `:597` | 40 | **33** | 8 nomes de habilidade (`Swarm`, `Swarm of Grasping Hands` — swarm-of-*) |
| `Telepathy` (`pt: telepatia`) | `:639` | 9 | **1** | 8 campos `languages` («telepathy 120 ft.») + 1 nome «Shark Telepathy» (`sahuagin-warrior`) |

`ocorrenciasSnapshot` (79 / 58 / 30) **não mudam** (é a contagem do snapshot inteiro, correta). `ocorrencias.card` (`glossario.json:689`) passou a registrar «FIX-PT-F (notas da fase 4 recontadas em 773 campos de prosa)».
`evidencia\pos-fase-b\pt11-fase4.md:12`: «`bonus_actions[].desc` (57 campos em **44** monstros)» → «(57 campos em **54** monstros — corrigido no FIX-PT-F, REV34-06)». Conferido por script no snapshot: `bonus_actions[].desc` = **57 campos distribuídos em 54 monstros** do recorte (3 monstros têm 2 campos `bonus_actions`).

### 2.6 · REV34-08 — 18 auto-homônimos registrados em `regras.fase4` (11)

`glossario.json:17` (`regras.fase4`) ganhou o item **(11)**: os 18 monstros com `nomePt` idêntico ao `name` EN — **Ankheg, Berserker, Bulette, Chuul, Couatl, Doppelganger, Ettercap, Ettin, Grick, Magmin, Merrow, Otyugh, Piranha, Quasit, Roper, Troll, Worg, Xorn** — **mantêm o `nomePt`** (opção não destrutiva, igual à fase 3 — «Perfume» e «Robe» coincidem com o PT, `regras.fase3` (3)); o lint aceita porque nenhum deles está na lista canônica; a UI de busca mostra «Troll (Troll)» (`app\web\src\screens\Biblioteca.jsx:334`) — consequência aceita e agora documentada. Também entrou o item **(12)** com as harmonizações do FIX-PT-F (§2.1–2.4) — decisão registrada no glossário, como manda `regras.consistencia`.
Conferido por script: 18 auto-homônimos (lista acima), 0 outro `nomePt` coincidente com `name` EN; 245 `nomePt` + 6 sem nome (owlbear, wight, ghast, stirge, dretch, grimlock) inalterados.

## 3 · Validação (execução real, `app\server`, 2027-01-01 02:33–02:38 (-03:00))

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | regravou `manifest.pt-BR.json`: `entries: 683`, `bytes: 363766`, `sha256: 71279911d40a…`, `sourceSnapshotSha256: 20cab21f…` (1 warning esperado antes de reescrever, `overlay_manifest_bytes_mismatch`) |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 683 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 683/683 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (10,21 s) — igual ao baseline do PT-12 (35/323); 0 teste alterado |
| `sha256sum` | overlay `71279911d40aaf6da87f03f5436bab623e571c5855c41fc01b9a4231660e99c4` (363.766 B, 683 entradas, 3.819 linhas) = `manifest.pt-BR.json.sha256`; manifesto `7b2e5c2aad0952665c205a74a10f9188656699f0e19ffa04e80e8f594456caa7` (327 B); glossário `5e88ad243dfc4d80357a37725e11d8c8d0f8a2f1c82752d87a0b2bc4d6d2168b` (37.246 B, 854 linhas, 121 termos); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (**intocado**, 1.966.533 B) |
| `git diff --numstat` | `catalog.pt-BR.json` **20/20**, `glossario.json` **7/7**, `manifest.pt-BR.json` **2/2**, `evidencia\pos-fase-b\pt11-fase4.md` **1/1** (+ esta evidência) — zero alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` |
| Auditoria EN×PT pós-fix (script próprio, 773/773 campos) | dados (`\d+d\d+`) **773/773** iguais; números **773/773** iguais nas duas direções; `**` **773/773** 0=0; 0 campo igual ao EN; maior campo 982 chars; 251/251 ids, 773/773 campos, 0 chave nova |

Round-trip do JSON verificado antes/depois (`json.dumps(ensure_ascii=False, indent=2)` + CRLF — o arquivo usa CRLF): overlay e glossário regravados byte a byte no formato do arquivo; só as linhas alteradas aparecem no diff.

## 4 · Fora de escopo — código (`app\web`) → card de UI

**REV34-01 (atrito) e REV34-07 (polimento)** são de `app\web\src\screens\Biblioteca.jsx` — este card tinha DESTINO só no catálogo/evidência e a regra «não toque em código». **Não foram tocados**; o overlay/lint/testes não dependem deles (o catálogo está correto). O que o card de UI precisa fazer (do relatório PT-12):

- **REV34-01** — em `Biblioteca.jsx`, no ramo de statblock do `textoSrd` (`:76-101`), acrescentar `bloco('Special Abilities', record.special_abilities)` antes de `Actions` (`:96` só chama `bloco('Traits', record.traits)`, e `monsters` do SRD 5.2.1 não tem `traits`); ler atributos no formato 5.2.1 (`record.strength ?? record.abilities?.str`, `:83`); opcionalmente `senses`/`languages` e `spellcasting.spells`. Teste web: `monsters/troll` deve conter «Regeneration» no `details` EN.
- **REV34-07** — `ROTULO_BLOCO_PT.special_abilities` (`:171`): «Ações especiais» → «Habilidades especiais» (ou «Traços»); 1 string, 0 referência a «Ações especiais» em `app\web\test`/`app\e2e`.

Nenhum outro item do relatório toca código; `app\server\src` não foi necessário (0 achado lá).

## 5 · Observações / o que ficou aberto

- **`corrida inicial` (2×: `lion:2882`, `saber-toothed-tiger:3224`) mantido** — o PT-12 marcou só «corrida de impulso» (`:2534`); o EN ali é «With a 10-foot running start», construção diferente de «with or without a running start» (frog/giant-frog/giant-toad). `running start` fica com 2 renderizações («corrida preparatória» 3×; «corrida inicial» 2×); se o dono quiser 1 só, é trocar 2 strings.
- **`dryad` `:2231`** entrou junto com os 3 campos de `spell components` (`requiring no Material components` → «sem exigir componentes Materiais»): era a única das 8 ocorrências da família ainda com «não exigindo». Mesmo template, mesma mudança.
- **18 auto-homônimos** (REV34-08): escolhida a opção de **registrar** (não remover `nomePt`) — não mexe no overlay/hash e mantém a busca PT («troll», «xorn»…) funcionando. A UI continua mostrando «Troll (Troll)» na lista (`Biblioteca.jsx:334`); esconder o `(nomePt)` quando `nomePt === name` seria mudança de UI (fora de escopo; não foi pedida).
- **Notas de `Long Jump`/`High Jump`** (`glossario.json:651`, `:657`): o exemplo citado foi alinhado à minúscula (coerência com o overlay); contagens (5/3) inalteradas.
- **`ocorrenciasSnapshot` dos 25 termos da fase 4 não mudou** (recontagem do snapshot é do PT-11/FIX-PT-D; conferida de novo: 25/25 pelo método `prosa`).
- **Re-review `PT-12b`** (card filho `t_494f8a88`): o atrito `REV34-01` **continua aberto** por ser código `app\web` — sinalizado no comment do card para o orchestrator abrir o card de UI.
- Não rodei `e2e`/`web` (mudanças só de prosa PT no overlay; nenhum seletor/assert web depende desses textos); snapshot e `web\` do original só leitura.

## 6 · Commit

- `fix(catalog): ajustes da revisao PT-12 (fase 4 monstros)` — local, sem push (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `glossario.json`, `manifest.pt-BR.json`, `evidencia\pos-fase-b\pt11-fase4.md`, `evidencia\pos-fase-b\fixpt-f.md` (+ pirâmide `evidencia\pos-fase-b\fixpt-f\`).
