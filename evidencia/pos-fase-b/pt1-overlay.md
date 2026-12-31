# Evidência — PT-1 · Infraestrutura do overlay `pt-BR` do catálogo SRD (servidor)

**Card:** PT-1 (`t_4c6ad4c3`) · **Data:** 2026-12-31
**Fonte:** `app\docs\fase-b\traducao-srd\proposta.md` (aprovada pelo dono em 31/12/2026) — §4 (formato), §5 (glossário/regra de não-traduzir), §6 (processo/testes).
**DESTINO editado:** `app\server\src\catalog-i18n.js` (novo), `app\server\src\catalog.js`, `app\server\src\routes\catalog.route.js`, `app\server\catalog\pt-BR\` (novo: `catalog.pt-BR.json`, `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json`), `app\server\scripts\catalog-ptbr.mjs` (novo), `app\server\test\catalog-i18n.test.js` (novo), `app\docs\fase-b\contrato-api.md` (§2.4), `evidencia\pos-fase-b\pt1-overlay.md` (este arquivo).
**Não tocado:** `app\server\catalog\srd-5.2.1.json` (sha256 `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 bytes — conferido no teste), `app\server\catalog\manifest.json`, `app\web\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; commits locais, sem push.

## 1 · Formato decidido (arquivo separado, fora do hash do snapshot)

`app\server\catalog\pt-BR\catalog.pt-BR.json` — schema da proposta §4, **entradas vazias nesta rodada** (`"entries": {}`; fase 0 = sem conteúdo traduzido):

```json
{
  "schemaVersion": 1,
  "locale": "pt-BR",
  "edition": "SRD 5.2.1",
  "sourceSnapshot": "srd-5.2.1.json",
  "entries": {
    "conditions/prone": { "nomePt": "Caído", "descricaoPt": "…" },
    "spells/fireball": { "descricaoPt": "…", "campos": { "higher_level": "…" } },
    "monsters/aboleth": { "campos": { "actions[0].desc": "…" } }
  }
}
```

- **Id da entrada** = `<type>/<index>` (ex.: `conditions/prone`, `spells/fireball`, `monsters/aboleth`) — os 1.326 `type/index` do snapshot são únicos (verificado).
- **Chaves da entrada (lista fechada):** só `nomePt`, `descricaoPt`, `campos`. Qualquer chave mecânica (`index`, `level`, `damage`, `properties`, `armor_class`, `hit_points`, `challenge_rating`, `school`, `cost`, `weight`, `url`…) → erro `overlay_invalid_key`. A mecânica **não tem como ser tocada**.
- `nomePt` ≤ 120 chars; `descricaoPt` e cada valor de `campos` ≤ 20.000 chars; strings não vazias; **sem HTML** (`<tag>`), markdown (`**negrito**`, `\n`) sim.
- `nomePt: null` (ou ausente) = «só o nome canônico EN»; entrada sem nenhum dos três → erro `overlay_empty_entry`.
- **`campos` — caminhos de prosa (lista fechada, ajustada ao snapshot REAL):** escalares `description`, `higher_level`, `summary`, `notes` (este não existe no snapshot; o validador exige o campo no registro); arrays `^(special_abilities|actions|reactions|bonus_actions|legendary_actions|features)\[(\d+)\]\.(desc|description)$`.
  - **Ajuste em relação ao rascunho da proposta §4 (registrado):** no snapshot real os blocos de monstro usam **`desc`** (não `description`: `special_abilities` 353×, `actions` 838×, `legendary_actions` 87×, `bonus_actions` 89×, `reactions` 23×) e existe `bonus_actions`; `subclasses` usam `features[].description` (58×) e `description`/`summary`; `magic-items` têm `desc` como **array de strings** (277 itens) → vão por `descricaoPt` (o `desc` array continua intocado no snapshot, `campos` não cobre array-de-strings). O validador confere o caminho **contra o registro** (campo existe, índice no range) — se não existe, `overlay_invalid_path`.
- `manifest.pt-BR.json`: `{ schemaVersion:1, locale:'pt-BR', file:'catalog.pt-BR.json', sha256, bytes, entries, sourceSnapshot:'srd-5.2.1.json', sourceSnapshotSha256 }`. `sha256`/`bytes` = do overlay (não do snapshot); `entries` = nº de ids; `sourceSnapshotSha256` = `20cab21f…` (pin do snapshot contra o qual o overlay foi gerado).
- `glossario.json`: tabela fixa da proposta §5.1 (`termos` com `en`/`pt`/`ocorrenciasSnapshot`, `termosProibidosNoPt`, `regras` — não-traduzir, mecânica em EN, números/dados idênticos, pés sem conversão, fonte = EN do SRD, proibido copiar tradução oficial, texto do usuário intocado).
- `nomes-canonicos-EN.json`: `nomes` da proposta §5.2 (Fireball, Cure Wounds, Shield, Magic Missile, Fire Bolt, Beholder, Mind Flayer, Tarrasque, Owlbear, Bag of Holding) + `nomePtAprovado` (vazio hoje).

## 2 · Loader/validação (`src/catalog-i18n.js`)

- `validateOverlayDocument({ overlay, manifest, bytes, snapshot, snapshotSha256 })` — estrita, lança `CatalogI18nError` com `code`/`detail` (usada pelo script/CI e pelos testes). Códigos: `overlay_invalid_json`, `overlay_manifest_missing|invalid|hash_mismatch|bytes_mismatch|entries_mismatch|snapshot_mismatch`, `overlay_invalid_header`, `overlay_entries_invalid`, `overlay_invalid_entry`, `overlay_unknown_id`, `overlay_invalid_key`, `overlay_invalid_value`, `overlay_invalid_path`, `overlay_empty_entry`.
- `loadCatalogOverlay({ catalogDir, snapshot, snapshotSha256, logger })` — **runtime, nunca lança**: arquivo ausente → `{ status:'absent' }`; JSON inválido/manifesto/hash/id/chave/path errado → `{ status:'invalid', code, detail }` + `logger.warn({ overlay:'pt-BR', status:'invalid', code, detail }, 'overlay pt-BR invalido; catalogo segue so em EN')` (fallback `console.warn` JSON se não houver logger); válido → `{ status:'loaded', entries: Map }`. **Nunca** vira `503`; o snapshot/manifesto do snapshot seguem validados como antes (`CATALOG_CORRUPT`/`CATALOG_UNAVAILABLE` preservados).
- `loadCatalog({ catalogDir, logger })` em `catalog.js` chama o loader junto do snapshot; o dir do catálogo continua sendo a chave de cache. `catalogOverlayInfo()` expõe `{ locale, status, code, entries }` (uso interno/testes; sem rota nova).
- `applyOverlayEntry(record, overlayEntry)` — cópia `{ ...record, i18n: { locale:'pt-BR', ...entry } }`; o registro do snapshot **nunca** é mutado.
- `readOverlayStrict`, `buildOverlayManifest` — usados pelo script.
- `scripts/catalog-ptbr.mjs` — `node scripts/catalog-ptbr.mjs` (check) / `--write` (regenera `manifest.pt-BR.json` e valida); valida também `glossario.json` e `nomes-canonicos-EN.json`.

## 3 · API (aditiva — contrato existente intacto) e busca EN+PT

| Rota | Antes | Agora (aditivo) |
|---|---|---|
| `GET /api/catalog/entries/:type/:index` | `{ entry: { type, typeLabel, index, name, summary, record } }` | + `entry.i18n`: `null` (sem tradução) ou `{ locale:'pt-BR', nomePt?, descricaoPt?, campos? }`. `entry.name` e `entry.record` continuam **exatamente** o snapshot EN (sem chave `i18n` dentro de `record`; mecânica deep-equal ao snapshot) |
| `GET /api/catalog/search` | `results: [{ type, typeLabel, index, name, summary }]` | + `nomePt` em cada resultado (`string` ou `null`); `name` = nome canônico EN sempre |
| `GET /api/catalog/types`, `GET /api/catalog/license` | — | inalterados |

- **Busca:** índice ganhou `namePtNorm` e `textPtNorm` (nome PT + `descricaoPt` + `campos` PT). Pontuação: nome EN 0–2 · nome PT 3–5 · texto EN 6 · texto PT 7 · alias `catalog-aliases.js` 7 (inalterado, só entra quando não há acerto de nome EN). Acerto direto de nome EN **sempre** vence.
- `getCatalogEntry(type, index)` da lib devolve `{ ...snapshotRecord, i18n }` (proposta §4); a rota separa `record` (snapshot puro) de `entry.i18n`.
- Corrigido de passagem: `searchCache` agora inclui o diretório resolvido do catálogo na chave (antes dois `catalogDir` no mesmo processo dividiam resultados).
- `contrato-api.md` §2.4 atualizado (tabela + nota do overlay).

## 4 · Testes — execução real

Vitest 5.1.2 (Node v22.22.3, Windows): `cd app\server && npm test` → **31 arquivos · 218/218** (baseline 30/186 + 32 novos em `test/catalog-i18n.test.js`; zero regressão).

`test/catalog-i18n.test.js` (32 casos, fixture = cópia de `manifest.json` + `srd-5.2.1.json` em dir temporário, overlay escrito à mão; `CATALOG_DIR` aponta a fixture nas rotas):

- **Dados reais:** overlay do repo valida e tem 0 entradas; `manifest.pt-BR.json` confere (sha256/bytes/entries/`sourceSnapshotSha256`); snapshot `20cab21f…`/1.966.533 bytes intocado; glossário e lista canônica coerentes com a proposta; `getCatalogEntry('spells','fireball')` sem `i18n`; busca EN e alias (`bola de fogo`→fireball, `caido`→prone).
- **Sem overlay / overlay vazio:** dir sem `pt-BR/` → `status:'absent'`, 200/EN, sem warn; `entries:{}` → `status:'loaded'`, 0 entradas, API sem `i18n`.
- **Com overlay (amostra 3 itens: `conditions/prone`, `spells/fireball` com `higher_level`, `monsters/aboleth` com `actions[0].desc`):** `i18n` presente, nome EN e descrição EN idênticos ao snapshot, cópia sem `i18n` deep-equal ao registro bruto; `level`/`damage`/`school`/`classes`/`range`/`components`/`casting_time`/`duration` e `armor_class` (CA 17)/`hit_points`/`challenge_rating`/`saving_throws`/`proficiencies`/`actions[0].desc` EN intactos; snapshot em memória não mutado; item sem entrada → sem `i18n`/`nomePt: null`.
- **Busca EN+PT:** nome PT (`caido` → prone, `name:'Prone'`, `nomePt:'Caído'`); nome EN direto (`prone`) primeiro; texto PT de descrição (`nao pode se mover` → prone), de campo (`espaco de magia` → fireball) e de monstro (`ataques de tentaculo` → aboleth); colisão (`conditions/prone.nomePt='Fireball'`): `fireball` → `spells/fireball` (nome EN, score 0) antes de `conditions/prone` (nome PT, score 3).
- **Inválidos (validador estrito lança com o código; loader degrada EN + 1 warn; catálogo segue EN):** id inexistente `overlay_unknown_id`; chave mecânica `armor_class` e chave `index` `overlay_invalid_key`; `damage.damage_dice`, índice fora do range `actions[99].desc`, chave errada `actions[0].name` → `overlay_invalid_path`; HTML `overlay_invalid_value`; `nomePt` vazio `overlay_invalid_value`; `nomePt:null` `overlay_empty_entry`; JSON inválido `overlay_invalid_json`; manifesto ausente/hash divergente/`entries` divergente; header `locale:'en-US'` `overlay_invalid_header`; snapshot adulterado continua `CATALOG_CORRUPT` (e rota → `503 catalog_unavailable`).
- **Rotas (app.inject real, auth):** `GET entries/conditions/prone` → 200, `entry.name='Prone'`, `entry.i18n={locale,nomePt:'Caído',descricaoPt}`, `entry.record` deep-equal ao snapshot sem `i18n`; `blinded` → `entry.i18n=null`; `spells/fireball` e `monsters/aboleth` → PT em `entry.i18n.campos`, mecânica EN; `search?q=caido&type=conditions` → `prone`/`Prone`/`Caído`/`Condições`; `search?q=espaco de magia&type=spells` → fireball; `search?q=fireball` → fireball, `nomePt:null`; `types`/`license` 200; overlay inválido (`spells/nao-existe`) → rotas 200 em EN + warn `overlay_unknown_id` (**nunca 503**).
- `node scripts/catalog-ptbr.mjs` → `overlay valido: 0 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`.

## 5 · Como o PT-3 gera o JSON e valida

1. Editar `app\server\catalog\pt-BR\catalog.pt-BR.json` em `entries` (ids exatos `conditions/<index>`; 15 condições reais: `blinded, charmed, deafened, exhaustion, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious`). Para `conditions`, o texto vai em `nomePt` (quando a mesa fala em PT; `Prone`→`Caído`, `Blinded`→`Cego`…) e `descricaoPt` (descrição completa; `campos` não é necessário — `description` já é coberto por `descricaoPt`).
2. Regras: glossário de `glossario.json` (advantage=vantagem, disadvantage=desvantagem, saving throw=teste de resistência, DC→CD, AC→CA, HP→PV, spell slot=espaço de magia, cantrip=truque, action/ação, bonus action=ação bônus, reaction=reação…); dados/números idênticos (`2d6`, `CD 15`), pés sem conversão («30 pés»), nomes canônicos EN preservados, sem HTML, `nomePt` ≤ 120 e textos ≤ 20.000 chars, markdown `**Negrito.**` preservado.
3. Rodar `cd app\server && node scripts/catalog-ptbr.mjs --write` (regenera `manifest.pt-BR.json` com sha256/bytes/entries) e `node scripts/catalog-ptbr.mjs` (valida) — **sem** isso o hash do overlay fica divergente e o loader cai para EN.
4. `cd app\server && npm test`: o teste «overlay real valida…» falha se o overlay estiver inválido (id, chave, caminho, hash, contagem) — é o portão do PT-3. Ajustar `entries` em `manifest.pt-BR.json` via `--write`, nunca à mão.
5. Aviso: id inexistente, chave mecânica ou valor inválido invalidam **o overlay inteiro** (degrada tudo para EN). O script aponta o código (`FALHA [overlay_unknown_id]: conditions/xyz`).

## 6 · Handoff

- **PT-2 (frontend):** consumir `entry.i18n` em `GET /api/catalog/entries/:type/:index` (`null` = só EN; `{ locale, nomePt?, descricaoPt?, campos? }`) e `nomePt` nos itens de `GET /api/catalog/search` (`name` é sempre o título canônico EN; `nomePt` é apoio). Nada mais mudou na API; `entry.record` continua o snapshot EN.
- **PT-3 (conteúdo):** schema acima + `glossario.json`/`nomes-canonicos-EN.json` + `node scripts/catalog-ptbr.mjs --write` antes de `npm test`.
- **Fora do escopo (registrado):** licença (`SRD_MODIFICATIONS`) e tela `/licenca` ficam para quando há tradução publicada (fase 1 — PT-2/PT-3 seguem a proposta §7); `docs/api/referencia.md` não foi tocado (DESTINO do card).

## SOURCES (NAVEGAÇÃO)

- `app\docs\fase-b\traducao-srd\proposta.md` → §4 formato, §5 glossário/não-traduzir, §6 processo/lint, §7 legal.
- `app\server\src\catalog-i18n.js` → validador estrito, loader tolerante, `applyOverlayEntry`, `buildOverlayManifest`.
- `app\server\src\catalog.js` → `loadCatalog` (overlay junto do snapshot), índice PT, pontuação EN+PT, `getCatalogEntry`, `catalogOverlayInfo`.
- `app\server\src\routes\catalog.route.js` → `entry.i18n` aditivo; `search` com `nomePt`; `logger` no ctx.
- `app\server\catalog\pt-BR\` → `catalog.pt-BR.json`, `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json`.
- `app\server\scripts\catalog-ptbr.mjs` → `--check`/`--write`.
- `app\server\test\catalog-i18n.test.js` → 32 casos.
- `app\docs\fase-b\contrato-api.md` §2.4 → contrato atualizado.
