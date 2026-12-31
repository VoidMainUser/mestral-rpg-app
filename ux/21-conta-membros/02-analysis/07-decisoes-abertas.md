# 07 · Decisões abertas para o dono (`DM-01…DM-07`) — DM-02, DM-03 e DM-07 **confirmadas pelo dono em 31/12/2026**

> **Registro CF-DEC (31/12/2026):** DM-02, DM-03 e DM-07 estão **confirmadas pelo dono em 31/12/2026** (texto da decisão mantido; ver §«Se o dono não responder»). DM-01, DM-04, DM-05 e DM-06 seguem como estavam neste documento.

- **Card:** M1 · **Data:** 2026-12-30 · Cada item tem **recomendação em negrito**; nada aqui foi decidido por conta própria onde há custo de produto/servidor.
- **Regra:** os itens marcados «(decidido pelo card)» apenas **registram** o que o card do dono já autorizou; os demais precisam de um sim/não do dono **antes** do U4/U5 correspondente.

| ID | Pergunta | Opções | Recomendação | Bloqueia | Quem decide |
|---|---|---|---|---|---|
| **DM-01** | Nome da tela: o card diz «Minha conta»; E1/E3/`ux\03` já têm **«Sua conta»** em `/conta` | (a) **manter «Sua conta»** (`/conta`), «minha» só em «Excluir minha conta» · (b) renomear tudo para «Minha conta» (reabre E1/E2/E3, AC-143+, artefatos) | **(a) manter «Sua conta»** — consistência e zero retrabalho; «Excluir minha conta» fica como está | O U5 se o dono quiser (b) | Dono |
| **DM-02** | Como o **jogador** chega a «Sair da campanha»: o card diz «Campanha → Membros»; hoje `⚙` não existe para jogador (`03:450`, `ADR-0001` item 3) | (a) **`⚙ Campanha` para todos**; jogador abre Membros (lista somente leitura + Sair; `Convites`/`Ajustes` seguem só mestre) · (b) [Sair] no cartão de cada mesa em `/campanhas` (não toca `⚙`; mistura hub global com mesa) · (c) tela própria `/c/:id/sair` | **(a) `⚙` para todos, só Membros** — segue o card, é 1 toque de dentro da mesa, não põe destrutivo na lista global. A lista já é visível a qualquer membro por `GET /api/campaigns/:id`. Emenda `ADR-0001` item 3 e `ux\03:450` (registrar no card de artefatos) | U5 (delta de `Shells.jsx`/`router.js`) | Dono |
| **DM-03** | «Definir senha» para conta **só-Google** (o card: «se o U4 permitir; ver contrato») | (a) **nova rota `POST /api/auth/set-password`** (auth + Origin + rate limit sensível; `hasPassword=false`; `409 password_set`; revoga outras sessões) + CM-02 `/conta/definir-senha` · (b) **não criar rota**: continua só pelo «Esqueci minha senha» (U1 `13\03 §10`), e `/conta` só informa «Você entra com o Google e ainda não tem senha.» | **(a) criar a rota e a tela** — a conta já tem sessão (prova de posse), o caminho por e-mail é um desvio confuso; mas é **condicional**: sem o U4 ratificar, **MC-09** garante que o botão não aparece (nada quebra) | U4/U5 de CM-02; **não** bloqueia o resto de M1 | Dono + U4 |
| **DM-04** | `og:image` 1200×630 de marca (símbolo + «Mestral RPG»): o card pede; H1 **LA-08** dizia «`og:image` só se existir captura real da Mesa» | (a) **emendar LA-08**: cartão de marca 1200×630 (fora do corpo da landing; LA-10 intacto — a landing segue sem `<img>`/`<figure>`) · (b) manter LA-08 e não ter `og:image` (o card fica sem o cartão) | **(a) emendar LA-08** — o pedido do card já autoriza; o cartão é marca (não finge prova de produto) e o `<title>`/`description` seguem os literais de H1 | Artefatos + `ux\08` (AC de LA-08) | Dono (o card já pediu; registrar) |
| **DM-05** | «Sair» **também** em `/conta` (o card pede); `ux\03:434` diz «Sair: único lugar = `/campanhas`» (e a Ajuda já tem [Sair da conta] no código) | (a) **Sair em `/conta`** (bloco «Sair»), mantendo também `/campanhas` e Ajuda; `ux\03:434` é emendado para «Sair também em `/conta`» · (b) `/conta` não tem [Sair] (o card fica sem a ação) | **(a)** — a casa da conta deve permitir sair; o texto do bloco explica a limpeza do aparelho e o aviso de fila; não há risco em ter o mesmo botão em 3 pontos | U5 (`/conta` CM-01) + emenda em `ux\03` | Dono |
| **DM-06** | O que fica de quem é **removido** ou **sai** da campanha: personagem fica na mesa? mensagens/rolagens ficam? (o card manda definir) | (a) **tudo fica** (personagem com o dono `user_id`, visível; mestre pode apagar; mensagens/rolagens no feed; volta só com convite novo; mesma conta recupera personagens) · (b) apagar personagem e/ou falas na hora · (c) reatribuir personagem a outro membro | **(a) tudo fica** — é o que o servidor já faz ao remover (`campaigns.route.js:180-198`: personagens ficam; o feed é registro) e o que `ux\03:360` diz; evita perda de dados por engano; (b)/(c) são propostas futuras | U4/U5 (sem custo extra de servidor) | Dono (registrar; se escolher b/c, muda escopo) |
| **DM-07** | Campanha **arquivada**: os membros podem sair, remover e transferir mestre? Hoje só «jogador pode sair» está escrito (`02:97`, F-10) e o servidor só conhece `status: 'active' \| 'archived'` no PATCH (`campaigns.route.js:21`) — nada bloqueia nem libera as outras rotas | (a) **mesma regra da mesa ativa**: sair, remover e transferir seguem F-06/F-07/F-08/F-10, com o selo «Arquivada» na meta/linha e no topo da confirmação (arquivar é cadastro de mesa, não sessão ao vivo) · (b) **congelar**: ações `disabled` + `409` de servidor com copy própria | **(a) mesma regra + selo** — arquivar é histórico, não cadeado; mudar de mestre/remover alguém continua necessário (inclusive para o E1 de um mestre cuja única mesa está arquivada), e o selo evita confusão entre ativa e arquivada | U4/U5 (rotas e copy); `MC-58` | Dono |

## Itens já decididos pelo card (não são perguntas)

| Item | Decisão do card | Onde está no desenho |
|---|---|---|
| Entra no auth v2 antes do U4 | Sim | `01 §1`; `08-handoff…` |
| «Sair da campanha» pelo jogador (antes cortado em `ADR-0012:37`, `ux\03:880`) | Autorizado | `01 §6` (`DELETE …/memberships/me`); F-10 |
| «Transferir mestre» fora do fluxo de exclusão (antes fora, E1 §6.4; só existia dentro de `/conta/excluir`) | Autorizado | `01 §6` (`POST …/transfer-gm`); F-07/F-08; reuso pela E1 em F-05 |
| Excluir campanha **já existe** (`Campanha → Ajustes`, `DELETE /api/campaigns/:id`) | Não é proposta | `01 §1, §7.10`; F-09 (só [Abrir Ajustes]) |
| 6ª aba | Não | `01 §1` |
| Trocar e-mail, avatar, 2FA, excluir campanha se não existir | Fora → propostas futuras | `01 §7` |
| `/entrar?motivo=sessao` com «Sua sessão expirou — entre de novo» e volta à rota | Sim (literal de U1: «Sua sessão expirou.» + «Entre de novo para continuar.») | `02 F-11`; `03 §5`; MC-39…MC-48 |
| meta/OG com imagem símbolo + «Mestral RPG» 1200×630 | Sim | `02 §7`; `03 §8`; MC-49…MC-53 |
| Domínio canônico `https://mestral-rpg.com.br` (nunca `.fly.dev`) | Sim | `03 §8`; MC-49 |

## Se o dono não responder

- **DM-01 (a)**, **DM-05 (a)** e **DM-06 (a)** são o status quo/consistência — o U5 pode seguir com a recomendação.
- **DM-02 (a)** — **confirmada pelo dono em 31/12/2026** (⚙ para todos, só Membros).
- **DM-03** — **confirmada pelo dono em 31/12/2026**: `POST /api/auth/set-password` entra (CM-02 existe).
- **DM-04**: já autorizado pelo card; o registro da emenda a LA-08 vai no card de artefatos/`ux\08`.
- **DM-07 (a)** — **confirmada pelo dono em 31/12/2026**: mesma regra da ativa + selo «Arquivada» (MC-58).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\01-summary\resumo-ux.md
 -> Sumário das decisões e aberturas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\deltas-para-U4-U5-U6.md
 -> Impacto operacional de cada decisão (rotas, deltas de código, critérios)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> Critérios condicionais (MC-09, MC-51, MC-53) que protegem as recomendações
