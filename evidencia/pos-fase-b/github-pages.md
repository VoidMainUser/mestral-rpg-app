# GitHub Pages — publicação dos artefatos de design (card GP)

Data: 2026-12-30 (BRT) · Card: `t_f0919a65` (GP) · Repo: `VoidMainUser/mestral-rpg-app` (público) · Branch: `main` · Path: `/` · Build type: `legacy` (`.nojekyll`, sem Jekyll, sem build de app).

Autorização do dono registrada no corpo do card. Nada em `app/`, `fly.toml`, workflows nem nos HTMLs de `ux/` foi tocado.

## O que foi criado (commit 1)

| Arquivo | Conteúdo |
|---|---|
| `.nojekyll` | vazio (0 bytes) — desliga o Jekyll |
| `index.html` | índice da raiz: título «Mestral RPG — artefatos de design (Fase A)», 4 cartões (`ux/04-wireframes/`, `ux/05-design-system/`, `ux/06-mockups/`, `ux/07-prototipo/`), nota «Fase A aprovada no Gate 0; o app real está em https://mestral-rpg.fly.dev». CSS inline com tokens claros de «Vela e tinta» (`--cor-fundo:#ece3d0`, `--cor-texto:#1f180e`, `--cor-texto-2:#473d2e`, `--cor-primaria:#82540a`, foco `#1f5f99`), fontes de sistema, zero requisição externa |

Os 4 `ux/*/index.html` não foram alterados (os `<title>` e tamanhos batem byte a byte com o local — ver tabela HTTP abaixo).

## Comandos executados

```bash
# 1) habilitar Pages (POST) — resposta 201 real:
gh api -X POST repos/VoidMainUser/mestral-rpg-app/pages \
  -f 'source[branch]=main' -f 'source[path]=/'
# {"url":"https://api.github.com/repos/VoidMainUser/mestral-rpg-app/pages","status":null,
#  "html_url":"https://voidmainuser.github.io/mestral-rpg-app/","build_type":"legacy",
#  "source":{"branch":"main","path":"/"},"public":true,"https_enforced":true}

# 2) commit + push fast-forward
git add .nojekyll index.html
git commit -m "chore(pages): indice e .nojekyll para publicar os artefatos no GitHub Pages"
git push origin main        # f6664f4..d913c72  main -> main

# 3) estado do Pages e do build
gh api repos/VoidMainUser/mestral-rpg-app/pages
gh api repos/VoidMainUser/mestral-rpg-app/pages/builds/latest
```

## Resposta do Pages (estado final, lido da API)

```json
{ "status": "built", "html_url": "https://voidmainuser.github.io/mestral-rpg-app/",
  "build_type": "legacy", "source": { "branch": "main", "path": "/" },
  "public": true, "https_enforced": true, "cname": null }
```

Builds recentes (`GET /repos/.../pages/builds?per_page=3`, do mais novo para o mais antigo):

| Build | Commit | status | duração | erro |
|---|---|---|---|---|
| `1519920005` | `d913c72` (o meu) | `built` | 31903 ms | — |
| — | `f6664f4` (commit anterior, primeiro build disparado ao habilitar o Pages) | `errored` | 0 ms | `Page build failed.` |

O build do `f6664f4` falhou com duração 0 ms (provável efeito do primeiro build disparado junto ao `POST /pages`, antes do `.nojekyll` existir); o build do `d913c72`, que contém `.nojekyll` + `index.html`, terminou `built` e é o que está servido.

## HTTP por URL (verificado após o build `built`)

`curl -sS -o <tmp> -w '%{http_code}'` — host exato devolvido pela API (`voidmainuser`, minúsculo):

| URL | HTTP | bytes servidos | `<title>` |
|---|---|---|---|
| https://voidmainuser.github.io/mestral-rpg-app/ | 200 | 5217 | Mestral RPG — artefatos de design (Fase A) |
| https://voidmainuser.github.io/mestral-rpg-app/ux/04-wireframes/ | 200 | 317188 | Mestral RPG · Wireframes lo-fi anotados (A4) — 1280×720 e 360×800 |
| https://voidmainuser.github.io/mestral-rpg-app/ux/05-design-system/ | 200 | 373298 | Mestral RPG · Design system A5 — direção visual «Vela e tinta» |
| https://voidmainuser.github.io/mestral-rpg-app/ux/06-mockups/ | 200 | 164702 | Mestral RPG · Mockups hi-fi A6 — telas-chave em 360×800 e 1280×720 |
| https://voidmainuser.github.io/mestral-rpg-app/ux/07-prototipo/ | 200 | 521423 | Mestral RPG · Protótipo navegável (Card A7) |

Os tamanhos são idênticos aos dos arquivos locais (`wc -c`), ou seja, o Pages está servindo exatamente os artefatos do repo. Nota de ambiente: `curl -o /dev/null` no Git Bash desta máquina retorna `rc=23` («client returned ERROR on write») mesmo com HTTP 200; a coleta acima grava em arquivo temporário próprio.

## Navegador real (Chromium headless, Playwright 1.5x do `app/e2e/node_modules`)

Script: `github-pages/verificar-navegador.js` · resultado bruto: `github-pages/resultado-navegador.json` · prints: `github-pages/index-1280x800.png`, `github-pages/prototipo-1280x800.png`. Viewport 1280×800, `waitUntil: 'load'`.

- **Índice**: título `Mestral RPG — artefatos de design (Fase A)` (igual ao `<h1>`), 4 links de cartão (`ux/04-wireframes/`, `ux/05-design-system/`, `ux/06-mockups/`, `ux/07-prototipo/`).
- **Clique em cada um dos 4 cartões** (a partir do índice, `click` real):
  - Wireframes → `…/ux/04-wireframes/`, título `Mestral RPG · Wireframes lo-fi anotados (A4) — 1280×720 e 360×800`;
  - Design system → `…/ux/05-design-system/`, título `Mestral RPG · Design system A5 — direção visual «Vela e tinta»`;
  - Mockups hi-fi → `…/ux/06-mockups/`, título `Mestral RPG · Mockups hi-fi A6 — telas-chave em 360×800 e 1280×720`;
  - Protótipo navegável → redireciona para `…/ux/07-prototipo/#/campanhas`, título `Minhas campanhas · Mestral RPG` (o protótipo é SPA por hash e sobrescreve o título).
  - 0 erro de console, 0 `pageerror`, 0 requisição falha em cada uma das 4 páginas.
- **Protótipo** (`…/ux/07-prototipo/`): carrega o roteador hash (`#/campanhas`), 502 caracteres de texto no `body`, 11 controles clicáveis; `localStorage.setItem/getItem` funciona (`origin=https://voidmainuser.github.io`, `isSecureContext=true`, protocolo `https:`); primeiro clique (`Demo · Mestre · Online`) abre a campanha sem erro de console/pageerror.
- **Totais da corrida**: `consoleErrors: []`, `pageErrors: []`, `requestFailed: []`.
- Print do índice conferido visualmente: 4 cartões com nome, descrição e caminho, nota do Gate 0 com link para `https://mestral-rpg.fly.dev`, rodapé; nenhum texto cortado ou ilegível.

## README e commits

- Commit 1 — `d913c72` `chore(pages): indice e .nojekyll para publicar os artefatos no GitHub Pages` (`.nojekyll`, `index.html`), push fast-forward `f6664f4..d913c72`.
- Commit 2 — `docs(pages): evidencia da publicacao no GitHub Pages`: seção «Ver os artefatos no navegador (GitHub Pages)» no `README.md` (5 URLs), este arquivo e os arquivos de `evidencia/pos-fase-b/github-pages/`. Push fast-forward para a `main` — ver `git log`/`git status` no fechamento do card.
- No momento do commit 2 o working tree tinha alterações de outro card em andamento (`app/e2e/`, `evidencia/pos-fase-b/e2e-achados.md`, e um trecho do `README.md` sobre a suíte E2E). Elas **não** entraram nos meus commits: o `README.md` foi commitado a partir do blob `HEAD` + apenas a minha seção.

## O que NÃO foi verificado

- Viewport de celular (360×800) no índice e nas 4 páginas — só 1280×800.
- Firefox/WebKit e dispositivos físicos — só Chromium headless do Playwright.
- URLs `/ux/04-wireframes/index.html` com arquivo explícito, Deep links do protótipo (`#/...` recarregados) e comportamento offline do protótipo além do `localStorage`.
- Tempo de propagação de CDN/edge em outros provedores; testado só da máquina local.
- Pagamento/aviso de domínio customizado, `https_enforced` em outros clientes (a API informa `true`).
