# PT-13 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 5 = «Resto» (643 registros: magic-items 277 · spells nv 4–9 156 · monsters CR > 5 90 · 129 various) e pode ser quebrada em 5a–5d | `app/docs/fase-b/traducao-srd/proposta.md:59`, `:64` (recorte de CR em `:41`) | `app/server/catalog/srd-5.2.1.json` → `categories.monsters` 341; `challenge_rating` > 5 = **90** (CR 6=11, 7=6, 8=10, 9=8, 10=6, 11=7, 12=2, 13=8, 14=3, 15=4, 16=5, 17=4, 19=1, 20=3, 21=4, 22=2, 23=3, 24=2, 30=1) |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `app/server/src/catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS`), `:148` (`overlay_invalid_key`) — 90 entradas novas só com `nomePt`/`campos` |
| Paths de prosa permitidos nos arrays de monstro: `.desc`/`.description` em `special_abilities`, `actions`, `reactions`, `bonus_actions`, `legendary_actions`, `features` | `proposta.md:104` | `app/server/src/catalog-i18n.js:46-56` (`OVERLAY_PROSE_ARRAYS`, `PROSE_ARRAY_PATH`); `:54-56` — `name` dos blocos não tem path; `:126` resolve o path no snapshot |
| `monsters` não tem `description`/`summary`/`higher_level`; prosa em `*.desc` | — | `srd-5.2.1.json` → `categories.monsters[*]`: 341/341 sem `description`; **617** itens com `desc` no recorte (159+330+11+32+85) |
| `legendary_actions` deixa de ser exceção: 85 campos em 31 monstros (fase 4 tinha 2 campos em 1 monstro) | `proposta.md:58` | `catalog-i18n.js:50` (`legendary_actions` em `OVERLAY_PROSE_ARRAYS`); overlay `monsters/adult-red-dragon` `legendary_actions[0].desc`…`:3932` |
| `nomePt` só é aceito em nome canônico com aprovação; nome canônico EN exigido no PT | `proposta.md:154,167` | `app/server/scripts/i18n-lint.mjs:166-168` (`nome_canonico_sem_aprovacao`), `:123-130` (`nome_canonico_ausente`); `nomes-canonicos-EN.json:7-18` (`Tarrasque` na lista → `monsters/tarrasque` sem `nomePt`); `Fireball` 1=1, `Shield` 3=3, `Cure Wounds` 3=3, `Magic Missile` 1=1 |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json`: `regras.fase5` `:18`; 17 termos novos `:667-766` (`to hit with spell attacks` `:667` … `weaknesses` `:763`; `Somatic` `:739`); `ocorrencias.aplicaSe` `:790`, `card` `:792`; `termos` 138 |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `app/server/scripts/i18n-lint.mjs:100-131` (`checkProsePair`), `:135-200` (`lintOverlayInvariants`), `:218-240` (`lintCatalogDir`) — rodou em 773/773 |
| Overlay lido em runtime (`i18n` aditivo, registro não mutado) | `proposta.md:110` | `app/server/src/catalog.js:443` (`applyOverlayEntry`); probe: `monsters/adult-red-dragon.i18n.nomePt === 'Dragão vermelho adulto'` (8 campos), `actions[0].desc` do snapshot intacto; `monsters/aboleth` com `campos` e sem `nomePt`; `magic-items/armor` sem `i18n` |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-174`: `REAL_ENTRIES` 773 (`:132`), `monsters/` **341** (`:143`), prefixos (`:154`); comportamento fase 5c (`:236-256`) |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62-68` (`checked` 773), `:188-191` (CLI `invariantes ok: 773/773`) |
| Overlay = `id → {nomePt, campos}`; id = `monsters/<index>`; entradas novas no fim, em ordem de `index` | `proposta.md:74,82-98` | `catalog.pt-BR.json`: `monsters/aboleth` `:3818` … `monsters/young-white-dragon` `:4851` (fim do arquivo); amostras: `monsters/adult-red-dragon` `:3932`, `monsters/ancient-gold-dragon` `:4043`, `monsters/dragon-turtle` `:4239`, `monsters/lich` `:4407`, `monsters/tarrasque` `:4665`, `monsters/vampire-vampire` `:4733` |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 f232039dae6b…`, `bytes 497145`, `entries 773`; arquivo `fa6cbea74218…`, 327 B — blob/manifesto LF de `fa1427d`, ver REV37-05); gerado por `app/server/scripts/catalog-ptbr.mjs:69-81` |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` (1.966.533 B) = `catalog/manifest.json.snapshot.sha256` |
| Rótulo de UI da categoria e render de `campos` | — | `app/server/src/rulesets/dnd5e-2024/catalog-data.js:36-38` (`type: 'monsters'` → `label: 'Monstros'`); `app/web/src/screens/Biblioteca.jsx:188` (`Object.entries(i18n.campos || {})`) já monta um bloco por path — nenhuma mudança de UI foi necessária nesta fase |
| Magia da fase 2 usada no corpo do texto do monstro; nv 4+/canônica em EN | `proposta.md:156` | `spells-pt-map.json` (176 nomes, gerado do overlay: `spells/*` com `nomePt`) — ex.: `monsters/adult-bronze-dragon` «Raio Guia (versão de nível 2)»; `monsters/adult-red-dragon` «Raio Escaldante»; `monsters/pit-fiend` «Fireball» (canônica) e «Hold Monster» (nv 5, EN) |

## Convenções aplicadas
- `campos["<array>[i].desc"]` = `desc` EN traduzido; `nomePt` só quando a mesa brasileira fala o nome em PT (65/90); 0 `descricaoPt`.
- Forma do EN preservada nos 617 campos (duas direções): dados, números, sinais `−2` (U+2212), `1–5` (U+2013), `—` (U+2014), `5+`/`20+`, `;` `+` `/` `:`; 0 `**` e 0 `\n` (o EN também não tem); 0 apóstrofo curvo no PT (EN tem 182).
- Vocabulário das fases 1a/2/1b/3/4 reutilizado: condições PT-3, «teste de resistência de X», «CD N», «CA/PV», «vantagem/desvantagem», «jogada de ataque», «Deslocamento», «luz plena», «pés sem conversão», tipos de dano, formas de área, ações (2024) com «ação de …», `Shape-Shift` (nome em EN) → «se transforma em».
- Cabeçalhos e fórmulas da tabela de `regras.fase4` (Jogada de ataque…, Acerto, Falha, Sucesso, Primeira/Segunda falha, Falha ou sucesso, Acerto ou erro, Gatilho, Resposta).
- Nomes de habilidade/ação em EN (não há path para `name`), sujeito do monstro em minúscula com o gênero do `nomePt` («o dragão», «a naga», «a múmia»), nome de magia da fase 2 em PT.

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt13-fase5.md` · `evidencia/pos-fase-b/pt13-fase5/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/catalog/pt-BR/nomes-canonicos-EN.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.

## SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md`
 -> fases (§3, linhas 52-64), quebra da fase 5 (linha 64), recorte de CR (linha 41), formato do overlay (§4), glossário (§5), lint (§6.3).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json`
 -> snapshot SRD 5.2.1 (341 monstros; 90 com CR > 5) — somente leitura.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5\03-dossiers\ids-fase5c.md`
 -> os 90 ids, CR, tipo, `nomePt` e nº de campos.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5\03-dossiers\validacao.md`
 -> saídas reais dos scripts/probe, baseline e ajuste dos testes, verificação editorial 617/617.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5\03-dossiers\amostras-e-anomalias.md`
 -> 4 amostras EN → PT, anomalias do EN preservadas e os 40 ajustes editoriais.