# R3 · Revisão paralela do H2 — UI da landing `/` («Vela e tinta», 360/1280, 2 temas)

- **Card:** R3 · Revisão paralela do H2 (`ux\20-landing-ui\`) · **Data:** 2026-12-30 · **HEAD revisado:** `2fcab1a` («docs(ux): UI da landing», H2 inteiro neste commit) — todo `arquivo:linha` abaixo é do HEAD commitado lido no disco; árvore limpa além de `.tmp-p3-pyramid/` untracked de terceiro (não tocado) e do script temporário desta revisão (removido antes do commit).
- **Escopo:** a UI da landing desenhada no H2 é fiel ao H1 já corrigido pelo FIX2 (copy literal, hero símbolo+wordmark+`h1`+1 nova frase, 4 blocos, CTAs **Criar conta** primário/**Entrar** secundário, rodapé legal, estados, meta/OG) e ao DS «Vela e tinta» (tokens, símbolo `#i-dado`, C1/C23)? Hierarquia consistente em 360 e 1280? Contraste AA medido nos 2 temas, alvos ≥44, 0 overflow em 360, foco visível/ordem de Tab, `prefers-reduced-motion`, dobra em 720, nada de hover-only, texto idêntico ao aprovado (sem promessa nova)? **Nada foi corrigido** — só este arquivo foi criado.
- **Método:** leitura integral do H2 (pirâmide `00-index`+L1+7 análises, `css\landing-ui.css`/`extensoes-landing.css`, gerador `gerar_catalogo.py`, 4 amostras 1:1, `prints\medicoes.json`, prints) e conferência linha a linha contra o H1 FIX2 (`ux\19-landing\03-copy`, `04-hierarquia`, `06-criterios LA`, `08-handoff`, `deltas-para-U4-U5-U6.md`), `ux\05-design-system`, `ux\12-splashscreen.md`, `ux\14-auth-ui` e `ux\23-revisoes\R2-H1-landing.md` (R2/REV3-01…09 **não** reabertos). **Medição própria em Chromium** (Playwright de `app\e2e`, servidor local sobre `ux\20-landing-ui`, 360×800 e 1280×720, escuro/claro, `?tema=claro`, `prefers-reduced-motion: reduce`, clique no botão de tema, varredura de contraste por nó, Tab real): os números do H2 bateram (dobra, contraste mínimo, alvos, Tab, reduced-motion) — detalhe em §3. `web\` do original **não** foi lido nem tocado.
- **Nota de estágio:** o H2 entregou **só L-01** (landing): `/campanhas` vazia e L-02…L-05 do H1 ficaram fora por decisão do card H2 (`00-index:5`, `04-telas…:16`) — não é achado contra o H2; é o escopo já declarado. H3 ainda não incorporou L-01/LA a `ux\04…08` neste HEAD.

## 1 · Veredito do H2

**AJUSTES** — tecnicamente o pacote é sólido e bem medido (0 falhas AA, 0 alvos < 44, 0 overflow, dobra cumprida com folga, foco/Tab/reduced-motion corretos, hero/CTAs/blocos/rodapé fiéis na estrutura), mas **três literais do FIX2 não entraram** e um deles viola a regra de verdade do H1: a frase do hero voltou com «ao vivo» **duas vezes** («ao vivo no celular … em tempo real» — REV4-01, exatamente o que REV3-05 cortou), o bloco 2 perdeu o «em 1 toque» e o bloco 3 voltou à posse invertida «as notas privadas só dele» (REV4-02, REV3-08), e a prova continua ilustrativa contra LA-10 (REV4-03 — divergência já registrada como LD-01, mas o rótulo não basta: LA-10 P0 exige «se não houver captura, a seção não existe»). Some-se o `theme-color` claro «opcional» contra o obrigatório do FIX2 (REV4-04, REV3-04) e o splash C23 sumido do caminho frio (REV4-05). Nada disso exige redesenho: são 3 trocas de copy no gerador, 1 meta no `<head>` da amostra e 1 frase de contrato — listados abaixo com correção mínima.

O que está certo e **não** deve ser reaberto (detalhe em §3): um só DOM com `@container` 720 (360 e 1280 saem do mesmo markup), hero com símbolo+wordmark+`h1`+1 frase e CTAs primário/secundário 48/48 com hierarquia consistente nos dois viewports, 4 blocos sem ícone-topper, fecho em banda com a mesma dupla de CTAs, rodapé legal ≥44 sublinhado com crédito em `texto-2`, estados LN-02…LN-04 com `role="status"` (nunca `alert`), skip-link/marca/tema/CTAs na ordem do H1, foco visível 2 px AA, meta/OG/canonical literais, zero hex novo (9 tokens, todos medida), nada de hover-only.

## 2 · Achados

### Bloqueadores

**REV4-01 · Bloqueador · Dono: H2 (gerador/copy) · Dono sugerido: ui**
- **Evidência:** `gerar_catalogo.py:33-34` define `FRASE = "A mesa do seu grupo de D&D 5e 2024, ao vivo no celular: chat e rolagem em tempo real, …"` — renderizado literal em `telas\landing.html:30` e em todos os quadros LN-01/LN-03/LN-04. O H1 FIX2 cortou exatamente esse «ao vivo» (`03-copy…:46`: «**sem** «ao vivo» (diz uma vez só; o par «ao vivo / em tempo real» não se repete)»; LA-02 em `06-criterios…:18` cobra a frase **literal** «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.») — foi o achado REV3-05 do R2, já resolvido no H1.
- **Errado:** o H2 reintroduziu a redundância que o FIX2 eliminou (gastou as palavras mais lidas da landing dizendo «ao vivo»+"em tempo real") e quebra o teste literal de LA-02/LA-04: um e2e que compare a frase do H1 com a da tela reprova, e o U6 herdaria a copy errada como «esperado».
- **Correção mínima:** trocar `FRASE` em `gerar_catalogo.py:33-34` pelo literal do FIX2 (sem «ao vivo») e **regenerar** catálogo+amostras (`python3 …\gerar_catalogo.py`, ordem gerar→medir→gerar do `06-handoff…:68`); ajustar o `&nbsp;` («tempo real» continua) e re-medir a quebra em 360 (3 linhas). 1 linha de copy.

**REV4-02 · Bloqueador · Dono: H2 (gerador/copy) · Dono sugerido: ui**
- **Evidência:** `gerar_catalogo.py:63-68` — bloco 2 termina «…e role a perícia **direto da ficha**.» e bloco 3 termina «…e **as notas privadas só dele**.» O literal aprovado (`03-copy…:57-58`, pós-FIX2/REV3-08) é «…e **role a perícia em 1 toque** direto da ficha.» e «…**as notas dele ficam só com ele**.» (`deltas…:53` lista os três literais fechados).
- **Errado:** (a) sem «em 1 toque», o gesto de rolar tem dois registros na mesma página (bloco 1 diz «em 1 toque», bloco 2 não) — inconsistência que o FIX2 mandou padronizar; (b) «as notas privadas só dele» inverte a posse (lê-se como nota do visitante) — o fato correto é `privateNotes` do mestre nunca exibido. É copy errada sobre a regra de verdade da landing (§1.3), não estilo.
- **Correção mínima:** 2 trocas de frase em `BLOCOS` (`gerar_catalogo.py:65,68`) pelos literais de `03…:57-58`; regenerar e re-medir (a altura dos blocos pode mexer 1 linha — conferir a dobra de 1280).

**REV4-03 · Bloqueador · Dono: H2 (prova) · Dono sugerido: ui** *(divergência já registrada no H2 como LD-01/P0 — mantida aqui porque LA-10 é P0 e o rótulo não a fecha)*
- **Evidência:** a seção «A mesa por dentro» existe com 2 artes (`gerar_catalogo.py:156-198`, `prova_html`), rotuladas «Exemplo ilustrativo · mesa/ficha» (`:159,178`; `extensoes-landing.css:174`). LA-10 (`06-criterios…:26`, **P0**) é binário: «se não houver [captura real] — zero `<figure>`/`<img>` e nenhum placeholder; `h2` «A mesa por dentro» só existe com as imagens; zero imagem de banco/ilustração/mockup». O próprio H2 registra o conflito (`07-divergencias…:6-11`, `00-index:56`) e escolheu a entrega dupla «porque o card H2 pede mocks».
- **Errado:** rotular não cumpre P0 — o critério mede DOM (0 figuras sem captura), não intenção; e o `h2` «A mesa por dentro» + legendas do H1 (`03…:50`) ficam prometendo prova que a tela não é. Se H3 copiar os quadros como estão, o AC-213… (LA-10) nasce reprovando ou o time afrouxa a régua.
- **Correção mínima (2 ramos, como o H2 já escreveu em `07…:10`):** (a) com captura real Mesa/Ficha 360×800 → `<figure><img width height alt loading="lazy">` + legendas literais + `alt` do que aparece (e aí sim `og:image`); (b) **sem captura → remover a seção inteira** do gerador (bloco `prova_html` + `h2`), registrando a pendência para H3/U5. O que não pode é o H3 copiar a seção ilustrativa como prova. Enquanto (b) não sair, o handoff deve dizer «seção **não** copiar sem captura» (hoje diz «rotulada só em preview» em `06…:52` — aproximar o texto de LA-10).

**REV4-04 · Bloqueador · Dono: H2 (meta/tema) · Dono sugerido: ui/frontend**
- **Evidência:** a amostra fixa `<meta name="theme-color" content="#12100d">` (`telas\landing.html:15`, gerado em `gerar_catalogo.py:370`) e o script de tema (`landing.html:18-26`) troca só `data-tema`/localStorage — medido: com `?tema=claro` e após clicar no botão, `theme-color` continua `#12100d` (escuro) sobre página clara `#ece3d0`. O H1 FIX2 tornou a troca **obrigatória** (`03…:35`: «não é «opcional» — LA-16»; `04…:204`; `deltas…:49`: «`#12100d` ↔ `#ece3d0`, antes do paint (LA-16; obrigatório)»). O H2 ainda escreve «opcional» (`01-summary…:57`, `07-divergencias…:61`) — a palavra que REV3-04 mandou cortar ou obrigar.
- **Errado:** barra do navegador no tema claro com cor de escuro é o flash que LA-16 proíbe, e «opcional» sem critério já divergiu uma vez (H1→H2): se o U5 copiar a amostra, o app nasce reprovando LA-16.
- **Correção mínima:** no `<head>` da amostra/gerador: `tema.js` (e o clique do botão) troca `meta[name=theme-color]` junto com `data-tema` (`#12100d` ⇄ `#ece3d0`) **antes do paint**; trocar «opcional» por «obrigatório» nas duas linhas acima. (Nota: o `tema.js` real do app, `app\web\public\tema.js`, hoje também não troca a meta — é delta do U5, já no `deltas…:49`; aqui o achado é a amostra/handoff não o pedirem.)

**REV4-05 · Bloqueador · Dono: H2 (boot/splash) · Dono sugerido: ui**
- **Evidência:** o LN-02 (boot) é apresentado como «o splash do C23» (`01-direcao…:12`, `:27` LD-09/`ms-land-boot-marca`), mas a spec do splash é outra coisa: C23 é camada irmã 1×/sessão ≤1,2 s, auto-dispensável, **não-bloqueante**, que «não conta como frame da landing no MED-BOOT» e «não precede o `h1` focado» (`12-splashscreen…:28-35`; FIX2 `deltas…:36`, LA-12/LA-35). O H2 nunca menciona essa fronteira: `02-componentes…:14` só diz que o boot «reusa C23 (lockup 96+34)» — e o boot do H2 é uma **tela de espera** (`aria-busy`, sem landing por baixo, `04-telas…:11`) com animação própria de entrada, ou seja, exatamente o «splash como tela de espera» que `ux\12:56` descartou.
- **Errado:** quem implementar confunde as duas camadas: ou o splash C23 vira o boot (bloqueante, prende a leitura offline) ou o boot LN-02 ganha dispensa por toque/Enter do splash e fura o MED-BOOT. É o contrato que REV3-02(3) mandou escrever em 1 frase e o H2 não escreveu.
- **Correção mínima:** 1 frase no `04-telas…` §1/§2 (espelho de `deltas…:36`): «o splash C23 (1×/sessão) é irmão do app, sai antes do `h1` da landing e **não** é o LN-02; o LN-02 é o esqueleto de sessão (`aria-busy`) que vem depois dele; MED-BOOT ignora o splash». Zero desenho novo.

### Atrito

**REV4-06 · Atrito · Dono: H2 (herói 1280) · Dono sugerido: ui**
- **Evidência:** em ≥720 o símbolo pequeno do hero é `display:none` (`extensoes-landing.css:285`) e a coluna direita é só a prancha 184 px (`:295-306`, decorativa `aria-hidden`). Medido: em 1280 o `h1` (56 px) fica **sem** o símbolo ao lado — o hero vira «kicker + h1 + frase» de um lado e um hexágono gigante vazio do outro. O H1 (`04…:80-82`) desenha o símbolo **ao lado/abaixo do `h1`** ou a captura na coluna direita; a prancha-só foi flagrada também na inspeção visual (`ln-01-1280-escuro.png`: coluna direita puramente decorativa).
- **Errado:** não é erro de contrato (a opção «símbolo grande» estava no ASCII), mas enfraquece o teste de ~5 s: o símbolo de marca some de perto do nome justo no viewport onde há espaço para os dois, e a prancha 184 compete em tamanho com o `h1` sem dizer nada (o próprio H2 mediu 232→200→184 «para não competir» — sintoma de que a prancha não deveria estar ali sozinha).
- **Correção mínima:** manter o símbolo 40 px ao lado do `h1` também em ≥720 (remover o `display:none` da `:285`, prancha fica menor ou sai) **ou** trocar a prancha pela captura real da Mesa quando houver (LA-10 ramo a). Se ficar a prancha vazia, registrar o trade-off em LD-02 como decisão de marca, não de prova.

**REV4-07 · Atrito · Dono: H2 (medição/evidência) · Dono sugerido: ui**
- **Evidência:** o JSON do H2 tem ruído que enfraquece a evidência: em `dobra`, 10 de 40 registros de quadros `…-claro` vêm com `"tema": "escuro"` (ex.: `medicoes.json:220,231` — a 1ª leva media escuro duas vezes e a 2ª corrigida foi concatenada sem limpar a chave); em `por_quadro.escuro`, o quadro `fr-ln-01-pagina-360-claro` aparece com `min_texto 6.02` (valor do escuro) dentro da lista «escuro». Os totais (0 falhas) estão certos — conferi re-medindo —, mas quem auditar o JSON por tema lê número trocado.
- **Errado:** evidência com chave errada vira discussão depois («o claro falhou?» — não falhou). É o tipo de ruído que já custou re-medição em pacotes anteriores deste repo.
- **Correção mínima:** o `medir.mjs` deve zerar `dobra`/`por_quadro` a cada rodada (ou deduplicar por `id+tema`) antes de gravar; re-medir e regenerar. Sem mudança de tela.

### Polimento

**REV4-08 · Polimento · Dono: H2 (dobra 720) · Dono sugerido: ui**
- **Evidência:** medido em 1280×720 (minha medição, bate com o H2): `prova_fim = 682`, `h2` «O que tem na mesa» em **682** (topo da seção de blocos) — ou seja, o título nasce **38 px acima** da linha de 720, com o 1º bloco cortado pela dobra. O H2 afirma o contrário em três lugares («começa abaixo da dobra (≈722)», `01-summary…:9`; `01-direcao…:104` A8; `02-componentes…:50`): a seção tem `padding-top: 40` (`extensoes…:308` área de blocos), mas o `h2` que a abre está dentro dela — o padding empurra o **conteúdo**, não o título, para 722.
- **Errado:** não quebra contrato (o H1 só exige hero+prova sem rolagem em 1280, e isso cumpre), mas a dobra fecha com título órfão no rodapé da viewport — exatamente o que A8 queria evitar. A afirmação «≈722» está factualmente errada (682 medido).
- **Correção mínima:** ou o `padding-top` vai para **depois** do `h2` (título dentro, grade 40 px abaixo → título em 682+40=722 de fato), ou corrigir o texto para «682, título na dobra». Recomendo a 1ª (1 regra no CSS).

**REV4-09 · Polimento · Dono: H2 (handoff) · Dono sugerido: ui**
- **Evidência:** o handoff U6 (`06-handoff…:48-53`) ancora LA-02/LA-05 nas medidas atuais (h1 108/102, CTA1 244/245) — corretas — mas **não** carrega os dois tetos do FIX2 «com faixa» (LA-02: com faixa, topo de [Criar conta] < 520 px). Medido por mim: offline 360 → 308 (< 520 ✓), erro 360 → 364 (< 520 ✓) — passa, mas o spec do U6, copiando só a tabela, não testa o ramo com faixa sem ninguém saber o número.
- **Correção mínima:** 2 linhas no roteiro U6 (`06…:48`): «com faixa offline: CTA1 308; com faixa de erro: 364 (teto LA-02: < 520)».

## 3 · O que entrou de verdade (para não reabrir à toa) — incl. medições próprias

Medição própria (Chromium/Playwright, amostras `telas\`, 360×800 e 1280×720, escuro+claro, `?tema=claro`, clique no tema, `reduce`, Tab real) — **confirma os números do H2**:

| Medida | H2 (JSON) | R3 (re-medido) |
|---|---|---|
| 360: `h1` / [Criar conta] / [Entrar] / hero fim | 108 / 244 / 304 / 427 | **108 / 244 / 304 / 427** (escuro=claro) |
| 1280: `h1` / CTAs / hero fim / prova fim | 102 / 245 / 341 / 682 | **102 / 245 / 341 / 682** |
| Overflow-x (360 e 1280, LN-01/03/04) | 0 | **0** (LN-02 boot também 0) |
| Alturas LN-01/03/04 (360) | 2395 / 2459 / 2515 | **2395 / 2459 / 2515** (1280: 1388/1435/1461) |
| Contraste texto — menor nó escuro/claro | 6,02 (`20:41`) / 5,11 (kicker) | **6,02 / 5,11 — 0 falhas < 4,5** (61–63 nós/página; hora `texto-3`/S1 e kicker âmbar/fundo) |
| Alvos | menor 44, CTAs 48, 0 abaixo | **menor 44** (marca 98×44, tema 44×44, legais 44), **CTAs 48/48** (hero e fecho, 360 e 1280) |
| Tab (LN-01) | skip→marca→tema→2 CTAs→2 fecho→3 legais→body | **idêntico, sem armadilha**; `activeElement` inicial = BODY; anel `:focus-visible` 2 px presente nos 10 (escuro `rgb(155,212,255)`, claro `rgb(31,95,153)`) |
| `prefers-reduced-motion` | `animation-name: none` | **confirmado** (hero/prancha `none` sob `reduce`; sem reduce, `ms-land-subir` 280 ms) |
| Tema ao vivo | alterna `data-tema`+`aria-label` | **confirmado** (claro⇄escuro, `aria-label` troca) — exceto `theme-color` (REV4-04) |

- **Fidelidade estrutural ao H1/DS:** um só DOM (`@container` 720 em `.ms-land`, `extensoes…:275` — nunca `@media` de layout nos quadros); hero = kicker «D&D 5e 2024 · SRD 5.2.1» + símbolo `#i-dado` (mesmo sprite do DS/Auth, `aria-hidden`) + `h1` «Mestral RPG» único + 1 frase + **[Criar conta]** primário 48 → `/criar-conta` + **[Entrar]** secundário 48 → `/entrar` + linha do convite como `<p>` sem link (`03…:49`); **hierarquia consistente nos dois viewports** (primário preenchido âmbar acima/em linha, secundário contorno; no 360 empilhado 328 px, no 1280 em linha 172 px cada — conferido também nos prints). 4 blocos com `h3` literais (Mesa ao vivo / Ficha que faz as contas / Regra à mão e NPCs da mesa / Sem sinal, a mesa continua), fecho «Comece a sua mesa» em banda S1 com a mesma dupla de CTAs, rodapé `<nav aria-label="Legal">` com `/licenca`, `/privacidade`, `/termos` ≥44 sublinhados permanentes + crédito literal em `--cor-texto-2` (não `texto-3`, LD-10 — medido 9,60/8,34).
- **Estados:** LN-02 boot = lockup C23 (96+34) + `<p role="status">` «Abrindo o Mestral…» + `aria-busy="true"`, sem landing/campo/botão (medido: 0 controles, Tab cai em body); LN-03 offline e LN-04 erro = landing inteira + faixa **sob o cabeçalho** com `role="status"` **na mensagem** (nunca `alert` — medido `alert=0` nos 3 estados), erro com [Tentar de novo] 48 irmão; sem autofocus (`activeElement`=BODY), `h1 tabindex="-1"` só programático, skip-link visível no foco (`left 0`, h 47). Dobra **com faixa** também cumpre LA-02 (REV4-09): offline CTA1 308, erro 364 (< 520).
- **Meta/OG:** `lang="pt-BR"`, `<title>` e description literais (`03…:30-31`), canonical `https://mestral-rpg.com.br/`, OG type/site_name/locale/title/description/url completos, `og:image` **omitido** (correto sem captura), `robots index,follow` como sinal sem LA próprio (REV3-09 respeitado), zero requisição externa/CDN (fonte do sistema, sprite inline), zero hex fora dos blocos de token (grep em `extensoes…` = 0; 9 tokens novos, todos medida — `03-tokens…:6-20`), `landing-ui.css` = `auth-ui.css` literal + delta (conferido: base e delta contidos no arquivo final).
- **Nada de hover-only:** os únicos `:hover` são cor de botão-tema (`extensoes…:113`) e cor/fundo dos links legais (`:249`) — nenhum conteúdo/ação só aparece no hover; `:active`/pressionado com token; foco não removido (exceto `h1`/`main`, alvos programáticos do H1). Copy proibida (`login/cadastro/usuário/token/setup/grátis/plano/…`) ausente da amostra (grep = 0); nenhuma promessa nova além dos 4 blocos (sem mapa/voz/3D/push/preço) — as únicas «novidades» são as regressões de literal já achadas (REV4-01/02).

## 4 · O que não verificou (e por quê)

- **Leitor de tela real, Safari/iOS, Firefox:** fora do alcance headless desta revisão (só atributos/ordem por DOM e Tab real em Chromium) — `@container`, `text-wrap: pretty` e `:focus-visible` não foram exercitados nesses motores; nada aqui aprova esses eixos.
- **Teste de ~5 s com pessoas (LA-09), LCP/CLS reais, zoom 200%, alto contraste do SO, brilho baixo:** `[NV]` também no H2 — sem participantes/rede real não há como validar; a dobra foi medida por rects, não por compreensão.
- **Runtime do app (U5):** redirects de `/`, `/setup`, marca logada→`/`, teto de 10 s, offline 2 ramos — são do H1 FIX2/U4/U5 (`deltas…`), conferidos aqui só como contrato que a UI **não** contradiz; o `tema.js` real ainda não troca `theme-color` (delta U5 anotado em REV4-04).
- **Capturas reais Mesa/Ficha e `og:image`:** não existem neste HEAD (é o miolo do REV4-03) — não verifiquei `alt`/peso de imagem porque não há `<img>`.
- **Catálogo inteiro quadro a quadro (24):** medi as 4 amostras standalone nos 2 temas/viewports e os estados LN-02/03/04; os 24 quadros do `index.html` foram conferidos por JSON/print, não re-medidos um a um (os totais bateram nas amostras).
- **GitHub Pages (publicado × HEAD):** não re-conferido por HTTP (rebuild é do X/ops).

## SOURCES

- `ux\20-landing-ui\00-index.md` → escopo/fronteira do H2 (só L-01), proveniência, LD-01 registrada
- `ux\20-landing-ui\01-summary\resumo-ui.md` → L1 do H2: veredito, LD-01…LD-10, números, pendências (incl. «opcional» do REV4-04)
- `ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → superfície Decide/Learn, LD-02 prancha, composição 360/1280, slop audit
- `ux\20-landing-ui\02-analysis\02-componentes-c51-c58.md` → reuso C1/C9/C11/C13/C23 + C51…C58 (anatomia/aria)
- `ux\20-landing-ui\02-analysis\03-tokens-novos.md` → 9 tokens de medida, 110 herdados, zero cor nova
- `ux\20-landing-ui\02-analysis\04-telas-e-estados.md` → LN-01…LN-05, matriz de estados, dobra, Tab
- `ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → AA/alvos/overflow/foco medidos pelo H2
- `ux\20-landing-ui\02-analysis\06-handoff-h3-u6.md` → classes/tokens/roteiro U6 copiados para H3/U5
- `ux\20-landing-ui\02-analysis\07-divergencias-e-decisoes.md` → P0 da prova (LD-01), prancha, checklist H1
- `ux\20-landing-ui\03-dossiers\gerar_catalogo.py:31-68,156-198,370` → literais da copy (REV4-01/02), prova (REV4-03), meta (REV4-04)
- `ux\20-landing-ui\css\extensoes-landing.css:113,150,249,275,285,324-325` → hover, animação, `@container`, símbolo 1280, reduced-motion
- `ux\20-landing-ui\telas\landing.html:15,18-26,30` → amostra LN-01 (meta, script de tema, markup)
- `ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos do H2 (ruído de tema no REV4-07)
- `ux\20-landing-ui\03-dossiers\prints\ln-01-360-escuro.png` · `ln-01-1280-escuro.png` → inspeção visual (hierarquia, prancha, rótulos)
- `ux\19-landing\02-analysis\03-copy-pt-br.md:30-35,46,50,56-59` → literais aprovados (title/meta, frase sem «ao vivo», blocos, prova)
- `ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md:95,157-160,195,204` → contrato de dobra, foco inicial, alvos, tema antes do paint
- `ux\19-landing\02-analysis\06-criterios-aceite-la.md:18,24,26` → LA-02 (literal+dobra), LA-08 (meta), LA-10 (prova P0), LA-16 (`theme-color` obrigatório)
- `ux\19-landing\deltas-para-U4-U5-U6.md:36,49,53-54` → splash×MED-BOOT, `theme-color`, literais fechados do FIX2
- `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md:14` → «sem captura → entregar sem a seção» (base do REV4-03)
- `ux\23-revisoes\R2-H1-landing.md` (REV3-04/05/08) → achados já resolvidos no H1 e reintroduzidos no H2 (REV4-01/02/04)
- `ux\12-splashscreen.md:28-35,56` → splash C23 não-bloqueante × boot LN-02 (REV4-05)
- `ux\05-design-system\README.md` · `index.html` → tokens «Vela e tinta», `#i-dado`, C23
- `ux\14-auth-ui\00-index.md` · `css\auth-ui.css` → base literal do CSS do H2 (C1, foco, reduced-motion global)
