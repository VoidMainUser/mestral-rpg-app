# FIX-PT-K · Resumo (1 tela)

**O que mudou:** 2 strings no overlay (`subclasses/fiend-patron` f4, `subclasses/thief` f2) + `glossario.json` `regras.fase8` (3) `dados.js:34-104`, (6) só `Nature's Ward`, **(9) nova** com a decisão de léxico + manifest regenerado (LF) + `ids-fase8.md` (coluna «prosa (chars EN → PT)», 80/80 linhas) + `README.md:3`, `:229`, `:261` e `proposta.md:3` (1.326/1.326, 14 categorias, fases 1–8).

| REV42 | O que era | Correção |
|---|---|---|
| 06a (P) | `ids-fase8.md`: 80 chars **EN** rotulados como `descricaoPt` (ex.: `champion` 308c) | cabeçalho «prosa (chars EN → PT)» nas 5 tabelas + 80/80 linhas `NNNc EN → MMMc PT` (`champion` 308c EN → 336c PT; `brave` 86 → 98; `stonecunning` 342 → 395) + nota de método (`:5`) |
| 06b (P) | `regras.fase8` (3) citava `dados.js:35-105` e (6) `Mindless Rage` como exemplo | `:34-104` (real: `CLASSES` = `:34-104`); exemplo só `Nature's Ward` (`Mindless Rage` é `features[].name` de `path-of-the-berserker`, 0× no corpo PT) |
| 08 (P) | `fiend-patron` «gaste um espaço de magia de **Magia de Pacto**» | «gaste um espaço de **Magia de Pacto**» — 1 string (`:6825`); EN `expend a Pact Magic spell slot` |
| 09 (P) | `thief` «**Ataque Furtivo** (Custo: 1d6)» para `Stealth Attack` | «**Ataque da Furtividade** (Custo: 1d6)» — 1 string (`:6882`) **+ decisão em `regras.fase8` (9)**: «Ataque Furtivo» fica para *Sneak Attack* (0× no snapshot) |
| 03 | `README.md:3`/`:229`/`:261` e `proposta.md:3` com «432 entradas / fases 4–5 só EN» | **1.326 entradas** (catálogo completo, 14 categorias), fases 1, 1b, 2, 3, 4, 5c, 6, 7, 7b e 8 com revisão independente (`revisao-fase1`…`revisao-fase8`); produção mantida como está (**v14** = 432) |

**Drift/decisão:** apliquei «Ataque da Furtividade» e registrei em `regras.fase8` (9) (opção recomendada pelo PT-22); a coluna do `ids-fase8.md` ganhou os dois números (EN → PT) em vez de só o PT; docs distinguem repositório (1.326) de produção (v14, 432).

**Verificação:** `catalog-ptbr --write` (manifest `623aff35…`, `sha256 57d12e95…`, 973192 B) · `--check` 1326/1326 exit 0 · `i18n-lint` 1326/1326 exit 0 · `npm test` **35/35 arquivos · 347/347** · auditoria própria: 2 entradas alteradas (1.324 `deep-equal`), glossário só `regras.fase8`, `ids-fase8.md` 80/80 EN+PT, snapshot `20cab21f…` intocado, LF, sem push.

**Aberto (fora do DESTINO):** `regras.fase8` (1) superada pelo `5066310` (validador já aceita os paths aninhados; prosa de `classes`/`backgrounds` segue EN — card de conteúdo); `README.md:227` («Última entrega registrada») ainda cita PT-9/fase 3.

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\00-index.md
 -> índice da pirâmide
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\02-analysis\mapa-codigo-doc.md
 -> evidência dupla (arquivo:linha × EN do snapshot)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\03-dossiers\validacao.md
 -> saídas reais
```
