# Dossier · Fontes lidas (o que foi lido, com `arquivo:linha`)

- **Card:** E1 · **Data:** 2026-12-30
- **Uso:** evidência `[V]` citada nas camadas L1/L2. Caminhos relativos à raiz `C:\Users\jonna\Documents\mestral-rpg-ui-driven\`.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`, `mestral-rpg-app-design`.

## 1 · Documentos de UX lidos

| Arquivo | Linhas | O que foi extraído |
|---|---|---|
| `ux\13-auth-ux\00-index.md` | 1-66 | estrutura da pirâmide U1; escopo do auth v2 fora do shell |
| `ux\13-auth-ux\01-summary\resumo-ux.md` | 1-45 | 10 telas AV-01…AV-10, 9 fluxos, 36 AX; `Trocar senha` em `/trocar-senha`; decisões Google/cadastro/recuperação; D-01…D-07 |
| `ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` | 1-178 | F-01…F-09 (inclui F-09 `/trocar-senha`), matriz de estados, e-mails, regras `role=alert`/`role=status`, `voltar` interno |
| `ux\13-auth-ux\02-analysis\03-copy-pt-br.md` | 1-80 (e §0) | vocabulário fixo (Entrar/Sair/Sua conta), termos proibidos, tom |
| `ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md` | 1-226 | contrato de campos (type/autocomplete/enterkeyhint), foco no `h1`, alvos 44/48, MED-*, `aria` |
| `ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md` | 1-96 | métodos MED; AX-01…AX-36; AX-34 (`/trocar-senha`), AX-36 (`motivo=sessao`), AX-23 (não enumeração) |
| `ux\13-auth-ux\02-analysis\08-decisoes-abertas.md` | 1-25 | D-01…D-07; D-02 (Resend/DNS), D-05/D-06 |
| `ux\13-auth-ux\03-dossiers\api-auth-hoje.md` | 1-59 | 6 rotas de auth hoje; o que não existe (sem Google, sem e-mail, sem reset) |
| `ux\14-auth-ui\01-summary\resumo-ui.md` | 1-49 | cartão em ≥ 720 px, PublicShell, componentes C24…C32, tema da tela de auth |
| `ux\14-auth-ui\02-analysis\05-handoff-u3.md` | citado | padrão de cartão/PublicShell (via resumo UI) |
| `ux\03-arquitetura-informacao.md` | 12-35, 38-58, 60-88, 101-106, 118-165, 204, 234-333, 337-350, 369-407, 433-455, 506-515, 538-616, 642-665, 676-701, 722-740 | 5 abas (ADR-0001), segundo nível (Campanha/Ajuda), «raro desce» (`85`), tema em Ajuda→Este dispositivo (`87, 397-407`), `? Ajuda` e bloco Conta (`315`), rotas de entrada (`317-333`), «Sair» (`333`), estados por tela (`433-515`), medidas 360 e alvos (`604-616`), ~5 s (`642-655`), acessibilidade (`654-665`), rotas (`678-701`) |
| `ux\08-criterios-aceite.md` | 36-50; 48; 62; 197-262; 267-269; 328; 480-488 | métodos MED (`40-48`), AC-100 (Ajustes/export `328`), AC-058 (`267`), AC-060 (`269`), bloco Auth v2 AC-107…AC-142 (`197-262`), roteiros P-65…P-69 (`483-488`) |

## 2 · Decisões (ADRs) lidas

| Arquivo | Linhas | O que foi extraído |
|---|---|---|
| `decisoes\ADR-0001-abas.md` | 1-20 | 5 abas fixas; segundo nível fora da barra; `Campanha`/`Ajuda` no cabeçalho |
| `decisoes\ADR-0002-ajuda-primeiro-uso.md` | 22, 29, 35, 38-39 | ajuda em 3 camadas no lugar, nunca modal; persistência local |
| `decisoes\ADR-0005-cortes-menos-e-mais.md` | 1-12 | política «raro desce»; cortes ratificados; sem e-mail/SMTP (pré-Fase B) |
| `decisoes\ADR-0009-tema-claro.md` | 19, 27, 29, 54, 58 | tema do dispositivo em Ajuda → Este dispositivo → Aparência; `localStorage.mestral.tema`; sem dado novo no servidor |
| `decisoes\ADR-0011-sessao-auth.md` | 11, 13, 14, 19, 21, 23-25, 29, 31, 39 | cookie `mestral_sid` HttpOnly/SameSite=Lax/30 dias; sessão opaca em banco; CSRF por `Origin`; revalidação a cada `publish` → 4301/4401; 401 → `/entrar?motivo=sessao`; senha trocada só autenticada e revoga todas as sessões |
| `decisoes\ADR-0012-aceite-convite-conta-existente.md` | 1-50 (inclui `37`) | `POST /api/invites/:token/join`; **«Deixar o jogador sair da campanha […] continua fora» (`37`)** |
| `decisoes\ADR-0013-testes-de-morte-fase-b.md` | 1-16 | padrão de adição de rota/evento na Fase B (contexto) |
| `decisoes\ADR-0015-deploy-github-fly.md` | 1-40 | app Fly único; `/data/fase-b`; env `CANONICAL_ORIGIN` (contexto do domínio) |
| `docs\operacao\dominio.md` | 12-15, 28-49, 124 | `https://mestral-rpg.com.br` canônico; `www`→301; `.fly.dev` alias; Resend/DNS em cards próprios (`49, 124`) |
| `docs\operacao\runbook.md` | 85, 117 | retenção do backup local: 7 diários + 4 semanais + 12 mensais; Litestream desligado por padrão |

## 3 · Documentos de API, dados e operação lidos

| Arquivo | Linhas | O que foi extraído |
|---|---|---|
| `docs\api\referencia.md` | 5-22, 24-35, 45-46, 48, 176-177, 202-216 | 6 rotas de acesso (`28-33`); `change-password` revoga todas as sessões (`33`); `DELETE /api/campaigns/:id` cascata (`45`); `DELETE …/members/:userId` GM não remove a si mesmo, personagens ficam (`46`); `GET …/export` GM, JSON v2, sussurros fora (`176`); divergências (`202-216`) |
| `app\docs\fase-b\contrato-api.md` | 11-26, 36-46, 49-58, 198-199, 208-214, 421, 425, 433-460, 469-480, 496-506 | convenções/erros; `DELETE` campanha (`57`) e membro (`58`); `GET …/export` (`198`); `change-password` (`212`); BF/S-01 (`214`); matriz de audiência incl. export/sussurros (`421`); revalidação de WS (`425`); catálogo de erros (`433`); CSRF/Origin (`469`); matriz de autorização (`480`) |
| `app\docs\fase-b\modelo-dados.md` | 45-134, 233 | `users` (`51`), `sessions` CASCADE (`52`), `campaigns` (`53`), `memberships` CASCADE (`54`), `invites` (`55`, `used_by` sem ON DELETE), `characters` CASCADE (`56`), `uploads` (`57`), `events` (`58`, `103`: `actor_user_id` sem ON DELETE; `recipient_user_id` SET NULL), `rolls` (`59`), `messages` legado (`60`), `statblocks`/`statblock_shares` (`70-71`), `campaign_sessions` (`72`), `notes` (`73`), `combat_sessions` (`81`), `combatants.character_id` SET NULL (`98`), regras de FK (`233`) |
| `app\docs\fase-b\arquitetura.md` | (citado via `Legais.jsx` cabeçalho `4-8`) | SQLite + uploads no volume Fly; cookie `mestral_sid`; Argon2id |
| `app\server\src\housekeeping.js` | 1-47, 107-130 | `purgeSessions` (7 dias após revogar/expirar, `30`); `pruneWhispers` (TTL 30 dias, `115`) |
| `app\server\src\auth.js` | 25-40, 75-86, 138-156 (via grep) | e-mail normalizado; hash Argon2id; `changePassword` |
| `app\server\src\routes\*.js` (listagem) | — | confirmado ausência de rota de exclusão de conta |

## 4 · Código do app lido (texto literal)

| Arquivo | Linhas | O que foi extraído |
|---|---|---|
| `app\web\src\screens\Ajuda.jsx` | 46-57, 107-115 | bloco «Este dispositivo/Aparência»; bloco **«Conta»**: nome · e-mail · [Trocar senha] (hoje → `/redefinir-senha`) · [Sair da conta] |
| `app\web\src\screens\Publicas.jsx` | 144, 147, 175-215, 500-610 | `TrocarSenha` (kicker «Sua conta»; `ap-h1` com `tabIndex=-1`; `autoFocus` no campo; alerta padrão); `/campanhas`: cartão da conta (`583-592`), [Sair] (`589`), nota «Sair é o único lugar…» (`592`), link Privacidade (`147`, `481`) |
| `app\web\src\screens\Campanha.jsx` | 103, 300-346 | nota sobre remover jogador/senha (`103`); `Ajustes`: Exportar (`325-327`); **Excluir campanha**: descrição, botão destrutivo (`329-333`), diálogo com confirmação digitando o nome exato (`336-346`) |
| `app\web\src\screens\Legais.jsx` | 4-16, 41-46, 64-120, 134, 154, 159 | `CONTATO_PENDENTE` (`16`); §1 dados (`72-86`); §4 onde ficam e subprocessadores, Resend (`95-102`); cópias de segurança até 90 dias (`102`); §6 retenção/encerramento e «use o canal de contato abaixo» (`111-112`); §7 LGPD e direitos (`116-118`); Termos (`134-159`) |
| `app\web\src\router.js` | 6-7, 18, 58-59, 91, 97, 103 | rotas públicas (`6`), `/c/:id/ajuda` (`18`), rota `/campanhas` (`91`), lista `publicas` (`97`), campanha não encontrada (`103`) |
| `app\web\src\components\Compositor.jsx` | 77 | sussurro «expira em ~30 dias e não vai para o backup» |
| `app\web\src\components\feed.jsx` | 119 | nota de sussurro no feed |
| `app\web\src\help.js` | 15 | glossário: sussurro expira ~30 dias e não vai no export |

## 5 · Verificações feitas para esta análise

- `git status --short` → só `.tmp-p3-pyramid/` untracked (pré-existente); `git log --oneline -5` → HEAD `4e8f066` (U3).
- `grep` por rotas de exclusão de conta em `docs\api\referencia.md` e `contrato-api.md` → **nenhuma** (só campanha/membro).
- `grep` por `resend|nodemailer|smtp` em `app\server\src` → **nenhum** (e-mail ainda não implementado).
- `grep` por LGPD/privacidade em `app\web\src` → páginas públicas existem (`Legais.jsx`, `/privacidade`, `/termos`, `/documentos`, `/licenca`).

## 6 · Limites (o que NÃO foi verificado)

- Teste com pessoas, leitor de tela real (NVDA/VoiceOver/TalkBack), iOS Safari, Firefox, zoom 200%, alto contraste.
- Tempo de resposta do servidor, entregabilidade do e-mail (Resend/DNS), comportamento real do WS 4401 no navegador.
- A redação final das páginas legais (mudança de texto é do U4/owner).

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> Leitura estruturada da API, do esquema, retenções e páginas legais de hoje
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> Citações literais dos ADRs e critérios que restringem este desenho
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Onde estas fontes foram usadas (decisão de lugar e cortes)
