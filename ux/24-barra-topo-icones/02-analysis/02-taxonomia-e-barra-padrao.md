# 02 · Decisão de UX — taxonomia de ícones, barra de topo padrão, «< Mesa» e tema global

> **Pergunta desta dimensão:** com base no inventário, o que cada ícone significa, como fica a barra de topo de cada tela (até 3 botões), onde vive o «< Mesa» e como o tema se comporta em todo o app?
> **Base:** `01-inventario-topo-por-tela.md` (`[V]`/`[M]`). **Decisões:** `DT-01…DT-07` (as mesmas do resumo). **O que é visual (IB2):** traço, cor, tamanho em px do glifo, sombra, foco visual. Aqui fica o **comportamento, a hierarquia, os rótulos e os contratos**.

## 1 · Taxonomia de ícones do topo (DT-01)

Quatro papéis, quatro glifos distintos. **Um glifo = um papel, em todo o app.** O `⚙` atual e o `#i-sol` usam a mesma gramática (círculo r=4 + 8 raios; `index.html:63,69`) — o `#i-engrenagem` precisa deixar de ser «um sol de raios curtos».

| Papel | Ícone (sprite `#i-…`) | Forma que o diferencia (restrição de UX; acabamento é do IB2) | Onde pode aparecer | Onde é proibido | Nome acessível | Visível |
|---|---|---|---|---|---|---|
| **Configurações da campanha** | `#i-engrenagem` — **redesenhado** | **Engrenagem com dentes** (coroa com 6–8 dentes + furo central), **sem raios retos** saindo de um círculo; tem de ser distinguível de `#i-sol` em 20 px, lado a lado | Só no botão `⚙` do shell da campanha | Em qualquer outro botão; como ícone de «ajustes» do dispositivo; no lugar de sol/lua | `Configurações da campanha` | não (só ícone) |
| **Tema** | `#i-sol` / `#i-lua` | Sol = disco + raios curtos e separados; Lua = crescente. Disco cheio nunca é usado para configurações | Só no botão de tema (todos os shells) e no segmented «Aparência» da Ajuda | No `⚙`; em qualquer outro botão do topo | ação: `Mudar para o tema claro` / `Mudar para o tema escuro` | não |
| **Ajuda / informações** | `#i-ajuda` | `?` dentro de círculo (já é legível `[M]`); IB2 pode refinar contorno, não trocar por «i» nem por engrenagem | Só no botão `?` do shell da campanha | Fora do shell (não há contexto de campanha); no lugar do tema | `Ajuda` | não |
| **Voltar** | `#i-seta-esquerda` + texto (ou só a seta com `aria-label` no `← Campanhas` em 360) | Seta/chevron apontando à esquerda; **sempre com destino inequívoco no texto ou no `aria-label`** | `← Campanhas` (cabeçalho), «< Mesa» (conteúdo das configurações), `VoltarLink` da Ajuda, voltar de sub-telas | Como ação destrutiva; sem `aria-label` quando não há texto visível | `Voltar para Campanhas` · `Voltar para a Mesa` · `Voltar para {aba}` | sim, quando há texto («Mesa», «Campanhas» ≥ 768) |

**Regras de reconhecimento (para o IB2 provar):**
1. `#i-engrenagem` redesenhado **não** pode compartilhar com `#i-sol` a composição «círculo + 8 traços radiais simétricos». O teste é o par lado a lado em 20 e 24 px nos dois temas: 5 pessoas devem apontar «configurações» para a engrenagem e «tema/dia-noite» para sol/lua **sem legenda** (≥ 4 de 5; TO-01/TO-02).
2. O `⚙` e o `?` continuam vizinhos (ordem tema → Ajuda → ⚙): a diferença tem de vir do desenho, não da distância.
3. `#i-sol` e `#i-lua` não podem ser usados em nenhum outro lugar novo (ex.: botão de contraste, «brilho», decoração de cartão).
4. Nenhum ícone do topo recebe texto visível; o reconhecimento é do desenho, o nome vem do `aria-label` (e o `title` pode repetir a ação para mouse).

## 2 · Barra de topo padrão (DT-02)

### 2.1 · Shell da campanha — 360×800 (celular)

```
┌──────────────────────────────────────────────┐
│ ←  Crônicas do Vale      [☾]  [?]  [⚙]      │ 56 + safe-area-top
│    Mestre                                    │  ← back 44 · tema 44 · ajuda 44 · ⚙ 44 (gap ≥ 8 entre alvos)
├──────────────────────────────────────────────┤
│  (banner, se houver)                         │ flex:none, não rouba foco
├──────────────────────────────────────────────┤
│  < Mesa                 ← só nas configurações│ (TB-03…TB-06)
│  ┌ Membros ┬ Convites ┬ Ajustes ┐            │ sub-abas (tablist) só do mestre
│  ...conteúdo...                              │ rola em .app-corpo
├──────────────────────────────────────────────┤
│  Mesa   Ficha  Combate  Caderno  Biblioteca  │ dock 5 abas (mantido)
└──────────────────────────────────────────────┘
```

- Esquerda: `←` (`aria-label="Voltar para Campanhas"`, alvo 44) + título (1 linha, elipse) + papel (`Mestre`/`Jogador`, 12 px) empilhados.
- Direita: **3 botões só-ícone**, ordem visual e de DOM **tema → Ajuda → ⚙**, cada um ≥ 44×44, separação ≥ 8 px, sem `title` como única pista (o `aria-label` é obrigatório).
- Com 4 alvos de 44 no cabeçalho (back + 3), em 360 sobram ~144 px para o título com o padding atual (`app.css:47–58`): o título trunca com `…` (já tem `overflow:hidden;text-overflow:ellipsis;min-width:0`), o papel continua legível. O IB2/IB4 medem; **não** se reduz alvo abaixo de 44 nem se esconde botão para «caber».
- O `← Campanhas` **continua** sendo o caminho para fora da campanha (lista). O «< Mesa» das configurações é outro destino (volta à mesa aberta) — ver §3.
- Jogador: mesma barra, mesmos 3 botões. `⚙` abre Membros (sem sub-abas); `?` abre Ajuda; tema alterna. Nenhuma diferença de posição ou de ícone por papel (só o texto do papel).

### 2.2 · Shell da campanha — 1280×720 (desktop)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Campanhas │ Crônicas do Vale · Mestre        [☾ Tema]  [? Ajuda]  [⚙ Configurações] │ 56
├──────────────────────────────────────────────────────────────────────────────┤
│ Mesa  Ficha  Combate  Caderno  Biblioteca                                    │ abas no topo ≤ 48
├──────────────────────────────────────────────────────────────────────────────┤
│ < Mesa                                                                       │ (só configurações)
│ Membros · Convites · Ajustes                                                 │
│ ...                                                                          │
└──────────────────────────────────────────────────────────────────────────────┘
```

- Acima de 768 px o `← Campanhas` mostra o texto (`app.css:79`). Os 3 botões continuam só-ícone (o texto entre colchetes acima é anotação, não rótulo visível). **Não** criar rótulo visível só no desktop: o mesmo componente em todos os viewports.
- Área de conteúdo rola em `.app-corpo` (`app.css:64–67`); o header e a barra de abas ficam fora do scroller.

### 2.3 · Fora do shell da campanha — barra padrão

| Shell | Barra (esquerda → direita) | Botões de topo |
|---|---|---|
| PublicShell | marca «Mestral» (link `/`) · `[avatar]` (só em `/campanhas`) · **tema** | 1 (tema) |
| AuthShell | marca «Mestral» (link `/`) · **tema** | 1 (tema) |
| Ajuda (é CampaignShell) | ver 2.1/2.2 + segmented «Aparência» no conteúdo | tema + `?` (atual) + `⚙` |
| Boot/esqueleto, splash, erro fatal | não há cabeçalho | — |

- **Não** adicionar `?` nem `⚙` fora de `/c/:id/*` (não há campanha aberta; a Ajuda é por campanha: `/c/:id/ajuda`). **Não** adicionar um 4º botão de «conta» no shell da campanha (a conta vive em `/campanhas` → avatar/Sua conta, e a Ajuda tem o bloco «Conta»).
- Nenhuma **6ª aba**: as 5 abas continuam (Mesa, Ficha, Combate, Caderno, Biblioteca); tema, Ajuda e ⚙ não entram no dock.

### 2.4 · Matriz tela × controles (quem aparece / some)

Legenda: ● visível · ◉ visível como **destino atual** (`aria-current="page"`) · — ausente.

| # | Tela / estado | Papel | ← Campanhas (header) | Tema | `?` Ajuda | `⚙` Configurações | «< Mesa» no conteúdo | Outro voltar no conteúdo |
|---|---|---|---|---|---|---|---|---|
| **TB-01** | Shell — Mesa, Ficha, Combate, Caderno, Biblioteca | mestre e jogador | ● | ● | ● | ● | — | sub-telas existentes (ex.: `VoltarLink` de ficha/nota) |
| **TB-02** | Ajuda `/c/:id/ajuda` | mestre e jogador | ● | ● | ◉ | ● | — (o `VoltarLink` é «Mesa» ou a aba de origem; origem `campanha` normaliza p/ «Mesa» → `/c/:id/mesa`) | «Mesa» / «{aba de origem}» (`Ajuda.jsx:48`) |
| **TB-03** | Configurações → Membros | mestre | ● | ● | ● | ◉ | **●** (acima das sub-abas) | — |
| **TB-04** | Configurações → Membros | jogador | ● | ● | ● | ◉ | **●** (acima do kicker; sem sub-abas) | — |
| **TB-05** | Configurações → Convites | mestre | ● | ● | ● | ◉ | **●** (acima das sub-abas) | — |
| **TB-06** | Configurações → Ajustes | mestre | ● | ● | ● | ◉ | **●** (acima das sub-abas) | — |
| **TB-07** | Sua conta `/conta`, definir-senha, excluir, excluída, trocar senha | conta | — (vive fora da campanha) | ● | — | — | — | «← Minhas campanhas» / «← Sua conta» (já existe) |
| **TB-08** | Minhas campanhas `/campanhas` | conta | — | ● | — | — | — | avatar + link «Sua conta» (já existe) |
| **TB-09** | Públicas e entrada (landing, auth, convite, licenças, docs, importar, 404) | visitante / conta | — | ● | — | — | — | voltar próprio de cada fluxo (já existe) |
| **TB-10** | Estados do shell: campanha carregando / erro / offline / arquivada | mestre e jogador (papel conhecido ou não) | ● | ● | ● | ● | **●** quando for configuração (carregando/erro também) | — |

- **A barra do shell da campanha é a mesma nos 10 estados**: nada de esconder `?` ou `⚙` em carregando/erro. Se a campanha falhou ao carregar, `⚙` leva à rota que mostrará o próprio erro de Membros e o «< Mesa» continua disponível.
- **Mestre × jogador:** só muda o que já estava definido — no jogador, `⚙` abre **só Membros** (sem sub-abas; DM-02) e Convites/Ajustes seguem bloqueados pela guarda (`router.js:165–177`). A barra não muda de forma.
- **Ajuda e a prop `aba`:** `Ajuda.jsx:47` passa `aba={origem}` ao `CampaignShell`; vinda das configurações a origem é `campanha`, que não casa nenhuma das 5 `ABAS` (`Shells.jsx:52–58`) → **nenhuma aba marcada** na barra do desktop/dock durante a Ajuda. Aceitável (o `?` é o destino atual ali, marcado pelo `pathname` — §2.5); o `⚙` **não** é marcado.

### 2.5 · Estado atual (`aria-current`) e rótulos (DT-05)

| Botão | Elemento | `aria-label` | `title` | Marca de atual | Observação |
|---|---|---|---|---|---|
| Tema | `<button type="button">` | `Mudar para o tema claro` **quando o tema atual é escuro**; `Mudar para o tema escuro` quando claro | `Tema escuro — toque para claro` (escuro) / `Tema claro — toque para escuro` (claro) — literal única, a atual de `Shells.jsx:25` | nenhuma | ícone = tema **atual** (lua/sol); sem `aria-pressed` (§4) |
| Ajuda | `<a href="/c/:id/ajuda">` | `Ajuda` | — | `aria-current="page"` quando o `pathname` é `/c/:id/ajuda` | continua link, não vira botão |
| ⚙ Configurações | `<a href="/c/:id/campanha">` | **`Configurações da campanha`** (muda de «Campanha») | — | `aria-current="page"` quando o `pathname` é `/c/:id/campanha`, `/…/convites` ou `/…/ajustes` | continua link; **nunca** na Ajuda |
| ← Campanhas | `<a href="/campanhas">` | `Voltar para Campanhas` | — | — | já correto |
| < Mesa | `<a href="/c/:id/mesa">` | `Voltar para a Mesa` | — | — | texto visível «Mesa» + seta |

- `aria-current="page"` no link que já é o destino não desabilita: continua clicável (recarrega a mesma tela), mantém a barra estável (sem salto de posição nem botão sumindo).
- **`aria-current` deriva do `pathname`, nunca da prop `aba`** (REV16-02): a Ajuda passa `aba={origem}` (`Ajuda.jsx:47`) e, vinda de Membros/Convites/Ajustes, `origem='campanha'`; usar `aba` marcaria o `⚙` como página atual **na tela de Ajuda** (estado errado para leitor de tela). Regra executável: `pathname` terminado em `/ajuda` → atual no `?`; `/c/:id/campanha` (e `/convites`, `/ajustes`) → atual no `⚙`; qualquer outra rota → `undefined`. Em `app\web`: `rotaAtualPath()` (`router.js:111–113`) no `Shells.jsx` (delta `07` §7.2).
- O IB2 define o realce visual do `aria-current` (além da cor, ex.: barra/peso; nunca só cor — AC-021). Sem hover obrigatório (AC-020).
- Ícones continuam decorativos: `Icon` já emite `aria-hidden="true" focusable="false"` (`ui.jsx:4–9`).

### 2.6 · Cabeçalho durante carregamento, erro e campanha arquivada (DT-07)

| Estado | Título | Papel | Botões |
|---|---|---|---|
| carregando (sem cache) | «Campanha» | **omitido** (não escrever «Jogador») | tema, `?`, `⚙` clicáveis |
| carregando (com campanha em cache) | nome guardado | omitido até `membros` chegar (ou «…») | idem |
| erro de carregamento | «Campanha» (ou nome em cache) | omitido | idem (o `⚙` leva à tela de erro de Membros) |
| carregado | nome | `Mestre` / `Jogador` | idem; `aria-current` conforme a rota |
| arquivada | nome + banner «Campanha arquivada.» (já existe, `Shells.jsx:176–181`) | conforme papel | idem |

Hoje `papel` cai para «Jogador» enquanto é `null` (`Shells.jsx:190` + `CampaignContext.jsx:55–60`) — um mestre lê «Jogador» no primeiro segundo e em erro; corrigir no IB4. Critério: TO-11.

## 3 · Regra do «< Mesa» (DT-04)

**Onde aparece:** em **toda tela de configurações da campanha** — Membros (mestre e jogador), Convites, Ajustes — **inclusive** nos estados carregando, erro e vazio do próprio conteúdo.

**Onde NÃO aparece:** nas 5 abas (Mesa/Ficha/Combate/Caderno/Biblioteca), na própria Ajuda (ela tem o `VoltarLink` próprio), nem no shell sem campanha (conta/campanhas/públicas).

**Forma, texto e destino:**
- Link com o mesmo padrão visual do `VoltarLink` da Ajuda / «Minhas campanhas» (`app.css:157`): seta à esquerda + texto visível **«Mesa»** (sem o «<» literal: o `<` do relato é a seta). Altura ≥ 44, alvo com largura ≥ 44, `VoltarLink` já garante.
- `aria-label="Voltar para a Mesa"`; destino `/c/:id/mesa` (a **mesma** campanha aberta, `camp.cid`).
- Posição **no topo do conteúdo**, como primeiro elemento do `<main>`, **acima das sub-abas** (no mestre) e acima do kicker «Campanha · Membros» (no jogador, que não tem sub-abas). ASCII:

```
<mestre>                       <jogador>
< Mesa                         < Mesa
[ Membros | Convites | Ajustes ]  Campanha · Membros
Campanha · Membros             h1 Membros
h1 Membros                     ...
```

- **Rolagem e sticky (esperado fechado nos 2 viewports — REV16-03):** o «< Mesa» **não** é sticky — rola para fora de vista junto com o conteúdo; quem fixa no topo do scroller (`.app-corpo`) são as **sub-abas** (`.app-subabas`: celular `top:0` em `app.css:72`; desktop ≥768 `top:-20px` em `app.css:86`, sobre o padding-top de 20 px de `.app-corpo` em `app.css:84`). O `h1` (e demais alvos de foco sob a faixa) recebe `scroll-margin-top` ≥ **altura visível** da faixa sticky em cada viewport — medir no IB2/IB4 (barra de sub-abas com alvo ≥ 44 px, `ds.css:512–513`; no desktop descontar o `top:-20px`), **não** presumir 0. Verificação: rolar a tela, trocar de sub-aba e tabular até o `h1` → o foco aparece **abaixo** das sub-abas, sem cobertura; «< Mesa» mantém alvo ≥ 44 e foco visível nos 2 temas (TO-18/TO-27).
- **DOM/ordem de foco:** `skip-link → header (← Campanhas, tema, ?, ⚙) → banner (se houver) → «< Mesa» → sub-abas (tablist, um só Tab; setas dentro) → h1 → conteúdo`.
- **Sem duplicação:** o `← Campanhas` do cabeçalho sai da campanha (vai para `/campanhas`); o «< Mesa» volta para a mesa. São destinos diferentes e ambos precisam existir — o texto de cada um deixa claro para onde vão.
- **Jogador:** em Membros, o «< Mesa» é a saída rápida para a mesa; o `Sair da campanha` continua no fim do conteúdo (M1/CM-04), sem mudar.
- **Ajuda:** mantém a regra própria — `VoltarLink` para a **aba de origem** (`Ajuda.jsx:48`), texto = nome da aba («Mesa», «Ficha», «Combate», «Caderno», «Biblioteca»). Quando aberta de dentro das configurações (`⚙` → `?`), `App.jsx:178–180` grava `origem='campanha'` (toda aba ≠ `ajuda`): normalizar **a origem, não só o rótulo** (REV16-01) — `origem='campanha'` → `{ texto: 'Mesa', destino: '/c/' + camp.cid + '/mesa', ariaLabel: 'Voltar para a Mesa' }`. O código atual só resolve o texto: `Ajuda.jsx:21` cai em «Mesa», mas `Ajuda.jsx:48` monta `/c/:cid/campanha` → texto «Mesa» apontando para Membros. Para as 5 abas: texto `{nomeOrigem}` e `aria-label="Voltar para {aba}"`. Vinda das configurações, `aba='campanha'` não marca nenhuma das 5 abas na barra/dock — aceitável; o `⚙` **não** recebe `aria-current` na Ajuda (§2.5).
- **Onde mais faria sentido?** Só aqui. `Sua conta` já tem «← Minhas campanhas»; sub-telas de aba já têm o `VoltarLink` para a lista; nada mais no app vive «dentro» de uma campanha com uma tela-pai que não seja a mesa.

## 4 · Contrato do tema global (DT-03)

### 4.1 · O botão único do topo
- Um `<button type="button">` no cabeçalho de **todos os shells** (PublicShell e AuthShell já têm via `BotaoTema`; o `CampaignShell` ganha o mesmo componente). Em CampaignShell a ordem é tema → Ajuda → ⚙; nos outros shells o tema é o botão de ícone à direita (em `/campanhas` depois do avatar).
- **Ícone = tema atual** (lua no escuro, sol no claro) — igual ao `BotaoTema` que o dono já reconhece em «Sua conta» (`Shells.jsx:27`). **Nome acessível = ação** («Mudar para o tema escuro» no claro; «Mudar para o tema claro» no escuro).
- **Sem `aria-pressed`** no botão único: o nome já descreve a ação; `aria-pressed` + nome mutável confundiria (um leitor de tela leria «pressionado, Mudar para…»). O segmented da Ajuda **mantém** `aria-pressed` por opção (ADR-0009 §4).
- Um toque/clique/Enter/Espaço alterna **na hora**, sem navegar, sem recarregar, sem perder rascunho/combate/scroll útil da tela. Foco permanece no botão.
- `title` acompanha a ação com **literal única** (a atual de `Shells.jsx:25`): `Tema escuro — toque para claro` no escuro / `Tema claro — toque para escuro` no claro (REV16-04); não é a única pista (o `aria-label` é a fonte).
- Anúncio: uma região viva visualmente oculta (`role="status" aria-live="polite"`), uma vez por troca: `Tema claro ativado — vale só neste aparelho.` / `Tema escuro ativado (padrão) — vale só neste aparelho.` — não anuncia no carregamento.
- `prefers-reduced-motion`: a troca não anima (o `tema-trocando` de `theme.js:26–28` + regra de reduced-motion de `auth.css:192–196`/`ds.css:1098` já cobrem; o IB2 garante que não haja transição de cor no glifo).

### 4.2 · Persistência e padrão (não muda o ADR-0009)
- Escuro é o **padrão** (sem chave, ou chave inválida); **nunca** segue `prefers-color-scheme` sozinho.
- Escolha gravada em `localStorage['mestral.tema']` (`'claro' | 'escuro'`), aplicada **antes do primeiro paint** por `/tema.js` no `<head>` (`index.html:41`); `html[data-tema="claro"]`; `meta[name="theme-color"]` acompanha (`theme.js:12–21`, `#12100d` ↔ `#ece3d0`).
- Vale para todos os papéis e para todas as telas do mesmo aparelho; não vai para o servidor.
- `localStorage` indisponível (navegação privada): alterna em memória na sessão atual, sem erro; ao recarregar volta ao escuro.

### 4.3 · Os dois controles do mesmo ajuste (sync obrigatório)
- Continuam existindo **dois** controles: o botão do topo (todos os shells) e o segmented **Escuro | Claro** em Ajuda → «Este dispositivo» → Aparência (`Ajuda.jsx:56–59`), que segue como está (ADR-0009; primeiro bloco da Ajuda).
- Na tela Ajuda os dois ficam visíveis ao mesmo tempo: trocar num **tem que refletir no outro no mesmo instante** (ícone/nome do botão do topo; `aria-pressed` + `#tema-status` do segmented; `html[data-tema]`; `localStorage`). Hoje cada um tem estado local (`Shells.jsx:17`; `Ajuda.jsx:17`) e não se falam `[V]` — o IB4 unifica a assinatura (ex.: `theme.js` emite evento/`subscribe`; todos os controles leem e escrevem pelo mesmo caminho).
- Nada de fontes de verdade duplicadas (dois `useState` independentes = bug).

### 4.4 · O que não fazer
- Não trocar o ícone para «mostrar o destino» (mostrar sol no escuro) — o dono já reconhece lua/sol como estado atual em «Sua conta»; manter a convenção e o rótulo de ação.
- Não pôr o tema só no desktop ou esconder atrás de menu: um toque, em qualquer tela, mestre ou jogador.
- Não transformar o tema em 6ª aba, em ajuste de campanha (Ajustes) ou em preferência de conta/servidor.
- Não usar `aria-label="Tema"` sozinho (não diz a ação) nem deixar botão sem nome.

## 5 · Rótulos e strings (PT-BR) — resumo (detalhe em `04-fluxos…` §3)

| Onde | Texto |
|---|---|
| Tema (botão do topo) `aria-label` | `Mudar para o tema claro` (estado escuro) · `Mudar para o tema escuro` (estado claro) |
| Tema (botão do topo) `title` | `Tema escuro — toque para claro` · `Tema claro — toque para escuro` (literal única, a atual de `Shells.jsx:25`) |
| Ajuda `aria-label` | `Ajuda` |
| Configurações `aria-label` | `Configurações da campanha` |
| ← voltar ao hub `aria-label` | `Voltar para Campanhas` |
| «< Mesa» texto visível / `aria-label` | `Mesa` / `Voltar para a Mesa` |
| Ajuda `VoltarLink` `aria-label` | `Voltar para {aba}` (texto visível = nome da aba) |
| Região viva do tema | `Tema claro ativado — vale só neste aparelho.` · `Tema escuro ativado (padrão) — vale só neste aparelho.` |
| Papel no cabeçalho | `Mestre` · `Jogador` (omitido enquanto não conhecido) |
| Título de carregamento | `Campanha` (fallback de `Shells.jsx:199`; mantido) |

Vocabulário que **não** entra: «Configurações» visível na barra, «Tema» visível, «Aparência» no topo, «engrenagem», «dark/light», «ajuda/informações» juntos.

## 6 · Antes → depois (resumo executável)

| Ponto | Hoje (`app\web`) | Depois (contrato) |
|---|---|---|
| Ícone de configurações | `#i-engrenagem` = círculo + 8 raios (`index.html:63`) | `#i-engrenagem` com dentes, sem raios; distinto de `#i-sol` (IB2 desenha; IB4 troca o sprite) |
| Nome do `⚙` | `aria-label="Campanha"` (`Shells.jsx:205`) | `aria-label="Configurações da campanha"` + `aria-current` na rota |
| Nome do `?` | `aria-label="Ajuda"` (`Shells.jsx:202`) | mantém `Ajuda` + `aria-current` em `/ajuda` |
| Tema no shell da campanha | ausente (`Shells.jsx:194–208`) | `BotaoTema` na ordem tema → Ajuda → ⚙, para todos os papéis e telas |
| Tema fora da campanha | presente em `PublicShell:43` e `AuthShell:24` | mantido; mesma aparência/comportamento do novo botão do shell |
| Sync do tema | dois estados locais isolados (`Shells.jsx:17`, `Ajuda.jsx:17`) | um só estado compartilhado; os dois controles refletem a troca na hora |
| «< Mesa» | só na Ajuda (`VoltarLink` `Ajuda.jsx:48`) | + acima das sub-abas/kicker em Membros (mestre e jogador), Convites e Ajustes, em todos os estados |
| Papel no carregamento | «Jogador» para todos enquanto `papel` é `null` (`Shells.jsx:190`) | omitido até conhecer |
| Rolagem de `/conta` | `.ms-auth` min-height 100dvh sem scroller (`auth.css:34,44`) | `.ms-auth` flex na cadeia; `.ms-auth__principal` rola (`03-rolagem…`) |

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Fatos [V] e [M] que sustentam cada linha deste contrato

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Correção de rolagem por shell (seção 4.1/classe .ms-auth)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\04-fluxos-estados-copy-acessibilidade.md
 -> Fluxos F-01…F-08, estados e strings completas

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> Critérios TO-01…TO-33 que verificam este contrato

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\03-sprite-e-codigo-bruto.md
 -> Trechos literais citados (sprite, Shells, Ajuda, theme)
```
