# 01 · Onde o convite mora, mapa de telas/estados (IV-01…IV-06 + IV-E1), deltas, API esperada e cortes

- **Card:** G1 · **Data:** 2026-12-30
- **Lê antes:** `ux\03-arquitetura-informacao.md` §3.6/§3.7/§8.1 (`03:312, 322, 327, 457-458, 518-519`), `ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md:76-86` (AV-09 e o fluxo mínimo do convite), `decisoes\ADR-0012:18-25`.
- **Convenção:** `→` navegação; `[ ]` ação/toque; `[V]` = fato lido (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão desta análise; `[NV]` = não verificado.

## 1 · O problema de lugar (em uma frase)

O convite **já mora no lugar certo**: `Campanha → Convites` (`/c/:id/campanha/convites`, sub-aba da **⚙ Campanha**, só mestre — `03:24, 203, 312`; `Campanha.jsx:117-235`). O que muda não é o lugar: é o **objeto**. Hoje o objeto é um **link com token** que o mestre copia e entrega por fora (`Campanha.jsx:178-190`); com o pedido do dono o objeto vira um **convite nominal para um e-mail**, cuja entrega é o próprio e-mail (Resend + domínio próprio — `docs\operacao\dominio.md:49`). Logo:

- **Não há rota nova** para o GM: a mesma `/c/:id/campanha/convites` troca o formulário «Gerar link de convite» por «Convidar por e-mail» e ganha a lista com e-mail/status/ações. 5 abas intactas, 3 sub-abas intactas (Membros · Convites · Ajustes).
- **O token deixa de existir na tela do GM**: ele só é gerado no servidor e vai no link do e-mail. Nada de «aparece uma só vez aqui — copie agora» (`Campanha.jsx:183`) nem de `Copiar link` (`:160-164`).
- **O lado jogador continua em `/convite/:token` e `/convite/:token/aceitar`** (fora do shell, público — `router.js:5-6, 61-62, 97`) — o que muda é que o link **chegou por e-mail** (a prévia ganha «Para: a•••@exemplo.com» e «quem convidou») e os estados de sessão/já-membro/conta diferente ganham texto próprio.

## 2 · Alternativas e a escolhida (lado GM)

| Opção | Caminho | Por que não / por que sim |
|---|---|---|
| A. Manter «Gerar link» e **acrescentar** «Convidar por e-mail» ao lado | duas ações primárias na mesma aba | **Não.** O dono disse «tudo por e-mail»: dois caminhos de convite = duas listas, dois status, dois vocabulários («link», «token», «e-mail»), e o de link continua produzindo o hábito de mandar por fora. |
| B. Convidar por e-mail em **Membros** (e não em Convites) | `Campanha → Membros` → [Convidar] | **Não.** A aba **Convites** existe desde a A3 (`03:312`) e já é o lugar do `status` do convite; Membros é a lista de quem **já está**. Pôr o formulário em Membros e a lista em Convites separa ação e consequência. *(Delta mínimo aceitável: o vazio de Membros e o cartão «Próximo passo» apontam para Convites — como já fazem hoje: `Campanha.jsx:71, 77`.)* |
| C. **Convites** com formulário «Convidar por e-mail» + estado «Convite enviado» + lista com status/ações | `/c/:id/campanha/convites` | **Escolhida.** Zero rota nova, zero aba nova, o mestre já sabe onde convidar; a lista é o histórico vivo (pendente/aceito/revogado/expirado); o estado de sucesso fica ao lado do formulário, depois de «Enviar», com [Enviar outro convite]. |
| D. «Copiar link» como **opção secundária** dentro do formulário | link para o GM mandar por WhatsApp | **Não (recomendado — DI-01).** Exigiria devolver o token em claro na criação (hoje só sai uma vez, `invites.route.js:53-99`), reintroduz o link encaminhável (perde a nominalidade) e reabre o «manda no grupo». A recuperação honesta para «não chegou / foi pro spam / e-mail errado» é **[Reenviar]**, **[Revogar]** e **[Convidar de novo]** — que já estão na linha. |
| E. Modal «Convidar» a partir do cabeçalho | — | **Não.** O cabeçalho já tem `?` e `⚙`, e o convite é uso raro (segundo nível — `03:80`). Modal em 360×800 com lista de status atrás é pior que a aba que já existe. |

**Decisão `[D]`:** a aba **Convites** ganha **dois blocos**: (1) cartão **Convidar por e-mail** (formulário) com o estado «Convite enviado» logo abaixo do botão; (2) seção **Convites desta mesa** (lista). O mesmo cartão serve para «Próximo passo» (passo 1 do cartão da Mesa leva à aba com o campo focado — delta em `03:380`).

## 3 · Caminho e toques

| Origem | Até o convite enviado | Toques |
|---|---|---|
| Dentro da mesa (mestre) | `⚙ Campanha` → **Convites** → digitar e-mail → **[Enviar convite]** | 2 + digitar |
| Cartão «Próximo passo» (mesa nova) | passo 1 «Convide seus jogadores» → **[Convidar jogadores]** → aba Convites (campo focado) → e-mail → **[Enviar convite]** | 2 + digitar |
| `Campanha → Membros` (vazio «só você») | **[Ir para Convites]** → e-mail → **[Enviar convite]** | 2 + digitar |
| Reenviar | linha pendente → **[Reenviar]** | 1 |
| Revogar | linha pendente → **[Revogar]** → **[Revogar convite]** (confirmação inline) | 2 |
| Convidar de novo (expirado/revogado) | linha → **[Convidar de novo]** → e-mail preenchido → **[Enviar convite]** | 2 |

**Inalcançável por engano:** não há botão destrutivo no topo; «Revogar» exige segundo toque na própria linha (foco vai para [Cancelar]); o formulário não envia com e-mail vazio/inválido; nada de atalho de teclado para destruir.

## 4 · Telas e estados (6 + 1 e-mail) e deltas

### 4.1 Telas/estados (lado GM = IV-01/IV-02; lado jogador = IV-03…IV-06; e-mail = IV-E1)

| ID | Rota / contexto | Acesso | Título (`<title>`) | O que resolve | Saídas |
|---|---|---|---|---|---|
| **IV-01** | `/c/:id/campanha/convites` — **Campanha → Convites** | GM (dentro do shell, sub-aba `Convites`) | «Convites · {mesa} · Mestral RPG» | Formulário **Convidar por e-mail** (E-mail do jogador; Nome ou apelido opcional; «Mais opções» → Validade 1/3/7 dias, padrão 7) + estado **«Convite enviado» uniforme** + lista de convites | [Enviar convite] → estado enviado + [Enviar outro convite] · [Mais opções] (validade) · lista (IV-02) · [Atualizar] |
| **IV-02** | Linha de convite (componente/estados da lista em IV-01) | GM | — | Linha com **e-mail**, nota, **selo de status** (Pendente · Aceito · Revogado · Expirado · legado «por link») e meta; ações **[Reenviar]** (com cooldown), **[Revogar]** (com **confirmação inline**), **[Convidar de novo]** | por status (§4.2) |
| **IV-03** | `/convite/:token` — **prévia, deslogado** | público (fora do shell) | «Convite · Mestral RPG» | «Você foi convidado para «X»»; cartão **Mesa · Papel: Jogador · Para: a•••@exemplo.com · Vale até dd/mm, hh:mm**; «Léo convidou você»; 0 campos | **[Aceitar convite]** → IV-04 · [Já tenho conta — entrar] → `/entrar?voltar=/convite/:token` |
| **IV-04** | `/convite/:token/aceitar` — **aceite** (AV-09) | público | «Entrar em «X» · Mestral RPG» | **[Continuar com o Google]** (1ª ação) + «ou crie sua conta com e-mail e senha» + Seu nome / E-mail / Senha ≥10 [Mostrar] + **[Aceitar convite e entrar]** | `201` → `/c/:id/mesa` (direto) · «Já tem conta? Entrar» → `/entrar?voltar=/convite/:token` · `409 email_taken` → cartão com [Entrar] (convite continua valendo) · ← [Voltar à prévia] |
| **IV-05** | `/convite/:token` — **com sessão** | público (com cookie) | «Convite · Mestral RPG» | Três variantes: **(a)** não membro → aviso «Você está conectado como {nome} ({e-mail})» + **[Entrar nesta mesa]** (`/join`) · **(b)** e-mail da sessão ≠ e-mail convidado → aviso «Este convite foi enviado para a•••@x. Você está conectado como b•••@y.» + **[Entrar nesta mesa]** + **[Sair e usar outra conta]** · **(c)** já membro → «Você já está nesta mesa» + **[Ir para a mesa]** | (a) `/join` → `/c/:id/mesa` · (b) idem ou logout → volta à prévia deslogada · (c) `/c/:id/mesa` sem consumir |
| **IV-06** | `/convite/:token` — **não vale mais** (e **/convite** sem token → variante «link incompleto») | público | «Convite · Mestral RPG» | «Este convite não vale mais» + motivos (expirou / foi revogado / já foi usado) + **«Peça a quem te convidou um novo convite pelo e-mail»** + saídas; variante: «Link de convite incompleto» | deslogado: [Já tenho conta — entrar] · [Ir para o início] · logado: [Ir para Minhas campanhas] |
| **IV-E1** | **E-mail de convite** (não é tela do app; texto em `03` §5) | caixa de entrada do convidado | Assunto: «{Mestre} convidou você para a mesa «{Campanha}»» | Quem convidou, mesa, papel, validade, **CTA [Aceitar convite]** → `https://mestral-rpg.com.br/convite/<token>`, texto puro com o mesmo link, «já tem conta?», «não esperava? ignore» | clicar → IV-03 ou IV-05/IV-06 conforme estado |

> **Nota de rota:** nenhuma rota nova. `/convite/:token` e `/convite/:token/aceitar` continuam públicos (`router.js:5-6, 97`); `/c/:id/campanha/convites` continua só mestre (`03:312`). O token **não** é posto em query nem no hash: continua no caminho, como hoje (`router.js:61-62`).

### 4.2 Estados da linha (IV-02)

| Status | Como nasce | Selo (texto + tom) | Meta | Ações |
|---|---|---|---|---|
| **Pendente** | convite criado/e-mail enviado | «Pendente» (`sucesso`/neutro — G2 decide o tom AA) | «enviado 30/12, 18:20 · vale até 06/01, 18:20» | **[Reenviar]** (secundário; vira «Reenviar em 0:45» `disabled` no cooldown) · **[Revogar]** (destrutivo) |
| **Pendente · e-mail não saiu** | `201` com `emailSent:false` | «Pendente» + linha de aviso «o e-mail não saiu — toque em Reenviar» | «criado 30/12, 18:20 · vale até 06/01, 18:20» | **[Reenviar]** (habilitado; sem cooldown inicial) · **[Revogar]** |
| **Aceito** | `used_at` preenchido (accept ou join) | «Aceito» | «aceito em 30/12, 19:02» (+ nome de quem entrou, se disponível) | **nenhuma** (a linha é histórico; para remover, `Membros → Remover`) |
| **Revogado** | `revoked_at` preenchido | «Revogado» | «revogado em 30/12, 18:40» | **[Convidar de novo]** |
| **Expirado** | `expires_at` no passado, sem uso/revogação | «Expirado» | «expirou em 06/01, 18:20» | **[Convidar de novo]** |
| **Link antigo (legado)** | convite criado antes do e-mail (`email:null`) | «Pendente» + nota «convite por link (anterior)» | «criado … · expira …» | só **[Revogar]** (não há e-mail para reenviar) |

**Regra de derivação (servidor):** `aceito` se `used_at`; senão `revogado` se `revoked_at`; senão `expirado` se `expires_at <= agora`; senão `pendente` (mesma ordem do `statusConvite` de hoje — `Campanha.jsx:32-37`). O cliente recalcula «expirado» na hora de exibir (relógio local) mas **não** inventa ação para transição que o servidor não confirmou.

### 4.3 Deltas mínimos em telas existentes (não é redesenho)

| Tela | Hoje `[V]` | Delta `[D]` | Por quê |
|---|---|---|---|
| **Mesa — cartão «Próximo passo»** (passo 1) | «Convide seus jogadores» → **Gerar link de convite** (`03:380`) | rótulo **[Convidar jogadores]** → abre `/c/:id/campanha/convites` com o campo **E-mail do jogador** focado; passo concluído quando existe **≥ 1 convite criado** (o endpoint de progresso continua olhando `invites`) | o passo 1 não pode prometer «link» que não existe mais |
| **Campanha → Membros** (vazio «só você») | «Convide seus jogadores para a mesa» + **Ir para Convites** (`Campanha.jsx:77`) | texto: «Convide seus jogadores pelo e-mail para a mesa.»; botão fica **[Ir para Convites]** | coerência com o novo método; a ação não muda |
| **Campanha → Convites** meta/subtítulo | «Link com prévia pública, papel Jogador e validade. O link aparece uma só vez.» (`Campanha.jsx:176`) | «Convide um jogador pelo e-mail…» (`03` §1) | frase atual é do modelo antigo |
| **Ajuda → Glossário** | verbete «convite» genérico | acrescentar 1 linha: «O convite chega por e-mail; o mestre pode reenviar ou revogar em Campanha → Convites» | ajuda de 1 linha (ADR-0002); G3 decide |
| **ux\03 §1.4/§3.6/§3.7/§8.1/§8.2** | lista de Convites com «Gerar link/1×» e estados do convite | atualizar linhas de Convites, cartão «Próximo passo», `/convite/:token` e `/convite/:token/aceitar` | G3 aplica |
| **ux\02 J01/J02** | J01 passo 4 «Gerar link + copiar» (`02:93-96`); J02 prévia «vale até…» (`02:144-177`) | J01: «convidar pelo e-mail → estado uniforme → lista»; J02: e-mail substitui «link»; saídas novas (expirou → peça novo convite) | G3 aplica |
| **Campanha → Ajustes** | — | **nenhum delta** | export/import/arquivar/excluir não mudam |

## 5 · O que é cada tela, em uma frase

- **IV-01 `/c/:id/campanha/convites`** — «digite o e-mail do jogador e envie; veja logo abaixo que o convite saiu (sempre igual, tenha ele conta ou não) e a lista de quem falta, quem entrou, quem foi revogado e o que expirou».
- **IV-02 linha** — «cada convite é uma linha com o e-mail em destaque, o status em palavra, e só as ações que aquele status permite: reenviar (com espera), revogar (com confirmação) ou convidar de novo».
- **IV-03 prévia** — «veja a mesa, o papel e para qual e-mail o convite veio antes de criar conta ou entrar».
- **IV-04 aceite** — «entre com o Google, crie a conta com e-mail e senha, ou já tenho conta — e caia direto na Mesa».
- **IV-05 com sessão** — «você está conectado como fulano: entre nesta mesa em 1 toque; se já é membro, vá para a mesa; se o e-mail é outro, o app avisa antes».
- **IV-06 não vale mais** — «explicou por que não entra (expirou, foi revogado ou já foi usado) e disse o próximo passo: peça um novo convite pelo e-mail».
- **IV-E1 e-mail** — «Léo te convidou para «Crônicas do Vale» como Jogador; um botão para aceitar; vale até tal dia; ignore se não esperava».

## 6 · Cortes (o que esta UX não faz)

1. **Copiar link no GM** — removido (DI-01); o token não aparece em tela nenhuma do mestre.
2. **Pré-visualizar/enviar em HTML editável pelo GM** — sem editor; texto fixo de `03` §5.
3. **Convite para papel diferente de jogador** — o convite é sempre `player` (`invites.route.js:93`; `ADR-0012:14`).
4. **Convite por e-mail em massa** (colar lista/CSV) — 1 por vez; o import de campanha não cria membros (S-04, `transfer/import.js`).
5. **Vínculo do convite ao e-mail como trava** (só a conta daquele e-mail pode aceitar) — recomendação: não travar, só avisar (DI-03) — e não é corte definitivo, é decisão do dono.
6. **Reenvio automático / lembrete antes de expirar / expiração estendida no reenvio** — não.
7. **Status “entregue/aberto/spam”** (bounce, webhook do provedor) — não; sem rastreio.
8. **Notificação ao GM de que alguém entrou** (push/e-mail/feed) — não; a lista «Aceito» e `Membros` mostram.
9. **Distinguir expirado × revogado × usado na API** — não; 404 único (`ADR-0012:21`; DI-04).
10. **Modal de confirmação / diálogo de reenvio** — não; confirmação inline na linha (E1 ED-26, `15\02\07:51`).
11. **Sair da mesa / remover-se** — continua fora (`ADR-0012:35`).
12. **Convite em papel com QR** — não.
13. **Admin/convidar quem já é GM** — fora; só `player`.

## 7 · API esperada (semântica que a UX exige; o U4 fecha nomes, validação, status e o provedor)

> A UX descreve **o que** a tela precisa. Nada disso existe hoje além do indicado (`referencia.md:50-61`). As rotas existentes que **não mudam**: `GET /api/invites/:token`, `POST /api/invites/:token/accept`, `POST /api/invites/:token/join` (só ganham campos opcionais de leitura na prévia).

| # | Rota (proposta) | Quem | Para quê | Resposta mínima | Erros que a tela trata |
|---|---|---|---|---|---|
| 1 | `POST /api/campaigns/:campaignId/invites` **(reformada)** | GM + `Origin` | cria o convite **para um e-mail** e envia o e-mail (Resend); **sem token na resposta** | corpo `{ email: z.email() ≤254 (normaliza trim+minúsculas), note? ≤40, expiresInDays?: int 1–7 (padrão 7), requestId? }` → `201 { invite: { id, email, note, role:'player', status:'pending', expiresAt, createdAt, emailSent: boolean, emailSentAt, resendAvailableAt }, duplicate?: false }`. **Idêntico** para e-mail com ou sem conta. Se já existe convite **pendente** para o e-mail → `200 { invite: <pendente>, duplicate: true }` (não cria outro, não envia). Falha do provedor → `201` com `emailSent:false`. | `400 invalid_input`; `403 forbidden`; `404 campaign_not_found`; `429` + `Retry-After`; `5xx` |
| 2 | `GET /api/campaigns/:campaignId/invites` **(estendida)** | GM | alimenta a lista | `{ invites: [{ id, email\|null, note\|null, role, status:'pending'\|'accepted'\|'revoked'\|'expired', expiresAt, usedAt, revokedAt, createdAt, acceptedByName?, lastSentAt, resendAvailableAt, emailSentLast:boolean, legacyLinkOnly?:true }] }` (mais recente primeiro) | `403`, `404`, `429`; rede/offline (cache do aparelho — §8) |
| 3 | `POST /api/campaigns/:campaignId/invites/:inviteId/resend` **(nova)** | GM + `Origin` | reenvia o e-mail do convite **pendente** (mesmo token, mesma validade) | `200 { invite: {…, lastSentAt, resendAvailableAt, emailSent:boolean } }` | `404 not_found`; `409 invite_not_pending` (aceito/revogado/expirado — a UI não oferece); `429` + `Retry-After` (cooldown de 60 s por convite e limite de escrita); `5xx` → «o e-mail não saiu» |
| 4 | `DELETE /api/campaigns/:campaignId/invites/:inviteId` **(existe)** | GM | revoga (`revoked_at`; idempotente) | `204` | `404 not_found`; rede/offline |
| 5 | `GET /api/invites/:token` **(estendida, pública)** | público (lê cookie se houver) | prévia | `{ campaignName, role, expiresAt, inviterName?, emailMasked?, sessionEmailMatches?, alreadyMember?, campaignId? }` — `emailMasked` = `a•••@exemplo.com`; `inviterName` = nome de quem criou o convite; com sessão, o servidor compara o e-mail da sessão com o do convite (`sessionEmailMatches`) e a participação (`alreadyMember`/`campaignId`) | `404 invite_invalid` (expirado/revogado/usado/inexistente — **um só**) |
| 6 | `POST /api/invites/:token/accept` / `POST /api/invites/:token/join` **(existem)** | pública+Origin / auth+Origin | aceite conta nova / aceite conta existente | como hoje (`referencia.md:58-59`) | `400`, `401`, `403`, `404 invite_invalid`, `409 email_taken`, `429` |

**Regras que a tela depende e o U4 precisa garantir:**
- **Uniformidade por construção:** o `POST …/invites` **não** consulta/expõe se o e-mail tem conta; o mesmo `201`/`emailSent` vale para os dois casos (mesmo corpo exceto o e-mail digitado). O texto do e-mail é o mesmo.
- **Token nunca sai na resposta** (nem na criação idempotente, nem no reenvio). O token só existe: (a) no link enviado por e-mail; (b) no hash do banco (`sha256`, `invites.route.js:90-94`).
- **Reenvio**: reaproveita o **mesmo** convite (mesmo token, mesma `expires_at`); não gera linha nova; cooldown de **60 s** por convite, imposto no servidor (`429` + `Retry-After` e `resendAvailableAt` na resposta/lista) — a UI apenas mostra o que o servidor manda.
- **Cooldown e limite:** o limite de escrita atual (300/min por usuário; família sensível 120/min — `referencia.md:18`) já cobre o abuso; recomendo o U4 pôr o **envio de convite** na família sensível e o cooldown de 60 s por convite.
- **Mensagem para e-mail que já é membro:** o convite é criado e enviado normalmente (uniforme); o jogador que abre vê «Você já está nesta mesa» (IV-05c) — a tela do jogador é quem resolve; o GM não recebe aviso que revele conta.
- **Migração:** `ALTER TABLE invites ADD COLUMN email TEXT; note TEXT; last_sent_at TEXT;` + índice `(campaign_id, lower(email))` parcial para `pendente` (para resolver o `duplicate`); linhas antigas ficam com `email NULL` → `legacyLinkOnly:true` (`001-init.sql:39-51`).
- **Idempotência:** o `requestId` continua valendo no `POST` (retry do mesmo gesto devolve o mesmo convite, **sem** reenviar e-mail — `invites.route.js:53-78`); reenvio explícito é a rota 3.

## 8 · Cache/offline e privacidade (nota ao U4/G3)

O `Convites` já guarda a lista no aparelho do mestre para leitura offline (`Campanha.jsx:124-139`; `api.js:66-85`; limpo no logout/401), embora `ux\03:442` ainda diga que `invites` não é cacheado — **divergência doc × código** registrada ao G3/U4 (o código é quem roda). Com o novo payload a lista carrega **e-mails de jogadores** — PII de terceiros no aparelho do GM. Decisões `[D]`:
- manter o cache (o mestre precisa ler a lista sem rede — comportamento atual do código), mas **não** cachear `resendAvailableAt`/`emailSentLast` como verdade (recalcula no servidor ao voltar); o G3 atualiza `ux\03:442`;
- garantir que `limparCacheLocal` no logout/401 apaga também `invites:*` (já é o padrão — `api.js:76-85`; o U4 confirma em teste);
- nada de e-mail em log/telemetria (`seguranca.md` já proíbe segredos; acrescentar e-mail do convidado à lista do que não vai para log).

## 9 · Rastreio (decisão → onde foi parar)

| Pergunta | Resposta | Onde |
|---|---|---|
| Onde o GM convida? | `Campanha → Convites` (`/c/:id/campanha/convites`) — mesma rota, sem aba nova | §1–2 |
| Pelo quê? | E-mail do jogador (+ nota opcional) — o token vai só no e-mail | §2, §7 |
| «Copiar link» fica? | **Não** (recomendado) — recuperação é Reenviar / Revogar / Convidar de novo | §2; DI-01 |
| Validade? | 7 dias padrão (1/3/7 em «Mais opções»); reenviar não estende | §4.3; DI-02 |
| Status? | Pendente · Aceito · Revogado · Expirado (+ legado «por link») | §4.2 |
| Reenviar/Revogar? | Cooldown 60 s; confirmação inline na linha (foco em [Cancelar]) | §4.2; `02` |
| Estado «enviado»? | Uniforme (mesmo código, texto e aparência) | `02` §5; `03` §1 |
| Jogador? | IV-03 prévia → IV-04 aceite (Google/senha) · IV-05 sessão (entrar/já membro/conta diferente) · IV-06 não vale mais | §4.1 |
| Telas/estados? | 6 (`IV-01…IV-06`) + 1 e-mail (`IV-E1`) + deltas em 4 pontos de tela + emendas em `ux\02`/`ux\03` | §4 |
| API? | 1 reformada (criar), 1 estendida (lista), 1 nova (resend), 1 estendida (prévia) | §7 |
| Cortes? | 13 | §6 |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> Fluxos F-01…F-09, matrizes de estado e regras de uniformidade
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> Textos exatos de cada bloco, estado e do e-mail
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Estrutura ASCII das telas, foco, atributos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md
 -> Rotas, esquema e limites de hoje (o que falta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\01-fontes-lidas.md
 -> Linhas citadas de `03`, `13`, `15`, `Campanha.jsx`, `Publicas.jsx`, `router.js`, `referencia.md`, ADR-0012
