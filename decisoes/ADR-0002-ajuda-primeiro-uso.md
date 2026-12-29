# ADR-0002 — Ajuda no primeiro uso: ensinar no lugar, dispensável e reabrível pelo «?»

- **Status:** **adotada** — a direção «ajuda no primeiro uso (ensina fazendo, dispensável, reabrível)» foi adotada integralmente; o desenho é de três camadas no lugar (sem modal) e reabertura pelo «?» do cabeçalho.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (Fase A / UX)
- **Contexto de origem:** direção obrigatória do dono (card A3); `ux\03-arquitetura-informacao.md` §6.
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` (§x); `[D]` = decisão desta reconstrução.

## Contexto

O público é uma mesa de D&D 5e 2024 em PT-BR com três entradas muito diferentes: um **mestre** que cria a mesa do zero (setup → campanha → convite → primeira ficha), um **visitante do convite** que decide em segundos e um **jogador** que joga do celular e nunca leu manual (01 §1). Nenhum deles deve perguntar «como é que faz?»; o sucesso do mestre é «a mesa anda» (01 §1).

Restrições verificadas:
- **não há rota de preferência de UI/usuário** além de `GET /api/auth/me` [V 00 §2] → o estado de «ajá vi esta ajuda» só pode ser local (dispositivo/usuário);
- o único estado persistido é o do jogo (campanha, ficha, eventos…); não existe «tutorial concluído» nem «primeiro acesso» no servidor [V 00 §2, §4];
- o card A2 já veta «tutorial em modal bloqueante de 8 slides» (J01, becos) e «ajuda em modal» (anti-meta «adivinhação»);
- o celular tem 360×800: qualquer ajuda que cubra metade da tela esconde o feed e o campo de digitação;
- o app roda offline; nada de vídeo, imagens externas ou serviços.

## Decisão

**Três camadas, todas no lugar do conteúdo, nenhuma em modal:**

1. **Camada A — Cartão «Próximo passo»** (só para o **mestre da mesa nova**, no topo do feed da Mesa; **1 passo por vez**, com a ação que resolve):
   - 1 de 3 — «Convide seus jogadores.» + **Gerar link de convite** (abre Campanha → Convites);
   - 2 de 3 — «Crie a primeira ficha.» + **Criar personagem** (abre o template);
   - 3 de 3 — «Role o primeiro d20.» + foco/realce no **Rolar** do compositor.
   Concluído o passo (convite gerado, ficha existente, rolagem existente), ele fica riscado e o próximo aparece; os três concluídos → o cartão some. Enquanto está visível, ele substitui o vazio do feed.
2. **Camada B — Apontamentos da aba** (1 frase + **«Entendi»**, no topo do conteúdo, na **primeira visita** a cada uma das 5 abas; textos em `03` §6.2): Mesa («Rolar e conversar ficam aqui embaixo…»), Ficha, Combate, Caderno, Biblioteca. Dispensado, não volta nesse dispositivo/usado; reabre pelo «?».
3. **Camada C — O vazio que ensina** (permanente): todo estado vazio tem a frase do que falta + a única ação que resolve (§8 de `03`); o que é privado por padrão se diz em voz alta (sussurro: «Só você e Léo veem»; nota: «Nota Só mestre não aparece para jogadores nem no feed»; handout de nota `Só mestre`: «os jogadores veem só o título»; NPC: «os jogadores veem só os campos que você marcar — Anotações privadas nunca»).

**Reabertura:** botão **«?»** (44×44) no cabeçalho de todas as abas → tela **Ajuda** `/c/:id/ajuda` com: Como usar (1 cartão por aba) · **Rever apontamentos** (desta aba; e «Primeiros passos da mesa» para o mestre) · **Glossário de mesa** (PV, CA, CD, iniciativa, rodada/turno, sussurro, handout, `Só mestre`, privada, guardado no aparelho, aguardando conexão, Calculado/Manual) · **Licença e créditos**. A Ajuda é conteúdo local (funciona offline); só o link de licença busca `/api/catalog/license` [V 00 §5.9].

**Regras de comportamento:**
- **Nunca modal, nunca overlay, nunca rouba foco** (`role="note"`; o bloco não recebe foco automático; «Entendi»/«Dispensar» entram na ordem de tabulação depois do conteúdo; sem animação que capture atenção; respeita `prefers-reduced-motion`).
- **Nunca no meio de um gesto:** o cartão A é o primeiro item do feed (rola para cima junto, sai do caminho); o apontamento B é um bloco no topo do conteúdo da aba (não é sticky).
- **Texto manda tocar no que está na tela** («toque em `1d20`», «toque em Ficha»), em PT-BR de mesa, 1 frase, no máximo 1 ação.
- **Persistência local:** chave `mestral.ajuda.v1.<userId>` (dispensados por aba + «primeiro passo» concluído/dispensado). Não vai para o servidor; trocar de dispositivo mostra de novo (aceitável: é ajuda, não estado de jogo).
- **Ajuda é dispensável de um toque** e não reabre sozinha; só volta se a pessoa pedir pelo «?».

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Tour em modal / 8 slides com «Próximo» | bloqueia o feed, rouba foco, some no meio de um gesto, e foi vetado em J01 (A2) |
| Overlay com spotlight (destacar elemento) | posicionamento frágil (teclado virtual, rolagem, tema), quebra leitor de tela, custo alto em JS sem bibliotecas |
| Tooltips que aparecem no hover | celular não tem hover; anti-meta «adivinhação»; informação que não existe no toque |
| Manual/wiki paralelo (página extensa de texto) | envelhece fora do fluxo, ninguém lê; contradiz «o vazio ensina» e «ajuda no lugar» |
| Banner de ajuda fixo/permanente | vira ruído e é ignorado; ocupa o pouco espaço do feed em 360×800 |
| Gravar «tutorial concluído» no servidor | não existe rota para isso [V 70 rotas]; exigiria migração e API fora do escopo da Fase A |
| Vídeo / GIF / imagens animadas | dependência externa e peso; o app roda offline e sem bibliotecas |
| Ajuda generativa (assistente de regras) | não é o produto; o catálogo SRD é a resposta às regras (Biblioteca) |
| Tooltip de ajuda em cada botão (ícone «i» em tudo) | polui 360×800; o apontamento por aba + o vazio cobrem o primeiro uso |

## Consequências

**O que muda em telas / protótipo:**
- Nova tela de 2º nível **Ajuda** (`/c/:id/ajuda`) e botão **«?»** no cabeçalho do shell (44×44, todas as abas).
- Novo componente **Cartão «Próximo passo»** (Mesa, mestre, mesa nova) com 3 estados (passo atual, concluído, dispensado) e **bloco Apontamento** (1 componente, 5 textos).
- Todo estado vazio do app precisa de: frase do que falta + ação que resolve + verdade de privacidade quando houver (checklist para A4).
- O template de personagem, o convite (uso único do link) e o sussurro ganham linhas de ajuda permanentes no lugar (não são dicas de primeiro uso: são verdade de operação).
- Teste de acessibilidade: foco não é movido ao abrir o app; «Entendi» é alcançável por teclado; anúncio do cartão não compete com o `aria-live` das rolagens.

**O que fica de fora:**
- Tour guiado, onboarding por e-mail (não há SMTP), notificação de dica, progresso gamificado, ajuda por vídeo/áudio, manual de regras dentro da Ajuda (regra é a Biblioteca/Catálogo), FAQ de suporte, histórico de novidades (changelog), sincronização de preferência de ajuda entre dispositivos (exigiria rota nova — só com aprovação do dono).

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §6 (camadas, textos, regras), §8 (vazios por tela), §9.4 (acessibilidade).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — princípio 9 («Ajuda ensina fazendo e sai da frente»), persona Mestre/Jogador/Visitante.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — J01 (passos 1–6 e becos), J02 (passos 1–5), J04/J05 (verdades de operação), J12/J13 (offline/instalação).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — §2 (70 rotas — ausência de rota de preferência), §5.9 (licença), §5.8 (PWA).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` — cabeçalho com «?», geografia das abas.
