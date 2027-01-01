# FIX-PT-G · Polimentos do PT-14 — fase 5c (`monsters` CR > 5): REV37-01…05

**Card:** FIX-PT-G (`t_da47564d`) · **Data:** 2027-01-01 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase5c.md` (PT-14, commit `2e09852` — **APROVADO: 0 B · 0 A · 5 P**, `REV37-01…05`).
**Escopo:** os 5 polimentos do PT-14 aplicados no DESTINO autorizado: prosa do overlay `app\server\catalog\pt-BR\catalog.pt-BR.json` (REV37-01…03), `glossario.json` (`regras.fase5` (12)), `manifest.pt-BR.json` regenerado (`--write`), evidência `evidencia\pos-fase-b\pt13-fase5.md` + pirâmide `pt13-fase5/**` (REV37-04, REV37-05) e esta evidência.
**Regras cumpridas:** snapshot `srd-5.2.1.json` e `web\` do original **somente leitura**; **não toquei em código** (`app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` intocados — `app\web\src\screens\Biblioteca.jsx`, `app\e2e\tests\18-pt2-traducao.spec.mjs` e `app\web\test\fix-mon-ui.test.jsx` no worktree são de outro card e **não** foram commitados); sem `kanban_create`; commit local, sem push. **Não** mexi no `textoSrd`/«Ações especiais» (REV34-01/REV34-07 são do produto — card de UI à parte).

## 1 · Placar REV37 → estado → onde verificar

| Achado | Sev. | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|
| REV37-01 nome de arma no corpo: `assassin` traduz × `pirate-captain`/resto EN | P | **CORRIGIDO** — regra: **EN no corpo** (5 strings: 1 do 5c + 4 da fase 4) | `catalog.pt-BR.json:4127`, `:1911`, `:2082`, `:3088`, `:3116` | §2.1 |
| REV37-02 «possivelmente fazendo-o errar» × «…o ataque errar» | P | **CORRIGIDO** (2 strings) | `:4447`, `:4577` (9× «o ataque errar» no overlay) | §2.2 |
| REV37-03 5 fórmulas PT divergentes do precedente da fase 4 | P | **CORRIGIDO** (11 strings + 1 da mesma família) | `:4709`/`:4746`, `:3962`/`:4102`/`:4854`, `:4467`, `:4494`, `:3952`/`:4092`/`:4848`/`:4617` (+ `:2985`) | §2.3 |
| REV37-04 4 imprecisões da evidência + coluna «Campos» 40×35 | P | **CORRIGIDO** (4 pontos + rótulo da coluna) | `evidencia\pos-fase-b\pt13-fase5\03-dossiers\amostras-e-anomalias.md:55`, `:59`, `:69`, `:75` (+ `:65`, `:74`, `:78`) | §2.4 |
| REV37-05 sha/bytes CRLF na evidência | P | **CORRIGIDO** — valores do blob LF + notas | `pt13-fase5.md:19-21`, `:72-73` (+ nota); `validacao.md:10-12` (+ nota); `resumo-docs.md:8`; `00-index.md:4`; `mapa-codigo-doc.md:17` | §2.5 |

**Números:** **5 de 5 aplicados**. Overlay `git diff --numstat` = **19/19** (19 strings em 19 campos, só texto PT; 0 número/dado/chave/estrutura/ordem). Glossário **1/1** (`regras.fase5` (12)). Manifest **2/2**. Evidência: `pt13-fase5.md` 7/5 · `00-index.md` 1/1 · `resumo-docs.md` 1/1 · `mapa-codigo-doc.md` 1/1 · `amostras-e-anomalias.md` 8/6 · `validacao.md` 5/3 (+ esta evidência e `fixpt-g/**`).

## 2 · O que mudou (antes → depois)

### 2.1 · REV37-01 — nome de arma no corpo fica **EN** (5 strings)

**Regra (1 frase, registrada em `regras.fase5` (12)(a)):** nome de arma citado no corpo do texto (`usando X ou Y em qualquer combinação`, `ataques de X`) fica em EN, como o `name` do bloco de ação (regra (4) de `regras.fase5`/`regras.fase4`) — o `nomePt` da fase 3 não é usado no corpo.

| `arquivo:linha` | antes (PT — fora da regra) | depois (= `name` do bloco de ação) | recorte |
|---|---|---|---|
| `catalog.pt-BR.json:4127` `monsters/assassin` `actions[0].desc` | «O assassino realiza três ataques, usando **Espada curta ou Besta leve** em qualquer combinação.» | «…usando **Shortsword ou Light Crossbow** em qualquer combinação.» | 5c |
| `:1911` `monsters/bandit-captain` `actions[0].desc` | «O bandido realiza dois ataques, usando **Cimitarra e Pistola** em qualquer combinação.» | «…usando **Scimitar e Pistol** em qualquer combinação.» | fase 4 |
| `:2082` `monsters/centaur-trooper` `actions[0].desc` | «O centauro realiza dois ataques, usando **Pique ou Arco longo** em qualquer combinação.» | «…usando **Pike ou Longbow** em qualquer combinação.» | fase 4 |
| `:3088` `monsters/pirate` `actions[0].desc` | «O pirata realiza dois ataques de **Adaga**.» | «O pirata realiza dois ataques de **Dagger**.» | fase 4 (achado do scan, não citado no PT-14) |
| `:3116` `monsters/priest` `actions[0].desc` | «O sacerdote realiza dois ataques, usando **Maça** ou Radiant Flame em qualquer combinação.» | «…usando **Mace** ou Radiant Flame em qualquer combinação.» | fase 4 (achado do scan, não citado no PT-14) |

- **Por que (a) EN e não (b) `nomePt` da fase 3:** o EN do Multiattack cita exatamente os `name` dos blocos de ação (`assassin` → `actions[1].name` «Shortsword», `actions[2].name` «Light Crossbow»; `scout` → «Shortsword»/«Longbow»…), `name` não tem path no validador (`catalog-i18n.js:54-56`) e a UI mostra o `name` EN como título do bloco (`Biblioteca.jsx:194`). Traduzir o corpo criaria discordância corpo × título; e a regra é a do resto do overlay: antes deste fix **43 monstros** (58 campos) já citavam nome EN de `equipment` no corpo; agora são **48** (66 campos; o scan por token casa também nomes de bloco compostos como `Entangling Rope`/`Searing Fork` e itens como `Shield`/`Rope`), contra **0** nome `nomePt` de equipamento no corpo fora de «Água benta».
- **Mantidos como estavam (já EN):** `monsters/scout` `:3267` «usando Shortsword e Longbow em qualquer combinação» e `monsters/pirate-captain` `:4502` «usando Rapier ou Pistol em qualquer combinação» — os 2 citados no PT-14.
- **`erinyes`/`pirate-captain` `reactions[0].desc`** («faz um ataque de Rapier/…») e os demais «ataques de <Ação>» ficam EN: são o `name` do bloco (mesma regra).
- **Exceção (termo do glossário):** «Água benta» (`lemure` `special_abilities[0]`, `vrock` `actions[2]`) **não** é nome de arma — é `Holy Water → Água benta` (termo fixo da fase 3) e continua PT.
- **Varredura pós-fix (script próprio, 341 monstros / 1.390 campos de prosa = 773 da fase 4 + 617 do 5c):** nome `nomePt` de `equipment` no corpo dos monstros = **0** fora de «Água benta»; nomes EN de `equipment` citados no corpo = 66 campos em 48 monstros (os 5 acima agora incluídos; antes 58 em 43).

### 2.2 · REV37-02 — «possibly causing it to miss» (2 strings)

| `arquivo:linha` | antes | depois |
|---|---|---|
| `catalog.pt-BR.json:4447` `monsters/marilith` `reactions[0].desc` | «…soma 5 à sua CA contra esse ataque, possivelmente fazendo**-o** errar.» | «…possivelmente fazendo **o ataque** errar.» |
| `:4577` `monsters/shield-guardian` `reactions[0].desc` | «…inclusive contra o ataque que acionou o gatilho, possivelmente fazendo**-o** errar, até o início…» | «…possivelmente fazendo **o ataque** errar, até o início…» |

Pós-fix: «possivelmente fazendo-o errar» **0**; «possivelmente fazendo o ataque errar» **9** = 5 da fase 4 (`:1914`, `:2587`, `:2850`, `:3006`, `:3579`) + `erinyes` `:4280` + `pirate-captain` `:4505` + os 2 corrigidos.

### 2.3 · REV37-03 — 5 fórmulas alinhadas ao precedente da fase 4 (11 strings + 1 da mesma família)

| EN idêntico | antes (5c) | depois (= fase 4) | campos alterados | fórmula da fase 4 |
|---|---|---|---|---|
| `decreases by an amount equal to … equal to that amount` | «diminui em um **valor** igual ao dano necrótico sofrido, e o vampiro recupera pontos de vida iguais a esse **valor**» | «diminui em uma **quantidade** igual ao dano necrótico sofrido, e o vampiro recupera pontos de vida iguais a essa **quantidade**» | `:4709` (`vampire-bat` `actions[0]`), `:4746` (`vampire-vampire` `actions[2]`) | `:3530` `vampire-spawn` |
| Ice Walk | «superfícies **geladas** … **não lhe custa** movimento extra.» | «superfícies **congeladas** … **não custa movimento extra a ele**.» | `:3962` (`adult-white-dragon`), `:4102` (`ancient-white-dragon`), `:4854` (`young-white-dragon`) `special_abilities[0]` | `:3744` `white-dragon-wyrmling` |
| `turns to dust` (criatura) | «Uma criatura morre e **se transforma em pó** se for reduzida…» | «Uma criatura morre e **vira poeira** se for reduzida…» | `:4467` (`mummy-lord` `actions[1]`) | `:2976` `mummy` |
| `turns to dust` (objeto) | «A bolsa **se transforma em pó** se for reduzida…» | «A bolsa **se transforma em poeira** se for reduzida…» | `:2985` (`night-hag` `special_abilities[2]`) — **mesma família**, não citado no PT-14 | `erinyes` `special_abilities[2]` «se transforma em poeira» |
| `Other than its size` | «**Exceto pelo tamanho**, suas estatísticas…» | «**Além do tamanho**, suas estatísticas…» | `:4494` (`oni` `actions[3]`) | `:2990` `night-hag` `bonus_actions[0]` |
| `has the Paralyzed condition, and it repeats the save` | «condição **Paralisado e repete** o teste…» | «condição **Paralisado, e repete** o teste…» | `:3952` (`adult-silver-dragon`), `:4092` (`ancient-silver-dragon`), `:4848` (`young-silver-dragon`) `actions[3]`; `:4617` (`sphinx-of-valor` `actions[4]`) | `:3320` `silver-dragon-wyrmling` |

Pós-fix (varredura nos 341 monstros): «em um valor igual ao dano necrótico» **0** · «iguais a esse valor» **0** · «em uma quantidade igual ao dano necrótico» **3** (`vampire-spawn`, `vampire-bat`, `vampire-vampire`) · «superfícies geladas» **0** / «superfícies congeladas» **4** · «não lhe custa» **0** / «não custa movimento extra a ele» **4** · «se transforma em pó» **0** · «vira poeira» **2** (`mummy`, `mummy-lord`) · «se transforma em poeira» **2** (`night-hag`, `erinyes`) · «Exceto pelo tamanho» **0** / «Além do tamanho» **2** · «Paralisado e repete» **0** / «Paralisado, e repete» **5** (4 do 5c + `silver-dragon-wyrmling`).
Fase 4 **não** foi refeita (as 5 fórmulas escolhidas são as dela); os 4 campos da fase 4 alterados em §2.1 são só a regra de arma (REV37-01), que o PT-14 e o card pedem uniformizar.

### 2.4 · REV37-04 — 4 imprecisões da evidência (`amostras-e-anomalias.md`)

| Ponto | antes | depois |
|---|---|---|
| `:69` origem da fórmula do agarrão | «(fase 4, `behir`/`roc`/`kraken`)» | «(fase 4: `couatl`, `roper`, `salamander`; a fórmula tem **10 campos** no overlay, **7** deles no 5c)» — `behir` CR 11, `roc` CR 11, `kraken` CR 23 (todos no 5c); `couatl` CR 4, `roper` CR 5, `salamander` CR 5 |
| `:59` atribuição do Bite | «…em um valor… iguais a esse valor» (fase 4, `vampire-spawn`) | «…em uma quantidade… iguais a essa quantidade» (fórmula da fase 4, `vampire-spawn` `:3530`; o PT-13 tinha harmonizado em «valor» e o FIX-PT-G alinhou os 2 campos à fase 4 — REV37-03) |
| `:75` «0 «realiza» no overlay» | «(fase 4, `commoner`; 0 «realiza» no overlay)» | «(fase 4, `commoner`; **0** «realiza um teste de habilidade» × **4** «faz um teste de habilidade» no overlay)» — o overlay tem 364 «realiza» no total (311 deles nos campos de monstro) |
| `:55` coluna «Campos» (soma 40 × 35 campos) | `| Campos |` | `| Ajustes |` — a coluna conta ajustes (40), o texto fala em 35 campos distintos |
| `:65` / `:74` coerência das linhas de Ice Walk e Paralyzing Breath | «não lhe custa movimento extra» / «condição Paralisado **e** repete» | fórmulas da fase 4 («superfícies congeladas … não custa movimento extra a ele» / «condição Paralisado**, e** repete») — REV37-03 |
| `:78` (nota nova) | — | nota com os ajustes posteriores do FIX-PT-G (Bite, Ice Walk, Paralisado, `mummy-lord`, `oni`, `night-hag`, arma no corpo) |

### 2.5 · REV37-05 — sha/bytes da evidência para o blob **LF**

Medidas reais (2027-01-01, `app\server`): `sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json` = `f232039dae6b975fd2e211e746dedf0eb04c320f2c2e9410076b99944e037ec3` (**497.145 B**, 4.861 linhas, LF) no HEAD de partida (`2e09852`, herdado de `fa1427d`); `glossario.json` = `089ccbafcbeb346baad5adad54b2f50e470c9e010a84e0e06bc5343aa07d35a4` (**46.827 B**, 957 linhas, 138 termos); `manifest.pt-BR.json` = `fa6cbea742186163cb94388a136e6c12fd1d51e7126577ff6da32146711970d3` (327 B). Os números antigos eram da cópia **CRLF** do worktree (`502.006` / `c15f1534…`; glossário `47.784` / `bfa19347…`; manifesto `1174ac5b…`).

| Arquivo | mudança |
|---|---|
| `evidencia\pos-fase-b\pt13-fase5.md` `:19-21` | overlay 502.006 → **497.145 B** e sha `c15f1534…` → `f232039d…`; manifesto `502006`/`c15f1534dea8…`/`1174ac5bfc5a…` → `497145`/`f232039dae6b…`/`fa6cbea74218…`; glossário 47.784 → **46.827 B** e `bfa19347…` → `089ccbaf…` |
| `pt13-fase5.md` `:72-73` | idem (linhas do `sha256sum`) + **nota REV37-05** acima do «Baseline dos testes» (CRLF × LF, `fa1427d`, e os sha/bytes atuais pós-FIX-PT-G) |
| `pt13-fase5\03-dossiers\validacao.md` `:10-12` | overlay/glossário/manifesto para os valores LF + **nota REV37-05** antes do «Baseline dos testes» |
| `pt13-fase5\01-summary\resumo-docs.md` `:8` | 502.006 → **497.145 bytes** (blob LF; 502.006 = cópia CRLF) e sha `c15f1534dea8…` → `f232039dae6b…` |
| `pt13-fase5\00-index.md` `:4` | overlay sha256 `c15f1534dea8…` → `f232039dae6b…` (497.145 B, blob LF) |
| `pt13-fase5\02-analysis\mapa-codigo-doc.md` `:17` | manifesto `sha256 c15f1534dea8…`, `bytes 502006`, arquivo `1174ac5b…` → `f232039dae6b…`, `497145`, `fa6cbea74218…` |

A saída do `--write` registrada na evidência (`c15f1534dea8…`) é o log real da execução na cópia CRLF e ficou como histórico; a nota explica.

## 3 · Decisões e registro no glossário

`glossario.json:18` (`regras.fase5`) ganhou o item **(12)** (1 string, `git diff --numstat` 1/1):

> (12) FIX-PT-G (revisão PT-14, 2027-01-01 — REV37-01…03): (a) nome de arma citado no corpo do texto (`usando X ou Y em qualquer combinação`, `ataques de X`) fica em EN, como o `name` do bloco de ação (regra (4)) — o `nomePt` da fase 3 não é usado no corpo (alinhados `assassin`, `bandit-captain`, `centaur-trooper`, `pirate`, `priest`; só «Água benta», termo fixo do glossário, segue PT); (b) `possibly causing it to miss` → «possivelmente fazendo o ataque errar» em todo o overlay; (c) fórmulas alinhadas ao precedente da fase 4 para EN idêntico: Bite «em uma quantidade … iguais a essa quantidade» (`vampire-spawn`), Ice Walk «superfícies congeladas … não custa movimento extra a ele» (`white-dragon-wyrmling`), `turns to dust` → «vira poeira» (criatura, `mummy`) / «se transforma em poeira» (objeto), «Além do tamanho» (`night-hag`) e «Paralisado, e repete» (`silver-dragon-wyrmling`).

Nenhum termo novo em `termos` (0 mudança em `ocorrenciasSnapshot`/`notas`); `nomes-canonicos-EN.json` não alterado (`da887e48…`).

## 4 · Validação (execução real, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_bytes_mismatch` (o manifesto é reescrito em seguida) → `manifest escrito: pt-BR\manifest.pt-BR.json (773 entradas, sha256 ee3b3663c390…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 773 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 773/773 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (12,83 s) — igual ao baseline do PT-14 (35/323); 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `ee3b3663c390ccc2d42f1db613abd3dd6cb8878eb30ee1b2939c590687f02ee9` (**497.187 B**, 773 entradas, 4.861 linhas, LF) = `manifest.pt-BR.json.sha256`; manifesto `c8ef01e6ea9d8c34d9823f35549fb1194eba0a1091e0b26f53eb9bf47b2d0222` (327 B); glossário `4b6edd3c249ab8cffc2f4df95edb0d222be9343e06131ca4dd3a0095747e23a5` (**47.760 B**, 957 linhas, 138 termos); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B); canônicos `da887e48…` (intocado) |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **19/19** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt13-fase5.md` 7/5 · `00-index.md` 1/1 · `resumo-docs.md` 1/1 · `mapa-codigo-doc.md` 1/1 · `amostras-e-anomalias.md` 8/6 · `validacao.md` 5/3 (+ `fixpt-g.md` e `fixpt-g/**`) — zero alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` |
| Auditoria EN×PT pós-fix (script próprio, 773 entradas) | 19 campos alterados, 19 strings; 0 outro campo mudado (todos os demais `deep-equal` ao HEAD `2e09852`); ordem e chaves das 773 entradas idênticas; dados `\d+d\d+` **19/19** iguais, números **19/19** iguais nas duas direções, `**`/`\n`/`*` 19/19 0=0 (0 violação de paridade); 0 campo igual ao EN; varreduras de resíduo da §2.1–§2.3 todas em 0 |

Round-trip do JSON verificado antes e depois (`json.dumps(ensure_ascii=False, indent=2)` + `\n` — o arquivo é exatamente esse formato, LF; o `.gitattributes` fixa `eol=lf` para `app/server/catalog/pt-BR/*.json`): só as 19 linhas alteradas aparecem no diff.

## 5 · Observações / o que ficou aberto

- **Regra de arma escolhida: (a) EN no corpo** (opção do PT-14). Alternativa (b) `nomePt` da fase 3 no corpo: custaria traduzir os 66 campos em 48 monstros que citam nome EN de `equipment` e criaria discordância com o título do bloco (que fica EN) — não adotada. Se o dono quiser (b), é 1 decisão + 66 strings.
- **Dois campos da fase 4 além dos citados no PT-14** (`pirate` `:3088` «Adaga» e `priest` `:3116` «Maça») apareceram no scan de nome de arma PT no corpo e foram alinhados à regra; os 2 citados no PT-14 (`bandit-captain`, `centaur-trooper`) também. `scout` `:3267` e `pirate-captain` `:4502` já estavam EN.
- **`night-hag` `:2985`** (bolsa «se transforma em pó» → «em poeira») entrou como 1 string da mesma família de `turns to dust`, para o overlay não ficar com «pó» × «poeira» para EN idêntico (criaturas usam «vira poeira», objetos «se transforma em poeira»).
- **Tabela `amostras-e-anomalias.md` §3:** a coluna «Ajustes» (40) soma ajustes, não campos (35 campos distintos, como diz `pt13-fase5.md` §3 (12) e `regras.fase5` (11)); o texto do título («40 ajustes editoriais (35 campos)») já estava certo.
- **Um fato do PT-14 conferido e incorreto:** o PT-14 escribió que «`scout` e o resto mantêm EN»; o scan achou 4 campos da fase 4 com arma PT no corpo (`bandit-captain`, `centaur-trooper`, `pirate`, `priest`), não 2 — registrado aqui (§2.1).
- **Ids numéricos de linha no overlay:** o delta foi só de texto (497.145 → 497.187 B, mesma quebra de linha), todos os `arquivo:linha` do PT-14 valem após o fix (conferido: `:4127`, `:4447`, `:4577`, `:4709`, `:4746`, `:3962`, `:4102`, `:4854`, `:4467`, `:4494`, `:3952`, `:4092`, `:4848`, `:4617` = os campos citados).
- **Fora de escopo (não tocado):** REV34-01 (`textoSrd` sem `special_abilities`) e REV34-07 (rótulo «Ações especiais») — código `app\web\src\screens\Biblioteca.jsx`; o worktree está sendo editado por outro card nesse arquivo (`+20/−6` no `git diff`, não commitado aqui). Docs de estado (`README.md:3`, `:261`, `proposta.md:3`) seguem com drift (registrado no PT-13 §8).
- **Testes:** `npm test` do servidor 35/35 · 323/323; não rodei `app\web`/`e2e` (mudanças só de prosa PT no overlay; nenhum assert web/e2e depende destes textos — `grep` em `app\e2e\tests`: só rota `monsters/aboleth`).
- **Pirâmide:** `evidencia\pos-fase-b\fixpt-g\` (00-index, 01-summary, 02-analysis, 03-dossiers/validacao).

## 6 · Commit

- `fix(catalog): polimentos da revisao PT-14 (fase 5c)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `glossario.json`, `manifest.pt-BR.json`, `evidencia\pos-fase-b\pt13-fase5.md`, `evidencia\pos-fase-b\pt13-fase5\{00-index.md, 01-summary/resumo-docs.md, 02-analysis/mapa-codigo-doc.md, 03-dossiers/amostras-e-anomalias.md, 03-dossiers/validacao.md}`, `evidencia\pos-fase-b\fixpt-g.md`, `evidencia\pos-fase-b\fixpt-g\**`.
