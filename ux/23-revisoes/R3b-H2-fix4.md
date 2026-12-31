# R3b · Re-review curto do FIX4 — confirmar REV4-01…09 no H2 (UI da landing)

- **Card:** R3b · Re-review do FIX4 no H2 (`ux\20-landing-ui\`) · **Data:** 2026-12-30 · **HEAD revisado:** `2c56d0f` («docs(ux): ajustes da revisao R3 no H2» = o próprio FIX4; R3 em `5bc4d6b`) — todo `arquivo:linha` abaixo é do HEAD commitado lido no disco. À data desta revisão a árvore tinha arquivos sujos do H3 em paralelo (`ux\03…08`) — **não tocados**; este card criou só este arquivo.
- **Escopo:** confirmar, um a um, os 9 achados REV4-01…09 da R3 (`R3-H2-landing-ui.md`) no estado pós-FIX4 (`evidencia\pos-fase-b\fix4-r3.md`), sem reabrir o que a R3 aprovou (DOM `@container`, hero/CTAs, AA, Tab, reduced-motion). **Nada foi corrigido** — só este arquivo foi criado.
- **Método:** leitura do diff `5bc4d6b..2c56d0f` nos arquivos do H2 (gerador, CSS, `medir.mjs`, docs, amostras, `medicoes.json`), conferência linha a linha contra os literais do H1 FIX2 (`ux\19-landing\03`/`06`/`deltas`), e **medição própria em Chromium** (Playwright de `app\e2e`, amostras `telas\`, 360×800 e 1280×720, claro via `?tema=claro` + clique real no botão de tema, `landing-offline/erro`, catálogo `index.html`, `prefers-reduced-motion`). `web\` do original **não** foi lido nem tocado.

## 1 · Veredito do FIX4

**APROVADO — 9/9 CORRIGIDOS, 0 abertos.** Os três literais do FIX2 entraram (frase sem «ao vivo», blocos 2/3 literais), a prova saiu inteira pelo ramo (b) de LA-10, `theme-color` troca junto com `data-tema`, o contrato splash×boot está escrito, o símbolo 40 voltou ao `h1` em 1280, o JSON está sem ruído de tema e os tetos com-faixa entraram no handoff. Nada exige redesenho nem novo fix bloqueante; resta só um comentário obsoleto no cabeçalho do `medir.mjs` (§3), cosmético e sem efeito sobre tela/evidência.

## 2 · Por REV4

**REV4-01 (B) · Frase do hero — CORRIGIDO.** `gerar_catalogo.py:33-34` define `FRASE` sem «ao vivo» («…2024, no&nbsp;celular: chat e rolagem em tempo&nbsp;real, fichas que se calculam sozinhas.»), idêntica ao literal de `ux\19-landing\02-analysis\03-copy-pt-br.md:46`. Renderizado em `telas\landing.html` (`.ms-land-hero__frase`) e nas 22 ocorrências do catálogo; grep «ao vivo no celular» = **0** (os «ao vivo» restantes são o `<title>` e o título do bloco 1 «Mesa ao vivo», ambos literais do H1). Medido: frase em 360×800 e 1280×720, nos 2 temas = `A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.`; `h1` 108/102, CTA1 244/245, `hero_fim` 427/341 — inalterados.

**REV4-02 (B) · Blocos 2/3 — CORRIGIDO.** `gerar_catalogo.py:64-69`: bloco 2 termina «…role a perícia **em 1 toque direto da ficha**.» e bloco 3 «…**as notas dele ficam só com ele**.» — literais de `03…:57-58`. Renderizado (probe, 360 e 1280): os dois textos batem palavra por palavra; grep do antigo («notas privadas só dele», «role a perícia direto da ficha» sem «em 1 toque») = **0**.

**REV4-03 (B) · Prova × LA-10 P0 — CORRIGIDO (ramo b: seção removida).** Grep `ms-land-prova|ms-land-ficha|Exemplo ilustrativo|--land-prova-alt` em `telas\*.html` e nos dois CSS = **0**; `prova_html` não existe mais no gerador (grep = 0). Provado em Chromium: dentro de `.ms-land`, `figure`=0, `img`=0 e nenhum `h2` «A mesa por dentro» nas 4 amostras e no catálogo (os únicos `h2` são «O que tem na mesa» e «Comece a sua mesa»); `standalone.360/1280.figuras` = 0 no JSON. (Os 24 `<figure class="fr">` do `index.html` são as molduras do catálogo, não conteúdo da landing.) Handoff diz «NÃO COPIAR SEM CAPTURA» (`06-handoff…:44`, `06…:54`), C53 ficou reservado (`02-componentes…:37-41`), e a seção só volta com captura real + `og:image` — exatamente LA-10.

**REV4-04 (B) · `theme-color` — CORRIGIDO.** `telas\landing.html:15,25-27`: o script do `<head>` troca `meta[name=theme-color]` junto com `data-tema` antes do paint (`#12100d` ⇄ `#ece3d0`); o clique do botão faz o mesmo (`landing.html:48-49`); idem nas amostras boot/offline/erro e no gerador (`gerar_catalogo.py:340-341,363`). Medido: `?tema=claro` → `data-tema=claro` + `#ece3d0` (360 e 1280); clique escuro→claro troca os dois + `aria-label`; JSON `foco.tema`/`claro_query` concorda (`#12100d` → `#ece3d0`). Docs dizem «obrigatório» (`01-summary…:60`, `06-handoff…:35`, `07-divergencias…:32`); o «opcional» restante é a negação («não «opcional»») e um comentário herdado do Auth sem relação. O `tema.js` real do app seguir sem trocar a meta continua delta do U5, já registrado — fora do H2.

**REV4-05 (B) · Splash C23 × boot LN-02 — CORRIGIDO.** Contrato em 1 frase em `02-analysis\04-telas-e-estados.md:18-24` (§1.1): o splash C23 é irmão do app, 1×/sessão, sai antes do `h1`, **não é o LN-02** e não conta no MED-BOOT; o LN-02 é o esqueleto `aria-busy` que vem depois. Espelhado em C58 (`02-componentes…:66,72`), no handoff e no catálogo; grep «splash do C23» chamando o boot = **0**.

**REV4-06 (A) · Símbolo 40 em 1280 — CORRIGIDO.** Não há mais `display:none` no `.ms-land-hero__simbolo` dentro do `@container ≥720` (`extensoes-landing.css:198-225`, comentário em `:208-209`); prancha menor: `--land-simbolo-prancha: 148px` e `--land-prancha-min: 180px` (`:27-28`), placa `max-width: 240px` (`:215-221`). Medido: símbolo do hero **40×40 visível em 360 e 1280** (2 temas), prancha 240×182 em 1280 — bate com `standalone.*.simbolo_hero/prancha` no JSON. Trade-off registrado como decisão de marca em LD-02/LD-03 (`07-divergencias…:12-15`), não como prova.

**REV4-07 (A) · Ruído no JSON — CORRIGIDO.** `medir.mjs:186-205` mede cada quadro no **próprio tema** (lê `data-tema` do `.fr`), com dedup por `id|tema` e aviso se o sufixo do id divergir; a dobra (`:240-251`) deduplica por id. Auditoria do JSON: `por_quadro.escuro` = 12 ids `…-escuro`, `por_quadro.claro` = 12 ids `…-claro` (sufixo errado = 0, duplicados = 0); `dobra` = 20 linhas (10 escuro + 10 claro, id×tema batendo, sem duplicata); resumos 12 quadros/tema, 290 nós de texto, 92 controles, falhas 0/0/0, `min_texto` 9,6:1 (escuro) / 5,11:1 (claro), menor alvo 44. Sem ruído.

**REV4-08 (P) · Dobra 720 / título órfão — CORRIGIDO (via REV4-03).** Sem a prova, o `h2` «O que tem na mesa» desceu para **451 (360) / 381 (1280)** — dentro da dobra, com a grade abrindo em seguida; o `padding-top: 40` segue na seção empurrando título+grade (`extensoes-landing.css:230-233`) e as afirmações «≈722» saíram (o 682 restante nas docs é histórico, «antes a prova empurrava…», e.g. `01-direcao…:102`). Medido: `blocos_h2` 451/381, `hero_fim` 427/341, alturas 1661/1058, overflow 0 — bate com `standalone` no JSON.

**REV4-09 (P) · Tetos com-faixa no handoff — CORRIGIDO.** `06-handoff…:50` traz «com faixa 360: CTA1 **308** (offline) e **364** (erro) — teto LA-02 com faixa < 520»; idem no roteiro U6 do gerador (`gerar_catalogo.py:769`) e no resumo (`01-summary…:55`). Medido: JSON `com_faixa` offline CTA1 308 / erro 364; probe próprio 308/364. Os dois números.

## 3 · Observações (sem efeito no veredito)

- **Comentário obsoleto no medidor:** `medir.mjs:11` ainda diz «dobra do hero, **prova na dobra**» — resíduo da prova removida. Não afeta tela, JSON nem handoff (o campo `prova_fim` sumiu do JSON); correção é de 1 palavra quando o arquivo for religado. Não reabre REV4-07.
- **Nada do que a R3 aprovou regrediu:** probe próprio confirma 0 overflow e 0 erros JS nas amostras e no catálogo (1440), CTAs 48/48, alturas 1661/1058, e `prefers-reduced-motion` com `animation-name: none` no hero/prancha (1280). Os totais do JSON (`quadros_escuro/claro`, `alvos`: menor 44, CTAs ≥48, falhas 0) batem com o FIX4.

## 4 · O que não verificou

- **Leitor de tela real, Safari/iOS, Firefox, teste de ~5 s (LA-09), LCP/CLS, zoom 200%:** fora do alcance headless (mesma fronteira da R3) — nada aqui aprova esses eixos.
- **24 quadros do catálogo um a um:** conferidos por JSON (resumos e `dobra` auditados) + probe do catálogo (24 `.fr`, 0 `figure`/`img` dentro de `.ms-land`, 0 `h2` de prova, 0 overflow); as 4 amostras standalone foram re-medidas nos 2 temas/viewports. Não re-executei o `medir.mjs` inteiro (regeneraria prints/JSON) — li a lógica e auditei a saída.
- **Gerador × disco:** conferi que amostras/catálogo/CSS contêm os literais e a ausência da prova; não rodei o gerador (escreveria prints de terceiro em paralelo) — a consistência é por grep + probe, não por regeneração.
- **Runtime do app (U5):** o `tema.js` real ainda não troca `theme-color` e segue como delta do U5 — fora do escopo do H2, só registro.
- **GitHub Pages (publicado × HEAD):** não re-conferido por HTTP (rebuild é do fechamento/ops).

## SOURCES

- `ux\23-revisoes\R3-H2-landing-ui.md` → achados REV4-01…09 (origem) · `evidencia\pos-fase-b\fix4-r3.md` → alegações do FIX4 conferidas uma a uma
- `ux\20-landing-ui\03-dossiers\gerar_catalogo.py:33-34,64-69,340-363,769` → literais REV4-01/02, `theme-color` REV4-04, tetos REV4-09
- `ux\20-landing-ui\telas\landing.html:15,25-27,48-49` → `theme-color` antes do paint + clique (REV4-04) · `telas\*.html` → 0 `figure`/`img`/prova (REV4-03)
- `ux\20-landing-ui\css\extensoes-landing.css:27-28,198-233` → símbolo 40 em ≥720 + prancha 148 (REV4-06), respiro da seção (REV4-08)
- `ux\20-landing-ui\03-dossiers\medir.mjs:58-66,186-205,240-251,356-446` → tema próprio/dedup (REV4-07), `com_faixa` (REV4-09); `:11` resíduo «prova na dobra» (§3)
- `ux\20-landing-ui\03-dossiers\prints\medicoes.json` → `por_quadro` 12+12, `dobra` 20, `standalone` (h1 108/102, `blocos_h2` 451/381, `figuras` 0, `simbolo_hero` 40×40, `prancha` 240×182), `com_faixa` 308/364, `foco.tema` `#12100d`→`#ece3d0`
- `ux\20-landing-ui\02-analysis\04-telas-e-estados.md:18-24` → contrato splash×boot (REV4-05) · `06-handoff-h3-u6.md:35,44,50` → obrigatório/prova/tetos · `07-divergencias-e-decisoes.md:12-15,29,32` → LD-02/LD-03, `theme-color`
- `ux\19-landing\02-analysis\03-copy-pt-br.md:46,57-58` → literais do H1 FIX2 (frase, blocos 2/3) · `ux\19-landing\deltas-para-U4-U5-U6.md:36,49` → splash×MED-BOOT, `theme-color` obrigatório
