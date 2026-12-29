# ADR-0004 — Chat e rolagem ao vivo no mesmo lugar: um compositor, rolar em 1 gesto, resultado de todos

- **Status:** **adotada** — a direção «chat e rolagem ao vivo no mesmo lugar, rolar em 1 gesto, resultado visível para todos e registrado no servidor» foi adotada integralmente, com as decisões de composição, estados e limites verificados do servidor.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (Fase A / UX)
- **Contexto de origem:** direção obrigatória do dono (card A3); `ux\03-arquitetura-informacao.md` §3.1, §9.1, §9.5.
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` §5.2 (e §2.8–2.9, §3); `[D]` = decisão desta reconstrução.

## Contexto

O feed é **um só** e cronológico: 8 tipos de evento (message, whisper, roll, note, session, combat, handout, hp) [V 00 §3]. A rolagem é **autoritativa no servidor**: o cliente envia só a expressão; o servidor valida a gramática (d4, d6, d8, d10, d12, d20, d100; `kh`/`kl`; ±N; ≤100 dados/grupo, ≤200 no total), sorteia, grava o evento `roll` e a linha em `rolls` na mesma transação e publica no WS [V 00 §5.2]. O **CD** é opcional (inteiro 0–100), mora no `payload_json` do evento e **o servidor não calcula veredito** — comparar total × CD e rotular crítico/falha crítica é do cliente (`docs/combate.md:71-79`); sem CD, o resultado é neutro. **Sem dado 3D** (ADR-0015 do original). A rolagem **privada** é `visibility:'gm'`, só para o mestre (jogador → 403). Idempotência por `requestId` (retry devolve `200` com o mesmo resultado). Fila offline **só** para mensagem, sussurro e rolagem (teto 50), replay com o mesmo `requestId` [V 00 §5.2, §5.8]. O payload do evento `roll` **não tem rótulo** («Furtividade» fica na tela de quem rolou) [V 00 §5.2; J06].

O dono pediu: chat e rolagem **no mesmo lugar**; **rolar em 1 gesto**; **resultado visível para todos** e **registrado no servidor**. O celular 360×800 é o alvo primeiro; o polegar alcança o rodapé; alvos ≥ 44 px.

## Decisão

1. **Um compositor, duas linhas, fixo no rodapé da Mesa** (acima da barra de abas; no desktop, na base da coluna de 880 px):
   - **Linha 1 — rolagem (48 px):** chip **expressão** (`1d20 ▾`, padrão `1d20`) · botão **Rolar** (primário) · chip **CD** (`CD —`, opcional) · chip **Privada** (só mestre; padrão desligado).
   - **Linha 2 — mensagem/sussurro (48 px):** chip **destinatário** (`Para: a mesa ▾` → «Para a mesa» / «Sussurro para Léo / Nina / o mestre») · campo de texto (placeholder muda conforme o destinatário) · botão **Enviar**.
   A linha de rolagem fica **abaixo** da de mensagem — é a mais próxima do polegar.
2. **Rolar em 1 gesto:** um toque em **Rolar** dispara **imediatamente** com a expressão atual e o CD do chip (vazio = sem CD) e a privacidade do chip (só mestre), **sem confirmação**. Regras: Expressão/CD/Privada são *chips de estado* (não campos que precisam ser preenchidos antes); tocar em `1d20 ▾` abre a folha de expressão com atalhos (`1d20`, `d8`, `2d6`, `2d20kh1` = vantagem) + campo livre + gramática; tocar em `CD —` abre o campo curto 0–100 com «Sem CD»; valor inválido bloqueia o gesto **antes** de enviar (o clique já foi).
3. **Pendente → oficial, sem fingir:** o toque põe um cartão local **«Rolando…»** no feed (a expressão é limpa; o mesmo gesto não dispara duas vezes); quando o servidor responde (`201 {roll, event}`), o cartão vira o resultado **do servidor**. **Nunca** há total calculado no cliente.
4. **Cartão de resultado auditável (igual para todos na sala):** expressão · dados (valores; o descartado legível — nunca só por cor) · modificador (`Mod +3`) · **Total** · veredito: com CD → `Total: 17 vs CD 15 — Sucesso` + selo **`Passou · CD 15`** / **`Falhou · CD 15`**; sem CD → **`Total: 17`** neutro, sem «sucesso»; 20/1 natural → **`Crítico`** / **`Falha crítica`** acompanhando o veredito, não substituindo. Todos recebem o mesmo cartão pelo WS; quem chega depois vê o mesmo no histórico [V 00 §5.2, §5.3]. `aria-live="polite"` anuncia o cartão que chega.
5. **Privada (só mestre):** o chip **Privada** define `visibility:'gm'`; o cartão existe só no feed do mestre, com selo **Privada**; jogadores nunca o recebem (nem HTTP nem WS) [V 00 §1.2, §5.2]. O chip **não existe** para o jogador.
6. **Sussurro:** o chip de destinatário troca o modo da linha 2; a linha de confirmação diz a verdade («Só você e Léo veem este sussurro»); o cartão no feed leva selo **Sussurro** + direção («Você → Léo» / «Léo → você»); o par é GM↔jogador (jogador↔jogador não é oferecido) [V 00 §1.2]; a ajuda do sussurro lembra que ele não vai para o backup e expira (~30 dias) [V 00 §1.2].
7. **Rolagem a partir da Ficha:** cada perícia/salvaguarda/ataque/iniciativa tem botão de rolagem (≥ 44 px) que **usa a expressão derivada pelo servidor** e cai **no mesmo feed da Mesa** (o cartão é o mesmo; o rótulo «Furtividade» fica só na tela de quem rolou — limitação verificada); o botão «Com CD» abre o campo ali mesmo; ataque tem **dois botões rotulados**: **Acerto** e **Dano** (crítico dobra os dados e mantém o modificador) [V 00 §5.1].
8. **Erros:** `400 invalid_notation` → «Não entendi “1d21”. Use d4, d6, d8, d10, d12, d20 ou d100 (ex.: 2d6+3)» e o texto fica no campo; `400` de CD → campo; `429` → «Muitas rolagens seguidas. Espere N s» (`Retry-After`); `403` (privada pedida por jogador) não ocorre porque o controle não existe. **Nada é gravado quando a entrada é inválida** [V 00 §5.2].
9. **Offline:** Rolar/Enviar sem rede põe o cartão **«guardada · aguardando conexão»** (fila, mesmo `requestId`, teto 50 → «Fila cheia: sincronize antes de enviar»); o palco diz que a rolagem foi guardada, nunca um total; o replay substitui o cartão pelo oficial; `409` sai da fila com aviso, nunca sobrescreve [V 00 §5.2, §5.8; J12].
10. **O que não está no compositor:** sem «vantagem/desvantagem» como modo (atalho de expressão `2d20kh1` resolve); sem alvo de CA; sem múltiplas rolagens num cartão; sem editar/apagar mensagem, sussurro ou rolagem; sem animação, som ou dado 3D; sem dado rolado no cliente.
11. **Layout do feed:** abre com `tail=1` (últimos 100 visíveis), rolado para o fim; «Carregar eventos anteriores» no topo quando `hasMore`; auto-seguir só perto do fim (≤ 80 px) — lendo o histórico, o feed não pula e aparece o chip «N novas ↓»; dedupe por `event.id` e por `requestId` [V 00 §3].

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Aba «Rolar» separada de «Chat» | o dono pediu no mesmo lugar; duas superfícies quebram o cartão único no feed e a leitura da cena (fala + dado na mesma linha do tempo) |
| Compositor único com alternador «Mensagem \| Rolar» | rolar passaria a 2 toques (trocar modo + rolar) — viola «1 gesto» |
| Painel lateral de dados / sheet que cobre o feed (mobile) | cobre o feed em 360×800; esconderia o resultado que precisa ser visto por todos; modo escondido |
| Modal «Rolar dados» com formulário | modal bloqueia o feed; o resultado nasce longe da conversa; 3+ toques |
| Calcular o total no cliente e depois «confirmar» no servidor | quebra a autoridade/auditoria do servidor; proibido (01 §3.5) |
| Mostrar «Sucesso/Falha» sem CD, ou veredito por CA | inventa informação que o servidor não tem (só CD 0–100); CA-alvo não existe no payload |
| Incluir o rótulo («Furtividade») no evento | não há campo no payload do evento `roll` [V]; exigiria mudança de servidor (fora da Fase A) — o rótulo fica na tela de quem rolou e o cartão mostra expressão + autor |
| Campo de expressão vazio obrigando digitar antes | quebra o gesto único; o padrão `1d20` + atalhos cobre o caso comum |
| Confirmação «enviar rolagem?» | mata o gesto; o resultado é auditável e o servidor é a verdade |
| Animação de dado (ou 3D) | ADR-0015 do original (fora); peso/offline; o número é o espetáculo |
| Modo «vantagem» como opção separada | a gramática resolve (`2d20kh1`); menos controles |
| Autoscroll sempre para o fim | atrapalha quem lê o histórico; o chip «N novas ↓» resolve |

## Consequências

**O que muda em telas / protótipo:**
- Na **Mesa**: compositor em 2 linhas fixo no rodapé (3 estados de cada chip; folha de expressão; campo de CD; folha de destinatário; selo de fila); cartão de rolagem em 4 variantes (sem CD, com CD passou, com CD falhou, privada/crítico/falha crítica); cartões pendentes («Rolando…», «guardada · aguardando conexão»); chip «N novas ↓»; botão «Carregar eventos anteriores».
- Na **Ficha**: botões de rolagem nas linhas (perícia, salvaguarda, iniciativa, Acerto/Dano por ataque) e campo «Com CD» inline.
- A4/A5: desenhar o cartão de rolagem, o compositor nos estados (vazio, digitando, expressão inválida, CD inválido, pendente, resultado, offline/fila) e os chips com `aria-label` de valor atual.
- Testes de acessibilidade: o cartão que chega é anunciado sem interromper; «Rolar» e «Enviar» são alvos ≥ 44×44; o texto do campo não fica coberto pelo teclado (compositor acompanha `visualViewport`).

**O que fica de fora:**
- Rótulo da rolagem visível para todos (exige servidor); alvo de CA; veredito no servidor; edição/exclusão de eventos; múltiplas rolagens por cartão; vantagem como modo; dado 3D/animação/som; rolagem automática por turno; histórico de rolagens separado do feed; chat fora da Mesa.

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §3.1 (Mesa), §3.2 (rolagem da ficha), §9.1 (compositor 360×800), §9.5 (feed), §8.2 (estados).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — §5.2 (gramática, CD, privada, idempotência, fila), §3 (eventos/WS), §5.1 (ataques), §1.2 (visibilidade).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — J04 (rolagem com CD), J05 (sussurro/handout), J06 (rolagem da ficha), J12 (offline/fila/reconexão).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — princípios 5, 6, 7; cortes 1, 8, 17, 22, 24; anti-meta «espetáculo de dados».
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\combate.md` — apresentação do resultado e do CD opcional (documento permitido).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0005-cortes-menos-e-mais.md` — cortes que recortam o compositor.

## Emenda — A11 · R-18 (2026-12-29)

A numeração «Linha 1 / Linha 2» da Decisão 1 é **ordem de leitura do documento, não posição vertical**. O desenho fica assim, como já diz a frase final da Decisão 1 e como wireframes, protótipo e design system desenham: **linha de cima = mensagem/sussurro** (`Para: a mesa ▾` · campo · enviar) e **linha de baixo = rolagem** (`1d20 ▾` · **Rolar** · `CD —` · `Privada`) — a linha do polegar é a que rola. `ux/03` §9.1 foi corrigido na mesma direção. O botão de enviar é secundário (ícone, 44 px): **Rolar** é a única ação primária amarela do compositor (A11/R-14).
