# 03 · Copy PT-BR de mesa — telas, confirmações, erros, estados e meta/OG

- **Card:** M1 · **Data:** 2026-12-30 · **Telas:** CM-01…CM-05, CM-OG.
- **Tom:** linguagem de mesa, não de software (`ux\13\03 §0`; `ux\15\03 §0`; `ux\01:49`). «Você», voz ativa, frase curta, sem culpa, sem termo de sistema. A conta é «sua conta»; a mesa é «mesa»; a pessoa é «mestre» ou «jogador»; o conteúdo é «personagens e fichas», «mensagens e rolagens», «notas e sessões».
- **Convenção:** `[texto]` = botão/link; «texto» = título/ajuda/mensagem; `{variável}` = dado do servidor ou digitado. `aria`: rótulo falado pelo leitor de tela. **[novo]** / **[reescrito]** / **[mantido]**.
- **Vocabulário fixo (usar sempre):** **Sua conta** (a tela) · **Excluir minha conta** (a ação de E1) · **Sair** (da conta) · **Sair da campanha** (só desta mesa) · **Transferir mestre** · **Remover da mesa** · **Convites** · **Ajustes** · **Membros** · **«Sua sessão expirou.»** (literal de U1). **Não usar:** «Minha conta» como título (DM-01), «deletar», «excluir usuário», «banir», «expulsar», «apagar o perfil», «logout», «login» (substantivo), «resetar», «token», «usuário», «endpoint», «API», «POST/DELETE», `401/403/404/409/429/500`, `snake_case` (`gm_must_transfer`, `invalid_*`, `password_set`), «payload», «payload_json», «id» visível.
- **Tudo aqui é final** exceto onde marcado **(aberto)** — decisões em `07-decisoes-abertas.md`.

## 0 · Rótulos de entrada e rods

| Onde | Elemento | Texto |
|---|---|---|
| `/campanhas` — cartão da conta (`Publicas.jsx:584-590`) | botão **[novo]** antes de [Sair] | **[Sua conta]** → `/conta` (secundário 48; `aria-label`: «Sua conta») |
| Ajuda → bloco «Conta» (`Ajuda.jsx:107-115`) | botão **[novo]** (primeiro) | **[Sua conta]** → `/conta` (secundário 48) |
| Ajuda → bloco «Conta» | botão **[reescrito]** | **[Trocar senha]** → `/trocar-senha` (hoje aponta para `/redefinir-senha` — corrigir; 48) |
| Ajuda → bloco «Conta» | botão **[mantido]** | **[Sair da conta]** (48) |
| Cabeçalho da mesa (`Shells.jsx`) | ícone ⚙ **[reescrito]** | visível também ao **jogador**; `aria-label` «Campanha»; abre `/c/:id/campanha` (Membros; sem sub-abas para jogador) |
| `Campanha → Membros` (aba/sub-aba) | rótulo **[mantido]** | «Membros» (sub-abas só para o mestre: `Membros · Convites · Ajustes`) |

## 1 · CM-01 · `/conta` — Sua conta

| Elemento | Texto |
|---|---|
| `title` (aba) | «Sua conta · Mestral RPG» (sufixo global de `App.jsx:162`) |
| Voltar | **[← Minhas campanhas]** → `/campanhas` |
| kicker | «Sua conta» |
| `h1` | **Sua conta** |
| Identidade | avatar de iniciais + **{nome}** (somente leitura; sem lápis, sem campo) |
| bloco `h2` «Seu e-mail» | `{e-mail}` (somente leitura — texto, não campo; `data-readonly="true"`; quebra `overflow-wrap:anywhere`) · nota «Ainda não dá para trocar o e-mail aqui.» |
| bloco `h2` «Como você entra» | senha: «Você entra com e-mail e senha.» · só-Google: «Você entra com o Google.» · ambos: «Você entra com e-mail e senha e com o Google.» |
| bloco `h2` «Senha» — com senha | «Para trocar a sua senha, confirme a atual e escolha a nova.» · **[Trocar senha]** → `/trocar-senha` (secundário 48) |
| bloco `h2` «Senha» — só-Google (se DM-03 aceita) | «Sua conta entra pelo Google e ainda não tem senha. Você pode criar uma para entrar também com e-mail e senha.» · **[Definir senha]** → `/conta/definir-senha` (secundário 48) |
| bloco `h2` «Senha» — só-Google (se DM-03 **não** aceita) | «Sua conta entra pelo Google e ainda não tem senha.» (sem botão) |
| bloco `h2` «Sair» | «Você sai neste aparelho. O que estava guardado para ler offline é apagado.» · **[Sair]** (secundário 48) |
| Confirmação inline de saída (só com fila) — `role="group"` | título «Confirmar saída» · «Você tem {N} itens ainda não enviados. Eles serão perdidos ao sair.» (N=1: «Você tem 1 item ainda não enviado. Ele será perdido ao sair.») · **[Cancelar]** (44, foco inicial) · **[Sair mesmo assim]** (destrutivo contorno 48) |
| Erro ao sair (rede/`5xx`) — `role="alert"` no bloco «Sair» | «Não foi possível sair agora. Nada mudou. Tente de novo.» · **[Tentar de novo]** (48) · `429` «Muitas tentativas. Aguarde {N} s e tente de novo.» — **não** sai da conta nem limpa cache/snapshot/fila (o cookie só morre no servidor; ver `02 F-04`) |
| bloco final `h2` «Excluir minha conta» (E1, inalterado) | «Apaga sua conta, seus personagens e o que você escreveu nas mesas. **Não tem volta.**» · **[Excluir minha conta]** → `/conta/excluir` (destrutivo 48; último bloco; nunca primário; nunca foco inicial) · nota «Antes de confirmar, mostramos exatamente o que é apagado e o que fica.» |
| Rodapé | «Privacidade: [Política de Privacidade] · [Termos de Serviço]» |
| Carregando | esqueleto do cartão · `role="status"` «Carregando sua conta» (`aria-busy="true"`) |
| Erro de carga | título «Não consegui abrir sua conta» · «Tente de novo em instantes.» · **[Tentar de novo]** (`role="alert"`) |
| Offline | «Abrir sua conta precisa de conexão.» · **[Tentar de novo]** |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» (botão reabilita ao zerar) |
| Sucesso ao voltar de CM-02 | aviso `role="status"` «Senha criada. Agora você também entra com e-mail e senha.» (uma vez; some no F5) |

## 2 · CM-02 · `/conta/definir-senha` — Definir senha (conta só-Google)

> Só existe se o U4 ratificar `POST /api/auth/set-password` (DM-03).

| Elemento | Texto |
|---|---|
| `title` | «Definir senha · Mestral RPG» |
| Voltar | **[← Sua conta]** → `/conta` |
| kicker | «Sua conta · {nome}» |
| `h1` | **Definir senha** |
| Apoio | «Sua conta entra pelo Google. Crie uma senha para entrar também com e-mail e senha. O Google continua funcionando.» |
| Campo | **Nova senha** (`type=password`, `autocomplete="new-password"`, `minlength="10"`, `maxlength="200"`, `enterkeyhint="send"`, [Mostrar] com `aria-pressed`; ajuda «Pelo menos 10 caracteres. Pode ser uma frase.») |
| Ação | **[Salvar senha]** (primário 48) · busy «Salvando…» |
| Sucesso | volta a `/conta` (replace) + aviso «Senha criada. Agora você também entra com e-mail e senha.» |
| Vazio no envio | inline no campo «Digite uma senha.» |
| Senha curta | inline «A senha precisa de pelo menos 10 caracteres.» |
| Já tem senha (ao abrir ou `409`) | `h1` **Definir senha** · «Esta conta já tem senha. Para trocar, use «Trocar senha».» · **[Ir para Trocar senha]** → `/trocar-senha` (sem campos) |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» (campo preservado) |
| `5xx`/rede | «Não consegui salvar a senha agora. Nada mudou. Tente de novo.» (campo preservado) |
| Offline | «Definir senha precisa de conexão.» |
| Sem sessão | `/entrar?voltar=%2Fconta%2Fdefinir-senha` (router) |

## 3 · CM-03 · `/c/:id/campanha` — Membros (visão **mestre**)

| Elemento | Texto |
|---|---|
| `title` | «Membros · Mestral RPG» |
| Sub-abas (só mestre) | `Membros` (ativo) · `Convites` · `Ajustes` (`role="tablist"`; como hoje) |
| kicker | «Campanha · Membros» (sai o «só mestre» do kicker: a tela é de todos) |
| `h1` | **Membros** (`tabIndex=-1`) |
| Meta | «{N} membros · 1 mestre · {M} jogadores» (singular: «1 membro», «1 jogador»; 0: «0 jogadores») |
| Ação do cabeçalho (só mestre) | **[Ir para Convites]** → `/c/:id/campanha/convites` (secundário 48) |
| Lista (`ul` com `aria-label="Membros da mesa"`) — linha do mestre | avatar + «{nome} (você)» · meta «Mestre · desde {dd/mm/aaaa}» · selo `Mestre` (palavra) · sem botões |
| Linha do jogador | avatar + «{nome}» (se for você: «{nome} (você)») · meta «Jogador · desde {dd/mm/aaaa}» · linha de personagens «Personagem: {X}» / «Personagens: {X}, {Y}» (some se não há) · **[Transferir mestre]** (secundário 44/48; `aria-label` «Transferir mestre para {nome}») · **[Remover]** (destrutivo 48; `aria-label` «Remover {nome} da mesa») |
| Vazio (0 jogadores) | título «Convide seus jogadores para a mesa» · texto «O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.» · **[Ir para Convites]** (primário 48) |
| Confirmação inline de **remover** — `role="group"` | título «Remover {nome} da mesa?» · «{nome} perde o acesso a esta mesa agora.» · (com 1 personagem) «O personagem {X} fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.» · (2) «Os personagens {X} e {Y} ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.» · (3+) «Os personagens {X}, {Y} e mais {k} ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.» (`k` = total − 2; nunca enumerar só dois nomes quando há mais) · «As mensagens e rolagens que {nome} já mandou ficam no feed.» · «Para voltar, só com um convite novo.» · **[Cancelar]** (44, foco inicial) · **[Remover da mesa]** (destrutivo 48) · busy «Removendo…» |
| Confirmação inline de **transferir** — `role="group"` | título «Transferir mestre para {nome}?» · «{nome} passa a ser o mestre desta mesa e ganha as ações de mestre: convidar, remover e ajustes.» · «Você passa a ser jogador e continua na mesa. Seus personagens continuam seus.» · caixa **«Sair da mesa depois de transferir»** (desmarcada; ajuda «Seus personagens e as suas mensagens ficam na mesa.») · **[Cancelar]** (44, foco inicial) · **[Transferir mestre]** (primário 48) · busy «Transferindo…» |
| Bloco «Sair da mesa» — mestre **único** | `h2` «Sair da mesa» · «Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de mestre — precisa de outra pessoa na mesa — ou exclua a campanha.» · **[Abrir Ajustes]** → `/c/:id/campanha/ajustes` (secundário 48) |
| Bloco «Sair da mesa» — mestre com jogadores | `h2` «Sair da mesa» · «Você é o mestre desta mesa. Para sair, primeiro transfira o papel de mestre — toque em «Transferir mestre» ao lado do nome de quem fica no seu lugar.» (sem botão) |
| Sucesso ao remover | `role="status"` «{nome} não está mais na mesa.» (sem personagem) · com 1: «{nome} não está mais na mesa. O personagem fica na mesa.» · com 2+: «{nome} não está mais na mesa. Os personagens ficam na mesa.» (sem «dele», sem marca de gênero e sem enumerar nomes no status — a contagem por nome fica na confirmação) · foco no `h1` |
| Sucesso ao transferir (sem sair) | `role="status"` «Agora {nome} é o mestre desta mesa. Você passou a jogador.» · a tela passa a CM-04 · foco no `h1` |
| Sucesso ao transferir e sair | status/toast «Você transferiu a mesa para {nome} e saiu.» → `/campanhas` |
| Erro — remover (alerta na confirmação, `role="alert"`) | `404` «Essa pessoa já não está na mesa. A lista foi atualizada.» · `403` «Só o mestre da mesa faz isso.» · `429` «Muitas tentativas. Aguarde {N} s e tente de novo.» · offline «Remover precisa de conexão. Nada mudou.» · `5xx`/rede «Não consegui remover {nome} agora. Nada mudou. Tente de novo.» |
| Erro — transferir (`role="alert"`) | `404` «Essa pessoa já não está na mesa. A lista foi atualizada.» · `403` «Você não é mais o mestre desta mesa.» · `429` «Muitas tentativas. Aguarde {N} s e tente de novo.» · offline «Transferir precisa de conexão. Nada mudou.» · `5xx`/rede «Não consegui transferir agora. Nada mudou. Tente de novo.» |
| Carregando | esqueleto 5 linhas · `role="status"` «Carregando os membros» (`aria-busy`) |
| Erro de carga | «Não consegui carregar os membros.» · «Tente de novo em instantes.» · **[Tentar de novo]** |
| Offline (lista guardada) | «Sem conexão: esta é a última lista guardada no aparelho. Remover, transferir e sair precisam de conexão.» (botões `disabled`) |
| Campanha arquivada (DM-07, condicional) | selo «Arquivada» na meta/linha e no topo da confirmação; **(a)** remover/transferir/sair usam os mesmos literais desta seção (o selo fica visível); **(b)** se o dono congelar: ações `disabled` + «Esta mesa está arquivada. Para mexer nos membros, reabra a mesa em Ajustes.» |
| **Sai da tela** | o parágrafo de desenvolvimento «Remover um jogador: «O personagem dele fica na campanha; ele perde o acesso». O mestre não aparece com «Remover» para si mesmo. A senha do jogador…» (`Campanha.jsx:101-103`); o vazio antigo «Gere um link de convite e mande no grupo…» (`Campanha.jsx:77`) |

## 4 · CM-04 · `/c/:id/campanha` — Membros (visão **jogador**)

| Elemento | Texto |
|---|---|
| `title` / kicker / `h1` | «Membros · Mestral RPG» · «Campanha · Membros» · **Membros** |
| Meta | «{N} membros · 1 mestre · {M} jogadores» (idêntico a CM-03) |
| Sub-abas | **nenhuma** (o jogador vê só Membros; Convites/Ajustes seguem bloqueados com o aviso atual «Só o mestre da mesa faz isso.») |
| Lista | igual a CM-03, **sem botões** em nenhuma linha; o mestre leva o selo `Mestre`; você aparece com «(você)» |
| Bloco final `h2` «Sair da campanha» — texto | (com 1 personagem) «Você deixa de ver esta mesa e de receber as mensagens dela. Seu personagem {X} fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la. As mensagens e rolagens que você já mandou ficam no feed. Se voltar com um convite novo, usando a mesma conta, seus personagens voltam a ser seus.» · (2) «Seus personagens {X} e {Y} ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.» · (3+) «Seus personagens {X}, {Y} e mais {k} ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.» (`k` = total − 2) · (sem) «Você deixa de ver esta mesa e de receber as mensagens dela. As mensagens e rolagens que você já mandou ficam no feed. Para voltar, precisa de um convite novo.» · nota «Você continua com a sua conta — isto só sai desta mesa.» · **[Sair da campanha]** (destrutivo contorno 48; último bloco; nunca primário; nunca foco inicial) |
| Confirmação inline de sair — `role="group"` | título «Sair de «{mesa}»?» · «Você perde o acesso agora.» · (detalhe dos personagens e das mensagens, como acima) · «Para voltar, precisa de um convite novo — se voltar com a mesma conta, seus personagens voltam a ser seus.» · **[Cancelar]** (44, foco inicial) · **[Sair da campanha]** (destrutivo 48) · busy «Saindo…» |
| Sucesso | `role="status"` «Você saiu de «{mesa}»» → `/campanhas` (replace) |
| Erros (`role="alert"`) | `409` «Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.» (relê → CM-03) · `404` «Você já não está nesta mesa.» → `/campanhas` · `429` «Muitas tentativas. Aguarde {N} s e tente de novo.» · offline «Sair precisa de conexão. Nada mudou.» · `5xx`/rede «Não consegui sair agora. Nada mudou. Tente de novo.» |
| Carregando / erro de carga / offline | iguais a CM-03 |

## 5 · CM-05 · `/entrar?motivo=sessao` — estado de AV-01

| Elemento | Texto |
|---|---|
| `title` | «Entrar · Mestral RPG» (AV-01; sufixo global) |
| `h1` | **Entrar na mesa** (AV-01; foco inicial; `tabindex=-1`) |
| Aviso (`role="status"`, logo abaixo do `h1`) — título | «Sua sessão expirou.» (literal de U1; o card parafraseava «Sua sessão expirou — entre de novo») |
| Aviso — texto | «Entre de novo para continuar.» |
| Aviso — linha extra se `voltar` | «Depois de entrar, você volta para onde estava.» |
| Aviso — linha extra se `perdidos=N≥1` | N=1: «Você tinha 1 item ainda não enviado — ele não foi entregue.» · N≥2: «Você tinha {N} itens ainda não enviados — eles não foram entregues.» |
| Resto da tela | AV-01 como em U1: [Continuar com o Google], divisor «ou entre com e-mail e senha», E-mail, Senha [Mostrar], [Entrar], [Esqueci minha senha], [Criar conta], [Voltar ao convite] (quando `voltar` é de convite) |
| Sucesso do login | vai a `voltar` (sanitizado) ou `/campanhas` |
| `401 invalid_credentials` do login | «E-mail ou senha não conferem. Confira e tente de novo.» — **nunca** «sua sessão expirou» |
| Offline | «Entrar precisa de conexão. Tente de novo quando o sinal voltar.» (AV-01; campos preservados) |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» (AV-01) |
| **Sai da tela** | o toast «Sua sessão expirou.» duplicado (`AuthContext.jsx:111`) — o aviso é só o da tela |

## 6 · Lista de proibições na copy (grep de aceite)

Não pode aparecer no texto visível (`innerText`, `aria-label`, `title`, `og:*`): `login`, `logout`, `token`, `API`, `endpoint`, `payload`, `userId`, `401`, `403`, `404`, `409`, `429`, `500`, `invalid_*`, `email_taken`, `snake_case` (`gm_must_transfer`, `password_set`, `transfer_*`, `campaign_not_found`, `not_found`), `OAuth`, `callback`, «Minha conta» (título de tela), «deletar», «excluir usuário», «banir», «expulsar», «usuário», «0 usuários», «resetar», «desativar», «LGPD» (usar «Política de Privacidade»), «backup» (usar «cópias de segurança»), «banco de dados», «comitar», `mestral-rpg.fly.dev`, «landing page», «em breve», «em construção». (As mensagens novas de erro não usam «servidor»: dizem «Não consegui … agora. Nada mudou. Tente de novo.».)

## 7 · Textos que **saem** (estão no app hoje)

| Onde | Texto | Motivo |
|---|---|---|
| `Campanha.jsx:77` (vazio de Membros) | «Convide seus jogadores para a mesa» / «Gere um link de convite e mande no grupo. Quem entra pelo link cria a conta e cai direto na Mesa como Jogador.» | G1 trocou link por convite por e-mail (`ux\03:360` já manda o texto novo) |
| `Campanha.jsx:101-103` | parágrafo de desenvolvimento «Remover um jogador: «O personagem dele fica na campanha; ele perde o acesso»… A senha do jogador só é trocada por ele mesmo…» | texto de desenvolvedor; a consequência agora vive na confirmação inline |
| `Ajuda.jsx:111` | `[Trocar senha]` → `/redefinir-senha` | rota errada desde U1; o certo é `/trocar-senha` (AV-10) |
| `AuthContext.jsx:111` | toast «Sua sessão expirou.» | duplicado com o aviso de `/entrar?motivo=sessao` |
| `index.html:8` | `<title>Mestral RPG</title>` | vira o título da landing (H1 `03 §1.1`) |
| `index.html:9` | description antiga («Mestral RPG — mesa online de D&D 5e 2024 (SRD 5.2.1) em pt-BR: feed ao vivo, fichas, combate, caderno e biblioteca.») | vira a descrição da landing (H1) |
| `ux\03:434,880` e `ADR-0012:37` | «Sair: único lugar = `/campanhas`»; «sair da campanha pelo jogador» listado como corte; «transferir mestre fora» | **emenda** autorizada pelo card/dono: ver `08-handoff…` §2 |

## 8 · CM-OG · meta/OG literais (`<head>` estático de `app\web\index.html`)

| Tag | Valor literal |
|---|---|
| `html[lang]` | `pt-BR` (mantido) |
| `<title>` | `Mestral RPG — sua mesa de D&D 5e 2024 ao vivo` (H1 `03 §1.1`) |
| `<meta name="description">` | `Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, catálogo SRD e NPCs. No celular e sem sinal.` (H1 `03 §1.1`) |
| `<link rel="canonical">` | `https://mestral-rpg.com.br/` |
| `og:type` | `website` |
| `og:site_name` | `Mestral RPG` |
| `og:locale` | `pt_BR` |
| `og:title` | `Mestral RPG — sua mesa de D&D 5e 2024 ao vivo` |
| `og:description` | `Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, catálogo SRD e NPCs. No celular e sem sinal.` |
| `og:url` | `https://mestral-rpg.com.br/` |
| `og:image` | `https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png` |
| `og:image:secure_url` | `https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png` |
| `og:image:type` | `image/png` |
| `og:image:width` | `1200` |
| `og:image:height` | `630` |
| `og:image:alt` | `Símbolo do dado do Mestral e o nome Mestral RPG` |
| `twitter:card` | `summary_large_image` |
| `twitter:title` | `Mestral RPG — sua mesa de D&D 5e 2024 ao vivo` |
| `twitter:description` | `Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, catálogo SRD e NPCs. No celular e sem sinal.` |
| `twitter:image` | `https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png` |
| `twitter:image:alt` | `Símbolo do dado do Mestral e o nome Mestral RPG` |

**Cartão (a peça) — contrato de conteúdo:** arquivo `/og/mestral-rpg-1200x630.png`; 1200×630 px; PNG opaco (sem transparência), sRGB, ≤ 300 KB; contém **apenas** o símbolo `#i-dado` (mesmo traço do `<symbol id="i-dado">` de `index.html`, `:26`) e o wordmark **«Mestral RPG»**; fundo do tema escuro «Vela e tinta»; margem segura ≥ 64 px em todos os lados; símbolo + wordmark (em linha ou empilhados) dentro dos 90% centrais; wordmark com altura de caixa ≥ 60 px no arquivo (≥ 15 px numa prévia de 300×157) e dentro do recorte 1:1 central (630×630); contraste wordmark ≥ 4,5:1 e símbolo ≥ 3:1 contra o fundo; **sem** captura de tela, UI do app, mock, tagline, CTA, URL, QR, preço, selo de terceiro. Alt: «Símbolo do dado do Mestral e o nome Mestral RPG».

**O que aparece ao compartilhar (o que se espera ver):** cartão 1200×630 com o dado e «Mestral RPG»; ao lado/abaixo, o título «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» e a descrição «Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, catálogo SRD e NPCs. No celular e sem sinal.»; domínio `mestral-rpg.com.br`. Sem preview dinâmico por rota (`/convite/...` continua sem OG próprio — o convite é por e-mail, G1).

**Fora do OG:** `og:video`, `og:audio`, `article:*`, `fb:app_id`, `twitter:site` (não há conta), `robots` novo (H1/REV3-09), imagem clara, imagem com texto longo, logo do Google/Wizards, marca d'água, UTM.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> MC-01…MC-58 testáveis (tela, método, esperado, prioridade)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md
 -> Literais de meta/OG da landing (H1) — origem dos textos de §8
