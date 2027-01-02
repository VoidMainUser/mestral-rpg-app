# PUB-PAGES · Conferência do GitHub Pages no head `cf67f8e` (rodada v18)

**Card:** PUB-PAGES (`t_8555127f`) · **Data:** 2027-01-02 (BRT)
**Site:** <https://voidmainuser.github.io/mestral-rpg-app/> · **Repo:** `VoidMainUser/mestral-rpg-app` (público) · **Branch/path publicado:** `main` · `/` · **build_type:** `legacy` (`.nojekyll`, sem Jekyll, sem build de site)
**HEAD local de partida:** `a0e7bde` (FIX-DOC-PROD, **sem push**) · **HEAD em `origin/main` e no Pages:** `cf67f8e` (`cf67f8ee7f76da7c9cc5f8b60f9d6a902c92c1af`)
**DESTINO editado:** só esta evidência. **Intocado:** `app\server\**`, `app\web\**`, overlay/catálogo, `ux\**`, `README.md`, `proposta.md`, `glossario.json` (arquivos do FIX-DOC-PROD); `web\` do original (não lido); sem `kanban_create`; **commit local, sem push**.

---

## 1 · Como o Pages publica (lido do repo e da API)

| Fato | Valor | Evidência |
|---|---|---|
| Configuração do Pages | `build_type: legacy`, `source: {branch: "main", path: "/"}`, `status: built`, `html_url: https://voidmainuser.github.io/mestral-rpg-app/` | `gh api repos/VoidMainUser/mestral-rpg-app/pages` |
| **Workflow de Pages?** | **Não existe** — `.github\workflows\` tem só `ci.yml` (jobs `test-server`, `test-web`, `e2e`) e `deploy.yml` (Fly, `workflow_dispatch` manual, desligado); `grep -n "pages\|deploy-pages\|upload-pages-artifact\|gh-pages" .github\workflows\*.yml` = **0 linhas** | `.github\workflows\ci.yml:37-98`, `.github\workflows\deploy.yml:1-37` |
| **Gerador de site?** | **Não existe** — sem `scripts\` na raiz, sem `npm run docs` (`app\package.json:13-23`: `dev`, `build`, `start`, `test`, `lint:i18n`, `smoke`, `backup`, `restore`); os `ux\*\03-dossiers\gerar_*.py` são geradores **por pacote** de artefato de UX, não do site | `app\package.json:13-23`; `ux\29-sessions-ui\03-dossiers\gerar_catalogo.py:1-20` |
| Raiz publicada | `index.html` (5.215 B, «Mestral RPG — artefatos de design (Fase A)», 4 cartões + nota com `https://mestral-rpg.com.br`) + `.nojekyll` (0 B) | `index.html:1-155`, `.nojekyll` |
| **Como atualiza** | **`git push origin main`** (o Pages rebuilda `main:/` a cada push — nada de workflow nem de saída gerada a conferir) | `evidencia\pos-fase-b\github-pages.md:3`, `:23-39` |

**Conclusão do item 2 do card:** não há saída de gerador de site versionada a regenerar — o Pages publica o próprio `main:/` (legacy). Nada foi gerado.

---

## 2 · Build do Pages no push da rodada

`gh api repos/VoidMainUser/mestral-rpg-app/pages/builds/latest` (lido em 02/01/2027):

```json
{"commit":"cf67f8ee7f76da7c9cc5f8b60f9d6a902c92c1af","created_at":"2027-01-02T05:34:26Z",
 "error":{"message":null},"status":"built","updated_at":"2027-01-02T05:35:14Z"}
```

`gh api "repos/VoidMainUser/mestral-rpg-app/pages/builds?per_page=6"`:

| Commit | status | created_at (UTC) | duração |
|---|---|---|---:|
| **`cf67f8e`** | **`built`** | 2027-01-02T05:34:26Z | 48526 ms |
| `98e6b84` | `built` | 2027-01-01T09:42:54Z | 28838 ms |
| `497773c` | `built` | 2027-01-01T09:10:58Z | 42372 ms |
| `75b9e77` | `built` | 2027-01-01T08:49:18Z | 30709 ms |
| `fe0bdb4` | `built` | 2027-01-01T08:47:56Z | 24481 ms |
| `e3ab81f` | `built` | 2027-01-01T08:34:37Z | 41309 ms |

CI do run `53254849204` (head `cf67f8e`) — `gh api repos/.../actions/runs/53254849204/jobs` → `test-server success`, `test-web success`, `e2e success` (**sem job `pages`** — não existe workflow de Pages).

**Pages publicado = `cf67f8e`** (último build `built`, mesmo commit de `origin/main`).

---

## 3 · Amostras: publicado × fonte no repo (`origin/main` = `cf67f8e`)

Método: `python3 urllib` baixa a URL; compara **byte a byte** com `git show origin/main:<path>` (blob LF). `sha12` = 12 primeiros hex do sha256.

| URL (base `https://voidmainuser.github.io/mestral-rpg-app/`) | HTTP | bytes | sha12 servido | sha12 blob `cf67f8e` | idêntico |
|---|---|---:|---|---|---|
| `/` (= `index.html`) — **índice** | 200 | 5.215 | `92031ecba7fc` | `92031ecba7fc` | ✅ |
| `/ux/00-inventario-funcional.md` — **licença** (§5.9 «Licença e créditos», `:462`) | 200 | 96.768 | `6d12a80caf8d` | `6d12a80caf8d` | ✅ |
| `/app/docs/fase-b/traducao-srd/proposta.md` — **licença SRD** (CC BY 4.0, `:181-183`, `:222`) | 200 | 22.692 | `287dd17c86e4` | `287dd17c86e4` | ✅ |
| `/app/docs/fase-b/revisao-blocospt.md` — **revisão mais recente** (commit `46ac424`) | 200 | 14.917 | `52336472799d` | `52336472799d` | ✅ |
| `/app/docs/fase-b/traducao-srd/revisao-fase8c.md` — revisão da fase 8 | 200 | 25.707 | `dcdeeb2d56f2` | `dcdeeb2d56f2` | ✅ |
| `/ux/23-revisoes/R8b-X-fix8.md` — última revisão de UX | 200 | 11.627 | `d8c221445ba8` | `d8c221445ba8` | ✅ |
| `/evidencia/pos-fase-b/deploy-r3b.md` — evidência DEP-R3b | 200 | 12.081 | `f9a34b4924fa` | `f9a34b4924fa` | ✅ |
| `/evidencia/pos-fase-b/pt23-prosa-classes-backgrounds.md` | 200 | 15.662 | `6efc965f36c0` | `6efc965f36c0` | ✅ |
| `/evidencia/pos-fase-b/pt21-fase8.md` | 200 | 20.142 | `8c06250c6bff` | `8c06250c6bff` | ✅ |
| `/evidencia/pos-fase-b/fix-blocospt.md` | 200 | 11.580 | `0ab05e9c17fc` | `0ab05e9c17fc` | ✅ |
| `/ux/29-sessions-ui/index.html` — hub de UX | 200 | 45.126 | `de3b13350a44` | `de3b13350a44` | ✅ |

**12/12 = 200 e sha256 == `git show origin/main:<path>`.** O site publicado está, byte a byte, no head `cf67f8e`.

---

## 4 · O que ainda **não** está publicado (commit local `a0e7bde`)

`git log --oneline origin/main..HEAD` → `a0e7bde docs: frase de producao real (v18/1326/fases 1-8) e observacoes do R-PT-K` (`git diff --stat origin/main..HEAD`): `README.md`, `app\server\catalog\pt-BR\glossario.json`, `evidencia\pos-fase-b\deploy-r3b.md` (+125), `evidencia\pos-fase-b\fix-doc-prod.md` (novo, 96), `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md`.

Confirmado no ar que a versão publicada é a de `cf67f8e` e **não** a de `a0e7bde`:
`/evidencia/pos-fase-b/deploy-r3b.md` baixado = 12.081 B, 134 linhas, **sem `## 6`** (o §6 «Consolidação final — 2.ª etapa…» só existe no commit local `a0e7bde`; `grep '^## ' evidencia/pos-fase-b/deploy-r3b.md` no HEAD local mostra `:125 ## 6 …`). `fix-doc-prod.md` e o `README.md` corrigido também não estão no ar.

**`precisa_push = true`.** O Pages publica só com push para `main` — **não executado** (card de push próprio, `t_821096a9` PUSH-DOCS). Comando exato (fast-forward; o local é 1 commit à frente de `origin/main`):

```bash
cd /c/Users/jonna/Documents/mestral-rpg-ui-driven
git fetch origin && git status
git push origin main        # a0e7bde (+ este commit de evidência) → Pages rebuilda ~40-50 s
gh api repos/VoidMainUser/mestral-rpg-app/pages/builds/latest --jq '{status,commit}'
```

---

## 5 · Observação (fora do escopo do PUB-PAGES — só registro, nada editado)

`ux/29-sessions-ui/css/sessoes-ui.css` e `ux/27-push-ui/css/push-ui.css` são **concatenações versionadas** de `app/web/src/styles/{ds,app,auth}.css` (`gerar_catalogo.py:31-33`, `:469`). O FIX-BLOCOSPT (`fa06448`) acrescentou 2 linhas a `app.css` (`.cat-pt__secao`, `app/web/src/styles/app.css:344-345`), e `grep -l "cat-pt__secao" ux/**` = **0 arquivos** (os dois CSS de pacote têm `.cat-pt__bloco` mas não `.cat-pt__secao`) → os pacotes UX 27 e 29 estão ~2 linhas atrás do `app.css` do head. Não regenerei: são artefatos de outros cards (PU/SES) e o Pages não depende deles para publicar; fica como achado para decisão do orchestrator.
