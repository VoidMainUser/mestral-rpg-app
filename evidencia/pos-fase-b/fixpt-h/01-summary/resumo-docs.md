# FIX-PT-H · Resumo (1 tela)

**6 dos 7 achados do PT-16 (`REV38-02…07`) aplicados** — fase 6 (`spells` nv 4–9) e evidência do PT-15; REV38-01 é teste e2e (código) e fica para card separado.

- **REV38-02** — `reincarnate` `:5193`: «| 7 | Halfling |» → «| 7 | Pequenino |» (= `species/halfling`, fase 1b). **1 string**.
- **REV38-03** — templates PT para EN idêntico alinhados ao base (`regras.fase6` (12)(a)): trio Dominate com base em `dominate-beast` (`:4936`) — `dominate-person` `:5110` (4 frases) e `dominate-monster` `:5509` (5 frases: vantagem no teste de resistência, comandos, «faz o melhor que pode», «Se cumprir uma ordem…», «use uma reação… usar a sua própria»); frase do lago de `mirage-arcane` `:5438` → forma de `hallucinatory-terrain` `:4977`. **10 strings**; pós-fix 0 template divergente (só `Multiattack.` de EN diferentes e «ele» × «ela» por antecedente).
- **REV38-04** — `create-undead` `campos.higher_level` `:5267`: «Carniçais Abjetos»/«Espectros» → «Ghasts»/«Wights» (EN, como `monsters/ghast`/`monsters/wight`, sem `nomePt`; «Espectro» = `monsters/specter`); `awaken` `:5058`: «Arbusto Desperto»/«Árvore Desperta» → «Arbusto desperto»/«Árvore desperta» (caixa do `nomePt`). **3 strings**.
- **REV38-05** — evidência do PT-15: 148.548 → **148.555** chars PT (`pt15-fase6.md:12`, `resumo-docs.md:3`; nota com 148.521 pós-fix); razão 0,967–1,227 é das 156 descrições, nos 200 campos é 0,934–1,342 (`pt15-fase6.md:45`, `validacao.md:32`); (1)–(10) → **(1)–(11)** (`pt15-fase6.md:60`); `Feywild`/`Shadowfell` registrado em `regras.fase6` **(12)(e)** (`pt15-fase6.md:88`).
- **REV38-06** — `amostras-e-anomalias.md`: `:34` «CR None» (sem «ND /»); `:87` `teleport` 8 = 8 e 27 = 8 + 19 novos em 10 campos; `:88` os **10 campos** do hífen-aposto; `:89` `1/2` 2=2 em `forcecage`, `10+` 1=1 em `commune-with-nature`, `5+`/`20+` não ocorrem (dúvida apagada); `pt15-fase6.md:37/:38/:49` e `:87` idem.
- **REV38-07** — `pt15-fase6.md:46` reescrita com método único (`\b`, caixa insensível; PT aceita plural) e contagens reemitidas: saving throw 105→**138** (137 antes do fix), advantage 9→9, spell slot 51→52, Hit Points 51→58, Cube 14→17 (3 «Cubos») etc.

**Números:** overlay `6/6` linhas (6 campos, 14 strings; 0 número/dado/chave/ordem; 923 entradas `deep-equal` a `8445a1a`); glossário `1/1`; manifest `2/2`; evidência 5 arquivos (+ esta pirâmide).

**Validação real:** `catalog-ptbr --check` `overlay valido: 929 entrada(s) … snapshot 20cab21f9836… intacto` (exit 0) · `i18n-lint.mjs` `invariantes ok: 929/929` (exit 0) · `npm test` **35/35 arquivos · 323/323** (10,17 s). Overlay pós-fix `668.126 B` / sha `30c74bddc79e…` = `manifest.pt-BR.json:5-6`.

**Aberto / fora do recorte:** REV38-01 (e2e spec 18, `spells/wish` «sem tradução» → 12 passed · 2 failed; card de e2e/código); docs de estado (`README.md:3`, `proposta.md:3`) seguem com drift; divergência cross-fase dos monstros (fases 4/5c com magias nv 4+ em EN) segue registrada.
