# 11 · Vantagem e desvantagem — conferência, regra 5e 2024 e fluxo de UX

> **Card D** (extensão pedida pelo dono) · Fase A (UX) · base: `ux\00-inventario-funcional.md` [V], `ux\03`, `ux\04-wireframes\index.html`.
> **Resposta curta:** vantagem **já existia** como atalho de expressão `2d20kh1` (M4, P1-5); **desvantagem estava ausente** de `ux\03` e `ux\04` (e de `ux\05`, que só tem o exemplo «Vantagem (kh1) + crítico»). O servidor **não tem campo de modo**: o payload é `{ expression, dc?, visibility?, requestId? }`, mas a gramática aceita `kh/kl`, então V/D cabem na expressão — **com lacuna de paridade** para o modo explícito/automático. Definido: controle **Normal · Vantagem · Desvantagem** no compositor e na Ficha, `2d20kh1`/`2d20kl1`, **cancelamento V+D = normal**, dois d20 no feed (descartado riscado e rotulado) e gravados no histórico.

---

## 1 · Conferência (evidência)

| Onde | O que existia | Veredito |
|---|---|---|
| `ux\04` M4 (linhas 1747, 1750, 1757) | atalho `2d20kh1` «vantagem»; dica «vantagem com 2d20kh1»; «Vantagem não é um modo: é o atalho 2d20kh1 (o descartado aparece riscado)» | **vantagem só como atalho de expressão** |
| `ux\04` P1 item 5 (linha 512) | «Rolagem · vantagem + crítico»: `2d20kh1+3 → 7 (riscado) + 20 + 3 = 23`, selo «Crítico» + «Passou · CD 15» | exemplifica só vantagem |
| `ux\04` P7 (linha 780) | lista de cortes: «modo «vantagem» (é o atalho 2d20kh1)» | declarava o modo como **corte** |
| `ux\04` P2 (linhas 588–623) | compositor: só「1d20 ▾」/「CD —」/「Privada」 | **ausente**: nenhum controle de V/D |
| `ux\04` F1/F4 (ataques e perícias) | botões «Acerto», «Dano», linhas de perícia | **ausente**: nenhuma V/D nas rolagens da ficha |
| `ux\03` :502 | «folha com atalhos (`1d20`, `d8`, `2d6`, `2d20kh1` = vantagem) + … (`kh/kl`)» | vantagem citada; **desvantagem ausente** |
| `ux\05` design system (linha 2270) | exemplo do componente de rolagem «Vantagem (kh1) + crítico» | **desvantagem ausente** |
| `ux\04` feed (P1/P2/M1/M3) | cartão de rolagem com descartado riscado | só um caso de vantagem; sem **cancelamento**, sem privada com V/D |

**Conclusão:** desvantagem **ausente** em `ux\03`, `ux\04` e `ux\05`; vantagem existia só como atalho de expressão, sem controle em linguagem de mesa, sem simetria com desvantagem e sem regra de cancelamento.

## 2 · O que o servidor suporta hoje

- **Payload de rolagem:** corpo **estrito** `{ expression (1–200), dc? (0–100|null), visibility? ('public'|'gm'), requestId? }` — **não existe campo `mode`/`advantage`/`disadvantage`** (chave extra → `400`) — `server\src\routes\rolls.route.js:12-22`; `ux\00` :176.
- **A gramática das expressões aceita `kh`/`kl`**: termo `N?dS(kh|klN)?`; `keep` marca `kept` e soma só os mantidos; resultado `{ expression, groups[].dice[{ sides, value, kept }], modifier, total }` — `server\src\dice.js:8-9, :62-113, :120-156`; `ux\00` :390. Logo `2d20kh1` = vantagem e `2d20kl1` = desvantagem **funcionam hoje**.
- **Os dois d20 ficam gravados no histórico:** o resultado completo (com todos os dados e `kept`) é persistido em `rolls.result_json` na mesma transação do evento `roll` (`{ rollId, expression, result, visibility, dc? }`) — `ux\00` :307, :392; `rolls.route.js:106-138`. O descartado chega ao cliente com `kept:false`.
- **Veredito do CD é do cliente** (comparar `total × dc`); o servidor guarda `dc` — `ux\00` :392.
- **Rolagem privada do GM:** `visibility:'gm'` só mestre (`403` para jogador) — `ux\00` :392; funciona igual com `2d20kh1/kl1`.
- **Ficha:** expressões derivadas são `1d20±N` (`sheet-calc-base.js:45-64`; `ux\00` :368, :375); **não há V/D automática** a partir de condições. As **15 condições** do sistema têm resumos que mencionam V/D (ex.: Envenenado → desvantagem em ataques e testes de habilidade; Invisível; Caído; Contido; Inconsciente etc. — `server\src\rulesets\dnd5e-2024\srd.js:35-111`; `ux\00` :29) mas são **descritivas**.
- **Catálogo SRD:** as condições do `srd-5.2.1.json` descrevem os efeitos (ex.: `poisoned` = Disadvantage em ataques e testes; `unconscious` = ataques contra têm Advantage; `prone`/`restrained`) — **"Advantage" aparece 169× e "Disadvantage" 78×** em descrições de magias/itens/condições. **O capítulo de regras (como rolar 2d20 e o cancelamento) não está no catálogo local.**

### Lacuna de paridade (Fase B)

- Sem **modo** explícito no payload: o cliente compõe `2d20kh1`/`2d20kl1`; não há garantia de que o rótulo "Vantagem/Desvantagem" fique no evento além da expressão (o `kept` permite reconstruir).
- Sem **automático das condições**: condição na ficha/tracker não aplica V/D a nenhuma rolagem.
- Sem **resolução de fontes/cancelamento** no servidor (cliente decide → `1d20`).
- Sem parâmetro de alvo/CA (veredito por CA continua do cliente; [V] :571).

## 3 · Regra 5e 2024 (SRD 5.2.1) — convenção de mesa

> **Não verificável no SRD local** (capítulo de regras fora do `srd-5.2.1.json`); efeitos de condição confirmados no catálogo e no ruleset local.

- **Vantagem:** role **2d20**, use o **maior** (`2d20kh1`).
- **Desvantagem:** role **2d20**, use o **menor** (`2d20kl1`).
- **Vantagem + desvantagem se cancelam:** rola **1d20 normal**, independentemente de quantas fontes de cada.
- **V/D não se acumulam:** várias fontes de vantagem = uma vantagem (idem desvantagem).
- **Dano não tem V/D** (só ataques, testes de habilidade e salvaguardas).
- **Ataque contra caído/inconsciente tem vantagem** (catálogo `unconscious`: "Attack rolls against you have Advantage"; corpo a corpo a 5 pés é crítico) — gatilho típico da ligação com testes de morte (ADR-0007).

## 4 · Fluxo de UX proposto

### 4.1 Companheiro — controle **Normal · Vantagem · Desvantagem** (3 opções ≥ 44 px, 1 toque)

- **Mesa (compositor):** a linha de rolagem continua com 4 elementos; o **chip de dado** é o controle e fala linguagem de mesa: `1d20 ▾` (Normal) · **`Vantagem ▾`** · **`Desvantagem ▾`** (com `2d20kh1`/`2d20kl1` no `aria-label` e no rodapé da folha). Tocar abre a **folha Expressão** (M4), agora com um **segmento de 3 opções `Dado: Normal · Vantagem · Desvantagem`** (cada uma ≥ 44 px) acima dos atalhos: escolher o modo troca a expressão (`1d20` ↔ `2d20kh1` ↔ `2d20kl1`) e **Usar** fecha a folha (mesmo padrão já existente — 1 gesto de escolha + Usar). O chip da Mesa fica mostrando o modo escolhido; **Rolar** continua 1 gesto.
- **Ficha (ataques e perícias):** acima das seções de Ataques e Perícias, um segmento **`Dado: Normal · Vantagem · Desvantagem`** (48 px, sticky dentro do conteúdo enquanto a aba está aberta) vale para as próximas rolagens de **ataque** e **perícia**; o botão de rolar mostra o modo no `aria-label` («Rolar Acerto de Espada longa com vantagem»); no cartão do feed vai a expressão `2d20kh1+5` e o selo **Vantagem**. **Dano** não muda (sem V/D; o segmento diz «só ataques, perícias e salvaguardas»).
- **Estado do segmento:** não persiste entre visitas (volta a Normal) e não é salvo na ficha — é escolha da rolagem.

### 4.2 Cancelamento (V + D = normal) e fontes

- O segmento tem 3 opções; o **cancelamento** aparece como estado explícito quando a ficha carrega **pistas** de V e de D (ex.: condição «Envenenado» → desvantagem; alvo «Inconsciente/Caído» → vantagem): a linha de ajuda mostra **«Da ficha: Envenenado (desvantagem) · Caído (vantagem) → Cancelado: Normal (1d20)»** e o segmento fica em **Normal** com o selo **Cancelado** (preenchido + texto; nunca só cor). O usuário pode **sobrepor** escolhendo Vantagem ou Desvantagem à mão.
- **Condições não aplicam V/D automaticamente** (o servidor não suporta; ver §2): elas só **sugerem** como pista textual. A mesa decide — o mais simples que o servidor suporta.
- `aria-label` do segmento no estado cancelado: «Dado: Normal — cancelado; vantagem e desvantagem se anulam».

### 4.3 Feed — os dois d20, o que contou e o veredito

- Cartão de rolagem (mesmo de hoje) com **expressão `2d20kh1+5`** (ou `2d20kl1+5`), selo **Vantagem** / **Desvantagem** ao lado do selo de veredito (Passou/Falhou · CD N), **dois d20 visíveis**: o que contou em destaque; o descartado **riscado** (`text-decoration: line-through` + rótulo «descartado» em texto/`aria-label`, não só cor) — padrão já usado no P1-5, agora simétrico para D.
- Exemplo V: `2d20kh1+5 → 7 (descartado) + 18 + 5 = 23 · Passou · CD 15`.
- Exemplo D: `2d20kl1+5 → 18 (descartado) + 7 + 5 = 12 · Falhou · CD 15`.
- **Cancelamento no feed:** cartão mostra `1d20+5` com a nota «vantagem + desvantagem se cancelam (1d20 normal)» e o selo neutro; o evento guarda só `1d20` (os dois d20 de cada fonte não existiram de fato — a rolagem é uma só).
- **Privada do GM com V/D:** mesmo cartão com selo **Privada**, só no feed do mestre; o jogador nunca o recebe (servidor filtra `visibility:'gm'`, [V] :392).
- **Crítico/falha crítica:** olham o d20 que contou (o mantido); nat 20/nat 1 do d20 puro acompanham o veredito, não o substituem (já em `ux\03`/P1).
- **Histórico:** os dois d20 ficam gravados no servidor (`result_json` com `kept`); reabrir a Mesa mostra o mesmo cartão com o descartado riscado.

### 4.4 Alvos, acessibilidade e mobile

- Segmento 3× ≥ 44 px de altura, largura total no celular; no desktop, 320 px. Cada opção é `<button>` com `aria-pressed`; `role="group"` com `aria-label="Dado"`.
- Estado nunca só por cor: selecionado = preenchido escuro + texto; descartado = riscado + rótulo «descartado» (leitor de tela lê «(descartado)»).
- Foco visível 2 px; ordem: chip de dado → Rolar → CD → Privada (Mesa); segmento → ataques → perícias (Ficha).
- Toque acidental evitado: no segmento, opções com 48 px de altura e espaçamento de 8.
- Offline: a rolagem continua **enfileirando** (fila de rolagens já existe, [V] :398) com a expressão `2d20kh1/kl1`; o ICE/gesto não muda.

## 5 · Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| **Deixar só o atalho `2d20kh1`** (como era) | Desvantagem não tem atalho; ninguém descobriria `kl1`; o rótulo em linguagem de mesa não existe; cancelamento invisível |
| **Campo `mode` novo no servidor** | Mais limpo, mas amplia o contrato (não existe em `rolls.route.js:12-22`) e quebra a regra «o cliente envia só a expressão» ([V] :392); o que o servidor já suporta (`kh/kl`) reproduz o resultado e grava os dois dados |
| **Aplicar V/D automático das condições** | O servidor não cruza condição com rolagem; geraria divergência entre o que a ficha diz e o que foi rolado; pista textual + controle manual é o mais simples correto |
| **Um 4º estado «Cancelado» no segmento** | Cancelamento não é uma escolha: é o resultado de V + D; mostrá-lo como estado com selo na opção Normal deixa a regra visível sem inventar opção que não existe na regra |

**Escolhida:** controle de 3 opções em linguagem de mesa + `2d20kh1`/`2d20kl1` na expressão + cancelamento como estado visível + os dois d20 no feed e no histórico.

## 6 · Impacto, escopo e decisão para o dono

**(a) Só UX agora?** Sim — desenho (docs, ADR-0008, wireframes M10/M11/F8, P1 e P2).

**(b) Aumento de escopo na Fase B?**
- **Pequeno** se ficar na expressão `kh/kl` (servidor já aceita; só cliente). **Ganha** paridade o rótulo Vantagem/Desvantagem e o cancelamento (cliente).
- **Médio** se o dono quiser `mode` explícito no payload/evento, automação por condição (ficha/tracker) e veredito por CA no servidor — hoje **não existem** ([V] :571).
- Ajustes em critérios, protótipo e paridade: o original já tem «Vantagem/Desvantagem rotulada, descartado riscado legível» como padrão de UI (`docs/combate.md:67, :78`), mas não como campo de modo.

**Perguntas para o dono (com recomendação):**

1. **Controle de 3 opções `Normal · Vantagem · Desvantagem`** no compositor (folha Expressão) e na Ficha (ataques e perícias; dano sem V/D)? — **Recomendo sim**.
2. **Manter V/D como expressão (`2d20kh1`/`2d20kl1`)**, sem campo `mode` novo no servidor? — **Recomendo sim** (paridade com o servidor atual; o resultado e os dois d20 já ficam gravados).
3. **Cancelamento V+D = normal:** mostrar como estado «Cancelado» na opção Normal, com pista das condições da ficha, e deixar o controle manual prevalecer? — **Recomendo sim**.
4. **Condições não aplicam V/D automaticamente** (só sugerem)? — **Recomendo sim agora**; automação fica como item futuro de Fase B, se o dono quiser.
5. **Dois d20 no feed com descartado riscado e rotulado**, também na rolagem privada do GM? — **Recomendo sim**.

## Não verificável

- Texto exato da regra de vantagem/desvantagem e do cancelamento no SRD 5.2.1: **fora do catálogo local** — adotada a regra padrão 5e 2024 como convenção de mesa, com os efeitos de condição confirmados em `srd.js:35-111` e no `srd-5.2.1.json` (`poisoned`, `prone`, `unconscious`).

## Referências de evidência

- `ux\04-wireframes\index.html`: :498, :562-590, :751, :1676, :1678, :1685
- `ux\03-arquitetura-informacao.md`: :502
- `ux\05-design-system\index.html`: :2270
- `ux\00-inventario-funcional.md`: :29, :176, :307, :368, :375, :390, :392, :398, :571
- Original permitido: `server\src\routes\rolls.route.js:12-22, :106-138`; `server\src\dice.js:8-9, :62-113, :120-156`; `server\src\rulesets\dnd5e-2024\srd.js:35-111`; `server\src\sheet-calc-base.js:45-64`; `docs\combate.md:67, :78`; `server\catalog\srd-5.2.1.json` (conditions `poisoned`, `prone`, `unconscious`; "Advantage" 169× / "Disadvantage" 78× em descrições).
