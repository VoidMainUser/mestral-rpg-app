# PT-9 · Resumo (1 tela)

**Fase 3 = armas e equipamento** (proposta.md:57): **182/182** registros de `equipment` no overlay — **182 `nomePt`** (51 armas/armaduras + 82 itens com prosa + 49 ferramentas/focos/munição) e **82 `descricaoPt`** (só os itens com `description` no snapshot; armas/armaduras não têm prosa).

**Resultado**
- `catalog.pt-BR.json`: 250 → **432** entradas; 185.730 bytes; sha256 `7fefcf09…`; 0 remoção (`git diff --numstat` 628/0); `manifest.pt-BR.json` regenerado (`--write`, `entries:432`).
- `glossario.json`: +16 termos medidos na prosa (`termos` 80 → **96**) + `regras.fase3` + `propriedadesDeArma` (9) + `maestriasDeArma` (8) + sigla `SP` + `ocorrencias.aplicaSe`.
- `nomes-canonicos-EN.json`: `nomePtAprovado: { "Shield": "Escudo" }` (o item `equipment/shield`; a magia `spells/shield` segue sem `nomePt`).
- Testes: 3 asserts de estado atualizados (250 → 432 + grupo/prefixo `equipment/`): `catalog-i18n.test.js:132,:141,:144`; `i18n-lint.test.js:62,:65,:191`. Nenhum invariante/assert de comportamento afrouxado.
- Snapshot/código/UI/scripts intocados; overlay lido em runtime (`catalog.js` `applyOverlayEntry`).

**Validação real (app/server, 2027-01-01)**
- `node scripts/catalog-ptbr.mjs --check` → `overlay valido: 432 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts/i18n-lint.mjs` → `invariantes ok: 432/432 … 0 termo proibido`
- `npm test` → **35 arquivos · 311/311**

**Drift / achados**
- `README.md:3`/`:261` e `proposta.md:3` ainda dizem «198 entradas» e «52 só EN» → **drift registrado, não corrigido** (fora do DESTINO).
- `equipment/lance` `notes` (`["Two-handed unless mounted"]`) é array; `catalog-i18n.js:124` só aceita `notes` string → **só EN** (lacuna do validador, registrada).
- Lint de nome canônico: a palavra `Shield` do EN precisou aparecer no PT («Escudo (Shield)») nos 3 textos do Símbolo Sagrado; `nomePtAprovado` liberou «Escudo» para o item.

**Decisões que precisam do dono:** nomes estilísticos (Talha, Caixa de pederneira, Estrepes, Viola de arco, Saltério…), grafia EN mantida em `Glaive`/`Dragonchess`/`Three-Dragon Ante`, «ação de Utilizar» para `Utilize action`, e o `nomePtAprovado` de `Shield`.
