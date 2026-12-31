# DV · Sweep do domínio canônico `mestral-rpg.fly.dev` → `mestral-rpg.com.br`

- **Card:** t_311cd009 (DV) · **Data:** 2026-12-31 (BRT) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, `origin` = `VoidMainUser/mestral-rpg-app`)
- **Pedido:** domínio canônico é **`https://mestral-rpg.com.br`** (cert OK, `www`→301, `.fly.dev` é alias técnico). Trocar as menções a `mestral-rpg.fly.dev` em docs/artefatos onde é **URL do produto/copy** e manter onde é **factual/técnico**; depois conferir o GitHub Pages.

## 1 · Varredura

Comando (antes e depois):

```bash
grep -rn --exclude-dir=node_modules --exclude-dir=.git "mestral-rpg\.fly\.dev" .
```

| Momento | Linhas (linhas de resultado) | Ocorrências da string | Arquivos |
|---|---|---|---|
| Antes | 117 | 124 | 42 |
| Trocadas | 24 | 27 | 8 |
| Mantidas | 93 | 97 | 34 |

Regra aplicada: **trocar** quando o endereço é o endereço público do app (README, índice do Pages, guias de instalação/PWA, docs de deploy/plano, runbook operacional, relatório de gate); **manter** quando é registro técnico/factual datado (alias, redirect, origens JS do Google autorizadas, URL de health do CI, testes do domínio, ADRs, `evidencia\**`, e relatórios de auditoria datados). Nenhuma evidência histórica foi reescrita.

## 2 · Trocadas (24 linhas · 27 ocorrências · 8 arquivos)

| Arquivo | Linhas | O que era |
|---|---|---|
| `README.md` | 5 (7, 14, 121, 143, 223) | URL de produção, instrução de acesso e resumo da Fase B |
| `index.html` | 1 (155) | Nota + link «o app real está em …» no índice do GitHub Pages |
| `gate-1/relatorio.md` | 3 (35, 38, 122) | URL do app Fly, curl do Gate 1 e passo de criação da conta mestre |
| `app/docs/fase-b/deploy-fly.md` | 2 (14, 118) | «URL pública» e passo de pós-deploy (curl/Playwright) |
| `app/docs/fase-b/plano-implementacao.md` | 1 (142) | Produção: URL + health ok |
| `app/docs/fase-b/pwa-instalacao.md` | 7 (3, 9, 15, 22, 33, 40, 41) | «URL de produção» e passo a passo de instalação/limpeza de dados do PWA |
| `app/docs/fase-b/pwa-update.md` | 1 (3) | «URL de produção» |
| `docs/operacao/runbook.md` | 4 (7, 32, 174, 194) | URL pública do app e curls de health (`/api/health`) |

Substituição mecânica: `mestral-rpg.fly.dev` → `mestral-rpg.com.br` (o esquema `https://` já estava presente em todas as linhas trocadas).

## 3 · Mantidas (93 linhas · 97 ocorrências · 34 arquivos)

### 3.1 · Evidência histórica — `evidencia\**` (16 arquivos, 50 linhas, 50 ocorrências)

Não reescrita por regra do card (histórico do que foi executado na época, contra o host então vigente).

| Arquivo | Linhas | Motivo |
|---|---|---|
| `evidencia/beta/00-index.md` | 1 | registro do beta (app em `.fly.dev`, 30/12/2026) |
| `evidencia/beta/relatorio-beta.md` | 1 | idem |
| `evidencia/beta/03-dossiers/notas-de-campo.md` | 1 | idem (SW scope) |
| `evidencia/beta/jornadas/j1-setup-convite-ficha.md` | 2 | idem (app + cofre) |
| `evidencia/beta/jornadas/j2-mesa-ao-vivo.md` | 2 | idem |
| `evidencia/beta/jornadas/j3-ficha-rolagem-combate.md` | 1 | idem |
| `evidencia/beta/jornadas/j4-catalogo-notas-cronica-export.md` | 1 | idem |
| `evidencia/beta/jornadas/j5-tema-splash-pwa-privacidade.md` | 3 | idem |
| `evidencia/fase-b/fly-deploy.md` | 9 | registro do deploy da Fase B (hostname, curl, WS, Playwright, prints) |
| `evidencia/pos-fase-b/deploy-auth.md` | 1 | smoke do deploy do auth v2 (antes de o canônico virar copy) |
| `evidencia/pos-fase-b/deploy-q.md` | 3 | smoke do deploy pós-Q |
| `evidencia/pos-fase-b/dominio-dns.md` | 7 | registro do card D1 (CNAME `gndlrlk.mestral-rpg.fly.dev`, alias, verificação) |
| `evidencia/pos-fase-b/dominio-verificacao.md` | 3 | registro do card V (CNAME + curl do alias) |
| `evidencia/pos-fase-b/github-pages.md` | 2 | registro do card GP (texto do índice da época, print) |
| `evidencia/pos-fase-b/pwa-instalacao.md` | 8 | registro do card PI (origem/SW scope em `.fly.dev`) |
| `evidencia/pos-fase-b/pwa-update.md` | 5 | registro do card PU (URLs/curl/SW scope) |

### 3.2 · Registro técnico/factual fora de `evidencia\**` (18 arquivos, 43 linhas, 47 ocorrências)

| Arquivo | Linhas | Motivo (factual/técnico) |
|---|---|---|
| `docs/operacao/dominio.md` | 9 | **Documento do domínio/alias** — tabela do alias mantido, CNAME `gndlrlk.mestral-rpg.fly.dev`, redirect `www`→apex, origens JS, verificação do card V. Mantido por definição do card. |
| `docs/operacao/runbook.md` | 2 (8, 152) | linha 8: parágrafo que descreve o **alias**; linha 152: **origens JavaScript autorizadas** no Google (lista factual das 4). As demais ocorrências do arquivo (URL pública e curls de health) foram trocadas. |
| `app/fly.toml` | 1 (19) | comentário de config: «mestral-rpg.fly.dev segue como alias» |
| `app/server/test/dominio.test.js` | 2 (40, 72) | testes do comportamento do alias (`Host: mestral-rpg.fly.dev` sem redirect; CSRF nos 3 hosts) |
| `decisoes/ADR-0015-deploy-github-fly.md` | 3 | ADR datado (registro histórico da decisão de deploy da Fase A; ADR não se reescreve) |
| `decisoes/ADR-0016-google-sign-in-gis.md` | 1 | lista factual das origens JS autorizadas no Google Cloud |
| `decisoes/ADR-0023-dominio-canonico-e-links.md` | 2 | ADR do **domínio canônico**: define apex como canônico e `.fly.dev` como alias |
| `app/docs/fase-b/auth-v2/arquitetura-auth.md` | 1 (187) | checklist das origens JS autorizadas no Google (4 origens, inclui o alias) |
| `app/docs/fase-b/seguranca-pos-correcao.md` | 12 | **relatório de auditoria datado** (card P5, 30/12/2026): baseline de produção com comandos/`Origin: https://mestral-rpg.fly.dev` efetivamente executados contra o host da época. Reescrever falsificaria a evidência — tratado como `evidencia\**`. |
| `.github/workflows/deploy.yml` | 1 (51) | `HEALTH_URL: https://mestral-rpg.fly.dev/api/health` — health check pós-deploy pelo alias técnico (infra, fora do escopo «docs/artefatos»; alias serve 200) |
| `docs/operacao/ci.md` | 1 (95) | descreve o `HEALTH_URL` do workflow acima (tem de casar com `deploy.yml`) |
| `ux/13-auth-ux/00-index.md` | 1 | citação factual: «`https://mestral-rpg.fly.dev` como alias» |
| `ux/13-auth-ux/02-analysis/01-mapa-telas-rotas-e-cortes.md` | 1 | idem («continua como alias»; nota do e2e/deploy em `.fly.dev`) |
| `ux/13-auth-ux/02-analysis/08-decisoes-abertas.md` | 1 | idem («mantido como alias») |
| `ux/13-auth-ux/03-dossiers/decisoes-e-criterios-vigentes.md` | 1 | citação literal do ADR-0015 (`:11`) |
| `ux/13-auth-ux/03-dossiers/fontes-lidas.md` | 3 | citações do ADR-0015, do `dominio.md:12-15` e do `dominio.test.js` (fontes lidas) |
| `ux/21-conta-membros/02-analysis/03-copy-pt-br.md` | 1 (128) | **lista de termos proibidos** no texto visível (o domínio antigo não pode aparecer na UI) |

### 3.3 · Nota sobre `deploy.yml` / `ci.md`

O workflow de deploy usa `mestral-rpg.fly.dev` como `HEALTH_URL` (alias técnico que responde 200). Não foi alterado: o card é de docs/artefatos e mexer no workflow exige rodar o CI/deploy de novo. Se o dono quiser, uma tarefa futura troca `HEALTH_URL` para `https://mestral-rpg.com.br/api/health` (o canônico responde 200 no `/api/health`, ver `docs/operacao/dominio.md` §5.1) e ajusta `ci.md:95` junto.

## 4 · Commit, push e GitHub Pages

- **Commit 1 — `29e5000`** `docs: dominio canonico mestral-rpg.com.br em docs e artefatos` (10 arquivos, +135/−24: as 8 trocas + `docs/operacao/dominio.md` §8 + este arquivo). `git diff --stat` das trocas: `README.md 10`, `app/docs/fase-b/deploy-fly.md 4`, `app/docs/fase-b/plano-implementacao.md 2`, `app/docs/fase-b/pwa-instalacao.md 14`, `app/docs/fase-b/pwa-update.md 2`, `docs/operacao/runbook.md 8`, `gate-1/relatorio.md 6`, `index.html 2` (24 inserções, 24 deleções).
- **Push:** `git push origin main` fast-forward `434a86c..29e5000` (sem force).
- **GitHub Pages (após o push):** build `1524371410` — `status: built`, `commit: 29e5000b37e4a158ca914b4db0b4b4226bb10b56` (== `origin/main`), 38,8 s, sem erro; `gh api …/pages` → `status: built`.
- **HTTP (cache-busting, corpo baixado):** `/` **200** (5215 B), `/ux/04-wireframes/` **200** (532200 B), `/ux/05-design-system/` **200** (822106 B), `/ux/06-mockups/` **200** (426875 B), `/ux/07-prototipo/` **200** (750573 B) — todos com sha256 **igual** ao arquivo local do repo nesse commit.
- **Conteúdo novo confirmado:** raiz já serve o link `https://mestral-rpg.com.br` (0 ocorrência de `fly.dev`); wireframes e protótipo trazem o auth v2 («Continuar com o Google», «Esqueci»).
- **Commit 2** registra esta conferência em `docs/operacao/dominio.md` §8 e aqui; o Pages rebuilda a partir dele (conteúdo publicado inalterado).
- Detalhe: no Git Bash desta máquina `curl -o /dev/null` devolve `rc=23` («client returned ERROR on write») mesmo com HTTP 200; a conferência acima baixou o corpo em memória (Python `urllib`) e comparou sha256.

SOURCES
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` — §8: varredura + conferência do GitHub Pages; §1–§7: domínio, DNS, alias.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\dominio-dns.md` — registro do card D1 (alias/CNAME).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\dominio-verificacao.md` — registro do card V (verificação apex 200 / www 301 / alias 200).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\github-pages.md` — registro do card GP (publicação do Pages na época).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0023-dominio-canonico-e-links.md` — ADR do domínio canônico e do alias.
