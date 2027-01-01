# PT-12b · Re-review curto do FIX-PT-F — confirmar `REV34-01…08` (fase 4, monstros)

- **Card:** PT-12b (`t_494f8a88`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase4b.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `dd7d1bb7a10c5e7ab06a57ad8d7a4725738f074c` — «fix(catalog): ajustes da revisao PT-12 (fase 4 monstros)», objeto do FIX-PT-F (`t_c96eb74a`; pai `6909a9c`). Era o HEAD no início da conferência. Durante a revisão o main andou **1 commit de outro card** — `74ecb0f`, «docs(review): re-review do FIX-PU3 (artefatos push)», só `ux/23-revisoes/R20f-PU3-fix.md`; `git diff --stat dd7d1bb..74ecb0f -- app/server` = **vazio** — a árvore de catálogo/lint/testes revisada é a de `dd7d1bb`. O PT-12 está em `263da27`.
- **Escopo:** re-verificação curta dos 8 achados `REV34-01…08` de `revisao-fase4.md` (PT-12: 0 B · 1 A · 7 P). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-fase4.md`, de `evidencia\pos-fase-b\fixpt-f.md` e do diff `dd7d1bb` (`git show --numstat` + diff completo); execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check` e `cd app\server && npm test`; `sha256sum` próprio; **script próprio (Python)** sobre snapshot + overlay: 251 ids CR ≤ 5, 773 campos de prosa PT⇄EN, recontagem EN dos 3 termos do REV34-06 (`\b`, case-insensitive, 773 campos), run de strings de cada par do REV34-02/03/04/05, lista dos auto-homônimos e colisões de `nomePt`, números/dados/`**` EN×PT; leitura de `app\web\src\screens\Biblioteca.jsx` (só leitura) para REV34-01/07.

---

## 1 · Veredito: **APROVADO**

**6/6 `REV34-02…06` + `REV34-08` CORRIGIDOS · 2 fora de escopo (`REV34-01`, `REV34-07` — código `app\web`, não tocados, registrados p/ card de UI) · 0 ainda abertos no escopo do FIX-PT-F · 0 achados novos.**

**Atrito do PT-12 (`REV34-01`): NÃO fechado** — é código `app\web\src\screens\Biblioteca.jsx` (`:76-101`, `:96`, `:83`), fora do DESTINO do FIX-PT-F e já classificado no PT-12 como «fora do PT-11, pré-existente». Segue igual no produto; o FIX-PT-F o registrou em `fixpt-f.md` §4 para um card de UI. Não é motivo de AJUSTES para este FIX (que não podia tocar `app\web`).

---

## 2 · Por achado

| Achado | Estado | `arquivo:linha` e verificação (HEAD `dd7d1bb`) |
|---|---|---|
| **REV34-01** — ficha: «Ver original em inglês» sem `special_abilities` (atrito) | **fora de escopo** (continua aberto no produto, dono web) | `app\web\src\screens\Biblioteca.jsx:76-101` (`:96` `bloco('Traits', record.traits)`), `:83` `record.abilities` — grep por `special_abilities` em `:76-101` = **0**; `statblock-schema.js:264` segue mapeando `special_abilities → traits`; `git show --name-only dd7d1bb` **não** inclui `app\web` |
| **REV34-02** — «Salto Longo» × glossário; «corrida de impulso»; caixa em `:2882` | **CORRIGIDO** (3 strings) | `catalog.pt-BR.json:3224` («salto em distância»), `:2882` («salto em distância» minúsculo), `:2534` («corrida preparatória»). Run pós-fix nos 773 campos: «Salto Longo» **0**, «Salto em Distância» **0**, «corrida de impulso» **0**; «salto em distância» **5**, «salto em altura» **3**, «corrida preparatória» **3**; `25 pés`/`20 pés`/`10 pés` intactos (números 773/773 iguais ao EN) |
| **REV34-03** — tipo de criatura em minúscula como substantivo | **CORRIGIDO** (4 strings) | `:2353` (ghast), `:2364`/`:2365` (ghost), `:2990` (night-hag). Run pós-fix: `morto-vivo` **0**, `mortos-vivos` **0** minúsculos; `Morto-vivo` **3** (ghast, ghost, ghoul), `Mortos-vivos` **2** (ghost, sprite); `humanoide` minúsculo só em uso adjetival (15 campos: híbridos `were*` «híbrido de … e humanoide Grande»/«forma humanoide», `green-hag` «vozes humanoides») × `Humanoide` **19** como substantivo |
| **REV34-04** — apóstrofo `’` × `'` em «d’água» | **CORRIGIDO** (4 strings) | `:3081` (piranha), `:3286`/`:3287` (seahorse), `:3377` (steam-mephit). Run pós-fix: U+2019 no overlay = **0**; `d'água` reto **12**; `d’água` **0** |
| **REV34-05** — 1 fórmula PT por template EN (4 pares) | **CORRIGIDO** (8 strings: 6 do achado + 2 da mesma família) | `:1981` (black-pudding), `:2618`/`:2626`/`:3058` (goblins, panther), `:2983` (night-hag), `:2241`/`:2808`/`:2817` (mephits, imp) + `:2231` (dryad, `Material components`). Run pós-fix: «arredonde para» **0** / «arredondando para baixo» **3** (animated-rug-of-smothering, black-pudding, ochre-jelly); «usa a ação» **1** (rust-monster, fora do template — EN `uses Antennae`) / «realiza a ação» **10**; «completar um Descanso» **0** / «concluir um Descanso» **4** (green-hag, mummy, night-hag, sea-hag); «não exigindo» **0** / «sem exigir componentes» **20** (12 `spell` + 8 `Material`) |
| **REV34-06** — 3 notas do glossário com contagem de outra ordem; evidência «44 monstros» | **CORRIGIDO** | `glossario.json:543` (**19**), `:597` (**33**), `:639` (**1**); `evidencia\pos-fase-b\pt11-fase4.md:12` («57 campos em **54** monstros»). **Recontagem própria** (EN, `\b`, case-insensitive, 773 campos de prosa): `Cube` **19** (20 = +1 nome «Ooze Cube»), `Swarm` **33** (40 = +8 nomes), `Telepathy` **1** (9 = +8 `languages` + 1 nome «Shark Telepathy») → as 3 notas agora batem; `ocorrenciasSnapshot` 79/58/30 inalterados; no snapshot, `bonus_actions[].desc` = **57 campos em 54 monstros**; notas de `Long Jump`/`High Jump` (`:651`/`:657`) alinhadas à minúscula, contagens 5/3 corretas |
| **REV34-07** — rótulo PT de `special_abilities` = «Ações especiais» | **fora de escopo** (continua aberto no produto, dono web) | `app\web\src\screens\Biblioteca.jsx:171` — linha inalterada (`special_abilities: 'Ações especiais',`), fora do diff `dd7d1bb`; `:194` `blocosPt` segue renderizando; registrado em `fixpt-f.md` §4 |
| **REV34-08** — 18 auto-homônimos sem registro em `regras.fase4` | **CORRIGIDO** (registrado; `nomePt` mantido nos 18) | `glossario.json:17` (`regras.fase4` (11) lista os 18 nomes; (12) registra as harmonizações do FIX); ex. `catalog.pt-BR.json:1831` (Ankheg), `:3479` (Troll), `:3800` (Xorn). Script próprio: **18** auto-homônimos exatos (`Ankheg, Berserker, Bulette, Chuul, Couatl, Doppelganger, Ettercap, Ettin, Grick, Magmin, Merrow, Otyugh, Piranha, Quasit, Roper, Troll, Worg, Xorn`); **245** `nomePt` em monstros, **0** duplicado; 6 sem `nomePt` inalterados (Dretch, Ghast, Grimlock, Owlbear, Stirge, Wight) |

**Escopo do diff `dd7d1bb` (`--numstat`):** `catalog.pt-BR.json` **20/20** (20 campos, só prosa PT), `glossario.json` **7/7**, `manifest.pt-BR.json` **2/2**, `pt11-fase4.md` **1/1** + evidência `fixpt-f.md` (123) e pirâmide (6 arquivos). `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json` e `nomes-canonicos-EN.json`: **0 arquivo** em `git show --name-only dd7d1bb`.

---

## 3 · Números (execução real, `app\server`, HEAD `dd7d1bb`)

| Comando | Resultado |
|---|---|
| `node scripts\i18n-lint.mjs` | `invariantes ok: 683/683 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 683 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (9,98 s) — igual ao baseline do PT-12 |
| `sha256sum` próprio | snapshot `20cab21f…` (1.966.533 B) **intocado** · overlay `71279911d40a…` (363.766 B, 3.819 linhas, 683) = `manifest.pt-BR.json:5` · manifest `7b2e5c2a…` (327 B) · glossário `5e88ad24…` (37.246 B, 854 linhas) · canônicos `da887e48…` (inalterado) |
| Script próprio (773/773 campos) | 251 ids CR ≤ 5 no overlay; 773 campos de prosa PT (0 sem PT, 0 sobrando); números **773/773** iguais nas duas direções; dados **773/773** iguais; `**` **0** divergente; PT == EN **0**; maior campo 982 chars; `\n` 0 |

---

## 4 · O que não verifiquei

- **e2e e web (`npm test` de `app\web`):** não rodei — a mudança é só prosa PT no overlay (nenhum seletor/assert web depende desses textos; o PT-12 já tinha conferido o grep em `app\e2e\tests`/`app\web\test`). O worktree compartilhado tem alterações não commitadas de outros cards em `app\web` (`Notificacoes.jsx`, `push.js`, `sw-template.js`) — não tocadas.
- **Leitura editorial integral dos 773 campos:** não refeita; li antes/depois os 20 campos do diff e rodei as verificações mecanizadas (números, dados, `**`, idioma). A amostra estratificada de 213 campos do PT-12 não foi repetida.
- **Os outros 22 termos novos do glossário:** não recontei (PT-12 já os validou); recontei só os 3 do REV34-06.
- **Ficha de monstro em navegador** (REV34-01/07): não aberta; leitura de código (`Biblioteca.jsx`) só.
- **`web\` do original:** não lido.

---

## 5 · Observações

- **`running start` segue com 2 renderizações:** «corrida inicial» (2: `lion:2882`, `saber-toothed-tiger:3224`, EN «With a 10-foot running start») × «corrida preparatória» (3: `frog:2328`, `giant-frog:2449`, `giant-toad:2534`). O PT-12 marcou só «corrida de impulso» (`:2534`), então **não é achado aberto**; o FIX-PT-F declarou a decisão em `fixpt-f.md` §5 e em `regras.fase4` (12). Aceito como está.
- **`dryad:2231` e `night-hag:2983` além da lista literal:** `dryad` é `requiring no Material components` (mesma família «sem exigir componentes»), `night-hag` é o `completar → concluir` do próprio REV34-05. Mudanças de mesmo template, sem número/dado tocado — ok.
- **`mummy` já usava «concluir um Descanso Longo»** antes do FIX (não aparece no diff) — a uniformização agora dá 4 campos «concluir», 0 «completar».
- **Regras novas no glossário:** `regras.fase4` (11) (auto-homônimos) e (12) (harmonizações) conferidas no texto; `ocorrencias.card` (`glossario.json:689`) registra o FIX-PT-F; o lint continua 683/683.
- **HEAD/worktree:** HEAD `dd7d1bb` no início da conferência; durante ela o main andou `74ecb0f` (docs de outro card — só `ux\23-revisoes\R20f-PU3-fix.md`; `app\server` idêntico). A revisão desta árvore de catálogo vale para `74ecb0f` também. Worktree compartilhado com `app\web` alheio não commitado (`Notificacoes.jsx`, `PushBanner.jsx`, `PushFaixa.jsx`, `push.js`, `sw-template.js` e testes) — não tocado; o commit desta revisão senta sobre `74ecb0f` e contém só `revisao-fase4b.md`.

---

## 6 · HEAD e commits

- **HEAD revisado:** `dd7d1bb7a10c5e7ab06a57ad8d7a4725738f074c` («fix(catalog): ajustes da revisao PT-12 (fase 4 monstros)», pai `6909a9c`; PT-12 em `263da27`). No momento do commit, o HEAD do main era `74ecb0f` (docs de outro card; `app\server` idêntico — `git diff dd7d1bb..74ecb0f -- app/server` vazio).
- **Commit desta revisão:** `docs(review): re-review do FIX-PT-F (fase 4)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); pai `74ecb0f`; contém só `app\docs\fase-b\traducao-srd\revisao-fase4b.md`.

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase4.md
 -> achados REV34-01…08 (:22-60); tabela (:93-102); veredito (:10-16)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-f.md
 -> §1 placar REV34 (:7-20); §2 antes/depois (:22-86); §3 validação (:88-100); §4 fora de escopo app\web (:102-109); §5 observações (:111-119)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> 20 campos do diff: :1981 :2231 :2241 :2353 :2364 :2365 :2534 :2618 :2626 :2808 :2817 :2882 :2983 :2990 :3058 :3081 :3224 :3286 :3287 :3377
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :17 regras.fase4 (11)/(12); :543/:597/:639 notas recontadas; :651/:657 Long/High Jump; :689 ocorrencias.card
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-6 sha 71279911d40a…, 363766 bytes, 683 entradas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt11-fase4.md
 -> :12 «57 campos em 54 monstros»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :76-101 textoSrd (REV34-01: :83, :96); :171 ROTULO_BLOCO_PT (REV34-07); :194 blocosPt
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\statblock-schema.js
 -> :264 special_abilities → traits
```
