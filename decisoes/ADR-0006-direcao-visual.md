# ADR-0006 — Direção visual «Vela e tinta»: tema escuro quente, âmbar de chama, serifa de livro e mono nos dados

- **Status:** **adotada** — direção visual única da reconstrução UI-driven (Fase A, card A5); o design system em `ux\05-design-system\index.html` é a sua forma executável (97 tokens, 21 componentes).
- **Data:** 2026-12-29
- **Decisores:** frontend-engineer (Fase A / UX)
- **Contexto de origem:** direção obrigatória do dono (card A5: direção visual própria, folha em branco, celular 360×800 primeiro, AA, alvos ≥ 44, sem bibliotecas nem fontes externas); `ux\03-arquitetura-informacao.md` §9.4; `ux\04-wireframes\index.html` (P1–P7) que desenhou em cinza e deixou cor, tipografia e elevação para este card; `decisoes\ADR-0001..0005`.
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` (§x); `[D]` = decisão desta reconstrução; medições reais no design system (Chrome headless 158, 1440×1000 / 390×844 / 360×800).

## Contexto

A Fase A já tinha decidido **onde** cada coisa fica (5 abas, barra inferior no celular, abas no topo no desktop — ADR-0001; ajuda que ensina fazendo — ADR-0002; template de personagem — ADR-0003; chat e rolagem no mesmo compositor — ADR-0004; cortes do «menos é mais» — ADR-0005) e os wireframes lo-fi em cinza (A4). Faltava a **pele**: cor, tipografia, espaçamento, raio, sombra e movimento — e as regras para que a cor não vire decoração nem quebre acessibilidade.

Restrições que moldam a decisão:
- **Mesa real, à noite, no celular:** o mestre conduz do celular no escuro; o jogador entra por um link e rola do celular. A tela precisa ser confortável no escuro sem virar painel frio de dados.
- **Rolar é o momento:** o número do dado é o espetáculo (dado 3D, animação e som estão fora de escopo — ADR-0015); ele precisa ser legível de relance por quem está fora da conversa.
- **Um tema só:** o corte 20 (A2) fechou «sem tema/preferências de dado — uma apresentação só»; um botão de tema dobraria QA de contraste e foge do «menos é mais».
- **Sem recursos externos:** nenhuma fonte, ícone ou CDN de fora; o único serviço é o próprio servidor; roda offline.
- **Acessibilidade é requisito:** AA em texto (4,5:1) e em UI (3:1), alvos ≥ 44×44, foco visível, estado nunca só por cor, nada dependendo de hover.

## Decisão

### 1. Tema — um só, escuro e quente («tinta e pergaminho», não «azul e ciano»)

`--cor-fundo #12100d` → `--cor-superficie-1 #1c1915` → `--cor-superficie-2 #26221c` → `--cor-superficie-3 #332d24`; seleção em `--cor-superficie-selecionada #3a2f1c` (igual a `--cor-primaria-suave`). Cartão **sobe por tom + borda**, não por brilho; sombras curtas (`--sombra-1..3`) só para repouso, diálogo e toast. Texto em pergaminho `--cor-texto #f2e8d5` (15,63:1 no fundo; 14,41:1 no cartão); secundário `#c4b79e`; terciário `#a3967e` (≥ 6,02:1 em S1).

### 2. Cor — uma única cor de ação e papéis rígidos

| Papel | Token | Valor | Regra |
|---|---|---|---|
| Ação primária | `--cor-primaria` | `#f0b24a` (âmbar de chama) | Só no que se toca para agir (Rolar, Enviar, Próximo turno), na aba ativa, no link e no selo «Sua vez». Uma primária por tela. |
| Destrutivo | `--cor-destrutivo` | `#b23a31` (vermelho de lacre) | Só apaga/encerra; borda `#e8847a`; texto branco (5,93:1; hover 4,92:1). |
| Foco | `--cor-foco` | `#9bd4ff` (luar) | Anel 2 px, offset 2; nunca confunde com ação; borda de campo em foco. |
| Sucesso / aviso / erro / info | `--cor-sucesso` `#85d6a3` · `--cor-aviso` `#f4c66a` · `--cor-erro` `#ff9c90` · `--cor-info` `#9bd4ff` | | Sempre com par texto+fundo+borda (tokens `*-fundo`, `*-borda`) e sempre com texto ou ícone. |
| Participantes | `--cor-participante-1..6` | Brasa `#ffb86b` · Musgo `#a5d68a` · Mar `#82c9f0` · Ameixa `#d9a3ec` · Ocre `#ecd27f` · Coral `#ff9e9e` | Atribuição fixa por membro; viram fio à esquerda do cartão, nome do autor e avatar. Nunca a única pista: o nome está escrito. |

O **foco é luar (azul)** e não âmbar de propósito: se fosse âmbar, o anel de foco se confundiria com o botão primário. A cor de ação não é usada em superfície grande; o destaque é do conteúdo (o total do dado, o selo «Passou»).

### 3. Tipografia — três vozes do sistema, zero fontes externas

- **Serifa de livro** (`--fonte-titulo`: Georgia, Iowan Old Style, Palatino, Book Antiqua, Times) — títulos de tela e de bloco, handout, «Próximo passo», título de diálogo. Dá o «caderno».
- **Sans do sistema** (`--fonte-ui`: system-ui, Segoe UI, Roboto…) — toda a interface, corpo, botões, rótulos, chips.
- **Mono do sistema** (`--fonte-dado`: ui-monospace, Consolas…) — expressão e total da rolagem, hora, contagem, código do mestre.
- Escala: `--t-xs 12` (selos/kicker/hora) · `--t-sm 13` (dica, erro de campo, meta) · `--t-md 15` (corpo, botões; campos a 16 px para não forçar zoom no iOS) · `--t-lg 17` (título de tela no celular) · `--t-xl 20` (título de bloco/diálogo) · `--t-2xl 26` (título de página) · `--t-3xl 34` (display) · `--t-num 30` (total da rolagem, mono, peso 700).
- Alturas de linha `1.2` (display/total) · `1.3` (títulos) · `1.5` (corpo) · `1.65` (textarea/leitura longa); pesos 400/500/600/700; kicker com `letter-spacing .08em` em caixa-alta.

### 4. Sensação de mesa

«**Vela e tinta**»: um caderno aberto à luz de vela. Cartões são **fichas** com um fio colorido na margem (a fita do participante); o dado vira um **número grande em mono** com a equação auditável ao lado; o segredo tem casa (sussurro em azul-luar tracejado com cadeado; rolagem privada em superfície elevada); o vazio é uma frase que ensina. Nada de gradiente de marca, vidro fosco, neon, sombra colorida ou animação de dado.

### 5. Forma, movimento e alvo

- Raio 4/6/10/14/pílula; espaço base 4 (`--esp-1..10`); borda de campo `--cor-borda-campo #8a7b62` (3,83–4,60:1), borda de cartão clicável `--cor-linha-forte #7d6f58` (3,57:1 em S1).
- Alvos: `--alvo-min 44`, `--alvo-campo 48`, cabeçalho 56, dock 56 + `env(safe-area-inset-bottom)` (5 × 72), abas desktop 48, coluna 880, diálogo 520; ponto de virada 768 px (media query fixa).
- Movimento: 120/180/280 ms, `--ease-saida`/`--ease-entrada`/`--ease-padrao`; só cor/transform e o pulso do esqueleto/giro do carregando; `prefers-reduced-motion` zera tudo (verificado em emulação CDP).
- Acessibilidade embutida no CSS: `:focus-visible` com 2 px `--cor-foco` e offset 2; estado por texto + forma (tracejado = pendente, hachura = cache, preenchido = atenção); sem dependência de hover.

### 6. Execução no design system

- **97 tokens** nomeados no `:root` (cor 35 + 6 de participante, tipografia 20, espaço 10, raio 5, sombra 3, movimento 6, medidas 7, camadas 5 — contados pelo JS do documento).
- **21 componentes** `.ms-*` com todos os estados aplicáveis (normal, hover, focus-visible, pressionado, desabilitado, carregando, erro, vazio) e anatomia (estrutura, `aria`, foco, teclado, consumo): C1 Botão · C2 Campo/textarea · C3 Seleção · C4 Chip · C5 Abas/sub-abas · C6 Dock do celular · C7 Cartão · C8 Lista · C9 Mensagem · C10 Sussurro · C11 Rolagem · C12 Handout e demais eventos · C13 Selo · C14 Toast · C15 Diálogo · C16 Vazio · C17 Esqueleto · C18 Alerta/banners · C19 Ajuda de primeiro passo · C20 Participante · C21 Compositor.
- Ícones: sprite SVG inline (`<symbol id="i-…">`, traço 1.8, `currentColor`), geometria própria; único `data:` é o chevron do `<select>`.
- **Contraste medido** (39 pares, fórmula WCAG 2.x sobre cores computadas no navegador): texto mínimo **4,68:1** (texto terciário sobre S3), UI mínimo **3,19:1** (borda de info sobre cartão), **0 falhas**; **17 alvos medidos**, menor lado **44 px**, **0 abaixo do mínimo**.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Tema claro «papel»** como único tema | Melhor para leitura longa e luz do dia, mas estoura o brilho à noite (a mesa acontece à noite), perde a sensação de vela e apaga o destaque do total no feed. Um tema só é corte já ratificado (corte 20). |
| **Dois temas + botão de tema** | Corta contra «menos é mais»/corte 20; dobra a matriz de contraste e de QA; ninguém troca tema durante a noite de jogo. |
| **Azul-marinho + ciano («app genérico»)** | Frio, sem identidade de mesa; ciano e azul competem com o azul de sussurro/info/foco. |
| **Vinho/roxo «fantasia» + dourado metálico** | Clichê de RPG, contraste difícil entre dourado e vinho, cansa em telas longas; o vermelho de lacre fica reservado ao destrutivo. |
| **Serifa em toda a interface** | Cansa em 360 px e atrapalha números e rótulos; serifa só em títulos/handout. |
| **Fonte externa (Google Fonts / woff)** | Proibido: roda offline, sem CDN; o único serviço é o próprio servidor. |
| **Dado 3D / animação de rolagem / som** | Fora de escopo (ADR-0015); o número em mono é o espetáculo. |
| **Cores de participante geradas livremente** | Sem controle de contraste; paleta fechada de 6, todas ≥ 8,67:1 em S1. |
| **Elevação por vidro/blur/glow** | Ruído visual, custo de GPU e piora de contraste sobre o fundo; elevação por tom + borda + sombra curta. |
| **Usar âmbar também no foco** | O anel de foco se confundiria com o botão primário; foco é luar azul. |

## Consequências

**O que muda nas telas / mockups (A6) e na Fase B:**
- Todo mockup e todo CSS de produção consomem **só tokens** do `:root` (copiar o bloco) e as classes `.ms-*`; nenhum hex novo fora do `:root` sem nova ADR.
- Uma ação primária por tela; foco 2 px `--cor-foco` offset 2; alvo ≥ 44; estado por texto + forma; `16 px` em campo; nada depende de hover.
- O cartão do feed herda a cor do participante no fio + nome + avatar; selos continuam textuais («Passou · CD 15», «Privada», «Só mestre», «guardado no aparelho · HH:mm», «aguardando conexão»).
- O **aviso** (`#f4c66a`) é próximo do âmbar primário (`#f0b24a`): aviso só aparece como **alerta/selo com ícone e texto**, nunca como botão de ação — anotado na anatomia e nos tokens.
- Qualquer novo par de cor precisa entrar na tabela de contraste medida do design system antes de virar token.

**Limites aceitos:**
- Um só tema: quem preferir claro lê com o contraste medido (15,6:1) e superfícies quentes; não há modo claro.
- A serifa de livro varia por SO (Georgia no Windows/macOS; no Linux cai para a serif do sistema) — aceito porque nenhuma fonte externa é permitida.
- Paleta de participantes limitada a 6; mesas maiores repetem a cor (o nome sempre presente desfaz a ambiguidade).
- Contraste sobre imagem/retrato e leitor de tela real não foram verificados (registrado no design system, §7).

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` — tokens, tabela de contraste medida, alvos medidos, 21 componentes com estados e anatomia.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md` — como abrir.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` — P1–P7 (cartões do feed, compositor, ajuda, banners, abas, medidas, cortes).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §9.4 (acessibilidade), §10.3 (badges).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — §3 (princípios), §4 (anti-metas), §5 (corte 20).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` · `ADR-0002` · `ADR-0003` · `ADR-0004` · `ADR-0005-cortes-menos-e-mais.md`.
