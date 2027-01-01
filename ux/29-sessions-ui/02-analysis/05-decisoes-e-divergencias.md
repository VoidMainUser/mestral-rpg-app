# 05 · Decisões de forma (D-SES2-01…15), divergências (DIV-01…06) e riscos

- **Card:** SES2 · **Data:** 2026-01-01 · **Base:** `ux\28-sessions\` (SES1, `56870ed` = **FIX-SES1**, pós-R21b APROVADO 13/13 — copy com `TX-03c`, regime único de datas e `aria-disabled`).
- **Ajustes do R-SES2 (`FIX-SES2`, 2027-01-01):** `REV28-01…13` aplicados em `ux\29-sessions-ui\` (ver `evidencia\pos-fase-b\fixses2-r22.md`): TX-03c nas 16 amostras; tokens do catálogo; textos `aria-disabled`; re-calibragem do esqueleto; datas, contagens e comentários.
- **Convenção:** `[D]` decisão desta camada (SES2); `[V]` medido neste pacote; `[NV]` não verificado.

## 1 · Decisões de forma

| ID | Decisão | Por quê / base |
|---|---|---|
| **D-SES2-01** | Ação em massa = `.ms-btn--secundario .ms-btn--48` — **secundária, NÃO destrutiva**; rótulo **«Sair dos outros aparelhos»** (nunca «de todos os aparelhos»). | O card perguntava «destrutivo?»: SES1 `03` §5 e `04` §1 já decidiram — nada é apagado, só encerra sessão; o rótulo não pode prometer derrubar o atual. A confirmação SS-02 também não é vermelha. |
| **D-SES2-02** | Selo «Este aparelho» = **pílula âmbar cheia** (`--ses-selo-fundo/borda: var(--cor-primaria)`; texto `var(--cor-texto-sobre-primaria)`) + ponto de 6 px + texto. | A alternativa «suave» (`--cor-primaria-suave`) reprova no critério «fundo ≥ 3:1 contra a linha» (1,34 / 1,12 `[V]`); a cheia dá 9,32 / 5,99 (cartão) e texto 9,72 / 6,41 `[V]`. Mesma família do `.ms-selo--atencao` do DS. |
| **D-SES2-03** | A linha atual **não tem botão nem link**; a única porta é o [Sair] do bloco seguinte, mais a nota «Para sair aqui, use **Sair** logo abaixo.» | SES1 `01` §1 / `04` §1; o [Sair] limpa cache/fila/snapshot; `DELETE` do id atual é 409. |
| **D-SES2-04** | Divisória entre linhas = `1px solid var(--cor-linha-forte)` (`--ses-divisoria`), com 16 px de respiro acima/abaixo; não é o único separador. | `--cor-linha` daria ~1,5:1; `--cor-linha-forte` dá 3,57 / 3,84 (cartão) `[V]` — atende SES1 `04` §6 sem depender só do espaçamento. |
| **D-SES2-05** | SS-02: **dois** botões iguais em peso (`.ms-btn--secundario .ms-btn--48`), na ordem [Cancelar] (foco inicial, `autofocus`) → confirmar. Em 360 empilham; em 1280 lado a lado. | SES1 `03` §5: «a confirmação não usa `.ms-btn--destrutivo` — usa `.ms-btn--secundario ms-btn--48`». Hierarquia por ordem e pelo rótulo com contagem. |
| **D-SES2-06** | Estado ocupado = **`aria-disabled="true"` + `aria-busy="true"` + guarda no clique**, **nunca** o atributo `disabled`. Vale para o botão da linha («Saindo…»), o botão em massa (429), o confirmar e o [Cancelar] do SS-02. | **REV26-02 (P0)**, aviso do orchestrator: em Chromium `disabled` joga o foco para `BODY`; com `aria-disabled` o foco fica no botão. O visual é o do `[aria-disabled="true"]` do DS (fundo `--cor-superficie-2`, borda tracejada, texto desabilitado — 3,35 / 3,23 `[V]`). `medir.mjs` reprova qualquer `<button disabled>` nas raízes: **0** `[V]`. |
| **D-SES2-07** | 429: a contagem («Aguarde {N} s…», muda 1×/s) vive em `.ses-espera` **sem `role`/`aria-live`**; a **região viva única** do bloco (`ms-sr role="status" aria-live="polite"`) anuncia o texto **uma vez** quando o 429 chega. | **REV26-11**: não se muda texto 1×/s dentro de `role="status"` (reanúncio por segundo). Verificado: `.ses-espera` sem role/aria-live; 1 região viva por bloco `[V]`. |
| **D-SES2-08** | No SS-02 as notas **TX-03** e **TX-03c** continuam visíveis abaixo do grupo (o wireframe de SES1 `04` §2 não as mostrava) — em SS-02 A–D. | Elas falam do aparelho atual e do «Último uso», não do grupo; são `ap-note` de baixa ênfase e não competem com a confirmação. Quem confirma lê «Você continua conectado neste aparelho.» no corpo. |
| **D-SES2-09** | **8 tokens novos** (com o par 360/1280 do esqueleto declarado como `--ses-esqueleto-linha` + `--ses-esqueleto-linha-1280`, 9 declarações no `:root`). | Contagem do card = 8 tokens (lógicos); o 9º nome é auxiliar do `@media`. `02-tokens-novos.md` §1. |
| **D-SES2-10** | Esqueleto A = 2 linhas de 3 barras com altura `--ses-esqueleto-linha` **calibrada** (134 px em 360; 107 px em ≥768) para `altura(A) ≈ altura(B com 1 outro)`. | Salto medido = **1 px** em 360 (480→481) e **1 px** em 1280 (390→389) `[V]` (limite 8). As notas TX-03/TX-03c (`.ses-notas`) aparecem em A e em B, então o esqueleto reserva só a lista + o botão (re-calibrado no FIX-SES2, REV28-01). Com N outros a lista cresce naturalmente (rola com a página). |
| **D-SES2-11** | Datas nas amostras: regime único de SES1 pós-FIX (SES-46) — «agora mesmo», «há N min», «há 1 h»/«há {N} h», «ontem, HH:MM», «{dd/mm/aaaa}, {HH:MM}»; `criadaEm` = «hoje»/«ontem»/«{dd/mm/aaaa}». As 16 amostras usam «agora mesmo», «há 12 min», «ontem, 21:04» e «{dd/mm/aaaa}, {HH:MM}»; o bucket «há 4 h» tem caso na folha de estados (`_estados.html`). | **REV26-01** resolvido no FIX-SES1 (`56870ed`): sem bucket «hoje, HH:MM». O `<time>` recebe o rótulo pronto do cliente — o desenho da linha não muda. |
| **D-SES2-12** | Selo: texto para leitor de tela **dentro** do selo (`<span class="ms-sr"> (onde você está agora)</span>`) em vez de `aria-label` no contêiner. | SES1 `03` §8 admite as duas formas; `ms-sr` mantém o texto visível «Este aparelho» e o auxiliar na mesma voz, sem `aria-label` em `<span>` genérico. |
| **D-SES2-13** | Botão por linha **sem ícone** («Sair deste aparelho» texto puro). | SES1 `03` §2: «Sem ícone obrigatório»; menos ruído numa lista de N linhas; o ícone `sair` fica no [Sair] do bloco seguinte (inalterado). |
| **D-SES2-14** | Amostras de `/conta` incluem o bloco «Notificações» (PU1, de `ux\27-push-ui`) — ordem alvo: **Notificações → Sessões → Sair**. | SES1 `01` §1: sempre imediatamente antes de «Sair»; se o PU1 ainda não estiver no código, o SES5 monta entre «Senha» e «Sair» (mesmo `<section>`, mesmo lugar lógico). O DOM do shell foi extraído literalmente de `ux\27-push-ui\telas\np-01-b.html` (somente leitura). |
| **D-SES2-15** | Nada anima no delta: sem `transition`/colapso nas peças novas; contagem do 429 sem animação; linha removida some no mesmo frame. | SES1 `04` §7; `prefers-reduced-motion` medido (`reduced_motion_falhas: 0`). |

## 2 · Divergências e registros (para SES3/SES5/dono)

| ID | Onde | O que | Como foi tratado |
|---|---|---|---|
| **DIV-01** | `ux\28\02` §4–§5 × `ux\28\03` §2 | Datas: `02` dizia «hoje, {HH:MM}» para < 24 h; `03` diz «há 1 h/ há {N} h» (< 24 h). | **REV26-01 fechado no FIX-SES1 (`56870ed`)**: vale o regime único de `03` §2 (`agora mesmo` → `há N min` → `há N h` → `ontem, HH:MM` → `dd/mm/aaaa, HH:MM`). As amostras usam só formas desse regime (D-SES2-11); o bucket «há N h» tem caso no `_estados`. O desenho da linha não muda. |
| **DIV-02** | `ux\28\02` §4 × `ux\28\03` §6–§7 | Textos de erro/anúncio ligeiramente diferentes (ex.: `02` «Não consegui desconectar o aparelho agora…» × `03` «Não consegui desconectar o aparelho» + «Nada mudou. Tente de novo.»; `02` junta título+texto numa frase). | Vale **`03`** (é a «copy final — fixe, não reescreva»). Amostras e `EXIGE` do `medir.mjs` usam os literais de `03`. SES5 não deve copiar de `02` §4. |
| **DIV-03** | `ux\28\01` §3 (nota) × `ux\28\03` §2 | Linha de aparelho desconhecido: `01` sugere «Aparelho desconhecido · não sabemos qual»; `03` diz título `{rotulo}` = «Aparelho desconhecido». | Vale **`03`**: título só «Aparelho desconhecido» (o fallback de anúncio «Você saiu do aparelho que não sabemos qual…» continua o de `03` §7). |
| **DIV-04** | `ux\28\04` §4 × **REV26-02** | `04` §2/§4 dizia que o botão fica `disabled` «e o foco permanece no botão» — em Chromium não permanece. | Aplicado **aria-disabled + aria-busy + guarda** (D-SES2-06), conforme REV26-02. O **FIX-SES1 (`56870ed`) já alinhou** `04` §4 e `02` §1 E; DIV fechada. |
| **DIV-05** | `ux\28\04` §4 × **REV26-11** | `04`/`03` §6 previam o 429 em `role="status"` com contagem 1×/s. | Aplicado: contagem em elemento **não-live**; anúncio único pela região viva (D-SES2-07). O **FIX-SES1 (`56870ed`) já registrou** em `03` §6/§7; DIV fechada. |
| **DIV-06** | `ux\28\03` §1 (`TX-03` / `TX-03c`) | TX-03 está tabelada como nota do rodapé do bloco e aparece também no wireframe como nota sob «Sair»; TX-03c é a nota irmã. Aqui as duas ficam **só** no bloco de sessões (não se mexe em «Sair»). | «Sair» segue inalterado (SES1 `03` §10). |

## 3 · Riscos e limites

1. **Altura do esqueleto calibrada** para o caso típico (atual + 1 outro); se a primeira resposta trouxer 4+ aparelhos, o bloco cresce ao trocar (a lista é dinâmica por natureza; não há como reservar N desconhecido). O limite de 8 px vale para o caso comum `[V]`.
2. **Rótulo vindo do servidor** (navegador · sistema) entra como texto — o SES5 deve renderizar como texto (React já escapa). O desenho suporta 26+ caracteres em 360 sem overflow `[V]`.
3. **`aria-disabled` não bloqueia clique sozinho** — a guarda no handler (não chamar `DELETE`/`POST` quando ocupado) e o `tabindex` (o botão continua tabulável) são responsabilidade do SES5. O desenho mantém foco e leitura corretos.
4. **Foco ao remover linha / Esc no SS-02 / `h2` focado** — comportamento (JS) do SES5; aqui há só os ganchos (`tabindex="-1"` no `h2`, `.ses-bloco__titulo:focus`, `autofocus` em [Cancelar], `role="group"`).
5. **Zoom 200 % / texto grande** — `overflow-wrap: anywhere` + `white-space: normal` nos botões; não medido (`[NV]`).
6. **`<time>` com horário local**: os rótulos são renderizados pelo cliente (SES5) a partir de ISO UTC; as amostras trazem literais de exemplo (data-base 01/01/2027, 10:48 −03:00).
7. **Duplicidade de rótulo** (dois «Chrome · Android») — sem numeração; desempate por «último uso»/data e ordem (`ss-01-i-longos`) `[V]`.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md` → anatomia C79–C88
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\02-tokens-novos.md` → tokens e pares
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md` → medições
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\07-decisoes-abertas.md` → DS-01…DS-07 (SES1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\03-copy-pt-br.md` → copy final (SES1)
