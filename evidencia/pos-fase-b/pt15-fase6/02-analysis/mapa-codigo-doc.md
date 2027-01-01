# PT-15 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 5 = «Resto» (`spells` nv 4–9 = 156 · ≈25,3 mil palavras) e pode ser quebrada em 5a–5d | `app/docs/fase-b/traducao-srd/proposta.md:59`, `:64` (recorte de nível em `:40`) | `app/server/catalog/srd-5.2.1.json` → `categories.spells` 339; `level` ≥ 4 = **156** (34+38+31+20+17+16) |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `app/server/src/catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS`), `:148` (`overlay_invalid_key`) — 156 entradas novas só com `nomePt`/`descricaoPt`/`campos` |
| `higher_level` é campo de prosa escalar e vai em `campos` (nunca em `descricaoPt`) | `proposta.md:89,104` | `app/server/src/catalog-i18n.js:40-42` (`OVERLAY_PROSE_FIELDS` inclui `higher_level`), `:122` (`OVERLAY_PROSE_FIELDS.includes(path)`); 44/156 magias com `campos.higher_level` |
| `description` escalar → `descricaoPt`; `description` como array (itens mágicos) é outra categoria | `proposta.md:82-98` | `srd-5.2.1.json` → `categories.spells[*].description` 156/156 string → 156 `descricaoPt` |
| `nomePt` só é aceito em nome canônico com aprovação; nome canônico EN exigido no PT | `proposta.md:154,167` | `app/server/scripts/i18n-lint.mjs:128` (`nome_canonico_ausente`), `:166-168` (`nome_canonico_sem_aprovacao`); `nomes-canonicos-EN.json:7-18` (nenhum dos 10 nomes ocorre no recorte); `spells/fireball` segue sem `nomePt` |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json`: `regras.fase6` `:19`; 13 termos novos `:769-846` (`Border Ethereal` `:770` … `Elemental Planes` `:842`); `ocorrencias.aplicaSe` `:869`, `recontadoEm` `:870`, `card` `:871`; sigla `PO` `:932`; `termos` **151** |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `app/server/scripts/i18n-lint.mjs:100-131` (`checkProsePair`), `:135-199` (`lintOverlayInvariants`), `:218-240` (`lintCatalogDir`) — rodou em 929/929 |
| Overlay lido em runtime (`i18n` aditivo, registro não mutado) | `proposta.md:110` | `app/server/src/catalog.js:443` (`applyOverlayEntry`); `catalog.js:12` (import); probe: `spells/wish.i18n.nomePt === 'Desejo'` (sem `campos`), `spells/banishment.i18n.campos.higher_level` string + `banishment.higher_level` EN intacto, `spells/geas` sem `nomePt`, `spells/clone` sem `campos`, `monsters/aboleth` com 11 campos (intacto) |
| Bloco `campos.higher_level` renderizado pela UI | `proposta.md:118` | `app/web/src/screens/Biblioteca.jsx:176` (`higher_level: 'Nível superior (higher_level)'`) — nenhuma mudança de UI foi necessária nesta fase |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-174`: `REAL_ENTRIES` 929 (`:132`), `spells/` **339** (`:138`), prefixos (`:147-157`); comportamento fase 6 (`:219-236`) |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62-68` (`checked` 929), `:188-191` (CLI `invariantes ok: 929/929`) |
| Overlay = `id → {nomePt, descricaoPt, campos}`; id = `spells/<index>`; entradas novas no fim, em ordem de (nível, `index`) | `proposta.md:74,82-98` | `catalog.pt-BR.json`: `spells/arcane-eye` `:4860` … `spells/wish` `:5609` (fim do arquivo); amostras: `spells/geas` `:5126` (sem `nomePt`), `spells/banishment`, `spells/giant-insect` (bloco de estatísticas em `higher_level`), `spells/prismatic-wall` (tabela de 7 camadas) |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 c949f6a5a6c3…`, `bytes 668164`, `entries 929`; arquivo `122bca568511…`, 327 B, LF); gerado por `app/server/scripts/catalog-ptbr.mjs:78-79` (`buildOverlayManifest` / `writeFileSync`) |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` (1.966.533 B) = `catalog/manifest.json.snapshot.sha256` |
| Referência a outra magia no corpo usa o `nomePt` do overlay (fase 2 e fase 6) | `proposta.md:156` | `spells-pt-map-all.json` (332 nomes = 176 da fase 2 + 156 da fase 6); ex.: `spells/forbiddance` «como os criados pela magia Portão» (Gate) e «pela magia Deslocamento Planar» (Plane Shift); `spells/befuddlement` «Restauração Maior, Curar ou Desejo»; `spells/prismatic-wall` «Dissipar Magia» 2=2; `spells/disintegrate` «Ressurreição Verdadeira ou Desejo» |
| Convenção de bloco de estatísticas em spell (`CA/PV/MOD/RES/ND/BP`) | — | `spells/find-steed` `campos.higher_level` (fase 2, overlay) replicado em `spells/giant-insect`, `spells/summon-dragon`, `spells/animate-objects`; `glossario.json` → `siglas.itens` (`MOD`, `RES`, `XP`, `ND`, `BP`) |

## Convenções aplicadas
- `descricaoPt` = `description` EN traduzido; `campos.higher_level` = `higher_level` EN traduzido (44 magias, sem cabeçalho próprio — igual à fase 2); `nomePt` nas 153 fora dos auto-homônimos.
- Forma do EN preservada nos 200 campos (duas direções): dados, números, `\n` (438=438), separadores `\n  `/`\n   ` (6 campos com 3 espaços, 0 divergentes), `\n\n` (4 campos), tabelas em texto (12 campos, 292 `|`), `•` (5 campos, 27), `—` (8 EN → 27 PT), `;` `/` `+` `:`; 0 `**`/`*`; 0 apóstrofo curvo (EN 0); espaço inicial em 8 descrições.
- Vocabulário das fases 1a/2/1b/3/4/5c reutilizado: condições PT-3, «teste de resistência de X», «CD N», «CA/PV», «vantagem/desvantagem», «jogada de ataque», «Deslocamento», «luz plena»/«luz penumbra», «pés sem conversão», tipos de dano, formas de área, ações 2024 com «ação de …», «espaço de magia», «CD de resistência de magia», «atributo de conjuração», «ação bônus», «reação».
- Fórmulas da fase 2: «Você pode escolher uma criatura adicional como alvo para cada nível de espaço de magia acima de 4.», «O dano aumenta em 1d8 para cada nível de espaço de magia acima de 4.», «deve ser bem-sucedido em um teste de resistência de X ou fica com a condição Y pela duração», «em uma falha ou metade desse dano em um sucesso», «repete o teste de resistência no fim de cada um dos seus turnos, encerrando a magia em si mesmo em um sucesso».
- Nomes de magias nv 0–3 e nv 4–9 em PT quando citados no corpo; nomes canônicos EN nunca traduzidos; nomes de opção com maiúscula como no EN.

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt15-fase6.md` · `evidencia/pos-fase-b/pt15-fase6/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/catalog/pt-BR/nomes-canonicos-EN.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.

## SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md`
 -> fases (§3, linhas 52-64), quebra da fase 5 (linha 64), recorte de nível (linha 40), formato do overlay (§4), glossário (§5), lint (§6.3).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json`
 -> snapshot SRD 5.2.1 (339 magias; 156 com `level` ≥ 4) — somente leitura.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\ids-fase6.md`
 -> os 156 ids por nível, `name` EN, `nomePt` e presença de `higher_level`.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\validacao.md`
 -> saídas reais dos scripts/probe, baseline e ajuste dos testes, verificação editorial 200/200.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\amostras-e-anomalias.md`
 -> 3 amostras EN → PT (descrição, `higher_level` e bloco de estatísticas), anomalias do EN preservadas e as 34 harmonizações editoriais.
