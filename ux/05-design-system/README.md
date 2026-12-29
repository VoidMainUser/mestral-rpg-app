# 05 · Design system «Vela e tinta» — Card A5

Arquivo único: **`index.html`** (HTML + CSS + JS inline; sem build, sem CDN, sem fontes externas; roda offline).
Direção visual: tema escuro quente («tinta e pergaminho»), âmbar de chama como única cor de ação, foco em luar azul, serifa de livro nos títulos, sans do sistema na interface e mono nos dados. Decisão em `decisoes/ADR-0006-direcao-visual.md`.

## Como abrir

```bash
python3 -m http.server 8105 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/05-design-system
# depois abra http://localhost:8105/
```

Ou abra `index.html` direto no navegador (`file:///…/ux/05-design-system/index.html`) — não há módulos, fetch nem recursos externos.

## O que revisar em 1 minuto

- **1 · Direção** — a amostra 360×800 da Mesa, a paleta e o que a direção recusa.
- **2 · Tokens** — 97 custom properties no `:root` (cor, tipografia, espaço, raio, sombra, movimento, medidas, camadas) com tabela visível.
- **3 · Contraste AA** — 39 pares medidos no navegador (razões reais); mínimo de texto **4,68:1**, mínimo de UI **3,19:1**, 0 falhas.
- **4 · Alvos ≥ 44 px** — 17 componentes medidos com `getBoundingClientRect()`; menor lado **44 px**, 0 abaixo.
- **5 · Componentes (C1–C21)** — palco de estados (normal · hover · focus-visible · pressionado · desabilitado · carregando · erro · vazio), exemplos vivos e anatomia (`<details>`: estrutura, `aria`, foco, teclado, consumo).
- **6 · Como consumir** — prefixos, 10 regras, mapa de composição para os mockups (A6) e onde cada estado nasce.
- **7 · Verificação** — o que foi medido em Chrome headless e o que ficou «Não verificado».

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
| C11 | Feed — rolagem (sem CD, CD, privada, pendente, fila, erro) | | |

## Base, escopo e limites

- Base: `ux/03-arquitetura-informacao.md`, `ux/04-wireframes/index.html` (P1–P7), `ux/01-pesquisa.md`, ADR-0001..0005 e `decisoes/ADR-0006-direcao-visual.md`.
- Desenho folha em branco: nada da interface original (`web/`) nem de material de design anterior foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`; as telas hi-fi são do card A6 (consomem estes tokens e classes).
- Sem bibliotecas, sem CDN, sem fontes externas; ícones em sprite SVG inline; único `data:` é o chevron do `<select>`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver), Safari/iOS (`safe-area`, `visualViewport`, zoom de campo), Firefox (`::backdrop`, `:focus-visible`), zoom 200% e alto contraste do Windows. Contraste e alvos foram medidos em Chrome headless 158 em 1440×1000, 390×844 e 360×800.
