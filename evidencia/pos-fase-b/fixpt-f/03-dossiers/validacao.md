# FIX-PT-F · Validação — saídas reais (app\server, 2027-01-01)

```
$ node scripts/catalog-ptbr.mjs --write
manifest escrito: pt-BR\manifest.pt-BR.json (683 entradas, sha256 71279911d40aaf6da87f03f5436bab623e571c5855c41fc01b9a4231660e99c4)

$ node scripts/catalog-ptbr.mjs --check
overlay valido: 683 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto      (exit 0)

$ node scripts/i18n-lint.mjs
invariantes ok: 683/683 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto   (exit 0)

$ npm test
 Test Files  35 passed (35)
      Tests  323 passed (323)          Duration 10.21s

$ sha256sum catalog/pt-BR/catalog.pt-BR.json catalog/pt-BR/manifest.pt-BR.json catalog/pt-BR/glossario.json catalog/srd-5.2.1.json
71279911d40aaf6da87f03f5436bab623e571c5855c41fc01b9a4231660e99c4 *catalog/pt-BR/catalog.pt-BR.json   (363.766 B, 683 entradas, 3.819 linhas)
7b2e5c2aad0952665c205a74a10f9188656699f0e19ffa04e80e8f594456caa7 *catalog/pt-BR/manifest.pt-BR.json  (327 B)
5e88ad243dfc4d80357a37725e11d8c8d0f8a2f1c82752d87a0b2bc4d6d2168b *catalog/pt-BR/glossario.json      (37.246 B, 854 linhas, 121 termos)
20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b *catalog/srd-5.2.1.json            (1.966.533 B, intocado)

$ git diff --numstat
20  20  app/server/catalog/pt-BR/catalog.pt-BR.json
7   7   app/server/catalog/pt-BR/glossario.json
2   2   app/server/catalog/pt-BR/manifest.pt-BR.json
1   1   evidencia/pos-fase-b/pt11-fase4.md
```

Auditoria EN×PT pós-fix (script próprio): 251/251 ids · 773/773 campos · dados 773/773 · números 773/773 (duas direções) · `**` 773/773 · 0 campo igual ao EN · maior campo 982 chars · `’` no overlay 0 · «arredonde para» 0 · «completar um Descanso» 0 · «não exigindo» 0 · «usa a ação» só `rust-monster` (`uses Antennae`, fora do template) · `morto-vivo`/`mortos-vivos` minúsculo 0 · `humanoide` minúsculo só adjetival (8 `were*`, `green-hag` «vozes humanoides»).
