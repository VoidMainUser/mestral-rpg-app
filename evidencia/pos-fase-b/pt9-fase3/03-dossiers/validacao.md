# PT-9 · Validação (execução real)

Diretório `app\server` · Windows · bash (MSYS) · 2027-01-01 01:05–01:15 (-03:00).

| Passo | Comando | Saída real |
|---|---|---|
| Regenerar manifesto | `node scripts/catalog-ptbr.mjs --write` | warn esperado `overlay_manifest_bytes_mismatch` (o manifesto é reescrito em seguida) + `manifest escrito: pt-BR\manifest.pt-BR.json (432 entradas, sha256 7fefcf09d6c3…)` |
| Validador do overlay | `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 432 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0; lista os 432 ids) |
| Lint i18n | `node scripts/i18n-lint.mjs` | `invariantes ok: 432/432 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| Suíte do servidor | `cd app\server && npm test` (Vitest) | **Test Files 35 passed (35) · Tests 311 passed (311)** (10,0 s) |
| Baseline antes do ajuste dos testes | `npm test` | 35 arquivos / 311 testes, **3 failed** — `catalog-i18n.test.js:132` (432 ≠ 250), `i18n-lint.test.js:65` (432 ≠ 250), `:191` (`invariantes ok: 432/432` ≠ `250/250`) |
| Hashes (`sha256sum`) | `catalog/srd-5.2.1.json` · `pt-BR/catalog.pt-BR.json` · `pt-BR/manifest.pt-BR.json` · `pt-BR/glossario.json` · `pt-BR/nomes-canonicos-EN.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 B, intocado) · `7fefcf09d6c324a2e94fb1a4f6cb6610aa87886513f3810a0539f0bec231d29f` (185.730 B, 432 entradas) · `fca800ee9768a4162ae54ea68bf6c5e57965a850daf0f8a9145dafccd614bfd4` (327 B; `sha256` interno = do overlay, `bytes` 185730, `entries` 432) · `b9835050954bc45b27347b575ceef88a102a0c12d82f279cb3fefc1f0bc9c46e` (25.829 B, 96 termos) · `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (766 B) |
| Diff do overlay | `git diff --numstat -- app/server/catalog/pt-BR/catalog.pt-BR.json` | `628 0` — só inserções (250 entradas antigas intactas; novas no fim) |
| Diff do glossário / testes | `git diff --numstat` | glossário `198 4` · `nomes-canonicos-EN.json` `3 1` · `manifest.pt-BR.json` `3 3` · `catalog-i18n.test.js` `6 5` · `i18n-lint.test.js` `3 3` |
| Contagem por grupo (overlay) | script Node sobre `catalog.pt-BR.json` | `conditions` 15 · `spells` 183 · `skills` 18 · `weapon-masteries` 8 · `feats` 17 · `species` 9 · `equipment` **182** = **432** |
| Estrutura das entradas de `equipment` | script Node | 182 com `{nomePt}` + 82 delas com `descricaoPt`; **0 `campos`**; chaves usadas: só `nomePt`, `descricaoPt` |
| Cobertura × snapshot | script Node | 182/182 ids de `categories.equipment`; 82/82 com `description` têm `descricaoPt`; 0 sobrando |
| Invariantes próprios (duas direções) | script Node | 82/82 prosas: dados (`\d+d\d+`) igual, números (`\d+`) igual, `**`, `\n`, `*`, espaço inicial por linha, ponto final, `;` `+` `/` `:` — **0 problema**; 0 termo proibido; 0 colisão de `nomePt` com o overlay anterior; 0 `nomePt` duplicado na fase |
| Contagem na prosa (glossário) | script Node (mesmo método do FIX-PT-D) | 16/16 termos da fase 3 batem; 36/36 da fase 2 e 20/20 da fase 1b continuam batendo |
| Varredura de EN residual | script Node | só falsos positivos de PT (`as`, `no`, `for` de «Força», `item`) + nomes canônicos `Shield` |
| Probe de runtime | `node` com `loadCatalog/getCatalogEntry/searchCatalog/catalogOverlayInfo` | overlay `loaded` 432; `equipment/battleaxe` → `{nomePt:'Machado de batalha'}`; `equipment/oil` → `nomePt` + `descricaoPt`; `equipment/shield` → `{nomePt:'Escudo'}`; `spells/shield` `i18n` sem `nomePt`; `spells/wish` sem `i18n`; registro do snapshot não mutado; buscas PT: `machado de batalha` (4, 1º `battleaxe`), `escudo` (4, 1º `shield`), `poção de cura` (2, 1º `potion-of-healing`), `esferas de metal` (2, 1º `ball-bearings`), `pergaminho de magia` (6; 1º/2º os dois pergaminhos), `shield` (todos: 1º `spells/shield` — nome EN vence) |
| E2E / web | `grep -rEn "equipment/\|battleaxe\|['\"]shield['\"]"` em `app/e2e/tests` e `app/web/{src,test}` | 0 id `equipment/` e 0 `battleaxe`; `'shield'` só como `kind` de armadura da **ficha** (`app/web/src/ficha/dados.js:71`, `app/web/test/ficha.test.js:71`), não no catálogo — nenhum spec/teste depende do recorte; suíte e2e e web **não executadas** (sem mudança de UI/código) |

## Ajuste dos testes (só estado; comportamento mantido)
- `app/server/test/catalog-i18n.test.js:119-120` (títulos), `:132` (`REAL_ENTRIES` 432), `:141` (asserção nova: `equipment/` 182), `:144` (prefixo `equipment/` no `every()`).
- `app/server/test/i18n-lint.test.js:62-65` (`checked` 432), `:191` (CLI `invariantes ok: 432/432`).
- Nenhum assert de comportamento removido/afrouxado: nome EN, `description` EN intacta, busca EN primeiro, alias PT, `fireball` com `i18n` sem `nomePt`, `wish` sem `i18n` seguem como estavam.
