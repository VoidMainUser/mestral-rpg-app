# R18b · Re-review curto do FIX-IB4 — confirmar REV20-01…03 (topo)

- **Card:** R18b (`t_08347c43`; DESTINO `app\docs\fase-b\revisao-ib4b-topo.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `a70d98352e297115be8415531b3dcd97bea0d6f0` — «docs(review): re-review do FIX-PT (traducao fase 1)» (PT-4b), filho direto do FIX-IB4 `d6babc709e305f906f8e2fb54809f6e179782c7b` («test(e2e): tema em /conta e /campanhas + ajustes do R18», pai `8ada7ce`). É o HEAD no início e no fim da conferência; árvore limpa. O PT-4b não rodou durante a verificação.
- **Objeto:** diff `8ada7ce..d6babc7` — 4 arquivos, **139+/3−**: `app\e2e\tests\17-icones-topo.spec.mjs` (+90, sem remoções), `app\web\src\styles\topo.css` (+1/−1), `evidencia\pos-fase-b\fixib4-r18.md` (+46, novo), `evidencia\pos-fase-b\ib4-icones-web.md` (+2/−2). Nada em `app\server\`, `ux\`, `decisoes\` ou `web\` do original.
- **Método:** leitura de `app\docs\fase-b\revisao-ib4-topo.md` (REV20-01…03), `fixib4-r18.md`, `ib4-icones-web.md`, do diff e do estado atual; **e2e 17 rodado de verdade** (10/10); **cascata do seletor** do `topo.css` conferida por grep nas 3 folhas (`app.css`, `auth.css`, `topo.css`); `arquivo:linha` conferido no HEAD. Nada corrigido no produto; `web\` do original não lido.

---

## 1 · Veredito do FIX-IB4: **APROVADO**

**REV20-01…03 CORRIGIDOS (3/3), 0 abertos.** O FIX faz exatamente as três correções mínimas do R18 — o 5º teste de tema fora da campanha, a remoção do ramo morto do `topo.css` e a linha do `Shells.jsx` na evidência — sem tocar em produto além do seletor morto (`topo.css` +1/−1; nenhum JSX/JS mudou) e sem regredir o que o R18 mediu (grep `test(` = 5, nenhuma asserção antiga removida; `IB4TOPO` idêntico).

**Contagem:** CORRIGIDOS **3** · ABERTOS **0** · observações residuais de documentação **3** (não reabrem; ver §4).

---

## 2 · REV20-01…03 — item a item (HEAD `a70d983`, FIX `d6babc7`)

| Achado (R18) | Estado | Evidência no HEAD (`arquivo:linha` / medição própria) |
|---|---|---|
| **REV20-01 · Atrito** — o e2e 17 não trocava o tema em `/conta` nem no shell público; a evidência (TO-07) lia como cobertura onde não era | **CORRIGIDO** | **5º teste existe** — `app\e2e\tests\17-icones-topo.spec.mjs:162-236` (`test(` em `:162`, 3º na ordem do arquivo; total 5 `test(` no spec), `gmPage` sem conta nova (`:162`). Telas: `/conta` em `header.ms-auth-topo` (h1 «Sua conta») e `/campanhas` em `header.pub-cab` (h1 «Minhas campanhas») (`:163-166`). **Asserções pedidas, todas presentes:** 1 `button[data-btn-tema]` no header (`:198-199`), rect **44×44** (`:200-201`), `aria-label="Mudar para o tema claro"` (`:202`), `title="Tema escuro — toque para claro"` (`:203`), sem `aria-pressed` (`:204`), `use[href="#i-lua"]` (`:205`), **0** `[aria-label="Ajuda"]` (`:206`) e **0** `[aria-label="Configurações da campanha"]` (`:207`), `overflow ≤ 1` (`:208`); clique → `html[data-tema="claro"]` (`:213`), `localStorage['mestral.tema']="claro"` (`:215`), `aria-label="Mudar para o tema escuro"` (`:216`), `title="Tema claro — toque para escuro"` (`:217`), `use[href="#i-sol"]` (`:218`), `pathname` igual (`:220`), `overflow ≤ 1` (`:221`); 2º clique → escuro (`:228-233`: `data-tema` removido, `mestral.tema="escuro"`, `#i-lua`, rótulos/título de volta). **Opcional do R18 também feito:** teste 2 ampliado (`:147-158`) — ⚙ `aria-current="page"` em `/c/:id/campanha/convites` (`:151`) e `/c/:id/campanha/ajustes` (`:156`), com `?` não atual (`:158`). **Evidência não superestima mais:** `ib4-icones-web.md:57` (TO-07) agora diz «e2e 12 (`/conta`) passa, mas **não exercita** o tema — a cobertura … foi acrescentada depois pelo FIX-IB4 (R18/REV20-01, teste 5 de `17-icones-topo.spec.mjs`)». **Roda:** `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/17-icones-topo.spec.mjs` → **10 passed (5 testes × 2 projetos) em 24,3 s**, 0 retries; `IB4TEMA` desta corrida: `/conta` e `/campanhas` → desktop x **1220** y 6 44×44, mobile x **300** y 6 44×44, `#i-lua`, «Mudar para o tema claro», `title` «Tema escuro — toque para claro», `overflow 0`, `ajuda 0`, `config 0`. `IB4TOPO` (teste 1, inalterado) idêntico ao R18: x 16/1116/1168/1220 e 8/204/256/308, gaps 8/8, cab 56, overflow 0, glifos lua 16 · `?` 19 · ⚙ 20. |
| **REV20-02 · Polimento** — `topo.css:76` `.ms-auth-topo .pub-tema{margin-left:0}` era ramo morto (a `:77` sobrescrevia com `auto`) | **CORRIGIDO** | `app\web\src\styles\topo.css:76` = `.pub-cab .pub-tema{ margin-left: 0; }` e `:77` = `.ms-auth-topo .pub-tema{ margin-left: auto; }` — a correção mínima exata do R18. **O seletor não é mais morto:** grep `pub-tema` em `app\web\src` = `Shells.jsx:51` (classe), `app.css:498` (`.pub-tema{flex:none;margin-left:4px}`, 0,1,0 — sobrescrito pela `:76` no shell público), `auth.css:49` (`.ms-auth-topo .pub-tema{margin-left:auto}`, 0,2,0), `topo.css:76` (0,2,0, só casa dentro de `.pub-cab`) e `:77` (0,2,0, só dentro de `.ms-auth-topo`; `topo.css` é a última folha, `index.html:41`). Cada seletor agora casa com um shell só; nenhuma linha é sobreescrita pela seguinte. Pixels idênticos ao R18: `/campanhas` e `/conta` em x **1220** / **300** (teste 5, medido acima). |
| **REV20-03 · Polimento** — a evidência citava `Shells.jsx:25` (hoje `AnuncioTema`) para o `title` literal | **CORRIGIDO** | `evidencia\pos-fase-b\ib4-icones-web.md:17`: «`title` = literal única do IB1, hoje em `Shells.jsx:55`». No HEAD `app\web\src\components\Shells.jsx:55` é `title={claro ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro'}` (dentro de `BotaoTema`, `:44-62`); `:25` é `export function AnuncioTema()`. |

---

## 3 · Testes — rodados de verdade (HEAD `a70d983`)

| Suíte | Comando | Resultado |
|---|---|---|
| E2E `17-icones-topo` | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/17-icones-topo.spec.mjs` | **10 passed (5 testes × 2 projetos) em 24,3 s** — 0 falhas, 0 retries; 5 `test(` no arquivo (`:29`, `:99`, `:162`, `:238`, `:279`) |
| Web (Vitest/jsdom) | **não reexecutei** (card pede só o 17); declarada `21 arquivos · 220/220` em `fixib4-r18.md:21` | **não reverificada** |
| Suíte e2e completa | não reexecutei | **não reverificada** (declarada fora do escopo do card) |

- **O teste novo pega o defeito?** Sim: sem `BotaoTema` no `AuthShell`/`PublicShell` o `botoesTema` seria 0 e o `expect(btnTema).toHaveCount(1)`/`rect.w` falhariam; com `aria-label` errado, `title` antigo, `#i-sol` no escuro, `?`/⚙ vazando no shell, `localStorage` não gravado ou `data-tema` não alternando, as asserções `:202-233` falham. Nada no teste depende de conta nova (`gmPage` já autenticado), roda nos 2 projetos.
- **Delta de produto do FIX:** só `topo.css:76` (remoção do ramo morto); nenhum `.jsx`/`.js`/`server` tocado (`git show --stat d6babc7` = 4 arquivos, 3 deles docs/spec).

---

## 4 · O que não verifiquei e observações residuais

- **Não reexecutei:** suíte web (`21/220` declarada em `fixib4-r18.md:21`), `npm run build`, suíte e2e completa, leitor de tela, Safari/iOS/Android, alto contraste. Só o 17, conforme o card.
- **Obs. residual 1 (doc, não reabre):** `ib4-icones-web.md:21` (linha do mapa de arquivos) e `:120` (SOURCES) ainda descrevem `17-icones-topo.spec.mjs` como «4 testes × 2 projetos»; o spec hoje tem **5** (o `:82` e o `:57` citam 4 como histórico/«teste 5», ok). O FIX tocou só `:17` e `:57`, como o R18 pedia.
- **Obs. residual 2 (doc, não reabre):** `fixib4-r18.md:13` cita o teste 5 em `:160-236` — o real é comentário em `:161` e `test(` em `:162` (`:236` = `})`), e o chama de «teste 5»: no arquivo ele é o **3º** `test(` (executa antes do jogador); a contagem total é 5. Sem impacto.
- **Obs. residual 3:** `fixib4-r18.md:13` diz que a evidência agora «diz que o e2e 12 passa **sem exercitar** o tema e aponta o teste 5» — confere com `ib4-icones-web.md:57`. Os números do FIX (`10 passed em 24,2 s`) batem com a minha corrida (10 passed em 24,3 s).
- **`git status`:** limpo ao fim (o `.e2e-state.json`/`dist` são ignorados); `web\` do original não lido.

---

## 5 · HEAD, números e commits

- **HEAD revisado:** `a70d98352e297115be8415531b3dcd97bea0d6f0` («docs(review): re-review do FIX-PT (traducao fase 1)», PT-4b), filho do FIX-IB4 `d6babc709e305f906f8e2fb54809f6e179782c7b`; pai do FIX = `8ada7ce` (FIX-PT-B). Objeto = diff `8ada7ce..d6babc7`.
- **Números:** e2e 17 **10/10 (5 × 2, 24,3 s)**; `/conta` e `/campanhas` x 1220 (desktop) / 300 (mobile), 44×44, overflow 0, 0 Ajuda/⚙; `IB4TOPO` inalterado. Web 21/220 e suíte completa **não reverificadas**.
- **Commit desta revisão:** `docs(review): re-review do FIX-IB4 (topo)` — **local, sem push**.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-ib4-topo.md
 -> R18: REV20-01 (:23-29), REV20-02 (:31-38), REV20-03 (:40-42)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixib4-r18.md
 -> FIX-IB4: mapa REV20 -> correção (:11-15), testes declarados (:17-30), escopo (:32-36)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib4-icones-web.md
 -> :17 Shells.jsx:55 (REV20-03); :21 e :120 «4 testes» (obs. 1); :57 TO-07 corrigido (REV20-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\17-icones-topo.spec.mjs
 -> :29 teste 1; :99 teste 2 (+ :147-158 convites/ajustes); :162-236 teste 5 (/conta + /campanhas); :238 jogador; :279 sprite
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\topo.css
 -> :76-77 C70 (.pub-cab / .ms-auth-topo separados; REV20-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx
 -> :25 AnuncioTema; :44-62 BotaoTema; :55 title literal (REV20-03)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :498 .pub-tema (margin-left 4px, 0,1,0)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\auth.css
 -> :49 .ms-auth-topo .pub-tema (auto, 0,2,0)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\index.html
 -> :41 link do topo.css (última folha)
```
