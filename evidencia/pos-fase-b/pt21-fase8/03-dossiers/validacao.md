# PT-21 · Fase 8 — validação (saídas reais)

Comandos rodados em 2027-01-01, de `app/server` (e `app/web`/`app/e2e` quando indicado), sobre o estado final do worktree (pós-edições).

## 1 · Validador do overlay e lint de invariantes

```text
$ cd app/server && node scripts/catalog-ptbr.mjs --check
overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto

$ cd app/server && node scripts/i18n-lint.mjs
invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto
```

Ambos **exit 0**. O `--check` também confere `manifest.pt-BR.json` (sha/bytes/entries) e o sha do snapshot.

## 2 · Suítes

| Suíte | Comando | Resultado |
|---|---|---|
| Servidor (Vitest) | `cd app/server && npm test` | **35/35 arquivos · 334/334** (baseline do HEAD: 333; +1 teste novo do PT-21) |
| Web (Vitest) | `cd app/web && npm test` | **32/32 arquivos · 391/391** (inalterado — nenhum arquivo de `app/web` foi tocado) |
| E2E spec 18 (informativa) | `cd app/e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **12 passed · 2 failed** (2,2 min) — as 2 falhas são o mesmo teste `:117`/`:125` «item sem tradução (Fighter, classe sem entrada no overlay)» (desktop + mobile): `classes/fighter` ganhou `nomePt` «Guerreiro» e a linha da lista passou a renderizar «Fighter (Guerreiro)» (`/^Fighter$/` não casa) → ver §5 do main evidence |

### Ajustes de teste (assérteis de estado, comportamento preservado)

- `app/server/test/catalog-i18n.test.js`: `REAL_ENTRIES` 1206 → **1326** (`:132`); título do describe/it (`:119-120`); comentário das fases (`:136-140`); grupos novos `classes/` 12, `subclasses/` 12, `subspecies/` 24, `backgrounds/` 4, `traits/` 68 (`:150-154`) e prefixos na allow-list (`:167-171`); **+1 teste** `PT-21 (fase 8) — classes/subclasses/subspecies/backgrounds/traits: nomePt onde há nome, prosa só onde o snapshot tem campo de prosa` (`:313-367`): contrato de `getCatalogEntry` para as 5 categorias (inclui `traits/lineage-spell-fire-bolt` **sem** `nomePt`) + 4 probes de busca.
- `app/server/test/i18n-lint.test.js`: `checked` 1206 → **1326** (`:115`), título (`:112`), saída do CLI `invariantes ok: 1326/1326` (`:241`) e título/`checked` do REV40-02 (`:289-292`).
- **0 assert removido ou afrouxado.** Os testes de busca existentes (`«escudo»`, `«armadura»`, `«bola de fogo»`, `«fogo»` top-12, `«shield»` EN, `«fireball»`) passaram **sem alteração** — os nomes PT novos não mudam o top-N deles.

## 3 · Probe de runtime (`src/catalog.js`, HEAD do worktree)

```text
classes/fighter | Fighter | {"k":["locale","nomePt"],"nomePt":"Guerreiro","desc":0,"campos":[]}
subclasses/life-domain | Life Domain | {"k":["locale","nomePt","descricaoPt","campos"],"nomePt":"Domínio da Vida","desc":564,"campos":["summary","features[0].description","features[1].description","features[2].description","features[3].description","features[4].description"]}
subspecies/draconic-ancestor-black | Draconic Ancestor: Black | {"k":["locale","nomePt"],"nomePt":"Ancestral dracônico: Negro","desc":0,"campos":[]}
backgrounds/acolyte | Acolyte | {"k":["locale","nomePt"],"nomePt":"Acólito","desc":0,"campos":[]}
traits/stonecunning | Stonecunning | {"k":["locale","nomePt","descricaoPt"],"nomePt":"Conhecimento da pedra","desc":395,"campos":[]}
traits/lineage-spell-fire-bolt | Fire Bolt | {"k":["locale","descricaoPt"],"desc":31,"campos":[]}
traits/draconic-breath-weapon-fire | Breath Weapon: Fire | {"k":["locale","nomePt","descricaoPt"],"nomePt":"Arma de sopro: fogo","desc":731,"campos":[]}
summary= Acalme as feridas do mundo
f1 has= Sua conexão com este domínio divino garante que você sempre
record feature EN= Your connection to this divine domain ensures you

Q "guerreiro" total 15 classes/fighter(Guerreiro), monsters/sahuagin-warrior(Guerreiro sahuagin), subclasses/warrior-of-the-open-hand(Guerreiro da Mão Aberta), monsters/bugbear-warrior(Bugbear guerreiro), monsters/gnoll-warrior(Gnoll guerreiro), monsters/goblin-warrior(Goblin guerreiro)
Q "bárbaro" total 2 classes/barbarian(Bárbaro), subclasses/path-of-the-berserker(Caminho do Berserker)
Q "fúria" total 2 magic-items/berserker-axe(Machado do berserker), subclasses/path-of-the-berserker(Caminho do Berserker)
Q "conhecimento da pedra" total 53 traits/stonecunning(Conhecimento da pedra), …
Q "evocador" total 1 subclasses/evoker(Evocador)
Q "acólito" total 2 monsters/priest-acolyte(Acólito), backgrounds/acolyte(Acólito)
Q "paladino" total 46 classes/paladin(Paladino), …, subclasses/oath-of-devotion(Juramento de Devoção)
```

O registro do snapshot continua intacto (`record feature EN= Your connection…`), como manda `applyOverlayEntry` (`src/catalog-i18n.js:322-325`).

## 4 · Auditoria própria EN×PT (150 campos de prosa)

- 12 subclasses: `descricaoPt` (linhas EN = PT em 12/12), `campos.summary` (12/12), `campos.features[i].description` (58/58, mesma contagem de `\n` e mesma indentação de continuação em 58/58).
- 68 traits: `descricaoPt` (linhas EN = PT em 68/68; indentação idêntica em 68/68).
- Invariantes por linha (mesma regra do `i18n-lint.mjs`): dados (`\d+d\d+`), números (`\d+`), nomes canônicos EN (com `nomePtAprovado` e `longerNames`), termos proibidos, HTML, placeholder — **0 violação** em 150/150.
- 150 campos, 40.201 chars EN → 44.018 chars PT (razão 1,095; `subclasses` 24.931 → 27.300; `traits` 15.270 → 16.718), 322 linhas = 322.
- 0 resíduo de palavra EN no PT (varredura de `the/you/your/with/when/that/this/can/must/each/from/…` — só falsos positivos dentro de palavra PT: «alcançar», «Canalizar», «Descanso», «quando»).
- 1 diferença de indentação encontrada e corrigida antes do fechamento: `subclasses/warrior-of-the-open-hand` `features[0]` linha « Push.» do EN tem **1** espaço inicial (não 2) — o PT passou a preservar esse espaço.

## 5 · Hashes e bytes (blobs LF)

| Arquivo | Antes (HEAD) | Depois |
|---|---|---|
| `catalog.pt-BR.json` | 912.458 B · 6.721 linhas · `0cf62e6a3ddebdae…` · 1.206 entradas | **973.194 B · 7.254 linhas · `9290abd211581560…` · 1.326 entradas** |
| `glossario.json` | 90.129 B · 191 termos · `8384014bc94b77b1…` | **103.999 B · 213 termos · `e392e39a057f8c9e…`** |
| `manifest.pt-BR.json` | 328 B · `f414151ed3e08b48…` | **328 B · `6bcc5cf57521fc5a…`** (`entries:1326`, `bytes:973194`, `sha256:9290abd21158…`, `sourceSnapshotSha256:20cab21f…`) |
| `srd-5.2.1.json` (snapshot — intocado) | 1.966.533 B · `20cab21f9836c747…` | 1.966.533 B · `20cab21f9836c747…` |
| `nomes-canonicos-EN.json` (intocado) | `da887e489a7c1de0…` | `da887e489a7c1de0…` |

`grep -c $'\r'` = 0 nos 3 arquivos do overlay; os 3 terminam em LF.
