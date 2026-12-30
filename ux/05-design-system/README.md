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
- **2 · Tokens** — **112 custom properties** no `:root` (escuro = 100 do DS + 10 do Auth v2 + 1 da exclusão de conta + 1 do convite); **2.11** lista os **49 tokens sobrescritos** no claro (44 do DS + 5 do Google); **2.12** os 10 tokens novos do Auth v2 (`--largura-auth-cartao` e `--cor-google-*`); **2.13** o token novo da exclusão de conta (`--largura-conta-cartao`: 600px nos dois temas; 110 herdados e nenhum outro criado); **2.14** o token novo do convite por e-mail (`--largura-convite-cartao`: 560px nos dois temas, sem sobrescrita no claro).
- **3 · Contraste AA** — **75 pares medidos no navegador em cada tema** (53 do DS + 7 do Auth v2 + 8 da exclusão de conta + 7 do convite por e-mail: aviso sobre S1, texto/borda do [Revogar] contorno e hover, título do aviso de sessão, erro sobre S1, borda do [Cancelar] sobre erro-fundo e do [Enviar outro convite] sobre sucesso-fundo): escuro mínimo de texto **4,68:1** e de UI **3,17:1**; claro mínimo de texto **4,88:1** ([Revogar] contorno em hover sobre erro-fundo) e de UI **3,27:1**; **0 falhas** nos dois.
- **4 · Alvos ≥ 44 px** — **42 componentes medidos** com `getBoundingClientRect()` nos dois temas (18 do DS + 5 do Auth v2 + 8 da exclusão de conta + 11 do convite: campo, «Mais opções», [Enviar convite], [Atualizar], [Reenviar], [Revogar], [Convidar de novo], [Revogar convite], [Cancelar] e as duas ações públicas); menor lado **44 px**, 0 abaixo.
- **5 · Componentes (C1–C50)** — palco de estados (normal · hover · focus-visible · pressionado · desabilitado · carregando · erro · vazio), exemplos vivos e anatomia (`<details>`: estrutura, `aria`, foco, teclado, consumo). **C22 = controle de tema** (Escuro | Claro); **C23 = marca «Vela e tinta» + splash de abertura**; **C24–C32 = Auth v2** (tela + cartão de auth, botão «Continuar com o Google», campo de senha com [Mostrar], requisitos, alerta inline, banner de status, botão-link, «enviando» e divisor «ou») — CSS de origem em `ux/14-auth-ui/css/auth-ui.css`; **C33–C41 = exclusão de conta** (moldura de tela de conta, zona de perigo, lista de consequências, cartão de mesa, linha «Falta: …», bloco «Confirmar a exclusão», diálogo destrutivo fora do fluxo — ED-26, tela final «Conta excluída» e deltas de `/campanhas` e da Ajuda) — CSS de origem em `ux/16-auth-account-delete-ui/css/extensoes-ds.css`; **C42–C50 = convite por e-mail** (moldura da aba Convites, formulário «Convidar por e-mail», bloco «Convite enviado» uniforme, seção/lista «Convites desta mesa», linha de convite com status/cooldown, confirmação inline de revogar, cartão de dados da prévia, aviso de sessão (a/b/c) e tela «Este convite não vale mais») — CSS de origem em `ux/18-invite-email-ui/css/extensoes-convite.css`; `.ms-btn--perigo` (contorno destrutivo) e o chevron claro do select entram com o convite.
- **6 · Como consumir** — prefixos, 10 regras, mapa de composição para os mockups (A6), onde cada estado nasce e **6.5** a receita do tema claro (copiar os dois blocos de token + script antes do paint + C22 em Ajuda).
- **7 · Verificação** — o que foi medido (nos dois temas) em Chrome headless e o que ficou «Não verificado».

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
| **C50** | **Tela do convite que não vale mais** (404 único; deslogado/logado/incompleto) | | |

## Base, escopo e limites

- Base: `ux/03-arquitetura-informacao.md` (§6.4: onde o controle de tema vive), `ux/04-wireframes/index.html` (P1–P7; A1), `ux/01-pesquisa.md`, ADR-0001..0005, `decisoes/ADR-0006-direcao-visual.md` e `decisoes/ADR-0009-tema-claro.md`.
- Desenho folha em branco: nada da interface original (`web/`) nem de material de design anterior foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`; as telas hi-fi são do card A6 (consomem estes tokens e classes, **nos dois temas**).
- **Exclusão de conta (E2):** 1 token novo (`--largura-conta-cartao`), `.ms-btn--quebra`, o ajuste de superfície do campo `:disabled` e os blocos C33–C41 são copiados de `ux/16-auth-account-delete-ui/css/extensoes-ds.css` (fonte única do pacote: `ux/16-auth-account-delete-ui/css/account-delete-ui.css`). O fluxo canônico é **página** (SC-01 `/conta` → SC-02 `/conta/excluir` → SC-03 `/conta/excluida`); o C39 (diálogo destrutivo) é componente **fora do fluxo** (ED-26).
- **Convite por e-mail (G2):** 1 token novo (`--largura-convite-cartao`: 560px), `.ms-btn--perigo` (contorno destrutivo), o chevron claro do `.ms-selecao` e os blocos C42–C50 são copiados/adaptados de `ux/18-invite-email-ui/css/extensoes-convite.css`. Os palcos de tema claro das fichas usam `data-tema="claro"` no próprio palco (o bloco de tokens do claro vale para `html[data-tema="claro"]` e para qualquer `[data-tema="claro"]`).
- Sem bibliotecas, sem CDN, sem fontes externas; ícones em sprite SVG inline; único `data:` é o chevron do `<select>`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver), Safari/iOS (`safe-area`, `visualViewport`, zoom de campo, `color-scheme` antes do paint), Firefox (`::backdrop`, `color-mix()`), zoom 200% e alto contraste do Windows. Contraste, alvos, tema claro (troca, persistência e aplicação antes do paint) e ausência de rolagem horizontal foram medidos em Chrome headless 159 em 1440×1000, 390×844 e 360×800 (CDP).
