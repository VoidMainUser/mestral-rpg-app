# R-SEARCH · Verificação curta do FIX-SEARCH — ranking da busca pós-fase 6

- **Card:** R-SEARCH (`t_b629d0bd`; DESTINO `app\docs\fase-b\revisao-search.md`) · **Data:** 2027-01-01 (America/Sao_Paulo).
- **HEAD revisado (objeto):** `99d265234691edde75b6c1348f3bfd8e2237d4cc` — «fix(server): ranking da busca — nome exato vence nome mais longo contendo o termo (fase 6)» (FIX-SEARCH, `t_5f30f5e5`; pai `fdbe6ace3c499ac32b05737cf88ee10e2b8f4c62`, «docs(review): re-review do FIX-PT-H (fase 6) — nota de HEAD»). Era o HEAD no início da conferência e continuou sendo até o commit desta revisão (ver §8). **Worktree compartilhado:** 12 caminhos modificados de outro(s) card(s) em `app\web\**` e `app\e2e\**` + `evidencia\pos-fase-b\fix-r3.md` não rastreado — não lidos nem tocados; `app\server`, `app\docs` e a evidência do FIX-SEARCH estavam limpos no status.
- **Escopo:** verificação curta do FIX-SEARCH (ranking da busca): evidência `evidencia\pos-fase-b\fix-search.md`, diff `99d2652`, testes e sondas no catálogo real (929 entradas de overlay / 1326 registros). Nada corrigido; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** `git show 99d2652` + `--numstat`; leitura de `app\server\src\catalog.js` (linhas no HEAD), dos 2 testes e da evidência; `cd app\server && npm test`; `node scripts\i18n-lint.mjs` e `catalog-ptbr.mjs --check`; probe `node` próprio com **as duas versões lado a lado** — módulo do HEAD (`app\server\src\catalog.js`) × cópia em scratch com `git show 99d2652^:app\server\src\catalog.js` (mesmos `catalog-aliases.js`), `catalogDir` real —: 21 consultas (as 6 do card + regressões da evidência), varredura das **144** (126 chaves de `PT_ALIASES` + 18 termos EN) e **968** consultas compostas (600 pares aleatórios de tokens das chaves + `<chave>`, `<chave> azul`, `grande <chave>`), comparando `total` e ordem completa (`limit 50/200`); contagem própria das entradas sem `nomePt` no overlay e das entradas alcançáveis pela faixa nova.

---

## 1 · Veredito: **APROVADO**

**0 achados `REV39-xx` · 0 abertos · 0 bloqueadores · 4 observações de documentação da evidência (baixa prioridade; não bloqueiam — §6).**

O diff `99d2652` faz exatamente o que a evidência declara: `git show --numstat` = `app/server/src/catalog.js` **64/35** · `test/catalog-i18n.test.js` **74/9** · `test/catalog.test.js` **19/0** · `evidencia/pos-fase-b/fix-search.md` **77/0** (4 arquivos, +234/−44). **Zero** alteração em `app/server/catalog/**` (overlay, snapshot, manifesto, glossário), `src/catalog-aliases.js`, `scripts/**`, `app\web`, `app\e2e`. A mudança é só de pontuação: `translated: ptParts.length > 0` no índice (`catalog.js:225`), `SCORE` nomeado/congelado com a faixa nova `ALIAS_EXACT_TRANSLATED: 4` (`:294-308`), `scoreEntry` e `scoreEntryWithAliases` migrados para `SCORE.*` com os mesmos valores antigos onde nada devia mudar (`:310-323`, `:328-341`), `NAME_MATCH_MAX_SCORE = SCORE.EN_NAME_INCLUDES` (2, `:346`) e `hasNameMatch` (`:420`) intactos. As 6 sondas do card batem; a varredura própria reproduz a evidência (**144** consultas: totais idênticos, ordem muda em **3**), e a varredura ampliada de compostas (**968**) só mostra a mesma direção (registro traduzido à frente de `magic-items`/`classes` não traduzidos). **`npm test`: 35 arquivos · 325/325**; `i18n-lint` 929/929 e `catalog-ptbr --check` 929/929, exit 0. As 4 observações são números/rótulos da **evidência** (não do produto nem dos testes).

---

## 2 · O que mudou no código (conferência linha a linha, HEAD `99d2652`)

| `arquivo:linha` | Mudança | Conferência |
|---|---|---|
| `app\server\src\catalog.js:225` | campo novo `translated: ptParts.length > 0` no objeto do índice | `true` nas **929** entradas do overlay; `false` nas **397** restantes (1326 − 929). Nenhuma entrada do overlay tem `ptParts` vazio (as 41 sem `nomePt` têm `descricaoPt` ou `campos`). Na prática o flag = «está no overlay»; o comentário `:222-224` descreve o efeito |
| `app\server\src\catalog.js:294-308` | `SCORE` congelado (`Object.freeze`) com 13 faixas | valores: EN 0–2 (iguais), PT exato 3 (igual), **`ALIAS_EXACT_TRANSLATED` 4 (novo)**, PT prefixo/inclusão 5–6 (eram 4–5), alias 7–9 (eram 6–8; exato sem tradução = 7), texto 10–12 (eram 9–11) — igual à tabela da evidência §2 |
| `:310-323` (`scoreEntry`) | literais → `SCORE.*` | mesma ordem de testes e mesmos valores relativos; nenhum ramo novo |
| `:328-341` (`scoreEntryWithAliases`) | `nameNorm === needle`: `translated ? 4 : 7`; prefixo/inclusão 8/9; texto 12 | só o acerto **exato** ramifica por `translated`; os demais são os antigos 7/8/11 + 1 de offset |
| `:343-346` | `NAME_MATCH_MAX_SCORE = SCORE.EN_NAME_INCLUDES` | valor **2** (= literal antigo); `hasNameMatch` `:420` inalterado → fallback de alias só roda sem nome EN direto; busca EN não muda |
| `:269-293` | comentário com a tabela de faixas + REV31-01 + FIX-SEARCH | confere com o código |

- **Alcance da faixa 4:** 67 entradas têm `translated` e `nameNorm` exatamente igual a algum valor de `PT_ALIASES` (ex.: `spells/fireball`, `spells/shield`, `spells/cure-wounds`, `equipment/shield`, `conditions/prone`, `species/dwarf`, `equipment/dagger`). Só chegam a 4 via fallback de alias (`hasNameMatch === false`) e nunca quando já entraram em `matched` por acerto direto (`seen`, `:427-430`).
- **Regra preservada:** acerto de **nome PT exato** (3) continua vencendo qualquer alias (4–9) — é o que segura `equipment/shield` em 1º no «escudo» (REV31-01). Registro **sem** tradução (`magic-items/*`, `classes/*`…) segue com alias exato em **7** → atrás de todo nome PT (3–6), como o REV31-01 pede.
- **Testes (diff):** 1 `it` novo em `test\catalog-i18n.test.js:356-413` (16 `expect`: `bola de fogo` 1º/2º + `total 18`; `type=spells` `total 2` e `fireball` 1º; `Bola de Fogo`/`BOLA DE FOGO`; `curar ferimentos`; `caido`; `palavra curativa`; `escudo`; EN `fireball` global e `type=spells`; `wish`), o bloco `escudo` `:281-305` atualizado (2 expectativas trocadas, **+2** novas — `spells/shield` em 2º e `magic-items/shield` depois de `shield-of-faith` —, 0 removidas; 10 `expect`), o bloco de regressões `:331-354` com as 2 expectativas do «bola de fogo» invertidas (era o registro do defeito; resto intocado) e 1 `it` de contrato HTTP novo em `test\catalog.test.js:128-145` (4 `expect`: 200, `query`, `results[0]`/`results[1]`). As linhas citadas na evidência §4 (`:356-413`, `:281-305`, `:331-354`, `:128-146`) batem com o HEAD (o `it` HTTP termina em `:145`, linha `:146` em branco).

---

## 3 · Sondas pedidas pelo card (catálogo real, HEAD `99d2652`)

| Consulta | Esperado (card) | Medido (probe próprio) | |
|---|---|---|---|
| `bola de fogo` | `spells/fireball` 1º | `total 18` — `spells/fireball` (`name:'Fireball'`, `nomePt:null`) > `spells/delayed-blast-fireball` («Bola de Fogo com Atraso») > `magic-items/necklace-of-fireballs` > `magic-items/wand-of-fireballs` > `magic-items/hat-of-many-spells` | ✓ |
| `escudo` | `equipment/shield` 1º | `total 41` — `equipment/shield` («Escudo») > `spells/shield` > `spells/fire-shield` > `spells/shield-of-faith` > `monsters/shield-guardian` > `magic-items/shield` | ✓ |
| `caido` (e `caído`) | `conditions/prone` | `total 93` — `conditions/prone` («Caído») em 1º; idêntico ao antes | ✓ |
| `wish` | `spells/wish` | `total 17` — `spells/wish` (`nomePt:'Desejo'`) em 1º; idêntico ao antes | ✓ |
| `fireball` (EN) | `spells/fireball` 1º | `total 18` — `spells/fireball` 1º; `type=spells` `total 2`, `fireball` 1º; idêntico ao antes | ✓ |
| `bola` (parcial) | sem quebras | `total 2` — `spells/delayed-blast-fireball` > `spells/vitriolic-sphere`; **bit a bit igual** ao antes | ✓ |

Extras (todos conferidos, antes × depois): `Bola de Fogo` / `BOLA DE FOGO` → `fireball` 1º (normalização ok); `bola de fogo` + `type=spells` → `total 2`, `fireball` > `delayed-blast-fireball`; `curar ferimentos` → `cure-wounds` > `mass-cure-wounds` (`total 13`, mudou — mesmo critério, declarado); `palavra curativa` → `healing-word`; `desejo` → `wish`; `armadura` → top-8 `mage-armor`, `hide-armor`, `leather-armor`, `padded-armor`, `plate-armor`, `splint-armor`, `studded-leather-armor`, `monsters/animated-armor` (+ `half-plate-armor` 9º, `magic-items/armor` 10º) — **igual ao antes**; `fogo` top-12 igual; `meia` → `equipment/half-plate-armor`; `escudo` + `type=equipment` → `equipment/shield` 1º (`total 4`); EN `shield` → `spells/shield` > `magic-items/shield` > `equipment/shield` (igual); EN `armor` → `magic-items/armor` 1º (igual); EN `prone` → `conditions/prone` (igual).

---

## 4 · Antes × depois com as duas versões do módulo (probe próprio)

| Conjunto | Consultas | `total` diferente | Ordem diferente |
|---|---:|---:|---|
| chaves de `PT_ALIASES` (126) + 18 termos EN | 144 | **0** | **3** — `bola de fogo` (`fireball` ↑, faixa 4 > 5), `curar ferimentos` (`cure-wounds` ↑, idem) e `escudo` (`spells/shield` vai a 2º: faixa 4 > 5; os demais descem 1 posição) |
| compostas (600 pares aleatórios de tokens + 126×3 variações) | 968 | **0** | **40** — todas na mesma direção: registro `translated` com nome EN = termo de alias exato (inclusive quando o termo vem da expansão por token, ex.: `surdo escudo` → `shield`/`deafened`) sobe à frente dos não traduzidos (`magic-items/*`, `classes/*`, que passam de 6 a 7) e de empates da faixa 4; **em nenhuma** um acerto de nome EN (0–2) ou de nome PT exato (3) perde posição |

A varredura de 144 reproduz o número da evidência (`fix-search.md:46`: «a ordem muda em 3 … 141 consultas com ordem bit a bit igual»; totais idênticos nas 144). A varredura de compostas é **extensão minha** (a evidência não a declara): mostra que a promoção também age quando o alias exato vem de expansão por tokens, sem nenhuma quebra — só o mesmo sentido do FIX.

---

## 5 · Números executados (reais, `app\server`, 2027-01-01 ~05:54–06:05)

| Comando | Resultado |
|---|---|
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** (11,52 s) — +2 em relação ao baseline 323 (o `it` novo de cada arquivo); baseline «323, com 2 falhas antigas» da evidência não re-executado do zero (ver §7) |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| Overlay × índice | 929 entradas de overlay (1.326 registros no índice); sem `nomePt`: **41** entradas no overlay (10 `spells` — 5 da lista `nomes` + `hex`/`shillelagh` + `geas`/`clone`/`tsunami` —, 31 `monsters`); `translated=true` em 929; entradas elegíveis à faixa 4: 67 |

---

## 6 · Observações — documentação da evidência (baixa prioridade; **não bloqueiam**, não são REV)

1. **`fix-search.md:15` (e `:73`) — contagem e atribuição das entradas sem `nomePt`.** «40 das 929 entradas do overlay não têm `nomePt`» → são **41** (medido no overlay: 10 `spells` + 31 `monsters`). E «7 delas são magias da lista canônica: fireball, cure-wounds, magic-missile, fire-bolt, shield, hex, shillelagh» → da lista `nomes-canonicos-EN.json` (`nomes`) são **5** (Fireball, Cure Wounds, Shield, Magic Missile, Fire Bolt; `glossario.json` regra `fase2` diz «as 5 magias da lista canônica… ficam sem nomePt»); `hex` e `shillelagh` são auto-homônimos da fase 2 (nome PT = EN, fora da lista), como `geas`/`clone`/`tsunami` da fase 6 (`glossario.json:19`, (2)). Sugestão para o próximo ajuste: «41 das 929 …: 31 monstros, 5 magias da lista canônica e 5 auto-homônimos (`hex`, `shillelagh`, `geas`, `clone`, `tsunami`)».
2. **`fix-search.md:44` — «armadura (top-8 = `mage-armor` + 7 armaduras de `equipment`…)».** O top-8 real é `spells/mage-armor` + **6** de `equipment` (hide, leather, padded, plate, splint, studded-leather) + `monsters/animated-armor` (8º, «Armadura animada»); `half-plate-armor` 9º e `magic-items/armor` 10º conferem (é o que o teste `catalog-i18n.test.js:314-324` fixa desde o PT-11). Trocar o rótulo para «`mage-armor` + 6 armaduras de `equipment` + `animated-armor`».
3. **`fix-search.md:32` — ranges de linha do `catalog.js`.** O comentário do bloco de pontuação vai de `:269` a **`:293`** (não `:292`) e `scoreEntry` é **`:310-323`** (não `:310-326`; `:324` é branco e `:325-327` é o comentário do fallback). `SCORE` `:294-308`, `scoreEntryWithAliases` `:328-341`, `NAME_MATCH_MAX_SCORE` `:346` e `hasNameMatch` `:420` conferem.
4. **`fix-search.md:57` × `:54` — contradição sobre o teste de «bola de fogo».** `:57` diz que «os do `fogo`/«bola de fogo» (alias) não precisaram mudar de expectativa — passaram sem edição», mas `:54` (e o diff) mostram que as 2 expectativas de «bola de fogo» em `catalog-i18n.test.js:331-354` **foram** invertidas. Os que de fato passaram sem edição são `:273-274` (`byAlias`, no bloco do catálogo real) e `:340-346` (`fogo`). Sugestão: «o teste do `armadura` e os de alias em `:273-274`/`fogo` em `:340-346`…».

---

## 7 · O que não verifiquei

- **`app\web` e `app\e2e`:** não rodados (fora do diff `99d2652`; o WIP de outros cards em `app\web\**`/`app\e2e\**` presente no worktree não foi lido nem tocado). Nenhuma tela nem navegador aberto.
- **Baseline «323 (2 failed | 321 passed)» da evidência §5:** não re-executado a partir de `99d2652^`; conferido por aritmética (+2 `it` novos = 325) e pelo re-review do PT-16b (que mediu 323/323).
- **As «48 consultas» de probe e a varredura das 144 da evidência:** refeitas de forma própria só nas 21 da tabela do §3 + 144 + 968 compostas; não reproduzi consulta a consulta as outras 27 do probe da evidência.
- **Catálogo `magic-items`/`classes` não traduzidos:** confirmei por amostragem no probe que esses registros ficam em 7 (ex.: `magic-items/shield` depois de `spells/shield-of-faith`); não varri todas as categorias fora do overlay.
- **`web\` do original:** não lido.

---

## 8 · HEAD e commit

- **HEAD no início:** `99d265234691edde75b6c1348f3bfd8e2237d4cc` (FIX-SEARCH). **HEAD antes deste commit:** `99d265234691edde75b6c1348f3bfd8e2237d4cc` — a main não andou durante a conferência.
- **Commit desta revisão:** `docs(review): verificacao do FIX-SEARCH` — **local, sem push**, só este arquivo (`app\docs\fase-b\revisao-search.md`; sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-search.md
 -> evidência do FIX-SEARCH: :15 causa/contagem sem nomePt · :19-32 correção e faixas · :34-46 antes→depois e varredura · :48-57 testes · :59-66 validação · :68-73 limites · observações desta revisão: :15/:73, :32, :44, :57
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :219-228 índice (`translated` :225) · :269-293 tabela de faixas · :294-308 SCORE · :310-323 scoreEntry · :328-341 scoreEntryWithAliases · :343-346 NAME_MATCH_MAX_SCORE · :386-470 searchCatalog (`hasNameMatch` :420)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-aliases.js
 -> :19-153 PT_ALIASES (126 chaves; 'bola de fogo' :24, 'escudo' :134, 'caido' :73, 'curar ferimentos' :62) · :178-190 expandAliases
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :281-305 bloco «escudo» atualizado · :307-329 bloco «armadura» (top-8) · :331-354 regressões (2 asserts invertidos) · :356-413 `it` novo FIX-SEARCH
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog.test.js
 -> :128-145 `it` HTTP novo (`GET /api/catalog/search?q=bola de fogo`)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\nomes-canonicos-EN.json
 -> `nomes` (10) e `nomePtAprovado` (Shield→Escudo) — base da observação 1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regra `fase2` (5 magias da lista canônica) e :19 `regras.fase6` (2) (geas/clone/tsunami; hex/shillelagh) — observação 1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> snapshot EN (1.966.533 B, sha 20cab21f…, intocado)
```
