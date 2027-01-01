# FIX-PT-G · Validação (execução real, 2027-01-01, `app/server`)

Arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json` (19 strings), `glossario.json` (`regras.fase5` (12)), `manifest.pt-BR.json` (regenerado).

| Comando | Resultado |
|---|---|
| `node scripts/catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_bytes_mismatch` (o manifesto é reescrito em seguida) → `manifest escrito: pt-BR\manifest.pt-BR.json (773 entradas, sha256 ee3b3663c390…)` |
| `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 773 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts/i18n-lint.mjs` | `invariantes ok: 773/773 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (12,83 s) — igual ao baseline do PT-14 (35/323); 0 teste alterado |
| `sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json` | `ee3b3663c390ccc2d42f1db613abd3dd6cb8878eb30ee1b2939c590687f02ee9` (497.187 B, 773 entradas, 4.861 linhas, LF) = `manifest.pt-BR.json.sha256` |
| `sha256sum app/server/catalog/pt-BR/glossario.json` | `4b6edd3c249ab8cffc2f4df95edb0d222be9343e06131ca4dd3a0095747e23a5` (47.760 B, 957 linhas, 138 termos) |
| `sha256sum app/server/catalog/pt-BR/manifest.pt-BR.json` | `c8ef01e6ea9d8c34d9823f35549fb1194eba0a1091e0b26f53eb9bf47b2d0222` (327 B; `entries 773`, `bytes 497187`) |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B) |
| `sha256sum app/server/catalog/pt-BR/nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (não alterado) |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **19/19** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt13-fase5.md` 7/5 · `pt13-fase5\00-index.md` 1/1 · `resumo-docs.md` 1/1 · `mapa-codigo-doc.md` 1/1 · `amostras-e-anomalias.md` 8/6 · `validacao.md` 5/3 (+ `fixpt-g.md`, `fixpt-g/**`) |

## Antes (HEAD `2e09852`)

- overlay `f232039dae6b975fd2e211e746dedf0eb04c320f2c2e9410076b99944e037ec3` · **497.145 B** · 4.861 linhas (LF)
- glossário `089ccbafcbeb346baad5adad54b2f50e470c9e010a84e0e06bc5343aa07d35a4` · **46.827 B** · 957 linhas
- manifesto `fa6cbea742186163cb94388a136e6c12fd1d51e7126577ff6da32146711970d3` · 327 B · `bytes 497145`

## Auditoria EN×PT pós-fix (script próprio)

- 19 campos alterados em 19 entradas (todos `campos`), 19 strings; **todos os outros 1.430 campos `deep-equal`** ao HEAD `2e09852` (773 entradas, ordem e chaves idênticas).
- Paridade nos 19 campos: multiconjunto de dados (`\d+d\d+`) 19/19 igual; números 19/19 iguais nas duas direções; `**`/`\n`/`*` 19/19 0=0; 0 campo igual ao EN.
- Varreduras de resíduo (341 monstros / 1.390 campos): «possivelmente fazendo-o errar» 0 · «Paralisado e repete» 0 · «Exceto pelo tamanho» 0 · «não lhe custa» 0 · «superfícies geladas» 0 · «se transforma em pó» 0 · «em um valor igual ao dano necrótico» 0 · «iguais a esse valor» 0 · nome `nomePt` de `equipment` no corpo 0 (fora de «Água benta»).
- Confirmados: «possivelmente fazendo o ataque errar» 9 · «Paralisado, e repete» 5 · «Além do tamanho» 2 · «não custa movimento extra a ele» 4 · «superfícies congeladas» 4 · «vira poeira» 2 · «se transforma em poeira» 2 · «em uma quantidade igual ao dano necrótico» 3 · «iguais a essa quantidade» 3.
- Evidência: `amostras-e-anomalias.md` — 10 campos «até que o agarrão termine» (fase 4: `couatl` 4, `roper` 5, `salamander` 5; 7 no 5c); «realiza um teste de habilidade» 0 × «faz um teste de habilidade» 4; «realiza» no overlay 364 (311 em campos de monstro); coluna «Ajustes» soma 40.
