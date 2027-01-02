# FIX-PT-L · resumo (1 tela)

**O que mudou:** 2 polimentos do R-PT-23 aplicados — **REV43-01** (`evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md:20`: célula «Registros» de `proficiency_choices[].desc` «11 classes + 4 backgrounds» → **«12 classes + 1 background (`soldier`) = 13»**; caminhos 15, EN 1.153, PT 1.227 intactos) e **REV43-02** (`catalog.pt-BR.json:6736`, `classes/bard` `spellcasting.info[0].desc[0]`: «Luzes Dançantes e Zombaria Cruel são **recomendadas**» → «**recomendados**»; 6/6 frases de truques agora «recomendados», 7/7 de magias «recomendadas») **+ regra fixada** em `glossario.json:23` (`regras.fase8b` item **(12)**: concordar com o substantivo regente — «truques» → «recomendados», «magias» → «recomendadas»; singular natural em `traits/versatile`).

**Outros arquivos:** `manifest.pt-BR.json` regerado (`sha256 045ddbfa…`, 328 B, LF; `bytes 998488`, `entries 1326` iguais) e `app\docs\fase-b\traducao-srd\proposta.md:3` (sha do overlay citado: `8c168ef0…` → `045ddbfa…` — drift criado por este card). Evidência nova: `evidencia\pos-fase-b\fixpt-l.md` + esta pirâmide.

**Drift encontrado:** 2 (os próprios REV43-01 e REV43-02) + 1 derivado (`proposta.md:3`, corrigido). **Decisões:** regra de concordância = substantivo regente (a do card; a alternativa «concordar com os nomes das magias» em `revisao-fase8c.md:65` foi descartada); célula da tabela nomeia o background (não só «13»).

**Verificação (real, 2027-01-02):** `i18n-lint.mjs` 1326/1326 exit 0 · `catalog-ptbr.mjs --check` 1326/1326 exit 0 · `npm test` **35/35 arquivos · 347/347** · round-trip JSON `True` (overlay, glossário, manifesto), 0 CR · snapshot `20cab21f…` intocado · 0 em `src`/`scripts`/`test`/`web`/`e2e`. **Commit local** `fix(catalog): polimentos do R-PT-23 (evidencia e concordancia do bardo)`; sem push.

**Aberto:** nada do card. Fora do DESTINO (intocado): `revisao-fase8c.md` (datado), `traits/versatile:7401`.

Ver: [índice](../00-index.md) · [mapa doc↔código](../02-analysis/mapa-codigo-doc.md) · [validação](../03-dossiers/validacao.md)
