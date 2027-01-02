# Evidência — FIX-LINT · `i18n-lint` lê o array `desc` (magic-items) — REV40-02

**Card:** FIX-LINT (`t_bb123c14`) · **Data:** 2027-01-01
**Origem:** `app\docs\fase-b\traducao-srd\revisao-fase7c.md` (PT-20, commit `23657cb`, §3.1 e §5 Observação 2) e `revisao-fase7.md` (PT-18, §2 **REV40-02**, §5). O lint lia só `record.description`; `magic-items` usa **`desc`** (array de strings) e ficava com EN vazio → os **277 itens mágicos** fora da comparação EN×PT (dados/números/nomes canônicos).
**HEAD de partida:** `46a21e4` (`fix(catalog): polimentos da revisao PT-20 (fase 7b magic-items M-Z)`).
**DESTINO editado:** `app\server\scripts\i18n-lint.mjs`, `app\server\test\i18n-lint.test.js`, `evidencia\pos-fase-b\fix-lint.md` (este arquivo).
**Não tocado:** overlay (`catalog\pt-BR\catalog.pt-BR.json`, `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json`), snapshot `srd-5.2.1.json`, `app\server\src\`, `app\web\`, `app\e2e\`, `web\` do original (não lido); `.github\workflows\ci.yml` **não precisou mudar** (o job `test-server` já roda `npm run lint:i18n -w server` — `ci.yml:66-68`); sem `kanban_create`; **commit local, sem push**.

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV40-02** — `recordDescriptionEN` (`i18n-lint.mjs:80-85` no HEAD) lia só `record.description` (string/array); `magic-items` tem `desc` (array de 277/277, sem `description`) → EN vazio no `checkProsePair`; probe `magic-items/armor` adulterado dava `ok:true, 0 violations`. | `recordDescriptionEN` passou a ler `description` **ou** `desc` (string ou array de strings, unidos por `\n`). `descricaoPt` é comparada **linha a linha** com o EN: `linhas_divergentes` quando o número de linhas difere e, batendo, os invariantes EN ⊆ PT (dados/números/nomes canônicos) em cada linha (detalhe `descricaoPt[n]`). | `app\server\scripts\i18n-lint.mjs:83-92` (`recordDescriptionEN`), `:191-217` (`checkDescriptionLines`), `:257-276` (uso no `lintOverlayInvariants`) | `i18n-lint.test.js` (§2) |
| Falso positivo que apareceu ao ligar o `desc`: 11 itens mágicos citam `Shield` no EN (8 de escudo — `shield`, `shield-1..3`, `sentinel-shield`, `shield-of-missile-attraction`, `shield-of-the-cavalier`, `spellguard-shield` — + `animated-shield`, `arrow-catching-shield`, `bracers-of-defense`) e traduzem `Shield` → «Escudo» (29 EN = 29 «Escudo»; `nomePtAprovado: { Shield: "Escudo" }` — REV41-08); o lint contava só o EN e daria **11 violações falsas** de `nome_canonico_ausente`. | `nomePtAprovado[name]` passou a valer também **no corpo do texto**: a ocorrência do PT aprovado conta como preservação do canônico (sem aprovação, continua `nome_canonico_ausente` — teste cobre os dois lados). | `app\server\scripts\i18n-lint.mjs:107-148` (`canonicalNameRules`, `checkEnCanonical`) | `i18n-lint.test.js` (`nomePtAprovado vale no corpo do PT …`) |
| Falso positivo que apareceu ao ligar o `desc`: em `magic-items/staff-of-healing` a linha `| Mass Cure Wounds | 5 |` → `| Curar Ferimentos em Massa | 5 |` (o `nomePt` de `spells/mass-cure-wounds`); o lint contava `Cure Wounds` dentro de `Mass Cure Wounds` como o nome canônico (`EN=2 PT=1`). | Ocorrência de um nome canônico **dentro de um nome mais longo do snapshot** (`Mass Cure Wounds` ⊃ `Cure Wounds`) não conta como o canônico, no EN nem no PT: `maskLongerNames` usa os `name` dos registros do snapshot. `Cure Wounds` isolado continua obrigatório (2 EN = 2 PT: `necklace-of-prayer-beads` + `staff-of-healing`). | `app\server\scripts\i18n-lint.mjs:110-137` | `i18n-lint.test.js` (`«Cure Wounds» dentro de «Mass Cure Wounds»…`) |

**Nenhum invariante foi afrouxado:** números (`\d+` EN ⊆ PT), dados (`\d+d\d+(kh|kl)?\d*` EN ⊆ PT), nomes canônicos, `termosProibidosNoPt` por `\b`, placeholder e vazio seguem iguais; o diff só **acrescenta** cobertura (desc array + paridade de linhas + `nomePtAprovado` no corpo). `lintOverlayInvariants` continua puro e com a mesma assinatura e retorno `{ ok, checked, violations }`.

## 2 · Probes EN×PT — antes (HEAD `46a21e4`) × depois (execução real, `node`, catálogo real)

| Probe (entrada adulterada) | ANTES | DEPOIS |
|---|---|---|
| `magic-items/armor` → `{descricaoPt: 'Texto sem número nenhum; e sem Armor Class'}` (o probe do REV40-02) | `ok:true`, **0 violações** | `ok:false`, 1 violação — `linhas_divergentes` (`descricaoPt: linhas EN=2 PT=1`) |
| `magic-items/armor-1` sem o `+1` | `ok:true`, **0 violações** | `ok:false`, 1 violação — `numero_ausente` (`descricaoPt[2]: numero «1» EN=1 PT=0`) |
| `magic-items/staff-of-healing` com `1d6 + 4`→`quatro` e `1d20`→`vinte` (PT real adulterado) | `ok:true`, **0 violações** | `ok:false`, **6 violações** — `dado_ausente` «1d6», «1d20» + `numero_ausente` «1» (EN=3 PT=1), «6», «4», «20» (todas `descricaoPt[8]`) |
| `spells/fireball` → `{descricaoPt: 'Você arremessa uma bola de fogo que causa dano em uma esfera.'}` | `ok:false`, **4 violações** (dado «8d6»; números «20», «8», «6») | `ok:false`, **5 violações** = as **mesmas 4** + `linhas_divergentes` (EN=2 linhas × PT=1) — nenhum invariante sumiu |
| `spells/fireball` (fixture de `i18n-lint.test.js`, descrição EN de 1 linha) → `{descricaoPt: 'Você arremessa uma bola de fogo que causa 6 de dano em uma esfera.'}` | 4 violações | **4 violações** (`dado_ausente` 8d6; `numero_ausente` 8 e 20; `nome_canonico_ausente` Fireball) — asserção nova de teste |
| `magic-items/shield` com o PT real (`Escudo`) | `ok:true` (EN vazio — cego) | `ok:true` (agora comparado: `Shield` EN=4 = 4 «Escudo» aprovado no PT, 0 «Shield»; linhas 2=2) |
| **Catálogo real inteiro** (`lintOverlayInvariants` sobre as 1.206) | `ok:true`, 0 violações (277 cegos: `desc` não lido) | `ok:true`, **0 violações em 1.206/1.206** |

**Medição que sustenta a base do fix:** `recordDescriptionEN` antigo → **277/277** `magic-items` sem `record.description` (EN = `''`); `desc` é array de strings em **277/277** (0 `desc` string, 0 `description`). Paridade de linhas EN=PT nas **756** entradas com `descricaoPt` do catálogo real (0 divergência, medida por script antes de ligar `linhas_divergentes`; ex.: `magic-items/figurine-of-wondrous-power` 15 elementos → 31 linhas EN = 31 linhas PT, porque o elemento 7 traz `\n` internos).

**Violações reais nos 277 depois do fix: 0.** Os 12 `nome_canonico_ausente` que a comparação ingênua dava eram 2 falsos positivos de regra, não de conteúdo: 11 de `Shield`→«Escudo» (aprovado em `nomePtAprovado`; REV41-08) e 1 de `Cure Wounds` dentro de `Mass Cure Wounds` (`staff-of-healing` — «Curar Ferimentos em Massa» = `nomePt` da magia `spells/mass-cure-wounds`). Bate com a auditoria própria do PT-20 (`revisao-fase7c.md`: «`Cure Wounds` 2 (+ «Curar Ferimentos em Massa») · `Shield` 29 EN → 0 PT (29 «Escudo») · 0 nome canônico perdido»). **Nada no overlay foi alterado** (0 arquivo de `catalog\pt-BR\` no diff).

## 3 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte / comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** (overlay intocado) |
| `cd app\server && npx vitest run test\i18n-lint.test.js` | **18/18** (10 anteriores + 8 novos) |
| `cd app\server && npm test` | **35/35 arquivos · 333/333** (325 do HEAD + os 8 novos de `i18n-lint.test.js`; 0 assert removido/afrouxado) |

**8 testes novos** (`app\server\test\i18n-lint.test.js`, bloco `REV40-02 — magic-items (desc array) entra na comparação EN×PT`; fixture `SNAPSHOT.categories['magic-items']` com `armor`, `armor-1`, `shield`, `staff-of-healing` em `desc` array — textos reais do snapshot — e `spells/mass-cure-wounds` para o nome mais longo; `CANONICAL` ganhou `Shield`/`Cure Wounds` e `nomePtAprovado: { Shield: 'Escudo' }`):

1. catálogo real: 1206/1206, 0 violações e 0 falso positivo nos 277 itens mágicos;
2. probe REV40-02: `magic-items/armor` adulterado → `linhas_divergentes` (`EN=2 PT=1`) — antes `ok:true`, 0 violações;
3. aceita o PT correto de `magic-items` (`armor`, `armor-1`, `shield`, `staff-of-healing`) linha a linha — 0 violações;
4. `armor-1` sem `+1` → `numero_ausente` `descricaoPt[2]` «1» EN=1 PT=0;
5. `staff-of-healing` sem `1d6`/`1d20` → `dado_ausente` `descricaoPt[8]` (as 2);
6. `nomePtAprovado` vale no corpo (`Shield`→`Escudo`) e, sem aprovação, `nome_canonico_ausente` (`descricaoPt[1]` EN=1 PT=0 e `descricaoPt[2]` EN=3 PT=0);
7. `Cure Wounds` dentro de `Mass Cure Wounds` não conta como canônico (`staff-of-healing` PT real → 0 violações);
8. `spells/fireball` adulterado continua com **4 violações** (`dado_ausente` 8d6; `numero_ausente` 8 e 20; `nome_canonico_ausente` Fireball).

Os 10 testes anteriores passam sem alteração de asserção (só o fixture compartilhado ganhou categorias que não são usadas por eles; `checked=2` do caso «aceita overlay válido» inalterado porque conta entradas do overlay sintético).

## 4 · Diff e commit

- `git diff --numstat` do commit: `app\server\scripts\i18n-lint.mjs`, `app\server\test\i18n-lint.test.js`, `evidencia\pos-fase-b\fix-lint.md` (só esses 3 arquivos). **Zero** em `app\server\catalog\**`, `app\server\src\**`, `app\web\**`, `app\e2e\**`, `.github\**`.
- **Commit local** (sem push): `fix(scripts): i18n-lint le desc array (magic-items) — REV40-02`.

### Observações

- **Linhas divergentes** vale para qualquer `descricaoPt` com EN de prosa (string ou array): nas 1.206 reais há 0 divergência; no `spells/fireball` real (EN 2 linhas por `\n` interno) um PT colapsado em 1 linha agora soma `linhas_divergentes` às 4 violações de números/dado (as 4 continuam) — é a única assinatura nova de violação além das que já existiam.
- **`nomePtAprovado` no corpo** e **nome mais longo do snapshot** são regras genéricas (derivadas de `canonical.nomePtAprovado` e dos `name` do snapshot), não exceções por id.
- **CI:** nada a mudar (`test-server` já roda `npm run lint:i18n -w server`, e os testes do servidor já rodam `i18n-lint.test.js`); o push/CI segue do card de publicação.
