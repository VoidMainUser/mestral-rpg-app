# 01 · Modelo de papéis, mapa de telas/rotas (L-01…L-05), deltas e cortes

- **Card:** H1 · **Data:** 2026-12-30
- **Lê antes:** `ux\03-arquitetura-informacao.md` §2.1 (`:106-171`), §3.7 (`:321-344`), §7 (`:423-441`), §8.1 (`:448-470`); `ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md:24-52` (AV-01/AV-02 e a regra do roteador); `ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md` (IV-03…IV-06); `app\web\src\router.js:83-116`; `Publicas.jsx:492-611`.
- **Convenção:** `→` navegação; `[ ]` ação/toque; `[V]` = fato lido (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão desta análise (H1); `[NV]` = não verificado.

## 1 · Modelo de papéis — decisão do orchestrator, ratificada com uma ressalva de rota

**Decisão ratificada `[D]`:** **conta = identidade sem papel fixo; papel é por campanha.**

| Regra | Consequência |
|---|---|
| Quem **cria** uma campanha é **mestre dela** (`role='gm'` naquela campanha) | `POST /api/campaigns` já grava o criador como `gm` (membro da campanha — `ADR-0011:30` «papéis fixos `gm`/`player`» é **por campanha**, não da conta) |
| Quem **aceita** um convite é **jogador dela** (`role='player'` naquela campanha) | `accept`/`join` já gravam `player` (`invites.route.js:147-192`; `ADR-0012:18-25`); o aceite continua caindo direto na Mesa (IV-20/AC-198) |
| A **mesma conta** pode ser mestre numa mesa e jogadora noutra | a lista `/campanhas` mostra cada campanha com o papel daquele cartão (`Publicas.jsx:571`: «Mestre»/«Jogador» por cartão) |
| **Cadastrar-se não faz ninguém mestre** | `/criar-conta` (AV-02) cria só a identidade; sem campanha, a conta não tem papel nenhum; o papel nasce no ato de criar ou aceitar |
| O **servidor** não muda o modelo | `campaign_members.role` já é por campanha (`001-init.sql:33`, `access.js:27`); `GET /api/auth/me` devolve a conta sem papel global — confirmar em U4 que nenhum campo global de papel é exposto/acrescentado |
| O **copy** nunca dá papel global à conta | proibido «conta de mestre», «conta de jogador», «você é mestre/jogador» fora de um cartão de campanha; permitido «Mestre»/«Jogador» **no cartão daquela campanha** e «Você vira mestre da campanha que criar» (per-campanha) |
| **Setup do primeiro mestre sai de cena** | a 1ª conta nasce pelo cadastro comum; `/setup` e `/primeiro-acesso` redirecionam; nenhuma tela diz «crie a conta de mestre» |

**Ressalva de rota (único ajuste ao enunciado do card) `[D]`:** o enunciado diz `/setup` → `/cadastrar`. O Auth v2 (U1) já fixou a rota pública de cadastro como **`/criar-conta`** (AV-02, `ux\13\…\01:30`; aplicada em `03:160`, `08:239` e `14`/`18`). **Em vez de criar uma segunda rota de cadastro**, mantém-se **`/criar-conta`** como a rota canônica e o redirect de `/setup` aponta para ela. `/cadastrar` **não** é rota (DL-01). `/setup` é o nome do endpoint (`POST /api/auth/setup`) e do pedido do dono; **`/primeiro-acesso`** é a rota do protótipo atual (`router.js:54`). **As duas são a mesma entrada aposentada** e recebem o mesmo redirect (§3).

**Como nasce a primeira conta de uma instância vazia `[D]`:** com `setupRequired=true` (0 contas), `/` mostra a **landing**; [Criar conta] → `/criar-conta` (AV-02: Nome, E-mail, Senha ≥ 10, ou Google) → `/criar-conta/enviado` (AV-03, link vale 24 h) → link do e-mail → `/confirmar-email?token=…` (AV-06) → `/campanhas` **vazia** → [Criar minha primeira campanha] → nome → `/c/:id/mesa` como **mestre daquela campanha**. Ninguém é «mestre» antes disso. Nota operacional: esse caminho depende do provedor de e-mail do Auth v2 (Resend — `ADR`/U1 D-02 ≈ DL-02); ver `07-decisoes-abertas.md`.

## 2 · A landing é uma tela nova em `/`: alternativas e a escolhida

| Opção | Caminho | Por que não / por que sim |
|---|---|---|
| A. **`/` = landing (deslogado) + redirect (logado)** | `mestral-rpg.com.br/` | **Escolhida.** É onde o dono pediu os botões Entrar/Criar conta; é a raiz do domínio canônico e o `start_url` do PWA (`manifest.webmanifest:8`). Deslogado é porta de entrada; logado cai no app sem ver a landing. Zero rota de marketing paralela. |
| B. Landing em `/bem-vindo` (ou subdomínio `www`/site à parte) e `/` continua roteador para `/entrar` | `/` → `/entrar` | **Não.** O visitante deslogado que digita o domínio precisa ver o que é o produto antes do login («cadastro antes do valor» é anti-meta — `01-pesquisa.md:56`). Dois domínios quebrariam o canônico (`docs\operacao\dominio.md:12`: apex canônico, `www` → 301). |
| C. Landing como tela separada só para campanha paga/anúncio (`/?landing=1`) | — | **Não.** Porta dos fundos; o visitante comum de `mestral-rpg.com.br` continuaria caindo no login. |
| D. Sem landing; melhorar `/entrar` com texto de venda | — | **Não.** `/entrar` é uma tela de 2 campos e 1 ação; enfiar 4 blocos ali quebra o propósito único (`03` §1) e não tem lugar para prova visual nem rodapé legal. |

**Decisão `[D]`:** `/` deslogado renderiza a **landing (L-01)** para qualquer `setupRequired` (0 contas ou não). `/` com sessão **redireciona** (§3). `/entrar` e `/criar-conta` continuam sendo as telas do Auth v2 (AV-01/AV-02), com a marca do topo apontando **sempre** para `/` (`to="/"`; delta em `Shells.jsx:39`, §5 — hoje é `to={auth.user ? '/campanhas' : '/'}`). Logado, clicar na marca leva a `/`, e a regra do H1 (§3) decide o destino: 1 campanha ativa → `/c/:id/mesa`; 0/≥ 2 ativas (ou só arquivadas) → `/campanhas` (REV3-02).

## 3 · Rotas e redirects (estado depois do H1)

| Rota | Quem chega | Depois do H1 | Observação |
|---|---|---|---|
| `/` | **deslogado** (0 contas ou não) | **L-01 landing**; `title` da landing; `authorized`? não; `setupRequired` não muda nada | nunca chama `POST /api/auth/setup`; o boot de sessão (`/api/auth/me` + `/api/auth/status`) decide logado × deslogado |
| `/` | **logado** | **exatamente 1 campanha ativa → `/c/<idDaAtiva>/mesa`**; 0 ou ≥ 2 ativas → `/campanhas`; `replace` | nunca renderiza a landing (LA-11/LA-12). «Ativa» = `status !== 'archived'`; conta-se o **nº de ativas** (0 ativas → `/campanhas`: 0 campanhas ou só arquivadas; 1 ativa, mesmo com arquivadas ao lado → Mesa da ativa; ≥ 2 ativas → `/campanhas`). Offline com sessão guardada, a regra vale com as `campanhas` do cache (F-07 ramo (a)) |
| `/criar-conta` (+ `/enviado`, `/confirmar-email`) | deslogado | **AV-02/AV-03/AV-06** (Auth v2, sem mudança) | destino de [Criar conta] na landing e da linha «Criar conta» do login |
| `/entrar` | deslogado | **AV-01** (Auth v2); ganha só o retorno natural pela marca → `/` | `?motivo=configurada` **deixa de existir** (nenhum produtor); demais `motivo`/`erro`/`voltar` intactos |
| `/setup` *(aposentada)* | qualquer | **0 contas → `/criar-conta`**; **≥ 1 conta → `/entrar`**; `replace` | sem tela, sem formulário, sem query preservada; nunca chama `/api/auth/setup` |
| `/primeiro-acesso` *(aposentada)* | qualquer | idem `/setup` | mesmo tratamento (rota do protótipo/`router.js:54`) |
| `/convite/:token` (+ `/aceitar`) | qualquer | **IV-03…IV-06** (G1/G2, sem mudança) | continua público, fora do shell; não passa pela landing |
| `/licenca`, `/privacidade`, `/termos`, `/documentos` | qualquer | sem mudança | links do rodapé da landing |
| `/campanhas` | logado | **L-02/L-03** (vazia), **L-04** (só-jogadora), **L-05** (mista) ou lista de hoje | `/campanhas/importar` continua (terciário na vazia) |
| `/esqueci-senha`, `/esqueci-senha/enviado`, `/redefinir-senha`, `/trocar-senha` | deslogado/logado | sem mudança (Auth v2/E1) | com `setupRequired=true` **não** redirecionam mais para setup (LA-33) |
| demais (`/c/:id/*`) | logado | sem mudança | não é escopo deste card |

**Contrato de `checarAcesso` (REV3-01) `[D]`:** o `checarAcesso` recebe **`campanhas: [{id, role, status}]`** — `App.jsx:136` hoje projeta só `{id, role}` e `router.js:83-84` documenta `{id, role}`. Delta obrigatório do U5: `App.jsx:136` → `.map((c) => ({ id: c.id, role: c.role, status: c.status }))` (`GET /api/campaigns` já devolve `status` — `campaigns.route.js:110,122`) e o comentário de contrato de `router.js:83-84` passa a `{id, role, status}`. «Ativa» = `status !== 'archived'`; a contagem é feita no `checarAcesso` (regra `raiz` logado), nunca no componente.

**Regra do roteador que muda `[D]`:** `checarAcesso` (`router.js:85-116`) hoje: `raiz` → setup/entrar/campanhas; `primeiro-acesso` → setup/`?motivo=configurada`. Passa a:

```
raiz:
  se auth.carregando → nada (esqueleto de boot)
  se sem sessão       → L-01 (landing) — fica em '/'
  se sessão           → 0 ou ≥2 campanhas ativas (status !== 'archived') → /campanhas
                        exatamente 1 ativa     → /c/<idDaAtiva>/mesa
primeiro-acesso | setup:
  setupRequired=true  → /criar-conta   (replace)
  setupRequired=false → /entrar        (replace)
setupRequired deixa de gatear: /entrar, /criar-conta, /esqueci-senha, /redefinir-senha, /confirmar-email, Google start
```

Com sessão, `/entrar`, `/criar-conta`, `/esqueci-senha` etc. continuam indo para `/campanhas` (regra Auth v2, mantida; `/campanhas` vazia hoje já é o destino de quem confirmou o e-mail). A **marca do topo** (`PublicShell`, `Shells.jsx:39`) aponta para `/` sempre (`to="/"`) — logado, o destino efetivo é o da regra `raiz` acima (1 ativa → Mesa; senão `/campanhas`), aplicado pelo `checarAcesso` com `replace` (REV3-02(1)).

## 4 · Telas e estados (L-01…L-05)

| ID | Rota / contexto | Acesso | `title` | O que resolve | Saídas |
|---|---|---|---|---|---|
| **L-01** | `/` — **landing** | público (deslogado) | «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» | Em ~5 s: o que é (mesa de D&D 5e 2024 ao vivo, no celular), 4 blocos do que existe, prova real, **e os dois CTAs** | **[Criar conta]** → `/criar-conta` · **[Entrar]** → `/entrar` · [Licença e créditos] · [Privacidade] · [Termos] · tema · marca → `/` · fecho repete os 2 CTAs |
| **L-02** | `/campanhas` — **vazia (conta nova)** | logado, 0 campanhas | «Minhas campanhas · Mestral RPG» | «Nenhuma campanha ainda» + os **dois caminhos**: criar a 1ª campanha (vira mestre dela) ou colar o link do convite | **[Criar minha primeira campanha]** → diálogo do nome → `/c/:id/mesa` · **[Tenho um convite]** → expande L-03 · [Importar campanha] → `/campanhas/importar` · conta/Sair (existentes) |
| **L-03** | `/campanhas` — **vazia · «Tenho um convite» aberto/erro** (estado de L-02) | idem | idem | O convite chega no e-mail; colar o link abre a prévia da mesa | campo «Cole o link do convite» + **[Abrir convite]** → `/convite/<token>` · erro inline se vazio/ inválido · [Tenho um convite] fecha e devolve o foco |
| **L-04** | `/campanhas` — **conta só-jogadora** (≥ 1 mesa como jogador, 0 próprias) | logado | idem | Vê as mesas dela e o caminho para ter a sua | lista (papel por cartão) · bloco «Nenhuma campanha sua ainda — peça um convite ao seu mestre ou crie a sua.» + **[Criar campanha]** → diálogo → `/c/:id/mesa` |
| **L-05** | `/campanhas` — **conta mista** (mestre numa, jogadora noutra) | logado | idem | Vê **as duas** na mesma lista, cada uma com o seu papel | lista com «Mestre»/«Jogador» por cartão · [Criar campanha] (existe) · abrir a mesa certa |

**Rota aposentada não é tela:** `/setup` e `/primeiro-acesso` não ganham L-xx — são redirect (§3).

### 4.1 O que cada tela é, em uma frase

- **L-01 landing** — «uma mesa online de D&D 5e 2024: chat e rolagem ao vivo, fichas que fazem as contas, catálogo SRD e NPCs, e continua sem sinal; **Criar conta** ou **Entrar** em 1 toque».
- **L-02 vazia** — «sua conta está pronta e não está em nenhuma mesa ainda: crie a sua (e vire mestre dela) ou cole o link do convite que chegou no e-mail».
- **L-03 convite colado** — «cola aqui o link do que veio no e-mail; a próxima tela mostra a mesa, o papel e até quando o convite vale».
- **L-04 só-jogadora** — «você já está nas suas mesas; para ter uma mesa sua, peça o convite ao seu mestre ou crie a sua».
- **L-05 mista** — «a mesma conta joga numa mesa e mestra outra; a lista mostra as duas».

## 5 · Deltas mínimos em telas e textos existentes (não é redesenho)

| Onde | Hoje `[V]` | Delta `[D]` | Por quê |
|---|---|---|---|
| `router.js` `checarAcesso` `/` | `setupRequired` → `/primeiro-acesso`; sem sessão → `/entrar`; sessão → `/campanhas` (`router.js:88-92`) | landing em `/` (sem sessão); redirect logado por contagem de campanhas; `setup`/`primeiro-acesso` aposentadas | §3 |
| `App.jsx` rota `raiz` | `NaoEncontrada` (alcançada só se `red` não atuar); `auth.erro && raiz` → `PrimeiroAcesso` (`App.jsx:180-182`) | `Landing` (deslogado) e boot/esqueleto; **remover** `auth.erro && raiz → <PrimeiroAcesso/>` (`App.jsx:180-182`) — com 500/offline sem sessão guardada a raiz mostra a landing + faixa de erro (LA-14); com sessão guardada e offline o boot reabre o app em cache (F-07 ramo (a)) | §4/LA-14 (REV3-03 — promovido ao handoff U5) |
| `App.jsx` projeção para `checarAcesso` (`:136`) | `.map((c) => ({ id: c.id, role: c.role }))` | **`{ id, role, status }`** (`status` já vem de `GET /api/campaigns`) | REV3-01: a regra «1 ativa → Mesa» conta `status !== 'archived'` |
| `Shells.jsx` marca do topo (`:39`) | `to={auth.user ? '/campanhas' : '/'}` | **`to="/"` sempre** — logado, `/` aplica a regra do H1 (1 ativa → Mesa; senão `/campanhas`) | REV3-02(1): a marca é «início» (= `/`), não «Minhas campanhas»; deixa LA-34 literal |
| `AuthContext.jsx` boot (`:45-76`) | sem timeout: `carregando` só sai quando `/api/auth/status`, `/api/auth/me` e `/api/campaigns` respondem | **teto de 10 s no `iniciar`** (aborta a cadeia e vira `erro` → LA-14/LA-15); `Campanhas.carregar` (`Publicas.jsx:504-508`) com o mesmo teto → `BlocoErro` (LA-25) | REV3-02(2) — dono do teto: `AuthContext.iniciar` (e `Campanhas.carregar` na lista) |
| `Publicas.jsx` `PrimeiroAcesso` | tela «Sua mesa começa aqui» / «Criar conta de mestre» (`Publicas.jsx:32-86`) | **removida** (nenhuma rota a aponta) | setup aposentado |
| `Publicas.jsx` `Campanhas` vazia | «Sua mesa ainda não tem campanhas» + «Crie a primeira campanha — … você como mestre.» + [Criar campanha] + [Importar campanha] (`Publicas.jsx:540-551`) | L-02: «Nenhuma campanha ainda» + «Peça um convite ao seu mestre ou crie a sua.» + dois caminhos + terciário importar | onboarding pós-cadastro |
| `Publicas.jsx` diálogo «Criar campanha» | texto «…com você como **mestre**.» (`Publicas.jsx:596`) | «…com você como mestre **dela**.» (per-campanha) | regra de copy §1 |
| `Publicas.jsx` `Entrar` `motivo=configurada` e linha do setup | «A mesa já está configurada. Entre com a sua conta.» (`Publicas.jsx:101-102`); «A mesa ainda não foi configurada. Criar a conta de mestre.» (`:151`) | **removidos** (sem produtor; o setup não é mais caminho); nenhum outro texto de `/entrar` muda | setup aposentado |
| `App.jsx` títulos | `raiz: ''` → título «Mestral RPG» (`App.jsx:154-162`) | `raiz` deslogado → título da landing; `raiz` logado redireciona (não fica) | meta/LA-08 |
| `Publicas.jsx` `NaoEncontrada` | botão [Ir para Minhas campanhas] → `/campanhas` (`Publicas.jsx:22-29`) | sem mudança (logado); deslogado o roteador manda para `/entrar`, como hoje | fora do escopo |
| `Legais.jsx` | páginas `/licenca`, `/privacidade`, `/termos` | **sem mudança** (só link no rodapé da landing) | fronteira |
| `ux\03` §2.1/§3.7/§7/§8.1 | rotas públicas com `/` → `/entrar`, `/primeiro-acesso` AV-08, «Primeiro acesso do mestre» | H3 atualiza: `/` = L-01; `/setup` e `/primeiro-acesso` aposentadas; «Primeira conta» nasce pelo cadastro; `/campanhas` vazia com dois caminhos | H3 |
| `ux\13` §2.3 regra 1 | `setupRequired=true` → só `/primeiro-acesso` alcançável (`13\…\01:48`) | **superada**: `setupRequired` não gateia mais a entrada | U4 |
| `ux\08` AC-052 / AC-036 / AC-037 / AC-053 | setup do 1º mestre; «Gerar link» no passo 1 (já emendado por AC-179); vazio de campanhas; login com `motivo=configurada` | **emendas**: AC-052 substituído por LA-30…LA-32; AC-036 nota (passo 1 = convidar por e-mail — já em G3); AC-037 nota (vazios novos); AC-053 nota (sem `?motivo=configurada`, marca → `/`) | H3 |

## 6 · API e estado esperados (o que U4 precisa garantir — nenhuma rota nova obrigatória)

| Comportamento | Hoje / especificado | O que a UX assume |
|---|---|---|
| `GET /api/auth/status` + `GET /api/auth/me` | existem (`referencia.md:29`; `Publicas.jsx` usa `auth`) | continuam decidindo sessão/`setupRequired`; a landing **não** depende deles para renderizar conteúdo; entram no teto de **10 s** do boot (`AuthContext.iniciar`, §5) |
| `GET /api/campaigns` | devolve campanhas com `role` e `status` por campanha (`campaigns.route.js:110,122`) | o cliente deriva 0/1/≥2 **ativas** (`status !== 'archived'`) e só-jogadora/mista (§4); a projeção para `checarAcesso` inclui `status` (`{id, role, status}`); exatamente 1 ativa → redirect direto para `/c/<idDaAtiva>/mesa` |
| Boot de sessão (`AuthContext.iniciar`) | `/status` → `/me` → `/campaigns`; sem timeout (`AuthContext.jsx:45-76`) | **dono do teto de 10 s**: ao estourar, aborta e vira `erro` (`carregando:false`) → `/` mostra a landing + faixa de erro com [Tentar de novo] (LA-14/LA-15), sem spinner infinito. Com `err.offline` e sessão guardada, mantém o reopen em cache (F-07 ramo (a), `AuthContext.jsx:63-72`). `App` não dispara timeout próprio |
| `POST /api/campaigns` | cria campanha e grava o criador como `gm` | segue igual; é o único ato que «faz alguém mestre» (de uma campanha) |
| `POST /api/auth/setup` | existe; só com 0 usuários; `409 setup_closed` (`referencia.md:29`) | **o cliente nunca chama** (LA-29/LA-31); U4 decide retirar ou manter como bootstrap interno (DL-03) |
| `GET /api/invites/:token` (prévia) | existe; 404 único | o campo de colar link só **navega** para `/convite/<token>` — quem valida é a prévia (IV-06) |
| Rotas do Auth v2 (`/api/auth/signup`, verificação, etc.) | especificadas no U1 (§6) | pressupostas; sem elas o `/criar-conta` ainda não funciona no app |
| `manifest.webmanifest` | `start_url: "/"` (`:8`), `name: "Mestral RPG"`, `short_name: "Mestral"` | mantém `/`; logado o `/` cai no app (LA-11), deslogado na landing. Sem mudança de manifest |
| `GET /api/catalog/*` | protegido por login (`catalog.route.js:35`) | a landing **não** consulta o catálogo (só texto estático) |

**Sem API nova obrigatória.** Se U4 preferir, `GET /api/auth/status` pode parar de expor `setupRequired` ao cliente depois que o setup for aposentado — mas o redirect de `/setup` precisa saber se há 0 contas (usa esse campo ou um equivalente) (DL-03).

## 7 · Cortes — o que fica de fora da landing (e do onboarding)

**Decisão de produto `[D]` (menos é mais — `ADR-0005`):**

| Fora | Por quê | O que fica no lugar |
|---|---|---|
| Preços, assinatura, planos, «grátis para sempre», trial | produto sem cobrança hoje; prometer preço é promessa que o app não sustenta | nada: a landing não fala de preço |
| Blog, notícias, changelog, «novidades» | não existe conteúdo; data que envelhece | nada |
| Formulário de contato / «fale com a gente» / newsletter | sem caixa de entrada e sem backend; e-mail de contato não é publicado | nada (suporte é o próprio grupo/mestre; a licença tem o crédito) |
| Depoimentos, logos de clientes, «+N mesas», contagem de usuários | prova social inventada; «sem assustar» e sem número que não existe | **prova visual real** (capturas do app) |
| App Store / Google Play / «baixe o app» | só PWA instalável pelo navegador | bloco «Sem sinal, a mesa continua» (instalar na tela inicial) |
| Vídeo, GIF, dados 3D animados, ilustrações/mascote, fotos de banco | contra a direção («Vela e tinta», sem espetáculo de dados) e contra «não prometer o que não existe» | símbolo `#i-dado` + capturas reais |
| Links para redes sociais | não existem perfis oficiais | nada |
| Seletor de idioma | produto PT-BR | nada |
| Banner de cookies / consentimento | não há rastreadores nem cookies de terceiros | nada (a privacidade está no link do rodapé) |
| Mapa tático, voz/vídeo, 3D, push, PDF/impressão, level-up assistido, multissistema, tradução do SRD | cortes vigentes (`01-pesquisa.md:62-93`) | não aparecem nem como «em breve» |
| Perguntas frequentes (FAQ) | 4 blocos já respondem «o que é»; FAQ é texto que ninguém lê | os 4 blocos |
| Rota `/cadastrar`, rota `/landing`, subdomínio de marketing | uma só rota canônica de cadastro (`/criar-conta`) e uma só raiz (`/`) | §2/§3 |
| Login social além do Google, magic link, 2FA, «lembrar de mim» | cortes do U1 | Auth v2 como está |

**Dentro do escopo (não é corte):** a linha textual «Recebeu um convite? Abra o link que chegou no seu e-mail.» (não é CTA nem campo na landing); o tema claro/escuro no topo (herdado do `PublicShell`/`BotaoTema`); [Importar campanha] na `/campanhas` vazia (funcionalidade existente).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\02-fluxos-e-estados.md
 -> Fluxos F-01…F-10 e matrizes cobrados por LA-11…LA-15, LA-27…LA-34
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md
 -> Literais cobrados por LA-02…LA-08, LA-17…LA-24, LA-31, LA-37
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\02-estado-atual-e-rotas.md
 -> Evidência do roteador, do vazio atual e dos textos que saem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-01…LA-40 com método e prioridade
