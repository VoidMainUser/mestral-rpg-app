# PT-13 · Validação (execução real, 2027-01-01, `app/server`)

| Comando | Resultado |
|---|---|
| `node scripts/catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_bytes_mismatch` (o manifesto é reescrito em seguida) → `manifest escrito: pt-BR\manifest.pt-BR.json (773 entradas, sha256 c15f1534dea8…)` |
| `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 773 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0; lista os 773 ids) |
| `node scripts/i18n-lint.mjs` | `invariantes ok: 773/773 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| `cd app/server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (9,95 s) |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B) |
| `sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json` | `f232039dae6b975fd2e211e746dedf0eb04c320f2c2e9410076b99944e037ec3` (= `manifest.pt-BR.json.sha256`, 497.145 B, 773 entradas, 4.861 linhas; blob LF — a cópia CRLF do worktree dava 502.006 B / `c15f1534…`, ver REV37-05 abaixo) |
| `sha256sum app/server/catalog/pt-BR/glossario.json` | `089ccbafcbeb346baad5adad54b2f50e470c9e010a84e0e06bc5343aa07d35a4` (46.827 B, 957 linhas, 138 termos = 121 + 17; blob LF) |
| `sha256sum app/server/catalog/pt-BR/manifest.pt-BR.json` | `fa6cbea742186163cb94388a136e6c12fd1d51e7126577ff6da32146711970d3` (327 B, LF — manifesto reemitido em `fa1427d`, ver REV37-05 abaixo) |
| `sha256sum app/server/catalog/pt-BR/nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (não alterado neste card) |
| `git diff --numstat` | `catalog.pt-BR.json` **1042/0** · `glossario.json` **106/3** · `manifest.pt-BR.json` **3/3** · `test/catalog-i18n.test.js` **25/7** · `test/i18n-lint.test.js` **3/3** (+ esta evidência e a pirâmide) |

**Nota REV37-05 (CRLF → LF; FIX-PT-G):** as medidas acima são do **blob LF** (o que vai no commit / roda no CI). No commit `7b54931` o `manifest.pt-BR.json` foi gerado na cópia **CRLF** do worktree Windows (overlay 502.006 B / `c15f1534…`; glossário 47.784 B / `bfa19347…`) e `fa1427d` reemitiu o manifesto com `bytes: 497145` / `sha256: f232039dae6b…` + `.gitattributes` `eol=lf`. Depois o **FIX-PT-G** alterou 19 strings do overlay e o item (12) de `regras.fase5` → sha/bytes atuais em `evidencia\pos-fase-b\fixpt-g.md` (overlay 497.187 B / `ee3b3663…`; glossário 47.760 B / `4b6edd3c…`; manifesto `c8ef01e6ea9d…`).

## Baseline dos testes (antes/depois dos ajustes)

- Os asserts de estado com contagem fixa foram atualizados **antes** da primeira execução: `REAL_ENTRIES` 683 → **773** (`catalog-i18n.test.js:132`), `checked` 683 → **773** (`i18n-lint.test.js:65`), CLI `invariantes ok: 683/683` → **`773/773`** (`:191`), grupo `monsters/` 251 → **341** (`catalog-i18n.test.js:143`) e títulos (`:119-120`, `i18n-lint.test.js:62`).
- O único assert que o recorte invalidava era o «fora do recorte» da fase 4 — `monsters/aboleth` **sem** `i18n` (`catalog-i18n.test.js:236-238` antigo): o CR 10 agora **está** no overlay. Substituído por comportamento novo da fase 5c (`:236-256`): `monsters/adult-red-dragon` com `i18n.nomePt` «Dragão vermelho adulto» + 8 `campos` e `actions[0].desc`/`challenge_rating` do snapshot intactos; `monsters/aboleth` com `campos` e **sem** `nomePt` (auto-homônimo); `monsters/tarrasque` **sem** `nomePt` (lista canônica); `magic-items/armor` **sem** `i18n` (categoria ainda só EN).
- Execução: **35 arquivos · 323/323 na primeira rodada** — nenhum ranking de busca mudou (`REV31-01` «armadura», «escudo» e «fogo» passaram sem edição; `monsters/shield-guardian` «Guardião escudo» entra 3º em «escudo» e `equipment/shield` segue 1º). **Nenhum assert removido/afrouxado.**

## Probe de runtime (`node`, `src/catalog.js`)

```
overlay loaded 773
monsters/adult-red-dragon locale,nomePt,campos nomePt=Dragão vermelho adulto campos=8
monsters/aboleth locale,campos  campos=11            (sem nomePt: auto-homônimo)
monsters/tarrasque locale,campos  campos=12          (sem nomePt: lista canônica EN)
monsters/lich locale,campos  campos=10               (sem nomePt: auto-homônimo)
monsters/vampire-bat locale,nomePt,campos nomePt=Vampiro, forma de morcego campos=13
monsters/dragon-turtle locale,nomePt,campos nomePt=Tartaruga-dragão campos=5
monsters/goblin-warrior locale,nomePt,campos nomePt=Goblin guerreiro campos=3   (fase 4, intacto)
monsters/owlbear locale,campos  campos=2             (fase 4, sem nomePt)
magic-items/armor sem i18n
snapshot intacto: monsters/adult-red-dragon.actions[0].desc = "The dragon makes three Rend attacks. It can replace one attack with a use of Spellcasting to cast Scorching Ray."
busca "dragão vermelho adulto" → monsters/adult-red-dragon(Dragão vermelho adulto) | spells/dragons-breath | magic-items/dragon-orb | magic-items/dragon-scale-mail | magic-items/dragon-slayer
busca "tarrasque" → monsters/tarrasque | spells/sequester
busca "lich" → monsters/lich | magic-items/deck-of-illusions
busca "kraken" → monsters/kraken
busca "diabo do poço" → monsters/pit-fiend(Diabo do poço)
busca "tartaruga-dragão" → monsters/dragon-turtle(Tartaruga-dragão)
busca "esfinge do saber" → monsters/sphinx-of-lore(Esfinge do Saber)
busca "bola de fogo" → spells/fireball | …   busca "escudo" → equipment/shield(Escudo) | spells/shield-of-faith(Escudo da Fé) | monsters/shield-guardian(Guardião escudo) | spells/shield | magic-items/shield
```

## Verificação editorial própria (script de conferência, 617/617 campos)

| Checagem | Resultado |
|---|---|
| ids do recorte × overlay | 90/90 (`monsters/` 341 no overlay; snapshot 341 = 251 CR ≤ 5 + 90 CR > 5); 0 faltando, 0 sobrando; 617/617 paths presentes; 0 chave fora de `{nomePt, campos}`; 0 `descricaoPt` |
| dados (`\d+d\d+…`) EN × PT | **617/617 exatamente iguais** (duas direções) |
| números (`\d+`) EN × PT | **617/617 iguais nas duas direções** (0 faltando, 0 sobrando) |
| `**`, `\n`, `*` | 0 = 0 (o EN também não tem) |
| texto igual ao EN / HTML / placeholder | 0 / 0 / 0 |
| apóstrofo curvo `’` no PT | 0 (EN: 182) |
| sinais do EN | `−` U+2212 2=2 · `–` U+2013 1=1 · `—` U+2014 1=1 · `5+` 1=1 · `20+` 1=1 · `[hover]` → `[pairando]` 3/3 |
| cabeçalhos | Melee 100=100 · Ranged 18=18 (+5 do composto) · Melee or Ranged 5=5 · Hit: 123=123 · Saving Throw: 115=115 · Failure: 111=111 · Success: 55=55 · Failure or Success 22=22 · First/Second Failure 4/7=4/7 · Hit or Miss 2=2 · Trigger 8=8 · Response 7=7 · **0 cabeçalho EN no PT** |
| termos do glossário (EN → PT, por campo) | Saving Throw 115=115 · Advantage 26 (vantagem 26 + 13 minúsculo) · Disadvantage 13=13 · Half damage 50 (43 «Metade do dano» + 7 «metade do dano») · escape DC 13=13 · spell save DC 48=48 · spellcasting ability 62=62 · Material components 37 (35 + 2 «Somáticos ou Materiais») · spell components 11=11 · Difficult Terrain 3=3 · Bright Light 2=2 · Opportunity Attacks 2=2 · Initiative 1=1 · Total Cover 5=5 · Disengage 2=2 · Hide action 1=1 · GM 1=1 · Bloodied 1=1 · Temporary Hit Points 1=1 · Hit Point maximum 4=4 · Hit Points 43→44 · Cone 35=35 · Line 18=18 · Sphere 8=8 · Cylinder 2=2 · Emanation 19=19 · Fly Speed 6 (Voo 6) · Speed 40=40 · Long Rest 4 (2 «Descanso Longo» + 2 «Descanso Curto ou Longo») · to hit with spell attacks 11=11 · no action required 3=3 · willing 6 (voluntári… 6) · willing recipient 3 (destinatário voluntário 3) |
| termos novos (17) | EN × PT no recorte: Nine Hells 14=14 · Abyss 12=12 · Mount Celestia 6=6 · Far Realm 1=1 · demiplane 2=2 · lair 2=2 · spirit jar 1=1 · Somatic 2=2 · running water 6=6 · resting place 12=12 · wearer 7=7 · weaknesses 3=3 · hit point maximum 4=4 · hover 3=3 · no action required 3=3 · spell attacks 11=11 · to hit with spell attacks 11=11 |
| condições / tamanhos / tipos de dano / tipos de criatura | condições por campo (EN × PT): Blinded 10=Cego 10 · Charmed 6=6 · Deafened 4=4 · Frightened 8=8 · Grappled 25=25 · Incapacitated 18=18 · Invisible 1=1 · Paralyzed 12=12 · Petrified 1=1 · Poisoned 7=7 · Prone 21=21 · Restrained 20=20 · Stunned 1=1 · Unconscious 3=3 (`Exhaustion` → «Exaustão» 2). Tamanhos: Tiny 4=4 · Small 1=1 · Medium 8=8 · Large 20=20 · Huge 6=6 · Giant 1=1 · Humanoid 4=4 · Undead 1=1. Tipos de dano: Bludgeoning 26=26 · Piercing 37=37 · Slashing 55=55 · Cold 20=20 · Thunder 10=10 · Psychic 9=9; as diferenças em Acid 24×22, Fire 44×40, Lightning 22×19, Poison 29×27, Radiant 10×9, Necrotic 15×14 e Force 17×16 são **nomes de ataque/magia que ficam EN** (`Lightning Blade`, `Poison Burst`, `Radiant Sword`, `Necrotic Ray`, `Poison Burst`, `Wall of Fire`, `Fireball`) e nomes PT de magia (`Flecha Ácida`), mais «força» = Strength (Força) e «corrente de fogo» |
| nomes canônicos | Fireball 1=1 · Shield 3=3 · Cure Wounds 3=3 · Magic Missile 1=1 · Tarrasque sem `nomePt` |
| termos proibidos no PT | 0 (`saving throw`, `spell slot`, `advantage`, `disadvantage`) |
| EN idêntico → PT idêntico | 0 divergência real; sobra 1 legítima (`The dragon can breathe air and water.`: 12 dragões «O dragão…» × `dragon-turtle` «A tartaruga-dragão…»); 13 grupos divergentes da 1ª passada foram harmonizados (35 campos, 40 ajustes) |
| volume | EN 94.395 chars → PT 104.347 (+10,5%); palavras 16.706 → 19.205; maior campo PT 920 chars (`remorhaz` `bonus_actions[0].desc`, EN 928) |