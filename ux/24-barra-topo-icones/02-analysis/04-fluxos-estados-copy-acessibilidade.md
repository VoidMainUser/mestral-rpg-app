# 04 · Fluxos, estados, copy PT-BR e acessibilidade (barra de topo, tema, «< Mesa»)

> **Pergunta desta dimensão:** como o usuário percorre cada mudança na prática, o que vê em cada estado, com que palavras exatas, e como teclado/leitor de tela conduzem isso?
> **Atores:** M = mestre, J = jogador, C = conta (qualquer papel fora da campanha), V = visitante. **Viewports:** 360×800 e 1280×720, sempre nos 2 temas. **Notação:** `[V]` = fato do código (`01-inventario…`), `[M]` = medido na sonda, `[D]` = decisão desta análise.

## 1 · Fluxos (F-01…F-08)

### F-01 · Trocar o tema dentro da campanha (mestre ou jogador, qualquer aba) — novo
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Em `/c/:id/mesa` (ou Ficha/Combate/Caderno/Biblioteca/Ajuda/Membros/Convites/Ajustes), o topo mostra `[tema]` entre o título e o `?` (ordem tema → Ajuda → ⚙) | foco no `h1`/corpo depois de navegar; botão a 1 Tab do título | TO-06, TO-10, TO-21 |
| 2 | 1 toque/clique/Enter/Espaço no botão de tema | `html[data-tema="claro"]` entra/sai na hora; `localStorage["mestral.tema"]` = `claro`/`escuro`; `meta[theme-color]` acompanha; **nada navega nem recarrega** | TO-12, TO-13 |
| 3 | O ícone muda (lua ↔ sol), o `aria-label` passa a descrever a próxima ação; um anúncio educado «Tema claro ativado — vale só neste aparelho.» (ou «Tema escuro ativado (padrão) — vale só neste aparelho.») | foco permanece no botão; rascunho de mensagem/combate/formulário intacto | TO-14, TO-15 |
| 4 | F5/recarregar | tema escolhido aplicado **antes** do primeiro paint, sem piscar | TO-13 |
| 5 | Ir para outra tela do mesmo aparelho (outra aba, `/conta`, `/campanhas`, landing) | mesmo tema em todas | TO-07, TO-12 |

### F-02 · Trocar o tema fora da campanha (conta, campanhas, landing, auth, públicas) — já existe, mantido
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Em `/conta` (AuthShell), `/campanhas` (PublicShell), landing, `/entrar`, `/criar-conta`, `/convite/…`, legais | botão de tema no cabeçalho no mesmo lugar de hoje (`auth.jsx:24`, `Shells.jsx:43`) | TO-07, TO-31 |
| 2 | 1 toque/clique | mesmo contrato do F-01 (ícone/aria/ação/persistência) | TO-12…TO-15 |
| 3 | Navegar para dentro de uma campanha | tema continua o mesmo no shell da campanha | TO-12 |

### F-03 · Dois controles do mesmo ajuste: topo ↔ Ajuda → Aparência
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Abrir Ajuda (`?`) → primeiro bloco «Este dispositivo» → segmented «Escuro | Claro» (`Ajuda.jsx:56–59`) | header mostra o botão de tema (a Ajuda é CampaignShell); segmented com `aria-pressed` no atual | TO-14 |
| 2 | Tocar no botão do **topo** | `html[data-tema]` muda; o ícone do topo atualiza; o segmented troca o `aria-pressed` e o texto `#tema-status` (mesmo render); `localStorage` atualizado; **sem** toast duplicado | TO-14 |
| 3 | Tocar no **segmented** «Claro»/«Escuro» | tema muda; `aria-pressed` migra; o **ícone e o `aria-label` do botão do topo** atualizam na hora; o toast/status da Ajuda continua como hoje (`Ajuda.jsx:26–30`) | TO-14, TO-15 |
| 4 | Sair da Ajuda e voltar | estado coerente nos dois; sem flash | TO-13, TO-14 |

### F-04 · Ir às configurações pelo `⚙` e voltar com «< Mesa» (mestre)
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Em qualquer aba, tocar `⚙` (ícone de engrenagem com dentes; `aria-label="Configurações da campanha"`) | navega para `/c/:id/campanha` (Membros) | TO-01, TO-05, TO-06 |
| 2 | Tela Membros (mestre) | «< Mesa» é o **primeiro** item do `<main>`, acima das sub-abas Membros/Convites/Ajustes; `⚙` no topo ganha `aria-current="page"` (pelo `pathname`, §4.2); `?` e tema continuam | TO-09, TO-17, TO-18 |
| 3 | Trocar para Convites ou Ajustes | «< Mesa» continua no mesmo lugar acima das sub-abas; `⚙` segue atual; a aba ativa das sub-abas muda | TO-17, TO-09 |
| 4 | Tocar «< Mesa» | vai para `/c/:cid/mesa`; foco vai para o início do conteúdo da Mesa (padrão de troca de tela, AC-016); 0 toast; histórico permite voltar | TO-17, TO-19 |
| 5 | Alternativa: usar `← Campanhas` do cabeçalho | sai da campanha para `/campanhas` (não é o mesmo destino; rótulo distinto) | TO-18 |

### F-05 · Jogador nas configurações (`⚙` → só Membros) e voltar
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Jogador toca `⚙` | abre `/c/:id/campanha` (Membros) — **sem sub-abas** (`Campanha.jsx:226`) | TO-08 |
| 2 | Conteúdo | «< Mesa» acima do kicker «Campanha · Membros» / `h1`; bloco «Sair da campanha» segue no fim; `?`, tema e `← Campanhas` no topo; `⚙` atual | TO-08, TO-17, TO-18 |
| 3 | Tocar «< Mesa» | volta à Mesa da mesma campanha | TO-17 |
| 4 | Tentar `/c/:id/campanha/convites` ou `/ajustes` pela URL | guarda existente devolve à Mesa com aviso «Só o mestre da mesa faz isso.» (`router.js:165–177`) — não muda | TO-08 |

### F-06 · Ajuda a partir de qualquer aba e volta (regra preservada)
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Em Mesa, Ficha, Combate, Caderno ou Biblioteca, tocar `?` | `/c/:id/ajuda`; `?` no topo ganha `aria-current="page"`; a Ajuda guarda a origem (`App.jsx:178–180`) | TO-06, TO-09 |
| 2 | Topo da Ajuda | `VoltarLink` com o nome da aba de origem (ex.: «Ficha»), `aria-label="Voltar para Ficha"` | TO-19 |
| 3 | Abrir Ajuda de dentro das configurações (`⚙` → `?`) | `App.jsx:178–180` grava origem `campanha`; o `VoltarLink` **normaliza a origem**: texto «Mesa», `aria-label="Voltar para a Mesa"`, destino `/c/:id/mesa` (não `/c/:id/campanha` — hoje `Ajuda.jsx:48` monta `/campanha`; corrigir no IB4, REV16-01). `?` no topo é o atual (pelo pathname); `⚙` **não** é atual; nenhuma das 5 abas fica marcada no dock/barra (`aba='campanha'`, `Ajuda.jsx:47`) — aceitável | TO-19, TO-09 |
| 4 | Tocar o `VoltarLink` | volta à rota de origem (ou à Mesa, se a origem foi `campanha`): `location.pathname` = `/c/:id/{aba}` ou `/c/:id/mesa` — **nunca** `/c/:id/campanha`; foco no conteúdo (AC-016) | TO-19 |

### F-07 · Teclado: percorrer a barra de topo e o «< Mesa»
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Primeiro Tab da página | «Pular para o conteúdo» (skip-link) visível e focável; ativa e leva ao `<main id="conteudo">` | TO-21, TO-27 |
| 2 | Tabs seguintes (shell da campanha) | `← Campanhas` → **tema** → `? Ajuda` → `⚙ Configurações da campanha` → (banner, se tiver botão) → «< Mesa» (se configurações) → sub-abas (um só Tab) → `h1` → conteúdo | TO-21, TO-18 |
| 3 | Em cada botão | Enter/Espaço ativam; o anel de foco é visível nos 2 temas; o botão do tema alterna sem perder o foco; nenhum elemento só-ícone sem nome | TO-21, TO-22, TO-23 |
| 4 | Shift+Tab | percorre a ordem inversa; não há armadilha; o foco nunca fica invisível | TO-21 |

### F-08 · Preferência do dispositivo: padrão, storage bloqueado, preferência do SO
| Passo | Ação | Estado / foco | Critério |
|---|---|---|---|
| 1 | Dispositivo virgem, `prefers-color-scheme: light` no SO | o app abre **escuro** (padrão); o botão mostra lua, `aria-label="Mudar para o tema claro"` | TO-13 |
| 2 | `localStorage` indisponível (ex.: navegação privada que lança) | tocar o tema alterna na sessão atual (atributo `data-tema` e ícone mudam), sem erro não tratado; ao recarregar, volta ao escuro (nada salvo) | TO-16 |
| 3 | Recarregar com `mestral.tema=claro` salvo | `<html data-tema="claro">` já no primeiro paint (`/tema.js`, `index.html:41`); botão mostra sol | TO-13 |

## 2 · Estados e casos de borda (matriz)

| Estado / borda | Onde | O que o usuário vê | Regra |
|---|---|---|---|
| **Padrão (escuro)** | todo o app | lua no botão; `aria-label="Mudar para o tema claro"` | TO-13 |
| **Claro ativo** | todo o app | sol no botão; `aria-label="Mudar para o tema escuro"`; `data-tema="claro"` | TO-04/05, TO-12 |
| **Hover** (mouse) | 3 botões do topo, «< Mesa» | realce discreto; **não** é a única pista (toque/teclado funcionam igual) | TO-23 |
| **Foco (teclado)** | idem | anel visível 2 px no token de foco, contraste AA nos 2 temas | TO-21 |
| **Pressionado** | idem | feedback momentâneo; não altera layout | TO-23 |
| **Destino atual** (`aria-current="page"`) | `?` na Ajuda; `⚙` em Membros/Convites/Ajustes | derivado do **`pathname`** (nunca da prop `aba`: na Ajuda `aba={origem}` pode ser `campanha` e o `⚙` continua sem `aria-current`); marca visual além de cor (barra/peso/contorno); continua clicável; não some da barra | TO-09, TO-23, TO-24 |
| **Campanha carregando** | shell da campanha | título «Campanha» (ou nome em cache); **sem papel**; tema/`?`/`⚙` presentes; conteúdo com esqueleto | TO-11 |
| **Erro ao carregar campanha** | shell | idem; o `⚙` continua levando a `/c/:id/campanha` (que mostra o próprio erro) e «< Mesa» disponível se estiver em configurações | TO-11, TO-32 |
| **Offline** | shell | banner «Sem conexão…» (`Shells.jsx:132–137`) continua entre header e conteúdo; tema funciona (é local); `?`/`⚙`/«< Mesa» funcionam com o que houver em cache | TO-12, TO-32 |
| **Campanha arquivada** | shell | banner «Campanha arquivada…» (já existe); barra inalterada | TO-32 |
| **Banner de nova versão / reconectando / limite** | shell | não rouba foco (`role=status`, aria-live); header permanece | TO-32 |
| **Nome de campanha longo (80+ chars, sem espaços)** | header | título truncado com `…` em 1 linha; papel legível; sem overflow horizontal em 360 | TO-10 |
| **Nome jogador/mestre** | `<small>` do header | «Mestre» ou «Jogador»; omitido até saber | TO-11 |
| **Preferência do SO** (`prefers-color-scheme`) | todo o app | ignorada para o tema automático; só texto/labels não mudam | TO-13 |
| **`prefers-reduced-motion: reduce`** | troca de tema | sem animação/transição; troca instantânea | TO-23 |
| **Zoom 200% / fonte maior** | `/conta`, topo | conteúdo continua alcançável por rolagem; header não estoura a largura (alvos ≥ 44) — `[NV]` se não medido | TO-26, TO-27 |
| **`localStorage` lança** | todo | alterna na sessão; sem erro; F5 volta ao escuro | TO-16 |
| **Sessão sem permissão em rota de configuração** | jogador na URL | guarda devolve à Mesa com aviso (existente); «< Mesa» não fica em loop com o aviso | TO-08 |
| **Status 401 (sessão expirada)** | qualquer rota | redirect existente para `/entrar?motivo=sessao…`; o botão de tema do AuthShell continua lá | TO-31 |

## 3 · Copy PT-BR (literal)

### 3.1 · Nomes acessíveis e títulos (obrigatórios; mudam de «Campanha» para «Configurações da campanha»)
| Elemento | Atributo | Texto exato |
|---|---|---|
| Botão tema (estado escuro) | `aria-label` | `Mudar para o tema claro` |
| Botão tema (estado claro) | `aria-label` | `Mudar para o tema escuro` |
| Botão tema (estado escuro) | `title` | `Tema escuro — toque para claro` (literal única, a atual de `Shells.jsx:25`) |
| Botão tema (estado claro) | `title` | `Tema claro — toque para escuro` (literal única, a atual de `Shells.jsx:25`) |
| Botão Ajuda | `aria-label` | `Ajuda` |
| Botão Configurações | `aria-label` | `Configurações da campanha` |
| Voltar ao hub | `aria-label` | `Voltar para Campanhas` (existente) |
| «< Mesa» | texto visível / `aria-label` | `Mesa` / `Voltar para a Mesa` |
| Voltar da Ajuda | texto visível / `aria-label` | `{nome da aba de origem}` / `Voltar para {aba}` — origem `campanha` (configurações) normaliza para `Mesa` / `Voltar para a Mesa` (destino `/c/:id/mesa`) |
| Link marca (fora do shell) | `aria-label` | `Mestral — início` (existente) |

### 3.2 · Anúncios (região viva, uma vez por troca)
| Situação | Texto (pt-BR) |
|---|---|
| Passou para claro pelo botão do topo | `Tema claro ativado — vale só neste aparelho.` |
| Passou para escuro pelo botão do topo | `Tema escuro ativado (padrão) — vale só neste aparelho.` |
| Já existe no segmented da Ajuda (`#tema-status`) | `Claro selecionado — vale só neste aparelho.` · `Escuro selecionado (padrão) — vale só neste aparelho.` (manter) |
| Toast da Ajuda (`Ajuda.jsx:29`) | manter como está (o botão do topo **não** dispara toast) |

> Para o anúncio do topo, o IB2/IB4 podem usar as mesmas frases de `#tema-status` se preferirem uma só redação; o importante é: (a) uma vez por troca, (b) `role="status"`/`aria-live="polite"`, (c) não no carregamento, (d) pt-BR de aparelho, não de API.

### 3.3 · Textos proibidos / evitar
- **`Campanha`** sozinho no `aria-label` do `⚙` (ambíguo com o nome do produto/da campanha) — usar `Configurações da campanha`.
- **`Tema`**, **`Aparência`**, **`Configurações`** como rótulo visível no topo (só ícone; a tela de Ajuda mantém o título «Aparência» dentro do bloco).
- **`Modo escuro` / `dark` / `light` / `theme`** em qualquer string.
- Nomes de rota/API como texto de tela (ex.: `/campanha`, `mestral.tema`) fora das notas técnicas (as notas de Ajuda podem citar `mestral.tema` como já fazem).
- Ícones com `title` técnico do tipo «i-engrenagem»; `title` é texto humano da ação.

## 4 · Acessibilidade (foco, Tab, aria, teclado)

### 4.1 · Ordem de foco no shell da campanha (normal)
```
skip-link «Pular para o conteúdo»
→ ← Campanhas (Voltar para Campanhas)
→ [tema]
→ ? Ajuda
→ ⚙ Configurações da campanha
→ (botões de banner, se existirem)
→ [< Mesa]                       ← só em Membros/Convites/Ajustes
→ sub-abas do mestre (um só Tab; ←/→/Home/End entre as abas; aria-selected)
→ h1
→ conteúdo da tela
→ (compositor / ação primária, onde houver)
→ dock de 5 abas (celular) / (desktop: abas antes do conteúdo, já hoje)
```
- O header **antes** do conteúdo (ordem DOM = ordem visual). Não mover o tema para depois do `main` (seria um «salto» de foco).
- No desktop, a barra de abas do topo fica em `Shells.jsx:209` (depois do header, antes do main) — a ordem natural do DOM já é header → abas → banner → main? **Hoje** o DOM é header → `AbasDesktop` (display:none no celular, block no desktop) → `.app-banners` → `<main>` (`Shells.jsx:194–215`). Logo no desktop o Tab é `header → abas → banner → main`; no celular as abas são o dock no fim. **Não alterar** essa ordem (AC-013); os 3 botões do topo entram no header, entre o título e o banner. Declarar na AC-013 emendada (IB3).
- No celular (onde o `<main>` vem antes do dock no DOM), o `<main>` é o 3º grande bloco; o «< Mesa» é o primeiro focável dentro dele — antes da tablist das sub-abas (`SubAbas` `ui.jsx:146–180`).

### 4.2 · Atributos e contratos
| Controle | Elemento/role | `aria-label`/texto | Estado | Decisão |
|---|---|---|---|---|
| Tema | `<button type="button">` | ação (claro/escuro) | **sem `aria-pressed`** no botão único; o estado é o ícone + o nome da ação | DT-03; TO-15/22 |
| Ajuda | `<a href="/c/:id/ajuda">` | `Ajuda` | `aria-current="page"` quando o `pathname` é `/c/:id/ajuda` | DT-05 |
| Configurações | `<a href="/c/:id/campanha">` | `Configurações da campanha` | `aria-current="page"` pelo `pathname` em `/campanha`, `/campanha/convites`, `/campanha/ajustes` — **nunca** na Ajuda (mesmo com `aba='campanha'`) | DT-05 |
| «< Mesa» | `<a href="/c/:id/mesa">` (mesma anatomia de `VoltarLink`) | texto `Mesa` + `aria-label="Voltar para a Mesa"` | — | DT-04 |
| Sub-abas | `role="tablist"` + `<a role="tab" aria-selected>` (já em `SubAbas`) | nome da aba | selecionada/`tabindex` (já existe) | manter |
| Segmentado Ajuda | `role="group"` + 2 `<button aria-pressed>` (já) | `Aparência: Escuro (padrão) ou Claro` (já) | `aria-pressed` por opção | manter e sincronizar |
| Ícones | `<svg class="ms-icone" aria-hidden="true" focusable="false">` (`ui.jsx:4–9`) | — | decorativos | manter |

- `aria-current="page"` em link para a própria página é o padrão WAI-ARIA; não usar `aria-disabled` nem `disabled` (o link continua navegável e a barra fica estável).
- Não usar `role="tab"` no tema/Ajuda/⚙ (não são abas; a tablist é só das sub-abas de Campanha e das sub-abas de Caderno/Biblioteca).
- O nome do botão de tema **muda com o estado**; ao ativar, o foco permanece nele e o leitor de tela ouve o novo nome na próxima exploração; o anúncio da troca vem da região viva (não mover o foco para ela).
- `aria-live` do anúncio: um único nó no shell (não um por botão); limpar/reusar o nó para que a mesma frase seja anunciada de novo se a pessoa alternar duas vezes.
- **Sem hover-only:** tudo funciona por toque/Enter/Espaço; `title` só ajuda o mouse e não é a única pista.
- **`prefers-reduced-motion`:** a troca do tema não anima; ícone troca instantaneamente; a regra global `html.tema-trocando *{transition:none}` (`app.css:427`) e o bloco de reduced motion (`auth.css:192–196`, `ds.css:1098`) permanecem.
- **Contraste AA (do UI):** botões só-ícone precisam de contraste ≥ 3:1 do ícone/borda contra o fundo do cabeçalho e o anel de foco ≥ 3:1 nos 2 temas; o estado atual (`aria-current`) não pode ser só cor (AC-019/AC-021; medir no IB2/IB6).

### 4.3 · Leitor de tela — o que deve ser anunciado
- Ao entrar numa tela da campanha, o usuário encontra no header: «Voltar para Campanhas, link» · «Mudar para o tema claro, botão» · «Ajuda, link» · «Configurações da campanha, link» (o atual com «página atual»).
- Na Ajuda: «Ajuda, link, página atual» — o `⚙` **nunca** é anunciado como página atual na Ajuda, mesmo vindo das configurações (`aba='campanha'`); nas configurações: «Configurações da campanha, link, página atual».
- Em configurações (mestre): «Voltar para a Mesa, link» antes das abas «Membros, aba selecionada» etc.
- O `aria-label` em pt-BR é a fonte; o `svg` é ignorado (`aria-hidden`). **NVDA/VoiceOver/TalkBack reais: `[NV]`** — o IB6/IB5 registra o que testou (TO-24); fallback objetivo: árvore de acessibilidade do Chromium via CDP (role, name, current, pressed) no relatório.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> De onde saem os fatos [V] dos fluxos (linhas, shells)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> Contrato de rótulos, ordem, estados e tema (DT-01…DT-07)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-01…TO-33 referenciados em cada fluxo/estado

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md
 -> Onde as strings/atributos devem ser aplicados (app\web, ux\03, ux\04…08)
```
