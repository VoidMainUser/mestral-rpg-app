# PT-11 · Fase 4 (monstros comuns — CR ≤ 5) — índice da pirâmide

- **Escopo:** tradução PT-BR (overlay) dos **251** monstros com `challenge_rating` ≤ 5 de `monsters` (341 no total) — fase 4 da proposta aprovada `app\docs\fase-b\traducao-srd\proposta.md:58` («Monstros comuns (CR ≤ 5) — `monsters` CR 0–5 (251 de 341): `special_abilities`, `actions`, `reactions`, `legendary_actions`»): **251/251** com `campos` (773 textos de prosa) e **245 `nomePt`** (6 sem nome PT: owlbear, wight, ghast, stirge, dretch, grimlock).
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay sha256 `77335d4ec33a…` (**683 entradas** = 15 condições + 183 magias nv 0–3 + 52 da fase 1b + 182 equipamentos + 251 monstros CR ≤ 5).
- **Leitor:** revisor (card de revisão independente da fase 4) e dono do projeto.
- **Evidência completa (espelho):** `evidencia\pos-fase-b\pt11-fase4.md`.
- **Camadas:** [resumo](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [251 ids](03-dossiers/ids-fase4.md) · [validação](03-dossiers/validacao.md) · [amostras e anomalias](03-dossiers/amostras-e-anomalias.md).
- **Validação:** `catalog-ptbr.mjs --check` 683/683 ok · `i18n-lint.mjs` 683/683 ok · `npm test` 35 arquivos / 323/323. Commit local, sem push.
- **Pendências:** fase 5 (643 registros: magic-items 277 · spells nv 4–9 156 · monsters CR > 5 90 · classes/subclasses/subspecies/backgrounds/traits 129); nomes de habilidade/ação (`name`) seguem em EN (o validador só aceita `.desc`); docs de estado (`README.md:3`, `:261`, `proposta.md:3`) ainda com «198 entradas / 52 só EN» (drift registrado, fora do DESTINO).
