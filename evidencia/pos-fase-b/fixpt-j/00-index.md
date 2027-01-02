# FIX-PT-J · Polimentos do PT-20 (fase 7b — magic-items M–Z) — índice da pirâmide

- **Escopo:** aplicar os `REV41-01…08` do relatório do PT-20 (`app\docs\fase-b\traducao-srd\revisao-fase7c.md`, commit `23657cb`, **APROVADO — 0 B · 0 A · 8 P**) no DESTINO do catálogo/evidência. **8 de 8 aplicados** (léxico, caixa, tabela e evidência; nada fora de escopo neste card).
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `b7baa4e` (FIX-E2E18b; overlays 1206) · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado, 1.966.533 B) · overlay `912.458 B` / `7f91e2cd…` (1206) → `912.458 B` / `0cf62e6a…` (35 trocas de string em 12 campos; 12/12 linhas) · glossário `87.262 B` / `2eaa9c14…` (190 termos) → `90.129 B` / `8384014b…` (191 termos; `regras.fase7b` (23), termo `Neutral evil`, `nota` de `bead`) · manifesto `efe12e02…` → `f414151e…` (328 B, `sha256 0cf62e6a…`, `bytes 912458`).
- **Leitor:** revisor do PT-20b / orchestrator (não há pendência de código aberta por este card).
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-j.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 1206/1206 ok (exit 0) · `i18n-lint.mjs` 1206/1206 ok (exit 0) · `cd app\server && npm test` 35 arquivos / 325/325 · paridade EN×PT nos 154: 0 issue · templates EN-idênticos: 0 divergência · commit local, sem push.
- **Fora de escopo (não tocado):** REV40-02 (`app\server\scripts\i18n-lint.mjs:80-85` — não lê `desc` array em `magic-items`, card de lint); REV40-01 já resolvido no `b7baa4e` (`app\e2e`); docs de estado (`README.md:3`, `:261`, `proposta.md:3`) com drift de contagens; `Exaustão` em monstros (Observação 4 do PT-20).

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j.md
 -> evidência completa (placar REV41, antes → depois, glossário, validação, decisões)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\01-summary\resumo-docs.md
 -> resumo em 1 tela
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\02-analysis\mapa-codigo-doc.md
 -> arquivo:linha, EN do snapshot, convenções, arquivos alterados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\03-dossiers\validacao.md
 -> saídas reais dos comandos e da auditoria própria
```
