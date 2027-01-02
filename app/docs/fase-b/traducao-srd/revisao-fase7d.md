# PT-20b · Verificação curta do FIX-PT-J — REV41-01…08 da fase 7b (`magic-items` M–Z)

- **Card:** PT-20b (`t_2cc63537`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase7d.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `46a21e492c15656e31bfdd03c63e0defdefa801d` — «fix(catalog): polimentos da revisao PT-20 (fase 7b magic-items M-Z)» (**FIX-PT-J**), pai `b7baa4eb4372c41c62c6d73a5ae9e7f00f859bc5`. HEAD no início e no fim: `46a21e4` (`git status --short` vazio nos dois momentos).
- **Objeto (1 commit, `git show --numstat 46a21e4`):** `catalog.pt-BR.json` **12/12** · `glossario.json` **10/4** · `manifest.pt-BR.json` **1/1** · `evidencia/pos-fase-b/pt19-fase7b.md` 2/2 · `pt19-fase7b/03-dossiers/amostras-e-anomalias.md` 1/1 · `evidencia/pos-fase-b/fixpt-j.md` +136 · pirâmide `fixpt-j\**` (`00-index` 21, `01-summary/resumo-docs` 30, `02-analysis/mapa-codigo-doc` 76, `03-dossiers/validacao` 115) — 10 arquivos no total. **Zero** em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `nomes-canonicos-EN.json` e `catalog\manifest.json`.
- **Método:** leitura de `revisao-fase7c.md` (REV41-01…08), `evidencia\pos-fase-b\fixpt-j.md` (+ pirâmide) e `git show 46a21e4`; **script próprio** (Python) sobre o HEAD e o pai `b7baa4e` (diff entrada a entrada, diff de tokens, paridade EN×PT dos 154, grupos de linha EN-idêntica normalizada, tabelas/células, títulos `**_…._**`, contagens `Shield`/`Escudo`/`Neutro e Maligno`, round-trip JSON, sha256, CR/LF, contagem `prosa` do termo novo); execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push; sem `kanban_block`.

---

## 1 · Veredito: **APROVADO**

**8 de 8 REV41 · 0 abertos · 2 observações cosméticas (evidência/glossário), nenhuma de produto.**

O commit `46a21e4` aplica exatamente o que o PT-20 pediu, sem efeito colateral: **12 campos `descricaoPt` alterados, 35 trocas de string**, só prosa PT; **1.194 das 1.206 entradas do overlay `deep-equal` ao pai e na mesma ordem**; chaves `{nomePt, descricaoPt}` intactas em 154/154 (`campos` 0); 0 número, 0 dado, 0 `|`, 0 `**`/`*`, 0 `–`/`−`/`—`/`#` e 0 linha alterados. Paridade EN×PT do recorte M–Z no HEAD: **0 issue** (154/154 nos números/dados, 754=754 linhas, 762=762 `|`, 192=192 `**`, 444=444 `*`, 83 `–`, 1 `−`, 9 `—`, 14 `#`; 22 itens com tabela/215 linhas `|`); PT 108.545 → **108.546** chars (EN 100.354; razão 1,0816). Glossário 190 → **191 termos** (`Neutral evil`; `ocorrenciasSnapshot: 31` reproduzido pelo meu método `prosa`, 1 no recorte), único termo antigo alterado = `bead` (só a `nota`); `regras.fase7b` ganhou a **(23)**; `regras.fase7` intocado. Manifesto regenerado (`sha256` do overlay = `0cf62e6a…`, 912.458 B, 1.206 entradas). Snapshot `20cab21f…` (1.966.533 B) e canônicos `da887e48…` intocados. **Lint 1206/1206 (exit 0) · validador 1206/1206 (exit 0) · servidor 35/35 arquivos · 325/325**, igual ao baseline.

| # | Achado | Estado | `arquivo:linha` (HEAD) |
|---|---|---|---|
| REV41-01 | «Neutro e Mau» → «Neutro e Maligno» (`mysterious-deck`) | **CORRIGIDO** | `catalog.pt-BR.json:6154`; `glossario.json:1084-1088`, `:21`, `:1111`, `:1113` |
| REV41-02 | «resistência Lendária» → «Resistência Lendária» (`vorpal-sword`) | **CORRIGIDO** | `catalog.pt-BR.json:6618` |
| REV41-03 | `Light.` → «Luz.» (`mace-of-disruption`) | **CORRIGIDO** | `catalog.pt-BR.json:6106` |
| REV41-04 | «minúscula conta» → «minúscula gota» (2 poções) | **CORRIGIDO** | `catalog.pt-BR.json:6238`, `:6246`; `glossario.json:1027` |
| REV41-05 | caixa da tabela `Tipo de dano` — 30 células iguais | **CORRIGIDO** | `:6286` (10), `:6350` (10); `:5679` já minúscula |
| REV41-06 | frase do tecido idêntica nos 2 itens + evidência | **CORRIGIDO** | `:6222`, `:6706`; `pt19-fase7b.md:41` |
| REV41-07 | 8 títulos `**_…._**` em caixa de frase | **CORRIGIDO** | `:6302` (3), `:6314` (3), `:6354` (2); `glossario.json:21` |
| REV41-08 | evidência do `Shield` (29 EN → 0 PT) | **CORRIGIDO** | `pt19-fase7b.md:50`; `amostras-e-anomalias.md:165` |

*(linhas do `descricaoPt`; o overlay está em 6.721 linhas/LF e o glossário em 1.284 linhas/LF — conferido no arquivo do HEAD.)*

---

## 2 · Por REV41 — CORRIGIDO / AINDA ABERTO

### REV41-01 · **CORRIGIDO** — `catalog.pt-BR.json:6154` (`magic-items/mysterious-deck`, chave em `:6152`)
`*Médio Morto-vivo, Neutro e Maligno*` (EN `*Medium Undead, Neutral evil*`, linha EN literal no snapshot). Conferido: «Neutro e Mau» **0** no recorte e no overlay (277); «Neutro e Maligno» **1** (só o Avatar da morte). O par de *evil* existe de fato no catálogo: `Chaotic Evil` → «Caótico e Maligno» (`glossario.json:886`, 48 no snapshot) e `bag-of-beans` `:5691` («o treant é Caótico e Maligno… Caótico e Bom», EN `Chaotic Evil`/`Chaotic Good`). Registro no glossário: termo novo **`Neutral evil`** → «Neutro e Maligno» (`:1084-1088`; `ocorrenciasSnapshot: 31`, reproduzido pelo meu método `prosa` — 31 no snapshot, 1 no recorte de 154), `regras.fase7b` (23) (`:21`), `ocorrencias.aplicaSe` (`:1111`) e `.card` (`:1113`).
**Observação (OBS-1):** `fixpt-j.md:31` (e o texto herdado de `revisao-fase7c.md:25`) cita `deck-of-illusions` (`:5858`) para «Caótico e Maligno» — esse item **não tem texto de tendência** (0 «Caótico»/«Maligno»); a frase está em **`bag-of-beans` `:5691`**. É imprecisão de **referência na evidência**, não do overlay (o overlay e o glossário estão certos). Correção mínima sugerida: trocar o id citado em `fixpt-j.md:31` (e, se quiserem, no texto do PT-20).

### REV41-02 · **CORRIGIDO** — `catalog.pt-BR.json:6618` (`magic-items/vorpal-sword`)
«Se a criatura tiver **Resistência Lendária**, ela pode gastar…» (EN `If the creature has Legendary Resistance`). «resistência Lendária» **0** no recorte; «Resistência Lendária» **1** (`vorpal-sword`), igual ao termo `Legendary Resistance` (`glossario.json:1006`, cuja `nota` cita a mesma frase) e ao título de `regras.fase7b` (20)/(23) (`:21`).

### REV41-03 · **CORRIGIDO** — `catalog.pt-BR.json:6106` (`magic-items/mace-of-disruption`)
3.ª linha do `descricaoPt`: `Luz. Enquanto você segura esta arma, ela emite luz plena em um raio de 20 pés e luz penumbra por mais 20 pés.` (EN `Light. While you hold this weapon…`). «Leve.» **0** no recorte (e 0 linha iniciando «Leve.»); 1 linha «Luz.» (só `mace-of-disruption`). `propriedadesDeArma` (Light → Leve) e a magia `Light` → «Luz» intactos; decisão registrada em `regras.fase7b` (23).

### REV41-04 · **CORRIGIDO** — `catalog.pt-BR.json:6238` (`potion-of-diminution`) e `:6246` (`potion-of-growth`)
«…se contrai continuamente até uma **minúscula gota**…» / «…se expande continuamente a partir de uma **minúscula gota**…». «minúscula conta» **0** no recorte; «minúscula gota» **2** (os dois). `oil-of-etherealness` segue com «Gotas» (exceção do termo `bead`, `glossario.json:1024`; `nota` em `:1027` agora cita «FIX-PT-J (REV41-04): `tiny bead` em `potion-of-diminution`/`potion-of-growth` (2×) → «minúscula gota»»; `ocorrenciasSnapshot` 34 e contagem intactos).

### REV41-05 · **CORRIGIDO** — `catalog.pt-BR.json:6286` (`potion-of-resistance`), `:6350` (`ring-of-resistance`), `:5679` (`armor-of-resistance`)
As **30 células** de tipo de dano das três tabelas (`1d10 | Tipo de dano`, 10 por item) estão na **mesma caixa, minúscula**, e são as mesmas 10 strings: `ácido, frio, fogo, força, relâmpago, necrótico, veneno, psíquico, radiante, trovão` (conferido célula a célula, igualdade das três colunas). Trocas: 10 células em `:6286` + 10 em `:6350` (as 20 que estavam em Maiúscula; `:5679` já era minúscula, 0 troca). Coluna `Gema` do `ring-of-resistance` (Pérola…Espinélio) é outra coluna, ficou como estava. Números, posições, `|---|` e `|` idênticos ao EN (0 regra).

### REV41-06 · **CORRIGIDO** — `catalog.pt-BR.json:6222` (`portable-hole`) e `:6706` (`well-of-many-worlds`); evidência `pt19-fase7b.md:41`
Linha 2 do `descricaoPt` **idêntica** nos dois, igual à frase que a evidência já declarava: «Este tecido preto fino, macio como seda, está dobrado nas dimensões de um lenço. Ele se desdobra em uma folha circular de 6 pés de diâmetro.» (EN idêntico nos 2). Script próprio: **0** grupos de linha EN-idêntica (dígitos → `#`) com PT divergente nos 154 — meu script conta 555 grupos normalizados (a evidência do FIX diz 553; diferença de método, não material — o resultado que importa, 0 divergentes, bate). `pt19-fase7b.md:41` ganhou «— **efetivado no FIX-PT-J (REV41-06)**: … agora os dois trazem esta frase»; `regras.fase7b` (20) mantido.

### REV41-07 · **CORRIGIDO** — `catalog.pt-BR.json:6302`, `:6314`, `:6354` (8 strings)
- `quarterstaff-of-the-acrobat` (`:6302`): «**_Assistência acrobática (somente formas de Bordão e de vara de 10 pés)._**» · «**_Deflexão de ataque (somente forma de Bordão)._**» · «**_Arma à distância (somente forma de Bordão)._**»
- `ring-of-elemental-command` (`:6314`): «**_Perdição elemental._**» · «**_Compulsão elemental._**» · «**_Foco elemental._**»
- `ring-of-shooting-stars` (`:6354`): «**_Esferas de relâmpago._**» · «**_Estrelas cadentes._**»

Conferido no recorte (61 títulos `**_…._**` ao todo): restam só «**_Movimento Incorpóreo._**» / «**_Ataque Múltiplo._**» (`mysterious-deck` — convenção de bloco de estatísticas, defensável, como `giant-insect`/`summon-dragon`) e «**_Fogo Feérico._**» (`ring-of-shooting-stars` — `nomePt` da magia, nome próprio). Em A–L, 1 caso pré-existente (`hat-of-many-spells`: «**_Foco de Conjuração._**»), fora do recorte. Decisão registrada em `regras.fase7b` (23) (`glossario.json:21`). Nota: as mudanças de caixa tocam 16 palavras (11 em `quarterstaff`, 3 em `ring-of-elemental-command`, 2 em `ring-of-shooting-stars`), sem tocar `Bordão` nem `Fogo Feérico`.

### REV41-08 · **CORRIGIDO** — `pt19-fase7b.md:50` e `amostras-e-anomalias.md:165`
Ambos agora dizem: «`Shield` 29 EN → 0 PT (as 29 são o escudo físico → «Escudo»; a magia *Shield* não ocorre no recorte)» (+ «corrigido no FIX-PT-J (REV41-08)»). Reconferido por script no HEAD: `\bShield\b` no EN dos 154 = **29** — `shield` 4, `shield-1` 3, `shield-2` 3, `shield-3` 3, `sentinel-shield` 3, `shield-of-missile-attraction` 4, `shield-of-the-cavalier` 7, `spellguard-shield` 2 (= 8 itens de escudo físico); `Shield` no PT = **0**; «Escudo» no PT = **29**; `staff-of-the-magi` sem `Shield` (0). `Cure Wounds` 3 → 2 confere (inalterado); `Bag of Holding` 2=2, `Fireball` 8=8, `Magic Missile` 3=3.

---

## 3 · Diferença textual: 12 campos / 35 trocas (recontada por script próprio)

- **12 campos `descricaoPt`** alterados (chaves e ordem iguais; 1.194 de 1.206 entradas `deep-equal` ao pai): `mace-of-disruption`, `mysterious-deck`, `portable-hole`, `potion-of-diminution`, `potion-of-growth`, `potion-of-resistance`, `quarterstaff-of-the-acrobat`, `ring-of-elemental-command`, `ring-of-resistance`, `ring-of-shooting-stars`, `vorpal-sword`, `well-of-many-worlds`. Nenhuma chave além de `descricaoPt` mudou em nenhuma entrada; `nomePt` 154/154 intocado.
- **35 trocas de string** = REV41-01 **1** + 02 **1** + 03 **1** + 04 **2** + 05 **20** + 06 **2** + 07 **8**. (Por palavra o meu diff de tokens dá 47 tokens alterados — 16 deles só caixa nos 8 títulos; 39 blocos de token sem agrupar. A contagem 35 fecha pela unidade «célula/título/frase».)
- **Paridade EN×PT (154) no HEAD:** 0 issue — dígitos 1.222 = 1.222; linhas 754=754; `|` 762=762; `**` 192=192; `*` 444=444 (60 simples + 384 de `**`); `–` 83=83; `−` 1=1; `—` 9=9; `#` 14=14; 22 itens com tabela / 215 linhas `|`; 0 linha útil EN==PT nova (as 6 linhas iguais são linhas numéricas de tabela: 3 de atributo do Avatar, 2 dados de esfera, `| Fireball | 3 |`); 0 termo proibido (`saving throw`/`spell slot`/`advantage`/`disadvantage`); PT 108.546 chars × EN 100.354 (razão 1,0816; +1 char vs PT-19).
- **Glossário:** 190 → **191 termos**; `deep-equal` nos 190 anteriores exceto `bead` (`nota` em `:1027`); novo termo `Neutral evil` no fim (`:1084-1088`); `regras.fase7b` (23) (`:21`); `regras.fase7` (`:20`) inalterado; `aplicaSe` (`:1111`) e `card` (`:1113`) atualizados; `termosProibidosNoPt`/`siglas`/`naoTraduzir`/`propriedadesDeArma`/`maestriasDeArma` intactos; round-trip `indent=2` ok em overlay e glossário; 0 `\r`.
- **Arquivos/hashes no HEAD (sha256 próprio):** overlay `0cf62e6a3ddebdae8f79ee23e080b32988c374df4ae173362f2bb5ffa6349c5d` (912.458 B, 6.721 linhas, 1.206 entradas) = `manifest.pt-BR.json:5` (`:6` bytes 912458, `:7` entries 1206, `:9` snapshot sha) · manifesto `f414151e…` (328 B) · glossário `8384014b…` (90.129 B, 1.284 linhas, 191 termos) · snapshot `20cab21f…` (1.966.533 B, intocado) · canônicos `da887e48…` (intocado) · `catalog\manifest.json` `10ab89cc…` (intocado).

---

## 4 · Testes e comandos — rodados de verdade

| Suíte / comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| `cd app\server && npm test` | **35/35 arquivos · 325/325 testes** (11,9 s) — igual ao baseline do PT-19; 0 teste alterado no commit |
| `git diff --numstat b7baa4e..46a21e4` | `catalog.pt-BR.json` 12/12 · `glossario.json` 10/4 · `manifest.pt-BR.json` 1/1 · `pt19-fase7b.md` 2/2 · `amostras-e-anomalias.md` 1/1 · `fixpt-j.md` 136/0 · pirâmide 21+30+76+115/0 — 10 arquivos, 0 em `src`/`scripts`/`test`/`web`/`e2e` |
| Script próprio (diff/paridade/células/títulos/contagens) | 12 campos, 35 trocas, 1.194 `deep-equal`, 0 issue de paridade, 30 células iguais, 8 títulos em caixa de frase, `Shield` 29→0 / «Escudo» 29, `Neutral evil` `prosa` 31, 0 divergência de template nos 154 |
| Export limpo do HEAD (`git archive 46a21e4 app` → scratch): `node scripts/i18n-lint.mjs` · `--check` · vitest do servidor | **1206/1206** exit 0 · **1206/1206** exit 0 · **35/35 arquivos · 325/325** — os mesmos resultados da worktree (ver nota abaixo) |

**Worktree compartilhado (nota):** durante esta verificação havia alterações **não commitadas de outro card** em `app\server\scripts\i18n-lint.mjs` e `app\server\test\i18n-lint.test.js` (endereço do REV40-02; não é deste card e não foi tocado). Para não medir código alheio, lint, validador e a suíte do servidor foram **reexecutados a partir de um export limpo do HEAD** (`git archive 46a21e4`), com os mesmos resultados (1206/1206; 1206/1206; 35/35 · 325/325). O commit desta verificação contém **só** `revisao-fase7d.md`.

---

## 5 · O que não verifiquei e observações

- **Não rodei `app\web` (391) nem o e2e (spec 18):** o commit não toca `app\web` nem `app\e2e` (só prosa PT do overlay, glossário, manifesto e documentação); os dois valem para os cards de código.
- **Verificação curta:** li EN×PT os **12 campos alterados** e o contexto (blocos citados pela revisão PT-20); os 142 itens restantes do recorte só por script (paridade/estrutura/template). Não refiz a amostra editorial de 87 do PT-20.
- **`web\` do original:** não lido. **UI/navegador:** não aberta (nada de UI mudou).
- **REV40-02 (fora do escopo):** o lint continua sem comparar EN×PT para `magic-items` (`desc` array) — nada no FIX-PT-J mexeu em código; segue para o card de lint.
- **OBS-1 (evidência, não bloqueia):** `fixpt-j.md:31` cita `deck-of-illusions` para «Caótico e Maligno»; a frase está em `bag-of-beans` (`catalog.pt-BR.json:5691`), e `deck-of-illusions` não tem texto de tendência (0 «Caótico»/«Maligno»). O par do glossário (`Chaotic Evil` → «Caótico e Maligno», `glossario.json:886`) é real (48 no snapshot) — a correção do overlay (REV41-01) é a certa; só a referência na evidência está trocada (herdada de `revisao-fase7c.md:25`).
- **OBS-2 (glossário, cosmético):** na `nota` do termo novo `Neutral evil` (`glossario.json:1088`), «unidas por `\\\\n`» está com 4 barras (os demais termos trazem `\\n`, 2 barras) — dupla escape só nessa `nota`; não afeta dado nem validação.
- **OBS-3 (método):** a evidência do FIX fala em 553 grupos de linha EN-idêntica normalizada; meu script acha 555 (dígitos → `#`, 558 com os 3 separadores `|---|`). Diferença de método; **0 divergentes** nos dois.
- **Fora do escopo (inalterado):** REV40-01 já resolvido no `b7baa4e` (FIX-E2E18b); docs de estado (`README.md:3`, `:261`, `proposta.md:3`) e a caixa de `Exaustão` em monstros (Observação 4 do PT-20) seguem como estavam.

---

## 6 · HEAD, números e commit

- **HEAD:** `46a21e492c15656e31bfdd03c63e0defdefa801d` — «fix(catalog): polimentos da revisao PT-20 (fase 7b magic-items M-Z)» (pai `b7baa4eb…`); `git status --short` vazio no início e no fim.
- **Números:** **8/8 REV41 corrigidos · 0 abertos** · 12 campos/35 trocas no overlay (12/12) · glossário 10/4 (190 → 191 termos) · manifesto 1/1 · evidência 2/2 + 1/1 (+ `fixpt-j.md` e pirâmide) · lint **1206/1206** (exit 0) · validador **1206/1206** (exit 0) · servidor **35/35 · 325/325** · paridade EN×PT 154/154 **0 issue** · PT 108.546 chars (EN 100.354, razão 1,0816) · overlay `0cf62e6a…` (912.458 B, 6.721 linhas) · glossário `8384014b…` (90.129 B, 1.284 linhas) · manifesto `f414151e…` (328 B) · snapshot `20cab21f…` intacto · `magic-items` **277/277** · **Veredito APROVADO**.
- **Commit desta verificação:** `docs(review): verificacao do FIX-PT-J (fase 7b)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`), só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase7d.md`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7c.md
 -> PT-20 (REV41-01…08 em :24-66; tabela :68-77); o parecer que originou o FIX-PT-J
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j.md
 -> FIX-PT-J: placar (:10-19), antes → depois (:25-95), glossário (:97-104), validação (:106-121), decisões (:123-132); OBS-1 em :31
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> mace-of-disruption :6104-6107 (Luz. em :6106) · mysterious-deck :6152-6155 (Neutro e Maligno em :6154) · portable-hole :6220-6223 (:6222) · potion-of-diminution :6236-6239 (:6238) · potion-of-growth :6244-6247 (:6246) · potion-of-resistance :6284-6287 (:6286) · quarterstaff-of-the-acrobat :6300-6303 (:6302) · ring-of-elemental-command :6312-6315 (:6314) · ring-of-resistance :6348-6351 (:6350) · ring-of-shooting-stars :6352-6355 (:6354) · vorpal-sword :6616-6619 (:6618) · well-of-many-worlds :6704-6707 (:6706) · armor-of-resistance :5677-5680 (:5679) · bag-of-beans :5689-5692 (:5691, OBS-1) · deck-of-illusions :5856-5859 (sem texto de tendência)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regras.fase7 :20 · regras.fase7b :21 (23) · Chaotic Evil :886 · Legendary Resistance :1006 · bead :1024 (nota :1027) · Neutral evil :1084-1088 · ocorrencias.aplicaSe :1111 · ocorrencias.card :1113
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5 sha 0cf62e6a… · :6 bytes 912458 · :7 entries 1206 · :9 snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b.md
 -> :41 frase do tecido (REV41-06) · :50 Shield 29 → 0 (REV41-08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b\03-dossiers\amostras-e-anomalias.md
 -> :165 Shield 29 → 0 (REV41-08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> snapshot 20cab21f… (1.966.533 B) — só leitura
```
