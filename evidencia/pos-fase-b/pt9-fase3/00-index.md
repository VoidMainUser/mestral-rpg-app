# PT-9 · Fase 3 (equipment — armas e equipamento) — índice da pirâmide

- **Escopo:** tradução PT-BR (overlay) dos **182** registros de `equipment` da proposta aprovada `app\docs\fase-b\traducao-srd\proposta.md:57` (fase 3 = «Armas e equipamento»): 182 `nomePt` (51 armas/armaduras + 82 itens com prosa + 49 ferramentas/focos/munição) e 82 `descricaoPt` (itens com `description` no snapshot).
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay sha256 `7fefcf09d6c3…` (432 entradas = 15 condições + 183 magias nv 0–3 + 52 da fase 1b + 182 equipamentos).
- **Leitor:** revisor (card de revisão da fase 3) e dono do projeto.
- **Evidência completa (espelho):** `evidencia\pos-fase-b\pt9-fase3.md`.
- **Camadas:** [resumo](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [ids 182](03-dossiers/ids-fase3.md) · [validação](03-dossiers/validacao.md) · [amostras e anomalias](03-dossiers/amostras-e-anomalias.md).
- **Validação:** `catalog-ptbr.mjs --check` 432/432 ok · `i18n-lint.mjs` 432/432 ok · `npm test` 35 arquivos / 311/311. Commit local, sem push.
- **Pendências:** fases 4–5 da proposta (monsters CR ≤ 5 251, resto 643); `equipment/lance` `notes` (array) só EN por limite do validador; docs de estado (`README.md:3`, `:261`, `proposta.md:3`) ainda dizem «198 entradas / 52 só EN» (drift registrado, fora do DESTINO).
