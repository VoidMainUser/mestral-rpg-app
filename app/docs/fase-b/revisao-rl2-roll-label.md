# RL4 · Re-review curto do FIX-RL (A+B) — confirmação dos REV22-01…04

- **Card:** RL4 (`t_847c5e3f`; DESTINO `app\docs\fase-b\revisao-rl2-roll-label.md`) · **Data:** 2027-01-01.
- **Revisão de origem:** `revisao-rl-roll-label.md` (RL3, `t_4536e5d2`, commit `7691e94`) — **0 B · 1 A · 3 P**, achados `REV22-01` (:22-29), `REV22-02` (:31-35), `REV22-03` (:37-40), `REV22-04` (:42-45).
- **Objeto (2 commits, ambos locais, sem push):** `5f5a643` (FIX-RL-A — servidor/docs: REV22-01, REV22-02, REV22-03 lado servidor) e `504430f` (FIX-RL-B — web: REV22-03 lado cliente, REV22-04).
- **HEAD revisado:** `8930a4e77380beed4b670672f9f60bf91a0836e1` — «docs(a11y): auditoria automatizada A11Y1» (só `evidencia\pos-fase-b\a11y-auditoria.md`). O código/telas/docs do RL são **idênticos** a `6d65e55` (`git diff 6d65e55..8930a4e` nos 7 arquivos do recorte = **vazio**) e `git diff 5f5a643..8930a4e -- app\docs\fase-b\contrato-api.md` = **vazio** (o `00c3f41`/`6d65e55` que passou pelo índice compartilhado foi revertido corretamente). `504430f` é ancestral do HEAD (`git merge-base --is-ancestor` ok, os dois).
- **Método:** leitura de `revisao-rl-roll-label.md`, `evidencia\pos-fase-b\fixrl-a.md`, `fixrl-b.md`; `git show --stat` dos 2 commits; leitura do estado atual dos arquivos citados; **probe `node`** (literal do regex servidor × cliente, sonda do RL3, sonda do emoji); `git show HEAD:` para as linhas dos READMEs (o worktree tem edição não commitada de outro card neles — ver §4); **`cd app\server && npm test`** e **`cd app\web && npm test`** no worktree compartilhado **e num `git worktree add --detach` limpo** no HEAD (o worktree compartilhado tem WIP do PU4/PT-3 que quebra a suíte); `npx vitest run` dos 2 arquivos de teste do recorte. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito: **APROVADO**

**4/4 corrigidos · 0 abertos · 0 bloqueadores · 0 achados novos.**

- **REV22-01** fechado: `README.md:42/:94/:95/:219/:271` e `app\README.md:39/:80/:109/:111/:114` agora dizem **001–015**, **32 arquivos · 235/235** (servidor) e **24 arquivos · 241/241** (web); `grep -E '229|223|001.014' README.md app\README.md` (conteúdo do HEAD) = **0** ocorrências.
- **REV22-02** fechado: `contrato-api.md` não cita mais um `it` inexistente — aponta `ws.test.js:144` (teste real, nome idêntico) + bloco RL1 `ws.test.js:182-195`; as 4 faixas deslocadas (`:16`, `:118`, `:120`, `:122`, `:410`) e o «MESMO DTO → MESMO `payload`» (`:411`) estão corrigidos e conferem com o código.
- **REV22-03** fechado: o mesmo regex ampliado está nos **dois lados** — `rolls.route.js:18` e `CampaignContext.jsx:19` (`ROTULO_INVISIVEIS`) são **literalmente idênticos** (`node`: `iguais? true`); a sonda do RL3 `'Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel'` sai **limpa** dos dois lados (`'Furtividadebidivtdelnel'`), com teste novo no servidor (`rolls.test.js:238-268`) e no cliente (`rl2-rotulo.test.jsx:98-118`, loop pelos 23 code units).
- **REV22-04** fechado: `labelRolagem` descarta o high surrogate solto no fim depois do `slice(0, 60)` e antes do `trim` (`CampaignContext.jsx:25-30`); probe próprio: `'a' + '😀'.repeat(31)` → **59 u**, último code unit **0xDE00** (low surrogate), **0** high surrogates órfãos, sem `U+FFFD`; teste `rl2-rotulo.test.jsx:119-131` (+ caso de 60 exatos em `:132-138`).

---

## 2 · Por achado — estado no HEAD `8930a4e`

| Achado | Estado | Correção (arquivo:linha no HEAD) | Prova |
|---|---|---|---|
| **REV22-01** · contagens/migrações divergentes em `README.md`/`app\README.md` | **CORRIGIDO** | `README.md:42` «server: 32 arquivos · **235/235**; web: **24 arquivos · 241/241** (real, 31/12/2026)»; `:94` «migrações 001–015 … 32 arquivos · 235»; `:95` «24 arquivos · 241»; `:219` «server 32 arquivos · 235/235 · web 24 arquivos · 241/241»; `:271` «(235 + 241 testes, medido em 31/12/2026)». `app\README.md:39` e `:109` «001–015 (…; 015 = rótulo da rolagem)»; `:80` «server 32 arquivos · 235/235 e web 24 arquivos · 241/241»; `:111` «(32 arquivos, 235 testes)»; `:114` «(24 arquivos, 241 testes)» | `git show HEAD:README.md`/`HEAD:app/README.md` filtrados por `229|223|001.014` → **0**; as 5+5 linhas citadas pelo RL3 (:24-26) foram todas trocadas (`git diff 7691e94..5f5a643 -- README.md app/README.md` = 8+8 linhas, só esses pontos) |
| **REV22-02** · citação de `it` inexistente + faixas deslocadas no contrato | **CORRIGIDO** | `contrato-api.md:411` «Teste: `ws.test.js:144` (teste «entrega por audiencia: publico, sussurro, rolagem gm, handout gm_only e death_save»), bloco RL1 em `ws.test.js:182-195`» e «o frame `event` (DTO de evento, §2.9) leva o MESMO `payload` do HTTP (§2.8)». Faixas: `:16` `rolls.route.js:28-39` (2×); `:118` `:28-39`, `:90-187`; `:120` `:28-39`; `:122` `:9-21`, `:36`; `:410` `:168-169` | `ws.test.js:144` é o `it` real (nome bate letra a letra); bloco RL1 em `ws.test.js:182-195` (comentário `:182`, asserts `payload.label === 'Furtividade'` `:193` para GM/P1/P2). No código: `rollLabelSchema` = `:9-21` (`:15` `ROLL_LABEL_MAX`, `:16-21` o schema), `rollSchema` = `:28-39` (`:36` `label`), `ROLL_SELECT` começa em `:41`, `app.post(` em `:90` e fecha em `:187`, `create()` em `:168` e `app.hub.publish(event)` em `:169`. `grep 'rolls.route.js:28-41' contrato-api.md` = **0**. `:122` também trocou o texto para «remove controles invisíveis — C0 `\u0000-\u001f`, DEL `\u007f`, U+0085, U+2028/U+2029, zero-width `\u200b-\u200f` e bidi (`\u202a-\u202e`, `\u2066-\u2069`)» — coerente com o regex novo |
| **REV22-03** · strip só de `[\r\n\t\0]`, invisíveis/bidi passavam | **CORRIGIDO** | Servidor: `rolls.route.js:18` `raw.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()` (comentário das regras reescrito em `:11-13`); cliente: `CampaignContext.jsx:19` `export const ROTULO_INVISIVEIS = /[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g`, usado em `:23`. Testes: `rolls.test.js:238-268` (3 rolagens HTTP), `rl2-rotulo.test.jsx:98-118` | Probe `node` próprio: regex do servidor × regex do cliente = **iguais? true** (mesma classe, mesma ordem); `'Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel'` → **`'Furtividadebidivtdelnel'`** (U+2028, U+202E, U+000B, U+007F, U+0085 removidos). No teste do servidor a mesma sonda vai pelo `POST .../rolls` e é conferida em `event.payload.label`, `roll.label` e na coluna `rolls.label` (`:246-250`), mais zero-width/bidi/C0 não listados (`:252-260`, → `'Percepcao'`) e o caso normal `'  Percepção (visão)  '` → `'Percepção (visão)'` (`:264-267`). No cliente, loop pelos 23 code units (`:102-113`), rótulo só de invisíveis → `null` (`:115`), `'Percepção · 🎲 1d20'` intacto (`:117`) |
| **REV22-04** · `slice(0,60)` podia partir par substituto | **CORRIGIDO** | `CampaignContext.jsx:25` `let cortado = limpo.slice(0, ROTULO_MAX)`; `:29` `if (/[\uD800-\uDBFF]$/.test(cortado)) cortado = cortado.slice(0, -1)`; `:30` `return cortado.trim()`. Teste `rl2-rotulo.test.jsx:119-131` | Probe `node` próprio com a mesma lógica: `'a' + '😀'.repeat(31)` → **len 59**, último code unit **0xde00**, `/[D800-DBFF](?![DC00-DFFF])/` = **false**, sem `U+FFFD`; `'a' + '😀'.repeat(29)` (59 u) inalterado. O teste do card cobre também `nome60` de 60 exatos com/sem espaços e `'a'.repeat(60)` (`:132-138`) — o descarte não come o 60º caractere de um rótulo comum |

### Observações do RL3 (não eram achados)
- O guard único de `PendenteCard` (`feed.jsx:289`) **não** foi tocado (`feed.jsx`/`ds.css`/`Ficha.jsx`/e2e fora dos 2 commits — `git show --stat` só lista os 6+3 arquivos de `5f5a643`/`504430f`). Continua sendo sugestão/observação, não regressão.
- `U+FEFF` segue **fora** do conjunto nos dois lados (iguais) — o RL3 pediu exatamente a classe `\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069`; nada a cobrar.

---

## 3 · Testes e medições — rodados de verdade (2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| Servidor — **worktree limpo no HEAD** (`git worktree add --detach 6d65e55` + `node_modules` por symlink + `catalog\` do HEAD; o checkout Windows com `core.autocrlf=true` põe CRLF e o hash do snapshot quebra — as 4 falhas iniciais foram só isso) | `cd app\server && npm test` | **32/32 arquivos · 236/236** (9,6 s) — = 235 do RL3 + **1** novo em `rolls.test.js` (13→14) |
| Web — **worktree limpo no HEAD** | `cd app\web && npm test` | **24/24 arquivos · 244/244** (7,1 s) — = 241 do RL3 + **3** novos em `rl2-rotulo.test.jsx` (6→9); `aj2-viewport.test.jsx` agora é rastreado no HEAD (não é mais WIP) |
| Servidor — worktree compartilhado (sujo) | `cd app\server && npm test` (00:21) | 33 arquivos · **262** testes: **260 ok · 2 failed** — as 2 falhas são `test/push.test.js` («convite aceito (accept)/(join) -> push "convites"», `expected [] to have a length of 1`), **WIP não commitado do PU4**; nada de `rolls`/`migrations`/`ws` falhou |
| Web — worktree compartilhado | `cd app\web && npm test` (00:21) | **24/24 arquivos · 244/244** (7,3 s) — igual ao limpo (nenhum arquivo web modificado no worktree) |
| Arquivos do recorte | `npx vitest run test/rolls.test.js` · `npx vitest run test/rl2-rotulo.test.jsx` | **14/14** (1,4 s) · **9/9** (1,6 s) |
| Probe `node` (regex + sondas) | `node -e` sobre os arquivos reais | `iguais? true`; sonda do RL3 → `'Furtividadebidivtdelnel'`; emoji → len 59, `0xde00`, sem órfão, sem `U+FFFD` |
| E2E `04-ficha-vd` / suíte e2e | — | **não reexecutei** (fora do pedido do card; o FIX-RL-B também declarou não rodar) |

- **Os testes novos pegam o defeito?** Sim: `rolls.test.js:238-268` falharia com o regex antigo (a sonda do RL3 sairia com U+2028/U+202E/U+000B/U+007F/U+0085 intactos e o assert `toBe('Furtividadebidivtdelnel')` quebra) e `rl2-rotulo.test.jsx:98-118` idem no cliente (loop de 23 code units); `:119-131` falharia sem o descarte do surrogate (`r` teria 60 u e o último code unit seria `0xD83D`, não `0xDE00`). Não são tautológicos (o FIX-RL-B prova com a implementação antiga inline — `fixrl-b.md:26-35`).
- **Regressão:** nenhuma. Nenhum assert existente removido/afrouxado; `rolls.test.js` 13→14; `rl2-rotulo.test.jsx` 6→9; `migrations.test.js`/`ws.test.js`/`feed.test.jsx` intactos (`git show --stat` dos 2 commits).

---

## 4 · O que não verifiquei e observações

- **E2E** (`04-ficha-vd` e suíte completa): não rodados — o build do e2e sai do worktree sujo (WIP do PU4/PT-3) e não corresponderia ao HEAD; também não foram pedidos por este card.
- **Renderização real do bidi/spoofing** (Chromium com U+202E num `<p>` do feed): não refiz a medição do RL3 — o que verifiquei é a **saída da função** (sem U+202E) e o teste de unidade; o teste de Chromium do RL3 (`revisao-rl-roll-label.md:94`) segue válido para o U+2028.
- **Leitor de tela real, iOS/Safari/Android, build de produção do web, `dist\`**: não verificados (fora do recorte; nenhum arquivo de UI mudou nestes 2 commits).
- **Worktree compartilhado — estado cambiante:** durante a conferência o main avançou (`6d65e55` → `8930a4e`, docs-only A11Y1) e outros cards estão escrevendo no worktree: `README.md`/`app\README.md`/`contrato-api.md` foram **editados sem commit** (outro card levando as contagens a «33 arquivos · 265» e «001–016» — PU4) e `app\server\catalog\pt-BR\*` foi alterado (PT-3: 250 entradas). Nada disso é meu; as linhas que citei dos READMEs/contrato são as do **HEAD** (`git show HEAD:…`), não as do working tree. Cuidado ao reexecutar: no worktree sujo o servidor dá 260/262 (2 falhas em `push.test.js`, WIP do PU4) e o `i18n-lint` quebra enquanto o overlay PT-3 não for commitado.
- **Observação de contagem (não reabre o REV22-01):** os números que o RL3 pediu (235/235 e 24/241) foram aplicados literalmente, mas agora **defasam** o HEAD por obra dos próprios fixes: o servidor é **236** (o teste novo do FIX-RL-A, e mais com o WIP do PU4: 33 arquivos) e o web é **244** (os 3 testes novos do FIX-RL-B). O texto dos READMEs já se rotula «real, 31/12/2026», mas a nota «inclui o WIP `aj2-viewport.test.jsx`, 7 testes, no worktree» ficou **falsa**: esse arquivo está rastreado no HEAD desde `d6d4a3d` (24 arquivos web versionados, `git ls-files`). Sugestão para um card de docs: trocar a contagem exata da web por «24 arquivos (ver evidência)» ou removê-la daquele parêntese.
- **Observação de faixas (fora do REV22-02):** `contrato-api.md:358` (`rolls.route.js:12-22`), `:424` (`:84-86`) e `:447` (`:96-104`) continuam apontando para o arquivo antigo — o FIX-RL-A registrou-as como fora de escopo (`fixrl-a.md:43`). Não são as 4 faixas do achado (essas estão corretas).
- **`grep` de `rolls.route.js:` no contrato:** todas as citações do arquivo foram conferidas manualmente (16, 118, 120, 122, 124, 125, 358, 410, 411, 424, 447) — as do REV22-02 batem; só as 3 acima seguem deslocadas.

---

## 5 · HEAD, números e commits

- **HEAD revisado:** `8930a4e77380beed4b670672f9f60bf91a0836e1` (só `evidencia\pos-fase-b\a11y-auditoria.md` desde `6d65e55`; recorte RL idêntico).
- **Commits do objeto:** `5f5a643b5a083816c88c80f746d040ae5610382d` (FIX-RL-A — 6 arquivos: `rolls.route.js`, `rolls.test.js`, `contrato-api.md`, `README.md`, `app\README.md`, `evidencia\pos-fase-b\fixrl-a.md`; +154 −19) e `504430fdeb1910e2838a0f0b30af1dfa48635ff3` (FIX-RL-B — 3 arquivos: `CampaignContext.jsx`, `rl2-rotulo.test.jsx`, `evidencia\pos-fase-b\fixrl-b.md`; +148 −4).
- **Números:** REV22 **4/4 corrigidos, 0 abertos**; servidor **32 arquivos · 236/236** (worktree limpo no HEAD); web **24 arquivos · 244/244**; `rolls.test.js` **14/14**; `rl2-rotulo.test.jsx` **9/9**; worktree compartilhado: servidor 33 arquivos · 262 (260 ok, 2 falhas de `push.test.js` = WIP do PU4), web 24 · 244.
- **Commit desta revisão:** `docs(review): re-review do FIX-RL (rotulo da rolagem)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-rl-roll-label.md
 -> RL3: REV22-01 (:22-29 contagens), REV22-02 (:31-35 contrato), REV22-03 (:37-40 sanitização), REV22-04 (:42-45 surrogate); :94 sonda Chromium; :96-97 testes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixrl-a.md
 -> FIX-RL-A: regex final (:82), contrato (:30-43), contagens (:45-61), testes (:63-73)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixrl-b.md
 -> FIX-RL-B: ROTULO_INVISIVEIS/CampaignContext (:13-24), surrogate (:14), prova com implementação antiga (:26-35), testes (:37-56)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\rolls.route.js
 -> :9-21 rollLabelSchema (:18 regex); :28-39 rollSchema (:36 label); :41 ROLL_SELECT; :90-187 handler; :105 label; :142 payload.label; :168-169 create+publish; :171-185 resposta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\context\CampaignContext.jsx
 -> :13-19 comentário + ROTULO_INVISIVEIS (:19); :20 ROTULO_MAX; :21-31 labelRolagem (:25 slice, :29 descarte do high surrogate, :30 trim)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\rolls.test.js
 -> :238-268 teste novo (sonda do RL3 :241-250; zero-width/bidi/C0 :252-260; normal :264-267); 14 `it`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\ws.test.js
 -> :144 teste de audiência; :182-195 bloco RL1 (payload.label no WS)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\rl2-rotulo.test.jsx
 -> :98-118 REV22-03; :119-131 REV22-04; :132-138 60 exatos; 9 `it`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> :16,:118,:120,:122,:410,:411 (REV22-02, conferidos); :358,:424,:447 (faixas antigas fora do escopo)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md · C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\README.md
 -> README.md:42,:94,:95,:219,:271; app\README.md:39,:80,:109,:111,:114 (REV22-01, no HEAD)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\push.test.js (não rastreado, WIP do PU4)
 -> as 2 falhas do worktree compartilhado (não do FIX-RL)
```
