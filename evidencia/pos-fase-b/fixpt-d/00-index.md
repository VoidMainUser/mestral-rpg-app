# FIX-PT-D · Glossário da fase 2 (contagem na prosa + siglas de find-steed) — índice da pirâmide

- **Escopo:** fechar os 2 polimentos do PT-6 (`app\docs\fase-b\traducao-srd\revisao-fase2.md`, commit local `30fd786`) no glossário da fase 2: **REV21-02** (`ocorrenciasSnapshot` de 5 dos 36 termos novos, recontado na prosa) e **REV21-03** (siglas `MOD`/`RES`/`XP`/`ND`/`BP` do bloco de estatísticas de `spells/find-steed`).
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `30fd786` · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado) · overlay `app\server\catalog\pt-BR\catalog.pt-BR.json` sha256 `fac5ae12…` (intocado) · `glossario.json` sha256 `983155ba…` → `227488f3…`.
- **Leitor:** revisor (PT-6b, `t_d7802841`) e dono do projeto.
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-d.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [contagem na prosa (36 termos)](03-dossiers/contagem-prosa.md) · [siglas de find-steed](03-dossiers/siglas-find-steed.md) · [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 198/198 ok · `i18n-lint.mjs` 198/198 ok · `cd app\server && npm test` 32 arquivos / 235/235 (antes e depois). Commit local, sem push.
- **Fora do recorte:** REV21-01 (spec e2e `18`) é do FIX-PT-C; a contagem dos 24 termos da fase 1 não foi recontada.
