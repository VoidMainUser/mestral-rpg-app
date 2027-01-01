# PT-11 · Resumo (1 tela)

**Fase 4 = monstros comuns (CR ≤ 5)** (proposta.md:58): **251/251** monstros do recorte no overlay — **773 campos de prosa** traduzidos (`special_abilities` 194 · `actions` 508 · `reactions` 12 · `bonus_actions` 57 · `legendary_actions` 2; 110.303 chars EN → 123.085 chars PT) e **245 `nomePt`** (6 ficam EN: owlbear, wight, ghast, stirge, dretch, grimlock). `monsters` não tem `description` no snapshot → **0 `descricaoPt`**.

**Resultado**
- `catalog.pt-BR.json`: 432 → **683** entradas; 363.761 bytes; sha256 `77335d4ec33a…`; **0 remoção** (`git diff --numstat` 2022/0); `manifest.pt-BR.json` regenerado (`--write`, `entries:683`).
- `glossario.json`: +25 termos medidos na prosa (`termos` 96 → **121**) + `regras.fase4` (`:17`) + `ocorrencias.aplicaSe`/`card` (`:687-689`).
- Testes: `REAL_ENTRIES` 432 → 683 (`catalog-i18n.test.js:132`), + grupo `monsters/` 251 (`:143`) + prefixo (`:154`), +3 asserts de comportamento da fase 4 (`:226-238`); `i18n-lint.test.js` `checked` 683 (`:65`) e CLI `invariantes ok: 683/683` (`:191`); busca «armadura» (`REV31-01`, `:268-287`) com `monsters/animated-armor` no top-8.
- Snapshot/código/UI/scripts intocados; overlay lido em runtime (`catalog.js:443` `applyOverlayEntry`). FIX-PT-E intacto (os 3 ids dele são `equipment/`).

**Validação real (app/server, 2027-01-01)**
- `node scripts\catalog-ptbr.mjs --check` → `overlay valido: 683 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts\i18n-lint.mjs` → `invariantes ok: 683/683 … 0 termo proibido`
- `npm test` → **35 arquivos · 323/323**

**Drift / achados**
- `README.md:3`/`:261` e `proposta.md:3` ainda dizem «198 entradas» e «52 só EN» → **drift registrado, não corrigido** (fora do DESTINO).
- Validador só aceita `.desc` nos arrays (`catalog-i18n.js:54-56`) → nomes de habilidade/ação (`Multiattack`, `Bite`, `Rend`, `Shield Bash`…) ficam EN no `name` **e** no corpo do texto.
- 46 campos foram corrigidos na revisão editorial própria (enchimentos da 1ª passada; alinhamento «ação de Disparada/Desengajar», «Água benta», «à luz do sol», minúsculas de criatura).

**Decisões que precisam do dono:** os 245 `nomePt` novos (trocáveis por 1 string), os 6 sem `nomePt`, «Sangrando» (Bloodied), «Metade do dano», «GM → Mestre», «CD N para escapar».
