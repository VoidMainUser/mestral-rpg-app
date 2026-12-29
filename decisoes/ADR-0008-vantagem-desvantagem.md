# ADR-0008 — Vantagem e desvantagem: controle simétrico (Normal · Vantagem · Desvantagem), cancelamento visível e os dois d20 no feed

- **Status:** **ratificada** — decisão de desenho do card D, ratificada pelo dono no Gate 0; implementação na Fase B (a maior parte já é suportada pela expressão `kh/kl` do servidor).
- **Emenda (ratificação):** Ratificada pelo dono na aprovação do Gate 0 (29/12/2026). Implementação na Fase B: `ADR-0014-vantagem-desvantagem-expressao.md`.
- **Data:** 2026-12-29
- **Decisores:** frontend-engineer (Fase A / UX), a pedido do dono (extensão do card D)
- **Contexto de origem:** card D (`t_dbfcf736`), comentário do orchestrator de 2026-12-29 (extensão «vantagem e desvantagem»); `ux\11-vantagem-desvantagem.md`; `ux\04-wireframes\index.html` (M4 atualizada, M10, M11, F8, P1, P2).
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md`; `[D]` = decisão desta reconstrução; `[NV]` = não verificável.

## Contexto

- O dono notou que os wireframes definiam **vantagem** mas não **desvantagem**. Conferência: `ux\04` só tinha vantagem como atalho de expressão `2d20kh1` (M4 linhas 1676/1678/1685; P1-5 linha 498) e **declarava «modo vantagem» como corte** (P7 linha 751); `ux\03` :502 citava `2d20kh1` = vantagem e a gramática `kh/kl`; `ux\05` :2270 tinha só o exemplo «Vantagem (kh1) + crítico». **«Desvantagem» estava ausente** de `ux\03`, `ux\04` e `ux\05`.
- **Servidor:** o payload de rolagem é estrito `{ expression, dc?, visibility?, requestId? }` — **sem campo de modo** (`rolls.route.js:12-22`; [V] :176). Mas a gramática de dados aceita `kh`/`kl` (`dice.js:8-9, :62-113, :120-156`; [V] :390): `2d20kh1` = vantagem, `2d20kl1` = desvantagem. O resultado guarda **os dois dados com `kept`** em `rolls.result_json` e no payload do evento ([V] :307, :392). O veredito do CD é do cliente ([V] :392). Ficha: expressões derivadas `1d20±N`, sem V/D automática ([V] :368, :375); condições (15) são descritivas ([V] :29).
- **Ligação com o card D:** ataque contra caído/inconsciente tem vantagem (catálogo `unconscious`); condição «Envenenado» dá desvantagem em ataques (catálogo `poisoned`/`srd.js:35-111`).

## Decisão

1. **Um controle simétrico de 3 opções — `Normal · Vantagem · Desvantagem`** — em linguagem de mesa, alvos ≥ 44 px, no mesmo lugar do chip de dado do compositor da Mesa (folha Expressão M4, atualizada) e nas rolagens da Ficha (ataques e perícias; **dano sem V/D**). A escolha vira expressão: `1d20` / `2d20kh1` / `2d20kl1`; **Rolar continua 1 gesto**.
2. **Sem campo `mode` novo no servidor agora:** V/D viajam como `2d20kh1`/`2d20kl1` na expressão (o que o servidor já aceita e grava). O chip/segmento mostra o rótulo em linguagem de mesa e o `aria-label` informa o modo e a expressão.
3. **Cancelamento visível:** vantagem + desvantagem **se cancelam** (1d20 normal), independentemente do número de fontes; V/D não se acumulam. O estado aparece como **«Cancelado — Normal (1d20)»** (selo textual, não só cor) quando a ficha carrega pistas de V e de D; a escolha manual prevalece.
4. **Condições não aplicam V/D automaticamente:** são **pista textual** («Da ficha: Envenenado → desvantagem em ataques»); o controle é manual (o mais simples que o servidor suporta hoje).
5. **Feed com os dois d20:** cartão mostra os dois d20, o **descartado riscado e rotulado «descartado»** (não só cor), qual contou, total e veredito do CD; selo **Vantagem/Desvantagem**; vale igual na **rolagem privada do GM** (`visibility:'gm'`), que só o mestre vê. **Os dois d20 ficam gravados no histórico do servidor** (`result_json` com `kept`).
6. **Cancelamento no feed** aparece como rolagem `1d20` com a nota «vantagem + desvantagem se cancelam (1d20 normal)» — o evento não inventa dados que não existiram.

## Alternativas descartadas

- **Manter só o atalho `2d20kh1`** — desvantagem sem atalho nem rótulo, cancelamento invisível.
- **Novo campo `mode` no contrato de rolagem** — quebra «o cliente envia só a expressão» ([V] :392), exige migração/versão do payload e é desnecessário para o resultado (os dados e `kept` já estão gravados).
- **V/D automático pelas condições** — servidor não cruza condição × rolagem; divergiria do que foi rolado.
- **4º estado «Cancelado» no segmento** — cancelamento não é escolha; é o resultado de V + D.

## Consequências

- **Fase A:** `ux\11-vantagem-desvantagem.md`; `ux\04` M4 (segmento Dado + nota de cancelamento), M10 (folha Expressão com o segmento e feed), M11 (Mesa com desvantagem e cartões V/D/cancelamento), F8 (Ficha com o segmento nas rolagens), P1 (itens 5b desvantagem, 5c cancelamento, 10 teste de morte), P2 (chips do compositor), P7 (remove o corte «modo vantagem»); `ux\03` (§3.1 compositor, §3.2 ficha, §8.2 mesa).
- **Fase B (paridade):** o cliente compõe `2d20kh1/kl1`; rótulo Vantagem/Desvantagem derivado de `keep`/`keepCount`; pistas de condição (opcional); eventual `mode` explícito e automação por condição ficam registrados como **lacuna de paridade**, não como requisito desta decisão.
- **Sem regressão:** rolagens sem V/D continuam `1d20`; a fila offline ([V] :398) e o CD opcional seguem iguais.

## Não decidido aqui / não verificável

- Ratificação do dono (perguntas em `ux\11-vantagem-desvantagem.md` §6).
- Texto do capítulo de regras do SRD 5.2.1 sobre V/D e cancelamento: **[NV]** — fora do catálogo local (14 tipos); efeitos de condição confirmados em `srd.js:35-111` e `srd-5.2.1.json`.
