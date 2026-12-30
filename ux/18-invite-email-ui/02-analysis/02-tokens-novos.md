# 02 · Tokens — 1 token novo, 110 herdados e os blocos do DS que entraram

- **Card:** G2 · **Data:** 2026-12-30 · **Fonte:** `css\invite-email-ui.css` = `ux\14-auth-ui\css\auth-ui.css` (110 tokens no `:root`, 49 sobrescritas no claro) + `css\extensoes-convite.css` (1 token, zero hex).
- **Convenção:** `[V]` medido (`medicoes.json`, seção 3 de `04-contraste-alvos-medicoes.md`).

## 1 · Token novo (1)

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--largura-convite-cartao` | `560px` | `560px` | Largura máxima do cartão das telas públicas do convite (IV-03 prévia, IV-04 aceite, IV-05 sessão, IV-06 não vale mais) em `@container (min-width:720px)` sobre `.ms-auth`. Não tem sobrescrita no claro. No 360 o cartão é fluido (`100%` − padding 16). |

**Por que 560 px:** o G1 (§04) pede «cartão centrado com largura de leitura ~640–720 px» para as telas públicas; o auth v2 usa 440 px (`--largura-auth-cartao`) e a conta, 600 (`--largura-conta-cartao`). 560 px é o ponto em que: (a) o `h1` «Você foi convidado para «Crônicas do Vale»» fica em **uma linha** em 1280; (b) os **dois botões de 48 px** cabem lado a lado sem quebra (`[Aceitar convite]` + `[Já tenho conta — entrar]`); (c) IV-03/05/06 **cabem em 720 px de altura sem rolagem** `[V]`. Sem o cartão mais largo, IV-05(a/b) ficava em 766/786 px e IV-03 em 749 px.

## 2 · Blocos do DS que entraram no pacote (sem mudança de valor)

O `auth-ui.css` (U2) trazia C1, C2, C17, C18, C23 e C24–C32. O convite precisa de **seis blocos que já existiam no DS** e foram copiados literalmente (marcados `[DS, copiado]` em `extensoes-convite.css`):

| Bloco | Classes | Origem |
|---|---|---|
| C1 · botão destrutivo | `.ms-btn--destrutivo` (+ hover/pressionado) | `ux\16 …extensoes-ds.css` (literal do DS) |
| C3 · seleção | `.ms-selecao` (+ chevron `data:`; a variante clara usa `%2375664c` = `--cor-borda-campo` do claro) | `ux\16 …extensoes-ds.css` |
| C5 · sub-abas | `.ms-subabas`, `.ms-subaba` | `ux\05 design-system` |
| C7 · cartão | `.ms-cartao`, `.ms-cartao__titulo` | `ux\05` / `ux\16` |
| C13 · selo | `.ms-selo` + `--neutro/--sucesso/--erro/--aviso/--info/--pendente/--cache` | `ux\05 design-system` |
| C16 · vazio | `.ms-vazio*` (+ `--compacto`) | `ux\05` |
| C17 · lista de esqueleto | `.ms-esqueleto-lista*` | `ux\05` |

> O `--info` e o `--cache` do C13 já existiam no DS; por isso **nenhum selo de status precisou de classe nova** (`[D]` §2 do `06`).

## 3 · Tokens reusados sem mudança (por família)

- **Superfícies:** `--cor-fundo`, `--cor-superficie-1/2/3`, `--cor-linha`, `--cor-linha-forte`, `--cor-borda-campo`.
- **Texto:** `--cor-texto`, `-2`, `-3`, `-desabilitado`, `--cor-texto-sobre-primaria`, `--cor-texto-sobre-destrutivo`.
- **Ação/marca:** `--cor-primaria`, `-hover`, `-pressionada`, `--cor-primaria-suave`, `--cor-destrutivo`, `-hover`, `-pressionada`, `-borda`, `--cor-foco`.
- **Semântica:** `--cor-sucesso*`, `--cor-aviso*`, `--cor-erro*`, `--cor-info*` (fundo/borda/texto).
- **Google (C25):** `--cor-google-*` (Marca — não muda).
- **Medidas:** `--alvo-min` 44, `--alvo-campo` 48, `--altura-cabecalho` 56, `--largura-coluna` 880, `--largura-auth-cartao` 440, `--raio-*`, `--esp-1…10`, `--sombra-1/2/3`, `--t-*`, `--fonte-*`, `--dur-*`, `--ease-*`, `--z-*`.

## 4 · Onde o token novo é usado (`[V]`)

| Tela | Efeito de `--largura-convite-cartao: 560px` (≥ 720) |
|---|---|
| IV-03 prévia | cartão 560 px; `h1` em 1 linha; ações em linha; altura 720 (cabe) |
| IV-04 aceite | cartão 560 px; campos mais largos; **continua rolando** (862 px) — é o AV-09 com 3 campos |
| IV-05 (a/b/c) | cartão 560 px; aviso de sessão em 1–2 linhas; ações em linha; altura 720 (cabe) |
| IV-06 (deslogado/logado/incompleto) | cartão 560 px; altura 720 (cabe) |

## 5 · Nada de cor nova

- Os 4 status + legado usam os 5 pares semânticos que já existiam (`--sucesso`, `--erro`, `--aviso`, `--info`, `--pendente`/`--neutro`).
- O destaque «Peça a quem te convidou…» usa `--cor-primaria-suave` + `--cor-primaria` (o mesmo par do selo/foco do DS).
- O `[Revogar]` usa `--cor-destrutivo-borda` (já existia) como texto e borda; o hover usa `--cor-erro-fundo` (já existia).
- O aviso «o e-mail não saiu» usa `--cor-aviso` (já existia).

## 6 · `[D]` Ajustes de UI sobre tokens do auth (sem criar token)

1. **`.ms-selecao` no claro:** o chevron `data:` do `ux\16` usava `%23c4b79e` (texto-2 do escuro). Aqui o claro tem a sua própria regra com `%2375664c` (`--cor-borda-campo` do claro). Só decoração; o campo já tem texto.
2. **`.ms-campo__entrada:disabled`** mantém `--cor-superficie-2` (comportamento do `ux\16`) — no estado «enviando» os campos ficam travados com contraste legível e a borda tracejada.
3. **Anel de foco congelado** (`.ms-btn.is-foco`) existe **só** para os quadros estáticos do catálogo; em produção vale `:focus-visible` (`outline: 2px solid var(--cor-foco); outline-offset: 2px`, que já está no base do `auth-ui.css`).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\css\extensoes-convite.css
 -> blocos copiados, token novo e variantes (fonte da verdade)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\css\auth-ui.css
 -> base concatenada (110 tokens + 49 sobrescritas no claro + C24–C32)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\02-tokens-novos.md
 -> tokens do auth v2 (U2) referenciados aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\04-contraste-alvos-medicoes.md
 -> medição dos pares de token (texto e UI) nos dois temas
