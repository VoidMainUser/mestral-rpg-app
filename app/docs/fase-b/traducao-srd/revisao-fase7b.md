# PT-18b · Re-review curto do FIX-PT-I — confirmar `REV40-01…07` (fase 7 da tradução PT-BR, `magic-items` A–L)

- **Card:** PT-18b (`t_03d70966`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase7b.md`) · **Data:** 2027-01-01.
- **HEAD revisado (objeto):** `1f8035dd7365565ed84f9f9f2b5433aca3bfa741` — «fix(catalog): ajustes da revisao PT-18 (fase 7 magic-items A-L)» (**FIX-PT-I**), pai `2821d4d` (PT-19, `magic-items` M–Z). Foi o HEAD no início e no fim da conferência (`git status --short` vazio; nenhum commit de outro card durante a revisão).
- **Objeto (1 commit):** `catalog.pt-BR.json` **8/8** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `evidencia/pos-fase-b/pt17-fase7.md` 2/2 · `pt17-fase7\03-dossiers\amostras-e-anomalias.md` 1/1 · `evidencia/pos-fase-b/fixpt-i.md` +108 · `fixpt-i\**` (`00-index` 9, `01-summary/resumo-docs` 19, `02-analysis/mapa-codigo-doc` 52, `03-dossiers/validacao` 80). **Zero** em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json` e `nomes-canonicos-EN.json`.
- **Escopo:** verificação curta dos 7 achados `REV40-xx` de `revisao-fase7.md` (PT-18: 0 B · 2 A · 5 P) contra o commit `1f8035d`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-fase7.md`, `evidencia\pos-fase-b\fixpt-i.md`, `pt17-fase7.md` e da pirâmide `fixpt-i\**`; `git show 1f8035d` (diff completo) e `--numstat`; parse próprio do overlay (`1f8035d` × pai `2821d4d`: entradas, ordem, chaves, campos; diff de strings); paridade EN×PT dos 123 itens A–L (dados, números nas duas direções, linhas, `|`, `**`, `*`, `\*`, `–`, `−`); agrupamento por linha EN normalizada (dígitos → `#`) para template divergente; contagem própria de `\bShield\b`, «energia», «dano de força», comprimentos de `figurine-of-wondrous-power`/`ioun-stone`; leitura das linhas editadas da evidência; `sha256sum` próprio (disco × blob); execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`, da spec e2e `18-pt2-traducao.spec.mjs` e de 2 probes `node` (lint de invariantes com entrada adulterada; `getCatalogEntry`).

---

## 1 · Veredito: **APROVADO**

**5/5 aplicáveis CORRIGIDOS (`REV40-03…07`) · 0 AINDA ABERTO · 2 fora de escopo (código/teste: `REV40-01` e `REV40-02`).**

O diff `1f8035d` faz exatamente o que a evidência declara: **8 entradas** do overlay alteradas (só `descricaoPt`, **14 trocas de string**), as 1.198 outras `deep-equal` ao `2821d4d` na mesma ordem; glossário com 1 linha (`regras.fase7`: anotação na (12) + (14) nova; 190 termos, 0 mudança em `termos`); manifesto regenerado (`7f91e2cd…`/912.458 B/1206); evidência do PT-17 acertada nos 3 pontos do REV40-07; nada tocado em código/teste. Paridade EN×PT nos 123 itens: dados **81=81**, números **1.040=1.040** (as 3 diferenças são só separador de milhar `1,000`→`1.000`/`8,000`→`8.000`, convenção da fase 6), linhas **677=677**, `|` **877=877**, `**` 74=74, `*` 180=180, `\*` 1=1, `–` 87=87, `−` 5=5; **0** grupo de linha EN-idêntica com PT divergente (normalizando dígitos); PT 90.055 → **97.209** chars (razão 1,0794). Lint **1206/1206**, validador **1206/1206**, servidor **35/35 · 325/325**.

Os 2 atritos (`REV40-01` e `REV40-02`) seguem como estavam: são de **código/teste** (fora do DESTINO do FIX-PT-I) e já tinham dono no PT-18. Reconferi os dois no HEAD: a spec `18-pt2-traducao` continua **12 passed · 2 failed** (o PT-19 traduziu `vorpal-sword`, que virou o exemplo «sem tradução` no FIX-E2E18) e o lint continua cego para `magic-items` (probe: `magic-items/armor` adulterado → `ok:true, 0 violations`; `spells/fireball` → 4 violações). Nenhum dos dois bloqueia o FIX-PT-I.

---

## 2 · Por achado (`REV40-01…07`)

### 2.1 · REV40-03 · Force → «dano de força»/`força` em 3 itens — **CORRIGIDO**
`catalog.pt-BR.json` (HEAD): `:5635` `magic-items/ammunition-of-slaying` «6d10 de **dano de força** extra» · `:5679` `magic-items/armor-of-resistance` `| 4 | força |` · `:5691` `magic-items/bag-of-beans` 2× «**dano de força**» (4 strings). Meu diff de strings: 1+1+2 = 4. Nos 123 itens: **0** «dano de energia»; «dano de força» 10×; «energia» 6× restantes, todas legítimas sem `Force` no EN (`cubic-gate` «energia mágica», `elemental-gem` «energia elemental», `energy-bow` 4×: «energia dourada», «flecha de energia», «Escada de energia», «flechas de energia»). Números/dados 123/123 iguais.

### 2.2 · REV40-04 · família das trompas com uma forma só — **CORRIGIDO**
`:6046` (`horn-of-valhalla`) e `:6050` (`horn-of-valhalla-1`) → «guerreiros **vivos e que respiram**»; as 5 trompas (`:6046`, `:6050`, `:6054`, `:6058`, `:6062`) agora dizem «vivos e que respiram» (1× cada; 0 «vivos que respiram»). Script próprio: **0** grupo de linha EN-idêntica com PT divergente (normalizando números nos dois lados; restam só as linhas de bônus `+#` de `ammunition-2/3`, `armor-1..3`, `weapon/weapon-1..3`, que mudam de número por item).

### 2.3 · REV40-05 · `deck-of-illusions`: «The card drawer» → **CORRIGIDO**
`:5858` `magic-items/deck-of-illusions`: linha da tabela `| 97–00 | **Quem saca a carta** |` e rodapé «(exceto **quem saca a carta**)» (2 strings); **0** «compra» no item; alinhado a «sacar uma carta ao acaso do baralho»/«suas cartas forem sacadas ao acaso». `\*` e números intactos (`1d20 − 1`).

### 2.4 · REV40-06 · caixa — **CORRIGIDO** (6 strings)
- `:5858` `deck-of-illusions`: `| 16–18 | **Berserker** |`, `| 31–33 | **Ettin** |`, `| 88–90 | **Troll** |` (= `nomePt` de `monsters/berserker`/`ettin`/`troll`; as 30 outras linhas já em maiúscula; 0 minúscula restante);
- `:5794` `cloak-of-arachnida`: «**Escalada de aranha.**» (0 «Escalada de Aranha.»);
- `:5874` `dragon-orb`: «**_Chamar dragões._**» e «**_Destruindo um orbe._**» (caixa de frase, como os outros 6 `**_…_**` do recorte).
Regra registrada em `glossario.json` → `regras.fase7` **(14)**.

### 2.5 · REV40-07 · rastreabilidade da evidência do PT-17 — **CORRIGIDO** (3 pontos)
| Ponto | HEAD | Reconferência própria |
|---|---|---|
| `pt17-fase7.md:47` | «campo PT mais longo: `figurine-of-wondrous-power` **5.966** chars (EN **5.444**); `ioun-stone` **4.308** (EN **3.890**) — números corrigidos no FIX-PT-I (REV40-07)» | `len(descricaoPt)` = **5.966**/EN **5.444** e **4.308**/EN **3.890** ✓ (os da tabela `ids-fase7.md:91`/`:124`); 0 «4.203»/«4.041»/«3.144»/«3.027» no arquivo |
| `pt17-fase7.md:56` + `glossario.json` → `regras.fase7` (12) | anotados: restauração de «dano de força» **efetivada no FIX-PT-I (REV40-03)**; «o \"e \" de «vivos e que respiram» nas 5 só entrou no FIX-PT-I, REV40-04» | texto presente nas duas linhas; agora verdadeiro contra o overlay (§2.1–2.2) ✓ |
| `amostras-e-anomalias.md:113` | «**5** em `animated-shield`, **3** em `arrow-catching-shield` e **1** em `bracers-of-defense` … `shield-of-missile-attraction` é de M–Z, fora do recorte A–L» | contagem própria no EN dos 123 (`\bShield\b`): animated-shield **5**, arrow-catching-shield **3**, bracers-of-defense **1** + 1 a magia em `cube-of-force`; PT «Escudo» 5/3/1; `shield-of-missile-attraction` não está no recorte (0× em `pt17-fase7.md`, só na nota de correção do dossiê) ✓ |

### 2.6 · REV40-01 · e2e spec `18` com `magic-items/vorpal-sword` «sem tradução» — **FORA DE ESCOPO (código/teste e2e)**
`app\e2e\tests\18-pt2-traducao.spec.mjs` não está no diff (0 em `app/e2e`). No HEAD o teste segue: comentário `:93-101`; `:102` «item sem tradução (Vorpal Sword…)»; `:109` localizador `hasText: /^Vorpal Sword$/`; `:110` o assert que falha. O produto segue correto: o PT-19 (`2821d4d`) traduziu `magic-items/vorpal-sword` (`nomePt` «Espada vorpal» + `descricaoPt`; probe `getCatalogEntry` → `hasI18n: true`), e `app\server\test\catalog-i18n.test.js:285-289` agora espera `i18n` em `vorpal-sword`. **Rodei a spec:** **12 passed · 2 failed** (2,0 min) — as 2 falhas são o teste do Vorpal Sword (desktop + mobile) em **`:110`**. `magic-items` fechou **277/277**; restam **120** registros só EN (`classes` 12, `subclasses` 12, `subspecies` 24, `backgrounds` 4, `traits` 68) — `classes/fighter` segue sem `i18n` (probe: `hasI18n: false`), sugestão de exemplo já registrada no FIX-PT-I. Nada no overlay depende disso; o vermelho persiste até o card de e2e.

### 2.7 · REV40-02 · lint não compara EN×PT em `magic-items` — **FORA DE ESCOPO (código — `app\server\scripts`)**
`app\server\scripts\i18n-lint.mjs` não está no diff (último commit do arquivo: `374982f`, pré-PT-17). `recordDescriptionEN` (`:80-85`) lê `record?.description` e `magic-items` usa `desc` (array) → o EN chega vazio a `checkProsePair` (`:171-180`). **Probe `node` no HEAD:** `lintOverlayInvariants` com `magic-items/armor` adulterado (`descricaoPt: 'Texto sem número nenhum; e sem Armor Class'`) → `{ok:true, checked:1206, violations:[]}`; a mesma adulteração em `spells/fireball` → **4 violações** (`dado_ausente` 8d6, `numero_ausente` 20/8/6). O CLI passa **1206/1206** (exit 0), mas para os **277** itens mágicos as checagens de dados/números/canônicos passam em branco. Correção mínima (lane de código, como no PT-18): aceitar `record.desc` (array/string) em `recordDescriptionEN` + teste com um `magic-items/*` adulterado. **Não toquei** (código).

---

## 3 · Integridade do diff `1f8035d` e sha/bytes (LF)

| Item | Medição própria (HEAD `1f8035d`, blob = disco) |
|---|---|
| `catalog.pt-BR.json` | **912.458 B** (pai 912.462; Δ −4 B = «energia»→«força» 4× e «vivos»→«vivos e» 2×) · sha256 `7f91e2cdfe5016e94a041d5823860f23a71385d918e590a18e306117a66154b3` · **6.721 linhas** · 0 CR · 1.206 entradas · numstat **8/8** · **8 entradas / 8 campos `descricaoPt` / 14 trocas de string**: `ammunition-of-slaying` :5635, `armor-of-resistance` :5679, `bag-of-beans` :5691 (2), `cloak-of-arachnida` :5794, `deck-of-illusions` :5858 (5), `dragon-orb` :5874 (2), `horn-of-valhalla` :6046, `horn-of-valhalla-1` :6050 · ordem e chaves iguais ao `2821d4d`; 1.198 entradas `deep-equal` (115 das 123 A–L) |
| `manifest.pt-BR.json` | 328 B · sha256 `efe12e02b996942e199cc44474a50dbf17884812207e09bd4ee352aa0aa9c354` · `sha256: 7f91e2cd…` = sha do overlay · `bytes: 912458` = tamanho do overlay · `entries: 1206` · `sourceSnapshotSha256: 20cab21f…` · numstat 2/2 |
| `glossario.json` | **87.262 B** · sha256 `2eaa9c1496f6cf7ff5285bbcc3a6b7b62c933ef398ff7fe2cee45c076a87a4ae` · 1.278 linhas · 0 CR · **190 termos** (0 mudança em `termos`) · numstat **1/1** (só `regras.fase7`: anotação na (12) + item (14)) · `regras.fase7b` (PT-19) idem |
| `srd-5.2.1.json` | 1.966.533 B · `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` · intocado (0 no diff) |
| `nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` · intocado (0 no diff) |
| Caminhos do diff | `git show --numstat 1f8035d`: só `app/server/catalog/pt-BR/{catalog.pt-BR.json, glossario.json, manifest.pt-BR.json}` + `evidencia/pos-fase-b/**` (pt17 2/2, amostras 1/1, `fixpt-i.md` + `fixpt-i\**`); nada em `src`, `scripts`, `test`, `app\web`, `app\e2e` |
| Paridade dos 123 itens A–L | dados 81=81 · números 1.040=1.040 (3 deltas = separador de milhar: `1,000`→`1.000` ×2, `8,000`→`8.000`) · linhas 677=677 · `\|` 877=877 · `**` 74=74 · `*` 180=180 · `\*` 1=1 · `–` 87=87 · `−` 5=5 · PT 90.055 → **97.209** chars (razão 1,0794) · template divergente: **0** grupos (dígitos normalizados nos dois lados) |

---

## 4 · Números executados (reais, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** (lacuna do REV40-02 para `desc` array segue, §2.7) |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** (lista as 1.206 entradas) |
| `cd app\server && npm test` | **35/35 arquivos · 325/325** (9,33 s) — igual ao baseline do PT-19 |
| `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` (informativa) | **12 passed · 2 failed** (2,0 min) — as 2 falhas são «item sem tradução (Vorpal Sword…)» (desktop + mobile) em `:110` → REV40-01 |
| Probe `node` — lint de invariantes (HEAD) | `magic-items/armor` adulterado → `{ok:true, checked:1206, violations:[]}`; `spells/fireball` adulterado → 4 violações → REV40-02 |
| Probe `node` — `catalog.js` (HEAD) | `getCatalogEntry('magic-items','vorpal-sword')` → `hasI18n: true`, `nomePt: 'Espada vorpal'`; `classes/fighter` → `hasI18n: false` |
| Auditoria EN×PT (script próprio, 123 itens) | 123/123 em overlay · 0 «dano de energia» · «dano de força» 10 · «energia» 6 (legítimas) · trompas 5/5 «vivos e que respiram» · `deck-of-illusions`: «Quem saca a carta» 2× / 0 «compra», Berserker/Ettin/Troll em maiúscula · «Escalada de aranha.» · «**_Chamar dragões._**»/«**_Destruindo um orbe._**» · grafo de template: 0 divergência |
| `sha256sum` (disco) = blob do commit | overlay `7f91e2cd…` ✓ · glossário `2eaa9c14…` ✓ · manifesto `efe12e02…` ✓ · snapshot `20cab21f…` ✓ · canônicos `da887e48…` ✓ |

---

## 5 · Observações (baixa prioridade; não bloqueiam)

1. **`fixpt-i.md` §2.1:** «restam **3** ocorrências legítimas de «energia» sem `Force` no EN» — são **6 ocorrências em 3 itens**: `cubic-gate` 1 («energia mágica»), `elemental-gem` 1 («energia elemental») e `energy-bow` 4 («energia dourada», «flecha de energia», «Escada de energia», «flechas de energia»). A frase lista 2 das 4 do `energy-bow` e conta «3»; o overlay está certo (0 «dano de energia») — só a contagem da evidência é imprecisa.
2. **`fixpt-i.md` §2.2:** «13 grupos de linha EN-idêntica» — com normalização simples de dígitos (`\d+` → `#`, incluindo linhas de tabela) meu script conta 27 grupos; o que importa confere: **0** com PT divergente. Critério diferente, não erro.
3. **Comentário da spec `18-pt2-traducao.spec.mjs:93-101`:** descreve o estado de 1.052 entradas (FIX-E2E18) e «154 de 277 itens mágicos ainda sem tradução» — hoje são 1.206 e 277/277; o comentário é datado, mas o teste é o que falha (REV40-01, dono e2e).
4. **Δ de bytes do overlay (−4 B):** confere com as trocas: «energia»(7 B)→«força»(6 B) em 4 lugares = −4 B; «compra»→«saca» 2× = −4 B; «vivos»→«vivos e» 2× = +4 B; total −4 B (912.462 → 912.458). Coerente com `manifest.bytes`.
5. **Linhas citadas pelo FIX:** os `:linha` da evidência do FIX-PT-I apontam a linha do campo `descricaoPt` (não a da chave): `:5635`/`:5679`/`:5691`/`:5794`/`:5858`/`:5874`/`:6046`/`:6050` — conferem todas no HEAD (chave 2 linhas acima). A `revisao-fase7.md` (PT-18) citava a linha da chave (`:5856`, `:5792`…); mesma entrada.

---

## 6 · O que não verifiquei

- **`app\web`:** não rodei (o diff `1f8035d` não toca código, testes nem textos renderizados — só prosa PT no overlay, glossário e documentação). UI/navegador: não abri a ficha de item mágico.
- **Suíte e2e completa:** não rodei — só a spec `18-pt2-traducao.spec.mjs` (a única que asserta `.cat-nome-pt`/`section.pt`/«Vorpal»; `grep` nas outras = 0).
- **Amostra editorial dos 123 itens e os 190 termos do glossário:** não reconferidos (herdados do PT-17/PT-19; esta é uma verificação curta e focada nos 7 ajustes). Só as linhas editadas da evidência do PT-17 e os 8 campos alterados do overlay foram lidos a fundo.
- **`web\` do original:** não lido.
- **Recontagem das 22 `ocorrenciasSnapshot` + 17 novos termos do glossário:** não refeita (0 mudança em `termos` neste commit: 190 → 190).
- **Observação sobre worktree:** `app\e2e\test-results` (saída do Playwright) fica fora do `git status` (ignorado); o worktree é o mesmo do FIX-PT-I no HEAD `1f8035d`.

---

## 7 · HEAD e commit

- **HEAD no início e no fim:** `1f8035dd7365565ed84f9f9f2b5433aca3bfa741` (FIX-PT-I), pai `2821d4d` (PT-19). `git log --oneline -4`: `1f8035d` · `2821d4d` · `84a9040` · `9c75a38`. `git status --short` vazio antes e depois.
- **Commit desta revisão:** `docs(review): re-review do FIX-PT-I (fase 7)` — **local, sem push**, só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase7b.md`); sha em `metadata.commits` no `kanban_complete`.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7.md
 -> PT-18: REV40-01…07 (:22-66), veredito e números (:10-16), tabela dos achados (:98-106)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-i.md
 -> placar REV40→estado (:8-20), antes→depois (:22-70), glossário (:71-77), validação (:78-95), aberto/fora (:96-105)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-i\00-index.md
 -> pirâmide da evidência do FIX-PT-I
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> 8 campos alterados: :5635 ammunition-of-slaying, :5679 armor-of-resistance, :5691 bag-of-beans, :5794 cloak-of-arachnida, :5858 deck-of-illusions, :5874 dragon-orb, :6046 horn-of-valhalla, :6050 horn-of-valhalla-1; trompas :6054/:6058/:6062; referências :5948 figurine-of-wondrous-power, :6080 ioun-stone, `magic-items/vorpal-sword` (PT-19)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regras.fase7 (12) anotada e (14) nova; 190 termos; 1.278 linhas, 87.262 B
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-7 sha 7f91e2cd… / 912458 bytes / 1206 entradas; snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> EN de referência (1.966.533 B, sha 20cab21f…, intocado)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\nomes-canonicos-EN.json
 -> sha da887e48… (intocado)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt17-fase7.md
 -> :47 comprimentos corrigidos; :56 nota de restauração (REV40-03/04)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt17-fase7\03-dossiers\amostras-e-anomalias.md
 -> :113 lista dos 9 «Shield» (5/3/1) + nota do shield-of-missile-attraction (M–Z)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :80-85 recordDescriptionEN (lê record.description); :135-180 checkProsePair — REV40-02 (inalterado desde 374982f)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :285-289 contrato do PT-19: vorpal-sword com i18n (nomePt «Espada vorpal»)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :93-101 comentário (datado); :102 teste «item sem tradução (Vorpal Sword)»; :109-110 localizador/assert que falha — REV40-01
```
