# 02 · Fluxos (F-01…F-09), matrizes de estado e regras de servidor/uniformidade

- **Card:** G1 · **Data:** 2026-12-30
- **Lê antes:** `01` §4–7. **Convenção:** `→` navegação; `[ ]` ação/toque; `[V]` lido; `[D]` decisão G1; `[NV]` não verificado.

## 0 · Princípios dos fluxos (o que vale em todos)

1. **O servidor é a verdade** do status do convite (pendente/aceito/revogado/expirado/cooldown); a lista recarrega ao abrir e ao voltar o foco à janela (`visibilitychange`/`focus`), nunca só por relógio local.
2. **Offline não finge e não enfileira** convite: criar, reenviar e revogar exigem rede; `/join` e `/accept` idem (`contrato-api.md:365`). O que já foi carregado continua legível com selo.
3. **Erro = o que aconteceu + o que fazer**, nunca código; erro de campo é inline com foco; ação ocupada desabilita o botão e diz o que está fazendo («Enviando…»).
4. **Sem modal:** confirmação de revogar é inline na linha (E1 ED-26, `15\02\07:51`).
5. **Uniformidade** (ver §5) é regra de produto, não detalhe de copy.
6. **A11y em todo fluxo:** foco no `h1` ao abrir a tela; `role=status` para sucesso/«enviando/reenviando»; `role=alert` para erro; `aria-busy` em esqueleto e envio; nenhum anúncio a cada segundo de cooldown.

## 1 · Fluxos

### F-01 · GM convida pelo e-mail (caminho feliz)
- **Ator:** Mestre. **Tela:** IV-01. **Pré-condição:** é GM da mesa; online.
- **Passos:** `⚙ Campanha → Convites` → `h1` «Convites» (foco) → digita **E-mail do jogador** (opcional: **Nome ou apelido**) → **[Enviar convite]** → botão vira «Enviando…» (`disabled`, form `aria-busy`) → `201` → bloco `role="status"` «Convite enviado para ana@exemplo.com. A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até 06/01/2027, 20:00.», campo esvaziado, foco em **[Enviar outro convite]**, lista recarregada com a linha **Pendente** no topo.
- **Estados:** validação local (vazio/formato) inline; `409`/duplicado → §F-09; `emailSent:false` → §F-09; `429`/`5xx`/offline → §F-09.
- **Retorno imediato:** em 1 toque o mestre vê que o convite saiu; nada de token para guardar.

### F-02 · GM reenvia (cooldown) e revoga (confirmação inline)
- **Ator:** Mestre. **Tela:** IV-01/IV-02. **Pré-condição:** linha **Pendente**; online.
- **Reenviar:** toca **[Reenviar]** → «Reenviando…» → `200` «Convite reenviado para ana@exemplo.com.» (`role=status`) → botão vira **«Reenviar em 0:45»** (`disabled`) contando até 0; o contador **não** é anunciado a cada segundo (só o sucesso e, no fim, «Pode reenviar de novo.» em `role=status`, ou a reabilitação silenciosa). F5 mantém o cooldown (`resendAvailableAt` vem da lista). `429` → «Aguarde N s…» em `role=alert` e respeita `Retry-After`. **Não estende a validade.**
- **Revogar:** toca **[Revogar]** → a linha troca as ações por «**Revogar este convite?** O link enviado por e-mail deixa de funcionar.» + **[Revogar convite]** (destrutivo) + **[Cancelar]** (foco vai para **[Cancelar]**; Esc cancela; cancelar devolve foco ao [Revogar] da linha) → confirma → `204` → «Convite revogado.» (`role=status`), linha fica **Revogado** no histórico, foco vai para o título da linha (`tabindex=-1`). Se não havia conexão ao confirmar → «Revogar precisa de conexão. O convite continua valendo.» (nada muda).

### F-03 · GM corrige e-mail errado ou convite expirado
- **Ator:** Mestre. **Tela:** IV-01/IV-02. **Pré-condição:** linha **Expirado**/**Revogado** ou **Pendente** com endereço errado.
- **Passos:** e-mail errado → **[Revogar]** o convite pendente (F-02) → digita o e-mail certo no formulário → **[Enviar convite]**. Expirado/revogado → **[Convidar de novo]** → o campo **E-mail do jogador** é preenchido com o mesmo endereço e **focado** (o mestre revisa antes) → **[Enviar convite]** → F-01. O convite antigo **fica no histórico** (Expirado/Revogado); o novo nasce **Pendente**.
- **Estados:** se a linha antiga estava revogada e o novo não chega → F-09.

### F-04 · Jogador sem conta abre o e-mail → prévia → aceite (e-mail + senha) → Mesa
- **Ator:** Visitante do convite. **Telas:** IV-03 → IV-04 → Mesa. **Pré-condição:** token válido (não expirado, não revogado, não usado); sem sessão.
- **Passos:** clica **[Aceitar convite]** no e-mail → IV-03 (esqueleto «Conferindo o convite…» → cartão: Mesa, Papel **Jogador**, **Para: a•••@exemplo.com**, «Vale até 06/01, 20:00», «Léo convidou você») → **[Aceitar convite]** → IV-04 «Entrar em «Crônicas do Vale»» (0 campos antes disto — `03:423`) → preenche **Seu nome** (2–80), **E-mail**, **Senha** (≥10, [Mostrar]) → **[Aceitar convite e entrar]** → «Entrando…» → `201` → **`/c/:id/mesa` direto**, como Jogador, foco no `h1` da Mesa (o cartão «Próximo passo» do jogador é a Ficha vazia).
- **Nota:** o E-mail digitado **não** é bloqueado pelo e-mail convidado (DI-03: não trava; o e-mail é o endereço de entrega). Se já existe conta com aquele e-mail → `409` (F-06 / §F-06).
- **Estados:** convite venceu no meio do aceite → `404` → IV-06 (o servidor desfaz o usuário criado — `invites.route.js:147-197`); offline/429/5xx → §F-09; validação local inline.

### F-05 · Jogador sem conta entra pelo Google
- **Ator:** Visitante do convite. **Telas:** IV-03 → IV-04 → Google → IV-05(a) → Mesa.
- **Passos:** IV-03 → [Aceitar convite] → IV-04 → **[Continuar com o Google]** → `accounts.google.com` (redirect de topo, sem popup — U1 `13\02\02:38-43`) → callback → **volta a `/convite/:token` agora com sessão** → IV-05(a) «Você está conectado como …» + **[Entrar nesta mesa]** → `POST /join` → `200 {alreadyMember:false}` → `/c/:id/mesa`.
- **Por que 1 toque explícito e não `join` automático:** o Google escolhido pode ser a conta errada e o convite é consumido de uso único (`ADR-0012:21`; U1 `13\02\01:86`). Custo: 1 toque.
- **Estados:** Google cancelado/erro → mesma tela de IV-03 com faixa de aviso (U1); sessão criada mas e-mail do Google ≠ e-mail convidado → IV-05(b) (aviso de conta diferente).

### F-06 · Jogador com conta existente (senha ou Google)
- **Ator:** Visitante com conta. **Telas:** IV-03 → `/entrar?voltar=/convite/:token` → IV-05(a) → Mesa · ou IV-04 → `409` → `/entrar?voltar=…` → IV-05(a) → Mesa.
- **Caminho A (sabe que tem conta):** IV-03 → **[Já tenho conta — entrar]** → `/entrar?voltar=%2Fconvite%2F<token>` (AV-01; `voltar` só interno — U1) → login (senha **ou** Google) → **volta à prévia com sessão** (IV-05a) → **[Entrar nesta mesa]** → `/join` → Mesa. *(AX-32 cobre o `voltar`.)*
- **Caminho B (tentou criar conta com e-mail que já existe):** IV-04 → `409 email_taken` (o convite **não** é consumido) → cartão «**Este e-mail já tem conta no Mestral**» + «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» + **[Entrar]** → `/entrar?voltar=/convite/:token` → IV-05(a) → Mesa. (Texto novo do U1 — `13\02\03:169`; AX-31.)
- **Estados:** login falha/429/offline → estados da AV-01 (U1 `13\02\02:126`); login com conta que já é membro → IV-05(c).

### F-07 · Já existe sessão ao abrir o link (mesmo e-mail, outro e-mail, já membro)
- **Ator:** Usuário logado. **Tela:** IV-05 (a/b/c). **Pré-condição:** token válido; cookie de sessão.
- **(a) mesmo e-mail, não membro:** aviso «Você está conectado como Léo (leo@exemplo.com).» + **[Entrar nesta mesa]** → `POST /join` → `200 {alreadyMember:false}` → `/c/:id/mesa`; `404 invite_invalid` → IV-06; erro de rede → «Entrar nesta mesa precisa de conexão. O convite continua valendo.»
- **(b) e-mail da sessão ≠ e-mail convidado:** aviso «Este convite foi enviado para a•••@exemplo.com. Você está conectado como b•••@outro.com.» + «**[Entrar nesta mesa]** usa a sua conta atual.» + **[Entrar nesta mesa]** (secundário) + **[Sair e usar outra conta]** → `POST /api/auth/logout` → recarrega a prévia deslogada (IV-03).
- **(c) já membro:** «Você já está nesta mesa» + «Sua conta já participa de «Crônicas do Vale» como Jogador.» + **[Ir para a mesa]** → `/c/:id/mesa` (sem chamar `/join`; se chamar, `alreadyMember:true` — `ADR-0012:20`).

### F-08 · Convite expirado / revogado / já usado / link incompleto / token inválido
- **Ator:** qualquer visitante. **Tela:** IV-06.
- **Token que não é válido** (expirado, revogado, usado, inventado — `404 invite_invalid`): IV-06 «**Este convite não vale mais**» + «Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.» + «**Peça a quem te convidou um novo convite pelo e-mail.**» → deslogado: **[Já tenho conta — entrar]** + **[Ir para o início]**; logado: **[Ir para Minhas campanhas]**. Nenhum campo, nenhum dado da mesa (o `404` nem traz `campaignName`), foco no `h1`.
- **Sem token** (`/convite`): variante «**Link de convite incompleto**» + «Abra o e-mail de novo; se o botão não funcionar, copie o endereço inteiro.» + mesmas saídas.
- **Como saber que expirou vs revogado?** Não dá — `refs` §7. A copy cobre os três (DI-04 recomenda manter).
- **Estados:** offline na conferência → «O convite precisa de conexão para ser conferido.» + [Tentar de novo]; `5xx` → «Não consegui conferir o convite agora. Tente de novo em instantes.» + [Tentar de novo].

### F-09 · Falhas, bordas e casos raros
| Caso | O que acontece | Copy (`03`) |
|---|---|---|
| E-mail já tem **convite pendente** na mesma mesa | `200 {duplicate:true}`; não cria outro nem envia | «Este e-mail já tem um convite pendente — ele está na lista abaixo.» (`role=status`) + foco no **[Reenviar]** da linha |
| Provedor de e-mail falha ao enviar | `201 {emailSent:false}`; convite criado; linha «Pendente · **o e-mail não saiu**» | `role=alert` «O convite foi criado, mas o e-mail não saiu. Toque em «Reenviar» na lista para tentar de novo.» |
| Reenvio falha (`5xx`/provedor) | linha permanece Pendente; cooldown segue o servidor | «Não consegui reenviar para ana@exemplo.com. Tente de novo.» |
| `429` ao enviar/reenviar | nada criado/enviado; espera | «Muitos convites seguidos. Aguarde N s e tente de novo.» + botão bloqueado por `Retry-After` |
| `429` no aceite/join | nada criado; espera | «Muitas tentativas. Aguarde N s e tente de novo.» |
| Offline ao enviar | nada criado; sem fila | «Enviar convite precisa de conexão. Nada foi enviado.» |
| Offline ao reenviar/revogar | nada muda | «Reenviar precisa de conexão.» / «Revogar precisa de conexão. O convite continua valendo.» |
| Offline na lista | última lista guardada no aparelho com selo | aviso «Sem conexão: esta é a última lista guardada no aparelho. Ler funciona; convidar, reenviar e revogar precisam de conexão.» (`03:442` pede cache de leitura) |
| Convite **antigo por link** (sem e-mail) | `legacyLinkOnly` | selo Pendente + «convite por link (anterior)», só [Revogar] |
| Sessão expirada no meio (401 no `/join` ou no `/accept`) | 401 → `/entrar?motivo=sessao&voltar=/convite/<token>` | «Sua sessão expirou. Entre de novo para continuar.» (padrão U1) |
| `POST /join` → `404` (revogado enquanto a tela estava aberta) | IV-06 | «Este convite não vale mais…» |
| Duplo toque em [Enviar convite] | 1 requisição (botão trava); `requestId` idempotente | — |
| E-mail digitado com maiúsculas/espaços | normalizado `trim`+minúsculas no servidor; a linha mostra o que o servidor devolveu | — |
| E-mail do campo ≠ e-mail da conta logada no aceite | aceite com sessão não existe (com sessão a tela é IV-05/`/join`); sem sessão o `accept` cria a conta com o e-mail digitado; se existe → `409` | — |
| Lista vazia | IV-01 estado vazio | «Nenhum convite ainda…» (`03` §3) |
| 60 s passam com a aba fechada e o mestre volta | lista recarrega no foco; botão reabilitado conforme `resendAvailableAt` | — |
| Nome de mesa ou e-mail com 254 chars sem quebra | `overflow-wrap:anywhere`; nada estoura 360 | `IV-09/IV-17` |

## 2 · Matriz de estados — lado GM (IV-01 + IV-02)

| Estado | O que aparece | Ação possível |
|---|---|---|
| **Vazio (lista)** | Formulário no topo + cartão «Nenhum convite ainda» com a frase de `03` §3 | [Enviar convite] (form) |
| **Carregando lista** | Esqueleto de linhas (4) + texto «Carregando os convites» (`aria-busy`) | form usa normalmente? **Não**: botão desabilitado enquanto a primeira carga não termina (evita duplicar pendência) |
| **Erro lista** | «Não consegui carregar os convites.» + [Tentar de novo] | [Enviar convite] continua (o POST devolve o estado) |
| **Offline lista** | Lista do cache + selo «guardado no aparelho» + aviso «Sem conexão…» | [Enviar]/[Reenviar]/[Revogar] `disabled` com a frase «precisa de conexão» |
| **Form: erro local** | Inline no campo com foco, `aria-invalid`, `aria-describedby` | corrigir e reenviar |
| **Form: enviando** | «Enviando…», botão e campo `disabled`, form `aria-busy` | aguardar |
| **Form: enviado (uniforme)** | Bloco `role=status` com e-mail + validade + [Enviar outro convite] | enviar outro |
| **Form: duplicado** | `role=status` «já tem um convite pendente…» | [Reenviar] na linha |
| **Form: e-mail não saiu** | `role=alert` «o convite foi criado, mas o e-mail não saiu…» | [Reenviar] na linha |
| **Form: 429** | `role=alert` «Muitos convites seguidos. Aguarde N s…» | aguardar |
| **Form: 5xx/rede** | `role=alert` «Não consegui enviar o convite agora…» | [Tentar de novo] (reenviar o form) |
| **Linha: cooldown** | «Reenviar em 0:45» `disabled` | aguardar |
| **Linha: confirmando revogação** | texto de confirmação + [Revogar convite] + [Cancelar] (foco em [Cancelar]) | confirmar/cancelar |
| **Linha: revogando** | «Revogando…» `disabled` | aguardar |

## 3 · Matriz de estados — lado jogador (IV-03…IV-06)

| Estado | O que aparece | Saída |
|---|---|---|
| **Carregando** | Esqueleto do cartão + «Conferindo o convite…» (`aria-busy`) | — |
| **Sem token** | IV-06 variante «Link de convite incompleto» | [Já tenho conta — entrar] · [Ir para o início] |
| **Válido, deslogado** | IV-03 (Mesa, Papel, Para mascarado, validade, quem convidou) | [Aceitar convite] · [Já tenho conta — entrar] |
| **Válido, sessão mesmo e-mail** | IV-05(a) | [Entrar nesta mesa] · [Ir para Minhas campanhas] |
| **Válido, sessão outro e-mail** | IV-05(b) | [Entrar nesta mesa] · [Sair e usar outra conta] |
| **Válido, já membro** | IV-05(c) | [Ir para a mesa] |
| **Inválido (`404 invite_invalid`)** | IV-06 | [Já tenho conta — entrar] (deslogado) / [Ir para Minhas campanhas] (logado) · [Ir para o início] |
| **Offline (prévia)** | «O convite precisa de conexão para ser conferido.» + [Tentar de novo] | [Tentar de novo] |
| **Offline (aceite/join)** | «O aceite precisa de conexão. Nada foi criado.» / «Entrar nesta mesa precisa de conexão. O convite continua valendo.» | [Tentar de novo] |
| **`5xx` (prévia/aceite/join)** | «Não consegui conferir o convite agora…» / «Não consegui aceitar agora…» | [Tentar de novo] |
| **`429` (aceite/join)** | «Muitas tentativas. Aguarde N s e tente de novo.» | aguardar |
| **`409 email_taken` (aceite)** | cartão «Este e-mail já tem conta no Mestral» + «Seu convite continua valendo…» | [Entrar] → `/entrar?voltar=` · [Voltar à prévia] |
| **`401` no `/join`** | redireciona a `/entrar?motivo=sessao&voltar=/convite/<token>` | login → volta a IV-05(a) |

## 4 · Renderização do e-mail (o que o servidor manda para o provedor)

- **De:** `Mestral <nao-responda@mestral-rpg.com.br>` (mesma caixa do U1 D-02 — `13\02\08:10`), **sem** Reply-To (não expor o e-mail do mestre).
- **Para:** `invite.email` (só o endereço; nome nenhum).
- **Assunto:** `{inviterName} convidou você para a mesa «{campaignName}»` (limites: `inviterName` ≤ 80, `campaignName` ≤ 120; se faltar nome → remetente neutro «Você foi convidado…»).
- **Link:** `https://mestral-rpg.com.br/convite/<token>` (canônico — `dominio.md:12`), **sempre** o mesmo em botão e em texto puro; nenhum parâmetro de rastreio (`?utm_…` proibido).
- **HTML + texto puro** (multipart/alternative): texto puro obrigatório (mesmo assunto e mesma URL); sem imagem remota, sem pixel, sem script; um único botão (G2 desenha o layout — nota em `08` §1).
- **Expiração formatada** em `America/Sao_Paulo`, pt-BR (dia/mês/ano, hh:mm) — data absoluta, não «7 dias».
- **Sem dados sensíveis** além de: nome do convidante, nome da mesa, papel (Jogador), validade, o e-mail do destinatário (destino) e o link.
- **Reenvio:** mensagem idêntica (mesmo assunto, mesmo link) — agrupa por thread na caixa do convidado; o que muda é só o recebimento.
- **Falha do provedor:** registrada no log do servidor sem o token nem o e-mail completo (mascarar), e refletida em `emailSent:false`.

## 5 · Regra de uniformidade («convite enviado») — o que deve ser idêntico

Para um e-mail **com conta existente** e para um **inexistente** (mesma mesa):

| Aspecto | Deve ser idêntico? | Observação |
|---|---|---|
| Status HTTP do `POST …/invites` | **sim** (`201`) | — |
| Campos da resposta | **sim** (mesmo esquema; só `email`/`note` ecoam o que o GM digitou) | o servidor não checa existência de conta para responder |
| Corpo/permanência do estado «Convite enviado» | **sim** (mesmo texto, mesma altura, mesmos botões) | — |
| Tempo de resposta | **não** é meta; não cada-segundo | medir só para evitar diferença grosseira (hash dummy não se aplica aqui; `createUser` não roda) |
| E-mail entregue | **sim** (mesmo texto) | a frase «Se você já tem conta…» serve aos dois casos |
| Linha na lista | **sim** (Pendente, mesmo e-mail, mesma validade) | — |
| Diferenças permitidas | só o endereço digitado | nada de «novo», «já cadastrado», «convite para conta nova», ícone diferente |

**Onde a existência de conta pode aparecer (de propósito, e só do lado de quem recebeu o e-mail):** a prévia com sessão (IV-05) e o `409 email_taken` no aceite contam o mínimo necessário para a pessoa escolher a porta certa (U1, AX-31). Nunca no lado GM.

## 6 · Regras de servidor de que a UX depende (resumo; nomes finais no U4)

1. `GET /api/invites/:token` faz `join(campaigns)` e devolve `inviterName`, `emailMasked`; com cookie válido, `sessionEmailMatches`, `alreadyMember`, `campaignId` (sem `campaignName` no 404).
2. `emailMasked`: primeiro caractere do local + `•••` + `@` + domínio (`ana@exemplo.com` → `a•••@exemplo.com`); local de 1 caractere → `•••@exemplo.com`.
3. `POST …/invites` normaliza e-mail (`trim`, minúsculas), valida `z.email()` ≤ 254; `note` ≤ 40 (trim); `expiresInDays` 1–7 padrão 7 → `expiresAt = agora + dias*24h`.
4. `resendAvailableAt` = `last_sent_at + 60 s`; `resend` antes disso → `429` com `Retry-After` em segundos.
5. `resend` só para status `pending`; `409 invite_not_pending` em aceito/revogado/expirado; `DELETE` continua idempotente (e continua marcando `revoked_at` mesmo em aceito? **recomendo recusar** revogar aceito com `409 invite_not_pending` — a UI não oferece `[Revogar]` em Aceito).
6. `accept`/`join` continuam como estão (token é a chave; o e-mail é só entrega — DI-03).
7. `requestId` no `POST` devolve o convite existente **sem** reenviar e-mail (`invites.route.js:53-78`).

## 7 · O que não é possível saber (e a UX aceita não saber)

- **Por que o convite não vale mais** (expirado × revogado × usado × inventado): `404 invite_invalid` é o mesmo por decisão de segurança (`ADR-0012:21`; `contrato-api.md:444`). A tela diz os três motivos e manda pedir novo convite pelo e-mail (DI-04).
- **Se o e-mail chegou** (entregue, spam, caixa cheia): sem rastreio/bounce; o GM percebe pelo status **Pendente** e pode reenviar.
- **Se quem entrou é o dono do endereço**: o token é a chave (DI-03).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Telas/estados, API proposta e cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> Texto exato de cada estado/erro citado aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md
 -> Critérios que cobram estes fluxos (IV-05, IV-12…IV-14, IV-17…IV-34)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> F-01/F-02/F-08 do login v2 (login, Google, convite) referenciados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0012-aceite-convite-conta-existente.md
 -> Regras de `/join`, `alreadyMember`, 404 único, convite sempre `player`
