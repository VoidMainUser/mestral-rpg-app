# FIX-PT-G · Polimentos do PT-14 (fase 5c — monstros CR > 5) — índice da pirâmide

- **Escopo:** aplicar os `REV37-01…05` do relatório do PT-14 (`app\docs\fase-b\traducao-srd\revisao-fase5c.md`, commit `2e09852`, **APROVADO — 0 B · 0 A · 5 P**) no DESTINO do catálogo/evidência. **5 de 5 aplicados**.
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `2e09852` · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay `497.145 B` / `f232039d…` → `497.187 B` / `ee3b3663…` (19 strings em 19 campos) · glossário `46.827 B` / `089ccbaf…` → `47.760 B` / `4b6edd3c…` (`regras.fase5` (12)) · manifesto `bytes 497187` / `ee3b3663…` / `c8ef01e6…` (327 B).
- **Leitor:** revisor do PT-14b e orchestrator.
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-g.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 773/773 ok · `i18n-lint.mjs` 773/773 ok · `cd app\server && npm test` 35 arquivos / 323/323. Commit local, sem push.
- **Fora do recorte:** REV34-01/REV34-07 (`textoSrd`/«Ações especiais», `app\web\src\screens\Biblioteca.jsx` — card de UI); nenhum código tocado.
