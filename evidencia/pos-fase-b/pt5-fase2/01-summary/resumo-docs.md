# PT-5 · Resumo (1 tela)

**Fase 2 = magias de nível 0–3** (proposta.md:56, :230): **183/183** traduzidas (27 nv 0, 57 nv 1, 57 nv 2, 42 nv 3), `nomePt` + `descricaoPt` + `campos.higher_level` (59 magias têm `higher_level`; 7 entradas sem `nomePt`: 5 canônicas EN + `shillelagh` + `hex`).

**Resultado**
- `catalog.pt-BR.json`: 15 → **198** entradas; 137.762 bytes; sha256 `fac5ae12…`; `manifest.pt-BR.json` regenerado (`--write`).
- `glossario.json`: +36 termos novos medidos no snapshot + `regras.fase2`; `termos` = 60.
- Testes: 4 asserts de estado atualizados (contagem 15 → 198 em `catalog-i18n.test.js:131` / `i18n-lint.test.js:65` e CLI `:191`; `fireball` com `i18n` em `catalog-i18n.test.js:188-200`, com `wish` nv 9 sem `i18n` como contraprova). Nenhum invariante afrouxado.
- Snapshots/código/UI intocados; overlay é lido dinamicamente (`catalog.js:427`, `Biblioteca.jsx:179-188`).

**Validação real (app/server, Node v22.22.3)**
- `node scripts/catalog-ptbr.mjs --check` → `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts/i18n-lint.mjs` → `invariantes ok: 198/198 … 0 termo proibido`
- `npm test` → **32 arquivos · 229/229** (9,02 s)

**Drift / achados**
- A «fase 1» da proposta tem 67 registros (proposta.md:55); o PT-3 fez 15 (condições). Os 52 restantes seguem «só EN» — registrado como pendência, não tocado.
- `Sync` de glossário/testes era necessário: os testes das fases 0/1 fixavam 15 entradas e `fireball` sem `i18n`.

**Decisões que precisam do dono:** nomes PT inventivos das magias fora da lista canônica (trocáveis por 1 string; ver dossiê de amostras).
