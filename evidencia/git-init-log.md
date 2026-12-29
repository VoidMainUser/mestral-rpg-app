# Log da inicialização do repositório (card G3)

- **Repositório:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Branch:** `main` (criada com `git init -b main`)
- **Remote:** nenhum (`git remote -v` vazio)
- **Push:** não realizado
- **Tags:** nenhuma
- **Identidade dos commits:** `VoidMainUser <voidmainuser@noreply.codeberg.org>` (configuração global já existente; sem override local)
- **Convenção:** Conventional Commits em pt-BR, com acentuação correta
- **Supersede:** cards G (`t_886ebe53`) e G2 (`t_a5d4c8fe`), que não executaram

## `git log --oneline --decorate`

```
2ec8f60 (HEAD -> main) chore: convenção de commits e gitignore
5993bb9 docs(ux): design system, tokens e ADR da direção visual
8bc13b8 docs(ux): wireframes lo-fi anotados nos dois viewports
02a523f docs(ux): arquitetura de informação, abas e ADRs das direções do dono
4b1d035 docs(ux): pesquisa, personas e jornadas da noite de jogo
597c5d3 docs(ux): inventário funcional verificado do original
```

## `git log --oneline --stat`

```
2ec8f60 chore: convenção de commits e gitignore
 .gitignore      |  6 ++++++
 CONTRIBUTING.md | 48 ++++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 54 insertions(+)
5993bb9 docs(ux): design system, tokens e ADR da direção visual
 decisoes/ADR-0006-direcao-visual.md |  100 +
 ux/05-design-system/README.md       |   47 +
 ux/05-design-system/index.html      | 3739 +++++++++++++++++++++++++++++++++++
 3 files changed, 3886 insertions(+)
8bc13b8 docs(ux): wireframes lo-fi anotados nos dois viewports
 ux/04-wireframes/README.md  |   97 ++
 ux/04-wireframes/index.html | 3147 +++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 3244 insertions(+)
02a523f docs(ux): arquitetura de informação, abas e ADRs das direções do dono
 decisoes/ADR-0001-abas.md                    |  64 +++
 decisoes/ADR-0002-ajuda-primeiro-uso.md      |  72 +++
 decisoes/ADR-0003-templates-de-personagem.md |  70 +++
 decisoes/ADR-0004-chat-e-rolagem-ao-vivo.md  |  66 +++
 decisoes/ADR-0005-cortes-menos-e-mais.md     |  80 ++++
 ux/03-arquitetura-informacao.md              | 687 +++++++++++++++++++++++++++
 6 files changed, 1039 insertions(+)
4b1d035 docs(ux): pesquisa, personas e jornadas da noite de jogo
 ux/01-pesquisa.md | 117 +++++++
 ux/02-jornadas.md | 886 ++++++++++++++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 1003 insertions(+)
597c5d3 docs(ux): inventário funcional verificado do original
 ux/00-inventario-funcional.md | 614 ++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 614 insertions(+)
```

## Arquivos versionados (`git ls-files`)

```
.gitignore
CONTRIBUTING.md
decisoes/ADR-0001-abas.md
decisoes/ADR-0002-ajuda-primeiro-uso.md
decisoes/ADR-0003-templates-de-personagem.md
decisoes/ADR-0004-chat-e-rolagem-ao-vivo.md
decisoes/ADR-0005-cortes-menos-e-mais.md
decisoes/ADR-0006-direcao-visual.md
ux/00-inventario-funcional.md
ux/01-pesquisa.md
ux/02-jornadas.md
ux/03-arquitetura-informacao.md
ux/04-wireframes/README.md
ux/04-wireframes/index.html
ux/05-design-system/README.md
ux/05-design-system/index.html
```

## Verificação final

- `git status --short`: vazio (worktree limpo) antes do commit deste arquivo
- `git remote -v`: vazio
- `git tag -l`: vazio
- Branch atual: `main`
- Nenhum arquivo de `ux/` ou `decisoes/` foi alterado; apenas adicionados ao
  índice (não havia histórico anterior).
- Este arquivo (`evidencia/git-init-log.md`) é commitado em seguida com
  `chore(git): registra log da inicialização`; por isso o próprio commit não
  consta no log acima.
