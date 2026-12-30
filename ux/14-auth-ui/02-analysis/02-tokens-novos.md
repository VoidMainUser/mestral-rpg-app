# 02 · Tokens novos do auth (só o que faltava)

- **Card:** U2 · **Data:** 2026-12-30 · **Fonte:** `css\auth-ui.css` (bloco `:root` + bloco `[data-tema="claro"]`)
- **Regra:** os **100 tokens** do DS (`ux\05-design-system`) foram copiados **literalmente** e continuam iguais. Nada da paleta foi reinventado: **10 tokens novos** no escuro (4 do símbolo G não mudam no claro), **5 com sobrescrita** no claro. Mesmos nomes em pt-BR, mesmo prefixo (`--cor-*`), mesma ordem de blocos.

## 1 · Tokens novos

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--largura-auth-cartao` | `440px` | `440px` | C24 · largura máxima do cartão em ≥ 720 px (U1: coluna de ~400–440 px) |
| `--cor-google-fundo` | `#131314` | `#ffffff` | C25 · fundo do botão (diretriz Google Identity, variante *outlined*) |
| `--cor-google-fundo-hover` | `#1f1f20` | `#f8f9fa` | C25 · hover |
| `--cor-google-fundo-press` | `#2a2a2b` | `#eef0f1` | C25 · pressionado |
| `--cor-google-borda` | `#8e918f` | `#747775` | C25 · borda 1 px (limite do componente: ≥ 3:1 contra o cartão) |
| `--cor-google-texto` | `#e3e3e3` | `#1f1e1e` | C25 · rótulo |
| `--cor-google-azul` | `#4285f4` | `#4285f4` | C25 · G (4 cores oficiais; **não mudam** com o tema) |
| `--cor-google-verde` | `#34a853` | `#34a853` | C25 · G |
| `--cor-google-amarelo` | `#fbbc05` | `#fbbc05` | C25 · G |
| `--cor-google-vermelho` | `#ea4335` | `#ea4335` | C25 · G |

**Por que exatamente estes:**
- `--largura-auth-cartao`: o U1 deixou a medida em aberto («~400–440 px, decisão do U2»). Fica um token, não um número solto.
- `--cor-google-*`: a diretriz do Google **fixa** a superfície do botão (fundo, borda, texto) e as 4 cores do logotipo. Não é a paleta do produto — é a marca do provedor. Sem esses tokens, o botão viraria «mais uma cor de ação» (o que o DS proíbe: uma única cor de ação, o âmbar).
- Nada mais faltou: superfícies, texto, erro/aviso/info/sucesso, foco, alvos (44/48), raios, sombras, tipografia, kicker e movimento são os do DS.

## 2 · Sobrescrita no tema claro

```css
html[data-tema="claro"], [data-tema="claro"]{
  /* ... 44 tokens do DS (idênticos) ... */
  --cor-google-fundo: #ffffff;
  --cor-google-fundo-hover: #f8f9fa;
  --cor-google-fundo-press: #eef0f1;
  --cor-google-borda: #747775;
  --cor-google-texto: #1f1e1e;
}
```
`--largura-auth-cartao` e as 4 cores do G não têm sobrescrita (não mudam com o tema).

## 3 · Por que o botão Google **não** usa `--cor-primaria`

| | Escuro | Claro |
|---|---|---|
| superfície do botão | `#131314` / borda `#8e918f` / texto `#e3e3e3` | `#ffffff` / borda `#747775` / texto `#1f1e1e` |
| rótulo (contraste `[V]`) | 14,47:1 | 16,63:1 |
| borda × cartão (`[V]`) | 5,50:1 | 4,16:1 |

Se o botão fosse âmbar:
1. violaria a diretriz do Google (o botão não pode ser recolorido);
2. criaria **duas** ações na mesma cor num só cartão (Google e [Entrar]), contra a regra «uma ação primária por tela» (DS §6.2 / AX-01);
3. no tema claro, o âmbar como superfície de botão só funciona com texto claro (`#fffdf7` sobre `#82540a` = 6,41:1) e brigaria com o submit.

Com a superfície de marca, o âmbar continua exclusivo do submit e dos links. Nos dois temas o botão Google tem a mesma leitura (superfície própria + borda + G colorido).

## 4 · Tokens do DS que o auth passou a usar (nenhum novo)

| Uso no auth | Token(s) |
|---|---|
| Fundo da tela (360) | `--cor-fundo` |
| Cartão (≥ 720) | `--cor-superficie-1` · `--cor-linha` · `--raio-lg` · `--sombra-2` |
| Campo | `--cor-superficie-2` · `--cor-borda-campo` · `--alvo-campo` (48) · `--raio-md` |
| Erro de campo | `--cor-erro` (texto e borda) |
| Alerta / banner | `--cor-erro*` · `--cor-aviso*` · `--cor-sucesso*` · `--cor-info*` |
| Ação primária | `--cor-primaria` · `--cor-primaria-hover` · `--cor-primaria-pressionada` · `--cor-texto-sobre-primaria` |
| Foco | `--cor-foco` (anel 2 px, offset 2) |
| Desabilitado | `--cor-superficie-2` · `--cor-linha-forte` · `--cor-texto-desabilitado` |
| Marca / splash | `--cor-primaria` (símbolo) · `--cor-texto` (wordmark) · `--splash-simbolo` · `--splash-duracao` · `--z-splash` |
| Medidas | `--alvo-min` (44) · `--altura-cabecalho` (56) · `--esp-1…--esp-10` · `--t-xs…--t-3xl` · `--fonte-titulo` / `--fonte-ui` / `--fonte-dado` |
| Movimento | `--dur-rapida` · `--dur-media` · `--dur-lenta` · `--ease-padrao` · `--ease-saida` |

## 5 · Contraste dos tokens novos (`[V]`)

| Par | Escuro | Claro | Limite |
|---|---|---|---|
| `--cor-google-texto` / `--cor-google-fundo` | 14,47:1 | 16,63:1 | 4,5:1 |
| `--cor-google-texto` / `--cor-google-fundo-hover` | 12,83:1 | 15,78:1 | 4,5:1 |
| `--cor-google-borda` / `--cor-superficie-1` | 5,50:1 | 4,16:1 | 3:1 (UI) |
| `--cor-google-borda` / `--cor-fundo` | 5,97:1 | 3,55:1 | 3:1 (UI) |
| `--cor-google-fundo` / `--cor-superficie-1` | 1,06:1 | 1,09:1 | isento — o limite do componente é a **borda** (≥ 3:1); o preenchimento é o da marca |

**Nota:** o G (4 cores) é logotipo → isento de AA (WCAG 1.4.3). A diretriz do Google não permite alterar as cores do logotipo para «melhorar» contraste.

## 6 · Contagem

- Escuro: **100** tokens do DS + **10** novos = **110** no `:root`.
- Claro: **44** sobrescritas do DS + **5** novas = **49** no bloco `[data-tema="claro"]`.
- Conformidade com o DS: nenhum hex fora dos blocos de token; nenhum componente duplicado; mesma convenção de nomes.
