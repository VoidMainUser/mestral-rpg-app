# CF-DEC — Confirmação do dono nas 4 decisões de produto (31/12/2026)

- **Card:** CF-DEC (`t_22991ad7`) · **Data:** 2026-12-31 · **Base:** `6cfb8c4` (HEAD antes do commit deste card)
- **O que foi feito:** só registro. As 4 decisões aprovadas pelo dono foram marcadas como **confirmadas pelo dono em 31/12/2026** no destino autorizado; o texto de cada decisão foi mantido. Nenhum código, comportamento ou hierarquia redesenhada — exceto a hierarquia IV-05(b) já aprovada ([Entrar] primário, [Sair] secundário), anotada como confirmada onde aparecia como secundária.
- **Não tocado (proposital):** `app\server\`, `app\web\`, `app\e2e\` (só leitura para conferir que já estão implementadas); ADR-0019 (DE-01…DE-06) e ADR-0020 (DI-01…DI-06) — não são as 4 decisões deste card (ver §Notas); históricos datados de revisão (`ux\23-revisoes\`, `evidencia\pos-fase-b\fix*.md`, `consistencia-ux-ui.md`) — ficam como registro da época.

## As 4 decisões

1. **DM-02** — ⚙ Campanha visível ao jogador, abrindo **só Membros** (Convites/Ajustes só mestre). Emenda ADR-0001 item 3 e `ux\03`.
2. **DM-03** — `POST /api/auth/set-password` entra (rota + `/conta/definir-senha`).
3. **Campanha arquivada (DM-07 / REV6-05)** — mesma regra da ativa + selo «Arquivada».
4. **IV-05(b) (REV2-03 / REV-12b)** — [Entrar nesta mesa] primário, [Sair e usar outra conta] secundário.

## Arquivos/linhas alteradas

| Arquivo | Linhas (pós-edição) | O que mudou |
|---|---|---|
| `decisoes\ADR-0022-conta-membros-e-sessao-expirada.md` | 3, 20, 44, 50 | Status: DM-03 marcada como confirmada; item 2 «condicional» → confirmada; consequências «se o dono recusar» → entra; §Não decidido: DM-02/DM-03/DM-07 confirmadas (a linha 46, testes, não continha a frase buscada) |
| `decisoes\ADR-0001-abas.md` | 26 | Item 3 ganha emenda DM-02 **confirmada pelo dono em 31/12/2026** (⚙ visível ao jogador, só Membros) |
| `app\docs\fase-b\auth-v2\arquitetura-auth.md` | 220, 231–234 | Título §8.4 sem «confirmar antes do U5»; linhas DM-02/DM-03/DM-07/IV-05(b) com «confirmada pelo dono em 31/12/2026» e coluna «Efeito da recusa» → «—» |
| `app\docs\fase-b\auth-v2\contrato-auth.md` | 172, 477 | §3.7 «Condicional (DM-03): se o dono recusar…» → confirmada; tabela §8 «adotada (condicional à confirmação)» → **adotada — confirmada pelo dono em 31/12/2026** |
| `ux\03-arquitetura-informacao.md` | 432, 439, 448, 562, 569, 914 | Notas «se o U4 não entregar / condicional a DM-03» → DM-03 confirmada; IV-05(b) «(secundário)» → «(primário; IV-05(b) confirmada…)» + [Sair] secundário; §12 DM-07 «default (a)» → confirmada |
| `ux\21-conta-membros\02-analysis\07-decisoes-abertas.md` | 1, 3, 35, 36, 38 | Título/nota CF-DEC; §«Se o dono não responder»: DM-02/DM-03/DM-07 → confirmadas |
| `ux\21-conta-membros\01-summary\resumo-ux.md` | 9, 10, 26 | «condicional ao U4 ratificar» → DM-03 confirmada; «Sem a rota… CM-02 não existe» → «CM-02 existe»; fecho «DM-02/DM-03/DM-07 confirmadas» (DM-05 continua aberta) |
| `ux\21-conta-membros\deltas-para-U4-U5-U6.md` | 4, 51, 56, 74–75, 79 | «condicional/se DM-03» → confirmada; §6 DM-02/DM-03/DM-07 → confirmadas (DM-04/05/06 inalterados) |
| `ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md` | 109 | IV-05(b): `[Entrar]` (secundária) → primária confirmada; `[Sair]` secundária |
| `ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md` | 43 | IV-22: `[Entrar]` (secundário) → **primário** confirmado; `[Sair]` secundário |

Total: **10 arquivos**, `36 insertions(+), 34 deletions(-)` (antes deste arquivo de evidência). Commit: ver `git log` (mensagem `docs: confirmacao do dono nas 4 decisoes de produto (DM-02, DM-03, arquivada, IV-05b)`), local, sem push.

## Verificação (evidência executada)

- **Grep final (frase do card, singular):** busca recursiva por «pendente» + «de confirma» → **0 ocorrências** no repo (excl. `.git`/`node_modules`). Antes: 1 ocorrência singular em `ADR-0022:3` (DM-03). Os plurais em ADR-0019:3 (DE-01…DE-06) e ADR-0020:3 (DI-01…DI-06) **não** são as 4 decisões do CF-DEC e ficaram intactos — por isso não contam no grep singular do card (ver §Notas).
- **Sem resíduo nas 4 decisões:** busca por «condicional», «se o dono recusar», «se DM-03» e «confirmar antes» nos 10 arquivos editados → nenhum hit referente a DM-02/DM-03/DM-07/IV-05(b).
- **Implementadas (código lido, não editado):** rota `POST /api/auth/set-password` existe (`app\server\src\routes\auth.route.js:729`, cliente em `app\web\src\screens\Conta.jsx:219`); ⚙ visível a todos (`Shells.jsx:205`); selo Arquivada (`Campanha.jsx:91,231,256`); [Entrar nesta mesa] primário no `Publicas.jsx:173` (`ms-btn--primario`).
- **`git diff --check`:** sem erros (só avisos LF→CRLF do git no Windows). **`git status`:** só os 10 arquivos acima + este evidência.

## Notas / limites

- **ADR-0019:3 e ADR-0020:3** trazem o plural («pendentes … do dono») sobre **DE-01…DE-06** e **DI-01…DI-06** — **não** sobre DM-02/DM-03/DM-07/IV-05(b). Ficaram intactos de propósito: confirmar DE/DI exigiria decisão própria (DE-05, p. ex., segue «pendente do dono» em `arquitetura-auth.md:239` e ADR-0019 §Não decidido). O grep do card usa o singular e retorna 0 nesses arquivos.
- **Textos históricos de pirâmide** (`ux\21…\02-analysis\01…06,08`, `03-dossiers\`, `ux\17…` além de copy/critérios IV-05(b), `ux\03` além das notas) preservam a redação da época («condicional a DM-03», «se o dono…») como registro de desenho — não foram reescritos por ser histórico de análise, não status corrente. As notas correntes (ADRs, contrato, `arquitetura-auth` §8.4, `ux\03` §3/§4/§12, resumos/deltas de `ux\21` e copy/critérios de `ux\17`) estão coerentes com a confirmação.
- **DM-01/DM-04/DM-05/DM-06 e DE-05** não fazem parte das 4 aprovações e continuam como estavam.
