# Evidência — FIX-MON-UI · Ficha de monstro: `special_abilities` no texto EN e no bloco PT (REV34-01/07)

- **Card:** FIX-MON-UI (`t_5b32a910`) · **Data:** 01/01/2027 (America/Sao_Paulo) · **DESTINO:** `evidencia\pos-fase-b\fix-mon-ui.md`.
- **Achados atendidos:** **REV34-01** (Atrito) e **REV34-07** (Polimento) — `app\docs\fase-b\traducao-srd\revisao-fase4.md:22-25` e `:52-55`; reabertos como **Observação 3** do PT-14 (`app\docs\fase-b\traducao-srd\revisao-fase5c.md:121`) com 159 `special_abilities` em 71 monstros só em PT no «Ver original em inglês».
- **HEAD antes:** `2e09852` («docs(review): revisao da fase 5c da traducao PT-BR»). **HEAD depois:** commit local `fix(web): habilidades especiais dos monstros (EN+PT) e rotulo` — **sem push**.
- **Escopo:** `app\web\src\screens\Biblioteca.jsx` (`textoSrd`/`ROTULO_BLOCO_PT`), `app\web\test\fix-mon-ui.test.jsx` (novo), `app\e2e\tests\18-pt2-traducao.spec.mjs` (+1 teste) e esta evidência. **Não toquei** `app\server\`, `ux\`, `web\` do original (nunca lido); sem `kanban_create`; sem push.
- **Não refeito / intocado:** `blocosPt` (já montava 1 bloco por path de `campos` e usava o nome EN do item) — o path `special_abilities[i].desc` já casava o regex `^([a-z_]+)\[(\d+)\]\.(?:desc|description)$`; CSS, overlay, snapshot, `manifest.pt-BR.json` e `catalog-i18n` intactos.

## 1 · REV34 → corrigido → como verificar

| # | Sev | Corrigido | Como verificar |
|---|---|---|---|
| **REV34-01** | Atrito | `Biblioteca.jsx:76-113` (`textoSrd`, ramo statblock): (a) o guard do ramo aceita `record.special_abilities` (`:81`); (b) `bloco('Special Abilities', record.special_abilities)` **antes** de `Actions` (`:107`) — o monstro do SRD 5.2.1 não tem `traits` (0 de 341 registros; 207 têm `special_abilities`), então `bloco('Traits', record.traits)` nunca disparava; (c) atributos do formato 5.2.1 (`record.strength`…`charisma`, `:86-91`; 341/341 monstros), `Senses:` (`:92-95`) e `Languages:` (`:96`) no cabeçalho do texto EN. O cartão PT segue à direita/abaixo (mesmo `<section class="cat-pt">`), com o **nome canônico EN** do item sempre visível no rótulo do bloco. | Unidade (`app\web\test\fix-mon-ui.test.jsx`, dados REAIS de snapshot+overlay): «aboleth (dados reais): o cartão PT abre por «Habilidades especiais · Amphibious» e o «Ver original em inglês» traz o bloco EN «Special Abilities»» (EN com `- Amphibious. The aboleth can breathe air and water.`, `- Legendary Resistance. …`, `STR 21 DEX 9 CON 15 INT 18 WIS 15 CHA 18`, `Senses: darkvision 120 ft., passive Perception 20`, `Languages: Deep Speech; telepathy 120 ft.`, ordem `CHA 18` < `Special Abilities` < `\nActions`); «monstro sem tradução (sem cartão PT)» (o cartão «Texto do SRD (inglês)» já traz `Special Abilities`); «sem `special_abilities` no registro, não imprime o bloco nem o título vazio». Contrato de dados: «os 353 campos special_abilities do overlay (207 monstros) casam o regex do bloco e têm nome+desc EN no snapshot» (353 = 194/136 fase 4 + 159/71 fase 5c; 0 path fora do regex; 0 item sem `name`/`desc`). e2e: `18-pt2-traducao.spec.mjs:167` (aboleth real, desktop 1280 e mobile 360). |
| **REV34-07** | Polimento | `Biblioteca.jsx:181-191` (`ROTULO_BLOCO_PT`), `:185` `special_abilities: 'Habilidades especiais'` (era «Ações especiais»), rótulo indicado pelo próprio R-PT12 (`revisao-fase4.md:55`) e o usado no corpo deste card. O comentário de `blocosPt` (`:195`) segue com o exemplo «Ações · Tentacle» (a lógica de `blocosPt` `:197-213` não mudou); os 5 arrays do overlay têm rótulo próprio: `special_abilities` «Habilidades especiais», `actions` «Ações», `bonus_actions` «Ações bônus», `reactions` «Reações», `legendary_actions` «Ações lendárias». | Unidade: «cada bloco estruturado tem rótulo próprio (special_abilities → «Habilidades especiais»)» — 5 rótulos na ordem (`Habilidades especiais · Amphibious`, `Ações · Tentacle`, `Ações bônus · Rush`, `Reações · Parry`, `Ações lendárias · Tail`), **`document.body.textContent` sem «Ações especiais»**, e os 5 títulos EN no original (`\nSpecial Abilities\n`, `\nActions\n`, `\nBonus Actions\n`, `\nReactions\n`, `\nLegendary Actions\n`). e2e: `18-pt2-traducao.spec.mjs:167` — `h3` «Habilidades especiais · Amphibious» e «Habilidades especiais · Legendary Resistance», `main` sem «Ações especiais». |

**Total: 2 de 2 achados (`REV34-01`, `REV34-07`) corrigidos em `app\web\` + testes unit/e2e.** O rótulo fica alinhado ao EN que o mesmo cartão imprime («Special Abilities» ↔ «Habilidades especiais»).

## 2 · Arquivos alterados

| Arquivo | Delta |
|---|---|
| `app\web\src\screens\Biblioteca.jsx` | +20/−6: `textoSrd` (guard + `bloco('Special Abilities', record.special_abilities)` antes de `Actions`; atributos 5.2.1, `Senses:`, `Languages:`); `ROTULO_BLOCO_PT.special_abilities` «Ações especiais» → «Habilidades especiais». |
| `app\web\test\fix-mon-ui.test.jsx` | **novo** — 5 testes em 3 `describe` (REV34-01 ×3 com dados reais de aboleth; REV34-07 ×1 com os 5 arrays; contrato de dados do overlay ×1). |
| `app\e2e\tests\18-pt2-traducao.spec.mjs` | +35 linhas: 1 teste novo (`:167`, aboleth real: bloco PT com rótulo aprovado + original EN com «Special Abilities»), roda nos 2 projetos. |
| `evidencia\pos-fase-b\fix-mon-ui.md` | este arquivo. |

## 3 · Testes (números reais das corridas)

- **`cd app\web && npm test`** → **32 arquivos · 387/387** (13,8 s). Antes do card (HEAD `2e09852`): 31 arquivos · 382/382. O arquivo novo sozinho: `npx vitest run test/fix-mon-ui.test.jsx` → **5/5** (2,4 s).
  - **Flaky alheio observado:** numa 2ª corrida da suíte completa (com o `e2e` de outro worker rodando junto) `test/beta-q2.test.jsx` («com snapshot: rede fora → reabre o último usuário/campanhas do aparelho») falhou 1× (386/387); isolado → **7/7** e a 3ª corrida completa → **387/387**. Não é do meu diff (o arquivo/caminho não passa por `Biblioteca.jsx`).
- **`cd app\e2e && npx playwright test tests/18-pt2-traducao.spec.mjs -g "special_abilities" --project=desktop-1280x720`** → **1/1** (8,4 s; primeiro run, com build fresco do `app\web` pelo `global-setup` — `npm run build` da raiz de `app\`).
- **`cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs`** (2 projetos) → **14/14** (33,2 s) = 7 testes × 2 viewports (antes 6 × 2 = 12). O teste novo passa em desktop-1280x720 e mobile-360x800, com `expectNoHorizontalOverflow`.
- **Prova do defeito (implementação ANTIGA de `textoSrd` extraída do HEAD, rodada sobre o `monsters/aboleth` REAL do snapshot):**
  - `ROTULO_BLOCO_PT.special_abilities @HEAD: "Ações especiais"`;
  - saída antiga tem «Special Abilities»? **false** · «Amphibious»? **false** · «STR »? **false** · «Senses»? **false**;
  - saída antiga: `Aboleth — Large, aberration, lawful evil` / `AC 17 · HP 150 (20d10) · Speed 10 ft., swim 40 ft.` / (nada de habilidades/atributos/sentidos) / `Actions…`. Probe: `fix-mon-ui-probe.mjs` (scratch), script de extração por `git show HEAD:app/web/src/screens/Biblioteca.jsx` + `new Function`.
- **Contagens conferidas por script** (snapshot `srd-5.2.1.json` × overlay `catalog.pt-BR.json`): monstros 341 · com `special_abilities` (registro) **207** · 0 com `traits` · campos do overlay por bloco: `special_abilities` **353**, `actions` 838, `bonus_actions` 89, `reactions` 23, `legendary_actions` 87 · `special_abilities` por monstro: **353 em 207** (fase 4: 194 em 136; fase 5c, CR > 5: **159 em 71**) · 0 path fora do regex `^([a-z_]+)\[(\d+)\]\.(?:desc|description)$` · 0 item sem `name`/`desc` EN.

## 4 · Decisões e notas

- **Rótulo (REV34-07):** o R-PT12 oferece «Habilidades especiais» (ou «Traços»). Escolhido **«Habilidades especiais»** — é o primeiro do review, é o nome com que o próprio PT-14/Observação 3 e este card se referem ao bloco, e é a tradução direta do título EN que o cartão passa a imprimir («Special Abilities»). «Traços» fica reservado ao campo `traits` do statblock de NPC (`app\web\src\screens\Ficha.jsx:478`, `app\web\src\ficha\dados.js:141`, wireframes `ux\04`, protótipo `ux\07`) — onde `statblock-schema.js:264` copia `special_abilities → traits` — para não confundir o bloco do catálogo (EN «Special Abilities») com o bloco da ficha de NPC (EN «Traits», PT «Traços»). Não toquei `ux\`.
- **Título EN do bloco (REV34-01):** `bloco('Special Abilities', record.special_abilities)`, literal da «Correção mínima» do review (`revisao-fase4.md:25`), e a ordem dele (antes de `Actions`) — é a ordem do statblock 5.2.1 e a mesma do cartão PT (overlay começa por `special_abilities[i]`).
- **`Traits` mantido para `record.traits`:** o `bloco('Traits', record.traits)` continua no `textoSrd` para registros que tenham esse array (formato antigo); nos monstros 5.2.1 ele é no-op (0/341 têm `traits`).
- **Atributos/sentidos/idiomas:** a «Correção mínima» do REV34-01 pede ler os atributos do formato 5.2.1 (`record.strength ?? record.abilities?.str`, …) e lista `senses`/`languages` como opcionais; implementei os três (atributos com fallback `record.abilities`; `senses` formatado `darkvision 120 ft., passive Perception 20`; `languages` string). **Não** entrou a lista estruturada `actions[i].spellcasting.spells` (3 monstros; "opcionalmente" no review; dado mecânico estruturado — a Observação 2 do PT-14 já registra que ela fica em EN; e o PT também não a traduz, só o `desc`). Fica registrado como pendência opcional, não como bloqueio do REV34-01.
- **`blocosPt` sem mudança de lógica:** o bloco PT de `special_abilities` já era montado (1 bloco por path de `i18n.campos`, rótulo «`ROTULO_BLOCO_PT[bloco]` · `item.name` EN»); o conserto de UI era o rótulo + o EN que faltava no `textoSrd`.
- **`git status` dos meus:** `app\web\src\screens\Biblioteca.jsx`, `app\web\test\fix-mon-ui.test.jsx` (novo), `app\e2e\tests\18-pt2-traducao.spec.mjs`, `evidencia\pos-fase-b\fix-mon-ui.md`. O `git status` do workspace mostra também `app\server\catalog\pt-BR\{catalog.pt-BR,glossario,manifest.pt-BR}.json` e `evidencia\pos-fase-b\pt13-fase5*` — de **outro card** (polimento REV37 no overlay, só strings; contagens de `special_abilities` inalteradas) — **não** staged nem commitados por mim.
- **Hotspot:** `app\e2e\.e2e-state.json` (porta/PID compartilhados) — rodei os e2e em sequência, sem concorrer com outra corrida; sem colisão observada.
- **Commit:** local, `fix(web): habilidades especiais dos monstros (EN+PT) e rotulo` — **sem push** (o DEP-R3 pode estar empurrando a main).

## 5 · O que NÃO verifiquei

- **Suíte e2e completa** (20 specs): não rodada — só `18-pt2-traducao.spec.mjs` (2 projetos). `16-rolagem.spec.mjs:379` só usa a rota `monsters/aboleth` como rota genérica (sem assert de texto).
- **Leitor de tela real** (NVDA/VoiceOver) e zoom 200 %: não testados; os `h3.cat-pt__rotulo` são os mesmos headings que os outros blocos já usavam (sem mudança de estrutura/ARIA).
- **Specs de ficha de NPC (`04-ficha-vd`, `07-biblioteca-tema-offline`)**: não rodadas; nenhum código de ficha de NPC foi tocado (`Ficha.jsx` intacto).
- **Demais blocos do `textoSrd` fora do escopo** (`spellcasting.spells`, `proficiencies`/`savingThrows`): não impressos, como antes (opcional no review).
- **Tema claro no e2e novo:** não repetido (o CSS não mudou neste card; o tema claro do cartão PT é coberto pelos testes 1 e 7 do mesmo spec).

SOURCES (navegação)
- `app\docs\fase-b\traducao-srd\revisao-fase4.md` → REV34-01 (`:22-25`) e REV34-07 (`:52-55`) originais, com arquivo:linha.
- `app\docs\fase-b\traducao-srd\revisao-fase5c.md` → Observação 3 (`:121`): REV34-01/07 seguem abertos no produto, 159 em 71 monstros.
- `app\web\src\screens\Biblioteca.jsx` → `textoSrd` (`:76-113`), `ROTULO_BLOCO_PT` (`:181-191`), `blocosPt` (`:197-213`), ficha (`RegistroCatalogo`).
- `app\web\test\fix-mon-ui.test.jsx` → 5 testes do card (dados reais de snapshot+overlay).
- `app\e2e\tests\18-pt2-traducao.spec.mjs` → teste `:167` (aboleth real, 2 projetos).
- `app\server\catalog\pt-BR\catalog.pt-BR.json` → paths `special_abilities[i].desc` (353 campos; só leitura).
