# Publicação no GitHub — `VoidMainUser/mestral-rpg-app` (apagar, recriar vazio, push da `main`)

- **Card:** BG · **Executado em:** 2026-12-29 21:47–21:50 (America/Sao_Paulo, UTC-03:00) · **Workspace:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Autorização:** explícita do dono (29/12/2026) para apagar o repositório remoto antigo `VoidMainUser/mestral-rpg-app`, recriá-lo vazio com o mesmo nome e subir este projeto novo.
- **Escopo alterado:** apenas o repositório remoto no GitHub e o remoto local `origin` deste repo; no working tree, só este arquivo (`evidencia/fase-b/github-push.md`). O original `C:\Users\jonna\Documents\mestral-rpg-app` **não foi acessado** (nem o `web\` dele).

---

## 1 · Pré-checagens (antes de qualquer mudança no remoto)

| Verificação | Comando | Resultado |
|---|---|---|
| Worktree limpo | `git status --short` | **vazio** (limpo) |
| Branch | `git branch -vv` | `* main a80d2cb` (sem upstream) |
| Remoto local | `git remote -v` | **vazio** (nenhum remoto configurado) |
| Histórico | `git log --oneline` · `git rev-list --count main` | **30 commits**, de `597c5d3` (docs(ux): inventário funcional) até `a80d2cb` (fix(web): correções dos achados do QA, segurança e gate final) |
| `gh` instalado | `gh --version` | `gh version 2.103.3 (2026-10-26)` |
| Autenticação `gh` | `gh auth status` | **autenticado** em `github.com` como `VoidMainUser` (keyring; protocolo de git: `https`; escopos incluem `repo` e **`delete_repo`**) — token **não** impresso |
| Repositório remoto antes | `gh repo view VoidMainUser/mestral-rpg-app --json name,visibility,isPrivate,defaultBranchRef,url,createdAt,pushedAt` | `name: mestral-rpg-app`, `visibility: PUBLIC`, `isPrivate: false`, `defaultBranchRef.name: main`, `url: https://github.com/VoidMainUser/mestral-rpg-app`, criado em `2026-12-25T22:47:57Z`, último push `2026-12-29T01:11:37Z` |
| Repositório remoto antes (API) | `gh api repos/VoidMainUser/mestral-rpg-app` · `.../git/ref/heads/main` | `id: 1511885122`, `size: 5743` KB, `main` = `fbe3c4f1e47c2482b7abb82afdf5cbccb747b7e8` (registrado só como referência do que foi apagado) |
| Segredos versionados | `git ls-files \| grep -Ei '(^\|/)(\.env\|\.env\..*\|.*\.pem\|.*\.key\|.*\.p12\|.*credential.*\|.*secret.*\|.*\.sqlite.*\|.*\.db)$\|(^\|/)data/'` e `git grep -nIE` para `ghp_…`, `github_pat_…`, `AKIA…`, `-----BEGIN … PRIVATE KEY-----`, `sk-…`, `xox…` | **nenhum arquivo** suspeito entre os 426 arquivos versionados; **nenhuma ocorrência** dos padrões de token/chave (fora de `evidencia/`). Nenhum `*.sqlite*`, `*.db`, `.env` ou `app/**/data` versionado. Não há `fly.toml`/`Dockerfile` ainda (ficam para o card BFly). |
| Maiores arquivos versionados | `git ls-files` + `ls -l` | maior é `app/server/catalog/srd-5.2.1.json` (1,97 MB); demais são PNGs de evidência ≤ 566 kB — adequado ao GitHub |
| Diretórios versionados | `git ls-files \| cut -d/ -f1` | `app` (172), `evidencia` (217), `ux` (17), `decisoes` (15), `gate-0`, `gate-1`, `README.md`, `CONTRIBUTING.md`, `.gitignore` |

### Testes (última verificação antes de publicar — executados por mim, agora)

| Pacote | Comando | Resultado |
|---|---|---|
| `app/server` | `npm test` (`vitest run`) | **18 arquivos · 105/105 testes verdes** (3,80 s), exit 0 |
| `app/web` | `npm test` (`vitest run`) | **10 arquivos · 97/97 testes verdes** (3,20 s), exit 0 |

---

## 2 · Apagar e recriar o remoto (autorizado pelo dono)

| Passo | Comando | Resultado |
|---|---|---|
| Apagar | `gh repo delete VoidMainUser/mestral-rpg-app --yes` | exit 0, sem saída (nenhum erro de escopo: `delete_repo` presente) |
| Confirmar ausência | `gh repo view VoidMainUser/mestral-rpg-app --json name` | exit 1 — `GraphQL: Could not resolve to a Repository with the name 'VoidMainUser/mestral-rpg-app'. (repository)` (esperado) |
| Recriar vazio | `gh repo create VoidMainUser/mestral-rpg-app --public` | exit 0 — `https://github.com/VoidMainUser/mestral-rpg-app` |
| Conferir novo | `gh repo view VoidMainUser/mestral-rpg-app --json name,visibility,defaultBranchRef,url,createdAt` | `visibility: PUBLIC` (mesma do antigo), `defaultBranchRef.name: ""` (vazio, sem README/licença/gitignore), `createdAt: 2026-12-30T00:48:03Z` |

O novo repositório nasceu **vazio** (sem commit inicial, sem branch): `defaultBranchRef` só passou a `main` após o push.

---

## 3 · Push

- **Remoto configurado:** HTTPS — `git remote add origin https://github.com/VoidMainUser/mestral-rpg-app.git`. (`git remote -v` confirmou fetch/push para a mesma URL.)
- **Credencial:** o credential helper do `gh` CLI já configurado em `C:/Users/jonna/.gitconfig` (`!'C:\Program Files\GitHub CLI\gh.exe' auth git-credential`), com o `gh` autenticado como `VoidMainUser` via keyring — nenhum token foi colado, impresso ou gravado no repo. SSH (`git@github.com:VoidMainUser/mestral-rpg-app.git`) existe no remoto, mas **não** foi usado.
- **Comando:** `GIT_TERMINAL_PROMPT=0 git push -u origin main` (sem `--force`; o remoto estava vazio)
- **Saída:**
  ```
  To https://github.com/VoidMainUser/mestral-rpg-app.git
   * [new branch]      main -> main
  branch 'main' set up to track 'origin/main'.
  ```
  exit 0.

---

## 4 · Verificação pós-push

| Verificação | Comando | Resultado |
|---|---|---|
| `main` local | `git rev-parse main` | `a80d2cb4adfa656dbd7865789cef1cce4c60f7ac` |
| `origin/main` local | `git rev-parse origin/main` | `a80d2cb4adfa656dbd7865789cef1cce4c60f7ac` (igual) |
| Remoto | `git ls-remote origin main` | `a80d2cb4adfa656dbd7865789cef1cce4c60f7ac	refs/heads/main` (**igual ao local**) |
| Metadados do repo | `gh repo view VoidMainUser/mestral-rpg-app --json url,visibility,defaultBranchRef,isPrivate,createdAt,sshUrl` | `url: https://github.com/VoidMainUser/mestral-rpg-app`, `visibility: PUBLIC`, `isPrivate: false`, `defaultBranchRef.name: main`, `createdAt: 2026-12-30T00:48:03Z`, `sshUrl: git@github.com:VoidMainUser/mestral-rpg-app.git` |
| Branch `main` via API | `gh api repos/VoidMainUser/mestral-rpg-app/branches/main` | `name: main`, `protected: false`, `sha: a80d2cb4adfa656dbd7865789cef1cce4c60f7ac` |
| Repo via API | `gh api repos/VoidMainUser/mestral-rpg-app` | `id: 1517393874` (novo; o antigo era `1511885122`), `private: false`, `visibility: public`, `default_branch: main`, `pushed_at: 2026-12-30T00:48:21Z` |
| Histórico remoto | — | 30 commits (mesmo `rev-list --count main` = 30) |
| Worktree | `git status --short` | limpo; `git status -sb` = `## main...origin/main` |

**Link do repositório:** https://github.com/VoidMainUser/mestral-rpg-app

---

## 5 · Commit desta evidência

- Commit local `docs(deploy): registro da publicacao no github` com **somente** `evidencia/fase-b/github-push.md` na `main`, seguido de `git push origin main` (fast-forward, **sem `--force`**).
- Hash e re-verificação após esse push: ver seção 6 (preenchida no fim do card).

---

## 6 · Fechamento (commit de evidência e segundo push)

- Commit local `docs(deploy): registro da publicacao no github` contendo **somente** `evidencia/fase-b/github-push.md`, criado sobre `a80d2cb` (`main`). Ele é o HEAD final da `main`; o hash exato está registrado no metadata do card BG (`main_sha` / `remote_sha` / `commits`) e em `git log -1`.
- `git push origin main` (fast-forward, **sem `--force`**): ok; `origin/main` == `main` == HEAD.
- `git ls-remote origin main`: igual ao HEAD local.
- `git status --short`: limpo; `main` rastreando `origin/main` sem divergência.
- Nada foi apagado além do repositório remoto autorizado: o original em disco (`C:\Users\jonna\Documents\mestral-rpg-app`) não foi tocado/lido; volumes e app do Fly não foram tocados (ficam para o BFly).

---

## 7 · O que NÃO foi verificado

- **Conteúdo do repositório apagado:** não houve clone/backup do remoto antigo (autorizado apagar; o projeto antigo em disco permanece intocado). O hash antigo da `main` (`fbe3c4f1e47c2482b7abb82afdf5cbccb747b7e8`) foi registrado apenas como referência.
- **Branch protection / rulesets / Actions / Pages / webhooks / deploy keys / secrets do repo antigo:** não foram consultados antes de apagar; o repo novo nasce sem nenhum desses recursos. Se o antigo tinha settings, eles não foram recriados (fora do escopo do card).
- **Visibilidade de verificações no GitHub UI:** a checagem foi pela API/CLI (`gh`), não por navegador; o `git ls-remote` e a API confirmam branch e hash.
- **Clone limpo a partir do remoto:** não foi feito `git clone` de verificação em outro diretório; a igualdade de hash (`ls-remote` == local) e a listagem da branch pela API cobrem a verificação pedida.
- **Escopo/escrita de colaboradores e assinatura de commits:** não configurados/verificados (não pedidos).
- **Reexecução completa do `npm run build` / e2e:** não repetidos neste card; os testes unitários de `app/server` e `app/web` foram executados (todos verdes) e a evidência do FF (`evidencia/fase-b/correcoes-frontend.md`) registra build e e2e verdes no commit `a80d2cb`, que é exatamente o hash publicado.

---

## SOURCES

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-frontend.md` — evidência do card FF (build e e2e verdes no commit `a80d2cb`, hash publicado).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\package.json` — script `test` (vitest) usado na pré-checagem.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\package.json` — script `test` (vitest) usado na pré-checagem.
- `https://github.com/VoidMainUser/mestral-rpg-app` — repositório público recriado e populado com a `main` deste projeto.
