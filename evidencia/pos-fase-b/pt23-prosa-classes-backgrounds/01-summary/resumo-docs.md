# 01 · Resumo (1 tela)

**O que mudou:** `campos` novo nos **16 registros** de `classes`/`backgrounds` do overlay pt-BR — **122 caminhos / 16.813 chars EN → 18.713 chars PT** (razão 1,113) — nos 9 templates abertos pelo FIX-I18N-PATHS; 12 termos novos no glossário + `regras.fase8b`; manifesto regenerado (998.488 B, sha `8c168ef0…`, 1326 entradas).

**Drift encontrado (e corrigido):** `proposta.md:3` e `README.md:261` afirmavam «a única prosa que segue EN é a de classes/backgrounds» — ficou falso com este card; atualizados. `revisao-fase8.md` (REV42-02) e `fix-i18n-paths.md` são históricos datados — não reescritos. REV42-03 (docs de estado) já estava fechado pelo FIX-PT-K.

**Decisões:** `GP`→`PO`; «nível 1+»; perícias = `SKILLS` (`srd.js:12-31`); equipamento = `nomePt` da fase 3; magias = `nomePt` do overlay (`Cure Wounds` e `Hex` ficam EN); «tabela de Características do X»/«coluna Truques»/«coluna Magias Preparadas»; «Conjunto de jogos» (Gaming Set).

**Anomalias:** preservadas — druida `(a) … ou (a) 50 PO`; bruxo «dois truques de Bruxo de sua.» (frase truncada). Normalizados — mojibake `artisanâ€™s tools` e typo `oyu`.

**Lacunas/decisões abertas:** nenhuma de conteúdo. Fora do DESTINO: E2E spec 18 (lane de teste E2E — cenário do `Fighter` visto em REV42-01).

**Verificação:** `catalog-ptbr --check` exit 0 (1326/1326, snapshot intacto) · `i18n-lint` `1326/1326` exit 0 · `npm test` **35/35 · 347/347** · auditoria EN×PT 122/122, 0 issue (87 grupos de template EN, 0 divergência).
