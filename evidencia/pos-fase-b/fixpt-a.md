# Evidência — FIX-PT-A · Ajustes do PT-4 no servidor/conteúdo — REV15-01, -02 (servidor), -03, -06, -07, -08

**Card:** FIX-PT-A (`t_9dc81e78`) · **Data:** 2026-12-31
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase1.md` (PT-4, `t_ba66c1e6`, commit `1a894ce`, HEAD revisado `c441e3f`) — 0 B / 4 A / 4 P.
**HEAD de partida:** `1a894ce` (`docs(review): revisao da fase 1 da traducao PT-BR`)
**DESTINO editado:** `app\server\test\catalog-i18n.test.js`, `app\server\test\catalog.test.js`, `app\server\test\i18n-lint.test.js` (novo), `app\server\scripts\i18n-lint.mjs` (novo), `app\server\src\catalog-license.js`, `app\server\src\rulesets\dnd5e-2024\srd.js`, `app\server\catalog\pt-BR\catalog.pt-BR.json`, `glossario.json`, `manifest.pt-BR.json`, `app\server\package.json`, `app\package.json`, `.github\workflows\ci.yml`, `evidencia\pos-fase-b\fixpt-a.md` (este arquivo).
**Não tocado:** `app\web\` (FIX-PT-B, `t_24947b85`), `web\` do original (não lido), snapshot `srd-5.2.1.json`/`manifest.json`; sem `kanban_create`; **sem push**.

## 1 · Achados → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV15-01** (Atrito — CI vermelho: 216/218) — asserts da fase 0 esperavam overlay com 0 entradas e `prone` sem `i18n`. | `describe` renomeado para «overlay real: 15 condições traduzidas»; os 4 asserts de contagem passam a ler o nº real de entradas do arquivo (`REAL_ENTRIES = Object.keys(overlayJson.entries).length`, assertado `15`) e comparam `loaded.overlay.entries.size`, `catalogOverlayInfo().entries`, `overlayManifest.entries` e `strict.entries.size` com ele. `prone`: `expect(prone.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Caído' })` + `prone.name === 'Prone'` + `prone.description` = descrição EN do snapshot (mecânica intacta). O assert de ausência de `i18n` no `fireball` (`:183-185`) foi **mantido** e reforçado com `fireball.description === rawRecord(...).description`. | `app\server\test\catalog-i18n.test.js:119-156`, `:180-199` | `catalog-i18n.test.js` (suíte inteira verde) |
| **REV15-02** (Atrito — servidor) — `SRD_MODIFICATIONS` dizia «nenhum texto do SRD foi traduzido ou alterado», falso depois do overlay. | Novo texto (proposta §7/§10): «O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado para consulta. As descrições foram parcialmente traduzidas e adaptadas para português brasileiro (PT-BR) a partir do texto em inglês do SRD 5.2.1, como tradução de apoio; os nomes canônicos e os campos mecânicos permanecem em inglês, e a interface, os rótulos e os resumos de metadados estão em PT-BR. O snapshot original é mantido intacto ao lado do overlay de tradução; onde ainda não há tradução, o texto aparece somente em inglês.» `:27` segue expondo em `modifications` (`GET /api/catalog/license`). Nenhum teste do servidor fixava o texto antigo; 2 testes novos fixam o novo (unit + rota). | `app\server\src\catalog-license.js:8-9`, `:27`; `app\server\test\catalog.test.js:53-61`; `app\server\test\catalog-i18n.test.js:706-707` | `catalog.test.js` «modifications declara…»; `catalog-i18n.test.js` «GET types e license continuam 200» |
| **REV15-03** (Atrito — portão das fases 2–5) — lint de invariantes da proposta §6.3 inexistente e fora do CI. | Novo `scripts\i18n-lint.mjs`: valida snapshot/manifesto/hash (`loadCatalog`) + leitura estrita do overlay (`readOverlayStrict`) e, por campo traduzido (`descricaoPt` × `description` EN; cada `campos[path]` × o path EN correspondente): multiconjunto de dados `\d+d\d+(kh|kl)?\d*` do EN ⊆ PT, multiconjunto de números `\d+` do EN ⊆ PT, nomes canônicos EN (`nomes-canonicos-EN.json`) preservados no PT (EN ≤ PT) e `nomePt` de nome canônico só com `nomePtAprovado`, `termosProibidosNoPt` por `\b` (sem caixa), texto vazio/placeholder (TODO/TBD/FIXME/`{{`) reprovados. Exporta `lintOverlayInvariants` (núcleo puro), `lintCatalogDir` e CLI (`--catalog-dir`, exit 1 em violação). Scripts `npm run lint:i18n` (server e raiz `app/`) e passo **`Lint de invariantes i18n (EN×PT)`** no job `test-server` do CI. | `app\server\scripts\i18n-lint.mjs` (novo, 0→~310 linhas); `app\server\package.json:15-16`; `app\package.json:19`; `.github\workflows\ci.yml:62-68` | `app\server\test\i18n-lint.test.js` (novo, 10 testes): real 15/15 ok; sintéticos que **falham de propósito** (dado 1d6→1d8, número DC 15→CD 10, termo proibido `disadvantage`, nome canônico traduzido, `nomePt` canônico sem aprovação × aprovado, vazio/placeholder/id desconhecido, sem overlay → absent ok, CLI exit 0 real × exit 1 sintético) |
| **REV15-06** (Polimento) — `exhaustion` `nomePt:"Exaustão"` × ficha `srd.js:53` `'Exausto'`; sem entrada no glossário. | **Decisão:** alinhar o overlay à ficha (referência pela regra `regras.consistencia` do glossário; `srd.js:53` e `app/web/src/ficha/dados.js:131` já dizem «Exausto»; o padrão das outras 14 é adjetivo). `conditions/exhaustion` → `nomePt: "Exausto"` e 1ª frase «condição Exausto»; «exaustão» permanece como substantivo dos níveis de exaustão e continua alias de busca (`catalog-aliases.js`: `exausto`/`exaustao` → `exhaustion`, probe real ok). Registrado em `glossario.json`: termo `{ en:"exhaustion", pt:"exausto", ocorrenciasSnapshot:67, nota }` + nota em `regras.consistencia`. | `app\server\catalog\pt-BR\catalog.pt-BR.json:19-21`; `app\server\catalog\pt-BR\glossario.json:13,30` | `catalog-i18n.test.js` (glossário/busca), `i18n-lint.test.js` (invariantes) |
| **REV15-07** (Polimento) — concordância em `grappled`; preferência em `charmed`. | `grappled`: «duas categorias **menor**» → «duas categorias **menores**». `charmed`: «nem **atingi-lo** com habilidades ou efeitos mágicos que causem dano» → «nem **torná-lo alvo** de habilidades ou efeitos mágicos que causem dano» (fiel a «target the charmer»). | `app\server\catalog\pt-BR\catalog.pt-BR.json:13,29` | lint 15/15 (números/dados inalterados) |
| **REV15-08** (Polimento) — resumos do ruleset com «salvaguardas» × glossário «teste de resistência». | Alinhados os 5 resumos de `srd.js` ao glossário: `paralyzed`, `restrained`, `stunned`, `unconscious` («testes de resistência de Força e Destreza»/«de Destreza») e `topple` («teste de resistência de Constituição»). Nenhuma exceção registrada; nota em `glossario.json` `regras.consistencia`. | `app\server\src\rulesets\dnd5e-2024\srd.js:79,99,104,109,151` | suíte server verde (nenhum teste fixava o texto antigo) |
| **Overlay mudou** (`charmed`, `exhaustion`, `grappled`). | `node scripts\catalog-ptbr.mjs --write` regenerou `manifest.pt-BR.json`: sha256 `640d213fa11f…`, bytes 8593, entries 15, `sourceSnapshotSha256` `20cab21f9836…` (snapshot intacto). | `app\server\catalog\pt-BR\manifest.pt-BR.json` | `catalog-ptbr.mjs` (check) + `catalog-i18n.test.js` |

## 2 · Testes — execução real (Node v22, Vitest 5.1.2, esta máquina)

- Baseline (HEAD `1a894ce`): `cd app\server && npm test` → **30/31 arquivos · 216/218** (2 falhas stale = REV15-01, `catalog-i18n.test.js:129,182`).
- Depois: `cd app\server && npm test` → **32/32 arquivos · 229/229 testes** (218 + 10 do `i18n-lint.test.js` + 1 do `catalog.test.js`), 7,2 s.
- `cd app\server && node scripts\catalog-ptbr.mjs` → `overlay valido: 15 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`.
- `cd app\server && node scripts\i18n-lint.mjs` → `invariantes ok: 15/15 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0).
- `cd app && npm run lint:i18n` → idem (o script npm que o CI roda).
- Caso sintético do CLI (teste `i18n-lint.test.js`): overlay temporário com `DC 15 → CD 10` → exit 1, stderr `VIOLACAO [numero_ausente] conditions/prone` + `FALHA [error]: invariantes_i18n…`.
- Probe de busca/merge: `getCatalogEntry('conditions','exhaustion')` → `name: Exhaustion`, `i18n.nomePt: "Exausto"`; `searchCatalog({q:'exausto'})` e `{q:'exaustao'}` → `exhaustion Exausto`.
- `git status`: limpo dos meus após o commit local.

## 3 · Observações de escopo

- `app\web\` não foi tocado; o fixture `app\web\test\pt2-catalogo.test.jsx:235` (texto stale de `modifications`) e o render de `dados.modifications` em `/licenca` são do **FIX-PT-B** — handoff no comment do card.
- Snapshot (`srd-5.2.1.json`) e `catalog/manifest.json` intocados (`git diff` vazio; hash `20cab21f9836…` conferido pelo loader e pelo lint).
- `origin`/`web\` do original não lidos; sem push.
- Nota para o dono: a «fase 1» da proposta §10 cita 67 registros; o overlay tem as 15 condições (como nos cards PT-3) — os 52 restantes são das próximas fases.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\traducao-srd\revisao-fase1.md` → achados REV15-01…08 e correções mínimas.
- `app\docs\fase-b\traducao-srd\proposta.md` → §5 glossário, §6.3 lint, §7 legal, §10 fase 1.
- `app\server\scripts\i18n-lint.mjs` → lint de invariantes (núcleo + CLI).
- `app\server\test\i18n-lint.test.js` → 10 testes do lint (real + sintéticos + CLI).
- `app\server\src\catalog-license.js` → `SRD_MODIFICATIONS` novo.
- `app\server\catalog\pt-BR\catalog.pt-BR.json`, `glossario.json`, `manifest.pt-BR.json` → conteúdo corrigido + manifesto regenerado.
- `app\server\src\rulesets\dnd5e-2024\srd.js` → resumos alinhados ao glossário.
- `.github\workflows\ci.yml` → passo `Lint de invariantes i18n (EN×PT)` no job `test-server`.
