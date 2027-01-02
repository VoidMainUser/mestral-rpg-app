# FIX-PT-J · Polimentos do PT-20 — fase 7b (`magic-items` M–Z): REV41-01…08

**Card:** FIX-PT-J (`t_c2169048`) · **Data:** 2027-01-01 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase7c.md` (PT-20, `t_31105419`, commit `23657cb` — **APROVADO: 0 B · 0 A · 8 P**, `REV41-01…08`, objeto revisado `2821d4d` = PT-19, 154 itens mágicos M–Z).
**HEAD de partida:** `b7baa4e` (`test(e2e): item sem traducao usa classes/fighter (PT-19 traduziu vorpal-sword)` — FIX-E2E18b, `app\e2e` + `evidencia\pos-fase-b\fix-e2e18b.md`, resolve o REV40-01). Overlay de partida: 1206 entradas, `magic-items` 277/277, sha `7f91e2cd…` (912.458 B, 6.721 linhas); glossário `2eaa9c14…` (190 termos, 87.262 B, 1.278 linhas); manifesto `efe12e02…` (328 B).
**Escopo:** os `REV41-xx` aplicados no DESTINO autorizado: prosa do overlay `app\server\catalog\pt-BR\catalog.pt-BR.json` (REV41-01…07), `glossario.json` (`regras.fase7b` (23), termo novo `Neutral evil`, `nota` de `bead`, `ocorrencias.aplicaSe`/`card`), `manifest.pt-BR.json` regenerado (`--write`), evidência `evidencia\pos-fase-b\pt19-fase7b.md` (`:41`, `:50`) + `pt19-fase7b\03-dossiers\amostras-e-anomalias.md` (`:165`) (REV41-06/08) e esta evidência + pirâmide `fixpt-j\**`.
**Regras cumpridas:** snapshot `srd-5.2.1.json` e `web\` do original **somente leitura**; **não toquei em código** (`app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` intocados); sem `kanban_create`; commit local, sem push.

## 1 · Placar REV41 → estado → onde verificar

| Achado | Sev. | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|
| REV41-01 «Neutro e Mau» (`mysterious-deck`) × «Caótico e Maligno» | P | **CORRIGIDO** (1 string + glossário: termo `Neutral evil` e `regras.fase7b` (23)) | `catalog.pt-BR.json:6154`; `glossario.json:1084-1088`, `:21` | §2.1 |
| REV41-02 «resistência Lendária» → «Resistência Lendária» (`vorpal-sword`) | P | **CORRIGIDO** (1 string + `regras.fase7b` (23)) | `:6618`; `glossario.json:21`, `:1006` (termo `Legendary Resistance`) | §2.2 |
| REV41-03 `Light.` → «Leve.» (`mace-of-disruption`) | P | **CORRIGIDO** (1 string → «Luz.») | `:6106`; `glossario.json:21` | §2.3 |
| REV41-04 «minúscula conta» (`potion-of-diminution`/`potion-of-growth`) | P | **CORRIGIDO** (2 strings → «minúscula gota»; exceção anotada na `nota` de `bead`) | `:6238`, `:6246`; `glossario.json:1027` | §2.4 |
| REV41-05 caixa da tabela `Tipo de dano` divergente A–L × M–Z (20 células) | P | **CORRIGIDO** (20 células → minúscula, unificado com `armor-of-resistance`; 30 células na mesma caixa) | `:6286`, `:6350` (`:5679` já minúscula) | §2.5 |
| REV41-06 frase do tecido `portable-hole` × `well-of-many-worlds` + evidência | P | **CORRIGIDO** (2 strings → frase única = a declarada; evidência `:41` anotada) | `:6222`, `:6706`; `pt19-fase7b.md:41` | §2.6 |
| REV41-07 8 títulos `**_…._**` em Title Case | P | **CORRIGIDO** (8 strings → caixa de frase; 3 itens) | `:6302` (3), `:6314` (3), `:6354` (2) | §2.7 |
| REV41-08 evidência: `Shield` 29 EN → «1 PT» (real 0 PT / 29 «Escudo») | P | **CORRIGIDO** nos 2 arquivos (o overlay já estava correto) | `pt19-fase7b.md:50`; `amostras-e-anomalias.md:165` | §2.8 |

**Números:** **8 de 8 aplicados** (todos de conteúdo/léxico/evidência; nada fora de escopo neste card). Overlay `git diff --numstat` = **12/12** (12 campos `descricaoPt`, **35 trocas de string**, só texto PT; 0 número/dado/chave/estrutura/ordem; 1.194 das 1.206 entradas `deep-equal` ao HEAD). Glossário **10/4** (`regras.fase7b` (23) + termo `Neutral evil` + `nota` de `bead` + `aplicaSe`/`card`; `termos` 190 → 191). Manifest **1/1** (sha256). Evidência: `pt19-fase7b.md` 2/2 · `amostras-e-anomalias.md` 1/1 (+ esta evidência e `fixpt-j\**`).

## 2 · O que mudou (antes → depois)

### 2.1 · REV41-01 — «Neutro e Maligno» (`mysterious-deck`, 1 string)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6154` `magic-items/mysterious-deck` `descricaoPt` (bloco do Avatar da morte) | `*Médio Morto-vivo, Neutro e Mau*` | `*Médio Morto-vivo, Neutro e Maligno*` | `*Medium Undead, Neutral evil*` |

Alinhado ao vocabulário de *evil* das duas metades (`deck-of-illusions` «Caótico e Maligno»; `glossario.json:886` `Chaotic Evil`). `termos` ganhou `Neutral evil` → «Neutro e Maligno» (`glossario.json:1084-1088`, `ocorrenciasSnapshot: 31` medido pelo método `prosa`; 1 ocorrência no recorte); `regras.fase7b` (23) registra o par.

### 2.2 · REV41-02 — «Resistência Lendária» com caixa (`vorpal-sword`, 1 string)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6618` `magic-items/vorpal-sword` | «Se a criatura tiver **resistência Lendária**, ela pode gastar…» | «Se a criatura tiver **Resistência Lendária**, ela pode gastar…» | `If the creature has Legendary Resistance` |

Igual ao termo do glossário (`glossario.json:1006` `Legendary Resistance` → «Resistência Lendária», cuja `nota` cita a mesma frase) e ao título usado em `regras.fase7b` (20).

### 2.3 · REV41-03 — «Luz.» para `Light.` (`mace-of-disruption`, 1 string)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6106` `magic-items/mace-of-disruption` | `Leve. Enquanto você segura esta arma, ela emite luz plena…` | `Luz. Enquanto você segura esta arma, ela emite luz plena…` | `Light. While you hold this weapon, it sheds Bright Light…` |

Aqui *Light* é o nome da propriedade de emissão de luz, não a propriedade de arma *Light* (= «Leve», `propriedadesDeArma`); a magia `Light` no overlay é «Luz» (`spells/light`, `ring-of-shooting-stars` «conjurar … *Luz*»). Conferido: nenhum outro item M–Z traz `Light.` como título (0 ocorrência).

### 2.4 · REV41-04 — «minúscula gota» (`potion-of-diminution`/`potion-of-growth`, 2 strings)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6238` `magic-items/potion-of-diminution` | «…se contrai continuamente até uma **minúscula conta** e então se expande…» | «…até uma **minúscula gota** e então se expande…» | `continuously contracts to a tiny bead` |
| `catalog.pt-BR.json:6246` `magic-items/potion-of-growth` | «…se expande continuamente a partir de uma **minúscula conta** para colorir…» | «…a partir de uma **minúscula gota** para colorir…» | `continuously expands from a tiny bead` |

Exceção do termo `bead` (`glossario.json:1027`, «gota de líquido (`bead of oil`) em `oil-of-etherealness` é «gota»») agora aplicada: a `nota` de `bead` cita o FIX-PT-J (REV41-04). «Conta» segue para as contas de colar (`necklace-of-prayer-beads` «Conta da Bênção» etc.). Verificado: `minúscula conta` 0 no recorte; `\bgota\b` 2 no recorte (os 2 novos).

### 2.5 · REV41-05 — caixa única na tabela `Tipo de dano` (20 células)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6286` `magic-items/potion-of-resistance` (tabela `1d10 | Tipo de dano`) | `\| 1 \| Ácido \|` … `\| 10 \| Trovão \|` (10 células) | `\| 1 \| ácido \|` … `\| 10 \| trovão \|` | `\| 1 \| Acid \|` … `\| 10 \| Thunder \|` |
| `catalog.pt-BR.json:6350` `magic-items/ring-of-resistance` (tabela `1d10 | Tipo de dano | Gema`) | `\| 1 \| Ácido \| Pérola \|` … `\| 10 \| Trovão \| Espinélio \|` (10 células de tipo de dano) | `\| 1 \| ácido \| Pérola \|` … `\| 10 \| trovão \| Espinélio \|` | `\| 1 \| Acid \| Pearl \|` … `\| 10 \| Thunder \| Spinel \|` |
| `catalog.pt-BR.json:5679` `magic-items/armor-of-resistance` (A–L) | já em minúscula (`\| 1 \| ácido \|` … `\| 10 \| trovão \|`) | — (0 troca) | idem |

Caixa escolhida: **minúscula** (como em `armor-of-resistance` e no corpo: «dano de fogo», «resistência a dano de relâmpago»). 30 células da tabela na mesma caixa; a coluna de gemas do `ring-of-resistance` ficou como estava (é outra coluna, sem par em A–L). Verificado: 0 célula de tipo de dano em maiúscula em `potion-of-resistance`/`ring-of-resistance`.

### 2.6 · REV41-06 — frase do tecido igual nos 2 itens (2 strings) + evidência

| `arquivo:linha` | antes | depois |
|---|---|---|
| `catalog.pt-BR.json:6222` `magic-items/portable-hole` | «Este **fino tecido negro**, macio como seda, está dobrado nas dimensões de um lenço. Ele se desdobra em uma folha circular de 6 pés de diâmetro.» | «Este tecido preto fino, macio como seda, está dobrado nas dimensões de um lenço. Ele se desdobra em uma folha circular de 6 pés de diâmetro.» |
| `catalog.pt-BR.json:6706` `magic-items/well-of-many-worlds` | «Este tecido preto fino, macio como seda, **é dobrado até** as dimensões de um lenço.…» | idem `portable-hole` |
| `pt19-fase7b.md:41` | «`portable-hole` e `well-of-many-worlds` alinhados na frase do tecido («Este tecido preto fino, …»).» (falso no arquivo até aqui) | mesma frase + «— **efetivado no FIX-PT-J (REV41-06)**: até então só `portable-hole` e `well-of-many-worlds` divergiam no arquivo; agora os dois trazem esta frase.» |

Redação única = a que a regra `regras.fase7b` (20) e a evidência do PT-19 declaravam. Verificado: linha 2 de `descricaoPt` idêntica nos 2 itens; 553 grupos de linha EN-idêntica no recorte (números → `#`), **0 divergente**.

### 2.7 · REV41-07 — caixa de frase nos 8 títulos `**_…._**` (8 strings)

| `arquivo:linha` | id | antes | depois |
|---|---|---|---|
| `catalog.pt-BR.json:6302` | `quarterstaff-of-the-acrobat` | «**_Assistência Acrobática (Somente Formas de Bordão e de Vara de 10 Pés)._**» / «**_Deflexão de Ataque (Somente Forma de Bordão)._**» / «**_Arma à Distância (Somente Forma de Bordão)._**» | «**_Assistência acrobática (somente formas de Bordão e de vara de 10 pés)._**» / «**_Deflexão de ataque (somente forma de Bordão)._**» / «**_Arma à distância (somente forma de Bordão)._**» |
| `catalog.pt-BR.json:6314` | `ring-of-elemental-command` | «**_Perdição Elemental._**» / «**_Compulsão Elemental._**» / «**_Foco Elemental._**» | «**_Perdição elemental._**» / «**_Compulsão elemental._**» / «**_Foco elemental._**» |
| `catalog.pt-BR.json:6354` | `ring-of-shooting-stars` | «**_Esferas de Relâmpago._**» / «**_Estrelas Cadentes._**» | «**_Esferas de relâmpago._**» / «**_Estrelas cadentes._**» |

Regra: caixa de frase nos títulos de propriedade (`regras.fase7` (14); «**_Chamar dragões._**», «**_Destruindo um orbe._**», «**_Flecha de contenção._**»). Mantêm maiúscula só a 1ª palavra, `Bordão` (`nomePt` de `equipment/quarterstaff`, usado assim no próprio corpo do item) e `Fogo Feérico` (`nomePt` da magia `spells/faerie-fire`, título `**_Fogo Feérico._**` em `ring-of-shooting-stars` — não é Title Case, é nome próprio de magia). `mysterious-deck` («Movimento Incorpóreo.», «Ataque Múltiplo.») segue a convenção do bloco de estatísticas (como `giant-insect`/`summon-dragon`). Decisão registrada em `regras.fase7b` (23).

### 2.8 · REV41-08 — evidência do `Shield` (2 arquivos; overlay já correto)

| Arquivo:linha | antes | depois |
|---|---|---|
| `pt19-fase7b.md:50` | «`Shield` 29 EN → 1 PT (a magia na tabela do Cajado dos magos; os outros 28 são o escudo físico → «Escudo»).» | «`Shield` 29 EN → 0 PT (as 29 são o escudo físico → «Escudo»; a magia *Shield* não ocorre no recorte) — corrigido no FIX-PT-J (REV41-08).» |
| `amostras-e-anomalias.md:165` | «`Shield` 29 → 1 (a magia na tabela do Cajado dos magos; as outras 28 são o escudo físico item → «Escudo»)» | «`Shield` 29 → 0 (as 29 são o escudo físico → «Escudo»; a magia *Shield* não ocorre no recorte — corrigido no FIX-PT-J, REV41-08)» |

Conferido no arquivo e no snapshot: `\bShield\b` no EN dos 154 = **29** (todos escudo físico — `shield` 4, `shield-1` 3, `shield-2` 3, `shield-3` 3, `sentinel-shield` 3, `shield-of-missile-attraction` 4, `shield-of-the-cavalier` 7, `spellguard-shield` 2), `\bShield\b` no PT = **0**, «Escudo» no PT = **29**; `staff-of-the-magi` (`:6534`) não tem `Shield` na tabela. `Cure Wounds` 3 → 2 confere (não mexi).

## 3 · Glossário (`catalog\pt-BR\glossario.json`)

- `regras.fase7b` (**:21**) — nova **(23)**: ajustes do FIX-PT-J (REV41-01…08) — «Neutro e Maligno»; «Resistência Lendária»; «Luz.» para `Light.`; «minúscula gota» para `tiny bead`; tabela `Tipo de dano` em minúscula nas 30 células; frase do tecido única nos 2 itens; caixa de frase nos 8 títulos (com `Bordão`/`Fogo Feérico` em maiúscula); correção da evidência do `Shield`.
- `termos` **190 → 191**: novo termo `Neutral evil` → «Neutro e Maligno» (`:1084-1088`; `ocorrenciasSnapshot: 31` medido pelo método `prosa` — conferido por script; 1 ocorrência no recorte de 154).
- `termos[bead].nota` (**`:1027`**): passa a citar a exceção aplicada — «FIX-PT-J (REV41-04): `tiny bead` em `potion-of-diminution`/`potion-of-growth` (2×) → «minúscula gota»». Contagem/`ocorrenciasSnapshot` intactos.
- `ocorrencias.aplicaSe` (**`:1111`**) e `ocorrencias.card` (**`:1113`**): `+ 1 termo do FIX-PT-J (Neutral evil, 2027-01-01)` e `FIX-PT-J (termo Neutral evil; regras.fase7b (23))`.
- `termosProibidosNoPt`, `siglas`, `naoTraduzir`, `propriedadesDeArma`, `maestriasDeArma` intactos; os 190 termos anteriores iguais (só a `nota` de `bead` mudou); `nomes-canonicos-EN.json` não alterado (`da887e48…`).
- Arquivo: 87.262 B / `2eaa9c14…` → **90.129 B** / `8384014b…`, 1.278 → **1.284 linhas**, LF (round-trip `indent=2` conferido).

## 4 · Validação (execução real, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (1206 entradas, sha256 0cf62e6a3dde…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** (a lacuna do REV40-02 para `desc` array segue, card de lint) |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** (~9,5 s) — igual ao baseline do PT-19; 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `0cf62e6a3ddebdae8f79ee23e080b32988c374df4ae173362f2bb5ffa6349c5d` (**912.458 B**, 1206 entradas, 6.721 linhas, LF) = `manifest.pt-BR.json.sha256`; manifesto `f414151ed3e08b48bf2012a588efc7ca60024f4728cb131046b1a6c074d07fb2` (328 B); glossário `8384014bc94b77b1f4b8fe0f7666dc814b118b4f67688de43b2e97f3c43d4966` (90.129 B, 1.284 linhas, 191 termos); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B); canônicos `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (intocado) |
| baseline de partida (HEAD `b7baa4e`) | overlay `7f91e2cd…` (912.458 B, 6.721 linhas, 1206) · manifesto `efe12e02…` (328 B) · glossário `2eaa9c14…` (87.262 B, 1.278 linhas, 190 termos) — `git show HEAD:<path>` |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **12/12** · `glossario.json` **10/4** · `manifest.pt-BR.json` **1/1** · `pt19-fase7b.md` 2/2 · `amostras-e-anomalias.md` 1/1 (+ `fixpt-j.md` e `fixpt-j\**`) — zero alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` |
| auditoria pós-fix (script próprio, 154 itens M–Z) | 12 entradas alteradas, 35 trocas de string; 1.194 das 1.206 entradas `deep-equal` ao HEAD, mesma ordem, mesmas chaves; paridade EN×PT nos 154: dados/números/linhas/`|`/`**`/`*`/`–`/`−`/`—`/`#` → **0 issue**; PT 108.545 → **108.546** chars (EN 100.354; razão 1,0816) |
| template divergente (script próprio) | 553 grupos de linha EN-idêntica (números → `#`), **0 divergência** (pré-fix: 1 — frase do tecido, REV41-06) |
| `Shield` (REV41-08) | EN 29 = 29 «Escudo»; PT `Shield` 0; `Cure Wounds` 3 → 2 (conferido, não alterado) |
| round-trip JSON | `raw == json.dumps(json.loads(raw), ensure_ascii=False, indent=2) + "\n"` → `True` (overlay e glossário); 0 `\r`; os 3 arquivos terminam em LF |
| glossário | `termos` 191; `Neutral evil` `ocorrenciasSnapshot` 31 = contagem própria pelo método `prosa`; 1 no recorte; `regras.fase7b` (23) presente; `nota` de `bead` com REV41-04 |

## 5 · Decisões registradas e o que ficou aberto

- **REV41-05 — caixa da tabela:** adotada **minúscula** nas 30 células (recomendação do PT-20: a convenção de tipo de dano do glossário é minúscula e o corpo diz «dano de fogo»); o caminho alternativo (10 células de `armor-of-resistance` em maiúscula) não foi usado.
- **REV41-07 — caixa nos parênteses do `quarterstaff-of-the-acrobat`:** caixa de frase também dentro do parêntese («(somente formas de Bordão e de vara de 10 pés)»), mantendo `Bordão` (nome de arma) em maiúscula; `Fogo Feérico` segue maiúsculo por ser `nomePt` de magia (`spells/faerie-fire`). Se o dono preferir outra forma, é 1 string por título.
- **REV41-04 — «gota»:** aplicado «minúscula gota» (opção recomendada); a exceção do termo `bead` ficou anotada na própria `nota`. Se o dono preferir «conta», são 2 strings + a `nota`.
- **REV41-06 — redação do tecido:** adotada a frase que a evidência do PT-19 já declarava (`Este tecido preto fino, macio como seda, está dobrado nas dimensões de um lenço. …`), agora nos dois itens; a linha `pt19-fase7b.md:41` ganhou a nota de quando passou a valer.
- **Fora do DESTINO (não tocado):** REV40-01 (e2e) já resolvido no `b7baa4e` (FIX-E2E18b); REV40-02 (lint não lê `desc` array em `magic-items`) segue aberto, card de lint em `scripts\`; docs de estado (`README.md:3`, `:261`, `proposta.md:3`) seguem com drift de contagens (já registrado em PT-7…PT-20); Observação 4 do PT-20 (caixa de `Exaustão` em monstros das fases 4/5c) segue fora do card.
- **Evidência do PT-19 é snapshot do commit `2821d4d`:** os totais (1052 → 1206, sha `833502ab…`, glossário `faa51a81…`) ficaram como estavam; só os pontos do REV41-06/08 foram acertados.
- **Não rodei `app\web` nem o e2e:** nenhuma mudança afeta web (só prosa PT no overlay, glossário e documentação); a spec e2e `18` é de outro lane (`app\e2e`, FIX-E2E18b).
- **Pirâmide:** `evidencia\pos-fase-b\fixpt-j\` (00-index, 01-summary, 02-analysis, 03-dossiers/validacao).

## 6 · Commit

- `fix(catalog): polimentos da revisao PT-20 (fase 7b magic-items M-Z)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `app\server\catalog\pt-BR\glossario.json`, `app\server\catalog\pt-BR\manifest.pt-BR.json`, `evidencia\pos-fase-b\pt19-fase7b.md`, `evidencia\pos-fase-b\pt19-fase7b\03-dossiers\amostras-e-anomalias.md`, `evidencia\pos-fase-b\fixpt-j.md`, `evidencia\pos-fase-b\fixpt-j\**`.
