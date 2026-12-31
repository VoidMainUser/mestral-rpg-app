# R15 · Revisão do IB2 — UI dos ícones/barra de topo («Vela e tinta»)

- **Card:** R15 (`t_03acb2b1`; DESTINO `ux\23-revisoes\R15-IB2-topo-ui.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `e29c4f724092e05ef33c91aa88dab8086e01497e` — «docs(ui): spec visual dos icones do topo e tema global» (IB2), filho de `9305ae8` (R14b). É o HEAD no início e no fim desta revisão, igual a `origin/main` (ff, sem push pendente).
- **Objeto:** os 65 arquivos de `ux\25-barra-topo-icones-ui\` (`+12894`): `00-index`, L1, 7 L2, 5 dossiers + 38 prints, `css\barra-topo-ui.css` + `css\extensoes-topo.css`, `index.html` (catálogo) e 9 `telas\*.html`. **O commit não toca `app\web`, `ux\05`, `ux\04…08`, `ux\24` nem `decisoes\`.**
- **Em paralelo (não revisado, fora do commit):** `app\web\src\components\Shells.jsx`, `components\auth.jsx`, `styles\auth.css`, `app\e2e\.gitignore` modificados; `app\e2e\tests\16-rolagem.spec.mjs`, `app\web\test\rolagem.test.jsx`, `evidencia\pos-fase-b\ib5-scroll-conta.md` untracked (IB4/IB5 em andamento — alguns apareceram/sumiram durante a revisão). Não lidos como evidência do IB2; a conferência de `app\web` usa `git show e29c4f7:<path>`.
- **Método:** leitura integral do pacote; **medição própria em Chromium** (Playwright de `app\e2e`, amostras `file://`, 9 telas × 360×800 e 1280×720 × 2 temas = 36 quadros): geometria, alvos, `aria-*`, ordem de Tab, foco, hover/active/focus-visible, `prefers-reduced-motion`, toggle de tema, rolagem 400 px + foco no `h1`, overflow; contraste recomputado pela fórmula WCAG 2.x a partir dos tokens; **rasterização própria dos 5 símbolos** (24/20/44 px, alfa→matriz) para ler as formas; dimensões dos 38 PNGs; conferência de `arquivo:linha` de `app\web` no HEAD via `git show`; contagens por script. Nada corrigido — só este arquivo.
- **Visão por imagem indisponível:** `vision_analyze` respondeu **429** (limite mensal). Os 38 PNGs **não** foram olhados a olho; a conferência visual apoiou-se na re-renderização das amostras no Chromium, nas dimensões dos PNGs e na rasterização própria dos glifos (ver §3).

---

## 1 · Veredito do IB2: **AJUSTES**

**0 Bloqueadores · 3 Atritos · 4 Polimentos.**

A forma do topo está certa e se sustenta na medição: engrenagem de verdade (massa com 8 dentes + furo, sem raios) distinguível de sol (disco + 8 raios soltos) e lua; botão único `.ms-topo-btn` de **44×44** com glifo **24** em ordem **tema → Ajuda → ⚙** (mesma barra para mestre e jogador), `aria-label`/`title` literais certos, `aria-current` no `?` da Ajuda e no `⚙` das configurações, estados com marca de forma (barra 16×3) além de cor, foco visível nos 2 temas, reduced-motion e nenhum hover-only; «< Mesa» reusa `.voltar-link` (69×44, `static`, foco visível), acima das sub-abas sticky, com `scroll-margin-top` de **53 px** que deixa o `h1` abaixo da faixa (155>113 em 360; 163>121 em 1280) — todos os números do pacote reconferidos por medição própria; 3 tokens novos declarados e sem cor nova; 36 quadros / 38 prints / 0 overflow.

O que impede APROVADO é de **amostra/entrega**, não de desenho: (a) o gerador emite os 13 `<symbol>` "extras" **fora do `<svg>`** (`gerar_catalogo.py:45`), então abas/dock e a marca «Mestral» ficam **sem ícone em todas as 9 telas, nos 36 prints e nos 48 iframes do catálogo** (REV17-01); (b) o handoff do IB4 cita **3 linhas erradas** de `app\web\index.html` — 73/71/66 são `i-lixo`/`i-filtro`/`i-atualizar`, não lua/ajuda/seta (REV17-02); (c) o delta CSS de D-IB2-11 (hover do `← Campanhas`) **perde em especificidade** e não produz o fundo prometido (REV17-03). Os 4 polimentos são números/alegações de doc e um token duplicado. Nada aqui exige redesenhar ícone ou barra.

---

## 2 · Achados `REV17-xx`

### REV17-01 · Atrito · Dono: ui (gerador das amostras)
- **Evidência:** `03-dossiers\gerar_catalogo.py:45` monta `SPRITE_ALL = SPRITE_TOPO + "\n" + EXTRA + "\n"`. `SPRITE_TOPO` (`03-dossiers\sprite-topo.svg`, gerado por `gerar_icones.py:132-135`) **termina em `</svg>`**; logo os 13 `<symbol>` de `EXTRA` (`gerar_catalogo.py:31-43`: `i-dado, i-mesa, i-ficha, i-combate, i-caderno, i-biblioteca, i-grupo, i-check, i-x, i-info, i-seta-direita, i-envelope, i-sair`) saem **depois** do fechamento do SVG — `index.html:77` → `:79-91`; `telas\ajustes.html:25` → `:27-39` (idem nas 9 telas, via `:157` e `:588`). Em HTML viram elementos desconhecidos (namespace `http://www.w3.org/1999/xhtml`, tag `SYMBOL`), não símbolos SVG. Medido no Chromium (36 quadros): todo `<use>` que aponta para eles resolve **`getBBox() = 0×0`** — 10 por tela de campanha (5 abas `.ms-aba` + 5 do `.ms-dock`; 11 em `convites.html` com `i-envelope`) e 1 nas de shell (`#i-dado` em `.pub-marca`/`.ms-auth-topo__simbolo`). `index.html` não é afetado no corpo (usa só os 5 do topo), mas os **48 iframes** que carregam as telas herdam o defeito; os **36 prints** mostram a navegação e a marca **sem ícone** (caixa vazia de 20/24 px). `app\web\index.html:45-81` tem todos os símbolos dentro de um único `<svg>` — o defeito é só do gerador das amostras; `medicoes.json` não o pega porque `medir.mjs` não mede `getBBox` fora do topo.
- **Correção mínima:** `SPRITE_ALL = SPRITE_TOPO.replace('</svg>', EXTRA + "\n</svg>")` (ou mover o `</svg>` para depois de `EXTRA`), regerar telas/catálogo e refazer os prints (`python3 …/gerar_catalogo.py` → `node …/medir.mjs` → 2º passe); acrescentar ao `medir.mjs` a asserção `getBBox().width > 0` para `.ms-aba use`, `.ms-dock use`, `.pub-marca use`, `.ms-auth-topo__simbolo use`.

### REV17-02 · Atrito · Dono: ui (handoff IB3/IB4)
- **Evidência:** `02-analysis\07-handoff-ib3-ib4.md:42` manda substituir «`app\web\index.html:63,69,73,71,66`». No HEAD `e29c4f7`: 63 = `i-engrenagem` ✓, 69 = `i-sol` ✓, **70 = `i-lua`**, **62 = `i-ajuda`**, **61 = `i-seta-esquerda`**; as linhas 73/71/66 são `i-lixo`/`i-filtro`/`i-atualizar` (conferido também em `7745094`, `a26de4e`, `db87659` — nunca corresponderam). O próprio IB1 cita `:62` (ajuda) e `:70` (lua) (`ux\24…\01-inventario-topo-por-tela.md:45,63`). Um IB4 que siga o `arquivo:linha` trocaria o símbolo errado; a frase ao lado salva pelos ids, mas a referência é a moeda do handoff.
- **Correção mínima:** trocar por `app\web\index.html:63,69,70,62` (engrenagem, sol, lua, ajuda) e dizer «`#i-seta-esquerda` (`:61`) não muda».

### REV17-03 · Atrito · Dono: ui (delta CSS) / frontend (IB4)
- **Evidência:** D-IB2-11 (`02-analysis\06-decisoes-e-divergencias.md:20`) promete hover com fundo `--cor-superficie-2` no `← Campanhas` via `.app-cab__voltar:hover` (`css\extensoes-topo.css:54`). Esse seletor tem especificidade **0,2,0** e perde para `.ms-btn--terciario:hover:not(:disabled)` (**0,3,0**, `app\web\src\styles\ds.css:371`, que põe `background: var(--cor-superficie-1)` = cor do cabeçalho). Medido na amostra (mesmo CSS combinado): em hover o botão fica com o mesmo fundo do `.app-cab` — `rgb(28,25,21)` (escuro; idem no claro, `#faf5e9`), só o texto clareia (196,183,158 → 242,232,213). O fundo de hover prometido não acontece; a regra do delta é código morto.
- **Correção mínima:** subir a especificidade para `.app-cab .app-cab__voltar:hover` (0,3,0, depois no cascade) ou `.app-cab__voltar:hover:not(:disabled)`, e re-medir o hover nas 2 cores; ajustar D-IB2-11 se o texto decidir manter só a cor do texto.

### REV17-04 · Polimento · Dono: ui (docs)
- **Evidência:** `02-analysis\02-botao-e-barra-topo.md:30` diz que o contraste do ícone **pressionado** é «≥ 13 / ≥ 17». Com os tokens do próprio delta (`--cor-texto` × `--cor-superficie-3`), mede **11,21** (escuro `#f2e8d5`×`#332d24`) e **12,54** (claro `#1f180e`×`#e4d9c1`); 13,01/17,14 é o par de **hover** (`--cor-superficie-2`). Segue AA (≥ 3:1), mas o número está trocado e esse par não está em `pares` do `medicoes.json`.
- **Correção mínima:** escrever 11,21 / 12,54 e acrescentar o par pressionado ao `medir.mjs`/`medicoes.json`.

### REV17-05 · Polimento · Dono: ui (docs)
- **Evidência:** «**6 estados**» aparece em `00-index.md:24`, `01-summary\resumo-ui.md:11`, `02-analysis\04-tokens-novos.md:54` e `02-analysis\07-handoff-ib3-ib4.md:10`; a tabela (`02-botao…:26-33`) tem 5 estados definidos + a linha «Desabilitado — não existe no topo», e o catálogo §3 desenha **5** por tema (`padrão, hover, pressionado, foco, destino atual`, `index.html:125-126`).
- **Correção mínima:** trocar por «5 estados + desabilitado inexistente» (ou desenhar o 6º se se quiser contá-lo) nesses lugares.

### REV17-06 · Polimento · Dono: ui (docs/tokens)
- **Evidência:** (a) `02-analysis\04-tokens-novos.md:11` cria `--esp-topo: 8px` com valor **igual** a `--esp-2: 8px` (`app\web\src\styles\ds.css:85`) e a justificativa é uma pergunta («Não é o `--esp-2` semântico? É o mesmo valor…»); (b) a geometria da barra de estado (16×3 px, `bottom: 4px`, raio 2) fica literal em `css\extensoes-topo.css:38-40` e só existe em prosa (D-IB2-04) — não há token nem nota de «geometria fixa».
- **Correção mínima:** `--esp-topo: var(--esp-2)` (alias semântico, sem literal duplicado) — ou remover o token e usar `--esp-2` direto — reescrevendo a frase; para a barra, declarar 2–3 tokens de geometria (`--barra-atual-largura/altura`) ou registrar em D-IB2-04 que a geometria é fixa e não tokenizada.

### REV17-07 · Polimento · Dono: ui (docs)
- **Evidência:** descrições geométricas de `02-analysis\01-icones-catalogo.md` que não batem com o SVG entregue: (a) `:13` diz raios do sol «r 6,6→9,1, traço 2» — o símbolo entregue (`sprite-topo.svg:3`) tem `M12 2.4v2.5` etc., ou seja **r 7,07→9,62** (a fonte `sol_filled()` de `gerar_icones.py:75-88`, com r1=6,6/r2=9,6, não é a emitida); (b) `:32` afirma que em 20 px «a engrenagem mantém furo e 8 dentes ≥ 1,1 px de vale» — o vale ideal no pé do dente é 2,12 px em 24 (16° a r 7,6) e **1,77 px em 20**, que o anti-aliasing fecha nas diagonais: na rasterização própria a 20 px o furo permanece e os **4 dentes cardeais** ficam nítidos, com os 4 diagonais só como pontas; a 24/44 os 8 dentes leem-se (vale ~1 px visível a 24). O glifo continua legível e distinto do sol no piso — é a alegação que está otimista.
- **Correção mínima:** corrigir os raios do sol para «r 7,1→9,6» e a frase de 20 px para «furo + 4 dentes nítidos + 4 pontas»; se se quiser mesmo 8 dentes a 20, aprofundar (ex.: R 10,15→10,3, rr 7,6→7,3, wo 9→8) e re-medir.

---

## 3 · Conferência do foco (medição própria, Chromium, HEAD `e29c4f7`)

| Item | Resultado | Evidência |
|---|---|---|
| **Ícones — engrenagem × sol/lua/`?`** | **ok** | Rasterização própria dos 5 símbolos de `sprite-topo.svg` (24/20/44 px): engrenagem = massa contínua com 8 dentes (r ext. 10,15 / raiz 7,6) + furo r 2,85, nenhum raio solto; sol = disco r 4,2 + 8 raios soltos (7,07→9,62, traço 2); lua = crescente; `?` = anel r 9,4 (traço 1,6) + gancho + ponto; seta = chevron. Em 24 e 44 a engrenagem é reconhecível e claramente ≠ sol; em 20 o furo e os 4 dentes cardeais ficam nítidos (REV17-07). Contraste WCAG recomputado dos tokens: **8,85** (escuro) / **9,77** (claro) — bate com `medicoes.json`. Tinta a 24 por método próprio: 41,1 / 22,7 / 12,0 / 27,4 / 6,9 % (pacote: 44,1 / 25,0 / 14,2 / 31,3 / 6,9 — mesma ordem). **5 símbolos presentes.** |
| **C66 — alvo/glifo** | **ok** | `.ms-topo-btn` 44×44 em todos os 36 quadros; `svg` 24×24 em todos; raio 10; exterior do grupo fecha em x 352 (360) / 1264 (1280). |
| **C67 — ordem/rótulos** | **ok** | DOM e visual: tema (`aria-label` Mudar para o tema claro/escuro, `title` literal única, sem `aria-pressed`) → Ajuda → `Configurações da campanha`, gap 8 (x 204/256/308 e 1116/1168/1220). `aria-current="page"` só no `?` em `ajuda.html` e no `⚙` em `membros-mestre/jogador`, `convites`, `ajustes`; nenhum em `mesa`/`campanha-carregando`. M e J com a mesma barra (jogador: `Jogador`, sem sub-abas, ⚙ atual — DM-02); carregando: «Campanha», sem `<small>`, 3 botões. 360: título 140 px / scroll 147 / ellipsis / papel visível; `← Campanhas` 44×44 (texto oculto) e 126×44 em 1280. |
| **C66 — estados** | **ok (5 + desabilitado inexistente)** | medido: hover bg `#26221c` + borda `#7d6f58` + `#f2e8d5`; `:active` caminha para `#332d24`/`#c4b79e`/`#f2e8d5`; `:focus-visible` `2px solid rgb(155,212,255)` (escuro) / `rgb(31,95,153)` (claro), offset 2; atual = fundo `#f7e7c2`, borda `#82540a`, `::after` 16×3 `bottom 4px`; reduced-motion zera a transição. `:focus-visible` real em Tab: 2px sólido, offset 2. |
| **`< Mesa`** | **ok** | 69×44; y 68 → sub-abas 124 → `h1` 211 (360) e 125 → 181 → 268 (1280); `position: static`; `aria-label="Voltar para a Mesa"`, `href="/c/1/mesa"`; primeiro focável do `<main>`; rolagem 400 px → «< Mesa» sai de vista (top −332 / −275) e a faixa sticky fica com **45 px** visíveis; `scroll-margin-top` **53 px**; com foco no `h1`: 155 > 113 (360) e 163 > 121 (1280). `membros-jogador`: acima do kicker, sem sub-abas. |
| **Tokens** | **ok com ressalva** | 3 novos declarados com nome/valor/uso (`--icone-topo: 24px`, `--esp-topo: 8px`, `--faixa-subabas-visivel: 45px`); **0 hex** no delta; nenhum token de cor novo; `ux\05` intocado — contagens do DS (121 tokens · 64 C · 88 pares · 59 alvos · 0 falhas) seguem íntegras (IB3 soma 3 → 124 e C66–C70). Ressalvas em REV17-06. |
| **Amostras/prints — contagens** | **ok** | 9 telas; 38 PNGs com as dims certas (18× 360×800, 18× 1280×720, `catalogo-icones-20-24-44.png` 1400×1405, `catalogo-estados-botao-topo.png` 1400×403); 36 quadros em `medicoes.json` (18 views × 2 temas), `falhas` vazio em todos, `alvo_min` 44, `contraste_min` 5,33; 0 overflow horizontal. |
| **Amostras/prints — fidelidade** | **quebrada fora do topo** | REV17-01: abas/dock e marca sem ícone nas 9 telas, 36 prints e 48 iframes. O topo em si está fiel. |
| **Acessibilidade** | **ok** | Tab (mesa 360/1280, ajustes 360/1280, sua-conta, minhas-campanhas): Pular → ← Campanhas → tema → Ajuda → ⚙ → (desktop: 5 abas) → «< Mesa» → sub-aba → conteúdo; anel 2 px visível em todas as paradas medidas; foco permanece no botão ao trocar o tema; segmented sincroniza nos dois sentidos (`aria-pressed` [t,f]→[f,t], `#tema-status`, anúncio literal de IB1 `04` §3.2, `localStorage`); sem hover-only. |
| **Contra `ux\05` (DS)** | **ok** | o pacote não altera o DS; os tokens usados no reuso existem no baseline (`--alvo-min` 44, `--altura-cabecalho` 56, `--raio-md` 10, `--dur-rapida` 120ms, `--esp-2` 8, cores claras/escuras citadas — conferidas em `ds.css`). |

**Contagens do pacote conferidas:** 5 componentes (C66…C70) · 9 telas · 38 prints · 36 quadros · 3 tokens · 13 D-IB2 · 5 DIV · 0 falhas. `arquivo:linha` do handoff confere para `Shells.jsx:16-30/32-50/186-220/239-245`, `ui.jsx:4-9/146-180`, `Ajuda.jsx:47-48,57-58,60`, `Campanha.jsx:209,213,226,537,541,686,693,741` e `theme.js` — **exceto** os 5 `<symbol>` (REV17-02).

---

## 4 · O que não foi verificado

- **PNGs a olho:** `vision_analyze` indisponível (429) — os 38 prints foram conferidos por dimensões e pela re-renderização das amostras; a leitura das formas dos ícones é a rasterização própria descrita em §3.
- **Rodada MED-5S (5 pessoas, TO-01/TO-02):** segue `[NV]`, como o pacote declara; nada aqui aprova reconhecimento por inspeção.
- **Leitor de tela real (NVDA/JAWS/VoiceOver/TalkBack), Safari/iOS, Firefox, alto contraste, zoom 200 %:** `[NV]`.
- **App real com backend:** as amostras são standalone com o CSS real; a implementação em `app\web` (IB4, em andamento no working tree) não foi lida nem executada; `scroll-margin-top`/foco foram medidos nas amostras.
- **Imagens do catálogo em `index.html`** (iframes 360/1280): não percorri os 48 iframes um a um; o mesmo defeito de sprite do REV17-01 vale para todos por construção (mesmas telas).
- **`web\` do original:** não lido (proibido pelo card).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\gerar_catalogo.py:31-45,157,588
 -> REV17-01: SPRITE_ALL põe EXTRA depois de </svg> (raiz do defeito das amostras)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\telas\ajustes.html:19-39
 -> svg fecha em :25; symbol extras em :27-39 (HTMLUnknownElement) — idem nas 9 telas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\07-handoff-ib3-ib4.md:42
 -> REV17-02: linhas 63,69,73,71,66 (73/71/66 erradas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css:54
 -> REV17-03: .app-cab__voltar:hover perde para .ms-btn--terciario:hover:not(:disabled) (ds.css:371)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\02-botao-e-barra-topo.md:26-33
 -> REV17-04/05: estados e contraste do pressionado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\04-tokens-novos.md:11-12
 -> REV17-06: --esp-topo duplica --esp-2; geometria da barra só em prosa
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\01-icones-catalogo.md:13,32
 -> REV17-07: raios do sol e alegação de 8 dentes a 20 px
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg
 -> os 5 símbolos entregues (geometria conferida por rasterização própria)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\index.html:45-81 (e29c4f7)
 -> sprite do app real: 61 seta, 62 ajuda, 63 engrenagem, 69 sol, 70 lua (REV17-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\ds.css:85,215,371
 -> --esp-2 8px; .ms-icone; .ms-btn--terciario:hover:not(:disabled)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md:14-15,50,56,58,65
 -> TO-18/TO-21/TO-23/TO-27 usados como régua
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R14b-IB1-fix.md
 -> REV16-01…06 fechados (base da spec usada pelo IB2)
```
