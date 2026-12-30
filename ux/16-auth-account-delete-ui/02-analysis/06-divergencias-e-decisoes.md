# 06 · Divergências, conflitos e decisões de design (o que mudou e por quê)

- **Card:** E2 · **Data:** 2026-12-30 · Cada item diz **quem decide** e **o que fazer** se a decisão mudar.

## 1 · Diálogo (card E2) × página (E1 + ED-26) — **conflito real, resolvido com entrega dupla**

| Lado | O que diz |
|---|---|
| Card E2 | «diálogo de confirmação destrutivo (título, texto do que será apagado, campo de confirmação — senha ou digitação «EXCLUIR» conforme E1, botão destrutivo separado/não default, **foco inicial no cancelar**, Esc fecha, estados de erro/`aria-describedby`/`aria-live`, alvos ≥44)» |
| E1 §04 §2.4 | «Por que **página**, não diálogo» — o aviso é longo e dinâmico (5 blocos, um cartão por mesa, selects), não cabe num modal em 360×800; página dá link direto, «Voltar» do navegador e recarregamento seguro. «Nada de modal e nada de «tem certeza?» em cima de «tem certeza?».» |
| **ED-26 (P0)** | «procurar `[role=dialog]`, `[aria-modal]`, `window.confirm` no fluxo… Esperado: **nenhum diálogo/modal/confirm**» |

**Decisão `[D]`:** o **fluxo canônico** é a página `SC-02` (é o que os 36 ED testam e o que o U6 vai rodar). O **diálogo destrutivo** é entregue como componente **C39** — `dialog.ms-dialogo--conta`, C15 estendido com senha/e-mail + `EXCLUIR`, linha «Falta: …», alerta dentro da caixa, **foco inicial em [Cancelar]** (`autofocus`), `Esc` fecha (nativo), foco preso e devolvido, ≥ 44 — com palco congelado nos 2 temas, demo ao vivo no catálogo e `telas\dialogo-excluir.html`.

**Se o dono quiser o diálogo no fluxo:** o E1 precisa mudar o `04` §2.4 **e** o ED-26 (P0) e o ED-06 (ordem de foco) — sem isso o E3/U6 reprova. O componente já está pronto; a troca seria: em `SC-01`, [Excluir minha conta] abriria C39 em vez de navegar; a página `SC-02` continuaria existindo para o aviso completo.

## 2 · Ordem de foco de SC-02 — ED-06 × estrutura do E1 §2

- **ED-06** lista: `← Sua conta → select(s) → Exportar → senha/e-mail → [Mostrar] → EXCLUIR → Cancelar → Excluir minha conta → Privacidade`.
- **E1 §2** (ASCII) e a copy `03` §2.3 põem `[Política de Privacidade]` **dentro do bloco 3** («O que não é apagado»), antes de «Quer guardar uma cópia antes?» e do bloco de confirmação.

**Decisão `[D]`:** prevalece a estrutura do E1 (regra «DOM = visual»). Ordem real: `h1 → ← Sua conta → select(s) → Exportar → [Política de Privacidade] → senha/e-mail → [Mostrar] → EXCLUIR → [Cancelar] → [Excluir minha conta]`. **E3:** ajustar o texto do AC correspondente ao ED-06 (ou mover o link para o rodapé do bloco de confirmação, se preferir a lista literal — aí o bloco 3 fica sem o link). **U6:** testar a ordem real.

## 3 · Numeração dos componentes — C33 colide com uma **nota** do `auth-ui.css`

`ux\14-auth-ui\css\auth-ui.css` tem um bloco de comentário rotulado «C33 · SPLASH → AUTH (nota de sequência; desenho no C23 [DS])» para `.ms-auth__splash-nota` — **nunca entrou no DS** (o DS e o README param em **C32**). Os 9 componentes desta entrega numeram a partir de **C33** seguindo o DS. Se o E3/U3 preferir, renomeie a nota do `auth-ui.css` para «nota C24» (não é componente). Nada mais colide.

## 4 · `.ms-btn--quebra` (novo modificador de C1)

**Problema:** o DS define `.ms-btn{ white-space: nowrap }`. Com nome de mesa de **120 chars** (ED-04), o botão `Exportar «…» (JSON)` estoura o quadro: medido **+483 px** em 360 e **+23 px** em 1280.
**Decisão `[D]`:** modificador `.ms-btn--quebra{ white-space: normal; overflow-wrap: anywhere }`, usado nos botões com **nome dinâmico** (exportar) e nas ações do bloco de confirmação. Não altera o C1 base; quem não tem nome dinâmico continua `nowrap`.
**Alternativa descartada:** truncar com `text-overflow: ellipsis` — esconderia o nome da mesa justamente no botão que baixa a mesa.

## 5 · Campo travado (C2) — superfície do `:disabled`

**Problema:** o DS pinta `.ms-campo__entrada:disabled` com `--cor-fundo`. No tema claro o texto desabilitado (`#958974`) sobre `#ece3d0` fica **2,70:1**; no escuro, 3,2:1.
**Decisão `[D]`:** no estado «enviando» o campo travado mantém `--cor-superficie-2` (mesma superfície do campo em repouso): **3,35:1** no claro e **4,07:1** no escuro. Continua isento por WCAG 1.4.3 (controle inativo), mas legível; a borda tracejada e o texto desabilitado seguem dizendo «travado». Regra em `extensoes-ds.css` (não muda o DS).

## 6 · Ritmo compacto em ≥ 720 (obrigatório para o ED-03)

Com o ritmo do login, SC-01 media **779 px** em 1280×720 (não caberia sem rolagem — ED-03 exige que SC-01 e SC-03 caibam). Em `@container (min-width:720px)`: `.ms-auth__principal` padding 12/20/12, `.ms-conta__cartao` `padding:16; gap:12`, marca sem `margin-bottom`, `.ms-perigo` sem `margin-top` e `padding-top:16`. Resultado medido: **720 px exatos** em SC-01, SC-03 e nos deltas; SC-02 continua rolando (2 150 px).

## 7 · Selo da tela final: 56 → 44 px

Primeiro desenho com selo de 56 px e banner de status normal: em 360 o [Entrar] caía em **464 px** (ED-03 exige < 400). **Decisão `[D]`:** selo de **44 px** (continua alvo/ícone confortável e decorativo) + banner no formato compacto do C29 (`--compacto`, já existente) + `ms-fim__topo` em linha (selo ao lado do texto). [Entrar] medido em **382 px**.

## 8 · Linha «Falta: …» vazia reserva altura

`.ms-falta:empty{ visibility:hidden; min-height:20px }` — quando nada falta, a linha não tem texto (E1 §2.5) mas o espaço fica reservado, evitando o botão «pular» ao completar a última trava. O leitor de tela não anuncia nada (elemento vazio).

## 9 · Rodapé sem separador `·`

Com `Privacidade: [Política] · [Termos]` o `·` ficava **órfão** no fim da linha no 360. Virou `gap: 0 8px` entre `<span>Privacidade:</span>` e os dois links `.ms-btn-link--sm` (44 de altura). No 1280 cabem numa linha.

## 10 · `<select>` e rótulo com nome longo

`.ms-selecao{ min-width:0; max-width:100% }` + `min-width:0` em `.ms-mesa`/`.ms-mesa__campo` + `overflow-wrap:anywhere` no rótulo visível (`Quem passa a ser mestre em «{mesa}»`). Sem isso o `<select>` com opção de 80 chars empurrava o cartão. Medido com mesa 120 / membro 80 / personagem 120: **0 de overflow** nos 2 viewports e 2 temas.

## 11 · O que **não** mudou (e é intencional)

- Nenhuma cor nova; nenhum componente duplicado; `--cor-destrutivo*` já existia.
- Copy: **exatamente** a do E1 `03-copy-pt-br.md` (incluindo «Não tem volta.», «Falta: …», «Nada foi apagado»). Nenhum texto novo além de rótulos de aria e do C39 (fora do fluxo).
- Sem 6ª aba, sem 5º botão no cabeçalho, sem exclusão em `/campanhas` ou na Ajuda (ED-01).
- `ux\04…08` intocados; `ux\15` intocado; nenhum arquivo de `app\` tocado.
