# 04 · Hierarquia em ~5 s, ordem/foco, acessibilidade, 360×800 → 1280×720 e 2 temas

- **Card:** H1 · **Data:** 2026-12-30
- **Lê antes:** `ux\03-arquitetura-informacao.md` §9 (`:550-677`, regra dos ~5 s em `:654`); `ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md` (contrato de foco/atributos do Auth v2); `ux\18-invite-email-ui\02-analysis\04-contraste-alvos-medicoes.md` (medidas de referência).
- **Convenção:** `[V]` = medido/lido no repo; `[D]` = decisão H1; `[NV]` = não verificado. Medidas são **contrato para H2/H3**, não medições desta fase.

## 1 · ~5 segundos por tela

| Tela | `h1` | O que a pessoa deve saber em ~5 s | 1ª ação (primária) | Campos |
|---|---|---|---|---|
| **L-01** Landing | **Mestral RPG** | «é uma mesa de D&D 5e 2024 ao vivo, no celular — e posso criar conta ou entrar» | **[Criar conta]** (topo < 400 px no 360 **sem faixa de estado**; < 520 px **com faixa** — LA-02) | 0 |
| **L-02** `/campanhas` vazia | **Minhas campanhas** | «não estou em nenhuma mesa: criar a minha (e virar mestre dela) ou colar o link do convite» | **[Criar minha primeira campanha]** | 0 (campo só depois de expandir «Tenho um convite») |
| **L-03** convite colado | **Minhas campanhas** | «cole aqui o link do e-mail; a próxima tela mostra a mesa» | **[Abrir convite]** | 1 («Cole o link do convite») |
| **L-04** só-jogadora | **Minhas campanhas** | «estou nas minhas mesas; a minha ainda não existe — criar ou pedir convite» | abrir mesa (cartão) / [Criar campanha] no bloco | 0 |
| **L-05** mista | **Minhas campanhas** | «a mesma conta está em mesas como mestre e como jogador» | abrir mesa (cartão) | 0 |

**Regra dos 5 s aplicada à landing:** uma frase (`h1` + 1 frase de apoio), nenhum jargão, dois botões só. Quem não é de RPG entende «mesa de D&D online com os amigos, no celular»; quem é, vê «5e 2024, SRD 5.2.1, chat + rolagem, fichas, NPCs». Nada acima do hero além da barra mínima (marca + tema).

## 2 · Estruturas (ASCII) — 360×800 primeiro, 1280×720 depois

### 2.1 L-01 Landing — 360×800 (ordem vertical)

```
┌───────────────────────────────────────┐ 0
│ ◈ Mestral                [tema 44×44] │ 56  ← PublicShell (marca → '/')
├───────────────────────────────────────┤
│  (faixa de estado, se houver:         │     ← offline / erro de boot (role=status)
│   "Sem conexão…" ou "Tente de novo")  │
│                                       │
│              ◈ (símbolo)              │     ← 48–64 px, decorativo
│  D&D 5e 2024 · SRD 5.2.1              │     ← kicker
│  Mestral RPG                          │     ← h1 (tabindex=-1)
│  A mesa do seu grupo de D&D 5e 2024,  │     ← 1 frase (2–3 linhas; sem «ao vivo»)
│  no celular: chat e rolagem em tempo  │
│  real, fichas que se calculam         │
│  sozinhas.                            │
│  ┌─────────────────────────────────┐  │
│  │          Criar conta            │  │     ← primário ≥ 48; topo < 400 px sem faixa / < 520 px com faixa
│  └─────────────────────────────────┘  │
│  ┌─────────────────────────────────┐  │
│  │             Entrar              │  │     ← secundário ≥ 48
│  └─────────────────────────────────┘  │
│  Recebeu um convite? Abra o link que  │     ← texto discreto, sem link
│  chegou no seu e-mail.                │
├───────────────────────────────────────┤
│  A mesa por dentro          (se cap-  │     ← h2; só com capturas reais
│  [cap. Mesa 360×800]                  │
│  Mesa: chat e rolagem ao vivo.        │
│  [cap. Ficha 360×800]                 │
│  Ficha: CA, PV e perícias calculados. │
├───────────────────────────────────────┤
│  O que tem na mesa                    │     ← h2
│  Mesa ao vivo                         │     ← h3
│  Chat e rolagem em tempo real…        │
│  Ficha que faz as contas              │     ← h3
│  …                                    │
│  Regra à mão e NPCs da mesa           │     ← h3
│  …                                    │
│  Sem sinal, a mesa continua           │     ← h3
│  …                                    │
├───────────────────────────────────────┤
│  Comece a sua mesa                    │     ← h2 (fecho)
│  [ Criar conta ]  [ Entrar ]          │     ← 2 botões ≥ 48
├───────────────────────────────────────┤
│  Licença e créditos · Privacidade ·   │     ← footer (links ≥ 44)
│  Termos                               │
│  Mestral RPG · D&D 5e 2024 (SRD       │
│  5.2.1, CC BY 4.0). Não afiliado à    │
│  Wizards of the Coast.                │
└───────────────────────────────────────┘
```

### 2.2 L-01 Landing — 1280×720 (hero em 2 colunas; o resto rola)

```
┌───────────────────────────────────────────────────────────────────────────┐ 56
│ ◈ Mestral                                                     [tema]     │
├───────────────────────────────────────────────────────────────────────────┤
│  D&D 5e 2024 · SRD 5.2.1          │                                      │
│  Mestral RPG                      │      ◈                               │
│  A mesa do seu grupo de D&D 5e    │   (símbolo grande, decorativo)       │
│  2024, no celular: chat e rolagem │   ou captura real da Mesa (se houver)│
│  em tempo real, fichas que se     │                                      │
│  calculam sozinhas.               │                                      │
│  [ Criar conta ]   [ Entrar ]     │                                      │
│  Recebeu um convite? Abra o link… │                                      │
├───────────────────────────────────────────────────────────────────────────┤
│  A mesa por dentro  →  2 capturas reais lado a lado (se existirem)        │
│  O que tem na mesa  →  4 blocos em grade de 2 colunas (2×2)               │
│  Comece a sua mesa  →  CTAs                                               │
│  Rodapé (links legais + crédito)                                          │
└───────────────────────────────────────────────────────────────────────────┘
```

**Contrato da dobra (L-01):** 360×800 → cabeçalho + hero inteiro (símbolo, kicker, `h1`, frase, **[Criar conta]**, **[Entrar]**, linha do convite) **acima de 800 px**, com o **topo de [Criar conta] < 400 px sem faixa de estado** e **< 520 px com faixa de estado** (offline de LA-13 ou erro de boot de LA-14), com [Criar conta] ainda na dobra; o topo de [Entrar] < 560 px sem faixa; 1280×720 → o hero inteiro (texto + CTAs) e a prova (se existir) visíveis **sem rolagem**; `scrollWidth <= innerWidth` nos dois. A prova (capturas) aparece **depois** dos CTAs no fluxo do 360 (não empurra a ação para baixo da dobra); no 1280 pode ocupar a coluna direita do hero **ou** a seção seguinte (H2 decide e registra — a regra é: CTA primário sempre visível sem rolagem).

### 2.3 L-02 `/campanhas` vazia — 360×800 e 1280×720

```
360×800                                    1280×720
┌──────────────────────────────┐           ┌────────────────────────────────────────────┐
│ ◈ Mestral   [avatar]  [tema] │           │ ◈ Mestral        [avatar]        [tema]    │
├──────────────────────────────┤           ├────────────────────────────────────────────┤
│ Minhas campanhas             │  h1       │ Minhas campanhas                           │
│ ┌──────────────────────────┐ │           │ ┌────────────────────────────────────────┐ │
│ │ Nenhuma campanha ainda   │ │  h2       │ │ Nenhuma campanha ainda                 │ │
│ │ Você ainda não está em   │ │           │ │ Você ainda não está em nenhuma mesa.   │ │
│ │ nenhuma mesa. Peça um    │ │           │ │ Peça um convite ao seu mestre ou crie  │ │
│ │ convite ao seu mestre ou │ │           │ │ a sua.                                 │ │
│ │ crie a sua.              │ │           │ │                                        │ │
│ │                          │ │           │ │ ┌──────────────────┐ ┌────────────────┐ │
│ │ Criar a sua mesa    (h3) │ │           │ │ │ Criar a sua mesa │ │ Entrar por     │ │
│ │ 1. Dê um nome à campanha.│ │           │ │ │ 1. …             │ │ convite        │ │
│ │ 2. Convide os jogadores  │ │           │ │ │ 2. …             │ │ O convite      │ │
│ │    pelo e-mail.          │ │           │ │ │ 3. …             │ │ chega no seu   │ │
│ │ 3. Abra a Mesa e role o  │ │           │ │ │ [Criar minha     │ │ e-mail, com um │ │
│ │    primeiro d20.         │ │           │ │ │  primeira        │ │ link para a    │ │
│ │ Você vira mestre da      │ │           │ │ │  campanha]       │ │ mesa.          │ │
│ │ campanha que criar — e   │ │           │ │ └──────────────────┘ │ [Tenho um      │ │
│ │ continua podendo jogar   │ │           │ │                      │  convite]      │ │
│ │ em outras.               │ │           │ │                      └────────────────┘ │
│ │ [Criar minha primeira    │ │           │ │ Já tem um arquivo do Mestral? Importar  │
│ │  campanha]               │ │           │ └────────────────────────────────────────┘ │
│ │                          │ │           └────────────────────────────────────────────┘
│ │ Entrar por convite  (h3) │ │            (as duas colunas só em ≥ 900 px; H2 decide
│ │ O convite chega no seu   │ │             o breakpoint e registra; em 360 é empilhado,
│ │ e-mail, com um link para │ │             A primeiro, B depois)
│ │ a mesa.                  │ │
│ │ [Tenho um convite]       │ │
│ └──────────────────────────┘ │
│ Já tem um arquivo do Mestral?│
│ Importar campanha            │
│ (conta: nome, e-mail, Sair)  │
└──────────────────────────────┘
```

**Contrato da dobra:** no 360×800 o `h1` + cartão com «Nenhuma campanha ainda» + bloco A (passos + **[Criar minha primeira campanha]**) aparecem antes de ~700 px; o bloco B começa em seguida (pode começar abaixo de 800 — o botão [Tenho um convite] deve ficar visível em 800 px se H2 conseguir, alvo: topo < 780; se não couber, aceita-se rolagem curta, mas nunca os dois caminhos escondidos). Em 1280×720 os dois caminhos cabem sem rolagem.

**L-03 expandido:** painel logo após o botão [Tenho um convite], com campo (≥ 48 de altura), ajuda, [Abrir convite] (48) e o lembrete; em 360 o campo + botão ficam visíveis sem rolagem horizontal; em 1280, na coluna B.

**L-04 (só-jogadora):** lista (cartões existentes) e, **depois** da lista, o bloco compacto (`h2` «Nenhuma campanha sua ainda» + texto + [Criar campanha]) — não antes da lista (a mesa dela vem primeiro). Em 360 não compete com o [Criar campanha] do cabeçalho? H2 decide se o cabeçalho permanece com [Criar campanha] (existe) e o bloco compacto oferece o mesmo destino com texto explicativo — aceitável repetir o destino, não o rótulo (cabeçalho «Criar campanha», bloco «Criar campanha» — mesmo nome; ver `06-criterios` LA-27).

## 3 · Foco, ordem de tabulação e teclado

### 3.1 L-01 — ordem de Tab (deslogado, 1280)

| # | Elemento | Ação |
|---|---|---|
| 1 | Skip-link «Pular para o conteúdo» → `#conteudo` (visível no foco) | — |
| 2 | Marca «Mestral — início» → `/` | — |
| 3 | Botão de tema (44×44) | alterna Escuro/Claro (persiste) |
| 4 | Hero **[Criar conta]** → `/criar-conta` | — |
| 5 | Hero **[Entrar]** → `/entrar` | — |
| 6–7 | Fecho **[Criar conta]**, **[Entrar]** | — |
| 8–10 | Rodapé [Licença e créditos], [Privacidade], [Termos] | — |

- **Foco inicial ao abrir:** `document.activeElement === body` (nada de autofocus — o `Entrar` atual usa `autoFocus` e o U1 já pediu para não abrir teclado antes do conteúdo; a landing **não** tem campos). O splash (se aparecer no cold start) é irmão do app e não prende foco (`12-splashscreen.md`).
- **Ordem no 360:** a mesma (o DOM é uma coluna; os CTAs do hero vêm antes de prova/blocos).
- **Teclado:** Tab/Shift+Tab percorrem a ordem acima; Enter/Espaço acionam links/botões; **sem** trap, **sem** handler global que intercepte setas/Espaço; o botão de tema funciona por Enter/Espaço.
- **Foco visível:** anel de 2 px (`--cor-foco`) com offset, visível sobre fundo e superfícies nos 2 temas (pares já do DS: `--cor-foco`/`--cor-fundo` 11,99:1 escuro / 5,22:1 claro).

### 3.2 L-02 / L-03 — ordem de Tab

1. Skip-link → 2. Marca «Mestral — início» (→ `/campanhas`) · avatar/conta (se presente) · botão de tema (ordem do `PublicShell`) → 3. **[Criar minha primeira campanha]** → 4. **[Tenho um convite]** → 5. (se L-03 aberto) campo «Cole o link do convite» → **[Abrir convite]** → 6. [Importar campanha] → 7. cartão da conta → [Sair] → 8. links do rodapé.

- **Ao abrir a rota:** foco no `h1` (`tabindex="-1"`) — padrão do app.
- **Ao expandir «Tenho um convite»:** `aria-expanded="true"`; o foco vai **para o campo**; Enter no campo = [Abrir convite]; **`Esc` fecha o painel e devolve o foco ao botão [Tenho um convite]** (decisão do H1 — não adiada ao H2; LA-21). Colapsar pelo botão continua devolvendo o foco ao botão. Não há handler global de Esc na `/campanhas` (só o painel e o diálogo «Criar campanha» usam Esc).
- **Erro inline:** foco no campo; `aria-invalid="true"`; `aria-describedby` = ajuda + erro; nada de foco roubado em outro lugar.
- **Botões/links:** todos `<button type="button">` (expandir, abrir convite) ou `<a href>` (navegar). Nunca `<div onClick>`.

## 4 · Atributos e semântica (contrato para H2)

| Elemento | Tag / papéis / atributos |
|---|---|
| Página | `<main id="conteudo">` único; `<header>` (banner) com a marca; `<footer>` (contentinfo); `lang="pt-BR"` |
| Headings | Landing: **um `h1`** («Mestral RPG»), `h2` por seção («A mesa por dentro», «O que tem na mesa», «Comece a sua mesa»), `h3` nos 4 blocos; nenhum nível pulado |
| Marca (topo) | `<a href="/" aria-label="Mestral — início">` (já no `PublicShell`) com `#i-dado` `aria-hidden` + texto «Mestral» |
| Botão de tema | `button` 44×44, `aria-label` «Mudar para o tema claro»/«…escuro» (o `BotaoTema` existente; H2 mantém) |
| CTAs | `<a>` com `href="/criar-conta"` e `href="/entrar"`; texto = nome acessível («Criar conta», «Entrar»); alvo ≥ 48 de altura; o primário usa o botão primário do DS |
| Linha do convite | `<p>` sem link (texto informativo) |
| Figuras da prova | `<figure>` + `<img>` real (captura) com `width`/`height` (sem CLS), `alt` descritivo escrito a partir da captura, `loading="lazy"` abaixo da dobra; `<figcaption>` com a legenda; **nunca** texto essencial só dentro da imagem |
| Blocos | `<section aria-labelledby>` + `<h2>`; cada bloco `<h3>` e `<p>` (sem ícone sem rótulo) |
| Rodapé | `<footer>` com `<nav aria-label="Legal">` para os 3 links |
| L-02 | `h1` «Minhas campanhas» (foco, `tabindex="-1"`); cartão de onboarding com `h2` «Nenhuma campanha ainda»; `h3` por caminho; passos em `<ol>`; **[Criar minha primeira campanha]** = `<button>` (abre diálogo) — não é link; [Tenho um convite] = `<button aria-expanded aria-controls="convite-colar">` |
| L-03 | `<div id="convite-colar">` (sem `role=dialog`, sem modal); campo com `<label for>` visível «Cole o link do convite», `aria-describedby` (ajuda + erro), `aria-invalid` quando erro; botão **[Abrir convite]** `type="submit"` de um `<form>` (Enter funciona) |
| Diálogo «Criar campanha» | existente (`Dialogo`): `role="dialog"`, foco inicial no campo «Nome da campanha», Esc fecha e devolve o foco ao gatilho (padrão já do app) |
| L-04 bloco | `<section aria-labelledby>` com `h2` «Nenhuma campanha sua ainda» + `<p>` + `<button>` [Criar campanha] |
| Anúncios | Erro do campo colado: `role="alert"` (ou o padrão do `Campo`); sucesso é navegação (a prévia anuncia o `h1`); carregando da lista: `aria-busy="true"` + texto «Carregando suas campanhas»; boot: `role="status"` «Abrindo o Mestral…»; faixa offline: `role="status"`; erro de boot: `role="status"` + [Tentar de novo] (não é ação da pessoa que falhou) |

## 5 · Alvos (mínimos)

| Alvo | Mínimo | Onde |
|---|---|---|
| Botões de ação (Criar conta, Entrar, Criar minha primeira campanha, Abrir convite, Criar campanha) | **48 px de altura** | landing e `/campanhas` |
| Botão de tema, [Tenho um convite], [Cancelar], links do rodapé, [Importar campanha] | **44×44** | landing e `/campanhas` |
| Cartões de campanha (área clicável) | ≥ 44 de altura (já são blocos grandes) | L-04/L-05 |
| Campo «Cole o link do convite» | ≥ 48 de altura; `font-size ≥ 16px` (evita zoom no iOS) | L-03 |
| Espaçamento entre alvos | ≥ 8 px (os botões principais já têm 12 de respiro) | ambos |

## 6 · Dois temas — «Vela e tinta», só tokens

- **Nada de hex novo** (`ADR-0006`; DS `05` §1). A landing usa os tokens existentes: fundo `--cor-fundo`, superfície de cartão `--cor-superficie-1`, texto `--cor-texto`/`--cor-texto-2`/`--cor-texto-3`, ação `--cor-primaria` com `--cor-texto-sobre-primaria`, foco `--cor-foco`, linhas `--cor-linha`, erro/aviso/info com os pares do DS. Se H2 precisar de uma medida de seção (largura de coluna da landing, altura do símbolo do hero), cria **token nomeado** no DS e registra (não um valor solto repetido).
- **Contrastes já medidos no DS** (pares que a landing herda): `--cor-texto`/fundo **15,63:1** (escuro) e **13,78:1** (claro); `--cor-texto-2`/fundo 9,60:1 / 8,34:1; `--cor-primaria`/fundo **10,10:1** / **5,11:1**; texto sobre botão primário 9,72:1 / 6,41:1; `--cor-foco`/fundo 11,99:1 / 5,22:1 (§3 do DS). O par mais apertado do DS para texto é `--cor-texto-3` sobre S1 = 5,44:1 (escuro) / 5,11:1 (claro) — a linha de crédito do rodapé usa esse par no máximo.
- **Tema antes do paint:** `tema.js` já está no `<head>` (`index.html:20`) e aplica `data-tema` antes do primeiro paint — a landing nasce no tema certo, sem flash (LA-16). O splash também. O mesmo `tema.js` troca o `meta[name=theme-color]` junto: `#12100d` no escuro → `#ece3d0` no claro, **antes do paint** (obrigatório — LA-16; nada de «opcional»).
- **Alternar** o tema persiste no dispositivo (localStorage existente) e vale para landing e app; o botão está no cabeçalho (herdado).
- **Hover não é requisito:** nenhum conteúdo/ação só em `:hover`; `:focus-visible` com anel 2 px; `:active`/pressed com token de pressionado.

## 7 · Movimento, imagens, mídia e limites

- **Sem animação automática** na landing (nada de carrossel, dado girando, fade-on-scroll). Se H2 usar uma transição de entrada, só com `prefers-reduced-motion: reduce` desligando (regra do DS) — o padrão recomendado é **não ter**.
- **Imagens:** só capturas reais (PNG/WebP do próprio app), sem fundo de banco, sem logos de terceiros. Dimensões definidas no HTML; abaixo da dobra com `loading="lazy"`; total ≤ 200 kB por captura (otimizar) e nenhuma imagem externa (CSP `default-src 'self'`).
- **Fontes:** as do sistema (o app não carrega fonte externa; `index.html` não tem nenhum `<link>` de fonte) — nada de CDN.
- **Texto longo:** nome de campanha com 120 caracteres quebra em até 2 linhas no cartão sem estourar (`overflow-wrap:anywhere`); nomes de conta longos idem; nenhum botão com texto fixo é cortado.
- **Idioma:** `pt-BR`; `aria-label` sempre em português de mesa; nenhum ícone sozinho sem nome.

## 8 · O que fica para H2/H3 medir (não medido aqui)

- Topo (px) de `h1` e de **[Criar conta]** em 360×800 e 1280×720 (dobra < 400 px no 360 **sem faixa de estado**; < 520 px **com faixa** — LA-02; tudo sem rolagem no 1280).
- Varredura de contraste de nós de texto e controles em L-01…L-05 nos dois temas; alvos < 44 px (esperado 0); ações < 48 px (esperado 0); overflow horizontal (esperado 0).
- Teste de 5 s com pessoas (`LA-09`, `[NV]`).
- Leitor de tela real (NVDA/VoiceOver/TalkBack) e Safari/iOS (`[NV]`).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md
 -> Literais e ordem dos blocos que a estrutura ASCII materializa
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-02, LA-03, LA-16, LA-35, LA-36, LA-38, LA-39 (dobra, foco, alvos, temas, overflow)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html
 -> tokens (`:29-60, :175-205`), `#i-dado` (`:1885`), C23 (`:1077`), pares de contraste (§3)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Contrato herdado de cabeçalho/auth (marca, tema, skip-link, foco)
