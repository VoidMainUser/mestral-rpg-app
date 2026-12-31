# 21 · Sua conta, Membros da campanha, sessão expirada e meta/OG — índice da pirâmide

- **Card:** M1 · UX de «Sua conta» (perfil/sessão), «Membros da campanha» (remover/sair/transferir mestre), sessão expirada (401) e meta/OG da landing · **Data:** 2026-12-30
- **Cadeia:** M1 (este) → UI Designer (UI das telas) → artefatos + `ux\08` → U4 (spec técnica) → U5/U6 (implementação/e2e).
- **Escopo:** (A) a casa global da conta **`/conta` («Sua conta»)** ampliada com e-mail somente leitura, método de login, senha (trocar / definir para conta só-Google), [Sair], bloco de perigo de E1 e links legais; a tela filha **`/conta/definir-senha`**; (B) **`Campanha → Membros`** para mestre **e** jogador — remover membro (confirmação inline), **transferir mestre** (com a opção «sair em seguida»), **sair da campanha** pelo jogador, regra do GM que não pode sair sozinho; (C) o estado **sessão expirada** em `/entrar?motivo=sessao` (`voltar`, `perdidos`), a fronteira com offline/5xx/403/429; (D) a spec de UX do **meta/OG da landing** (títulos, descrição, Open Graph, Twitter, e o cartão 1200×630 com símbolo + «Mestral RPG»). Acessibilidade, 2 temas, 360 primeiro, copy PT-BR de mesa e critérios **`MC-01…MC-58`**. **Fora:** implementação, CSS/UI, alterar `ux\04…08`, trocar e-mail, avatar, 2FA, gerenciar sessões, textos legais, backend.
- **Fronteira:** só `ux\21-conta-membros\`. Não altera `ux\04…08`, `ux\13\`, `ux\15\`, `ux\17\`, `ux\19\`, `decisoes\`, `app\`, `docs\`. Sem `kanban_create`. Sem `web\` do original.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Telas/estados:** `CM-01…CM-05` (CM = Conta/Membros) e `CM-OG` (peça de compartilhamento, não é tela).
- **Fluxos:** `F-01…F-12`.
- **Critérios de aceite UX:** `MC-01…MC-58` (prefixo pedido pelo card; **MC-xx = critério**, **CM-xx = tela**).
- **Decisões abertas:** `DM-01…DM-07`.
- **Evidência:** `[V]` = fato lido no código/doc deste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise (M1); `[NV]` = não verificado.

## Estrutura

```
ux\21-conta-membros\
├── 00-index.md                                    ← este arquivo (navegação + proveniência)
├── deltas-para-U4-U5-U6.md                        ← delta curto e operacional: rotas/API/query/deltas de código
├── 01-summary\resumo-ux.md                        ← L1: veredito, decisões que definem o desenho, o que muda p/ UI/U4, aberturas
├── 02-analysis\                                   ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-onde-vive-ia-e-mapa-telas.md            ← onde cada coisa mora no IA, telas CM-01…CM-05 + CM-OG, rotas, deltas, cortes, API esperada
│   ├── 02-fluxos-e-estados.md                     ← F-01…F-12, matrizes vazio/carregando/erro/offline/429/401, regras do servidor, OG
│   ├── 03-copy-pt-br.md                           ← texto final de cada tela, confirmação, erro, estado e das tags de meta/OG
│   ├── 04-hierarquia-acessibilidade-360-1280.md   ← ~5 s, estruturas ASCII 360→1280, foco, atributos, alvos, aria, teclado, 2 temas
│   ├── 05-heuristicas-e-riscos.md                 ← 10 heurísticas de Nielsen aplicadas, riscos, o que se evita
│   ├── 06-criterios-aceite-mc.md                  ← MC-01…MC-58 testáveis (tela/estado, método, esperado, P0/P1)
│   ├── 07-decisoes-abertas.md                     ← DM-01…DM-07 para o dono, com recomendação
│   └── 08-handoff-ui-u5-u6.md                     ← o que UI Designer, artefatos, U4, U5 e U6 consomem daqui
└── 03-dossiers\                                   ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                         ← tudo que foi lido, com `arquivo:linha`
    ├── 02-estado-atual-rotas-api-e-codigo.md      ← o que existe hoje (rotas, telas, 401, meta) e o que NÃO existe
    └── 03-decisoes-e-criterios-vigentes.md        ← citações de ADR-0001/0009/0011/0012, U1, G1, E1, H1, `ux\03`, `ux\08`
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\07-decisoes-abertas.md` · `01-onde-vive-ia-e-mapa-telas.md` §2–4 |
| UI Designer | `03-copy-pt-br.md` · `04-hierarquia-acessibilidade-360-1280.md` | `01-onde-vive…` §3–5 · `02-fluxos-e-estados.md` |
| Artefatos + `ux\08` | `06-criterios-aceite-mc.md` · `02-fluxos-e-estados.md` | `03-copy…` · `04-hierarquia…` · `08-handoff…` |
| U4 (spec técnica) | **`deltas-para-U4-U5-U6.md`** · `01-onde-vive…` §7 · `02-fluxos…` §0–2, §4–7 | `06-criterios…` · `03-dossiers\02-estado-atual-rotas-api-e-codigo.md` · `08-handoff…` §4 |
| U5 (app/e2e) | **`deltas-para-U4-U5-U6.md`** · `08-handoff…` §5 | `02-fluxos…` §1–4 · `06-criterios…` |
| U6 (e2e) | `06-criterios-aceite-mc.md` · **`deltas-para-U4-U5-U6.md`** | `02-fluxos…` §1–4 · `03-copy…` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `ux\03-arquitetura-informacao.md` (§1.7 papéis, §3.6 Membros/Convites/Ajuda, §3.7 rotas, §7, §8.1, §8.7, §10.1), `ux\02-jornadas.md` (J01/J02), `ux\08-criterios-aceite.md` (numeração vigente até AC-252), `ux\13-auth-ux\` (U1: AV-01…AV-10, F-01…F-09, copy, AX-01…AX-36, D-01…), `ux\15-auth-account-delete\` (E1: SC-01…SC-03, ED-01…ED-36, DE-01…DE-06), `ux\17-invite-email\` (G1: IV-01…IV-06, critérios), `ux\19-landing\` (H1: L-01…L-05, LA-01…LA-40, meta/LA-08/LA-10, `deltas-para-U4-U5-U6.md`), `decisoes\ADR-0001, ADR-0009, ADR-0011, ADR-0012`, `app\docs\fase-b\contrato-api.md` (§1, §2.1, §2.2, §2.5, §2.17, §6, §7), código deste repo: `app\web\src\screens\Campanha.jsx` (Membros/Ajustes), `Ajuda.jsx`, `Publicas.jsx` (Entrar, TrocarSenha, Campanhas), `app\web\src\router.js`, `App.jsx`, `api.js`, `ws.js`, `context\AuthContext.jsx`, `outbox.js`, `components\Shells.jsx`, `app\web\index.html`, `app\web\public\manifest.webmanifest`, `app\server\src\routes\campaigns.route.js`.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\13\`, `ux\15\`, `ux\17\`, `ux\19\`, `decisoes\`, `app\`, `docs\`.
- **O que ainda não existe (e esta pirâmide pressupõe do U4/U5):** `GET /api/auth/me` ganhar `hasPassword`/`hasGoogle`; `POST /api/auth/set-password` (só se o U4 ratificar — DM-03); `POST /api/campaigns/:campaignId/transfer-gm`; `DELETE /api/campaigns/:campaignId/memberships/me`; as rotas de conta `/conta`, `/conta/definir-senha`, `/conta/excluir` e `/conta/excluida` (nenhuma existe hoje no app: `router.js` não as tem; delta completo em `01 §5` e `deltas-para-U4-U5-U6.md` §1); o cartão OG `og/mestral-rpg-1200x630.png` e as tags no `<head>` estático; o ajuste de `/trocar-senha` no ponteiro da Ajuda (hoje aponta para `/redefinir-senha`, `Ajuda.jsx:111`).
- **Decisões que o card do dono já autoriza (registradas, não reabertas):** «sair da campanha pelo jogador» (antes cortado em `ADR-0012` e `ux\03:880`), «transferir mestre» fora do fluxo de exclusão (antes fora, E1 §6.4), e o `og:image` de marca 1200×630 (antes «só com captura real» em H1 LA-08).
- **Reconciliações de nomes:** o card chama «Minha conta»; o produto/E1/`ux\03`/AC já chamam **«Sua conta»** (`/conta`) — mantido «Sua conta» para não quebrar E1/E3 (`DM-01`); «minha» fica só na ação destrutiva «Excluir minha conta».
- **Textos legais:** esta pirâmide **não** altera `Legais.jsx`; só linka `/privacidade` e `/termos`.
- **Domínio canônico:** toda URL citada é `https://mestral-rpg.com.br` (o alias técnico do Fly não aparece em copy, tag ou artefato).

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\01-summary\resumo-ux.md` → L1: veredito, decisões que definem o desenho, o que muda p/ UI/U4, aberturas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\deltas-para-U4-U5-U6.md` → delta curto e operacional (rotas, API, query, deltas de código)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\01-onde-vive-ia-e-mapa-telas.md` → IA, telas, rotas/deltas, cortes, API esperada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\02-fluxos-e-estados.md` → F-01…F-12, matrizes de estado, regras do servidor, OG
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md` → copy PT-BR final de telas, confirmações, erros, estados e meta/OG
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\05-heuristicas-e-riscos.md` → 10 heurísticas, riscos, o que se evita
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md` → MC-01…MC-58 testáveis (tela/estado, método, esperado, prioridade)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\07-decisoes-abertas.md` → DM-01…DM-07 para o dono, com recomendação
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\08-handoff-ui-u5-u6.md` → o que UI Designer, artefatos, U4, U5 e U6 consomem
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\01-fontes-lidas.md` → evidência `arquivo:linha`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\02-estado-atual-rotas-api-e-codigo.md` → rotas, telas, 401, meta de hoje e o que não existe
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\03-decisoes-e-criterios-vigentes.md` → ADRs e critérios vigentes citados
