# FIX-PT-L · dossiê de validação (saídas reais, 2027-01-02)

Ambiente: `C:\Users\jonna\Documents\mestral-rpg-ui-driven`, bash MSYS no Windows, `node v22.22.3`, `python 3.14.9`. HEAD de partida `f040863`.

## 1 · Comandos do repositório (executados de `app\server`)

### 1.1 · `node scripts\catalog-ptbr.mjs --write` (regerar manifesto)
```
{"level":"warn","overlay":"pt-BR","status":"invalid","code":"overlay_manifest_hash_mismatch","detail":null,"msg":"overlay pt-BR invalido; catalogo segue so em EN"}
manifest escrito: pt-BR\manifest.pt-BR.json (1326 entradas, sha256 045ddbfa4bc1…)
overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto
```
(1.ª linha = esperada: overlay novo × manifesto antigo.)

### 1.2 · `node scripts\i18n-lint.mjs`
```
invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto
LINT_EXIT=0
```
Rodado 2× (após a troca do overlay e após o ajuste do item (12) no glossário): exit 0 nas duas.

### 1.3 · `node scripts\catalog-ptbr.mjs --check`
```
overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto
CHECK_EXIT=0
```
Rodado 2×: exit 0 nas duas.

### 1.4 · `npm test`
```
 Test Files  35 passed (35)
      Tests  347 passed (347)
   Duration  10.66s
```
(repetido no estado final, após o glossário: `Test Files 35 passed (35)` · `Tests 347 passed (347)` · `10.97s`.)

## 2 · Hashes / tamanhos / EOL

| Arquivo | Antes (HEAD `f040863`) | Depois |
|---|---|---|
| `catalog.pt-BR.json` | sha `8c168ef01f4bee189ff99f8b6c7ce6b224a707add9961d53a96bf19009929c6d` · 998.488 B · 7.408 linhas · 0 CR · termina em LF | sha **`045ddbfa4bc1a0dad7a7461f3a6f10397d7d95feb58b4a047c82838148a3227e`** · 998.488 B · 7.408 linhas · 0 CR · LF |
| `glossario.json` | sha `98073262429755e4…` · 113.296 B · 1.490 linhas · 0 CR | sha **`30807f4873a39a27bef1e6f85561e9ce1e60b3509cff21559c31499623da0bda`** · 114.001 B · 1.490 linhas · 0 CR |
| `manifest.pt-BR.json` | sha `eb10ac93…` · 328 B · 10 linhas · `sha256 8c168ef0…` | sha **`5edb3de4218ab153e07e1cebe77b0a822f81d2ace3a92fc6ed1133747865d3ae`** · 328 B · 10 linhas · `sha256 045ddbfa4bc1a0dad7a7461f3a6f10397d7d95feb58b4a047c82838148a3227e` · `bytes 998488` · `entries 1326` · `sourceSnapshotSha256 20cab21f…` |
| `srd-5.2.1.json` | sha `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` · 1.966.533 B | **intocado** (mesmo sha; fora do diff) |
| `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md` | 15.646 B · 94 linhas | 15.662 B · 94 linhas (só `:20`) |
| `app\docs\fase-b\traducao-srd\proposta.md` | 22.692 B | 22.692 B (só `:3`, mesma linha) |

Round-trip JSON (`raw == json.dumps(json.loads(raw), ensure_ascii=False, indent=2) + "\n"`): `True` no overlay, no glossário e no manifesto (antes e depois).

## 3 · `git status --short` / `git diff --numstat` (working tree no momento do commit)

```
 M app/docs/fase-b/traducao-srd/proposta.md           1  1
 M app/server/catalog/pt-BR/catalog.pt-BR.json        1  1
 M app/server/catalog/pt-BR/glossario.json            1  1
 M app/server/catalog/pt-BR/manifest.pt-BR.json       1  1
 M evidencia/pos-fase-b/pt23-prosa-classes-backgrounds.md 1  1
?? evidencia/pos-fase-b/fixpt-l.md
?? evidencia/pos-fase-b/fixpt-l/
```
`git diff -- app/server/catalog/pt-BR/catalog.pt-BR.json` (única mudança):
```
@@ -6733,7 +6733,7 @@
-        "spellcasting.info[0].desc[0]": "Você conhece dois truques à sua escolha da lista de magias de Bardo. Luzes Dançantes e Zombaria Cruel são recomendadas.",
+        "spellcasting.info[0].desc[0]": "Você conhece dois truques à sua escolha da lista de magias de Bardo. Luzes Dançantes e Zombaria Cruel são recomendados.",
```

## 4 · Auditoria própria (scripts Python em scratch, descartados)

### 4.1 · Overlay × HEAD (`git show HEAD:...`)
```
entradas alteradas: ['classes/bard']
deep-equal: 1325 de 1326
  campo alterado: spellcasting.info[0].desc[0]
   len 119 -> 119
```
Ordem das 1.326 chaves idêntica (`list(new.keys()) == list(old.keys())`).

### 4.2 · Glossário × HEAD
```
top keys same: True        (schemaVersion, locale, edition, sourceSnapshot, fonte, regras, termos,
                            termosProibidosNoPt, naoTraduzir, ocorrencias, siglas,
                            propriedadesDeArma, maestriasDeArma — todos iguais)
regras keys 16 ['nomesCanonicos','mecanica','numeros','fonteDaTraducao','textoDoUsuario',
                'consistencia','fase2','fase1b','fase3','fase4','fase5','fase6','fase7','fase7b',
                'fase8','fase8b']
regras alteradas: ['fase8b']
termos 225 iguais: True
fase8b 3833 -> 4500 + 667
prefixo preservado: True
```

### 4.3 · Snapshot — enumeração de `proficiency_choices[].desc` (REV43-01)
```
registros 13 caminhos 15
classes/barbarian (1), classes/bard (2), classes/cleric (1), classes/druid (1), classes/fighter (1),
classes/monk (2), classes/paladin (1), classes/ranger (1), classes/rogue (1), classes/sorcerer (1),
classes/warlock (1), classes/wizard (1), backgrounds/soldier (1)
```
`acolyte`, `criminal`, `sage` = 0 nesse template.

### 4.4 · Concordância «recomendad*» (REV43-02)
```
sao recomendadas 7 | sao recomendados 6 | é recomendado. 1
EN "are recommended" in snapshot: 13
classes/bard 2, cleric 2, druid 2, paladin 1, ranger 1, sorcerer 2, warlock 2, wizard 1
```
Linhas pós-fix (overlay): `:6736` Bardo tr · `:6740` Bardo mg · `:6754` Clérigo tr · `:6758` Clérigo mg · `:6772` Druida tr · `:6776` Druida mg · `:6813` Paladino mg · `:6828` Patrulheiro mg · `:6850` Feiticeiro tr · `:6853` Feiticeiro mg · `:6867` Bruxo tr · `:6871` Bruxo mg · `:6885` Mago tr · `:7401` `traits/versatile` singular.

EN × PT da string do Bardo:
```
EN: You know two cantrips of your choice from the Bard spell list. Dancing Lights and Vicious Mockery are recommended.
PT: Você conhece dois truques à sua escolha da lista de magias de Bardo. Luzes Dançantes e Zombaria Cruel são recomendados.
0 dígito, 0 * | # – — − ` _ em EN e PT; ** 0 = 0
```
`grep -rn "recomendad" app/server/test` → 0 linhas.

### 4.5 · Total PT do recorte
```
campos paths 122 chars PT 18713
```
(igual ao PT-23; a troca é de mesmo comprimento.)

### 4.6 · Strings relevantes do glossário (pós-fix)
```
(12) Concordância de «recomendad*» nas 13 frases `… are recommended` do recorte (regra fixada no FIX-PT-L, REV43-02):
concorda com o substantivo regente da frase — «truques» → «recomendados» (6 frases de truques: Bardo, Clérigo,
Druida, Feiticeiro, Bruxo, Mago) e «magias» → «recomendadas» (7 frases de magias: Bardo, Clérigo, Druida,
Paladino, Patrulheiro, Feiticeiro, Bruxo); o singular segue a mesma concordância natural («Habilidoso é
recomendado», `traits/versatile`). A única frase fora do padrão das 5 outras classes de truque —
`classes/bard` `spellcasting.info[0].desc[0]` («Luzes Dançantes e Zombaria Cruel são recomendadas») —
passou a «são recomendados».
```

## 5 · O que NÃO foi rodado (e por quê)
- `app\web` e `app\e2e`: nenhuma mudança de código/UI; 1 string de prosa PT + glossário + manifesto + docs.
- `web\` do original: proibido ler (somente leitura — não acessado).
- `push`: proibido neste card (commit local).
