# FIX-PT-D · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Glossário fixo versionado; decisão nova = entrada nova no glossário | `proposta.md:127` (§5.1), `:204`; `glossario.json:13` (`regras.consistencia`) | `app\server\catalog\pt-BR\glossario.json` (`termos` 60, `termosProibidosNoPt` `:324`, `naoTraduzir` `:330`) |
| REV21-02: `ocorrenciasSnapshot` de 5 termos novos só fechava contando chaves JSON | `revisao-fase2.md:29-38` (tabela `:75`) | `glossario.json:226` 94→83, `:231` 85→5, `:236` 32→13, `:241` 257→17, `:301` 137→129; método novo `:334-348` (`ocorrencias.metodo = "prosa"`, `camposExcluidos: [index,url,name,type]`, `caixa: insensível`, `limiteDePalavra: true`) |
| Contagem na prosa = valores string do snapshot sem os campos `index`/`url`/`name`/`type`, sem caixa, com limite de palavra | `evidencia\pos-fase-b\fixpt-d.md` §2 | `app\server\catalog\srd-5.2.1.json`: 210 chaves `senses.darkvision`, 80 `senses.blindsight`, 16 `senses.truesight`, 11 `area_of_effect.type: "emanation"`, 8 `classes[].spellcasting.info[].name`, 3 `index`/`url`/`name` do talento `Truesight`, 30 `index`/`url`/`name` de `darkvision` (script de §2 → 36/36) |
| Termos da fase 2 = `termos[24..59]` (36 novos do PT-5); fase 1 = `termos[0..23]` | `revisao-fase2.md:57` («termos 24 → 60») | `git show 30fd786:app/server/catalog/pt-BR/glossario.json` (24) × HEAD (60); `git diff` do card: 0 linha alterada nos 24 antigos |
| REV21-03: `find-steed` mantém `MOD` e usa `RES`/`BP`/`XP`/`ND` sem entrada no glossário | `revisao-fase2.md:40-44` (tabela `:76`) | `catalog.pt-BR.json:570` (`entries["spells/find-steed"].campos.higher_level`): `| Atributo | Valor | MOD | RES |` e `ND Nenhum (XP 0; BP igual ao seu Bônus de Proficiência)` — **intocado** |
| EN de origem do bloco de estatísticas | — | `srd-5.2.1.json` → `categories.spells[find-steed].higher_level`: `| Ability | Score | MOD | SAVE |` e `CR None (XP 0; PB equals your Proficiency Bonus)` |
| Siglas registradas: `sigla`/`en`/`pt`/`onde` | `glossario.json:349-401` (`siglas.nota` + `itens` 8) | overlay PT: `CA` 8×, `CD` 14×, `PV` 1×, `MOD` 1×, `RES` 1×, `XP` 1×, `ND` 1×, `BP` 1× (as 5 novas só em `find-steed`) |
| Convenção existente para abreviações em `termos` | `proposta.md:135-137` | `glossario.json`: `"abreviacao": "CA"` / `"CD"` / `"PV"` em `armor class`, `difficulty class`, `hit points` |
| Evidência do PT-5 dizia «0 palavra inglesa … fora de CA/CD» | `evidencia\pos-fase-b\pt5-fase2.md:69` | corrigida para citar `glossario.json` → `siglas` (CA, CD, PV; MOD, RES, XP, ND, BP) |
| Glossário validado só como JSON com `termos` não vazio (nada quebra com as chaves novas) | — | `app\server\scripts\catalog-ptbr.mjs:60-64` (`glossario_invalid:termos`); `app\server\scripts\i18n-lint.mjs:231` (lê `glossario`); `app\server\test\catalog-i18n.test.js:164-182` (checa `locale`, `edition`, `termos` pontuais, `termosProibidosNoPt`, `regras.fonteDaTraducao`) |
| Snapshot e manifest do overlay inalterados | `proposta.md:70-72` | `srd-5.2.1.json` sha256 `20cab21f…`; `manifest.pt-BR.json` sha256 `cbf4490c…` (`sha256` `fac5ae12…`, `bytes` 137762, `entries` 198) |

## Convenções aplicadas
- Só texto de documentação/dados: 2 arquivos existentes editados (`glossario.json`, `pt5-fase2.md:69`) + evidência nova (`fixpt-d.md` e pirâmide).
- Chaves novas do glossário (`ocorrencias`, `siglas`) entram **no fim** do arquivo → linhas 1–334 ficam nas mesmas posições e as citações `:226/:231/:236/:241/:301` do PT-6 continuam válidas.
- Nenhum número/dado/negrito de `catalog.pt-BR.json` mudou (overlay intocado por sha256).

## Arquivos alterados neste card
| Arquivo | Mudança |
|---|---|
| `app\server\catalog\pt-BR\glossario.json` | 5 números (`:226,:231,:236,:241,:301`) + `ocorrencias` (`:334-348`) + `siglas` (`:349-401`); `73 insertions(+), 5 deletions(-)` |
| `evidencia\pos-fase-b\pt5-fase2.md` | 1 frase corrigida (`:69`), `1 insertion(+), 1 deletion(-)` |
| `evidencia\pos-fase-b\fixpt-d.md` | novo (evidência espelho) |
| `evidencia\pos-fase-b\fixpt-d\**` | novo (esta pirâmide: índice, resumo, mapa, 3 dossiês) |

## O que **não** mudou (verificado)
`app\server\catalog\pt-BR\catalog.pt-BR.json` (sha256 `fac5ae12…`), `manifest.pt-BR.json` (`cbf4490c…`), `nomes-canonicos-EN.json`, `srd-5.2.1.json` (`20cab21f…`), `app\server\src\**`, `app\server\test\**`, `app\server\scripts\**`, `app\web\**`, `app\e2e\**`.

SOURCES (NAVEGAÇÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-d.md
 -> evidência espelho (achados, método, script, saídas reais)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> termos (60), ocorrencias (:334-348), siglas (:349-401)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :570 find-steed (campos.higher_level)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> corpus da contagem (valores string) e EN de origem de find-steed
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2.md
 -> REV21-02 (:29-38) e REV21-03 (:40-44)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt5-fase2.md
 -> :69 frase corrigida
