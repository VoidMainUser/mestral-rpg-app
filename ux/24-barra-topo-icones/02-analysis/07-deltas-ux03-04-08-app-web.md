# 07 · Deltas explícitos — `ux\03`, `ux\04…08`, `ux\19…22`, `app\web`, `decisoes` e `ux\25`

> **Pergunta desta dimensão:** o que exatamente muda em cada artefato, onde, e o que **não** muda?
> **Fronteira do IB1:** este card **não** editou nada fora de `ux\24-barra-topo-icones\`. Todos os deltas abaixo são instruções para o IB2 (UI), IB3 (artefatos + `ux\08`), IB4 (implementação) e IB5 (debug).
> **Legenda:** `[add]` incluir · `[chg]` alterar (o que era → o que vira) · `[del]` remover cláusula · `[keep]` confirmar que não muda.

## 1 · `ux\03-arquitetura-informacao.md` (IA) — deltas

| Onde | Ação | Delta |
|---|---|---|
| `§2.2` diagrama ASCII do shell da campanha | `[chg]` | No cabeçalho, onde lê `│ [?] Ajuda │ [⚙] Campanha`, passa a ler `│ [tema] │ [?] Ajuda │ [⚙] Configurações` — nota: «3 botões só-ícone à direita; tema (lua/sol) em todos os shells; `⚙` = configurações da campanha (não “Campanha”)». No bloco «SEGUNDO NÍVEL pelo CABEÇALHO», abaixo de `⚙ Campanha`, registrar: «`< Mesa` acima das sub-abas em Membros/Convites/Ajustes (mestre e jogador)». |
| `§3.6` «Segundo nível pelo cabeçalho» | `[chg]` | Trocar `aria-label="Campanha"` por `aria-label="Configurações da campanha"`; dizer que `?` e `⚙` usam `aria-current="page"` **derivado do pathname** (nunca da prop `aba`: na Ajuda `aba={origem}` pode ser `campanha`) quando são o destino; acrescentar a regra do «< Mesa» (texto, destino, posição acima das sub-abas, **não sticky**, também no jogador e nos estados) e a da Ajuda: `origem='campanha'` normaliza para texto «Mesa» + destino `/c/:id/mesa` (não só o rótulo). |
| `§6.4` «Este dispositivo → Aparência» | `[chg]` do racional | O controle **continua** em Ajuda (segmented `Escuro | Claro`, `aria-pressed`, primeiro bloco), **mas** o botão de tema passa a existir também no cabeçalho de todos os shells (decisão do dono, 31/12/2026). Reescrever a tabela «Por que em Ajuda, e não no cabeçalho?»: o tema agora tem **os dois** lugares; o cabeçalho dá o 1 toque em qualquer tela (inclusive campanha), a Ajuda mantém o bloco de preferências com o segmented; os dois ficam sincronizados. Remover a frase «nenhum controle novo fora de Ajuda». |
| `§9.1` (360) e `§9.2` (1280) | `[chg]` | Tabela «Medidas de 360×800» — Cabeçalho: de «3 alvos 44×44 (←, ?, ⚙)» para **4 alvos 44×44 (←, tema, ?, ⚙)** + título com elipse; registrar o respiro ≥ 8 px e a ordem tema → Ajuda → ⚙. No ASCII de Mesa/Combate, acrescentar `[tema]` antes de `?`. No 1280: ← Campanhas com texto + 3 botões só-ícone; `< Mesa` acima das sub-abas nas configurações. |
| `§9.4` acessibilidade | `[chg]` | Ordem de foco: skip-link → header (`← Campanhas`, **tema**, `?`, `⚙`) → banner → «< Mesa» (configurações) → sub-abas (desktop: abas do topo antes do conteúdo, como hoje) → conteúdo. Nomes: `Mudar para o tema claro/escuro`, `Ajuda`, `Configurações da campanha`, `Voltar para a Mesa`. |
| `§11` rastreabilidade | `[add]` | Linha: «Dono 31/12/2026 (topo/ícones/tema/< Mesa/rolagem) → IB1 `ux\24-barra-topo-icones` → `TO-01…TO-33` → ADR-0009 (emenda §5) / ADR-0001 (item 3)». |
| `§12` «não decidido aqui» | `[chg]` | Onde fala do botão de tema no cabeçalho como descartado, remeter à emenda do IB1: agora é decisão aprovada (tema no header + segmented). |

## 2 · `ux\04-wireframes` — deltas

- **Sem novas telas** (contagem de telas do `ux\04` não muda).
- `[chg]` **Cabeçalho de todas as telas do shell da campanha** (Mesa, Ficha, Combate, Caderno, Biblioteca, Ajuda, Membros, Convites, Ajustes): desenhar o botão de tema (sol/lua) entre o título/papel e o `?`; manter `← Campanhas`; `⚙` continua. Rotular o `⚙` como «Configurações».
- `[add]` **«< Mesa» acima das sub-abas** nos wireframes de Membros (mestre), Convites e Ajustes; e **acima do kicker** em Membros do jogador (sem sub-abas). Mesmo padrão do `VoltarLink` da Ajuda (seta + «Mesa»).
- `[chg]` **Ajuda (A1)**: bloco «Este dispositivo → Aparência» permanece; acrescentar a nota de que o tema também está no botão do topo e os dois ficam sincronizados; `VoltarLink` volta à aba de origem e, vindo das configurações (`origem='campanha'`), normaliza para «Mesa» + destino `/c/:id/mesa` (não `/c/:id/campanha`).
- `[keep]` Ajuda, 5 abas, dock; nada de 6ª aba.
- `[add]` Legenda/Decisões do wireframe: registra a decisão do dono (3 botões no topo + < Mesa nas configurações) e a emenda do ADR-0009 §5 (o controle em Ajuda permanece).

## 3 · `ux\05-design-system` — deltas

| Item | Delta |
|---|---|
| **Ícones do sprite** | `[chg]` **`#i-engrenagem`** redesenhado (dentes + furo; sem raios; distinto de `#i-sol` em 20 px). `[keep]` `#i-sol`, `#i-lua`, `#i-seta-esquerda`. `[rev]` `#i-ajuda` — revisar contorno se necessário, mantendo o `?` legível em 20 px. Catálogo/DS recebe o antes → depois dos 4 glifos (print 2× em `ux\24\03-dossiers\icones-topo-atuais-2x.png` como referência do problema). |
| **Componente do botão de topo** | `[add]` especificação do botão só-ícone de cabeçalho (44×44, `aria-label`, `title`, estados hover/foco/pressionado/`aria-current`, contraste AA nos 2 temas), reutilizando `.ms-btn`/`.ms-btn--secundario`/`.ms-btn--icone` e `pub-tema`; não criar dois componentes visuais diferentes entre shell público/auth e campanha. |
| **«< Mesa»** | `[keep]` anatomia do `VoltarLink`/`.voltar-link` (`app.css:157`); só confirmar o uso nas configurações. |
| **Rolagem** | `[add]` registrar o **padrão de shell com scroller no `<main>`** (regras R-01…R-08 de `03-rolagem…`) como regra do DS/layout: `body` fixo, shell flex, `main` com `min-height:0; overflow-y:auto`. Pode ser uma nota/regra, não um componente novo. |
| **Contraste/alvos** | `[add]` os 3 botões do topo + estado atual + «< Mesa» entram nas tabelas medidas nos 2 temas (o IB2 mede e publica; 0 falhas AA). |
| `[keep]` | tokens `--altura-cabecalho: 56px`, `--alvo-min: 44px`, `--cor-foco`, paleta escura/clara; nenhum token novo obrigatório (só se o IB2 precisar para o estado atual/realce e justificar). |

## 4 · `ux\06-mockups` e `ux\07-prototipo` — deltas

- `ux\06`: atualizar os quadros do shell da campanha (header com 3 botões), das configurações («< Mesa» acima das sub-abas/kicker) e da Ajuda (tema no topo + segmented sincronizado), nos 2 temas e 360/1280; **não** criar telas novas.
- `ux\07`: protótipo funcional passa a (a) ter o botão de tema no shell da campanha; (b) usar o novo `#i-engrenagem`; (c) mostrar `< Mesa` em Membros/Convites/Ajustes (M e J); (d) manter os dois controles de tema sincronizados; (e) refletir a correção de rolagem do AuthShell (se o protótipo replica o CSS) e o papel omitido no carregamento; (f) manter as rotas atuais (nenhuma rota nova).
- Rotas do protótipo: **49 + 404 inalteradas** (`ux\07\README.md`).

## 5 · `ux\08-criterios-aceite.md` — deltas

1. **Nova seção** (ex.: `§2.1.6 Barra de topo, tema global e «< Mesa» — IB1`) com **TO-01…TO-33** copiados de `06-criterios-aceite-to.md` (mesma numeração; o prefixo `TO` é do card). Na matriz AC ↔ tela do `§3.15`, acrescentar o bloco `IB1 — TO-01…TO-33` e atualizar as contagens (310 → **343** ACs; 33 novos). Na capa/contagem do documento, refletir.
2. **Emendar AC-013** (ordem de foco): onde diz `skip-link → cabeçalho (← Campanhas · ? · ⚙ só GM)`, passa a `skip-link → cabeçalho (← Campanhas · tema · ? Ajuda · ⚙ Configurações da campanha, para todos) → banner → < Mesa (só nas configurações) → conteúdo/abas`. (O `⚙` já é de todos desde DM-02; a emenda adiciona o tema e o «< Mesa».)
3. **Emendar AC-024** (tema): **remover** a cláusula «**nenhum** botão de tema no cabeçalho» e o «6ª aba» mantém-se; o critério passa a exigir: «controle de tema em Ajuda → Aparência **e** botão de tema em todos os cabeçalhos (TO-06/TO-07/TO-12/TO-14); sem 6ª aba». Referenciar a decisão do dono de 31/12/2026 e a emenda do ADR-0009 §5.
4. **Emendar AC-017** (nome acessível anuncia o valor atual): acrescentar o botão de tema (nome = ação) e o segmented; separar o caso `aria-pressed` (segmented) do caso sem `aria-pressed` (botão único) — remeter a TO-15/TO-22.
5. **Emendar AC-016** (skip-link/foco no título): incluir a regra de rolagem (o foco no `h1` não pode ficar sob sub-abas sticky; R-07/TO-27).
6. **Roteiro (Parte 3):** novos passos **P-78** (tema em 1 toque em todo o app + sincronia + persistência/sem flash; TO-12…TO-16), **P-79** (ícones e reversão de confusão: engrenagem × sol, `?`; TO-01…TO-05), **P-80** («< Mesa» nas configurações M e J, estados, Tab; TO-17…TO-20, TO-21/22), **P-81** (rolagem `/conta` + varredura de telas do IB5; TO-25…TO-30). Ligar P-78…P-81 aos ACs; marcar o que é `[NV]` (TO-24/TO-30).
7. **Seção 3.12 (Tema claro)** do roteiro: atualizar P-58 (o controle de tema agora também está no header; conferir os dois) e P-60 (F5 nos 2 temas nos dois controles).
8. **Nota de proveniência** no topo do `ux\08` (como nas rodadas anteriores): «IB1 (31/12/2026) acrescenta TO-01…TO-33 e emenda AC-013/AC-016/AC-017/AC-024; total 343».

## 6 · `ux\19-landing`, `ux\20-landing-ui`, `ux\21-conta-membros`, `ux\22-conta-membros-ui` — deltas

| Artefato | Delta |
|---|---|
| `ux\19`, `ux\20` (landing) | `[keep]` já têm botão de tema no topo (PublicShell); nenhuma mudança de desenho. Registrar que o botão de tema da landing é o mesmo componente do shell da campanha (mesmo rótulo/ação) — coerência de TO-22/TO-33. |
| `ux\21-conta-membros` (M1) | `[chg]` CM-03/CM-04 (Membros mestre/jogador): acrescentar «< Mesa» acima das sub-abas (mestre) / acima do kicker (jogador) no desenho e na copy; substituir `aria-label="Campanha"` por `Configurações da campanha` nas menções ao `⚙`; `[add]` à `01-onde-vive…` a nota de que o tema agora está no header do shell; `[fix]` MC/AC que descreviam `⚙` como «Campanha». |
| `ux\22-conta-membros-ui` (M2) | `[chg]` quadros CM-03/CM-04 e telas `membros-mestre.html` / `membros-jogador.html`: incluir «< Mesa» e o botão de tema no header do shell; `[chg]` o desenho/afirmação de que `/conta` rolava — a correção de rolagem do IB5 passa a valer no artefato (o quadro de `/conta` deve ter a página rolável até o bloco de perigo; ver `03-rolagem…`); `[keep]` resto de CM-01/CM-02/CM-05/CM-OG. |
| `ux\24` (este) | Fonte de todos os deltas acima. |

## 7 · `app\web` — deltas por arquivo (para IB4/IB5; não aplicados pelo IB1)

### 7.1 · `app\web\index.html` (sprite)
| Linha | Delta |
|---|---|
| `:63` `#i-engrenagem` | `[chg]` **redesenhar**: engrenagem com dentes + furo central, sem a composição círculo r=4 + 8 raios; mesmo `viewBox="0 0 24 24"`, traço `currentColor` herdado de `.ms-icone`. O SVG final é do IB2 (`ux\25`). |
| `:62` `#i-ajuda` | `[keep]` (ou `[chg]` leve, se o IB2 revisar o contorno; `?` continua legível). |
| `:69` `#i-sol`, `:70` `#i-lua`, `:61` `#i-seta-esquerda` | `[keep]`. |
| Sprite | `[keep]` ids `#i-…` e markup `.ms-sprite`; nenhum símbolo novo obrigatório. |

### 7.2 · `app\web\src\components\Shells.jsx`
| Linha(s) | Delta |
|---|---|
| `:16–30` `BotaoTema` | `[chg]` estado compartilhado (ver `theme.js` abaixo) em vez de `useState` isolado; manter ícone = tema atual; `aria-label` de ação e `title` com a **literal única** de `Shells.jsx:25` (`Tema escuro — toque para claro` no escuro / `Tema claro — toque para escuro` no claro; tabela `04` §3.1; REV16-04); **sem** `aria-pressed`; `[add]` região viva única do anúncio (`role="status"`, visualmente oculta) — pode ser um componente `AnuncioTema` montado uma vez no shell que tem o botão. |
| `:189–190` `papel` | `[chg]` `const papel = gm ? 'Mestre' : camp.papel === 'player' ? 'Jogador' : ''` (omitir `<small>` quando vazio); nunca mostrar «Jogador» enquanto `camp.papel` é `null` (carregando/erro). |
| `:202–207` header | `[chg]` inserir `<BotaoTema />` **antes** do link Ajuda; manter ordem visual/DOM tema → Ajuda → ⚙; `[chg]` o `⚙` recebe `aria-label="Configurações da campanha"`; `[add]` `aria-current` **derivado do pathname, nunca da prop `aba`** (REV16-02): importar `rotaAtualPath` de `router.js:111–113` (`:3` já importa `navegar`), `const path = rotaAtualPath().split('?')[0]`; no `?`: `aria-current={/\/ajuda\/?$/.test(path) ? 'page' : undefined}`; no `⚙`: `aria-current={/\/c\/[^/]+\/campanha(\/(convites|ajustes))?\/?$/.test(path) ? 'page' : undefined}`. **Não** usar `aba === 'ajuda'`/`aba === 'campanha'`: a Ajuda passa `aba={origem}` (`Ajuda.jsx:47`) e, vinda de Membros, `origem='campanha'` marcaria o `⚙` na tela de Ajuda. |
| `:239–245` `VoltarLink` | `[add]` prop opcional `ariaLabel` → `aria-label={ariaLabel}` no `<a>` (para «Mesa» e para a Ajuda); ícone continua decorativo. |
| `:32–50` / `PublicShell:43` | `[keep]` `<BotaoTema />` depois de `{direita}` (em `/campanhas`: avatar → tema). |

### 7.3 · `app\web\src\theme.js`
| Linha(s) | Delta |
|---|---|
| `:23–30` `definirTema` | `[add]` notificar assinantes depois de gravar/aplicar (ex.: `window.dispatchEvent(new CustomEvent('mestral:tema', { detail: valor }))` ou um `Set` de listeners exportado com `assinarTema(fn)`); manter `localStorage` e o `tema-trocando` de 320 ms. |
| `:32–34` `temaAtual` | `[keep]` (fonte: `documentElement.dataset.tema`). |
| novo | `[add]` `assinarTema(fn)` (ou equivalente) que chama `fn(temaAtual())` na inscrição e a cada `definirTema`; retorna cleanup. **Sem** segunda fonte de verdade. |

### 7.4 · `app\web\src\screens\Ajuda.jsx`
| Linha(s) | Delta |
|---|---|
| `:7`, `:17`, `:26–30` | `[chg]` consumir `assinarTema` (ou hook compartilhado) em vez de `useState` local; `trocar()` continua chamando `definirTema` + toast/status como hoje; quando a troca vier do botão do topo, o `aria-pressed` e `#tema-status` atualizam pelo mesmo estado. |
| `:18–21`, `:48` `origem`/`VoltarLink` | `[chg]` **normalizar a origem, não só o rótulo (REV16-01):** `origem === 'campanha'` → texto visível «Mesa», `to={'/c/' + camp.cid + '/mesa'}`, `ariaLabel="Voltar para a Mesa"`; nas 5 abas → texto `{nomeOrigem}`, `to={'/c/' + camp.cid + '/' + origem}` e `ariaLabel={'Voltar para ' + nomeOrigem}`. Hoje `:21` só resolve o texto («Mesa») e `:48` monta `/c/:cid/campanha` → consertar o destino (ou normalizar `origem` na leitura de `:18–21`). `[keep]` `aba={origem}` em `:47` (barra/dock sem aba marcada quando `campanha` — aceitável; o `aria-current` não usa `aba`, ver §7.2). |
| `:56–60` segmented | `[keep]` `aria-pressed` por opção e `#tema-status`. |

### 7.5 · `app\web\src\screens\Campanha.jsx`
| Linha(s) | Delta |
|---|---|
| `:2` imports | `[add]` `VoltarLink` (já exportado em `Shells.jsx:239`). |
| `:209` (Membros carregando) | `[add]` `<VoltarLink to={'/c/' + camp.cid + '/mesa'} ariaLabel="Voltar para a Mesa">Mesa</VoltarLink>` **antes** de `<SubCampanha ativo="membros" />`. |
| `:211–218` (Membros erro) | `[add]` o mesmo antes de `<SubCampanha ativo="membros" />`. |
| `:225–226` (Membros principal) | `[add]` o mesmo **antes** de `{gm ? <SubCampanha ativo="membros" /> : null}` — vale para M e J (no J aparece acima do kicker/h1, sem sub-abas). |
| `:537` e `:540–541` (Convites) | `[add]` o mesmo antes de `<SubCampanha ativo="convites" />` (loading e principal). |
| `:685–686`, `:693`, `:740–741` (Ajustes) | `[add]` o mesmo antes de `<SubCampanha ativo="ajustes" />` (offline, loading e principal). |
| `:769` nota do tema | `[keep]` continua verdadeira (tema é do aparelho, não ajuste de campanha); pode citar o botão do topo se o IB3 quiser. |

### 7.6 · `app\web\src\styles\auth.css` + `components\auth.jsx` (rolagem — IB5)
| Linha(s) | Delta |
|---|---|
| `auth.css:34` `.ms-auth` | `[chg]` `display:flex; flex-direction:column; flex:1 1 0; min-height:0; height:100%; background…; container-type:inline-size;` (remover `min-height:100dvh`). |
| `auth.css:35–39` `.ms-auth-topo` | `[add]` `flex:none;`. |
| `auth.css:44` `.ms-auth__principal` | `[chg]` `flex:1 1 0; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior-y:contain; width:100%; padding:var(--esp-4);` — manter `:69–77` (`@container`) e `:192–196` (reduced motion). |
| `auth.jsx:8–49` | `[keep]` DOM do `AuthShell` (header + `<main id="conteudo">` irmãos); `[add]` `tabIndex={-1}` no `<main className="ms-auth__principal" id="conteudo">` (`:26` hoje sem) para o skip-link receber foco — TO-27 em `/conta` (REV16-06). |
| `auth.css:53–54` `.ms-auth__titulo` | `[chg]` manter `outline:none` no repouso (foco programático do mount não desenha borda) e dar anel em `:focus-visible` (`outline:2px solid var(--cor-foco); outline-offset:4px; border-radius:4px`), além de `:focus-visible` discreto em `main#conteudo` — o foco do skip-link/h1 tem de ficar visível (REV16-06/TO-27). |
| `app.css:42,64–67,91,102` | `[keep]` `.pub-corpo` e `.app-corpo` já são o padrão; **não** tocar na Mesa (`.mesa-corpo`/`.mesa-feed`). |

### 7.7 · `app\web\src\App.jsx` (reset de rolagem — R-06)
| Linha(s) | Delta |
|---|---|
| `:162–165` efeito por `path` | `[add]` além de `window.scrollTo(0,0)` e do `#feed-mesa`, zerar o `scrollTop` dos scrollers de shell (`.app-corpo`, `.pub-corpo`, `.ms-auth__principal` se existirem) — o novo conteúdo começa no topo; manter a âncora do feed. Testar em troca de aba do mesmo `CampaignShell`. |
| `:178–180` origem da Ajuda | `[keep]` grava `rota.aba` (inclusive `campanha` para configurações); a normalização do **destino** é na leitura, em `Ajuda.jsx:18–21, 48` (§7.4) — origem `campanha` → texto «Mesa» + `/c/:id/mesa` (REV16-01). |

### 7.8 · `app\web` — testes e build
- `[add]` testes unitários (Vitest/RTL, `app\web\test\`): alternância de tema pelo `BotaoTema` (ícone/aria/localStorage) e **sincronia** com o segmented da Ajuda; ordem dos 3 botões no header do shell (tema, Ajuda, Configurações) e labels; `aria-current` em Ajuda/configurações **derivado do pathname** — caso de regressão: Ajuda vinda das configurações (`aba='campanha'`) só marca o `?`, nunca o `⚙` (REV16-02); «< Mesa» presente em Membros/Convites/Ajustes para M e J e ausente nas abas; papel omitido enquanto `camp.papel` é nulo; **regressão REV16-01:** na Ajuda com origem `campanha`, o `VoltarLink` tem `href="/c/:id/mesa"`, texto «Mesa» e `aria-label="Voltar para a Mesa"` e clicar leva a `location.pathname === '/c/:id/mesa'`. (jsdom não mede rolagem — a rolagem é e2e/Playwright do IB5.)
- `[add]` teste de regressão de rolagem (e2e/Playwright, caminho do IB5) para `/conta` em 360/1280 + 1 caso por tela que falhou.
- `[keep]` `vitest` existente passa; não editar `dist/` à mão (o build do IB4 gera; `dist/` é versionado no repo — incluir no commit do IB4 se o repo o versiona hoje; conferir `git status` de `app\web\dist\assets`).
- `[add]` se o teste/roteiro buscar `aria-label="Campanha"` ou o header com 2 botões, atualizar as asserções (ver `05-heuristicas…` R-10).

## 8 · `decisoes\` — emendas sugeridas (NÃO editadas por este card)

| Arquivo | Emenda sugerida (para um card de decisões, fora do IB1) |
|---|---|
| `ADR-0009-tema-claro.md` §5 e Alternativas | Atualizar a decisão «o controle vive só em Ajuda» → «vive em **Ajuda → Aparência** (segmented) **e** no botão de tema do cabeçalho de todos os shells (lua/sol, 1 toque)»; registrar que a alternativa «botão de tema no cabeçalho» foi reavaliada e **adotada** por decisão do dono em 31/12/2026 (IB1); o resto do ADR (paleta, padrão escuro, dispositivo, sem servidor, sem `prefers-color-scheme`) permanece. |
| `ADR-0001-abas.md` item 3 | O cabeçalho do shell da campanha passa a listar `← Campanhas · título/papel · tema · ? Ajuda · ⚙ Configurações da campanha` (3 botões só-ícone à direita; `⚙` para todos desde DM-02); as 5 abas continuam; `Ajuda` e `Campanha` seguem fora da barra. |
| `ADR-0022` (se citar o header) | `[keep]` DM-02 preservada; acrescentar a nota se necessário. |

## 9 · `ux\25-barra-topo-icones-ui` (IB2) — insumos que este doc entrega

- Taxonomia, ordem, rótulos, estados, matriz por tela/papel, «< Mesa», contrato do tema e critérios (TO-01…TO-33).
- Print dos ícones atuais (`03-dossiers\icones-topo-atuais-2x.png`) e medições da sonda.
- O **que o IB2 decide** (não está aqui): SVG final da engrenagem/sol/lua/?/seta, traço/peso, tamanho do glifo dentro dos 44 px, realce visual de `aria-current`, tokens/classes novos se necessários, amostras 1:1 e prints medidos (contraste/alvos/overflow), markup/aria exemplar que o IB4 copia. **`scroll-margin-top` do `h1` sob sub-abas sticky:** medir a altura visível da faixa em 360 e 1280 e registrar o valor junto com o markup.
- **Dono do MED-5S (TO-02, REV16-05):** o IB2 entrega os prints 1:1 lado a lado (20/24 px, 2 temas); a rodada com 5 pessoas é do **IB6** (ou antes do aceite do IB4); até lá `[NV]` declarado — nunca aprovado por inspeção.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Linhas e fatos que justificam cada delta de app\web

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> Contrato que os deltas de artefatos/documentação devem refletir

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Delta de auth.css/AuthShell (seção 7.6) e de App.jsx (7.7)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> Critérios a inserir em ux\08 e a referenciar nos deltas

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md
 -> Seções §2.2, §3.6, §6.4, §9.1/9.2, §9.4, §11, §12 citadas no delta 1

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md
 -> AC-013/016/017/024 e roteiro a emendar (seção 5)
```
