# 26 · Notificações push (Web Push) — quando pedir permissão, preferências por tipo, estados, privacidade/LGPD e critérios — índice da pirâmide

- **Card:** PU1 · UX das notificações push (Web Push) do Mestral · **Data:** 2026-12-31
- **Cadeia:** PU1 (esta) → PU2 · UI Designer (`ux\27-push-ui\`) → PU3 · artefatos → PU4 · backend (`app\server\`) → PU5 · web (`app\web\`).
- **Escopo:** (A) **quando** pedir a permissão (nunca no primeiro carregamento): 3 momentos contextuais (`PM-1…PM-3`) + o cartão explícito em `Sua conta → Notificações` (`/conta`, sem rota nova); (B) **preferências por tipo** — 3 tipos no v1 a partir do que o app já gera (`convites` = convite aceito, `vez` = é sua vez no combate, `sessao` = sessão marcada pelo mestre), opt-in por aparelho + opt-out por tipo, sem quiet hours no v1; (C) **estados/fluxos** — suporte, permissão (padrão/concedida/negada), assinatura válida/expirada, autodiagnóstico e re-sincronização, múltiplos aparelhos, 404/410, offline, erros de rede (15 fluxos `F-01…F-15`); (D) **copy PT-BR** de tela, banner, notificação do SO, instruções por navegador, `aria-label` e regiões vivas; (E) **privacidade/LGPD** — consentimento, finalidade, dados guardados, retenção, texto proposto para a Política e nota para ADR; (F) **critérios `PU-01…PU-61`** (P0/P1) + handoff curto à UI (PU2), artefatos (PU3), backend (PU4) e web (PU5). **Ajustes da revisão R-PU1 (`REV24-01…16`) aplicados em FIX-PU1** — ver «Proveniência». **Fora:** implementação, CSS/visual (tokens, cor, tipografia — PU2), `ux\04…08`, `decisoes\`, `app\`, `docs\`.
- **Fronteira:** só `ux\26-push\`. Não altera `ux\04…08`, `ux\21`, `ux\24`, `ux\25`, `decisoes\`, `app\`, `docs\`. Sem `kanban_create`. Sem `web\` do original.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Telas/estados:** `NP-01…NP-05` (NP = Notificações Push) · **Momentos contextuais de pedido:** `PM-1…PM-3`.
- **Fluxos:** `F-01…F-15`.
- **Critérios de aceite UX:** `PU-01…PU-61` (prefixo pedido pelo card: `PU-xx` = critério; `NP-xx` = tela/estado) — 54 P0 · 7 P1.
- **Decisões abertas:** `DP-01…DP-10` (cada uma com recomendação; as marcadas **decididas por esta UX** valem já para PU2–PU5).
- **Evidência:** `[V]` = fato lido no código/doc deste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise (PU1); `[NV]` = não verificado.

## Estrutura

```
ux\26-push\
├── 00-index.md                                       ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ux.md                           ← L1: veredito, decisões que definem o desenho, o que muda p/ PU2–PU5, aberturas
├── 02-analysis\                                      ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-onde-vive-ia-e-mapa-telas.md               ← onde a peça mora, catálogo de eventos, NP-01…NP-05, rotas, contrato esperado
│   ├── 02-fluxos-e-estados.md                        ← F-01…F-15, matriz de estados, regras de envio do servidor, erros, offline
│   ├── 03-copy-pt-br.md                              ← texto final de tela, banner, notificação do SO, instruções, erros e aria
│   ├── 04-hierarquia-acessibilidade-360-1280.md      ← hierarquia, ASCII 360→1280, Tab, foco, aria, alvos ≥44, 2 temas, reduced-motion
│   ├── 05-heuristicas-e-riscos.md                    ← 10 heurísticas de Nielsen aplicadas, riscos, o que se evita
│   ├── 06-criterios-aceite-pu.md                     ← PU-01…PU-61 testáveis (tela/estado, método, esperado, P0/P1)
│   ├── 07-decisoes-abertas.md                        ← DP-01…DP-10, com recomendação e dono
│   ├── 08-privacidade-lgpd-e-nota-adr.md             ← consentimento, finalidade, dados, retenção, texto da Política, nota p/ ADR
│   └── 09-handoff-pu2-pu3-pu4-pu5.md                 ← o que UI, artefatos, backend e web consomem (contrato, payloads, regras)
└── 03-dossiers\                                      ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                            ← tudo que foi lido, com `arquivo:linha`
    ├── 02-estado-atual-pwa-sw-conta-eventos.md       ← o que existe hoje (PWA/SW, /conta, /ws, eventos) e o que NÃO existe
    └── 03-trechos-de-codigo-e-legais.md              ← trechos literais: sw-template, pwa.js, Shells, Conta, Legais, ADRs
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\07-decisoes-abertas.md` · `08-privacidade-lgpd-e-nota-adr.md` |
| PU2 · UI Designer | `03-copy-pt-br.md` · `04-hierarquia-acessibilidade-360-1280.md` | `01-onde-vive…` §3–4 · `02-fluxos-e-estados.md` §2 |
| PU3 · artefatos + `ux\08` | `06-criterios-aceite-pu.md` · `02-fluxos-e-estados.md` | `03-copy…` · `04-hierarquia…` · `09-handoff…` §2 |
| PU4 · backend | **`09-handoff…` §4** · `02-fluxos-e-estados.md` §3–4 | `08-privacidade-lgpd-e-nota-adr.md` §3–5 · `03-dossiers\02…` · `03-dossiers\03…` |
| PU5 · web | **`09-handoff…` §5** · `03-copy-pt-br.md` | `02-fluxos…` §1–2 · `06-criterios…` · `03-dossiers\02…` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `README.md:244` (proposta «Push notifications (Web Push)»), `app\web\sw\sw-template.js` (SW atual, 185 linhas, **sem** handler `push`/`notificationclick`), `app\web\src\pwa.js` (`emModoApp`, `plataformaInstalacao`, `instrucoesInstalacao`, registro do SW, `informarEscopo`), `app\web\scripts\pwa-build.mjs`, `app\web\public\manifest.webmanifest`, `app\web\public\icons\` (sem ícone de badge), `app\web\src\screens\Conta.jsx` (CM-01 `/conta`, 699 linhas), `Ajuda.jsx` («Este dispositivo» e «Conta»), `Legais.jsx` (Privacidade §1–§8, Termos, `VIGENCIA`), `Shells.jsx` (`badgesAbas` «Sua vez», `Banners`), `ws.js` (4401, frames), `context\CampaignContext.jsx` (eventos), `router.js` e `App.jsx` (rotas e títulos), `screens\Caderno.jsx` (`dataBR`, campo Data `AAAA-MM-DD`), `app\server\src\events.js` (`appendEvent`, `canReadEvent`, `listEvents`), `routes\sessions.route.js`, `routes\combat.route.js` (ações `combat`), `routes\invites.route.js` (`token_hash`), `ws.js` (`presenceSnapshot`), `app\docs\fase-b\contrato-api.md` (§5 WS, §5.7 eventos), `arquitetura.md` (push fora do escopo da Fase B), `decisoes\ADR-0009, ADR-0011, ADR-0019, ADR-0020`, `ux\12-splashscreen.md` (PWA/ícone), `ux\21-conta-membros\` (ordem de `/conta`, padrão de confirmação inline, copy), `ux\24`/`ux\25` (convenção de pirâmide e de handoff).
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\21`, `ux\24`, `ux\25`, `decisoes\`, `app\`, `docs\`.
- **O que ainda não existe (e esta pirâmide pressupõe do PU4/PU5):** qualquer rota `/api/push/*`; qualquer tabela `push_subscriptions`/`notification_prefs`; `VAPID_*` no `fly.toml`/env; handler `push`/`notificationclick` no SW; o bloco «Notificações» em `/conta`; o banner contextual; a seção de notificações na Política de Privacidade; o ícone de badge do SO. Nenhum trecho disso existe hoje no código (`03-dossiers\02…`).
- **Revisão R20 / FIX-PU1 (2027-01-01):** `ux\23-revisoes\R20-PU1-push-ux.md` (commit `2823688`) — veredito **AJUSTES** ao PU1 (commit `80f4ae2`): 1 Bloqueador / 8 Atritos / 7 Polimentos (`REV24-01…16`). Aplicados em `FIX-PU1` (16/16): contrato de `prefs` (`prefs: null` = sem linha = nenhum tipo ligado; `itens[].revogado`), cleanup do push no logout **no servidor** (`pushId` no corpo do logout), payload de `convites` com `inviteId`, 5 critérios novos (`PU-57…PU-61`, totais 61 = 54 P0 · 7 P1) e os polimentos; evidência em `evidencia\pos-fase-b\fixpu1-r20.md`. Núcleo aprovado no mérito pelo R20 **não** foi refeito (permissão nunca no 1º carregamento, 3 momentos, 3 tipos, LGPD).
- **Revisão R-PU1b / FIX-PU1b (2027-01-01):** `ux\23-revisoes\R20b-PU1-fix.md` (commit `570a312`) confirmou REV24-01…16 (**16/16**) e apontou **1 atrito novo** (`R-PU1b-01`: o reparo do boot re-assinava depois de «Desativar neste aparelho» porque não exigia `mestral.push.id` presente) + 2 observações (`01:7`, PU-14 × PU-28). Aplicados em **FIX-PU1b**: condição de reparo do boot = `permission==='granted'` + `ativou==='1'` + **`mestral.push.id` presente** + (`getSubscription()` nula ou `id` local ausente de `itens`); `id` local ausente (estado C pós-F-05) → nada (F-08, F-14, PU-24/57/58/59d, `09` §5.2.1); PU-14 qualificado por `total === 0` (PU-28); tese `01:7` («uma vez por momento e por aparelho»); citações de `app\` reconferidas no HEAD (`invites.route.js:462`, `sessions.route.js:93-104, 134-145`, `combat.route.js:917`, `Shells.jsx:151`, `auth.route.js:398`). Evidência em `evidencia\pos-fase-b\fixpu1b-r20b.md`.
- **Domínio canônico:** toda URL citada é `https://mestral-rpg.com.br`.
- **O que não é desta pirâmide:** cor, tipografia, sombra, espaçamento e o desenho visual dos componentes (PU2); os artefatos gráficos e a renumeração do `ux\08` (PU3); o contrato em `docs\fase-b\contrato-api.md` e a migração (PU4); o código (PU5).
