# 01 · Resumo UI — Excluir a própria conta sobre «Vela e tinta»

- **Card:** E2 · **Data:** 2026-12-30 · **Escopo:** UI das 3 telas do E1 (`/conta`, `/conta/excluir`, `/conta/excluida`) + 2 deltas, com estados, 2 temas, 360×800 e 1280×720, AA medido. Nada de código de produção; `ux\04…08` intocados.
- **Base (somente leitura):** `ux\15-auth-account-delete\` (E1), `ux\14-auth-ui\` (U2 — C24…C32 + `auth-ui.css`), `ux\05-design-system\` («Vela e tinta», C1–C32, 110 tokens).

## Veredito

A exclusão da própria conta ganhou UI própria, isolada e offline em `ux\16-auth-account-delete-ui\`: **9 componentes novos (C33–C41)**, **1 token novo** (`--largura-conta-cartao: 600px`), **58 quadros 1:1** (29 × 360×800 + 29 × 1280×720, cada um nos 2 temas), **17 estados de SC-02**, 2 deltas e 4 amostras standalone. Medido em Chromium headless: **0 falhas de contraste** (texto mínimo **5,93:1** no escuro e **5,11:1** no claro), **0 alvos < 44 px** (441 controles por tema, menor lado 44), **0 ações < 48 px**, **0 rolagem horizontal** (inclusive com mesa de 120 chars, membro de 80, e-mail de 120 e personagem de 120).

## As 6 decisões de UI que definem o pacote

1. **Moldura = a do login (C24) com cartão de 600 px.** Reusa `.ms-auth` (marca no cabeçalho no 360; no topo do cartão em ≥ 720), `container-type: inline-size` e o cartão S1. Só muda a medida (`--largura-conta-cartao`) e entra um ritmo de seções (`h2` em serifa + linha). **Mesmo DOM nos dois viewports.**
2. **Zona de perigo é seção, não cartão.** Em `/conta`, depois de identidade → [Trocar senha] → [← Minhas campanhas], um divisor `--cor-linha-forte`, `h2` com ícone decorativo, o texto com «**Não tem volta.**» e o botão `.ms-btn--destrutivo--48--bloco` (nunca primário, nunca o primeiro controle).
3. **Aviso = página longa; confirmação no fim.** SC-02 segue a ordem do E1 §2: intro → «O que é apagado» (6 itens) → «Suas mesas» (1 cartão por vínculo, `<select>` só quando mestre com outros) → «O que não é apagado» → «Quer guardar uma cópia antes?» → «Confirmar a exclusão». No 360 o botão destrutivo fica a **2 447 px** do topo (fora da dobra, por desenho).
4. **Confirmação em duas travas com a razão em texto.** `Senha atual` (C26, com [Mostrar]) ou `E-mail da conta` (só-Google) + `Digite EXCLUIR`; botão `disabled` + linha `role=status` «Falta: …» (vazia quando nada falta). [Cancelar] **antes** do destrutivo no DOM; no 360 empilham, em ≥ 720 lado a lado.
5. **Diálogo destrutivo entregue como componente (C39), fora do fluxo.** O card E2 pede diálogo; o E1 (04 §2.4) e o **ED-26 (P0)** fixam página e proíbem `[role=dialog]`/`[aria-modal]` no fluxo da conta. Entrega dupla: **página SC-02 canônica** + **C39** (C15 estendido, foco inicial em [Cancelar], Esc fecha, foco preso, `aria-live`, ≥ 44) pronto para uso fora do fluxo ou se o dono rever o ED-26. Detalhe em `02-analysis\06-divergencias-e-decisoes.md`.
6. **Tela final = SC-03 pública e curta.** Selo de sucesso (44 px, decorativo) + corpo + eco do e-mail em banner de status (C29 compacto) + faixa da última conta + **[Entrar]** (48, primário) + «Quero criar outra conta» (44). Cabe em 720 px nos dois viewports; em 360 o [Entrar] fica em **382 px**.

## O que muda para E3 e U6

- **E3 (artefatos + `ux\08` + `ux\03`):** copiar `css\account-delete-ui.css` (ou só `css\extensoes-ds.css` sobre o `auth-ui.css`), as classes `.ms-conta*`, `.ms-perigo*`, `.ms-conseq*`, `.ms-mesa*`, `.ms-falta`, `.ms-confirmar*`, `.ms-fim*`, `.ms-cartao-conta*`; quadros: SC-01 (6 estados), SC-02 (17), SC-03 (3), 2 deltas; protótipo `#/conta`, `#/conta/excluir`, `#/conta/excluida` (pública); ACs dos 36 ED seguem valendo — **o diálogo C39 não entra no fluxo**.
- **U6 (e2e):** seletores e atributos em `02-analysis\05-handoff-e3-u6.md`; **atenção à ordem de foco real** de SC-02 (o link [Política de Privacidade] fica no bloco 3, antes dos campos — diverge da lista do ED-06).

## Números medidos (Chromium headless, 58 quadros × 2 temas)

| Medida | Escuro | Claro | Limite |
|---|---|---|---|
| Menor razão de texto (2 000 nós dos quadros + 188 das molduras de componente) | **5,93:1** | **5,11:1** | ≥ 4,5:1 |
| Falhas de texto | **0** | **0** | 0 |
| Menor par de token (texto) | 4,92:1 (hover do destrutivo) | 4,92:1 | ≥ 4,5:1 |
| Menor par de token (UI) | 3,83:1 (borda do campo) | 4,65:1 | ≥ 3:1 |
| Controles medidos | 441 | 441 | — |
| Menor lado de alvo | **44 px** | **44 px** | ≥ 44 |
| Ações (48) < 48 | **0** | **0** | 0 |
| Quadros com rolagem horizontal | **0** | **0** | 0 |

Saída bruta: `03-dossiers\prints\medicoes.json`; leitura comentada: `02-analysis\04-contraste-alvos-medicoes.md`.

## Aberturas e limites

- **Não verificado:** leitor de tela real (NVDA/VoiceOver), Safari/iOS (safe-area, `visualViewport`, teclado virtual), Firefox (`dialog::backdrop`), zoom 200%, alto contraste do Windows, tempos de resposta, entregabilidade do e-mail (E1 §6).
- **Depende do dono:** DE-01…DE-06 do E1 (a UI assume as recomendações: imediato, conteúdo do mestre fica, só-Google por e-mail + EXCLUIR, só export existente, última conta permitida).
- **Texto legal:** os links [Política de Privacidade] e [Termos de Serviço] apontam para as rotas existentes; a revisão do texto é do E3/U4.

SOURCES (NAVEGAÇÃO — CAMADA 2)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\01-componentes-novos.md` → C33–C41 (anatomia, tokens, aria, teclado)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\02-tokens-novos.md` → 1 token novo + reuso
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\03-telas-e-estados.md` → SC-01…SC-03, deltas, matriz de estados, dobra, foco
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\04-contraste-alvos-medicoes.md` → AA, alvos, overflow, foco
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\05-handoff-e3-u6.md` → o que E3 e U6 copiam
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\06-divergencias-e-decisoes.md` → diálogo × página, ordem de foco, ajustes sobre o DS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\00-index.md` → E1 (fonte da verdade de fluxo, copy e critérios)
