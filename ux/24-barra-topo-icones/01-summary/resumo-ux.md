# IB1 · Resumo de UX — barra de topo, tema global, «< Mesa» e rolagem

**Veredito:** os 4 relatos do dono se confirmam no código e na sonda; 3 são de **rotulagem/consistência** (ícone de engrenagem com cara de sol; tema só fora do shell da campanha; falta de «< Mesa» nas configurações) e 1 é um **defeito de layout que bloqueia conteúdo** (`/conta` não rola porque o `AuthShell` não tem container de rolagem). Nenhum exige rota nova, dado novo no servidor ou 6ª aba. Todos cabem na barra que já existe.

## Fricções confirmadas (evidência)

1. **A engrenagem parece um sol.** `#i-engrenagem` (`app\web\index.html:63`) é um círculo r=4 com 8 raios retos; `#i-sol` (`index.html:69`) é o mesmo círculo com 8 raios. Mesma gramática visual em 20/24 px `[V][M]` — ver `03-dossiers\icones-topo-atuais-2x.png`.
2. **O tema não vive no shell da campanha.** `BotaoTema` existe no `PublicShell` (`Shells.jsx:43`) e no `AuthShell` (`auth.jsx:24`) — landing, auth, `/conta`, `/campanhas`; o `CampaignShell` (`Shells.jsx:186–220`) só tem `?` (Ajuda) e `⚙` (Campanha). É por isso que «Sua conta» troca tema e a tela da campanha não; o `?` é Ajuda, não tema `[V]`.
3. **Falta «< Mesa» nas configurações.** A Ajuda tem `VoltarLink` para a aba de origem (`Ajuda.jsx:48`); Membros, Convites e Ajustes não têm nenhum (`Campanha.jsx` — só `SubCampanha`, linhas 35–44, usada em 209–226, 537–541, 685–693, 740–741) `[V]`.
4. **Rolagem quebrada em `/conta`.** `body{height:100dvh;overflow:hidden}` (`app.css:8–15`) + `AuthShell` com `.ms-auth{min-height:100dvh}` (`auth.css:34`) e `.ms-auth__principal` sem rolagem (`auth.css:44`): o conteúdo (1577 px) é recortado em 800 px e **nenhum** ancestral rola (`window`, `body`, `.ms-auth`: 0 px). Variante corrigida rola 777 px em 360 e 666 px em 1280, com cabeçalho fixo `[M]`.

## Decisões de UX (fechadas; detalhe em `02-analysis\`)

- **DT-01 · Taxonomia:** engrenagem = **configurações** (SVG novo com dentes, sem raios); sol/lua = **tema** (alternam); `?` = **Ajuda**; chevron + texto = **voltar** («Mesa», «Campanhas»). Nenhum desses glifos pode ser usado para outro fim no topo.
- **DT-02 · Barra padrão no shell da campanha:** `← Campanhas` + título/papel à esquerda; **3 botões só-ícone à direita, ordem tema → Ajuda → ⚙**, para **mestre e jogador**, em todas as telas `/c/:id/*` (inclusive Ajuda e configurações). Fora do shell: só o tema (já existe). Zero 6ª aba; zero botão extra.
- **DT-03 · Tema global:** botão único alterna em 1 toque, sem recarregar; ícone mostra o **tema atual** (lua no escuro, sol no claro — como «Sua conta» hoje) e o `aria-label` diz a **ação** («Mudar para o tema claro/escuro»). **Sem `aria-pressed`** no botão único (o segmented de Ajuda mantém o dele). Os dois controles ficam **sincronizados**; escuro continua padrão e a escolha é do aparelho (`mestral.tema`).
- **DT-04 · «< Mesa»:** link com seta + texto **«Mesa»**, `aria-label="Voltar para a Mesa"`, destino `/c/:id/mesa`, **acima das sub-abas** em Membros, Convites e Ajustes (também no estado do jogador e em carregando/erro). A Ajuda continua voltando à aba de origem; vinda das configurações, a origem `campanha` normaliza para **«Mesa» + destino `/c/:id/mesa`** (normalizar o destino, não só o rótulo). O «< Mesa» **não** é sticky (rola com o conteúdo); quem fixa são as sub-abas.
- **DT-05 · Estado atual:** `?` e `⚙` continuam visíveis quando já são o destino, marcados com `aria-current="page"` **derivado do `pathname` atual, nunca da prop `aba`** (na Ajuda `aba={origem}` pode ser `campanha` — o `?` é o atual, o `⚙` não); nomes acessíveis: «Ajuda» e «Configurações da campanha» (substitui «Campanha»).
- **DT-06 · Rolagem:** um shell, um viewport, **um container de rolagem** por tela. Corrigir `AuthShell` (`[M]`): `.ms-auth{flex:1 1 0;min-height:0;height:100%}` + `.ms-auth__principal{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain}`, cabeçalho `flex:none`. `PublicShell` e `CampaignShell` já seguem o padrão; Mesa mantém o feed como scroller próprio.
- **DT-07 · Cabeçalho enquanto carrega:** não afirmar papel antes de saber — hoje um mestre vê «Jogador» enquanto `papel` é nulo (`CampaignContext.jsx:55–60`, `Shells.jsx:190`); mostrar «Campanha» (ou nome guardado) sem papel até carregar.

## O que muda para cada consumidor

- **IB2 (UI):** desenhar `#i-engrenagem` (dentes), `#i-sol`/`#i-lua`/`#i-ajuda` e a barra de 3 botões em 360/1280, 2 temas; provar contraste/alvo e reconhecimento. Não mudar copy/aria/comportamento deste doc.
- **IB3 (artefatos + `ux\08`):** inserir `TO-01…TO-33`, emendar **AC-013** (ordem de foco) e **AC-024** (cai «nenhum botão de tema no cabeçalho»), atualizar header em `ux\04/06/07`, DS `ux\05` com os ícones e o padrão de rolagem.
- **IB4 (implementação):** `index.html` (sprite), `Shells.jsx` (3 botões + aria + sync + papel), `Campanha.jsx` («< Mesa»), `Ajuda.jsx` (sync/aria), `theme.js` (assinatura para sync), `auth.css`/`auth.jsx` (rolagem), `App.jsx` (reset de scroll por rota). Nada em `ux\04…08` nem `decisoes\` por este card.
- **IB5 (debug):** partir de `02-analysis\03-rolagem-documento-de-referencia.md`; a sonda já mostra a causa e a correção, falta confirmar no app e varrer todas as rotas (escopo ampliado pela orquestração).

**Critérios:** 33 (`TO-01…TO-33`), sendo 16 P0 e 17 P1 — ver `06-criterios-aceite-to.md`. `TO-02` (MED-5S, 5 pessoas) tem dono: o IB2 entrega os prints 1:1 lado a lado; a rodada é do IB6 (ou antes do aceite do IB4); até lá fica `[NV]` declarado — nunca aprovado por inspeção. **Decisões abertas:** nenhuma. **Riscos principais:** reconhecimento do ícone de engrenagem (teste com 5 pessoas), aperto do título em 360 com 4 alvos no cabeçalho, sincronia dos dois controles de tema e regressão de rolagem em Mesa/abas. **Não verificado:** aparelho iOS/Android real e leitor de tela (NV; métodos MED-* no IB5/IB6).

**Revisão R14 (FIX-IB1):** os 6 achados `REV16-01…06` foram aplicados nesta pirâmide (ver `evidencia\pos-fase-b\fixib1-r14.md`).

SOURCES (NAVEGAÇÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> De onde vem cada afirmação de fricção (arquivo:linha)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> Decisões DT-01…DT-07 detalhadas, matriz tela × papel, contrato do tema e do «< Mesa»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Medições, regras R-01…R-08 e correção esperada por shell
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-01…TO-33 testáveis (P0/P1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md
 -> Deltas por arquivo e seção para IB2/IB3/IB4/IB5
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\02-sonda-rolagem-medicoes.md
 -> Saída bruta da sonda de rolagem (antes/depois, 360 e 1280)
