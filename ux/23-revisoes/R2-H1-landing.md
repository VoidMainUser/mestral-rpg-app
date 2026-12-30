# R2 · Revisão paralela do H1 — UX da landing `/` + modelo de papéis/onboarding

- **Card:** R2 · Revisão paralela do H1 (`ux\19-landing\`) · **Data:** 2026-12-30 · **HEAD revisado:** `d96f7c7` (H1 entregue em `a003c60` «UX da landing e modelo de papeis»; `d96f7c7` é o FIX0/R0 e **não** tocou `ux\19-landing\` — conferido com `git diff a003c60..HEAD`) — todo `arquivo:linha` abaixo é do **HEAD commitado** lido no disco/HEAD; árvore limpa além de `.tmp-p3-pyramid/` untracked de terceiro (não tocado).
- **Escopo:** a landing `/` cobre o essencial (hero símbolo+wordmark+1 frase, blocos de valor, CTAs **Criar conta** primário/**Entrar** secundário, rodapé legal, estados, meta)? O modelo de papéis está correto e consistente (conta = identidade sem papel; papel por campanha; criar = mestre; aceitar convite = jogador; mesma conta pode ser os dois)? Pós-cadastro vazio com os dois caminhos («Criar minha primeira campanha» / «Tenho um convite»)? `/setup` aposentado + redirect definidos? Logado em `/` → Mesa? Critérios `LA-xx` testáveis? Coerência com auth v2 (AV-01) e convite por e-mail (IV-01…IV-06)? «Menos é mais» (não virou brochure)? Copy PT-BR de mesa sem prometer o que não existe? Acessibilidade (foco/aria/teclado/reduced-motion) e 360-first? **Nada foi corrigido** — só este arquivo foi criado.
- **Método:** leitura integral do H1 (`00-index`, L1, 8 análises `02-analysis`, 3 dossiers `03-dossiers`, 1.449 linhas em `a003c60`) e conferência cruzada linha a linha contra `ux\01-pesquisa.md`, `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md`, `ux\13-auth-ux\` (U1), `ux\17-invite-email\` (G1), `ux\12-splashscreen.md`, `ux\05-design-system\index.html` (tokens/`#i-dado`/C23) e o código deste repo (`app\web\src\router.js`, `App.jsx`, `screens\Publicas.jsx`, `components\Shells.jsx`, `context\AuthContext.jsx`, `app\web\index.html`, `manifest.webmanifest`, `app\server\src\routes\invites.route.js`, `campaigns.route.js`). **Sem navegador**: o H1 é spec de UX (H2/H3 ainda não entregaram — ver §1), então não há tela para medir; toda medida é de contrato (rects/dobra/contraste ficam para H2/H3/U6, como o próprio H1 declara).
- **Nota de estágio:** `ux\20-landing-ui\` **não existe** e não há `L-01` em `ux\04`/`ux\07` nem `AC-213…252`/`LA-` no `ux\08` (grep = 0) nesta revisão — H2/H3 podem estar em curso em cards paralelos; esta revisão julga **só o H1** (a spec), não a UI nem os artefatos. A consistência global é do card X (`t_da12cb56`, filho deste).

## 1 · Veredito do H1

**AJUSTES** — o desenho está conceitualmente certo e fechado (landing em `/` deslogado, papéis por campanha, onboarding com dois caminhos, setup aposentado, `LA-01…LA-40` testáveis), mas **não pode entrar no U4 como está**: o contrato de roteamento do logado em `/` quebra com o formato atual de `checarAcesso`/`App.jsx` (REV3-01, REV3-02), o splash/cold-start da landing não foi especificado (REV3-03) e o boot «offline com sessão guardada» inverte a regra de segurança do app sem dizer (REV3-04). Nada disso exige redesenho — são correções de contrato/copy de 1–3 linhas cada, listadas abaixo.

O que está certo e **não** deve ser reaberto (detalhe em §3): modelo de papéis ratificado sem papel global; hero com símbolo+`h1`+1 frase e CTAs na dobra; 4 blocos que prometem só o que existe; prova visual só real; pós-cadastro com os dois caminhos; `/setup`+`/primeiro-acesso` com redirect determinístico; copy de mesa; acessibilidade escrita como contrato; 360-first.

## 2 · Achados

### Bloqueadores

**REV3-01 · Bloqueador · Dono: H1 (mapa) · Dono sugerido: ux**
- **Evidência:** o H1 manda «1 campanha ativa → `/c/:id/mesa`» (`ux\19-landing\02-analysis\01-mapa…:41,58-60`; `02-fluxos…:50,56,63,158`; LA-11 em `06-criterios…:30`) decidindo por `status !== 'archived'`. Mas `GET /api/campaigns` já devolve `status` (`app\server\src\routes\campaigns.route.js:110,122`) **e** `App.jsx:136` hoje projeta só `{id, role}` para `checarAcesso` (`app\web\src\router.js:85-86` documenta o contrato como `{id, role}`) — o H1 nunca lista esse delta: nem em `01…§5` (deltas, `:92-99`), nem no handoff U5 (`08-handoff…:58` diz só «redirect logado por contagem»), nem em LA-11 (que testa o comportamento, não o contrato).
- **Errado:** sem projetar `status`, a regra «só arquivada → `/campanhas`» é **inimplementável** como escrita — o U5 ou adivinha o campo ou entrega «1 arquivada → Mesa de campanha arquivada». É o tipo de lacuna que vira bug de roteamento silencioso.
- **Correção mínima:** 1 linha no handoff U5/`01…§6`: «`App.jsx` projeta `{id, role, status}` para `checarAcesso`; `raiz` logado conta só `status !== 'archived'`». LA-11 já cobre o comportamento — só falta o contrato.

**REV3-02 · Bloqueador · Dono: H1 (fluxos/roteador) · Dono sugerido: ux**
- **Evidência:** três furos no mesmo contrato:
  1. **Marca logada:** o H1 afirma «a marca do topo aponta para `/` (`Shells.jsx:34` — `to={auth.user ? '/campanhas' : '/'}`)», com destino «landing deslogado ou app logado (LA-11)» (`01…:34`; LA-34 em `06…:62`). Hoje a marca **logada vai direto para `/campanhas`** (`app\web\src\components\Shells.jsx:39`) — com a regra nova, clicar na marca com 1 campanha ativa cairia na Mesa, não em `/campanhas`. O H1 **não decide**: mantém `/campanhas` (marca ≠ raiz) ou troca para `/`?
  2. **Boot não existe no H1:** `LA-12`/`F-07` prometem esqueleto «sem flash» (`02…:9,62-64`), mas o boot atual **não tem timeout** (grep `timeout|Abort` em `api.js`/`AuthContext.jsx` = 0) e `carregando` só sai quando `/api/auth/status`+`/me` respondem (`AuthContext.jsx:45-76`); o teto de 10 s de LA-15 (`06…:34`) é **comportamento novo** não atribuído a ninguém (quem dispara? `AuthContext` ou `App`?) nem ao handoff.
  3. **Splash ignorado:** a landing estreia **depois** do splash (1×/sessão, ≤1,2 s, sobre o app já montado — `ux\12-splashscreen.md:28-31`; `#splash` em `app\web\index.html:62-68`), mas F-01 (`02…:20`) descreve «boot (esqueleto neutro) → L-01» sem mencionar o splash, e nenhum `LA` cobre cold-start com splash na raiz. O splash dispensa por toque/Enter/Esc sem roubar foco (`ux\12:30-31`) — precisa constar que na landing ele **não** precede o `h1` focado nem conta como «frame da landing» no MED-BOOT de LA-12.
- **Errado:** são 3 comportamentos de entrada que o U5 terá de inventar: destino da marca logada, dono do timeout de boot, e interação splash×landing×MED-BOOT. LA-11/LA-12/LA-15/LA-34 testam o resultado, mas o contrato que os produz está sub-especificado.
- **Correção mínima:** (1) decidir e escrever: marca logada → `/campanhas` (recomendo manter — a marca é «voltar à lista», e `/` logado já é atalho de PWA) **ou** → `/` com a regra de contagem; LA-34 ajustar ao escolhido. (2) atribuir o timeout de 10 s ao `AuthContext.iniciar` (vira `erro` → LA-14) e citá-lo no handoff U5. (3) 1 frase em F-01/§0: «o splash (C23, 1×/sessão) é irmão do app e sai antes do `h1` da landing; MED-BOOT ignora o splash».

**REV3-03 · Bloqueador · Dono: H1 (fluxos/boot) · Dono sugerido: ux**
- **Evidência:** `F-07⟲` (`02-fluxos…:66`) e LA-13/LA-14 tratam o offline na raiz como «landing com aviso» e «se já há cache de campanhas/rota, abrir `/c/:id/mesa` continua funcionando como hoje». O boot real faz o oposto quando há sessão guardada: em erro de rede ele **reabre a sessão local** (`AuthContext.jsx:63-72`: `lerSessaoLocal()` → `user`+`campanhas` restaurados, `offlineBoot=true`) — ou seja, logado-offline em `/` **não** vê a landing, vê o app em cache. E quando **não** há sessão guardada, `App.jsx:180-182` hoje renderiza `<PrimeiroAcesso/>` em `auth.erro && raiz` (que o H1 proíbe em LA-14) — a troca desse ramo por «landing + faixa + [Tentar de novo]» está citada só de passagem (`01…§5:93`).
- **Errado:** há **duas** saídas offline diferentes (com sessão guardada → app; sem → landing) e o H1 as mistura numa frase só (`02…:66`). Quem implementar F-07 literal lê «offline → L-01» e quebra o caminho «voltei sem sinal e minha mesa estava lá» — comportamento que o boot atual defende explicitamente (comentário BETA-J5-02, `AuthContext.jsx:63-64`).
- **Correção mínima:** reescrever F-07⟲ em 2 ramos explícitos: (a) sessão guardada válida offline → app em cache (LA-11 vale com `campanhas` do cache; landing nunca); (b) sem sessão guardada → L-01 + faixa LA-13/14. E promover o delta de `App.jsx:180-182` a item do handoff U5 com LA-14 como prova.

### Atrito

**REV3-04 · Atrito · Dono: H1 (copy/meta) · Dono sugerido: ux**
- **Evidência:** `03-copy…:35` define `theme-color` claro `#ece3d0` como «(opcional)» e LA-08 (`06…:24`) **não** cobra troca de tema (`theme-color` nem é citado no esperado). O `index.html` real fixa `#12100d` (`app\web\index.html:7`) e já tem `color-scheme: dark light` (`:6`).
- **Errado:** «opcional» sem critério = cada implementação decide diferente (e o H2/U5 vão divergir). Barra do navegador no tema claro com cor de escuro é o tipo de flash que o LA-16 promete não ter.
- **Correção mínima:** ou o H1 vira obrigatório («claro → `#ece3d0` antes do paint, via `tema.js`») com 1 linha no LA-16, ou corta a menção de `03…:35`. Recomendo obrigatório — `tema.js` já roda no `<head>` (`index.html:20`).

**REV3-05 · Atrito · Dono: H1 (copy) · Dono sugerido: ux**
- **Evidência:** a frase de apoio repete «ao vivo» duas vezes: «**ao vivo** no celular: chat e rolagem **em tempo real**» (`03-copy…:46`), e o `<title>`/description repetem a fórmula (`:30-31`). O bloco 1 volta a dizer «em tempo real» (`:56`).
- **Errado:** não é erro factual — é desperdício dos ~5 s: a frase mais lida da landing gasta 4 palavras dizendo a mesma coisa duas vezes. O teste MED-5S (LA-09) mede compreensão, não economia.
- **Correção mínima:** cortar a redundância mantendo o literal único: «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.» (1 frase, sem «ao vivo»). Atualizar LA-02/LA-04 que cobram o literal.

**REV3-06 · Atrito · Dono: H1 (acessibilidade/copy) · Dono sugerido: ux/ui**
- **Evidência:** `04-hierarquia…:167` deixa «Esc fecha o painel [Tenho um convite]? H2 decide; se usar, registrar» — decisão de teclado adiada para o H2 sem registro obrigatório. E o campo «Cole o link» aceita `http://localhost:3000/convite/…` como válido (`02-fluxos…:150`), o que em produção significa colar link de dev e cair na prévia errada sem aviso.
- **Errado:** (a) Esc sem decisão vira inconsistência entre protótipo e app (o diálogo «Criar campanha» já fecha com Esc — `04…:186`); (b) host ignorado é correto contra open-redirect, mas localhost válido em produção é foot-gun sem mensagem.
- **Correção mínima:** (a) fechar no H1: «Esc **não** fecha o painel (só o botão [Tenho um convite] e a navegação fecham)» **ou** «Esc fecha e devolve o foco» — 1 linha, e LA-21 passa a cobrar. (b) Na tabela de `02…§3`, mover `localhost` para a coluna de erro **em produção** («Esse link não parece um convite…») ou aceitar com a nota «em dev, qualquer host serve». Recomendo (b) erro — o placeholder já ensina o domínio certo (`03…:111`).

**REV3-07 · Atrito · Dono: H1 (critérios) · Dono sugerido: ux**
- **Evidência:** dois critérios que não se sustentam como escritos:
  1. **LA-02** exige «topo de [Criar conta] < 400 px» (`06…:18`) medido por rects — mas a estrutura ASCII (`04…:23-71`) empilha cabeçalho (56) + faixa eventual + símbolo (48–64) + kicker + `h1` + frase (2–3 linhas) antes do botão; em 360×800 com a faixa de boot/offline presente, <400 px é apertado e **ninguém mediu** (o H1 declara `[NV]` em `04…:218`). O critério pode nascer reprovando o desenho certo.
  2. **LA-09** (`06…:25`) exige «≥4 de 5» no MED-5S com 3–5 pessoas — amostra de 3 pessoas torna «4 de 5» impossível (3/3 = 100% ≠ 4/5). E LA-17 (`:36`) pede LCP ≤2,5 s «registrar, não inventar» com método Lighthouse — mas a landing é SPA que monta após JS; LCP de texto do hero depende do boot, não só da imagem.
- **Errado:** critério que não passa nem com o desenho certo (ou não faz sentido com n=3) vira ruído no H3/U6 — o time afrouxa a régua em vez de corrigir o desenho.
- **Correção mínima:** LA-02: trocar o teto absoluto por «topo < 400 px **sem** faixa de estado; com faixa, < 520 px e [Criar conta] ainda na dobra» (ou medir no H2 e fixar o número com evidência). LA-09: «≥80% dos participantes (mín. 3), sendo ≥4 se n=5». LA-17: separar «LCP do `h1` após o boot ≤2,5 s em 4G lento simulado» de «0 CLS/0 terceiros» (que são P0 fáceis).

### Polimento

**REV3-08 · Polimento · Dono: H1 (copy) · Dono sugerido: ux**
- **Evidência:** `03-copy…:58` promete «NPCs com o que o mestre publicou — e as notas privadas só dele» — a frase inverte a posse («as notas privadas **só dele**» lê-se como nota do visitante). O fato é `privateNotes` do mestre nunca exibido (`01-pesquisa…:44`; `09…:44` princípio 7). E o bloco «Ficha» (`03…:57`) diz «role a perícia direto da ficha» — promessa real (rolagem da ficha existe), mas sem «1 toque» que o bloco 1 usa (`:56`): dois registros para o mesmo gesto.
- **Correção mínima:** «NPCs da mesa com o que o mestre publicou; as notas dele ficam só com ele.» + padronizar «em 1 toque». Troca de copy, zero estrutura.

**REV3-09 · Polimento · Dono: H1 (meta) · Dono sugerido: ux/docs**
- **Evidência:** `03-copy…:36` decreta `robots index,follow` na raiz, mas a landing é a **mesma rota** do app logado (`/`): indexar `/` indexa o shell do app. Nenhum `LA` cobra `robots` (LA-08 cobre title/canonical/OG, `:24`, sem `robots`).
- **Errado:** não é bloqueador (o conteúdo logado não é crawlável sem sessão), mas «index,follow» sem ninguém testando é decisão decorativa — e um crawler que execute JS verá a landing, o que é o desejado; o H1 devia dizer isso em vez de só decretar a tag.
- **Correção mínima:** 1 linha: «`robots` não é cobrado por LA (o app autenticado não é indexável na prática; o crawler vê a landing, que é o público)». Ou mover para o handoff U4 como nota.

## 3 · O que entrou de verdade (para não reabrir à toa)

- **Modelo de papéis correto e consistente:** conta sem papel global; criar = `gm` daquela campanha (`campaigns.route.js:83-85` grava `gm`); aceitar = `player` (`invites.route.js:179-181`); mesma conta nos dois (`Publicas.jsx:571` cartão por campanha); `/api/auth/me` sem papel (confirmar em U4, LA-20/26). O copy bane «conta de mestre/jogador» e «você é mestre» fora do cartão (LA-26/37) — conferido contra o código atual, que já cumpre no cartão e viola só nos textos que saem (`Publicas.jsx:67-83,151,545,596`).
- **Landing cobre o essencial sem virar brochure:** hero (símbolo `#i-dado` da marca — mesmo sprite do app, `index.html:30`/`05:1885` — + `h1` «Mestral RPG» + 1 frase), 4 blocos com fatos verificáveis (1.326 registros/14 tipos conferem em `ux\00…:27,420`), prova só com captura real (LA-10 P0: sem captura, seção não existe), CTAs com hierarquia única (primário ≥1 por dobra, LA-05), rodapé com 3 legais + crédito SRD/CC BY (confere com `Legais.jsx:149-150`), meta completa (title/description/canonical/OG, LA-08). Cortes explícitos e defensáveis (sem preço/blog/contato/depoimento/app-store — `01…§7`), fiéis ao «menos é mais» de `ux\09…:19-28` e às anti-metas de `ux\01…:52-60`.
- **Pós-cadastro com os dois caminhos:** L-02 (criar a 1ª campanha com 3 passos **antes** do nome + nota per-campanha) e L-03 (colar link com validação local, sem API, host ignorado contra open-redirect — `02…§3` bem especificado); só-jogadora (L-04) e mista (L-05) derivadas da lista, sem campo novo. O aceite por convite continua caindo direto na Mesa (IV-20 preservado em F-04/LA-29).
- **Setup aposentado com redirect determinístico:** `/setup`+`/primeiro-acesso` → `/criar-conta` (0 contas) ou `/entrar` (≥1), `replace`, zero chamada a `POST /api/auth/setup` (LA-29/30/31/33); `?motivo=configurada` morre sem produtor. A ressalva de rota (`/criar-conta` canônica × `/cadastrar` do enunciado) está **certa**: AV-02 já fixou `/criar-conta` em `ux\13…\01:30`, `ux\03:160`, `ux\08` e G2 — duplicar seria o erro (DL-01 bem colocada).
- **Coerência AV/IV:** CTAs e rótulos herdados do Auth v2 («Criar conta»/«Entrar»/«Continuar com o Google» — `ux\13…\03:13-14`); F-04/F-10 preservam IV-03…IV-06 sem tocar no convite (prévia decide, campo só navega — LA-22/23); a frase do 404 do convite confere com G1 («Peça a quem te convidou um novo convite pelo e-mail.»).
- **Critérios `LA-01…LA-40` testáveis na forma:** cada um com tela, método (MED-*), esperado literal e prioridade (27 P0/13 P1 — contagem conferida), matriz de rastreio e emendas ao `ux\08` nomeadas (AC-052 substituído, AC-053/036/037 com nota). As ressalvas são de conteúdo, não de forma (REV3-07).
- **Acessibilidade escrita como contrato:** skip-link, `h1` único, foco visível 2 px com pares AA já medidos no DS, alvos 48/44, `aria-expanded/controls` no painel, foco devolvido, `prefers-reduced-motion` sem animação automática, 360 primeiro com contrato de dobra nos dois viewports (`04…§2`). O símbolo do hero reusa `#i-dado` (nenhum símbolo novo — coerente com `ux\12:7-17` e C23).

## 4 · O que não verificou (e por quê)

- **Nenhuma tela medida:** H2 (`ux\20-landing-ui\`) não existe e H3 não incorporou L-01…L-05/`LA` a `04/06/07/08` neste HEAD — não há dobra, contraste nem foco para exercitar em Chromium. Tudo acima é conferência documental/código do H1; as medições (rects <400 px, AA da landing, overflow 360) são dos cards H2/H3 e do X.
- **MED-5S com pessoas (LA-09):** `[NV]` declarado pelo H1 e mantido — sem participantes não há como validar o «≥4 de 5» (ver REV3-07).
- **Leitor de tela real, Safari/iOS, teclado virtual, zoom 200%:** fora do escopo documental desta revisão (o H1 já os marca `[NV]`); nada aqui aprova esses eixos.
- **Auth v2/G1 implementados:** `/criar-conta`, `/confirmar-email`, envio Resend e `/convite/:token` com estados IV-03…IV-06 são **especificados** (U1/G1), não rodam no app hoje (`router.js:4-19` nem lista `/criar-conta`) — F-01/F-09/LA-32 foram conferidos contra a spec, não contra runtime.
- **`ux\02-jornadas.md` e ajuda de 1º uso:** o H1 lista deltas (J01/J02, vazio de campanhas) mas a reconciliação é do card X; não auditei o texto atual de `02` além dos pontos citados.
- **GitHub Pages (publicado × HEAD):** não re-conferido por HTTP (registrado no R0 REV-11; rebuild é do X/ops). O canônico `https://mestral-rpg.com.br` foi conferido só como literal nos docs do H1 (correto; alias Fly ausente da copy — LA-08).

## SOURCES

- `ux\19-landing\01-summary\resumo-ux.md` → L1 do H1: 8 decisões, cortes, handoff H2/H3/U4, DL-01…DL-07
- `ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md` → modelo de papéis (§1), rotas/redirects (§3), telas L-01…L-05 (§4), deltas (§5), cortes (§7)
- `ux\19-landing\02-analysis\02-fluxos-e-estados.md` → F-01…F-10, matrizes de estado, regra do campo de convite (§3), precedência de redirects (§4)
- `ux\19-landing\02-analysis\03-copy-pt-br.md` → meta (§1.1), hero (§1.2), 4 blocos (§1.3), L-02/L-03/L-04 (§§2–4), textos que saem (§5)
- `ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → ~5 s (§1), ASCII 360/1280 (§2), foco/Tab/teclado (§3), atributos (§4), alvos (§5), temas (§6), movimento (§7)
- `ux\19-landing\02-analysis\06-criterios-aceite-la.md` → LA-01…LA-40 (método/esperado/P0-P1), matriz de rastreio, emendas sugeridas ao `ux\08`
- `ux\19-landing\02-analysis\07-decisoes-abertas.md` → DL-01…DL-07 com recomendação e bloqueios do U4
- `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` → o que H2/H3/U4/U5/U6 consomem; itens de contrato do U4
- `ux\19-landing\03-dossiers\01-fontes-lidas.md` → evidência `arquivo:linha` do H1 (código, UX, ADRs)
- `ux\19-landing\03-dossiers\02-estado-atual-e-rotas.md` → roteador/App/copy de hoje que o H1 supõe
- `app\web\src\router.js:4-19,28-69,83-115` → `ROTAS`/`casarRota`/`checarAcesso` atuais (`raiz`→setup/entrar/campanhas; contrato `{id,role}`)
- `app\web\src\App.jsx:131-148,154-182,184-206` → projeção de campanhas, títulos, boot com esqueleto, ramo `auth.erro && raiz → PrimeiroAcesso`
- `app\web\src\screens\Publicas.jsx:32-86,88-154,492-609` → `PrimeiroAcesso`, `Entrar` (`motivo=configurada`), `Campanhas` (vazio atual, cartão por papel, diálogo)
- `app\web\src\components\Shells.jsx:17-51` → `BotaoTema`, `PublicShell` (marca logada → `/campanhas`)
- `app\web\src\context\AuthContext.jsx:45-76` → boot (`status`+`me`+`campaigns`), reopen offline com sessão guardada, sem timeout
- `app\web\index.html:6-20,30,62-68` → `theme-color`, `tema.js`, sprite `#i-dado`, `#splash` C23
- `app\server\src\routes\campaigns.route.js:78-127` → criação grava `gm`; lista devolve `status`+`role`
- `app\server\src\routes\invites.route.js:89-97,137-197` → token 43 chars, prévia 404 único, aceite grava `player` e cai na Mesa
- `ux\01-pesquisa.md:8-13,36-60,62-93` → personas, princípios, anti-metas («cadastro antes do valor»), cortes
- `ux\03-arquitetura-informacao.md:106-171,423-466` → rotas públicas vigentes, entradas por papel, estados §8.1 (ainda com setup/`/`→login)
- `ux\08-criterios-aceite.md:156-157,190-191` → AC-036/037/052/053 vigentes (emendas LA pendentes no H3)
- `ux\12-splashscreen.md:7-17,28-39` → símbolo `#i-dado` sem subtítulo, splash 1×/sessão não-bloqueante
- `ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md:24-52` → AV-01/AV-02 e regra do roteador v2 (`/criar-conta` canônica)
- `ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md:42-52` → IV-01…IV-06 + IV-E1 preservados pelo H1
