# FIX-PT-F · Mapa doc↔código

| Artefato | `arquivo:linha` | O que é / por que está aqui |
|---|---|---|
| Overlay pt-BR | `app\server\catalog\pt-BR\catalog.pt-BR.json:3224`, `:2882`, `:2534` | REV34-02 — `monsters/saber-toothed-tiger` `special_abilities[0]`, `monsters/lion` `special_abilities[1]`, `monsters/giant-toad` `special_abilities[1]` |
| | `:2353`, `:2364`, `:2365`, `:2990` | REV34-03 — `ghast` `actions[1]`, `ghost` `actions[3]`/`actions[4]`, `night-hag` `bonus_actions[0]` |
| | `:3081`, `:3286`, `:3287`, `:3377` | REV34-04 — `piranha` `special_abilities[0]`, `seahorse` `special_abilities[0]`/`actions[0]`, `steam-mephit` `actions[1]` |
| | `:1981`; `:2618`, `:2626`, `:3058`; `:2983`; `:2241`, `:2808`, `:2817`, `:2231` | REV34-05 — `black-pudding` `reactions[0]`; `goblin-minion`/`goblin-warrior`/`panther` `bonus_actions[0]`; `night-hag` `special_abilities[0]`; `dust-mephit` `actions[2]`, `ice-mephit`/`imp` `actions[1]`, `dryad` `actions[3]` |
| | `:1831`, `:3479`, `:3800` | REV34-08 — 18 auto-homônimos (`nomePt === name`): Ankheg, Berserker, Bulette, Chuul, Couatl, Doppelganger, Ettercap, Ettin, Grick, Magmin, Merrow, Otyugh, Piranha, Quasit, Roper, Troll, Worg, Xorn (não alterados) |
| Manifest | `app\server\catalog\pt-BR\manifest.pt-BR.json:5-9` | sha `71279911…`, `bytes 363766`, `entries 683`, `sourceSnapshotSha256 20cab21f…` (regenerado por `node scripts\catalog-ptbr.mjs --write`) |
| Glossário | `app\server\catalog\pt-BR\glossario.json:17` | `regras.fase4` (6) (tipo de criatura); (11) 18 auto-homônimos (REV34-08); (12) harmonizações do FIX-PT-F (REV34-02…05) |
| | `:543`, `:597`, `:639` | notas de `Cube`/`Swarm`/`Telepathy` recontadas (19/33/1) |
| | `:651`, `:657` | notas de `Long Jump`/`High Jump` — exemplo citado em minúscula (coerência com `:3224`/`:2882`) |
| | `:689` | `ocorrencias.card` agora cita o FIX-PT-F |
| Evidência PT-11 | `evidencia\pos-fase-b\pt11-fase4.md:12` | «57 campos em 44 monstros» → «54 monstros» (REV34-06) |
| Código (não tocado) | `app\web\src\screens\Biblioteca.jsx:76-101` (`:83`, `:96`) | REV34-01 — `textoSrd` não imprime `special_abilities` (só `traits`, e `monsters` não tem `traits`); `monsters` usam `strength…charisma`, não `abilities` |
| | `Biblioteca.jsx:171`, `:194` | REV34-07 — `ROTULO_BLOCO_PT.special_abilities = 'Ações especiais'` |
| | `Biblioteca.jsx:334` | UI mostra «Troll (Troll)» (`(nomePt)` sempre que existe) — consequência aceita no REV34-08 |
| | `app\server\src\statblock-schema.js:264` | `special_abilities → traits` no statblock (contraste do REV34-01) |
| Validadores | `app\server\scripts\catalog-ptbr.mjs`, `app\server\scripts\i18n-lint.mjs`, `app\server\src\catalog-i18n.js:40-56` | `campos` de `monsters`: `*.desc` dos 5 arrays; 0 path para `name` (nomes de ação ficam EN) |

Convenções aplicadas: JSON do catálogo/glossário com `indent=2`, `ensure_ascii=False`, CRLF e quebra final (round-trip conferido byte a byte antes de gravar); só prosa PT editada; 0 número/dado/negrito alterado (773/773 iguais ao EN, duas direções).
