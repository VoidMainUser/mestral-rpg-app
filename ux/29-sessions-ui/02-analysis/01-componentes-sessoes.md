# 01 · Componentes C79…C88 — anatomia, markup, aria, estados e medidas (1:1)

- **Card:** SES2 · **Data:** 2026-01-01 · **Base:** `ux\28-sessions\` (SES1: `03-copy-pt-br.md`, `04-hierarquia-acessibilidade-360-1280.md`, `01-onde-vive…`, `02-fluxos-e-estados.md`) · **DS:** `ux\05-design-system\` («Vela e tinta», `ds.css` + `app.css` + `auth.css`).
- **Numeração:** continua de **C78** (`ux\27-push-ui`); estes são **C79…C88** (10 componentes novos).
- **Convenção:** `[V]` = medido no browser neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada; `[NV]` = não verificado.
- **Regra:** a copy é a de `ux\28\03` (literal); a forma é desta camada. **Nenhum hex novo** — só tokens de `ux\05`.

## 0 · Onde vive (uma frase)

Bloco `<section class="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t">` em `/conta`, **entre «Notificações» e «Sair»** (ordem alvo com o PU1; se o PU1 ainda não estiver no código, entre «Senha» e «Sair»). Sem rota, sem aba, sem modal. Reusa `AuthShell largo` e todos os tokens do DS.

## 1 · Catálogo

| C | Componente | Classe raiz | Reuso (DS) | Onde |
|---|---|---|---|---|
| **C79** | Bloco «Onde você está conectado» | `.ses-bloco` | `.conta-sec` · `.conta-sec__titulo` · `.ap-p` | SS-01 A–I, SS-02 A–D |
| **C80** | Lista com separadores | `.ses-lista` | — (ul/li próprios) | SS-01 B–F, H, I · SS-02 |
| **C81** | Linha de sessão | `.ses-linha` (+ `--atual`, `--saindo`) | `.ap-note` · `.ms-sr` | SS-01, SS-02 |
| **C82** | Selo «Este aparelho» | `.ms-selo.ses-selo` | `.ms-selo` | linha atual |
| **C83** | Botão «Sair deste aparelho» | `.ms-btn--secundario .ms-btn--48.ses-acao` | `.ms-btn` | linhas que não são a atual |
| **C84** | Ação em massa · vazio · nota | `.ses-em-massa` (+ `.ses-em-massa__btn`, `.ses-vazio`, `.ses-notas`, `.ses-em-massa__nota`) | `.ms-btn` · `.ap-note` | SS-01 B, E, F, H, I · SS-02 D · C = só frase |
| **C85** | Confirmação inline SS-02 | `.ms-confirmar.ses-confirmar` | `.ms-confirmar` · `.ms-confirmar__acoes` | SS-02 A–D |
| **C86** | Carregando (A) | `.ses-esqueleto` | `.ms-esqueleto` | SS-01 A |
| **C87** | Erro de carga (D) / erro inline | `.ms-alerta.ms-alerta--auth.ms-alerta--status.ses-erro` | `AlertaAuth`/`.ms-alerta` | SS-01 D · SS-02 D |
| **C88** | Espera 429 (F) + anúncio | `.ms-alerta--aviso.ses-espera` · região viva `.ms-sr` · `.ses-demo` (só amostra) | `.ms-alerta--aviso` · `.ms-sr` | SS-01 F · E · H |

## 2 · C79 — bloco

```
<section class="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t" data-variante="B">
  <h2 class="conta-sec__titulo ses-bloco__titulo" id="conta-sessoes-t" tabindex="-1">Onde você está conectado</h2>
  <p class="ap-p ses-apoio">Estes são os aparelhos que entram na sua conta agora. […]</p>
  … C80/C84 …
  <div class="ms-sr" role="status" aria-live="polite" aria-atomic="true"></div>
</section>
```

- **Visual:** herda o `h2` de bloco do `/conta` (`.conta-sec__titulo`: Georgia `--t-lg` 17 px, peso 700, `--cor-texto`) e a borda superior de 1 px `.conta-sec` — a mesma de «Senha» e «Sair». Nada de ícone no título (SES1: não é perigo). O bloco tem `gap: 12px` (`--esp-3`) entre h2 → apoio → lista → ação → nota.
- **Hierarquia:** o único acento visual é o selo da linha atual (âmbar). **Nenhum** botão primário; **nenhum** botão destrutivo.
- **Apoio (TX-02):** `.ap-p` (13 px, `--cor-texto-2`, 1,5) — 3 linhas em 360, 2 em 1280. `max-width: 62ch` não limita o 360 (328 px) e evita linha longa no 1280 (544 px).
- **A11y:** `section[aria-labelledby]`; `h2` `tabindex="-1"` com anel visível quando focado por script (`.ses-bloco__titulo:focus` → 2 px `--cor-foco`, offset 2 — SES1 04 §4: «outline perceptível mesmo no h2»). A região viva é **uma só** e existe desde o estado A (vazia na carga).

## 3 · C80 — lista com separadores

```
<ul class="ses-lista" aria-label="Aparelhos conectados">
  <li class="ses-linha ses-linha--atual">…</li>
  <li class="ses-linha">…</li>
</ul>
```

- `list-style: none; margin: 0; padding: 0`.
- **Separador:** `.ses-linha + .ses-linha { border-top: 1px solid var(--ses-divisoria) }` com `--ses-divisoria: var(--cor-linha-forte)` (≥ 3:1 nos 2 temas `[V]`; ver `04`). Não é o único separador: cada linha tem 16 px de respiro acima/abaixo e rótulo em peso 600.
- **Sem scroll interno / sem `max-height`:** 5+ aparelhos rolam com a página (SS-01 I tem 6 linhas).
- **A11y:** `ul` com `aria-label="Aparelhos conectados"`; cada sessão é um `li`; não há numeração (rótulo repetido é normal — o desempate é «último uso»/data).

## 4 · C81 — linha de sessão

```
<li class="ses-linha [ses-linha--atual | ses-linha--saindo]">
  <div class="ses-linha__info">
    <div class="ses-linha__topo">
      <span class="ses-linha__rotulo">Chrome · Windows</span>
      <!-- só na atual: --> <span class="ms-selo ses-selo">…Este aparelho<span class="ms-sr"> (onde você está agora)</span></span>
    </div>
    <p class="ses-linha__meta">Último uso <time datetime="2027-01-01T10:36:00-03:00" title="01/01/2027 às 10:36">há 12 min</time> · Entrou em <time datetime="2026-12-29T15:02:00-03:00" title="29/12/2026 às 15:02">29/12/2026</time></p>
    <!-- só na atual: --> <p class="ap-note ses-linha__nota">Para sair aqui, use <b>Sair</b> logo abaixo.</p>
  </div>
  <div class="ses-linha__acao">
    <button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-acao"
            aria-label="Sair deste aparelho — Chrome · Windows">Sair deste aparelho</button>
  </div>
</li>
```

| Propriedade | 360 | ≥ 768 (1280) |
|---|---|---|
| `flex-direction` | coluna | linha (`info` · `ação`) |
| `padding` | 16 px 0 | 16 px 0 |
| `gap` info→ação | 12 px | 20 px (`--esp-5`) |
| `min-height` | — (conteúdo) | 56 px |
| botão | 100% da largura, 48 de altura | `width:auto`, à direita, topo alinhado |

- **Rótulo:** `--fonte-ui` 15 px peso 600 `--cor-texto` (`--t-md`), `overflow-wrap: anywhere`. Rótulos longos («Samsung Internet · Android») quebram no 360; nunca são cortados/truncados.
- **Topo:** `flex-wrap: wrap; gap: 8px` → em 360 o selo desce para a linha de baixo se não couber ao lado do rótulo (SS-01 I: o atual é o Samsung Internet · Android).
- **Metadados:** 13 px (`--t-sm`), `--cor-texto-2`, 1,45; `·` entre os dois trechos; `<time>` com `font-variant-numeric: tabular-nums`. `<time datetime>` = ISO da API; o `title` = «{dd/mm/aaaa} às {HH:MM}» (redundante, não essencial). 2 `<time>` por linha (`Último uso` e `Entrou`).
- **Nota da atual (`TX` da linha):** `.ap-note` 12 px `--cor-texto-3`, `Sair` em `<b>` → `--cor-texto`. **A linha atual não tem botão nem link** (única porta = [Sair] do bloco seguinte).
- **Ação (outras linhas):** «Sair deste aparelho» — `.ms-btn--secundario ms-btn--48` (48 px), **sem ícone** [D: menos ruído; o bloco não é destrutivo]. `aria-label` contextual «Sair deste aparelho — {rotulo}».
- **Estado `saindo` (E):** botão **`aria-disabled="true"` + `aria-busy="true"`** com texto «Saindo…» — **NUNCA o atributo `disabled`** (REV26-02: em Chromium, `disabled` joga o foco para `BODY`; o foco tem de ficar no botão). O visual é o do `[aria-disabled="true"]` do DS (borda **tracejada** `--cor-linha-forte`, fundo `--cor-superficie-2`, texto `--cor-texto-desabilitado`; `cursor: progress`) — muda a **forma** e o **texto**, não só a cor; a guarda no clique (clique com `aria-disabled` não dispara `DELETE`) é do SES5. O botão em massa continua habilitado (ações independentes). O `li` ganha `.ses-linha--saindo` (gancho de estado; não muda a cor da linha).
- **A11y:** botão nativo; Tab por linha na ordem do DOM (linhas → ação em massa); a linha atual não gera parada.

## 5 · C82 — selo «Este aparelho»

```
<span class="ms-selo ses-selo"><span class="ses-selo__ponto" aria-hidden="true"></span>Este aparelho<span class="ms-sr"> (onde você está agora)</span></span>
```

- Sobre `.ms-selo` (pílula, `min-height: 24px`, 12 px peso 600): **pílula âmbar cheia** — fundo `--ses-selo-fundo` (`--cor-primaria`), borda 1 px `--ses-selo-borda` (`--cor-primaria`), texto `--ses-selo-texto` (`--cor-texto-sobre-primaria`), ponto de 6 px `currentColor` antes do texto (`aria-hidden`). Mesma família visual do `.ms-selo--atencao` do DS; a versão suave (`--cor-primaria-suave` de fundo) foi rejeitada porque o fundo dava 1,34:1 / 1,12:1 contra o cartão (`02-tokens-novos.md` §4).
- **Marca por texto + forma:** a palavra «Este aparelho» é a marca; o ponto, a borda e o fundo são reforço. Contraste `[V]`: texto ≥ 4,5:1, borda e fundo ≥ 3:1 contra a linha nos 2 temas.
- Altura medida `[V]`: **24 px** (`min-height: 24px` em border-box — a borda de 1+1 px é desenhada dentro da caixa); não entra em nenhum alvo (não é clicável).
- **Não** usar `aria-hidden` na linha atual; o selo é conteúdo.

## 6 · C83 — botão por linha

| Estado | Atributos | Visual |
|---|---|---|
| normal | `button`, `.ms-btn--secundario.ms-btn--48.ses-acao` | fundo transparente, borda 1 px `--cor-borda-campo`, texto `--cor-texto` |
| hover | `:hover` (ou `.is-hover` no catálogo) | fundo `--cor-superficie-2`, borda `--cor-texto-2` (DS) |
| pressionado | `:active` | fundo `--cor-superficie-3`, `translateY(1px)` (DS) |
| foco | `:focus-visible` | anel 2 px `--cor-foco`, offset 2 (DS) |
| saindo | `aria-disabled="true" aria-busy="true"` (nunca `disabled`) | traço de `[aria-disabled="true"]` do DS + texto «Saindo…» + `cursor: progress`; foco fica no botão |

- **Não destrutivo** (`--destrutivo` proibido no bloco — verificado por `medir.mjs`). `white-space: normal` para o rótulo nunca estourar em 360. Ocupado = `aria-disabled="true"` + guarda (nunca `disabled`).
- Alvo `[V]`: 48 px de altura em 360 (largura total) e em 1280 (largura do texto + `--esp-5`×2).

## 7 · C84 — ação em massa · vazio · nota

```
<div class="ses-em-massa">
  <button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn">Sair dos outros aparelhos (2)</button>
  <div class="ses-notas">
    <p class="ap-note ses-em-massa__nota">O aparelho onde você está agora só sai pelo botão <b>Sair</b>, logo abaixo.</p>
    <p class="ap-note ses-em-massa__nota ses-em-massa__nota-uso">O último uso é atualizado a cada 5 minutos.</p>
  </div>
</div>
```

- **Peso: secundário, NÃO destrutivo** [D — o card perguntava «destrutivo?»; SES1 decidiu: só encerra sessão, não apaga dado; a confirmação inline não usa vermelho]. Rótulo conforme `03` §3: 1 outro → «Sair dos outros aparelhos»; 2+ → «Sair dos outros aparelhos (N)»; ocupado → «Saindo…»; 429 → «Sair dos outros aparelhos» + aviso.
- **Posição:** depois da lista (a pessoa lê os aparelhos antes de agir sobre vários).
- **360:** botão 100% da largura, 48 de altura; **≥768:** botão à direita (`align-self: flex-end`, largura do conteúdo), `.ses-em-massa` em coluna → botão em cima, notas embaixo à esquerda (como o wireframe de `ux\28\04` §3). Respiro entre o último botão de linha e a massa = **28 px** `[V]` (16 da linha + 12 do gap `--esp-3`; ≥ 8).
- **Vazio (C):** `<p class="ap-p ses-vazio">Você só está conectado neste aparelho.</p>` no lugar do botão; as notas TX-03 e TX-03c continuam.
- **Notas (TX-03 e TX-03c):** juntas em `.ses-notas` (`gap: 4px`), `.ap-note` 12 px `--cor-texto-3`; `Sair` em `<b>`. **TX-03** «O aparelho onde você está agora só sai pelo botão **Sair**, logo abaixo.»; **TX-03c** «O último uso é atualizado a cada 5 minutos.» (SES1 pós-FIX `TX-03c`; **SES-46 P0** — o bloco mostra sempre a nota, porque `last_seen_at` tem histerese de 5 min). Em 360 a TX-03 ocupa 2 linhas e a TX-03c 1 linha (`[V]`); em 1280, 2 + 1.
- **Em todos os estados:** `.ses-notas` fecha o bloco também em A (sob o esqueleto) e D (sob o alerta) e nas amostras SS-02 A–D (sob o grupo) — sempre com as duas notas.

## 8 · C85 — confirmação inline SS-02

```
<div class="ms-confirmar ses-confirmar" role="group" aria-label="Confirmar saída dos outros aparelhos" aria-describedby="ses-conf-corpo">
  <p class="ses-confirmar__titulo">Sair dos outros aparelhos?</p>
  <p class="ap-p" id="ses-conf-corpo">Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.</p>
  <p class="ap-note ses-confirmar__nota">Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.</p>
  <div class="ms-confirmar__acoes">
    <button type="button" class="ms-btn ms-btn--secundario ms-btn--48" autofocus>Cancelar</button>
    <button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Sair dos outros aparelhos (2)</button>
  </div>
</div>
```

- Substitui o botão em massa (gatilho some; grupo aparece no lugar). Reusa `.ms-confirmar` (superfície `--ses-confirmar-fundo` = `--cor-superficie-2`, borda `--ses-confirmar-borda` = `--cor-linha-forte`, raio `--raio-md`, padding `--esp-3`).
- **Título** em texto (não `h3`): é pergunta de um grupo de controles; `role="group"` + `aria-label` TX-10 + `aria-describedby` no corpo.
- **Dois botões iguais em peso:** `Cancelar` e o confirmar usam `.ms-btn--secundario ms-btn--48` (SES1 `03` §5: «a confirmação não usa `.ms-btn--destrutivo`»). A hierarquia vem da ordem (Cancelar primeiro, com foco) e do rótulo longo do confirmar. Em 360 os dois empilham (`flex: 1 1 160px` do DS); em 1280 ficam lado a lado. `white-space: normal`.
- **Foco:** [Cancelar] `autofocus` (como `Conta.jsx:124`); `Esc` fecha e devolve o foco ao gatilho (comportamento do SES5; não há JS nesta amostra).
- **Ocupado (C):** confirmar → «Saindo…» `aria-disabled="true" aria-busy="true"`; [Cancelar] também `aria-disabled="true"` (REV26-02: nunca `disabled` — o foco fica no botão que confirmou).
- **Erro (D):** alerta inline (`C87`) **acima** do grupo; o grupo continua aberto para retentar.
- **Não é** `dialog`, sem `aria-modal`, sem foco preso — verificado por `medir.mjs`.

## 9 · C86 — carregando (A)

```
<div class="ses-esqueleto" role="status" aria-busy="true" aria-label="Carregando onde você está conectado">
  <p class="ap-p ses-esqueleto__texto">Carregando onde você está conectado…</p>
  <div class="ses-esqueleto__linhas" aria-hidden="true">
    <div class="ses-esqueleto__linha"><span class="ms-esqueleto ms-esqueleto--titulo"></span><span class="ms-esqueleto ms-esqueleto--texto"></span><span class="ms-esqueleto ms-esqueleto--texto-2"></span></div>
    <div class="ses-esqueleto__linha">…</div>
  </div>
</div>
<div class="ses-notas">
  <p class="ap-note ses-em-massa__nota">O aparelho onde você está agora só sai pelo botão <b>Sair</b>, logo abaixo.</p>
  <p class="ap-note ses-em-massa__nota ses-em-massa__nota-uso">O último uso é atualizado a cada 5 minutos.</p>
</div>
```

- 2 linhas de 3 barras (`título` + 2 `texto`), separadas pela mesma divisória; `aria-hidden` nas barras; o texto visível repete o `aria-label`. Sob o esqueleto ficam as mesmas `.ses-notas` (TX-03 e TX-03c) dos demais estados.
- **Sem spinner** (SES1 04 §7). Animação de pulso é a do `.ms-esqueleto` do DS (`ms-pulsar`), desligada por `prefers-reduced-motion` do DS.
- **Altura calibrada:** cada linha do esqueleto tem `--ses-esqueleto-linha` (**134 px** em 360; **107 px** em ≥768, via `--ses-esqueleto-linha-1280`). Como as notas `.ses-notas` aparecem **nos dois lados** (em A sob o esqueleto, em B(1) sob o botão), o esqueleto reserva só a lista + o botão da ação em massa. `[V]`: o salto de altura A → B (com 1 outro) é de **1 px** em 360 (480 → 481) e **1 px** em 1280 (390 → 389) — limite 8 (ver `04` §3).

## 10 · C87 — erro de carga (D) e erro inline (SS-02 D)

```
<div class="ms-alerta ms-alerta--auth ms-alerta--status ses-erro" role="alert" aria-atomic="true" tabindex="-1">
  <svg class="ms-icone" …><use href="#i-alerta"/></svg>
  <div class="ms-alerta__corpo">
    <p class="ms-alerta__titulo">Sem conexão</p>
    <p class="ms-alerta__texto">Ver os aparelhos conectados precisa de conexão. Nada mudou.</p>
    <div class="ms-alerta__acao"><button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Tentar de novo</button></div>
  </div>
</div>
```

- É o markup do `AlertaAuth` (`components/auth.jsx:56-83`) com `tom='erro'` (padrão): `--cor-erro-fundo`, barra esquerda 4 px `--cor-erro`, ícone `i-alerta` 20 px `--cor-erro`.
- **Um alerta por vez**; some quando a ação tem sucesso. O resto de `/conta` (Sair, Excluir) segue funcional — o alerta fica **dentro** do bloco.
- Textos (03 §6): carga offline «Sem conexão» / «Ver os aparelhos conectados precisa de conexão. Nada mudou.»; carga 5xx «Não consegui ver seus aparelhos» / «Nada mudou. Tente de novo em instantes.»; DELETE 5xx «Não consegui desconectar o aparelho» / «Nada mudou. Tente de novo.»; POST 5xx «Não consegui desconectar os aparelhos» / «Nada mudou — eles continuam conectados. Tente de novo.»; SS-02 rede «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.». Botão [Tentar de novo] 48.

## 11 · C88 — 429 (F) e anúncio

```
<div class="ms-alerta ms-alerta--aviso ses-espera">
  <svg class="ms-icone" …><use href="#i-info"/></svg>
  <div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Muitas tentativas. Aguarde 27 s e tente de novo.</p></div>
</div>
```

- Tom de **aviso** (`--cor-aviso-fundo`, barra `--cor-aviso`), ícone `i-info` em `--cor-aviso` — **não** é erro do usuário e não usa o vermelho.
- **Sem `role`/`aria-live` no aviso visível** [D — REV26-11]: a contagem regressiva muda 1×/s num elemento **não-live** (`.ses-espera`, sem `role`), o que evita reanúncio por segundo. A **região viva única** do bloco (`ms-sr role="status" aria-live="polite"`) anuncia o texto **uma vez** quando o 429 chega (o mesmo texto de `03` §7) e fica quieta durante a contagem. O botão fica `aria-disabled="true"` (texto sem contagem: «Sair dos outros aparelhos») até zerar.
- **Anúncios (região viva, 03 §7):** «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» · «Esse aparelho já não estava conectado. A lista foi atualizada.» · «Você saiu do outro aparelho. […]» · «Você saiu dos {N} outros aparelhos. Eles vão precisar entrar de novo.» · «Não havia outros aparelhos conectados.» · «Muitas tentativas. Aguarde {N} s e tente de novo.»
- **`.ses-demo` (só amostra):** faixa tracejada fora do `<section>` que mostra no print o texto da região viva (que em produção é `ms-sr`, fora da tela). **Não vai para o app.**

## 12 · Estados × amostras

| Variante SES1 | Amostra (`telas\`) | O que prova |
|---|---|---|
| SS-01 A carregando | `ss-01-a.html` | C86, `aria-busy`, sem botão, salto ≤ 8 px para B (1 outro) + `.ses-notas` (TX-03/TX-03c) |
| SS-01 B lista (≥1 outro) | `ss-01-b.html` (2 outros) · `ss-01-b-1-outro.html` (1 outro) | C80/C81/C82/C83/C84, contagem no botão só com 2+, TX-03 + TX-03c |
| SS-01 C só este | `ss-01-c.html` | `.ses-vazio`, sem botão em massa, TX-03 + TX-03c |
| SS-01 D erro de carga | `ss-01-d-offline.html` · `ss-01-d-5xx.html` | C87, [Tentar de novo], resto de `/conta` intacto + `.ses-notas` |
| SS-01 E em andamento / resultado | `ss-01-e-linha-saindo.html` · `ss-01-e-linha-removida.html` | «Saindo…» `aria-disabled aria-busy` (foco fica); linha removida + anúncio (demo) |
| SS-01 F 429 | `ss-01-f-429.html` | C88 com contagem, botão `aria-disabled`, região viva |
| SS-01 H desatualizada | `ss-01-h-ja-nao-estava.html` | lista atualizada + anúncio «já não estava…» |
| SS-01 I borda | `ss-01-i-longos.html` | 6 aparelhos, rótulo longo (atual), «Aparelho desconhecido», rótulo repetido, `(5)` |
| SS-02 A 1 outro | `ss-02-a-1-outro.html` | TX-12a, [Sair do aparelho], foco em [Cancelar] + notas TX-03/TX-03c abaixo do grupo |
| SS-02 B 2+ | `ss-02-b-2-outros.html` | TX-12b + TX-13, [Sair dos outros aparelhos (2)] + notas TX-03/TX-03c |
| SS-02 C ocupado | `ss-02-c-ocupado.html` | «Saindo…» `aria-disabled="true" aria-busy="true"` + [Cancelar] `aria-disabled="true"` (nunca `disabled`) |
| SS-02 D erro | `ss-02-d-offline.html` · `ss-02-d-5xx.html` | alerta inline acima do grupo (TX-16/TX-17) + notas TX-03/TX-03c |
| SS-03 (reuso) | — (CM-05, `ux\22`) | `/entrar?motivo=sessao&voltar=%2Fconta` não muda |

- Folha de estados C81…C88 (normal/hover/pressionado/foco/ocupado `aria-disabled`): `telas\_estados.html` (2 temas). Inclui o caso «último uso há 4 h» (bucket 1–24 h do regime único de datas).
- Catálogo offline: `index.html`.

## 13 · Proibições respeitadas (`[V]` por `medir.mjs`)

- `0` `.ms-btn--destrutivo` (ou qualquer `*destrutivo*`) dentro de `.ses-bloco`.
- `0` `<dialog>`/`aria-modal`; `0` botão/link na `.ses-linha--atual`.
- `0` estado escondido em hover; `0` informação só em `title` (o `title` do `<time>` é redundante).
- `0` hex novo no delta (`css\extensoes-sessoes.css` só usa `var(--cor-*)`/`var(--esp-*)` do DS).
- `0` termo proibido no texto do bloco (`mozilla`, `IP`, `localiza`, `expira`, `user agent`, `token`, `sessão`, `todos os aparelhos`).
- `0` `<button disabled>` nas raízes `.ses-*`/`.est-cel` (REV26-02: ocupado = `aria-disabled` + guarda).

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\00-index.md` → índice da pirâmide
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\02-tokens-novos.md` → tokens e pares
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\03-telas-e-estados.md` → telas e matriz
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md` → medições
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\06-handoff-ses3-ses5.md` → handoff
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\03-copy-pt-br.md` → copy literal (SES1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\css\extensoes-sessoes.css` → delta entregável
