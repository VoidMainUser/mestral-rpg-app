# 04 · Wireframes lo-fi anotados — Card A4

Arquivo único: **`index.html`** (HTML + CSS + JS inline; sem build, sem CDN, sem fontes externas; roda offline).
Cobre **95 telas** nos dois viewports — **360×800** (celular, desenhado primeiro) e **1280×720** (desktop) —, cada uma com anotações de **em ~5 s** (título · estado · ação principal), **ordem de foco (Tab)**, **comportamento**, **segundo nível · fora desta tela**, os **quatro estados** (vazio · carregando · erro · offline), **360×800 · alvos · acessibilidade** e **próximas telas** (links para a tela seguinte do fluxo).
As 9 telas acrescentadas pelo card D (extensão do dono) estão marcadas no índice: **C7–C11** (testes de morte no combate: turno do caído, mestre, estável, morta, cura revertendo), **F7** (Ficha em PV 0 fora do combate), **F8** (Ficha com o Dado Vantagem/Desvantagem), **M10** (folha Expressão com o bloco Dado) e **M11** (Mesa com V/D, cancelamento e teste de morte no feed) — ver `ux/10-testes-de-morte.md`, `ux/11-vantagem-desvantagem.md`, `decisoes/ADR-0007`, `decisoes/ADR-0008`. A folha Expressão (M4) e os Padrões P1/P2/P7 foram atualizados.

O bloco **Entrada** foi reformado pelo **Auth v2** (U1/U2/U3): as telas E2–E5 e E8–E11 seguem AV-01…AV-10 e as folhas de estado E12, E17 e E18 mostram erro de campo, erro de ação, 429, 403, offline, link expirado e contagem do reenvio — nos dois viewports, com as mesmas anotações (5 s · foco · comportamento · quatro estados).

O grupo **Conta** (fluxo **E19–E24**, card E1/E2 de exclusão de conta) é a exclusão da própria conta **em página** — `/conta` → `/conta/excluir` → `/conta/excluida` — com **nenhum diálogo/modal ou `confirm` em nenhum passo** (ED-26): a página do aviso é longa e dinâmica (um cartão por mesa, select de novo mestre, linha «Falta: …») e o botão destrutivo é o último bloco, atrás de senha (ou e-mail, na conta só-Google), da palavra `EXCLUIR` e da escolha de novo mestre. Marcação de referência em `ux/16-auth-account-delete-ui/telas/*.html`; critérios ED-01…ED-36 em `ux/15-auth-account-delete/02-analysis/07-criterios-aceite-ed.md`. O grupo **Conta e membros** (8 telas, **CM-01…CM-05**, M1 `ux/21-conta-membros` → M2 `ux/22-conta-membros-ui`): **CM-01** Sua conta (`/conta`: 360 coluna única, 1280 em 2 colunas no cartão 980; e-mail como **texto** somente leitura; perigo «Excluir minha conta» por último, nunca na 1ª dobra em 360 nem na coluna 1 em 1280), **CM-01E** estados (só-Google com [Definir senha] · sair com fila com «Confirmar saída» · carregando · erro · offline), **CM-02** Definir senha (`/conta/definir-senha`, cartão 600), **CM-03** Membros — mestre (faixa «⚙ Campanha» + sub-abas só mestre, [Ir para Convites], bloco «Sair da mesa» sem botão), **CM-03T** confirmações inline e transferir (na própria linha, `role=group`, Esc devolve o foco, sem modal), **CM-03U** mestre único (vazio «Convide seus jogadores para a mesa.» + aviso de GM único), **CM-04** Membros — jogador (somente leitura + «Sair da campanha») e **CM-05** Entrar — sessão expirada (`/entrar?motivo=sessao`, faixa `role=status`). Critérios MC-01…MC-58 (AC-253…AC-310). **Dois deltas** nas telas existentes: em **E14** (`/campanhas`) o cartão da conta ganha **[Sua conta]** (48, ≥ 44) **antes** de [Sair]; em **A1** (Ajuda) o bloco «Sua conta» ganha **[Sua conta]** → `/conta` — em nenhuma das duas existe controle de exclusão (ED-01/02), e a barra continua com as mesmas 5 abas (sem 6ª aba e sem ícone novo no cabeçalho).

O grupo **Landing e entrada** (7 telas, **LN-01…LN-07**, H1 `ux/19-landing` → H2 `ux/20-landing-ui` → H3) põe no papel a landing pública e o onboarding pós-cadastro: **LN-01** landing `/` deslogada (herói com kicker, `h1` «Mestral RPG», 1 frase, **[Criar conta]** e **[Entrar]** 48, linha do convite, 4 blocos numerados, fecho e rodapé legal; **sem** prova ilustrativa — LA-10: sem captura real a seção não existe; o `<head>` é **estático**: título «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo», descrição literal, canônico `https://mestral-rpg.com.br/`, `og:image` = cartão de marca 1200×630 e `twitter:card=summary_large_image`, sem `<img>` na página — MC-49…MC-53), **LN-02** boot (`Abrindo o Mestral…`, `aria-busy`, sem landing) · offline (faixa info `role=status`) · erro de boot (faixa erro + [Tentar de novo]), **LN-03** `/campanhas` vazia pós-cadastro (L-02: «Nenhuma campanha ainda» + os dois caminhos — «Criar a sua mesa» com **[Criar minha primeira campanha]** e «Entrar por convite» com **[Tenho um convite]** — + importar), **LN-04** «Tenho um convite» aberto/erro (L-03: painel inline `#convite-colar`, sem modal, campo url + ajuda + [Abrir convite] + erro inline), **LN-05** só-jogadora (L-04: cartões com «Jogador» + bloco «Nenhuma campanha sua ainda»), **LN-06** mista (L-05: «Mestre»/«Jogador» por cartão, sem bloco de vazio) e **LN-07** rotas aposentadas **`/setup` e `/primeiro-acesso`** (redirect: 0 contas → `/criar-conta`, ≥ 1 → `/entrar`, replace, sem tela) e **`/` logado** (1 campanha ativa → Mesa; 0 ou ≥ 2 ativas → `/campanhas`). O modelo: **conta sem papel; papel por campanha** — ninguém é «mestre» antes de criar uma campanha.

O grupo **Convite** (6 telas, **IV-01…IV-06**, card G1 `ux/17-invite-email` → G2 `ux/18-invite-email-ui`) traz o convite **por e-mail** no lugar do antigo «link para copiar»: **IV-01** Convites do GM (`/c/:id/campanha/convites`: formulário «Convidar por e-mail», estado «Convite enviado» uniforme e lista «Convites desta mesa»), **IV-02** linha e ações (Pendente · não saiu · cooldown «Reenviar em 0:45» · confirmação inline de revogar com foco em [Cancelar], sem modal · Aceito · Revogado · Expirado · legado «convite por link (anterior)»), **IV-03** prévia deslogada (`/convite/:token`: Mesa · Jogador · Para mascarado `r•••@exemplo.com` · validade · 0 campos), **IV-04** aceite AV-09 (`/convite/:token/aceitar`: Google **primeiro**, divisor, 3 campos, 409 «Este e-mail já tem conta no Mestral»), **IV-05** convite com sessão (mesmo e-mail · outro e-mail · já membro) e **IV-06** «Este convite não vale mais» (404 único, sem nome de mesa/papel/data) + «Link de convite incompleto» + carregando/offline/5xx. Nenhum token/link/copiar aparece na tela do GM (DI-01); a dobra de 400 px do G1 não é atingível com o shell (registrada em `ux/18-invite-email-ui/02-analysis/06-divergencias-e-decisoes.md` §1 — o formulário inteiro cabe acima da dobra de 800 no 360). **Deltas:** o cartão «Próximo passo» de **M2** abre no passo 1 «Convide seus jogadores» com [Convidar jogadores] → Convites (campo E-mail focado); o vazio de **G1** (Membros) diz «Convide seus jogadores pelo e-mail para a mesa.»; **E9** ganha «Para» mascarado, quem convidou e o novo texto de inválido («Peça a quem te convidou um novo convite pelo e-mail.») e **E10** aponta para IV-04 (409 sem «Copiar mensagem para o mestre»); **G2** mantém id/número mas desenha o formulário por e-mail + lista (substitui o desenho antigo de link/token).

Na mesma página: **Padrões** (P1–P7: cartões do feed, compositor e chips, ajuda de primeiro uso, banners, abas e badges, medidas/foco/erro, o que não existe) e **Decisões A4** (escolhas de desenho da folha, o que ficou de fora e a rastreabilidade direção do dono → tela).

**Card T (tema claro, ADR-0009):** o app ganhou tema claro **opcional** — o **escuro continua o padrão**. O controle vive em **Ajuda → «Este dispositivo» → Aparência** (A1, atualizada nos dois viewports) **e**, desde o IB1/IB2/IB3 (31/12/2026), no botão de tema do topo de todas as telas (☾ no escuro, sol no claro; ver a seção «Barra de topo, tema global e «< Mesa»» no fim): segmented **Escuro | Claro**, 44+ px por opção, `aria-pressed`, persistido no dispositivo (`localStorage · mestral.tema`) e aplicado antes do paint; não vai para o servidor. Sem tela nova (continuam 66 + S0 do card S = 67 àquela altura; o grupo **Conta** E19–E24 soma 6 — ver acima e o total no topo): o wireframe segue **lo-fi cinza** — o tema não colore o desenho. O alternador **Tema (prévia)** da barra fixa clareia só o harness e mostra o controle de A1 no estado escolhido + a anotação; G3 (Ajustes) registra que tema não é ajuste de campanha.

## Passe X — consistência (2026-12-30)

Um desenho por rota (padrão FIX1, achado REV8-01): **G1** (Campanha · Membros) virou **ponteiro para CM-03/CM-04**; **E19** (Sua conta) é **ponteiro para CM-01** e **E20** (estados) **ponteiro para CM-01E**; **G2** já era ponteiro para IV-01. Os ids e âncoras foram preservados. `⚙` é visível a todos nas notas de foco (Convites/Ajustes só do mestre — CM-03/CM-04). O `<head>` declara o favicon `data:,` (zero 404 de `/favicon.ico` — REV8-06). Títulos de aba das telas de convite/campanhas usam o sufixo único « · Mestral RPG». Contagens: **95 telas · 190 quadros** (95×2) · 95 links no índice · 0 âncora quebrada.

## Como abrir

Com servidor local (recomendado para copiar a URL):

```bash
python3 -m http.server 8104 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/04-wireframes
# depois abra http://localhost:8104/
```

Ou abra `index.html` direto no navegador (`file:///…/ux/04-wireframes/index.html`) — não há módulos, fetch nem recursos externos.

## Como alternar o viewport

- Barra fixa no topo: **Celular 360×800** · **Desktop 1280×720** · **Ambos** — ou teclas `1` `2` `3`. A escolha fica guardada no navegador.
- **Tema (prévia):** **Escuro** (padrão) · **Claro** — muda só o harness (papel mais claro) e o estado do controle desenhado em A1 + a anotação; o wireframe continua cinza. A escolha fica guardada neste navegador (`mestral.wf.tema.doc.v1`).
- Em **Ambos** os dois quadros aparecem empilhados; o quadro de 1280 px é reduzido para caber na janela e a legenda mostra a escala (`1:1` quando cabe).
- Cada quadro é um `role="img"` com `aria-label`; o texto acessível de cada tela são as suas anotações. Os controles do documento são `<button>` com `aria-pressed`.
- O índice abaixo do cabeçalho leva direto a qualquer tela (`#e1` … `#a1`); os links «Próximas telas» fazem o caminho do fluxo.

## Índice das telas

| id | Tela | Rota | Papel | Tipo |
|---|---|---|---|---|
| E1 | Primeiro acesso — rota aposentada: só redirect (0 contas → `/criar-conta`; ≥ 1 → `/entrar`), **sem tela nem formulário** (REV5-01) | `/setup` · `/primeiro-acesso` | Qualquer (logado ou não) | Redirecionamento |
| E2 | Entrar na mesa — Google + e-mail/senha (AV-01) | `/entrar` | Público | Tela |
| E3 | Criar conta (AV-02) | `/criar-conta` | Público | Tela |
| E4 | Verifique seu e-mail — cadastro (AV-03) | `/criar-conta/enviado` | Público | Tela |
| E5 | Esqueci minha senha (AV-04) | `/esqueci-senha` | Público | Tela |
| E6 | Verifique seu e-mail — nova senha (AV-05) | `/esqueci-senha/enviado` | Público | Tela |
| E7 | Confirmar e-mail — deep link do cadastro (AV-06) | `/confirmar-email?token=…` | Público | Tela |
| E8 | Redefinir senha — link do e-mail (AV-07) | `/redefinir-senha?token=…` | Público | Tela |
| E9 | Convite — prévia pública (delta G1: «Para» mascarado + quem convidou; inválido «Peça a quem te convidou um novo convite pelo e-mail.» → IV-03/IV-06) | `/convite/:token` | Visitante (sem conta) ou conta ativa | Tela |
| E10 | Convite — aceitar e entrar (AV-09; Google + 3 campos; delta: 409 sem «Copiar mensagem para o mestre» → IV-04) | `/convite/:token/aceitar` | Visitante (sem conta) | Tela |
| E11 | Trocar senha (AV-10; conta autenticada, só-Google sem campos) | `/trocar-senha` | Autenticado | Tela |
| E12 | Entrar — estados (motivo · erro de campo · 401 · 403 · 429 · erro do Google · offline · ?voltar=) | `/entrar` (estados de AV-01) | Público | Estado |
| E13 | Licença e créditos | `/licenca` | Público | Tela |
| E14 | Minhas campanhas (delta: [Sua conta] antes de [Sair] no cartão da conta) | `/campanhas` | Autenticado | Tela |
| E15 | Criar campanha (folha) | `/campanhas` → Criar campanha | Autenticado | Folha |
| E16 | Importar campanha | `/campanhas/importar` | Autenticado | Tela |
| E17 | Criar conta e «link enviado» — estados (erro de campo · requisito ok · enviando · rede/5xx · offline · cooldown) | `/criar-conta` → `/criar-conta/enviado` | Público | Estado |
| E18 | Redefinir senha — estados do link (conferindo · válido · expirado/usado · sem token · offline) | `/redefinir-senha?token=…` | Público | Estado |
| E19 | Sua conta — **ponteiro** para **CM-01** (mesma rota, desenho único — X/REV8-01) | `/conta` | Autenticado | Ponteiro |
| E20 | Sua conta — estados: **ponteiro** para **CM-01E** (mesma rota, desenho único — X/REV8-01) | `/conta` | Autenticado | Ponteiro |
| E21 | Excluir minha conta (SC-02) — o que é apagado · suas mesas · o que não é apagado · cópia · confirmar | `/conta/excluir` | Autenticado | Tela |
| E22 | Excluir minha conta — estados de confirmação (falta/pronto · senha errada · 409 · 429 · 5xx · offline · enviando) | `/conta/excluir` (estados de SC-02) | Autenticado | Estado |
| E23 | Excluir minha conta — perfis (só-Google · jogador · mestre único · sem mesas · única conta) | `/conta/excluir` (perfis) | Autenticado | Estado |
| E24 | Conta excluída (SC-03) — tela final pública, sobrevive a F5 | `/conta/excluida` | Público | Tela |
| M1 | Mesa — a noite acontece aqui | `/c/:id/mesa` | Mestre | Tela |
| M2 | Mesa nova — «Próximo passo» + apontamento | `/c/:id/mesa` | Mestre (mesa nova) | Estado |
| M3 | Mesa — o jogador vê o mesmo feed, filtrado | `/c/:id/mesa` | Jogador | Tela |
| M4 | Mesa · folha Expressão (1d20 ▾) | `/c/:id/mesa` → 1d20 | Mestre (jogador sem 「Privada」) | Folha |
| M5 | Mesa · folha CD (CD —) | `/c/:id/mesa` → CD — | Mestre e jogador | Folha |
| M6 | Mesa · folha Destinatário (Para: a mesa ▾) | `/c/:id/mesa` → Para: | Mestre (jogador: mesa / mestre) | Folha |
| M7 | Mesa · folha Filtrar o feed | `/c/:id/mesa` → Filtrar | Mestre e jogador | Folha |
| M8 | Mesa sem conexão — cache, fila e «guardada» | `/c/:id/mesa` (offline) | Mestre e jogador | Estado |
| M9 | PWA — instalar o app e nova versão | `/c/:id/mesa` | Mestre e jogador | Estado |
| M10 | Mesa · Expressão — Dado: Normal · Vantagem · Desvantagem | `/c/:id/mesa` → 1d20 ▾ | Mestre e jogador | Folha |
| M11 | Mesa — feed com vantagem, desvantagem, cancelamento e teste de morte | `/c/:id/mesa` | Jogador (mestre: o mesmo + Privada) | Tela |
| F1 | Ficha — o personagem e as rolagens da folha | `/c/:id/ficha` | Jogador (dono) | Tela |
| F2 | Ficha vazia do jogador — o vazio que ensina | `/c/:id/ficha` | Jogador (sem personagem) | Estado |
| F3 | Fichas da mesa (visão do mestre) | `/c/:id/ficha` | Mestre | Tela |
| F4 | Ficha · folha de PV — dano, cura, descanso | `/c/:id/ficha` → PV | Dono e mestre | Folha |
| F5 | Editor de ficha (+ «Avançado» recolhido) | `/c/:id/ficha/:fid/editar` | Dono e mestre | 2º nível |
| F6 | Criar personagem — template de raça/classe | `/c/:id/ficha/novo` | Jogador (ou mestre via F3) | 2º nível |
| F7 | Ficha em 0 PV fora do combate — Caída, contador 3×3 e teste explícito | `/c/:id/ficha` (PV 0) | Dono e mestre | Estado |
| F8 | Ficha — Dado Normal · Vantagem · Desvantagem nas rolagens (ataques e perícias) | `/c/:id/ficha` → Dado | Dono e mestre | Tela |
| C1 | Combate ativo — ordem, turno e condições | `/c/:id/combate` | Mestre | Tela |
| C2 | Combate ativo — o jogador lê e vê «Sua vez» | `/c/:id/combate` | Jogador | Tela |
| C3 | Combate vazio — o vazio que ensina | `/c/:id/combate` | Mestre (jogador sem botão) | Estado |
| C4 | Iniciar combate — das fichas, todas marcadas | `/c/:id/combate/iniciar` | Mestre | 2º nível |
| C5 | Combate · folha «⋯ Ações do combate» | `/c/:id/combate` → ⋯ | Mestre | Folha |
| C6 | Combate · folha Combatente e condição | `/c/:id/combate` → linha | Mestre | Folha |
| C7 | Combate — «Turno de Lira — Teste de morte» com 1 gesto (jogador) | `/c/:id/combate` (Lira em 0 PV) | Jogador dono do caído | Tela |
| C8 | Combate — mestre no turno do caído: rolar por Lira, marcar ou pular | `/c/:id/combate` (Lira em 0 PV) | Mestre | Tela |
| C9 | Combate — Estável: 3 sucessos, para de testar | `/c/:id/combate` | Mestre (jogador lê igual) | Estado |
| C10 | Combate — Morta: 3 falhas, estado final até o mestre reverter | `/c/:id/combate` | Mestre (jogador lê igual) | Estado |
| C11 | Combate — cura > 0: volta consciente, contador zerado | `/c/:id/combate` | Mestre (jogador lê igual) | Estado |
| K1 | Caderno · Notas (mestre) | `/c/:id/caderno` | Mestre | Tela |
| K2 | Caderno · Notas (jogador — só as públicas) | `/c/:id/caderno` | Jogador | Tela |
| K3 | Editor de nota — «Só mestre» por padrão e handout | `/c/:id/caderno/notas/nova` | Mestre | 2º nível |
| K4 | Caderno · Sessões — a crônica das noites | `/c/:id/caderno/sessoes` | Mestre (jogador sem ação) | Tela |
| K5 | Sessão — a crônica da noite e as notas vinculadas | `/c/:id/caderno/sessoes/:sid` | Jogador (leitura) | 2º nível |
| K6 | Registrar sessão — data de hoje por padrão | `/c/:id/caderno/sessoes/nova` | Mestre | 2º nível |
| B1 | Biblioteca · Catálogo — busca, filtro e resultados | `/c/:id/biblioteca` | Mestre e jogador | Tela |
| B2 | Catálogo inicial — os 14 tipos como atalho | `/c/:id/biblioteca` | Mestre e jogador | Estado |
| B3 | Registro do catálogo — texto do SRD e crédito | `/c/:id/biblioteca/catalogo/:tipo/:indice` | Mestre e jogador | 2º nível |
| B4 | NPCs da mesa — só os campos compartilhados | `/c/:id/biblioteca/npcs-da-mesa` | Mestre e jogador | Tela |
| B5 | Minha biblioteca — o acervo do mestre | `/c/:id/biblioteca/minha` | Mestre | Tela |
| B6 | NPC — bloco, campos compartilhados e ações | `/c/:id/biblioteca/minha/:id` | Mestre dono | 2º nível |
| B7 | Editor de NPC — schema e anotações privadas à parte | `/c/:id/biblioteca/minha/novo` | Mestre | 2º nível |
| B8 | Compartilhar NPC — os 18 campos, um a um | `/c/:id/biblioteca/minha/:id` → Compartilhar | Mestre dono | Folha |
| G1 | Campanha · Membros — **ponteiro** para **CM-03** (mestre) e **CM-04** (jogador) — mesma rota, desenho único (X/REV8-01) | `/c/:id/campanha` | Membros (Convites/Ajustes só mestre) | Ponteiro |
| G2 | Campanha · Convites — **ponteiro** para **IV-01** (formulário por e-mail + lista) e **IV-02** (linha e ações) | `/c/:id/campanha/convites` | Mestre | Ponteiro |
| G3 | Campanha · Ajustes — exportar, arquivar, excluir | `/c/:id/campanha/ajustes` | Mestre | Tela |
| A1 | Ajuda — este dispositivo (tema), como usar, apontamentos, sua conta, glossário e licença (delta: [Sua conta] → /conta) | `/c/:id/ajuda` | Mestre (jogador sem «Primeiros passos») | Tela |
| LN-01 | Landing `/` — deslogado: herói, 4 blocos, fecho e rodapé (sem prova ilustrativa — LA-10) | `/` | Público (deslogado) | Tela |
| LN-02 | Landing — boot (`Abrindo o Mestral…`), offline e erro de boot (faixa + [Tentar de novo]) | `/` (estados) | Público | Estado |
| LN-03 | `/campanhas` vazia pós-cadastro — «Nenhuma campanha ainda» + criar 1ª campanha / tenho um convite | `/campanhas` (0 campanhas) | Autenticado | Tela |
| LN-04 | `/campanhas` vazia — «Tenho um convite» aberto/erro (painel inline, sem modal) | `/campanhas` → `/convite/:token` | Autenticado | Estado |
| LN-05 | `/campanhas` só-jogadora — cartões com «Jogador» + «Nenhuma campanha sua ainda» + [Criar campanha] | `/campanhas` (≥ 1 como jogador) | Autenticado | Tela |
| LN-06 | `/campanhas` mista — «Mestre» e «Jogador» por cartão, sem bloco de vazio | `/campanhas` (mista) | Autenticado | Tela |
| LN-07 | Rotas aposentadas `/setup` · `/primeiro-acesso` e `/` logado — redirects sem tela | `/setup` · `/primeiro-acesso` · `/` | Qualquer | Estado |
| CM-01 | Sua conta — identidade, «Seu e-mail» somente leitura, «Como você entra», «Senha», «Sair» e o perigo por último (360 coluna única / 1280 cartão 980 em 2 colunas) | `/conta` | Autenticado | Tela |
| CM-01E | Sua conta — estados (só-Google com [Definir senha] · sair com fila · carregando · erro · offline) | `/conta` (estados) | Autenticado | Estado |
| CM-02 | Definir senha — conta só-Google cria a senha (1 campo + [Mostrar] + dica de 10+) | `/conta/definir-senha` | Autenticado (só-Google) | Tela |
| CM-03 | Membros — mestre: faixa «⚙ Campanha», sub-abas só mestre, [Ir para Convites], ações por linha e «Sair da mesa» sem botão | `/c/:id/campanha` | Mestre | Tela |
| CM-03T | Membros — confirmações inline e painel de transferir (na linha, sem modal, Esc devolve o foco) | `/c/:id/campanha` (confirmações) | Mestre | Estado |
| CM-03U | Membros — mestre único: vazio que convida + aviso de GM único | `/c/:id/campanha` | Mestre | Estado |
| CM-04 | Membros — jogador: lista somente leitura + bloco final «Sair da campanha» | `/c/:id/campanha` | Jogador | Tela |
| CM-05 | Entrar — sessão expirada (faixa `role=status` sob o h1; Google primeiro) | `/entrar?motivo=sessao` | Público | Tela |
| IV-01 | Convites (GM) — formulário «Convidar por e-mail», estado «Convite enviado» uniforme e lista | `/c/:id/campanha/convites` | Mestre | Tela |
| IV-02 | Linha de convite e ações — Pendente · não saiu · cooldown · confirmação inline · Aceito/Revogado/Expirado/legado | componente de IV-01 | Mestre | Estado |
| IV-03 | Convite — prévia (deslogado; Mesa · Jogador · Para mascarado · validade · 0 campos) | `/convite/:token` | Público | Tela |
| IV-04 | Convite — aceite (AV-09; Google primeiro, 3 campos, 409) | `/convite/:token/aceitar` | Público | Tela |
| IV-05 | Convite com sessão — mesmo e-mail · outro e-mail · já membro | `/convite/:token` | Público com sessão | Estado |
| IV-06 | Convite que não vale mais — 404 único, logado, link incompleto, carregando, offline/5xx | `/convite/:token` (404) · `/convite` | Público | Estado |

**Tipos:** *Tela* = permanente ou de segundo nível; *Folha* = sobreposição aberta por um controle (no celular, folha inferior; no desktop, diálogo de 540 px no rodapé); *Estado* = estado que muda a geografia (vazio que ensina, offline com fila, PWA).

## Padrões (na própria página)

P1 cartões do feed (8 tipos + pendentes + rejeição) · P2 compositor em 2 linhas e chips · P3 ajuda de primeiro uso (cartão «Próximo passo», apontamento, vazio que ensina) · P4 banners · P5 abas e badges · P6 medidas, alvos, foco e erro · P7 o que não existe.

## Base, escopo e limites

- Base de verdade: `ux/03-arquitetura-informacao.md` (A3), `ux/02-jornadas.md` (A2), `ux/00-inventario-funcional.md` (A1) e `decisoes/ADR-0001..0005`.
- Desenho folha em branco: nada da interface original (`web/`), design anterior ou relatórios de terceiros foi consultado.
- Lo-fi em cinza, sem skin e sem cor de marca — a direção visual (cor, tipografia, elevação) é do card **A5**.
- Sem código de produção e sem a pasta `app/` (Fase A).
- Uma decisão de leitura anotada: o compositor desenha **mensagem/sussurro em cima e rolagem embaixo** (a linha do polegar rola) — ADR-0004 §Decisão 1; a numeração «linha 1/2» do A3 descreve os controles, não a ordem vertical.

## Conferência

- Aberto em Chrome headless (159) em 1440×1000, 390×844 e 360×800 (CDP, 1×): **73 seções, 146 quadros** à época da medição — hoje **79 seções, 158 quadros** e **79 links no índice** com o grupo Convite (ver bullet abaixo) —, nenhum recurso externo, nenhum `undefined`/`NaN`, nenhum transbordo horizontal no documento (1440/390/360). Overflow vertical só onde há rolagem indicada por «▾ rola».
- **Grupo Landing e entrada (LN-01–LN-07, total 86 à época):** `node --check` no JS inline (exit 0); 86 itens em `SCREENS` com ids únicos, 7 no grupo «Landing e entrada»; 0 `undefined`/`NaN`; cada tela com 2 quadros (`frame--m` + `frame--d`); 172 quadros; 0 overflow horizontal em 1440/360; nenhum `role=dialog`/`aria-modal`; zero «Sua mesa começa aqui»/«conta de mestre»/«Criar conta de mestre»/«Primeiro acesso»/«0 usuários»/«A mesa já está configurada» no texto das telas do grupo. A landing não promete prova visual (sem captura real — LA-10). Medido em Chromium no HEAD do H3 (ver `evidencia/pos-fase-b/landing-artefatos.md`).
- **Grupo Convite (IV-01–IV-06, total 79):** `node --check` no JS inline (exit 0); 79 itens em `SCREENS` com ids únicos, 6 no grupo «Convite» (IV-01/IV-03/IV-04 `tela`; IV-02/IV-05/IV-06 `estado`; IV-01/IV-02 no shell, IV-03–IV-06 `mode:'auth'`), 0 `undefined`/`NaN` nos 79 quadros renderizados, nenhum `role=dialog`/`aria-modal` no fluxo e nenhum «Gerar link/token» nas telas do GM. O formulário de IV-01 cabe acima da dobra de 800 no 360 (o alvo de 400 px do G1 não é atingível com o shell — `ux/18` 06 §1).
- JS validado com `node --check`; alternância de viewport testada por clique e por teclado (1/2/3), com persistência em `localStorage`.
- **Grupo Conta e membros (CM-01…CM-05, total 95):** `node --check` no JS inline (exit 0); 95 itens em `SCREENS`, 8 no grupo «Conta e membros» (CM-01/CM-02/CM-03/CM-04/CM-05 `tela`; CM-01E/CM-03T/CM-03U `estado`); medido em Chromium headless (Playwright) em 1440×900 e 360×800 — 95 seções, 190 quadros, 95 links no índice, ids `cm01..cm05` presentes, 0 erro de console, 0 `undefined`/`NaN`, 0 overflow horizontal (`scrollWidth <= clientWidth`) nos 2 viewports.
- **Grupo Conta (E19–E24):** reconferido em Chromium headless (Playwright) em 1440, 390 e 360 — 73 seções, 73 links no índice, 0 erro de console, 0 `undefined`/`NaN`, `scrollWidth <= innerWidth` nos 3 viewports e cada tela nova com 2 quadros (`.frame--m` + `.frame--d`); a ordem dos blocos de E21 é «O que é apagado → Suas mesas → O que não é apagado → Quer guardar uma cópia antes? → Confirmar a exclusão» (ED-15) e E19/E24 cabem inteiras no quadro (691 px de 800 no celular, 631 px de 720 no desktop).
- **Card T:** A1 desenha «Este dispositivo → Aparência» (Escuro padrão | Claro) nos dois viewports; o alternador «Tema (prévia)» clareia o harness, mantém o quadro do wireframe branco/cinza (fundo computado do `.frame` = `#ffffff` nos dois estados), troca o estado do controle desenhado em A1 (44 px de altura por opção) e atualiza o selo e a anotação; clicar de novo em «Escuro» volta ao harness padrão. Sem rolagem horizontal em 360 px com o alternador na barra.
- 1440 px: quadro desktop em 1:1; janelas menores: reduzido proporcionalmente (legenda informa a escala).

## Barra de topo, tema global e «< Mesa» (IB1/IB2/IB3 — 2026-12-31)

- **Cabeçalho do shell (M1, M3, F1, C1, B1, K1, G3, IV-01, A1, CM-03/CM-03T/CM-03U/CM-04):** até **3 glifos à direita — `☾` (tema) → `?` Ajuda → `⚙` Configurações** (no desktop: `☾ Tema`, `? Ajuda`, `⚙ Configurações`), para **Mestre e Jogador**; o `⚙` deixou de se chamar «Campanha» (anotações: `⚙ Configurações`, `aria-label="Configurações da campanha"`, `aria-current` pelo pathname). O `headM`/`headD` desenham os 3 glifos e `← Campanhas` continua à esquerda.
- **Fora do shell:** a barra do AuthShell (`CM-01`, `CM-01E`, `CM-02`, `CM-05` e demais telas de auth) e a de campanhas/importar ganham o glifo `☾` (1 botão de tema); landing já tinha.
- **«< Mesa» (C69):** `← Mesa` entra **acima das sub-abas** em **CM-03/CM-03T/CM-03U, G3 e IV-01** (e nos ponteiros G1/G2, que usam o mesmo `subCampanha`) e **acima do kicker** em **CM-04** (jogador, sem sub-abas). Não é sticky.
- **Notas:** 7+7 linhas de `focus` e 8 menções de prosa atualizadas para a ordem `← Campanhas → ☾ Tema → ? Ajuda → ⚙ Configurações`; a decisão do dono (31/12/2026) entra em «Decisão do dono — barra de topo, tema global e «< Mesa»» e na rastreabilidade (TO-01…TO-33 · AC-311…AC-343). A cláusula antiga «não entra no cabeçalho» está marcada como superada (ADR-0009 §5 emendado).
- **Contagens:** continuam **95 telas · 190 quadros · 95 links** no índice · 0 `undefined`/`NaN` · 0 erro de console · 0 overflow em 1440/360. Validado em Chromium (Playwright) em 1440 e 360, nos 2 temas do harness («Tema (prévia)»).

## Sessões ativas em «Sua conta» — SS-01 e SS-02 (SES1/SES2/SES3 — 2027-01-01)

- **2 telas novas no grupo «Conta e membros»** (o grupo passa a 10): **SS-01** «Sessões / aparelhos — estados do bloco «Onde você está conectado»» (A carregando · B lista · C só este aparelho · D erro offline/5xx · E saindo/removida · F 429 · H já não estava · I borda com 6 aparelhos) e **SS-02** «Sair dos outros aparelhos?» (A 1 outro · B 2+ outros · C ocupando · D erro com o grupo aberto).
- **CM-01 ganha o bloco** «Onde você está conectado» na col. 2 (e abaixo de «Senha» no 360), **entre «Senha» e «Sair»** — **sem tela nova de `/conta`** (o desenho normativo continua sendo CM-01; o bloco é o recorte e SS-01/SS-02 são os seus estados). Com o PU1 no código, o bloco fica entre «Notificações» e «Sair».
- **Copy literal de `ux\28\03`:** h2 «Onde você está conectado» · apoio TX-02 · selo «Este aparelho» (palavra + ponto, sem botão na linha atual) + «Para sair aqui, use **Sair** logo abaixo.» · [Sair deste aparelho] (`aria-label` com o rótulo) · [Sair dos outros aparelhos (N)] (sem número com 1 outro) · notas TX-03 e **TX-03c** («O último uso é atualizado a cada 5 minutos.») · vazio C «Você só está conectado neste aparelho.» · SS-02 «Sair dos outros aparelhos?» com [Cancelar] focado e `Esc` devolvendo o foco · `aria-disabled` + `aria-busy` (nunca `disabled`).
- **Contagens (combinadas com o push do PU3, no mesmo worktree):** **103 telas · 206 quadros · 103 links** no índice (95 → 103: +2 telas de sessões/SS-01·SS-02 e +6 do push) · 0 `undefined`/`NaN` · 0 erro de console · 0 overflow em 1440 e 360 · cada tela com os 2 viewports. Só desta camada: 2 telas / 4 quadros. Critérios **SES-01…SES-48 = AC-344…AC-391** (§2.1.7 do `ux\08`).

## Passe PU3 — notificações push (NP-01, NP-02, NP-05)

Grupo **«Push e notificações»** com **6 telas** (12 quadros, 360×800 e 1280×720): **PU-01** Sua conta → Notificações — interruptor mestre, tipos e feedback (A/B/C; bloco entre «Senha» e «Sair»), **PU-01E** estados (D bloqueado + painel «Como desbloquear», E sem suporte, F iOS sem app, G indisponível, H carregando, I erro/offline, B com `prefs: null` — PU-23), **PU-02** banner contextual PM-2 em Combate, **PU-02B** PM-1 (Convites) e PM-3 (Sessões), **PU-02E** banner bloqueado inline e erro, **PU-05** faixa NP-05 (reativar e bloqueada). Fonte de copy/estados: `ux/26-push` (PU1, FIX-PU1) + `ux/27-push-ui` (PU2, C71–C78). Critérios **AC-392…AC-452** (§2.1.8 de `ux8`). Total do arquivo: **101 telas · 202 quadros · 101 links no índice** (95 anteriores + 6 do PU3). Medido em Chromium: 0 erro de console, 0 overflow em 1440/360, 0 `undefined`.
