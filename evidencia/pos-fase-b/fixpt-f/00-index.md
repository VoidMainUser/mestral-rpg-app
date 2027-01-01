# FIX-PT-F · Ajustes do PT-12 (fase 4 — monstros CR ≤ 5) — índice da pirâmide

- **Escopo:** aplicar os `REV34-01…08` do relatório do PT-12 (`app\docs\fase-b\traducao-srd\revisao-fase4.md`, commit `263da27`, AJUSTES — 0 B · 1 A · 7 P) no DESTINO do catálogo/evidência. **6 aplicados** (REV34-02…06, REV34-08); **2 fora de escopo** por serem código `app\web` (REV34-01 atrito, REV34-07).
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `263da27` · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay sha256 `77335d4e…` → `71279911…` · glossário `f44d24d8…` → `5e88ad24…`.
- **Leitor:** revisor do PT-12b (`t_494f8a88`) e orchestrator (para abrir o card de UI de REV34-01/07).
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-f.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md) · [recontagem das 3 notas](03-dossiers/recontagem-notas.md) · [fora de escopo (web)](03-dossiers/fora-de-escopo-web.md).
- **Validação:** `catalog-ptbr.mjs --check` 683/683 ok · `i18n-lint.mjs` 683/683 ok · `cd app\server && npm test` 35 arquivos / 323/323 (igual ao PT-12). Commit local, sem push.
- **Fora do recorte:** REV34-01 e REV34-07 (código `app\web\src\screens\Biblioteca.jsx`, 2 achados) — registrados para card de UI; `corrida inicial` (2 campos) mantido (o PT-12 não marcou).
