# R22 · Revisão do SES2 — UI da seção de sessões em «Sua conta» (C79–C88, «Vela e tinta»)

- **Card:** R-SES2 (`t_00f8ed72`) · **DESTINO:** `ux\23-revisoes\R22-SES2-sessions-ui.md` · **Data:** 2027-01-01.
- **Objeto (SES2):** commit `79fd17a703b1507e2243e6ffbaa8e85aa0741700` — «docs(ui): UI das sessoes ativas em Sua conta» (2027-01-01 00:49:19 −0300), **114 arquivos, +26 089** — tudo em `ux\29-sessions-ui\` (`git show --name-only 79fd17a`: 0 fora do pacote): `00-index.md`, `01-summary\resumo-ui.md`, `02-analysis\01…06`, `index.html`, `css\extensoes-sessoes.css` (delta, 208 linhas) + `css\sessoes-ui.css` (concat, 2 075), `telas\` (16 amostras + `_estados.html`), `03-dossiers\` (`gerar_catalogo.py`, `medir.mjs`, `medicoes-sessions-ui.md`, `prints\medicoes.json`, **82 PNGs**). Nada em `ux\28\`, `ux\04…08`, `ux\21…27`, `app\`, `decisoes\`.
- **Base (SES1):** `ux\28-sessions\` no HEAD = `56870ed` (FIX-SES1; `R21b` = **APROVADO**, 13/13) — logo, `03-copy-pt-br.md` pós-fix, com `TX-03c`, regime único de datas e `aria-disabled`. `56870ed` (00:42:01) é **anterior** a `79fd17a` (00:49:19); o SES2 declara em `00-index.md:62` que leu `c7b4c21` (pré-fix).
- **HEAD revisado:** início `570a312feb806579943998be8f892eb96879be0e`; durante a revisão subiu para `933ec027822c00d46550ebcaf2ec513f53f3a464` (entraram `760bf5a` AJ-2 e `933ec02` FIX-A11Y, ambos só `app\docs\`) e, já com o documento escrito, para `83cdd06`/`5f7cf17` (`R20c` PU2 e FIX-PU1b, só `ux\26-push\`, `ux\23-revisoes\R20c…` e `evidencia\…fixpu1b-r20b.md`) — **nenhum** toca `ux\29-sessions-ui` nem `ux\28-sessions` (`git log 570a312..e3e2815^ -- ux/29-sessions-ui ux/28-sessions` vazio). Fim do trabalho: `e3e2815` (1º commit da revisão) + o ajuste de cabeçalho que acompanha este arquivo. Working tree sujo de outros cards (`app/web/src/styles/app.css`, `viewport.js`, `aj2-viewport.test.jsx`, `16-rolagem.spec.mjs`, `ux/05-design-system/index.html`, `ux/04-wireframes\`) — **não revisado**.
- **Método:** leitura integral da pirâmide, dos 16 HTML, `_estados.html`, `extensoes-sessoes.css`, `index.html`, `medir.mjs` e `medicoes.json`; confronto com o SES1 pós-FIX (`ux\28\…\03-copy-pt-br.md`, `02-fluxos-e-estados.md`, `04-hierarquia…`, `06-criterios-aceite-ses.md`) e com `R21`/`R21b`; **sonda própria em Chromium** neste host (16 amostras × 360×800/1280×720 × 2 temas, overflow; alturas A/B(1)/C; Tab real; `aria-disabled` focável; `prefers-reduced-motion`; contraste de selo/nota/divisória nos 2 temas; alvos a 1280; 429 × `role=status`; `aria-describedby` do SS-02); conferência byte a byte de `sessoes-ui.css` = `ds.css`+`app.css`+`auth.css` do app + delta; contagem/medição dos PNGs; diff do shell com `ux\27-push-ui\telas\np-01-b.html`.

---

## 1 · Veredito do SES2: **AJUSTES**

**0 Bloqueador · 3 Atritos · 10 Polimentos.** (13 achados `REV28-01…13`.)

O desenho está **certo no mérito** e foi medido de verdade: 10 componentes **C79–C88** (sem `C53`, início em C79; contagem fecha), 8 tokens apontando para tokens do DS (**0 hex** no delta), 16 amostras = página `/conta` inteira com o bloco entre «Notificações» e «Sair» (shell idêntico ao `np-01-b` — só mudam sprite e o script de foco), 82 PNGs 1:1 (dimensões conferidas: 64 quadros + 16 `-rodape` + 2 folha de estados). A sonda desta revisão reproduziu o que o pacote diz: alturas **A 458 → B(1) 459** (360) e **A 369 → B(1) 368** (1280) → salto 1 px; `overflow` 0 nas 32 amostras checadas; selo 105×24; alvos 175×48 / 241×48 / 218×48 / 262×48 a 1280 (mín. 48); Tab real nas linhas → massa com anel `solid 2px`; botão «Saindo…» **focável** (`aria-disabled="true"` + `aria-busy="true"`, **sem** `disabled`, `cursor: progress`); 429 com `.ses-espera` **sem** `role`/`aria-live` e `.ms-sr[role=status][aria-live=polite]` com o texto 1×; `prefers-reduced-motion` → `transition-duration: 1e-05s`, sem animação; contraste real reproduzido (selo 9,72/6,41; nota TX-13 5,44; divisória 3,88/3,27; 2 temas). A linha atual não tem botão, o rótulo não traz «· Outro» (0 ocorrências) e nada do resto de `/conta` foi redesenhado.

O que impede **APROVADO** são três **atritos** de sincronia com o SES1 **pós-FIX-SES1** e de coerência interna do pacote — todos corrigíveis sem redesenho:

1. **Falta a nota `TX-03c`** («O último uso é atualizado a cada 5 minutos.»), criada pelo FIX-SES1 (REV26-03) e **exigida pelo critério P0 SES-46** — não está em nenhuma das 16 amostras, nem no markup de referência, nem na copy/handoff/catálogo, nem no `EXIGE` do `medir.mjs` (REV28-01).
2. O **catálogo 1:1 (`index.html` §5)** publica **3 tokens errados** — a variante do selo que o próprio pacote rejeitou (`--cor-primaria-suave`, medida em 1,34/1,12:1) e a altura antiga do esqueleto (140/116 em vez de 157/122) (REV28-02).
3. **Wording «disabled» residual** em 5 lugares (tabela, catálogo, caption da folha de estados e comentário do CSS) contradizendo REV26-02 (P0) — o **HTML está certo** (`aria-disabled`), mas quem ler só a tabela/linha do catálogo implementa `disabled` (REV28-03).

Os 10 polimentos são de contagem/redação: `AC-310` obsoleta no handoff; «D-SES2-01…14» × 15 decisões; 16 px × 28 px e 26 px × 24 px; contagem de `-rodape` por amostra; «1 região viva em todos os estados» (no estado A são 2 `role="status"`); comentários do CSS (`role="status"`, `.ses-vivo` inexistente, nome de arquivo); typo «destruivo» e «Onde» do C84; datas (bucket «há N h» sem amostra; DIV-01/04/05 ainda no futuro); e o FIX-SES1 descrito como em curso.

---

## 2 · Achados `REV28-xx`

### REV28-01 · Atrito · Dono: ux (SES2) — falta `TX-03c` (SES1 pós-FIX, SES-46 P0)
- **Evidência (SES1 pós-FIX):** `ux\28-sessions\02-analysis\03-copy-pt-br.md:15` — `TX-03c` | nota do bloco (`ap-note`, junto de `TX-03`) | «O último uso é atualizado a cada 5 minutos.»; `:37` (REV26-03: «O bloco mostra sempre a nota `TX-03c`»); `:56` (estado C: «`TX-03` e `TX-03c` continuam»); `06-criterios-aceite-ses.md:87` (**SES-46, P0**: «… e a nota `TX-03c` «O último uso é atualizado a cada 5 minutos.» está visível no bloco»).
- **Evidência (SES2):** `grep -rn "TX-03c\|5 minutos\|atualizado a cada" ux/29-sessions-ui` = **0**. As amostras têm só `.ses-em-massa__nota` com a `TX-03` (ex.: `telas\ss-01-b.html:32`, `telas\ss-01-c.html:32`); `02-analysis\01-componentes-sessoes.md:128-129` (§7 C84 só cita `TX-03`); `03-telas-e-estados.md:58` (tabela de copy só «Nota (TX-03)»); `06-handoff-ses3-ses5.md:49`; `index.html:87` (linha C84 «nota TX-03»); `03-dossiers\medir.mjs:56-77` (`EXIGE` sem a frase).
- **Efeito:** SES3/SES5 seguindo o SES2 ao pé da letra entregam o bloco **sem** a nota que o SES-46 (P0) cobra — o «Último uso» fica com aparência de precisão que a histerese de 5 min não tem.
- **Correção mínima:** acrescentar `<p class="ap-note ses-em-massa__nota">O último uso é atualizado a cada 5 minutos.</p>` junto da `TX-03` (nas 16 amostras, `_estados.html`, markup de `01` §7, tabela de `03` §3, `06` §2.4, `index.html` §3, `EXIGE` do `medir.mjs`), re-medir e re-gerar os prints. Atualizar também `05` D-SES2-11/DIV-01/04/05 e `00-index:62` para o estado pós-FIX (ver REV28-13).

### REV28-02 · Atrito · Dono: ux (SES2) — `index.html` §5 publica tokens que o delta não usa (variante rejeitada)
- **Evidência:** `index.html:135` — `--ses-selo-fundo` → `var(--cor-primaria-suave)`; `:137` — `--ses-selo-texto` → `var(--cor-primaria)` («≥ 4,5:1 sobre `--cor-primaria-suave`»); `:139` — `--ses-esqueleto-linha` → `140px` (360) / `116px` (≥768). **O delta entregue e a L2 dizem o contrário:** `css\extensoes-sessoes.css:29-36` — `--ses-selo-fundo: var(--cor-primaria)`, `--ses-selo-texto: var(--cor-texto-sobre-primaria)`, `--ses-esqueleto-linha: 157px` / `-1280: 122px`; `02-analysis\02-tokens-novos.md:12-16` (mesmos valores) e `:68-69` (§4: fundo `--cor-primaria-suave` dá **1,34:1 / 1,12:1** e foi **rejeitado**). Sonda desta revisão confirma o CSS vivo (não o catálogo): selo `rgb(240,178,74)` — fundo × página = 10,10 (escuro) / 5,11 (claro), como nos pares de `02-tokens-novos.md` §3 (no cartão: 9,32/5,99).
- **Efeito:** o catálogo 1:1 é a peça que o SES3 copia — quem copiar a tabela do §5 leva a pílula reprovada (contraste < 3:1 no fundo) e o esqueleto descalibrado (o salto A→B medido de 1 px depende dos 157/122 px).
- **Correção mínima:** alinhar `index.html:135,137,139` ao `02-tokens-novos.md` §1 / `extensoes-sessoes.css` (ou gerar a tabela a partir do CSS).

### REV28-03 · Atrito · Dono: ux (SES2) — «disabled» residual em 5 lugares (contradiz REV26-02/P0 e o próprio HTML)
- **Evidência (o HTML está certo):** `telas\ss-01-e-linha-saindo.html:32` — `<button … aria-disabled="true" aria-busy="true">Saindo…</button>`; `telas\ss-02-c-ocupado.html:32` — [Cancelar] e confirmar ambos `aria-disabled="true"` (confirmar também `aria-busy`); todas as 16 amostras com 0 `<button disabled>` (sonda: `disabledAttr:false`, `tabIndex:0`, foco programático mantém `document.activeElement`).
- **Evidência (texto errado):**
  - `02-analysis\01-componentes-sessoes.md:214` — «SS-02 C ocupado … «Saindo…» + Cancelar **`disabled`**» (deveria ser `aria-disabled`, como em `03-telas-e-estados.md:24` e `01:149`);
  - `index.html:87` — «saindo = botão **`disabled` `aria-busy="true"`**»;
  - `index.html:126` — caption «SS-01 E · revogando linha — «Saindo…» (**disabled**, aria-busy)»;
  - `telas\_estados.html:31` — caption «C81 · outro · saindo (**disabled** + aria-busy)»;
  - `css\extensoes-sessoes.css:69` (e a cópia `css\sessoes-ui.css:1936`) — comentário «saindo (botão **disabled** + aria-busy)».
- **Efeito:** quem lê a tabela/catálogo (as peças de consulta do SES3/SES5) reimplementa `disabled` e perde o foco no `BODY` — exatamente o que REV26-02 fechou.
- **Correção mínima:** trocar «disabled» por «`aria-disabled="true"`» (ocupado/aguardando) nesses 5 lugares; manter só a proibição «nunca `disabled`» (`01:89,113`, `06:39,56`).

### REV28-04 · Polimento · Dono: ux (SES2) — `ss-02-a-1-outro.html` sem a nota TX-03 (contradiz D-SES2-08)
- **Evidência:** `telas\ss-02-a-1-outro.html:32` — a `<section>` vai do grupo direto ao `.ms-sr`; não há `.ses-em-massa` nem «O aparelho onde você está agora só sai pelo botão Sair, logo abaixo.»; já `telas\ss-02-b-2-outros.html:32`, `ss-02-c-ocupado.html:32`, `ss-02-d-offline.html:32` e `ss-02-d-5xx.html:32` trazem a nota. `02-analysis\05-decisoes-e-divergencias.md:17` (D-SES2-08: «No SS-02 a nota **TX-03** continua visível abaixo do grupo») e `03-telas-e-estados.md:44` (matriz SS-02 A–D: C84 = «—») discordam entre si.
- **Correção mínima:** incluir a nota (e o `.ses-em-massa__nota`) no `ss-02-a` (ou rever D-SES2-08/matriz e remover dos outros); re-medir/print.

### REV28-05 · Polimento · Dono: ux (SES2) — `AC-310` obsoleta no handoff
- **Evidência:** `02-analysis\06-handoff-ses3-ses5.md:10` — «se a faixa de AC (artefato) precisar de entradas, siga a regra do card (próxima faixa livre após as **AC-310** de M1 — conferir antes…)». O FIX-SES1 (REV26-06) fixou: `06-criterios-aceite-ses.md:6` → «depois de **AC-343**; o SES3 começa em **AC-344**».
- **Correção mínima:** trocar por «após as AC-343 (SES3 começa em AC-344)».

### REV28-06 · Polimento · Dono: ux (SES2) — «D-SES2-01…14» × 15 decisões
- **Evidência:** `02-analysis\05-decisoes-e-divergencias.md:1` — título «D-SES2-01…14»; a tabela tem **D-SES2-15** em `:24`; `00-index.md:13` diz «D-SES2-01…15».
- **Correção mínima:** «D-SES2-01…15».

### REV28-07 · Polimento · Dono: ux (SES2) — dois números «`[V]`» divergem da medição
- **Evidência:** `02-analysis\01-componentes-sessoes.md:127` — «Respiro entre o último botão de linha e a massa = **16 px** `[V]`»; mas `03-telas-e-estados.md:81`, `04-contraste-alvos-medicoes.md:108` e `01-summary:22` dizem **28 px** (16 da linha + 12 do gap `--esp-3`) — é o mesmo par medido. E `01:100` — «Altura medida `[V]`: **26 px** (24 de `min-height` + 2 de borda)»; `04:107` e `03:80` dizem **105×24**, e a sonda desta revisão deu 105×24 (`getBoundingClientRect`).
- **Correção mínima:** `01:127` → 28 px; `01:100` → 24 px (ou dizer «24 de caixa + 1+1 de borda desenhada»).

### REV28-08 · Polimento · Dono: ux (SES2) — contagem de `-rodape` por amostra errada (total certo)
- **Evidência:** `03-telas-e-estados.md:23` (`ss-02-b-2-outros` «4 + 4 `-rodape`») e `:24` (`ss-02-c-ocupado` «4 + 4 `-rodape`») — os PNGs reais têm **2** `-rodape` cada (só 360; em 1280 o bloco cabe em 720 — `medicoes-sessions-ui.md:139-142` lista só 360); `:28` diz «16 `-rodape` (… `ss-02-a…d`)» mas `ss-02-a-1-outro` **não** tem nenhum. Contei 82 PNGs: 64 + 16 + 2; `-rodape`: `ss-01-i-longos` 4, `ss-02-b` 2, `ss-02-c` 2, `ss-02-d-offline` 4, `ss-02-d-5xx` 4 = **16**.
- **Correção mínima:** corrigir as três linhas da tabela («4 + 2 (360)» em B e C; lista de `-rodape` sem `ss-02-a`).

### REV28-09 · Polimento · Dono: ux (SES2) — «1 região viva por bloco em todos os estados» é falso no estado A
- **Evidência:** `04-contraste-alvos-medicoes.md:123` — «Verificado: 1 região viva por bloco em todos os estados». No estado A o `<section>` tem **2** `role="status"`: o esqueleto (`telas\ss-01-a.html:32` → `<div class="ses-esqueleto" role="status" aria-busy="true" aria-label="Carregando…">`, exigido por SES1 `03` §4/§8) **e** `.ms-sr`. Sonda: `#conta-sessoes [role=status]` = `["ses-esqueleto|busy=true", "ms-sr|live=polite"]` no A e `["ms-sr"]` nos demais. O `medir.mjs:232` só conta `[role="status"][aria-live="polite"]` (por isso deu 1).
- **Correção mínima:** reescrever: «1 região de anúncio `[role=status][aria-live=polite]` (`.ms-sr`); o esqueleto tem `role=status` por SES1 `03` §8 — A tem 2 `role=status` por desenho».

### REV28-10 · Polimento · Dono: ux (SES2) — comentários do delta descrevem a versão anterior (REV26-11) e citam classe/arquivo inexistentes
- **Evidência:** `css\extensoes-sessoes.css:15` — «C88 .ses-espera … 429 «Aguarde N s» **(role="status") + .ses-vivo** (região viva)»; `:151` — «Tom de aviso … **role="status"** (não interrompe)»; `:20` — cita `04-contraste-alvos-medidos.md` (o arquivo é `04-contraste-alvos-medicoes.md`); a mesma linha 15 está copiada em `css\sessoes-ui.css:1882`; `03-dossiers\medir.mjs:249` procura `.ses-vivo` (classe que não existe; a região é `.ms-sr`) — o `or` com `.ms-sr[role="status"]` salva o teste.
- **Correção mínima:** atualizar os comentários (`.ses-espera` sem `role`; região viva = `div.ms-sr[role=status][aria-live=polite]`; nome do arquivo) e retirar `.ses-vivo` do `medir.mjs:249`.

### REV28-11 · Polimento · Dono: ux (SES2) — typo e omissão de «Onde» no catálogo
- **Evidência:** `index.html:81` — «**Nenhum** botão primário, **nenhum destruivo**, nenhum `<dialog>`»; `02-analysis\01-componentes-sessoes.md:21` (C84, coluna «Onde») — «SS-01 B, E, F, I · C = só frase», omitindo **H** e **SS-02 D** (onde a nota/`ses-em-massa` aparece; `03-telas-e-estados.md:43-44`).
- **Correção mínima:** «destrutivo»; «SS-01 B, E, F, H, I · SS-02 D · C = só frase».

### REV28-12 · Polimento · Dono: ux (SES2) — datas: DIV/D-SES2-11 no futuro e bucket «há N h» sem amostra
- **Evidência:** `05-decisoes-e-divergencias.md:20` (D-SES2-11) e `:30` (DIV-01) dizem que a faixa «há N h» × «hoje, HH:MM» «está sendo unificada» pelo FIX-SES1; `03-telas-e-estados.md:69` repete. O regime final já existe: `ux\28\…\03-copy-pt-br.md:34` e `06-criterios-aceite-ses.md:87` (SES-46) — «agora mesmo» → «há N min» → **«há 1 h» / «há {N} h» (< 24 h)** → «ontem, HH:MM» → «dd/mm/aaaa, HH:MM». Nenhuma das linhas das amostras exerce o bucket 1–24 h (as literais de `03-telas:54` vão de «agora mesmo»/«há 12 min»/«ontem, 21:04» a «{data}, {HH:MM}»).
- **Correção mínima:** atualizar D-SES2-11/DIV-01 à regra final e acrescentar uma linha (ou um caso em `_estados`) com «há 4 h» — ou registrar explicitamente que o bucket fica sem amostra.

### REV28-13 · Polimento · Dono: ux (SES2) — o FIX-SES1 é descrito como ainda em curso
- **Evidência:** `00-index.md:62` («o `ux\28-sessions\` lido estava em `c7b4c21`; o R-SES1 está em AJUSTES … esta camada já aplica o desenho corrigido»); `01-summary\resumo-ui.md:49` («O FIX-SES1 ainda omitia …»); `05-decisoes-e-divergencias.md:33-34` (DIV-04 «O FIX-SES1 **deve** alinhar `04` §4 e `02` §1 E»; DIV-05 «**deve** registrar no `03` §6/§7»); `:30` (DIV-01). No repositório, `56870ed` (FIX-SES1) é **anterior** a `79fd17a` e `R21b` já o deu por **APROVADO** (13/13).
- **Correção mínima:** reescrever essas notas no passado (base = `56870ed`, pós-FIX; o que o SES2 já aplica × o que ficou de fora — `TX-03c`, REV28-01).

---

## 3 · Conferência do foco (no HEAD `933ec02`; objeto `79fd17a`)

| Foco do card | Resultado | Evidência / ressalva |
|---|---|---|
| **C79–C88 no padrão do DS; sem `C53`; início em C79; contagens coerentes** | **ok** | `00-index.md:11`, `01-componentes-sessoes.md:14-25`, `css\extensoes-sessoes.css:5-16` — C79 bloco · C80 lista · C81 linha · C82 selo · C83 botão por linha · C84 massa/vazio/nota · C85 confirmação · C86 esqueleto · C87 erro · C88 429+anúncio = 10; `grep C53` no pacote = 0. 8 tokens (+1 auxiliar `--ses-esqueleto-linha-1280`, declarado em D-SES2-09). Reuso de `.conta-sec`, `.conta-sec__titulo`, `.ap-p`, `.ap-note`, `.ms-selo`, `.ms-btn--secundario .ms-btn--48`, `.ms-confirmar`, `.ms-alerta`, `.ms-esqueleto`, `.ms-sr`. |
| **Tokens / estados / hit ≥ 44** | **ok com ressalva** | 0 hex no delta (`grep -E '#[0-9a-f]{3,8}'` = 0); 33 pares×2 temas medidos (`medicoes.json` → `pares`); sonda: selo texto×fundo 9,72/6,41 e fundo×página 10,10/5,11; divisória sobre a página (360) 3,88/3,27; nota TX-13 sobre o fundo do SS-02 5,44/7,02 (escuro/claro). Alvos: 175×48 / 241×48 / 218×48 / 262×48 a 1280 e 48 de altura a 360 (sonda; a largura 313 no meu browser inclui barra de rolagem de 15 px — no headless do `medir.mjs`, 328). Sem controle clicável além dos botões. **Ressalva:** `index.html` §5 com 3 tokens errados (REV28-02); comentários do CSS (REV28-10). |
| **Linha de sessão (aparelho, «Este aparelho», último uso)** | **ok** | `telas\ss-01-b.html:32` — `.ses-linha__rotulo`, `.ms-selo ses-selo` com `ms-sr` « (onde você está agora)», `.ses-linha__meta` com 2 `<time datetime>` + `title`, linha atual **sem** botão e com a nota «Para sair aqui, use **Sair** logo abaixo.»; `aria-label` do botão da linha = «Sair deste aparelho — {rotulo}». Rótulo sem «· Outro»: `grep Outro` no pacote = 0 (usa «Aparelho desconhecido»; SES4 `4f4cf9a` também devolve `null`/desconhecido). |
| **Ação por linha; ação em massa + confirmação inline** | **ok** | `ss-01-b/b-1-outro`: «Sair dos outros aparelhos» (1) / «(2)» (2+); `ss-02-a…d`: `.ms-confirmar.ses-confirmar` `role="group"` + `aria-label` TX-10 + `aria-describedby="ses-conf-corpo"` (existe — sonda), 2 botões `.ms-btn--secundario ms-btn--48` (262×48 lado a lado a 1280; empilham a 360), `autofocus` em [Cancelar] (`document.activeElement` = «Cancelar» — sonda), `0` `<dialog>`/`aria-modal`, `0` `destrutivo`/primário no bloco. |
| **`aria-disabled`, nunca `disabled` (REV26-02)** | **ok no HTML; texto a corrigir** | `ss-01-e-linha-saindo:32` e `ss-02-c-ocupado:32` com `aria-disabled="true"`(+`aria-busy="true"`); 0 `<button disabled>` nas 16 amostras + `_estados`; sonda: botão «Saindo…» recebe foco (`activeElement === b`, `tabIndex 0`), `cursor: progress`; `medir.mjs:121,224,269` reprovam `disabled`. **Ressalva:** 5 textos ainda dizem «disabled» (REV28-03). |
| **Contagem do 429 fora do `role=status` (REV26-11)** | **ok** | Sonda em `ss-01-f-429.html`: `.ses-espera` com `role=null` e `aria-live=null`; `.ms-sr[role=status][aria-live=polite]` com «Muitas tentativas. Aguarde 27 s e tente de novo.»; botão em massa `aria-disabled="true"`; 1 `.ses-espera` por bloco; `medir.mjs:245-249` reprova `role`/`aria-live` no `.ses-espera`. |
| **Datas unificadas (REV26-01)** | **ok com ressalva** | Todas as literais são comuns aos dois regimes («agora mesmo», «há 12 min», «ontem, 21:04», «{dd/mm/aaaa}, {HH:MM}», «hoje»/«29/12/2026»); nenhum «hoje, HH:MM»; `<time datetime>` ISO válido (medido). **Ressalva:** pós-FIX falta o bucket «há N h» e o texto de DIV-01 está no futuro (REV28-12). |
| **2 temas, 360/1280, 0 overflow** | **ok** | Sonda própria: 16 amostras × (360 escuro, 1280 claro) = 32 casos com `scrollWidth − clientWidth = 0` em documento e `.ses-bloco`; `medicoes.json` dá o mesmo para os 66 quadros (64 + 2 estados). Alturas: A 458/369, B(1) 459/368, B(2) 594/449, C 295/258 — conferem com `03-telas:97-99`; salto 1 px. |
| **AA medido** | **ok** | Reproduzi em sonda os pares mínimos: texto 5,44 (TX-13 escuro), UI 3,23 (borda tracejada do ocupado escuro), foco 5,22 (claro). `medicoes.json` `resumo`: 0 falhas em texto/UI/alvo/overflow/aria/reduced; `pares_falhas: 0`. |
| **Foco / Tab** | **ok** | Tab real (CDP) em `ss-01-b` 360: 8 paradas — as 6 primeiras fora do bloco (trocar senha, 3 chips de notificação, Política, …) e depois «Sair deste aparelho — Chrome · Windows» → «Safari · iPhone» → «Sair dos outros aparelhos (2)»; todas com `outline: solid 2px 2px`; a linha atual não gera parada. O `h2` (`tabindex=-1`) tem anel próprio (`.ses-bloco__titulo:focus`, `extensoes-sessoes.css:52`). |
| **`prefers-reduced-motion`** | **ok** | Sonda com `Emulation.setEmulatedMedia`: `.ses-linha` → `transition-duration: 1e-05s`, `animation-name: none`; `medir.mjs` → `reduced_motion_falhas: 0`; regra `extensoes-sessoes.css:206-208`. |
| **Amostras / prints 1:1** | **ok com ressalva** | 16 amostras = `/conta` inteira (shell do `ux\27\…\np-01-b.html`, conferido por diff normalizado: só muda o sprite — ícones a mais no np-01 — e o script de foco); 82 PNGs com dimensões exatas (360×800 / 1280×720; `estados-ses2-1100` à parte) e 8-bit RGB; `sessoes-ui.css` = `ds.css`+`app.css`+`auth.css` do app (**iguais byte a byte** aos atuais) + delta **igual** a `extensoes-sessoes.css`. **Ressalvas:** contagem de `-rodape` (REV28-08); falta `TX-03c` nas amostras (REV28-01); `ss-02-a` sem a nota (REV28-04). |
| **Não redesenha o resto de `/conta`** | **ok** | Diff do shell contra `np-01-b`: identidade, «Seu e-mail», «Como você entra», «Senha», «Notificações», «Sair», «Excluir minha conta» e rodapé iguais; só a `<section id="conta-sessoes">` é nova (mais o `.ses-demo` nas amostras de anúncio, declarado «só amostra»). Ordem do DOM na sonda: Seu e-mail → Como você entra → Senha → Notificações → **Onde você está conectado** → Sair → Excluir minha conta. |

---

## 4 · HEAD, o que não verifiquei e limites

- **HEAD revisado:** `570a312` (início) → **`933ec02`** (fim da coleta; entraram também `5f7cf17` FIX-PU1b e `83cdd06` R20c PU2 — nenhum em `ux\29`/`ux\28`). O objeto é o `79fd17a` inteiro e não foi tocado depois (`git log 79fd17a..e3e2815^ -- ux/29-sessions-ui` vazio). `origin/main` no início = `570a312`; antes do push desta revisão = `5f7cf17`. Working tree suja de outros cards — **fora deste veredito**.
- **Sonda própria (2027-01-01, Chromium deste host, `browser_exec`/CDP):** 32 casos de overflow; alturas A/B(1)/B(2)/C nos 2 viewports; Tab real; foco do `aria-disabled`; `prefers-reduced-motion`; contraste de selo/nota/divisória nos 2 temas; alvos 1280; `.ses-espera` × `.ms-sr` no 429; `aria-describedby` do SS-02; ordem das seções no DOM. **Não** reexecutei o `medir.mjs` (depende do Playwright de `app\e2e`; os números do `medicoes.json` foram aceitos onde a sonda independente não alcançou — pares de token, folha de estados a 1100).
- **Não verifiquei:** inspeção visual dos 82 PNGs (o `vision_analyze` devolveu **429 — cota mensal** também nesta sessão; conferi dimensões/geometria/contraste por DOM, não o pixel); leitor de tela real (NVDA/VoiceOver/TalkBack); Safari/iOS, Firefox, alto contraste do Windows, zoom 200 % / texto grande; o app real com backend (`app\web`, SES5); `Esc`/`foco entre linhas`/guarda de clique (JS do SES5 — as amostras não têm JS de sessão); o comportamento do bloco «Notificações» nas amostras (o script de `aria-expanded` do np-01 foi substituído pelo script de foco — não é do SES2); se SES3/`ux\04…08` já aplicaram o pacote; o backend do SES4 além de conferir que `session-label.js` não emite «Outro» como sufixo (`· Outro`).
- **Nota sem efeito:** a largura do bloco a 360 medida na minha sonda deu 313 px (o Chromium com barra de rolagem de 15 px); o `medir.mjs` roda headless sem barra → 328 px, e a geometria relativa (alturas, salto, alvos em altura) fecha nos dois.

## SOURCES (NAVEGAÇÃO — REVISÃO)

- `ux\29-sessions-ui\00-index.md`, `01-summary\resumo-ui.md` → índice e resumo do SES2
- `ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md` → C79–C88 (markup/aria); `:214` (REV28-03), `:127/:100/:21` (REV28-07/11)
- `ux\29-sessions-ui\02-analysis\02-tokens-novos.md` → 8 tokens, pares; `:68-69` (§4 selo rejeitado) — base de REV28-02
- `ux\29-sessions-ui\02-analysis\03-telas-e-estados.md` → 16 amostras, matriz, copy; `:23-24,28` (REV28-08), `:69` (REV28-12)
- `ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md` → medições; `:123` (REV28-09)
- `ux\29-sessions-ui\02-analysis\05-decisoes-e-divergencias.md` → D-SES2-01…15 / DIV-01…06 (REV28-04/06/12/13)
- `ux\29-sessions-ui\02-analysis\06-handoff-ses3-ses5.md` → handoff SES3/SES5; `:10` (REV28-05)
- `ux\29-sessions-ui\index.html` → catálogo 1:1; `:81`, `:87`, `:126`, `:135`, `:137`, `:139` (REV28-02/03/11)
- `ux\29-sessions-ui\css\extensoes-sessoes.css`, `css\sessoes-ui.css` → delta e concat (REV28-03/10)
- `ux\29-sessions-ui\telas\ss-*.html`, `_estados.html` → 16 amostras + folha de estados
- `ux\29-sessions-ui\03-dossiers\medir.mjs`, `prints\medicoes.json`, `medicoes-sessions-ui.md` → medição e bruto
- `ux\28-sessions\02-analysis\03-copy-pt-br.md` → `TX-03c` (`:15,37,56`), regime de datas (`:34-35`)
- `ux\28-sessions\02-analysis\06-criterios-aceite-ses.md` → SES-46 (`:87`), AC-343/AC-344 (`:6`)
- `ux\28-sessions\02-analysis\02-fluxos-e-estados.md` → §1, §5.6–5.9, REV26-02/11
- `ux\23-revisoes\R21-SES1-sessions-ux.md` · `R21b-SES1-fix.md` → REV26-01…13 (fechados 13/13)
- `ux\27-push-ui\telas\np-01-b.html` → shell de `/conta` (diff do «resto»)
- `app\web\src\styles\ds.css` (`.ms-btn[aria-disabled="true"]` `:373`), `app\web\src\styles\app.css`/`auth.css` → base do concat
