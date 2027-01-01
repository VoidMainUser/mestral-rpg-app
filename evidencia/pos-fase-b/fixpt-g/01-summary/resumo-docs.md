# FIX-PT-G · Resumo (1 tela)

**5 polimentos do PT-14 (`REV37-01…05`) aplicados** — fase 5c (`monsters` CR > 5) e evidência do PT-13.

- **REV37-01 (regra escolhida: EN no corpo)** — nome de arma citado no corpo fica igual ao `name` do bloco de ação (`regras.fase5` (12)(a)): `assassin` `:4127` volta a «usando Shortsword ou Light Crossbow» e 4 campos da fase 4 que citavam arma em PT (`bandit-captain` `:1911`, `centaur-trooper` `:2082`, `pirate` `:3088`, `priest` `:3116`) vão para o mesmo padrão. **5 strings**; 0 `nomePt` de `equipment` no corpo (só «Água benta», termo fixo).
- **REV37-02** — «possivelmente fazendo-o errar» → «possivelmente fazendo o ataque errar» em `marilith` `:4447` e `shield-guardian` `:4577` (**2 strings**; 9 no total do overlay, igual à fase 4).
- **REV37-03** — 5 fórmulas alinhadas ao precedente da fase 4 para EN idêntico: Bite «quantidade/essa quantidade» (`:4709`, `:4746`), Ice Walk «superfícies congeladas … não custa movimento extra a ele» (`:3962`, `:4102`, `:4854`), `mummy-lord` «vira poeira» (`:4467`), `oni` «Além do tamanho» (`:4494`), silver x3 + `sphinx-of-valor` «Paralisado, e repete» (`:3952`, `:4092`, `:4848`, `:4617`) + `night-hag` `:2985` «em poeira» (mesma família) = **12 strings**.
- **REV37-04** — `amostras-e-anomalias.md`: `:69` origem da fórmula do agarrão (fase 4: `couatl`/`roper`/`salamander`; 10 campos, 7 no 5c), `:59` atribuição do Bite, `:75` «0 «realiza um teste de habilidade» × 4 «faz um teste de habilidade»», coluna `Campos` → `Ajustes` (`:55`, soma 40 = ajustes, 35 campos) + linhas `:65`/`:74` coerentes + nota `:78`.
- **REV37-05** — evidência do PT-13 para os bytes/sha do **blob LF**: overlay `497.145 B` / `f232039d…`, glossário `46.827 B` / `089ccbaf…`, manifesto `fa6cbea7…` em `pt13-fase5.md:19-21,72-73` (+ nota), `validacao.md:10-12` (+ nota), `resumo-docs.md:8`, `00-index.md:4`, `mapa-codigo-doc.md:17`.

**Números:** overlay `19/19` linhas (19 strings, 0 número/dado/chave/estrutura); glossário `1/1`; manifest `2/2`; evidência 6 arquivos (+ esta pirâmide).

**Validação real:** `catalog-ptbr --check` `overlay valido: 773 entrada(s) … snapshot 20cab21f9836… intacto` (exit 0) · `i18n-lint.mjs` `invariantes ok: 773/773` (exit 0) · `npm test` **35/35 arquivos · 323/323**. Overlay pós-fix `497.187 B` / sha `ee3b3663c390…` = `manifest.pt-BR.json:5-6`.

**Aberto:** REV34-01/REV34-07 (código `app\web`, card de UI); docs de estado (`README.md:3`, `proposta.md:3`) seguem com drift (fora do DESTINO).
