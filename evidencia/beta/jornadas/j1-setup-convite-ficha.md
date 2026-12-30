# Jornada 1 (BETA-J1) — setup do mestre, convite, visitante e ficha 5e 2024

- **App real:** `https://mestral-rpg.fly.dev` (Fly, produção)
- **Viewports:** `1280x720` desktop e `360x800` mobile (emulação CDP no Chromium real)
- **Personas:** Mestre (`beta-mestre@mestral.local`, login do cofre usado — senha nunca impressa) e Visitante/Jogador (`beta-j1-visitante@mestral.local`, nome `BETA-J1 Visitante`, senha de teste criada no aceite)
- **Campanha de teste:** `BETA-J1-campanha` — id `01bbb20f-aeb1-4209-b9b0-cb2aeb7047bb`
- **Ficha:** `BETA-J1 Heroi` → editada para `BETA-J1 Heroi Editado` — id `aaff0753-3604-4ab4-ab86-de29e6057061`
- **Pré-checagens:** `GET /api/health` → `status:ok, wsClients` variou (0→14 conforme sessões), `db.ok:true`; `GET /api/auth/status` → `{"setupRequired":false}`
- **Cofre:** `browser_vault list target=browser` e `target=preview` devolveram 1 item: handle `vault_1b9a6558d1a0`, label `Mestral-RPG`, origin `https://mestral-rpg.fly.dev`, identifier `beta-mestre@mestral.local`, `available:true`. `fill` → `filled_fields:2, identifier_filled:true`. (Nas tentativas anteriores do P4 vinha vazio; desta vez entregou — login do cofre usado nas 3 entradas do mestre.)

## Passo 1 — Acesso do mestre

**Passos executados**
1. Abrir `/` (redireciona para `/entrar` quando deslogado) e `/entrar` em sessão limpa desktop e mobile.
2. Submeter vazio; depois e-mail do mestre + senha errada de teste.
3. Abrir `/redefinir-senha` deslogado (só leitura, sem alterar senha).
4. Entrar com o cofre; observar `/campanhas`, avatar/menu e logout.

**Esperado:** login vazio/errado com erro claro sem vazar existência da conta; `/redefinir-senha` explicando o fluxo real; estado logado com nome/avatar e logout encontrável.

**Visto**
- Vazio: `Não foi possível entrar — Informe e-mail e senha.`
- Errado: `Não foi possível entrar — E-mail ou senha incorretos.` (mensagem genérica, sem confirmar se o e-mail existe — bom)
- `/redefinir-senha` deslogado: título `Trocar senha`, texto `Entre com a sua conta para trocar a senha. Por segurança, a senha só é trocada pelo próprio usuário conectado — o mestre não gera código nem redefine a senha de ninguém.` + link `Entrar para trocar a senha`. **Não há recuperação por e-mail/código** — divergência conhecida em relação à J15 de `ux/02-jornadas.md` (registrada, senha não alterada).
- Logado: toast `Bem-vindo, beta-mestre!`, botão `Sua conta: beta-mestre`, avatar circular `B`, nome/e-mail no menu, botão `Sair` presente no menu da conta (`Sair é o único lugar de sair da conta.`). Logout visível após abrir o menu da conta (não na barra principal).
- Sessão expirou durante a jornada: navegações seguintes voltaram para `/entrar?voltar=…` e o login do cofre + `voltar` retornou à rota protegida — comportamento correto observado 2×.

**Prints:** `imgs/j1/j1-01-login-desktop.png`, `imgs/j1/j1-01b-login-erro-desktop.png`, `imgs/j1/j1-01c-redefinir-senha.png`, `imgs/j1/j1-02-campanhas-lista-mestre.png`, `imgs/j1/j1-11-login-mobile.png`

**Gravidade/impacto:** sem achado bloqueador neste passo. Polimento: `BETA-J1-01` — logout escondido no menu da conta (esperado em produto, mas em tela pequena exige descobrir o avatar); impacto baixo. `BETA-J1-02` (Polimento/conteúdo) — `/redefinir-senha` não oferece recuperação para quem esqueceu a senha deslogado; uma mesa real que perca a senha do GM fica sem caminho pela UI (decisão de produto documentada no `contrato-api.md`, mas diverge da J15).

## Passo 2 — Criar campanha BETA-J1

**Passos executados**
1. Em `/campanhas` logado como mestre, clicar `Criar campanha`.
2. Modal: texto `Só o nome basta. A campanha nasce D&D 5e 2024, ativa, com você como mestre.` — campo único `Nome da campanha`.
3. Preencher `BETA-J1-campanha` e confirmar.

**Esperado:** campanha criada só com nome (sistema 5e 2024 padrão), abrindo na Mesa como Mestre.

**Visto:** toast `Campanha criada: BETA-J1-campanha`, abertura em `/c/01bbb20f-aeb1-4209-b9b0-cb2aeb7047bb/mesa` como `Mestre`, com cartão `Próximo passo · 1 de 3` (`Convide seus jogadores / Crie a primeira ficha / Role o primeiro d20`), banners de ajuda/instalação dispensáveis e controles de Rolar/Mensagem. Na lista `/campanhas` aparece `BETA-J1-campanha — Mestre · dnd5e-2024 · criada em 30/12/2026` (print `j1-02`). Não pediu descrição/sistema.

**Prints:** `imgs/j1/j1-04-mesa-banners-mestre.png`, `imgs/j1/j1-02-campanhas-lista-mestre.png`

**Gravidade/impacto:** nenhum achado. Fluxo em 1 gesto, coerente com a doc.

## Passo 3 — Convite por link (prévia / copiar / revogar / gerar de novo)

**Passos executados**
1. Na Mesa nova, cartão `Convide seus jogadores → Gerar link de convite`; depois `Campanha → Convites`.
2. Tentar gerar pela UI; inspecionar estado de conexão.
3. Diagnosticar WebSocket: teste manual `new WebSocket(wss…/ws)` → `open` + `close 4408 too_many_connections`. `/api/health` com `wsClients` 9–14 (sessões de outras jornadas/beta abertas no mesmo IP/conta). Código (só leitura): limite `DEFAULT_MAX_SOCKETS_PER_USER = 5` (`app/server/src/ws.js:17`), excedente fecha com 4408; cliente trata qualquer não-`subscribed` como reconectando → `onlineParaEscrita=false`.
4. Consequência observada na UI do mestre: banner `Sem conexão…` + tela `Convites precisam de conexão` (sem botão Gerar, sem lista) — prints `j1-03`/`j1-05`. A janela online existe por instantes no load (`conectando` libera escrita), mas o flip para offline antes do clique derrubava os refs (`is gone: the page changed`) em todas as tentativas de gerar/copiar/revogar pela UI.
5. **Contorno documentado (não é comportamento de usuário):** criar/revogar convites pela API autenticada do mestre na própria página (`POST /api/campaigns/:id/invites`, `DELETE …/invites/:id` — endpoints do `contrato-api.md` §2.3), guardando o token só na resposta de criação. Foram criados: `383b40b9…` (revogado, token truncado na saída — não reutilizável), `2037943f…` (token conhecido, usado para prévia válida → revogado → prévia inválida), `d1adfa83…` (token conhecido, aceito pelo visitante no passo 4 — prova de “gerar de novo válido e distinto”), `d95b812c…` (extra, só prévia, não aceito).
6. Prévia: abrir `/convite/<token>` válido já logado como mestre e deslogado (sessão limpa); abrir token revogado e token já usado.
7. Copiar: o botão `Copiar link` da UI **não pôde ser clicado** porque o cartão do link novo só renderiza no estado online que o flip WS impedia. Verificação por código (só leitura, não substitui o clique): `Campanha.jsx:143-148` usa `navigator.clipboard.writeText(link)` com toast `Link copiado.` e fallback selecionando `#invite-link`; campo `readOnly` com o link completo e botão `Abrir convite como visitante`. Clipboard real **não verificado**.

**Esperado (4 estados)**
- (a) Prévia sem vazar conteúdo da mesa/feed/personagens.
- (b) Copiar coloca o link completo no clipboard.
- (c) Revogar invalida o link antigo na hora.
- (d) Gerar de novo produz link novo, distinto e válido.

**Visto**
- (a) Prévia válida (deslogado e logado): `Você foi convidado para «BETA-J1-campanha»`, `Mesa: BETA-J1-campanha`, `Sistema: D&D 5e 2024 · SRD 5.2.1`, `Seu papel: Jogador`, `Validade: até 02/01 02:23` (e 02:33 no extra), botões `Aceitar convite` / `Já tenho conta — entrar`. **Nenhum** conteúdo da mesa (mensagens, personagens, notas) na prévia. Logado como mestre, a prévia avisa `Conectado como beta-mestre… «Entrar nesta mesa» aceita com a sua conta atual` — correto.
- (b) **Não exercitado pela UI** (bloqueado pelo flip offline do mestre). Por leitura de código o fluxo existe; fica como não-testado (ver seção final).
- (c) Revogar via API (DELETE → 204): `GET /api/invites/<token>` → `404 {"error":"invite_invalid"}`; abrir o link revogado mostra `Este convite não vale mais — Ele expirou, já foi usado ou foi revogado. Peça um novo link ao mestre.` + `Já tenho conta — entrar`. Lista via API marca `revokedAt`. O botão `Revogar` da UI foi visto na lista (estado online breve), mas o clique também foi derrubado pelo flip.
- (d) Novo convite `d1adfa83…` (distinto, token diferente) abriu prévia válida e foi aceito no passo 4 — regeneração funciona no servidor. Token já usado (`d1adfa83` após aceite) volta à mesma tela `não vale mais` — uso único confirmado.

**Prints:** `imgs/j1/j1-06-convite-previa-valida-desktop.png` (válida), `imgs/j1/j1-12-convite-revogado-mobile.png` (revogado mobile), `imgs/j1/j1-15-convite-previa-mobile.png` (válida mobile), `imgs/j1/j1-03-convites-lista-mestre.png` + `imgs/j1/j1-05-convites-offline-mestre.png` (gate offline do mestre)

**Achados**
- `BETA-J1-03` — **Bloqueador** (comportamento real observado, causa-raiz em código): com ≥5 sockets WS da mesma conta/IP (9–14 clientes em `/api/health` durante o teste, partidas de outras jornadas paralelas), o cliente do mestre cai em `Sem conexão` permanente e **Convites (gerar/copiar/revogar pela UI), ajustes e demais escritas ficam indisponíveis** mesmo com HTTP 200 em tudo (`navigator.onLine=true`, APIs respondendo). O banner diz “sem conexão” havendo rede — mensagem enganosa; nenhum aviso menciona limite de conexões nem oferece “tentar de novo”. Impacto para mesa real: GM com 2 abas + celular/tablet da mesma conta ou IP compartilhado pode perder convites/edições sem entender o porquê. Evidência: `close 4408 too_many_connections` no WS manual, tela `Convites precisam de conexão`, `wsClients` no health. Os 4 estados foram provados no servidor via API; copiar pela UI ficou não-testado por este gate.
- `BETA-J1-04` — **Atrito**: a tela offline de Convites some com a lista/botões em vez de mostrar a lista em leitura + erro só ao agir; o mestre não sabe se já tem convite válido. Impacto: retrabalho/confusão em queda de rede real.
- `BETA-J1-05` — **Polimento**: token aparece truncado em logs de ferramenta (`Y8LFni...JvjM`) — comportamento do harness, não do produto; sem ação. (Registrado só para não confundir com vazamento do app.)

## Passo 4 — Visitante por link (contexto anônimo)

**Passos executados**
1. Sessão de navegador separada e sem cookies do mestre (`j1-anon-visitante`), abrir o link **válido** `d1adfa83…` (token novo pós-revogações).
2. Clicar `Aceitar convite` → `/convite/<token>/aceitar` (`Passo 2 de 2`, campos `Seu nome`, `E-mail`, `Senha — Pelo menos 10 caracteres.`).
3. Preencher `BETA-J1 Visitante` / `beta-j1-visitante@mestral.local` / senha de teste e confirmar.

**Esperado:** criar conta de Jogador, cair na Mesa da campanha, sem nenhum controle de GM (sem aba Campanha/Convites, sem “só mestre”).

**Visto:** toast `Bem-vindo à mesa, BETA-J1 Visitante!`, URL `/c/01bbb…/mesa`, cabeçalho `BETA-J1-campanha — Jogador`, presença `2 na mesa · ao vivo` (mestre + visitante — WS do visitante conectou, diferente do mestre saturado). Navegação: Mesa/Ficha/Combate/Caderno/Biblioteca, **sem** link `Campanha (membros, convites, ajustes)` e sem texto `Convites/só mestre/Gerar link/Revogar` no DOM (checagem `False` para esses termos). Botões de rolar/mensagem iguais aos do mestre exceto papel privado/GM ausentes.

**Prints:** `imgs/j1/j1-08-mesa-visitante-desktop.png`

**Gravidade/impacto:** nenhum achado. Fronteira de papel correta nesta jornada (rota GM digitada não foi tentada aqui — escopo das outras jornadas).

## Passo 5 — Ficha 5e 2024 pelo template (5 escolhas) e números

**Passos executados**
1. Como visitante, `Ficha → Criar personagem` (tela `Você ainda não tem personagem nesta mesa`).
2. **5 escolhas:** (1) Nome `BETA-J1 Heroi`; (2) Classe `Fighter (Guerreiro)` (13 opções; ao escolher mostra `Dado de vida d10 · salvaguardas Força e Constituição · escolha 2 perícias`); (3) Espécie `Human (Humano)` (`Deslocamento 30 pés`); (4) Antecedente `Criminal (Criminoso)` — catálogo SRD ofereceu só 4 antecedentes nesta tela (Acolyte, Artisan, Charlatan, Criminal); mostra `+2 DES e +1 CON · talento Alert · perícias fixas Furtividade, Intuição`; (5) Perícias da classe Fighter (8 opções, escolha 2): `Atletismo (FOR)` + `Percepção (SAB)` → `2 de 2 escolhidas`; aviso `O antecedente já dá Furtividade e Intuição (fixas, somadas às da classe)`.
3. Conferir o bloco `O que já vem preenchido` antes de salvar e clicar `Salvar personagem`.

**Esperado:** ficha jogável derivada pelo servidor, coerente com as escolhas (Guerreiro d10, Criminal +DES/+CON, 2 perícias da classe + 2 fixas do antecedente).

**Visto — ficha resultante (`/ficha/aaff0753…`, toast `Personagem criado: BETA-J1 Heroi`)**
- Cabeçalho: `BETA-J1 Heroi — Guerreiro · Humano · Criminoso`; botões `Cuidar · PV`, `Editar`.
- **PV 10/10** (d10 + CON 11→+0 = 10 ✓); **CA 16** (Cota de malha ✓); **Iniciativa +1** (DES 12→+1 ✓); **Percepção passiva 12** (10 + SAB 0 + prof +2 ✓); **Deslocamento 30 pés** ✓; **Proficiência +2** (nível 1 ✓). Selo `Calculado — derivados pelo servidor`.
- Atributos: FOR 10 (+0), DES 12 (+1), CON 11 (+0), INT 10 (+0), SAB 10 (+0), CAR 10 (+0) — base 10 + bônus do Criminal (+2 DES, +1 CON) ✓.
- Salvaguardas: FOR +2 •, CON +2 • (prof. Fighter), demais +0/+1 conforme atributo ✓.
- Perícias proficientes (••): **Atletismo +2** (FOR+prof ✓), **Percepção +2** (SAB+prof ✓), **Intuição +2** (fixa Criminal ✓), **Furtividade +3** (DES+1+prof+2 ✓). Restantes +0/+1 só por atributo, sem proficiência indevida ✓.
- Ataque: **Longsword — Acerto 1d20+2** (FOR+0+prof+2 ✓), **Dano 1d8+0** (FOR+0 ✓), crítico `2d8+0`, maestria `sap` ✓. Equipamento inicial da classe presente; traço `Alert — Talento de origem do Criminoso` ✓.
- Todas as linhas de salvaguarda/perícia/ataque são botões `Rolar …` com o total esperado no rótulo (ex.: `Rolar Atletismo (1d20+2) (proficiente)`) — jogável direto no feed.

**Veredito de coerência:** números **coerentes entre si e com as 5 escolhas** (conferidos à mão acima). Nenhuma divergência encontrada.

**Prints:** `imgs/j1/j1-09-ficha-desktop.png`, `imgs/j1/j1-13-ficha-mobile.png`, `imgs/j1/j1-14-ficha-mobile-rolada.png`

**Achados**
- `BETA-J1-06` — **Atrito**: catálogo de antecedentes na criação ofereceu apenas 4 opções (Acolyte/Artisan/Charlatan/Criminal) enquanto classes (13) e espécies (9) estavam completas — jogador que queria outro antecedente SRD não encontra. Se for recorte do SRD 5.2.1, a tela não diz; impacto: escolha “5 escolhas” mais pobre que o esperado. (Classes/espécies completas conferem.)
- Mobile 360×800: sem overflow horizontal (`scrollWidth == clientWidth == 360`), alvos tocáveis; rolagem mostra atributos/perícias/ataques normalmente.

## Passo 6 — Editar e persistir (F5)

**Passos executados**
1. Na ficha do visitante, `Editar` (`/ficha/<id>/editar`, subtítulo `Editar ficha · dono e mestre`).
2. Alterar `Nome`: `BETA-J1 Heroi` → `BETA-J1 Heroi Editado`; `Salvar ficha` → toast `Ficha salva.`, permanece no editor já com título novo.
3. Voltar à ficha (`Ficha de BETA-J1 Heroi Editado`), conferir H1, recarregar a página (F5/`location.reload()`), conferir de novo.
4. Reabrir `Editar` após reload e conferir campo Nome; repetir na sessão mobile (login do visitante com `voltar` → ficha).

**Esperado:** edição salva no servidor e visível após reload completo, na ficha e no editor.

**Visto:** antes do F5 H1 = `BETA-J1 Heroi Editado`; após F5 H1 = `BETA-J1 Heroi Editado` (idêntico, nada de cache stale); editor pós-reload mostra `Nome = BETA-J1 Heroi Editado`, demais campos intactos (atributos, perícias, Longsword). Edição existe em: `Ficha → Editar` (identidade/atributos/perícias/ataques), `Cuidar · PV` para PV atual (editor avisa que PV atual não muda ali).

**Prints:** `imgs/j1/j1-10-ficha-editar-desktop.png`, `imgs/j1/j1-10b-ficha-apos-reload-desktop.png`, `imgs/j1/j1-13-ficha-mobile.png` (nome editado no mobile)

**Gravidade/impacto:** nenhum achado. Persistência provada por reload real.

## Não testado / não consegui testar

| Item | Motivo |
|---|---|
| Botão `Copiar link` da UI de convites (clipboard real) | Gate WS 4408 do mestre (`BETA-J1-03`) impedia o estado online estável; fluxo existe em código (`Campanha.jsx:143`) mas clique/leitura do clipboard não foram executados. |
| Gerar/revogar convite **pelos botões da UI** do mestre | Mesmo gate 4408; provado no servidor pela API autenticada (criar 201, revogar 204 → 404 na prévia, regenerar válido aceito). |
| Trocar senha logado (`/redefinir-senha` autenticado) e recuperação deslogado | Instrução explícita do card: não alterar a senha do mestre; só leitura feita. Recuperação por e-mail não existe na tela (registrado em `BETA-J1-02`). |
| Rolar perícia/ataque da ficha no feed, dano/cura em `Cuidar · PV`, combate | Fora do escopo da J1 (cards próprios); botões e rótulos conferidos, clique de rolagem não executado. |
| Tema claro, PWA/instalação, offline/fora de escopo, import/export | Cards próprios do P4; não executado aqui. |
| 360×800 em `/convite/aceitar` e no editor completo | Mobile provado em login, prévia (válida/revogada), mesa visitante e ficha (topo + rolada); aceite/editor foram exercidos em desktop e a ficha editada foi relida no mobile. |
| Logout clicado até `/entrar` | Botão `Sair` visto no menu da conta; não clicado para não perder a sessão do mestre no meio da jornada (sessões já expiravam sozinhas e voltavam com `voltar`). |

## Higiene / limpeza

- Escrita só em `evidencia/beta/` (prints `imgs/j1/` + este relatório). Nenhum arquivo do produto criado/alterado.
- Tokens de convite de teste: 2 revogados, 1 usado no aceite, 1 extra válido **não aceito** (`d95b812c…`, expira em 72h — revogação recomendada ao dono se quiser limpar; é só teste, sem dados reais).
- Arquivos efêmeros com tokens em `%TEMP%` (`j1_tok1.txt`, `j1_tok_ui.txt`, `j1_tok_previa.txt`) — ver evidência de deleção no fechamento do card (`git status` no relatório do card).
- HEAD inicial conferido no início da execução; `git status --porcelain` final no fechamento (esperado apenas `?? evidencia/beta/` pré-existente de outros cards).

```
RESUMO-J1
jornada_concluida: parcial
bloqueadores: 1
atrito: 2
polimento: 2
```

> `parcial` porque o passo 3 (copiar/gerar/revogar **pela UI do mestre**) ficou bloqueado pelo gate WS 4408 (`BETA-J1-03`), embora os 4 estados do convite tenham sido provados no servidor/prévia (prévia válida, revogado→404+ tela inválida, regenerado→aceite do visitante, usado→inválido) e os passos 1, 2, 4, 5, 6 concluídos de ponta a ponta nos dois viewports.
