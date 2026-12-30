# 01 · Componentes novos do auth (C24…C32)

- **Card:** U2 · **Data:** 2026-12-30 · **Fonte:** `css\auth-ui.css` (classes) · `index.html` §2 (palco de estados vivo nos 2 temas)
- **Reuso:** C1 (botão), C2 (campo), C17 (esqueleto), C18 (alerta/banner) e C23 (marca/splash) do `ux\05-design-system` foram **copiados literalmente**; os C24…C32 só compõem e adicionam o que faltava. Nenhum hex novo fora dos tokens.
- **Convenção:** `[D]` = decisão de design do U2; `[V]` = medido (número em `04-contraste-alvos.md`); `[NV]` = não verificado.

## Índice

| ID | Componente | Classe raiz | Base | Telas |
|---|---|---|---|---|
| C24 | Tela + cartão de auth | `.ms-auth` | novo | todas |
| C25 | Botão «Continuar com o Google» | `.ms-btn-google` | novo | AV-01, AV-02, AV-09 |
| C26 | Campo de senha com mostrar/ocultar | `.ms-campo.ms-campo-senha` | deriva C2 | AV-01, AV-02, AV-07, AV-08, AV-09, AV-10 |
| C27 | Lista de requisitos de senha | `.ms-req-senha` | novo | AV-02, AV-07, AV-08, AV-09, AV-10 |
| C28 | Alerta inline de erro | `.ms-alerta.ms-alerta--auth` | contrato sobre C18 | AV-01, AV-02, AV-04, AV-07, AV-09, AV-10 |
| C29 | Banner de status (motivo/sucesso/aviso) | `.ms-alerta--status` | contrato sobre C18 | AV-01, AV-03, AV-05, offline |
| C30 | Botão-link | `.ms-btn-link` | deriva C1 terciário | todas |
| C31 | Estado «enviando» | `.is-carregando` + `.ms-girando` | contrato sobre C1/C17 | AV-01, AV-02, AV-04, AV-07 (+ esqueleto em AV-06/AV-07) |
| C32 | Divisor «ou» | `.ms-auth-divisor` | novo | AV-01, AV-02, AV-09 |

---

## C24 · Tela + cartão de auth

**Classes:** `.ms-auth` · `.ms-auth-topo` (+ `__marca`, `__simbolo`, `__nome`, `__tema`) · `.ms-auth__principal` · `.ms-auth__cartao` · `.ms-auth__marca` (+ `-simbolo`, `-nome`) · `.ms-auth__kicker` · `.ms-auth__titulo` · `.ms-auth__apoio` · `.ms-auth__cabeca` · `.ms-auth__rodape`

**Anatomia**

```
div.ms-auth                      ← tela (container-type: inline-size)
├─ header.ms-auth-topo           ← 56 px (--altura-cabecalho), borda inferior --cor-linha
│  ├─ a.ms-auth-topo__marca      ← #i-dado 24 + «Mestral» 17 px serif   (visível < 720)
│  └─ button.ms-auth-topo__tema  ← 44×44, ícone #i-sol / #i-lua         (sempre)
├─ main.ms-auth__principal
│  ├─ div.ms-auth__cartao        ← coluna única, --largura-auth-cartao (440)
│  │  ├─ span.ms-auth__marca     ← #i-dado 32 + «Mestral» 20 px serif   (visível ≥ 720)
│  │  ├─ div.ms-auth__cabeca     ← kicker + h1 + apoio
│  │  ├─ (C29 motivo) · (C28 erro) · (C25 Google) · (C32 divisor) · form · (C30 links)
│  └─ p.ms-auth__rodape          ← [Licença e créditos] (C30 --sm), centrado
```

**Regras**

- `[D]` **< 720 px:** tela plana sobre `--cor-fundo`; a marca vive no cabeçalho. **≥ 720 px:** cartão `--cor-superficie-1` + `--cor-linha` + `--raio-lg` + `--sombra-2`, `padding: --esp-5`, e a marca desce para o topo do cartão; o cabeçalho fica só com o tema. `[V]` 1280: cartão 440 px de largura, 527 px de altura em AV-01 padrão.
- A troca de moldura é `@container (min-width: 720px)` sobre `.ms-auth` — **não** `@media` (num quadro de mockup a janela é maior que o quadro).
- `[D]` O cartão **não** é centralizado verticalmente: o topo fica estável entre telas (o olho não reencontra o título a cada rota).
- Foco ao abrir: `h1[tabindex="-1"]` recebe `focus({preventScroll:true})`; `.ms-auth__titulo:focus-visible{outline:none}` (o `h1` é destino de foco, não controle — o anel de 2 px fica para todos os controles). **Nenhum `autofocus` em campo.**
- `aria`: `<html lang="pt-BR">`; `title` da rota como em U1 §1–10; marca = `a[aria-label="Mestral — início"]` com o nome visível; tema = `button[aria-label="Tema: claro"|"Tema: escuro"]`.
- **Não fazer:** marca 2× (cabeçalho + cartão); gradiente/sombra colorida; `background-image`; duas colunas; menu suspenso; `? Ajuda` nas telas públicas.

**Tokens:** `--largura-auth-cartao` (novo) · `--cor-fundo` · `--cor-superficie-1` · `--cor-linha` · `--raio-lg` · `--sombra-2` · `--altura-cabecalho` · `--t-xs/--t-2xl/--t-3xl` · `--fonte-titulo` · `--esp-*`.

---

## C25 · Botão «Continuar com o Google»

**Classes:** `.ms-btn-google` · `.ms-btn-google__g` (+ `.g-azul`, `.g-verde`, `.g-amarelo`, `.g-vermelho`)

**Anatomia**

```
button.ms-btn-google            ← 100% × 48, raio 4 px, fundo/borda/texto de marca
├─ svg.ms-btn-google__g         ← 20×20, 4 <path> inline, aria-hidden
└─ «Continuar com o Google»     ← nome acessível = texto visível
```

**Diretriz de marca (Google Identity — variante «outlined»)**

| | Escuro | Claro |
|---|---|---|
| fundo | `--cor-google-fundo` `#131314` | `#ffffff` |
| borda 1 px | `--cor-google-borda` `#8e918f` | `#747775` |
| texto | `--cor-google-texto` `#e3e3e3` | `#1f1e1e` |
| hover | `--cor-google-fundo-hover` `#1f1f20` | `#f8f9fa` |
| pressionado | `--cor-google-fundo-press` `#2a2a2b` | `#eef0f1` |
| G | 4 cores oficiais (`#4285F4`, `#34A853`, `#FBBC05`, `#EA4335`) — **não mudam** com o tema | idem |

- `[D]` **Raio 4 px (`--raio-xs`)**, como no asset oficial — única exceção de raio do pacote (o DS usa `--raio-md` 10 px). Sem sombra, sem gradiente, sem alterar a proporção do G, sem texto extra.
- `[D]` **O G é SVG inline, não `<use>`**: seletor CSS não entra na shadow tree do `<use>` e as 4 cores são obrigatórias. Continua zero rede (nenhuma chamada a `accounts.google.com`).
- Altura **48** (`--alvo-campo`): a diretriz exige ≥ 40; o DS exige 48 para ação. Largura 100% do cartão.
- `[D]` O botão **não** usa o âmbar (cor de ação do produto) — a superfície é fixada pela marca; assim ele não compete no canal da ação e o âmbar continua único.
- Fonte: `--fonte-ui` com `--peso-medio` (500) — a diretriz pede Roboto Medium; Roboto não é embutida (offline), e no Android `system-ui` **é** Roboto.
- **Estados:** hover · pressionado (`translateY(1px)`) · foco (`--cor-foco`, 2 px, offset 2) · carregando (`.is-carregando` + `aria-busy="true"` + `disabled` + «Abrindo o Google…» — U1 §1) · desabilitado (padrão do DS: `--cor-superficie-2` tracejado + texto desabilitado + G a 45 %).
- **aria/teclado:** `type="button"`; nome = texto; 1º alvo de Tab em AV-01 (AX-16); Enter/Espaço acionam; **sem popup** (redirect de topo, AX-17). Offline: «Continuar com o Google precisa de conexão.» em `role="status"` ao lado do botão, sem navegar (AX-21).
- **Contraste `[V]`:** rótulo 14,47:1 (escuro) / 16,63:1 (claro); borda contra o cartão 5,50:1 / 4,16:1 e contra o fundo (360) 5,97:1 / 3,55:1 (≥ 3:1). O logotipo é isento de AA (WCAG 1.4.3).
- **Não fazer:** trocar o rótulo por tela («Entrar com Google», «Login social» — U1 §0); pôr o G como imagem externa; usar o botão no `/primeiro-acesso` (corte do U1 §7).

---

## C26 · Campo de senha com mostrar/ocultar

**Classes:** `.ms-campo.ms-campo-senha` · `.ms-campo-senha__alternar` (deriva C2)

**Anatomia**

```
div.ms-campo.ms-campo-senha
├─ label.ms-campo__rotulo            ← «Senha» / «Nova senha» / «Senha atual»
├─ div.ms-campo__controle
│  ├─ input.ms-campo__entrada        ← type=password, padding-right 84 px
│  └─ button.ms-campo-senha__alternar ← TEXTO «Mostrar»/«Ocultar», 44×44, dentro do campo
├─ (C27) div.ms-auth__req            ← aria-describedby
└─ (erro) p.ms-campo__erro
```

**Regras**

- `[D]` **Botão de texto, não ícone de olho:** «Mostrar»/«Ocultar» (13 px/600, `--cor-texto-2`; pressionado `--cor-primaria`), `min-width/height: 44` (`--alvo-min`), `right: 2px`, centrado verticalmente no campo de 48.
- `aria`: `aria-label="Mostrar senha"` ↔ `"Ocultar senha"` · `aria-pressed="false"` ↔ `"true"` · `aria-controls="<id do input>"`. O nome acessível contém o texto visível (SC 2.5.3).
- Teclado: Tab campo → botão (DOM = visual); Enter/Espaço alternam `type` `password↔text` + rótulo + `aria-pressed`; `type="button"` **nunca** submete. Foco visível do botão (2 px, offset 2) cabe dentro do campo.
- `[D]` Presente em **todo** campo de senha (login, cadastro, redefinir, trocar, aceite, setup) — U1 §5. Sem campo de confirmação; sem medidor de força.
- Desabilitado durante o envio (C31): botão e input `disabled`; o rótulo continua visível.
- `[V]` Alvo 44×44; contraste do rótulo 7,99:1 / 10,37:1 sobre o campo.

---

## C27 · Lista de requisitos de senha

**Classes:** `.ms-req-senha` · `.ms-req-senha__item` (+ `.is-ok`) · `.ms-req-senha__icone` · `.ms-req-senha__nota` · `.ms-auth__req` (agrupador = alvo do `aria-describedby`)

**Anatomia**

```
div.ms-auth__req[id=ajuda-senha]
├─ ul.ms-req-senha[aria-label="Requisitos da senha"]
│  └─ li.ms-req-senha__item[.is-ok]
│     ├─ svg.ms-req-senha__icone   ← #i-circulo (pendente) / #i-check (cumprido)
│     └─ span «Pelo menos 10 caracteres.»
└─ p.ms-req-senha__nota «Pode ser uma frase.»
```

**Regras**

- `[D]` U1 §5 / AX-22: **uma** regra (10 caracteres), sem símbolo/número/maiúscula, **sem medidor de força**. O componente reproduz a frase do U1 em duas partes; a string completa «Pelo menos 10 caracteres. Pode ser uma frase.» continua no DOM (item + nota).
- Estado: pendente = círculo vazio (`#i-circulo`, `--cor-texto-3`) + texto `--cor-texto-2`; cumprido = `#i-check` (`--cor-sucesso`) + texto `--cor-texto`. **A forma muda**, não só a cor. A transição é anunciada uma vez em `role="status"` («Pelo menos 10 caracteres — ok»), nunca a cada tecla.
- Em ≥ 720 px a nota fica na mesma linha do item (economia vertical); em 360, em duas linhas.
- `aria`: o bloco inteiro é o `aria-describedby` do campo de senha; `ul[aria-label]` dá contexto ao leitor de tela.
- `[V]` `#i-check` sobre cartão 10,13:1 (escuro) / 5,98:1 (claro) e círculo pendente 6,02:1 / 6,61:1 — ≥ 3:1 para gráfico.
- **Não fazer:** segundo item, «1 letra maiúscula», barra de força, ✓ verde sem texto.

---

## C28 · Alerta inline de erro

**Classes:** `.ms-alerta.ms-alerta--auth` (+ `--aviso`, `--info`) · `.ms-alerta__icone` · `.ms-alerta__corpo` · `.ms-alerta__titulo` · `.ms-alerta__texto` (ou `--unico`) · `.ms-alerta__acao`

**Anatomia**

```
div.ms-alerta.ms-alerta--auth[role=alert][tabindex=-1][aria-atomic=true]
├─ svg.ms-alerta__icone        ← #i-alerta (20 px, aria-hidden)
└─ div.ms-alerta__corpo
   ├─ p.ms-alerta__titulo      ← 1 linha: «Não foi possível entrar»
   ├─ p.ms-alerta__texto       ← o que fazer (t-sm)
   └─ div.ms-alerta__acao      ← opcional: [Reenviar link de ativação] (44)
```

**Regras**

- `[D]` **1 `role="alert"` por erro de ação**, com `tabindex="-1"` → **recebe o foco** depois do erro (AX-04). Fica no topo do `<form>`, abaixo do `h1` (e do motivo, se houver).
- Mensagens de uma frase (429, erro do Google, rede) usam só `p.ms-alerta__texto.ms-alerta__texto--unico` (15 px), sem título inventado.
- Variantes: erro (padrão) · `--aviso` (403 conta não ativada) · `--info` (informativo).
- O resto do formulário fica **intacto** (e-mail preservado; senha pode ser re-selecionada). Nunca mostra código HTTP, `snake_case`, rota ou stack (AX-08).
- Erro de **campo** não usa este bloco: usa `.ms-campo__erro` (C2) + `aria-invalid` + foco no primeiro campo inválido.
- `[V]` Contraste: título `--cor-erro` sobre `--cor-erro-fundo` 8,45:1 / 6,22:1; texto `--cor-texto` sobre `--cor-erro-fundo` 14,03:1 / 14,45:1; variante aviso 9,61:1 / 6,10:1.

---

## C29 · Banner de status (motivo / sucesso / aviso / cooldown)

**Classes:** `.ms-alerta--info` · `--sucesso` · `--aviso` + `.ms-alerta--status` (+ `.ms-alerta--compacto`)

**Regras**

- `[D]` `role="status"` (`aria-live="polite"`), **sem `tabindex`** — nunca recebe foco (AX-04/AX-09). `aria-atomic="true"`.
- Usos: mensagem de `?motivo=…` logo abaixo do `h1` (AV-01: `sessao` · `senha` · `saiu` · `configurada` · `confirmado`), «Link enviado de novo. Confira sua caixa de entrada.» (AV-03), «Se a conta existir, o link foi enviado de novo.» (AV-05), offline («Entrar precisa de conexão…»).
- `--compacto`: 1 linha, padding 8/12, ícone 18 — para textos curtos.
- Cooldown «Reenviar em {N} s»: `role="status"` junto do botão desabilitado; anuncia o início e o «pode pedir de novo», **não** cada segundo (AX-09).
- `[V]` Contraste: info 10,21:1 / 6,25:1 · sucesso 8,95:1 / 5,61:1 · texto sobre cada fundo ≥ 12,65:1.

---

## C30 · Botão-link

**Classes:** `.ms-btn-link` (+ `--sm`, `--forte`, `--desabilitado`) — deriva o C1 terciário

**Regras**

- `[D]` `min-height: 44` (`--alvo-min`) + `padding: 0 4px`; sublinhado **permanente** (`text-underline-offset: 3px`); `--cor-primaria`; hover `--cor-primaria-hover`; pressionado `--cor-primaria-pressionada`.
- Serve para «Esqueci minha senha», «Criar conta», «Voltar a entrar», «Trocar e-mail», «Usei outro e-mail», «Já tenho conta — entrar», «Voltar ao convite», «Ir para Esqueci minha senha» e o rodapé «Licença e créditos» (`--sm`).
- `<a>` para navegação, `<button>` para ação — nunca `div` com `onclick`.
- Em 360 os links de `.ms-auth__links` empilham (44 cada); em ≥ 720 ficam numa linha (`gap: 16`), **mesma ordem**.
- `[V]` Contraste: 10,10:1 / 5,11:1 sobre o fundo; 9,32:1 / 5,99:1 sobre o cartão.

---

## C31 · Estado «enviando»

**Classes:** `.is-carregando` + `.ms-girando` (+ `aria-busy="true"` + `disabled`) · `.ms-auth__esqueleto`

**Regras**

- `[D]` Um envio por vez: o botão do formulário vira `.is-carregando` + `aria-busy="true"` + `disabled` e troca o rótulo pelo **texto de progresso** com o giro decorativo (`aria-hidden`) ao lado: «Entrando…» · «Criando conta…» · «Enviando…» · «Salvando…» · «Reenviando…». O rótulo de repouso fica no DOM em `.ms-sr` (nome acessível estável).
- `[D]` Enquanto o envio corre: **campos `disabled`**, botão Google `disabled` (não «carregando» — só o botão do Google usa «Abrindo o Google…»), links de saída continuam visíveis.
- Carregando inicial (status/me): `.ms-auth__esqueleto` = título + campos + botão em `--cor-superficie-3` pulsando (1,4 s), contêiner `role="status"` + `aria-label="Carregando"` + `.ms-sr` «Carregando…», `aria-busy="true"`.
- `[D]` Com `disabled` vale o padrão do DS (superfície tracejada + `--cor-texto-desabilitado`, isento de AA como controle inativo) — o estado é dito pelo **texto + giro**, não pela cor. `prefers-reduced-motion` para o giro (anel estático).
- Regras de produto: nenhum spinner infinito (rede/5xx vira erro em ≤ 10 s com saída — AX-14); `429` deixa o botão desabilitado até `N` zerar; o botão volta ao normal ao terminar a espera.

---

## C32 · Divisor «ou»

**Classes:** `.ms-auth-divisor` (as linhas são `::before`/`::after`)

**Regras**

- `[D]` Texto centrado entre duas linhas de `--cor-linha`; o texto **não** é `aria-hidden` (é copy visível). `--cor-texto-3`, `--t-sm`.
- AV-01 e **AV-09**: «ou entre com e-mail e senha» / «ou crie sua conta com e-mail e senha» (**entre o Google e o formulário** — AV-09 alinhado ao G1/G2 no FIX0/REV-07, igual a AV-01). AV-02: «ou» (entre o submit e o Google).
- Sem `role="separator"` (o texto é conteúdo, lido na ordem do DOM).
- `[V]` Texto 6,02:1 no escuro e 6,61:1 no claro (sobre o cartão); 6,53:1 / 5,64:1 sobre o fundo. As linhas (`--cor-linha`) são decorativas e isentas (1,47–1,59:1) — a informação é o texto.

---

## Acessibilidade transversal dos 9 componentes

| Requisito | Como fica |
|---|---|
| Alvos | Todo botão/link/toggle ≥ 44×44; ações 48 de altura e largura total; folga ≥ 8 px entre alvos (`--esp-2`/`--esp-3` nos gaps). `[V]` 576 controles/tema, menor lado 44. |
| Foco visível | `outline: 2px solid var(--cor-foco); outline-offset: 2px` em todos os controles, nos 2 temas. Exceção registrada: `h1` (destino de foco). |
| Ordem | DOM = visual: marca → tema → h1 → estado → Google → campos → [Mostrar] → submit → links → Licença. |
| `aria-live` | Erro de ação = `role="alert"`; motivo/sucesso/cooldown = `role="status"`; carregando = `aria-busy` + `role="status"`. |
| Estado nunca só por cor | Erro = ícone + título; sucesso = ícone + texto; requisito = círculo→✓; foco = contorno; desabilitado = atributo + texto. |
| Movimento | Só transições de 120–180 ms, giro de 800 ms e pulso do esqueleto; `prefers-reduced-motion` zera tudo. |
| Tema | Nenhum componente duplicado: todo `.ms-*` lê tokens; claro = `[data-tema="claro"]`. |
| Idioma | `lang="pt-BR"`; copy final do U1 (`03-copy-pt-br.md`), sem termo de API/SO. |
