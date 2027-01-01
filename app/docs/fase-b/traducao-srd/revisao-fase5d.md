# R-PT-G · Verificação curta do FIX-PT-G — confirmar `REV37-01…05` (fase 5c da tradução PT-BR)

- **Card:** R-PT-G (`t_827e546c`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase5d.md`) · **Data:** 2027-01-01.
- **HEAD revisado (objeto):** `9f036f87b8aab39c925f6fb2390ada9fab242293` — «fix(catalog): polimentos da revisao PT-14 (fase 5c)» (FIX-PT-G; pai `ae3815e`, do card FIX-MON-UI, só `app\web`/`app\e2e`/evidência). Era o HEAD no início da conferência. Durante a revisão a main andou **1 commit alheio**: `f81e691` «docs(review): verificacao do FIX-MON-UI» (só `app/docs/fase-b/revisao-mon-ui.md`; `git diff 9f036f8..f81e691 -- app/server/catalog/pt-BR` = **vazio**). HEAD ao fim (antes deste commit): `f81e691d307e4be0b329423c52e06d2499f49dc7`; worktree limpo.
- **Escopo:** verificação curta dos 5 achados `REV37-01…05` de `revisao-fase5c.md` (PT-14: 0 B · 0 A · 5 P) contra o commit `9f036f8`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-fase5c.md`, `evidencia\pos-fase-b\fixpt-g.md`, `evidencia\pos-fase-b\pt13-fase5.md` e da pirâmide; `git show 9f036f8` (diff completo de overlay, glossário, manifesto e evidência) e `git show --numstat`; parse próprio do diff (Python) — 19 pares `-`/`+`, campo por campo, com `id`/path pelo número de linha no HEAD; comparação JSON completa `9f036f8^` × `9f036f8` (chaves, ordem, `nomePt`, campos); paridade EN×PT dos 19 campos (dados `\d+d\d+`, números, `**`, `\n`, `*`, `; + / : — ( ) "`, ponto final); contagens de frases no overlay (773 entradas, 1.449 campos; 1.390 de monstro); scan de nomes de `equipment` no corpo dos 341 monstros; `sha256sum` próprio (disco e `git show <rev>:<path>`); leitura das linhas editadas da evidência; execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check` e `cd app\server && npm test`.

---

## 1 · Veredito: **APROVADO**

**5/5 `REV37-xx` CORRIGIDOS · 0 AINDA ABERTO · 0 achados novos.**

O diff `9f036f8` faz exatamente o que a evidência declara: `git show --numstat` = `catalog.pt-BR.json` **19/19** · `glossario.json` **1/1** (`regras.fase5` (12)) · `manifest.pt-BR.json` **2/2** · evidência (`fixpt-g.md` +124, `fixpt-g/**` +74, `pt13-fase5.md` 7/5, `00-index.md` 1/1, `resumo-docs.md` 1/1, `mapa-codigo-doc.md` 1/1, `amostras-e-anomalias.md` 8/6, `validacao.md` 5/3). **Zero** alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `nomes-canonicos-EN.json` ou `srd-5.2.1.json`. Meu parse do overlay confirma **19 campos alterados em 19 entradas de monstro** (nada mais: chaves, ordem e `nomePt` idênticos; 19/19 line numbers citados batem com o HEAD), **paridade 19/19** (dados, números, `**`, `\n`, `*`, pontuação) e **0 campo igual ao EN**. As fórmulas pós-fix batem com o precedente da fase 4 e as contagens da evidência se reproduzem (abaixo). Manifesto, sha/bytes LF e validador coerentes; lint 773/773, validador 773/773, servidor 35/35 · 323/323.

---

## 2 · Por achado (`REV37-01…05`)

### 2.1 · REV37-01 · nome de arma no corpo → **EN** (5 strings) — **CORRIGIDO**
Regra escolhida: **(a) EN no corpo** (`regras.fase5` (12)(a), `glossario.json:18`). Os 5 campos alterados, todos com o `name` EN do bloco de ação no corpo:

| `arquivo:linha` | `id` · campo | antes → depois |
|---|---|---|
| `catalog.pt-BR.json:4127` | `monsters/assassin` `actions[0].desc` (5c) | «Espada curta ou Besta leve» → «**Shortsword ou Light Crossbow**» |
| `:1911` | `monsters/bandit-captain` `actions[0].desc` (fase 4) | «Cimitarra e Pistola» → «**Scimitar e Pistol**» |
| `:2082` | `monsters/centaur-trooper` `actions[0].desc` (fase 4) | «Pique ou Arco longo» → «**Pike ou Longbow**» |
| `:3088` | `monsters/pirate` `actions[0].desc` (fase 4) | «ataques de Adaga» → «ataques de **Dagger**» |
| `:3116` | `monsters/priest` `actions[0].desc` (fase 4) | «Maça ou Radiant Flame» → «**Mace** ou Radiant Flame» |

- **Inalterados (já EN):** `:3267` `monsters/scout` «usando Shortsword e Longbow…» e `:4502` `monsters/pirate-captain` «usando Rapier ou Pistol…» — conferidos no HEAD.
- **Exceção preservada:** «Água benta» segue PT em `monsters/lemure` `special_abilities[0].desc` e `monsters/vrock` `actions[2].desc` (2 campos).
- **Scan próprio (341 monstros, 1.390 campos):** `nomePt` capitalizado de arma no corpo fora de «Água benta» = **0** (o único token «Glaive» é o `name` EN «Infernal Glaive» em `monsters/bearded-devil` `actions[0].desc`; `equipment/glaive` tem `nomePt` «Glaive», que já é EN da fase 3). Nomes EN de `equipment` no corpo: **52 campos distintos · 66 pares (campo×nome) · 48 monstros** no HEAD, contra **47 · 58 · 43** em `9f036f8^` — o delta (+5/+5) é exatamente as 5 strings acima. A evidência chama «66 campos em 48 monstros» (antes «58 em 43»): os 48/43 monstros e o delta conferem; 66/58 são **pares campo×nome** (52/47 campos distintos) — ver Observação 1.
- **PT-14 impreciso, FIX certo:** o REV37-01 dizia que só `bandit-captain` e `centaur-trooper` traduziam na fase 4; o diff (`-`) mostra que `pirate` («Adaga») e `priest` («Maça») também traduziam — o FIX achou e alinhou os 4 (`fixpt-g.md` §5 registra).

### 2.2 · REV37-02 · «possibly causing it to miss» (2 strings) — **CORRIGIDO**

| `arquivo:linha` | `id` · campo | antes → depois |
|---|---|---|
| `catalog.pt-BR.json:4447` | `monsters/marilith` `reactions[0].desc` | «possivelmente fazendo**-o** errar» → «possivelmente fazendo **o ataque** errar» |
| `:4577` | `monsters/shield-guardian` `reactions[0].desc` | «…fazendo**-o** errar, até o início…» → «…fazendo **o ataque** errar, até o início…» |

Contagens no overlay (meu script): «possivelmente fazendo-o errar» **0**; «possivelmente fazendo o ataque errar» **9** = fase 4 (`:1914` bandit-captain, `:2587` gladiator, `:2850` knight, `:3006` noble, `:3579` warrior-veteran) + `:4280` erinyes + `:4505` pirate-captain + os 2 corrigidos. Confere com `fixpt-g.md` §2.2.

### 2.3 · REV37-03 · 5 fórmulas alinhadas ao precedente da fase 4 (11 strings + 1 da mesma família) — **CORRIGIDO**
Verifiquei que o EN é idêntico nas famílias (dado do `srd-5.2.1.json`) e que o PT pós-fix usa a mesma fórmula da referência da fase 4:

| Família (EN idêntico) | campos alterados (`catalog.pt-BR.json`) | depois (= fase 4) | contagem pós-fix (meu script) |
|---|---|---|---|
| Bite — EN «…decreases by an amount equal to the Necrotic damage taken, and the vampire regains Hit Points equal to that amount.» (3×) | `:4709` `vampire-bat` `actions[0]`; `:4746` `vampire-vampire` `actions[2]` | «em uma **quantidade** … iguais a essa **quantidade**» (= `:3530` `vampire-spawn`) | «em um valor igual ao dano necrótico» **0** · «iguais a esse valor» **0** · «em uma quantidade igual ao dano necrótico» **3** · «iguais a essa quantidade» **3** |
| Ice Walk — EN «…icy surfaces … Difficult Terrain composed of ice or snow doesn’t cost it extra movement.» (4×) | `:3962` `adult-white-dragon`, `:4102` `ancient-white-dragon`, `:4854` `young-white-dragon` `special_abilities[0]` | «superfícies **congeladas** … **não custa movimento extra a ele**» (= `:3744` `white-dragon-wyrmling`) | «superfícies geladas» **0** / «superfícies congeladas» **4** · «não lhe custa» **0** / «não custa movimento extra a ele» **4** |
| `turns to dust` (criatura) — EN «A creature dies and turns to dust if reduced to 0 Hit Points by this attack.» (2×) | `:4467` `mummy-lord` `actions[1]` | «…morre e **vira poeira** se for reduzida…» (= `:2976` `mummy`) | «se transforma em pó» **0** · «vira poeira» **2** (`mummy`, `mummy-lord`) |
| `turns to dust` (objeto) — EN «…turns to dust if reduced to 0 Hit Points…» (2×) | `:2985` `night-hag` `special_abilities[2]` (extra, mesma família) | «se transforma em **poeira**» (= `erinyes` `special_abilities[2]`) | «se transforma em poeira» **2** (`night-hag`, `erinyes`) |
| `Other than its size` — EN «Other than its size, its game statistics are the same in each form.» (2×) | `:4494` `oni` `actions[3]` | «**Além do tamanho**, suas estatísticas…» (= `:2990` `night-hag` `bonus_actions[0]`) | «Exceto pelo tamanho» **0** · «Além do tamanho» **2** |
| `has the Paralyzed condition, and it repeats the save` — EN idêntico (5×) | `:3952` `adult-silver-dragon`, `:4092` `ancient-silver-dragon`, `:4848` `young-silver-dragon` `actions[3]`; `:4617` `sphinx-of-valor` `actions[4]` | «condição **Paralisado, e repete** o teste…» (= `:3320` `silver-dragon-wyrmling`) | «Paralisado e repete» **0** · «Paralisado, e repete» **5** |

A frase PT pós-fix é literalmente igual à da referência em cada família (conferi as 13 sentenças campo a campo). A fase 4 não foi refeita nas fórmulas (só nos 4 campos de arma de §2.1); a decisão está registrada em `regras.fase5` (12)(c).

### 2.4 · REV37-04 · 4 imprecisões da evidência + coluna «Campos» — **CORRIGIDO**
`evidencia\pos-fase-b\pt13-fase5\03-dossiers\amostras-e-anomalias.md` (linhas no HEAD):

| Ponto | Correção presente no HEAD | Recontagem própria |
|---|---|---|
| `:69` origem da fórmula do agarrão | «(fase 4: `couatl`, `roper`, `salamander`; a fórmula tem **10 campos** no overlay, **7** deles no 5c)» | CR `couatl` 4, `roper` 5, `salamander` 5 (fase 4); `behir` 11, `roc` 11, `kraken` 23 (5c); «até que o agarrão termine» = **10 campos**, **7** no 5c (`behir`, `chain-devil`, `kraken`, `marilith`, `purple-worm`, `remorhaz`, `roc`) |
| `:59` atribuição do Bite | «em uma quantidade … iguais a essa quantidade» (fórmula da fase 4, `vampire-spawn` `:3530`; o PT-13 harmonizou em «valor» e o FIX alinhou os 2 campos) | `:3530` é `monsters/vampire-spawn` `actions[2].desc`; a fórmula está lá |
| `:75` «0 «realiza» no overlay» | «**0** «realiza um teste de habilidade» × **4** «faz um teste de habilidade» no overlay» | contagem própria: **0** × **4** (`commoner`, `sphinx-of-wonder`, `adult-copper-dragon`, `ancient-copper-dragon`) |
| `:55` coluna «Campos» (40 × 35 campos) | cabeçalho agora «**Ajustes**» | coluna soma **40** em **20** linhas; rótulo coerente com o texto «40 ajustes (35 campos)» |
| `:65`, `:74`, `:78` | linhas de Ice Walk / Paralyzing atualizadas; `:78` nota nova com os ajustes posteriores do FIX-PT-G | confere |

### 2.5 · REV37-05 · sha/bytes da evidência para o blob **LF** — **CORRIGIDO**
Evidência atualizada para os valores do blob LF (medidos por mim em `git show 9f036f8^:<path>` = estado PT-13 pós-`fa1427d`): overlay **497.145 B** `f232039d…`; glossário **46.827 B** `089ccbaf…`; manifesto **327 B** `fa6cbea7…`. Linhas conferidas no HEAD: `pt13-fase5.md:19-21` e `:72-73` (+ nota `:78`); `pt13-fase5\03-dossiers\validacao.md:10-12` (+ nota `:16`); `pt13-fase5\01-summary\resumo-docs.md:8`; `pt13-fase5\00-index.md:4`; `pt13-fase5\02-analysis\mapa-codigo-doc.md:17`. As notas registram que a saída do `--write` (`c15f1534…`/502.006) foi o log real na cópia CRLF e apontam os sha/bytes **atuais** pós-FIX para `fixpt-g.md` — coerente.

---

## 3 · Integridade do diff `9f036f8` e sha/bytes (LF)

| Item | Medição própria (HEAD `9f036f8`, disco = blob) |
|---|---|
| `catalog.pt-BR.json` | **497.187 B** · sha256 `ee3b3663c390ccc2d42f1db613abd3dd6cb8878eb30ee1b2939c590687f02ee9` · 4.861 linhas · **0 CRLF** · 773 entradas · `git diff --numstat` **19/19** · 19 campos JSON alterados, 0 outro (comparação completa `9f036f8^`×`9f036f8`: chaves/ordem/`nomePt` idênticos) |
| `manifest.pt-BR.json` | 327 B · sha256 `c8ef01e6ea9d8c34d9823f35549fb1194eba0a1091e0b26f53eb9bf47b2d0222` · `sha256: ee3b3663…` = sha do overlay · `bytes: 497187` = tamanho do overlay · `entries: 773` · `sourceSnapshotSha256: 20cab21f…` · numstat 2/2 |
| `glossario.json` | **47.760 B** · sha256 `4b6edd3c249ab8cffc2f4df95edb0d222be9343e06131ca4dd3a0095747e23a5` · 957 linhas · 0 CRLF · 138 termos · numstat **1/1** (só `regras.fase5`, linha 18, item (12)) |
| `srd-5.2.1.json` | 1.966.533 B · `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` · intocado (fora do diff) |
| `nomes-canonicos-EN.json` | 766 B · `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` · intocado |
| Paridade dos 19 campos | dados `\d+d\d+` 19/19 iguais · números 19/19 iguais · `**`, `\n`, `*`, `; + / : — ( ) "` e ponto final 19/19 iguais · 0 texto igual ao EN |
| `git show --numstat 9f036f8` | só `app/server/catalog/pt-BR/{catalog.pt-BR.json, glossario.json, manifest.pt-BR.json}` + `evidencia/pos-fase-b/**`; nada em `src`, `scripts`, `test`, `app\web`, `app\e2e` |

`regras.fase5` (12) (`glossario.json:18`) registra (a) arma EN no corpo (alinhados `assassin`, `bandit-captain`, `centaur-trooper`, `pirate`, `priest`; «Água benta» segue PT); (b) «possivelmente fazendo o ataque errar» em todo o overlay; (c) as fórmulas da fase 4 (Bite, Ice Walk, `turns to dust` criatura/objeto, «Além do tamanho», «Paralisado, e repete»). Nenhum termo novo em `termos` (138 = 121 + 17, como antes).

---

## 4 · Números executados (reais, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\i18n-lint.mjs` | `invariantes ok: 773/773 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 773 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (15,35 s) |

---

## 5 · Observações (baixa prioridade; não bloqueiam)

1. **`fixpt-g.md` §2.1 — «66 campos em 48 monstros»:** meu scan (mesmo critério: nome EN de `equipment` com fronteira de palavra, caixa exata) dá **66 pares (campo×nome) em 52 campos distintos e 48 monstros** (antes: 58 pares / 47 campos / 43 monstros). O número de monstros (48/43) e o delta (+5 campos, +5 monstros) conferem; só o rótulo «campos» está impreciso (é menção/pares). Sugestão para próximo ajuste de evidência: «66 menções (pares campo×nome) em 52 campos de 48 monstros». Mesma classe do REV37-04, sem efeito no produto.
2. **«a lança» minúsculo (fase 4) × nomePt «Lança»:** `monsters/merfolk-skirmisher` `actions[0].desc` e `monsters/salamander` `actions[1].desc` traduzem «The spear/trident returns magically…» como «A lança retorna magicamente…» — substantivo comum, pré-existente da fase 4, fora da regra (12)(a) (que cobre «usando X ou Y…»/«ataques de X»). Não é `nomePt` (o nomePt «Lança» capitalizado não aparece no corpo). Só registro.
3. **REV34-01 / REV34-07:** o commit alheio `ae3815e` (FIX-MON-UI, pai deste `9f036f8`) já toca `app\web\src\screens\Biblioteca.jsx` e `app\e2e\tests\18-pt2-traducao.spec.mjs` (fora do FIX-PT-G) — a observação 3 do PT-14 sobre a UI tende a ficar endereçada por aquele card; não a verifiquei aqui.

---

## 6 · O que não verifiquei

- **`app\web` e `app\e2e`:** não rodei (o diff `9f036f8` não toca código nem testes; mudança só de prosa PT no overlay). Suíte web/e2e herdada do PT-14 (382/382) e do FIX-MON-UI.
- **UI/navegador:** não abri a ficha de monstro; nada visual mudou (só texto de `campos`).
- **Os «40 ajustes / 35 campos distintos»** da tabela do §3 de `amostras-e-anomalias.md`: conferi a soma da coluna «Ajustes» (**40** em 20 linhas) e o rótulo; o número «35 campos distintos» segue sendo a declaração do texto original, sem reconstituição campo a campo.
- **Os 17 termos novos do glossário** e a prosa dos 617 campos da fase 5c: não reconferidos (herdados do PT-14 APROVADO; esta verificação é curta e focada nos 5 polimentos).
- **`web\` do original:** não lido.

---

## 7 · HEAD e commit

- **HEAD no início:** `9f036f87b8aab39c925f6fb2390ada9fab242293` (FIX-PT-G). **HEAD ao fim (antes deste commit):** `f81e691d307e4be0b329423c52e06d2499f49dc7` (outro card: `docs(review): verificacao do FIX-MON-UI`, só `app/docs/fase-b/revisao-mon-ui.md`).
- **Commit desta revisão:** `docs(review): verificacao do FIX-PT-G (fase 5c)` — **local, sem push**, só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase5d.md`; sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase5c.md
 -> PT-14: REV37-01…05 (:22-54), veredito e números (:10-16, :130-134); achados conferidos nesta verificação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-g.md
 -> evidência do FIX-PT-G: placar REV37→estado (:7-17), antes→depois (:19-86), decisões (:88-94), validação (:96-108), observações (:110-120)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> 19 campos alterados: :1911, :2082, :2985, :3088, :3116, :3952, :3962, :4092, :4102, :4127, :4447, :4467, :4494, :4577, :4617, :4709, :4746, :4848, :4854; referências fase 4: :3530, :3744, :2976, :2990, :3320, :3267, :4502; reações fase 4: :1914, :2587, :2850, :3006, :3579
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :18 regras.fase5 (12); 957 linhas, 138 termos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-6 sha ee3b3663… / 497187 bytes; entries 773; snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5.md
 -> :19-21 sha/bytes LF; :72-73 sha256sum; :78 nota REV37-05
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5\03-dossiers\amostras-e-anomalias.md
 -> :55 coluna «Ajustes»; :59 Bite; :65 Ice Walk; :69 Agarrão; :74 Paralyzing; :75 Giggling; :78 nota FIX-PT-G
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5\03-dossiers\validacao.md
 -> :10-12 sha/bytes LF; :16 nota REV37-05
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt13-fase5\{00-index.md, 01-summary\resumo-docs.md, 02-analysis\mapa-codigo-doc.md}
 -> :4, :8, :17 — valores LF (APROVADO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> EN de referência (1.966.533 B, sha 20cab21f…, intocado)
```
