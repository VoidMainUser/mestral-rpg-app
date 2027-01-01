# 07 · Decisões abertas — DS-01…DS-07 (cada uma com recomendação e dono)

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01`–`06`.
- **Convenção:** as marcadas **«decidida por esta UX»** já valem para SES2–SES5 (estão nas `SES-xx`). As **«para o dono»** têm recomendação; só a **DS-01** bloqueia o SES4 se rejeitada (como a DP-01 do PU1).

| ID | Pergunta | Recomendação (SES1) | Alternativa rejeitada | Dono | Bloqueia |
|---|---|---|---|---|---|
| **DS-01** | **Guardar o `user_agent` da sessão** para derivar o rótulo «Chrome · Android»? | **Sim** — `sessions.user_agent TEXT NULL`, truncado em 256 chars no `createSession` (7 origens), usado só para derivar `aparelho/navegador/sistema`; nunca sai da API; a Política ganha 1 parágrafo (`08` §5) | Não guardar → toda linha vira «Aparelho desconhecido» e a tela perde quase todo o valor («ver onde estou conectado» fica sem «onde») | **dono** (decisão de dados pessoais) | **SES4** (se não → migração e coluna não fazem sentido; a UI cai no fallback e o bloco ainda funciona) |
| **DS-02** | Guardar/mostrar **IP** ou localização aproximada? | **Não.** O IP não é coletado nem armazenado em `sessions`; não aparece na tela; o dado não é necessário para o objetivo (saber/derrubar a sessão) | Guardar IP (minimização LGPD — `08` §2); mostrar cidade (exigiria base de IP + consentimento; fora do escopo) | **decidida por esta UX** (com nota de privacidade) | — |
| **DS-03** | Confirmação: em toda revogação, só na em massa, ou nenhuma? | **Só na em massa** (SS-02 inline, não modal). Revogar um aparelho: 1 clique, sem confirmação | Confirmar sempre (fricção em ação de segurança que atrapalha quem suspeita de invasão); modal (quebra o padrão de `ux\21`) | **decidida por esta UX** | — |
| **DS-04** | Qual é o «até X» para o aparelho derrubado? | **1 requisição** (o servidor já revalida em todo request) **+** revalidação no cliente em `visibilitychange`/foco com `GET /api/auth/me`, throttle **30 s**, e no boot. Sem temporizador no servidor, sem polling com a aba oculta | Polling a cada N s (bateria/rede, e ainda atrasa tanto quanto N); `setInterval` global (custo em todas as telas) | **decidida por esta UX** | — |
| **DS-05** | `DELETE` do id da **sessão atual**: permitir ou recusar? | **Recusar** (`409 current_session`). O botão nem existe na linha atual; a porta é «Sair» (logout), que limpa o aparelho | Permitir e deixar o cliente tratar (uma aba velha poderia revogar a si mesma no meio de uma ação) | **decidida por esta UX** | — |
| **DS-06** | Avisar por **e-mail/push** quando uma sessão nova entra («novo acesso à sua conta»)? | **Não agora.** Fora do escopo do SES1; o push do PU1 tem 3 tipos (`convites`, `vez`, `sessao` = sessão marcada na mesa) e não deve ser misturado com segurança de conta. Fica como proposta futura (exigiria e-mail de segurança + rate limit + texto na Política) | Incluir no v1 (dobra o escopo, cria tipo novo de mensagem de segurança e interage com o opt-out de push) | **dono** (se quiser) | — |
| **DS-07** | Se um dia houver **mais de 50 sessões ativas**, o que a lista faz? | **Não truncar no v1** (volume real é baixo: 1 sessão por login/entrada). Se o SES4 limitar a resposta, a UI precisa informar «Mostrando as {N} mais recentes» e manter **[Sair dos outros aparelhos]** | Truncar em silêncio (lista mente sobre quantos aparelhos existem) | **SES4** (técnica) | — |

## O que fica registrado para o arquiteto / dono

- **DS-01** e **DS-02** pedem nota em ADR (proposta em `08-privacidade-lgpd-e-nota-adr.md` §7): «sessões ativas expõem navegador e sistema derivados do UA truncado; não guardamos IP».
- **DS-06** pode virar linha nova no `README.md` (propostas futuras) ou um card futuro — decisão do orquestrador/dono.
- Nenhuma outra decisão deste card precisa de aval antes do SES2/SES3.
