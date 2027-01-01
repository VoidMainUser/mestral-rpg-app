# Evidência — FIX-PT-D · Glossário da fase 2: `ocorrenciasSnapshot` na prosa (5 termos) e siglas de `find-steed` (REV21-02, REV21-03)

**Card:** FIX-PT-D (`t_d53052e3`) · **Data:** 2026-12-31
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase2.md` (PT-6, `t_0b02058a`, commit local `30fd786`) — achados **REV21-02** e **REV21-03** (REV21-01 é do FIX-PT-C).
**HEAD de partida:** `30fd786`; durante o card outros cards commitaram no mesmo worktree (`fa56fa9`, `b0a6760`) — não tocados por este card.
**DESTINO editado:** `app\server\catalog\pt-BR\glossario.json` (5 números + 2 seções novas no fim); `evidencia\pos-fase-b\pt5-fase2.md` (1 frase, `:69`); `evidencia\pos-fase-b\fixpt-d.md` + pirâmide `evidencia\pos-fase-b\fixpt-d\` (novos).
**Não tocado:** `catalog.pt-BR.json` (overlay — sha256 `fac5ae12…` inalterado), `manifest.pt-BR.json` (sha `cbf4490c…`, 198 entradas), snapshot `srd-5.2.1.json` (`20cab21f…`), `nomes-canonicos-EN.json`, código-fonte, testes e `app\web`; `web\` do original não lido; sem `kanban_create`; **sem push**.

## 1 · Achados → correção → arquivo → verificação

| Achado | Correção aplicada | Arquivo:linha | Verificação |
|---|---|---|---|
| **REV21-02** (Polimento) — 5 dos 36 termos novos da fase 2 têm `ocorrenciasSnapshot` que só fecha contando o JSON cru (chaves incluídas): `Emanation` 94×83, `Blindsight` 85×5, `Truesight` 32×13, `Darkvision` 257×17, `spellcasting ability` 137×129. | Recontados **na prosa** (método em §2, reproduz no script abaixo) e corrigidos os 5 números. O método passa a estar declarado no próprio glossário (`ocorrencias.metodo = "prosa"`, `camposExcluidos`, `caixa`, `limiteDePalavra`, `aplicaSe`). Os outros 31 termos novos e os 24 da fase 1 **não** mudaram (0 alterações). | `glossario.json:226` 94→**83**; `:231` 85→**5**; `:236` 32→**13**; `:241` 257→**17**; `:301` 137→**129**; método novo em `:334-348` | script de verificação: **36/36** termos da fase 2 batem com a prosa (`0` divergência); `git diff -U0 -- glossario.json` = só 5 linhas de número + bloco inserido no fim (linhas 1–334 inalteradas) |
| **REV21-03** (Polimento) — bloco de estatísticas de `spells/find-steed` (`campos.higher_level`) mantém o cabeçalho EN `MOD` e usa `RES`/`BP`/`XP`/`ND` sem entrada no glossário; a evidência do PT-5 dizia «0 palavra inglesa … fora de CA/CD». | **Decisão:** registrar as siglas no glossário (não reescrever o texto do `higher_level` — números/dados/negritos intocados por construção) e corrigir a frase da evidência. Nova seção `siglas` com `nota` + 8 `itens` (`sigla`, `en`, `pt`, `onde`): `CA`/`CD`/`PV` (já em `termos[].abreviacao`) e `MOD`/`RES`/`XP`/`ND`/`BP` de `find-steed`. `MOD` fica como está no texto porque é o mesmo cabeçalho nos dois idiomas (= modificador, registrado como tal); `RES` ↔ EN `SAVE`, `BP` ↔ EN `PB`, `ND` ↔ EN `CR`, `XP` = `XP`. Frase do PT-5 corrigida para citar as siglas registradas. | `glossario.json:349-401` (`siglas`); `evidencia\pos-fase-b\pt5-fase2.md:69` | script de verificação: as 8 siglas de `siglas.itens` ocorrem no `higher_level` de `find-steed` (CA 1, CD 2, PV 1, MOD 1, RES 1, XP 1, ND 1, BP 1) e nenhuma é um termo EN não registrado; nº de ocorrências das siglas no overlay PT: CA 8, CD 14, PV 1, MOD 1, RES 1, XP 1, ND 1, BP 1 |
| **Overlay não mudou** → `manifest.pt-BR.json` **não** precisou ser regenerado. | — | `app\server\catalog\pt-BR\catalog.pt-BR.json` sha256 `fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083` (137.762 bytes) = `manifest.pt-BR.json.sha256` (`cbf4490c…`) | `node scripts\catalog-ptbr.mjs --check` → `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` |

## 2 · REV21-02 — qual é a contagem («prosa»)

Método que reproduz **exatamente** os 31 termos novos que já batiam e que o PT-6 chamou de «prosa»:

- **Corpus:** snapshot `app\server\catalog\srd-5.2.1.json` → **somente valores string** (chaves de objeto **não** contam; é delas que vinham os 80 `blindsight`, 16 `truesight`, 210 `darkvision` e os 11 `type: "emanation"`).
- **Exclui os campos de identificador/enum:** `index` (slug), `url`, `name` (título) e `type` — são valores mecânicos, não texto. É o que tira `darkvision` (spell `index`/`url`/`name`, traits de espécie) e `emanation` (`area_of_effect.type`).
- **Casa sem diferenciar caixa e com limite de palavra** (`(?<![A-Za-z0-9])termo(?![A-Za-z0-9])`).
- **Escopo:** os **36** termos da fase 2 (`termos[24..59]`). Os **24** termos da fase 1 mantêm os números da proposta §5.1 (contagem bruta de então) — não recontados neste card; `git diff` confirma que nenhum deles mudou.

Efeito nos 5 (antes = contagem bruta sobre o arquivo, com chaves e caixa livre; depois = prosa):

| Termo | Bruto (antes) | Prosa (depois) | De onde vinha o excesso |
|---|---:|---:|---|
| `Emanation` | 94 | **83** | 11× `area_of_effect.type: "emanation"` (campo `type`) |
| `Blindsight` | 85 | **5** | 80× chave `senses.blindsight` de monstros |
| `Truesight` | 32 | **13** | 16× chave `senses.truesight` + 3× `index`/`url`/`name` do talento `Truesight` |
| `Darkvision` | 257 | **17** | 210× chave `senses.darkvision` + 30× `index`/`url`/`name` (magia, traits de espécie/subespécie/traço) |
| `spellcasting ability` | 137 | **129** | 8× `classes[].spellcasting.info[].name` (campo `name`) |

Script da contagem (Python 3, stdlib; lê o snapshot e o glossário e confere os 36):

```python
import json, re
base = r"app\server\catalog"
snap = json.load(open(base + r"\srd-5.2.1.json", encoding="utf-8"))
gl = json.load(open(base + r"\pt-BR\glossario.json", encoding="utf-8"))

def strings(obj, key=None):
    if isinstance(obj, dict):
        for k, v in obj.items(): yield from strings(v, k)
    elif isinstance(obj, list):
        for v in obj: yield from strings(v, key)
    elif isinstance(obj, str): yield (key, obj)

excl = set(gl["ocorrencias"]["camposExcluidos"])            # index, url, name, type
prosa = "\n".join(s for k, s in strings(snap) if k not in excl)
def conta(termo):
    return len(re.findall(r"(?<![A-Za-z0-9])" + re.escape(termo) + r"(?![A-Za-z0-9])", prosa, re.I))

fase2 = gl["termos"][24:]                                   # 36 termos novos (PT-5)
assert len(fase2) == 36
for t in fase2:
    assert conta(t["en"]) == t["ocorrenciasSnapshot"], (t["en"], conta(t["en"]), t["ocorrenciasSnapshot"])
print("fase 2: 36/36 termos batem com a contagem na prosa")
```

Resultado real: `fase 2: 36/36 termos batem com a contagem na prosa`.

## 3 · REV21-03 — siglas de `spells/find-steed`

Texto PT atual (`catalog.pt-BR.json:570` → `campos.higher_level`, **intocado**):

```
| Atributo | Valor | MOD | RES |
ND Nenhum (XP 0; BP igual ao seu Bônus de Proficiência)
```

EN de origem (`srd-5.2.1.json` → `categories.spells[find-steed].higher_level`): `| Ability | Score | MOD | SAVE |` e `CR None (XP 0; PB equals your Proficiency Bonus)`.

Decisão registrada em `glossario.json` → `siglas` (`:349-401`):

| Sigla | EN | PT | Onde |
|---|---|---|---|
| `CA` | `AC` | Classe de Armadura | texto em geral (ficha e regras) |
| `CD` | `DC` | Classe de Dificuldade | texto em geral (ficha e regras) |
| `PV` | `HP` | pontos de vida | texto em geral (ficha e regras) |
| `MOD` | `MOD` | modificador | cabeçalho da tabela de atributos de `find-steed` |
| `RES` | `SAVE` | bônus de teste de resistência | cabeçalho da tabela de atributos de `find-steed` |
| `XP` | `XP` | pontos de experiência | linha do Nível de Desafio de `find-steed` |
| `ND` | `CR` | Nível de Desafio | linha do Nível de Desafio de `find-steed`; termo `Challenge Rating → Nível de Desafio`; UI (`Biblioteca.jsx:408`) |
| `BP` | `PB` | Bônus de Proficiência | linha do Nível de Desafio de `find-steed` («BP igual ao seu Bônus de Proficiência») |

Por que não expandir `BP` no texto: a frase EN é um template («PB equals your Proficiency Bonus») e a PT já traz a expansão ao lado da sigla; trocar «BP» por «Bônus de Proficiência» viraria «Bônus de Proficiência igual ao seu Bônus de Proficiência». A outra frase da evidência do PT-5 (`pt5-fase2.md:69`) foi corrigida para dizer «siglas registradas em `glossario.json` → `siglas` (CA, CD, PV; MOD, RES, XP, ND, BP no bloco de `find-steed`)» em vez de «CA/CD».

## 4 · Testes e medições — execução real

Diretório `app\server` · Node `v26.15.1` · Windows · 2026-12-31 23:52 (local).

| Suíte | Comando | Resultado |
|---|---|---|
| Validador do overlay | `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — exit 0 |
| Lint i18n | `node scripts\i18n-lint.mjs` | `invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — exit 0 |
| Servidor (Vitest 5.1.2) | `cd app\server && npm test` | **32/32 arquivos · 235/235** (8,05 s) — baseline antes da edição, no mesmo worktree: **32/32 · 235/235** (8,87 s). (A revisão PT-6 registrou 229/229 no HEAD `6bdf020`; desde então outros cards somaram testes no worktree — nada disso é deste card.) |
| Hashes (`sha256sum`) | `catalog\srd-5.2.1.json` · `pt-BR\catalog.pt-BR.json` · `pt-BR\manifest.pt-BR.json` | `20cab21f…` (intocado) · `fac5ae12…` (inalterado) = `manifest.pt-BR.json.sha256` · `cbf4490c…` (inalterado) |
| `glossario.json` | antes × depois | sha256 `983155ba…` 10.444 bytes → `227488f3…` 13.333 bytes; `termos` continua **60**; `git diff --stat` = `73 insertions(+), 5 deletions(-)`; 24 termos antigos: **0** diferença |
| Contagem | script de §2 | fase 2 **36/36** batem; prosa 83 / 5 / 13 / 17 / 129 |
| Siglas | script próprio | 8/8 em `siglas.itens` presentes em `find-steed`; `RES`/`MOD`/`XP`/`ND`/`BP` só aparecem **1×** cada no overlay (todas em `find-steed`) |

## 5 · Observações de escopo

- **Nada de código**: sem tocar `app\server\src`, `app\server\test`, `app\server\scripts`, `app\web`, `app\e2e`. `catalog.pt-BR.json` e `manifest.pt-BR.json` intocados → nenhuma regeneração (`--write`) foi necessária.
- **Cisão de método no glossário:** `ocorrencias.metodo` vale para os 36 termos da fase 2; os 24 da fase 1 seguem com os números da proposta §5.1 (contagem bruta original — só 3 deles coincidem com a prosa: `armor class` 30, `hit points` 283, `proficiency bonus` 34). Fica como finding registrado, não corrigido (fora do recorte de REV21-02).
- **`revisao-fase2.md` (PT-6) não foi editada** — é diagnóstico datado; os blocos foram inseridos **no fim** de `glossario.json` e os números trocados nas próprias linhas, então as referências `:226`, `:231`, `:236`, `:241`, `:301` do PT-6 continuam apontando para as mesmas linhas.
- **Worktree compartilhado:** durante o card outros perfis commitaram (`fa56fa9`, `b0a6760`) e deixaram modificações em `app\server\test`, `app\server\src\routes\rolls.route.js`, `app\docs` e `app\e2e`/`app\web`; **não** foram tocadas nem commitadas aqui — o commit deste card leva só `glossario.json`, `pt5-fase2.md` e `evidencia\pos-fase-b\fixpt-d*`.
- **Não verificado:** contagem dos 24 termos da fase 1 por outro método; leitura de `web\` do original.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\traducao-srd\revisao-fase2.md` → REV21-02 (`:29-38`), REV21-03 (`:40-44`), tabela `:72-76`.
- `app\docs\fase-b\traducao-srd\proposta.md` → §5.1 glossário (`:127-148`), §6.3 lint (`:165-168`).
- `app\server\catalog\pt-BR\glossario.json` → `:226`, `:231`, `:236`, `:241`, `:301` (números corrigidos); `:334-348` (`ocorrencias`); `:349-401` (`siglas`).
- `app\server\catalog\pt-BR\catalog.pt-BR.json` → `:570` (`spells/find-steed`, `campos.higher_level` — intocado).
- `app\server\catalog\srd-5.2.1.json` → `categories.spells[find-steed].higher_level` (EN de origem) e `categories.monsters[].senses.darkvision` (210 chaves que inflavam a contagem).
- `app\server\scripts\catalog-ptbr.mjs` → `--check`; `app\server\scripts\i18n-lint.mjs` → invariantes.
- `evidencia\pos-fase-b\pt5-fase2.md` → `:69` (frase corrigida).
- `evidencia\pos-fase-b\fixpt-d\00-index.md` → pirâmide desta evidência (resumo, mapa, dossiês).
