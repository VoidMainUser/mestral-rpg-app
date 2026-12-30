# J5 · Tema claro, splash, PWA/offline e privacidade por papel

- **App:** https://mestral-rpg.fly.dev (produção, Fly.io)
- **Data:** 2026-12-30 (horário de Brasília, ~02:18–02:40)
- **Campanha de teste:** `BETA-J5 tema splash pwa privacidade` (id `211a32ba-6a74-4957-b4bc-164ee359d1cb`), criada nesta jornada. Nenhuma campanha sem o prefixo `BETA-J5` foi tocada.
- **Viewports:** `1280x720` (desktop) e `360x800` (mobile, emulação CDP sobre navegador real)
- **Credencial:** login **«Mestral-RPG» do cofre usado** (item visível desta vez no perfil `beta-tester`; senha nunca impressa). Jogador criado pelo convite como conta de teste nova (`beta-j5-jogador@mestral.local`, nome «BETA-J5 jogador»; senha de teste efêmera, não reproduzida aqui).
- **Saúde prévia:** `GET /api/health → {"status":"ok",...}` e `GET /api/auth/status → {"setupRequired":false}` (curl + navegador).

## Matriz rápida

| Passo | Resultado | Gravidade do achado |
|---|---|---|
| 1 · Tema claro persistente | ✅ Funciona (mestre + jogador, reload + nova aba) | — (ver BETA-J5-07, Polimento) |
| 2 · Splash | ✅ Observado em carga e recarga (~500 ms até aparecer; sem flicker visível) | Polimento (texto «Abrindo…» não visível no frame) |
| 3a · PWA instalável | ✅ Manifest/ícones/SW OK; `getInstallabilityErrors = []`; banner presente — instalação nativa não concluída no harness | Atrito (BETA-J5-03) |
| 3b · Offline sem recarregar (fila) | ✅ Fila + reconexão **sem duplicar** (2 ciclos provados) | — |
| 3c · Offline com recarga a frio | ❌ Não abre a mesa: splash preso / login com texto errado | **Bloqueador** (BETA-J5-02) |
| 3d · «Sem conexão» espúrio online | ❌ Banner aparece com rede OK e trava nota/convite até reload | **Bloqueador** (BETA-J5-01) |
| 4 · Privacidade por papel | ✅ Mestre/jogador/visitante corretos nos três papéis | — |

---

## 1 · Tema claro — Ajuda → Este dispositivo → Aparência

**Passos (mestre, 1280):**
1. Abrir a campanha `BETA-J5…` → Mesa.
2. Tocar em **Ajuda** (link no cabeçalho) → seção **Este dispositivo → Aparência**.
3. Tocar em **Claro**.
4. Recarregar a página (F5/reload) e abrir `/campanhas` em nova aba.

**Esperado:** Tema claro aplicado na hora, persistindo após reload e em nova aba; escolha só no dispositivo (`mestral.tema`), sem ir ao servidor.

**Visto:**
- Antes: botão **Escuro** pressionado; `localStorage mestral.tema = (ausente)`, `data-tema = (ausente)`, fundo `rgb(18,16,13)`.
- Ao tocar **Claro**: aviso «Claro selecionado — vale só neste aparelho», botão Claro pressionado, `mestral.tema=claro`, `data-tema=claro`, fundo `rgb(236,227,208)` (bege claro).
- Após reload: continua claro (`mestral.tema=claro`). Em **nova aba** (`/campanhas`): também claro — persistência confirmada nos dois critérios.
- Repetido como **jogador** (sessão isolada, começou em Escuro padrão): mesmo caminho, mesmo resultado; reload manteve claro.
- Texto na Ajuda confere com o comportamento: «…fica guardada neste dispositivo (localStorage · mestral.tema), é aplicada antes do primeiro paint e não vai para o servidor. Vale para todos os papéis.»

**Prints:** `imgs/j5/j5-07-mestre-ajuda-claro-1280.png`, `imgs/j5/j5-19-jogador-ajuda-claro-1280.png`, `imgs/j5/j5-01-mestre-mesa-claro-1280.png`

**Gravidade:** funciona. Ressalva de **Polimento** (BETA-J5-07): na sessão de mestre a preferência voltou a Escuro em uma abertura posterior (ver achados) — o reload imediato e a nova aba persistem; a reversão apareceu após a sessão cair para `/entrar` e reentrar, sem limpar storage manualmente. Não reproduzível como «reload simples», por isso Polimento e não Bloqueador.

**Impacto para uma mesa real:** Jogador em sala iluminada consegue ler sem o fundo escuro; a troca é de 2 toques e não exige conta nova nem sincroniza entre aparelhos (comportamento documentado na própria Ajuda).

---

## 2 · Splash — carga inicial e recarga

**Passos:**
1. Abrir `https://mestral-rpg.fly.dev/entrar` em aba nova (fluxo de carga).
2. Recarregar (`location.reload()`) em `/entrar` já quente (SW ativo).
3. Repetir a abertura em `360x800`.

**Esperado:** Splash («Mestral / Abrindo o Mestral…») breve, sem tela branca piscando nem conteúdo duplicado por baixo.

**Visto:**
- Texto «Mestral / Abrindo o Mestral…» lido no DOM aos **~510–521 ms** após a navegação (desktop e mobile, medições repetidas: 510 ms, 503 ms, 515 ms, 521 ms).
- Performance (recarga quente): `responseEnd≈220 ms`, `domContentLoaded≈436 ms`, `load≈436 ms` — ou seja, a máquina carrega rápido; a splash é a primeira pintura útil.
- **Sem flicker observável:** nas sondagens a cada ~40–50 ms o texto só muda de vazio → splash → conteúdo final, sem piscar conteúdo por baixo. (Observação por polling DOM + prints; vídeo frame a frame não foi capturado — ver «Não testado».)
- Nos frames capturados a splash aparece **só com o logotipo «Mestral»** (sem o texto «Abrindo o Mestral…» visível, sem spinner) — contraste bom, nada cortado.

**Prints:** `imgs/j5/j5-02-splash-1280.png`, `imgs/j5/j5-18-splash-360.png`

**Gravidade:** **Polimento** (BETA-J5-06). Impacto: baixo — a abertura é rápida; o risco é só de percepção («travou?») em rede lenta, pois não há indicador de progresso visível no frame.

**Observação ligada ao offline:** com a rede cortada (CDP), a mesma splash **não sai** na recarga a frio — fica presa (print `j5-20`). Isso é o BETA-J5-02 abaixo, não um problema da splash online.

---

## 3 · PWA / offline

### 3a · Instalabilidade (manifest, ícones, SW, prompt)

**Passos:**
1. Abrir o app e ler `link[rel=manifest]`, `navigator.serviceWorker`, `Page.getInstallabilityErrors` via CDP.
2. Buscar `GET /manifest.webmanifest` e `GET /sw.js` (headers + corpo, via curl — só leitura).
3. Na Mesa (mestre) e na Ajuda (jogador), tocar em **Instalar app** no banner/cartão «Instalar o Mestral como app».

**Esperado:** Manifest com nome/ícones 192+512, SW com handler `fetch`, sem erros de instalabilidade; prompt/banner acionável.

**Visto:**
- Manifest (`200`, `application/manifest+json`): `name:"Mestral RPG"`, `short_name:"Mestral"`, `display:"standalone"`, `theme_color/background_color:"#12100d"`, ícones `/icons/icon-192.png` (192), `/icons/icon-512.png` (512) e `/icons/maskable-512.png` (maskable) — todos `200 image/png`.
- SW: registro ativo em escopo `/` (`https://mestral-rpg.fly.dev/sw.js`). Corpo declara precache do app shell (nunca `/api`, `/ws`), navegação **network-first com fallback ao shell**, estáticos cache-first e leituras `/api` network-first com cache escopado por usuário; handlers `install`/`message`/`activate`/`fetch` presentes (fetch na linha 187 do arquivo servido).
- `Page.getInstallabilityErrors` → `{"installabilityErrors": []}` (antes e depois de tocar Instalar).
- Banner na Mesa: «Instalar o Mestral como app — Funciona offline…» com **Instalar app / Agora não**. Na Ajuda: «Este navegador permite instalar o Mestral como app com um toque» + botão **Instalar app** (e, após dispensar, «Mostrar de novo o convite na Mesa»).
- Ao tocar **Instalar app** (Mesa do mestre e Ajuda do jogador): o harness **não exibiu o prompt nativo de instalação** do navegador, `display-mode: standalone` continuou `false` e o botão permaneceu. Ou seja: **a instalação nativa não foi concluída neste ambiente** — limitação do navegador automatizado, não erro do app (instalável = sim).

**Prints:** `imgs/j5/j5-01-mestre-mesa-claro-1280.png` (banner na Mesa), `imgs/j5/j5-19-jogador-ajuda-claro-1280.png` (cartão Instalar na Ajuda)

**Gravidade:** **Atrito** (BETA-J5-03) — do ponto de vista do teste; para o usuário real o caminho existe. Impacto: baixo-médio — quem depende do «um toque» precisa que o prompt do navegador coopere; a Ajuda oferece o segundo caminho («Mostrar de novo o convite»).

### 3b · Offline sem recarregar — fila e reconexão sem duplicar ✅

**Passos (mestre, Mesa):**
1. Com a mesa aberta e online, emular offline via CDP (`Network.emulateNetworkConditions offline=true`) **sem recarregar**.
2. Enviar «BETA-J5 offline msg2 fila».
3. Restaurar a rede (offline=false) sem recarregar.
4. Recarregar a página e contar ocorrências das mensagens-tags no feed.
5. Repetir o ciclo para o print final (msg3).

**Esperado:** Mensagem guardada com etiqueta clara; ao voltar a rede, sobe **uma única vez**; após reload, continua exatamente uma vez no feed (e visível ao jogador).

**Visto:**
- Offline: aviso «Sem conexão: mensagem guardada na fila», bolha com «**guardada · aguardando conexão**» + «Sai quando a conexão voltar» + selo «**1 guardada** — mensagens, sussurros e rolagens ficam na fila (até 50)». No aparelho: chave `mestral:outbox:v1.<userId>` com 1 item (id, campaignId, tipo `mensagem`, payload).
- Online de novo (**sem reload**): aviso «Conexão restabelecida. 1 item da fila subiu», etiqueta «guardada» some, outbox volta a `[]`.
- Contagem no DOM: msg offline = **1** antes e **1 depois do reload**; a 1ª mensagem (enviada num momento de «Sem conexão» espúrio, ver 3d) também = **1** após reload. O **jogador** vê as três mensagens da mesa uma única vez cada.
- Ciclo repetido para o print (msg3): mesmo comportamento, reconexão imediata.

**Print:** `imgs/j5/j5-03-offline-fila-1280.png` (atenção: no frame o selo legível é «1 guardada» + texto da fila; a etiqueta «guardada · aguardando conexão» da bolha fica acima da dobra nesta captura — o texto completo consta da leitura da página no passo)

**Gravidade:** funciona conforme o esperado. Este é o núcleo «Se a rede cair» das jornadas (leitura do que já carregou + fila + reconexão sem buraco/duplicação) **quando a página já está aberta**.

### 3c · Offline com recarga a frio ❌ (BETA-J5-02 · Bloqueador)

**Passos:**
1. Com a app já usada (SW + caches prontos), emular offline via CDP.
2. Recarregar a Mesa (`location.reload()`) — e, em outra tentativa, navegar direto para `/c/<id>/mesa`.

**Esperado:** O shell em cache abre a mesa já conhecida (leitura do que foi carregado), como promete o banner («o que já foi carregado continua legível») e o comentário do SW (navegação network-first **com fallback ao shell**).

**Visto:**
- A recarga **não abre a mesa**: a URL cai para `/entrar?voltar=%2Fc%2F…%2Fmesa` e a **splash fica presa** («Mestral / Abrindo o Mestral…» ainda no DOM após 2–3 s; no print, só o logotipo em fundo claro, sem sair do lugar).
- Pior: a tela de login por baixo mostra «**A mesa ainda não foi configurada. Criar a conta de mestre.**» — texto falso em produção (a conta existe; `setupRequired:false`). Quem cai na rede sem querer vê pedido de setup em vez da mesa.
- A sessão em si **não** morreu: ao voltar a rede, `GET /api/auth/me → 200` direto, sem redigitar senha. O defeito é de boot offline, não de expiração.
- Repetido como jogador (recarga offline em `/ajuda`): mesmo desfecho (print `j5-20`).

**Print:** `imgs/j5/j5-20-offline-reload-frio-splash-1280.png`

**Gravidade:** **Bloqueador.** Impacto para uma mesa real: wi-fi do local cai e alguém recarrega (ou abre o app instalado) → em vez de reler o feed, vê login + «não configurada». A fila (3b) só salva quem **não** recarregar.

### 3d · «Sem conexão» espúrio com rede saudável ❌ (BETA-J5-01 · Bloqueador)

**Passos:**
1. Na Mesa recém-criada (online: `navigator.onLine=true`, `GET /api/campaigns → 200`, WebSocket manual → OPEN), observar o banner.
2. Ir a **Caderno → Nova nota** e **Campanha → Convites** sem cortar a rede; tentar salvar/gerar.
3. Recarregar a rota e repetir.

**Esperado:** Sem banner offline havendo rede; Salvar nota e Gerar convite funcionam.

**Visto:**
- A Mesa abre ora sem banner («ao vivo pausado» → minutos depois «1 na mesa · ao vivo»), ora com «**Sem conexão. Você continua vendo o que já carregou…**» mesmo com `onLine=true` e API 200. O selo oscila sozinho entre reloads; a mensagem 1 foi aceita nesse estado e **não** entrou na outbox (subiu direto, 1× após reload — sem perda, sem duplicação).
- Em **Nova nota**: banner «Editar nota precisa de conexão… nada é enfileirado» + **Salvar desabilitado** mesmo com título/texto preenchidos (conferido no DOM). Monitorado por ~25 s: nunca limpou sozinho.
- Em **Convites** (primeira entrada): «Convites precisam de conexão… não dá para gerar nem revogar offline» — **sem botão Gerar**. O clique «cedo» após reload criou o convite no servidor, mas a tela trocou para o estado offline antes de mostrar o link «uma só vez» → **token perdido** (convite `8eedad97` tido de ser revogado; novo convite gerado em seguida, com a mesma técnica de clique imediato).
- **Contorno que funcionou (sempre o mesmo):** recarregar a rota e agir **na primeira janela** (preencher e salvar/gerar logo ao montar, antes de o banner voltar). Com isso: nota `gm_only` salva (`cff58010…`), convite válido gerado e usado pelo jogador. Recarregar a Mesa também limpa o banner por alguns minutos.
- Não foi possível, neste ambiente, distinguir «flag de conexão do app dessincronizada do WS» de «harness/browser oscilando» — mas o sintoma ao usuário é idêntico ao de falha de rede, e ele trava escrita que exige conexão.

**Prints:** `imgs/j5/j5-03-offline-fila-1280.png` (banner), `imgs/j5/j5-05-mestre-caderno-gmonly-1280.png` (nota salva após contorno), `imgs/j5/j5-06-mestre-convites-1280.png` (histórico: revogado + usado)

**Gravidade:** **Bloqueador.** Impacto: mesa real em rede boa pode ficar minutos sem conseguir salvar nota ou gerar convite, com mensagem que manda esperar uma conexão que já existe. O usuário não tem botão «tentar de novo» além de recarregar a página.

---

## 4 · Privacidade por papel (mestre × jogador × visitante)

Campanha `BETA-J5…` com: mestre (login do cofre), 1 jogador (cadastro novo pelo convite) e visitante sem sessão. Nota `gm_only` criada pelo mestre: título «BETA-J5 segredo do mestre», texto «Texto secreto gm_only …» (id `cff58010-80c1-41c7-9081-99639e61a1cf`).

### Mestre ✅ vê os controles do GM
- Cabeçalho com selo **Mestre** + link **Campanha (membros, convites, ajustes)** (só ele tem).
- Mesa: botão **Rolagem privada: desligada**, compositor completo.
- Combate: «O mestre avança o turno» + link **Iniciar combate**.
- Caderno: **Nova nota**, nota «Só mestre» listada com trecho, seletor «Só mestre (padrão) | Pública», **Publicar no feed (handout)**.
- Biblioteca: abas **Catálogo / NPCs da mesa / Minha biblioteca**.
- Campanha → Convites: **Gerar link de convite** (link «uma só vez» + Copiar + «Abrir convite como visitante»), **Revogar**, histórico com código curto (sem token).

**Prints:** `j5-01` (mesa), `j5-04-mestre-combate-1280.png`, `j5-05-mestre-caderno-gmonly-1280.png`, `j5-06-mestre-convites-1280.png`

### Jogador ✅ NÃO vê controles do GM nem a nota secreta
Verificado na sessão isolada do jogador (`360` e `1280`):
- **Sem** link **Campanha** no cabeçalho; abrir `/campanha` por URL direta → volta à Mesa com aviso «**Só o mestre da mesa faz isso. Peça ao mestre da sua mesa.**»
- Mesa: **sem** botão de rolagem privada (presente no mestre, ausente aqui).
- Combate: texto neutro «Quando o mestre iniciar…» — **sem** «Iniciar combate».
- Caderno: «**0 notas públicas** — O mestre ainda não publicou notas»; **sem** Nova nota. URL direta da nota secreta → «**Esta nota não está aqui** — Ela é Só mestre ou foi removida — o servidor responde «não encontrada»…». Título e texto do segredo: **ausentes** na lista, no acesso direto e no feed da Mesa.
- Biblioteca: abas **Catálogo / NPCs da mesa** apenas — **sem** «Minha biblioteca» (a nota de rodapé continua explicando que jogadores veem só campos marcados; nenhum NPC foi criado nesta jornada para exercitar o detalhe — ver «Não testado»).
- Vê normalmente o que é dele: feed com as 3 mensagens do mestre (1× cada), Ficha («Você ainda não tem personagem… Criar personagem»), presença «2 na mesa · ao vivo».

**Prints:** `j5-08-jogador-mesa-claro-1280.png`, `j5-09-jogador-combate-sem-gm-1280.png`, `j5-10-jogador-caderno-sem-gmonly-1280.png`, `j5-11-jogador-nota-direta-negada-1280.png`, `j5-12-jogador-biblioteca-1280.png`, `j5-16-jogador-mesa-360.png`

### Visitante ✅ NÃO vê conteúdo da mesa
- Sem sessão, o link de convite válido abre só a **prévia pública**: nome da mesa, sistema «D&D 5e 2024 · SRD 5.2.1», papel «Jogador», validade — **sem chat, sem notas, sem catálogo**.
- Navegação direta para `/mesa`, `/biblioteca`, `/caderno`, `/combate` → redireciona para `/entrar?voltar=…` nas quatro rotas.
- Convite já usado → «Este convite não vale mais» (comportamento correto, visto no mobile).

**Prints:** `j5-13-visitante-previa-convite-1280.png`, `j5-14-visitante-mesa-sem-sessao-1280.png`, `j5-17-visitante-previa-360.png`

**Gravidade da privacidade:** nenhuma falha encontrada nos três papéis. Matriz completa executada.

---

## Achados (consolidados)

### BETA-J5-01 · Bloqueador — «Sem conexão» espúrio trava nota/convite com rede saudável
- Passos/evidência: §3d. Banner offline com `onLine=true`, API 200 e WS OPEN; **Salvar** (nota) desabilitado e **Gerar convite** ausente até reload + ação imediata; 1 convite perdido (gerado no servidor, link nunca exibido) e revogado manualmente.
- Impacto: preparar a sessão (notas/convites) pode ficar impossível por minutos numa rede boa; a única saída é recarregar, sem texto que sugira isso.
- Recomendação (observação separada): exibir o motivo real da «desconexão» (ex.: canal ao vivo/timeout) com ação «tentar de novo», e nunca esconder o link do convite recém-criado por mudança de estado de conexão.

### BETA-J5-02 · Bloqueador — Recarga offline a frio não abre a mesa (splash preso + login «não configurada»)
- Passos/evidência: §3c, prints `j5-20` (e DOM com splash + «A mesa ainda não foi configurada»). Sessão sobrevive (me=200 ao religar).
- Impacto: a promessa offline («o que já foi carregado continua legível») vale só sem recarregar. Quem abre o app instalado sem rede não relê o feed.
- Recomendação: no boot offline, montar o shell da última rota conhecida a partir do cache (leitura) e, se exigir login, não mostrar texto de setup quando `setupRequired=false` já foi observado neste aparelho.

### BETA-J5-03 · Atrito — Instalação PWA não concluível no navegador de teste
- Passos/evidência: §3a. Instalável (`getInstallabilityErrors=[]`, manifest/ícones/SW OK, banner + botão na Ajuda), mas tocar **Instalar app** não disparou o prompt nativo neste harness (standalone permaneceu `false`).
- Impacto: não-testado por ambiente, não defeito comprovado do produto. Exige reteste num navegador de usuário (Chrome/Android ou desktop) para fechar o critério «instalar».

### BETA-J5-04 · Atrito — Ajuda/Aparência está atrás do login (visitante sem sessão não alcança)
- Passos/evidência: em `/entrar` sem sessão **não há** link de Ajuda (só Trocar senha, Licença e créditos); Aparência só existe dentro da campanha (`/ajuda`), para mestre e jogador.
- Impacto: quem ainda não entrou não troca o tema para ler o login/convite em luz forte. Aceitável se for decisão («vale para todos os papéis» já logado), mas é fricção para o primeiro acesso com luz.

### BETA-J5-05 · Atrito — Banner offline/fila sem ação de reconexão na Mesa
- Passos/evidência: §3b/§3d. Com o banner presente, os caminhos são esperar ou recarregar; não há botão «Tentar reconectar» na Mesa. (Na fila offline sem reload, a reconexão foi automática e correta.)
- Impacto: em queda real curta, o usuário hesita entre esperar e recarregar — e recarregar offline cai no BETA-J5-02.

### BETA-J5-06 · Polimento — Splash sem texto/indicador no frame
- Passos/evidência: §2, prints `j5-02`/`j5-18`. O DOM traz «Abrindo o Mestral…», mas o frame mostra só o logotipo (fundo escuro fixo `#12100d` mesmo com tema claro ativo — composição correta para splash PWA, e contraste bom).
- Impacto: mínimo online (~0,5 s). Em rede lenta pode parecer travado por não haver progresso visível.

### BETA-J5-07 · Polimento — Tema claro reverteu para Escuro na sessão do mestre após re-login
- Passos/evidência: §1. Reload e nova aba persistiram; depois que a sessão do mestre caiu para `/entrar` (durante tentativa de nota) e houve novo login do cofre, a Ajuda voltou a **Escuro pressionado**, `mestral.tema` ausente e fundo escuro. Reaplicar Claro persistiu normalmente daí em diante.
- Impacto: baixo; possível escrita concorrente entre abas durante quedas de sessão neste ambiente. Vale um reteste manual: trocar tema, sair/entrar, conferir.

### BETA-J5-08 · Polimento — Barra inferior cobre o topo dos botões de Aparência na Ajuda (1280×720, tema escuro)
- Passos/evidência: print `j5-07` na versão escura (antes da recaptura clara) mostrava os botões Escuro/Claro parcialmente sob a barra fixa inferior; na versão clara (`j5-19`, jogador) a Ajuda rolou sem sobreposição. Como o frame escuro foi substituído pela recaptura clara, trato como observação de um frame, não reproduzida na recaptura.
- Impacto: se confirmar, o alvo de toque do tema fica parcialmente escondido na primeira dobra em 720p. Reteste recomendado com scroll no topo da Ajuda.

---

## Mobile 360×800 (síntese)
- Mestre e jogador na Mesa: sem overflow horizontal (`scrollWidth == clientWidth == 360`), compositor e abas usáveis; ações primárias (Enviar/Rolar) visíveis. Prints `j5-15`, `j5-16`.
- Visitante: prévia do convite íntegra; convite usado → «não vale mais». Print `j5-17`.
- Splash mobile aos ~503–521 ms. Print `j5-18`.
- Tema claro não foi alternado no mobile (alternado nos dois papéis no desktop; a preferência é a mesma chave `mestral.tema` por origem — ver «Não testado»).

## O que foi testado · o que não foi

**Testado com evidência:** tema claro (mestre+jogador, reload, nova aba) · splash carga/recarga desktop+mobile com cronometragem · manifest/ícones/SW/`getInstallabilityErrors` · banner e botão Instalar (Mesa+Ajuda) · offline sem reload (fila, outbox, reconexão ×1, contagem após reload, visão do jogador) · offline com reload (falha) · banner «Sem conexão» espúrio (nota/convite) · criar campanha BETA-J5, gerar/revogar/usar convite · cadastro do jogador pelo convite · nota `gm_only` criada e negada ao jogador (lista, URL direta, feed) · controles GM presentes/ausentes por papel · visitante bloqueado nas 4 rotas · os dois viewports.

**Não testado / não concluído:**
- **Instalação nativa do PWA** (prompt do SO/navegador): o harness não exibiu o diálogo; `standalone` permaneceu `false`. Motivo: ambiente automatizado. Evidência indireta forte de instalabilidade (§3a).
- **Abrir app instalado offline** (ícone da tela inicial): depende do item acima.
- **Fila de sussurro/rolagem offline** (só mensagem exercitada, 2 ciclos) e limite de 50 itens.
- **Flicker em vídeo frame a frame** da splash (observado por polling DOM ~40 ms + prints; sem gravação).
- **Tema claro alternado no viewport mobile** e **Aparência sem sessão** (inexistente — BETA-J5-04).
- **NPCs da mesa / «Minha biblioteca» do mestre × campos visíveis ao jogador** (nenhum NPC criado; matriz de papéis cobriu catálogo/caderno/combate/campanha/mesa).
- **Combate ao vivo iniciado** (controles de turno/iniciativa do mestre além do «Iniciar combate»): a privacidade foi provada pelo botão ausente no jogador; o fluxo de combate em si é de outra jornada.
- **Sessões do Caderno** (aba): fora do escopo J5.
- BETA-J5-07/BETA-J5-08: observações de frame único, sem reprodução controlada — reteste manual sugerido.

## Limpeza e integridade do repo
- Escrita apenas em `evidencia\beta\imgs\j5\` (20 prints) e neste arquivo. `evidencia\beta\00-index.md` e `imgs\` fora de `j5\` não foram tocados (irmãs J1–J4 em paralelo).
- Nenhum script efêmero foi criado no repo (browser interativo + curl de leitura); a pasta temporária de leitura fora do projeto foi removida ao fim. Código (`app\`) intacto; sem commit/push.
- `HEAD` esperado `892eb2d`; `git status` só com `?? evidencia/beta/` (destino autorizado) + `?? .tmp-p3-pyramid/` pré-existente de outra frente, não tocado por esta jornada. Contagem final conferida por listagem do diretório (20 PNGs em `imgs\j5\`).
- Dados criados em produção: campanha `BETA-J5…`, 3 mensagens de teste, 1 nota `gm_only`, convites (1 revogado, 1 usado no cadastro do jogador, 1 válido para print da prévia) e a conta de teste do jogador — tudo com prefixo de teste, sem dados pessoais/reais.
- Senhas: login do mestre veio do cofre (nunca impresso); senha da conta de teste do jogador é efêmera e não consta deste relatório.

---

## RESUMO-J5
```
jornada: parcial
bloqueador: 2 (BETA-J5-01 banner de desconexão espúrio travando escrita; BETA-J5-02 reload offline não abre a mesa)
atrito: 3 (BETA-J5-03 instalação PWA não concluída no harness; BETA-J5-04 Aparência atrás do login; BETA-J5-05 sem ação de reconexão no banner)
polimento: 3 (BETA-J5-06 splash sem indicador visível; BETA-J5-07 tema reverteu após re-login do mestre; BETA-J5-08 barra inferior sobre botões da Ajuda em um frame)
prints: 20
tema-claro: persistente (reload + nova aba, mestre e jogador)
splash: ~500-520ms até aparecer, sem flicker observado online
pwa: instalável (errors=[]); instalação nativa NÃO testada (harness)
offline-fila: OK sem reload (reconexão sem duplicar ×2 ciclos); FALHA com reload a frio
privacidade: mestre OK · jogador sem GM e sem gm_only OK · visitante bloqueado OK
```

SOURCES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\imgs\j5\ -> 20 prints (tema, splash, offline/fila, três papéis, dois viewports)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md -> contexto de papéis/sessão lido antes do teste
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md -> jornadas J12 (queda de rede) e J13 (instalar PWA) como referência de esperado
