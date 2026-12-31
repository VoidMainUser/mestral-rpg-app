# R8b · Re-review curto do FIX8 — confirmar REV9-01…03 (X)

- **Card:** R8b (`t_bc627d63`; DESTINO `ux\\23-revisoes\\R8b-X-fix8.md`) · **Data:** 2026-12-30 · **HEAD revisado:** `bc29ca9` («docs(ux): ajustes da revisao R8 (X)», filho de `9f067fe`) — todo `arquivo:linha` é desse estado. **Nada foi corrigido** — só este arquivo foi criado. `web\\` do original não foi lido.
- **Escopo:** confirmar, com medição própria, se o FIX8 fechou os três achados do R8 (REV9-01 Atrito, REV9-02/03 Polimentos) — incluindo os mínimos obrigatórios do card: 0 `<p>undefined</p>` nos 95 quadros do wireframe; 0 id duplicado nos mockups (ou nota no README); resíduos editoriais fora.
- **Método:** leitura do R8 (`ux\\23-revisoes\\R8-X-consistencia.md`), da evidência do FIX8 (`evidencia\\pos-fase-b\\fix8-r8.md`) e do diff `c958372..bc29ca9`; greps de resíduo/contagem em `ux\\04/05/06/20`; **medição própria em Chromium** (Playwright do `app\\e2e`, ficheiros locais): 04/05/06/20 em 1280×720 e 360×800, tema claro pelo controle do próprio artefato (04: botão `[data-tema-doc-btn="claro"]`; 06: botão do quadro CM-03T 360) — contagens DOM, `<p>undefined</p>`/«undefined» no `innerText`, ids duplicados e resolução de `for=`/`aria-*` dentro do quadro, lead do DS, frases OG da landing, overflow e erros de console/página/rede; regeneração do catálogo da landing (`gerar_catalogo.py`) conferida fiel (working tree limpa em `ux\\20`).

## 1 · Veredito do FIX8

**APROVADO — 3/3 REV9 corrigidos, 0 abertos.** O FIX8 fechou o que prometia fechar, com a correção certa nos dois casos em que editou código: o `undefined` das caixas de estado sumiu dos 95 quadros (guarda no renderer **e** `st` completado em E19/E20 — defesa em profundidade, não só um dos dois), e os ids dos mockups foram resolvidos por quadro no gerador (`scopeIds`), não por remendo tela a tela — 0 duplicado no DOM, com `label[for]`, `aria-describedby` do C62 e símbolos `#i-*` resolvendo como antes. No REV9-03 o FIX8 fez o gesto certo nas duas metades: reescreveu a frase OG errada que ainda existia (LD-01) **e** o gerador que a reproduziria ao regenerar, e **não tocou** o lead do DS — porque ali não havia o que tocar (ver REV9-03a). Duas notas laterais, fora do escopo dos REV9, ficam registradas no §3 e não bloqueiam: a referência `aria-controls="convite-colar"` (pré-existente) e a frase histórica em `resumo-ui.md:60`.

## 2 · Por REV9 — CORRIGIDO / AINDA ABERTO

### REV9-01 · Atrito · `<p>undefined</p>` nas caixas de estado de E19/E20 — **CORRIGIDO**

- **Fonte (2 camadas, conferidas no diff):** (1) guarda no renderer — `ux\\04-wireframes\\index.html:1105` `const stItem = (i) => (s.st && s.st[i]) ? s.st[i] : '—'`, usado nas 4 caixas (`:1107-1110`); (2) `st` de E19 completado com 4 itens (`:2060-2065` aprox.) e o de E20 idem (`:2090-2095` aprox.), cada um apontando o estado canônico (CM-01/CM-01E). G1 manteve o `st` de 1 item (`:4230` aprox.) — a guarda cobre: no DOM, as caixas 2–4 de G1 renderizam `—`, não «undefined».
- **Medição própria (Chromium, 04 em 1280×720 e 360×800, escuro e claro pelo botão do harness):** `<p>` com texto «undefined» = **0** nos **95** `.ann`; «undefined» no `innerText` = **0**; `#e19`/`#e20` com 4 textos reais em `.ann-states .st p` («Vazio: /conta sempre tem a conta…», «Carregando: esqueleto do cartão…», «Erro de carga…», «Offline…»); 190 `.wf`; overflow de página = 0; 0 erro de console/página/rede. O mínimo obrigatório do card (0 `<p>undefined</p>` nos 95 quadros) está cumprido nos dois viewports e nos dois temas.
- **Nota:** o `data-total-telas` vazio que a sonda leu como atributo é só o `<span>`-seed do HTML estático (`04:461`, texto «95»); o JS preenche com `SCREENS.length` (`04:1153`) — 95 telas/190 quadros medidos no DOM, sem divergência.

### REV9-02 · Polimento · ids duplicados nos mockups — **CORRIGIDO**

- **Fonte:** `scopeIds` novo em `ux\\06-mockups\\index.html:5085-5099` (prefixa `id` por quadro `q-<tela>-<vp>-` e reescreve `for`/ `aria-labelledby|describedby|controls|details`/`href="#…"` **só quando** o alvo é id do próprio quadro; símbolos globais `#i-*` ficam), aplicado em `quadroHTML` (`:5099`). Nota permanente para testes em `ux\\06-mockups\\README.md:28` («Ids por quadro (REV9-02)»). O JS do harness não resolve telas por id literal (só os nós do índice, `:5143-5150`) e o CSS não mira ids de tela — o prefixo não quebra wiring interno (conferido por grep e pelo DOM abaixo).
- **Medição própria (Chromium, 06 em 1280×720 e 360×800, escuro e claro pelo botão do quadro):** **0 grupo de id duplicado** (1 258 ids, 1 258 únicos; era 308 grupos no HEAD do R8); `conteudo` = **1** (só o harness, `06:2155`); **204 `label[for]`**, 0 órfãos e 0 apontando para outro quadro; C62 nos dois quadros de CM-03T — `q-cm03t-360-cm03t-chk-sair` → `q-cm03t-360-cm03t-ajuda-sair` (e o par 1280), alvo no **mesmo quadro**, texto «Seus personagens e as suas mensagens ficam na mesa.»; 116 `.mk-tela` / 232 `.mk-quadro`; `use[href^="#i-"]` = 1 140/1 140 preservados; ponteiros `#t-cm01` (11) e `#t-iv03` (5) intactos; overflow = 0; 0 erro.
- **Resto não é do achado:** restam 4 referências `aria-controls="convite-colar"` cujo alvo não existe em quadro nenhum (painel recolhido) — pré-existente, citado pela própria evidência do FIX8, e **não** é duplicação de id (o defeito do REV9-02). Fica como observação no §3.

### REV9-03 · Polimentos editoriais — **CORRIGIDO** (03a já estava fechado no HEAD do R8; 03b corrigido pelo FIX8)

**03a — lead do DS (`ux\\05:2353`), cauda duplicada — CORRIGIDO (sem edição do FIX8, e corretamente).**
- O FIX8 **não tocou** o 05 (`git show bc29ca9 -- ux/05-design-system/index.html` vazio) e fez bem: em `c958372` (HEAD do R8) o lead já tem «que o frontend e os mockups (A6) vão consumir» **1×** e «moldura da aba Convites» **1×**. O diff de `a1fb452` (o passe X) mostra o corte exato: antes, «…vão consumir. moldura da aba Convites, formulário de convidar, «Convite enviado» uniforme, seção/lista, linha com status, confirmação inline de revogar, cartão de dados da prévia, aviso de sessão e tela «não vale mais») que o frontend e os mockups (A6) vão consumir.»; depois, só a frase final legítima. O R8 leu essa frase única de fechamento como sobra — o achado não era reproduzível no estado revisado, e editar o 05 teria reintroduzido ou removido texto legítimo.
- **Medição própria:** DOM `.ds-lead` com «vão consumir» = 1 e «moldura da aba Convites» = 1 em 1280×720 e 360×800, escuro e claro; 64 `article.ds-comp`; overflow = 0; 0 erro.

**03b — «só então `og:image`» na landing (`ux\\20:135,209`) — CORRIGIDO.**
- **Fonte:** LD-01 reescrita (`ux\\20-landing-ui\\index.html:135`; antes «— aí sim com `og:image`», agora «O `og:image` = cartão de marca 1200×630 no `<head>` (M3/AC-301), independente da captura; a prova no corpo continua proibida sem captura real (LA-10)»); a linha Prova (`:209`) já estava na forma M3 em `c958372` (conferido no histórico — o R8 a citou como resíduo, mas ela já dizia o texto certo). O **gerador** levava as duas frases antigas e foi corrigido nos dois pontos (`03-dossiers\\gerar_catalogo.py:645` LD-01, `:772` Prova), mais as 11 tags OG/Twitter em `standalone()` (`:322-331`) e a linha/parágrafo «Meta/OG» (`:792,794`) — de modo que regenerar **reproduz** o HEAD em vez de apagar a M3. `01-summary\\resumo-ui.md:12` idem.
- **Medição própria:** `grep "só então.*og:image"` em todo `ux\\20-landing-ui` = **0**; no DOM (1280/360, escuro e claro) «só então» = **0** e «og:image = cartão de marca» = **3** (LD-01, Prova e a nota do cartão OG); `python3 gerar_catalogo.py` reproduz `index.html`/`telas/`/`css/` **sem diff** (working tree limpa em `ux\\20` depois de regenerar); `telas/landing.html` traz as tags OG (6 `og:image`). 0 erro; overflow = 0 em 1280 e **64 px em 360 — pré-existente no HEAD** (harness de quadros de 360 px dentro do catálogo; declarado pela evidência do FIX8, fora do REV9-03).

## 3 · Observações fora do escopo (não reabrem os REV9)

- `aria-controls="convite-colar"` (4×, painel recolhido dos mockups): alvo inexistente no DOM inteiro — referência órfã pré-existente, não duplicação. Se um dia o painel abrir, o id precisa nascer dentro do quadro (e aí o `scopeIds` o prefixa sozinho).
- `ux\\20-landing-ui\\01-summary\\resumo-ui.md:60`: «…a seção só volta com captura real da Mesa/Ficha em 360×800 (LA-10) e então `og:image` (1200×630)» — frase histórica da lista de pendências H3/U5, sem o «só», em seção de época. Não é o REV9-03b; cortá-la é faxina editorial opcional para o próximo toque no arquivo.
- Duplicados de id **pré-existentes fora dos mockups** (medição rápida pós-JS, não tocados pelo FIX8 nem pedidos pelo REV9-02, que era só do 06): 04 com 5 grupos (`a1-aparencia`, `a1-conta`… — prováveis pares escuro/claro do harness) e 05 com 2 (`ds-h-blocs`, `ds-h-fecho`); 07 e 20 com 0. Ficam registrados para quem for mexer nesses artefatos; não são regressão do FIX8.

## 4 · HEAD revisado e o que não foi verificado

- **HEAD:** `bc29ca9` («docs(ux): ajustes da revisao R8 (X)») — 7 arquivos (04, 06 + README, 20 + gerador + resumo, evidência do FIX8). `origin/main` = `bc29ca9` (push ff conferido); GitHub Pages `built` com fonte `main`/`/` (a conferência byte a byte das 6 URLs é a da evidência do FIX8 — aqui só confirmei status/fonte, não re-medi o servido). O filho **U6** (`t_b6b9f989`) depende deste card: com o REV9-01 fechado, as anotações do wireframe estão limpas para copiar.
- **Não verificado:** contraste AA nó a nó e alvos ≥ 44 px dentro dos quadros (estrutura/overflow/erros conferidos; números vigentes são das evidências anteriores); leitor de tela real/árvore CDP — `for=`/`aria-*` conferidos no DOM, sem AT; Firefox/Safari/iOS, zoom 200%, `prefers-reduced-motion` exercitado; cliques de percurso nos artefatos (só o alternador de tema foi clicado); as amostras standalone `telas/*.html?tema=claro` além do catálogo; o protótipo (07) — fora do escopo do FIX8; rede real e validadores externos de OG.

SOURCES (NAVEGAÇÃO — RE-REVIEW)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R8-X-consistencia.md
 -> REV9-01…03 que este re-review confirma (evidência e correção mínima do R8)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix8-r8.md
 -> Evidência do FIX8 confrontada (medições declaradas × medidas aqui)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html
 -> Guarda `stItem` (:1105), `st` de E19/E20/G1 e os 95 quadros sem «undefined» (REV9-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html
 -> `scopeIds`/`quadroHTML` (:5085-5099), 0 id duplicado, C62 por quadro (REV9-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\README.md
 -> Nota «Ids por quadro (REV9-02)» (:28) para testes MED-DOM/U6
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html
 -> `.ds-lead` (:2353): 1 ocorrência legítima, já fechado em `c958372` (REV9-03a)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html
 -> LD-01 (:135) e Prova (:209) na forma M3; 0 «só então» (REV9-03b)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py
 -> Gerador corrigido (LD-01/Prova/OG) e regeneração fiel ao HEAD (REV9-03b)
