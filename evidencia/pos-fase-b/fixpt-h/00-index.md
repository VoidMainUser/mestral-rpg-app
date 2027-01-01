# FIX-PT-H · Ajustes do PT-16 (fase 6 — magias nv 4–9) — índice da pirâmide

- **Escopo:** aplicar os `REV38-01…07` do relatório do PT-16 (`app\docs\fase-b\traducao-srd\revisao-fase6.md`, commit `8445a1a`, **AJUSTES — 0 B · 1 A · 6 P**) no DESTINO do catálogo/evidência. **6 de 7 aplicados** (REV38-02…07); REV38-01 é teste e2e (`app\e2e`) e fica para card de código — não tocado.
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `8445a1a` · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay `668.164 B` / `c949f6a5…` → `668.126 B` / `30c74bdd…` (14 trocas de string em 6 campos; 6/6 linhas) · glossário `58.869 B` / `4489651f…` → `60.526 B` / `09e32e0e…` (`regras.fase6` (12)) · manifesto `bytes 668126` / `30c74bdd…` / `35ccfaf6…` (327 B).
- **Leitor:** revisor do PT-16b e orchestrator.
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-h.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 929/929 ok · `i18n-lint.mjs` 929/929 ok · `cd app\server && npm test` 35 arquivos / 323/323. Commit local, sem push.
- **Fora do recorte:** REV38-01 (`app\e2e\tests\18-pt2-traducao.spec.mjs:85-115`, exemplo «sem tradução» = `spells/wish`) — card de e2e; nenhum código tocado.
