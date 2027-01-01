# PT-15 · Resumo (1 tela)

**Fase 6 = magias de nível 4–9** (`proposta.md:59` + `:64`, recorte 5b): **156/156** magias do recorte no overlay — **156 `descricaoPt`** + **44 `campos.higher_level`** = **200 campos** de prosa (131.791 + 7.451 = 139.242 chars EN → 148.555 chars PT = 140.264 + 8.291; **148.521** depois do FIX-PT-H — REV38-05) e **153 `nomePt`** (3 ficam EN: `geas`, `clone`, `tsunami`). Fecha **`spells` 339/339** (183 nv 0–3 + 156 nv 4–9).

**Por que 5b:** a fase 5 da proposta é «Resto» (643 registros) e `proposta.md:64` deixa quebrá-la em 5a–5d; 5c já saiu no PT-13; 5b é o recorte que o card nomeava como provável, fecha a categoria que a fase 2 começou e tem menos prosa que 5a (`magic-items` ≈189 mil chars EN).

**Resultado**
- `catalog.pt-BR.json`: 773 → **929** entradas; **668.164 bytes**; 5.614 linhas; sha256 `c949f6a5a6c3…`; **0 remoção** (`git diff --numstat` 753/0); novas em `spells/arcane-eye` `:4860` … `spells/wish` `:5609` (ordem de nível e `index`); `manifest.pt-BR.json` regenerado (`--write`, `entries:929`, `bytes:668164`).
- `glossario.json`: +13 termos medidos na prosa (`termos` 138 → **151**) + `regras.fase6` (`:19`) + `ocorrencias.aplicaSe`/`card`/`recontadoEm` (`:869-871`) + sigla `PO` (`:932`); sha256 `4489651f…` (58.869 B).
- Testes: `REAL_ENTRIES` 773 → 929 (`catalog-i18n.test.js:132`), grupo `spells/` 183 → **339** (`:138`), comportamento da fase 6 (`:219-236`: `wish` com `nomePt` «Desejo»; `banishment` com `campos.higher_level`; `geas` sem `nomePt`; `magic-items/armor` sem `i18n`); ranking de busca (`:287-291`, `:329-340`); `i18n-lint.test.js` `checked` 929 (`:65`) e CLI `invariantes ok: 929/929` (`:191`).
- Snapshot/código/UI/scripts intocados; overlay lido em runtime (`catalog.js` `applyOverlayEntry`).

**Validação real (app/server, 2027-01-01)**
- `node scripts\catalog-ptbr.mjs --check` → `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts\i18n-lint.mjs` → `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido`
- `npm test` → **35 arquivos · 323/323** (1ª execução: 2 falhas esperadas de ranking de busca; expectativa atualizada, 0 assert afrouxado)

**Drift / achados**
- `README.md:3`/`:261` e `proposta.md:3` ainda dizem «432 entradas … fases 4–5 só EN» → **drift registrado, não corrigido** (fora do DESTINO).
- Textos de monstros das fases 4/5c mantêm magias nv 4+ em EN (`Hold Monster`, `Dispel Evil and Good`, `Wall of Fire`…) enquanto o recorte agora tem `nomePt` → divergência cross-fase registrada (§7 da evidência), não corrigida.
- 34 harmonizações editoriais em 23 magias (20 grupos de template divergente achados por comparação EN×PT por frase) — detail em `03-dossiers\amostras-e-anomalias.md` e §5 da evidência.

**Decisões que precisam do dono:** os 153 `nomePt` novos (trocáveis por 1 string), os 3 sem `nomePt` (geas, clone, tsunami), `Murchar` (Blight), `Polimorfia` (Polymorph), `Portão` (Gate), `Terror` (Weird), `Bola de Fogo com Atraso` (Delayed Blast Fireball), `GP` → `PO`, e os nomes de opção sem tabela fixa.
