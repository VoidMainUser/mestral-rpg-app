# DOC-AUD — auditoria de consistência dos docs (31/12/2026)

- **Escopo:** docs do repo `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (base `6bdf020`) — README, CONTRIBUTING, `docs\**`, `app\README.md`, `app\docs\**`; relatório principal em `../doc-auditoria.md`.
- **Público:** dono, orchestrator e próximos cards que editem docs.
- **Resultado:** **42 correções** em 20 arquivos de documentação, **12 dúvidas** registradas, 0 alterações em código/artefatos `ux\`.

## Camadas

| Camada | Arquivo | O que responde |
|---|---|---|
| L1 — resumo | [`01-summary/resumo-docs.md`](01-summary/resumo-docs.md) | O que mudou, o que ficou como dúvida, verificação (1 tela) |
| L2 — análise | [`02-analysis/mapa-codigo-doc.md`](02-analysis/mapa-codigo-doc.md) | Mapa afirmação ↔ evidência no código/estado, convenções e arquivos alterados |
| L3 — dossiês | [`03-dossiers/verificacao.md`](03-dossiers/verificacao.md) | Saídas reais dos comandos (testes, rotas, curl, nslookup, links) |
| L3 — dossiê | [`03-dossiers/arquivos-alterados.md`](03-dossiers/arquivos-alterados.md) | Inventário de arquivos tocados × fora do lane |
| Relatório completo | [`../doc-auditoria.md`](../doc-auditoria.md) | Tabela `arquivo:linha → o que dizia → correção` (42 linhas) + dúvidas + fora do lane |

SOURCES (LAYER 0 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria.md
 -> relatório completo com a tabela das 42 correções, dúvidas e itens não tocados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\01-summary\resumo-docs.md
 -> resumo em uma tela (para quem não vai ler a tabela)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\02-analysis\mapa-codigo-doc.md
 -> evidência dupla (doc × código) resumida e convenções aplicadas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\03-dossiers\verificacao.md
 -> saídas reais dos comandos usados na auditoria
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\03-dossiers\arquivos-alterados.md
 -> inventário de arquivos alterados e do que ficou fora do lane
