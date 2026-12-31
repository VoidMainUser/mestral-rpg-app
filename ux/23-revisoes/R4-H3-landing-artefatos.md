# R4 · Revisão paralela do H3 — landing `/` + modelo de papéis nos artefatos

- **Card:** R4 · Revisão paralela do H3 (`ux\04-wireframes\`, `ux\05-design-system\`, `ux\06-mockups\`, `ux\07-prototipo\`, `ux\08`, `ux\03`) · **Data:** 2026-12-30 · **HEAD revisado:** `19ed544` («docs(evidencia): registra resultado do Pages do H3»; H3 em `8b1e584` «docs(ux): landing e modelo de papeis nos artefatos») — todo `arquivo:linha` abaixo é do HEAD commitado lido no disco; árvore limpa além de `.tmp-p3-pyramid/` untracked de terceiro (não tocado). **Nada foi corrigido** — só este arquivo foi criado.
- **Escopo:** a landing entrou nos artefatos com os literais pós-FIX4 do H2 (`ux\20-landing-ui\`) e da spec pós-FIX2 do H1 (`ux\19-landing\`)? Papéis por campanha (conta sem papel; criar = mestre; aceitar convite = jogador; mesma conta os dois) sem rótulo global? Vazio pós-cadastro com os dois caminhos? `/setup` → redirect? Rotas públicas iguais às da IA (`/`, `/entrar`, `/criar-conta`, `/convite/:token`, `/privacidade`, `/termos`, `/documentos`, `/licenca`)? Critérios `LA-xx` nos `ux\08`? DS consistente (C novos), 2 temas/AA/≥44, Tab/aria, 0 overflow 360? Protótipo navega landing → cadastro → vazio → criar campanha → Mesa e `/` logado → Mesa? Nada de tela antiga remanescente (login antigo/setup)? Sem reabrir o que R2/R3/R3b já aprovaram.
- **Método:** leitura do diff `1b2e0d0..8b1e584` (11 arquivos) nos 6 artefatos, conferência linha a linha contra os literais do H1/H2 pós-FIX (`03-copy:46,57-58`, CSS do H2 FIX4, `R3b-H2-fix4.md`), e **medição própria em Chromium** (Playwright de `app\e2e` + harness, protótipo em 360×800 e 1280×720, claro via clique real no botão de tema, percurso completo de cadastro, rotas `/setup`, `/primeiro-acesso`, `/documentos`, Tab). `web\` do original **não** foi lido nem tocado.

## 1 · Veredito do H3

**AJUSTES — 3 Bloqueadores, 2 Atritos, 2 Polimentos.** O núcleo entrou certo e medido: os literais pós-FIX4 estão idênticos nos 4 artefatos HTML (frase sem «ao vivo», blocos «em 1 toque»/posse correta, sem prova, C51–C58 com C53 retirado, splash×boot escritos), `ux\03` §1.7/§2.1 fecha papéis e rotas corretamente, os `AC-213…252` (= LA-01…40) entraram nos `ux\08` com P-74/P-75, e o protótipo navega o percurso inteiro sem overflow. Mas **o setup antigo não saiu dos artefatos**: a tela E1/AV-08 «Sua mesa começa aqui»/«Criar conta de mestre» continua renderizável em wireframes e mockups e os critérios AC-139/P-69/AC-142 continuam exigindo o comportamento aposentado — contradição direta com AC-243, que o próprio H3 criou. Somam-se o `theme-color` ausente dos `<head>` e a rota `/documentos` só declarada. Nada exige redesenho: são remoções/amendos e 1 meta, listados abaixo (§2), com o que entrou certo em §3 para não reabrir.

## 2 · Achados

### Bloqueadores

**REV5-01 · Bloqueador · Dono: ux (wireframes/mockups)**
- **Evidência:** a tela antiga continua **desenhada como tela viva**, não como nota histórica: `ux\04-wireframes\index.html:1326-1356` define `id:'e1'` (E1 «Primeiro acesso — setup do mestre», `r:'/primeiro-acesso'`, corpo com «Sua mesa começa aqui» + [Criar conta de mestre] + 409 → `/entrar?motivo=configurada` «A mesa já está configurada…»); `ux\06-mockups\index.html:2976-2982` define `id:'av08'` (AV-08) com o mesmo corpo renderizado. O índice dos wireframes até rotula «E1 (legado — rota redireciona)» (`:864`), mas a ficha continua completa e clicável — quem consome o mockup/wireframe vê a tela aposentada como produto. Contraria `ux\03:116,419,531` («nenhuma tela diz…»), AC-243 (`ux\08:447`: «zero ocorrências…; o código não renderiza mais o componente do setup») e a própria delegação do H3 («nada de tela antiga remanescente»).
- **Correção mínima:** trocar o corpo das duas fichas por **1 quadro de redirect** (sem `h1`/formulário): «`/primeiro-acesso` · `/setup` — rota aposentada: 0 contas → `/criar-conta`; ≥ 1 → `/entrar` (`replace`)» com `five`/`focus`/`beh` do AC-242, ou remover as fichas e deixar o ponteiro para LN-07 (`ux\04\:5043-5045` já desenha esse quadro). Manter o id só se virar esse redirect.
- **Dono:** ux.

**REV5-02 · Bloqueador · Dono: ux (critérios)**
- **Evidência:** três critérios vivos continuam exigindo o comportamento aposentado, sem a nota de substituição que o H3 aplicou a AC-052: `ux\08:255` **AC-139** («com `setupRequired=true`… conferir redirecionamento a `/primeiro-acesso`; kicker «Primeiro acesso»; `409` → `/entrar?motivo=configurada`») e o roteiro **P-69** (`ux\08:685`, mesma expectativa); `ux\08:261` **AC-142** cobra `?motivo=configurada` como motivo válido de `/entrar`. Todos contradizem AC-242/243/245 (`ux\08:446,447,449`) e `ux\03:190` («`?motivo=configurada` não existe mais»). AC-052 ganhou a nota H3 (`ux\08:190,200,394`) — AC-139/AC-142/P-69 ficaram de fora e vão reprovar a implementação certa (ou aprovar a errada) no U6.
- **Correção mínima:** aplicar a AC-139 e a AC-142 a mesma emenda de AC-052 («SUBSTITUÍDO por AC-242…AC-244» / «some `configurada`») e reescrever P-69 como exercício do redirect de AC-242 (0 contas → `/criar-conta`; ≥ 1 → `/entrar`; 0 POST/setup). 3 edições de 1–2 linhas.
- **Dono:** ux.

**REV5-03 · Bloqueador · Dono: ux/ui (DS)**
- **Evidência:** o DS continua **ensinando** o motivo aposentado como uso legítimo do C29: `ux\05-design-system\index.html:4965` lista «mesa configurada» entre os usos de `?motivo=…` e `:4983-4989` renderiza o estado «aviso · motivo=configurada» com «A mesa já está configurada.»/«Entre com a sua conta.» — texto que AC-243 (`ux\08:447`) manda zerar e que `ux\03:190` declara inexistente. É componente, não tela: quem copiar o exemplo reintroduz o motivo no app real.
- **Correção mínima:** remover esse estado do palco do C29 (os outros motivos — sessão/senha/saiu/confirmado — bastam) e tirar «mesa configurada» de `:4965`.
- **Dono:** ui.

### Atrito

**REV5-04 · Atrito · Dono: frontend (heads dos artefatos)**
- **Evidência:** a troca de `theme-color` junto com `data-tema` (obrigatória no H2 FIX4/REV4-04 e em AC-228) **não entrou em nenhum** `<head>`: grep `theme-color` = **0** nos 4 HTML (`ux\04\`, `ux\05\`, `ux\06\`, `ux\07\`); os scripts de tema existentes só trocam `data-tema` (`ux\05:9-14`, `ux\07:15-21`). Medido no protótipo: `meta[name=theme-color]` = **ausente** nos 2 temas (claro via clique real só troca `data-tema`/rótulo). O fonte H2 faz certo (`ux\20-landing-ui\telas\landing.html:15,25-27,48-49`) e o DS até declara «Copiado de `extensoes-landing.css` (H2 FIX4)» (`ux\05:1888`) — mas só o CSS veio, o comportamento do `<head>` ficou para trás. Sem a meta, a barra do navegador no tema claro nasce com a cor de escuro — o flash que LA-16 promete não ter.
- **Correção mínima:** nos 4 `<head>`, adicionar `<meta name="theme-color" content="#12100d">` e a troca antes do paint (`#ece3d0` no claro), espelhando `landing.html:25-27` — e o clique do botão de tema idem. (No `ux\04`, lo-fi, basta a meta declarada + a troca no script de tema do documento.)
- **Dono:** frontend.

**REV5-05 · Atrito · Dono: ux (mapa/rotas)**
- **Evidência:** `/documentos` está **só declarada** em `ux\03` (`:170` «`/documentos` é o índice», `:200`, `:818`) — não existe em nenhum artefato executável: grep `documentos` = **0** em `ux\04\`, `ux\05\`, `ux\06\`, `ux\07\`; o parser do protótipo não conhece o segmento (`ux\07:3518-3542`) e, medido, `#/documentos` cai no guarda de autenticado → `#/campanhas` (usuário demo) em vez da página pública. A delegação lista `/documentos` entre as rotas públicas iguais às da IA; hoje ela não é alcançável em nenhum dos 4 artefatos.
- **Correção mínima:** ou desenhar a tela-índice (wireframe + mockup + rota pública no protótipo, como `/licenca`) ou retirar `/documentos` de `ux\03:170,200,818` declarando que o índice não existe como rota (os 3 legais são o alcance). Não deixar a IA com metade e metade.
- **Dono:** ux.

### Polimento

**REV5-06 · Polimento · Dono: ux (copy de anotação)**
- **Evidência:** o boot LN-02 é descrito como «lockup do C23» em `ux\04:4770` («Boot (LN-02): lockup do C23 (símbolo 96 + «Mestral» 34)…»). É o esqueleto `aria-busy`, não o splash — a frase frouxa que REV4-05 limpou no H2. O contrato certo está escrito ao lado (`ux\04:4809`, `ux\06:4316`, `ux\08:397` MED-BOOT: «o splash (C23…) é irmão do app e não conta como frame da landing»), então é só a anotação que pode confundir quem for medir.
- **Correção mínima:** «esqueleto de boot (lockup de marca, não o splash C23)» em `:4770`.
- **Dono:** ux.

**REV5-07 · Polimento · Dono: ux (roteiro)**
- **Evidência:** a tabela de cobertura mantém «Auth v2 (…/setup) | P-65–P-69 | AC-107–AC-142» (`ux\08:715`) sem remeter a P-74/P-75/AC-213…252 para o trecho aposentado — quem ler só a cobertura acha que o setup continua coberto por AC-139. Com REV5-02 resolvido, 1 remendo de tabela basta.
- **Correção mínima:** na linha, «(setup aposentado → P-74/P-75, AC-242)» ou nota equivalente.
- **Dono:** ux.

## 3 · O que entrou de verdade (para não reabrir à toa)

- **Literais pós-FIX4 idênticos nos 4 HTML:** frase «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.» sem «ao vivo» — DS `ux\05:7070`, mockups `ux\06:4221`, protótipo `ux\07:4218`, wireframes `ux\04:4739`; blocos 2/3 com «em 1 toque direto da ficha» e «as notas dele ficam só com ele» (`ux\06:4225-4227`, `ux\07:4184-4186`); grep das formas velhas («ao vivo no celular» na frase, «notas privadas só dele», «role a perícia direto da ficha») = **0** nos corpos da landing (os «ao vivo» restantes são o `<title>` e o bloco 1 «Mesa ao vivo», literais do H1). Medido no protótipo: os 4 textos renderizados batem palavra por palavra.
- **Sem seção ilustrativa:** grep `ms-land-prova|Exemplo ilustrativo` = **0** nos 4; DS declara C53 retirado (`ux\05:170,1889-1890,7090`), mockups idem (`ux\06:1433,1637`); medido: 0 `figure`/`img` dentro de `.ms-land`, únicos `h2` = «O que tem na mesa»/«Comece a sua mesa» (LA-10 cumprido pelo ramo b).
- **Splash × boot escritos:** `ux\04:4809`, `ux\06:4316`, MED-BOOT em `ux\08:397` e AC-224 (`ux\08:419`) — splash C23 irmão do app, 1×/sessão, não conta como frame da landing nem no MED-BOOT. (Resta só REV5-06, a anotação.)
- **Papéis por campanha corretos e sem rótulo global:** `ux\03:104-117` (§1.7) fecha conta-sem-papel/criar=`gm`/aceitar=`player`/mesma-conta-os-dois/`/me` sem papel, com o vocabulário proibido/permitido; fluxos em `ux\03:25,169-175,243-276`; telas LN-03…LN-06 no wireframe (`ux\04:4831-4987+`) e LN-05…LN-08 nos mockups (`ux\06:4363-4404`); vazio pós-cadastro com os dois caminhos (3 passos + nota per-campanha + [Tenho um convite] `aria-expanded`/`aria-controls`). Medido no protótipo: conta nova cai em `#/campanhas` com «Nenhuma campanha ainda», os 3 passos literais, os dois botões e o painel `#convite-colar` que foca o campo (placeholder do domínio canônico) — sem nenhum «conta de mestre/jogador».
- **Rotas e redirect:** `ux\03:83,123-200,419,531,553` — `/` landing/logado, `/setup`·`/primeiro-acesso` aposentadas (0→`/criar-conta`, ≥1→`/entrar`, `replace`, query descartada), `/criar-conta` canônica sem `/cadastrar`, marca → `/`. No protótipo, medido: `#/setup` e `#/primeiro-acesso` → `#/entrar` (contexto com contas) via `location.replace` (`ux\07:3560-3562,3587`) — sem tela, sem formulário; `#/` logado com 1 campanha → `#/c/<id>/mesa` (regra por `status`, `ux\07:3550-3558`). (Falta `/documentos` — REV5-05.)
- **Critérios `LA-xx` nos `ux\08`:** AC-213…AC-252 (= LA-01…40, 27 P0/13 P1) em `ux\08:405-460`, roteiro P-74/P-75 (`:695-696`) e cobertura (`:718`); AC-052 substituído com nota (`:190,200,394`), AC-053/036/037 com nota, AC-044/055/056/137 intactos. (Faltam AC-139/AC-142/P-69 — REV5-02.)
- **DS consistente:** 8 tokens novos no `:root` (`ux\05:170-179`), C51/C52/C54–C58 com fichas e estados (`ux\05:7052+`), CSS copiado do H2 FIX4 (`:1888`) com símbolo 40 visível também em ≥720; `prefers-reduced-motion` presente nos 4 (`ux\04:25`, `ux\05:2035`, `ux\06:1785`, `ux\07:2403`).
- **Protótipo navega o percurso pedido:** medido em Chromium — landing deslogada (CTAs 328×48 em 360, topo do CTA1 em 300 px, símbolo 40×40, 0 overflow, foco inicial no `h1`, Tab segue skip→marca→tema→CTAs) → [Criar conta] → cadastro → «Verifique seu e-mail» → link simulado → `/campanhas` vazia (L-02, painel de convite com foco no campo) → [Criar minha primeira campanha] → Mesa → `#/` logado volta para a Mesa dela sem frame da landing. Tema claro por clique real troca `data-tema` e o rótulo do botão para «Mudar para o tema escuro» (falta só o `theme-color` — REV5-04). 1280: símbolo 40×40, prancha 435×182, 0 overflow.

## 4 · O que não verificou

- **Contraste AA medido de novo e matriz de Tab completa (4 telas × 2 temas):** não re-executei o medidor do DS/mockups nem o do H2 — confio nos números commitados (H2: texto mín. 5,11:1 claro; DS tabela de alvos `:2761-2766`) + probe pontual de alvos/overflow no protótipo. Os casos LN-03…LN-08 isolados (só-jogadora/mista) foram conferidos por código, não um a um no navegador.
- **`/setup` com 0 contas no protótipo:** o contexto fresco nasce com contas demo (`setupFeito=true` → `/entrar`, medido); o ramo 0-contas → `/criar-conta` foi lido (`ux\07:3561`), não exercitado com storage limpo pós-zerar.
- **Leitor de tela real, Safari/iOS, Firefox, zoom 200%, LCP/CLS, MED-5S (LA-09):** fora do alcance headless — nada aqui aprova esses eixos.
- **Runtime do app (U5):** o `theme-color` do `app\web\index.html` real e o `tema.js` do app seguem delta do U5 (já registrado no H2) — REV5-04 é só sobre os artefatos deste repo.
- **GitHub Pages (publicado × HEAD):** não re-conferido por HTTP (rebuild é do fechamento/ops).

## SOURCES

- `ux\23-revisoes\R3b-H2-fix4.md` → literais pós-FIX4 conferidos (REV4-01…09) · `ux\19-landing\02-analysis\03-copy-pt-br.md:46,57-58` → frase/blocos do H1 FIX2
- `ux\04-wireframes\index.html:477,864-865,1326-1356,4724-5071` → LN-01…LN-07 + E1 viva (REV5-01) + boot/splash (`:4770,4809`) · `:4739,4747` literais
- `ux\05-design-system\index.html:170-179,1886-1891,2572-2586,2761-2766,4965,4983-4989,7052-7105` → tokens/C51–C58, alvos, C29 `configurada` (REV5-03)
- `ux\06-mockups\index.html:1433,1637,2976-2982,4218-4404` → AV-08 viva (REV5-01), literais `LN_FRASE`/blocos (`:4221-4227`), LN-01…LN-08
- `ux\07-prototipo\index.html:3518-3562,3587,4178-4236,7247-7250` → landing LN-01…04, redirect `replace`, regra do logado; `<head>:15-21` sem `theme-color` (REV5-04)
- `ux\03-arquitetura-informacao.md:25,83,104-117,123-200,243-276,419,531,553,818` → §1.7 papéis, mapa de rotas, `/documentos` declarada (REV5-05)
- `ux\08-criterios-aceite.md:190,200,255,261,394,397,405-460,685,695-696,715,718` → AC-052 emendado vs AC-139/142/P-69 vivos (REV5-02), AC-213…252, MED-BOOT
- Chromium (Playwright `app\e2e`): protótipo 360×800 (CTA topo 300, CTAs 328×48, símbolo 40×40, overflow 0, `prova=false`, foco no `h1`, Tab) + 1280×720 (prancha 435×182) + harness (percurso landing→cadastro→vazio→Mesa, `#/` logado→Mesa, claro por clique, `#/setup`/`#/primeiro-acesso`→`#/entrar`, `#/documentos`→`#/campanhas`)
