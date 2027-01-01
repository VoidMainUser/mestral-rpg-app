# 02 · Tokens do delta (8), reuso e pares de contraste (2 temas)

- **Card:** SES2 · **Data:** 2026-01-01 · **Arquivo:** `css\extensoes-sessoes.css` (delta entregável) → concatenado em `css\sessoes-ui.css` (ds + app + auth + delta, só para amostras/catálogo).
- **Regra:** **nenhum hex novo**. Todo valor é `var(--cor-*)` / `var(--esp-*)` / `var(--t-*)` de `app\web\src\styles\ds.css` (`ux\05-design-system`). Os 8 tokens novos abaixo são apelidos semânticos de tokens existentes — trocam sozinhos nos 2 temas (`html[data-tema="claro"]`).
- **Convenção:** `[V]` = medido no browser (`03-dossiers\prints\medicoes.json`, `pares[]`).

## 1 · Tokens novos (8)

| Token | Valor | Componente | Por quê |
|---|---|---|---|
| `--ses-divisoria` | `var(--cor-linha-forte)` | C80/C86 | linha de 1 px entre linhas (`--cor-linha` daria 1,5:1; `--cor-linha-forte` dá ≥ 3:1 nos 2 temas `[V]`). A divisória também não é o único separador: 16 px de respiro + rótulo em peso 600. |
| `--ses-selo-fundo` | `var(--cor-primaria)` | C82 | fundo do selo «Este aparelho» — pílula âmbar cheia (mesma família do `.ms-selo--atencao` do DS). |
| `--ses-selo-borda` | `var(--cor-primaria)` | C82 | borda 1 px do selo (mesma cor do fundo → contorno limpo nos 2 temas). |
| `--ses-selo-texto` | `var(--cor-texto-sobre-primaria)` | C82 | texto do selo: 9,72:1 (escuro) / 6,41:1 (claro) `[V]`. |
| `--ses-alvo` | `48px` | C83/C84 | registro da altura mínima dos botões do bloco (o `min-height: 48px` vem de `.ms-btn--48`; o token documenta a intenção). |
| `--ses-esqueleto-linha` | `134px` (360) · `107px` (≥ 768, via `--ses-esqueleto-linha-1280`) | C86 | altura de cada linha do esqueleto — calibrada para `altura(A) ≈ altura(B com 1 outro)` `[V]` salto = 1 px nos 2 viewports (as notas TX-03/TX-03c, em `.ses-notas`, aparecem em A e em B, então o esqueleto só reserva lista + botão). |
| `--ses-confirmar-fundo` | `var(--cor-superficie-2)` | C85 | superfície do grupo SS-02 (o `.ms-confirmar` do DS já usa `--cor-superficie-2`; o token fixa o contrato do bloco). |
| `--ses-confirmar-borda` | `var(--cor-linha-forte)` | C85 | borda 1 px do grupo SS-02 (≥ 3:1). |

> Observação: `--ses-esqueleto-linha-1280` é um 9º nome de valor (auxiliar, só para o `@media`). Contando o par como um token com dois valores, são **8 tokens novos** (o card conta 8). Se a contagem for por declaração no `:root`, são 9 — declarado em `05-decisoes-e-divergencias.md` (D-SES2-09).

## 2 · Reuso (sem token novo)

`.conta-sec` · `.conta-sec__titulo` · `.ap-p` · `.ap-note` · `.ap-note b` · `.ms-selo` · `.ms-sr` · `.ms-btn` · `.ms-btn--secundario` · `.ms-btn--48` · `.ms-btn--bloco` · `.ms-btn:disabled/[aria-disabled="true"]` (visual tracejado do DS) · `.ms-confirmar` · `.ms-confirmar__acoes` · `.ms-alerta` · `.ms-alerta--auth` · `.ms-alerta--status` · `.ms-alerta--aviso` · `.ms-alerta__titulo|__texto|__acao` · `.ms-esqueleto` · `.ms-esqueleto--titulo|--texto|--texto-2` · `.ms-icone` · `:focus-visible` global (anel 2 px `--cor-foco`, offset 2) · `AuthShell largo` (`.ms-auth__cartao--largo`, `--largura-conta-cartao: 600px`).

## 3 · Pares de contraste (tokens, 2 temas) `[V]`

| Par | Escuro | Claro | Mín | OK |
|---|---|---|---|---|
| Rótulo da linha (--cor-texto) × cartão (--cor-superficie-1 · 1280) | 14,41 | 16,15 | 4,5 | ok |
| Rótulo da linha × página (--cor-fundo · 360) | 15,63 | 13,78 | 4,5 | ok |
| Metadados (--cor-texto-2) × cartão | 8,85 | 9,77 | 4,5 | ok |
| Metadados × página (360) | 9,60 | 8,34 | 4,5 | ok |
| Nota da linha / TX-03 (--cor-texto-3) × cartão | 6,02 | 6,61 | 4,5 | ok |
| Nota da linha / TX-03 × página (360) | 6,53 | 5,64 | 4,5 | ok |
| Selo «Este aparelho»: texto (--ses-selo-texto) × fundo (--ses-selo-fundo) | 9,72 | 6,41 | 4,5 | ok |
| Selo: borda (--ses-selo-borda) × cartão | 9,32 | 5,99 | 3 | ok |
| Selo: borda × página (360) | 10,10 | 5,11 | 3 | ok |
| Selo: fundo (--ses-selo-fundo) × cartão | 9,32 | 5,99 | 3 | ok |
| Selo: fundo × página (360) | 10,10 | 5,11 | 3 | ok |
| Divisória (--ses-divisoria) × cartão | 3,57 | 3,84 | 3 | ok |
| Divisória × página (360) | 3,88 | 3,27 | 3 | ok |
| Botão secundário: texto (--cor-texto) × cartão | 14,41 | 16,15 | 4,5 | ok |
| Botão secundário: borda (--cor-borda-campo) × cartão | 4,24 | 5,13 | 3 | ok |
| Botão secundário: borda × página (360) | 4,60 | 4,38 | 3 | ok |
| Botão secundário hover: fundo (--cor-superficie-2) × cartão (texto --cor-texto) | 14,41 | 16,15 | 4,5 | ok |
| Botão desabilitado «Saindo…»: texto (--cor-texto-desabilitado) × --cor-superficie-2 | 4,07 | 3,35 | 3 | ok |
| Botão desabilitado: borda (--cor-linha-forte) × --cor-superficie-2 | 3,23 | 4,07 | 3 | ok |
| SS-02: texto (--cor-texto) × --ses-confirmar-fundo | 13,01 | 17,14 | 4,5 | ok |
| SS-02: corpo (--cor-texto-2) × --ses-confirmar-fundo | 7,99 | 10,37 | 4,5 | ok |
| SS-02: nota (--cor-texto-3) × --ses-confirmar-fundo | 5,44 | 7,02 | 4,5 | ok |
| SS-02: borda (--ses-confirmar-borda) × cartão | 3,57 | 3,84 | 3 | ok |
| SS-02: fundo (--cor-superficie-2) × cartão (--cor-superficie-1) | 1,11 | 1,06 | 1 | ok |
| Alerta de erro: título (--cor-erro) × --cor-erro-fundo | 8,45 | 6,22 | 4,5 | ok |
| Alerta de erro: texto (--cor-texto) × --cor-erro-fundo | 14,03 | 14,45 | 4,5 | ok |
| Alerta de erro: borda (--cor-erro-borda) × cartão | 3,25 | 4,45 | 3 | ok |
| 429 aviso: texto (--cor-texto) × --cor-aviso-fundo | 12,65 | 15,47 | 4,5 | ok |
| 429 aviso: ícone (--cor-aviso) × --cor-aviso-fundo | 9,61 | 6,10 | 3 | ok |
| 429 aviso: borda (--cor-aviso-borda) × cartão | 3,67 | 3,56 | 3 | ok |
| Anel de foco (--cor-foco) × cartão | 11,05 | 6,12 | 3 | ok |
| Anel de foco × página (360) | 11,99 | 5,22 | 3 | ok |
| Anel de foco × --ses-confirmar-fundo | 9,98 | 6,49 | 3 | ok |

> Gerado a partir de `03-dossiers\prints\medicoes.json` → `pares[]` (33 pares; `pares_falhas: 0`). O par `SS-02: fundo × cartão` tem mínimo 1 (é só registro da diferença de superfície; a separação vem da borda `--ses-confirmar-borda` × cartão = 3,57 / 3,84).

## 4 · Decisão de cor do selo (por que pílula cheia)

- Primeira tentativa: fundo `--cor-primaria-suave` + texto/borda `--cor-primaria`. Reprova no critério de SES1 (`04` §6: «selo ≥ 3:1 na borda/**fundo** contra a linha»): o fundo âmbar suave contra o cartão dá **1,34:1** (escuro) e **1,12:1** (claro) `[V]` — o selo viraria só texto com borda fina.
- Solução [D]: pílula **cheia** `--cor-primaria` com texto `--cor-texto-sobre-primaria` (o mesmo par do `.ms-selo--atencao` do DS: «Vez» no combate). Resultado: texto 9,72/6,41; fundo contra a linha 9,32/5,99 (cartão) e 10,10/5,11 (página) `[V]`.
- Continua sendo **forma + texto**: ponto de 6 px + palavra «Este aparelho»; o âmbar é reforço. A linha atual **não** ganha fundo diferente (a marca não é cor de fundo de linha).

## 5 · O que NÃO foi mudado

- `ds.css`, `app.css`, `auth.css` — somente leitura (o `css\sessoes-ui.css` do pacote é uma cópia concatenada para as amostras; não vai para `app\web`).
- Nenhum token existente foi redefinido; nenhum `--cor-*` novo, nenhuma sombra/raio/duração novos.
- `scroll-margin-top`, `--largura-conta-cartao`, `--alvo-min` seguem os do DS.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\css\extensoes-sessoes.css` → delta entregável (tokens + C79–C88)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\prints\medicoes.json` → `pares[]` (números brutos)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\ds.css` → tokens base («Vela e tinta»)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md` → medições por tela
