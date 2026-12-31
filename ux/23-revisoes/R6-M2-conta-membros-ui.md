# R6 · Revisão paralela do M2 — UI de Minha conta/Membros/sessão expirada/OG («Vela e tinta»)

- **Card:** R6 · Revisão paralela do M2 (`t_58a1e682`; DESTINO `ux\23-revisoes\R6-M2-conta-membros-ui.md`) · **Data:** 2026-12-30 · **HEAD revisado:** `51f4d23` («docs(ux): UI de minha conta, membros e sessao expirada» — o M2 inteiro; M3/X ainda não estavam no HEAD) — todo `arquivo:linha` é desse estado. **Nada foi corrigido** — só este arquivo foi criado. `web\` do original não foi lido.
- **Escopo:** fidelidade da UI (`ux\22-conta-membros-ui\`: pirâmide C59–C65, CSS, catálogo `index.html` com 112 quadros, amostras vivas `telas\*.html`, OG) ao M1 **pós-FIX6** (`ux\21-conta-membros\`, MC-01…MC-58), ao DS «Vela e tinta» (`ux\05-design-system\`) e ao padrão do diálogo destrutivo de E2 (`ux\16-auth-account-delete-ui\`).
- **Método:** leitura integral da pirâmide M2 (00-index, L1, 01…06, dossier de medições) + conferência linha a linha contra M1 (`03-copy`, `04-hierarquia`, `06-criterios`) e E2; **medição própria em Chromium** (Playwright de `app\e2e`): as 5 amostras vivas em 360×800 e 1280×720 nos 2 temas (overflow, alvos, foco inicial, títulos), clique real em [Transferir mestre]/[Remover] com Tab/Shift+Tab/Esc, contraste computado dos pares críticos nos 2 temas, varredura dos 112 quadros do catálogo e inspeção do PNG do OG. Scratch de medição removido antes do commit.

## 1 · Veredito do M2

**AJUSTES — 1 Bloqueador, 3 Atritos, 2 Polimentos.** A forma está certa e medida: e-mail como texto puro (0 `<input>` em `conta.html`), confirmações inline `role=group` com [Cancelar] primeiro no DOM e focado ao abrir, `Esc` devolvendo o foco ao gatilho, ordem de Tab do painel de transferir **funcionando como o M1 pede** (ver §3), alvos ≥ 44 px, **0 overflow horizontal** nas 5 telas vivas e nos 112 quadros, contraste AA nos pares críticos dos 2 temas e cartão OG 1200×630 opaco dentro de todos os limites de M1 §8. O que reprova é **copy e cobertura pós-FIX6**: o sucesso ao remover saiu com o literal pré-FIX6 («foi removido da mesa. O personagem dele/dela fica na mesa.») em vez do aprovado «não está mais na mesa. O personagem fica na mesa.» — e sem a variante 2+; os `<title>` usam «· Mestral» em vez de «· Mestral RPG»; a ajuda do checkbox não vira `aria-describedby`; e três itens do FIX6 (campanha arquivada/DM-07/MC-58, MC-57/MC-58 no mapeamento do handoff e o erro de logout pós-REV6-02) não chegaram à UI/handoff. Nada exige redesenho — são correções de literal, de um atributo e de cobertura no gerador.

## 2 · Achados

### Bloqueador

**REV7-01 · Bloqueador · Dono: ui**
- **Evidência:** o sucesso ao remover usa o texto **anterior ao FIX6** (REV6-09 corrigiu exatamente isto no M1): a amostra viva anuncia «{nome} foi removido da mesa. O personagem **dele** fica na mesa.» (`telas\membros-mestre.html:188`, reproduzido em Chromium ao confirmar a remoção da Marina) e o quadro do catálogo diz «O personagem **dela** fica na mesa.» (`03-dossiers\gerar_catalogo.py:803`; o resumo de foco embutido no catálogo §5 repete a versão «dele»). O aprovado é «{nome} **não está mais na mesa.**» + «O personagem fica na mesa.» (1) / «**Os personagens ficam** na mesa.» (2+), **sem pronome e sem gênero** (`ux\21…\03-copy-pt-br.md:84`). Não existe a variante 2+ em nenhum lugar (`Os personagens ficam na mesa` = 0 ocorrências no catálogo e no gerador). Pior: a **confirmação** de remover e a de sair do jogador também enumera só dois nomes para 3+ personagens — `frase_personagens_confirm`/`frase_personagens_sair` fazem `{X} e {Y}` para qualquer `>= 2` (`gerar_catalogo.py:500-508`), sem o «e mais {k}» do M1 (`03:80,103`; `k = total − 2`). A própria doc do M2 reproduz o erro como se verificado: «`role=status` «Marina Costa foi removido da mesa. O personagem dele fica na mesa.»» (`02-analysis\03-telas-e-estados.md:147`). Se o M3 copiar os quadros como literais, MC-22/MC-32 reprovam na hora.
- **Correção mínima:** no gerador (e regenerar catálogo/prints/medicoes): sucesso sem pronome e sem «foi removido» — 0: «{nome} não está mais na mesa.» · 1: «… O personagem fica na mesa.» · 2+: «… Os personagens ficam na mesa.»; confirmação remover/sair com 3+: «Os personagens {X}, {Y} **e mais {k}** ficam na mesa: …» (`k = total − 2`). Corrigir a frase em `03-telas-e-estados.md:147`.
- **Dono:** ui (gerador → catálogo/prints).

### Atritos

**REV7-02 · Atrito · Dono: ui**
- **Evidência:** as 5 amostras vivas têm `<title>` com o sufixo **pré-FIX6**: «Sua conta · Mestral» (`telas\conta.html:6`), «Definir senha · Mestral» (`conta-definir-senha.html:6`), «Membros · Mestral» ×2 (`membros-mestre.html:6`, `membros-jogador.html:6`), «Entrar · Mestral» (`entrar-sessao.html:6`) — gerados em `gerar_catalogo.py:1776,1803,1851,2020,2065` (grep `· Mestral RPG` no gerador = 0). O M1 pós-FIX6 fixa **um** contrato, «· Mestral RPG» (sufixo global de `App.jsx:162`), nos literais das 5 telas (`03:24,51,71,99,113`) — foi exatamente o REV6-08, dado como CORRIGIDO no R5b. O M2 herdou o literal de E2 (`ux\16…\telas\conta.html:6` = «Sua conta · Mestral») sem aplicar o FIX6. Em Chromium, `document.title` medido nas 5 telas confirma o desvio nos 2 temas.
- **Correção mínima:** trocar os 5 literais no gerador para «… · Mestral RPG» e regenerar; MC-01 (sufixo único) volta a passar sem emenda nova.
- **Dono:** ui.

**REV7-03 · Atrito · Dono: ui/frontend**
- **Evidência:** a ajuda do checkbox «Sair da mesa depois de transferir» **não é `aria-describedby`**, como o M1 exige («a ajuda vem em `aria-describedby`», `04-hierarquia…:321`). Na amostra viva o `<input>` não tem o atributo (medido em Chromium nos 2 temas: `aria-describedby = null`) e a ajuda é um `<small>` dentro do texto do `<label>` (`telas\membros-mestre.html:125-126`) — ou seja, a ajuda entra no **nome acessível** da caixa, não na descrição; um leitor de tela anuncia «Sair da mesa depois de transferir. Seus personagens e as suas mensagens ficam na mesa.» como nome, sem distinguir rótulo de ajuda. O resto está certo (alvo = label inteiro, 105 px medido; foco visível na marca nos 2 temas).
- **Correção mínima:** `id` no `<small>` de ajuda + `aria-describedby` nesse id no `<input>` (no gerador e nas amostras que montam o painel); manter o label com só o rótulo visível.
- **Dono:** ui → frontend.

**REV7-04 · Atrito · Dono: ui**
- **Evidência:** três itens do **FIX6** não chegaram ao M2. (a) **Campanha arquivada** (DM-07/MC-58, `04:97` F-10, `03:92`): zero ocorrências de «arquivad» no catálogo, nas amostras e nas docs do M2 — sem selo «Arquivada», sem variante de confirmação; se o M3 copiar o catálogo, a mesa arquivada não tem visual nenhum. (b) **Mapeamento de critérios travado em MC-56**: o handoff manda incorporar «MC-01…MC-56 como AC-253…AC-308» (`02-analysis\05-handoff-m3-u6.md:15,89`; idem L1), mas o M1 pós-FIX6 vai até **MC-58 → AC-253…AC-310** (R5b: MC-57 Google/`voltar` e MC-58 arquivada) — o M3 incorporaria 56 critérios e perderia justamente os dois P0 do FIX6. (c) **Erro de logout pós-REV6-02**: o literal «Não foi possível sair agora. Nada mudou. Tente de novo.» (`03:36`) tem 0 ocorrências no catálogo; o quadro `fr-cm-01-erro-*` é o **erro de carga** («Não consegui abrir sua conta», `03:40`), não o erro ao sair com cookie preservado — o estado que o FIX6 criou (bloquear o [Sair] offline/5xx) não tem quadro.
- **Correção mínima:** (a) 1–2 quadros CM-03/CM-04 com selo «Arquivada» na meta e no topo da confirmação (ramo (a) da DM-07, default do M1); (b) handoff/L1 para «MC-01…MC-58 → AC-253…AC-310» com MED-VOLTA incluído; (c) quadro `fr-cm-01-erro-sair-*` com o alerta no bloco «Sair» + [Tentar de novo]. Tudo no gerador, sem tocar M1.
- **Dono:** ui.

### Polimentos

**REV7-05 · Polimento · Dono: ui (docs)**
- **Evidência:** as contagens divergem entre si: `02-analysis\04-contraste…:10` e o L1 (`resumo-ui.md:8`) dizem **2 468** nós de texto por tema; o `prints\medicoes.json` (`tema.*.nos_texto`) e o dossier comentado dizem **2 488**. É número de medição regenerado depois de a prosa ser escrita (o JSON é de 01:15Z, o commit de 01:16Z) — nenhum limite muda, mas quem auditar AA pelo dossier encontra dois totais.
- **Correção mínima:** alinhar a prosa ao valor do JSON (2 488) nas duas ocorrências, ou regenerar a prosa a partir do JSON no passo final do pipeline.
- **Dono:** ui.

**REV7-06 · Polimento · Dono: ui (harness/medir)**
- **Evidência:** o harness `03-dossiers\medir.mjs` prova foco inicial, `Esc` e sucesso, mas **não exercita a sequência de Tab do painel de transferir** que o M1 tornou testável no FIX6 (REV6-10/MC-24: foco em [Cancelar] → `Tab` → [Transferir mestre]; `Shift+Tab` → checkbox; do checkbox `Tab` → [Cancelar]). A doc afirma foco `[V]` por tela (`03-telas-e-estados.md:142-149`) sem esse passo. Conferi à mão em Chromium (2 temas): a sequência **está correta** — abriu em [Cancelar]; `Tab` → [Transferir mestre]; `Shift+Tab` → [Cancelar]; `Shift+Tab` → checkbox (`chk-sair-vivo`); `Tab` → [Cancelar] — mas o pacote não tem como regressão.
- **Correção mínima:** acrescentar ao `medir.mjs` os 4 passos de teclado do painel (e a conferência de `aria-describedby` do REV7-03) para o U6 herdarem o roteiro pronto.
- **Dono:** ui.

## 3 · O que entrou certo (não reabrir)

- **Foco, `Esc` e destrutivo com cancelar default — medido.** As 5 amostras abrem com `activeElement = h1` (`tabindex=-1`), nunca em campo nem no bloco de perigo. Abrir [Remover]/[Transferir mestre]/[Sair da campanha]/[Sair] (com fila) foca **[Cancelar]** (`role=group` + `aria-labelledby` → `h3`); `Esc` fecha e devolve o foco ao gatilho; confirmar remover/transferir devolve o foco ao `h1` com `role=status` (reproduzido em Chromium; idem o resumo `foco` de `medicoes.json`). O padrão casa com E2: no diálogo destrutivo de `ux\16`, [Cancelar] tem `autofocus` e confirmar nasce `disabled` (`telas\dialogo-excluir.html`, `.ms-dialogo__acoes`) — o M2 mantém a mesma regra sem `<dialog>`/`aria-modal` (0 nos 112 quadros) e sem prender foco (ED-26).
- **Painel de transferir: Tab/Shift+Tab corretos nos 2 temas** (sequência completa no REV7-06), checkbox com alvo = `<label>` inteiro de **105 px** em 360 e anel de foco visível na marca (escuro `rgb(155,212,255)`, claro `rgb(31,95,153)` sobre o painel). Falta só o `aria-describedby` (REV7-03).
- **Contraste AA confirmado por medição própria** (DOM vivo, 2 temas): destrutivo cheio 5,93:1 nos dois; [Sair da campanha] contorno **4,65:1 no claro** (pior par — bate com o pacote); [Remover] contorno 6,68/5,45; selo Mestre 6,97/5,33; aviso de sessão título 10,21/6,25 e corpo 13,31/14,91; kicker 10,10/5,11. Os 36 pares do dossier fecham (mín. texto 4,65:1; mín. UI 3,57:1 escuro / 3,84:1 claro; 0 falhas) — fora o total de nós (REV7-05).
- **Alvos e overflow:** menor alvo real **44 px** (marca «Mestral» 98×44; ações `.ms-btn--48` nunca abaixo de 48) e **0 overflow horizontal** nas 5 telas nos 2 viewports × 2 temas e nos **112 quadros** do catálogo (56 estados × 2 — ids únicos conferidos). O único elemento < 44 px é o `h1` `tabindex=-1` (31–39 px), que é foco programático, não alvo de toque — não conta. E-mail continua `<p data-readonly>` (0 `<input>` em `conta.html`, quebra `anywhere` no quadro `longos`).
- **Sessão expirada com a fronteira certa:** aviso `role=status` logo abaixo do `h1` «Entrar na mesa» (nunca foco, nunca `alert`/toast); o quadro `fr-cm-05-credencial-*` mostra o `401 invalid_credentials` como erro de campo **sem** o aviso de sessão (conferido no texto do quadro); `perdidos=1` no singular e linha de `voltar` opcionais como no M1.
- **OG cumpre M1 §8 no arquivo:** `og\mestral-rpg-1200x630.png` = **1200×630, 179,1 KB, RGB opaco** (IHDR color type 2, conferido byte a byte); lockup centrado dentro dos 90 % e do recorte 1:1, margem 163 px, só símbolo + «Mestral RPG» (sem tagline/CTA/URL/QR), `aria-label` da fonte = `og:image:alt` aprovado. (Os contrastes 15,75:1/10,10:1 do pacote são do DOM da fonte — ver §5.)
- **Higiene:** nada de hover-only (as 19 regras `:hover` só trocam cor/fundo; nenhum reveal por hover); `prefers-reduced-motion` presente no pacote (`css\conta-membros-ui.css:631-637` — spinner vira estático, esqueleto sem pulso); grep de proibições (`login`, `token`, `gm_must_transfer`, «Minha conta» como título etc.) limpo nas amostras; `tabindex` positivo = 0 no catálogo.

## 4 · Perguntas ao dono (com recomendação)

Nenhuma nova. As DM-01…DM-07 do M1 já foram endossadas no R5/R5b; o M2 desenha os dois lados de DM-03 (`so-google` com [Definir senha] / `so-google-sem` só com texto), o que está certo. O único ponto que precisa de sim antes do M3 é textual: aplicar os 4 itens de cobertura do REV7-04 (arquivada, MC-57/58, erro de logout) entra no escopo do FIX7 do M2 — recomendo **sim**, é gerador, não redesenho.

## 5 · O que não foi verificado

- **Leitor de tela real** (NVDA/JAWS/VoiceOver/TalkBack) e anúncios de `role=status`/`role=alert`/`aria-describedby` em AT — conferido no DOM e por teclado, não com AT (o REV7-03 é justamente a diferença que só o AT revelaria).
- **Safari/iOS, Firefox, zoom 200 %/texto grande, alto contraste do Windows** — não executados; os container queries e `color-mix` herdados não foram exercitados fora do Chromium.
- **Contraste dos 112 quadros pixel a pixel** e **pixels do PNG do OG** (arredondamento de antialiasing): medi o DOM das telas vivas, os pares de tokens e o arquivo (IHDR/tamanho); os 2 488 nós/tema e os contrastes do cartão são os números do harness do pacote, conferidos nos pares críticos.
- **Rede real** (`401`/`4401`/`409`/`429` com `Retry-After`), callback Google/`voltar`, validadores externos de OG e o `<head>` servido — são do U4/U5/U6; as amostras simulam sucesso local (com o sufixo «(Destino: /campanhas)», declarado na doc do M2).
- **M3/X e a árvore de terceiros** (`.tmp-p3-pyramid/` untracked) — fora do HEAD `51f4d23`, ignorados.

SOURCES (NAVEGAÇÃO — REVISÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\00-index.md
 -> Pirâmide M2 revisada (entrada, proveniência e limites)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\01-componentes-novos.md
 -> C59–C65: anatomia, aria e teclado conferidos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\prints\medicoes.json
 -> Números brutos confrontados com a medição própria (tema, foco, og)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md
 -> Literais aprovados (sucesso remover, títulos, erro de logout, arquivada)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Foco/Tab/Shift+Tab, `aria-describedby` do checkbox, alvos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\telas\dialogo-excluir.html
 -> Padrão E2 do destrutivo ([Cancelar] autofocus, confirmar disabled) confrontado com C62