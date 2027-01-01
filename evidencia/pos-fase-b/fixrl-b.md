# Evidência — FIX-RL-B · Web: sanitização espelhada do label (bidi/C0) e corte UTF-16 sem surrogate solto — REV22-03 (cliente) e REV22-04

**Card:** FIX-RL-B (`t_be8f33da`) · **Data:** 2027-01-01
**Revisão de origem:** `app\docs\fase-b\revisao-rl-roll-label.md` (RL3, `t_4536e5d2`, commit `7691e94`) — **REV22-03 (Polimento, dono backend+frontend)** e **REV22-04 (Polimento, dono frontend)**; ver `:37-45`.
**HEAD de partida:** `c7b4c21` (`docs(ux): sessoes ativas em Sua conta — UX`); código do RL idêntico a `9229808` (RL2) + `dab1616` (RL1) — `app\web` no HEAD não mudou desde o RL2 nos arquivos deste card.
**DESTINO editado:** `app\web\src\context\CampaignContext.jsx`, `app\web\test\rl2-rotulo.test.jsx` + `evidencia\pos-fase-b\fixrl-b.md` (este arquivo).
**Não tocado:** `app\server\` (é o FIX-RL-A, `t_fffc94fc` — só leitura para conferir o espelho), `app\web\src\main.jsx` / `app\web\src\viewport.js` / `app\web\test\aj2-viewport.test.jsx` (WIP do AJ2), `app\e2e\`, `web\` do original (não lido); sem `kanban_create`; **sem push** (commit local).

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo:linha | Teste |
|---|---|---|---|
| **REV22-03 (espelho)** — a sanitização do cliente removia só `[\r\n\t\0]` (`CampaignContext.jsx:18` no HEAD), então C0 não listados (`\x01–\x1F`, ex. `\x0B` VT), `\x7F` DEL, `U+0085`, `U+2028/U+2029`, zero-width (`U+200B–U+200F`) e bidi (`U+202A–U+202E`, `U+2066–U+2069`) passavam intactos até o POST e para o feed — `U+202E` inverte a exibição do rótulo num feed compartilhado (spoofing; sonda do RL3 em `revisao-rl-roll-label.md:39`). | Regex única exportada, **literal idêntica à do servidor** (classe e ordem das faixas): `ROTULO_INVISIVEIS = /[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g`; `labelRolagem` faz `valor.replace(ROTULO_INVISIVEIS, '').trim()` → vazio/não-string → `null`. Trim, vazio→`null` e corte em `ROTULO_MAX = 60` inalterados. | `app\web\src\context\CampaignContext.jsx:13-24` (`:19` o regex, `:23` o `replace`) | `app\web\test\rl2-rotulo.test.jsx:98-118` (`REV22-03`) |
| **REV22-04 (surrogate)** — `labelRolagem` cortava em 60 **unidades UTF-16** com `slice` (`CampaignContext.jsx:20` no HEAD) e podia terminar num **high surrogate isolado**: `'a' + '😀'.repeat(31)` → 60 unidades terminando em `U+D83D` (sonda do RL3 em `revisao-rl-roll-label.md:43`), que no round-trip pelo better-sqlite3 vira `U+FFFD` — o rótulo gravado diferia do exibido. | Depois do `slice(0, ROTULO_MAX)`, descarta um high surrogate solto **no fim** (`if (/[\uD800-\uDBFF]$/.test(cortado)) cortado = cortado.slice(0, -1)`) **antes** do `trim` final. Comportamento ≤60 preservado (não corta, nada é descartado); só o par partido ao meio perde o código órfão. | `app\web\src\context\CampaignContext.jsx:25-30` (`:29` o descarte) | `app\web\test\rl2-rotulo.test.jsx:119-131` (`REV22-04`) |
| **Caso normal de 60 exatos** (pedido do card) — garantir que o descarte do surrogate não come o 60º caractere de um rótulo comum. | Rótulo PT de 60 chars exatos (`'Percepção Arcana no Salão do Conselho da Guilda do Porto Sul'`), com e sem espaços em volta, `'a'.repeat(60)` e 61 chars (corta no 60º, que não é surrogate → nada descartado). | `app\web\test\rl2-rotulo.test.jsx:132-138` | idem |

### Espelho verificado de verdade (cliente × servidor)

- **Servidor (working tree do FIX-RL-A, `app\server\src\routes\rolls.route.js:18`):** `raw.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()`.
- **Cliente (`CampaignContext.jsx:19`):** `export const ROTULO_INVISIVEIS = /[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g`.
- **Comparação programática (`node`, literal do cliente × `raw.replace(...)` do servidor):** `iguais? true` — mesma classe, mesma ordem.
- **Ressalva de commit:** no HEAD (`c7b4c21`) o servidor ainda está com o regex antigo (`[\r\n\t\u0000]`); a mudança do FIX-RL-A está no **working tree** dela, ainda sem commit quando conferi. O espelho vale para o código do FIX-RL-A; deixei comment no card `t_fffc94fc` com o regex final do cliente e o pedido de aviso caso a classe mude antes do commit.
- Só o conjunto pedido no RL3 (`revisao-rl-roll-label.md:40`) foi removido — `U+FEFF` **não** está nem no servidor nem no cliente (os dois lados iguais; fora do escopo do achado).
- `ROTULO_INVISIVEIS` é `g` e só é usado em `String.replace` (que zera `lastIndex`) — sem estado compartilhado entre chamadas; os testes chamam `labelRolagem` dezenas de vezes em sequência (loop dos 23 code units) e todas passam.

### As sondas pegam o defeito? (prova com a implementação ANTIGA, `node`, inline)

Implementação do HEAD (`replace(/[\r\n\t\0]/g,'').trim()` + `slice(0,60).trim()`) rodada nas duas sondas novas:

```
antigo emoji: len 60 ultimo U+D83D
antigo invisiveis preservados: "Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel" tem 202E? true tem 000B? true tem 0085? true
```

Ou seja: os asserts novos (`'a' + '😀'.repeat(29)`, `toHaveLength(59)`, `codePointAt` = `0xDE00`, `/\uD800-\uDBFF]$/` false; `'Furtividadebidivtdelnel'`, `not.toContain(c)` para os 23 invisíveis) **falhariam** na implementação anterior — não são tautológicos. Com a correção passam (tabela §2).

## 2 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (Vitest/jsdom) — suíte inteira | `cd app\web && npm test` | **24 arquivos · 244/244 passaram** (7,51 s) — antes (RL3): 24 · 241; **+3** em `rl2-rotulo.test.jsx` (6 → 9) |
| Web — arquivo do card | `npx vitest run test/rl2-rotulo.test.jsx` | **1 arquivo · 9/9 passaram** (1,63 s) |
| Servidor | — | **não rodado**: `app\server\` não foi tocado neste card (é o FIX-RL-A); o worktree tem WIP do PUSH (`016-push.sql` etc.) que não é meu |
| E2E | — | **não rodado** por instrução do card (outro worker pode estar usando o servidor efêmero) |

**Os 9 testes de `rl2-rotulo.test.jsx`:**

1. `:83` — espelha o servidor: remove `[\r\n\t\0]`, apara, vazio → `null` (pré-existente; continua verde com o regex ampliado).
2. `:92` — corta em 60 (pré-existente).
3. **`:98` `REV22-03`** — sonda do RL3 `'Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel'` → `'Furtividadebidivtdelnel'`; loop pelos **23** code units do conjunto (`0000,0001,0009,000B,000C,001F,007F,0085,2028,2029,200B–200F,202A–202E,2066–2069`) → `'Furtividade'` e `not.toContain(c)`; rótulo só de invisíveis/espaços (`'\u202e\u200b\u000b\u2066 \u2029'`) → `null`; `'Percepção · 🎲 1d20'` intacto (o que não é invisível não é tocado).
4. **`:119` `REV22-04`** — `'a' + '😀'.repeat(31)` → `'a' + '😀'.repeat(29)`, `toHaveLength(59)`, último code unit = low surrogate `0xDE00`, `/\uD800-\uDBFF]$/` false, nenhum high surrogate órfão (`/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/` false), sem `U+FFFD`; `'a' + '😀'.repeat(29)` (59 u, dentro do limite) inalterado.
5. **`:132` normal 60 exatos** — `nome60` de 60 chars volta inteiro (com/sem espaços em volta), `'a'.repeat(60)` intacto, `nome60 + 'X'` → `nome60`.
6. `:143` — com rótulo: POST leva `label: 'Furtividade'` (pré-existente).
7. `:154` — sem rótulo: corpo sem a chave `label` (pré-existente).
8. `:164` — rótulo só com espaços/controle → ausente (pré-existente; `\t\r\n` seguem no conjunto C0).
9. `:173` — offline: rótulo na fila e no replay (pré-existente).

Console real da suíte (`tail`):

```
 Test Files  24 passed (24)
      Tests  244 passed (244)
   Start at  00:14:18
   Duration  7.51s
```

Console real do arquivo:

```
 Test Files  1 passed (1)
      Tests  9 passed (9)
   Duration  1.63s
```

## 3 · Observações de escopo

- Diff do card: `CampaignContext.jsx` +16/−3 (`git diff --stat`: 16 linhas alteradas com o comentário), `rl2-rotulo.test.jsx` +45/−2 (comentário de cabeçalho atualizado + 3 `it` novos).
- **Não mudei** o contrato de `labelRolagem` (assinatura, `ROTULO_MAX = 60`, vazio→`null`, não-string→`null`, trim): `rolar()` (`:345-360`, inalterado) e `drenar` (`:269`, re-sanitiza `item.payload.label`, inalterado) seguem funcionando — os 4 testes de envio/fila passam sem edição.
- **Sem mudança em `app\web\src\components\feed.jsx`**, `Ficha.jsx`, `ds.css` ou `e2e`: o defeito era só na entrada (sanitização/corte), o feed já exibe o que recebe.
- **Não rodei o e2e** (instrução do card) nem a suíte do servidor; a corrida web pegou o worktree sujo de outros cards (`aj2-viewport.test.jsx` não commitado, 7 testes, e `main.jsx`/`viewport.js` do AJ2) — **24 arquivos · 244** inclui esse WIP; os arquivos deste card somam 9/9 em `rl2-rotulo.test.jsx`.
- `git status` limpo dos meus arquivos após o commit (WIP alheio permanece não commitado por mim).
- `web\` do original não lido; sem push; sem `kanban_create`; `app\server\` intocado (só leitura do working tree do FIX-RL-A para conferir o espelho).

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\revisao-rl-roll-label.md` → §2 `REV22-03` (`:37-40`, sanitização espelhada + regex pedido) e `REV22-04` (`:42-45`, corte UTF-16 + high surrogate).
- `app\web\src\context\CampaignContext.jsx` → `:13-31` (`ROTULO_INVISIVEIS` `:19`, `ROTULO_MAX` `:20`, `labelRolagem` `:21-31`, descarte do surrogate `:29`); `drenar` (`:269`) e `rolar` (`:345-360`) inalterados.
- `app\web\test\rl2-rotulo.test.jsx` (192 linhas) → `:98-118` (REV22-03), `:119-131` (REV22-04), `:132-138` (60 exatos); pré-existentes `:83`, `:92`, `:143-190`; `describe` em `:82` e `:142`.
- `app\server\src\routes\rolls.route.js:18` → regex do servidor (FIX-RL-A, working tree) conferido igual ao cliente.
- `app\web\src\components\feed.jsx:131` → exibição do `payload.label` (não alterada; `lang="pt-BR"`, escape React).
- `evidencia\pos-fase-b\rl2-roll-label.md` → evidência do RL2 (labelRolagem original, testes 24 · 241).
