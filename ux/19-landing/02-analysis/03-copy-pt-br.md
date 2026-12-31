# 03 · Copy PT-BR de mesa — landing, `/campanhas` vazia e convite colado

- **Card:** H1 · **Data:** 2026-12-30
- **Tom:** linguagem de mesa, não de software (`01-pesquisa.md:49`; `03:60-74`). «Você», voz ativa, frase curta, sem culpa, sem jargão de sistema, sem «login/cadastro/usuário».
- **Convenção:** `[texto]` = botão/link; «texto» = título/ajuda/mensagem; `{variável}` = dado do servidor ou digitado; `aria` = rótulo falado pelo leitor de tela. **Tudo aqui é final** exceto onde marcado **(opção)**.
- **Regra do modelo:** nunca «conta de mestre», «conta de jogadora», «você é mestre/jogador». «Mestre» e «Jogador» só como **papel de uma campanha** (cartão da campanha, «Você vira mestre da campanha que criar»).

## 0 · Vocabulário fixo (usar sempre assim)

| Use | Não use |
|---|---|
| **Conta**, **Sua conta**, **Criar conta**, **Entrar** | Registro, Cadastro, Usuário, Login, Sign up |
| **Mesa**, **Campanha**, **Campanhas** (lista), **Mestre**, **Jogador** (sempre de uma campanha) | «conta de mestre», «conta de jogador», «usuário mestre» |
| **Convite**, **link do convite** | Token, código, «magic link» |
| **Criar campanha**, **Criar minha primeira campanha** | «Nova campanha», «add campanha» |
| **Importar campanha** | «Importar JSON» (só no fluxo de importar) |
| **Mesa ao vivo**, **rolagem**, **ficha**, **perícia**, **NPC**, **SRD 5.2.1** | Feed, dashboard, build, personagem (para ficha), «back-end» |
| **Sem conexão / internet** | «Offline» na cara do usuário (só «offline» se a ajuda explicar), «rede caiu» |
| **Tela inicial** (instalar) | «baixe o app», «App Store», «Google Play» |

**Proibido no texto visível:** `token`, `setup`, `primeiro acesso`, `0 usuários`, `API`, `endpoint`, `login`, `logout`, `cadastro`, `usuário`, `email_taken`, `401/403/404/409/429/5xx`, `landing page`, `CTA`, `em breve`, `grátis`, `assinatura`, `plano`, `conta de mestre`, `conta de jogador`.

## 1 · L-01 · `/` — landing (deslogado)

### 1.1 `<head>` / meta

| Item | Conteúdo |
|---|---|
| `<html lang>` | `pt-BR` |
| `<title>` | **Mestral RPG — sua mesa de D&D 5e 2024 ao vivo** |
| `<meta name="description">` | «Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, catálogo SRD e NPCs. No celular e sem sinal.» |
| `<link rel="canonical">` | `https://mestral-rpg.com.br/` |
| Open Graph | `og:type=website` · `og:site_name=Mestral RPG` · `og:locale=pt_BR` · `og:title` = o título acima · `og:description` = a descrição acima · `og:url=https://mestral-rpg.com.br/` · `og:image=https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png` · `og:image:secure_url` (a mesma, https) · `og:image:type=image/png` · `og:image:width=1200` · `og:image:height=630` · `og:image:alt` «Símbolo do dado do Mestral e o nome Mestral RPG» · `og:image` é o **cartão de marca** 1200×630 (`ux/22-conta-membros-ui/og/mestral-rpg-1200x630.png`) — só símbolo + wordmark, nunca captura de tela/UI/ilustração (**emenda M3/MC-50**, LA-08 emendada em `06-criterios-aceite-la.md`) |
| Twitter | `twitter:card=summary_large_image` · `twitter:title` · `twitter:description` · `twitter:image` · `twitter:image:alt` — os mesmos literais (emenda M3) |
| `theme-color` | escuro `#12100d` (padrão; já em `index.html:7`); com o tema claro ativo, **obrigatório** trocar para `#ece3d0` **antes do paint** — o `tema.js` do `<head>` (`index.html:20`) aplica `data-tema` e o `meta[name=theme-color]` juntos (LA-16; não é «opcional») |
| `robots` | `index,follow` na raiz. **Sem LA próprio:** o app autenticado não é indexável na prática e o crawler que executa JS vê a landing, que é o público — a tag fica como sinal, não como critério (nota em LA-08; REV3-09) |

### 1.2 Cabeçalho, hero e prova

| Elemento | Texto / especificação |
|---|---|
| Barra do topo (herdada do `PublicShell`) | [◈ Mestral] (marca; `aria-label="Mestral — início"`; `href="/"`) · botão de tema (`aria-label` «Mudar para o tema claro» / «Mudar para o tema escuro», já em `BotaoTema`); **sem CTAs na barra** (os CTAs vivem no hero e no fecho) |
| Símbolo do hero | `#i-dado` (mesmo SVG da marca, `aria-hidden="true"`, decorativo) ao lado do `h1`/acima dele em 360 — **nenhum símbolo novo** (`ux\12`: «o símbolo é o existente») |
| Kicker | «D&D 5e 2024 · SRD 5.2.1» |
| `h1` | **Mestral RPG** |
| Frase de apoio (1 frase) | «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.» — **sem** «ao vivo» (diz uma vez só; o par «ao vivo / em tempo real» não se repete) |
| Ação primária | **[Criar conta]** → `/criar-conta` |
| Ação secundária | **[Entrar]** → `/entrar` |
| Linha do convite (texto, sem link) | «Recebeu um convite? Abra o link que chegou no seu e-mail.» |
| Prova visual — seção (só com capturas reais) | `h2`: «A mesa por dentro» · 2 figuras, 360×800, capturadas do app real (Mesa e Ficha): legenda 1 «Mesa: chat e rolagem ao vivo.» · legenda 2 «Ficha: CA, PV e perícias calculados.» · `alt` escrito no H3 a partir do que está visível na captura (sem inventar valores) |

### 1.3 Os 4 blocos — `h2` «O que tem na mesa»

| `h3` | Texto (final) |
|---|---|
| **Mesa ao vivo** | «Chat e rolagem em tempo real. Você rola em 1 toque e todo mundo vê a mesma expressão, os dados e o total — na hora, e fica registrado no feed.» |
| **Ficha que faz as contas** | «Fichas de D&D 5e 2024: CA, PV, iniciativa e perícias saem calculados. Comece por um modelo de personagem e role a perícia em 1 toque direto da ficha.» |
| **Regra à mão e NPCs da mesa** | «Magias, monstros, itens mágicos, equipamentos, classes e mais: 1.326 registros do SRD 5.2.1 no catálogo. NPCs da mesa com o que o mestre publicou; as notas dele ficam só com ele.» |
| **Sem sinal, a mesa continua** | «Instale na tela inicial. O que já carregou continua legível sem conexão; mensagens e rolagens esperam o sinal e sobem quando a internet voltar.» |

**Regra de verdade:** nenhuma promessa fora desta lista (sem mapa/grade, voz/vídeo, dado 3D, push, app nativo, PDF, level-up assistido, multissistema, tradução do SRD, «em breve»). Os números (1.326 registros; 14 tipos) vêm do SRD 5.2.1 em `00-inventario-funcional.md:26-46` e são texto estático.

### 1.4 Fecho e rodapé

| Elemento | Texto |
|---|---|
| Fecho `h2` | **Comece a sua mesa** |
| Fecho ações | **[Criar conta]** (primário) → `/criar-conta` · **[Entrar]** (secundário) → `/entrar` |
| Rodapé — links | [Licença e créditos] → `/licenca` · [Privacidade] → `/privacidade` · [Termos] → `/termos` |
| Rodapé — linha de crédito | «Mestral RPG · D&D 5e 2024 (SRD 5.2.1, CC BY 4.0). Não afiliado à Wizards of the Coast.» |

### 1.5 Estados da landing (copy)

| Estado | Texto |
|---|---|
| Boot (carregando sessão) | Símbolo + `role="status"` «Abrindo o Mestral…» (`aria-busy="true"` no bloco) — **sem** a landing e **sem** formulário |
| Offline (faixa sob o cabeçalho) | `role="status"` «Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.» |
| Erro de boot (5xx/sem rede) | Faixa com «Não consegui falar com o servidor agora. Tente de novo em instantes.» + **[Tentar de novo]** |
| Fim do boot sem sessão | Mostra L-01 (nada mais é anunciado) |

## 2 · L-02 · `/campanhas` vazia — conta nova (0 campanhas)

| Elemento | Texto |
|---|---|
| `title` | «Minhas campanhas · Mestral RPG» (como hoje) |
| `h1` | **Minhas campanhas** (`tabindex="-1"`, foco ao abrir) |
| Cartão de onboarding — `h2` | **Nenhuma campanha ainda** |
| Introdução | «Você ainda não está em nenhuma mesa. Peça um convite ao seu mestre ou crie a sua.» |
| **Caminho A** — `h3` | **Criar a sua mesa** |
| Caminho A — passos (`ol`) | 1. «Dê um nome à campanha.» · 2. «Convide os jogadores pelo e-mail.» · 3. «Abra a Mesa e role o primeiro d20.» |
| Caminho A — nota | «Você vira mestre da campanha que criar — e continua podendo jogar em outras.» |
| Caminho A — ação | **[Criar minha primeira campanha]** (primário, ≥ 48) → abre o diálogo «Criar campanha» |
| **Caminho B** — `h3` | **Entrar por convite** |
| Caminho B — texto | «O convite chega no seu e-mail, com um link para a mesa.» |
| Caminho B — ação | **[Tenho um convite]** (secundário, ≥ 48; `aria-expanded="false"` → `"true"`; `aria-controls="convite-colar"`) → expande L-03 |
| Terciário | «Já tem um arquivo do Mestral?» [Importar campanha] → `/campanhas/importar` |
| Diálogo «Criar campanha» (delta) | Texto: «Só o nome basta. A campanha nasce D&D 5e 2024, ativa, com você como mestre dela.» · campo «Nome da campanha» (`maxLength=120`) · [Cancelar] · [Criar campanha] |
| Erros do diálogo | vazio → «Dê um nome à campanha.» (existente) · offline → «Criar campanha precisa de conexão.» (existente) · `5xx` → «Não foi possível criar agora. Tente de novo em instantes.» |
| Carregando | `h1` + esqueleto de 3 cartões «Carregando suas campanhas» (existente) |
| Erro de carga | «Não consegui carregar suas campanhas.» + «Você continua na sua conta. Tente de novo em instantes.» + [Tentar de novo] (existente) |
| Offline sem cache | «Sem conexão e sem lista guardada neste aparelho.» + [Tentar de novo] (existente) |

**Textos que saem desta tela:** «Sua mesa ainda não tem campanhas» · «Crie a primeira campanha — só o nome basta. O resto já vem posto: D&D 5e 2024, ativo, você como mestre.» (substituídos).

## 3 · L-03 · bloco «Tenho um convite» aberto (estado de L-02)

| Elemento | Texto |
|---|---|
| Painel (`id="convite-colar"`) | aparece logo abaixo do botão [Tenho um convite]; ao abrir, o **foco vai para o campo** |
| Rótulo do campo | **Cole o link do convite** |
| Campo | `type="url"` (ou `text`), `inputMode="url"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`, `placeholder="https://mestral-rpg.com.br/convite/…"`, `maxLength=500`, sem `required` nativo (validação própria no submit) |
| Ajuda | «Pode colar o endereço inteiro ou só a parte que começa em /convite/.» |
| Ação | **[Abrir convite]** (primário, ≥ 48) — e Enter no campo |
| Lembrete | «Ainda não recebeu? Peça a quem te convidou para reenviar o convite.» |
| Erro 1 (vazio) | «Cole o link que veio no seu e-mail.» |
| Erro 2 (formato ou host) | «Esse link não parece um convite. Ele deve terminar em /convite/ seguido do código.» — formato inválido **ou**, em produção, URL absoluta com host diferente de `mestral-rpg.com.br`/`www.mestral-rpg.com.br` (`localhost` só vale em dev — `02` §3) |
| Sucesso | navega para `/convite/<token>` (a prévia IV-03/IV-06 diz se o convite vale) |
| Fechar | toca [Tenho um convite] de novo **ou pressiona `Esc`** (decisão do H1) → painel some, `aria-expanded="false"`, foco volta ao botão [Tenho um convite] (LA-21) |
| `aria` do erro | campo com `aria-invalid="true"` + `aria-describedby` apontando ajuda+erro; erro anunciado por `role="alert"` (ou o erro de campo já anunciado pelo padrão do DS) |

## 4 · L-04 e L-05 · `/campanhas` com mesas

| Elemento | Texto |
|---|---|
| Lista (existente) | cartão: nome da campanha · selo «Arquivada» se for o caso · meta «{Mestre|Jogador} · {sistema} · criada em {dd/mm/aaaa}» — **papel por campanha**, como hoje (`Publicas.jsx:571`) |
| Cabeçalho da tela (existente, ≥ 1 campanha) | [Criar campanha] · [Importar campanha] |
| **L-04 (só-jogadora)** — bloco compacto após a lista — `h2` | **Nenhuma campanha sua ainda** |
| L-04 — texto | «Peça um convite ao seu mestre ou crie a sua.» |
| L-04 — ação | **[Criar campanha]** (secundário, ≥ 44) → mesmo diálogo «Criar campanha» |
| **L-05 (mista)** | sem bloco novo: a lista já mostra as duas com «Mestre»/«Jogador» por cartão |
| Conta (existente) | avatar + nome + e-mail + [Sair]; rodapé existente «Sair é o único lugar de sair da conta. [Licença e créditos].» — sem mudança |

> Nenhum título diz «Suas mesas como mestre», «Mesas em que você joga», «Você é mestre/jogador». O papel vive no cartão/na meta.

## 5 · Setup aposentado (`/setup` e `/primeiro-acesso`)

**Não há copy nova** — as rotas só redirecionam (§`02` F-08). **Textos que saem do ar (nenhuma tela os mostra mais):**

| Texto antigo | Onde estava |
|---|---|
| «Sua mesa começa aqui» | `h1` do `PrimeiroAcesso` (`Publicas.jsx:68`) |
| «Você é o primeiro a chegar: crie a **conta de mestre**. Depois a mesa guia convite → ficha → primeira rolagem.» | `Publicas.jsx:70` |
| «Criar conta de mestre» | botão `Publicas.jsx:82` |
| «Primeiro acesso · 0 usuários» | kicker `Publicas.jsx:67` |
| «A mesa já está configurada. Entre com a sua conta.» / `?motivo=configurada` | `Publicas.jsx:101-102`; `router.js:89, 94` |
| «Já tem uma mesa configurada? Entrar.» | `Publicas.jsx:83` |
| «A mesa ainda não foi configurada. Criar a conta de mestre.» (link para `/primeiro-acesso`) | `Publicas.jsx:151` |

**Novo comportamento (sem texto):** `/setup` → `/criar-conta` (0 contas) ou `/entrar` (≥ 1), com `replace`. A primeira conta nasce em `/criar-conta` (AV-02, copy do U1 §2) e só vira mestre ao criar uma campanha (copy §1.3/L-02 «Você vira mestre da campanha que criar»).

## 6 · Checklist de copy (para o U6/H3)

- [ ] Títulos/botões/ajudas conferem **literalmente** com §1–§4 (acentos, travessões, vírgulas).
- [ ] A landing não contém: `preço`, `grátis`, `assinatura`, `plano`, `blog`, `contato`, `newsletter`, `em breve`, `usuário`, `login`, `cadastro`, `token`, `API`, `setup`.
- [ ] A landing não contém promessas fora de §1.3 (mapa, voz, 3D, push, app nativo, PDF, nível >1 assistido, multissistema, tradução do SRD).
- [ ] `/campanhas` vazia não contém: «conta de mestre», «conta de jogador», «Sua mesa ainda não tem campanhas», «você como mestre» (fora do diálogo novo «mestre **dela**»).
- [ ] `/campanhas` (com mesas) não contém «Você é mestre», «Você é jogador», «Suas mesas como mestre».
- [ ] Nenhuma tela alcançável contém «Primeiro acesso», «0 usuários», «conta de mestre» ou «A mesa já está configurada».

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Estrutura, foco, atributos, alvos e aria dos literais desta copy
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-02…LA-08, LA-17…LA-24, LA-31, LA-37 (literais e proibições)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Vocabulário herdado de AV-01/AV-02 (Entrar/Criar conta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> Literais do convite preservados (IV-03…IV-06)
