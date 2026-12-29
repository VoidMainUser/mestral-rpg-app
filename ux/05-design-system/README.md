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
- **2 · Tokens** — **100 custom properties** no `:root` (escuro); **2.11** lista os **44 tokens sobrescritos** no claro (superfícies, texto, ação, foco, semântica, participantes, sombras).
- **3 · Contraste AA** — **53 pares medidos no navegador em cada tema**: escuro mínimo de texto **4,68:1** e de UI **3,19:1**; claro mínimo de texto **4,92:1** e de UI **3,56:1**; **0 falhas** nos dois.
- **4 · Alvos ≥ 44 px** — **18 componentes medidos** com `getBoundingClientRect()` nos dois temas; menor lado **44 px**, 0 abaixo.
- **5 · Componentes (C1–C23)** — palco de estados (normal · hover · focus-visible · pressionado · desabilitado · carregando · erro · vazio), exemplos vivos e anatomia (`<details>`: estrutura, `aria`, foco, teclado, consumo). **C22 = controle de tema** (Escuro | Claro); **C23 = marca «Vela e tinta» + splash de abertura** (o hexágono do `#i-dado` + «Mestral», cold start, 1× por sessão, dispensa ≤ ~1 s / toque / Enter / Esc, `prefers-reduced-motion`, SVG exportável do ícone PWA).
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

## Base, escopo e limites

- Base: `ux/03-arquitetura-informacao.md` (§6.4: onde o controle de tema vive), `ux/04-wireframes/index.html` (P1–P7; A1), `ux/01-pesquisa.md`, ADR-0001..0005, `decisoes/ADR-0006-direcao-visual.md` e `decisoes/ADR-0009-tema-claro.md`.
- Desenho folha em branco: nada da interface original (`web/`) nem de material de design anterior foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`; as telas hi-fi são do card A6 (consomem estes tokens e classes, **nos dois temas**).
- Sem bibliotecas, sem CDN, sem fontes externas; ícones em sprite SVG inline; único `data:` é o chevron do `<select>`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver), Safari/iOS (`safe-area`, `visualViewport`, zoom de campo, `color-scheme` antes do paint), Firefox (`::backdrop`, `color-mix()`), zoom 200% e alto contraste do Windows. Contraste, alvos, tema claro (troca, persistência e aplicação antes do paint) e ausência de rolagem horizontal foram medidos em Chrome headless 159 em 1440×1000, 390×844 e 360×800 (CDP).
