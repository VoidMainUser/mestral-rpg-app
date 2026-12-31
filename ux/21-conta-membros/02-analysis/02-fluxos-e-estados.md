# 02 · Fluxos e estados — Sua conta · Membros · sessão expirada · OG

- **Card:** M1 · **Data:** 2026-12-30 · **Telas:** CM-01…CM-05, CM-OG (`01-onde-vive-ia-e-mapa-telas.md`).
- **Lê antes:** `01-onde-vive…` §2 (mapa) e §6 (API). Copy literal em `03-copy-pt-br.md`.
- **Convenção:** `[V]` lido; `[D]` decisão M1; `[NV]` não verificado. `{nome}`, `{mesa}`, `{e-mail}`, `{N}` são dados.

## 0 · Regras que valem para todos os fluxos

1. **Sessão é validada antes do handler** em toda rota (`ADR-0011:29`, `getSessionUser`): um `401 unauthorized` significa que **a ação não foi executada**. O `401 invalid_credentials` (login/troca de senha) é **erro de campo**, não sessão expirada — essas chamadas usam `noAuthRedirect` (`Publicas.jsx:174`, `:105`).
2. **401 → `/entrar?motivo=sessao&voltar=<path+query>`** via `history.replaceState` + navegação (sem push); `voltar` só interno (`/…`, nunca `//`, nunca esquema), comprimento ≤ 512; rotas de auth (`/entrar`, `/criar-conta`, `/esqueci-senha`, `/redefinir-senha`, `/confirmar-email`, `/conta/excluida`) e `/` viram `/campanhas`. `motivo`/`perdidos` saem da URL após anunciar; `voltar` fica até o login.
3. **Só HTTP 401 `unauthorized` e WS `4401`** disparam o fluxo de sessão. **Não** disparam: rede/offline (`fetch` recusa), `5xx`/`503`, `403`, `404`, `429`, `401 invalid_credentials`.
4. **Nada de modal:** toda confirmação é **inline** no lugar da ação (`role="group"`, `aria-labelledby` apontando o título da confirmação, **foco inicial em [Cancelar]**, `Esc` cancela e devolve o foco ao gatilho; ordem de Tab = ordem visual declarada em `04 §3`, com [Cancelar] antes da ação). Botão destrutivo ≥ 48; demais ≥ 44; busy com texto («Removendo…», «Transferindo…», «Saindo…», «Salvando…») + `aria-busy` + `disabled`.
5. **Offline = leitura do que está no aparelho; escrita precisa de conexão** (`CampanhaContext`; `03:626`). Nenhuma das ações de M1 entra em fila/outbox (como convites — G1).
6. **Papel é da campanha** (`03:357`, `LA-26`): `/conta` nunca rotula a pessoa como «mestre»/«jogador»; em Membros o papel é o **daquela** mesa.
7. **Nenhum texto de erro tem código** (`401`, `409`, `token`, `userId`, `gm_must_transfer`… — lista em `03 §6`).

## 1 · Fluxos

### F-01 · Abrir Sua conta (CM-01) — por `/campanhas` ou por Ajuda
- **Ator:** qualquer conta logada. **Objetivo:** ver identidade, e-mail, forma de entrar, trocar/definir senha, sair, e a porta de exclusão.
- **Entrada:** `/campanhas` → cartão da conta → **[Sua conta]** (antes de [Sair]); de dentro de uma mesa: `Ajuda` (`?` do cabeçalho) → bloco «Conta» → **[Sua conta]** (2 toques do hub; 3 de dentro da mesa).
- **Passos:** abre `/conta` (fora do shell; marca Mestral → `/campanhas`; botão de tema; skip-link) → `h1` «Sua conta» recebe o foco → **`GET /api/auth/me`** responde `hasPassword`/`hasGoogle` → cartões: identidade (avatar inicial + nome) · **Seu e-mail** (somente leitura) · **Como você entra** · **Senha** ([Trocar senha] ou [Definir senha]) · **Sair** · bloco final **Excluir minha conta** → [← Minhas campanhas] e links legais.
- **Carregando:** esqueleto do cartão + `aria-busy="true"` + `role="status"` «Carregando sua conta».
- **Erros:** `5xx`/rede → alerta «Não consegui abrir sua conta» + «Tente de novo em instantes.» + **[Tentar de novo]**; offline → «Abrir sua conta precisa de conexão.» + **[Tentar de novo]**; `429` → «Muitas tentativas. Aguarde {N} s e tente de novo.» (botão reabilita ao zerar); `401` → `/entrar?motivo=sessao&voltar=%2Fconta` (F-11). Sem sessão (link direto) → `/entrar?voltar=%2Fconta` (sem `motivo`) pelo router.
- **Regras:** e-mail é `<p>`/texto, **nunca** `<input>`; nenhum botão «Trocar e-mail»; método de login só aparece com `/me` respondido (em erro, **não** inventa «senha» nem «Google»). [Excluir minha conta] é o último bloco, nunca o primário, nunca o foco inicial.
- **Saídas:** [Trocar senha] → F-02; [Definir senha] → F-03; [Sair] → F-04; [Excluir minha conta] → F-05; [← Minhas campanhas] → `/campanhas`; links → `/privacidade`, `/termos`.

### F-02 · Trocar senha (conta com senha) — CM-01 → AV-10 → volta
- **Passos:** CM-01 bloco «Senha»: «Você entra com e-mail e senha.» (ou «…e com o Google.») → **[Trocar senha]** (secundário 48) → `/trocar-senha` (AV-10, inalterado: Senha atual + Nova senha + [Mostrar] + [Trocar senha]) → sucesso: «Senha alterada. As outras sessões desta conta foram encerradas.» → `/campanhas`.
- **Não muda:** erros inline (senha atual incorreta; nova <10), `429`, offline, `401 invalid_credentials` sem derrubar a sessão. Voltar a `/conta` usa o mesmo caminho de F-01 (o `/conta` não guarda «de onde vim» — o padrão é `/campanhas`; `DM` não aberta).
- **Ajuda → Conta:** o botão [Trocar senha] da Ajuda passa a apontar para **`/trocar-senha`** (hoje `/redefinir-senha` — `Ajuda.jsx:111`). `[D]`

### F-03 · Definir senha (conta só-Google) — CM-01 → CM-02 → CM-01
- **Pré-condição:** `/me` respondeu `hasPassword:false, hasGoogle:true` **e** U4 entregou `POST /api/auth/set-password` (DM-03). Sem isso, **[Definir senha] não existe** em lugar nenhum (MC-09).
- **Passos:** CM-01 bloco «Senha»: «Sua conta entra pelo Google e ainda não tem senha. Você pode criar uma para entrar também com e-mail e senha.» → **[Definir senha]** → `/conta/definir-senha` (CM-02: `h1` «Definir senha»; kicker «Sua conta · {nome}»; 1 campo **Nova senha** (`autocomplete="new-password"`, `minlength=10`, `maxlength=200`, [Mostrar], dica «Pelo menos 10 caracteres. Pode ser uma frase.»; **sem** senha atual) → **[Salvar senha]** → «Salvando…» → `200 { user }` + cookie novo → volta a `/conta` (replace) com aviso `role="status"` «Senha criada. Agora você também entra com e-mail e senha.» → CM-01 agora mostra «Você entra com e-mail e senha e com o Google.» e o botão vira [Trocar senha].
- **Estados/erros:** vazio → inline «Digite uma senha.»; <10 → inline «A senha precisa de pelo menos 10 caracteres.»; `409 password_set` **ou** conta que já tem senha ao abrir → estado «Esta conta já tem senha.» («Para trocar, use «Trocar senha».») + **[Ir para Trocar senha]** → `/trocar-senha`, **sem campos**; `401` → `/entrar?motivo=sessao&voltar=%2Fconta%2Fdefinir-senha`; `429` → «Muitas tentativas. Aguarde {N} s e tente de novo.» (campo preservado); `5xx`/rede → «Não consegui salvar a senha agora. Nada mudou. Tente de novo.» (campo preservado); offline → «Definir senha precisa de conexão.»; sem sessão → `/entrar?voltar=%2Fconta%2Fdefinir-senha` (o retorno após o login mostra o estado certo).
- **Segurança (U4):** a prova é a **sessão** (não há senha atual); `Origin` obrigatório; família sensível (120/min por usuário); revoga as **outras** sessões e emite cookie novo; só permitido quando `hasPassword=false`. O Google **continua** funcionando.

### F-04 · Sair da conta — CM-01 (também `/campanhas`, Ajuda) → `/entrar?motivo=saiu`
- **Sem fila (`contarFila === 0`):** toca **[Sair]** → `POST /api/auth/logout` (204, idempotente) → limpa cache local, snapshot de sessão, fila, ajuda local e caches do SW (`AuthContext.limparLocal`) → `/entrar?motivo=saiu` («Você saiu. Até a próxima noite de jogo.»).
- **Com fila (`N ≥ 1`):** confirmação inline no bloco «Sair» (`role="group"` «Confirmar saída»): «Você tem {N} itens ainda não enviados. Eles serão perdidos ao sair.» + **[Sair mesmo assim]** (destrutivo contorno 48) + **[Cancelar]** (44, **foco inicial**); `Esc` cancela e devolve o foco a [Sair]; confirmar limpa a fila e sai; cancelar **não** limpa nem sai.
- **Erros (rede/`5xx`) — NÃO sai localmente (REV6-02, `[V]`):** o cookie `mestral_sid` é opaco e dura 30 dias (`ADR-0011:11,19`); só o `POST /api/auth/logout` **entregue ao servidor** o revoga. Limpar o aparelho sem o POST deixaria o cookie válido e a sessão «ressuscitaria» no próximo boot com rede (`/auth/me` → 200; `AuthContext.jsx:127-134` hoje engole a falha e limpa). Com o erro, o bloco «Sair» mostra alerta `role="alert"`: «Não foi possível sair agora. Nada mudou. Tente de novo.» + **[Tentar de novo]** (48); `user`, cache, snapshot e fila ficam **intactos** (nada é limpo) e a leitura offline segue; quando a rede volta e o POST responde `204`, segue o caminho do sucesso. Vale também depois de [Sair mesmo assim] (com fila): em falha, a confirmação fica aberta com o alerta e a fila **não** é apagada. `429` → «Muitas tentativas. Aguarde {N} s e tente de novo.» (reabilita ao zerar). `401` no logout não dispara o fluxo de sessão (`noAuthRedirect`).
- **Diferença:** F-04 é **sair da conta** (global, `POST /api/auth/logout`); F-10 é **sair de uma campanha** (por mesa, `DELETE …/memberships/me`). Nunca confundir os dois textos.

### F-05 · Excluir minha conta (porta para E1) — sem mudança
- CM-01 → bloco final → **[Excluir minha conta]** → `/conta/excluir` (SC-02) → `/conta/excluida` (SC-03). Todo o fluxo é o de `ux\15-auth-account-delete\` (`F-01…F-06`, `ED-01…ED-36`).
- **Relação com Membros:** se a pessoa é mestre em mesa com outros membros, SC-02 exige escolher quem passa a ser mestre (`transfers`); a regra é **a mesma** de F-07 (mesma semântica de `transfer-gm`, sem a opção «sair em seguida» — quem sai é a conta inteira). Depois de F-07/F-08/F-10, o impacto de SC-02 reflete o papel **atual**.

### F-06 · Mestre remove um jogador — CM-03 (inline) → lista atualizada
- **Entrada:** CM-03 (visão mestre), linha do **jogador** (nunca na própria linha do mestre — não existe [Remover] para si; servidor: `400`).
- **Passos:** toca **[Remover]** (destrutivo 48; nome acessível «Remover {nome} da mesa») → **na própria linha** abre a confirmação inline (`role="group"`):
  - Título: «Remover {nome} da mesa?»
  - Corpo: «{nome} perde o acesso a esta mesa agora.» + (se tem personagem) «O personagem {X} fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.» / (2) «Os personagens {X} e {Y} ficam na mesa: …» / (3+) «Os personagens {X}, {Y} e mais {k} ficam na mesa: …» + «As mensagens e rolagens que {nome} já mandou ficam no feed.» + «Para voltar, só com um convite novo.» (`k` = total − 2; nunca listar só dois nomes quando há mais)
  - Botões: **[Cancelar]** (44, foco inicial) e **[Remover da mesa]** (destrutivo 48). `Esc` cancela e devolve o foco a [Remover].
- **Envio:** `DELETE /api/campaigns/:campaignId/members/:userId` → «Removendo…» → `204`.
- **Sucesso:** a linha some; `role="status"` «{nome} não está mais na mesa.» (sem personagem) · com 1: «{nome} não está mais na mesa. O personagem fica na mesa.» · com 2+: «{nome} não está mais na mesa. Os personagens ficam na mesa.» (sem pronome «dele» nem marca de gênero; o status não lista nomes para não omitir quem tem 3+); foco vai para o `h1` «Membros»; a lista (e o contexto da campanha) é relida.
- **Efeitos:** a pessoa perde o acesso imediatamente (próxima requisição de rota da campanha → `404 campaign_not_found`; o WS corta a entrega na próxima publicação — `ADR-0011:29`); personagens ficam (visíveis, editáveis só pelo mestre); mensagens/rolagens já no feed ficam; o **mesmo** usuário só volta com **convite novo** (`Campanha → Convites`, F de G1); se voltar com a mesma conta, os personagens dele voltam a ser editáveis (dono por `user_id`).
- **Erros (a linha fica intacta; alerta dentro da confirmação, `role="alert"`):** `404 not_found` → «Essa pessoa já não está na mesa. A lista foi atualizada.» (relê a lista e fecha a confirmação); `403 forbidden` → «Só o mestre da mesa faz isso.» (relê a campanha); `429` → «Muitas tentativas. Aguarde {N} s e tente de novo.» (botão reabilita ao zerar); offline → «Remover precisa de conexão. Nada mudou.»; `5xx`/rede → «Não consegui remover {nome} agora. Nada mudou. Tente de novo.».
- **Concorrência:** se o alvo já saiu/foi removido, `404`; o mestre relê a lista (estado autoritativo do servidor).

### F-07 · Mestre transfere o papel de mestre (sem sair) — CM-03 → CM-04
- **Entrada:** CM-03, linha de um **jogador** → **[Transferir mestre]** (secundário 44/48; nome acessível «Transferir mestre para {nome}»).
- **Passos:** abre painel inline na linha (`role="group"`):
  - Título: «Transferir mestre para {nome}?»
  - Corpo: «{nome} passa a ser o mestre desta mesa e ganha as ações de mestre: convidar, remover e ajustes.» + «Você passa a ser jogador e continua na mesa. Seus personagens continuam seus.»
  - Caixa de seleção: **«Sair da mesa depois de transferir»** (`checkbox`; desmarcada; ajuda «Seus personagens e as suas mensagens ficam na mesa.»).
  - Botões: **[Cancelar]** (44, foco inicial) e **[Transferir mestre]** (primário 48). `Esc` cancela e devolve o foco a [Transferir mestre].
- **Envio:** `POST /api/campaigns/:campaignId/transfer-gm` `{ toUserId, leave: false }` → «Transferindo…» → `200 { campaign, members, left:false }`.
- **Sucesso:** a tela **relê** a campanha (`GET /api/campaigns`, `GET /api/campaigns/:id`); a linha do alvo vira «Mestre» (Selo), a sua vira «Jogador (você)»; as **sub-abas** (Convites/Ajustes) e o [Ir para Convites] somem, a tela passa a ser **CM-04** (visão jogador) na mesma URL `/c/:id/campanha`; `role="status"` «Agora {nome} é o mestre desta mesa. Você passou a jogador.»; foco no `h1` «Membros».
- **Efeitos:** nova `gm` = {nome}; você = `player` da mesa (continua membro, mantém personagens/fichas; o novo mestre passa a poder editá-las); o novo mestre vê as ações de mestre ao reabrir a campanha ou quando o foco/visibilidade volta (sem push); nenhum evento no feed.
- **Erros:** `404 not_found` (alvo não é mais membro/jogador) → «Essa pessoa já não está na mesa. A lista foi atualizada.» + relê a lista; `403 forbidden` (você já não é GM) → «Você não é mais o mestre desta mesa.» + relê a campanha (a tela já abre como CM-04 se você virou jogador, ou `/campanhas` se não é mais membro); `429`; offline → «Transferir precisa de conexão. Nada mudou.»; `5xx`/rede → «Não consegui transferir agora. Nada mudou. Tente de novo.». **Timeout/retry:** reler `GET /api/campaigns` antes de repetir: se você não é mais `gm` da mesa, a transferência **já aconteceu** (não repetir); se a mesa sumiu de `campaigns`, você saiu (F-08).

### F-08 · Mestre transfere e sai em seguida — CM-03 → `/campanhas`
- **Passos:** igual a F-07 com a caixa **«Sair da mesa depois de transferir»** marcada → corpo `{ toUserId, leave: true }` → `200 { left:true }`.
- **Efeitos (mesma transação):** o alvo vira `gm`; a membership do antigo mestre é apagada (ele não é mais membro); personagens/fichas e mensagens/rolagens dele **ficam** na mesa (mesma regra de F-06/F-10); nunca fica mesa sem mestre.
- **Sucesso:** `auth.carregarCampanhas()` → `/campanhas` (replace) → `role="status"`/toast «Você transferiu a mesa para {nome} e saiu.»; a mesa some da sua lista; as **outras** mesas ficam.
- **Erros:** iguais a F-07; se a transferência falhou, **nada mudou** (não sai); se o retry cai em `403`/`404` e `GET /api/campaigns` já não lista a mesa → a operação já tinha concluído → ir a `/campanhas`.

### F-09 · Mestre não pode sair — CM-03 (sem botão [Sair])
- **Regra:** a tela **não oferece** [Sair] ao mestre; o servidor responde `409 gm_must_transfer` em `DELETE …/memberships/me` para qualquer `gm` (defesa em profundidade).
- **Mestre com ≥ 1 jogador:** bloco «Sair da mesa» (depois da lista, sem botão): «Você é o mestre desta mesa. Para sair, primeiro transfira o papel de mestre — toque em «Transferir mestre» ao lado do nome de quem fica no seu lugar.» → a ação é F-07/F-08 (transferir, com a caixa «sair depois»).
- **Mestre único (só você, 0 jogadores):** bloco «Sair da mesa»: «Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de mestre — precisa de outra pessoa na mesa — ou exclua a campanha.» + **[Abrir Ajustes]** (secundário 48) → `/c/:id/campanha/ajustes` (onde vive «Excluir campanha» com a confirmação forte de sempre — **já existe**; não há proposta).
- **Por que não há «Excluir campanha» aqui:** uma só ação destrutiva de campanha, num só lugar (Ajustes) — evita dois caminhos com confirmações diferentes. `[D]`
- **Outras saídas do bloco:** `[Ir para Convites]` (convidar alguém — o vazio de 0 jogadores, MC-35) e, no estado de mestre único, a própria lista vazia com o cartão «Convide seus jogadores para a mesa».

### F-10 · Jogador sai da campanha — CM-04 (inline) → `/campanhas`
- **Entrada:** CM-04 (`Campanha → Membros` na visão do jogador: lista somente leitura + bloco final **«Sair da campanha»**).
- **Passos:** toca **[Sair da campanha]** (destrutivo contorno 48; nunca primário; último bloco) → confirmação inline no próprio bloco (`role="group"` «Confirmar saída»):
  - Título: «Sair de «{mesa}»?»
  - Corpo: «Você perde o acesso agora.» + (se tem personagem) «Seu personagem {X} fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.» / (2) «Seus personagens {X} e {Y} ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.» / (3+) «Seus personagens {X}, {Y} e mais {k} ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.» + «As mensagens e rolagens que você já mandou ficam no feed.» + «Para voltar, precisa de um convite novo — se voltar com a mesma conta, seus personagens voltam a ser seus.» (`k` = total − 2)
  - Botões: **[Cancelar]** (44, **foco inicial**) e **[Sair da campanha]** (destrutivo 48). `Esc` cancela e devolve o foco a [Sair da campanha].
  - Nota fixa sob o bloco: «Você continua com a sua conta — isto só sai desta mesa.»
- **Envio:** `DELETE /api/campaigns/:campaignId/memberships/me` → «Saindo…» → `204`.
- **Sucesso:** `auth.carregarCampanhas()` → `/campanhas` (replace) → `role="status"` «Você saiu de «{mesa}»»; a mesa some da lista; a **conta continua** e as outras mesas ficam; personagens ficam (dono intacto); mensagens/rolagens do feed ficam.
- **Erros:** `409 gm_must_transfer` (virou mestre nesse meio-tempo) → «Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.» + relê a campanha (a tela passa a CM-03); `404 campaign_not_found` (já não é membro) → `/campanhas` com aviso «Você já não está nesta mesa.»; `429`; offline → «Sair precisa de conexão. Nada mudou.»; `5xx`/rede → «Não consegui sair agora. Nada mudou. Tente de novo.».
- **Se o mestre remover o jogador enquanto ele está na tela:** a próxima requisição devolve `404 campaign_not_found`; o router manda a `/campanhas` com «Campanha não encontrada. Ela pode ter sido excluída, ou você não é membro.» (já existente, `router.js:106-108`).
- **Campanha arquivada (DM-07, condicional):** o dono decide entre (a) **mesma regra da mesa ativa** — sair (jogador), remover (F-06), transferir com/sem sair (F-07/F-08) e sair (F-10) seguem exatamente as mesmas regras, com o selo «Arquivada» na meta/linha e no topo de cada confirmação (recomendado: arquivar é cadastro de mesa, não sessão ao vivo) — ou (b) **congelar**: as ações de membros ficam `disabled` e o servidor responde `409` com copy própria; em nenhum ramo o U4/U5 adivinha (MC-58).
- **Contraste com E1 (texto no bloco):** sair **não** apaga a conta; excluir a conta apaga falas e personagens (`ux\15\02 §1`). O bloco diz «Você continua com a sua conta — isto só sai desta mesa.».

### F-11 · Sessão expirada (401 HTTP ou 4401 WS) → CM-05 → volta
- **Gatilhos:** qualquer `fetch` em `/api/*` que receba `401` com `error:"unauthorized"` (exceto chamadas com `noAuthRedirect`: `/auth/status`, `/auth/me` do boot, `/auth/login`, `/auth/logout`, `/auth/change-password`, `/invites/:token/join`? — **sim**, `join` sem sessão é 401 e precisa virar sessão expirada se havia usuário logado: **não** usar `noAuthRedirect` no `/join`) **ou** o WS fechar com código `4401` (`ws.js:64`).
- **Passos:** `api.js` dispara `mestral:nao-autorizado` → `AuthContext.on401` lê o `user` atual; se não há usuário, ignora → conta itens da fila (`contarFila(lerFila(uid))`) → `limparLocal(uid)` (cache, snapshot, fila, ajuda, caches do SW) → `setEstado({ user:null, campanhas:[] })` → **sem toast** → `history.replaceState` para `/entrar?motivo=sessao&voltar=<codificado(path+search)>[&perdidos=N]` → navega (replace). A tela `/entrar` (AV-01) mostra o aviso **`role="status"`** logo abaixo do `h1`:
  - «Sua sessão expirou.» · «Entre de novo para continuar.»
  - se `voltar`: + «Depois de entrar, você volta para onde estava.»
  - se `perdidos=N≥1`: + «Você tinha {N} itens ainda não enviados — eles não foram entregues.» (singular: «Você tinha 1 item ainda não enviado — ele não foi entregue.»)
- **Foco:** o `h1` «Entrar na mesa» recebe o foco (`tabindex=-1`), **não** o campo de e-mail (AX-04). Após anunciar, `motivo` e `perdidos` saem da URL (replaceState); `voltar` fica até o login.
- **Login e volta:** `POST /api/auth/login` (ou Google com `voltar` no `state`) → `auth.entrar(user)` → `navegar(voltar || '/campanhas')`. `voltar` é o caminho+query exato de onde o 401 aconteceu (ex.: `/c/123/mesa`, `/conta`, `/conta/excluir`, `/convite/abc`). Depois de logar: se `voltar` aponta para mesa que já não existe/não é mais membro → router manda `/campanhas` com «Campanha não encontrada».
- **Regras do `voltar`:** só `/…`; `//` e qualquer esquema descartados; rotas de auth e `/` → `/campanhas`; limite 512; decodificar uma vez. A **mesma** sanitização vale no **callback do servidor** do login Google (o `voltar` viaja no `state`; o 302 de saída já aplica a regra — `13\02:41-42`, AX-20/AX-32): não só o cliente de senha; MC-40 e MC-57. `motivo=sessao` com usuário **já logado**: `/entrar` redireciona para `voltar || /campanhas` (U1 §2.3) — sem loop.
- **F5 depois do aviso:** sem `motivo` na URL, a tela é só o login (o aviso não se repete); `voltar` continua aplicado ao login.
- **Outra aba/aparelho:** na próxima requisição/evento, cada contexto faz o mesmo; a aba que estava na Mesa perde a entrega (WS 4401) e cai em `/entrar?motivo=sessao&voltar=<aquela rota>`; **não** aparece «conta excluída» (E1 §4: não vaza para quem pegou o aparelho emprestado).
- **Um 401 de escrita:** a ação **não rodou** (sessão validada antes do handler) → o handler da ação **ignora o 401** (não mostra alerta genérico «Não foi possível») porque o redirect de sessão prevalece; ao voltar logado, o usuário pode repetir a ação; criações com `requestId` continuam idempotentes.
- **Boot:** `AuthContext.iniciar` usa `noAuthRedirect` → `401` em `/me` significa «sem sessão» (silencioso): em `/` o app mostra a **landing** (H1); numa rota autenticada digitada, o router manda `/entrar?voltar=…` **sem** `motivo` (não houve sessão a expirar nesta visita).

### F-12 · O que **não** é sessão expirada (fronteira explícita)

| Situação | O que o usuário vê | O que NÃO acontece | Saída |
|---|---|---|---|
| **Sem rede / `fetch` rejeitado** (celular no elevador, avião) | o estado **offline** de cada tela (`02 §2`); em `/entrar`: «Entrar precisa de conexão.»; na Mesa: banner «Sem conexão…» e leitura do cache | `401`, redirect para `/entrar?motivo=sessao`, logout, limpeza de cache/fila | [Tentar de novo] quando a rede volta; escrita reabilitada |
| **`5xx`/`503`** | alerta da própria ação: «Não consegui … agora. Nada mudou. Tente de novo.» | sessão expirada, logout | [Tentar de novo] |
| **`403 forbidden`** (papel, Origin) | «Só o mestre da mesa faz isso.» / «Você não tem permissão para isso.» | sessão expirada | voltar/relê a tela |
| **`404 campaign_not_found`** | «Campanha não encontrada…» → `/campanhas` | sessão expirada | `/campanhas` |
| **`429 too_many_requests`** | «Muitas tentativas. Aguarde {N} s e tente de novo.» + botão desabilitado por N s | sessão expirada | espera e tenta de novo |
| **`401 invalid_credentials`** em `/entrar` (senha errada) ou em `/trocar-senha` (senha atual errada) | «E-mail ou senha não conferem. Confira e tente de novo.» (AV-01) / «Senha atual incorreta.» inline (AV-10) | sessão expirada; logout | corrigir o campo |
| **`404 not_found`** em remover/transferir (alvo sumiu) | «Essa pessoa já não está na mesa. A lista foi atualizada.» | sessão expirada | lista relida |
| **`409 gm_must_transfer`** | «Agora você é o mestre desta mesa…» | sessão expirada | transfere mestre (F-07) |
| **`409 password_set`** | «Esta conta já tem senha.» + [Ir para Trocar senha] | erro genérico | `/trocar-senha` |

## 2 · Matriz de estados por tela

| Tela | Vazio | Carregando | Erro de carga | Offline | `429` | `401` |
|---|---|---|---|---|---|---|
| **CM-01** `/conta` | n/a (conta sempre tem identidade); conta sem senha ⇒ bloco «Senha» mostra [Definir senha] (ou só o texto, sem a rota) | esqueleto + `aria-busy` + «Carregando sua conta» | alerta «Não consegui abrir sua conta» + «Tente de novo em instantes.» + [Tentar de novo] | «Abrir sua conta precisa de conexão.» + [Tentar de novo] | «Muitas tentativas. Aguarde {N} s e tente de novo.» | → F-11 com `voltar=/conta` |
| **CM-02** `/conta/definir-senha` | conta já com senha → estado «Esta conta já tem senha.» + [Ir para Trocar senha], **sem campos** | esqueleto curto enquanto `/me` responde | idem CM-01 («Não consegui abrir sua conta») | «Definir senha precisa de conexão.» | «Muitas tentativas. Aguarde {N} s e tente de novo.» (campo preservado) | → F-11 com `voltar=/conta/definir-senha` |
| **CM-03** Membros (mestre) | 0 jogadores: «Convide seus jogadores para a mesa» + «O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.» + [Ir para Convites] | esqueleto 5 linhas «Carregando os membros» | «Não consegui carregar os membros.» + «Tente de novo em instantes.» + [Tentar de novo] | última lista guardada + «Sem conexão: esta é a última lista guardada no aparelho. Remover, transferir e sair precisam de conexão.» — ações `disabled` | «Muitas tentativas. Aguarde {N} s e tente de novo.» | → F-11 com `voltar=/c/:id/campanha` |
| **CM-04** Membros (jogador) | n/a (você sempre está); 0 outros além de você e do mestre é normal | idem CM-03 | idem CM-03 | idem CM-03 (só [Sair da campanha] desabilitado) | idem CM-03 (`409 gm_must_transfer` tratado em F-10) | idem CM-03 |
| **CM-05** `/entrar?motivo=sessao` | sem `voltar`/`perdidos`: só o aviso; `voltar` inválido ⇒ é descartado (e não aparece a linha «volta para onde estava») | U1/AV-01 (esqueleto do cartão enquanto `status`/`me` respondem) | `5xx` no login → alerta AV-01; rede → «Entrar precisa de conexão.» | «Entrar precisa de conexão.» (campos preservados) — **nunca** «sua sessão expirou» | «Muitas tentativas. Aguarde {N} s e tente de novo.» (AV-01) | `401 invalid_credentials` do login é erro de campo (F-12) |
| **CM-OG** | n/a | n/a | imagem 404 ⇒ o crawler mostra só título + descrição (fallback textual); nunca um `og:image` apontando para arquivo inexistente | n/a | n/a | público, sem cookie |

Comportamento padrão dos botões: busy com texto («Removendo…», «Transferindo…», «Saindo…», «Salvando…», «Entrando…») + `disabled` + `aria-busy`; tudo o que é campo preserva o valor em erro (exceto senha, que é limpa para redigitar).

## 3 · Matriz de consequências (remover / sair / transferir / excluir conta)

| Ação | Conta | Membership | Personagens (fichas) | Mensagens/rolagens/sussurros | Notas/sessões/handouts/convites | Campanha | Sessão do usuário |
|---|---|---|---|---|---|---|---|
| **GM remove jogador** (`DELETE …/members/:userId`, existe) | intacta | removida (o usuário deixa de ser membro) | **ficam** (dono = `user_id`; visíveis; mestre pode apagar) | **ficam** no feed | intactos | continua | sessão válida, mas sem acesso a esta mesa |
| **Jogador sai** (`DELETE …/memberships/me`, nova) | intacta | apagada (a própria) | **ficam** (mesma regra) | **ficam** no feed | intactos | continua | sessão válida; outras mesas intactas |
| **GM transfere** (`POST …/transfer-gm {toUserId}`, nova) | intacta | alvo vira `gm`; você vira `player` | **ficam** com os donos; o novo mestre pode editá-los | **ficam** | intactos | continua com novo mestre | sessão válida; você perde as ações de mestre |
| **GM transfere e sai** (`leave:true`) | intacta | alvo vira `gm`; a sua é apagada | **ficam** | **ficam** | intactos | continua com novo mestre | sessão válida; você não vê mais a mesa |
| **Excluir campanha** (Ajustes, existe) | intacta | todas apagadas | apagados (cascata) | apagados | apagados | **apagada** (cascata; retratos removidos após commit) | sessão válida |
| **Excluir a própria conta** (E1, existe na spec) | **apagada** | todas apagadas | apagados | apagadas nas mesas em que é jogador | apagados (convites/biblioteca) | jogador ⇒ continua; mestre com outros ⇒ continua com `transfers`; mestre único ⇒ apagada | sessões revogadas (todos os aparelhos), WS 4401 |

**Personagem órfão [D]:** fica como está (dono = `owner_user_id` que não é mais membro). Quem vê a ficha: os membros da campanha (rota `GET /api/characters/:id/sheet` exige membership — `contrato-api.md:94`). Quem edita: `canManageCharacter` = dono **ou** GM → só o GM da mesa. Apagar: dono ou GM → só o GM. Se o mesmo usuário voltar com a mesma conta via convite novo, volta a ser dono. **Não** se transfere dono de ficha para outro membro (proposta futura).

## 4 · Regras do servidor que as telas pressupõem (resumo; detalhe em `01 §6`)

1. `transfer-gm`: alvo **tem** de ser `player` da mesma mesa; chamador **tem** de ser `gm`; transação imediata; nunca deixa mesa sem `gm`; `leave` apaga a membership do antigo mestre na mesma transação; sem evento; `200 { campaign, members, left }`; erros `400`/`403`/`404`/`429`.
2. `memberships/me`: só `player` → `204`; `gm` → `409 { error: 'gm_must_transfer' }`; não-membro → `404 campaign_not_found`; sem evento.
3. `members/:userId` (existe): não remove a si mesmo (`400`); alvo inexistente `404 not_found`; mantém o comportamento de hoje.
4. `set-password` (condicional): só com `hasPassword=false`; `409 password_set`; revoga as outras sessões; cookie novo; `Origin` + rate limit sensível.
5. `/me`: `hasPassword`, `hasGoogle` **aditivos**; sem `role` na conta (`LA-26`).
6. `logout`: `204` idempotente mesmo sem sessão.

## 5 · O que "fica" para quem foi removido ou saiu (textos que a tela deve dizer)

- **Sempre:** «{nome} perde o acesso a esta mesa agora.» · «As mensagens e rolagens que {nome} já mandou ficam no feed.» · «Para voltar, só com um convite novo.»
- **Se tem personagem:** (1) «O personagem {X} fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.» · (2) «Os personagens {X} e {Y} ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.» · (3+) «Os personagens {X}, {Y} e mais {k} ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.» (mestre; `k` = total − 2) / jogador: (1) «Seu personagem {X} fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.» · (2) «Seus personagens {X} e {Y} ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.» · (3+) «Seus personagens {X}, {Y} e mais {k} ficam na mesa — …».
- **Se volta:** «Se voltar com um convite novo, usando a mesma conta, seus personagens voltam a ser seus.»
- **Nunca prometer:** que os personagens são apagados, que as mensagens somem, que a pessoa «é expulsa do Mestral», que a conta é afetada. **Nada** de «banir», «bloquear», «apagar usuário».

## 6 · Sessão expirada — regras finas (o que os testes vão cobrar)

1. **Fonte da verdade:** o `401` do `fetch` (HTTP) e o `4401` do WS. O evento global (`mestral:nao-autorizado`) é disparado uma vez por resposta 401; o handler **não** reage se `user` já é `null` (evita loop) e **não** reage quando a própria tela é `/entrar` (o login usa `noAuthRedirect`).
2. **Sem duplicidade:** nenhum toast «Sua sessão expirou.» além do aviso da tela (hoje há os dois — `AuthContext.jsx:111` + `Publicas.jsx:96`). O aviso é `role="status"` (não `alert`); o texto é o literal de U1.
3. **`voltar`:** montado com `pathname + search` **da tela onde o 401 chegou**; codificado em `encodeURIComponent`; validado no `/entrar` (interno, ≤ 512, não-auth, não `/`); após o login, `navigate(voltar || '/campanhas')`. Se o 401 veio de um `GET` de `/conta` ou `/conta/excluir`, o retorno é a própria tela.
4. **`perdidos`:** inteiro 1–99; só aparece se a fila tinha itens **antes** de `limparLocal`; sem `perdidos`, nenhuma linha extra; valor inválido é ignorado.
5. **Limpeza:** `limparLocal` apaga cache de leitura, snapshot de sessão (`mestral.sessao.v1`), fila (`outbox`), ajuda local e caches do SW — o mesmo do logout (`AuthContext.jsx:23-31`). O que estava na tela (rascunho do compositor, formulário) **não** é preservado — é o custo de a sessão ter expirado; o aviso de `perdidos` cobre só o que estava na fila.
6. **`motivo` na URL:** mostrado uma vez e removido (`replaceState`); F5 não repete. `erro=google_*` (U1) tem precedência se ambos vierem; `motivo` é descartado nesse caso.
7. **O que NÃO pode aparecer:** «Não foi possível [ação]» em decorrência do 401 (o alerta da ação não roda), «sessão inválida», «401», «unauthorized», «token», «expirado» fora do texto «Sua sessão expirou.». Nada de «conta excluída».
8. **Mapa de origem → destino:** `/c/:id/mesa` → `voltar=/c/:id/mesa`; `/conta` → `/conta`; `/conta/excluir` → `/conta/excluir`; `/c/:id/campanha` → `/c/:id/campanha`; `/convite/<token>` com Prévia logada (botão «Entrar nesta mesa» → `/join` 401) → `/entrar?motivo=sessao&voltar=%2Fconvite%2F<token>` (igual a G1 IV-24); `/` (boot) → landing silenciosa, **sem** `motivo`.

## 7 · meta/OG — regras de distribuição e do HTML

1. **Onde vive:** `<head>` de `app\web\index.html` — **HTML servido** (o servidor devolve o mesmo `index.html` em `/`, `/entrar`… em SPA fallback). Crawlers de WhatsApp, Facebook, Discord, Telegram e X **não executam JS**: tags injetadas por React não valem para compartilhamento. `[D]`
2. **Literais:** em `03-copy-pt-br.md §8` (idênticos aos de H1 `03 §1.1`: `title`, `description`; + `canonical`, OG e Twitter completos).
3. **No `/` funcionando:** o `title` do documento é o mesmo do `<title>` estático (H1 LA-01); rotas internas continuam mudando `document.title` (`App.jsx:154-162`) e isso **não** afeta o crawler (que lê o HTML servido em `/`). Nenhuma tag OG é alterada em runtime.
4. **Imagem:** `/og/mestral-rpg-1200x630.png` — 1200×630, PNG opaco (sem transparência), sRGB, ≤ 300 KB; **conteúdo único:** símbolo `#i-dado` + wordmark «Mestral RPG»; fundo escuro «Vela e tinta» (imagem única, não tem tema claro); margem segura ≥ 64 px; tudo dentro dos 90% centrais; wordmark com altura de caixa ≥ 60 px no arquivo (≥ 15 px numa prévia de 300×157); contraste do texto ≥ 4,5:1 e do símbolo ≥ 3:1; **sem** captura de tela, mock, UI, tagline, CTA, URL, QR, preço, selo de terceiros. Composição/traço/tipografia = UI Designer (tokens «Vela e tinta»); aqui fica o contrato de conteúdo e legibilidade.
5. **Servidor:** `GET /og/mestral-rpg-1200x630.png` público (200, `image/png`, sem cookie/sessão); não é bloqueado pela CSP (`img-src 'self'` já cobre; `default-src 'self'`); **no** service worker do app (precache) é opcional; nunca por CDN externa. `og:image` com URL **absoluta** `https://mestral-rpg.com.br/og/…`; o alias `.fly.dev` não aparece.
6. **Relação com H1:** `LA-08` é **emendado**: `og:image` de marca **existe** (antes: «só se existir captura real da Mesa»); `og:title`/`og:description`/`og:url`/`og:type` iguais; `twitter:card` passa de `summary` para **`summary_large_image`**. `LA-10` **não muda**: a landing continua sem `<img>`/`<figure>` de prova; o cartão OG não é renderizado na página. `LA-16` (`theme-color`) não muda.
7. **Fallback:** se a imagem não carregar no crawler, ele mostra título + descrição (já no `<head>`); nunca deixar `og:image` apontando para URL que dê 404. A meta `og:image` só existe se o arquivo estiver publicado no mesmo deploy (critério MC-51/MC-52).
8. **O que NÃO entra no OG:** `og:video`, `og:audio`, `article:*`, `fb:app_id`, `twitter:site` (não há conta), `robots` novo (H1/REV3-09), imagem clara, imagem com texto longo, logo do Google/Wizards, marca d'água, UTM.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md
 -> Copy PT-BR final das telas, confirmações, erros, estados e meta/OG
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> MC-01…MC-58 testáveis (tela, método, esperado, prioridade)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> ADRs e critérios vigentes citados
