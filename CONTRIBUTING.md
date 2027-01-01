# Contribuindo

Este repositório é o **ui-driven** do Mestral RPG. O original `mestral-rpg-app` é
referência **somente leitura** — nunca rode `git` (nem `git -C`) dentro dele.

## Branch e remoto

- Trabalhamos na branch **`main`** (o remoto `origin` é `https://github.com/VoidMainUser/mestral-rpg-app` — ADR-0015).
- **Sem `push`, sem `tag`, sem force-push** sem autorização explícita do dono; os cards fecham com **commit local**.
- O histórico serve para consulta e rollback; o push é decisão do dono/orchestrator (o CI roda a cada push na `main` — `docs/operacao/ci.md`).

## Commits (Conventional Commits, pt-BR)

Formato: `tipo(escopo): descrição imperativa em minúscula, ≤ 72 chars, sem ponto final`.
Corpo opcional em lista explicando o quê e o porquê.

Tipos: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `style`, `perf`.

Escopos sugeridos:

| Escopo | Uso |
|---|---|
| `ux` | wireframes, mockups, protótipo, pesquisa/arquitetura de UX |
| `qa` | critérios de aceite, evidência, prints |
| `decisoes` | ADRs |
| `docs` | relatórios, README, guias |
| `chore` | infraestrutura, `.gitignore`, convenções |

Mensagens em pt-BR com acentuação correta. Ex.:
`docs(ux): wireframes lo-fi anotados nos dois viewports`.

## Fluxo de cada card

1. Ao terminar, faça **um commit local** apenas com os arquivos do seu card.
2. `git add <paths>` explícitos — **nunca `git add -A` cego**.
3. Confira que há algo em stage antes de commitar (`git status --short`).
4. Deixe o worktree limpo (`git status --short` vazio) ao encerrar.

## O que versionar

Tudo em `ux/`, `decisoes/`, `evidencia/` e `app/` é entregável e deve ser
versionado (inclusive prints do QA). O `.gitignore` cobre apenas ruído
(`node_modules/`, `__pycache__/`, `*.log`, `*.tmp`, `.DS_Store`, `Thumbs.db`).

## Fase B

A Fase B cria `app/` na **mesma `main`**, seguindo esta mesma convenção de
commits e escopos.
