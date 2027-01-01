# R-PT-E · Verificação curta do FIX-PT-E — busca (escudo/armadura) e strings do `equipment`

- **Card:** R-PT-E (`t_b8ae56aa`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase3b.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `4804492275680048fcc34900ec11aeaaccae0a08` — «fix(server): polimentos da traducao fase 3 (busca escudo/armadura, 3 strings, contagens)» (objeto do FIX-PT-E; pai `7f2ad38`). HEAD idêntico no início e no fim da conferência (`git rev-parse --short HEAD` = `4804492`).
- **Escopo:** re-verificação curta dos 4 polimentos `REV31-01…04` de `revisao-fase3.md` (PT-10). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-fase3.md`, `evidencia\pos-fase-b\fixpt-e.md` e do diff `4804492` (`catalog.js`, `catalog-i18n.test.js`, overlay, manifest, README, proposta); execução real de `npm test`, `i18n-lint.mjs`, `catalog-ptbr.mjs --check`; `sha256sum`; **probe próprio `node`** sobre `catalog.js` real (13 buscas + as 3 strings via `getCatalogEntry`).

---

## 1 · Veredito: **APROVADO**

**4/4 `REV31-01…04` CORRIGIDOS · 0 ainda abertos · 0 achados novos.**

---

## 2 · Por achado

| Achado | Estado | `arquivo:linha` / sonda |
|---|---|---|
| **REV31-01** — busca «escudo»/«armadura»: nome PT exato vence alias EN | **CORRIGIDO** | `app\server\src\catalog.js:265-280` (comentário com as faixas), `:279-295` (`scoreEntry`: texto EN 9, texto PT 10), `:300-312` (`scoreEntryWithAliases`: nome via alias 6/7/8, texto via alias 11); `NAME_MATCH_MAX_SCORE = 2` e `hasNameMatch` intactos (`:317`, `:391-405`); `catalog-aliases.js` não mudou. **Sonda própria (HEAD `4804492`):** «escudo» total 41 → **`equipment/shield`(Escudo)** 1º > `spells/shield-of-faith`(Escudo da Fé) > `spells/shield` > `magic-items/shield` > `magic-items/shield-1` > `magic-items/shield-2`; `type=equipment` (total 4) → `equipment/shield` 1º; «armadura» total 100 → **`spells/mage-armor`(Armadura Arcana)** 1º + 7 armaduras de `equipment` nas 8 primeiras (`hide-armor`, `leather-armor`, `padded-armor`, `plate-armor`, `splint-armor`, `studded-leather-armor`, `half-plate-armor`), `magic-items/armor` em 9º; «bola de fogo» total 18 → **`spells/fireball`** 1º (`delayed-blast-fireball` 2º, `necklace-of-fireballs` 3º) — igual ao PT-10; **EN intacta:** «shield» 41 → `spells/shield` > `magic-items/shield` > `equipment/shield`; «armor» 100 → `magic-items/armor` 1º; «fireball» (`type=spells`, total 2) → `spells/fireball` 1º. Amostra extra de 13 consultas: 10 abrem com o item de `equipment` em 1º (`machado de batalha`→`battleaxe`, `espada longa`→`longsword`, `arco longo`→`longbow`, `besta pesada`→`heavy-crossbow`, `cota de malha`→`chain-mail`, `adaga`→`dagger`, `lanterna`→`lantern-bullseye`, `corda`→`rope`, `tocha`→`torch`, `escudo`→`shield`); «armadura» abre com `spells/mage-armor` e põe as 7 armaduras de `equipment` em seguida (REV31-01); «bola de fogo» com `spells/fireball` (esperado); «pá» segue 597 (substring sem acento, pré-existente, fora do REV31) |
| **REV31-01** — teste novo cobrindo | **CORRIGIDO** | `app\server\test\catalog-i18n.test.js:228-243` («escudo» abre com o equipamento, homônimos EN acháveis e depois, filtro `type=equipment`), `:245-263` («armadura» top-8 exato + `magic-items/armor` ≥ 9º), `:265-283` (regressões «bola de fogo», «fogo», EN `shield`/`armor`/`fireball`), `:285-301` (3 strings). Diff do arquivo: **+76/−0** (nenhum assert removido/afrouxado; `git show --numstat 4804492`); +4 `it(` (24 → 28 no arquivo) |
| **REV31-02** — `grappling-hook`: «uma grade» → «um corrimão» | **CORRIGIDO** | `catalog.pt-BR.json:1399` — probe: «…arremessar o Gancho de escalada **em um corrimão**, uma saliência ou outro apoio…»; `CD 13`/`50 pés`/`Corda` intactos; 0 ocorrência de «uma grade» no overlay |
| **REV31-03** — `tinderbox`: «flint» → «sílex» (nome mantido) | **CORRIGIDO** | `catalog.pt-BR.json:1752` — probe: `nomePt` = «Caixa de pederneira», «contendo **sílex**, ferro de fogo e acendalha»; `1 minuto` intacto; 0 ocorrência de «contendo pederneira» |
| **REV31-04** — `lantern-hooded`: «baixar o abafador» → «baixar a tampa» | **CORRIGIDO** | `catalog.pt-BR.json:1481` — probe: `nomePt` = «Lanterna coberta», «você pode baixar **a tampa**, … ou **levantá-la** novamente» (pronome concordando com «tampa»); `30 pés`/`30`/`5 pés` intactos; 0 ocorrência de «abafador» |
| **Contagens 432** (estado dos docs) | **CORRIGIDO** | `README.md:3`, `:227`, `:229`, `:261` e `app\docs\fase-b\traducao-srd\proposta.md:3` — 432 entradas (fases 1, 1b, 2, 3); `grep -n "198" README.md proposta.md` = **0 ocorrência**; diff README 4/4, proposta 1/1 |

**Overlay / manifest (`4804492`):** `git show --numstat` = `catalog.pt-BR.json` **3/3** (só as 3 linhas), 1.797 linhas, 185.726 B, sha256 próprio **`c34fb01140d0e6e4258e32bbc6dfd420f297b4e57e49676acaef5e9570f0ae29`** = `manifest.pt-BR.json:5` (`entries: 432`, `bytes: 185726`); manifest sha256 `8b95f5fd…`; snapshot `srd-5.2.1.json` **20cab21f…** (1.966.533 B) intocado; `srd-5.2.1.json`, `catalog\manifest.json`, `catalog-aliases.js`, `app\web`, `app\e2e`: diff vazio em `4804492^..4804492`.

---

## 3 · Números (execução real, `app\server`, HEAD `4804492`)

| Comando | Resultado |
|---|---|
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (11,47 s) — = 319 + 4 novos, bate com a evidência |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 432/432 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · exit 0 |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 432 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · exit 0 |

---

## 4 · O que não verifiquei

- A varredura completa de **131 consultas** de `PT_ALIASES` que a evidência declara (rodei 13 buscas PT/EN: as 6 exigidas pelo card + 7 de amostra).
- Revisão editorial integral das outras 179 prosas/nomes do `equipment` (já feita no PT-10; aqui só as 3 strings alteradas).
- `npm test` de `app\web` e e2e; abertura em navegador da busca/da ficha (a verificação é de código + probe de API).
- `web\` do original (somente leitura, não lido). Worktree compartilhado tem alterações de outros cards (`app\web\**` e untracked de push/sessões) — não tocadas; `git status --short -- app\server` = vazio.

---

## 5 · HEAD e commit

- **HEAD revisado:** `4804492275680048fcc34900ec11aeaaccae0a08` (início e fim iguais; pai `7f2ad38`).
- **Commit desta verificação:** `docs(review): verificacao do FIX-PT-E (busca e strings)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase3.md
 -> achados REV31-01…04 (:22-41); tabela (:71-76)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-e.md
 -> evidência do FIX-PT-E (busca :6-36; 3 strings :38-46; docs :48-58; testes/validação :60-76)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :265-280 faixas de pontuação; :282-295 scoreEntry; :300-312 scoreEntryWithAliases; :317 NAME_MATCH_MAX_SCORE; :391-405 fallback
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :228-243 escudo; :245-263 armadura; :265-283 regressões; :285-301 3 strings
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :1399 grappling-hook; :1481 lantern-hooded; :1752 tinderbox
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha c34fb011…, 185726 B, 432 entradas, snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md
 -> :3, :227, :229, :261 (432 entradas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> :3 (432 entradas, sha c34fb011…)
```
