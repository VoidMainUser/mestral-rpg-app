# PT-7 · Validação (execução real)

Diretório `app\server` · Windows · bash (MSYS) · 2027-01-01 00:25–00:30 (-03:00).

| Passo | Comando | Saída real |
|---|---|---|
| Regenerar manifesto | `node scripts/catalog-ptbr.mjs --write` | warn esperado `overlay_manifest_hash_mismatch` + `manifest escrito: pt-BR\manifest.pt-BR.json (250 entradas, sha256 0371f2fe418a…)` |
| Validador do overlay | `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 250 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0) |
| Lint i18n | `node scripts/i18n-lint.mjs` | `invariantes ok: 250/250 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| Suíte do servidor | `cd app\server && npm test` (Vitest 5.1.2) | **Test Files 33 passed (33) · Tests 265 passed (265)** |
| Baseline antes do ajuste dos testes | `npm test` | 33 arquivos / 265 testes, **3 failed** — `catalog-i18n.test.js:132` (250 ≠ 198), `i18n-lint.test.js:65` (250 ≠ 198), `:191` (`invariantes ok: 250/250` ≠ `198/198`) |
| Hashes (`sha256sum`) | `catalog/srd-5.2.1.json` · `pt-BR/catalog.pt-BR.json` · `pt-BR/manifest.pt-BR.json` · `pt-BR/glossario.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 B, intocado) · `0371f2fe418af0dc71abd14fd6c060c18579a9466275757764988ed0c637494b` (151.702 B, 250 entradas) · `a52b42aeaa914ad551e5901586171919bc892bfb39069ab5267e595183737ad1` (327 B; `sha256` interno = do overlay, `bytes` 151702, `entries` 250) · `25793cd419628c5826b4c0d53f17e590399e1e8ff091149f32661f2026d6fc5a` (18.012 B, 80 termos) |
| Diff do overlay | `git diff --numstat -- app/server/catalog/pt-BR/catalog.pt-BR.json` | `199 0` — só inserções (198 entradas antigas intactas) |
| Contagem por grupo (overlay) | script Python sobre `catalog.pt-BR.json` | `skills` 18 · `weapon-masteries` 8 · `feats` 17 · `species` 9 · `conditions` 15 · `spells` 183 = **250** |
| Estrutura das entradas | script Python | 43 com `{nomePt, descricaoPt}` + 9 `species` com `{nomePt}` apenas |
| Invariantes próprios (espelho) | script Python (dados `\d+d\d+`, números `\d+`, termos proibidos) | 0 violação nas 52 entradas |
| Contagem na prosa (glossário) | script de `fixpt-d.md` §2 | 20/20 termos da fase 1b batem; 36/36 da fase 2 continuam batendo |
| Paridade de forma | script Python | `feats`: mesmas contagens de `\n` e `**` que o EN (17/17); `skills`/`weapon-masteries`: 0/0 (igual ao EN) |
| Probe de runtime | `node -e` com `loadCatalog/getCatalogEntry/searchCatalog` | overlay `loaded` 250; `skills/stealth` → `nomePt:'Furtividade'` + `descricaoPt`; `weapon-masteries/topple` e `feats/boon-of-fate` com `i18n`; `species/halfling` → `nomePt:'Pequenino'`; busca `furtividade` → `skills/stealth`; busca `pequenino` → `species/halfling` |

## Ajuste dos testes (só estado; comportamento mantido)
- `app/server/test/catalog-i18n.test.js:119-120` (títulos), `:132` (`REAL_ENTRIES` 250), `:135-140` (contagens por grupo), `:143-144` (prefixos permitidos: os 6 grupos entregues).
- `app/server/test/i18n-lint.test.js:62-65` (`checked` 250), `:191` (CLI `invariantes ok: 250/250`).
- Nenhum assert de comportamento removido/afrouxado: nome EN, `description` EN intacta, busca EN primeiro, alias PT, `fireball` com `i18n` sem `nomePt`, `wish` sem `i18n` seguem como estavam.
