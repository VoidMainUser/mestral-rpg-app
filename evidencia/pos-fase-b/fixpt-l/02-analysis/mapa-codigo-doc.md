# FIX-PT-L · mapa doc ↔ código/artefato (evidência dupla)

Convenção: `doc arquivo:linha` + «trecho» × `artefato arquivo:linha` + «trecho» (ou caminho JSON + saída de script). Base: HEAD de partida `f040863`; pós-fix = working tree do commit local deste card.

## 1 · REV43-01 — `proficiency_choices[].desc`: 13 registros / 15 caminhos

| Lado | Evidência |
|---|---|
| Doc corrigida | `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md:20` — «`| \`proficiency_choices[].desc\` | 12 classes + 1 background (\`soldier\`) = 13 | 15 | 1.153 | 1.227 |`» (antes: «11 classes + 4 backgrounds») |
| Snapshot (fonte) | `app\server\catalog\srd-5.2.1.json:1` (`categories.classes[*].proficiency_choices[*].desc` + `categories.backgrounds[*].proficiency_choices[*].desc`) — enumeração própria: **13 registros** (`classes/barbarian` 1, `bard` 2, `cleric` 1, `druid` 1, `fighter` 1, `monk` 2, `paladin` 1, `ranger` 1, `rogue` 1, `sorcerer` 1, `warlock` 1, `wizard` 1 = 12 classes / 14 caminhos; `backgrounds/soldier` 1 = 1 background / 1 caminho) → **15 caminhos**; `acolyte`, `criminal`, `sage` = 0 |
| Overlay (mesmo recorte) | `app\server\catalog\pt-BR\catalog.pt-BR.json:7129` (`"backgrounds/soldier"`) com `"proficiency_choices[0].desc"`; `classes/bard :6728` (`:6734` `proficiency_choices[0].desc`); `classes/monk` 2 caminhos; total 15 `campos` casando o template |
| Documentos que já tinham o número certo | `evidencia\pos-fase-b\fix-i18n-paths.md:26` — «`| \`proficiency_choices[].desc\` | classes+backgrounds | 13 | 15 | 1.153 (1.106 + 47) |`»; `glossario.json:23` (`regras.fase8b`) — «`proficiency_choices[].desc` 15/1.153 (classes 14 + background 1)»; `app\docs\fase-b\traducao-srd\revisao-fase8c.md:34` — «12 classes + 1 background (`soldier`) = 13 | 15 | 1.153 | 1.227» |
| Coerência interna da evidência | `pt23-prosa-classes-backgrounds.md:29` — «… + acolyte 1, criminal 1, sage 1, soldier 2 (= 5 backgrounds)» (soldier tem 2 campos: `equipment_options` + `proficiency_choices`) |
| Validador (define o template) | `app\server\src\catalog-i18n.js:69` (`export const OVERLAY_PROSE_DEEP_PATHS = Object.freeze([`), `:116-120` (`isOverlayProsePath` → `OVERLAY_PROSE_DEEP_PATHS.includes(prosePathTemplate(path))`), `:183-200` (`validateCampos`) |

## 2 · REV43-02 — concordância «recomendad*» nas 13 frases `are recommended`

| Lado | Evidência |
|---|---|
| String corrigida | `app\server\catalog\pt-BR\catalog.pt-BR.json:6736` (`classes/bard :6728` → `campos["spellcasting.info[0].desc[0]"]`) — antes «… Luzes Dançantes e Zombaria Cruel são **recomendadas**.» → depois «… são **recomendados**.» |
| EN (fonte) | `app\server\catalog\srd-5.2.1.json:1` — `categories.classes[index=bard].spellcasting.info[0].desc[0]` = `You know two cantrips of your choice from the Bard spell list. Dancing Lights and Vicious Mockery are recommended.` |
| Snapshot — total | 13 ocorrências de `are recommended` (8 classes: bard 2, cleric 2, druid 2, paladin 1, ranger 1, sorcerer 2, warlock 2, wizard 1) |
| PT pós-fix — frases de **truques** (6, «recomendados») | `:6736` (Bardo, fixada), `:6754` (Clérigo, «Orientação, Chama Sagrada e Taumaturgia são recomendados»), `:6772` (Druida), `:6850` (Feiticeiro), `:6867` (Bruxo, «Rajada Mística e Prestidigitação são recomendados»), `:6885` (Mago) |
| PT pós-fix — frases de **magias** (7, «recomendadas») | `:6740` (Bardo), `:6758` (Clérigo), `:6776` (Druida), `:6813` (Paladino), `:6828` (Patrulheiro), `:6853` (Feiticeiro), `:6871` (Bruxo) |
| Contagens (script próprio) | «são recomendadas» **7** · «são recomendados» **6** · «é recomendado.» 1 (`:7401` `traits/versatile` `descricaoPt`: «Habilidoso é recomendado.» — singular, fora do recorte) |
| Regra (glossário) | `app\server\catalog\pt-BR\glossario.json:23` (`regras.fase8b`, item **(12)**, 3.833 → 4.500 chars) — concordar com o substantivo regente: «truques» → «recomendados», «magias» → «recomendadas»; singular natural (`traits/versatile`); a frase do Bardo passou a «são recomendados» |
| Achado de origem | `app\docs\fase-b\traducao-srd\revisao-fase8c.md:63` (REV43-02) e `:65` (sugere a regra do substantivo regente; alternativa descartada: mudaria `:6754`, `:6867`, `:6813`, `:6828`) |
| Impacto zero em dados | string 119 → 119 chars; 0 dígito, 0 `*`/`**`/`|`/`#`/crase/`_`/`–`/`—`/`−` em EN e PT (script próprio); 18.713 chars PT dos 122 `campos` inalterados |
| Não asserida em teste | `grep -rn "recomendad" app/server/test` → 0 linhas (nenhum teste quebra; `npm test` 35/35 · 347/347) |

## 3 · Convenções aplicadas

- Concordância verbal com o substantivo regente, como o PT-23 fez nas 5 outras classes de truque (5/6 já estavam certas) — não a concordância com os nomes das magias citados.
- Regra de texto registrada no item (12) de `regras.fase8b`, no mesmo estilo dos itens (1)–(11) da fase 8b (guillemets «…», backticks para paths/ids, listas de classes entre parênteses).
- Evidência datada: `pt23-prosa-classes-backgrounds.md` só teve a célula errada corrigida; shas/medições antigas (do commit `3e4cb96`) ficam como estavam.
- Números derivados do disco: contagem de registros/caminhos recontada na edição e no fechamento (13/15; 6+7=13; 1326/1326; 347/347).

## 4 · Arquivos alterados (todos documentação/catálogo-pt; 0 código)

| Arquivo | `numstat` | Antes → depois |
|---|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | 1/1 | sha `8c168ef0…` → `045ddbfa…`; 998.488 B; 7.408 linhas; 1 string (`:6736`); 1.325/1.326 entradas `deep-equal` ao HEAD |
| `app\server\catalog\pt-BR\glossario.json` | 1/1 | sha `98073262…` → `30807f48…`; 113.296 → 114.001 B; 1.490 linhas; `regras.fase8b` 3.833 → 4.500 chars; 15 outros `regras.*`, `termos` 225 e resto `deep-equal` |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | 1/1 | sha `eb10ac93…` → `5edb3de4…`; 328 B; `sha256 8c168ef0…` → `045ddbfa…` (só `sha256` muda) |
| `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md` | 1/1 | 15.646 → 15.662 B; `:20` (12 classes + 1 background (`soldier`) = 13) |
| `app\docs\fase-b\traducao-srd\proposta.md` | 1/1 | 22.692 B; `:3` sha do overlay `8c168ef0…` → `045ddbfa…` |
| `evidencia\pos-fase-b\fixpt-l.md` + `fixpt-l\**` | novos | evidência + pirâmide (4 arquivos) |

**Zero** em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `catalog\manifest.json`, `nomes-canonicos-EN.json`, `web\` do original.

Ver: [índice](../00-index.md) · [resumo](../01-summary/resumo-docs.md) · [validação](../03-dossiers/validacao.md)
