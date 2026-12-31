# Resumo — PT-3 condições (fase 1)

**Escopo:** card `t_e4b820cd` · proposta aprovada `app\docs\fase-b\traducao-srd\proposta.md` · handoff PT-1 `t_4c6ad4c3` (commit `1efa5c2`).
**Público:** mesa de RPG em PT-BR (leitura); revisor PT-4 e dono (amostra).
**Arquivos alterados (só dados de overlay + evidência; nenhum código):**
- `app\server\catalog\pt-BR\catalog.pt-BR.json` — 15 entradas `conditions/<index>` (`nomePt` + `descricaoPt`); snapshot `srd-5.2.1.json` **intocado**.
- `app\server\catalog\pt-BR\manifest.pt-BR.json` — regenerado por `node scripts/catalog-ptbr.mjs --write` (sha256/bytes/entries).
- `evidencia\pos-fase-b\pt3-condicoes\` — esta pirâmide; mais `evidencia\pos-fase-b\pt3-condicoes.md` (espelho de conferência rápida, mesmo conteúdo do resumo + link).

**O que foi feito:** 15/15 condições traduzidas (nome + descrição completa), glossário fixo aplicado sem inventar sinônimos, revisão editorial própria (concordância, negrito, números), validação do PT-1 rodada.

**Drift / achados (não corrigi em código — fora do lane):**
- 2 anomalias do **EN do snapshot** preservadas na tradução, sem «corrigir» a regra: `petrified` repete 3 blocos; `unconscious` linha 2 tem `**` sem fechar. Ver §3 do mapa.
- 2 testes do PT-1 (`catalog-i18n.test.js:120` e `:182`) **falham porque esperam overlay vazio/fase 0** — comportamento correto após o PT-3; correção é do dono do teste (fora do lane «não toque em código»). Ver dossiê de validação.

**Não verificável aqui:** UI do PT-2 (tela/Biblioteca) — este card não toca em `app\web\`; a conferência visual é do PT-4.

**Verificação (executado de verdade):** `node scripts/catalog-ptbr.mjs --write` + `--check` → `overlay valido: 15 entrada(s)`; `npm test` (server) → 30/31 arquivos, 216/218 (2 falhas = as duas acima, nenhuma regressão de mecânica); busca runtime EN+PT conferida (`prone` EN vence, `caido` PT encontra `Prone`/`Caído`).

SOURCES (LAYER 2 NAVIGATION)
`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt3-condicoes\02-analysis\mapa-codigo-doc.md`
 -> Mapa doc↔código, decisões de termo e o que ficou em EN.
