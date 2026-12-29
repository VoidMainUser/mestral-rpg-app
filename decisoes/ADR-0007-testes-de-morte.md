# ADR-0007 — Testes de morte (PV = 0): regra 5e 2024, cobrança no turno do caído e mesma área de PV

- **Status:** **ratificada** — decisão de desenho do card D, ratificada pelo dono no Gate 0 e em implementação na Fase B (ADR-0013).
- **Emenda (ratificação):** Ratificada pelo dono na aprovação do Gate 0 (29/12/2026). Implementação na Fase B: `ADR-0013-testes-de-morte-fase-b.md`.
- **Data:** 2026-12-29
- **Decisores:** frontend-engineer (Fase A / UX), a pedido do dono (dúvida levantada nos wireframes)
- **Contexto de origem:** card D (`t_dbfcf736`); `ux\10-testes-de-morte.md`; `ux\00-inventario-funcional.md`; `ux\03-arquitetura-informacao.md`; `ux\04-wireframes\index.html` (telas C7–C11, F7).
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` (§x / linha); `[D]` = decisão desta reconstrução; `[NV]` = não verificável.

## Contexto

- O dono olhou os wireframes e não encontrou o estado de morte/PV 0 claro. Conferência: `ux\03` citava «estado de morte» (:215) e «testes contra a morte» (:217), a Ficha (F1/F4) tinha **uma frase** de rodapé (linhas 1936, 2046, 2054) e o **Combate (C1–C6) não tinha nada** — nem linha em 0 PV, nem contador, nem disparo do teste.
- O **servidor já tem** o modelo: `hp.deathSaves { successes 0–3, failures 0–3 }` (`sheet-schema.js:132-146`; [V] :350); `deathState` derivado (`sheet-calc-combat.js:102-106`; [V] :374); evento `hp` carrega `deathState` (`sheets.route.js:96-123`; [V] :311); `hp.current = 0` é preservado ([V] :357).
- O **servidor não tem** fluxo: nenhuma rota de teste de morte (rolar + gravar contador é hoje 2 escritas não atômicas), o DTO de combate não expõe `deathState`/`deathSaves` (`combat.js:40-76`), não há estado por combatente, não há cobrança por turno nem «pular turno»; operações de ficha são aplicadas no cliente ([V] :386). O SRD local não contém o capítulo de regras ([NV] regra 5e fora do `srd-5.2.1.json`; só há 5 referências incidentais a "Death Saving" em 4 registros).
- Restrições: 5e 2024 (SRD 5.2.1) em pt-BR, celular 360×800 primeiro, uma ação primária por tela, nenhum beco, estado nunca só por cor, GM é quem avança o turno ([V] :406, :413).

## Decisão

1. **Adotar a regra 5e 2024 de testes de morte como convenção de mesa** (regra padrão, [NV] no SRD local; confirmar com o dono): 0 PV → **caído/inconsciente**; início do seu turno → **d20 puro, CD 10** (10+ sucesso); **3 sucessos = estável**; **3 falhas = morto**; dano com 0 PV = **1 falha** (2 em crítico); dano excedente ≥ PV máximo = **morte imediata**; cura > 0 volta consciente e **zera os contadores**; nat 20 = 1 PV; nat 1 = 2 falhas; dano em estável volta a caído.
2. **Cobrança no turno do caído, pela ordem de iniciativa** — o GM continua sendo quem avança o turno ([V] :406); quando o turno cai num combatente vinculado com PV 0 e `dying`, o **banner de turno** muda para **«Turno de <nome> — Teste de morte»** e a **ação primária** (48 px, polegar) vira **Rolar teste de morte (1d20)**. O teste é **1 gesto**, roda no servidor (`POST /rolls { expression:'1d20', dc:10 }`; [V] :176) e vira cartão **Teste de morte** no feed, **visível a todos**, atualizando o contador 3×3.
3. **Escapatórias e autoridade do GM:** o teste **não é cobrado** se, antes dele, o GM encerrar o combate, curar, marcar **Estável/Morta** ou **pular o turno do caído**. O GM pode sempre **marcar à mão** (✓ sucesso · ✗ falha · Estável · Morta) e **rolar por** o jogador.
4. **Mesma área de PV, sem tela nova:** o estado vive na linha do combatente (Combate) e no bloco de estado da folha de PV (Ficha/Combate/F4); a Ficha em PV 0 **fora de combate** mostra o mesmo bloco com botão explícito, sem cobrança automática.
5. **Vocabulário de mesa adotado:** «Teste de morte», «Caída», «Estável», «Morta» (substitui «testes contra a morte»/«morrendo» na cara do usuário; mantém `dying`/`stable`/`dead` na API).

## Alternativas descartadas

- **Só marcação manual do GM** — não responde «é cobrado na vez do jogador?», tira o gesto do jogador e não usa `deathSaves`/`deathState`; fica como *intervenção* do GM, não como fluxo.
- **Teste automático pelo servidor (sem ação do jogador)** — exige estado por combatente e rota nova, tira o único gesto do turno do caído e contraria a filosofia «rolar em 1 gesto» (ADR-0004).
- **Ignorar a morte e o GM narrar** — descarta campos que já existem no modelo e deixa o estado invisível para quem entra depois.
- **Tela/aba nova «Morte»** — contraria «menos é mais» e a regra de que aba é assento fixo; o PV já mora na Ficha e a ordem no Combate.

## Consequências

- **Fase B (aumento de escopo declarado):** expor `deathSaves`/`deathState` no DTO de combate; rota ou extensão atômica do teste de morte (rolar e gravar contador); evento de feed para o teste/marcação (hoje `events.type` tem 8 tipos — [V] :23, :300-311); ação «pular turno do caído»; marcação manual de estado pelo GM; automação das regras de dano em 0 PV/excedente/cura (hoje cliente + PUT, [V] :386); critérios de aceite, protótipo e paridade — o original **não tem** teste de morte, só registro de sucessos/falhas no editor (`docs/fichas.md:38`).
- **Fase A:** atualizados `ux\10-testes-de-morte.md`, `ux\03` (§3.2, §3.3, §8.3, §8.4) e `ux\04` (telas C7–C11 e F7; índice e contagem 48 → 57).
- **Nada do que já existia é removido:** `hp`, `deathState` e o `PUT /sheet` continuam a fonte de verdade; `deathSaves` segue validado pelo schema.

## Não decidido aqui / não verificável

- Ratificação do dono sobre adotar a regra 5e 2024 e o aumento de escopo (perguntas em `ux\10-testes-de-morte.md` §6).
- Texto exato da regra no SRD 5.2.1: [NV] (catálogo de 14 tipos não traz o capítulo de regras).
