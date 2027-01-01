# DOC-AUD · Auditoria de consistência dos docs (README «Propostas futuras», números, domínio, status)

- **Card:** `t_034603e0` (DOC-AUD) · **Data:** 2026-12-31 (BRT) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, base `6bdf020`)
- **Escopo (só docs):** `README.md`, `CONTRIBUTING.md`, `docs\**`, `decisoes\ADR-*.md` (parte factual — nada reescrito), `app\docs\**`, `app\README.md` e este relatório. Fora: `ux\*.html` (artefatos), `app\server`, `app\web`, histórico `gate-0\`/`gate-1\`/`evidencia\` de rodadas anteriores.
- **Método (`doc-code-coherence-audit`):** cada afirmação numérica/status foi confrontada com o código/config atual e com execução real; nada foi inferido de memória. Pirâmide: [`doc-auditoria/00-index.md`](doc-auditoria/00-index.md).

## 1 · O que confere (execução real, 31/12/2026)

| Fato | Como foi medido | Resultado |
|---|---|---|
| Rotas HTTP | `app/server/test/contrato-rotas.test.js` (lista das 88) + contagem nas rotas | **88** rotas registradas (20 arquivos `.route.js`; +2 de teste `mail-outbox` só em `test/e2e`) |
| Rotas do SPA | `app/web/src/router.js` (`ROTAS`) | **50** rotas + 404 (`/setup` e `/primeiro-acesso` são só redirect) |
| Migrações | `ls app/server/migrations` | **001–014** (014 = `014-auth-v2.sql`) |
| Testes server | `cd app && npm test -w server` | **32 arquivos · 229/229 passed** |
| Testes web | `cd app && npm test -w web` | **22 arquivos · 223/223 passed** |
| E2E (estático) | `ls app/e2e/tests/0*.spec.mjs app/e2e/tests/1[0-8]*.spec.mjs` + `grep test(` | 18 specs versionados (`01`–`18`), 84 `test()` × 2 projetos (suíte não re-executada neste card) |
| ADRs | `ls decisoes/ADR-*.md` | **23** (0001–0023) |
| Produção | `curl https://mestral-rpg.com.br/api/health` e `/api/auth/status` | `schemaVersion:"014-auth-v2.sql"`; `setupRequired:false`, `providers:{google:true,email:true}` |
| DNS de e-mail | `nslookup -type=txt` contra 8.8.8.8 | `_dmarc` = `v=DMARC1; p=none;`; `resend._domainkey` = `p=MIGf…`; `send` → CNAME `send.forge.rmta.net` + SPF `include:_spf.forge.rmta.net` |
| Tradução PT-BR | `app/server/catalog/pt-BR/manifest.pt-BR.json` | `entries: 198` (15 condições + 183 magias nv 0–3); 52 registros restantes só EN |
| Links relativos nos docs editados | resolvedor Python (README/CONTRIBUTING/app/README/docs) | **0 quebrados** |

## 2 · Correções aplicadas (42)

Legenda: `arquivo:linha` = linha do texto **corrigido** (arquivo após a edição). Números de produção vêm de `evidencia/pos-fase-b/deploy-auth.md`, `deploy-ib-pt.md` e `pt5-fase2.md` (evidências reais das rodadas) + conferência ao vivo do §1.

| # | arquivo:linha | O que dizia | Correção |
|---|---|---|---|
| 1 | `README.md:1-3` | «Fase B entregue e publicada (2026-12-29)» como estado único | Estado 31/12/2026: Fase B + auth v2 (U4–U9, 014, v12) + domínio próprio D1 + rodada IB + tradução PT-BR fases 1–2 (198 entradas), release v14 |
| 2 | `README.md:7` | release `v3`, schema `013-death-save-events.sql` | release **v14**, schema **`014-auth-v2.sql`**, apex canônico + `www` 301 + `.fly.dev` alias (ADR-0023) |
| 3 | `README.md:14` | «abre em `/primeiro-acesso` (`setupRequired: true`); conta mestra criada pelo dono» | `setupRequired:false`, `providers:{google,email}`; `/` é landing pública; `/setup` e `/primeiro-acesso` só redirecionam (ADR-0018/0021) |
| 4 | `README.md:42` | server 18 arquivos · 105/105; web 10 · 97/97 | **server 32 · 229/229; web 22 · 223/223** (real, 31/12/2026) |
| 5 | `README.md:58` | e2e «7 arquivos, 35 testes × 2 projetos» | **18 specs versionados, 84 `test()` × 2 projetos** |
| 6 | `README.md:94` | server: migrações 001–013, 75 rotas, testes (105) | migrações **001–014**, **88 rotas**, overlay `pt-BR`, testes (32 · 229) |
| 7 | `README.md:95` | web: 36 rotas + 404, sem i18n, testes (97) | **50 rotas + 404**, tema global/ícones do topo, i18n do catálogo, testes (22 · 223) |
| 8 | `README.md:96-102` | `app/docs` sem auth-v2/traducao; ADRs 0001–0015; evidência só até `fase-b\`; sem linha `docs\` | mapas atualizados: `app/docs` (auth-v2, traducao-srd), ADRs **0001–0023**, `evidencia\pos-fase-b\`, linha `docs\` (operacao/api/auditoria-drift) |
| 9 | `README.md:110-115` | referência com 75 rotas; sem dominio/auth-v2/proposta | 88 rotas; novas linhas `docs/operacao/dominio.md`, `app/docs/fase-b/auth-v2/arquitetura-auth.md`, `app/docs/fase-b/traducao-srd/proposta.md` |
| 10 | `README.md:145-151` | «Decisões pendentes»: criar conta mestra, migrar dados (013), Litestream/backup/`MestralOOM` | «Pendências do dono»: conta mestra **feita**; migração de dados segue pendente (schema 014); `backup.yml`/`MestralOOM` **não existem** (D3/D4); DNS de e-mail presente, entregabilidade real NV; DE-05 pendente |
| 11 | `README.md:166-175` | contrato 75 rotas; modelo 001–012+013; paridade só 23 linhas; ADRs até 0015 | contrato **88**; modelo 001–013 + 014 em `modelo-auth.md`; paridade + 2ª matriz auth v2; ADRs até **0023** |
| 12 | `README.md:212-224` | rotas web 36; ADRs 15; API 75; testes 105+97; «Commits 32 até o BFly» | **50 rotas + 404**; **23 ADRs**; **88 rotas** (+2 de teste); **32/229 · 22/223** + e2e 18 specs; «última entrega PT-5 `6bdf020`»; nota pós-Fase B no ar |
| 13 | `README.md:232-261` | «Propostas futuras (fora do escopo, não implementadas)» listando E-mail/SMTP, sair da campanha e redefinir própria senha; tradução como proposta pura | Título «em aberto — 31/12/2026» + bloco «Entregues desde 29/12/2026 — saíram desta lista» (Resend/ADR-0017+0020; `DELETE …/memberships/me` ADR-0022; `change-password`/`set-password`) e as 3 linhas removidas; linha da **tradução** atualizada (fases 1–2 entregues, 198 entradas, PT-6 pendente, 52 + fases 3–5 restantes) |
| 14 | `README.md:270-278` | SOURCES com 75 rotas e 105+97 testes | 88 rotas, auth-v2/tradução nos sources, 229 + 223 testes |
| 15 | `CONTRIBUTING.md:9-10` | «Sem `remote`, sem `push`… repositório puramente local» | remoto `origin` existe (ADR-0015); push/tag/force só com autorização; cards fecham com commit local (drift D6) |
| 16 | `app/README.md:39` | migrações 001–013 | **001–014** |
| 17 | `app/README.md:59-67` | tabela de env sem auth v2/domínio | + `CANONICAL_ORIGIN`, `GOOGLE_CLIENT_ID`, `GOOGLE_JWKS_URL`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_LINK_BASE`, `MAIL_TRANSPORT`/`MAIL_STUB_FILE`, `AUTH_RATE_LIMIT_PER_IP`/`AUTH_LOGIN_RATE_LIMIT_PER_KEY` (`config.js` linhas reais) |
| 18 | `app/README.md:80` | server 18/105 · web 12/118 (30/12) | **server 32/229 · web 22/223** (31/12/2026) + comandos `catalog-ptbr --check`/`lint:i18n` |
| 19 | `app/README.md:93` | e2e 7 specs × 35 testes | **18 specs `01`–`18`** (84 `test()`); `19-ajuda-layout` é de outro card |
| 20 | `app/README.md:106-118` | 18 arquivos/75 rotas; migrations 001–013; catálogo só EN; 18/12 testes; 7 specs; scripts sem i18n; docs sem auth-v2 | 20 arquivos/**88 rotas**; 001–014; catálogo + `pt-BR/`; 32/22 testes; 18 specs; `catalog-ptbr.mjs`/`i18n-lint.mjs`; docs + `auth-v2/`/`traducao-srd/` |
| 21 | `docs/operacao/ci.md:19-21` | server 18/105; web 12/118; e2e 35×2=70 | **32/229**, **22/223**, **18 specs × 2 projetos** (84 `test()`) |
| 22 | `docs/operacao/ci.md:50` | gate i18n sem estado do overlay | + passa com **198/198** (fases 1–2) e `catalog-ptbr.mjs --check` |
| 23 | `docs/operacao/ci.md:113` | «(server 105/105, web 118/118)» como fato atual | marcado como **valores da época** do 1º push |
| 24 | `docs/operacao/runbook.md:8` | certs `Not verified` até o dono cadastrar DNS | certificados **emitidos** em 30/12/2026 (`Issued`), HTTP verificado (`dominio.md` §5.1) |
| 25 | `docs/operacao/runbook.md:15` | releases v1–v5 | release **v14** complete (schema 014) |
| 26 | `docs/operacao/runbook.md:87` | drift «D7/D8» | **D3/D4** (referências corretas em `docs/auditoria-drift.md`) |
| 27 | `docs/operacao/runbook.md:204-209` (+ `:225`) | §10 «fase 1 — condições (15)» | §10 **fases 1 e 2** (198 entradas: 15 condições + 183 magias nv 0–3; 59 `higher_level`), 52 restantes + fases 3–5; SOURCES + `glossario.json` |
| 28 | `docs/operacao/dominio.md:49, 67, 124, 130` | e-mail «NÃO entra aqui / virá em cards»; «sem links absolutos»; §7 «registros ainda não cadastrados» | e-mail cadastrado (§7); links de e-mail usam `CANONICAL_ORIGIN`/`MAIL_LINK_BASE` (ADR-0023); §7 com **DNS real observado** (DMARC/DKIM/SPF), secrets Deployed e `providers.email=true`; falta `Verified` no painel + envio real (NV) |
| 29 | `docs/api/referencia.md:3` | 18 arquivos, 75 rotas (30/12) | **20 arquivos, 88 rotas**; §10 de 31/12/2026 |
| 30 | `docs/api/referencia.md:27-33` | `/api/auth/status` só `setupRequired`; `/me` só `{id,email,name}`; texto «não existe reset» (só delegado) | status com `providers`; `/me` com `hasPassword`/`hasGoogle`; texto separa reset delegado (removido) da recuperação por e-mail (§10) |
| 31 | `docs/api/referencia.md:216-238` | sem rotas do auth v2 na referência | **§10 novo**: 13 rotas (set-password, register, register/resend, verify-email, forgot/reset/verify, google, account/impact, account/delete, invite resend, transfer-gm, memberships/me) + mudanças em status/setup/login/me/change-password/convites — com `arquivo:linha` |
| 32 | `docs/api/referencia.md:214, 242-247` | §9/SOURCES «75 rotas» | 75 do núcleo + 13 em §10 = 88; SOURCES atualizados |
| 33 | `docs/auditoria-drift.md:3` | auditoria de 30/12 sem nota de estado | bloco «Atualização (31/12/2026)»: 88 rotas, 001–014, 32/229 + 22/223, v14; D1/D5/D6/D7 corrigidos, D2 anotado, D3/D4 reais |
| 34 | `app/docs/fase-b/traducao-srd/proposta.md:3, 169, 207, 228` | «nada implementado»; suíte 105/105; «Decisão pedida ao dono» | status: aprovada 31/12 e fases **1 (15/15)** e **2 (183/183)** entregues = 198 entradas (PT-6 pendente), 52 + fases 3–5 restantes; suíte citada 32/229; decisão marcada histórica |
| 35 | `app/docs/fase-b/modelo-dados.md:4` | modelo até 013 | nota: 014-auth-v2 (2 tabelas novas, 8 reconstruídas; schema atual em `auth-v2/modelo-auth.md`) |
| 36 | `app/docs/fase-b/arquitetura.md:4, 386, 402` | 36 rotas, 75 rotas, scripts/ops inexistentes implícitos | nota de atualização (50 rotas, 88 rotas, 001–014, tema global, módulos auth/i18n; correções D2/D3/D4/reset) + checklist/SOURCES com 88 rotas |
| 37 | `app/docs/fase-b/deploy-fly.md:4` | só original (B1), sem domínio/portes | nota: app do repo, v14, schema 014, domínio canônico (ADR-0023); `backup.yml`/`backup-externo`/`ops/prometheus-alerts` **não portados** (D3/D4); operação em `docs/operacao/` |
| 38 | `app/docs/fase-b/auth-v2/arquitetura-auth.md:3`, `contrato-auth.md:3`, `modelo-auth.md:3` | «especificação (nada implementado)» | «implementada e no ar» (U5/U6/U7+FIX, deploy U9 v12 31/12/2026, schema 014, `providers` true) |
| 39 | `app/docs/fase-b/auth-v2/implementacao-backend.md:3`, `implementacao-web.md:3` | «sem deploy/push» | em produção desde o U9 (v12) e, depois, v14 |
| 40 | `app/docs/fase-b/contrato-api.md:32, 51` | título «Rotas herdadas (70)»; `change-password` duplicada sem explicação | título «69 herdadas + 1 change-password = 70; §2.17 e §10 atualizam»; nota: rota única listada por histórico em §2.1 e vigente em §2.17 |
| 41 | `app/docs/fase-b/plano-implementacao.md:48` | scripts `catalog-build.mjs`/`backup-externo.mjs` como adaptados | «não portados» (D2/D4); antigo `e2e-smoke.mjs` virou a suíte `app/e2e` |
| 42 | `app/docs/fase-b/paridade-escopo.md:3` | matriz B1 como se atual | nota: matriz inicial histórica; auth v2 reformou linhas 1/3 e acrescentou conta/landing/membros; matriz atual em `paridade-final.md` + `referencia.md` §10 |

## 3 · Dúvidas / não verificado (não alterado além de registrar)

1. **Entregabilidade real do Resend** — DNS (DMARC/DKIM/SPF) presente e `providers.email=true`, mas `Verified` no painel e um envio real não foram confirmados (segue `[NV]`, como em `deploy-auth.md`).
2. **Release v14 no `flyctl`** — não rodei `flyctl releases` (sem credencial nesta sessão); v14 vem de `evidencia/pos-fase-b/deploy-ib-pt.md`; o que confirmei ao vivo foi `/api/health` com schema `014-auth-v2.sql`.
3. **Migração dos dados antigos** (`/data/mestral.db`, schema 012 → `/data/fase-b/mestral.db`) — nenhuma evidência de execução; mantida como pendência do dono.
4. **Execução do e2e** — não re-executada (10+ min); a contagem de 18 specs / 84 `test()` é estática. O spec `19-ajuda-layout.spec.mjs` (não versionado, de outro card) não entra na conta.
5. **`FLY_API_TOKEN`** — `ci.md`/`runbook.md` dizem ausente; não conferi com `gh` (sem credencial).
6. **ADR históricos** — ADR-0005 (cortes: sem e-mail/sem sair da campanha/reset por código), ADR-0015 (`ops/prometheus-alerts.yml`, URL `.fly.dev`) e ADR-0002 (`[V 70 rotas]`) são registros de decisão da data; não reescritos — a supersessão está em ADR-0017/0020/0021/0022/0023 e nas notas desta rodada.
7. **Snapshots datados de segurança** (`app/docs/fase-b/seguranca.md`, `seguranca-pos-correcao.md`) — mantêm contagens da data (105/118) e baseline `.fly.dev`; são relatórios datados, não estado atual.
8. **Revisões do auth v2** (`revisao-u5*.md`, `revisao-u6*.md`, `revisao-fix-rt*.md`, `seguranca-auth*.md`) — contagens históricas (ex.: web 18/184) preservadas; não são estado corrente.
9. **`deploy.yml`** — `HEALTH_URL` ainda aponta para `https://mestral-rpg.fly.dev/api/health` (alias que serve); infra fora do lane de docs (já registrado em `evidencia/pos-fase-b/sweep-dominio.md` §3.3).
10. **`modelo-dados.md` §1 (diagrama/tabelas)** — permanece o desenho 001–013; a 014 está em `modelo-auth.md` e na nota do topo (não redesenhei o diagrama histórico).
11. **Canal de contato oficial (DE-05)** — segue pendente do dono (documentado em `dominio.md` §7).
12. **Outros docs do catálogo traduzido** — a referência canônica é `app/docs/fase-b/traducao-srd/proposta.md` (atualizada); `ux/00` e `ux/01` descrevem o catálogo em EN (artefatos da Fase A, fora do lane). Nada mais a alterar sem inventar.

## 4 · O que ficou de fora (não tocado)

- **`ux\*.html` / `ux\*\*.md`** (artefatos da Fase A — outro cadence): `ux/04-wireframes/index.html` e `ux/06-mockups/index.html` ainda mostram o auth antigo («Código do mestre»), «sem tradução do SRD» e o corte «Sair da campanha» como fora de escopo; `ux/01-pesquisa.md:73,90`, `ux/02-jornadas.md:753`, `ux/03-arquitetura-informacao.md:364` e `ux/09-revisao-critica.md:199` repetem esses cortes pré-auth-v2. Registrado aqui e no comentário do card, **não editado**.
- **Código** (`app\server`, `app\web`), **worktree de outro card** (`app/web/src/screens/Ajuda.jsx`, `app/web/src/styles/*.css`, `app/e2e/tests/19-*`, `app/e2e/tests/_aj2-probe*`, `app/web/test/aj1-ajuda-layout.test.jsx`, `evidencia/pos-fase-b/aj1-ajuda-layout.md`) — não tocados nem commitados.
- **Histórico datado**: `gate-0\`, `gate-1\`, `evidencia\fase-b\`, `evidencia\beta\`, `evidencia\pos-fase-b\*` anteriores — não reescritos.
- **`app/docs/fase-b/implementacao-servidor.md` / `implementacao-web.md`** (narrativa B1, contagens da época) — mantidos como registro datado; a atualização de estado está nas notas do topo dos docs-irmãos e no README.

## 5 · Maior achado do gênero

O **README raiz** ainda descrevia o estado de 29/12/2026 (Fase B, release v3, schema 013, 75 rotas, 105+97 testes, 15 ADRs, «Propostas futuras» listando e-mail, saída da campanha e redefinição de senha como não implementadas) enquanto o código já tinha **auth v2 completo + domínio próprio + tradução PT-BR fases 1–2** (88 rotas, 20 arquivos de rota, 001–014, 32/229 + 22/223 testes, 23 ADRs, 50 rotas no SPA). Em segundo lugar, o **runbook §10** ainda descrevia a tradução como «fase 1 — condições» e o **`docs/operacao/dominio.md` §7** dizia que os registros de e-mail ainda não existiam no registro.br (já existem: DMARC/DKIM/SPF). Todos corrigidos nesta rodada; o que é limitação de infra (`deploy.yml` em `.fly.dev`) fica registrado sem conserto.

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\00-index.md` → pirâmide desta auditoria (resumo, mapa doc↔código, dossiês).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` · `CONTRIBUTING.md` · `app\README.md` → docs vivos corrigidos.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\{runbook,ci,dominio}.md` · `docs\api\referencia.md` · `docs\auditoria-drift.md` → operação/API/auditoria atualizadas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\{arquitetura,contrato-api,modelo-dados,deploy-fly,plano-implementacao,paridade-escopo}.md` · `auth-v2\*.md` · `traducao-srd\proposta.md` → notas de estado e correções factuais.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\contrato-rotas.test.js` · `app\web\src\router.js` · `app\server\migrations\` · `app\server\catalog\pt-BR\manifest.pt-BR.json` → evidência do código.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\{deploy-auth,deploy-ib-pt,pt5-fase2,pt3-condicoes}.md` → evidência das rodadas de estado.
