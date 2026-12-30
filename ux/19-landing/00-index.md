# 19 · Landing `/` (Entrar/Criar conta), modelo de papéis por campanha e onboarding pós-cadastro — índice da pirâmide

- **Card:** H1 · UX da landing e do modelo de papéis · **Data:** 2026-12-30 · **FIX2:** ajustes da revisão R2 (`REV3-01…09`) aplicados em 2026-12-30 (`ux\23-revisoes\R2-H1-landing.md` → evidência `evidencia\pos-fase-b\fix2-r2.md`)
- **Cadeia:** H1 (este) → H2 (UI, `ux\20-landing-ui`) → H3 (artefatos + `ux\08`) → U4 (spec técnica) → U5/U6 (implementação/e2e).
- **Escopo:** a **landing pública em `/`** (deslogado: hero, 4 blocos, prova visual, CTAs **Criar conta** / **Entrar**, rodapé legal, estados, meta, metas de ~5 s); a **decisão do logado em `/`**; o **modelo de papéis** (conta = identidade; papel **por campanha**); o **onboarding pós-cadastro** em `/campanhas` vazia (dois caminhos: criar a 1ª campanha ou colar o link do convite — mais as contas só-jogadora e mista); o **setup aposentado** (`/setup` e `/primeiro-acesso` viram redirecionamento); acessibilidade, 2 temas e **critérios `LA-01…LA-40`**. **Fora:** implementação, CSS/UI (H2), alterar `ux\04…08`, preços/assinatura, blog, formulário de contato, textos legais (só link), backend.
- **Fronteira:** só `ux\19-landing\`. Não altera `ux\04…08`, `ux\13\`, `ux\17\`, `decisoes\`, `app\`, `docs\`. Sem `kanban_create`. Sem `web\` do original.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\19-landing\
├── 00-index.md                                   ← este arquivo (navegação + proveniência)
├── deltas-para-U4-U5-U6.md                       ← delta curto e operacional: `{id, role, status}`, rotas/destinos do `/` logado, teto de boot, offline em 2 ramos, splash
├── 01-summary\resumo-ux.md                       ← L1: veredito, decisões que definem o desenho, o que muda p/ H2/H3/U4
├── 02-analysis\                                  ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-mapa-telas-rotas-e-cortes.md           ← modelo de papéis (ratificado), 5 telas/estados (L-01…L-05), rotas e redirects, deltas, cortes
│   ├── 02-fluxos-e-estados.md                    ← F-01…F-10, matrizes vazio/carregando/erro/offline, regras de roteamento
│   ├── 03-copy-pt-br.md                          ← texto final da landing, da `/campanhas` vazia, dos convites e do que sai do ar
│   ├── 04-hierarquia-acessibilidade-360-1280.md  ← ~5 s, estruturas ASCII 360→1280, foco, atributos, alvos, aria, teclado, 2 temas
│   ├── 05-heuristicas-e-riscos.md                ← 10 heurísticas de Nielsen aplicadas, riscos, o que se evita
│   ├── 06-criterios-aceite-la.md                 ← LA-01…LA-40 testáveis (tela/estado, método, esperado, P0/P1) — base do H3 e do U6
│   ├── 07-decisoes-abertas.md                    ← DL-01…DL-07 para o dono, com recomendação
│   └── 08-handoff-h2-h3-u4.md                    ← o que H2, H3, U4 e U5/U6 consomem daqui
└── 03-dossiers\                                  ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                        ← tudo que foi lido, com `arquivo:linha`
    ├── 02-estado-atual-e-rotas.md                ← rotas, redirects, copy e telas de hoje (código + artefatos)
    └── 03-decisoes-e-criterios-vigentes.md       ← citações de ADR-0005/0006/0009/0011/0012, U1 (`13`), G1 (`17`), `03`, `08`, `12-splash`
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\07-decisoes-abertas.md` · `01-mapa-telas-rotas-e-cortes.md` §1–3 |
| UI Designer (H2) | `03-copy-pt-br.md` · `04-hierarquia-acessibilidade-360-1280.md` | `01-mapa-telas-rotas-e-cortes.md` §4 · `02-fluxos-e-estados.md` |
| H3 (artefatos + `ux\08`) | `06-criterios-aceite-la.md` · `02-fluxos-e-estados.md` | `03-copy…` · `04-hierarquia…` · `01-mapa…` §6 · `08-handoff…` |
| U4 (spec técnica) | **`deltas-para-U4-U5-U6.md`** · `01-mapa…` §1–3, §6 · `02-fluxos…` §0–1, §4–6 · `03-copy…` §6 | `06-criterios…` · `03-dossiers\02-estado-atual-e-rotas.md` · `08-handoff…` §3 |
| U5 (app/e2e) | **`deltas-para-U4-U5-U6.md`** · `08-handoff…` §4 | `02-fluxos…` §1–4 · `06-criterios…` · `03-dossiers\02-estado-atual-e-rotas.md` |
| U6 (e2e) | `06-criterios-aceite-la.md` · **`deltas-para-U4-U5-U6.md`** | `02-fluxos…` §1–4 · `03-copy…` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `ux\01-pesquisa.md` (personas/jobs/princípios/cortes, `:8-13, :16-34, :36-50, :52-60, :62-93`), `ux\03-arquitetura-informacao.md` (§2.1 rotas públicas `:106-171`, §7 rotas de entrada `:423-441`, §8.1 estados `:448-470`, §9.3 `:654`), `ux\09-revisao-critica.md` (menos é mais, `:15-30`), `ux\12-splashscreen.md` (símbolo `#i-dado` + «Mestral»), `ux\13-auth-ux\` (U1: AV-01…AV-10, `03-copy`, AX), `ux\17-invite-email\` (G1: IV-01…IV-06, copy, critérios), `ux\18-invite-email-ui\` (G2: padrões visuais e medidas), `ux\05-design-system\index.html` (direção «Vela e tinta», tokens `:29, :39, :47, :179, :189, :197`, `#i-dado` `:1885`, C23 `:1077`), `ux\08-criterios-aceite.md` (`AC-001, AC-036–038, AC-052, AC-053, AC-054–056, AC-060, AC-099, AC-106, AC-137, AC-179…AC-212`), `decisoes\ADR-0005, ADR-0006, ADR-0009, ADR-0011, ADR-0012`, `docs\operacao\dominio.md` (`:12-15`), `docs\api\referencia.md` (`:29, :35`), `ux\00-inventario-funcional.md` (`:24-50, :417-430, :455, :464`), código deste repo: `app\web\src\router.js`, `App.jsx`, `screens\Publicas.jsx`, `components\Shells.jsx`, `web\index.html`, `public\manifest.webmanifest`, `screens\Legais.jsx`, `app\server\src\routes\invites.route.js`, `app\server\src\catalog-snapshot.js`.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\13`, `ux\17`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = fato lido neste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise (H1); `[NV]` = não verificado (teste com pessoas, leitor de tela real, tempos de resposta, LCP real, Safari/iOS).
- **O que esta pirâmide pressupõe de U4/U5 e ainda não existe:** as rotas do Auth v2 (`/criar-conta`, `/criar-conta/enviado`, `/confirmar-email`, `/esqueci-senha`, `/convite/:token` com os estados IV-03…IV-06) e o envio de e-mail (Resend). A landing não promete nada além do que o produto faz **hoje** ou do que o Auth v2 + G1 já especificaram.
- **Textos legais:** esta pirâmide **não** altera `Legais.jsx`; o rodapé da landing só aponta para `/licenca`, `/privacidade` e `/termos`.
- **Domínio canônico:** toda URL citada aqui é `https://mestral-rpg.com.br` (o alias técnico do Fly não aparece em copy nem em artefato).
- **Revisão R2 e FIX2:** a revisão paralela `ux\23-revisoes\R2-H1-landing.md` (commit `7a0dfe4`) deu AJUSTES a este H1 (3 Bloqueador / 4 Atrito / 2 Polimento: `REV3-01…09`); os ajustes foram aplicados neste diretório em 2026-12-30 — o que não se reabre (modelo de papéis, hero/CTAs/blocos, pós-cadastro, setup aposentado, AV/IV, `LA-01…LA-40` na forma) ficou como estava. Evidência: `evidencia\pos-fase-b\fix2-r2.md`.

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\01-summary\resumo-ux.md` → L1: veredito, decisões, o que muda p/ H2/H3/U4, aberturas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md` → modelo de papéis, telas, rotas/redirects, deltas e cortes
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\02-fluxos-e-estados.md` → F-01…F-10, matrizes de estado e regras de roteamento
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md` → copy PT-BR final da landing, `/campanhas` e convites
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\05-heuristicas-e-riscos.md` → 10 heurísticas, riscos, o que se evita
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md` → LA-01…LA-40 testáveis (tela, método, esperado, prioridade)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\07-decisoes-abertas.md` → DL-01…DL-07 para o dono, com recomendação
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` → o que cada card seguinte consome daqui
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\01-fontes-lidas.md` → evidência `arquivo:linha`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\02-estado-atual-e-rotas.md` → rotas, redirects e copy de hoje
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\03-decisoes-e-criterios-vigentes.md` → ADRs e critérios vigentes citados
