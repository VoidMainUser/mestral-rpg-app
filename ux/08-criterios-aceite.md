# 08 · Critérios de aceite UX por tela + roteiro de teste (Card A8)

> **O que é este documento.** A régua de qualidade da Fase A (UX) da reconstrução UI-driven do Mestral
> RPG — mesa online de D&D 5e 2024 (SRD 5.2.1) em pt-BR, com **mestre** e **jogadores**. Serve para
> duas coisas, e só para elas: (1) dizer, tela a tela, o que conta como «certo» em comportamento UX
> testável; (2) dar ao card seguinte (**A9 — validação em navegador**) um roteiro passo a passo, com
> dois atores mais o visitante do convite, para percorrer a noite de jogo no protótipo nos dois
> viewports e registrar evidência. **Este card (A8) não valida nada**: escreve critérios e roteiro.
> A medição, os screenshots e o veredito são do A9.
>
> **Fontes (folha em branco).** `ux\03-arquitetura-informacao.md` (abas, matriz GM×Jogador, estados,
> medidas 360×800 e 1280×720, seção 9.3 «entender em ~5 s», seção 9.4 acessibilidade, seção 6.4 tema),
> `ux\02-jornadas.md` (J01–J16), `decisoes\ADR-0001..0009` (em especial ADR-0009, tema claro) e o
> protótipo `ux\07-prototipo\index.html` + `README.md` (observado em 2026-12-29 — ver §0). Direções do
> dono: menos é mais; dividir para conquistar; abas; ajuda no primeiro uso; fluxo bem definido;
> templates por raça/classe; chat e rolagem ao vivo; celular 360×800 cidadão de primeira classe
> (teclado virtual não cobre o campo, área segura, alvos ≥ 44 px, uma mão, título/estado/ação
> principal em ~5 s); acessibilidade (foco visível, ordem lógica, `aria`, contraste AA, nunca só
> hover); PT-BR de mesa; sem bibliotecas/fontes externas (roda offline).

## Como ler este documento

**Estrutura.** Parte 1 = critérios transversais (valem para todas as telas). Parte 2 = critérios por
tela/aba. Parte 3 = roteiro de teste (passos P-01…P-71; P-65…P-69 são do Auth v2 — §2.1.1, AC-107…AC-142; P-70…P-71 são da exclusão da própria conta — §2.1.2, AC-143…AC-178). Parte 4 = template de relatório para o A9.
`§0` registra o que foi observado no protótipo ao escrever — sem resultado de validação.

**IDs e prioridades.** Cada critério tem um ID sequencial único (`AC-001`…). Prioridade:

| Prioridade | Significado |
|---|---|
| **P0** | Bloqueia o aceite. Falha = protótipo reprovado no item (privacidade/vazamento, overflow em 360, alvo < 44 px, foco invisível, contraste < AA, rolar em > 1 gesto, beco sem saída, tema que não persiste). |
| **P1** | Importante. Falha = ressalva registrada; 3+ falhas P1 reprovam o conjunto. |
| **P2** | Desejável. Falha vira observação, não reprova. |

**Viewports.** `360×800` (celular, primeiro cidadão) e `1280×720` (desktop), sempre registrados com
navegador, `deviceScaleFactor` e tema (escuro/claro) no relatório. Salvo indicação contrária, todo
critério de layout/alvo vale **nos dois viewports**.

**Métodos reutilizáveis** (citados nos critérios para não repetir o procedimento; todos se executam
no DevTools/consola do navegador, sem tocar no código):

| Método | Procedimento |
|---|---|
| **MED-360** | Em 360×800, avaliar `document.documentElement.scrollWidth <= window.innerWidth` (nunca `>`), e confirmar que nenhum elemento tem `getBoundingClientRect().right > innerWidth + 1`. Inputs com valor longo têm `scrollWidth` interno maior — isso é do campo, não é overflow de layout; classificar antes de reportar. |
| **MED-ALVO** | Para cada controle interativo visível (botão, link, chip, aba, item de sub-aba, linha rolável): `getBoundingClientRect()` com `width >= 44` **e** `height >= 44`. Linhas de lista ≥ 56 px de altura. Espaçamento entre alvos vizinhos ≥ 8 px (não pode haver sobreposição). |
| **MED-FOCO** | Navegar só com **Tab / Shift+Tab / Enter / Espaço / Esc / setas**. Em cada parada: `document.activeElement` visível na tela **e** com anel de foco perceptível (screenshot do elemento focado). Ordem conferida contra a ordem visual/DOM declarada em `03 §9.4`. |
| **MED-CONTRASTE** | Para cada par texto/fundo visível (incl. selos, texto desabilitado isento, bordas de estado): razão ≥ **4,5:1** texto normal, ≥ **3:1** texto grande e elementos gráficos/estado. Calcular do `getComputedStyle` resolvendo o primeiro fundo opaco do ancestral — nunca repetir hex da documentação. Repetir com tema escuro **e** com tema claro. |
| **MED-TEMA** | Tema = escuro sem chave salva; ativar **Claro** em Ajuda; conferir `localStorage.getItem('mestral.tema')` e `document.documentElement.dataset.tema`; recarregar (F5) e repetir a leitura **antes** de qualquer clique. |

**Atores e como simulá-los no protótipo.** O **mestre** é o papel padrão ao abrir. Para trocar
(barra do protótipo → **Demo → Papel na mesa**): `Mestre`, `Jogador (Rafa)` (entra como Rafa, dono de
**Lira**, direto na Mesa) e `Visitante (convite)` (desloga e abre a prévia `#/convite/vale-7k2p`).
A mesma barra troca **Rede** (Online/Offline), **Estado da tela atual**
(Normal/Carregando/Erro/Vazio) e **Aparência** (Escuro/Claro — mesma chave `mestral.tema` do app).
O botão **Roteiro** da barra tem 12 paradas que preparam dados e levam à tela do passo; os passos da
Parte 3 citam a parada equivalente quando existir. A barra Demo/Roteiro (56 px) é **cromo do
protótipo, não faz parte do app** — critérios sobre «nenhum controle visível» referem-se ao app,
não à barra, e nenhum critério pode ser reprovado pela barra estar presente.

**Evidência mínima por critério.** Screenshot do estado (com nome `AC-###-slug.png` no viewport
correspondente) **mais** o número medido quando o critério pede número, **mais** os passos executados
(Parte 4). «Parece certo» sem print não conta.

---

## §0 · O que foi observado no protótipo (sem validar)

Observação exploratória em 2026-12-29 (servidor estático local efêmero, encerrado ao fim; nenhuma
medição de aceite executada — isso é o A9; nenhum arquivo do protótipo alterado). Registrado para
que os critérios abaixo nasçam realistas e para o A9 não redescobrir o mapa:

- **Abertura:** cai em `#/campanhas` como **Mestre**, com dados de exemplo (campanha «Crônicas do
  Vale», id `cr`; fichas `lira`, `tomo`, `yara`; notas `n1..n4`; NPCs `npc-maren`, `npc-chefe`,
  `npc-lobo`; convite válido `vale-7k2p`). Barra **Demo** (papel · rede · estado · aparência) +
  **Roteiro** (12 paradas) no topo de todas as telas.
- **Mesa (mestre):** cartão «Instale o Mestral neste aparelho» dispensável, apontamento de 1º uso com
  «Entendi», feed com sussurro (→Léo), rolagem **Privada**, handouts (pública com trecho; «Só mestre»
  com título), PV e combate; compositor com **Destinatário**, campo de mensagem, **Expressão:
  1d20** (com dica «digite 1d20 antes»), **Rolar**, **CD: sem CD** e **Rolagem privada: desligada**;
  abas Mesa · Ficha · Combate (badge «R2») · Caderno · Biblioteca.
- **Mesa (jogador Rafa):** sem ⚙ Campanha e sem «Privada»; sussurro «Mestre → você» visível com selo;
  handout de nota só-mestre **sem trecho e sem «Abrir nota»**; badge «Combate — Sua vez».
- **Visitante do convite:** prévia pública em `#/convite/vale-7k2p` — mesa, sistema, papel Jogador,
  validade, «Aceitar convite» e «Já tenho conta — entrar» — sem nenhum conteúdo da mesa.
- **Ficha:** lista por papel (GM vê «Fichas da mesa» + «Você não tem personagem»); folha de Lira com
  PV 9/12, CA 16, iniciativa +2, percepção passiva 10, deslocamento 30; **Dado: Normal · Vantagem ·
  Desvantagem** (`aria-pressed`); **CD —**; atributos, salvaguardas, perícias e ataques roláveis;
  `Editar` e `Cuidar · PV`.
- **Template (`#/c/cr/ficha/novo`):** 5 escolhas — Nome · Classe · Espécie (Elf gera subespécies) ·
  Antecedente · N perícias da classe («escolha a classe primeiro») — com resumo «o que já vem
  preenchido» e **Salvar personagem / Cancelar**.
- **Combate (mestre):** título + «⋯ Ações do combate»; «Rodada 2 · Turno 1/5 · Próximo: Goblin A»;
  linhas com iniciativa `(d20 n ± m)`, PV clicável, condição removível («Envenenado · 2 rodadas»);
  **Anterior / Próximo turno**.
- **Biblioteca:** sub-abas Catálogo · NPCs da mesa · Minha biblioteca; «14 tipos · 1.326 registros
  (amostra de 167 neste protótipo)»; 14 atalhos por tipo com contagem; busca + filtro por tipo.
- **Ajuda:** primeiro bloco **Este dispositivo → Aparência** com segmented `Escuro` (`aria-pressed`,
  «padrão») · `Claro` e o texto da chave `localStorage · mestral.tema` aplicada antes do paint;
  «Rever apontamentos», «Primeiros passos da mesa» (só GM), glossário de mesa e Licença.
- **Tema inicial:** sem chave salva, `data-tema` ausente no `<html>` (escuro por `:root`) — coerente
  com o AC-032; a **persistência e a ausência de flash são critério do A9**, não foram validadas aqui.

---

# Parte 1 · Critérios transversais

## 1.1 Layout em 360×800 (primeiro cidadão)

- **AC-001 — 360 sem rolagem horizontal (todas as rotas).** *Tel.: todas. Viewport: 360×800 (e 1280×720).* Método: MED-360 em **cada** rota da Parte 2 (36 rotas + 404), com e sem overlay aberto. Esperado: `scrollWidth <= innerWidth` em todas; nenhum elemento estoura pela direita. **P0.**
- **AC-002 — Overlays não estouram em 360.** *Tel.: folhas/diálogos (Destinatário, Expressão, CD, Filtrar, Presença, Ações do combate, Folha do combatente, Folha de PV, Compartilhar NPC, Exportar, confirmações, Demo, Roteiro).* Método: abrir cada overlay em 360×800 e aplicar MED-360 + MED-ALVO nos controles internos. Esperado: overlay cabe na viewport; ações finais (confirmar/cancelar) alcançáveis sem rolar na horizontal. **P0.**
- **AC-003 — Texto longo sem espaços não quebra o layout.** *Tel.: feed, notas, crônica, registro do catálogo, nomes.* Método: colar palavra única de 80+ caracteres sem espaços no campo de mensagem, no título de uma nota e no nome de uma ficha (via template/editar); conferir MED-360 e leitura integral (quebra em várias linhas, sem corte nem sobreposição; `overflow-wrap` efetivo). Esperado: o texto quebra dentro do cartão e o layout permanece íntegro nos dois viewports. **P1.**
- **AC-004 — Uma tela = um propósito, entendido em ~5 s (Mesa).** *Tel.: Mesa. Viewports: ambos.* Método: abrir a Mesa (mestre e jogador) e, sem interagir, responder em voz alta: (1) onde estou/título, (2) estado da mesa, (3) ação principal. Esperado: título da campanha no topo; estado legível («N na mesa · ao vivo» ou equivalente offline); ação principal única no terço inferior (**Rolar** / **Enviar**). Nenhuma segunda ação primária lado a lado. **P1.**
- **AC-005 — Os ~5 s valem nas demais abas.** *Tel.: Ficha (título «nome · classe», estado PV/CA/iniciativa, ação rolar/editar), Combate («Rodada N · Turno X/Y · Próximo:…», ação Próximo turno/ler a ordem), Caderno (contagem de notas/selos, Nova nota só GM), Biblioteca («14 tipos · 1.326 registros», Buscar).* Método: idem AC-004 por aba, nos dois papéis. Esperado: título + estado no topo fixo, ação principal no terço inferior. **P1.**
- **AC-006 — Rolar em 1 gesto a partir da Mesa.** *Tel.: Mesa. Viewports: ambos.* Método: um único toque/clique/Enter em **Rolar** com a expressão atual (`1d20` por padrão) e CD vazio. Esperado: cartão entra no feed («Rolando…» → resultado com total); nenhuma confirmação intermediária; CD só quando o chip foi preenchido antes. **P0.**
- **AC-007 — Abas alcançáveis com o polegar no celular.** *Tel.: barra de abas (Mesa · Ficha · Combate · Caderno · Biblioteca).* Método: em 360×800, alcançar as 5 abas **sem** segundo toque de ajuste de mira nem rolagem horizontal; conferir MED-ALVO (5 × ~72 px) + área segura inferior. Esperado: as 5 abas visíveis e tocáveis com uma mão, na metade inferior; aba ativa marcada por barra/peso (não só cor) com `aria-current="page"`. **P0.**
- **AC-008 — Alvos ≥ 44×44 px em 360×800.** *Tel.: todas.* Método: MED-ALVO em cada rota **e** dentro de cada overlay. Esperado: nenhum alvo interativo < 44 px em nenhum lado; linhas de lista ≥ 56 px; vizinhos com ≥ 8 px de respiro. **P0.**
- **AC-009 — Alvos ≥ 44 px também em 1280×720.** *Tel.: todas.* Método: MED-ALVO no desktop. Esperado: o mouse não reduz o alvo — nenhum controle abaixo de 44 px (incl. abas do topo, chips, ícones do cabeçalho). **P0.**
- **AC-010 — Teclado virtual não cobre o campo (360×800).** *Tel.: Mesa (mensagem, CD, expressão), editor de nota, editar ficha, nome no template.* Método: focar o campo com teclado virtual **emulado** (`visualViewport`) em aparelho/emulador real quando disponível; sem emulador, registrar **NÃO VERIFICÁVEL** com o motivo (nunca aprovar por inspeção de CSS). Esperado: compositor sobe junto com o teclado sobre a `visualViewport`; campo + botão de envio sempre visíveis; barra de abas **some** enquanto digita e volta ao fechar; último cartão do feed visível; o campo focado é rolado para acima do teclado. Campo com texto usa 16 px (sem zoom no iOS). **P0.**
- **AC-011 — Área segura respeitada.** *Tel.: cabeçalho (topo) e barra de abas/compositor (base).* Método: `env(safe-area-inset-*)` medido onde o aparelho/emulador expõe o inset; sem aparelho com recorte, conferir a regra no CSS e registrar **NÃO VERIFICÁVEL** para o inset real. Esperado: nenhum alvo sob notch/home-indicator; conteúdo nunca sob o recorte. **P1.**

## 1.2 Foco, teclado e `aria`

- **AC-012 — Foco sempre visível.** *Tel.: todas.* Método: MED-FOCO percorrendo cada tela inteira por Tab. Esperado: todo elemento focado mostra anel de foco (2 px, offset 2) distinguível do fundo — **nos dois temas**; nenhum foco «invisível» (só mudança de fundo sutil sobre o próprio fundo). Screenshot de amostra com foco em botão, campo, chip e aba. **P0.**
- **AC-013 — Ordem de foco lógica.** *Tel.: shell da campanha.* Método: MED-FOCO do início ao fim da página. Esperado: skip-link → cabeçalho (← Campanhas · `?` · ⚙ só GM) → banner de estado (se houver) → conteúdo da aba → compositor/barra de ação primária → barra de abas (no desktop: abas **antes** do conteúdo, na ordem visual do topo; no celular: abas são as últimas do DOM, na ordem visual inferior). Nenhum salto visual (ex.: foco desce e volta) sem justificativa registrada. **P0.**
- **AC-014 — Esc fecha overlay e devolve o foco.** *Tel.: todos os diálogos/folhas listados em AC-002.* Método: abrir por teclado (Enter no gatilho), fechar com **Esc**; repetir com botão ×/ação secundária e com clique no fundo. Esperado: os três caminhos fecham; o foco **volta ao elemento que abriu**; o conteúdo atrás não rola nem perde estado (rascunho do campo preservado quando aplicável). **P0.**
- **AC-015 — Sub-abas por teclado.** *Tel.: Caderno (Notas/Sessões), Biblioteca (Catálogo/NPCs da mesa/Minha biblioteca).* Método: MED-FOCO com **←/→/Home/End** e Tab entrando/saindo do `tablist`. Esperado: `role=tablist/tab/tabpanel` com `aria-selected`; setas mudam **e selecionam**; foco visível em todas as paradas. **P1.**
- **AC-016 — Skip-link e foco no título ao trocar de tela.** *Tel.: todas.* Método: primeiro Tab da página = «Pular para o conteúdo» (leva ao `<main id="conteudo">`); trocar de aba/rota por link e conferir `document.activeElement` = `h1` da tela destino; «voltar» devolve o foco ao elemento de origem. Esperado: como declarado. **P1.**
- **AC-017 — Nome acessível anuncia o valor atual.** *Tel.: Mesa (Expressão, CD, Privada, Destinatário), toggles (tema, V/D).* Método: inspecionar `aria-label`/`aria-pressed` de cada controle e conferir contra o estado visível («Expressão: 1d20», «CD: sem CD», «Rolagem privada: desligada»). Esperado: nome textual sempre presente; ícones decorativos com `aria-hidden` quando já há rótulo. **P1.**
- **AC-018 — Avisos anunciados sem roubar foco.** *Tel.: banners (sem conexão, conexão restabelecida, nova versão, fila), sub-cabeçalho de estado, cartão de rolagem que chega.* Método: provocar cada aviso (Demo → Rede Offline/Online; «Simular fala de outro jogador») com o foco parado num campo. Esperado: `aria-live="polite"`/`role="status"` **não move o foco** nem interrompe a digitação; erro de ação usa `role="alert"` uma única vez; o feed inteiro nunca é anunciado. **P1.**

## 1.3 Cor, contraste e idioma

- **AC-019 — Contraste AA (tema escuro).** *Tel.: todas as rotas.* Método: MED-CONTRASTE com o tema **escuro** (padrão). Esperado: texto ≥ 4,5:1, texto grande e gráficos/estado ≥ 3:1, **0 falhas**. **P0.**
- **AC-020 — Nada essencial só com hover.** *Tel.: todas.* Método: executar cada ação sem mouse (toque/teclado) — abrir menus e folhas, revelar ações, remover condição, abrir folha do combatente. Esperado: toda ação essencial se abre/ativa por toque, clique ou Enter; `:hover` é só realce onde há mouse. **P0.**
- **AC-021 — Estado nunca só por cor.** *Tel.: selos (Privada, Sussurro, Só mestre, Pública, Sua vez, Turno atual, Arquivada, Calculado/Manual, guardado no aparelho, aguardando conexão), aba ativa, tema selecionado.* Método: identificar cada estado e conferir o **selo textual** correspondente (e peso/barra na aba ativa). Esperado: nenhum estado comunicado apenas por cor ou posição. **P1.**
- **AC-022 — PT-BR de mesa, zero termo de API.** *Tel.: todas.* Método: percorrer rótulos, erros e vazios procurando código HTTP, nome de rota, `snake_case` de API ou inglês de sistema (ex.: «404», «invalid_notation»). Esperado: toda mensagem em português de mesa; erro diz **o que aconteceu + o que fazer**; nome de aba/estado segue o vocabulário de `03 §1.3`. **P1.**
- **AC-023 — Sem recurso externo (roda offline).** *Tel.: documento inteiro.* Método: abrir com a rede do navegador desligada (DevTools Offline) e contar requisições exceto o próprio HTML/CSS/JS local; inspecionar ausência de `<link rel=stylesheet>` externo, `<script src>`, `@import`, webfont e CDN (o único `data:` admitido é o favicon vazio). Esperado: **0** requisições externas; a tela abre e funciona sem rede. **P0.**

## 1.4 Tema claro (ADR-0009) — critérios do acréscimo T

- **AC-024 — Controle de tema onde `03 §6.4` define.** *Tel.: Ajuda → «Este dispositivo» → Aparência (primeiro bloco da tela).* Método: abrir Ajuda pelos três atores; MED-ALVO + MED-FOCO no segmented `Escuro | Claro`. Esperado: controle presente como **primeiro bloco**, segmented com `role="group"`, dois `<button>` com rótulo visível e `aria-pressed`, cada opção ≥ 44×44 em 360×800, alcançável por Tab e por 1 toque no `?` do cabeçalho; **nenhum** botão de tema no cabeçalho nem 6ª aba (a barra continua com 5). **P0.**
- **AC-025 — Padrão inicial é escuro.** *Tel.: primeira abertura, dispositivo virgem.* Método: apagar `localStorage` (ou contexto novo), abrir, MED-TEMA. Esperado: tema escuro aplicado (`data-tema` ausente ou equivalente) e segmented marcando **Escuro**; repetir com `prefers-color-scheme: light` do SO/emulador ligado — o app **não** clareia sozinho. **P0.**
- **AC-026 — A escolha persiste após recarregar.** *Tel.: Ajuda + qualquer aba.* Método: escolher **Claro**, navegar por 3 telas, recarregar (F5) e reabrir noutro contexto limpo do mesmo dispositivo; repetir escolhendo **Escuro**. Esperado: `localStorage · mestral.tema` guarda `"claro"`/`"escuro"`; após F5 o tema escolhido volta aplicado e o segmented está sincronizado. **P0.**
- **AC-027 — Aplicado antes do paint (sem flash do tema errado).** *Tel.: documento inteiro.* Método: com `"claro"` salvo, recarregar com throttling de rede/CPU (DevTools Performance 4×/6×) e gravar a sequência de frames; conferir que o primeiro frame pintado já é claro e que `html[data-tema="claro"]` está posto por script no `<head>` antes do CSS. Esperado: **nenhum** frame escuro visível ao abrir no claro (e vice-versa); sem meio-termo piscando na troca (transições de cor desligadas no instante da troca). **P0.**
- **AC-028 — Contraste AA nos dois temas.** *Tel.: todas as rotas, pares principais.* Método: MED-CONTRASTE em escuro **e** claro. Esperado: 0 falhas nos dois temas, com o **mínimo medido registrado** por tema (texto normal e UI). **P0.**
- **AC-029 — Alvos ≥ 44 px nos dois temas.** *Tel.: todas.* Método: MED-ALVO com escuro e com claro. Esperado: nenhum alvo muda de tamanho ao trocar de tema; 0 alvos < 44 px nos dois. **P0.**
- **AC-030 — Nenhum estado ilegível no claro.** *Tel.: hover (onde há mouse), foco, desabilitado, erro, vazio, selos, skeleton.* Método: no tema claro, exercitar cada estado (foco por Tab, botão desabilitado do formulário, erro de campo, estado vazio, esqueleto de carregamento) e aplicar MED-CONTRASTE nesses estados. Esperado: tudo legível e distinguível no claro — foco visível, erro percebido por texto (não só cor), desabilitado distinguível sem depender de uma única tonalidade ilegível. **P0.**
- **AC-031 — Nenhuma tela/fluxo quebra no claro.** *Tel.: Mesa ao vivo, Ficha (folha + template), Combate, Caderno, Biblioteca, Campanhas, Entrar, Ajuda.* Método: varredura completa no claro nos dois viewports, executando 1 ação por tela (rolar, abrir folha, avançar turno em leitura, buscar). Esperado: nenhum overflow novo (MED-360), nenhuma perda de legibilidade, nenhum controle some ou muda de lugar ao trocar de tema. **P0.**
- **AC-032 — Trocar de tema não perde o que está em andamento.** *Tel.: Mesa com rascunho digitado, formulário do template preenchido, feed carregado.* Método: preencher parcialmente, ir a Ajuda, trocar o tema, voltar. Esperado: nada recarrega; rascunho, rolagem do feed e posição de leitura preservados; só a paleta muda. **P1.**
- **AC-033 — Controle de tema operável só por teclado.** *Tel.: Ajuda → Aparência.* Método: MED-FOCO — Tab até o segmented; **←/→/Home/End** movem e selecionam; **Enter/Espaço** confirmam; `aria-pressed` migra e é anunciado. Esperado: tudo operável sem mouse, foco visível no claro **e** no escuro. **P1.**
- **AC-034 — Os três papéis veem o mesmo tema aplicado no dispositivo.** *Tel.: Ajuda (mestre e jogador) e prévia do convite (visitante).* Método: escolher Claro como mestre; trocar para Jogador (Rafa) e para Visitante pelo Demo **sem recarregar o documento** e confirmar o tema; recarregar e reconferir. Esperado: o tema é do **dispositivo** — os três papéis veem a mesma paleta; escolher o tema não depende do papel. O controle «Aparência» vive em Ajuda → Este dispositivo (membro — AC-101); a prévia pública do visitante **não tem controle de tema** (só herda a paleta). *(Retificado no A11/R-07: o texto anterior exigia Ajuda ao visitante, que o shell público não oferece.)* **P1.**

## 1.5 Ajuda de primeiro uso, fluxo e estados transversais

- **AC-035 — Apontamento de 1º uso aparece, dispensa e reabre.** *Tel.: as 5 abas (B) + `?` → Rever apontamentos.* Método: limpar a chave de ajuda (`mestral.ajuda.v1.*`) e visitar cada aba pela 1ª vez; clicar **Entendi**; sair e voltar à aba; reabrir por **Ajuda → Rever apontamento da aba …**. Esperado: 1 frase + «Entendi» (≥ 44 px) no topo do conteúdo **na primeira visita apenas**; após dispensar, não reaparece sozinho **nunca**; reabre só a pedido; **nunca modal**, nunca bloqueia gesto nem rouba foco (bloco rola com o conteúdo; «Entendi» entra na ordem de Tab depois do conteúdo). **P0.**
- **AC-036 — Cartão «Próximo passo» guia os 3 passos e some ao concluir.** *Tel.: Mesa de mesa nova (só mestre).* Método: estado inicial zerado (Demo → Zerar); executar 1 «Convide seus jogadores» → **Gerar link de convite**, 2 «Crie a primeira ficha» → **Criar personagem**, 3 «Role o primeiro d20». Esperado: cartão como primeiro item do feed, 1 passo por vez com ação que resolve; passo concluído riscado e o próximo aparece; ao concluir os 3, o cartão some; reabre por **? → Primeiros passos da mesa** (só enquanto faltar passo); pode ser dispensado (44 px). **P1.**
- **AC-037 — Vazio que ensina (camada C).** *Tel.: toda lista vazia (campanhas, fichas, notas, sessões, NPCs, busca, folha de destinatário, compartilhar).* Método: provocar cada vazio. Esperado: frase do que falta + **a única ação que resolve** + privacidade dita em voz alta quando aplicável («Só você e Léo veem», «Nota Só mestre não aparece para jogadores nem no feed»). **P0.**
- **AC-038 — Nenhum fluxo crítico tem beco.** *Tel.: todos os fluxos da Parte 3.* Método: em cada tela terminal (vazio, erro, 404, fim alternativo), procurar a saída. Esperado: toda tela tem próximo passo nomeado — «Tentar de novo», «Voltar às fichas», «Ir para Campanhas», «Voltar ao convite», «Limpar busca»; **fins alternativos levam ao objeto** (ex.: importar já-importado abre a campanha existente; combate já ativo abre o combate), nunca param num dead end. **P0.**
- **AC-039 — Erro: diz o que fazer, sem código, foco no campo.** *Tel.: formulários (login, setup, template, editar ficha/nota/NPC, importar).* Método: provocar erro de campo e erro de ação em cada formulário. Esperado: mensagem colada ao campo (`aria-describedby`), `aria-invalid`, foco no **primeiro** campo com problema, resto do formulário preservado; erro de ação com saída nomeada; nenhum código HTTP/`snake_case` visível. **P0.**
- **AC-040 — Carregando é esqueleto, nunca tela em branco.** *Tel.: todas as listas e folhas.* Método: Demo → Estado da tela atual → **Carregando** em cada aba; observar ação principal pendente. Esperado: esqueleto no lugar do conteúdo (com `aria-busy`), botão principal desabilitado enquanto depende da leitura («Entrando…», «Salvando…», «Rolando…»), compositor da Mesa ativo durante o carregamento do histórico; nada pisca de branco. **P1.**
- **AC-041 — Offline transparente: lê do cache, enfileira o enfileirável, nunca antecipa total.** *Tel.: Mesa, Ficha, Combate, Caderno, Biblioteca, Entrada.* Método: Demo → Rede **Offline**; ler feed/ficha/notas; enviar mensagem, sussurro e rolagem; tentar ação não enfileirável (PV/CA, catálogo, convites, exportar, handout). Esperado: leitura guardada no aparelho com selo «guardado no aparelho · HH:mm» e «ao vivo pausado»; mensagem/rolagem viram cartão «guardada · aguardando conexão» com selo «N guardadas» no compositor (teto 50 → aviso «Fila cheia»); **nenhum total de dado antes do servidor**; cada ação não enfileirável diz «precisa de conexão» em vez de fingir sucesso. **P0.**
- **AC-042 — Reconexão drena a fila sem duplicar.** *Tel.: Mesa (principal), banners transversais.* Método: com fila pendente, voltar a **Online**. Esperado: banner «Conexão restabelecida.» (~4 s) + «Sincronizando N…»; cartões pendentes viram oficiais **uma única vez** (dedupe por id/requestId — recarregar a rota não duplica); presença volta a «ao vivo». **P0.**

## 1.6 Privacidade por papel (transversal — o coração do aceite)

- **AC-043 — Nenhum controle do mestre visível (ou renderizado) ao jogador.** *Tel.: todas as abas + cabeçalho.* Método: como **Jogador (Rafa)**, varrer cada tela e cada overlay à procura de: ⚙ Campanha, «Privada», ações do combate (⋯, Próximo turno), Minha biblioteca, criar/editar nota e sessão, publicar handout, convites, exportar/importar como ação de campanha, folha de PV do GM sobre ficha alheia, «Editar» em ficha de outro. Esperado: **nada** disso aparece — não é só escondido por CSS; o botão que o servidor recusaria (403) simplesmente não é renderizado (matriz `03 §4`). Conferir também buscando o texto no DOM (`innerText` não deve conter essas ações). **P0.**
- **AC-044 — Visitante do convite não vê a mesa nem controle algum.** *Tel.: `#/convite/:token`.* Método: como **Visitante**, inspecionar a prévia e procurar qualquer conteúdo da campanha (feed, membros por nome, fichas, notas) ou controle de GM/jogador. Esperado: só a prévia pública (mesa, sistema, papel, validade, nº de membros) com «Aceitar convite» e «Já tenho conta — entrar»; nenhum conteúdo interno. **P0.**
- **AC-045 — Sussurro só para quem deve ver.** *Tel.: Mesa.* Método: mestre envia sussurro a um jogador; conferir como mestre (destinatário vê direção + «Só você e X veem»), como o jogador destinatário (selo Sussurro + direção) e como **outro** jogador (Rafa vendo sussurro de Nina, p.ex.). Esperado: destinatário e remetente veem; **terceiro jogador não vê** nem o texto nem o metadado além do que a matriz permite; jogador só sussurra ao mestre («Sussurro para o mestre»), nunca a outro jogador. **P0.**
- **AC-046 — Nota `Só mestre` invisível ao jogador — inclusive por rota direta.** *Tel.: Caderno (lista, leitor, busca), rota digitada.* Método: como jogador, abrir a lista, buscar pelo título da nota só-mestre, e digitar/colocar a URL do leitor da nota. Esperado: a nota não aparece na lista nem na busca; a rota direta responde «Esta nota não está aqui» (não vaza título/texto); o mestre vê todas com selo. **P0.**
- **AC-047 — Handout publicado não vaza texto que não deve.** *Tel.: feed da Mesa.* Método: publicar nota **pública** como handout e nota **Só mestre** como handout; ler o feed como mestre e como jogador. Esperado: pública → título + trecho de prévia para todos; só-mestre → aviso prévio ao publicar, jogadores veem **só o título** + frase «o mestre publicou uma nota Só mestre», sem trecho e sem «Abrir nota». **Nunca** o texto integral de uma nota só-mestre no feed. **P0.**
- **AC-048 — NPC compartilhado só pelos campos marcados.** *Tel.: Biblioteca → NPCs da mesa (leitor) e Minha biblioteca → Compartilhar.* Método: mestre marca **alguns** campos (um a um) e compartilha; jogador abre o NPC em «NPCs da mesa». Esperado: jogador vê **somente** os campos marcados projetados; campos não marcados e **Anotações privadas** nunca aparecem (nem no título, nem em busca). **P0.**
- **AC-049 — Rolagem privada só no feed do mestre.** *Tel.: Mesa.* Método: mestre rola com **Privada** ligada; ler o feed como mestre e como jogador. Esperado: jogador não vê o cartão nem o total; selo «Privada — só o mestre vê no feed» presente para o mestre. **P0.**
- **AC-050 — Rota do mestre digitada à mão pelo jogador redireciona com saída.** *Tel.: `#/c/:id/campanha/*`, `#/c/:id/biblioteca/minha*`.* Método: como jogador, colar as URLs do GM. Esperado: redirecionamento/aviso honesto («Só o mestre da mesa faz isso.») **com volta** à Mesa/campanhas — não é beco (AC-038) nem tela em branco. **P0.**
- **AC-051 — Ficha alheia é leitura para o jogador; dono e GM editam.** *Tel.: Ficha (folha).* Método: como Rafa, abrir ficha própria e ficha de outro (Lira/Tomo/Yara); repetir como mestre. Esperado: jogador edita **só a sua** e vê as outras somente em leitura (sem `Editar`, sem `Cuidar · PV` sobre a alheia); mestre edita todas; na aba Ficha o jogador só tem as suas (`03 §4`). **P0.**

## 1.7 Abertura (splash) — acréscimo do card S

- **AC-106 — Splash de abertura (cold start) com o símbolo da marca.** *Tel.: abertura do app, antes de qualquer rota (`#splash` no protótipo; S0/S0C nos mockups; S0 nos wireframes).* Método: em **aba/sessão nova**, abrir o app em **360×800** e **1280×720**, nos **dois temas**; medir o tempo do splash visível até sumir; repetir dispensando com **toque/clique**, com **Enter** e com **Esc**; recarregar (**F5**) na mesma aba; abrir outra aba; repetir com `prefers-reduced-motion: reduce`; medir o contraste do lockup; conferir overflow. Esperado: aparece **uma vez no cold start** com o símbolo da marca — o hexágono em linha (`#i-dado`) **+ o wordmark «Mestral»**, centralizados sobre o fundo do tema (escuro padrão · claro do dispositivo); **auto-dispensa em ≤ 1,2 s** sem ação; dispensa por **toque/clique/Enter/Esc**; **não bloqueia o app** (a tela seguinte — Entrar/Campanhas/Mesa — já está montada e utilizável; sem armadilha de foco; `role="status"` e texto «Abrindo o Mestral…»); **1× por sessão do app** (`sessionStorage · mestral.splash.visto`; F5 na mesma aba não repete; aba nova repete); **`prefers-reduced-motion`** → sem animação (sem entrada/fade; sai direto); sem flash do tema errado; contraste **AA** nos dois temas (símbolo ≥ 3:1 — 10,10:1 escuro / 5,11:1 claro; wordmark ≥ 4,5:1 — 15,63:1 / 13,78:1); **0 overflow horizontal** em 360 e 1280. **P1.** (Spec: `ux\12-splashscreen.md`; componente C23 do DS.)

---

# Parte 2 · Critérios por tela/aba

> Leitura: cada critério vale nos **dois viewports** salvo menção contrária; «Método» cita os
> métodos reutilizáveis quando basta. Estados por tela seguem `03 §8` — os critérios abaixo são a
> tradução testável, incluindo-os quando o estado é o objeto do critério.

## 2.1 Entrada (fora do shell, sem abas)

- **AC-052 — Setup do mestre (primeiro acesso).** *Tel.: `#/primeiro-acesso` (E1).* Método: limpar dados (Demo → Zerar) e abrir; preencher nome/e-mail/senha inválidos e depois válidos, só por teclado. Esperado: esqueleto enquanto o estado responde; validação local inline (nome 2–80, e-mail, senha 10–200) com resumo e **botão desabilitado até válido**; força de senha comunicada; se a mesa já estiver configurada, vira «Já configurada — entre com sua conta» (fim alternativo, não beco). Offline: «precisa de conexão». **P1.**
- **AC-053 — Login.** *Tel.: `#/entrar` (E3).* Método: submeter credencial errada, vazia e correta; usar «Esqueci a senha» e atalhos de demonstração. Esperado: `401` → «E-mail ou senha não conferem» em `role=alert`; botão «Entrando…» durante o envio; links de saída sempre visíveis (Redefinir senha, voltar ao convite quando veio dele); sem sessão não há entrada offline («precisa de conexão»). **P1.**
- **AC-054 — Redefinir senha (SUBSTITUÍDO por AC-134…AC-136 — Auth v2).** *Tel.: `#/redefinir-senha`.* Método: abrir sem token (instrução «peça o código ao mestre»), submeter código inválido e senha curta, depois fluxo válido. Esperado: código de 6 caracteres/30 min; erros em PT-BR com o próximo passo; senha < 10 marcada no campo com foco. **P1.**
- **AC-055 — Prévia do convite (pública).** *Tel.: `#/convite/:token` (E4).* Método: abrir token válido, expirado/revogado e URL incompleta (sem token), como Visitante. Esperado: válido → mesa, quem convidou, papel, validade e nº de membros, **sem pedir cadastro**; inválido/expirado/revogado → «Este convite não vale mais… Peça um novo link ao mestre» + «Já tenho conta — entrar»; sem token → «Link incompleto». Nada da mesa vaza (AC-044). **P0.**
- **AC-056 — Aceite do convite.** *Tel.: `#/convite/:token/aceitar` (E5).* Método: criar conta nova pelo aceite; repetir com e-mail já existente. Esperado: sucesso cai **direto na Mesa** como jogador, com apontamento de 1º uso; `409 email_taken` barrado com dica («use Entrar e peça um novo convite»); convite vencido no meio do aceite desfaz e volta à mensagem da prévia. **P0.**
- **AC-057 — Licença e créditos.** *Tel.: `#/licenca`.* Método: abrir pelo rodapé da lista de campanhas e pelo glossário da Ajuda. Esperado: texto SRD 5.2.1 · CC BY 4.0 legível; crédito como link de texto (nada é carregado — AC-023); volta de onde veio. **P2.**

## 2.1.1 Auth v2 — login, criar conta, recuperação, convite e trocar senha (AC-107…AC-142)

> **Origem e semântica.** Derivados um-a-um dos **AX-01…AX-36** de `ux\\13-auth-ux\\02-analysis\\07-criterios-aceite-ax.md` (U1), com os componentes **C24…C32** e os quadros **AV-01…AV-10** de `ux\\14-auth-ui` (U2) e as telas **E1–E18** de `ux\\04-wireframes`, **AV-01…AV-10** de `ux\\06-mockups` e as rotas `#/entrar`, `#/criar-conta`, `#/criar-conta/enviado`, `#/esqueci-senha`, `#/esqueci-senha/enviado`, `#/confirmar-email`, `#/redefinir-senha`, `#/primeiro-acesso`, `#/convite/:token/aceitar` e `#/trocar-senha` do protótipo (`ux\\07-prototipo`).
> **Substituição:** **AC-054** (código do mestre) está substituído por **AC-134…AC-136** (`/redefinir-senha` agora é o link do e-mail). **AC-052/053/055/056** seguem valendo e são ampliados por AC-114, AC-123, AC-137 e AC-138.
> **Métodos novos** (além de MED-360, MED-ALVO, MED-FOCO, MED-CONTRASTE, MED-TEMA, de §«Como ler»):
> - **MED-REDE** — DevTools → Network **Offline** (ou contexto offline do Playwright); acionar a ação e ler o texto exibido em até 10 s; religar e usar [Tentar de novo].
> - **MED-TECLADO** — em 360×800, reduzir a altura útil para ~440 px (CDP `Emulation.setDeviceMetricsOverride`) e conferir que o campo focado e o submit ficam alcançáveis.
> - **MED-DOM** — ler `getAttribute` (`type`, `inputmode`, `autocomplete`, `enterkeyhint`, `aria-*`, `autofocus`) e `document.activeElement`.
> - **MED-TOQUE** — emulação mobile com `hasTouch`, sem mouse.
> - **MED-GOOGLE** — duplo de teste do OAuth em dev (nunca credencial real no CI) + asserts do que a tela mostra; no protótipo o botão é **simulado / fora do protótipo** (mostra o aviso e não navega).
> **Viewports:** todo AC vale em **360×800** e **1280×720**, nos **dois temas** (escuro padrão e claro), salvo indicação contrária. **Nota de escopo (AX-01 × 3 campos):** nas telas de 3 campos (AV-02, AV-08, AV-09) o cartão passa de 720 px em 1280 (47–145 px — U2 §6.4-2); a rolagem **dentro da moldura/cartão** é aceita desde que o submit esteja alcançável e o `h1` fique em 72–96 px.

### A · Transversais (AV-01…AV-10)

- **AC-107 — Título, estado e ação principal em ~5 s (acima da dobra).** *Tel.: AV-01…AV-10; protótipo `#/entrar`, `#/criar-conta`, `#/criar-conta/enviado`, `#/esqueci-senha`, `#/esqueci-senha/enviado`, `#/confirmar-email`, `#/redefinir-senha`, `#/primeiro-acesso`, `#/convite/:token/aceitar`, `#/trocar-senha`.* Método: screenshot 360×800 e 1280×720 no estado inicial de cada tela; MED-DOM de `getBoundingClientRect().top` de `h1`, do bloco de estado e do botão de ação principal (MED-360 para overflow). Esperado: em 360, `h1` + estado + ação principal com topo **< 400 px** (medido: `h1` 72–96 px; 1ª ação 142 px em AV-01 … 519 px em AV-09); em 1280, o cartão cabe sem rolagem (AV-01) ou rola só na vertical dentro do cartão nas 3 telas de 3 campos (nota de escopo); **uma única ação primária por tela** (Google em AV-01; Criar conta em AV-02; Enviar link em AV-04; Criar conta de mestre em AV-08; Aceitar convite e entrar em AV-09; Salvar/Trocar em AV-07/AV-10). **P0.** (AX-01)
- **AC-108 — Zero rolagem horizontal e texto longo sem quebra.** *Tel.: todas.* Método: MED-360 nos 2 viewports e 2 temas; injetar e-mail de 120 caracteres em AV-03/AV-05 e nome de mesa de 120 caracteres em AV-09. Esperado: `scrollWidth <= innerWidth`; e-mail/mesa quebram com `overflow-wrap:anywhere` sem empurrar o botão; **0 overflow** (medido: 360/390/768/1280 sem overflow nas 3 camadas). **P0.** (AX-02)
- **AC-109 — Alvos ≥ 44×44 e ação ≥ 48 de altura.** *Tel.: todas.* Método: MED-ALVO em todos os botões, links, [Mostrar]/[Ocultar], [Reenviar] e linhas clicáveis; medir vizinhos. Esperado: `width>=44 && height>=44` em 100% dos controles; botões de ação com `height>=48`; folga ≥ 8 px; links de texto com área ≥ 44 (não só a linha). Medido nos artefatos: mockups AV-* 415 controles, 0 abaixo; DS 23 alvos, mínimo 44; protótipo 0 abaixo em 9 rotas. **P0.** (AX-03)
- **AC-110 — Foco visível, ordem lógica e foco no `h1` ao abrir.** *Tel.: todas.* Método: MED-FOCO do início ao fim em AV-01, AV-02, AV-04, AV-07, AV-08, AV-09 e AV-10; MED-DOM de `document.activeElement` ao abrir cada rota. Esperado: `activeElement` = `h1` (`tabindex="-1"`) — a única exceção ao anel de 2 px é o `h1` (destino de foco); ordem de Tab = Google → E-mail → Senha → [Mostrar] → [Entrar] → links; anel 2 px nos dois temas; nada focado fora da tela. **P0.** (AX-04)
- **AC-111 — Tudo pela metade do teclado.** *Tel.: AV-01, AV-02, AV-04, AV-07, AV-08, AV-09, AV-10.* Método: MED-FOCO sem mouse: preencher e enviar cada formulário; alternar [Mostrar] com Espaço/Enter e conferir `aria-pressed`. Esperado: Enter em qualquer campo envia (`enterkeyhint`); [Mostrar] alterna `type` `password↔text`, rótulo e `aria-pressed`; nenhuma ação exige ponteiro. **P0.** (AX-05)
- **AC-112 — Nada depende de hover.** *Tel.: todas.* Método: MED-TOQUE (sem hover) repetindo 1 ação por tela. Esperado: todo controle é acionável por toque; `:hover` não revela informação necessária. **P1.** (AX-06)
- **AC-113 — Atributos dos campos corretos e sem `autofocus`.** *Tel.: AV-01, AV-02, AV-04, AV-07, AV-08, AV-09, AV-10.* Método: MED-DOM em cada campo; simular teclado mobile. Esperado: `type/inputmode/autocomplete/enterkeyhint` conforme a tabela de atributos (e-mail com `autocapitalize="none"` e `spellcheck="false"`; senha de login `current-password` sem `minlength`; senha nova `new-password` com `minlength="10"`); **nenhum campo com `autofocus`**; `<form novalidate>`; validação local sem balão nativo. **P0.** (AX-07)
- **AC-114 — Erro de campo inline e erro de ação com saída; nenhum código na tela.** *Tel.: AV-01, AV-02, AV-04, AV-07, AV-08, AV-09, AV-10.* Método: submeter vazio; formato inválido; senha < 10; credencial errada; provocar `5xx` (mocking de rota). Esperado: campo com erro tem `aria-invalid="true"`, `aria-describedby` apontando a mensagem colada abaixo, valor preservado e foco no **primeiro** inválido; erro de ação em `role="alert"` com `tabindex="-1"` + título + o que fazer; nenhum texto contém `401`, `403`, `409`, `429`, `500`, `invalid_*`, `email_taken`, `token`; o resto do formulário fica intacto. **P0.** (AX-08)
- **AC-115 — Anúncios corretos e sem duplicação.** *Tel.: todas.* Método: inspecionar o DOM e a árvore de acessibilidade (CDP). Esperado: 1 `role="alert"` por erro de ação; `role="status"`/`aria-live="polite"` para motivo, sucesso, «Link enviado de novo» e carregamento; contagem de `429`/cooldown **não** anuncia cada segundo; esqueleto com `aria-busy="true"` + texto «Carregando». **P1.** (AX-09)
- **AC-116 — Contraste AA e estado nunca só por cor.** *Tel.: todas.* Método: MED-CONTRASTE nos 2 temas em texto, links, ajuda, erros, botão desabilitado e bordas; screenshot em escala de cinza. Esperado: texto ≥ 4,5:1; gráficos/estado ≥ 3:1; erro/sucesso distinguíveis por texto/ícone; requisito muda de forma (círculo → ✓). Medido: mockups 2.449 nós/tema, 0 falhas (mín. 4,50 escuro / 5,11 claro); DS 60 pares, 0 falhas; protótipo 0 falhas. **P0.** (AX-10)
- **AC-117 — Tema claro, splash e deep link convivem.** *Tel.: AV-01, AV-06, AV-07.* Método: MED-TEMA; em aba nova (cold start) abrir `#/redefinir-senha?token=…` e `#/confirmar-email?token=…` em 360 e 1280, nos 2 temas; medir splash ≤ 1,2 s, 1× por sessão, dispensável, sem roubar foco; conferir `location.search` com `token=`. Esperado: splash por cima, some sozinho, auth já montada por baixo; sem flash do tema errado; `token` intacto; nenhuma rota de auth pede login antes do splash terminar. **P1.** (AX-11)
- **AC-118 — Teclado virtual não cobre campo nem submit.** *Tel.: AV-01, AV-02, AV-04, AV-07, AV-08, AV-09, AV-10.* Método: MED-TECLADO em 360×800; focar cada campo e o botão. Esperado: campo focado visível acima da área útil; submit alcançável por rolagem logo após o último campo; sem barra fixa cobrindo; sem overflow horizontal. **P1.** (AX-12)
- **AC-119 — Não-insistência e ajuda só no lugar.** *Tel.: todas.* Método: varrer o DOM por `[role=dialog]`, `[aria-modal]`, tours, tooltips e banners; contar textos de ajuda. Esperado: nenhum modal/overlay/tour/tooltip; nenhum cartão «Próximo passo»; nenhum pedido de instalação; nenhum banner promocional de Google; as únicas linhas de ajuda são as da tabela do U1 §5; `? Ajuda` não existe nas telas públicas. **P1.** (AX-13)
- **AC-120 — Offline: diz «precisa de conexão», não finge e não enfileira.** *Tel.: todas.* Método: MED-REDE em cada ação (Entrar, Google, Criar conta, Enviar link, Reenviar link, Confirmar e-mail, Redefinir, Trocar senha). Esperado: mensagem específica da ação em ≤ 10 s; nenhum spinner infinito; nenhum sucesso falso; campos preservados; nada em fila/outbox; ao religar, [Tentar de novo] funciona. **P0.** (AX-14)
- **AC-121 — Nenhum estado é beco.** *Tel.: todas.* Método: percorrer a matriz de estados (U1 `02` §3); em cada estado terminal listar os controles acionáveis. Esperado: todo estado de erro/fim alternativo tem ≥ 1 saída nomeada para outro passo do fluxo ou `/entrar`/`/campanhas`; nenhum texto termina em «tente de novo» sem o botão. **P0.** (AX-15)

### B · Google (AV-01, AV-02, AV-09)

- **AC-122 — Botão «Continuar com o Google» nas 3 entradas.** *Tel.: AV-01, AV-02, AV-09.* Método: screenshot 360/1280 nos 2 temas; MED-ALVO; MED-DOM do nome acessível; Network. Esperado: presente em `/entrar` (1ª ação, 1º botão), `/criar-conta` e `/convite/:token/aceitar`; rótulo exatamente «Continuar com o Google»; altura ≥ 48; alcançável por Tab; zero requisição a `accounts.google.com/gsi/` ou imagem externa; o G é SVG inline. **P0.** (AX-16)
- **AC-123 — Redirect puro (sem popup, sem script do Google).** *Tel.: AV-01.* Método: clicar; observar `window.open` (não chamado), a navegação de topo para `accounts.google.com` e a volta por `/api/auth/google/callback`; Network com `default-src 'self'`. Esperado: `window.open` nunca é chamado; 1 navegação de topo; callback 302 com cookie `mestral_sid` e destino `voltar` ou `/campanhas`; nenhum script de terceiros. **No protótipo:** o botão é **simulado / fora do protótipo** e mostra aviso. **P0.** (AX-17)
- **AC-124 — Erros do Google têm mensagem e saída.** *Tel.: AV-01.* Método: MED-DOM abrindo `#/entrar?erro=google_cancelado|google_falhou|google_nao_verificado|google_sem_email|google_indisponivel`. Esperado: cada um exibe a mensagem exata (status informativo para cancelado; alerta para os demais); Google e formulário continuam disponíveis; foco no `h1` ou no alerta; `?erro=` removido da URL após o anúncio sem recarregar. **P1.** (AX-18)
- **AC-125 — Comportamento de conta no Google.** *Tel.: AV-01/AV-02/AV-09 → callback.* Método: MED-GOOGLE com 5 cenários: (a) 1º acesso sem conta → conta criada, cai em `/campanhas`, nome = perfil; (b) e-mail já tem conta por senha → mesma conta, sem pedir senha; (c) `email_verified=false` → recusado; (d) sem e-mail → recusado; (e) conta só-Google → novo login Google entra e «Esqueci minha senha» cria senha. Esperado: exatamente (a)–(e); nenhuma conta duplicada. **P0.** (AX-19)
- **AC-126 — `voltar` sobrevive ao Google e só aceita caminho interno.** *Tel.: AV-01 → AV-09.* Método: abrir `#/entrar?voltar=/convite/<token>` e concluir pelo Google; repetir com `voltar=//evil.example` e `voltar=https://evil.example`. Esperado: caminho interno devolve à prévia do convite com sessão; externo/`//` é descartado; `voltar` inválido nunca vira link [Voltar ao convite]. **P0.** (AX-20)
- **AC-127 — Google offline não navega.** *Tel.: AV-01/AV-02/AV-09.* Método: MED-REDE; tocar no botão Google. Esperado: nenhuma navegação; «Continuar com o Google precisa de conexão.» junto ao botão; formulário segue utilizável. **P1.** (AX-21)

### C · Criar conta e confirmar e-mail (AV-02, AV-03, AV-06)

- **AC-128 — Cadastro enxuto com regra de senha visível.** *Tel.: AV-02 (também AV-08, AV-09, AV-07, AV-10).* Método: screenshot/DOM; digitar senha de 9 e de 10 caracteres (ex.: `mesas longas`), sem símbolo. Esperado: exatamente 3 campos (Seu nome, E-mail, Senha), **sem** confirmação; ajuda «Pelo menos 10 caracteres. Pode ser uma frase.» visível; senha de 10 letras com espaço é aceita; 9 → erro inline «A senha precisa de pelo menos 10 caracteres.» + foco; [Mostrar] alterna tipo/rótulo/`aria-pressed`; colar funciona. **P0.** (AX-22)
- **AC-129 — Resposta de cadastro uniforme (sem enumeração).** *Tel.: AV-02 → AV-03.* Método: cadastrar e-mail novo (A) e existente (B) no mesmo navegador limpo; comparar screenshot, texto, título, status HTTP e URL. Esperado: A e B terminam em `/criar-conta/enviado` com **texto e layout idênticos** (só o e-mail ecoado difere); nenhum abre sessão; nenhum mostra «já cadastrado»; `POST` responde `202` nos dois. **P0.** (AX-23)
- **AC-130 — Tela «Verifique seu e-mail» (cadastro e redefinição).** *Tel.: AV-03, AV-05.* Método: após cadastro/recuperação; F5; clicar [Reenviar link] 1× e de novo com cooldown; simular `429`. Esperado: AV-03 com «24 horas» e AV-05 com «Se existir uma conta com…» e «30 minutos»; e-mail ecoado na 1ª exibição e copy sem e-mail após F5; botão «Reenviar em {N} s» desabilitado e volta ao fim; reenvio anuncia «Link enviado de novo…»/«Se a conta existir, o link foi enviado de novo.»; `429` → «Muitas tentativas. Aguarde {N} s…»/«Espere {N} s para pedir outro link.»; links levam aos destinos certos. **P1.** (AX-24)
- **AC-131 — `429` com `Retry-After` em todas as ações.** *Tel.: AV-01, AV-02, AV-04, AV-07, AV-08, AV-09, AV-10.* Método: mockar `429` com `Retry-After: 12` em cada envio. Esperado: «Muitas tentativas. Aguarde 12 s e tente de novo.»; botão que disparou `disabled` por 12 s e reabilitado sozinho; `role="alert"`; campos preservados; contagem não pisca nem anuncia cada segundo. **P1.** (AX-25)
- **AC-132 — Login com conta ainda não ativada.** *Tel.: AV-01.* Método: login com cadastro não confirmado (mock `403 email_not_verified`). Esperado: alerta aviso «Falta confirmar seu e-mail» + «Enviamos um link para {e-mail}…» + [Reenviar link de ativação] com cooldown e confirmação «Link enviado de novo…»; não entra; e-mail permanece; saídas [Criar conta]/[Esqueci minha senha]. **P1.** (AX-26)
- **AC-133 — Confirmação de e-mail (deep link do cadastro).** *Tel.: AV-06 (`#/confirmar-email?token=…`).* Método: abrir token válido (aba nova, com splash); abrir de novo; abrir com token inválido/expirado (`?token=expirado`); abrir sem token; MED-REDE. Esperado: válido → «Confirmando seu e-mail…» e cai em `/campanhas` (ou `voltar`) com sessão e aviso «E-mail confirmado.»; 2ª vez/expirado → «Não deu para confirmar este e-mail» + [Ir para Entrar] + [Criar conta de novo]; sem token → «Link incompleto»; offline → «Confirmar e-mail precisa de conexão…» + [Tentar de novo]. **P0.** (AX-27)

### D · Recuperação e redefinição de senha (AV-04, AV-05, AV-07)

- **AC-134 — `/esqueci-senha` com resposta uniforme.** *Tel.: AV-04 → AV-05.* Método: pedir link para e-mail que existe e para um que não existe; comparar; testar vazio e formato inválido; mock `429`. Esperado: 1 campo E-mail + [Enviar link]; válido → **sempre** `/esqueci-senha/enviado` com «Se existir uma conta com {e-mail}, enviamos um link para criar uma nova senha…» (idêntico para A/B); vazio → «Digite o e-mail da sua conta.»; formato → «Use um e-mail como nome@exemplo.com.»; `POST` responde `202` nos dois casos; nenhuma sessão aberta. **Substitui AC-054 (parte 1).** **P0.** (AX-28)
- **AC-135 — `/redefinir-senha` sem token e com token inválido/expirado/usado.** *Tel.: AV-07.* Método: abrir `#/redefinir-senha` (sem token), `?token=lixo`, `?token=expirado`, `?token=usado`; MED-REDE antes do load. Esperado: sem token → `h1` «Link incompleto», [Pedir novo link] → `/esqueci-senha`, [Voltar a entrar] → `/entrar`; os três modos ruins → a **mesma** tela «Este link não vale mais», [Pedir novo link], [Voltar a entrar]; durante a validação: esqueleto + `aria-busy` + «Conferindo o link…»; offline → «Redefinir senha precisa de conexão.» + [Tentar de novo]; **nenhum campo de senha** aparece quando o link não vale. **Substitui AC-054 (parte 2).** **P0.** (AX-29)
- **AC-136 — Redefinição válida.** *Tel.: AV-07 → AV-01.* Método: abrir link válido (`#/esqueci-senha` → «Abrir o link do e-mail (simulação)» no protótipo); submeter 9 e 10 caracteres; salvar; entrar com a nova; tentar a antiga; reabrir o mesmo link. Esperado: 1 campo Nova senha (ajuda 10+, [Mostrar], `autocomplete=new-password`); <10 → erro inline + foco; válido → «Salvando…» → `/entrar?motivo=senha` com «Senha alterada. Entre com a nova senha.» (`role=status`); nenhuma sessão anterior; mesma senha nova entra e a antiga não; mesmo link → «Este link não vale mais». **Substitui AC-054 (parte 3).** **P0.** (AX-30)

### E · Convite e setup (AV-08, AV-09)

- **AC-137 — Aceite de convite com Google e com conta existente.** *Tel.: AV-09 (`#/convite/:token/aceitar`).* Método: (a) sem sessão, `/convite/:token` → [Aceitar convite] → aceite tem [Continuar com o Google]; (b) pelo Google → volta à prévia com sessão → [Entrar nesta mesa] → Mesa; (c) [Já tem conta? Entrar] → login (senha e Google) → volta à prévia → [Entrar nesta mesa] → Mesa; (d) `409 email_taken` → alerta «Este e-mail já tem conta no Mestral» + [Entrar] → `/entrar?voltar=/convite/:token` → prévia → [Entrar nesta mesa] → Mesa **com o mesmo convite**; (e) [Copiar mensagem para o mestre] disponível no 409. Esperado: (a)–(e) como descrito; o convite **não** é consumido no `409`; nada do conteúdo da mesa antes de entrar (AC-044). **P0.** (AX-31)
- **AC-138 — `voltar` do convite chega inteiro ao login e ao Google.** *Tel.: AV-01 → AV-09; `#/entrar?voltar=`.* Método: `/convite/:token` → [Já tenho conta — entrar] → conferir URL `/entrar?voltar=%2Fconvite%2F<token>`; concluir por senha e por Google; conferir destino; repetir após sair. Esperado: após login (senha ou Google) a tela é `/convite/<token>` com sessão; [Voltar ao convite] aparece em `/entrar`; externo/`//` é descartado; após logout, comportamento igual. **P0.** (AX-32)
- **AC-139 — Setup do 1º mestre (ajustes e bloqueios).** *Tel.: AV-08 (`#/primeiro-acesso`) e redirecionamentos.* Método: com `setupRequired=true` abrir `/entrar`, `/criar-conta`, `/esqueci-senha`, `/redefinir-senha` e `/api/auth/google/start` → conferir redirecionamento a `/primeiro-acesso`; screenshot/DOM da tela; submeter `409 setup_closed` (mock). Esperado: tudo redireciona; kicker «Primeiro acesso» (sem «0 usuários»); 3 campos com [Mostrar] e ajuda 10+; **sem** botão Google; `409` → `/entrar?motivo=configurada` com «A mesa já está configurada. Entre com a sua conta.»; com `setupRequired=false`, `/primeiro-acesso` → `/entrar?motivo=configurada`; offline → «Para configurar a mesa, conecte-se à internet.». **P1.** (AX-33)

### F · Conta, trocar senha e copy (AV-10)

- **AC-140 — «Trocar senha» mudou de rota e funciona para os 2 tipos de conta.** *Tel.: AV-10 (`#/trocar-senha`); Ajuda → Sua conta.* Método: logado, abrir Ajuda → Sua conta → [Trocar senha] → conferir `/trocar-senha`; tentar sem sessão; trocar a senha (atual errada → certa); repetir com conta só-Google (mock `hasPassword=false`). Esperado: link leva a `/trocar-senha`; sem sessão → `/entrar?voltar=/trocar-senha`; senha atual errada → inline «Senha atual incorreta.» + foco; sucesso → aviso «Senha alterada. As outras sessões desta conta foram encerradas.» e a nova senha entra; conta só-Google → mensagem «Sua conta entra pelo Google e ainda não tem senha…» + [Ir para Esqueci minha senha] (sem campos); `/redefinir-senha` sem token **não** mostra mais o formulário de troca. **P1.** (AX-34)
- **AC-141 — Copy de mesa, sem jargão, em todas as telas públicas.** *Tel.: todas.* Método: inspecionar `innerText` das 10 telas em todos os estados. Esperado: zero ocorrências de `login`, `logout`, `token`, `OAuth`, `callback`, `API`, `401/403/409/429/500`, `snake_case`, `0 usuários`, `inválido` como código; títulos e botões conferem com o documento de copy do U1 §1–11; a frase «O Mestral não envia e-mail…» não existe mais; nenhuma frase denuncia existência de conta em `/criar-conta` ou `/esqueci-senha`. **P1.** (AX-35)
- **AC-142 — Motivos e `voltar` em `/entrar`; sessão expirada continua caindo lá.** *Tel.: AV-01.* Método: abrir `#/entrar?motivo=sessao|senha|saiu|configurada|confirmado` e conferir texto/`role=status`; provocar `401` numa rota autenticada e conferir o redirecionamento. Esperado: cada motivo mostra o texto exato abaixo do `h1`; `401` → `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo para continuar.»; `voltar` externo (inclui `//` e `https:`) é descartado; `voltar` interno volta ao destino após login. **P1.** (AX-36)

**Total do Auth v2: 36 critérios — 22 P0, 14 P1** (AC-107…AC-142). Rastreio: `ux\\13-auth-ux\\02-analysis\\07-criterios-aceite-ax.md` (§G) e `ux\\14-auth-ui\\02-analysis\\04-contraste-alvos.md`.

## 2.1.2 Exclusão da própria conta — AC-143…AC-178

> **Origem e semântica.** Derivados um-a-um dos **ED-01…ED-36** de `ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md` (E1), com os componentes **C33…C41** e as telas **SC-01** (`/conta`), **SC-02** (`/conta/excluir`) e **SC-03** (`/conta/excluida`) de `ux\16-auth-account-delete-ui` (E2), os quadros **E19–E24** de `ux\04-wireframes`, **CT-01…CT-03O + CT-DLG + DEL-01/02** de `ux\06-mockups` e as rotas `#/conta`, `#/conta/excluir`, `#/conta/excluida` do protótipo (`ux\07-prototipo`, roteiro **parada 14**). Nada é substituído: AC-058, AC-060, AC-100 e AC-107…AC-142 seguem valendo.
> **Decisão de fluxo (ED-26, P0):** o caminho canônico é **página** (`SC-02`) — **nenhum** diálogo, `[aria-modal]` ou `window.confirm` no fluxo. O componente **C39** (diálogo destrutivo da conta) existe no DS **fora do fluxo** (palco, demo no catálogo e `ux\16…\telas\dialogo-excluir.html`), com foco inicial em [Cancelar] e `Esc`.
> **Ordem de foco de SC-02 (ajuste ao ED-06, E2 §2):** prevalece a estrutura do E1 (§2, ASCII e copy §2.3) com o link [Política de Privacidade] **dentro do bloco 3** («O que não é apagado»), antes dos campos. Ordem real: `h1` → [← Sua conta] → select(s) de mestre → [Exportar «…» (JSON)] → [Política de Privacidade] → senha atual (ou E-mail da conta) → [Mostrar] → Digite EXCLUIR → [Cancelar] → [Excluir minha conta]. O **U6 testa esta ordem**, não a lista literal do ED-06.
> **Métodos novos:** **MED-EXCLUSAO** — conta **descartável** (seed/e2e, nunca a do dono): excluir pela UI e conferir **fora da UI** (`GET /api/auth/me` com o cookie antigo → `401`; `POST /api/auth/login` → `401`; `GET /api/auth/account/impact` → `401`; no banco/rota de verificação, que os registros de `02` §0.1 foram apagados/anonimizados e os de terceiros estão intactos). **MED-IMPACTO** — montar o cenário (mestre único, mestre com N membros, jogador com personagem, jogador sem personagem, sem mesas, única conta) e comparar `GET /api/auth/account/impact` com o que a tela mostra. Os demais (MED-360, MED-ALVO, MED-FOCO, MED-CONTRASTE, MED-TEMA, MED-DOM, MED-REDE, MED-TECLADO, MED-TOQUE) são os de §«Como ler» e §2.1.1.
> **Viewports e temas:** todo AC vale em **360×800** e **1280×720**, nos **dois temas** (escuro padrão e claro), salvo indicação contrária. **Dobra medida no E2 (360):** `h1` 96 px; SC-01 1ª ação 248 px; SC-02 `h2` «O que é apagado» 296 px e o botão destrutivo só em **2447 px**; SC-03 [Entrar] 382 px. Em 1280: SC-01 e SC-03 cabem em **720 px** (0 rolagem); SC-02 rola (2 150 px) — aceito, o aviso é longo de propósito.

### A · Onde vive e alcance (SC-01, SC-02, deltas)

- **AC-143 — A exclusão só existe em «Sua conta» e a barra continua com 5 abas.** *Tel.: SC-01, SC-02, deltas; protótipo `#/campanhas`, `#/c/…/ajuda`, `#/conta`.* Método: varrer o DOM de `/campanhas`, cabeçalho de qualquer mesa, Ajuda (`/c/:id/ajuda`) e `Campanha → Ajustes` por qualquer controle cujo texto/nome acessível contenha «Excluir minha conta», «Excluir conta» ou `/conta/excluir`; conferir a barra de abas em 360 e 1280; MED-FOCO em `/conta`. Esperado: **zero** controles de exclusão nessas telas; `/campanhas` tem **[Sua conta]** (antes de [Sair]) e nada mais novo; Ajuda → Sua conta tem [Sua conta]; `Campanha → Ajustes` mantém só «Excluir campanha»; `/conta` tem [Excluir minha conta] apenas como **último bloco**, depois de [Trocar senha]; 5 abas (as mesmas de hoje); nenhuma aba/ícone novo no cabeçalho. **P0.** (ED-01)
- **AC-144 — Caminho curto até o aviso e nada destrutivo no caminho.** *Tel.: `/campanhas`, Ajuda, SC-01, SC-02; protótipo `#/campanhas` → `#/conta` → `#/conta/excluir`.* Método: contar toques de `/campanhas` → [Sua conta] → [Excluir minha conta] e de `?` (Ajuda) → [Sua conta] → [Excluir minha conta]; MED-ALVO nos dois botões de entrada e no link «← Sua conta»; MED-FOCO em `/conta` e em `/campanhas`. Esperado: **2 toques** do hub ao aviso e **3** de dentro de uma mesa; [Sua conta] é botão/link ≥ 44×44 nos dois lugares e fica **antes** de [Sair] no cartão da conta; [Excluir minha conta] nunca é o primeiro controle focável de `/conta` nem o botão primário; abrir `/conta/excluir` por URL funciona (com sessão). **P0.** (ED-02)
- **AC-145 — As 3 telas se entendem em ~5 s, e SC-01/SC-03 cabem em 1280.** *Tel.: SC-01, SC-02, SC-03.* Método: screenshot 360×800 e 1280×720 no estado inicial de cada tela; MED-DOM do `getBoundingClientRect().top` de `h1`, bloco de estado e 1ª ação; conferir ausência da barra de abas nas 3 e a presença do `PublicShell` (marca + tema). Esperado: em 360, `h1` em **< 100 px** (medido: 96 px nas 3) e — SC-01: `h1` + identidade + [Trocar senha] com topo **< 400 px** (248 px); SC-02: `h1` + intro + `h2` «O que é apagado» + 1º item **< 400 px** (296 px; o botão destrutivo **não** está na dobra — 2447 px); SC-03: `h1` + corpo + [Entrar] **< 400 px** (382 px); em 1280, SC-01 e SC-03 cabem **sem rolagem** (720 px) e SC-02 rola; **uma** ação principal por tela (Trocar senha em SC-01; Entrar em SC-03; em SC-02 não há ação primária — a destrutiva é o fim da página). **P0.** (ED-03)

### B · Transversais (tipografia, teclado, alvos, erro)

- **AC-146 — Zero rolagem horizontal e texto longo sem quebra.** *Tel.: SC-01, SC-02, SC-03.* Método: MED-360 nos 2 viewports e 2 temas; injetar mesa de **120** chars, nome de membro **80**, e-mail **120** e personagem **120**. Esperado: `scrollWidth <= innerWidth` em 360 e 1280; nomes quebram com `overflow-wrap:anywhere` sem empurrar botões nem o `<select>`; nenhum texto cortado a ponto de sumir; o `<select>` não estoura o cartão. **P0.** (ED-04)
- **AC-147 — Alvos ≥ 44×44 e ações ≥ 48 de altura.** *Tel.: SC-01, SC-02, SC-03, deltas.* Método: MED-ALVO em todos os botões, links, [Mostrar], [← Sua conta], [← Minhas campanhas], opções do `<select>`, links de saída e botões de entrada (`/campanhas`, Ajuda). Esperado: `width>=44 && height>=44` em 100% dos controles; **ações** (Trocar senha, Exportar «…», Cancelar, Excluir minha conta, Entrar) com `height>=48`; alvos vizinhos com folga **≥ 8 px** (no 360 os 2 botões finais empilham sem se tocar). **P0.** (ED-05)
- **AC-148 — Foco visível, ordem lógica e foco no `h1` ao abrir.** *Tel.: SC-01, SC-02, SC-03.* Método: MED-FOCO do início ao fim (Tab/Shift+Tab) nas 3 telas, com e sem selects; MED-DOM de `document.activeElement` ao carregar cada rota. Esperado: `activeElement` = `h1` (`tabindex=-1`) nas 3; ordem de Tab = a **real** de SC-02 (`h1` → ← Sua conta → select(s) → Exportar → [Política de Privacidade] → senha/e-mail → [Mostrar] → EXCLUIR → **Cancelar** → **Excluir minha conta** — ver a nota acima); anel de foco 2 px visível nos 2 temas; nenhum foco fora da tela. **P0.** (ED-06, ajustado pelo E2 §2)
- **AC-149 — Tudo pela metade do teclado.** *Tel.: SC-01, SC-02, SC-03.* Método: MED-FOCO sem mouse: abrir SC-02, escolher o novo mestre pelo `<select>` (setas/Home/End), preencher senha/e-mail, digitar EXCLUIR, alternar [Mostrar] com Espaço/Enter, acionar [Cancelar] e (em conta descartável) [Excluir minha conta]; tentar Enter com o form incompleto. Esperado: nenhuma ação exige ponteiro; [Mostrar] alterna `type` e `aria-pressed`; Enter com o form incompleto **não** envia; com tudo válido, Enter envia; [Cancelar] volta a `/conta`. **P0.** (ED-07)
- **AC-150 — Nada depende de hover.** *Tel.: SC-01, SC-02, SC-03.* Método: MED-TOQUE (sem hover) repetindo 1 ação por tela. Esperado: todo controle é acionável por toque; `:hover` não revela informação necessária (ajudas, «Falta: …», erros estão sempre no DOM). **P1.** (ED-08)
- **AC-151 — Contraste AA nos 2 temas em todos os estados.** *Tel.: SC-01, SC-02, SC-03.* Método: MED-CONTRASTE (escuro e claro) em texto, ajudas, «Não tem volta», linha «Falta: …», links, botão `disabled`, `role=alert`, [Mostrar], `<select>` (rótulo, valor, seta) e item de perigo; screenshot em escala de cinza. Esperado: texto ≥ 4,5:1; elementos de UI/estado ≥ 3:1 (medido no DS: texto mínimo 4,68:1 escuro / 4,92:1 claro; UI 3,17:1 / 3,27:1; 68 pares, 0 falhas); o perigo é legível por **texto** («Não tem volta»), não só por cor. **P0.** (ED-09)
- **AC-152 — Tema claro persiste e não pisca nas 3 telas.** *Tel.: SC-01, SC-02, SC-03.* Método: MED-TEMA (Ajuda → Claro; abrir as 3; F5 em SC-01 e SC-02; abrir `/conta/excluida` em aba nova). Esperado: tema claro aplicado antes do paint em todas; sem flash do escuro; o bloco de perigo e o botão destrutivo continuam legíveis no claro. **P1.** (ED-10)
- **AC-153 — Anúncios corretos, sem duplicação.** *Tel.: SC-01, SC-02, SC-03.* Método: inspecionar o DOM e a árvore de acessibilidade (CDP): contar `role=alert`, `role=status`/`aria-live`, `aria-busy`. Esperado: **1** `role="alert"` por erro de ação; `role="status"` (`aria-live="polite"`) para «Conferindo…», «Excluindo…», «Falta: …» e o eco da tela final; esqueleto com `aria-busy="true"` + texto «Carregando»; a contagem do `429` **não** anuncia cada segundo (só o início e o «pode tentar de novo»); a linha «Falta: …» muda de texto sem falar a lista inteira a cada tecla (anúncio no `blur`/submit e na mudança do conjunto de pendências). **P1.** (ED-11)
- **AC-154 — Copy de mesa, sem jargão nem código.** *Tel.: SC-01, SC-02, SC-03, alertas, e-mail.* Método: inspecionar `innerText` em todos os estados de `02` §2 e o corpo do e-mail; grepar a lista de `03` §6. Esperado: zero `login`, `logout`, `delete`, `token`, `OAuth`, `API`, `401/403/409/429/500`, `snake_case` (`transfer_*`, `invalid_*`), «0 usuários», «payload», «backup» (usar «cópias de segurança»), «LGPD»; títulos, botões e mensagens conferem com `03` §1–4; «Nada foi apagado» em todo erro de envio; «Não tem volta» em SC-02. **P1.** (ED-12)
- **AC-155 — Offline: diz «precisa de conexão», não finge e não enfileira.** *Tel.: SC-01, SC-02.* Método: MED-REDE (DevTools offline / contexto offline) na carga de SC-01, na carga de SC-02, no envio da exclusão e no export. Esperado: SC-01 «Abrir sua conta precisa de conexão.» + [Tentar de novo]; SC-02 «Conferir o que será apagado precisa de conexão. Nada foi apagado.» + [Tentar de novo]; envio «Excluir sua conta precisa de conexão. Nada foi apagado.» (sem `POST`, sem item em fila/outbox); export «Exportar precisa de conexão.»; nenhum spinner infinito (> 10 s vira erro com saída); ao religar, [Tentar de novo] funciona. **P0.** (ED-13)
- **AC-156 — Nenhum estado é beco.** *Tel.: SC-01, SC-02, SC-03, outro aparelho.* Método: percorrer a tabela `02` §3; em cada estado terminal listar os controles acionáveis e segui-los. Esperado: todo erro/fim alternativo tem **≥ 1 saída nomeada** que leva a outro passo do fluxo ou a `/conta`/`/campanhas`/`/entrar`/`/criar-conta`; nenhum texto termina em «tente de novo» sem botão; SC-03 tem [Entrar] e «Quero criar outra conta»; a tela de sessão expirada leva a `/entrar?motivo=sessao`. **P0.** (ED-14)

### C · Consequências e precisão (SC-02)

- **AC-157 — O inventário vem antes do formulário e não depende de scroll para existir.** *Tel.: SC-02.* Método: MED-DOM da ordem dos blocos; screenshot do topo (360 e 1280) e da página inteira. Esperado: ordem = intro → «O que é apagado» → «Suas mesas» → «O que não é apagado» → «Quer guardar uma cópia antes?» → «Confirmar a exclusão»; os 6 itens de `03` §2.1 presentes; o botão destrutivo vem **depois** de todos eles no DOM e na tela (em 360, exige rolar — 2447 px). **P0.** (ED-15)
- **AC-158 — O bloco «Suas mesas» cobre os 4 casos certo.** *Tel.: SC-02.* Método: MED-IMPACTO com 5 perfis: (a) sem mesas; (b) jogador com personagem em 1 mesa; (c) mestre de 1 mesa com 3 outros membros; (d) mestre único de 1 mesa; (e) misto (mestre com outros numa + jogador noutra + mestre único numa terceira). Esperado: (a) «Você não está em nenhuma mesa…» e nenhum cartão; (b) cartão de jogador com o **nome do personagem** e as 3 frases; (c) cartão de mestre com «há 3 outras pessoas», a promessa do que fica e o `<select>` com **exatamente** os 3 outros membros (nunca o próprio); (d) cartão de mestre único com «a mesa inteira é apagada: …» e **sem** select; (e) os 3 cartões, na ordem mestre → jogador, cada um com o texto do seu caso; nenhum cartão mostra e-mail de membro nem id. **P0.** (ED-16)
- **AC-159 — Mestre com outros: transferência obrigatória e efeito correto.** *Tel.: SC-02 → SC-03.* Método: MED-EXCLUSAO no perfil (c) (conta descartável como mestre; 2 jogadores com fichas, 1 nota, 1 sessão, 1 handout, 1 rolagem e 1 mensagem do mestre). Passos: preencher tudo **sem** escolher o novo mestre; depois escolher; enviar; verificar pelas outras contas. Esperado: com o select em «— Escolha —» o botão fica `disabled` e a linha diz «Falta: … escolher quem passa a ser mestre em «{mesa}»»; opções = só os outros membros; `POST` leva `transfers: {campaignId: newGmUserId}`; depois do `200`: o novo mestre é `gm`; mesa, fichas, notas, sessões, handouts e feed continuam; a autoria do mestre antigo aparece como **«Conta excluída»** (sem nome/e-mail em lugar nenhum, nem no export); o personagem do mestre antigo sumiu; nenhuma rota da mesa responde ao usuário antigo (`401`). **P0.** (ED-17)
- **AC-160 — Mestre único: a mesa é apagada em cascata.** *Tel.: SC-02 → SC-03.* Método: MED-EXCLUSAO no perfil (d) (mestre único, com ficha, nota, sessão, combate, convite, retrato, feed). Esperado: a tela avisa «a mesa inteira é apagada: …» sem select; depois do `200`: `GET /api/campaigns` não lista mais a mesa; linhas de campanha/members/characters/notes/combate/invites/events/uploads inexistentes; arquivos de retrato apagados; `onlyUser` aparece conforme AC-178. **P0.** (ED-18)
- **AC-161 — Jogador: sai, personagem sai, mensagens/rolagens saem.** *Tel.: SC-02 → SC-03.* Método: MED-EXCLUSAO no perfil (b) com 1 personagem, 2 mensagens, 2 rolagens, 1 sussurro (enviado e recebido); conferir como o mestre (outra conta). Esperado: `GET /api/campaigns` do usuário antigo → `401`; a mesa continua do mestre; «Fichas da mesa» não lista mais o personagem; `combatants.character_id` virou nulo (o combatente permanece sem ficha); o feed não tem mais as mensagens/rolagens do jogador; o sussurro sumiu dos **dois** lados; o conteúdo dos outros permanece. **P0.** (ED-19)
- **AC-162 — Dados de terceiros intactos.** *Tel.: SC-02 → SC-03.* Método: MED-EXCLUSAO nos perfis (c) e (b): antes, contar fichas, mensagens, rolagens, notas, sessões, NPCs compartilhados e membros de cada mesa. Esperado: em (b) tudo o que é do mestre e dos outros jogadores permanece idêntico; em (c) fichas dos outros, notas, sessões, handouts e feed permanecem (exceto os sussurros do antigo mestre e o personagem dele — AC-159); nenhuma mesa perde membro por causa destes. **P0.** (ED-20)
- **AC-163 — «O que não é apagado», cópias e Política visíveis no aviso.** *Tel.: SC-02.* Método: screenshot; MED-DOM dos textos. Esperado: bloco «O que não é apagado» com as 3 frases de `03` §2.3 (terceiros · cópias de segurança «até 90 dias» e «não servem para trazer sua conta de volta» · «Não guardamos seu nome nem seu e-mail»); link [Política de Privacidade] → `/privacidade` (44×44); a frase não diz «backup». **P1.** (ED-21)

### D · Alternativa antes de apagar

- **AC-164 — «Quer guardar uma cópia antes?» usa o export existente.** *Tel.: SC-02.* Método: nos perfis (b), (c), (d) e (e): conferir os botões; clicar [Exportar «{mesa}» (JSON)] com rede (arquivo baixado = JSON `mestral-campaign` v2, sussurros fora — como AC-100) e offline; simular `5xx`/`429`; repetir SEM rede no meio do export. Esperado: **um botão por mesa em que é mestre** (perfis c, d, e), com o aviso «Não vão: sussurros, convites, senhas e códigos.»; no perfil (b) só o texto «Suas mensagens e a sua ficha não têm download…»; o export **não** exige preencher nada nem apaga nada; offline → «Exportar precisa de conexão.»; `5xx` → «Não consegui exportar «{mesa}» agora. Tente de novo.» sem quebrar o resto; a exclusão continua disponível independentemente do export. **P1.** (ED-22)

### E · Confirmação forte

- **AC-165 — Conta com senha: senha atual obrigatória e erro inline.** *Tel.: SC-02.* Método: MED-DOM do campo (`type=password`, `autocomplete=current-password`, sem `autofocus`); digitar `EXCLUIR` e senha errada → enviar; depois a certa (conta descartável). Esperado: senha errada → `401` → inline «Senha atual incorreta.» colada no campo (`aria-invalid="true"`, `aria-describedby`), foco no campo, senha selecionada para re-digitar, EXCLUIR e select preservados, **nada apagado**; com a certa → prossegue; [Mostrar]/[Ocultar] alterna `type` e `aria-pressed`; conta com senha **e** Google usa a senha (sem campo de e-mail). **P0.** (ED-23)
- **AC-166 — Conta só-Google: e-mail da conta + EXCLUIR, sem ida ao Google.** *Tel.: SC-02.* Método: MED-DOM em conta `hasGoogle=true, hasPassword=false` (mock/seed): campos, labels, atributos; digitar outro e-mail → erro; digitar o ecoado + `EXCLUIR`; monitorar Network. Esperado: **nenhum** campo de senha; campo `E-mail da conta` (`type=email`, `autocomplete=off`, `inputmode=email`, `autocapitalize=none`, `spellcheck=false`) com a ajuda contendo o e-mail da conta; **zero** requisição a `accounts.google.com` no fluxo; e-mail diferente → inline «O e-mail não confere com esta conta.» + foco + nada apagado; e-mail igual (trim + minúsculas) destrava a trava 1. **P0.** (ED-24)
- **AC-167 — A palavra EXCLUIR e o botão que diz por que está bloqueado.** *Tel.: SC-02.* Método: MED-DOM (`disabled`, `aria-describedby`, `role=status` da linha «Falta: …»); digitar `excluir`, `EXCLUIR `, `EXCLUIRX`; preencher tudo menos o mestre; preencher tudo. Esperado: botão `disabled` até: credencial preenchida (e-mail batendo no caso só-Google) **e** `trim().toUpperCase()==='EXCLUIR'` **e** todo select de mestre preenchido **e** impacto carregado; a linha «Falta: …» lista exatamente o que falta, na ordem de `03` §2.5, e fica **vazia** quando não falta nada; `excluir` e `EXCLUIR ` são aceitos; `EXCLUIRX` não; nenhum `POST` sai enquanto `disabled`. **P0.** (ED-25)
- **AC-168 — Irreversível dito com todas as letras; sem modal; um só envio.** *Tel.: SC-02.* Método: procurar `[role=dialog]`, `[aria-modal]`, `window.confirm` no fluxo (instrumentar `window.confirm`); ler os textos; clicar duas vezes rápido no botão durante o envio (mock de rede lenta). Esperado: nenhum diálogo/modal/confirm; «Não tem volta» aparece no bloco de confirmação (e no bloco final de `/conta`); durante o envio o botão mostra «Excluindo…», fica `disabled`, os campos ficam travados, o form tem `aria-busy="true"` e sai **uma** requisição (sem duplicar); não há passo extra «tem certeza?». **P0.** (ED-26)
- **AC-169 — `429` no envio e no export: espera com `Retry-After`.** *Tel.: SC-02.* Método: mockar `429` com `Retry-After: 12` no `POST` e no export. Esperado: «Muitas tentativas. Aguarde 12 s e tente de novo.» em `role="alert"`; botão que disparou `disabled` por 12 s e reabilitado sozinho; campos preservados (senha limpa); a contagem não pisca nem anuncia cada segundo; [Conferir de novo]/[Cancelar] disponíveis. **P1.** (ED-27)
- **AC-170 — `5xx`/rede no envio: «Nada foi apagado» e nada se perde.** *Tel.: SC-02.* Método: mockar `500` no `POST`; depois MED-REDE no envio. Esperado: alerta `role="alert"` com «Não foi possível excluir» + «Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.» (offline: «Excluir sua conta precisa de conexão. Nada foi apagado.»); foco no alerta; o servidor **não** apagou nada (`GET /api/auth/me` continua `200`); EXCLUIR, e-mail (se aplicável) e as escolhas de mestre preservados; a senha fica vazia para re-digitar; [Excluir minha conta] volta a habilitar quando os campos válidos. **P0.** (ED-28)
- **AC-171 — `409` (mesa mudou): alerta + [Conferir de novo], sem apagar.** *Tel.: SC-02.* Método: carregar SC-02 com mestre + 1 outro membro; por fora (outra sessão) remover esse membro ou adicionar um novo; enviar. Esperado: `409` → alerta «A mesa mudou… Nada foi apagado…» + [Conferir de novo]; nada apagado; ao conferir, a tela recarrega o impacto (select refeito com os membros atuais, «Falta: …» atualizada), senha limpa, EXCLUIR preservado; se o novo mestre escolhido sumiu: «{Nome} não é mais membro de «{mesa}». Escolha outra pessoa.» + select em «— Escolha —» com inline; só depois o envio passa. **P1.** (ED-29)

### F · Efeito e pós-exclusão

- **AC-172 — Sessões encerradas em tudo (cookie, outros aparelhos, WS) + tela final.** *Tel.: SC-02 → SC-03; segunda sessão.* Método: abrir a mesma conta em 2 contextos (A envia; B fica na Mesa com WS aberto); após o `200`: em B, tentar uma ação e ler a URL; observar o fechamento do WS (4401); conferir `document.cookie` em A; recarregar `/conta/excluida`. Esperado: A vai a `/conta/excluida`; o cookie `mestral_sid` não existe mais; em B a próxima requisição → `401` → `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo para continuar.»; o WS de B fecha 4401; `GET /api/auth/me` e `GET /api/auth/account/impact` com o cookie antigo → `401`. **P0.** (ED-30)
- **AC-173 — Tela final `SC-03` pública, sobrevive a F5 e tem saída.** *Tel.: SC-03.* Método: chegar pelo fluxo; F5; abrir `/conta/excluida` em aba anônima; clicar [Entrar] e «Quero criar outra conta». Esperado: `h1` «Sua conta foi excluída», corpo de `03` §3; [Entrar] `height>=48` → `/entrar`; «Quero criar outra conta» ≥ 44 → `/criar-conta`; após F5 a tela continua igual **sem** o e-mail ecoado (e sem a linha do `onlyUser`); nenhum dado do usuário além do e-mail ecoado; nada que pareça desfazer; acessível sem sessão; foco no `h1`. **P0.** (ED-31)
- **AC-174 — E-mail de confirmação: 1 mensagem, sem link de retorno; falha não quebra.** *Tel.: pós-exclusão.* Método: MED-EXCLUSAO com `emailSent=true` (provedor de teste/duplo) e depois com falha forçada (`emailSent=false`). Esperado: com sucesso, 1 e-mail para o e-mail da conta, assunto «Sua conta no Mestral foi excluída», corpo de `03` §4, **sem** token e sem link para a conta (só `/criar-conta` e `/privacidade`); a tela final mostra «Se você ainda usa o e-mail …»; com falha, a exclusão **permanece feita** e a tela final **não** menciona e-mail. `[NV]` entregabilidade real (depende do card de e-mail). **P1.** (ED-32)
- **AC-175 — Logar de novo com o e-mail excluído não revela nada.** *Tel.: `/entrar`, `/esqueci-senha`.* Método: depois da exclusão, tentar `/entrar` com o e-mail+senha antigos; responder `401`; abrir `/esqueci-senha` com o e-mail; conferir a Network. Esperado: `/entrar` → «E-mail ou senha não conferem. Confira e tente de novo.» (texto idêntico ao de qualquer credencial errada); «Esqueci minha senha» → `/esqueci-senha/enviado` com a copy uniforme e **nenhum** e-mail é enviado; nenhuma tela diz «conta excluída» fora de `SC-03`. **P0.** (ED-33)
- **AC-176 — Criar conta de novo com o mesmo e-mail funciona na hora e nasce vazia.** *Tel.: `/criar-conta` (ou Google).* Método: depois da exclusão, `/criar-conta` com o mesmo e-mail → link → `/campanhas`; repetir pelo Google (mock). Esperado: cadastro aceito e confirmado (`202`); a conta nova entra em `/campanhas` vazia (sem mesas, personagens, convites); nenhum conteúdo da conta antiga aparece; o `id` do usuário é novo. **P1.** (ED-34)
- **AC-177 — Sem carência e sem login fantasma.** *Tel.: pós-exclusão.* Método: imediatamente após o `200`, tentar login por senha e por Google; revisar o contrato/rotas em busca de estado `deletion_scheduled`/`cancel`. Esperado: não existe tela, rota nem texto de «conta pendente de exclusão»/«cancelar exclusão»; login por senha nunca entra; a tela final é imediata; o aviso de SC-02 diz «na hora»/«Não tem volta» e explica as cópias «até 90 dias». **P1.** (ED-35)
- **AC-178 — Última conta do app: aviso e volta ao primeiro acesso.** *Tel.: SC-02, SC-03, `/entrar`.* Método: com `onlyUser=true` (só 1 conta no banco — seed): abrir SC-02; excluir; abrir `/entrar`. Esperado: faixa na SC-02 «Você é a única conta do Mestral…»; o `impact` traz `onlyUser:true`; depois do `200`, `/api/auth/status` → `setupRequired:true`; `/entrar` cai em `/primeiro-acesso` (AX-33); SC-03 mostra a linha do primeiro acesso. **P2.** (ED-36)

**Total da exclusão da própria conta: 36 critérios — 24 P0, 11 P1, 1 P2** (AC-143…AC-178). Rastreio: `ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md` (§G) e `ux\16-auth-account-delete-ui\02-analysis\04-contraste-alvos-medicoes.md`.

## 2.2 Campanhas (lista, criar, importar)

- **AC-058 — Minhas campanhas.** *Tel.: `#/campanhas` (E6/E7).* Método: abrir como mestre e como jogador; forçar vazio (conta sem campanhas); forçar erro e offline (Demo). Esperado: cada cartão com nome, **papel**, nº de membros e estado (arquivada identificada); vazia → «Crie sua primeira campanha» + **Importar**; erro → «Não consegui carregar…» + «Tentar de novo»; offline → última lista guardada no aparelho com selo, «Abrir mesa» entra, criar/importar dizem «precisa de conexão». **P1.**
- **AC-059 — Criar campanha.** *Tel.: `#/campanhas` → Criar.* Método: criar com nome vazio (deve barrar) e com nome válido, nos dois viewports e por teclado. Esperado: formulário de **um campo** (só o nome); ao salvar, nasce ativa e **abre direto na Mesa**; sem wizard, sem beco. **P1.**
- **AC-060 — Importar campanha.** *Tel.: `#/campanhas/importar`.* Método: submeter arquivo inválido, arquivo válido exportado (AC-099) e o **exemplo**; repetir o mesmo arquivo. Esperado: texto fixo do que acontece (campanha nova, importador mestre, membros sem conta ignorados, convites refeitos); inválido → «Arquivo inválido ou de outro formato (esperado mestral-campaign v1/v2)»; > 8 MiB → aviso de tamanho; já importado → «Você já importou este arquivo — abrindo a campanha existente» (fim alternativo). **P1.**

## 2.3 Mesa ao vivo

- **AC-061 — Feed único, cronológico, abre no fim.** *Tel.: `#/c/:id/mesa`.* Método: abrir a Mesa como mestre e como jogador; conferir os 9 tipos (mensagem, rolagem, sussurro, handout, pendente, rejeitada, sessão, combate, PV) e seus selos textuais. Esperado: um único feed em ordem cronológica, rolado para o fim ao abrir; cada tipo identificável por selo/rótulo (não só por cor — AC-021); sem editar/excluir (cartões sem menu). **P0.**
- **AC-062 — Presença e estado ao vivo no sub-cabeçalho.** *Tel.: Mesa + badge da aba Combate.* Método: abrir Presença (botão «N na mesa · ao vivo») e simular fala de outro jogador com a Mesa fora de foco. Esperado: presença por perfil; sub-cabeçalho `aria-live` anuncia «ao vivo»/«ao vivo pausado»/«guardado no aparelho · HH:mm»; eventos novos fora da Mesa acendem o badge «N novas» (limpa ao abrir a Mesa); combate ativo acende «R2»/«Sua vez» na aba Combate (03 §10.3). **P1.**
- **AC-063 — Compositor: destinatário claro antes de enviar.** *Tel.: Mesa (linha 2).* Método: abrir **Destinatário** como mestre («Para a mesa / Sussurro para [jogador]») e como jogador («…/ Sussurro para o mestre»); enviar nos dois modos. Esperado: a folha lista só os destinos do papel; ao escolher sussurro, o campo diz **quem vê** («Sussurro para Léo — só você e Léo veem»); o cartão no feed leva selo **Sussurro** + direção (AC-045, AC-047). **P0.**
- **AC-064 — Mensagem e rolagem no mesmo lugar.** *Tel.: Mesa (compositor, 2 linhas).* Método: enviar mensagem (Enter envia no desktop; Shift+Enter quebra — dica visível), depois rolar sem abrir nada. Esperado: os dois gestos moram no mesmo compositor fixo acima das abas; desktop mantém as 2 linhas na base da coluna de 880 px; nenhum atalho escondido atrás de hover (AC-020). **P1.**
- **AC-065 — CD opcional com veredito.** *Tel.: Mesa (chip CD) e ficha (chip CD —).* Método: rolar com CD vazio, com CD 15 (acerto e erro de dois lados) e valor inválido (texto, < 0, > 100). Esperado: sem CD → só o total, sem veredito; com CD → selo «Passou · CD 15» / «Falhou · CD 15» **igual para todos** no feed; inválido bloqueia o gesto e explica ali; «Sem CD» limpa. **P0.**
- **AC-066 — Expressão inválida vira cartão de rejeitada, não beco.** *Tel.: Mesa (folha de Expressão).* Método: digitar `1d21`, `2x6`, campo vazio com atalhos (`1d20`, `d8`, `2d6`, `2d20kh1`); confirmar. Esperado: rejeitada legível com exemplos da gramática (d4/d6/d8/d10/d12/d20/d100, `kh/kl`, ±N); a folha continua utilizável; nenhum total inventado. **P0.**
- **AC-067 — Filtro por tipo sem perder o lugar.** *Tel.: Mesa → Filtrar.* Método: filtrar por tipo (rolagens, sussurros) e voltar a «Tudo». Esperado: chips ≥ 44 px; padrão «Tudo»; filtrar não rola nem fecha o feed; o botão **Filtrar** é alcançável nos dois papéis (o conteúdo filtrado respeita AC-045/AC-049). **P1.**
- **AC-068 — Histórico: carregar anteriores sem saltar a leitura.** *Tel.: Mesa (topo do feed).* Método: abrir a Mesa (últimos eventos), tocar **Carregar eventos anteriores**, ler o histórico e simular evento novo com a leitura no meio. Esperado: abre com a cauda visível; o botão traz os anteriores **no topo** sem rolar sozinho; auto-seguir só a ≤ 80 px do fim; lendo o meio, aparece o chip flutuante «N novas ↓» (≥ 44 px) e a leitura fica onde está. **P1.**
- **AC-069 — Pendentes honestos.** *Tel.: Mesa.* Método: rolar/enviar observando o cartão antes da resposta (incl. offline → AC-041). Esperado: «Rolando…» / «Enviando…» / «guardada · aguardando conexão» substituídos pelo cartão oficial; **nunca** total antes da resposta do servidor; dedupe por requestId (AC-042). **P1.**
- **AC-070 — Atalhos do feed levam à aba certa.** *Tel.: eventos de combate/PV/sessão/handout no feed.* Método: tocar **Ver combate** (jogador e mestre), **Abrir nota** em handout público, atalho de sessão quando houver. Esperado: abre a aba/detalhe correspondente com foco no título (AC-016); handout só-mestre **não** oferece «Abrir nota» ao jogador (AC-047). **P1.**

## 2.4 Ficha (lista, folha, template, editor)

- **AC-071 — Lista de fichas por papel.** *Tel.: `#/c/:id/ficha`.* Método: abrir como mestre (todas + «Minha ficha») e como jogador com e sem personagem. Esperado: mestre vê **Minha ficha + Fichas da mesa** (estado, PV, dono); jogador vê **as suas**; vazia → frase que ensina + **Criar personagem** (+ «em branco» quando existir); erro/offline conforme `03 §8.3`. **P1.**
- **AC-072 — Template em 5 escolhas com contagem ao vivo.** *Tel.: `#/c/:id/ficha/novo`.* Método: percorrer Nome → Classe → Espécie (→ subespécie quando houver, ex.: Elf) → Antecedente → N perícias; tentar salvar pulando escolhas; trocar de classe depois de marcar perícias. Esperado: ordem fixa e numerada; perícias só após a classe, com **contagem exata exibida** (ex.: Guerreiro 2, Ladino 4) e bloqueio fora da contagem; erro aponta a escolha faltante («Escolha uma classe» / «Escolha exatamente N perícias»); **Cancelar** volta sem salvar e sem beco. **P0.**
- **AC-073 — Template gera ficha jogável e editável.** *Tel.: folha após salvar (`#/c/:id/ficha/:fid`).* Método: criar personagem pelo template e, **sem sair da folha**: ler PV máximo, CA, iniciativa, percepção passiva, atributos, salvaguardas e perícias proficientes; rolar uma perícia; abrir **Editar** e alterar 1 campo; voltar. Esperado: **PV = máximo** (dado de vida + mod. CON), CA conforme armadura inicial, derivados coerentes com classe/espécie/antecedente; tudo editável depois (inclusive «Avançado» no editor) sem perder jogador; resumo do template («o que já vem preenchido») confere com a folha gerada. **P0.**
- **AC-074 — Folha: derivados e selos Calculado/Manual.** *Tel.: folha da ficha.* Método: conferir PV/CA/Iniciativa/Percepção passiva/Deslocamento, atributos com modificadores, salvaguardas, perícias (com marca de proficiência), ataques (acerto **e** dano), condições, magias, traços; localizar os selos. Esperado: derivados visíveis com selo **Calculado**; ajuste manual do mestre marcado **Manual** (ex.: CA alterada em Editar — a ficha de exemplo da Yara já traz um ajuste, e a folha mostra a legenda dos dois selos, A11/R-10); ficha nova sem ataques diz «Adicione ataques em Editar». **P1.**
- **AC-075 — Rolar a partir da ficha cai no feed.** *Tel.: folha (perícias, salvaguardas, ataques).* Método: rolar 1 perícia proficiente e 1 não proficiente, 1 salvaguarda, acerto e dano de ataque; conferir o feed da Mesa como os dois atores. Esperado: cada toque rola **uma** vez e o cartão aparece no feed de todos com autor, expressão, dados, modificador, total e CD quando houver; crítico em ataque dobra os dados de dano conforme a folha declara. **P0.**
- **AC-076 — Vantagem/Desvantagem (ADR-0008).** *Tel.: folha (controle Normal · Vantagem · Desvantagem).* Método: exercitar os três estados em perícia, salvaguarda e ataque; tentar aplicar V/D ao **dano**. Esperado: segmented com `aria-pressed` migra; vantagem = 2d20kh1 e desvantagem = 2d20kl1 com **os dois d20 visíveis** no feed (descartado identificado); dano **não** tem V/D (controle não se aplica ou é ignorado com explicação); cancelar V+D visível quando ambos marcados em fluxos que o permitam. **P1.**
- **AC-077 — Cuidar · PV e testes de morte (ADR-0007).** *Tel.: folha + Combate (turno do caído).* Método: pela folha de PV, causar dano até 0; conferir o contador **3×3**; rolar testes (forçar 20, 1 e sequência até 3 sucessos/3 falhas via dados de exemplo ou repetição); curar > 0. Esperado: PV 0 = estado **Caída** com ação explícita **Rolar teste de morte (1d20)**; 20 → «Sucesso crítico — volta com 1 PV»; 1 → «Falha crítica — 2 falhas»; CD 10; 3 sucessos → **Estável**, 3 falhas → **Morta**; cura > 0 zera contadores e devolve a consciência; resultado no feed e refletido na aba Combate. **P0.**
- **AC-078 — Editar ficha: validação sem perder o formulário.** *Tel.: `#/c/:id/ficha/:fid/editar`.* Método: submeter nome vazio, nível fora de 1–20, atributo fora de 1–30, PV máx/CA fora da faixa e expressão de ataque inválida; corrigir um a um. Esperado: erros **inline** por campo (AC-039), foco no primeiro erro, demais campos intactos; regras de papel (AC-051) aplicadas; offline → «Editar precisa de conexão» sem fingir salvamento, rascunho em memória avisado «não salvo». **P1.**
- **AC-105 — Retrato do personagem (dono e mestre).** *Tel.: Ficha (lista e folha) → Editar ficha → Retrato.* Método: abrir uma ficha sem retrato (avatar = inicial); em Editar, escolher PNG, JPEG e WebP ≤ 2 MiB, um arquivo de outro tipo e um > 2 MiB; conferir o avatar na folha e na lista; remover; tentar offline. Esperado: o avatar mostra a foto quando há retrato e a inicial quando não há; «Trocar retrato» só para dono e mestre (outro jogador não vê a ação); tipo inválido → «Use uma imagem PNG, JPEG ou WebP.» e > 2 MiB → «A imagem passa de 2 MiB — escolha uma menor.», sem mudar a imagem atual; offline → «Trocar retrato precisa de conexão» (não enfileira); «Remover retrato» volta às iniciais; a imagem some junto com o personagem excluído (A11/R-03). **P1.**

## 2.5 Combate

- **AC-079 — Vazio por papel.** *Tel.: `#/c/:id/combate` sem combate ativo.* Método: abrir como mestre e como jogador (encerrar o combate de exemplo se preciso). Esperado: mestre → «Nenhum combate ativo» + **Iniciar combate** (+ avulso em 2º nível); jogador → «Nenhum combate ativo. Quando o mestre iniciar, a ordem aparece aqui» — **sem ação** (nada para clicar que o servidor recusaria). **P1.**
- **AC-080 — Iniciar das fichas.** *Tel.: `#/c/:id/combate/iniciar`.* Método: abrir com 3 fichas; desmarcar 1; titular; começar; repetir tentando iniciar com combate já ativo e com campanha sem fichas. Esperado: título «Combate de hoje» editável; **todas marcadas por padrão**; «Rolar iniciativas e começar» rola no ato e a ordem nasce por iniciativa DESC; já ativo → explica e oferece abrir o existente; sem fichas → «crie uma primeiro» levando à Ficha, botão desabilitado. **P0.**
- **AC-081 — Combatente avulso e vínculo.** *Tel.: Combate → ⋯ Ações do combate → Adicionar combatente; folha do combatente.* Método: adicionar avulso com iniciativa fora de −99..999 e depois válida; abrir a linha; vincular a uma ficha. Esperado: avulso aparece como «sem ficha vinculada» até vincular; após vincular, **Vincular a uma ficha** some e a ficha passa a valer (PV/CA); iniciativa inválida explica a faixa no campo. **P1.**
- **AC-082 — Ordem, turnos e rodadas legíveis.** *Tel.: `#/c/:id/combate` ativo.* Método: avançar turno até virar a rodada (mestre); ler como jogador com combatente próprio em turno e fora dele. Esperado: cabeçalho «Rodada N · Turno X/Y · Próximo: …» (+ «· última rodada» / «· nova rodada» quando aplicável); selos **Sua vez**/**Turno atual** textuais; badge da aba «R2»/«Sua vez» (AC-062); iniciativa exibida com a conta `(d20 n ± m)`. **P0.**
- **AC-083 — Condição no combatente.** *Tel.: folha do combatente (tracker) × condições da ficha.* Método: aplicar condição com duração 1–40 e Exaustão com nível 1–6; remover; conferir a separação «Da ficha» × tracker. Esperado: condição removível por alvo ≥ 44 px (botão com nome acessível); duração/nível validados no campo; condições da ficha rotuladas **Da ficha**, distintas das do tracker. **P1.**
- **AC-084 — Dano e cura na linha e na folha de PV.** *Tel.: Combate (botão de PV da linha) → folha Cuidar · PV.* Método: aplicar dano e cura pela linha e pela folha num combatente **vinculado** e conferir a ficha; abrir o combatente **avulso** e procurar PV nele. Esperado: ação única de 48 px; PV do vinculado reflete na sua ficha (e vice-versa); **combatente avulso não guarda PV** — a linha diz «sem ficha vinculada» e oferece «Vincular a uma ficha» (corte 7; 03 §3.3); dano e cura só no vinculado; valores inválidos explicados sem aplicar. *(Retificado no A11/R-02: o texto anterior prometia PV de avulso — o modelo e o servidor não guardam.)* **P1.**
- **AC-085 — Turno do caído: banner e ação única.** *Tel.: Combate com combatente em PV 0.* Método: zerar o PV de quem está na vez; avançar até o turno do caído, como jogador dono e como mestre (incl. **Pular turno do caído**). Esperado: banner `aria-live` «Turno de <nome> — Teste de morte»; ação primária única e grande **Rolar por <nome> (1d20)** (ou «Rolar teste de morte (1d20)»); contador 3×3 na linha; mestre tem a escapatória de pular o turno; cura/Estável/Morta acessíveis nas ações completas (⋯). **P0.**
- **AC-086 — Encerrar combate.** *Tel.: ⋯ Ações do combate → Encerrar.* Método: encerrar e ler o pós-encerramento nos dois papéis. Esperado: confirmação diz **o que não fica**; ao confirmar, o ativo some e a aba volta ao vazio do papel (AC-079); feed registra o encerramento; nada fica «meio ativo». **P1.**

## 2.6 Caderno (notas, sessões, crônica)

- **AC-087 — Lista de notas por papel.** *Tel.: `#/c/:id/caderno`.* Método: abrir como mestre e como jogador; buscar por título; forçar vazio. Esperado: mestre vê todas com selo **Só mestre/Pública** e contagem; jogador vê **só públicas** (vazio → «O mestre ainda não publicou notas»); busca respeita a visibilidade (AC-046); offline lê do cache com selo. **P1.**
- **AC-088 — Editor de nota com padrão seguro.** *Tel.: notas/nova e notas/:nid/editar.* Método: criar nota nova sem tocar em visibilidade; testar título 1–120 e texto ≤ 20.000 com contador; salvar e reabrir. Esperado: abre com **Quem vê = Só mestre** e a frase «Nota Só mestre não aparece para jogadores nem no feed»; validações inline sem perder o texto; salvar devolve às ações da nota (Publicar, Editar, Excluir). **P0.**
- **AC-089 — Publicar handout com aviso prévio proporcional.** *Tel.: leitor da nota → Publicar no feed (handout).* Método: publicar nota pública e nota só-mestre; ler o feed como jogador. Esperado: pública → título + trecho (≤ 280 caracteres declarados) para todos; só-mestre → aviso «jogadores veem só o título» **antes** de publicar, com confirmação «Publicar só o título» (AC-047); offline → «precisa de conexão» (não enfileira). **P0.**
- **AC-090 — Sessões e crônica.** *Tel.: sessoes, sessoes/nova, sessoes/:sid.* Método: registrar sessão (título, data padrão hoje, resumo), abrir a crônica com notas vinculadas; ler como jogador. Esperado: lista em data desc; data inválida marcada no campo («Use AAAA-MM-DD»); crônica mostra texto completo + notas vinculadas conforme o papel; jogador lê sessões e notas públicas vinculadas. **P1.**
- **AC-091 — Exclusões com confirmação e consequência dita.** *Tel.: nota, sessão, NPC, membro, campanha.* Método: excluir 1 item de cada tipo cancelando e depois confirmando. Esperado: confirmação **antes** de apagar, dizendo o que acontece (ex.: «as notas continuam na campanha, sem sessão»); cancelar não apaga nada; após excluir, volta à lista correspondente (sem beco). **P1.**

## 2.7 Biblioteca (catálogo SRD + NPCs)

- **AC-092 — Catálogo: busca, 14 tipos, contagens reais.** *Tel.: `#/c/:id/biblioteca` (sub-aba Catálogo).* Método: buscar em inglês («Wolf»), em português («lobo» deve achar), sem resultado, e por cada um dos 14 atalhos de tipo. Esperado: cabeçalho «14 tipos · 1.326 registros» visível; busca `q` + filtro por tipo; sem resultado → «Nada encontrado para “x”» + **Limpar busca**; durante nova busca, resultados anteriores esmaecidos (sem piscar); offline → «precisa de conexão». (Amostra local de 167 registros é limitação declarada do protótipo — o critério é de **apresentação e comportamento**, não de completude do acervo.) **P1.**
- **AC-093 — Registro do catálogo.** *Tel.: `#/c/:id/biblioteca/catalogo/:tipo/:slug`.* Método: abrir registro (ex.: Goblin Chefe) como mestre e como jogador; guardar como GM. Esperado: blocos de estatística legíveis; crédito **CC BY 4.0** visível; **Guardar na minha biblioteca só para o GM** (jogador não vê a ação); registro inexistente → saída honesta, não beco. **P1.**
- **AC-094 — NPCs da mesa (projeção).** *Tel.: `#/c/:id/biblioteca/npcs-da-mesa` (+ detalhe).* Método: como jogador, abrir NPC compartilhado; como mestre, conferir o que a mesa vê × o editor. Esperado: jogador vê **somente os campos compartilhados** (AC-048); vazio honesto por papel («O mestre ainda não compartilhou NPCs» / «abra Minha biblioteca e compartilhe»); offline lê a última projeção com selo. **P0.**
- **AC-095 — Minha biblioteca (só GM).** *Tel.: `#/c/:id/biblioteca/minha` (+ novo/editar/detalhe).* Método: como mestre, criar NPC pelos **18 campos compartilháveis** + Anotações privadas, duplicar, excluir; como jogador, procurar a sub-aba e a rota. Esperado: editor completo com a separação explícita Anotações privadas (nunca compartilhadas); duplicar/excluir com confirmação (AC-091); jogador não vê a sub-aba e a rota cai no AC-050. **P1.**
- **AC-096 — Compartilhar NPC campo a campo.** *Tel.: detalhe do NPC → Compartilhar…* Método: abrir o seletor sem marcar nada; tentar confirmar; marcar 1 campo; confirmar; cancelar com marcações feitas. Esperado: **nada marcado por padrão**; 0 marcados → botão desabilitado «Escolha ao menos um campo» (servidor exige 1–18); `privateNotes` **nunca listada** entre os compartilháveis; cancelar não aplica nada. **P0.**

## 2.8 Campanha (⚙ — só mestre: membros, convites, ajustes)

- **AC-097 — Acesso ao ⚙ é só do mestre.** *Tel.: cabeçalho do shell + rotas `#/c/:id/campanha*`.* Método: como jogador, procurar ⚙ e colar as URLs. Esperado: sem ⚙ no cabeçalho (só ← · nome · Jogador · `?`) e AC-050 nas rotas; hub do mestre com Membros · Convites · Ajustes alcançável pela engrenagem. **P0.**
- **AC-098 — Membros e código de redefinição.** *Tel.: `#/c/:id/campanha`.* Método: ler a lista (papel, personagem, desde); gerar código para um jogador; tentar remover o último mestre e a si mesmo. Esperado: remover **nunca** para o último mestre nem para si (botão ausente, não só desabilitado); código de 6 caracteres/30 min **só para jogador**; lista vazia além de você → «Convide seus jogadores» + **Ir para Convites**. **P1.**
- **AC-099 — Convites: gerar, copiar, prévia, revogar.** *Tel.: `#/c/:id/campanha/convites`.* Método: gerar com cada validade (1 h / 24 h / 72 h / 7 dias); copiar link (e forçar falha de clipboard); abrir a prévia como visitante; revogar e abrir o link revogado; gerar sem conexão. Esperado: token exibido **uma vez** com aviso («guarde o link; perdeu, gere outro»); lista com estado válido/expirado/revogado e **histórico preservado** após revogar; copiar com fallback que seleciona o campo e avisa; prévia idêntica à do AC-055; offline → «precisa de conexão». **P0.**
- **AC-100 — Ajustes: renomear, arquivar, excluir, exportar.** *Tel.: `#/c/:id/campanha/ajustes`.* Método: renomear (vazio deve barrar); arquivar e desarquivar conferindo a lista; excluir cancelando e confirmando; exportar e abrir o JSON. Esperado: exclusão exige confirmação forte (digitar o nome); arquivada identificável na lista e reabrível (assinatura ativa volta); export gera `.json` `mestral-campaign` **v2** (o formato real do servidor; o import aceita v1 legado, A11/R-05) **sem sussurros** e baixa pelo navegador; offline → «precisa de conexão» (export não fica guardado no aparelho). **P1.**

## 2.9 Ajuda e rotas quebradas

- **AC-101 — Ajuda por papel.** *Tel.: `#/c/:id/ajuda`.* Método: abrir como mestre e como jogador. Esperado: os dois têm Este dispositivo (Aparência) · Como usar · Rever apontamentos · Glossário · Licença; **só o mestre** vê «Primeiros passos da mesa» (cartão A). Nenhum papel perde o tema (AC-034); a prévia pública do visitante não tem Ajuda nem controle de tema (A11/R-07). **P1.**
- **AC-102 — Glossário em linguagem de mesa.** *Tel.: Ajuda → Glossário de mesa.* Método: conferir verbetes usados na noite (PV/CA/CD, iniciativa, sussurro, handout, Só mestre/Privada, Calculado/Manual, Guardado no aparelho, Caída/Estável/Morta, V/D, teste de morte). Esperado: cada termo da interface definido em 1–2 frases de mesa, batendo com os rótulos reais das telas. **P2.**
- **AC-103 — 404 com saída.** *Tel.: qualquer hash desconhecido.* Método: colar rota inexistente e rota válida com id inexistente. Esperado: «Página não encontrada» + **Ir para Minhas campanhas**; nunca tela em branco nem erro de console como experiência do usuário. **P1.**
- **AC-104 — Recarregar no meio do jogo volta à mesma tela.** *Tel.: todas as rotas `#/...`.* Método: F5 em Mesa rolando, ficha aberta, combate ativo, template meio-preenchido. Esperado: a rota recarregável restaura a **tela** (hash roteia) e o estado de jogo salvo (feed, ficha, combate) está lá — no protótipo via `localStorage`; voltar do navegador navega entre rotas; **rascunho em memória não sobrevive a F5** (texto do compositor, edição em curso, template meio-preenchido) — a regra é a de `ux/03` §10.2 (A11/R-06 retirou a promessa de preservar rascunho). **P1.**

---

# Parte 3 · Roteiro de teste (noite de jogo no protótipo)

## 3.0 Preparação (faça uma vez, registre no relatório)

| Passo | Ação | Critérios |
|---|---|---|
| **P-01** | Servir o protótipo por servidor estático local em porta efêmera: `python3 -m http.server <porta> --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/07-prototipo`; abrir `index.html` nos **contextos 1280×720 e 360×800** (registrar navegador, versão, DPR e SO de cada contexto). | AC-001, AC-023 |
| **P-02** | Deixar o banco de exemplo limpo e conhecido: barra **Demo → Reiniciar dados de exemplo**; confirmar «Crônicas do Vale» (id `cr`), 3 fichas, combate ativo «Emboscada na estrada», convite válido `vale-7k2p`. Anotar papel inicial (**Mestre**) e tema inicial (**Escuro**, sem chave salva). | AC-025 |
| **P-03** | Abrir o **Roteiro** (botão da barra) — as paradas abaixo mapeiam as 12 paradas dele; quando a parada preparar dados, prefira-a a navegar na mão. | — |
| **P-04** | **Varredura de layout 360:** em 360×800, aplicar **MED-360** e **MED-ALVO** em cada rota da Parte 2 (36 + 404) e em cada overlay aberto uma vez; repetir em 1280×720. Salvar 1 print por viewport com a tabela de rotas. | AC-001, AC-002, AC-008, AC-009 |

> **Convenções do roteiro.** *Ator*: **M** = mestre, **J** = jogador (Rafa/Lira), **V** = visitante do
> convite. *Vp*: 1280 ou 360 (na dúvida, faça nos dois). Use **Demo → Papel na mesa** para trocar de
> ator a cada troca indicada — nunca «finja» o papel. Passos marcados **[teclado]** devem ser feitos
> **só com Tab/Enter/Esc/setas** (MED-FOCO). Onde o passo diz «print», nomeie conforme a Parte 4.

## 3.1 Primeiro uso do mestre (parada 1 do Roteiro)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-05** | M / 1280+360 | **Demo → Zerar (primeiro uso)** → cai no setup. **[teclado]** Preencher nome, e-mail e senha inválidos → tentar continuar → corrigir → criar a conta do mestre. | AC-052, AC-012, AC-013, AC-039 |
| **P-06** | M / ambos | Criar a campanha «Crônicas do Vale» (só o nome) a partir do vazio de campanhas; confirmar que abre direto na Mesa nova; ler o cartão **Próximo passo**. | AC-058, AC-059, AC-036, AC-004 |
| **P-07** | M / ambos | No cartão, **Gerar link de convite** (validade 72 h); guardar o link; entrar em **Convites** e conferir estado válido; copiar o link. | AC-099, AC-036 |
| **P-08** | M / ambos | Pelo passo 2 do cartão, **Criar personagem**: Nome → Classe (Guerreiro) → Espécie (Elf → subespécie) → Antecedente → marcar exatamente N perícias → Salvar. | AC-072, AC-073 |
| **P-09** | M / ambos | Na folha criada, conferir derivados (PV/CA/iniciativa/percepção/deslocamento) e rolar 1 perícia; voltar à Mesa e rolar o 1º d20 (passo 3 do cartão). | AC-073, AC-074, AC-075, AC-006, AC-036 |

## 3.2 Visitante entra pelo convite (parada 2)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-10** | V / 1280+360 | **Demo → Visitante (convite)**: ler a prévia sem cadastro (mesa, sistema, papel, validade); procurar qualquer conteúdo da campanha. Print. | AC-055, AC-044 |
| **P-11** | V / ambos | **Aceitar convite** → criar conta nova (nome/e-mail/senha) → confirmar queda **direto na Mesa** como jogador, com apontamento de 1º uso. | AC-056, AC-035 |
| **P-12** | V→J / ambos | Repetir o aceite com e-mail já existente (voltar ao link) → barrado com dica; sair pela dica («Já tenho conta») sem beco. | AC-056, AC-038 |
| **P-13** | J / ambos | **Demo → Jogador (Rafa)**: abrir a **Ficha** (a sua, Lira) e a lista; abrir a ficha de outro jogador em leitura. | AC-071, AC-051 |

## 3.3 Mesa ao vivo: mensagem, CD, expressão e feed (paradas 3–5)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-14** | J / 360+1280 | **Rolagem rápida com CD:** chip **CD —** → digitar 15 → **Rolar** (1 gesto no botão). Ler o cartão no feed. **[teclado]** repetir o ciclo inteiro por teclado. Print do cartão com veredito. | AC-006, AC-065, AC-012, AC-014 |
| **P-15** | M / ambos | Trocar para **Mestre** e conferir que o **mesmo** cartão de P-14 está no feed (resultado de todos); rolar com **Privada** ligada e reler como jogador. | AC-049, AC-061 |
| **P-16** | J / ambos | Enviar mensagem pública (desktop: Enter envia, Shift+Enter quebra); enviar sussurro **ao mestre** pelo Destinatário e ler a frase «quem vê» antes de enviar. | AC-063, AC-064 |
| **P-17** | M / ambos | Enviar **sussurro a um jogador**; ler como destinatário e como **terceiro jogador** (Demo → Rafa). Print focado nos selos. | AC-063, AC-045 |
| **P-18** | J / ambos | Expressão inválida (`1d21`): abrir a folha de Expressão, submeter, ler a rejeitada com exemplos; corrigir para `2d6+3` e rolar. Sem CD → sem veredito. | AC-066, AC-065 |
| **P-19** | M+J / ambos | **Filtrar** por rolagens e voltar a Tudo; **Carregar eventos anteriores**; simular fala de outro jogador com a leitura no meio e conferir o chip «N novas». | AC-067, AC-068, AC-062 |

## 3.4 Sussurro e handout (parada 4)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-20** | M / ambos | **Caderno → nota pública → Publicar no feed (handout)**; ler o cartão no feed como mestre. | AC-089, AC-070 |
| **P-21** | M / ambos | Publicar handout de nota **Só mestre**: ler o aviso prévio e confirmar «só o título». | AC-089, AC-047 |
| **P-22** | J / ambos | Ler no feed os dois handouts: trecho presente (pública) × só título e sem «Abrir nota» (só-mestre). Print dos dois cartões lado a lado (rolagem). | AC-047, AC-070 |
| **P-23** | J / ambos | Tentar abrir o leitor da nota só-mestre pela URL e pela busca do Caderno. | AC-046, AC-087 |

## 3.5 Ficha: rolar, V/D, cuidar do PV (paradas 5–6)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-24** | J / ambos | Na folha de **Lira**: rolar 1 perícia proficiente, 1 não proficiente, 1 salvaguarda, **acerto e dano** de um ataque; conferir cada cartão no feed. | AC-075 |
| **P-25** | J / ambos | **Dado: Vantagem** → rolar perícia (conferir 2d20 com descartado no feed) → **Desvantagem** → rolar → **Normal**. Tentar V/D no dano. **[teclado]** trocar o estado só por teclado. | AC-076, AC-033 |
| **P-26** | J+M / ambos | **Cuidar · PV:** dano até zerar (via folha), conferir **Caída** + contador 3×3; rolar o teste de morte no turno; repetir até 3 sucessos (Estável) numa execução e registrar 20/1 quando ocorrerem (ou via sequência de exemplos). Curar > 0 e conferir contadores zerados. | AC-077, AC-085 |
| **P-27** | M / ambos | **Editar** a ficha de Lira como mestre (1 campo) e salvar; como jogador, abrir **Editar** na própria ficha e conferir ausência de Editar/Cuidar na alheia. | AC-078, AC-051 |
| **P-28** | J / 360 | Criar **personagem próprio pelo template** completo (outra classe/espécie) → Salvar → rolar da folha nova → editar 1 campo. (Fecha AC-073 pelo lado do jogador.) | AC-072, AC-073, AC-075 |
| **P-29** | J+M / ambos | Adicionar condição **à ficha** (select de condições da folha) e conferir a marca «Da ficha» na aba Combate, separada do tracker. | AC-074, AC-083 |

## 3.6 Combate (parada 6)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-30** | M / ambos | **Iniciar combate das fichas** (ou abrir o ativo): desmarcar 1 ficha, titular, começar; conferir ordem por iniciativa e o cabeçalho «Rodada · Turno · Próximo». | AC-080, AC-082 |
| **P-31** | M / ambos | **⋯ Ações do combate → Adicionar combatente** avulso (iniciativa inválida → válida); abrir a folha do combatente e **vincular** a uma ficha. | AC-081, AC-002 |
| **P-32** | M / ambos | Avançar **Próximo turno** até virar a rodada; conferir «· última rodada»/«· nova rodada» e o badge «R2» na aba. Como jogador, conferir **Sua vez** no seu combatente. | AC-082, AC-062 |
| **P-33** | M / ambos | Aplicar condição ao combatente (com duração; Exaustão com nível), remover pelo alvo ≥ 44 px; conferir separação tracker × «Da ficha» (P-29). | AC-083 |
| **P-34** | M / ambos | Dano/cura pela **linha** e pela **folha de PV** num vinculado (conferir a ficha); num avulso, conferir que a linha não tem PV e oferece «Vincular a uma ficha». | AC-084 |
| **P-35** | M+J / ambos | Zerar o PV de quem está na vez; avançar ao **turno do caído**: ler o banner `aria-live`, usar **Rolar teste de morte (1d20)** e, como mestre, **Pular turno do caído**. Print. | AC-085, AC-077 |
| **P-36** | J / ambos | Como jogador, varrer o Combate ativo: ausência de ⋯, Próximo turno e ações de mestre; leitura íntegra (ordem, PV/CA dos vinculados, condições). | AC-043 |
| **P-37** | M / ambos | **Encerrar combate** lendo a confirmação; conferir o vazio por papel (AC-079) e o registro no feed. | AC-086, AC-079 |

## 3.7 Biblioteca e NPC (parada 7)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-38** | M+J / ambos | **Catálogo:** buscar «Wolf» e «lobo»; atalho por tipo (Monstros); busca vazia → «Nada encontrado» + **Limpar busca**. Registrar contagens (1.326) × amostra (167). | AC-092 |
| **P-39** | M / ambos | Abrir **Goblin Chefe** (blocos EN + crédito CC BY 4.0) → **Guardar na minha biblioteca**; como jogador, conferir ausência da ação. | AC-093, AC-043 |
| **P-40** | M / ambos | **Minha biblioteca → Detalhe → Compartilhar…**: tentar confirmar com 0 campos (desabilitado) → marcar **alguns** campos (nunca as Anotações) → confirmar. **[teclado]** percorrer o seletor por Tab/setas. | AC-096, AC-015 |
| **P-41** | J / ambos | **NPCs da mesa** → abrir o NPC: conferir projeção **só dos campos marcados** e ausência das Anotações privadas. Print. | AC-094, AC-048 |
| **P-42** | M / ambos | Criar NPC novo (18 campos + anotações), duplicar, excluir com confirmação; conferir o vazio de Minha biblioteca. | AC-095, AC-091 |

## 3.8 Caderno, sessões e crônica (parada 8)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-43** | M / ambos | **Nova nota** (nasce «Só mestre» com a frase explícita): título vazio → erro; título comprido e texto > 20.000 → contador/validação; salvar válida pública (trocar visibilidade). | AC-088, AC-039 |
| **P-44** | M / ambos | **Registrar sessão** (data de hoje, resumo) → abrir a **crônica** com notas vinculadas → editar 1 resumo. Data inválida → erro no campo. | AC-090 |
| **P-45** | J / ambos | Ler Caderno como jogador: só públicas e sessões; tentar criar/editar (ausência de ações). Print da lista. | AC-087, AC-043, AC-090 |
| **P-46** | M / ambos | Excluir nota e sessão (cancelar → confirmar), conferindo avisos de vínculo e a volta à lista. | AC-091, AC-038 |

## 3.9 Campanha: convites, código, ajustes, export/import (paradas 9 e hub)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-47** | M / ambos | **⚙ Campanha → Convites:** gerar (72 h), copiar (forçar fallback se o clipboard falhar), **prever** como visitante, **revogar** e reabrir o link revogado como visitante. | AC-099, AC-055 |
| **P-48** | M / ambos | **Membros:** gerar **código de redefinição** para um jogador; usá-lo em Redefinir senha (público); tentar remover o último mestre. | AC-098, AC-054 |
| **P-49** | M / ambos | **Ajustes:** renomear → arquivar → desarquivar (conferir a lista) → **Exportar campanha** (baixar o `.json`; abrir e procurar «sussurro» — não deve haver). | AC-100 |
| **P-50** | M / ambos | **Campanhas → Importar campanha:** arquivo inválido → erro; arquivo de P-49 → importa; importar de novo → abre a existente (dedupe). | AC-060, AC-100 |

## 3.10 Rede, PWA simulados e estados (parada 10)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-51** | M+J / ambos | **Demo → Offline:** na Mesa, enviar mensagem + rolar (fila «guardadas», selo no compositor, **sem total**); ler feed/ficha/cache; tentar PV e catálogo («precisa de conexão»). Print do compositor com fila. | AC-041 |
| **P-52** | M+J / ambos | Voltar a **Online**: banner «Conexão restabelecida.», fila drenando sem duplicar (recarregar a rota não duplica os cartões). | AC-042, AC-069 |
| **P-53** | M / ambos | **PWA simulado:** cartão «Instale o Mestral» → **Agora não** (some); reaparecer via Demo → Oferta de instalação; banner «Nova versão disponível» → **Atualizar** e **Agora não**. (Instalação real é **NÃO VERIFICÁVEL** no protótipo — registrar assim.) | AC-038, AC-041 |
| **P-54** | M / ambos | **Estado da tela atual → Carregando / Erro / Vazio** em cada aba (6 abas): esqueleto com `aria-busy`, erro com **Tentar de novo** voltando ao normal, vazio com CTA. Print de cada estado em 360. | AC-040, AC-038, AC-037 |

## 3.11 Teclado, foco e Esc (transversal — parada dedicada)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-55** | M+J / 1280+360 | **[teclado]** Da abertura ao fim: Tab por cabeçalho → banner → conteúdo → compositor → abas; anotar qualquer salto de ordem ou foco invisível (MED-FOCO). Repetir com o tema **claro** ativo (bloco 3.12). | AC-012, AC-013, AC-016, AC-017 |
| **P-56** | M / ambos | **[teclado]** Abrir **Destinatário**, **Expressão**, **CD**, **Ações do combate**, **Folha de PV** e **Compartilhar** um a um; fechar cada um com **Esc** (depois com ×/fundo) conferindo a **volta do foco ao gatilho** e o rascunho preservado. | AC-014, AC-002 |
| **P-57** | M+J / 360 | **[teclado + 360]** Sub-abas só com setas/Home/End (Caderno e Biblioteca); skip-link no 1º Tab; troca de aba devolve o foco ao `h1`. | AC-015, AC-016 |

## 3.12 Tema claro (acréscimo T — executar por último, nos dois viewports)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-58** | M / 1280+360 | Ir a **Ajuda** (topo da tela): conferir o bloco **Este dispositivo → Aparência** como primeiro bloco; medir alvos (MED-ALVO) e operar o segmented só por teclado (**←/→/Home/End**, `aria-pressed`). Escolher **Claro**. Print de Ajuda no escuro e no claro. | AC-024, AC-033, AC-008, AC-012 |
| **P-59** | M / ambos | Com o Claro ativo: conferir **Mesa ao vivo, Ficha (folha) e Combate** — legibilidade, MED-360, MED-ALVO e foco visível no claro; exercitar hover/foco/desabilitado/erro/vazio (P-54) já no claro. Prints dos três no claro. | AC-031, AC-028, AC-029, AC-030 |
| **P-60** | M / ambos | **Recarregar (F5)** em Ajuda e na Mesa; MED-TEMA: tema mantido, segmented sincronizado; observar **ausência de flash** (gravar frames com CPU throttling) ao recarregar no claro e, depois de voltar ao escuro, ao recarregar no escuro. | AC-026, AC-027, AC-025 |
| **P-61** | J+V / ambos | Trocar para **Jogador** e **Visitante** pelo Demo **sem limpar o dispositivo**: os três veem o Claro escolhido; reabrir Ajuda como jogador e reconferir o controle. | AC-034, AC-024 |
| **P-62** | M / ambos | Com rascunho digitado na Mesa e template meio-preenchido, trocar Claro→Escuro→Claro e voltar: nada se perde; ao fim, deixar o tema em **Escuro (padrão)** e registrar o estado final limpo. | AC-032, AC-025 |
| **P-63** | M / ambos | **Ficha → Editar → Retrato:** enviar PNG ≤ 2 MiB (avatar vira foto na folha e na lista), tentar `.txt` e arquivo > 2 MiB (mensagem, imagem anterior mantida), remover retrato; conferir como jogador (avatar do dono) e como outro jogador (sem a ação). | AC-105 |

## 3.13 Abertura (splash — card S)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-64** | M+J / 1280+360 | **Abrir o app em aba/sessão nova** e cronometrar o splash (some sozinho em ≤ 1,2 s); repetir **F5** na mesma aba (não repete) e abrir outra aba (repete); dispensar com **toque/clique**, com **Enter** e com **Esc**; repetir no tema **Claro** e com `prefers-reduced-motion: reduce` (sem animação); conferir que a tela seguinte está montada e utilizável (o splash nunca bloqueia) e que o símbolo é o hexágono (`#i-dado`) + «Mestral». Print de cada tema. (Demo → Abertura → Rever splash ou Roteiro, passo 12, reexibe sem recarregar.) | AC-106 |

## 3.15 Auth v2 — entrar, criar conta, recuperar e trocar senha (U1/U3)

| Passo | Ator/Vp | Ação | ACs exercitados |
|---|---|---|---|
| **P-65** | V / 360+1280 | Abrir `#/entrar` nos 2 temas: `h1` recebe o foco (MED-DOM de `activeElement`), [Continuar com o Google] é o 1º alvo e mostra o aviso «simulado — fora do protótipo» (ou navega, no duplo do U4); MED-ALVO em todos os controles; MED-CONTRASTE (Google, links, requisito, alerta); MED-360; MED-FOCO até o rodapé. Repetir com `?motivo=sessao` e `?erro=google_falhou`. | AC-107, AC-108, AC-109, AC-110, AC-116, AC-122…AC-124, AC-127, AC-142 |
| **P-66** | V / 360+1280 | `#/criar-conta`: submeter vazio (erros de campo inline + foco no 1º), senha de 9 e de 10 caracteres com [Mostrar] (MED-DOM de `type`/`aria-pressed`), cadastrar e-mail novo e já existente e comparar o destino (`#/criar-conta/enviado`) e o texto; F5 (copy sem e-mail); [Reenviar link] (cooldown 30 s) e `429`; [Trocar e-mail]; [Já tenho conta — entrar]. | AC-113, AC-114, AC-115, AC-128, AC-129, AC-130, AC-131 |
| **P-67** | V / 360+1280 | `#/esqueci-senha` → `#/esqueci-senha/enviado`: e-mail existente e inexistente com texto idêntico; abrir «Abrir o link do e-mail (simulação)» (`#/redefinir-senha?token=…`); MED-DOM de `autocomplete=new-password`/`minlength=10`; senha de 9 (erro inline) e de 10 (→ `#/entrar?motivo=senha`); entrar com a nova e tentar a antiga; reabrir o link (→ «Este link não vale mais»); abrir `#/redefinir-senha` sem token («Link incompleto») e `?token=expirado`; MED-REDE em cada tela. | AC-120, AC-133, AC-134, AC-135, AC-136 |
| **P-68** | V / 360+1280 | Com conta logada: Ajuda → Sua conta → [Trocar senha] (`#/trocar-senha`): senha atual errada (inline + foco) e certa (aviso); MED-FOCO e MED-ALVO; sair e tentar `#/trocar-senha` sem sessão (`#/entrar?voltar=/trocar-senha`); conferir conta só-Google (mock) sem campos; conferir `?voltar=/convite/<token>` no login (volta à prévia com sessão) e `#/convite/<token>/aceitar` com Google simulado. | AC-110, AC-111, AC-126, AC-137, AC-138, AC-140 |
| **P-69** | M / 360+1280 | Com `setupRequired=true` (Demo → Zerar): `#/primeiro-acesso` sem Google, kicker «Primeiro acesso» (sem «0 usuários»), 3 campos com [Mostrar] e requisito; abrir `/entrar`, `/criar-conta`, `/esqueci-senha`, `/redefinir-senha` e conferir o redirecionamento a `/primeiro-acesso`; `409 setup_closed` → `#/entrar?motivo=configurada`. | AC-119, AC-128, AC-139 |
| **P-70** | M e J / 360+1280 | **Fluxo de exclusão como jogador com senha e como mestre com outros** (parada 14 do Roteiro). Jogador (Rafa, ficha Lira): `#/campanhas` → [Sua conta] → `#/conta` (MED-FOCO: o 1º foco é o `h1`, [Excluir minha conta] é o último bloco, nunca primário) → [Excluir minha conta] → `#/conta/excluir`: conferir os 5 blocos na ordem, o cartão de jogador com «Lira», a ausência de select, o export «não têm download», a linha «Falta: digitar a senha atual · digitar EXCLUIR» e o botão `disabled`; digitar `excluir` (aceito) e senha errada (inline «Senha atual incorreta.», foco, nada apagado); senha certa → tela final. Mestre (Você, «Crônicas do Vale» com 3 outros): select com **exatamente** os 3 outros membros; «Falta: … escolher quem passa a ser mestre em «Crônicas do Vale»»; preencher tudo sem escolher (continua `disabled`); escolher → botão habilita; conferir MED-ALVO (≥44; ações 48), MED-CONTRASTE nos 2 temas, MED-360, MED-TECLADO, `409` (alerta + [Conferir de novo]) e `429`/`5xx` (nada apagado, campos preservados). Em Demo → Exclusão de conta (E3): perfis Só Google (campo E-mail da conta + inline no e-mail errado), Mestre único (sem select), Sem mesas, Única conta. | AC-143…AC-149, AC-151, AC-153…AC-155, AC-157…AC-171, AC-178 |
| **P-71** | M / 360+1280 | **Pós-exclusão** (conta descartável): excluir pela UI e observar — cookie `mestral_sid` ausente; 2º contexto (outra aba/aparelho) na Mesa → próxima ação → `/entrar?motivo=sessao` e WS fechando 4401; `#/conta/excluida` pública: F5 **sem** o e-mail ecoado e sem a linha da única conta, [Entrar] 48 px → `/entrar`, «Quero criar outra conta» → `/criar-conta`; `/entrar` com o e-mail antigo → «E-mail ou senha não conferem.»; `/esqueci-senha` com o e-mail → copy uniforme e nenhum envio; `/criar-conta` com o mesmo e-mail → `/campanhas` vazia; 1 e-mail de confirmação (com falha forçada: exclusão permanece e a tela não menciona e-mail); sem carência nem tela de «cancelar exclusão»; com `onlyUser` → `/entrar` cai em `/primeiro-acesso`. | AC-172…AC-178 |

## 3.14 Cobertura do roteiro (conferência rápida)

| Bloco da noite | Passos | Critérios-centro exercitados |
|---|---|---|
| Layout/foco/contraste (base) | P-01–P-04, P-55–P-57 | AC-001–021, AC-023 |
| Primeiro uso do mestre | P-05–P-09 | AC-052, AC-058, AC-059, AC-036, AC-072, AC-073 |
| Convite → jogador | P-10–P-13 | AC-055, AC-056, AC-044 |
| Mesa ao vivo (CD, privada, sussurro, feed) | P-14–P-19 | AC-061–070, AC-045, AC-049 |
| Handout | P-20–P-23 | AC-047, AC-089, AC-046 |
| Ficha, V/D, PV/morte, template do jogador | P-24–P-29 | AC-071–078, AC-051 |
| Combate | P-30–P-37 | AC-079–086 |
| Biblioteca/NPC | P-38–P-42 | AC-092–096, AC-048 |
| Caderno/sessões | P-43–P-46 | AC-087–091 |
| Campanha/export/import | P-47–P-50 | AC-097–100, AC-060 |
| Rede/PWA/estados | P-51–P-54 | AC-037–042 |
| Tema claro | P-58–P-62 | AC-024–034 |
| Abertura (splash) | P-64 | AC-106 |
| Auth v2 (entrar/criar/recuperar/trocar/setup) | P-65–P-69 | AC-107–AC-142 |
| Exclusão da própria conta (E1/E2) | P-70–P-71 | AC-143–AC-178 |

---

# Parte 4 · Template de relatório para o card A9

> O A9 copia esta seção para `evidencia\validacao-<viewport>.md` (um arquivo por viewport) e para
> `evidencia\resumo-validacao.md`. **Nunca fabricar** screenshot, medição ou resultado: sem navegador
> real, o A9 bloqueia por `capability` (regra do próprio card). Todo número abaixo vírgula→ponto vem
> de medição nesta execução.

```markdown
# Validação A9 — <1280x720|360x800> — Mestral RPG (protótipo A7)

## Ambiente (obrigatório preencher)
- Navegador/versão: <…> · SO: <…> · viewport: <1280×720|360×800> · DPR: <…>
- Tema no início: <escuro (padrão, sem chave)|…> · Papéis exercitados: mestre / jogador (Rafa) / visitante
- Servidor: python3 -m http.server <porta efêmera> (encerrado ao fim — ver teardown no resumo)
- Git: <hash do protótipo validado> · Data/hora: <…>

## Resultado por critério (uma linha por AC; repetir nos dois viewports)
| AC | Critério (resumo) | Passo(s) | Resultado | Medição/evidência numérica | Screenshot (path) | Observação |
|---|---|---|---|---|---|---|
| AC-001 | 360 sem overflow horizontal | P-04 | OK\|FALHA\|NÃO VERIFICÁVEL | scrollWidth=… innerWidth=… (rotas reprovadas: …) | evidencia\screenshots\360x800\AC-001-lista-rotas.png | |
| AC-002 | Overlays em 360 | P-04, P-56 | … | … | … | |
| … (AC-003 … AC-106, todos) … | | | | | | |
| AC-024…034 (tema) | … | P-58–P-62 | … | MED-TEMA: localStorage.mestral.tema=…; data-tema=…; flash: <sim/não>; contraste mín escuro=… claro=… | AC-029-tema-claro-mesa.png (+ ficha, combate) | |

## Falhas (detalhe reproduzível)
### AC-### — <título>
- Esperado: …
- Obtido: … (+ medição)
- Passos para reproduzir: …
- Screenshot: evidencia\screenshots\<viewport>\AC-###-slug.png
- Severidade sugerida: P0/P1/P2 · Passo do roteiro: P-##

## Não verificáveis (com motivo — nunca aprovar por inspeção)
| AC | Por que não foi verificável | O que seria necessário |
|---|---|---|
| AC-010 (teclado virtual real) | <emulador/aparelho indisponível> | teclado virtual real em aparelho |
| AC-011 (safe-area real) | <sem recorte> | aparelho com notch/home-indicator |
| PWA real (instalação/service worker) | protótipo simula por desenho | build Fase B com manifest/SW |
| Leitor de tela (NVDA/VoiceOver/TalkBack) | só atributos/ordem conferidos | sessão com leitor de tela |
```

```markdown
# Resumo da validação A9 — Mestral RPG

**Veredito:** APROVADO | APROVADO COM RESSALVAS | REPROVADO
(Regra: qualquer FALHA P0 reprova o item; 3+ FALHA P1 ⇒ REPROVADO; P2 ⇒ ressalva/observação.)

| Viewport | OK | FALHA | NÃO VERIFICÁVEL | Total ACs |
|---|---|---|---|---|
| 1280×720 | … | … | … | 106 |
| 360×800  | … | … | … | 106 |

## Falhas consolidadas (AC · tela · esperado → obtido · print)
…(lista; repetir o path do screenshot de cada falha)

## Não verificáveis consolidados (com motivo)
…

## Tema claro (resumo do bloco T)
- Persistência após F5: … · Flash ao abrir: <ausente|presente (print)> · Contraste mínimo escuro/claro: …/…
- Screenshots no claro: Mesa/Ficha/Combate em 1280×720 e 360×800 (paths)

## Teardown (prova)
- Servidor local encerrado: <sim — como conferido>
- Temporários fora do projeto removidos: <sim>
- O que mudou no destino neste card: somente `evidencia\` (+ esta pasta)
- Imagens geradas fora de `evidencia\screenshots\`: nenhuma
```

**Nomeação de screenshots (para os dois arquivos de validação apontarem sem ambiguidade):**
`evidencia\screenshots\<1280x720|360x800>\<AC-###>-<slug-curto>.png` — ex.:
`AC-001-lista-rotas.png`, `AC-043-mesa-jogador.png`, `AC-047-handouts.png`, `AC-055-convite-previa.png`,
`AC-075-rolagem-ficha.png`, `AC-085-turno-do-caido.png`, `AC-041-fila-offline.png`,
`AC-027-flash-tema.png` (frame), `AC-029-tema-claro-mesa.png`, `AC-029-tema-claro-ficha.png`,
`AC-029-tema-claro-combate.png`. Mínimo do card A9: telas-chave (primeiro uso/ajuda, mesa GM, mesa
jogador, ficha+template, combate, catálogo/NPC, notas/sessão, convites/campanhas, vazio/erro/offline,
teclado/foco) **e** as três do tema claro em cada viewport.

---

## Fechamento de prova antes da Fase B (A11 · R-11)

Os **24 critérios NÃO VERIFICÁVEIS** registrados pelo A9 (teclado virtual real — AC-010; `safe-area` real — AC-011; leitor de tela — AC-018; flash de tema em frames — AC-027; sequências de morte forçadas — AC-077; iniciar/encerrar combate e2e — AC-079–086; import/export reais — AC-060/100; entre outros) não se fecham em headless. Eles entram como **gate de aceite da Fase B**, não como pendência vaga: (1) 1 aparelho físico ou emulador com teclado virtual e `safe-area` (AC-010/011); (2) 1 sessão com leitor de tela real (NVDA/VoiceOver/TalkBack) (AC-018); (3) frames de reload com CPU throttling (AC-027); (4) testes e2e de acesso, combate e export/import (AC-052/054/056/060/079–086/100).

---

## Fora deste documento (não é lacuna — é fronteira)

- **Validação em navegador, medições e screenshots:** card **A9** (este documento é a régua dele).
- **Correção do protótipo:** cards seguintes (A11, após revisão A10) — A8/A9 só registram.
- **Produção (`app\`, Fase B):** publicar estes critérios como testes automatizados (layout/alvos/
  contraste por viewport e tema) fica para a Fase B; aqui são critérios manuais de aceite UX.
- **Não verificável por desenho no protótipo:** PWA/service worker real, login/senha reais, rolagem
  determinística no servidor, tempo real por WebSocket, catálogo completo (amostra de 167; critérios
  cobrem apresentação/comportamento, não completude) — registrar como **NÃO VERIFICÁVEL** no A9,
  nunca como OK.

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md
 -> Matriz GM×Jogador, estados por tela, medidas 360/desktop, regra dos ~5 s, acessibilidade e §6.4 (Ajuda→Aparência)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md
 -> Jornadas J01–J16 que o roteiro da Parte 3 percorre como noite de jogo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0009-tema-claro.md
 -> Tema claro: padrão escuro, controle em Ajuda, persistência e aplicação antes do paint (AC-024–034)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md · ADR-0002 · ADR-0003 · ADR-0004 · ADR-0005 · ADR-0006 · ADR-0007 · ADR-0008
 -> Fundamentos de abas, ajuda, template, compositor/rolagem, cortes, direção visual, testes de morte e V/D
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md · index.html
 -> Rotas, atores Demo, paradas do Roteiro, simulado × real e conferência do A7 (base do §0 e da Parte 3)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md
 -> Spec do splash de abertura (card S): símbolo `#i-dado` + «Mestral», 1× por sessão, ≤ 1,2 s, dispensa, reduced-motion, dois temas (AC-106/P-64)
