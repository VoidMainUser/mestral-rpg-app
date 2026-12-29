# 06 · Mockups hi-fi — Card A6

Arquivo único: **`index.html`** (HTML + CSS + JS inline; sem build, sem CDN, sem fontes externas; roda offline).
**23 telas-chave × 2 viewports = 46 quadros** com viewport literal — **360×800** (celular, desenhado primeiro) e **1280×720** (desktop) — consumindo os **tokens e as classes `.ms-*`** do design system A5/T («Vela e tinta»), **nos dois temas**: **escuro é o padrão**, claro é opção do dispositivo (ADR-0009).

## Como abrir

```bash
python3 -m http.server 8106 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/06-mockups
# depois abra http://localhost:8106/
```

Ou abra `index.html` direto no navegador (`file:///…/ux/06-mockups/index.html`) — não há módulos, fetch nem recursos externos.

## O que tem na página

- **Como ler e medir** — o que significa cada quadro (viewport, 1:1 em px CSS, alvos, foco) e a legenda dos chips de cada tela (**título · estado · ação principal** + tema).
- **Índice** — 23 telas com link direto para a tela e para o quadro **360×800** e o **1280×720** (92 links).
- **Telas** — uma seção por tela, com código (o mesmo dos wireframes A4 quando existe), papel, os três chips de leitura em ~5 s, a razão de desenho e dois quadros rotulados (`QUADRO 1 · 360×800 · celular` e `QUADRO 2 · 1280×720 · desktop`).
- **Conferência** — o que foi medido no navegador e o que ficou «Não verificado».

### Controles do harness (revisão, não são do app)

- **Viewport**: **Ambos** · **360×800** · **1280×720** — filtra os quadros; persiste em `localStorage` (`mestral.mock.view.v1`).
- **Tema do quadro**: cada quadro tem um alternador **Escuro | Claro** que troca só a paleta *daquele* quadro (`data-tema` + `aria-pressed`), para revisar qualquer tela nos dois temas. Não persiste.
- Em janela menor que 1280 px, o **quadro desktop rola dentro do próprio contêiner** (`.mk-palco`); a página nunca rola de lado.
- Os quadros estão nas cores do tema por `getComputedStyle`; todo o app é estático (os controles do app são `<span>` estilizados — sem parada falsa de Tab).

## Temas

- **Escuro (padrão)**: 38 quadros. **Claro**: 8 quadros — **M3 Mesa ao vivo (jogador)** e **C1, C2, C5 Combate**, nos dois viewports.
- **Nota de cobertura (A11 · R-17)**: os 8 quadros claros **não** são «cobertura do tema claro» — o tema é revisável em **todo** quadro pelo alternador **Escuro | Claro** do harness (46 grupos / 92 botões). O estado impresso claro é minoritário por escolha (mostra o mesmo layout nos dois temas nos casos-chave); o resto se revisa no alternador.
- No app, o controle de tema (C22, segmented **Escuro | Claro**) vive em **Ajuda → «Este dispositivo» → Aparência** (ux/03 §6.4; desenhado em A1), **não no cabeçalho** — e não há alternador global: cada quadro traz o seu, só para revisão.
- Nenhum componente é duplicado: os quadros claros usam `[data-tema="claro"]` sobre os mesmos tokens.

## Telas (23)

| | Tela | Papel | Tema |
|---|---|---|---|
| A1 | Ajuda — primeiro uso, apontamentos e Aparência (tema) | Mestre | escuro |
| E4 | Convite — prévia pública | Público | escuro |
| E7 | Minhas campanhas — vazio da primeira campanha | Autenticado | escuro |
| M2 | Mesa nova — «Próximo passo» (primeiro uso do mestre) | Mestre | escuro |
| M1 | Mesa ao vivo — Mestre (feed + compositor de 2 linhas) | Mestre | escuro |
| M3 | Mesa ao vivo — Jogador (mesmo feed, filtrado) | Jogador | **claro** |
| M9 | Mesa vazia — «A mesa ainda está em silêncio» | Jogador | escuro |
| F1 | Ficha do personagem — Lira, Guerreira 1 (derivados do servidor) | Jogador (dono) | escuro |
| F6 | Criar personagem por template — raça/classe/antecedente | Jogador (ou mestre) | escuro |
| C1 | Combate em andamento — Mestre (iniciativa, turno, condição, dano, encerrar) | Mestre | **claro** |
| C2 | Combate em andamento — Jogador («Sua vez») | Jogador | **claro** |
| C5 | Ações do combate — encerrar (folha no celular, diálogo no desktop) | Mestre | **claro** |
| B1 | Biblioteca · Catálogo — busca no SRD 5.2.1 | Mestre e jogador | escuro |
| B4 | Biblioteca · NPCs da mesa — só os campos compartilhados | Mestre e jogador | escuro |
| K1 | Caderno · Notas (mestre) — Só mestre × Públicas | Mestre | escuro |
| K3 | Editor de nota — «Só mestre» por padrão e publicar como handout | Mestre | escuro |
| K4 | Caderno · Sessões — a crônica da noite e as notas vinculadas | Mestre | escuro |
| G2 | Campanha · Convites — o link aparece uma só vez | Mestre | escuro |
| G3 | Campanha · Ajustes — exportar/importar, arquivar, excluir | Mestre | escuro |
| E-CAR | Carregando — esqueleto de 3 cartões no feed | Mestre | escuro |
| E-ERR | Erro — «Não consegui abrir a mesa agora» + cartão de envio rejeitado | Mestre | escuro |
| E-OFF | Offline / reconexão — cache, fila e «guardada · aguardando conexão» | Jogador | escuro |
| E-DLG | Diálogo destrutivo — excluir campanha com o nome digitado | Mestre | escuro |

**Elenco de exemplo (consistente com A4):** campanha «Crônicas do Vale»; mestre «Você»; jogadores Léo (Tomo, Mago 1), Nina (Yara, Ladina 1) e Rafa (Lira, Guerreira 1, PV 9/12, CA 16, iniciativa +2); combate «Emboscada na estrada» (Rodada 2 · Turno 1/5 · Lira atual · próximo Goblin A); sessão «A cripta de Valen» (28/12/2026).

## Cobertura de morte e V/D (A11 · R-16)

Os 23 quadros hi-fi **não** trazem o turno do caído (C7–C11) nem a folha em PV 0 / o feed com V/D (F7/F8/M10/M11): essas telas foram validadas em **lo-fi** (`ux/04-wireframes`) e no **protótipo** (`ux/07-prototipo`) — registrado aqui em vez de criar dois quadros novos nesta rodada (decisão do A11: polimento registrado, sem redesenho).

## Base, escopo e limites

- Consome **`ux/05-design-system`** (tokens `:root` + `[data-tema="claro"]` e C1–C22 copiados literalmente; sprite SVG inline; regra de `prefers-reduced-motion`) e **`ux/04-wireframes`** (textos, rotas, estados) — base em `ux/03-arquitetura-informacao.md`, ADR-0001..0009.
- Desenho folha em branco: nada do `web/` original, de material de design anterior ou de relatório de terceiros foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`.
- Menos é mais: 1 ação primária por tela (48 px no terço inferior no celular); abas do desktop no topo (5 × 48) e dock do polegar no celular (5 × 72×56); ajuda no lugar (cartão «Próximo passo» + apontamento), nunca modal; nenhuma tela é beco (toda tela tem título, estado e ação/volta; vazios ensinam).

## Conferência (Chrome headless 1440×1000, 390×844, 360×800)

- **46 quadros** medidos com `getBoundingClientRect()`: 23 com 360×800 e 23 com 1280×720 exatos (1:1); **0 elementos escapam** das laterais do quadro; **0 recursos externos**.
- **0 rolagem horizontal da página** em 1440, 390 e 360 px nas três opções do harness.
- **Contraste AA (texto)**: 1.302 nós por tema — escuro mínimo **5,44:1**, claro mínimo **5,33:1**, **0 falhas** (< 4,5:1); isentos: desabilitado/esqueleto/pendentes e os 8 nós sobre `background-image` (hachura de cache, chevron do select).
- **Alvos ≥ 44 px**: 749 controles/linhas medidos; menor lado **44 px**, **0 abaixo** (inclui harness).
- **Rolagem interna de propósito**: 11 quadros cortam conteúdo abaixo da dobra (feed da Mesa em M1/M3 nos dois viewports, Ajuda/Ficha/template/editor/Convites/Ajustes/diálogo em 360) — neles `.ap-rolar` recebe máscara de 26 px no rodapé; os outros 35 cabem inteiros.
- **Harness**: viewport com persistência; tema por quadro (46 grupos / 92 botões) troca o fundo computado do frame `rgb(18,16,13)` ↔ `rgb(236,227,208)` e o `aria-pressed`; 92 links no índice; JS validado com `node --check`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS (`safe-area`, `visualViewport` com teclado, zoom de campo), Firefox (`color-mix()`), zoom 200% e alto contraste do Windows. O documento é estático: nenhum controle do app é clicável de verdade — só o harness é vivo.
