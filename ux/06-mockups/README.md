# 06 · Mockups hi-fi — Card A6

Arquivo único: **`index.html`** (HTML + CSS + JS inline; sem build, sem CDN, sem fontes externas; roda offline).
**52 telas-chave × 2 viewports = 104 quadros** com viewport literal — **360×800** (celular, desenhado primeiro) e **1280×720** (desktop) — consumindo os **tokens e as classes `.ms-*`** do design system A5/T («Vela e tinta»), **nos dois temas**: **escuro é o padrão**, claro é opção do dispositivo (ADR-0009).

## Como abrir

```bash
python3 -m http.server 8106 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/06-mockups
# depois abra http://localhost:8106/
```

Ou abra `index.html` direto no navegador (`file:///…/ux/06-mockups/index.html`) — não há módulos, fetch nem recursos externos.

## O que tem na página

- **Como ler e medir** — o que significa cada quadro (viewport, 1:1 em px CSS, alvos, foco) e a legenda dos chips de cada tela (**título · estado · ação principal** + tema).
- **Índice** — 52 telas com link direto para a tela e para o quadro **360×800** e o **1280×720** (208 links).
- **Telas** — uma seção por tela, com código (o mesmo dos wireframes A4 quando existe), papel, os três chips de leitura em ~5 s, a razão de desenho e dois quadros rotulados (`QUADRO 1 · 360×800 · celular` e `QUADRO 2 · 1280×720 · desktop`).
- **Conferência** — o que foi medido no navegador e o que ficou «Não verificado».

### Controles do harness (revisão, não são do app)

- **Viewport**: **Ambos** · **360×800** · **1280×720** — filtra os quadros; persiste em `localStorage` (`mestral.mock.view.v1`).
- **Tema do quadro**: cada quadro tem um alternador **Escuro | Claro** que troca só a paleta *daquele* quadro (`data-tema` + `aria-pressed`), para revisar qualquer tela nos dois temas. Não persiste.
- Em janela menor que 1280 px, o **quadro desktop rola dentro do próprio contêiner** (`.mk-palco`); a página nunca rola de lado.
- Os quadros estão nas cores do tema por `getComputedStyle`; todo o app é estático (os controles do app são `<span>` estilizados — sem parada falsa de Tab).

## Temas

- **Escuro (padrão)**: 40 quadros. **Claro**: 10 quadros — **M3 Mesa ao vivo (jogador)**, **C1, C2, C5 Combate** e **S0C Splash**, nos dois viewports.
- **Nota de cobertura (A11 · R-17)**: os quadros claros **não** são «cobertura do tema claro» — o tema é revisável em **todo** quadro pelo alternador **Escuro | Claro** do harness (50 grupos / 100 botões); os 10 claros são: M3, C1, C2, C5 e S0C. O estado impresso claro é minoritário por escolha (mostra o mesmo layout nos dois temas nos casos-chave); o resto se revisa no alternador.
- No app, o controle de tema (C22, segmented **Escuro | Claro**) vive em **Ajuda → «Este dispositivo» → Aparência** (ux/03 §6.4; desenhado em A1), **não no cabeçalho** — e não há alternador global: cada quadro traz o seu, só para revisão.
- Nenhum componente é duplicado: os quadros claros usam `[data-tema="claro"]` sobre os mesmos tokens.

## Telas (25)

| | Tela | Papel | Tema |
|---|---|---|---|
| S0 | Splash de abertura (cold start) — escuro (padrão) | Público | escuro |
| S0C | Splash de abertura (cold start) — claro (opcional) | Público | **claro** |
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

## Auth v2 (U3 — U1/U2 aplicados)

O grupo **Auth v2** acrescenta **27 telas** (54 quadros) sobre os tokens e classes do DS — `C24` tela + cartão de auth, `C25` botão «Continuar com o Google», `C26` campo de senha com [Mostrar]/[Ocultar], `C27` requisitos, `C28` alerta inline, `C29` banner de status, `C30` botão-link, `C31` «enviando» e `C32` divisor «ou» — mais os 10 tokens novos (`--largura-auth-cartao`, `--cor-google-*`; 5 com sobrescrita no claro).

| Código | Tela | Tema |
|---|---|---|
| AV-01 | Entrar na mesa — Google + e-mail e senha | escuro |
| AV-02 | Criar conta — 3 campos + requisito único | escuro |
| AV-03 | Verifique seu e-mail — link enviado do cadastro | escuro |
| AV-04 | Esqueci minha senha — 1 campo | escuro |
| AV-05 | Verifique seu e-mail — link de nova senha | escuro |
| AV-06 | Confirmar e-mail — deep link (carregando) | escuro |
| AV-07 | Redefinir senha — link válido (1 campo + [Mostrar] + requisito) | escuro |
| AV-08 | Primeiro acesso — setup do 1º mestre (sem Google) | escuro |
| AV-09 | Aceitar convite — criar conta nova (Google + 3 campos) | escuro |
| AV-10 | Trocar senha — conta autenticada | escuro |
| AV-01E · F · G · H · O · R · V | Entrar — 401 · 403 conta não ativada · 429 · erro do Google · offline · rede/5xx · `?voltar=` | escuro |
| AV-02E | Criar conta — erro de campo (3 campos + requisito pendente) | escuro |
| AV-06E | Confirmar e-mail — link expirado/usado | escuro |
| AV-07E | Redefinir senha — «Este link não vale mais» (sem campos) | escuro |
| AV-09E | Aceitar convite — e-mail já tem conta (409) | escuro |
| AV-09S | Convite — prévia com sessão («Conectado como…» + [Entrar nesta mesa]) | escuro |
| AV-10E | Trocar senha — conta só-Google (sem campos) | escuro |
| AV-01C · AV-02C · AV-04C · AV-07C | Entrar, Criar conta, Esqueci e Redefinir no **tema claro** | **claro** |

Os quadros de auth são **o mesmo DOM** de `ux\14-auth-ui`: em 360 a tela é plana (marca no cabeçalho de 56 px) e em 1280 vira cartão de 440 px — a troca é a `@container (min-width: 720px)` sobre `.ms-auth` (`container-type: inline-size`), não `@media`. 15 dos 54 quadros rolam dentro da moldura (telas de 3 campos e estados com alerta); 0 escapam para o lado.

**Elenco de exemplo (consistente com A4):** campanha «Crônicas do Vale»; mestre «Você»; jogadores Léo (Tomo, Mago 1), Nina (Yara, Ladina 1) e Rafa (Lira, Guerreira 1, PV 9/12, CA 16, iniciativa +2); combate «Emboscada na estrada» (Rodada 2 · Turno 1/5 · Lira atual · próximo Goblin A); sessão «A cripta de Valen» (28/12/2026).

## Cobertura de morte e V/D (A11 · R-16)

Os quadros hi-fi **não** trazem o turno do caído (C7–C11) nem a folha em PV 0 / o feed com V/D (F7/F8/M10/M11): essas telas foram validadas em **lo-fi** (`ux/04-wireframes`) e no **protótipo** (`ux/07-prototipo`) — registrado aqui em vez de criar dois quadros novos nesta rodada (decisão do A11: polimento registrado, sem redesenho).

## Base, escopo e limites

- Consome **`ux/05-design-system`** (tokens `:root` + `[data-tema="claro"]` e C1–C23 copiados literalmente; sprite SVG inline; regra de `prefers-reduced-motion`) e **`ux/04-wireframes`** (textos, rotas, estados) — base em `ux/03-arquitetura-informacao.md`, ADR-0001..0009.
- Desenho folha em branco: nada do `web/` original, de material de design anterior ou de relatório de terceiros foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`.
- Menos é mais: 1 ação primária por tela (48 px no terço inferior no celular); abas do desktop no topo (5 × 48) e dock do polegar no celular (5 × 72×56); ajuda no lugar (cartão «Próximo passo» + apontamento), nunca modal; nenhuma tela é beco (toda tela tem título, estado e ação/volta; vazios ensinam).

## Conferência (Chrome headless 1440×1000, 390×844, 360×800)

- **104 quadros** medidos com `getBoundingClientRect()`: 52 com 360×800 e 52 com 1280×720 exatos (1:1); **0 elementos escapam** das laterais do quadro; **0 recursos externos**. Os 54 quadros do Auth v2 têm 415 controles, **0 abaixo de 44 px**, e 0 rolagem horizontal (15 rolam só na vertical dentro da moldura).
- **0 rolagem horizontal da página** em 1440, 390 e 360 px nas três opções do harness.
- **Contraste AA (texto)**: 2.449 nós por tema na varredura de 2026-12-30 (inclui o Auth v2) — escuro mínimo **4,50:1**, claro mínimo **5,11:1**, **0 falhas** (< 4,5:1); isentos: desabilitado/esqueleto/pendentes e os nós sobre `background-image` (hachura de cache, chevron do select).
- **Alvos ≥ 44 px**: 749 controles/linhas medidos; menor lado **44 px**, **0 abaixo** (inclui harness).
- **Rolagem interna de propósito**: 11 quadros cortam conteúdo abaixo da dobra (feed da Mesa em M1/M3 nos dois viewports, Ajuda/Ficha/template/editor/Convites/Ajustes/diálogo em 360) — neles `.ap-rolar` recebe máscara de 26 px no rodapé; os outros 39 cabem inteiros (os 4 quadros do Splash S0/S0C cabem inteiros).
- **Harness**: viewport com persistência; tema por quadro (50 grupos / 100 botões) troca o fundo computado do frame `rgb(18,16,13)` ↔ `rgb(236,227,208)` e o `aria-pressed`; 100 links no índice; JS validado com `node --check`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS (`safe-area`, `visualViewport` com teclado, zoom de campo), Firefox (`color-mix()`), zoom 200% e alto contraste do Windows. O documento é estático: nenhum controle do app é clicável de verdade — só o harness é vivo.

## Splash de abertura (card S — S0 / S0C)

O splash é a **abertura real** do app (cold start, web e mobile) com o símbolo da marca: o **hexágono em linha do `#i-dado`** (mesma geometria do logo que já aparece nos cabeçalhos `Mestral`) em `--cor-primaria` + o wordmark **«Mestral»** em `--fonte-titulo` `--t-3xl`, centralizados sobre `--cor-fundo`. Dois quadros por tema (360×800 e 1280×720), estáticos, 1:1: **S0** no escuro (padrão) e **S0C** no claro (paleta do dispositivo). O componente é o **C23** do DS (`.ms-splash`, `.ms-marca`); spec, frequência (1× por sessão), dispensabilidade (toque/clique/Enter/Esc) e `prefers-reduced-motion` estão em `ux/12-splashscreen.md`; critério **AC-106** em `ux/08-criterios-aceite.md`. No mockup o splash cobre o frame (`.fr .ms-splash{position:absolute}`) e não anima — na vida real ele ocupa a viewport e some em ≤ 1,2 s.
