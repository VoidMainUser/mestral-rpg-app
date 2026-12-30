# 08 · Decisões abertas para o dono (mínimas) — com recomendação

- **Card:** E1 · **Data:** 2026-12-30
- **Regra:** só o que muda escopo, segurança, custo ou texto legal e **não** é decisão de UX. Cada item já vem com a **recomendação assumida no plano** — E2/E3 seguem sem esperar; o dono pode mudar antes do U4/U5.
- Os itens marcados **bloqueia U4** exigem resposta (ou aceite da recomendação) antes da spec técnica; os outros seguem com a recomendação.

| ID | Pergunta | Recomendação (assumida no plano) | Alternativa | Bloqueia |
|---|---|---|---|---|
| **DE-01** | Exclusão **imediata** (na hora do `200`, sem volta) ou **carência de 30 dias** com link «Cancelar exclusão» no e-mail? | **Imediata** — direito de eliminação (LGPD) atendido na hora; o e-mail fica livre para uma conta nova; não existe estado «pendente de exclusão»; o e-mail/botões de cancelamento viram um fluxo novo e o login durante a carência vira uma tela nova. A segunda chance é **antes** (aviso + export + 2 travas). | carência de 30 dias com `deletion_scheduled` + «cancelar»: exige cron/expurgo, tela de login «conta em exclusão», e um beco de e-mail (não pode re-registrar durante a carência) | **bloqueia U4** (contrato, estado no banco, e-mail) |
| **DE-02** | Quando o **mestre** entrega a mesa a outro membro e sai, o **conteúdo autoral** (notas, sessões, handouts, rolagens, mensagens do feed) **fica na mesa** com autoria «Conta excluída» ou é **apagado**? | **Fica na mesa, anonimizado** — não se apaga dado de terceiro (a crônica do grupo); o nome/e-mail somem de tudo; o personagem do mestre sai; os sussurros dele saem dos dois lados. É a única forma de a mesa continuar útil para quem fica. | apagar todo o conteúdo autoral do mestre: a mesa continua como casca (fichas dos outros, sem caderno/notas/feed antigo) — consistente com «jogador sai e leva as falas», mas destrói o registro do grupo | **bloqueia U4** (regra de dados + `events.actor_user_id` anulado) |
| **DE-03** | Conta **só-Google**: confirmar digitando **e-mail da conta + «EXCLUIR»** (sem ir ao Google) ou **re-autenticar no Google** (`prompt=login`) antes? | **E-mail + «EXCLUIR»** — determinístico, sem terceiro/redirect no momento crítico; a prova real é a sessão ativa (a única que existe sem senha); o e-mail é visível, então é fricção, não segredo. Re-auth não protege melhor contra «aparelho destravado com o Google logado». | re-autenticar no Google: prova posse do Google (`prompt=login`), mas adiciona fluxo de retorno/`state`/erros e uma nova superfície OAuth; ver risco residual em `04` §7 | **bloqueia U4** (fluxo OAuth de re-auth) |
| **DE-04** | «Baixar meus dados antes»: oferecer só o **export existente por campanha** (mestre) + texto honesto para o jogador — ou criar um **export da conta inteira** (novo, LGPD portabilidade)? | **Só o existente** (`GET /api/campaigns/:id/export`, mestre; + texto para o jogador) — zero rota nova; cobre o caso que importa (a mesa do mestre). Export da conta inteira (perfil + mesas + personagens + falas) fica como card próprio se o dono quiser portabilidade plena. | `GET /api/account/export`: pacote JSON com conta, mesas, personagens, mensagens — é escopo novo (rota + formato + testes) | não (se aceitar, U4 segue sem) |
| **DE-05** | **Canal de contato oficial** (e-mail) para o texto do e-mail de exclusão («se não foi você, avise…») e a Política de Privacidade — que hoje diz «pendente de definição» (`Legais.jsx:16,118`) | **Definir agora** um endereço oficial (ex.: um alias no domínio canônico) e publicá-lo na Política (§7) e no e-mail de exclusão. **Não invento endereço**: nos textos, fica a referência à Política de Privacidade até o dono definir. | manter pendente: o e-mail de exclusão diz «pelo canal de contato da Política de Privacidade» e o usuário não acha canal (texto legal inconsistente) | **bloqueia o texto final do e-mail** (U4/U5) |
| **DE-06** | A **última conta** do app pode se excluir (e o app volta ao primeiro acesso — `setupRequired=true`) ou fica bloqueada («crie outra conta antes»)? | **Permitir**, com aviso na tela: «Você é a única conta do Mestral. Depois de excluir, o app volta ao primeiro acesso…». Bloquear exigiria uma regra nova e deixaria o dono preso dentro da própria única conta. | bloquear a exclusão da última conta: `409 last_account` e mensagem «Crie outra conta antes de excluir esta» — mais seguro contra perda total de administração, mas vira beco para quem é a única pessoa | não (se aceitar, U4 segue sem) |

**Nada mais está em aberto.** O que é decisão de UX está fechado em `01`–`07`: lugar (`/conta` → `/conta/excluir`), 3 telas, página e não modal, 2 travas (senha/e-mail + `EXCLUIR`), sem carência, sem re-auth Google por padrão, sem aba nova, sem modal, sem contagem de itens, autoria «Conta excluída» na transferência, mesa única apagada, jogador sai com personagem e falas, sessões revogadas em tudo, e-mail único sem link de retorno, tela final pública com [Entrar].

## O que o dono precisa saber para decidir (efeitos colaterais de cada escolha)

- **DE-01 (carência)** mudaria: SC-02 (aviso de 30 dias), SC-03 (vira «sua conta será excluída em …»), o login (precisa de estado novo), e-mail (vira «cancelar exclusão»). **Custo: +1 estado e +1 fluxo; benefício: desfazer por engano.**
- **DE-02 (apagar conteúdo do mestre)** tiraria 1 regra de anonimização, mas faria o novo mestre herdar uma mesa sem Caderno — e a tela teria de dizer «as notas do mestre antigo também serão apagadas». **Custo de confiança na mesa.**
- **DE-03 (re-auth Google)** é a única que mexe em segurança de forma visível: quem tem sessão viva mas não o Google aberto teria de re-entrar no Google. Para o dono, o ganho é modesto; para o U4, é um fluxo a mais.
- **DE-04 (export da conta inteira)** é uma rota nova, com formato e testes próprios — bom para LGPD, caro para o escopo desta fase.
- **DE-05 (canal)** é só texto, mas sem ele o e-mail de exclusão fica sem para onde apontar e a Política continua dizendo «pendente».
- **DE-06 (última conta)** é um caso de borda raro (1 usuário); permitir simplifica; bloquear precisa de erro `409` novo.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md
 -> Onde DE-01/DE-03 foram decididos por padrão e o risco residual
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Matriz de dados (DE-02) e e-mail (DE-05)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> `Legais.jsx:112,117,118` (canal pendente), export existente, FKs
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> Formato herdado do U1 (D-01…D-07)
