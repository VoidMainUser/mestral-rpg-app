# Resumo — DOC-AUD (31/12/2026)

**O que foi feito:** auditoria de consistência dos docs contra o código atual e correção no lane de documentação. **42 correções** em 20 arquivos; o relatório completo (tabela `arquivo:linha → o que dizia → correção`) está em [`../doc-auditoria.md`](../doc-auditoria.md).

**Drift encontrado (resumo):**
- O **README raiz** ainda descrevia 29/12/2026: release `v3`, schema `013`, 75 rotas, 105+97 testes, 15 ADRs e «Propostas futuras» listando **E-mail/SMTP**, **sair da campanha** e **redefinir a própria senha** como não implementados — tudo já entregue no auth v2 (migração `014`, release v12→v14, 88 rotas, 32/229 + 22/223 testes, 23 ADRs).
- **Tradução PT-BR**: `README` e `runbook §10` estavam na fase 1 (15 condições); o estado é **198 entradas** (15 condições + 183 magias nv 0–3), 52 registros restantes + fases 3–5.
- **Domínio/e-mail**: `dominio.md §7` dizia que os registros de e-mail ainda não existiam; DNS agora responde (`_dmarc`, `resend._domainkey`, `send`→SPF). `runbook` dizia certs `Not verified` e releases `v1–v5`.
- `CONTRIBUTING.md` dizia «sem remote, repositório puramente local»; `app/README.md` sem as envs do auth v2/domínio e com contagens antigas; `docs/api/referencia.md` sem as 13 rotas do auth v2; docs do auth v2 ainda com «especificação (nada implementado)».

**Decisão de forma nas «Propostas futuras»:** a tabela não é histórica → as 3 linhas já entregues foram **removidas** e substituídas por um bloco «Entregues desde 29/12/2026 — saíram desta lista» com a evidência de cada uma; a linha da tradução foi atualizada no lugar.

**Dúvidas (não alterado além de registrar) — 12 no total, ver relatório §3:** entregabilidade real do Resend (`Verified`/envio, NV); release v14 não conferida via `flyctl` (só `/api/health` ao vivo); migração dos dados antigos segue pendente; e2e não re-executado (contagem estática); `FLY_API_TOKEN` não conferido via `gh`; ADRs históricos e snapshots datados de segurança/revisões preservados; `ux\*.html` antigos (auth «Código do mestre», «sem tradução do SRD», corte «sair da campanha») fora do lane; `deploy.yml` ainda com `HEALTH_URL` em `.fly.dev`.

**Verificação real:** `npm test -w server` → 32 arquivos · 229/229; `npm test -w web` → 22 arquivos · 223/223; contrato de rotas → 88; `router.js` → 50 rotas; migrações → 001–014; ADRs → 23; ao vivo `/api/health` → schema `014-auth-v2.sql`, `/api/auth/status` → `setupRequired:false, providers:{google:true,email:true}`; `nslookup` → DMARC/DKIM/SPF presentes; links relativos → 0 quebrados.

**Fora do lane:** código (`app\server`, `app\web`), `ux\`, histórico `gate-0`/`gate-1`/`evidencia` anteriores e o worktree de outro card (`Ajuda.jsx`, `styles/*.css`, `19-*`, `aj1-*`) — não tocados.

SOURCES (LAYER 1 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria.md
 -> relatório completo com tabela das 42 correções, dúvidas e itens fora do lane
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\02-analysis\mapa-codigo-doc.md
 -> mapa doc↔código com linha e comando de evidência
