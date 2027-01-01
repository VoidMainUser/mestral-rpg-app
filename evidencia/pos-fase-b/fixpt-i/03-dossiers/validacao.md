# Validação — FIX-PT-I (ajustes do PT-18, fase 7 `magic-items` A–L)

Execução real em 2027-01-01, de `app\server` (Windows, git-bash), HEAD `2821d4d` + working tree.

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (1206 entradas, sha256 7f91e2cdfe50…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** (~9,3 s) — igual ao baseline do PT-19; 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `7f91e2cdfe5016e94a041d5823860f23a71385d918e590a18e306117a66154b3` · glossário `2eaa9c1496f6cf7ff5285bbcc3a6b7b62c933ef398ff7fe2cee45c076a87a4ae` · manifesto `efe12e02b996942e199cc44474a50dbf17884812207e09bd4ee352aa0aa9c354` · canônicos `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` · snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` |
| tamanhos/linhas | overlay 912.458 B · 6.721 linhas · 1206 entradas (HEAD `2821d4d`: 912.462 B / 6.721 / 1206, sha `833502ab…`) · glossário 87.262 B · 1.278 linhas · 190 termos (HEAD: 86.642 B / 1.278 / `faa51a81…`) · manifesto 328 B (HEAD `c089000d…`) · 0 `\r` |
| `git diff --numstat` | `catalog.pt-BR.json` **8/8** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt17-fase7.md` 2/2 · `amostras-e-anomalias.md` 1/1 (+ `fixpt-i.md` e `fixpt-i\**`) |
| round-trip JSON | `raw == json.dumps(json.loads(raw), ensure_ascii=False, indent=2) + "\n"` → `True` (overlay e glossário); diff só nas linhas alteradas |

## Auditoria própria (script Python, 123 itens A–L)

```
A-L 123
issues []                    # dados, números (2 direções), linhas, **, |, ***
EN chars 90055 | PT chars 97209 | razão 1.0794   (pré-fix 97217)
deep-equal ao HEAD: 1198 das 1206 (115 das 123 A–L); ordem e chaves iguais; 0 mudança fora de 'entries'
alteradas (8): ammunition-of-slaying, armor-of-resistance, bag-of-beans, cloak-of-arachnida,
               deck-of-illusions, dragon-orb, horn-of-valhalla, horn-of-valhalla-1
trocas de string: 14
grupos de linha EN-idêntica (números → #): 13 · divergentes: 0   (pré-fix: 1 — trompas)
'energia' no PT dos 123: cubic-gate 1 («energia mágica»), elemental-gem 1 («energia elemental»),
                         energy-bow 4 («energia dourada»/«flecha de energia») — nenhum com Force no EN
M–Z (154): «dano de energia» com Force no EN → 0
```

## Conferências pontuais (asserts do script)

```
ammunition: 'dano de força extra' True · 'dano de energia' False
armor-of-resistance: '| 4 | força |' True · 'energia' False
bag-of-beans: 'dano de força' 2 · 'energia' 0
cloak-of-arachnida: 'Escalada de aranha.' True
dragon-orb: '**_Chamar dragões._**' True · '**_Destruindo um orbe._**' True
deck-of-illusions: '| 16–18 | Berserker |' + '| 31–33 | Ettin |' + '| 88–90 | Troll |' True ·
                   'Quem saca a carta' True · 'quem saca a carta' True · 'compra' False
trompas (5): 'vivos e que respiram' → {True}
comprimentos: figurine-of-wondrous-power EN 5444 / PT 5966 · ioun-stone EN 3890 / PT 4308
Shield no EN dos 123: animated-shield 5 · arrow-catching-shield 3 · bracers-of-defense 1 · cube-of-force 1 (magia)
```

## Probe `node` (`app/server/src/catalog.js`)

```
total 2 [ 'Fighter', 'Champion' ]          # searchCatalog({q:'fighter', limit:5})
fighter hasI18n false Fighter               # getCatalogEntry('classes','fighter')
vorpal hasI18n true Espada vorpal           # getCatalogEntry('magic-items','vorpal-sword')
```

## E2E spec `18-pt2-traducao` (não tocada; só evidência do REV40-01 reaberto)

```
$ cd app/e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs
  2 failed
    [desktop-1280x720] › tests\18-pt2-traducao.spec.mjs:102:3 › … item sem tradução (Vorpal Sword, item mágico M–Z sem entrada no overlay) …
    [mobile-360x800]  › tests\18-pt2-traducao.spec.mjs:102:3 › … item sem tradução (Vorpal Sword, …) …
  12 passed (2.0m)
   ↓ assert que falha (:110)
     109 | const linha = gmPage.locator('a.ms-lista__linha').filter({ has: gmPage.locator('.ms-lista__titulo', { hasText: /^Vorpal Sword$/ }) }).first()
   > 110 | await expect(linha).toBeVisible({ timeout: 20_000 })
```

Causa: PT-19 (`2821d4d`) deu `nomePt` «Espada vorpal» + `descricaoPt` a `magic-items/vorpal-sword` (itens M–Z, 154) — a lista mostra «Vorpal Sword (Espada vorpal)». `app\server\test\catalog-i18n.test.js:285-289` já foi atualizado pelo PT-19 para esperar `i18n` em `vorpal-sword`. Correção: card de e2e (novo exemplo «sem tradução» entre os 120 registros só EN — ex. `classes/fighter`).

## Worktree

```
$ git status --short
 M app/server/catalog/pt-BR/catalog.pt-BR.json
 M app/server/catalog/pt-BR/glossario.json
 M app/server/catalog/pt-BR/manifest.pt-BR.json
 M evidencia/pos-fase-b/pt17-fase7.md
 M evidencia/pos-fase-b/pt17-fase7/03-dossiers/amostras-e-anomalias.md
```
(+ `evidencia/pos-fase-b/fixpt-i.md` e `evidencia/pos-fase-b/fixpt-i/**`, novos, antes do commit)
