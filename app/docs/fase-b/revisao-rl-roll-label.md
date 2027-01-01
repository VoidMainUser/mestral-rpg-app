# RL3 · Revisão do RL — rótulo da rolagem (`label`) no evento (RL1 servidor + RL2 web)

- **Card:** RL3 (`t_4536e5d2`; DESTINO `app\docs\fase-b\revisao-rl-roll-label.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `f900f4ddecad5ebd30b0170d86e397d34d29b5bc` («test(e2e): item sem traducao usa magia fora da fase 2 (REV21-01)»). O código do RL é **`9229808`** (RL2), filho de `80f4ae2`/`751af3c` (outros cards, não tocam o RL) e neto de `dab1616` (RL1); `git diff 9229808..f900f4d --stat` só toca `app\e2e\tests\18-pt2-traducao.spec.mjs` e `evidencia\pos-fase-b\fixpt-c.md` — ou seja, `app\server`, `app\web` e `app\e2e\tests\04-ficha-vd.spec.mjs` no HEAD são idênticos aos commits revisados.
- **Objeto:** RL1 `dab1616` (14 arquivos, +343/−29: migração 015, `rolls.route.js`, 5 testes do servidor, contrato/modelo/paridade/README, evidência) + RL2 `9229808` (8 arquivos, +282/−7: `feed.jsx`, `CampaignContext.jsx`, `Ficha.jsx`, `ds.css`, 2 testes web, e2e 04, evidência).
- **Método:** leitura de `evidencia\pos-fase-b\rl1-roll-label.md` e `rl2-roll-label.md`, do diff completo dos dois commits (`git show`), do estado atual dos arquivos citados e de `contrato-api.md` §1/§2.8/§5.4; **`cd app\server && npm test`** e **`cd app\web && npm test`** rodados por mim; contagem de testes por arquivo (`git show` do pai × HEAD); **duas sondas próprias em Node** (sanitização/`labelRolagem` e round-trip no better-sqlite3) e **uma em Chromium** (U+2028 em `<p>`). `arquivo:linha` conferido no HEAD. Nada corrigido no produto; `web\` do original não lido nem tocado; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do RL (RL1 + RL2): **AJUSTES**

**0 Bloqueadores · 1 Atrito · 3 Polimentos (4 abertos).**

Os dois cards entregam o que o foco pede e a conferência própria confirma: a **migração 015** é aditiva (`ALTER TABLE rolls ADD COLUMN label TEXT NULL;`, `015-roll-label.sql:12`), o runner pula o que já está em `schema_migrations` (`db.js:35-46`) e o teste novo prova 015 sobre banco migrado até 014 **com rolagem** sem tocar a linha antiga (`migrations.test.js:330`); o **`label` é opcional**, validado (`rolls.route.js:15-21`, `:36`), e some quando ausente (sem chave no DTO e no payload); o **evento `roll`** leva `payload.label` (HTTP e WS, mesma audiência) e o **resultado/ADR-0014 fica intacto** (dois d20, `kept`, `total`, `dc` iguais — `rolls.test.js:163-190`); a **retrocompatibilidade** é real (legado `label NULL` e rolagem sem rótulo saem sem a chave — `rolls.test.js:192-203`, `:249-276`); o **feed** exibe o rótulo como título antes da equação, com `lang="pt-BR"`, e nada quando ausente (`feed.jsx:131`, `:143`), com escape do React coberto por teste (`feed.test.jsx:79-84`); e as suítes fecham **server 32 arquivos · 235/235** e **web 24 arquivos · 241/241** nas minhas corridas.

O que fica aberto é **documentação** (contagens do README que o RL1 atualizou em um só lugar e deixou contradizendo o resto do mesmo arquivo; nome de teste inexistente e faixas de linha deslocadas no contrato) e **dois cantos cosméticos** da sanitização (controles invisíveis/bidi além de `\r\n\t\0`; corte de 60 que pode partir um par substituto). Nenhum deles quebra a feature, os testes ou o contrato de API — por isso **0 bloqueadores**.

---

## 2 · Achados `REV22-xx`

### REV22-01 · Atrito · dono: docs (RL1 + RL2)
**O que falta:** as contagens de testes e o número de migrações em `README.md`/`app\README.md` **divergem do HEAD e entre si**. O RL1 atualizou só `README.md:94` («001–015 … 32 arquivos · 235») e `app\README.md:39` («001–015»), mas deixou no mesmo arquivo:
- `README.md:42` — «server: 32 arquivos · 229/229 testes; web: 22 arquivos · 223/223 testes» (contradiz `:94`);
- `README.md:95` — web «22 arquivos · 223»; `README.md:219` — «server 32 arquivos · 229/229 · web 22 arquivos · 223/223»; `README.md:271` — «(229 + 223 testes…)»;
- `app\README.md:80` — «Contagem ao vivo em 31/12/2026: server 32 arquivos · 229/229 e web 22 arquivos · 223/223»; `:109` — «001–014» (o RL1 só trocou `:39`); `:111` — «32 arquivos, 229 testes»; `:114` — «22 arquivos, 223 testes».
- A evidência do RL1 (`rl1-roll-label.md:5`, `:56`) afirma «contagem do servidor (… `32 arquivos · 235`)» e «`app\README.md`: `001–015`» — só uma ocorrência de cada foi trocada. O RL2 não mexeu no README (as contagens web já estavam velhas antes: o baseline da evidência é 23 · 230; no HEAD são 24 · 241).
**Por que atrito:** o próprio README passa a se contradizer (`:94` × `:42/:219/:271`) e a evidência declara uma atualização maior do que a feita; quem procura «001–015» ou a contagem real em `app\README.md:109-114` lê o valor antigo.
**Correção mínima:** `README.md:42/:219/:271` e `app\README.md:80/:111` → «32 arquivos · 235/235»; `README.md:95` e `app\README.md:114` → «24 arquivos · 241/241» (com nota de que a contagem web inclui o AJ2/AJ1 do worktree, ou remeter à evidência); `app\README.md:109` → «001–015».

### REV22-02 · Polimento · dono: docs/backend
**O que não confere no contrato:**
- `app\docs\fase-b\contrato-api.md:411` cita «`ws.test.js` («RL1: o rotulo da rolagem viaja no payload do evento roll (WS) para todos»)» — **esse `it` não existe**. O RL1 acrescentou asserções dentro do teste existente `app\server\test\ws.test.js:144` («entrega por audiencia: publico, sussurro, rolagem gm, handout gm_only e death_save»), bloco novo em `:182-195`. Quem grep a pelo nome citado não acha nada.
- Faixas de linha de `rolls.route.js` deslocadas: `contrato-api.md:118` `:28-41` (schema real `:28-39`; `ROLL_SELECT` começa em `:41`) e `:90-186` (handler `:90-187`); `:122` `:9-25` (comentário + schema `:9-21`); `:411` `:169-170` (`create()` `:168`, `app.hub.publish(event)` `:169`). As demais conferem (`:36`, `:50-78`, `:138-139`, `:138-142`, `:171-185`).
**Correção mínima:** trocar o nome citado pelo teste real (indicando o bloco `:182-195`) e corrigir as quatro faixas.

### REV22-03 · Polimento · dono: backend + frontend
**O que falta:** a sanitização remove **só** `[\r\n\t\0]` (`rolls.route.js:18`; espelho em `CampaignContext.jsx:18`). Passam intactos outros controles/invisíveis: C0 não listados (`\x01–\x1F`, ex.: `\x0B` VT, `\x0C` FF), `\x7F` DEL, U+0085, U+2028/U+2029, zero-width (U+200B–U+200D, U+FEFF) e os controles bidi (U+202A–U+202E, U+2066–U+2069).
**Sonda própria:** `labelRolagem('Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel')` devolve a string com U+2028, U+202E, U+000B, U+007F e U+0085 preservados. **Medição em Chromium** (`<p>` de 200 px, `data:` URL): U+2028 **não** quebra a linha (altura 18 = a de «Furtividade» em uma linha) — não é quebra de cartão; o risco real é cosmético/de spoofing: U+202E inverte a exibição do rótulo num feed compartilhado (um jogador pode exibir um título visualmente diferente do que está gravado). Zero-width/bidi também não aparecem em nenhum teste.
**Correção mínima:** ampliar o regex nos **dois lados** (e no contrato §2.8) para `/[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g` — manter o espelho client/server — e 1 caso em `rolls.test.js` + 1 em `rl2-rotulo.test.jsx`. (Se o escopo for só CR/LF, registrar a decisão no contrato.)

### REV22-04 · Polimento · dono: frontend
**O que falta:** `labelRolagem` corta em 60 **unidades UTF-16** com `slice` (`CampaignContext.jsx:20`: `limpo.slice(0, ROTULO_MAX).trim()`), podendo terminar num **high surrogate isolado**. **Sonda própria:** `labelRolagem('a' + '😀'.repeat(31))` → 60 unidades, último code unit **U+D83D**; no round-trip pelo better-sqlite3 (sonda própria, `:memory:`) o valor volta como **U+FFFD** (`…😀�`) — o rótulo gravado difere do exibido no cartão pendente.
**Por que polimento:** os rótulos da ficha são nomes PT (BMP, sem par substituto) → só clientes manuais; não há 400 (o servidor conta `.length` = 60) e não quebra nada.
**Correção mínima:** depois do `slice`, descartar um high surrogate solto no fim (`if (/[\uD800-\uDBFF]$/.test(out)) out = out.slice(0, -1)` antes do `trim`) e 1 caso em `rl2-rotulo.test.jsx`.

### Observações (não são achados)
- `feed.jsx:289` (`PendenteCard`) usa `item.payload.label ?` sem o guard `typeof === 'string' && trim()` que `EventoCard` tem (`:131`). Inalcançável hoje (o `rolar()` sanitiza antes de enfileirar — `CampaignContext.jsx:338-342`), mas um item de fila adulterado com objeto quebra o render e um rótulo só de espaços renderizaria « · » vazio. Sugestão: um helper único (`rotuloDe(p)`) usado nos dois cartões.
- `contrato-api.md:411` diz que o frame `event` «leva o MESMO DTO do HTTP (§2.8)» — o payload coincide, mas o DTO do frame é o de evento (`{ id, campaignId, type, visibility, actor, payload, createdAt }`), não o DTO `roll`.

---

## 3 · Foco — conferência item a item (HEAD `f900f4d`, código `9229808`)

| Item do foco | Estado | Conferência própria (`arquivo:linha`) |
|---|---|---|
| Migração 015 idempotente, sem tocar dados antigos | **PASS** | `015-roll-label.sql:12` = `ALTER TABLE rolls ADD COLUMN label TEXT NULL;` (12 linhas, só comentário + ALTER); runner pula aplicadas (`db.js:35-46`) e roda `foreign_key_check` (`:48-49`); próximo número livre (001…014 presentes). `migrations.test.js:330-377`: aplica até 014, insere usuário/campanha/evento/roll **sem** a coluna, confirma `label` ausente, roda `openDb` → 15 migrações, coluna `label TEXT nn=0`, linha antiga `{id:'r1', expression:'1d20', rj:'{"total":10}', label:null}`, `events` = 1, `UPDATE … label` aceito, `migrate()` de novo = 15 e `integrity_check ok`/`foreign_key_check []`. Conferido também que `014` reconstrói `rolls` sem `label` e `death.js:210` segue inserindo sem a coluna (NULL implícito). |
| `label` opcional/validado (≤60, sem CR/LF) | **PASS** (ressalva REV22-03) | `rolls.route.js:15-21`: `string → transform(strip [\r\n\t\u0000] + trim) → refine(len ≤ 60) → transform(''→null) → nullish()`. Campo em `:36`; parse em `:105`; não-string/61 chars → `400 invalid_input` (`rolls.test.js:205-236`, sem criar evento); 60 exatos aceito; `'\t Furti\r\nvidade\0  '` → `'Furtividade'`. `null`/ausente/''/'   '` → sem chave. |
| Evento/payload inclui `label` | **PASS** | `rolls.route.js:138-142` (`if (label !== null) payload.label = label`), persistido em `rolls.label` (`:151-165`), DTO `label?` em `:70-73`/`:179`, retry devolve o persistido (`:111-117` + `ROLL_SELECT` `:41-48`); WS: `ws.test.js:182-195` (GM, P1, P2 recebem `event.payload.label === 'Furtividade'`); HTTP feed `rolls.test.js:181-189`. Contrato confere (§2.8, §5.4). |
| Resultado/ADR-0014 intacto | **PASS** | `dice.js` não está em nenhum dos dois stats; `rolls.test.js:163-180` afirma `dice [5,18]`, `kept [false,true]`, `total 18`, `dc 12`, `event.payload.dc 12`; `feed.jsx` só acrescenta o `<p>` do rótulo antes do `<EqRolagem r={r} />` (`:143-144`), sem tocar `analisarResultado`/`EqRolagem`/veredito; `feed.test.jsx:52-66` reafirma «6 (descartado)», «17», «Vantagem», «Passou · CD 15» e a ordem rótulo → equação. |
| Retrocompatibilidade (sem label = igual) | **PASS** | `rolls.test.js:192-203` (ausente/`null`/''/'   ' → DTO e payload **sem** `label` e sem `dc`; coluna NULL) e `:249-276` (linha legada com `label NULL` → retry 200 sem a chave, `result.total` 3, feed sem `label`); `fixtures.jsx`/`feed.test.jsx:67-73` (cartão sem título extra); `CampaignContext.jsx:340` (`...(rotulo ? {label} : {})`) — sem rótulo o corpo é `{expression, dc, visibility, requestId}` (`rl2-rotulo.test.jsx:111-120`). |
| Feed exibe com e sem label | **PASS** | `feed.jsx:131` (`typeof p.label === 'string' && p.label.trim()`), `:143` (`<p className="ms-evento__titulo ms-rolagem__rotulo" lang="pt-BR">`), CSS só com tokens (`ds.css:651`: `margin`, `font-weight: var(--peso-forte)`, `color: var(--cor-texto)`, `overflow-wrap: anywhere`); `PendenteCard` `:289`; testes `feed.test.jsx:52-90`; e2e `04-ficha-vd.spec.mjs:38-40` (rótulo ponta a ponta na ficha) e `:53-57` (rolagem manual sem rótulo). |
| Sem XSS | **PASS** | React escapa `{rotulo}`/`{item.payload.label}` (nós de texto, sem `dangerouslySetInnerHTML` em `feed.jsx`); teste `feed.test.jsx:79-84` («Percepção <b>×</b>» literal, `querySelector('.ms-rolagem__rotulo b')` = null). O servidor não renderiza HTML; `jsonObjectSchema` do transfer aceita o payload com `label` (sem schema estrito por tipo de evento — `transfer\schema.js:148-188`). |
| Testes / suítes | **PASS** | Números na §6. `rolls.test.js` 13 (`git show` do pai: 8 → **+5**), `migrations.test.js` 5 (4 → **+1**), `ws.test.js` 4 (assert novo no teste existente). Web: `feed.test.jsx` 16 (11 → **+5**), `rl2-rotulo.test.jsx` 6 (novo). Nenhum assert removido/afrouxado; as 3 atualizações de `schemaVersion` (`auth-security`, `backup-restore`, `correcoes-seguranca`) são só o literal da migração mais recente. |

---

## 4 · RL1 (servidor) — conferência do diff `dab1616`

- **Nada fora do card:** só `migrations\015-roll-label.sql`, `src\routes\rolls.route.js`, 5 arquivos de teste, 3 docs (`contrato-api.md`, `modelo-dados.md`, `paridade-escopo.md`), `README.md`/`app\README.md`, evidência. `dice.js`, `events.js`, `death.js`, `catalog\` intocados.
- **Schema Zod 4:** `z.string().transform(...).refine(...).transform(...).nullish()` — `null`/`undefined` curto-circuita antes do `string` (confirmado pelos testes de `label: null` e ausente). `.strictObject` continua rejeitando extras (`label` agora é chave conhecida).
- **Idempotência do retry:** o `label` do retry válido não sobrescreve — `findRollByRequest` devolve o DTO com o `label` da coluna (`rolls.test.js:238-247`); um retry com `label` inválido (ex.: 61 chars) dá 400 antes do lookup — mesma ordem de hoje para `expression`/`dc` (pré-existente, não é regressão).
- **Contrato/menções:** `contrato-api.md` §1, §2.8, §5.4, `modelo-dados.md:60`/`:262`, `paridade-escopo.md:60`, `README.md:246` — texto correto; só as referências dos REV22-01/02 (contagens e `ws.test.js`) ficam com os desvios apontados.

## 5 · RL2 (web) — conferência do diff `9229808`

- **Nada fora do card:** 8 arquivos; `app\web\src\main.jsx` e os outros WIP do worktree não entraram no commit.
- **`CampaignContext.jsx`:** `ROTULO_MAX = 60` (`:14`), `labelRolagem` (`:16-21`) espelha o servidor (mesmo strip/trim/vazio→null; corta em 60 **antes** de enviar — nunca vira 400 por tamanho); `rolar` (`:335-350`) muda a assinatura só para acrescentar `label = null`, monta `base` sem a chave quando vazio, usa o mesmo `base` no POST e na fila offline (`:342`, `:355`); `drenar` (`:258-262`) re-sanitiza o `label` guardado e mantém o `requestId`. `Mesa.jsx:48`/`:142` e o restante dos chamadores não passam `label` → sem chave (correto).
- **`Ficha.jsx:191`:** `camp.rolar({ expression, dc: cd, visibility: 'public', label: rotulo })` — o `rotulo` vem de `LinhaRolagem` (`:117-132`: salvaguardas «Salvaguarda de …», 18 perícias) e dos botões «Acerto · <arma>»/«Dano · <arma>» (`:442`, `:445`); `rotuloExtra` (proficiência) só entra no `aria-label`, não no rótulo. Toast segue usando `rotulo` (não mudou).
- **`feed.jsx`/`ds.css`:** conferido acima; `.ms-evento--rolagem` também é usado pelo cartão de morte (`:160`), mas a regra nova exige `.ms-rolagem__rotulo` e não o afeta; `lang="pt-BR"` está coerente com os rótulos gerados pela ficha (PT).
- **e2e `04-ficha-vd.spec.mjs`:** `:38-40` garante o rótulo na Mesa após «Rolar Salvaguarda de Força»; `:53-57` confirma que a rolagem manual do Compositor (`.last()`) não tem `.ms-rolagem__rotulo` e mantém «descartado». `getByText('Salvaguarda de Força')` é único no feed desse cenário (o teste do template cria ficha, não rola).

---

## 6 · Testes e medições — rodados de verdade

| Suíte | Comando (executado por mim) | Resultado |
|---|---|---|
| Servidor (Vitest) | `cd app\server && npm test` (00:02:02) | **32 arquivos · 235/235 passaram** (8,9 s) — confere com a evidência do RL1 (32 · 235; +6) |
| Web (Vitest/jsdom) | `cd app\web && npm test` (00:02:13) | **24 arquivos · 241/241 passaram** (7,8 s) — confere com a evidência do RL2 (24 · 241; +11). Os 24 incluem `aj2-viewport.test.jsx` (WIP não commitado do AJ2, já presente no worktree quando o RL2 mediu — baseline 23 · 230); os +11 são 5 em `feed.test.jsx` + 6 em `rl2-rotulo.test.jsx` |
| Contagem por arquivo | `grep -c` no HEAD × `git show` do pai | `rolls.test.js` 8→13, `migrations.test.js` 4→5, `ws.test.js` 4→4; `feed.test.jsx` 11→16; `rl2-rotulo.test.jsx` 0→6 |
| E2E `04-ficha-vd` | **não reexecutei** | declarado pelo RL2: 5/5 desktop-1280x720 (12,2 s) e 5/5 mobile-360x800 (9,6 s) — **não reverificado** (ver §7) |
| Sonda Node (sanitização/surrogate) | script próprio + better-sqlite3 `:memory:` | `labelRolagem('a'+'😀'.repeat(31))` → 60 u, último `U+D83D`, SQLite devolve `U+FFFD`; `labelRolagem('Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel')` preserva U+2028/U+202E/U+000B/U+007F/U+0085 |
| Sonda Chromium (U+2028) | `data:` URL, `<p>` 200 px | altura 18 px = 1 linha (não quebra) → não há quebra de cartão por U+2028 |

- **Os testes pegam o defeito?** Sim. `rolls.test.js` falharia sem a coluna/sem `payload.label`/com validação frouxa (61 chars, não-string) e a asserção de `dice`/`kept`/`total`/`dc` pegava qualquer mudança no ADR-0014; `migrations.test.js:330` falharia se a 015 reescrevesse a linha antiga ou reaplicasse (ALTER duplicado quebra); `ws.test.js:182-195` pegaria o `label` não publicado a P2; `feed.test.jsx` cobre título presente/ausente/só espaços/HTML literal; `rl2-rotulo.test.jsx` cobre corpo com e sem chave e o replay da fila. Não são tautológicos.
- **Ressalva de horário:** o worktree é compartilhado. `app\server\migrations\016-push.sql` (WIP do card PUSH) foi criado às **00:05:42**, depois da minha corrida do servidor (00:02:02, sem ele); reexecutar `npm test` agora no worktree sujo pegaria WIP alheio (16 vs 15 arquivos em `migrations.test.js`) — não reexecutei de novo de propósito. Meus números valem para o HEAD `f900f4d` sem esse WIP.

---

## 7 · HEAD, números e o que não verifiquei

- **HEAD revisado:** `f900f4ddecad5ebd30b0170d86e397d34d29b5bc`; o código do RL é `9229808` (RL2) + `dab1616` (RL1); `git diff 9229808..f900f4d` só toca `18-pt2-traducao.spec.mjs` e `fixpt-c.md`.
- **Números:** server **32 arquivos · 235/235**; web **24 arquivos · 241/241** (inclui o WIP `aj2-viewport.test.jsx`, 7 testes); +6 no servidor e +11 no web conferidos contra `git show` do pai; 015 aplicada do zero (15 migrações) e sobre 014 com rolagem.
- **Não verifiquei:** e2e `04-ficha-vd` e a suíte e2e completa (o build do e2e sai do worktree sujo — `main.jsx`/`viewport.js` do AJ2 e o WIP do PUSH — e não corresponderia a HEAD; ficam declarados 5/5 + 5/5 e 148 na evidência, **não reverificados**); `npm run lint:i18n` do servidor (RL1 declara 198/198; snapshot `20cab21f…` não foi tocado nos dois commits — `git show --stat` não lista `catalog\`); renderização real a 360 px de um rótulo de 60 chars sem espaços (o CSS tem `overflow-wrap: anywhere`, mas não medi layout — só leitura); leitor de tela real; iOS/Safari/Android; o overlay PT em cima de rótulo com `lang="pt-BR"` (o rótulo não passa pelo overlay — só leitura); troca de tema nos dois temas para a cor do rótulo (token `--cor-texto` sobre `--cor-superficie-1` é coberto pelo teste de contraste existente, que passou).
- **Worktree:** sujo por outros cards (PUSH: `016-push.sql`, `push.js`, `app.js`, `config.js`, `ws.js`, `push.route.js`; AJ2: `main.jsx`, `viewport.js`, `aj2-viewport.test.jsx`, `helpers/oclusao.mjs`, `13-exclusao.spec.mjs`; `16-rolagem.spec.mjs`/`ux\28-sessions\`), intocado por mim.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\rl1-roll-label.md
 -> RL1: evidência do servidor (migração 015, regras do label, testes 32·235)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\rl2-roll-label.md
 -> RL2: evidência do web (exibição, envio, fila offline, testes 24·241, e2e)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\015-roll-label.sql
 -> :12 ALTER TABLE rolls ADD COLUMN label TEXT NULL
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\rolls.route.js
 -> :15-21 rollLabelSchema; :28-39 rollSchema (:36 label); :41-48 ROLL_SELECT; :70-73 DTO; :138-142 payload; :151-165 INSERT; :171-185 resposta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\db.js
 -> :35-46 runner pula migrações aplicadas; :48-49 foreign_key_check
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\rolls.test.js
 -> :163-276 os 5 testes RL1 (com/sem label, sanitização, retry, legado)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\migrations.test.js
 -> :330-377 teste «015 sobre banco ja migrado ate 014 COM ROLAGENS»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\ws.test.js
 -> :144 teste de audiência; :182-195 bloco RL1 (label no payload do WS)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\feed.jsx
 -> :131 rotulo; :143 <p lang="pt-BR">; :289 PendenteCard
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\context\CampaignContext.jsx
 -> :14-21 ROTULO_MAX/labelRolagem; :258-262 drenar; :335-356 rolar
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Ficha.jsx
 -> :117-132 LinhaRolagem; :191 label: rotulo; :442/:445 Acerto/Dano
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\ds.css
 -> :651 .ms-evento--rolagem .ms-rolagem__rotulo (só tokens)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\feed.test.jsx
 -> :52-90 os 5 testes RL2 do feed
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\rl2-rotulo.test.jsx
 -> :1-149 os 6 testes RL2 do envio/fila/labelRolagem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\04-ficha-vd.spec.mjs
 -> :38-40 rótulo ponta a ponta; :53-57 manual sem rótulo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> :118/:122/:124/:125/:411 §2.8/§5.4 (REV22-01/02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md · app\README.md
 -> README.md:42/:94/:95/:219/:271; app\README.md:39/:80/:109/:111/:114 (REV22-01)
```
