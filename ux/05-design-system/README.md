# 05 · Design system «Vela e tinta» — Cards A5 + T (tema claro)

Arquivo único: **`index.html`** (HTML + CSS + JS inline; sem build, sem CDN, sem fontes externas; roda offline).
Direção visual: **tema escuro quente** («tinta e pergaminho») como **padrão** — âmbar de chama como única cor de ação, foco em luar azul, serifa de livro nos títulos, sans do sistema na interface e mono nos dados. **Tema claro opcional** («papel ao sol»): mesmos nomes de token, sobrescritos em `html[data-tema="claro"]`, sem duplicar componentes. Decisões em `decisoes/ADR-0006-direcao-visual.md` (direção) e `decisoes/ADR-0009-tema-claro.md` (tema claro).

## Como abrir

```bash
python3 -m http.server 8105 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/05-design-system
# depois abra http://localhost:8105/
```

Ou abra `index.html` direto no navegador (`file:///…/ux/05-design-system/index.html`) — não há módulos, fetch nem recursos externos.

## Como ver o tema claro

- Na **barra fixa** do documento: **Tema da página: Escuro | Claro**. Padrão = **escuro**; a escolha fica guardada neste navegador (`localStorage.mestral.tema`) e é aplicada antes do primeiro paint (sem piscar).
- Em **5 · Componentes → C22** há o controle ao vivo (o mesmo segmented que vive em Ajuda → «Este dispositivo» → Aparência no app) e o palco de estados (Escuro selecionado · Claro selecionado · hover · focus-visible · desabilitado).
- O app **não** liga o claro sozinho por `prefers-color-scheme`: só a escolha do usuário no dispositivo (ADR-0009).

## O que revisar em 1 minuto

- **1 · Direção** — a amostra 360×800 da Mesa, a paleta (com os dois hex por cor) e o que a direção recusa.
- **2 · Tokens** — **143 custom properties** no `:root` (escuro = 100 do DS + 10 do Auth v2 + 1 da exclusão de conta + 1 do convite + 8 da landing + 1 de Sua conta e membros + 10 das notificações push (PU2/PU3) + 9 declarações do bloco de sessões (SES2/SES3; 8 tokens) push, só px ou apelido); **2.11** lista os **49 de 143 tokens sobrescritos**; **2.18** os **3 tokens novos** da barra de topo (`--icone-topo`, `--esp-topo`, `--faixa-subabas-visivel`) no claro (44 do DS + 5 do Google); **2.12** os 10 tokens novos do Auth v2 (`--largura-auth-cartao` e `--cor-google-*`); **2.13** o token novo da exclusão de conta (`--largura-conta-cartao`: 600px nos dois temas; 110 herdados e nenhum outro criado); **2.14** o token novo do convite por e-mail (`--largura-convite-cartao`: 560px nos dois temas, sem sobrescrita no claro); **2.15** os 8 tokens novos da landing (medidas em px — `--largura-landing` 1120, `--land-hero-titulo-sm/lg` 34/56, `--land-hero-frase-sm/lg` 16/20, `--land-simbolo-hero-sm` 40, `--land-simbolo-prancha` 148, `--land-prancha-min` 180 — nenhuma cor nova, sem sobrescrita no claro; `--land-prova-alt` não existe: C53 retirado, LA-10); **2.16** o token novo de Sua conta e membros (`--largura-conta-ampla`: 980px nos dois temas, sem sobrescrita no claro; os 120 anteriores herdados); **2.17** os 5 `--og-*` do cartão OG (C65) no escopo `.ms-og` — fora do `:root` e do tema, peça única escura. **2.19** os **10 tokens das notificações push** (PU2, C71–C78): `--push-trilho-largura/altura`, `--push-polegar-tam`, `--push-alvo` (px) e 6 apelidos de tokens existentes (`--push-trilho-on/off`, `--push-trilho-borda`, `--push-polegar-on/off/desab`) — nenhum hex novo, sem sobrescrita no claro.
- **3 · Contraste AA** — **107 pares medidos no navegador em cada tema** (53 do DS + 7 do Auth v2 + 8 da exclusão de conta + 7 do convite por e-mail + 2 da landing + 11 de Sua conta e membros + 2 da barra de topo (C66 hover e destino atual em hover): os 19 pares medidos no H2 já estavam na tabela; os 11 do M2 são [Remover da mesa] cheio 5,93/5,93, [Remover] contorno 6,68/5,45, confirmação destrutiva 14,03/14,45, transferir sobre S2 13,01/17,14, [Sair da campanha] sobre fundo 7,25/4,65, selo Mestre 6,97/5,33 (texto e borda isenta), selo Jogador 8,85/9,77, sessão título 10,21/6,25 e corpo 13,31/14,91, checkbox marca 9,32/5,99 + 12 pares do push (C71–C78) + 5 de sessões (C79–C88) → 53+7+8+7+2+11+2+12+5 = 107): escuro mínimo de texto **4,68:1** e de UI **3,17:1**; claro mínimo de texto **4,65:1** ([Sair da campanha] contorno sobre fundo, C63) e de UI **3,27:1**; **0 falhas** nos dois.
- **4 · Alvos ≥ 44 px** — **79 componentes medidos** com `getBoundingClientRect()` nos dois temas (18 do DS + 5 do Auth v2 + 8 da exclusão de conta + 11 do convite + 6 da landing + 11 de Sua conta e membros + 5 do topo: ← Campanhas 44, tema 44×44, Ajuda 44×44, ⚙ Configurações 44×44, «< Mesa» 69×44; marca 44, botão de tema 44×44, [Criar conta] 48, [Entrar] 48, link legal do rodapé 44, [Tentar de novo] 48, [Trocar senha] 48, [Sair] 48, [Transferir mestre] 48, [Remover] 48, [Cancelar] 44 (×2: remover e transferir), [Remover da mesa] 48, checkbox «Sair depois» (rótulo inteiro ≥ 52; medido 326×85 em 360), [Sair da campanha] 48 e [Abrir Ajustes] 48 + 10 alvos do push (C71–C78) + 5 de sessões (C79–C88) → 18+5+8+11+6+11+5+10+5 = 79); menor lado **44 px**, 0 abaixo.
- **5 · Componentes (C1–C88, menos o C53)** — palco de estados (normal · hover · focus-visible · pressionado · desabilitado · carregando · erro · vazio), exemplos vivos e anatomia (`<details>`: estrutura, `aria`, foco, teclado, consumo). **C22 = controle de tema** (Escuro | Claro); **C23 = marca «Vela e tinta» + splash de abertura**; **C24–C32 = Auth v2** (tela + cartão de auth, botão «Continuar com o Google», campo de senha com [Mostrar], requisitos, alerta inline, banner de status, botão-link, «enviando» e divisor «ou») — CSS de origem em `ux/14-auth-ui/css/auth-ui.css`; **C33–C41 = exclusão de conta** (moldura de tela de conta, zona de perigo, lista de consequências, cartão de mesa, linha «Falta: …», bloco «Confirmar a exclusão», diálogo destrutivo fora do fluxo — ED-26, tela final «Conta excluída» e deltas de `/campanhas` e da Ajuda) — CSS de origem em `ux/16-auth-account-delete-ui/css/extensoes-ds.css`; **C42–C50 = convite por e-mail** (moldura da aba Convites, formulário «Convidar por e-mail», bloco «Convite enviado» uniforme, seção/lista «Convites desta mesa», linha de convite com status/cooldown, confirmação inline de revogar, cartão de dados da prévia, aviso de sessão (a/b/c) e tela «Este convite não vale mais») — CSS de origem em `ux/18-invite-email-ui/css/extensoes-convite.css`; `.ms-btn--perigo` (contorno destrutivo) e o chevron claro do select entram com o convite; **C51–C58 = landing `/`** (C51 tela/cabeçalho/skip-link, C52 herói com os CTAs 48 e a prancha 148, **C53 seção/prova retirado** — LA-10, C54 4 blocos de valor, C55 fecho, C56 rodapé legal, C57 faixa offline/erro, C58 boot) — CSS de origem em `ux/20-landing-ui/css/extensoes-landing.css` (H2 FIX4); **C59–C65 = Sua conta e membros** (M2) (C59 seção «Sua conta» com e-mail somente leitura e grade 2 colunas, C60 selo de papel «Mestre/Jogador», C61 linha de membro com estados carregando/vazio/erro/offline, C62 confirmação inline de membro + checkbox, C63 bloco «Sair da mesa/campanha», C64 aviso de sessão expirada e C65 cartão OG 1200×630 — peça única escura, **sem `<figure>` de prova na landing**) — CSS de origem em `ux/22-conta-membros-ui/css/extensoes-conta-membros.css`; 1 token novo em 2.16 (`--largura-conta-ampla`: 980px) e 5 `--og-*` no escopo `.ms-og` em 2.17. **C71–C78 = Notificações push (PU2)** — C71 interruptor (trilho 52×30, polegar 22, alvo 48), C72 linha de tipo de aviso, C73 banner de permissão contextual, C74 painel «Como desbloquear», C75 faixa de reativação, C76 estado informativo discreto (E/F/G), C77 bloco «Notificações» em Sua conta (A–I) e C78 linha «outros aparelhos» — CSS de origem em `ux\27-push-ui\css\extensoes-push.css`; 10 tokens em 2.19, 12 pares e 10 alvos novos.
- **6 · Como consumir** — prefixos, 10 regras, mapa de composição para os mockups (A6), onde cada estado nasce e **6.5** a receita do tema claro (copiar os dois blocos de token + script antes do paint + C22 em Ajuda).
- **7 · Verificação** — o que foi medido (nos dois temas) em Chrome headless e o que ficou «Não verificado».

## Passe X — consistência (2026-12-30)

- **C62** (confirmação inline + checkbox «Sair da mesa depois de transferir»): os dois palcos estáticos ganharam `id` na ajuda e `aria-describedby` no `<input>` (REV8-02 — o protótipo já estava certo).
- Lead do documento sem a cauda duplicada do convite (REV8-05); o título de rota passa a citar o sufixo único « · Mestral RPG».
- Link «Tema claro» do bloco «O que revisar» corrigido para `#tema-claro` (era `#tema`, âncora inexistente).
- Contagens reconferidas em Chromium: **87** componentes · **143** tokens · 0 âncora quebrada · 0 erro de console · 0 overflow em 360 e 1280 · `theme-color` #12100d ⇄ #ece3d0.

## Índice dos componentes

| | Componente | | Componente |
|---|---|---|---|
| C1 | Botão (primário/secundário/destrutivo/terciário/ícone 44/48/bloco) | C12 | Feed — handout, nota, sessão, combate, PV |
| C2 | Campo de texto, textarea, busca | C13 | Selo / badge |
| C3 | Seleção (dropdown, caixa de marcar, cartão de escolha) | C14 | Toast |
| C4 | Chip de estado do compositor | C15 | Diálogo / confirmação destrutiva |
| C5 | Abas do desktop + sub-abas | C16 | Estado vazio |
| C6 | Abas do celular (dock do polegar) | C17 | Esqueleto / carregando |
| C7 | Cartão | C18 | Alerta de erro e banners transversais |
| C8 | Lista | C19 | Ajuda de primeiro uso (checklist + apontamento) |
| C9 | Feed — mensagem | C20 | Participante (fio, nome, avatar, presença) |
| C10 | Feed — sussurro | C21 | Compositor da Mesa (composição de 2 linhas) |
| C11 | Feed — rolagem (sem CD, CD, privada, pendente, fila, erro) | C22 | Controle de tema (Escuro \| Claro) |
| C12 | Feed — handout, nota, sessão, combate, PV | **C23** | **Marca e splash de abertura** (cold start) — spec em `ux/12-splashscreen.md` |
| **C24** | **Tela + cartão de auth** (container query 720 px) | **C25** | **Botão «Continuar com o Google»** (marca; G inline) |
| **C26** | **Campo de senha com mostrar/ocultar** (texto, 44×44) | **C27** | **Lista de requisitos de senha** (10+; círculo → ✓) |
| **C28** | **Alerta inline de erro** (role=alert, tabindex=-1) | **C29** | **Banner de status** (motivo/sucesso/aviso/cooldown; role=status) |
| **C30** | **Botão-link** (alvo ≥ 44, sublinhado permanente) | **C31** | **Estado «enviando»** (giro + texto, aria-busy, esqueleto) |
| **C32** | **Divisor «ou»** | **C33** | **Moldura de tela de conta** (cartão 600 px, seções, identidade) |
| **C34** | **Zona de perigo** (h2 + «Não tem volta.» + destrutivo 48) | **C35** | **Lista de consequências** («O que é apagado» / «O que não é apagado») |
| **C36** | **Cartão de mesa no aviso** (select C3, normal/erro/disabled) | **C37** | **Linha «Falta: …»** (role=status, vazia com altura reservada) |
| **C38** | **Bloco «Confirmar a exclusão»** ([Cancelar] antes do destrutivo) | **C39** | **Diálogo destrutivo da conta** (fora do fluxo — ED-26) |
| **C40** | **Tela final «Conta excluída»** (selo 44, banner, [Entrar]) | **C41** | **Deltas** (`/campanhas` e Ajuda → Conta) |
| **C42** | **Moldura da aba Convites** (shell da campanha, 360/≥720) | **C43** | **Formulário «Convidar por e-mail»** (e-mail, apelido, «Mais opções», [Enviar convite]) |
| **C44** | **Bloco «Convite enviado» uniforme** (role=status, [Enviar outro convite]) | **C45** | **Seção «Convites desta mesa»** (lista/vazia/carregando/erro/offline) |
| **C46** | **Linha de convite** (selo por status, [Reenviar] contorno [Revogar], cooldown) | **C47** | **Confirmação inline de revogar** (role=group, sem modal — ED-26) |
| **C48** | **Cartão de dados do convite** (dl Mesa/Papel/Para/Validade; 560 px) | **C49** | **Aviso de sessão no convite** ((a) --info, (b) --aviso, (c) já membro) |
| **C50** | **Tela do convite que não vale mais** (404 único; deslogado/logado/incompleto) | **C51** | **Landing — tela, cabeçalho, skip-link e coluna** (`.ms-land`, 1120 px) |
| **C52** | **Herói** (símbolo 40 + h1 34/56, 1 frase, 2 CTAs 48, prancha 148 ≥ 720) | **C54** | **Blocos de valor** (4 blocos numerados 01–04, «O que tem na mesa») |
| **C55** | **Fecho** («Comece a sua mesa» + a dupla de CTAs) | **C56** | **Rodapé** (3 links legais ≥ 44 + crédito) |
| **C57** | **Faixa de estado** (offline info / erro + [Tentar de novo]) | **C58** | **Boot** («Abrindo o Mestral…», reusa o lockup C23) |
| **C59** | **Seção «Sua conta»** (`.ms-conta--ampla`, e-mail somente leitura, grade 2 colunas ≥ 900) | **C60** | **Selo de papel** (`.ms-papel--mestre/--jogador`) |
| **C61** | **Linha de membro** (`.ms-membros`, carregando/vazio/offline) | **C62** | **Confirmação inline de membro** (`.ms-memb-conf*` + `.ms-conf-check`) |
| **C63** | **Bloco «Sair da mesa/campanha»** (`.ms-memb-sair`) | **C64** | **Aviso de sessão expirada** (`.ms-sessao-aviso`, role=status) |
| **C65** | **Cartão OG 1200×630** (`.ms-og`; tokens `--og-*` no escopo, fora do tema) | | |

## Base, escopo e limites

- Base: `ux/03-arquitetura-informacao.md` (§6.4: onde o controle de tema vive), `ux/04-wireframes/index.html` (P1–P7; A1), `ux/01-pesquisa.md`, ADR-0001..0005, `decisoes/ADR-0006-direcao-visual.md` e `decisoes/ADR-0009-tema-claro.md`.
- Desenho folha em branco: nada da interface original (`web/`) nem de material de design anterior foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`; as telas hi-fi são do card A6 (consomem estes tokens e classes, **nos dois temas**).
- **Exclusão de conta (E2):** 1 token novo (`--largura-conta-cartao`), `.ms-btn--quebra`, o ajuste de superfície do campo `:disabled` e os blocos C33–C41 são copiados de `ux/16-auth-account-delete-ui/css/extensoes-ds.css` (fonte única do pacote: `ux/16-auth-account-delete-ui/css/account-delete-ui.css`). O fluxo canônico é **página** (SC-01 `/conta` → SC-02 `/conta/excluir` → SC-03 `/conta/excluida`); o C39 (diálogo destrutivo) é componente **fora do fluxo** (ED-26).
- **Convite por e-mail (G2):** 1 token novo (`--largura-convite-cartao`: 560px), `.ms-btn--perigo` (contorno destrutivo), o chevron claro do `.ms-selecao` e os blocos C42–C50 são copiados/adaptados de `ux/18-invite-email-ui/css/extensoes-convite.css`. Os palcos de tema claro das fichas usam `data-tema="claro"` no próprio palco (o bloco de tokens do claro vale para `html[data-tema="claro"]` e para qualquer `[data-tema="claro"]`).
- **Landing (H1/H2/H3):** os blocos C51, C52, C54, C55, C56, C57 e C58 e os 8 tokens novos são copiados de `ux/20-landing-ui/css/extensoes-landing.css` (fonte única: `ux/20-landing-ui/css/landing-ui.css`). O **C53** (seção «A mesa por dentro») foi **retirado**: sem captura real do app não há `<figure>`/`<img>` nem placeholder (LA-10). A landing não tem prova ilustrativa; o herói, os blocos, o fecho e o rodapé são os mesmos nas duas larguras (container query 720 px).
- **Sua conta e membros (M2):** 1 token novo (`--largura-conta-ampla`: 980px; os 120 anteriores herdados), os blocos C59–C65 são copiados de `ux/22-conta-membros-ui/css/extensoes-conta-membros.css` (fonte única do pacote: `ux/22-conta-membros-ui/css/conta-membros-ui.css`). Os 5 tokens `--og-*` do cartão OG (C65) vivem **só no escopo `.ms-og`** (fora do `:root` e do tema do app; subseção 2.17). O C65 é exibido no documento como DOM `.ms-og` escalado (proporcional, sem distorção) — **sem `<img>` do PNG e sem `<figure>` de prova na landing**; o arquivo final `ux/22-conta-membros-ui/og/mestral-rpg-1200x630.png` é referenciado só na anatomia do C65.
- Sem bibliotecas, sem CDN, sem fontes externas; ícones em sprite SVG inline; único `data:` é o chevron do `<select>`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver), Safari/iOS (`safe-area`, `visualViewport`, zoom de campo, `color-scheme` antes do paint), Firefox (`::backdrop`, `color-mix()`), zoom 200% e alto contraste do Windows. Contraste, alvos, tema claro (troca, persistência e aplicação antes do paint) e ausência de rolagem horizontal foram medidos em Chrome headless 159 em 1440×1000, 390×844 e 360×800 (CDP).

## Barra de topo (IB1/IB2/IB3 — 2026-12-31)

- **5 componentes novos (C66–C70):** **C66** botão de topo só-ícone (`.ms-topo-btn` 44×44, glifo 24 `--icone-topo`, raio 10, 5 estados + desabilitado inexistente com contraste medido; destino atual = fundo + borda + barra 16×3 px); **C67** barra de topo da campanha (`.app-cab__acoes`: tema → Ajuda → ⚙, ordem DOM = visual, respiro 8 px `--esp-topo`, 4 alvos 44 + título com elipse); **C68** jogo de ícones do topo (`#i-engrenagem` refeito — 8 dentes + furo, cheio; `#i-sol`/`#i-lua` refeitos cheios; `#i-ajuda` ajustado; `#i-seta-esquerda` mantido; D-IB2-02); **C69** «< Mesa» (`.voltar-link` reutilizado, 69×44, `aria-label="Voltar para a Mesa"`, `position: static`, `scroll-margin-top` 53 px no `h1`); **C70** barra pública/conta (marca · avatar · tema). O palco **C42** foi atualizado para os 3 botões + «< Mesa».
- **3 tokens novos (§2.18):** `--icone-topo: 24px`, `--esp-topo: 8px`, `--faixa-subabas-visivel: 45px` (medidos em px, iguais nos 2 temas; **121 → 124** tokens no `:root`). Nenhuma cor nova.
- **Contagens vivas (`window.__medicao`):** **143** tokens · **87** componentes (C1–C88, menos C53) · **107** pares de contraste × 2 temas, **0 falhas** (menor texto 4,68 escuro / 4,65 claro; menor UI 3,17 / 3,27) · **79** alvos × 2, **0 falhas**, menor lado **44 px** (5 novos do topo: ← Campanhas, tema, Ajuda, ⚙ Configurações e «< Mesa» 69×44; +10 do push e +5 de sessões) · 0 overflow em 1440 e 360 · 0 erro de console.
- **Sprite:** os 4 símbolos refeitos entraram **dentro do `<svg>` existente** (os 5 `<symbol>` do topo; nenhum bloco colado fora do `<svg>`).

## Sessões ativas em «Sua conta» — C79–C88 (SES1/SES2/SES3 — 2027-01-01)

- **10 fichas novas (C79–C88)** com palco de estados e anatomia: **C79** bloco «Onde você está conectado» (`.ses-bloco` sobre `.ms-conta-sec`), **C80** lista com divisórias (`.ses-lista`), **C81** linha de sessão (atual · outro · saindo), **C82** selo «Este aparelho» (pílula âmbar cheia), **C83** botão «Sair deste aparelho» (secundário 48), **C84** ação em massa + vazio C + notas TX-03/**TX-03c**, **C85** confirmação inline SS-02 (`role=group`, sem `<dialog>`), **C86** esqueleto (A), **C87** erro de carga (D), **C88** 429 não-live + região viva única.
- **8 tokens novos (§2.20)** — 9 declarações no `:root` (`--ses-divisoria`, `--ses-selo-fundo`, `--ses-selo-borda`, `--ses-selo-texto`, `--ses-alvo`, `--ses-esqueleto-linha` 134/107 px, `--ses-confirmar-fundo`, `--ses-confirmar-borda`); **nenhum hex novo**; o selo usa `--cor-primaria` + `--cor-texto-sobre-primaria` (a variante `--cor-primaria-suave`, 1,34:1, foi descartada). Os `--ses-*` são redeclarados em `[data-tema="claro"]` para seguir o claro em frames fora do `<html>`.
- **+5 pares de contraste** (selo texto 9,72/6,41; selo fundo × cartão 9,32/5,99; × fundo 10,10/5,11; borda do SS-02 × cartão 3,57/3,84; fundo do SS-02 × cartão isento 1,11/1,06) e **+5 alvos** (48; [Tentar de novo] do AlertaAuth 44).
- **`aria-disabled`, nunca `disabled`:** ocupado = `aria-disabled="true"` + `aria-busy="true"` (o foco permanece no botão no Chromium). O 429 anuncia 1× pela região viva e a contagem fica num elemento não-live.
- **Contagens vivas (combinadas com o push do PU3):** **143** tokens · **87** componentes (C1–C88 − C53) · **107** pares × 2 temas · **79** alvos × 2 temas — **0 falhas** (menor texto 4,68/4,65 · UI 3,17/3,27 · menor alvo 44). 0 erro de console · 0 overflow em 1440 e 360.

