# 28 · Sessões ativas / aparelhos em «Sua conta» — ver onde estou conectado, sair deste / dos outros, estados, copy, critérios — índice da pirâmide

- **Card:** SES1 · UX das sessões ativas (aparelhos conectados) do Mestral · **Data:** 2026-01-01
- **Cadeia:** SES1 (esta) → SES2 · UI Designer (`ux\29-sessions-ui\`) → SES3 · artefatos + `ux\08` → SES4 · backend (`app\server\`) → SES5 · web (`app\web\`).
- **Escopo:** (A) **onde vive** — um bloco novo em `Sua conta` (`/conta`, CM-01), **entre «Notificações» e «Sair»** (ou entre «Senha» e «Sair» se o PU1 ainda não estiver no código), sem rota nova, sem aba, sem modal; (B) **tela/estados** — `SS-01` (bloco «Onde você está conectado», variantes A–H), `SS-02` (confirmação inline de «Sair dos outros aparelhos»), `SS-03` (reuso de CM-05: aparelho derrubado cai em `/entrar?motivo=sessao`); (C) **fluxos** — `F-01…F-12` + regras de comportamento (SLA de queda = 1 requisição + revalidação no foco, foco/teclado, datas, anúncios); (D) **copy PT-BR** final (tela, linhas, botões, confirmação, erros, `aria`, anti-copy); (E) **privacidade/LGPD** — UA truncado ≤ 256 no banco, **sem IP**, retenção real (30 dias / 7 após revogar-expirar), texto pronto da Política e nota para ADR; (F) **critérios `SES-01…SES-48`** (40 P0 · 8 P1) + handoff a SES2, SES3, SES4 e SES5 com o contrato de `GET /api/auth/sessions`, `DELETE /api/auth/sessions/:id` e `POST /api/auth/sessions/revoke-others`. **Fora:** implementação, CSS/visual (tokens, cor, tipografia — SES2), `ux\04…08`, `ux\21…27`, `decisoes\`, `app\`, `docs\`.
- **Fronteira:** só `ux\28-sessions\`. Não altera `ux\04…08`, `ux\21…27`, `decisoes\`, `app\`, `docs\`. Sem `kanban_create`. `web\` do original **não lido**.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Telas/estados:** `SS-01…SS-03` (SS = Sessões/Sessions; SS-03 é reuso declarado de CM-05/SS-03 = `/entrar?motivo=sessao`).
- **Fluxos:** `F-01…F-12`.
- **Critérios de aceite UX:** `SES-01…SES-48` (prefixo pedido pelo card: `SES-xx` = critério; `SS-xx` = tela/estado; `TX-xx` = texto final).
- **Decisões abertas:** `DS-01…DS-07` (cada uma com recomendação; as marcadas **decididas por esta UX** valem já para SES2–SES5; **DS-01 bloqueia o SES4** se rejeitada).
- **Evidência:** `[V]` = fato lido no código/doc deste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise (SES1); `[NV]` = não verificado.

## Estrutura

```
ux\28-sessions\
├── 00-index.md                                       ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ux.md                           ← L1: veredito, 10 decisões que definem o desenho, o que muda p/ SES2–SES5, aberturas
├── 02-analysis\                                      ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-onde-vive-ia-e-mapa-telas.md               ← onde a peça mora, nome do bloco, SS-01…SS-03, derivação de rótulo (UA), contrato esperado, cortes
│   ├── 02-fluxos-e-estados.md                        ← F-01…F-12, matriz A–H, SS-02, SLA «1 requisição», datas, anúncios
│   ├── 03-copy-pt-br.md                              ← texto final: cabeçalho, linhas, botões, confirmação, estados, erros, aria, anti-copy
│   ├── 04-hierarquia-acessibilidade-360-1280.md      ← hierarquia, ASCII 360→1280, Tab, foco, aria, alvos ≥ 48, 2 temas, reduced-motion, bordas
│   ├── 05-heuristicas-e-riscos.md                    ← 10 heurísticas de Nielsen aplicadas, 10 riscos, o que se evita
│   ├── 06-criterios-aceite-ses.md                    ← SES-01…SES-48 (40 P0 · 8 P1) testáveis + substituição do MC-56
│   ├── 07-decisoes-abertas.md                        ← DS-01…DS-07, com recomendação e dono
│   ├── 08-privacidade-lgpd-e-nota-adr.md             ← dados, minimização, retenção, direitos, texto da Política, nota p/ ADR
│   └── 09-handoff-ses2-ses3-ses4-ses5.md             ← contrato, rotas, payloads e o que UI, artefatos, backend e web consomem
└── 03-dossiers\                                      ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                            ← tudo que foi lido, com `arquivo:linha`
    ├── 02-estado-atual-sessions-auth-conta.md        ← o que existe hoje em `sessions`, auth, rate limit, `/conta` — e o que NÃO existe
    └── 03-trechos-de-codigo-e-adrs.md                ← trechos literais: auth.js, auth.route.js, write-limit.js, AuthContext, Conta, ADR-0011/0022
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\07-decisoes-abertas.md` · `08-privacidade-lgpd-e-nota-adr.md` |
| SES2 · UI Designer | `03-copy-pt-br.md` · `04-hierarquia-acessibilidade-360-1280.md` | `01-onde-vive…` §1–3 · `02-fluxos-e-estados.md` §1–2 |
| SES3 · artefatos + `ux\08` | `06-criterios-aceite-ses.md` · `02-fluxos-e-estados.md` | `03-copy…` · `04-hierarquia…` · `09-handoff…` §2 |
| SES4 · backend | **`09-handoff…` §3–4** · `02-fluxos-e-estados.md` §5 | `08-privacidade-lgpd-e-nota-adr.md` §2/§7 · `03-dossiers\02…` · `03-dossiers\03…` |
| SES5 · web | **`09-handoff…` §5** · `03-copy-pt-br.md` | `02-fluxos…` §1–4 · `06-criterios…` · `03-dossiers\02…` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `app\server\migrations\001-init.sql` (tabela `sessions`, 10-19) e `014-auth-v2.sql`; `app\server\src\auth.js` (`revokeAllSessions` 143-147, `createSession` 149-159, `getSessionUser` 167-186, `revokeSession` 221-227, `requireAuth` 229-259, `setSessionCookie` 261-269); `routes\auth.route.js` (logout 372-377, `/me` 379-381, 7 chamadas de `createSession` em 325, 366, 438, 718, 775 + `auth.js:212` + `invites.route.js:537`); `write-limit.js` (famílias sensíveis 51-64, baldes 79-90, `checkWrite` 153-176); `config.js` (limites 55-58); `ws.js` (4401 36-40, 414, 542, 562-584); `housekeeping.js` (`purgeSessions` 1-42, retenção 7 dias); `app\web\src\screens\Conta.jsx` (CM-01 26-148, «Sair» 111-134, perigo 136-141, esqueleto/alerta 401-427); `context\AuthContext.jsx` (`limparLocal` 60-68, `iniciar` 84-123, `on401` 151-172, `sair` 180-188); `api.js` (`ApiError` 6-16, 401 149-151); `ws.js` (4401 64-65); `router.js` (7-12, 36-39); `App.jsx` (171-175, 204-214); `decisoes\ADR-0011`, `ADR-0022`; `ux\21-conta-membros` (CM-01, MC-01…MC-14, MC-56); `ux\26-push` (PU1, card pai: ordem de `/conta` e corte «lista de aparelhos fica para o SES1»); `README.md:236-248` (propostas).
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`; `app\e2e\` (arquivos alheios na working copy); designs anteriores; `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\21…27`, `decisoes\`, `app\`, `docs\`, `README.md`.
- **O que ainda não existe (e esta pirâmide pressupõe do SES4/SES5):** coluna `sessions.user_agent`; `sessionId` em `request.user`; qualquer rota `/api/auth/sessions*`; o bloco «Onde você está conectado» em `/conta`; a revalidação no `visibilitychange`; o parágrafo da Política sobre o UA da sessão. Nenhum trecho disso está no código hoje (`03-dossiers\02…`).
- **Domínio canônico:** toda URL citada é `https://mestral-rpg.com.br`.
- **Ajustes da revisão R-SES1 (FIX-SES1, 2027-01-01):** aplicados os 13 achados `REV26-01…13` de `ux\23-revisoes\R21-SES1-sessions-ux.md` (commit `6db960c`, veredito AJUSTES — 0 B / 3 A / 10 P): (01) datas num só regime (`03` §2 = SES-46; `02` §5.6 sem «hoje, HH:MM» e com «entrou em» corrigido); (02) botão ocupado = `aria-disabled="true"` + guarda no clique, **não** `disabled` nativo (foco permanece; `03` §4/§8, `04` §4, `02` §5.9, SES-13); (03) histerese de 5 min de `last_seen_at` registrada (`02` §5.6, `03` §2, `TX-03c`, SES-46); (04) `TX-03b` para o vazio C (SES-15); (05) linha F 10|8|2 (38, 42); (06) SES3 começa em AC-344; (07) `AlertaAuth` com `foco={false}` e `04` §4; (08) wireframes com «use **Sair** logo abaixo»; (09) estado E sem «?/Não»; (10) celular/tablet/`sistema` null/rótulo só navegador (SES-35); (11) 429 anuncia 1× na região viva e conta em elemento não-live; (12) SES2 começa em C79 (PU2 C71–C78); (13) `400 invalid_input` no `POST revoke-others` (`01` §4). Evidência: `evidencia\pos-fase-b\fixses1-r21.md`.
- **Ajustes FIX-SES2 (REV36-04, 2027-01-01 — revisão R-SES5b, commit `98bda83`):** registrado o **`204` idempotente** do `DELETE /api/auth/sessions/:id` (SES-39) em `02` (matriz H/F-04/F-12, §4/§5), `06` (SES-14/16/39), `03` §4/§7, `01` §2/§4, `05` §1 e `09` §3/§5: `204` = sucesso normal (F-03); **só `404`** = estado H. `ux\29\06` §2.3 alinhado ao `ux\28\04` §4 (texto do foco; canônico = `04` §4) em `ux\29` (`05` DIV-07). Evidência: `evidencia\pos-fase-b\fixux-ses.md`.
- **O que não é desta pirâmide:** cor, tipografia, sombra, espaçamento e o desenho visual dos componentes (SES2); os artefatos gráficos e a renumeração do `ux\08` (SES3); o contrato em `docs\fase-b\auth-v2\contrato-auth.md` e a migração (SES4); o código (SES5); a revisão jurídica da Política (dono).

SOURCES (NAVEGAÇÃO — CAMADA 1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\01-summary\resumo-ux.md
 -> Veredito, 10 decisões, o que muda p/ SES2–SES5, aberturas e confiança

SOURCES (NAVEGAÇÃO — CAMADA 3)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\03-dossiers\01-fontes-lidas.md
 -> Todas as leituras com `arquivo:linha`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\03-dossiers\02-estado-atual-sessions-auth-conta.md
 -> Schema e ciclo de vida da sessão, chamadas de createSession, como uma sessão morre, `/conta` hoje
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\03-dossiers\03-trechos-de-codigo-e-adrs.md
 -> Extratos literais e trechos de ADR/UX citados
