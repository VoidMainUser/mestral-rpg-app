# Evidência — FIX3 · Residual do R0b (REV-02 em AC-137(e), `ux\08:253`)

**Card:** FIX3 (`t_a55510c6`, depende do FIX1 `t_d5888205`) · **Data:** 2026-12-30
**Revisão de origem:** R0b `ux\23-revisoes\R0b-fix0.md` (commit `a99e80f`), achado **REV-02 residual** (AC-137(e) ainda prescrevia «[Copiar mensagem para o mestre] disponível no 409» + «Esperado: (a)–(e) como descrito»).
**HEAD revalidado:** `5a3e64b` (pós-FIX0 `d96f7c7` + FIX1 `5192e5b`).
**Escopo:** revalidação do AC-137 (`ux\08-criterios-aceite.md:253`) no HEAD + esta evidência. **`ux\08` não precisou de edição** (o FIX1 já removeu o passo (e) em `5192e5b`); **`app\` não foi tocado**; `web\` do original nunca lido; sem `kanban_create`.

## 1 · Resultado: **JÁ RESOLVIDO pelo FIX1** — nada duplicado

| REV | Sev. | Status no HEAD `5a3e64b` | Evidência (`arquivo:linha`) |
|---|---|---|---|
| **REV-02 residual (AC-137(e))** | Bloqueador | **JÁ RESOLVIDO (FIX1, `5192e5b`)** | `ux\08-criterios-aceite.md:253` — corpo executável agora tem **só (a)–(d)** e «**Esperado: (a)–(d) como descrito**»; o passo «(e) [Copiar mensagem para o mestre] disponível no 409» **não existe mais**; a Nota G3 da linha registra que o antigo passo (e) foi removido do critério (saída = [Entrar] + «Seu convite continua valendo…», IV-19; FIX1/REV2-02) e remete a IV-18/AC-196, IV-21/AC-199, IV-22/AC-200 e IV-23/AC-201. |

**`git diff a99e80f..5192e5b -- ux/08-criterios-aceite.md` (linha do AC-137):** a única mudança na linha 253 foi a do FIX1:

- **antes (`a99e80f`):** `…(d) 409 email_taken → … Mesa **com o mesmo convite**; (e) [Copiar mensagem para o mestre] disponível no 409. Esperado: (a)–(e) como descrito; … *Nota G3 (…): o passo (e) **sai** (…)*`
- **agora (`5a3e64b`):** `…(d) 409 email_taken → … Mesa **com o mesmo convite**. Esperado: (a)–(d) como descrito; … *Nota G3 (…): o antigo passo (e) «Copiar mensagem para o mestre» foi **removido** do critério (a saída é [Entrar] + «Seu convite continua valendo…», IV-19; FIX1/REV2-02); somam-se …*`

Conferência textual no HEAD:

| Verificação | Comando | Resultado |
|---|---|---|
| Prescrição de (e) no corpo de AC-137 | leitura de `ux\08:253` | **0** passo (e); «Esperado: (a)–(d) como descrito» (1×) |
| «Copiar mensagem para o mestre» em `ux\08` | `grep -c` | **4** — todas **negativas/históricas**: `:194` (AC-056 «sem «Copiar mensagem para o mestre»»), `:253` (nota: «o antigo passo (e) … foi removido»), `:366` (AC-197 «**sem** «Copiar mensagem para o mestre»»), `:618` (P-73 «sem «Copiar mensagem para o mestre»») |
| «(a)–(e)» em `ux\08` | `grep -n "(a)–(e)"` | **1** — só em **AC-125** (`:232`, cenários do Google: (a)…(e) conta só-Google), **não** é o AC-137 |
| Roteiro que referencia AC-137 | `ux\08:613` (P-68) e `ux\08:618` (P-73) | P-68 cita AC-137 **sem** prescrever o fluxo abolido (só `?voltar` e aceite com Google); P-73 diz «sem «Copiar mensagem para o mestre»» (negativa) |
| Protótipo/wireframes/mockups: ação «copiar mensagem» viva | `grep -rn "Copiar mensagem" ux\04 ux\05 ux\06 ux\07` | só negativas («sem «Copiar mensagem para o mestre»», «saiu»), já apuradas no R0b/REV-05 e no FIX1 — nada vivo |

## 2 · Coerência com AC-179…212 / Nota G3 e com o G1/G2

- **Remissões da Nota G3 de AC-137 conferem (existem e dizem o mesmo):** IV-18/AC-196 (e-mail mascarado, `ux\08:365`), IV-19/AC-197 (aceite AV-09 e 409 com texto novo, `:366`), IV-21/AC-199 (mesmo e-mail, 1 toque, `:368`), IV-22/AC-200 (outro e-mail, `:369`), IV-23/AC-201 (já membro, `:370`).
- **§2.1.3 «Emendas» (`ux\08:332`):** «AC-137 mantido e ampliado (e-mail mascarado + fluxo logado de IV-21/22/23)» — igual à Nota G3 do AC-137.
- **G1** (`ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md:40`, IV-19 = AC-197): «…**sem** «Copiar mensagem para o mestre»»; `03-copy-pt-br-e-email.md:102` registra «Removido: … Copiar mensagem para o mestre … o 409 tem saída direta ([Entrar] → volta → [Entrar nesta mesa])».
- **G2** (`ux\18-invite-email-ui\02-analysis\03-telas-e-estados.md:69`): `409` = alerta `role=alert` «Este e-mail já tem conta no Mestral» + «Seu convite continua valendo…» + `[Entrar]` (48) → `/entrar?voltar=…` + `Voltar à prévia do convite` — sem cópia de mensagem. **Coerente.**
- **Não tocado (decisão do dono):** REV-12(b) — hierarquia de IV-05(b) com 3 versões (`ux\08:369` AC-200, `ux\05`, `ux\06`, `ux\07`) segue como está; nada mexido nesses pontos.

## 3 · Observação fora do DESTINO (não tocada)

`ux\13-auth-ux\02-analysis\*` (análise do auth v2, anterior ao G3) ainda descreve o `409` com «[Copiar mensagem para o mestre] (último recurso, mantido)»: `01-mapa-telas-rotas-e-cortes.md:84`, `02-fluxos-e-estados.md:108,154`, `03-copy-pt-br.md:169` e `07-criterios-aceite-ax.md:59` (**AX-31**, que o AC-137 cita entre parênteses: «(e) [Copiar mensagem para o mestre] continua disponível no `409`»). É a mesma classe de resíduo, mas **fora do DESTINO deste card** (`ux\08` + evidência) e não apontado pelo R0b — **não foi editado**. Fica registrado para o dono/orquestrador decidir um card de alinhamento de `ux\13` ao G3 (o card proíbe `kanban_create`). O critério normativo `ux\08` já não prescreve o fluxo abolido.

## 4 · Publicação e Pages

- **Commit do card:** `d4d1bc9` — `docs(evidencia): registra FIX3 e revalida AC-137(e) no HEAD` — em `origin/main` (ff: `ed14849..d4d1bc9`, sobre a revisão R1b `ed14849`).
- **Pages do `d4d1bc9`:** `pages build and deployment` = **success** (`status: built`, 2026-12-31T00:00:18Z). URLs **200**: `/`, `/ux/04-wireframes/`, `/ux/05-design-system/`, `/ux/06-mockups/`, `/ux/07-prototipo/`, `/ux/08-criterios-aceite.md` e `/evidencia/pos-fase-b/fix3-r0b.md`. O `/ux/08-criterios-aceite.md` servido é **idêntico ao HEAD** (`diff` local × Pages = 0 linhas) e traz «Esperado: (a)–(d) como descrito» (1×) — sem passo (e). **`pages_ok = true`.**
- **Antes do push:** `GET /ux/08-criterios-aceite.md` já respondia 200 (170.547 bytes) com conteúdo idêntico ao HEAD em `5a3e64b`.

## 5 · Fechamento

- Commit deste card: `d4d1bc9` (só a evidência). O FIX1 resolveu o AC-137(e) em `5192e5b`; sem diff em `ux\08`, não se usou `docs(ux)` para arquivo que não mudou — a mensagem prescrita no card valeria só se houvesse edição em `ux\08`.
- `corrigidos = 0`, `ja_ok = 1`, `pages_ok = true`, árvore limpa (só untracked de terceiros: `.tmp-p3-pyramid/`, `ux\20-landing-ui/`).

## SOURCES

- `ux\23-revisoes\R0b-fix0.md` (`a99e80f`) §1 linha REV-02/REV-05 e §3 item 1 → pedido de correção do AC-137
- `ux\08-criterios-aceite.md:194,253,332,365-370,613,618` → AC-056/137/emendas G3/AC-196/197/199-201/P-68/P-73 no HEAD
- `git diff a99e80f..5192e5b -- ux/08-criterios-aceite.md` → o FIX1 já removeu o passo (e)
- `ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md:39-44` e `03-copy-pt-br-e-email.md:102` → G1 (IV-18…23, «Removido»)
- `ux\18-invite-email-ui\02-analysis\03-telas-e-estados.md:69` → G2 (409)
- `https://voidmainuser.github.io/mestral-rpg-app/ux/08-criterios-aceite.md` → Pages 200, conteúdo idêntico ao HEAD
- `ux\13-auth-ux\02-analysis\*` → observação (§3, não tocado)
