# 03 · Decisões e critérios vigentes citados (ADR, U1, E1, `ux\08`)

- **Card:** G1 · **Data:** 2026-12-30
- **Uso:** por que cada decisão desta pirâmide é **nova** (`[D]`), **herdada** (`[V]`) ou **emenda** de algo vigente. Citações curtas, com a linha.

## 1 · `decisoes\ADR-0012-aceite-convite-conta-existente.md`

| Linha | Texto/decisão | Como o G1 usa |
|---|---|---|
| `:14` | «o convite continua sendo **sempre `player`**, de uso único, com expiração e revogação» | mantido: o convite por e-mail é sempre `player`, uso único, expira, revoga (IV-01, IV-09/10/11) |
| `:18-25` | `POST /api/invites/:token/join` com sessão; `alreadyMember` sem consumir; `/accept` continua criando conta e recusando e-mail existente com `409`; a prévia `GET /api/invites/:token` **não muda** (`{campaignName, role, expiresAt}`) | herdado no aceite (IV-19/20/21/23); **estendido** com reflexão para a prévia (`inviterName`, `emailMasked`, `sessionEmailMatches`, `alreadyMember` — `01` §7) — a extensão é **aditiva** (não quebra o contrato) |
| `:25` | UI da prévia com sessão mostra «Entrar nesta mesa» → `/join` → `/c/:id/mesa`; `404` → mesma tela de convite inválido; offline → «precisa de conexão» | mantido e ampliado em IV-05(a/b/c) |
| `:26` | idempotência por natureza (`alreadyMember:true`; PK) | mantido (retry de rede não duplica; IV-21/23) |
| `:32` | «Extender `/accept` para aceitar sessão» descartado (duas pré-condições) | mantido: sem sessão → `/accept`; com sessão → `/join` |
| `:35` | Descartado **«Convidar por e-mail (convite nominal)»** — «muda o modelo de convite por link (token) e a UX aprovada; não é necessário» | **era o estado antes do pedido do dono.** O G1 implementa exatamente o que foi descartado então: o convite passa a ser **nominal, entregue por e-mail**; o token continua sendo a chave (DI-03: não travar a conta) e o ADR deve ganhar uma **emenda/novo ADR** no U4 registrando a reversão por decisão do dono (30/12/2026) |
| `:43` | segurança: `404 invite_invalid` para inválido mesmo com sessão; não vaza campanha | mantido em IV-06/IV-25/IV-27 |
| `:37` | «Deixar o jogador sair da campanha» fora | mantido fora (`01` §6 corte 11) |

**Resumo:** o G1 **não contradiz** o ADR-0012 na mecânica de aceite (`/join`, `alreadyMember`, 404 único, sempre `player`) e **reverte** apenas o item `:35` por decisão explícita do dono («tudo por e-mail»). A emenda entra no U4.

## 2 · `ux\13-auth-ux\` (U1 — login v2)

| Arquivo:linha | Conteúdo | Uso no G1 |
|---|---|---|
| `02\01:29-37` | mapa AV-01…AV-10; **AV-09** `/convite/:token` · `/convite/:token/aceitar` com prévia (0 campos) + aceite (3 campos + Google + «Já tem conta? Entrar»); `409` mantém o convite e devolve `/entrar?voltar=…` | IV-03/IV-04 = AV-09 + o que o e-mail acrescenta (Para mascarado, quem convidou); copy do `409` (IV-19) |
| `02\01:76-86` | fluxo mínimo do convite: prévia → aceite → Google/senha → volta à prévia com sessão → [Entrar nesta mesa] → Mesa; `409` diz «Seu convite continua valendo…»; por que **não** há `join` automático (conta errada + convite de uso único) | F-05/F-06/F-07; IV-19/20/21 |
| `02\01:141` | Corte 6 da U1: «**Convite nominal por e-mail / reenviar convite por e-mail** — o convite é link entregue por fora» | **superado pelo pedido do dono** — o G1 é o card que implementa esse corte revertido |
| `02\02:102-111` | F-08 (convite com Google/conta existente) e `:110` «404 → … + saídas» | referência para F-04…F-07 |
| `02\02:126-134` | matriz de estados; linha do AV-09 (vazio n/a, esqueleto, 404/409/429, offline «O convite precisa de conexão…»/«O aceite precisa de conexão.») | IV-28/29/30; copy de offline mantida e ampliada (`03` §4) |
| `02\02:153-154` | saídas: `/convite/:token` inválido → [Já tenho conta — entrar] (sem sessão) · [Ir para Minhas campanhas] (com sessão); `409` → [Entrar] + [Copiar mensagem para o mestre] | saídas de IV-06 (IV-25) herdadas; **«Copiar mensagem para o mestre» sai** (não há mais beco; `08` §3) |
| `02\03:158-171` | copy do AV-09: prévia, aceite, apoio, `409`, inválido, offline | base literal; `03` §4 do G1 a estende com Mesa/Para/Validade/quem convidou |
| `02\04:136-142` | ASCII e ordem do aceite (Google 1º; 3 campos; [Aceitar convite e entrar]) | `04` §2.5 e ordem de foco de IV-04 |
| `02\07:59-60` | **AX-31** (Google + conta existente + 409), **AX-32** (`voltar` chega inteiro) | seguem valendo; IV-19/21/24 complementam |
| `02\07:77` | rastreio AX-31…AX-33 → `ADR-0012`; F-07/F-08; AC-055/056 | G3 amplia o rastreio |
| `02\08:9-10` | **D-01** respondida (canônico `https://mestral-rpg.com.br`); **D-02** Resend, remetente «Mestral `nao-responda@mestral-rpg.com.br`», sem Reply-To; **D-02 bloqueia U4/U5** | `03` §5 e `02` §4 seguem o D-02; o G1 é mais um consumidor do mesmo envio (a mesma dependência de DNS/provedor) |

## 3 · `ux\08-criterios-aceite.md` (vigentes que o G1 toca)

| AC | Linha | O que diz hoje | Proposta do G1 |
|---|---|---|---|
| **AC-044** | `:167` | Visitante do convite não vê a mesa nem controle algum | **mantido**; vale para IV-03/05/06 (o 404 não traz nada) |
| **AC-055** | `:193` | Prévia pública: mesa, quem convidou, papel, validade e nº de membros, sem pedir cadastro; inválido → «Este convite não vale mais… Peça um novo link ao mestre» | **emendar** (G3): prévia ganha «Para: a•••@…» e «{Mestre} convidou você»; inválido → «…um novo convite pelo e-mail»; saídas novas; sem nº de membros (não existe na API — hoje a prévia mostra sistema fixo, `Publicas.jsx:299`) |
| **AC-056** | `:194` | Aceite cria conta nova e cai na Mesa; `409 email_taken` com dica | **emendar** (G3): aceite = AV-09 (Google + 3 campos); `409` com o texto do U1; dica «Já tem conta? Entrar»; IV-19/20 |
| **AC-099** | `:391` | Convites: gerar (validades), copiar link (fallback), prévia, revogar, offline; token **exibido uma vez** com aviso | **reformar** (G3): o fluxo de convite do GM passa a ser por e-mail — IV-01/02/08/11/12/13 substituem «gerar link/copiar»; a revocation com confirmação inline é nova; a lista ganha e-mail/status/ações |
| **AC-137** | `:253` | Aceite com Google e conta existente (5 passos) | **mantido** + e-mail mascarado (IV-17/18) |
| **AC-054** | `:192` | Substituído por AC-134…AC-136 (U1) | não tocado |
| **P-07/P-10/P-11/P-12/P-47** | `:424-435, :505` | roteiro de demo dos convites (gerar link, copiar, prévia, aceitar, revogar) | **atualizar** (G3): convidar por e-mail, ver estado uniforme, reenviar, revogar, aceitar pelo link do e-mail |
| Métodos | `:40-48` | MED-360, MED-ALVO, MED-FOCO, MED-CONTRASTE, MED-TEMA, MED-DOM, MED-REDE, MED-TECLADO, MED-TOQUE | herdados; G1 acrescenta MED-UNIFORME, MED-EMAIL, MED-COOLDOWN, MED-STATUS (`06` §Métodos) |

**Numeração:** o último bloco é **AC-178** (E3). O G3 incorpora **IV-01…IV-34 como AC-179…AC-212**.

## 4 · `ux\15-auth-account-delete\` (E1 — padrões seguidos)

| Arquivo:linha | Padrão | Uso no G1 |
|---|---|---|
| `01\01:34-63` | tabela de telas/rotas, deltas mínimos, «o que é cada tela em uma frase» | `01` §4 segue o formato |
| `01\02:16-30` | matriz de estados com saída nomeada em todo erro | `02` §2–3; IV-14 (nenhum estado é beco) |
| `01\02:55-60` | e-mail transacional descrito no doc (assunto, corpo, sem link de retorno) | `03` §5 (IV-E1), `02` §4 |
| `01\03:150-190` | copy PT-BR literal por bloco, com tabela de termos proibidos | `03` segue a estrutura (incl. §6 termos proibidos) |
| `01\07:51` (**ED-26**) | fluxo em **página**, **nenhum diálogo/modal/`confirm`** | `02` §0 (4), IV-13: confirmação **inline** na linha, sem modal |
| `01\07:60` (**ED-32**) | e-mail: 1 mensagem, assunto, corpo, falha não quebra o fluxo | IV-34 / IV-08: falha do provedor não desfaz o convite |
| `01\08:7-16` | decisões abertas mínimas com recomendação e «bloqueia U4» | `07` DI-01…DI-06 |
| `01\08:5` | «cada item já vem com a recomendação assumida no plano» | mantido |

## 5 · `ux\02` e `ux\03` (o que o G3 emenda)

| Origem | Linha | Hoje | Emenda G3 |
|---|---|---|---|
| `02` J01 | `:93-96` | «Gerar link de convite… link aparece uma só vez… copie agora» | «Convidar jogadores pelo e-mail… estado uniforme… lista com status/reenviar/revogar» |
| `02` J02 | `:144-177` | Prévia «O link vale até…» + «Aceitar convite» + «Já tenho conta»; 409 «peça um novo convite»; beco do 409 | e-mail no lugar de «link»; prévia com Para/quem convidou; aceite AV-09; 409 com volta; expirado → «peça um novo convite pelo e-mail» |
| `03` §3.6 | `:312` | «Convites: Gerar link… link 1×… lista (criado, expira em, foi usado, Revogar)» | «Convidar por e-mail… estado uniforme… lista com e-mail e status… Reenviar com espera, Revogar com confirmação, Convidar de novo» |
| `03` §3.7 | `:327` | `/convite/:token` → `/aceitar`: prévia e aceite (AV-09) | + Para mascarado, quem convidou; com sessão: 3 variantes |
| `03` §8.1 | `:457-458` | linhas de prévia/aceite | linhas novas de IV-03…IV-06; `:519` linha de Convites do GM |
| `03` §6 (cartão Próximo passo) | `:380` | passo 1 «Convide seus jogadores» → Gerar link de convite | → [Convidar jogadores] (abre Convites com o campo focado) |
| `03` §8 cache | `:442` | diz que `invites` **não** é cacheado | atualizar para o comportamento real (`Campanha.jsx:124-139`) + PII (`01` §8) |
| `03` §10 (deltas) | `:759` | lista de mudanças que exigem servidor | acrescentar «convite por e-mail (coluna email, reenvio, envio Resend)» — decisão do dono já tomada |

## 6 · Riscos de interpretação registrados

1. **«Tudo por e-mail»** foi lido como: o convite é **entregue** por e-mail (e o token não aparece em tela do GM), mantendo o token como chave do aceite (DI-03). Se o dono quis dizer também «travado ao e-mail», é a DI-03.
2. **«Estado convite enviado uniforme»** foi lido como: não revelar **nem para o GM** se o endereço tem conta (`02` §5, IV-05). O e-mail para si mesmo (campos visíveis de conta existente) fica para o 409/IV-05 do lado jogador, como o U1 definiu.
3. **«Tela clara» para expirado/revogado** convive com o **404 único** do ADR-0012 (`DI-04`): a clareza está nos motivos listados e na próxima ação, não em distinguir o motivo.

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\01-fontes-lidas.md
 -> Todas as linhas citadas, por arquivo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md
 -> Rotas/esquema/limites de hoje
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\08-handoff-g2-g3-u4.md
 -> Onde as emendas a `ux\08`, `ux\02`, `ux\03` são distribuídas
