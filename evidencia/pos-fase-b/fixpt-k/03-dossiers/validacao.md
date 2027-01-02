# FIX-PT-K · Validação — saídas reais (2027-01-02, `app\server`)

Todos os comandos rodados nesta máquina, na árvore de trabalho do repo `C:\Users\jonna\Documents\mestral-rpg-ui-driven`. Baseline = HEAD `5066310` (FIX-I18N-PATHS).

## 1 · Comandos oficiais

| Comando | Saída (trecho real) | Exit |
|---|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `{"level":"warn","overlay":"pt-BR","status":"invalid","code":"overlay_manifest_bytes_mismatch",…}` (antes, expected) → `manifest escrito: pt-BR\manifest.pt-BR.json (1326 entradas, sha256 57d12e9556fc…)` | 0 |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` | 0 |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` | 0 |
| `cd app\server && npm test` | `Test Files  35 passed (35)` · `Tests  347 passed (347)` · `Duration  20.80s` | 0 |

## 2 · Hashes e bytes (pós-fix)

| Arquivo | sha256 | Bytes | Linhas | CR |
|---|---|---|---:|---:|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | `57d12e9556fc385d6a32307e1ce97c5cbb5ee9ca483ba706ab1f4071a638aa66` | 973.192 | 7.254 | 0 |
| `app\server\catalog\pt-BR\glossario.json` | `8ab81ff4e815b49f23675e0b645b671be27cd053120856e720054f286a870c74` | 104.393 | 1.417 | 0 |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | `623aff35b8393923aa4192639ee728655288c74a61b2a190c730594a19747a4a` | 328 | 10 | 0 |
| `app\server\catalog\srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado) | 1.966.533 | 1 | 0 |

Baseline (HEAD `5066310`, `git show HEAD:<path>`): overlay `9290abd2…` 973.194 B / 7.254 linhas; glossário `e392e39a…` 103.999 B / 1.417 linhas (213 termos); manifesto `6bcc5cf5…` 328 B.

## 3 · Auditoria própria (Python, sobre os arquivos reais)

| Verificação | Resultado |
|---|---|
| Overlay: entradas alteradas vs HEAD | 2 (`subclasses/fiend-patron`, `subclasses/thief`); 1.324/1.326 `deep-equal`; mesma ordem (1.326); mesmas chaves |
| Glossário: chaves alteradas vs HEAD | só `regras.fase8`; `termos` 213 (inalterados); demais `regras.*`, `ocorrencias`, `siglas`, `naoTraduzir`, `termosProibidosNoPt`, `propriedadesDeArma`, `maestriasDeArma` `deep-equal` |
| Round-trip JSON (`indent=2`, garantia de LF) | overlay `True` · glossário `True` |
| `len(descricaoPt)` × `len(description)` — 80 ids do `ids-fase8.md` | 80/80 linhas com EN e PT corretos; 0 linha no formato antigo `(NNNc)`; 5 cabeçalhos `prosa (chars EN → PT)`; arquivo com 151 linhas |
| Valores EN==PT (coincidência numérica) | 2: `traits/lineage-spell-druidcraft` 32c × 32c; `traits/lineage-spell-minor-illusion` 34c × 34c |
| Volume dos 150 campos de prosa da fase 8 | EN 40.201; PT 44.018 → **44.016** (−9 pelo REV42-08, +7 pelo REV42-09) |
| Busca no overlay (PT) | «espaço de magia de Magia de Pacto» 0 · «espaço de Magia de Pacto» 1 · «Ataque Furtivo» 0 · «Ataque da Furtividade» 1 |
| Busca no snapshot (EN) | `Sneak Attack` 0 · `Stealth Attack` 1 · `Mindless Rage` 1 (`features[].name` de `path-of-the-berserker`) · `Nature's Ward` 3 |
| Busca no overlay (PT) | `Mindless Rage` 0 · `Nature's Ward` 1 (corpo de `subclasses/circle-of-the-land` `features[4].description`) |
| `dados.js` | `:34` `export const CLASSES = [` … `:104` `]`; `:105` `export const CLASSE_POR_ID` → `:34-104` confirmado |
| Cobertura | 1.326/1.326 entradas com `nomePt`/`descricaoPt`/`campos` (0 sem PT); 1.283 com `nomePt` (43 sem — canônicos/auto-homônimos); 836 com `descricaoPt`; 456 com `campos` |
| `git diff --numstat` | `README.md` 3/3 · `proposta.md` 1/1 · `catalog.pt-BR.json` 2/2 · `glossario.json` 1/1 · `manifest.pt-BR.json` 2/2 · `ids-fase8.md` 87/85 (+ `fixpt-k.md`, `fixpt-k\**`) |
| Caminhos fora do DESTINO | 0 linha em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `catalog\manifest.json` |

## 4 · Limites desta validação

- **Não rodei** `app\web`, `app\e2e` nem a suíte completa do monorepo: nada aqui muda comportamento de UI/API (2 strings de prosa PT no overlay, texto de `regras.fase8`, manifesto regenerado, documentação). A suíte do servidor (347/347) cobre o contrato do overlay + glossário + lint.
- **Não fiz deploy nem push:** commit local apenas (bash: sem `git push`).
- **Produção (v14, 432 entradas) não foi tocada nem verificada por acesso à rede:** o dado usado (release v14 = 432 entradas, commit `37defc1`) vem de `evidencia\pos-fase-b\deploy-ib-pt.md:37`, `:120`.
- **`regras.fase8` (1)** (paths de prosa de `classes`/`backgrounds`) não foi reescrita: é finding aberto deste card (ver `fixpt-k.md` §5) porque o `5066310` mudou o validador depois do PT-21.

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k.md
 -> evidência completa (placar, antes → depois, decisões, aberto)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\00-index.md
 -> índice da pirâmide
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\deploy-ib-pt.md
 -> :37 release v14 · :120 release v14 / 37defc1 (produção = 432 entradas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8.md
 -> :42-44 REV42-03 · :52-55 REV42-06 · :66-69 REV42-08 · :71-74 REV42-09
```
