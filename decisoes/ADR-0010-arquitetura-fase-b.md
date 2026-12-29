# ADR-0010 — Arquitetura da Fase B: stack decidida, monorepo `app\` (server + web) e reuso do servidor original

- **Status:** **adotada** — decisão do arquiteto na abertura da Fase B (Gate 0 aprovado pelo dono em 29/12/2026).
- **Data:** 2026-12-29
- **Decisores:** technical-architect (card B1), a pedido do dono (Gate 0)
- **Contexto de origem:** card B1 (`t_42c472d1`); `ux\00-inventario-funcional.md` (70 rotas, 8 tipos de evento, 18 tabelas); `ux\07-prototipo` (36 rotas + 404); `gate-0\relatorio.md` §3 item 8; ADRs `ADR-0001..0009` (UX).
- **Evidência:** `[V]` = lido no original `C:\Users\jonna\Documents\mestral-rpg-app\`; `[D]` = decisão desta arquitetura.

## Contexto

- A Fase A fechou a experiência: 5 abas, 36 rotas + 404 no protótipo, 106 critérios de aceite, DS «Vela e tinta» (100 tokens, C1–C23, tema claro), ADRs 0001–0009 ratificadas no Gate 0. **A interface não se redesenha.**
- O original tem um servidor Fastify 5 + Zod 4 + `ws` + `better-sqlite3` (SQLite WAL) com 70 rotas, 8 tipos de evento, autoridade de rolagem, idempotência, privacidade por audiência, migrações 001–012 e catálogo SRD 5.2.1 (14 tipos · 1.326 registros) — tudo **lido e inventariado** (`[V]` `ux\00`; `server\src`, `server\migrations`, `server\catalog`), mas a interface dele (`web\`) é **proibida** de leitura e não é referência.
- O dono decidiu a stack da Fase B: **Node ≥ 22, Fastify 5, Zod 4, `ws`, `better-sqlite3` (SQLite WAL), React 19 + Vite 8, PWA sem biblioteca, Vitest** — com **reaproveitar a lógica do original**.
- Restrições: continua um app de mesa single-node barato (1 Machine 512 MB, volume 1 GB, Fly `iad`); sem CDN/fontes externas; pt-BR; D&D 5e 2024 (SRD 5.2.1) somente; sem e-mail/push/mapa/voz/3D (ADR-0005).

## Decisão

1. **Estrutura `app\` no mesmo repositório (`main`), monorepo com npm workspaces:**
   - `app\package.json` (`workspaces: ["server","web"]`, scripts de raiz que delegam: `dev`, `dev:web`, `build`, `start`, `test`, `smoke`, `e2e:smoke`, `backup`, `restore`, `catalog:build`), uma única `package-lock.json`;
   - `app\server\` — `src/` (cópia adaptada de `server\src` + módulos novos), `migrations/` (001–012 + **013**), `catalog/` (cópia do snapshot + manifesto), `test/`;
   - `app\web\` — React 19 + Vite 8 (`src/`, `public/`, `sw/`, `dist/` gerado);
   - `app\docs\fase-b\` (esta documentação), `app\Dockerfile`, `app\fly.toml`, `app\ops\`, `.github\workflows\` na **raiz** do repo (exigência do GitHub).
2. **Reuso do servidor original, não da interface:** copiar `server\src` (lógica de domínio, rotas, WS, auth, derivados, idempotência, privacidade, transferência), `server\migrations\001..012` e `server\catalog\`; **nada** de `web\` é lido ou copiado. A interface é escrita de novo em React a partir de `ux\05` (DS) + `ux\07` (protótipo). Adaptações mínimas estão em `arquitetura.md` §5 (config, hook de `Origin`, `deathState` no DTO, rotas novas, `STATIC_DIR`).
3. **Servidor serve a SPA:** `app\server` serve `app\web\dist` (padrão `STATIC_DIR`), com `Cache-Control` por classe e fallback SPA (`app.js:93-128`, `:247-267` do original) — um processo só em produção.
4. **Roteamento do cliente sem biblioteca nova:** router próprio (~80 linhas) com **History API**, tabela das 36 rotas + catch-all 404, rotas reais `/c/:id/mesa`, `/convite/:token` etc. (sem `#`). Espelha o roteador do protótipo e mantém a stack decidida.
5. **PWA sem biblioteca:** manifest + service worker escritos em `app\web`, build próprio (precache exato, versão hash, cache de leitura escopado por usuário+campanha, outbox 50) — o SW do original (`web\`) não é reutilizado (proibido ler).
6. **Interface/contrato primeiro:** `app\docs\fase-b\contrato-api.md` e `modelo-dados.md` são a fonte única para B2/B3/B4/B5; desvios exigem registro e atualização do contrato.
7. **Dados:** SQLite em `DATA_DIR` (WAL); uploads em `DATA_DIR/uploads`; backups em `DATA_DIR/backups` (7+4+12); migração nova só a 013 (ADR-0013).

## Alternativas descartadas

- **Reescrever o servidor do zero** — descartaria 70 rotas verificadas, derivados 5e 2024, idempotência e privacidade por audiência testados; custo alto sem ganho de produto; a stack é a mesma (Fastify 5/Zod 4/`ws`/SQLite).
- **Copiar a interface original (`web\`)** — proibida pelo dono e contraria a reconstrução UI-driven; a interface aprovada é `ux\07` + `ux\05`.
- **Dois repositórios (server e web separados)** — deploy e lockfiles duplicados; o dono quer um repo (`VoidMainUser/mestral-rpg-app`) e um deploy; monorepo com workspaces resolve.
- **Pacotes separados sem workspaces (dois `package.json` independentes)** — dois `npm ci`, risco de versões divergentes; workspaces dão uma lockfile e um `npm ci` na imagem.
- **Adicionar `react-router-dom`** — dependência fora da stack decidida; a tabela de rotas do protótipo é estática (36 + 404) e um router próprio é menor que a configuração da biblioteca.
- **Servidor separado do estático (CDN/nginx/2 processos)** — mais peças para uma mesa de 5–7 pessoas; `@fastify/static` + fallback SPA já resolvem no mesmo processo.
- **Trocar SQLite por Postgres** — o original roda em SQLite WAL com backup/restore testados e volume de 1 GB; a escala do produto (mesas pequenas) não justifica.
- **PWA com Workbox/biblioteca** — “PWA sem biblioteca” foi decidido pelo dono; o SW próprio (~200 linhas) é auditável e suficiente.

## Consequências

- **Positivas:** tempo de implementação menor (reuso), contrato explícito, um só artefato de deploy, stack idêntica à do original (mesmas armadilhas conhecidas), interface fiel ao aprovado.
- **Negativas / custos:** workspaces adicionam um nível de caminho (`app/server`, `app/web`) que o Dockerfile/CI/workflows precisam respeitar; o código do original precisa de adaptações pontuais (config, hook de `Origin`, DTO de morte) e de testes próprios em `app\server\test`; a interface React é nova e concentra o maior esforço (B3).
- **Governança:** toda decisão que altere rota/payload/schema passa por `contrato-api.md`/`modelo-dados.md`; a interface não pode divergir de `ux\05`/`ux\07` sem ADR.
- **Riscos:** esquecer o `status` do `Origin` em produção (resolvido pelo hook global — ADR-0011); `STATIC_DIR` errado no deploy (validado no smoke/BFly); workspaces no Docker (validado no BFly).

## Não decidido aqui / não verificado

- Escolha de biblioteca de estado no cliente (Context/store próprio vs. Zustand) — fica para B3; não é decisão de arquitetura de sistema.
- Valores exatos de versão (patch) das dependências do `app\` — fixar no `package.json` do B2/B3 (`package.json` do original como referência).
- Build Docker com workspaces e deploy real — validados no BFly (não executados neste card).
- `docs\operacao.md`/`docs\observabilidade.md` do original não foram lidos (fora da lista permitida).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` — desenho completo (C4, componentes, execução).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` · `modelo-dados.md` · `plano-implementacao.md`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` · `ux\07-prototipo\README.md` · `ux\05-design-system\index.html`.
- `C:\Users\jonna\Documents\mestral-rpg-app\package.json` · `server\src\app.js` · `server\migrations\` — stack e módulos reusados.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0011-sessao-auth.md` · `ADR-0013-testes-de-morte-fase-b.md` · `ADR-0015-deploy-github-fly.md`.
