# 02 · Fluxos (`F-01…F-10`) e matrizes de estado

- **Card:** H1 · **Data:** 2026-12-30
- **Lê antes:** `01-mapa-telas-rotas-e-cortes.md` §1–4; `ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` (AV-01…AV-10); `ux\17-invite-email\02-analysis\02-fluxos-e-estados.md` (IV-03…IV-06).
- **Convenção:** `→` navegação; `[ ]` toque; `✓` fim feliz; `⟲` erro com saída; `replace` = `history.replaceState` (sem entrada no histórico).

## 0 · Regras que valem em todos os fluxos

1. **A landing nunca aparece para quem tem sessão.** O boot decide antes: com sessão, `/` nunca renderiza L-01 (só esqueleto neutro → destino).
2. **`/` deslogado nunca redireciona para `/entrar`.** O `?voltar=` continua existindo só para rotas protegidas (`/c/:id/*` etc.) — `/` não é protegida.
3. **`setupRequired` não gateia mais a entrada.** Com 0 contas, `/`, `/criar-conta`, `/entrar`, `/esqueci-senha` abrem normalmente; o redirect de `/setup` e `/primeiro-acesso` é o único lugar que lê `setupRequired` (além do próprio `criar-conta` do Auth v2, que não muda).
4. **Papel só existe dentro de uma campanha.** Nenhum fluxo promete papel global; nenhuma tela chama a pessoa de «mestre»/«jogadora» fora de um cartão de campanha.
5. **O link do convite é a única porta do jogador.** Nenhum campo/atalho de «convite» na landing; o campo de colar link vive na `/campanhas` vazia (`L-03`).
6. **O cliente nunca chama `POST /api/auth/setup`.**
7. **Estados ruins têm saída** (`Tentar de novo`, voltar, `Ir para …`) — como o resto do app (`AC-038`).
8. **O splash (C23) é irmão do app, não passo da landing.** No cold start ele aparece 1×/sessão, ≤ 1,2 s, sobre o app já montado (`ux\12`; `index.html:62-68`), dispensável por toque/Enter/Esc sem prender foco. A landing (ou o destino do logado) monta por baixo; o splash **não** é estado de boot, **não** é «frame da landing» no MED-BOOT (LA-12) e **não** precede o `h1` focado (LA-35).
9. **Offline na raiz tem 2 ramos** (F-07 ⟲): com sessão guardada válida neste aparelho o app reabre em cache; sem sessão guardada, landing + faixa de estado. Os dois nunca se misturam.
10. **O boot tem teto de 10 s** (LA-15) e tem dono: **`AuthContext.iniciar`** (e `Campanhas.carregar` na lista). Ao estourar, aborta e vira `erro` → estado de erro de boot (LA-14) com [Tentar de novo]. `App` não dispara timeout próprio.

## 1 · Fluxos

### `F-01` · Visitante deslogado → landing → Criar conta → `/campanhas` vazia
1. Abre `https://mestral-rpg.com.br/` → boot (esqueleto neutro «Abrindo o Mestral…») → sem sessão → **L-01**. No cold start o **splash** (C23, 1×/sessão, ≤ 1,2 s, `index.html:62-68`) é irmão do app: aparece por cima e sai sozinho (ou por toque/Enter/Esc) sem roubar foco; o `h1`/CTAs da landing já estão por baixo; **não conta no MED-BOOT** (LA-12, §0.8).
2. Toca **[Criar conta]** (primário) → `/criar-conta` (AV-02).
3. Preenche Nome · E-mail · Senha (ou **[Continuar com o Google]**) → `202` → `/criar-conta/enviado` (AV-03) com o e-mail em memória.
4. Abre o link do e-mail → `/confirmar-email?token=…` (AV-06) → sessão aberta → `/campanhas`.
5. **L-02** (0 campanhas): «Nenhuma campanha ainda» + os dois caminhos.
`✓` Conta pronta, sem campanha, sem papel. **Sem tela de setup em lugar nenhum.**
`⟲` boot sem resposta por **10 s** (dono do teto: `AuthContext.iniciar` — §0.10) → erro de boot: a raiz mostra a landing + faixa «Não consegui falar com o servidor agora. Tente de novo em instantes.» + [Tentar de novo] (LA-14/LA-15); nada de spinner infinito.

### `F-02` · Visitante deslogado → landing → Entrar → app
1. `/` → **L-01** → **[Entrar]** → `/entrar` (AV-01).
2. Google ou E-mail + Senha → `200` → `/campanhas` (ou `?voltar=` interno, se veio de rota protegida).
3. Se 0 campanhas → **L-02**; se só-jogadora → **L-04**; se mista → **L-05**; se ≥ 1 com papel único → lista (e segue).
`✓` Dentro do app. `?motivo=configurada` não existe mais; `sessao`/`senha`/`saiu` continuam.

### `F-03` · Conta nova → «Criar minha primeira campanha» → vira mestre daquela campanha
1. **L-02** → toca **[Criar minha primeira campanha]** (primário) → abre o diálogo «Criar campanha» (só o nome; `maxLength=120`), foco no campo «Nome da campanha».
2. Lê os 3 passos (visíveis antes de digitar): «1. Dê um nome à campanha. 2. Convide os jogadores pelo e-mail. 3. Abra a Mesa e role o primeiro d20.»
3. Digita o nome → **[Criar campanha]** → `POST /api/campaigns` → `201` → `→ /c/:id/mesa` com o cartão «Próximo passo» (passo 1 = convidar pelo e-mail, IV-01).
`✓` A conta agora é **mestre daquela campanha** (e só dela). Em `/campanhas` o cartão mostra «Mestre».
`⟲` vazio → «Dê um nome à campanha.»; offline → «Criar campanha precisa de conexão.»; `5xx` → mensagem do bloco de erro do diálogo (existente).

### `F-04` · Conta nova → «Tenho um convite» → cola o link → aceita → Mesa
1. **L-02** → toca **[Tenho um convite]** → expande **L-03**; foco vai para «Cole o link do convite».
2. Lê a explicação («O convite chega no seu e-mail, com um link para a mesa. Se você já tem o link, cole aqui.») e cola o endereço inteiro ou `/convite/<token>`.
3. Toca **[Abrir convite]** (ou Enter) → navega para `/convite/<token>` (prévia, IV-03).
4. Prévia: vê mesa, papel **Jogador**, Para mascarado, validade, quem convidou → **[Aceitar convite]** → IV-04 (ou **[Já tenho conta — entrar]** → `/entrar?voltar=/convite/<token>`).
5. Aceite com conta nova → `201` → `/c/:id/mesa` (direto, IV-20); a `/campanhas` passa a listar a mesa como «Jogador».
`✓` A conta é **jogadora daquela campanha**.
`⟲` link vazio/estranho → **não navega** e mostra erro inline (LA-23); token inválido/expirado → IV-06 («Este convite não vale mais» + «Peça a quem te convidou um novo convite pelo e-mail.»); offline na prévia → mensagem de IV-29 + [Tentar de novo].

### `F-05` · Conta só-jogadora volta ao app
1. `/` com sessão e ≥ 1 campanha → **regra do logado**: exatamente 1 campanha ativa → `/c/:id/mesa` (se é a que ela joga, cai direto na Mesa); 0 ou ≥ 2 ativas → `/campanhas`.
2. Em `/campanhas` (**L-04**): lista com as mesas dela, cartão «Jogador» em cada; bloco «Nenhuma campanha sua ainda» + «Peça um convite ao seu mestre ou crie a sua.» + **[Criar campanha]**.
3. Tocar **[Criar campanha]** → mesmo diálogo de F-03 → `/c/:id/mesa` como mestre da nova. Não quer criar → fecha o app; as mesas dela continuam onde estavam.
`✓` Nada de papel global; nenhum beco.

### `F-06` · Conta mista volta ao app
1. `/` com sessão → exatamente 1 campanha ativa → Mesa; 0 ou ≥ 2 ativas → `/campanhas`.
2. **L-05**: a mesma lista mostra a mesa em que é «Mestre» e em que é «Jogador» (papel em cada cartão; mais recente primeiro); nenhum bloco «Nenhuma campanha sua ainda» (ela tem uma).
3. Abre a mesa que quiser → `/c/:id/mesa`.
`✓` As duas aparecem; o papel é lido por cartão.

### `F-07` · Logado abre `/` (PWA, atalho, digitação) → app direto, sem landing
1. Abre `/` com cookie válido → boot (esqueleto neutro «Abrindo o Mestral…»).
2. Resolve sessão + campanhas → 0 ou ≥ 2 campanhas ativas (`status !== 'archived'`) → `/campanhas`; exatamente 1 ativa → `/c/<idDaAtiva>/mesa` (`replace`).
3. Em nenhum frame a landing aparece; **Voltar** sai do app/volta à origem anterior, não à landing.
`⟲` sessão expirada (401/4401) → sem sessão → rende a **L-01** (não `/entrar`: a raiz é pública). Quem estava no meio de uma rota protegida continua indo para `/entrar?motivo=sessao&voltar=…` (regra existente).
`⟲` **offline na raiz — 2 ramos explícitos** (quem decide é o boot real, `AuthContext.jsx:63-72`):
   - **(a) há sessão guardada válida neste aparelho** → o boot **reabre o app em cache** (`user` + `campanhas` restaurados, `offlineBoot=true`): em `/` vale LA-11 **com as `campanhas` do cache** (1 ativa → Mesa; 0/≥ 2 ativas → `/campanhas`); a **landing nunca aparece**; `/c/:id/mesa` em cache e a fila de mensagem/rolagem continuam como hoje.
   - **(b) não há sessão guardada** (aparelho novo, sessão limpa) → **L-01** + faixa de estado: LA-13 (shell abriu do cache, offline) ou LA-14 («Não consegui falar com o servidor agora.» + [Tentar de novo], se o boot falhou sem cache); `/`, `/setup` e `/primeiro-acesso` nunca mostram o setup antigo.
   Em ambos os ramos o `App.jsx:180-182` (`auth.erro && raiz` → `<PrimeiroAcesso/>`) **é removido** — o U5 troca pelo ramo (b) + LA-14 (prova).

### `F-08` · `/setup` ou `/primeiro-acesso` (link antigo, favorito, e-mail) 
1. Abre `/setup` (ou `/primeiro-acesso`).
2. Boot resolve `setupRequired`:
   - **true (0 contas)** → `/criar-conta` (`replace`)
   - **false (≥ 1 conta)** → `/entrar` (`replace`)
3. Nenhum formulário antigo é renderizado; nenhuma chamada a `POST /api/auth/setup`.
`⟲` se o boot falhar (offline/5xx): mostra o estado de erro padrão da tela (esqueleto + «Tentar de novo») — nunca o formulário antigo.
`✓` O link antigo leva a algo útil em qualquer um dos dois casos.

### `F-09` · Primeira conta de uma instância vazia
1. Instância com 0 contas; `/` → **L-01** (landing; não há mais «primeiro acesso»).
2. **[Criar conta]** → `/criar-conta` (AV-02) → ativação por e-mail (AV-03 → AV-06) → `/campanhas` **L-02**.
3. Cria a 1ª campanha (F-03) → é **mestre dela**.
`✓` A primeira conta do servidor nasce igual a qualquer outra — nada de «conta de mestre»; é mestre só depois de criar a campanha.
`⟲` sem provedor de e-mail ativo, o link de ativação não chega → DL-02 (dono/U4); a UX não cria um caminho de exceção.

### `F-10` · Visitante com convite (e-mail) → `/convite/<token>` direto
1. Abre o link do e-mail (domínio canônico) → `/convite/<token>` (IV-03) — **não passa pela landing** e não é redirecionado para `/`.
2. Prévia → aceite → `/c/:id/mesa` (IV-04/IV-20) **ou** com sessão → [Entrar nesta mesa] etc. (IV-05).
3. A marca «Mestral — início» do topo leva a `/` (landing se deslogado; app se logado).
`✓` Nada do fluxo do convite muda (G1/G2). `⟲` token inválido → IV-06 (404 único); `/convite` sem token → IV-06 variante.

## 2 · Matrizes de estado

### 2.1 L-01 landing (`/` deslogado)

| Estado | Quando | O que aparece | Ação |
|---|---|---|---|
| **Boot** | `auth.carregando` (checando sessão/status) | esqueleto neutro centrado: símbolo `#i-dado` + `role="status"` «Abrindo o Mestral…»; `aria-busy="true"`; **não** a landing nem formulário. No cold start o splash (C23, 1×/sessão, ≤ 1,2 s) pode estar por cima — é irmão do app, não é o estado de boot e não conta como frame da landing (LA-12) | espera; sem botão |
| **Padrão** | boot ok, sem sessão | hero (símbolo, kicker, `h1` «Mestral RPG», 1 frase, [Criar conta] + [Entrar], linha do convite) · prova (se houver captura real) · 4 blocos · fecho (2 CTAs) · rodapé | CTAs, tema, links legais |
| **Offline** | sem rede, sessão sabida como ausente (ou cache do shell) | landing **inteira** (conteúdo é estático) + faixa `role="status"` sob o cabeçalho: «Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.» | CTAs continuam; clicar leva a `/entrar` ou `/criar-conta`, que dizem «precisa de conexão» (Auth v2) |
| **Erro de boot** | `/api/auth/me` ou `/api/auth/status` falham (5xx) ou sem rede sem cache de sessão | landing inteira + faixa com «Não consegui falar com o servidor agora. Tente de novo em instantes.» + **[Tentar de novo]** (recheca o boot) | tentar de novo |
| **Carregando longo** | boot > 10 s | vira **Erro de boot** com [Tentar de novo] (nada de spinner infinito). **Dono do teto: `AuthContext.iniciar`** (timer/abort de 10 s sobre `/status` → `/me` → `/campaigns`; `App` não dispara timeout próprio) — LA-15 | tentar de novo |
| **Tema** | dispositivo claro/escuro | nasce no tema certo (antes do paint, `tema.js`), alternador no cabeçalho | alternar tema persiste |

> A landing **não tem** estado vazio nem formulário próprio: não há campo para validar, nem dado remoto para popular. Os 4 blocos e os CTAs não somem se a rede oscilar.

> **Offline com sessão guardada não é estado da landing:** o boot reabre o app em cache (`AuthContext.jsx:63-72`; F-07 ramo (a)) e a **landing nunca aparece** — vale LA-11 com as `campanhas` do cache.

### 2.2 L-02 / L-03 `/campanhas` vazia

| Estado | Quando | O que aparece | Ação |
|---|---|---|---|
| **Carregando** | `GET /api/campaigns` em voo | `h1` «Minhas campanhas» + esqueleto de 3 cartões «Carregando suas campanhas» (existente) | espera |
| **Vazia (L-02)** | carga ok, 0 campanhas | cartão «Nenhuma campanha ainda» + «Você ainda não está em nenhuma mesa. Peça um convite ao seu mestre ou crie a sua.» + bloco A (**[Criar minha primeira campanha]** + 3 passos + «Você vira mestre da campanha que criar — e continua podendo jogar em outras.») + bloco B (**[Tenho um convite]** + explicação + «O convite chega no seu e-mail, com um link para a mesa. Se você já tem o link, cole aqui.») + terciário [Importar campanha] | criar / colar link / importar |
| **L-03 aberto** | tocou [Tenho um convite] | `aria-expanded=true`; painel com rótulo «Cole o link do convite», campo `type=url` (ou `text` + `inputmode=url`) `autocomplete=off` `spellcheck=false` `placeholder="https://mestral-rpg.com.br/convite/…"`, ajuda «Pode colar o endereço inteiro ou só a parte que começa em /convite/.», **[Abrir convite]** (≥ 48) + «Ainda não recebeu? Peça a quem te convidou para reenviar o convite.»; foco no campo | colar → Enter/[Abrir convite] |
| **L-03 erro** | vazio ou link não-convite | erro inline sob o campo (`aria-invalid=true`, `aria-describedby`), foco no campo, **nada navega e nenhuma requisição sai** | corrigir |
| **L-03 colapsado** | tocou [Tenho um convite] de novo **ou pressionou `Esc`** | painel some, `aria-expanded=false`, foco volta ao botão [Tenho um convite] (LA-21) | — |
| **Erro de carga** | `GET /api/campaigns` falha | bloco de erro existente «Não consegui carregar suas campanhas.» + texto + [Tentar de novo]; **não** mostra L-02 por engano | tentar de novo |
| **Offline** | sem rede, lista não carregada | estado de erro existente «Sem conexão e sem lista guardada neste aparelho.»; L-02 só aparece com carga válida | tentar de novo |
| **Offline com lista em cache** | sem rede, há lista guardada | lista em cache com selo (existente); [Criar campanha]/[Importar] dizem que precisam de conexão; o bloco L-03 abre e o link colado leva à prévia, que diz que precisa de conexão | ler / abrir mesa em cache |
| **Criar (diálogo)** | aberto por qualquer caminho | diálogo existente «Criar campanha» (1 campo, [Cancelar] [Criar campanha]); `aria`/`Esc` existentes; offline → erro no diálogo | criar |
| **Importar** | [Importar campanha] | `/campanhas/importar` (existente) | — |

### 2.3 L-04 só-jogadora e L-05 mista (`/campanhas` com ≥ 1 campanha)

| Estado | Que conta | O que aparece | Ação |
|---|---|---|---|
| **L-04** | ≥ 1 campanha como `player`, **0** como `gm` | cabeçalho da lista existente ([Criar campanha] + [Importar campanha]) · lista com o papel «Jogador» em cada cartão · **bloco compacto** «Nenhuma campanha sua ainda» + «Peça um convite ao seu mestre ou crie a sua.» + **[Criar campanha]** (secundário ≥ 44; abre o mesmo diálogo) | abrir mesa / criar / importar |
| **L-05** | ≥ 1 como `gm` **e** ≥ 1 como `player` | lista única, cada cartão com o papel daquela mesa («Mestre»/«Jogador»), ordem existente (mais recente primeiro); **sem** o bloco «Nenhuma campanha sua ainda» | abrir mesa / criar / importar |
| **Outras** | só `gm` (ou só `player` com ≥ 1) | lista existente (sem bloco novo para só `gm`) | abrir mesa / criar / importar |
| **Offline / erro / carregando** | — | exatamente os estados de hoje (selo de cache, bloco de erro, esqueleto) — sem mudança | — |

> «Só-jogadora» é derivado no cliente de `campanhas.every(c => c.role === 'player')` com `campanhas.length > 0`. Não existe campo de papel da conta.

### 2.4 `/setup` e `/primeiro-acesso` (aposentadas)

| Estado | `setupRequired` | Resultado |
|---|---|---|
| boot ok | `true` | `→ /criar-conta` (`replace`; sem aviso/toast) |
| boot ok | `false` | `→ /entrar` (`replace`; sem `?motivo=configurada`, sem toast) |
| boot em voo | — | esqueleto neutro (≤ o boot normal); nunca o formulário antigo |
| boot falhou (offline/5xx) ou estourou o teto de 10 s (LA-15) | desconhecido | esqueleto → bloco de erro com [Tentar de novo] (vira o estado erro do boot; nunca o formulário) |

## 3 · Regra do campo «Cole o link do convite» (L-03)

**Como interpretar o que foi colado `[D]`:** (a) `trim`; (b) se começa com `http://` ou `https://`, interpretar com `new URL`; a navegação usa **só** o `pathname` (nunca sai para outro origin — sem open redirect) e o **host precisa ser o do Mestral** (`mestral-rpg.com.br` ou `www.mestral-rpg.com.br`); **em dev** (página servida de `localhost`/`127.0.0.1`) `localhost`/`127.0.0.1` com qualquer porta também é aceito — **`localhost` não vale em produção** (REV3-06); (c) se começa com `/`, usar como caminho (relativo, vale em qualquer host); (d) caso contrário → **inválido**. Um caminho válido é `/convite/<token>` (barra final opcional; sufixo `/aceitar` opcional → usa só o `<token>`), com `<token>` = 1+ caracteres `[A-Za-z0-9_-]` (formato atual: 43 caracteres base64url — `invites.route.js:90`), `decodeURIComponent` antes de navegar para `/convite/<token>`.

**O que NÃO se faz aqui:** não se chama `GET /api/invites/:token`; não se valida a existência; não se mostra nome de mesa; não se aceita outro caminho (ex.: `/c/1/mesa`). Quem diz se o convite vale é a **prévia** (IV-03/IV-06).

| Entrada colada | Mensagem inline | Navega? |
|---|---|---|
| vazio / só espaços | «Cole o link que veio no seu e-mail.» | não |
| `abc`, `https://mestral-rpg.com.br/`, `https://mestral-rpg.com.br/convite/`, `/convite/`, `/c/1/mesa`, `https://x.com/convite/<token>` (host não é o do Mestral), `http://localhost:3000/convite/<token>` **em produção** | «Esse link não parece um convite. Ele deve terminar em /convite/ seguido do código.» | não |
| `https://mestral-rpg.com.br/convite/AbC_123-xyz` · `https://www.mestral-rpg.com.br/convite/AbC_123-xyz` · `/convite/AbC_123-xyz` · `/convite/AbC_123-xyz/` · `/convite/AbC_123-xyz/aceitar` · (**em dev**, `http://localhost:3000/convite/AbC_123-xyz`) | — | sim, `/convite/AbC_123-xyz` |

`Enter` no campo com valor inválido → erro inline (não navega); com valor válido → navega.

## 4 · Precedência dos redirects (resumo para U4/U5)

1. `auth.carregando` → esqueleto de boot (nenhum redirect ainda).
2. `usuario` presente:
   - rota `raiz` → **exatamente 1 campanha ativa** (`status !== 'archived'`; `checarAcesso` recebe `{id, role, status}`) → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 ativas → `/campanhas` (vale igual com as `campanhas` do cache no offline — F-07 ramo (a)).
   - rotas públicas de auth (`entrar`, `criar-conta*`, `esqueci-senha*`, `redefinir-senha`, `confirmar-email`) → `/campanhas` (regra Auth v2; exceto `/convite/:token` com sessão, que continua mostrando a prévia).
   - `/setup`, `/primeiro-acesso` → `/entrar` (regra do aposentado, antes de qualquer outra).
3. Sem usuário:
   - rota `raiz` → **landing** (nenhum redirect).
   - `/setup`, `/primeiro-acesso` → `setupRequired` ? `/criar-conta` : `/entrar` (`replace`).
   - rota protegida → `/entrar?voltar=<caminho>` (regra existente; `/` nunca é `voltar`).
   - `/entrar` com `?motivo=configurada` → ignora o motivo (texto removido) e mostra AV-01 normal.
4. Com `setupRequired=true` e sem usuário: **nada** além do item 3 redireciona; `/entrar`, `/criar-conta`, `/esqueci-senha` abrem normalmente.

## 5 · O que não muda (não regride)

- `/convite/:token` e `/convite/:token/aceitar` (IV-03…IV-06) — inclusive conta nova caindo direto na Mesa sem passar por `/campanhas`.
- `/entrar?voltar=` interno (`/…`, nunca `//`); `/entrar?motivo=sessao|senha|saiu`; `/entrar?erro=google_*`.
- `/campanhas` com ≥ 1 campanha: lista, ordem, selo «Arquivada», cartão da conta e [Sair].
- `/campanhas/importar` e o atalho [Importar campanha].
- Splash (cold start, 1× por sessão, ≤ 1,2 s, `index.html:62-68`) — é **irmão do app** (por cima; a landing ou o destino do logado monta por baixo); não muda (`ux\12`) e **não conta** como frame da landing no MED-BOOT (LA-12) nem precede o `h1` focado.
- PWA: `start_url: /`; offline do shell; fila de mensagem/sussurro/rolagem.
- `/licenca`, `/privacidade`, `/termos`, `/documentos`.

## 6 · O que o servidor não sabe (não inventar)

- **Não há papel de conta.** Só-jogadora/mista são derivados da lista de campanhas — não existe «tipo de usuário».
- **Não há contagem de contas exposta** ao cliente além de `setupRequired` (0 × ≥ 1) — a landing não mostra número nenhum.
- **Não há verificação de link de convite fora da prévia** — o campo de colar só navega.
- **A landing não consulta catálogo nem API de conteúdo** (catálogo exige login — `catalog.route.js:35`); os números (1.326 registros, 14 tipos) são texto estático do SRD 5.2.1 (`00-inventario-funcional.md:26-46`).
- **Sem campo global de papel em `/api/auth/me`, não há como filtrar «minhas campanhas como mestre» sem a própria lista** — e o desenho não pede esse filtro.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Telas L-01…L-05, rotas, redirects e cortes cobrados por F-01…F-10
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md
 -> Literais de cada estado e mensagem citada aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-11…LA-15, LA-21…LA-25, LA-30…LA-34 que provam estas regras
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> Fluxos IV-03…IV-06 preservados no F-04/F-10
