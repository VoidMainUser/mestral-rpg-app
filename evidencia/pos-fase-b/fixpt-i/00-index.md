# FIX-PT-I · Ajustes do PT-18 (fase 7 — magic-items A–L) — índice da pirâmide

- **Escopo:** aplicar os `REV40-01…07` do relatório do PT-18 (`app\docs\fase-b\traducao-srd\revisao-fase7.md`, commit `9c75a38`, **AJUSTES — 0 B · 2 A · 5 P**) no DESTINO do catálogo/evidência. **5 de 7 aplicados** (REV40-03…07, todos de conteúdo/evidência); REV40-01 (e2e) e REV40-02 (lint) são código/teste e ficam para card — não tocados.
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `2821d4d` (PT-19, M–Z) · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay `912.462 B` / `833502ab…` (1206) → `912.458 B` / `7f91e2cd…` (14 trocas de string em 8 campos; 8/8 linhas) · glossário `86.642 B` / `faa51a81…` → `87.262 B` / `2eaa9c14…` (`regras.fase7` (12)/(14)) · manifesto `bytes 912458` / `7f91e2cd…` / `efe12e02…` (328 B).
- **Leitor:** revisor do PT-18b / orchestrator (precisa do card de e2e — ver §5).
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-i.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 1206/1206 ok · `i18n-lint.mjs` 1206/1206 ok · `cd app\server && npm test` 35 arquivos / 325/325 · e2e spec `18` (não tocada, evidência) **12 passed · 2 failed** → REV40-01 reaberto por regressão do PT-19. Commit local, sem push.
- **Fora do recorte:** REV40-01 (`app\e2e\tests\18-pt2-traducao.spec.mjs` — `vorpal-sword` foi traduzido pelo PT-19) e REV40-02 (`app\server\scripts\i18n-lint.mjs:80-85` — não lê `desc` array); nenhum código/teste tocado.
