# 01 · Onde vive (IA), mapa de telas, rotas e cortes — Sua conta · Membros · sessão expirada · OG

- **Card:** M1 · **Data:** 2026-12-30
- **Lê antes:** `ux\03-arquitetura-informacao.md` §1.7 (papéis por campanha), §3.6 (Campanha/Ajuda), §3.7 (rotas), §7/§8.1 (entrada/estados); `ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md` (SC-01 `/conta`); `ux\19-landing\` (meta); `ux\13-auth-ux\` (AV-01/AV-10).
- **Evidência:** `[V]` = lido no repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise; `[NV]` = não verificado.

## 1 · Decisão de IA em uma tabela

| Assunto | Onde vive no IA | Entradas | Onde NÃO vive | Por quê |
|---|---|---|---|---|
| **Sua conta (A)** | `/conta` — rota **autenticada fora do shell** (sem abas, sem `? Ajuda`, sem cartão de passo) | `/campanhas` → cartão da conta → **[Sua conta]** (antes de [Sair]); `Ajuda → bloco «Conta»` → **[Sua conta]**; URL direta | 6ª aba; cabeçalho; `/entrar`; `Campanha → Ajustes` | E1 já fixou `/conta` (`15\01:40`, `ux\03:427,436`); conta é global, campanha é da mesa; «menos é mais» (`09:15-30`) |
| **Definir senha (A, só-Google)** | `/conta/definir-senha` — rota filha, fora do shell | só do `/conta` (bloco «Senha») | Ajuda; `/entrar`; `/trocar-senha` | a tela só faz sentido para quem está logado e sabe que a conta é só-Google; AV-10 continua sendo «Trocar senha» (`13\01:38`) |
| **Membros (B)** | `/c/:id/campanha` — 2º nível do ⚙ **Campanha** (`SubAbas`: Membros · Convites · Ajustes) | `⚙ Campanha` no cabeçalho da mesa (agora **para todos**); direto pela URL | aba primária; `Ajuda`; `/campanhas` | «Campanha» é o abrigo (membros, convites, ajustes) — `03:69,238`; Membros é contexto da mesa; o jogador precisa de um lugar para **sair** (autorizado no card) |
| **Convidar** (quem sai/é removido pode voltar) | `Campanha → Convites` (`/c/:id/campanha/convites`) — **só mestre**, como está | `[Ir para Convites]` em Membros | Membros | G1/G2 já fecharam a tela de convite por e-mail (`ux\17`, `ux\03:361`); não se duplica |
| **Excluir campanha** | `Campanha → Ajustes` (`/c/:id/campanha/ajustes`) — **só mestre**, como está | `[Abrir Ajustes]` no bloco «Sair da mesa» (mestre único) | Membros | já existe `DELETE /api/campaigns/:id` (`contrato-api.md:57`) e a confirmação forte (`Campanha.jsx:330-345`, `03:361`). **Não** é proposta |
| **Excluir a própria conta** (E1) | `/conta/excluir` → `/conta/excluida` (inalterado) | bloco final de `/conta` | Ajuda; Membros; Ajustes | E1/ED-01: a exclusão vive em `/conta` (`15\01:40`, `ux\03:436`) |
| **Sessão expirada (C)** | **estado de AV-01 `/entrar`** (`?motivo=sessao`, `?voltar=`, `?perdidos=`) — sem rota nova | 401 HTTP global (`api.js:130-132` → `AuthContext.on401`); `4401` do WS (`ws.js:64`); link direto | tela própria; modal; toast isolado; `/reconectar` | `03:387,538`; `ADR-0011:9`; U1 AX-36 já exige `motivo=sessao` |
| **meta/OG (D)** | `<head>` **estático** de `app\web\index.html` + asset público `/og/mestral-rpg-1200x630.png` | crawlers / compartilhamento de `https://mestral-rpg.com.br/` | React em runtime (crawlers sociais não executam JS); `manifest` | H1 `03 §1.1`/LA-08; o HTML servido é o que WhatsApp/Facebook/Discord leem |

**Nota sobre o `⚙` para jogador [D]** — hoje `⚙` não existe para jogador (`03:450`, `router.js:103-114`, `checarAcesso` bloqueia `aba === 'campanha'`). Com M1, o jogador precisa de uma porta para «sair da campanha»; a escolha é o `⚙`/**Campanha** abrir só **Membros** (sem sub-abas, sem Convites/Ajustes). Alternativas descartadas: (a) «Sair» no cartão de `/campanhas` — mistura o hub global com o estado de mesa, põe destrutivo na lista e some quando o jogador está dentro da mesa; (b) tela separada `/(c/:id)/sair` — rota nova para uma ação rara, quebra o abrigo «Campanha»; (c) `Ajuda` → não é lugar de ação da mesa. Consequência: `Convites` e `Ajustes` seguem **só mestre** (redirect + aviso inalterados). `GET /api/campaigns/:id` já devolve `members` a **qualquer membro** (`contrato-api.md:55`, `campaigns.route.js:126-141`), então expor a lista ao jogador não é vazamento. `[D]`

**Nota sobre o nome [D]** — o card diz «Minha conta»; o produto (E1, E3, `ux\03`, AC-143+) fixou **«Sua conta»** para a tela e «Excluir **minha** conta» para a ação destrutiva. Mantém-se «Sua conta» em `/conta` (`DM-01`).

## 2 · Mapa de telas e estados

Legenda: **Tela** = ID; **Rota** = caminho do router; **Acesso**; **`title`** (aba); **O que resolve**; **Saídas**.

| ID | Rota | Acesso | `title` | O que resolve em 1 frase | Saídas |
|---|---|---|---|---|---|
| **CM-01** | `/conta` (E1: SC-01, **ampliada**) | autenticado, fora do shell; sem sessão → `/entrar?voltar=%2Fconta` | «Sua conta · Mestral RPG» | Quem eu sou, com que e-mail entro, como entro, trocar/definir senha, sair, e a porta final para apagar a conta | [← Minhas campanhas] → `/campanhas`; [Trocar senha] → `/trocar-senha`; [Definir senha] → `/conta/definir-senha`; [Sair] → `/entrar?motivo=saiu`; [Excluir minha conta] → `/conta/excluir`; [Política de Privacidade] · [Termos de Serviço] |
| **CM-02** | `/conta/definir-senha` (**nova**, condicional) | autenticado, fora do shell; sem sessão → `/entrar?voltar=%2Fconta%2Fdefinir-senha` | «Definir senha · Mestral RPG» | A conta só-Google cria uma senha para também entrar com e-mail e senha (o Google continua) | [← Sua conta] → `/conta`; sucesso → `/conta`; [Ir para Trocar senha] (se já tem senha) |
| **CM-03** | `/c/:id/campanha` (**Membros**, visão mestre) | membro **gm**; não-membro → `/campanhas` «Campanha não encontrada» | «Membros · Mestral RPG» | Quem está na mesa; remover um jogador; passar o papel de mestre a alguém; entender por que o mestre não sai sozinho | [Transferir mestre]/[Remover] inline; [Ir para Convites] (mestre); [Abrir Ajustes] (mestre único); `Convites`/`Ajustes` nas sub-abas |
| **CM-04** | `/c/:id/campanha` (**Membros**, visão jogador) | membro **player** | «Membros · Mestral RPG» | Quem está na mesa; sair da mesa com a consequência clara | [Sair da campanha] inline → `/campanhas` |
| **CM-05** | `/entrar?motivo=sessao[&voltar=…][&perdidos=N]` (**estado de AV-01**) | público | «Entrar · Mestral RPG» (AV-01) | «Sua sessão expirou — entre de novo» e volta para onde estava | [Continuar com o Google] / [Entrar] → `voltar` ou `/campanhas`; [Esqueci minha senha]; [Criar conta]; [Voltar ao convite] |
| **CM-OG** | `index.html` `<head>` + `/og/mestral-rpg-1200x630.png` (**peça**, não tela) | público (sem sessão) | «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» | O que aparece ao colar `https://mestral-rpg.com.br/` em WhatsApp/Discord/Facebook/Telegram/X | link para `/` |

**Contrato de `title` (REV6-08) [D]:** o sufixo global do app fica **« · Mestral RPG»** (hoje `App.jsx:154-162`: `t + ' · ' + 'Mestral RPG'`) — não existe «· Mestral». Títulos das rotas de M1: «Sua conta · Mestral RPG», «Definir senha · Mestral RPG», «Membros · Mestral RPG», «Entrar · Mestral RPG»; o `<title>` estático da landing (H1 LA-01) não é sufixo e não muda. E1/U1 (`ux\15`/`ux\13`) ainda escrevem «· Mestral» — o card X alinha (mesmo contrato).

**Telas de E1 que não mudam de desenho:** `/conta/excluir` (SC-02) e `/conta/excluida` (SC-03) — continuam como em `ux\15`; **no app, porém, as duas rotas ainda não existem** e entram pelo mesmo delta de router das rotas de conta (§5); o bloco final de CM-01 é o mesmo botão **[Excluir minha conta]** e o mesmo texto (`15\03 §1`). **Telas de U1 que não mudam:** AV-01 ganha só o estado CM-05; AV-10 (`/trocar-senha`) segue igual (com uma linha nova: para conta só-Google, se DM-03 aceitar, o estado passa a oferecer «[Definir senha] → /conta/definir-senha» em vez de só «Esqueci minha senha» — `ux\13\03 §10`).

## 3 · O que é cada tela, em uma frase

- **CM-01 `/conta`** — «minha identidade, como eu entro, a senha, sair e — no fim — apagar a conta».
- **CM-02 `/conta/definir-senha`** — «minha conta entra pelo Google; quero criar uma senha também».
- **CM-03 Membros (mestre)** — «quem está na mesa, quem sai, quem me substitui, e por que eu não saio sozinho».
- **CM-04 Membros (jogador)** — «quem está na mesa e como sair dela sabendo o que fica».
- **CM-05 `/entrar?motivo=sessao`** — «sua sessão expirou; entre de novo e você volta para onde estava».
- **CM-OG** — «o cartão que aparece quando alguém compartilha o Mestral: símbolo + nome».

## 4 · Deltas mínimos em telas existentes (não é redesenho)

| Tela | Hoje `[V]` | Delta `[D]` | Por quê |
|---|---|---|---|
| `/campanhas` — cartão da conta (`Publicas.jsx:584-590`) | avatar + nome + e-mail + [Sair] | acrescentar **[Sua conta]** (secundário, 48) **antes** de [Sair] (E1 §4.2) | porta principal da casa (já prevista em E1) |
| `Ajuda → Conta` (`Ajuda.jsx:107-115`) | nome · e-mail + [Trocar senha] → `/redefinir-senha` + [Sair da conta] | acrescentar **[Sua conta]** → `/conta` (48, primeiro); **corrigir** [Trocar senha] → `/trocar-senha` (AV-10; hoje aponta errado); [Sair da conta] continua; **sem** exclusão | porta de dentro da mesa; corrige o ponteiro pré-U1 (E1 §4.2 nota) |
| `Campanha → Membros` (`Campanha.jsx:39-113`) | só mestre; modal `Dialogo` para remover; botão «Remover» `.ms-btn--destrutivo` sem 48; texto de vazio pré-G1 («Gere um link de convite…»); parágrafo de desenvolvimento no rodapé; `⚙` só para mestre | **trocar modal por confirmação inline**; [Remover da mesa] destrutivo 48 com `aria-label` contextual; **[Transferir mestre]**+painel inline; bloco «Sair da mesa» (mestre) / bloco «Sair da campanha» (jogador); **vazio** atualizado para convite por e-mail; remover o parágrafo `ap-nota` de desenvolvimento; abrir a tela ao jogador (somente leitura + sair); `⚙` para jogador (só Membros); scroll/foco | card M1; G1/G2 já mudaram o padrão de confirmação e o vazio; `03:360` mandava «O personagem dele fica na campanha; ele perde o acesso» |
| `⚙ Campanha` no cabeçalho (`Shells.jsx`, `router.js:103-114`) | só mestre; `aba === 'campanha'` inteira é `rotaGm` | `rotaGm` passa a ser **só** `convites` e `ajustes` (`sub === 'convites' \| 'ajustes'`); `campanha` sem `sub` = Membros, liberado a membro | jogador precisa de Membros para sair |
| `Campanha → Ajustes` | excluir campanha com `Dialogo` + nome digitado | **nenhum delta** | já existe; `[Abrir Ajustes]` do bloco «Sair da mesa» só navega |
| `/entrar` (`Publicas.jsx:88-155`) | `motivo=sessao` → «Sua sessão expirou.» / «Entre de novo para continuar.»; `voltar` aceito se `/` e não `//`; links legais; [Trocar senha] no rodapé (pré-U1) | ver CM-05 (`02 F-11`, `03 §5`): `voltar` sanitizado + rota de auth descartada → `/campanhas`; `perdidos=N`; aviso `role=status` com as linhas novas; limpar `motivo`/`perdidos` da URL; foco no `h1`; sem toast duplicado (o U1/U5 já reformam AV-01) | card C; U1 AX-36; `ux\03:387,538` |
| `/trocar-senha` (AV-10) | existe só na spec (U1); estado só-Google manda para «Esqueci minha senha» | se **DM-03** aceitar: o estado só-Google oferece **[Definir senha]** → `/conta/definir-senha` | tirar um desvio por e-mail para uma ação simples |
| `/entrar` rodapé e demais | `ux\13\02\03 §12` já manda sair «Trocar senha» de `/entrar` e virar «Esqueci minha senha» | U1/U5 aplica | não redefinido aqui |
| `index.html` `<head>` | título «Mestral RPG»; `description` antiga; sem canonical/OG (`index.html:5-21`) | literais de H1/CM-OG + canonical + OG/Twitter + `og:image` (CM-OG) | card D |

## 5 · Rotas (quadro final)

**Novas no app — as 4 rotas de conta:** `/conta` (CM-01; E1/E2 já pedem), `/conta/definir-senha` (CM-02, condicional a DM-03), `/conta/excluir` (SC-02 de E1) e `/conta/excluida` (SC-03 de E1). **Nenhuma das 4 existe hoje** no `router.js` (`03-dossiers\02:9`).
**Que mudam de acesso:** `/c/:id/campanha` (membros: mestre **e** jogador); `/convites` e `/ajustes` seguem só mestre.
**Que ganham estado:** `/entrar` (CM-05: `motivo=sessao`, `voltar`, `perdidos`).
**Que já existem no app e não mudam:** `/campanhas`, `/trocar-senha`, `/convite/:token`, `/c/:id/ajuda`. (`/conta/excluir` e `/conta/excluida` não mudam **de desenho** — são de E1 — mas **não existem** no app: entram pelo delta abaixo, como E1 `15\09-handoff:74` já exigia.)
**Registro no router (`router.js:5-9, 44-80, 97`) — delta completo [D]:** `ROTAS` ganha as **4** rotas de conta: `/conta`, `/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`. `casarRota` casa `seg[0]==='conta'` com comprimento exato de `seg`: `['conta']` → `conta` · `['conta','definir-senha']` → `conta-definir-senha` · `['conta','excluir']` → `conta-excluir` · `['conta','excluida']` → `conta-excluida` (qualquer outra subrota continua `nao-encontrada`). `publicas` **ganha `conta-excluida`** (E1 `15\09-handoff:74`; hoje `router.js:97` não a lista); `/conta`, `/conta/definir-senha` e `/conta/excluir` seguem **autenticadas** (sem sessão → `/entrar?voltar=<caminho>`, ex.: `/entrar?voltar=%2Fconta%2Fexcluir`). `App.jsx` ganha os casos e títulos «Sua conta» / «Definir senha» / «Membros» (e os de E1 para `conta-excluir`/`conta-excluida`), com o sufixo global **« · Mestral RPG» inalterado** (`App.jsx:162`). Sem DM-03, `/conta/definir-senha` **não** é registrada: acesso direto → redirect `replace` para `/conta` (nunca a 404 pública `nao-encontrada`). Conferência: **MC-01, MC-02, MC-09**.

## 6 · API esperada (semântica que a UX exige; o U4 ratifica nomes, status e Zod)

> Hoje o contrato **não tem** transferir mestre, sair da campanha, `set-password` nem `hasPassword`/`hasGoogle` no `/me` (`contrato-api.md` §2.1–2.2, §2.17; `03-dossiers\02-estado-atual-rotas-api-e-codigo.md` §3). O que a tela precisa está abaixo.

| # | Rota | Quem | Para quê | Resposta mínima | Erros que a tela trata |
|---|---|---|---|---|---|
| 1 | `GET /api/auth/me` **(estendida)** | auth | alimentar «Como você entra» e o estado de senha em CM-01/CM-02 | `{ user: { id, email, name, hasPassword, hasGoogle } }` — **aditivo**, **sem papel global** (`LA-26`); `hasGoogle` = mesma coisa que U1 chamou `googleLinked` (um campo só) | `401` → sessão; `5xx`/rede → erro com [Tentar de novo] |
| 2 | `POST /api/auth/change-password` **(existe)** | auth + Origin; 120/min sensível | AV-10 (inalterado) | `200 { user }` + cookie novo; revoga outras sessões | `400`, `401 invalid_credentials`, `403`, `429` |
| 3 | `POST /api/auth/set-password` **(nova, condicional a DM-03)** | auth + Origin; 120/min família sensível | CM-02: conta **sem** senha cria uma | corpo estrito `{ newPassword: string 10–200 }` → `200 { user, hasPassword: true }` + cookie novo; revoga as **outras** sessões (mesma regra da troca); **só** quando `hasPassword=false` senão `409 password_set` | `400 invalid_input`, `401` sessão, `409 password_set`, `429`, `5xx` |
| 4 | `DELETE /api/campaigns/:campaignId/members/:userId` **(existe)** | GM | remover jogador (CM-03) | `204`; não remove a si mesmo (`400`); alvo inexistente `404 not_found`; **personagens ficam** (`campaigns.route.js:180-198`) | `400` (impossível pela UI), `403`, `404`, `429`, `5xx`/rede |
| 5 | `POST /api/campaigns/:campaignId/transfer-gm` **(nova)** | GM + Origin | passar o papel de mestre a **um jogador** da mesa; opcionalmente sair em seguida | corpo estrito `{ toUserId: uuid, leave?: boolean }`; **transação imediata**: valida que quem chama é `gm` e que `toUserId` é `player` da mesma mesa; `UPDATE` gm→player no chamador; `UPDATE` player→gm no alvo; se `leave`, `DELETE` a membership do chamador **na mesma transação** → `200 { campaign, members, left }`; nunca deixa mesa sem `gm`; **sem evento no feed** | `400 invalid_input` (ex.: `toUserId` inválido), `403 forbidden` (não é mais GM), `404 campaign_not_found` (não-membro), `404 not_found` (alvo não é mais membro/jogador da mesa), `429`, `5xx`/rede; **retry após sucesso**: não-GM → `403` (ou `404` se `leave:true`) — o cliente relê `GET /api/campaigns` e conclui |
| 6 | `DELETE /api/campaigns/:campaignId/memberships/me` **(nova)** | membro + Origin | sair da campanha (CM-04) | `204`; apaga **só** a própria membership; **só `player`** → GM recebe `409 { error: 'gm_must_transfer' }`; não cria evento; personagens/mensagens ficam | `403` Origin, `404 campaign_not_found` (já não é membro), `409 gm_must_transfer`, `429`, `5xx`/rede |
| 7 | `POST /api/auth/logout` **(existe)** | pública | [Sair] em `/conta` (e `/campanhas`, Ajuda) | `204` idempotente | rede/`5xx`: **não sai** — alerta «Não foi possível sair agora. Nada mudou.» + [Tentar de novo]; nada é limpo (F-04; MC-10) |
| 8 | `GET /api/campaigns/:campaignId` **(existe)** | membro | nome/papel/`desde`/personagens na lista | `{ campaign, members: [{ userId, name, role, joinedAt }] }` | `404 campaign_not_found` → `/campanhas` |
| 9 | `GET /api/campaigns/:campaignId/characters` **(existe)** | membro | nomes dos personagens por membro (texto da remoção/saída) | `{ characters: [{ id, name, ownerUserId, … }] }` | `404` |

**Regras que a tela depende e o U4 precisa garantir:**
- **Atomicidade**: `transfer-gm` (com `leave`) e `memberships/me` são transações; erro nunca deixa estado pela metade; transferência nunca deixa a mesa sem `gm`.
- **Autorização**: `transfer-gm` e `memberships/me` exigem `Origin` igual ao `Host` (escritas autenticadas — `ADR-0011:28`); `memberships/me` aceita **qualquer membro** (mas só `player` sai; GM → `409`).
- **`voltar` no Google (REV6-04)**: a sanitização (`/…`, nunca `//`/esquema, ≤ 512, rotas de auth/`/` → `/campanhas`) vale **também no callback do servidor** que o login Google usa (`state` com `voltar`; `13\02:41-42`; AX-20/AX-32) — não só no cliente de senha (MC-57).
- **Personagens**: continuam com `owner_user_id` intacto no remover e no sair; **não** apagar ficha, evento, rolagem nem mensagem (`campaigns.route.js:180-186`; `contrato-api.md:58`).
- **WS**: `hub` revalida membership a cada `publish` (`ADR-0011:29`, `contrato-api.md:425`) — quem saiu/foi removido para de receber eventos/`presence` na próxima publicação; não é preciso evento novo no feed.
- **Quem é promovido**: `GET /api/auth/me` continua sem papel; o papel vem de `GET /api/campaigns` (`role`) / `GET /api/campaigns/:id` (`members`). O novo mestre vê as ações ao reabrir ou quando a campanha recarrega (sem push).
- **E1**: a exclusão de conta de um mestre reaproveita a **mesma** regra de transferência (`transfers` obrigatório em `POST /api/auth/account/delete`, `15\01 §7`); este card **não** altera `/conta/excluir`.
- **OG**: o arquivo `/og/mestral-rpg-1200x630.png` é público, estático, `image/png`, sem cookie/sessão; as tags ficam no HTML servido (`index.html`), não em JS.

## 7 · Cortes (o que esta UX **não** faz — vai para «Propostas futuras»)

1. **Trocar e-mail** (e editar o nome da conta) — e-mail é identidade e login; exige re-verificação, confirmação no e-mail antigo/novo e revisão de contas Google/vinculadas. Em CM-01 o e-mail é **somente leitura** com a nota «Ainda não dá para trocar o e-mail aqui.».
2. **Avatar / foto de conta** — hoje é um avatar de iniciais (`Avatar`); foto de conta é outra feature (upload, moderação, armazenamento). Fora.
3. **2FA / passkey / códigos de recuperação** — não existe no produto; fora.
4. **Gerenciar sessões/aparelhos** («sair de todos os aparelhos», lista de sessões) — `ADR-0011` «não decidido» (`:44`); fora.
5. **Notificar por e-mail/push** o novo mestre ou quem foi removido — não há e-mail transacional fora do Auth v2/G1; fora (o estado é visível na próxima abertura).
6. **Reatribuir personagem órfão** a outro jogador — o mestre pode apagar a ficha; reatribuir é proposta.
7. **Apagar as mensagens/rolagens** do removido ou de quem saiu — elas ficam (ver `DM-06`); apagar só as falas é proposta.
8. **Desvincular o Google** da conta ou vincular Google a uma conta com senha — fora.
9. **«Suas mesas» dentro de `/conta`** — o hub global não lista mesas (E1 só lista em `/conta/excluir`); fora.
10. **Excluir campanha em Membros** — já existe em `Campanha → Ajustes`; Membros só aponta `[Abrir Ajustes]` no caso do mestre único. **Não** é proposta.
11. **Sair da campanha sem confirmação**, ou sair sendo GM sem transferir — fora (regra de negócio).
12. **Aba/modal/tooltip/tour** — nada disso; telas inteiras e confirmações inline (E1/ED-26; G1/G2).
13. **`/conta` editar nome** — fora (junto com e-mail, item 1).
14. **Captcha, e-mail de aviso de sessão expirada** — fora.

## 8 · Rastreio (pergunta → decisão → onde)

| Pergunta | Resposta | Onde |
|---|---|---|
| «Minha conta» ou «Sua conta»? | **Sua conta** (`/conta`), nome de E1/E3; «minha» só em «Excluir minha conta» | §1; `DM-01` |
| 6ª aba? | não; 5 abas intactas; fora do shell | §1 |
| Entradas | `/campanhas` cartão + Ajuda → Conta | §1, §4 |
| E-mail editável? | não — somente leitura; trocar é proposta | §7.1; `03 §1` |
| Definir senha? | condicional: `/conta/definir-senha` + `POST /api/auth/set-password`; sem a rota, não há botão | §2, §6; `DM-03` |
| Membros é só do mestre? | **não**: membro vê só lista + sair; Convites/Ajustes continuam só do mestre | §1; `DM-02` |
| Modal? | **não**: confirmação inline em linha/bloco (`role=group`, foco em Cancelar) | `02 §2`; `04 §3` |
| Transferir mestre? | sim: `transfer-gm` + `leave?`; antigo GM vira jogador; nunca mesa sem GM | §6; `02 §4` |
| GM sai sozinho? | não: único → «transfira ou exclua a campanha» + [Abrir Ajustes]; com jogadores → transfira antes | §2 CM-03; `02 §4` |
| O que fica do removido/que sai? | personagem fica (mestre pode apagar); mensagens/rolagens ficam; volta só com convite novo (mesma conta recupera personagens) | `02 §5`; `DM-06` |
| Excluir campanha existe? | **sim** (`DELETE /api/campaigns/:id`, Ajustes) — não é proposta | §1, §7.10 |
| Sessão expirada | `/entrar?motivo=sessao` + `voltar` + `perdidos`; não confundir com offline/5xx/403/429/`invalid_credentials` | `02 §6` |
| OG | cartão 1200×630 (símbolo + «Mestral RPG») + tags estáticas; emenda LA-08, mantém LA-10 | `02 §7`; `03 §8`; `DM-04` |
| Campanha **arquivada**? | `DM-07`: (a) mesma regra da ativa (sair/remover/transferir) + selo «Arquivada» (recomendo) · (b) congelar com `409` e copy própria | `02 F-10`; `03 §3`; `MC-58`; `07` |
| Sufixo do `title`? | **« · Mestral RPG»** em todas as rotas internas (`App.jsx:162`); a landing mantém o `<title>` estático de H1 | §2; `03 §1–5`; `MC-01` |
| API nova? | `/me` aditivo, `set-password` (condicional), `transfer-gm`, `memberships/me` | §6 |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\02-fluxos-e-estados.md
 -> F-01…F-12, matrizes de estado, regras do servidor, OG
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md
 -> Copy PT-BR final de telas, confirmações, erros, estados e meta/OG
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> MC-01…MC-58 testáveis (tela, método, esperado, prioridade)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\03-dossiers\02-estado-atual-rotas-api-e-codigo.md
 -> Rotas, telas, 401 e meta de hoje; o que não existe
