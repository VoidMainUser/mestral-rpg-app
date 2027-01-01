# PT-7 · Resumo (1 tela)

**Fase 1b = restante da fase 1** (proposta.md:55, :223): **52/52** traduzidos — `skills` **18/18** (`nomePt` + `descricaoPt`), `weapon-masteries` **8/8** (`nomePt` + `descricaoPt`), `feats` **17/17** (`nomePt` + `descricaoPt`), `species` **9/9** (só `nomePt`: `species` não tem `description` no snapshot).

**Resultado**
- `catalog.pt-BR.json`: 198 → **250** entradas; 151.702 bytes; sha256 `0371f2fe…`; 0 remoção (`git diff --numstat` 199/0); `manifest.pt-BR.json` regenerado (`--write`, `entries:250`).
- `glossario.json`: +20 termos medidos na prosa + `regras.fase1b`; `termos` = **80** (60 → 80).
- Testes: 3 asserts de estado atualizados (198 → 250 e contagem por grupo: `catalog-i18n.test.js:132-144`; `i18n-lint.test.js:62-65` e `:191`). Nenhum invariante/assert de comportamento afrouxado.
- Snapshot/código/UI/scripts intocados; overlay lido em runtime (`catalog.js:427`).

**Validação real (app/server, 2027-01-01)**
- `node scripts/catalog-ptbr.mjs --check` → `overlay valido: 250 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts/i18n-lint.mjs` → `invariantes ok: 250/250 … 0 termo proibido`
- `npm test` → **33 arquivos · 265/265**

**Drift / achados**
- `README.md:3`/`:261` e `proposta.md:3` ainda dizem «198 entradas» e «52 só EN» → **drift registrado, não corrigido** (fora do DESTINO).
- `species` sem `descricaoPt`: a prosa de traços/subespécies está nas categorias `traits` (68) e `subspecies` (24) — fase 5.
- `srd.js` mantém rótulos EN de `MASTERIES`; o overlay traz `nomePt` PT (fonte de verdade dupla — registrado no glossário `regras.fase1b`).

**Decisões que precisam do dono:** `nomePt` inventivo das 8 maestrias e dos 17 talentos (trocável por 1 string); «Dádiva de …» para `Boon of …`; `orc`/`tiefling` com `nomePt` igual à grafia EN.
