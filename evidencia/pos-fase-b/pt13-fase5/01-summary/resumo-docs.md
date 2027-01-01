# PT-13 · Resumo (1 tela)

**Fase 5c = monstros com CR > 5** (`proposta.md:59` + `:64`): **90/90** monstros do recorte no overlay — **617 campos de prosa** traduzidos (`special_abilities` 159 · `actions` 330 · `reactions` 11 · `bonus_actions` 32 · `legendary_actions` 85; 94.395 chars EN → 104.347 chars PT) e **65 `nomePt`** (25 ficam EN: 24 auto-homônimos + `tarrasque`). `monsters` não tem `description` no snapshot → **0 `descricaoPt`**. Fecha **`monsters` 341/341**.

**Por que 5c** (e não 5a/5b/5d): a fase 5 da proposta é «Resto» (643 registros) e `proposta.md:64` deixa quebrá-la em 5a–5d; 5c é o menor volume de prosa (≈94 mil chars EN × ≈139 mil de `spells` nv 4–9 × ≈189 mil de `magic-items`) e fecha a categoria que a fase 4 começou.

**Resultado**
- `catalog.pt-BR.json`: 683 → **773** entradas; **497.145 bytes** (blob LF; 502.006 era a cópia CRLF do worktree — REV37-05); sha256 `f232039dae6b…`; **0 remoção** (`git diff --numstat` 1042/0); `manifest.pt-BR.json` regenerado (`--write`, `entries:773`; reemitido em LF em `fa1427d`).
- `glossario.json`: +17 termos medidos na prosa (`termos` 121 → **138**) + `regras.fase5` (`:18`) + `ocorrencias.aplicaSe`/`card` (`:790-792`).
- Testes: `REAL_ENTRIES` 683 → 773 (`catalog-i18n.test.js:132`), grupo `monsters/` 251 → **341** (`:143`), comportamento da 5c (`:236-256`: adult-red-dragon com `nomePt`; aboleth e tarrasque sem `nomePt`; `magic-items/armor` sem `i18n`); `i18n-lint.test.js` `checked` 773 (`:65`) e CLI `invariantes ok: 773/773` (`:191`).
- Snapshot/código/UI/scripts intocados; overlay lido em runtime (`catalog.js:443` `applyOverlayEntry`).

**Validação real (app/server, 2027-01-01)**
- `node scripts\\catalog-ptbr.mjs --check` → `overlay valido: 773 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts\\i18n-lint.mjs` → `invariantes ok: 773/773 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido`
- `npm test` → **35 arquivos · 323/323** (1ª execução verde; nenhum assert afrouxado)

**Drift / achados**
- `README.md:3`/`:261` e `proposta.md:3` ainda dizem «432 entradas … fases 4–5 só EN» → **drift registrado, não corrigido** (fora do DESTINO).
- Validador só aceita `.desc` nos arrays (`catalog-i18n.js:54-56`) → nomes de habilidade/ação (`Multiattack`, `Rend`, `Spellcasting`, `Legendary Resistance`, `Shape-Shift`…) ficam EN no `name` **e** no corpo do texto; a lista `spellcasting.spells` também é dado mecânico em EN.
- 40 ajustes de string na revisão editorial própria (35 campos) — harmonização com as fórmulas da fase 4 e textos únicos para as 3 formas do vampiro (detalhe em `03-dossiers/amostras-e-anomalias.md` e no §5 da evidência).
- 1 divergência legítima de EN idêntico ficou: «The dragon can breathe air and water.» → «O dragão…» (12 dragões) × «A tartaruga-dragão…» (`dragon-turtle`).

**Decisões que precisam do dono:** os 65 `nomePt` novos (trocáveis por 1 string), os 25 sem `nomePt` (auto-homônimos + tarrasque), «Diabo do poço» (Pit Fiend), «Dragão <cor> ancião», «Senhor das múmias», `[hover]` → «[pairando]», e `Dispel Evil and Good` mantido EN (nv 5).
