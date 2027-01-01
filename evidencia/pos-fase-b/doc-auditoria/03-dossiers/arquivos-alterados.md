# Arquivos alterados e itens fora do lane

## Editados (documentação — 20 arquivos + este card)

| Grupo | Arquivos |
|---|---|
| Raiz | `README.md`, `CONTRIBUTING.md` |
| Guia de dev | `app/README.md` |
| Operação | `docs/operacao/runbook.md`, `docs/operacao/ci.md`, `docs/operacao/dominio.md` |
| API / auditoria | `docs/api/referencia.md`, `docs/auditoria-drift.md` |
| `app/docs/fase-b` (notas de estado/correções factuais) | `arquitetura.md`, `contrato-api.md`, `modelo-dados.md`, `deploy-fly.md`, `plano-implementacao.md`, `paridade-escopo.md` |
| `app/docs/fase-b/auth-v2` (status) | `arquitetura-auth.md`, `contrato-auth.md`, `modelo-auth.md`, `implementacao-backend.md`, `implementacao-web.md` |
| Tradução | `app/docs/fase-b/traducao-srd/proposta.md` |
| Evidência (novo) | `evidencia/pos-fase-b/doc-auditoria.md`, `evidencia/pos-fase-b/doc-auditoria/00-index.md`, `01-summary/resumo-docs.md`, `02-analysis/mapa-codigo-doc.md`, `03-dossiers/verificacao.md`, `03-dossiers/arquivos-alterados.md` |

## Fora do lane — não tocado

- **Código/config:** `app/server/**`, `app/web/**`, `.github/**`, `app/fly.toml`, `app/Dockerfile` — nenhuma alteração.
- **Artefatos UX:** `ux/*.html` e `ux/**/*.md` — não editados. Achados registrados no comentário do card: wireframes/mockups (`ux/04-wireframes/index.html`, `ux/06-mockups/index.html`) exibem o auth antigo («Código do mestre»), «sem tradução do SRD» e o corte «Sair da campanha»; `ux/01-pesquisa.md:73,90`, `ux/02-jornadas.md:753`, `ux/03-arquitetura-informacao.md:364`, `ux/09-revisao-critica.md:199` repetem cortes pré-auth-v2.
- **ADRs (decisão):** nenhum texto de decisão reescrito; ADR-0005/0015/0002 têm afirmações da data (supersessão em ADR-0017/0020/0021/0022/0023 e notas desta rodada).
- **Histórico datado:** `gate-0/`, `gate-1/`, `evidencia/fase-b/`, `evidencia/beta/`, `evidencia/pos-fase-b/**` anteriores.
- **Worktree de outro card (pré-existente):** `app/web/src/screens/Ajuda.jsx`, `app/web/src/styles/app.css`, `app/web/src/styles/landing.css`, `app/e2e/.aj2-probe/`, `app/e2e/tests/19-ajuda-layout.spec.mjs`, `app/e2e/tests/_aj2-probe*.spec.mjs`, `app/web/test/aj1-ajuda-layout.test.jsx`, `evidencia/pos-fase-b/aj1-ajuda-layout.md` — não tocados nem commitados.

SOURCES (LAYER 3 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria.md
 -> relatório principal (42 correções + dúvidas + fora do lane)
