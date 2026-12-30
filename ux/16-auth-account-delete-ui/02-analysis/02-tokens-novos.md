# 02 · Tokens — 1 novo, 110 herdados sem mudança

- **Card:** E2 · **Data:** 2026-12-30 · **Fonte:** `css\account-delete-ui.css` (`:root` + `[data-tema="claro"]`), gerado de `ux\14-auth-ui\css\auth-ui.css` + `css\extensoes-ds.css`.
- **Regra:** nenhum hex fora dos blocos de token; os **110 tokens** do DS + Auth v2 continuam **idênticos** (copiados literalmente). Mesmos nomes em pt-BR, mesmo prefixo `--cor-*`, mesma ordem.

## 1 · Token novo (1)

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--largura-conta-cartao` | `600px` | `600px` | C33 · largura máxima do cartão da conta em ≥ 720 px (E1 §2.5: ~560–600 px). **Não tem sobrescrita no claro.** |

**Por que só este:** o cartão do login tem `--largura-auth-cartao` (440 px) — insuficiente para o aviso de 5 blocos + cartões de mesa (E1 §2.5 pede 560–600 px). Como a medida é decisão de layout (não de cor), vira um token em vez de um número solto. Todo o resto — inclusive o vermelho do perigo — já existia.

## 2 · Reusados sem mudança

| Uso | Tokens |
|---|---|
| Fundo, superfícies, linhas | `--cor-fundo` · `--cor-superficie-1/2/3` · `--cor-linha` · `--cor-linha-forte` · `--cor-borda-campo` |
| Texto | `--cor-texto` · `--cor-texto-2` · `--cor-texto-3` · `--cor-texto-desabilitado` · `--cor-texto-sobre-primaria` · `--cor-texto-sobre-destrutivo` |
| Ação e marca | `--cor-primaria` / `-hover` / `-pressionada` / `-suave` · `--cor-destrutivo` / `-hover` / `-pressionada` / `-borda` · `--cor-foco` |
| Semântica | `--cor-erro*` · `--cor-aviso*` · `--cor-info*` · `--cor-sucesso*` |
| Tipografia | `--fonte-titulo` · `--fonte-ui` · `--fonte-dado` · `--t-xs…--t-3xl` · `--lh-*` · `--peso-*` · `--esp-letra-kicker` |
| Espaço / raio / sombra | `--esp-1…10` · `--raio-xs…--raio-pilula` · `--sombra-1/2/3` |
| Medidas | `--alvo-min` (44) · `--alvo-campo` (48) · `--altura-cabecalho` (56) · `--largura-auth-cartao` (440) · `--largura-dialogo` (520) |
| Movimento / camadas | `--dur-rapida/media/lenta` · `--ease-padrao/saida/entrada` · `--z-dialogo` · `--z-splash` |

## 3 · Blocos do DS que o auth-ui não trazia (copiados literalmente)

`css\extensoes-ds.css` acrescenta o que o pacote do login não usava e a exclusão usa:

| Bloco | Origem | Por que entrou |
|---|---|---|
| C1 · `.ms-btn--destrutivo` (+ hover/pressionado/carregando) | `ux\05-design-system` | o botão destrutivo da zona de perigo, do bloco de confirmação e do diálogo |
| C3 · `.ms-selecao` | DS | o `<select>` de «quem passa a ser mestre» (C36) |
| C7 · `.ms-cartao` (+ `__titulo/__meta/__linha`) | DS | o cartão da conta em `/campanhas` (C41) |
| C15 · `dialog.ms-dialogo` + `__caixa/__cabeca/__titulo/__texto/__consequencia/__acoes` | DS | o componente C39 (diálogo destrutivo) |
| C1 · `.ms-btn--quebra` | **novo (deriva C1)** | nome de mesa de 120 chars dentro de botão (ED-04) — ver `06-divergencias-e-decisoes.md` §4 |
| C2 · `.ms-campo__entrada:disabled` com `--cor-superficie-2` | **ajuste sobre C2** | no estado «enviando» o campo travado fica 3,35:1 no claro (era 2,70:1 com `--cor-fundo`) — §5 de `06-divergencias-e-decisoes.md` |

## 4 · Contraste dos tokens novos / críticos (`[V]`, fórmula WCAG 2.x)

| Par | Escuro | Claro | Limite |
|---|---|---|---|
| `--cor-texto-sobre-destrutivo` / `--cor-destrutivo` | 5,94:1 | 5,94:1 | 4,5:1 |
| `--cor-texto-sobre-destrutivo` / `--cor-destrutivo-hover` | 4,92:1 | 4,92:1 | 4,5:1 |
| `--cor-destrutivo-borda` / `--cor-superficie-1` (ícone do perigo) | 6,68:1 | 5,45:1 | 3:1 |
| `--cor-destrutivo-borda` / `--cor-fundo` | 7,25:1 | 4,65:1 | 3:1 |
| `--cor-linha-forte` / `--cor-superficie-1` (divisor do perigo — decorativo) | 3,57:1 | 3,84:1 | isento |
| `--cor-primaria` / `--cor-primaria-suave` (inicial do avatar) | 6,97:1 | 5,33:1 | 4,5:1 |
| `--cor-texto-desabilitado` / `--cor-superficie-2` (botão `disabled` — isento) | 4,07:1 | 3,35:1 | isento |
| `--largura-conta-cartao` | 600 px | 600 px | — |

Tabela completa (38 pares) no catálogo §5 e em `03-dossiers\prints\medicoes.json`.

## 5 · Contagem

- Escuro: **110** tokens herdados + **1** novo = **111** no `:root`.
- Claro: **49** sobrescritas herdadas (44 do DS + 5 do Google) — o token novo não muda no claro.
- Conformidade: nenhum componente duplicado; claro = sobrescrita dos mesmos nomes; zero hex fora dos blocos de token.
