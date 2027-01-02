# FIX-PT-L · Polimentos do R-PT-23 — REV43-01 (célula da evidência) e REV43-02 (concordância no Bardo) — índice da pirâmide

- **Escopo:** aplicar os 2 polimentos abertos pelo R-PT-23 (`app\docs\fase-b\traducao-srd\revisao-fase8c.md`, commit `f040863`; **REV42-02 CORRIGIDO · 0 B · 0 A · 2 P**) no DESTINO autorizado. **2 de 2 aplicados.**
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `f040863` (`docs(review): verificacao do PT-23 (prosa aninhada)`) · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado, 1.966.533 B) · overlay `998.488 B` / `8c168ef0…` → **`998.488 B` / `045ddbfa…`** (1 string em 1 entrada; 1.325/1.326 `deep-equal` ao HEAD) · glossário `113.296 B` / `98073262…` → **`114.001 B` / `30807f48…`** (só `regras.fase8b`: item (12) novo; (1)–(11) e `termos` 225 intactos) · manifesto `eb10ac93…` → **`5edb3de4…`** (328 B, `sha256 045ddbfa…`, `bytes 998488`, `entries 1326`).
- **Leitor:** orchestrator / revisor do PT-23b / dono do projeto.
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-l.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 1326/1326 ok (exit 0) · `i18n-lint.mjs` 1326/1326 ok (exit 0) · `cd app\server && npm test` 35 arquivos / **347/347** · round-trip JSON `True`, LF, 0 CR · `git diff --numstat` 1/1 em cada um dos 5 arquivos · commit local, sem push.
- **Aberto:** nada do card — os 2 polimentos fecham o R-PT-23. Fora do DESTINO (intocado de propósito): `revisao-fase8c.md` (texto datado), `traits/versatile:7401` («Habilidoso é recomendado.» — singular correto).

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-l.md
 -> evidência completa (placar REV43, antes → depois, glossário, validação, decisões)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-l\01-summary\resumo-docs.md
 -> resumo em 1 tela
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-l\02-analysis\mapa-codigo-doc.md
 -> arquivo:linha, EN do snapshot, convenções, arquivos alterados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-l\03-dossiers\validacao.md
 -> saídas reais dos comandos e da auditoria própria
```
