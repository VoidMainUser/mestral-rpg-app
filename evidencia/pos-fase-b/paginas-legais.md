# Evidência — PR · Páginas públicas de Política de Privacidade e Termos (`/privacidade`, `/termos`) + deploy

**Card:** t_d93e56b2 (PR) · **Data:** 2026-12-30 · **Prod:** https://mestral-rpg.com.br (Fly app `mestral-rpg`, release **v9**; volume `mestral_data` intacto)
**Escopo:** `app/web` (rotas, tela `Legais.jsx`, links em Entrar e Licença, testes). `app/server` **não** foi tocado (o fallback SPA já serve o `index.html` fora de `/api`). Sem migration.

## 1. URLs entregues (para a tela Branding do Google Auth Platform)

- **Política de Privacidade:** https://mestral-rpg.com.br/privacidade
- **Termos de Serviço:** https://mestral-rpg.com.br/termos
- Índice «Documentos» (bônus barato): https://mestral-rpg.com.br/documentos

## 2. Códigos HTTP (medidos com `curl` após o deploy da release v9)

| URL | Método | HTTP | Content-Type |
|---|---|---|---|
| `https://mestral-rpg.com.br/` | GET | **200** | `text/html; charset=utf-8` |
| `https://mestral-rpg.com.br/privacidade` | GET | **200** | `text/html; charset=utf-8` |
| `https://mestral-rpg.com.br/termos` | GET | **200** | `text/html; charset=utf-8` |
| `https://mestral-rpg.com.br/licenca` | GET | **200** | `text/html; charset=utf-8` |
| `https://mestral-rpg.com.br/documentos` | GET | **200** | `text/html; charset=utf-8` |
| `https://mestral-rpg.com.br/api/health` | GET | 200 | `{"status":"ok", "schemaVersion":"013-death-save-events.sql"}` |

Obs.: `HEAD` (`curl -I`) devolve **404** nessas rotas — o fallback SPA do servidor só responde a `GET` (comportamento já existente, igual para `/licenca`). Navegadores, `curl` padrão e o rastreador do Google usam `GET`; não mexi no servidor.

## 3. Conteúdo (PT-BR, honesto, conferido no código)

- **Política de Privacidade** (`/privacidade`), vigência **30/12/2026**:
  - dados: nome/e-mail da conta; senha **só em hash** (Argon2id — `app/server/src/passwords.js`); conteúdo das campanhas (mensagens e sussurros do feed, fichas, rolagens, notas, sessões, combate, handouts, retratos ≤ 2 MiB, NPCs/statblocks, convites); preferências locais (tema, splash, cópia offline);
  - quem vê: membros da mesma campanha, com papéis aplicados pelo servidor (GM × jogador; notas do mestre, sussurros, handouts redigidos; prévia pública do convite só com nome/papel/validade); sem publicidade/venda/rastreamento;
  - onde fica: servidor do app no **Fly.io** (região `iad`); subprocessadores **Fly.io** (hospedagem), **Google** (login quando usado), **Resend** (e-mail de recuperação quando ativo); backups diários em artefato privado do GitHub por até 90 dias e replicação Litestream em S3 privado quando ligada;
  - cookies: só o estritamente necessário `mestral_sid` (HttpOnly, SameSite=Lax, Secure em produção, 30 dias — `arquitetura.md`);
  - retenção: enquanto a conta existir; sessões expiradas/revogadas ~7 dias e sussurros 30 dias (`housekeeping.js`); campanha apagada em cascata;
  - direitos LGPD (art. 18) + como exercer: corrigir nome/e-mail e trocar senha no app; exportar campanha como mestre (Ajustes → Exportar JSON); **contato** abaixo;
  - **Contato: PENDENTE DE DEFINIÇÃO PELO DONO.** Não existe e-mail do responsável em `CONTRIBUTING.md`, `README.md`, `docs/` nem `ux/` (procurei em todo o repo; os únicos endereços encontrados são de testes/coautoria). A página registra isso com todas as letras — «Contato do responsável: pendente de definição pelo responsável do Mestral — nenhum e-mail oficial foi publicado ainda» — e **não** publica e-mail falso. Um teste garante que nenhum e-mail aparece na página.
- **Termos de Serviço** (`/termos`), vigência **30/12/2026**: uso aceitável; conteúdo do usuário é dele (licença mínima de hospedagem/exibição aos membros/backup/export); SRD 5.2.1 © Wizards of the Coast LLC, CC BY 4.0 e **não afiliado, patrocinado nem endossado pela Wizards of the Coast**; disponibilidade «como está» / «conforme disponível» (beta); encerramento; alterações.

## 4. Telas e navegação

- Novas rotas públicas (sem login) no router próprio: `/privacidade`, `/termos`, `/documentos` (39 rotas na lista + 404); título do documento: `Política de Privacidade · Mestral RPG`, `Termos de Serviço · Mestral RPG`, `Documentos · Mestral RPG`.
- Novo chunk `screens/Legais.jsx` (12,9 kB / 3,9 kB gzip) — mesmo layout `PublicShell` («Vela e tinta»), cabeçalho com marca e botão de tema, um `<h1>` por tela, seções `<h2>` (e `<h3>` na Privacidade), links de volta (`Documentos`, `Licença e créditos`, `Política de Privacidade`, `Termos de Serviço`, botão «Voltar para Entrar»).
- Links adicionados em **Entrar** (`Política de Privacidade`, `Termos de Serviço`, além de `Licença e créditos`) e no **rodapé de `/licenca`** (`Política de Privacidade`, `Termos de Serviço`, `Documentos`). Sem aba nova.
- Índice **`/documentos`** com cartões para os três documentos.

## 5. Testes (reais)

- `cd app/web && npm test` → **14 arquivos, 130 testes, 130 passed** (124 anteriores + 5 novos em `test/legais.test.jsx` + contrato do router atualizado para 39 rotas; os 5 novos checam rotas públicas sem sessão, h1 único + h2s, termos obrigatórios de LGPD/subprocessadores/SRD/não afiliado/«como está», contato pendente sem nenhum e-mail na página, e o índice Documentos).
- `npm run build` → ok; chunk `Legais` 12,86 kB (gzip 3,91 kB); `sw.js` versão **`cc0e70c24ecc`** (23 arquivos no precache) — confirmada em prod (`GET https://mestral-rpg.com.br/sw.js` contém `cc0e70c24ecc`).

## 6. Deploy e verificação no navegador (Chromium headless, Playwright, contra PROD)

- Deploy: `cd app && flyctl deploy --remote-only -a mestral-rpg` → release **v9** completa (a v8 foi um deploy intermediário do mesmo card); health check da machine ok; `/api/health` `status: ok`; volume/segredos não tocados.
- Chromium headless contra `https://mestral-rpg.com.br` em **2 temas** (escuro `rgb(18,16,13)` / claro `rgb(236,227,208)`) × **2 viewports** (360×800 e 1280×720):
  - `/privacidade`: h1 «Política de Privacidade», 9 h2, 4 h3, 4.214 caracteres, overflow horizontal **não**, links para termos/licença/documentos/entrar;
  - `/termos`: h1 «Termos de Serviço», 7 h2, 2.573 caracteres, sem overflow, links para privacidade/licença/documentos/entrar;
  - `/licenca`: h1, 3 h2, 1.234 caracteres, links de privacidade/termos/documentos;
  - `/documentos`: h1, 3 h2, 507 caracteres, 3 links;
  - `/entrar`: h1 «Entrar na mesa», links de privacidade e termos presentes.
  - **Console:** nenhum erro de aplicação (nem `pageerror`). Só há o `401` esperado de `GET /api/auth/me` em carga anônima (o mesmo registrado na evidência do PWA); nenhum 404/5xx de rota ou asset.
- Não verificado: revisão do Google (a tela Branding é do dono); leitor de tela real; iOS/Safari; SEO/indexação; `HEAD` continua 404 (por desenho do fallback, ver §2).

## 7. Commits

- `feat(web): adiciona paginas publicas de privacidade e termos` — `router.js`, `App.jsx`, `screens/Legais.jsx`, `screens/Publicas.jsx`.
- `test(web): cobre rotas e conteudo das paginas legais` — `test/legais.test.jsx`, `test/router.test.js`.
- `docs(evidencia): registra paginas legais publicadas e verificacao` — este arquivo.

## SOURCES

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Legais.jsx` → telas Privacidade, Termos, Documentos e o texto legal
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\router.js` → rotas públicas novas e guard de acesso
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\legais.test.jsx` · `test\router.test.js` → testes novos/ajustados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` · `app\server\src\housekeeping.js` · `app\server\migrations\` · `app\server\src\passwords.js` → fatos de dados, retenção, hash e cookies usados no texto
