# ADR-0001 — Abas: 5 abas primárias na mesa, barra inferior no celular e abas no topo no desktop

- **Status:** **adaptada** — a direção «abas (claras no desktop, alcançáveis pelo polegar no celular)» foi **adotada**; a forma foi adaptada para 5 abas iguais para os dois papéis, barra inferior no celular, abas no topo no desktop, e segundo nível (Campanha, Ajuda) fora da barra.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (Fase A / UX)
- **Contexto de origem:** direção obrigatória do dono (card A3); `ux\03-arquitetura-informacao.md` §1, §2, §9, §10.
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` (§x); `[D]` = decisão desta reconstrução.

## Contexto

A mesa tem mais de dez superfícies com uso próprio (feed ao vivo, ficha, combate, notas, sessões, catálogo, NPCs da mesa, biblioteca de NPCs, membros, convites, ajustes, export/import) [V 00 §2, §6]. O dono pediu **abas** claras no desktop e alcançáveis pelo polegar no celular, junto com «dividir para conquistar» (uma tela = um propósito; ao vivo × preparação separados) e «menos é mais» (o raro desce para segundo nível). O celular **360×800** é cidadão de primeira classe; alvos ≥ 44 px; nada depende de hover; acessibilidade desde o wireframe.

Restrições que moldam a decisão:
- o papel muda **ações**, não a geografia: Mestre e Jogador usam a mesma mesa; `requireGm` bloqueia mutações no servidor (403) e a UI não deve oferecer botão que o servidor recusaria [V 00 §1.1, §5.3];
- `Campanha` (membros, convites, ajustes, export, excluir) é usada uma vez por campanha e em manutenção; `Ajuda` é rara [V 00 §2.2, §2.3, §2.15] — as duas são candidatas naturais a segundo nível;
- não há rota de preferência de UI no servidor (70 rotas verificadas) [V 00 §2]; memória de interface só local;
- sem bibliotecas nem fontes externas: a navegação é HTML/CSS/JS do próprio app.

## Decisão

1. **Cinco abas primárias**, na ordem da noite de jogo, **iguais para Mestre e Jogador**:
   **1 Mesa** (ao vivo: feed único + compositor + rolagem + presença) · **2 Ficha** (personagem, derivados, rolagem da ficha, cuidar ao vivo, editar, criar por template) · **3 Combate** (painel do combate ativo; vazio com «Iniciar combate» só para o mestre) · **4 Caderno** (Notas · Sessões/crônica) · **5 Biblioteca** (Catálogo · NPCs da mesa · Minha biblioteca [só mestre]).
2. **Onde ficam:**
   - **≤ 767 px** (desenhado primeiro em 360×800): **barra fixa inferior**, 5 itens × 72 px, 56 px + `env(safe-area-inset-bottom)`; ícone 24 px + rótulo 12 px; aba ativa = barra + peso (não só cor) + `aria-current="page"`; alvo ≥ 44×44. A barra some enquanto o teclado está aberto (o compositor sobe colado ao teclado).
   - **≥ 768 px** (base 1280×720): **abas no topo**, sob o cabeçalho da campanha, 48 px de altura, texto + sublinhado; conteúdo em **coluna centrada de 880 px**.
3. **Segundo nível pelo cabeçalho (não são abas):** **⚙ Campanha** (Membros · Convites · Ajustes; só mestre — o botão não existe para jogador) **Emendado por DM-02** (**confirmada pelo dono em 31/12/2026**): **⚙ Campanha visível ao jogador, abrindo só Membros**; Convites/Ajustes seguem só do mestre e **? Ajuda** (Como usar · Rever apontamentos · Glossário · Licença). O conteúdo de uma tela de segundo nível ocupa o lugar do conteúdo; as abas continuam visíveis para sair.
4. **Sub-abas só em duas abas:** Caderno (`Notas` | `Sessões`) e Biblioteca (`Catálogo` | `NPCs da mesa` | `Minha biblioteca` [só mestre]), como `role="tablist"` com setas ←/→ e Home/End; última sub-aba usada lembrada por usuário/dispositivo. Nenhum terceiro nível de abas.
5. **URL é a posição:** toda aba, sub-aba e tela de 2º nível tem endereço próprio (`/c/:id/mesa`, `/c/:id/ficha`, `/c/:id/combate`, `/c/:id/caderno`, `/c/:id/biblioteca`, `/c/:id/campanha`, `/c/:id/ajuda`); abrir a campanha cai **sempre na Mesa**; o «voltar» do telefone e o «←» de 2º nível voltam à origem.
6. **Badges textuais:** Combate = «R2» (rodada) ou «Sua vez»; Mesa = «N novas» quando chegam eventos estando em outra aba (limpa ao abrir). O WS fica assinado na campanha inteira, em qualquer aba.
7. **O que a barra não é:** não é menu de conta (o «Sair» vive em `/campanhas`), não é filtro, não guarda formulário: rascunhos em memória (compositor) sobrevivem a trocar de aba, nunca a recarregar.

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| 7+ abas (Mesa, Ficha, Combate, Notas, Sessões, NPCs, Catálogo, Campanha) | 360 px / 8 itens = 45 px de largura → alvo < 44 px e rótulo ilegível; barra rolável esconde destino; repete propósito |
| 4 abas (Combate dentro da Mesa) | durante o combate o mestre precisa da ordem enquanto fala/rola; esconder o tracker custa 2 toques por turno e elimina o estado «de quem é a vez» da barra |
| 3 abas fundidas («Mesa do mestre» para Caderno+Biblioteca) | «Mesa do mestre» vira dashboard com 4 propósitos; fere «uma tela = um propósito» |
| «Mais»/hambúrguer como 5º item | destino enterrado, 2 toques, estado invisível — anti-meta «estado escondido» (01 §4) |
| Abas no topo também no celular | fora do alcance do polegar; o topo já abriga cabeçalho + ajuda; o teclado cobre o rodapé, não o topo (as abas ficariam longe da ação) |
| Uma tela única com seções ancoradas (rolagem longa) | ao vivo × preparação misturados; feed e ficha competindo; volta a ser dashboard |
| Abas diferentes por papel (jogador: «Jogo»; mestre: «Preparação») | dois mapas mentais, ajuda em dobro, quebra o «ensinar em 5 s»; o que muda é a ação, não a geografia |
| Barra lateral no desktop | mais chrome, menos largura para o feed; topo é mais claro para 5 itens textuais |
| Sub-abas em todas as abas (ex.: Ficha com «Atributos · Perícias · Ataques») | fatiaria um documento que é lido de cima a baixo; a folha tem blocos, não abas; rolagem continua dentro da aba |
| Lembrar a última aba aberta da campanha | abre fora do ao vivo (ex.: Caderno) e desorienta quem chega para a mesa; sempre abrir na Mesa |

## Consequências

**O que muda em telas / protótipo (A4/A5):**
- Shell da campanha: cabeçalho (56 px; ← Campanhas · nome · papel · `?` · `⚙` [GM]) + barra de abas (inferior no celular / topo no desktop) + `<main>` + banners (§8.8 de `03`). Componente «Tab bar» com 5 itens, badge textual, `aria-current`; componente «Sub-tabs» (tablist) reutilizado em Caderno e Biblioteca; componente «Badge».
- Telas de 2º nível: Campanha (3 sub-abas), Ajuda, e as rotas de detalhe/edição das cinco abas (§10.1 de `03`).
- Foco: ao trocar de aba vai para o `h1` da aba; ao abrir/voltar de 2º nível o foco volta ao elemento de origem (ordem do DOM = ordem visual no celular: cabeçalho → conteúdo → compositor/barra de ação → abas).
- Rotas de todas as abas/sub-abas precisam existir para favoritar, voltar e atualizar (a SPA precisa de fallback de `index.html` — já previsto [V 00 §5.8]).

**O que fica de fora:**
- «Mais»/hambúrguer, abas por papel, 6ª aba, navegação por gesto (swipe entre abas — conflita com rolagem do feed e não é descobrível), barra lateral, mapa tático, histórico de combates encerrados, tela de conta dentro da campanha, preferência de aba no servidor.
- Qualquer destino que hoje não existe no servidor (não há rota para «sair da campanha» pelo jogador, troca de senha autenticada, papéis etc. — `03` §12).

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §0, §1, §2, §4, §9, §10 (mapa, medidas, rotas, badges).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — princípios 1–3, 8–9, 12–13; anti-metas «estado escondido», «dashboard».
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — J01–J16 (uso de cada aba).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — §1 (papéis), §2 (rotas), §3 (eventos), §5.3 (combate), §5.5 (NPCs), §5.8 (PWA/offline).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0005-cortes-menos-e-mais.md` — critério «permanente × segundo nível».
