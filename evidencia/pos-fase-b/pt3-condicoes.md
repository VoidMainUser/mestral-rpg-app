# PT-3 · Condições traduzidas (espelho)

Pirâmide completa: `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt3-condicoes\00-index.md`
Resumo (1 tela): `01-summary\resumo-docs.md` · Mapa/decisões: `02-analysis\mapa-codigo-doc.md` · Invariantes/validação: `03-dossiers\`.

- **15/15** condições (`conditions/<index>`): `nomePt` + `descricaoPt` em `app\server\catalog\pt-BR\catalog.pt-BR.json`; snapshot intocado (sha256 `20cab21f…`).
- Validação: `node scripts/catalog-ptbr.mjs --write` + `--check` → `overlay valido: 15 entrada(s)`; `npm test` → 216/218 (2 falhas = asserts da fase 0 do PT-1 que esperam overlay vazio — fora do lane, ver dossiê `validacao.md`).
- Anomalias do EN preservadas: repetição em `petrified`, `**` aberto em `unconscious`.
