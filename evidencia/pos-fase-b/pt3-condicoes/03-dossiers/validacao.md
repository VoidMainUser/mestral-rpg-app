# Dossiê — validação executada (PT-3)

Comandos reais (2026-12-31, Windows, a partir de `app\server` salvo indicação):

## 1 · Validador do overlay (PT-1)

```
node scripts/catalog-ptbr.mjs --write
# manifest escrito: pt-BR\manifest.pt-BR.json (15 entradas, sha256 7e8850543820…)
node scripts/catalog-ptbr.mjs
# overlay valido: 15 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto
#   - conditions/blinded … conditions/unconscious (15 ids)
```

Manifesto final: `sha256 7e8850543820ce7fee1d2a5370cc4e88978fb038cfd9c0533a8201b5a7a9c959`, `bytes 8591`, `entries 15`, `sourceSnapshotSha256 20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`. Snapshot conferido por hash: **1.966.533 bytes, sha256 idêntico ao pin** (intocado). Arquivo LF, sem HTML, `nomePt`/`descricaoPt` dentro dos limites do validador.

## 2 · Suíte do servidor

```
cd app\server && npm test
# Test Files  1 failed | 30 passed (31)
# Tests       2 failed | 216 passed (218)
```

As 2 falhas são **esperadas após o PT-3** e **não são regressão de mecânica** — são asserts da fase 0 («overlay real vazio») escritos no PT-1:

| Teste | Linha | Esperado (PT-1) | Real (PT-3) | Correção mínima (dono do teste, fora deste lane) |
|---|---|---|---|---|
| `overlay real valida, tem 0 entradas…` | `test/catalog-i18n.test.js:129,134,142,152` | `entries.size === 0`, `entries: 0` | `15` | Atualizar para 15 (ou contar as condições) |
| `snapshot continua…; busca EN e alias intactos` | `test/catalog-i18n.test.js:182` | `prone` sem `i18n` (`hasOwn === false`) | `prone.i18n = {nomePt:'Caído', …}` | Trocar o assert para o merge esperado |

Baseline PT-1 era 218/218 com overlay vazio; com conteúdo, o resultado correto é 216/218 + estes 2 asserts atualizados. **Não editei código/teste** (card: «não toque em código») — fica registrado aqui e no comment para o PT-4/dono.

## 3 · Runtime (busca EN+PT, merge aditivo)

```
getCatalogEntry('conditions','prone').name === 'Prone'            (EN intacto)
getCatalogEntry('conditions','prone').i18n.nomePt === 'Caído'     (PT presente)
getCatalogEntry('conditions','prone').description = EN do snapshot (record intocado)
searchCatalog({q:'prone', type:'conditions'})[0] = prone/Prone/Caído  (EN direto vence)
searchCatalog({q:'caido', type:'conditions'})    = prone/Prone/Caído  (PT encontra)
```

## 4 · Revisão editorial (antes de fechar)

Releitura integral das 15 descrições PT: consistência de termos do glossário (vantagem/desvantagem, teste de resistência/habilidade, jogada de ataque, deslocamento, iniciativa, concentração, descanso longo, acerto crítico), concordância de gênero/número, ausência de anglicismo desnecessário (sobraram só «d20» como nome de teste e os `nomePt` já consagrados na ficha), negrito/estrutura preservados, 100% dos ids (15/15). Ajustes feitos nessa passada: pronome em `charmed` («atingi-lo»), condicional em `prone` («for 0»).

## 5 · Git

- Alterados neste card: `app/server/catalog/pt-BR/catalog.pt-BR.json`, `app/server/catalog/pt-BR/manifest.pt-BR.json`, `evidencia/pos-fase-b/pt3-condicoes/**` (+ espelho `pt3-condicoes.md`).
- Não tocados: snapshot, `manifest.json`, código, testes, `glossario.json` (já existia do PT-1; nenhuma entrada nova foi necessária), `nomes-canonicos-EN.json`, `app\web\`, original.
- Sobra pré-existente de outro worker: `ux/24-barra-topo-icones/` (untracked) — não incluída no commit.
