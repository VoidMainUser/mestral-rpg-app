# ADR-0014 — Vantagem/desvantagem na Fase B via expressão (`2d20kh1`/`2d20kl1`), sem campo `mode` no servidor

- **Status:** **adotada** — decisão do arquiteto na abertura da Fase B, **ratificando o ADR-0008** (recomendação do Gate 0 aprovada pelo dono em 29/12/2026).
- **Data:** 2026-12-29
- **Decisores:** technical-architect (card B1); ratificação do dono no Gate 0 (`gate-0\relatorio.md` §3 item 3)
- **Contexto de origem:** card B1; `decisoes\ADR-0008-vantagem-desvantagem.md`; `ux\11-vantagem-desvantagem.md`; `ux\08-criterios-aceite.md` AC-076; protótipo `ux\07` (segmento `Dado: Normal · Vantagem · Desvantagem`, dois d20 no feed com «descartado» riscado).
- **Evidência:** `[V]` = lido no original; `[D]` = decisão desta arquitetura.

## Contexto

- O ADR-0008 definiu o controle simétrico de 3 opções (`Normal · Vantagem · Desvantagem`) no compositor (folha Expressão) e nas rolagens da Ficha (ataques e perícias; dano sem V/D), com `2d20kh1`/`2d20kl1`, cancelamento V+D = `1d20` normal e os dois d20 no feed/histórico.
- O servidor do original tem a **gramática** `N?dS(kh|klN)?` (`dice.js:8-9`, `:62-113`, `:120-156`): `2d20kh1` = vantagem, `2d20kl1` = desvantagem, `kept` marca o(s) mantido(s), o resultado guarda **todos** os dados no `result_json` e no evento (`{}` com `groups[].dice[{ sides, value, kept }]`), e o `POST /rolls` valida corpo **estrito** sem campo de modo (`rolls.route.js:12-22`).
- O Gate 0 recomendou manter V/D como expressão, **sem campo `mode`**, e o dono ratificou (`gate-0\relatorio.md` §3 item 3). O ADR-0008 também descartou V/D automático por condição (só pista textual) e o cancelamento como 4º estado.

## Decisão

1. **Sem campo novo no contrato:** `POST /api/campaigns/:campaignId/rolls` permanece `{ expression, dc?, visibility?, requestId? }` estrito (`rolls.route.js:12-22`). Vantagem = `expression: '2d20kh1'`; desvantagem = `'2d20kl1'`; normal = `'1d20'` (ou a expressão da ficha com esse dado base).
2. **Cliente compõe a expressão:** o segmento de 3 opções troca o dado base (`1d20` ↔ `2d20kh1` ↔ `2d20kl1`) mantendo o modificador da ficha (ex.: `2d20kh1+5`, `2d20kl1+5`); **dano não tem V/D**; o estado não persiste na ficha nem entre visitas; cancelamento V+D = `1d20` com a nota textual «vantagem + desvantagem se cancelam».
3. **Rótulo derivado do resultado (não há campo de modo no evento):** o cliente lê `groups[0].keep` e `keepCount` do `result` (`dice.js:132-167`): `kh` → selo **Vantagem**; `kl` → **Desvantagem**; `1d20` → neutro. O dado descartado (`kept:false`) é riscado e rotulado «descartado» (texto, não só cor); o que contou é o `kept:true`. Vale igual para rolagem `visibility:'gm'` (só o mestre vê).
4. **Histórico/WS sem mudança:** o evento `roll` já carrega `result` completo (`rolls.route.js:96-138`), então reabrir a Mesa/retomar pelo feed reproduz os dois d20 e o descartado; nada a migrar.
5. **Condições não aplicam V/D automaticamente** (o servidor não cruza condição × rolagem): ficam como **pista textual** na Ficha (ex.: Envenenado → desvantagem; alvo Caído/Inconsciente → vantagem) e o controle manual prevalece.
6. **Sem veredito por CA no servidor** e sem automação por condição — registrados como lacuna futura (não requisito desta decisão).
7. **Fila offline:** a expressão `2d20kh1/kl1` enfileira como qualquer rolagem (mesmo `requestId`); o ICE/gesto não muda.
8. **Testes:** payload com `mode`/`advantage`/`disadvantage` → `400 invalid_input` (corpo estrito); `2d20kh1`/`2d20kl1` produzem `groups[0].keep` correto e dois dados; cliente renderiza selo e descartado a partir de `kept`.

## Alternativas descartadas

- **Campo `mode: 'normal'|'advantage'|'disadvantage'` no payload e no evento** — amplia o contrato, exigiria migração/versão de payload e não acrescenta resultado: `kh/kl` já reproduz a regra e grava os dois dados (`ADR-0008` também o descartou).
- **Só o atalho `2d20kh1` (como estava antes do card D)** — desvantagem sem atalho nem rótulo, cancelamento invisível.
- **V/D automático pelas condições** — o servidor não cruza condição × rolagem; geraria divergência entre o que a ficha diz e o que foi rolado.
- **4º estado «Cancelado» no segmento** — cancelamento não é escolha; é resultado de V + D.
- **Campo de CA/alvo no evento para veredito no servidor** — fora do escopo; veredito por CD e por CA continua no cliente.
- **Rótulo livre (`label`) viajando no evento** — item adiado no Gate 0 (fora da Fase B).

## Consequências

- **Positivas:** zero mudança de servidor/migração; paridade com o aprovado (selo, descartado, cancelamento); histórico fiel por `kept`; funciona offline (mesma fila).
- **Negativas / custos:** o cliente precisa derivar o selo de `keep`/`kept` (pequeno); «Vantagem» não existe como dado de domínio no servidor (relatórios/export não a conhecem como campo — só a expressão); automação por condição continua ausente.
- **Impacto:** B3 implementa o segmento e a renderização; B2 não muda `rolls.route.js`; testes de contrato garantem a rejeição de `mode`.
- **Riscos:** cliente exibindo selo errado se ignorar `keep` — coberto por teste de componente (C) e e2e AC-076.

## Não decidido aqui / não verificado

- Texto do capítulo de regras do SRD 5.2.1 sobre V/D e cancelamento — **fora do catálogo local** (convenção de mesa ratificada; efeitos de condição confirmados em `srd.js:35-111` e no snapshot: `poisoned`, `prone`, `unconscious`).
- `mode` explícito e automação por condição — lacuna de paridade registrada, sem card.
- Rótulo da rolagem viajando para todos — adiado no Gate 0.

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0008-vantagem-desvantagem.md` (emendado com a ratificação) · `ux\11-vantagem-desvantagem.md`.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\dice.js:8-9`, `:62-113`, `:120-156`, `:132-167` · `routes\rolls.route.js:12-22`, `:96-138`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` §2.8 e §4.4 · `paridade-escopo.md` linha 7.
