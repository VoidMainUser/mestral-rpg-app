# R5b · Re-review curto do FIX6 — confirmar os REV6 do M1

- **Card:** R5b · Re-review curto do FIX6 (`t_b7a82941`) · **Data:** 2026-12-30 · **HEAD revisado:** `c36a7b8` («docs(ux): ajustes da revisao R5 (M1)», FIX6) — todo `arquivo:linha` é do estado atual de `ux\21-conta-membros\` nesse HEAD. Árvore suja só de terceiros não tocados (`.tmp-p3-pyramid/`, `ux\22-conta-membros-ui\` untracked; M2 em execução ignorado). **Nada foi corrigido** — só este arquivo foi criado. `web\` do original não foi lido.
- **Método:** leitura de `R5-M1-conta-membros.md` (REV6-01…10), `evidencia\pos-fase-b\fix6-r5.md` e conferência linha a linha na spec atual + greps de resíduo/contagem. É re-review de **spec** (sem tela M1 renderizada: cadeia M1 → UI → artefatos → U4/U5).

## Veredito do FIX6

**APROVADO — 9/10 REV6 corrigidos no M1; REV6-07 fica para o X (fora do DESTINO do FIX6, como o R5 já previa). 0 abertos no escopo do M1.** Os dois bloqueadores foram fechados de verdade: o delta do router agora registra as 4 rotas de conta com `conta-excluida` em `publicas`, e o F-04 foi reescrito para bloquear o logout offline/5xx (cookie opaco de 30 dias não expira sozinho). MC-09 virou P0 condicional com saída única (redirect `replace` para `/conta`), MC-57 cobre o `voltar` pelo Google no callback do servidor, arquivada ganhou DM-07+MC-58 e MC-03 foi qualificado. Contagens conferem: `MC-01…MC-58` sequenciais sem lacuna, 34 `**P0.**` + MC-09 `**P0 condicional**` + MC-58 `**P0**` + 22 `**P1.**` = **35 P0 / 23 P1** nominal (`06:15`), mapeando para `AC-253…AC-310`.

## Por REV6

| REV | Status | Evidência (`arquivo:linha` atual) |
|---|---|---|
| **REV6-01** Bloqueador — delta com 4 rotas + `conta-excluida` em `publicas` | **CORRIGIDO** | `01-onde-vive…:66,69-70` («Nenhuma das 4 existe hoje», delta completo, `casarRota` com `seg.length` exato, `publicas` ganha `conta-excluida`, `/conta/excluir` autenticada); `deltas…:10,12,16`; `08-handoff:58`; cobrança em MC-02 (`06:20`: 3 autenticadas + `excluida` pública, nenhuma em `nao-encontrada`). Grep «`publicas` não muda» = 0. |
| **REV6-02** Bloqueador — F-04 logout offline reescrito | **CORRIGIDO** | `02-fluxos:42` («NÃO sai localmente», cookie 30 d `ADR-0011:11,19`, sessão «ressuscitaria», alerta + [Tentar de novo], nada limpo, vale após [Sair mesmo assim]); `03-copy:36`; `01:84` (API #7); `deltas:28,65`; `05:36` (anti-padrão); MC-10/MC-11 (`06:31-32`) com Network Offline/`500` cobrando `/auth/me` 200 e fila preservada. Grep «ainda/sempre sai localmente» = 0. |
| **REV6-03** Atrito — MC-09 P0 condicional | **CORRIGIDO** | `06:5` (semântica), `06:15` (resumo), `06:30` MC-09 termina em `**P0 condicional**` (DM-03=não → P0; sim → MC-15…19 sobem) e fixa redirect `replace` `/conta`, nunca 404 pública; `deltas:17,75`; `01:70`. Grep `404/redirect` = 0. |
| **REV6-04** Atrito — MC `voltar` Google | **CORRIGIDO** | Novo **MC-57 P0** (`06:99`): Google em `/conta` e `/convite/<token>`, sanitização também no callback do servidor (AX-20/AX-32), `state` forjado/`//`/auth/`/`/`>512` → `/campanhas`, MED-VOLTA nos dois caminhos; MC-40 aponta para MC-57 (`06:73`); `02:108` (F-11); `01:91`; `deltas:40,49`; `08:46,67,81`. |
| **REV6-05** Atrito — arquivada | **CORRIGIDO** | Nova **DM-07** (`07:14`, recomendação (a) mesma regra + selo; default (a) em `07:36`); regra em F-10 (`02:97`, vale F-06/F-07/F-08), copy condicional (`03:92`), **MC-58 P0** cobrindo os dois ramos (`06:100`); `01:132`; `deltas:79`. Grep «arquivad» em `06` = MC-58 (+ citações). |
| **REV6-06** Atrito — MC-03 qualificado | **CORRIGIDO** | `06:21`: «**na abertura** (antes de qualquer confirmação) só há **um** destrutivo… a confirmação inline de [Sair] com fila (MC-11) é o **segundo** destrutivo permitido, nunca primário e nunca foco inicial»; MC-11 remete de volta (`06:32`). Contradição resolvida. |
| **REV6-07** Polimento — `ux\02`/`ux\03` contradizem + SOURCES | **fica para o X** | Fora do DESTINO do FIX6 e já previsto no R5: `ux\02:811-812` e `ux\03:359,434,450` seguem negando sair/transferir (reconferidos no HEAD). A metade dentro do M1 foi feita: `deltas:86-95` e `03-dossiers\01-fontes-lidas:66-73` ganharam SOURCES (todos os 14 `.md` de `ux\21` têm bloco SOURCES). O X (filho `t_da12cb56`, que depende deste card) deve emendar `ux\02`/`ux\03` e incorporar `AC-253…310`. |
| **REV6-08** Polimento — sufixo de título único | **CORRIGIDO** (no M1) | Contrato único « · Mestral RPG» (`01:30-37,133`; `03:24,51,71,99,113`; MC-01 `06:19`; `deltas:14,47`; `08:48,59`). Grep `· Mestral»` em `ux\21` só nas frases que negam esse literal. Resíduo fora do M1 fica para o X: `ux\13`/`ux\15`/`ux\19` ainda usam «· Mestral» (17 linhas listadas em `fix6-r5.md:37`). |
| **REV6-09** Polimento — copy remover/sair sem gênero, 1/2/3+ | **CORRIGIDO** | Sucesso sem pronome (`03:84`); confirmação com variantes contadas 1/2/3+ «e mais {k}» (`03:80`, `k`=total−2); bloco do jogador idem (`03:103`); F-06/F-10/§5 (`02:53,56,90,166`); MC-21/22/32 com 3 personagens (`06:48-49,62`); `deltas:64`. «O personagem dele fica» só sobrevive nas linhas «sai da tela»/citações do código antigo (`03:93,135`). |
| **REV6-10** Polimento — Tab no painel de transferir | **CORRIGIDO** | `04:317` e `04:354`: foco inicial [Cancelar]; `Tab` → [Transferir mestre]; `Shift+Tab` → checkbox; do checkbox `Tab` → [Cancelar]; `Esc` devolve o foco. Cobrado em MC-24 (`06:51`, «sequência de foco testável»). |

## O que não foi verificado

- **Implementação/UI/artefatos do M1:** não existem ainda (cadeia M1 → UI → artefatos → U4/U5); nada de CM-01…CM-05 medido em Chromium — dobras/contraste/alvos são `[NV]` da spec e pertencem ao UI/U5. Este re-review é de contrato/copy/critérios.
- **SR real, Safari/Firefox, zoom 200%, validadores de OG, WS 4401 real e callback Google real** — não executados (MC-57 descreve o harness do U6).
- **M2** e os untracked de terceiros — ignorados por instrução do card; HEAD `c36a7b8` é o FIX6.

SOURCES (NAVEGAÇÃO — RE-REVIEW)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R5-M1-conta-membros.md
 -> REV6-01…10 originais com evidência e correção mínima
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix6-r5.md
 -> Mapa REV6 → correção do FIX6 alegado (conferido aqui linha a linha)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> MC-01…MC-58 atuais (contagens, MC-09 condicional, MC-57/MC-58)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\deltas-para-U4-U5-U6.md
 -> Delta do router (4 rotas + `publicas`), logout e callback Google para U4/U5/U6
