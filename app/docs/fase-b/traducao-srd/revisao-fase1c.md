# PT-8 · Revisão do restante da fase 1 da tradução PT-BR — skills (18), weapon-masteries (8), feats (17) e species (9) (PT-7)

- **Card:** PT-8 (`t_a3f5e5fa`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase1c.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `e65ad532c8eedf1ba8694a2dce553ce092586155` — «feat(catalog): traducao pt-BR de skills, weapon-masteries, feats e species (52)» (PT-7), pai `f800110`. É a árvore conferida; depois dele o HEAD avançou por commits **de outros cards** (`6db960c` review SES1, `ee76718` Web Push — que acrescenta `app/server/test/push.test.js` —, `ad42a8f` a11y, `79fd17a` UI de sessões, `645a294` spec de push) e **nenhum** toca `app/server/catalog/**`, `app/server/src/catalog*.js` nem os dois testes de i18n (`git log e65ad53..HEAD -- app/server/catalog app/server/test/catalog-i18n.test.js app/server/test/i18n-lint.test.js app/server/src/catalog.js app/server/src/catalog-i18n.js` = **vazio**). A árvore dos arquivos revisados é a do `e65ad53` (nota em §5).
- **Objeto (1 commit):** `e65ad53` — `catalog.pt-BR.json` (+199 linhas, 0 remoções), `glossario.json`, `manifest.pt-BR.json`, `test/catalog-i18n.test.js`, `test/i18n-lint.test.js` e `evidencia/pos-fase-b/pt7-fase1b*` (12 arquivos). Snapshot, `manifest.json`, `nomes-canonicos-EN.json`, `app/server/src/**`, `app/web/**` e `app/e2e/**` **não** aparecem no diff.
- **Método:** leitura de `proposta.md`, `revisao-fase1.md`, `revisao-fase1b.md`, `revisao-fase2.md`, `revisao-fase2b.md`, `evidencia\pos-fase-b\pt7-fase1b.md` e da pirâmide (`pt7-fase1b\**`); leitura do diff e dos arquivos no HEAD; **hash próprio** do snapshot, do overlay, do manifesto e do glossário; **script próprio** de auditoria em Python (52/52 ids, 43 campos `descricaoPt` EN×PT: multiconjunto de dados e de números **nas duas direções**, `**`, `\n`, espaço inicial; 80 termos do glossário em cobertura positiva; 20 termos novos recontados na prosa; colisões de `nomePt`; 198 entradas antigas comparadas ao pai); **checkout limpo** de `e65ad53` e de `f800110` (`git archive` em diretório próprio, com `core.autocrlf=false` + cópia do `catalog/`) para rodar as suítes **sem** o WIP dos outros cards; execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`, `cd app\web && npm test` e **probe `node`** sobre `catalog.js` real (merge, não-mutação, busca PT); leitura editorial EN×PT **integral das 43 prosas** (18 skills + 8 weapon-masteries + 17 feats) e dos 52 `nomePt`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push.

---

## 1 · Veredito: **APROVADO**

**0 Bloqueadores · 0 Atritos · 4 Polimentos.**

O conteúdo passa com folga: **52/52 registros** do restante da fase 1 traduzidos e fiéis ao EN — `skills` **18/18**, `weapon-masteries` **8/8**, `feats` **17/17** (`nomePt` + `descricaoPt`) e `species` **9/9** (só `nomePt`: o snapshot não tem `description` em `species`); overlay **só aditivo** (`199/0`; as 198 entradas anteriores ficaram idênticas), só chaves permitidas (`nomePt`/`descricaoPt`, **0** `campos`), snapshot **byte a byte intocado** (`20cab21f…`), overlay `0371f2fe…` (151.702 B, 250 entradas) = `manifest.pt-BR.json:5`, lint **250/250**, validador **250/250**, `npm test` do servidor **verde em checkout limpo de `e65ad53`** (32 arquivos · 236/236) e web **24 arquivos · 244/244**; **nenhum assert afrouxado** (3 asserts de estado 198→250 + 4 asserts novos de contagem por grupo). A UI não precisou mudar: o overlay é lido dinamicamente e `Biblioteca.jsx` já renderiza `entry.i18n` (e, para `species`, o cartão PT é corretamente omitido quando `blocos` está vazio).

Os 4 polimentos não bloqueiam: 1 é a **contagem de testes da evidência** (foi medida na árvore compartilhada, não no commit — em checkout limpo é 32/236, não 33/265), 2 são de **caixa/terminologia** em 2 talentos (tipos de dano, «resistência» e «vence» × o padrão do overlay) e 1 é **drift de docs de estado** (README/proposta ainda com 198 entradas e os 52 «só EN»), fora do DESTINO do PT-7.

---

## 2 · Achados `REV25-xx`

### REV25-01 · Polimento · dono: evidência do PT-7 (números de teste)
**Onde:** `evidencia\pos-fase-b\pt7-fase1b.md:62` e `:67`; `evidencia\pos-fase-b\pt7-fase1b\03-dossiers\validacao.md:10-11`.
**O que diverge:** a evidência registra `npm test` = **33 arquivos / 265 testes** (e o «baseline» «33 arquivos / 265 testes, 3 failed»). Em **checkout limpo de `e65ad53`** a suíte fecha **32 arquivos · 236/236** (todos verdes) e o pai limpo `f800110` fecha **32 arquivos · 236/236** (também verde, porque os asserts de então ainda esperavam 198). Os 33/265 são a **árvore compartilhada** do worktree, que tinha WIP de outro card em `app/server/src` e um arquivo de teste não commitado (hoje `push.test.js` de `ee76718`: na árvore compartilhada a corrida desta revisão deu 33 arquivos / 269 — 236 + 33 do Push). Não há falha de teste: só a contagem não é reproduzível do commit.
**Por que polimento:** número de validação que não reproduz do objeto deixa o próximo revisor em dúvida; a suíte está verde de fato, inclusive com os 3 asserts antigos antes do ajuste.
**Correção mínima:** trocar os números por `32 arquivos · 236/236 (checkout limpo de e65ad53)` nas duas linhas, ou declarar «árvore compartilhada às 00:30, com WIP de outro card». Só texto de evidência; overlay/manifesto não mudam.

### REV25-02 · Polimento · dono: conteúdo (`catalog.pt-BR.json`, `feats/boon-of-irresistible-offense`)
**Onde:** `app\server\catalog\pt-BR\catalog.pt-BR.json:1127` — «O dano **Contundente**, **Perfurante** e **Cortante** que você causa sempre ignora **Resistência**.»
**O que diverge:** o overlay existente (198 entradas) **nunca** capita tipo de dano depois de «dano» (0× «dano Contundente/Perfurante/Cortante/Psíquico/Radiante…» × **22×** «dano contundente/perfurante/cortante/psíquico» minúsculo) e usa «resistência» minúscula em **76** entradas («Resistência» maiúscula só aparece em «Teste de Resistência», outra expressão). O próprio feat irmão, `boon-of-the-night-spirit` (`:1135`), escreve «você tem **resistência** a todo o dano, exceto Psíquico e Radiante» — mesmo trecho, caixas opostas. O `glossario.json:351` já define `Resistance → resistência` (minúscula) e `regras.fase1b` (`:15`) diz «contundente/perfurante/cortante/psíquico/radiante (maiúsculos quando substantivo)» — aqui são adjetivos de «dano».
**Por que polimento:** regra de caixa é opcional para a leitura, mas o overlay é a referência das fases 3–5; duas grafias para o mesmo termo em 2 talentos vizinhos confunde o tradutor seguinte.
**Correção mínima:** «O dano contundente, perfurante e cortante que você causa sempre ignora resistência.» — 1 string; números/dados e lint intactos (o manifesto precisa de `--write`).

### REV25-03 · Polimento · dono: conteúdo (`catalog.pt-BR.json`, `feats/boon-of-fate`)
**Onde:** `app\server\catalog\pt-BR\catalog.pt-BR.json:1123` — «Quando você ou outra criatura a até 60 pés de você **vence** ou falha em um **Teste** de d20…»
**O que diverge:** EN «succeeds on or fails a D20 Test». O overlay existente traduz «succeed(s)» por **bem-sucedida/o** (42 ocorrências; ex.: `spells/zone-of-truth` «Você sabe se uma criatura foi bem-sucedida ou falhou nesse teste de resistência») e **nunca** usa «vence» (0×). O `Teste de d20` com maiúscula em prosa também contrasta com `conditions/exhaustion`, que escreve «Quando você faz um **teste** de d20» (o termo do glossário `D20 Test → Teste de d20` está capitalizado porque é rótulo; em corpo de frase o overlay usa minúscula — cabe manter «teste de d20» ou registrar a caixa).
**Por que polimento:** «vence um teste» é compreensível, mas é sinônimo novo fora do padrão de 42 usos; terminar em «bem-sucedida» mantém a leitura idêntica às magias de resistência.
**Correção mínima:** «Quando você ou outra criatura a até 60 pés de você é bem-sucedida ou falha em um teste de d20, você pode rolar 2d4…» — 1 string; números `60`, `2d4`, `d20` preservados; lint não muda.

### REV25-04 · Polimento · dono: lane de docs (fora do DESTINO do PT-7)
**Onde:** `README.md:3` («fase 1 = 15 condições; fase 2 = 183 magias nv 0–3; **198 entradas** no total»), `README.md:261` («fase 1 (condições 15/15) e fase 2 (183/183)… = **198 entradas**… ainda só EN: **52 registros restantes da fase 1**») e `app\docs\fase-b\traducao-srd\proposta.md:3` (mesmo quadro, `entries:198`, sha `fac5ae12…`).
**O que diverge:** com o PT-7 o overlay tem **250** entradas (sha `0371f2fe…`) e os 52 da fase 1 **já estão traduzidos**; o «ainda só EN: 52…» do README e o status da proposta ficaram falsos. O próprio PT-7 registrou o drift na evidência (`pt7-fase1b.md:81`) e não tocou (correto: `README.md`/`proposta.md` fora do DESTINO).
**Por que polimento:** é o README que descreve o estado em produção; hoje ele subestima o entregue.
**Correção mínima:** no lane de docs — README:3 e :261 e proposta:3 passam a «fase 1 completa (condições 15 + 52) e fase 2 183 = **250 entradas**, sha `0371f2fe…`; restam as fases 3–5». Nada no código/overlay.

| Achado | Severidade | Arquivo:linha | Correção mínima | Dono |
|---|---|---|---|---|
| REV25-01 `npm test` da evidência (33/265) não reproduz do commit (32/236) | Polimento | `evidencia\pos-fase-b\pt7-fase1b.md:62, :67`; `pt7-fase1b\03-dossiers\validacao.md:10-11` | recitar 32/236 do checkout limpo ou declarar árvore compartilhada | evidência PT-7 |
| REV25-02 «dano Contundente…» / «ignora Resistência» fora do padrão de caixa | Polimento | `catalog.pt-BR.json:1127` | minúsculas nos tipos de dano e em «resistência» (+ `--write`) | conteúdo |
| REV25-03 «vence… Teste de d20» × padrão «bem-sucedida» (42×) | Polimento | `catalog.pt-BR.json:1123` | «é bem-sucedida ou falha em um teste de d20» (+ `--write`) | conteúdo |
| REV25-04 README/proposta ainda com 198 entradas e 52 «só EN» | Polimento | `README.md:3, :261`; `proposta.md:3` | atualizar para 250/sha `0371f2fe…`; fase 1 completa | lane de docs |

---

## 3 · Checklist

### 3.1 Integridade do snapshot e do overlay
| Item | Estado | Evidência |
|---|---|---|
| `srd-5.2.1.json` intocado (hash/boot) | ☑ | sha256 próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 B); `git diff e65ad53^..e65ad53 -- app/server/catalog/srd-5.2.1.json app/server/catalog/manifest.json` = **vazio** (último commit neles: `a9190d7`); `loadCatalog()` (probe, checkout limpo) sobe com overlay `loaded` 250; `catalog-ptbr --check` → «snapshot 20cab21f9836… intacto» |
| Overlay só aditivo, arquivo separado | ☑ | `git show --numstat e65ad53` → `catalog.pt-BR.json` **199 insertions, 0 deletions**; script próprio: as **198** entradas anteriores de `e65ad53^` (`f800110`) são **idênticas** (comparação JSON canônica, 0 diferenças) e os 6 campos de topo (`schemaVersion`, `locale`, `edition`, `sourceSnapshot`, `entries`) só ganharam chaves; 151.702 B no worktree = `manifest.pt-BR.json:5` (`0371f2fe…`); manifesto `a52b42ae…` (327 B, `bytes` 151702, `entries` 250, `sourceSnapshotSha256` `20cab21f…`) |
| Só chaves permitidas | ☑ | script próprio: 52/52 entradas novas só com `nomePt` (+ `descricaoPt` nas 43 de prosa); **0** `campos`, 0 chave mecânica; leitura estrita (`catalog-ptbr --check`) aceita 250/250 |
| **Ids completos nos 4 grupos** | ☑ | script próprio contra o snapshot: `skills` **18/18**, `weapon-masteries` **8/8**, `feats` **17/17**, `species` **9/9** = **52/52**; diferença simétrica vazia nos 4 (0 faltando, 0 sobrando, 0 id fora dos 4 grupos); total overlay 250 = 15 condições + 183 magias + **52**; ids = `<type>/<index>` do snapshot |
| `descricaoPt` / `nomePt` completos | ☑ | 43/43 com `nomePt` + `descricaoPt`; 9/9 `species` com `nomePt` (e **sem** `descricaoPt`, porque o snapshot não tem `description` em `species` — conferido no registro: chaves `index/url/name/type/size/speed/traits[/subspecies/size_options]`); 0 `campos` |
| Glossário fixo respeitado e coerente | ☑ (com REV25-02/03) | `glossario.json` `termos` 60 → **80** (+20, 0 alterado) + `regras.fase1b` (`:15`) + `ocorrencias.aplicaSe` (`:452`); **os 20 números novos reproduzem exatamente** na prosa do snapshot pelo método declarado (`ocorrencias.metodo = prosa`, 20/20, inclusive os 2 `null` com nota: `weapon mastery`, `Boon of …`); **cobertura positiva** nos 80 termos × 43 pros: **0 lacuna real** (2 falsos positivos: «Classe de Armadura» sem «(CA)» — precedente em `spells/barkskin`/`haste` — e «Descanso Curto ou Longo» — construção que compartilha o substantivo, idiomática); pares fixos conferidos: `saving throw`→teste de resistência (`topple`), `advantage`/`disadvantage`→vantagem/desvantagem, `spell slot`→espaço de magia, `DC`→CD, `AC`→Classe de Armadura, `proficiency bonus`→Bônus de Proficiência, `Short/Long Rest`→Descanso Curto/Longo, `Bonus Action`→ação bônus, `Reaction`→reação, `Unarmed Strike`→Ataque Desarmado, `D20 Test`→Teste de d20, `Truesight`→Visão Verdadeira, `Dim Light`→luz penumbra, `Darkness`→Escuridão, `Speed`→Deslocamento, `spell list`→lista de magias, `Light property`→propriedade Leve, `Two-Handed or Versatile`→Duas Mãos ou Versátil, `Light, Medium, or Heavy armor`→armadura Leve, Média ou Pesada, tipos de dano→contundente/perfurante/cortante/psíquico/radiante, `feat`→talento, `Boon of …`→Dádiva de …, `Grapple option`→opção Agarrar, `melee attack roll`→jogada de ataque corpo a corpo, `Attack action`→ação de Ataque, `Initiative`→Iniciativa; `termosProibidosNoPt` 0 violação (lint) |
| Nomes canônicos EN preservados | ☑ | `nomes-canonicos-EN.json` intocado (10 nomes, `nomePtAprovado {}`); nenhum dos 10 aparece nestes grupos (lint 0 violação); `nomePt` de perícias **= rótulo de `SKILLS`** (`srd.js:12-31`, 18/18 idênticos) e de espécies **= nome PT da ficha** (`app\web\src\ficha\dados.js:108-118`, 9/9); `MASTERIES[].label` segue EN (`srd.js:117-158`); 1 colisão de `nomePt` com o overlay anterior (`skills/sleight-of-hand` «Prestidigitação» = `spells/prestidigitation`), esperada e inofensiva (o id desambigua); 0 `nomePt` duplicado dentro dos 52 |
| Números, dados e negritos iguais ao EN | ☑ | script próprio nos **43** campos `descricaoPt`: multiconjunto de dados `\d+d\d+(?:(?:kh\|kl)\d*)?` **43/43 iguais nas duas direções**, multiconjunto de `\d+` **43/43 iguais nas duas direções** (nem falta nem sobra), `**` **43/43**, `\n` **43/43**, espaço inicial **43/43**; lint (EN ⊆ PT) 250/250 |
| Anomalias do EN preservadas | ☑ | `skills` 18 + `weapon-masteries` 8 sem `\n`/`**` no EN = sem no PT; `feats` 17/17 com as mesmas contagens do EN (`alert` 2/4, `magic-initiate` 3/6, `grappler` 4/8, `boon-of-irresistible-offense` 3/6, `boon-of-the-night-spirit` 3/6, os outros 5 `boon-*` 2/4) e 7 de uma linha (0/0); `repeatable` (mecânico) fica em EN; `species` 9/9 sem `description` → só `nomePt`, sem prosa inventada; título EN «**Shadowy form.**» (minúscula no original) virou «**Forma Sombria.**» — normalização de caixa de título, sem perda de dado (observação, não achado); «pés» sem conversão (`5 pés`, `10 pés`, `30 pés`, `60 pés`) |
| `i18n-lint` cobre e passa | ☑ | `node scripts\i18n-lint.mjs` → `invariantes ok: 250/250 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto`, **exit 0**. Cobertura lida (`scripts\i18n-lint.mjs:100-200`): leitura estrita + dados + números + canônicos + `termo_proibido_no_pt` + vazio/placeholder. **Não coberto pelo lint** (conferido por script próprio): positivos do glossário, `**`, `\n`, espaço inicial, igualdade PT ⊆ EN |
| Manifest/sha coerente | ☑ | sha256 próprio do overlay `0371f2fe418af0dc71abd14fd6c060c18579a9466275757764988ed0c637494b` (151.702 B) = `manifest.pt-BR.json:5`; `bytes` 151702, `entries` 250, `sourceSnapshotSha256` `20cab21f…`; manifesto `a52b42ae…`; glossário `25793cd4…` (18.012 B, 80 termos); `node scripts\catalog-ptbr.mjs --check` → `overlay valido: 250 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`, **exit 0** |
| Contagem vira o novo total; testes atualizados sem afrouxar | ☑ | `test\catalog-i18n.test.js`: `REAL_ENTRIES` 198 → **250** (`:132`), **+4 asserts novos** de contagem por grupo (`:135-140`: 15/183/18/8/17/9) e o `every()` de prefixos expandido de 2 para os 6 grupos entregues (`:143-144`); `test\i18n-lint.test.js`: `checked` 198 → **250** (`:65`) e CLI `invariantes ok: 250/250` (`:191`); **nada removido**: `fireball` com `i18n` sem `nomePt`, `wish` sem `i18n`, busca EN primeiro, alias PT, `prone`/`cegar` etc. seguem como estavam; diff dos testes = `16/5` + `3/3` linhas, só estado |
| Servidor verde (checkout limpo) | ☑ | checkout limpo de `e65ad53`: `cd app\server && npm test` → **Test Files 32 passed (32) · Tests 236 passed (236)**; pai limpo `f800110`: **32/236** também verde; na árvore compartilhada (WIP de outros cards) a corrida deu 33/269 — ver REV25-01 |
| Web verde (checkout limpo) | ☑ | `cd app\web && npm test` no mesmo checkout limpo: **Test Files 24 passed (24) · Tests 244 passed (244)**; `app/web/src` e `app/web/test` não estão no diff (nenhum teste web cita `skills/`/`feats/`/`species/`/`weapon-masteries/`) |
| E2E não afetado | ☑ | `app\e2e\tests\18-pt2-traducao.spec.mjs` (lida no `e65ad53`) só depende de `conditions/prone` e de `spells/wish` (fora dos 4 grupos); grep em `app/e2e/tests` por `skills/|weapon-masteries/|feats/|species/` = 0; buscas de catálogo nos specs = só «goblin»; **suíte e2e não executada** (§4) |
| Amostra auditada | ☑ | **52/52** (não é fração): leitura editorial EN×PT **integral das 43 prosas** (18 skills + 8 weapon-masteries + 17 feats) e dos **52 `nomePt`** (18 perícias vs `SKILLS`, 9 espécies vs ficha, 8 maestrias, 17 talentos); método: leitura própria sentença a sentença + script de invariantes nas duas direções + cobertura positiva do glossário + recontagem dos 20 termos na prosa + probe de runtime (`loadCatalog`/`getCatalogEntry`/`searchCatalog`: `skills/stealth` `{locale, nomePt:'Furtividade', descricaoPt}`, `species/halfling` `{locale, nomePt:'Pequenino'}`, `weapon-masteries/topple`, `feats/boon-of-fate`; registro do snapshot **não** mutado — `record.i18n === undefined`; buscas `furtividade`→`skills/stealth`, `pequenino`→`species/halfling`, `empurrar`→`weapon-masteries/push`, `dádiva`→7 feats `boon-*`, `soco e agarrão`→`feats/grappler`, `Golias`→`species/goliath`). Resultado: **0 erro grave, 0 typo**, 0 resíduo EN além de «Orc»/«Tiefling» (grafia da ficha) e notação `d20`/`d4`; omissões/adições de sentido: **nenhuma**; observações viraram REV25-02/03 |

### 3.2 Conteúdo dos 4 grupos — **52/52**
- **Cobertura:** skills 18, weapon-masteries 8, feats 17 (nome + descrição), species 9 (só nome) = **52**; 0 faltando, 0 sobrando.
- **Fidelidade:** 43/43 prosas fiéis ao EN (leitura integral); dados/números/`**`/quebras idênticos em 100% dos 43 campos; PT 8.831 chars × EN 7.938 chars (+11%, normal para PT-BR); razão PT/EN entre 0,94 (`skills/acrobatics`) e 1,32 (`feats/defense`) — 0 outlier.
- **Terminologia:** perícias = rótulos da ficha/ruleset; espécies = nomes da ficha; maestrias/talentos = decisões registradas em `glossario.json` `regras.fase1b` (`:15`) e na evidência `pt7-fase1b.md:30-39`; **2 polimentos de caixa/sinônimo** (REV25-02/03), nenhum de sentido.
- **Nota de escopo (não é achado):** o resumo do ruleset para as maestrias (`srd.js:117-158`) segue EN nos rótulos e usa metros e outra redação (ex.: `cleave` «ao reduzir uma criatura a 0 PV…») — o overlay não o toca (correto; o overlay é texto de catálogo) e a divergência de unidade já está registrada em `amostras-e-anomalias.md:44`.

---

## 4 · Testes e medições — rodados de verdade

| Suíte / verificação | Comando | Resultado |
|---|---|---|
| Lint i18n (CLI) | `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 250/250 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Validador do overlay | `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 250 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** (lista os 250 ids) |
| Servidor (checkout limpo `e65ad53`) | `git archive` + `npx vitest run` em `app\server` | **32/32 arquivos · 236/236** (11,9 s) |
| Servidor (pai limpo `f800110`) | idem | **32/32 · 236/236** (os asserts ainda eram 198) |
| Servidor (árvore compartilhada) | `cd app\server && npm test` | **33/33 arquivos · 269/269** às 00:33 (com `test/push.test.js` de outro card ainda não commitado) — **não é** o número do commit (REV25-01) |
| Web (checkout limpo `e65ad53`) | `npx vitest run` em `app\web` | **24/24 arquivos · 244/244** (8,7 s) |
| Hashes próprios | `sha256sum` | snapshot `20cab21f…` (1.966.533 B); overlay `0371f2fe…` (151.702 B, 250) = `manifest.pt-BR.json:5`; manifest `a52b42ae…` (327 B); glossário `25793cd4…` (18.012 B, 80 termos) |
| Auditoria EN×PT | script próprio (Python) | 52/52 ids; 43 campos: dados/números/`**`/`\n`/espaço inicial **43/43** (duas direções); 0 termo proibido; 0 lacuna positiva; 20/20 termos novos da prosa; 198 entradas antigas idênticas ao pai |
| Merge/busca | probe `node` (checkout limpo) | overlay `loaded` 250; `skills/stealth`, `weapon-masteries/topple`, `feats/boon-of-fate` com `i18n`; `species/halfling` só `{locale, nomePt}`; registro do snapshot não mutado; buscas PT ok (`furtividade`, `pequenino`, `empurrar`, `dádiva`, `soco e agarrão`, `Golias`, `Fender`, `alerta`, `visão verdadeira`) |

---

## 5 · O que não verifiquei e observações

- **Suíte e2e (35×2):** não executada; li a spec 18 no `e65ad53` (só Prone/Wish) e varri os specs por ids dos 4 grupos (0 ocorrências) e buscas de catálogo (só «goblin»). Nada nelas depende do novo recorte.
- **UI no navegador:** não abri telas; o commit não toca `app\web` e a ficha de `species` (só `nomePt`) cai no ramo EN existente (`Biblioteca.jsx:412` exige `blocos.length`; `:397` mostra o nome PT; `textoSrd` devolve o JSON cru para registro sem `description` — comportamento **pré-existente** de `species`, não mudou com o PT-7). Testes web verdes em checkout limpo.
- **Leitor de tela real, Safari/iOS/Android, zoom 200 %:** não testados (sem mudança de UI neste commit).
- **`web\` do original:** não lido.
- **Observação — hash/manifesto e CRLF (pré-existente, não é do PT-7):** no checkout Windows (`core.autocrlf=true`) o `catalog.pt-BR.json` fica CRLF (151.702 B, sha `0371f2fe…` = o do manifesto) e o blob no git é LF (150.533 B, sha `036614a4…`); em checkout LF o `catalog-ptbr --check` acusa `overlay_manifest_bytes_mismatch` (probe próprio: troquei o arquivo pela versão LF e o check saiu **1**). Isso já valia no `6bdf020`/`f800110` (blob `f947932f…` × manifesto `fac5ae12…`) — o `core.autocrlf` do repositório é que gera o hash CRLF; registrado como **pré-existente** (vale olhar antes do CI em ubuntu).
- **Observação — `skills/insight`:** «Discern a person's mood and intentions» → «Perceba o **humor** e as intenções de uma pessoa»; «humor» em PT-BR cobre «mood» (estado de ânimo), mas «disposição» seria menos ambíguo. Não é erro; fica como nota editorial.
- **Observação — nomes:** «Mira Imparável» (`Peerless Aim`), «Passos Cintilantes» (`Blink Steps`), «Golpe Esmagador» (`Overwhelming Strike`) são escolhas estilísticas; o PT-7 já as registrou como decisão do dono (`pt7-fase1b.md:75`).
- **Nota de HEAD/worktree:** durante a conferência o HEAD avançou de `e65ad53` para `645a294` (commits de outros cards: SES1, a11y, Web Push `ee76718`, UI de sessões, spec de push) e a árvore compartilhada tinha WIP não commitado (`app\web\src\screens\Biblioteca.jsx`, `Mesa.jsx`, `Compositor.jsx`, `ux\26-push\**`, `ux\27-push-ui`, `ux\29-sessions-ui`). Nada disso foi tocado por esta revisão; nenhum commit pós-`e65ad53` toca o catálogo pt-BR nem os testes de i18n; o commit desta revisão contém só o `revisao-fase1c.md`.
- **Observação — `glossario.json:15` (`regras.fase1b`)** cita `app/web/src/ficha/dados.js:109-117` (:108-118 no arquivo) e `:255-256` — citação com 1 linha de folga; não afeta nada.

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `e65ad532c8eedf1ba8694a2dce553ce092586155` — «feat(catalog): traducao pt-BR de skills, weapon-masteries, feats e species (52)»; pai `f800110`. HEAD no momento do commit desta revisão: `79fd17a` (só outros cards; nada no recorte).
- **Números:** recorte **52/52** (18+8+17+9); overlay **250** entradas, 151.702 B, sha `0371f2fe…`; snapshot `20cab21f…` intacto; glossário 80 termos (20/20 da prosa); lint **250/250**; validador **250/250**; servidor **32/32 arquivos · 236/236** em checkout limpo de `e65ad53` (e do pai); web **24/24 · 244/244**; REV25 **0 Bloqueadores · 0 Atritos · 4 Polimentos**.
- **Commit desta revisão:** `docs(review): revisao do restante da fase 1 (traducao PT-BR)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §3 fase 1 (:55); §5 glossário (:125-157); §6.3 lint (:165-168); §10 (:218-224)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2.md
 -> padrão da revisão de conteúdo/achados REV21-xx
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2b.md
 -> re-review e método de checkout limpo (CRLF)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt7-fase1b.md
 -> evidência do PT-7 (:21 overlay; :43 glossário; :61-65 validação; :81 drift)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt7-fase1b\03-dossiers\validacao.md
 -> :10-11 números de teste (REV25-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :993 skills/insight; :1121-1123 feats/boon-of-fate (REV25-03); :1125-1127 boon-of-irresistible-offense (REV25-02); :1133-1135 boon-of-the-night-spirit
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :15 regras.fase1b; :325-429 20 termos; :351 Resistance; :452 ocorrencias.aplicaSe
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha 0371f2fe…, 151702 B, 250 entradas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :100-200 lintOverlayInvariants; :256-286 CLI
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\catalog-ptbr.mjs
 -> validador schema/hash/ids (--check)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :132 REAL_ENTRIES 250; :135-140 contagens por grupo; :143-144 prefixos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :62-65 checked 250; :191 CLI 250/250
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\rulesets\dnd5e-2024\srd.js
 -> :12-31 SKILLS; :117-158 MASTERIES (EN)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\ficha\dados.js
 -> :108-118 ESPECIES (nomes PT); :254-257 ESPECIE_PT
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :179-198 blocosPt; :397 nome PT; :412 cartão PT (fallback EN)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :16-83 Prone; :86-112 Wish (fora dos 4 grupos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md
 -> :3 e :261 (REV25-04)
```
