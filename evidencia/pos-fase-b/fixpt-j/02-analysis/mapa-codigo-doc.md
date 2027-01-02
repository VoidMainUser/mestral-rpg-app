# FIX-PT-J · Mapa doc ↔ código (evidência dupla)

**Base:** HEAD `b7baa4e` + working tree (working tree = pós-fix). Linhas do overlay e do glossário conferidas no arquivo pós-fix (`grep -n`/script próprio); linhas de código não mudaram (nenhum arquivo de código foi tocado).

## 1 · REV41-01…07 — arquivo → linha → string

| REV41 | `arquivo:linha` (pós-fix) | id | antes → depois | EN no snapshot (`srd-5.2.1.json`, `categories['magic-items']`) |
|---|---|---|---|---|
| 01 | `app\server\catalog\pt-BR\catalog.pt-BR.json:6154` | `magic-items/mysterious-deck` | «*Médio Morto-vivo, Neutro e **Mau***» → «…**Maligno***» | `*Medium Undead, Neutral evil*` |
| 02 | `:6618` | `magic-items/vorpal-sword` | «Se a criatura tiver **resistência Lendária**…» → «…**Resistência Lendária**…» | `If the creature has Legendary Resistance` |
| 03 | `:6106` | `magic-items/mace-of-disruption` | `\nLeve. Enquanto você segura esta arma…` → `\nLuz. Enquanto você segura esta arma…` | `Light. While you hold this weapon, it sheds Bright Light…` |
| 04 | `:6238` | `magic-items/potion-of-diminution` | «…até uma **minúscula conta** e então…» → «…**minúscula gota**…» | `continuously contracts to a tiny bead` |
| 04 | `:6246` | `magic-items/potion-of-growth` | «…a partir de uma **minúscula conta** para colorir…» → «…**minúscula gota**…» | `continuously expands from a tiny bead` |
| 05 | `:6286` | `magic-items/potion-of-resistance` | 10 células `\| N \| Ácido \|` … `\| 10 \| Trovão \|` → `\| 1 \| ácido \|` … `\| 10 \| trovão \|` | `\| 1 \| Acid \|` … `\| 10 \| Thunder \|` |
| 05 | `:6350` | `magic-items/ring-of-resistance` | 10 células `\| N \| Ácido \| Pérola \|` … `\| 10 \| Trovão \| Espinélio \|` → `\| 1 \| ácido \| Pérola \|` … `\| 10 \| trovão \| Espinélio \|` | `\| 1 \| Acid \| Pearl \|` … `\| 10 \| Thunder \| Spinel \|` |
| 05 (referência) | `:5679` | `magic-items/armor-of-resistance` (A–L) | já minúscula (`\| 1 \| ácido \|` … `\| 10 \| trovão \|`) — 0 troca | idem |
| 06 | `:6222` | `magic-items/portable-hole` | «Este **fino tecido negro**, macio como seda, está dobrado…» → «Este **tecido preto fino**, macio como seda, está dobrado…» | `This fine black cloth, soft as silk, is folded up to the dimensions of a handkerchief. It unfolds into a circular sheet 6 feet in diameter.` |
| 06 | `:6706` | `magic-items/well-of-many-worlds` | «Este tecido preto fino, macio como seda, **é dobrado até** as dimensões…» → «…**está dobrado nas** dimensões…» | idem |
| 07 | `:6302` | `magic-items/quarterstaff-of-the-acrobat` | «**_Assistência Acrobática (Somente Formas de Bordão e de Vara de 10 Pés)._**» / «**_Deflexão de Ataque (Somente Forma de Bordão)._**» / «**_Arma à Distância (Somente Forma de Bordão)._**» → «**_Assistência acrobática (somente formas de Bordão e de vara de 10 pés)._**» / «**_Deflexão de ataque (somente forma de Bordão)._**» / «**_Arma à distância (somente forma de Bordão)._**» | `**_Acrobatic Assist (Quarterstaff and 10-Foot Pole Forms Only)._**` / `**_Attack Deflection (Quarterstaff Form Only)._**` / `**_Ranged Weapon (Quarterstaff Form Only)._**` |
| 07 | `:6314` | `magic-items/ring-of-elemental-command` | «**_Perdição Elemental._**» / «**_Compulsão Elemental._**» / «**_Foco Elemental._**» → «**_Perdição elemental._**» / «**_Compulsão elemental._**» / «**_Foco elemental._**» | `**_Elemental Bane._**` / `**_Elemental Compulsion._**` / `**_Elemental Focus._**` |
| 07 | `:6354` | `magic-items/ring-of-shooting-stars` | «**_Esferas de Relâmpago._**» / «**_Estrelas Cadentes._**» → «**_Esferas de relâmpago._**» / «**_Estrelas cadentes._**» | `**_Lightning Spheres._**` / `**_Shooting Stars._**` |

Conferência de regra: `glossario.json:21` `regras.fase7b` (20) (harmonizações: «resistência a dano de …» em minúscula, `(CD N)` e a frase do tecido dos 2 itens) e `glossario.json:20` `regras.fase7` (14) — caixa de frase nos títulos de propriedade; `glossario.json:1006` `Legendary Resistance` → «Resistência Lendária»; `glossario.json:1027` `bead`; `propriedadesDeArma` `Light` → «Leve»; `spells/light` → «Luz»; `spells/faerie-fire` → «Fogo Feérico»; `equipment/quarterstaff` → «Bordão».
Títulos `**_…._**` que **não** mudaram e por quê: `**_Fogo Feérico._**` (`ring-of-shooting-stars`, nome próprio de magia = `nomePt` de `spells/faerie-fire`), `**_Conjuração._**` (palavra única), `mysterious-deck` «**_Movimento Incorpóreo._**»/«**_Ataque Múltiplo._**» (convenção do bloco de estatísticas, igual a `spells/summon-dragon`/`giant-insect`).

## 2 · REV41-06 e REV41-08 — evidência (doc) × arquivo (fonte)

| Ponto | doc antes | doc depois | fonte que confirma |
|---|---|---|---|
| frase do tecido | `pt19-fase7b.md:41` afirmava o alinhamento; no arquivo os 2 itens divergiam | mesma frase + «— **efetivado no FIX-PT-J (REV41-06)**: até então só `portable-hole` e `well-of-many-worlds` divergiam no arquivo; agora os dois trazem esta frase.» | `catalog.pt-BR.json:6222` e `:6706`: linha 2 de `descricaoPt` idêntica («Este tecido preto fino, macio como seda, está dobrado nas dimensões de um lenço. Ele se desdobra em uma folha circular de 6 pés de diâmetro.»); script: 553 grupos de linha EN-idêntica (números → `#`), 0 divergente (pré-fix: 1) |
| `Shield` | `pt19-fase7b.md:50` e `amostras-e-anomalias.md:165`: «29 EN → 1 PT (a magia na tabela do Cajado dos magos; os outros 28…» | «29 EN → 0 PT (as 29 são o escudo físico → «Escudo»; a magia *Shield* não ocorre no recorte)» + nota FIX-PT-J/REV41-08 | `\bShield\b` no EN dos 154 = **29**: `shield` 4 · `shield-1` 3 · `shield-2` 3 · `shield-3` 3 · `sentinel-shield` 3 · `shield-of-missile-attraction` 4 · `shield-of-the-cavalier` 7 · `spellguard-shield` 2; `\bShield\b` no PT = **0**; «Escudo» no PT = **29**; `staff-of-the-magi` (`:6534`) tem 19 magias, nenhuma `Shield` |

## 3 · Glossário (`app\server\catalog\pt-BR\glossario.json`) — linhas pós-fix

| Linha | Campo | Mudança |
|---|---|---|
| `:21` | `regras.fase7b` | nova (23): ajustes do FIX-PT-J (REV41-01…08), com as decisões de caixa («Luz.», tabela de tipo de dano em minúscula, caixa de frase dos 8 títulos, `Bordão`/`Fogo Feérico`) e a nota da evidência do `Shield` |
| `:1084-1088` | `termos[-1]` | `{"en": "Neutral evil", "pt": "Neutro e Maligno", "ocorrenciasSnapshot": 31, "nota": "…"}` — 31 conferido pelo método `prosa` (mesmo do `ocorrencias.metodo`: exclui `index/url/name/type`, `\b`, caixa insensível); 1 ocorrência no recorte de 154 |
| `:1027` | `termos[bead].nota` | passa a citar «FIX-PT-J (REV41-04): `tiny bead` em `potion-of-diminution`/`potion-of-growth` (2×) → «minúscula gota»» |
| `:1111` | `ocorrencias.aplicaSe` | `+ 1 termo do FIX-PT-J (Neutral evil, 2027-01-01)` |
| `:1113` | `ocorrencias.card` | `; FIX-PT-J (termo Neutral evil; regras.fase7b (23))` |

`termos` 190 → **191**; 87.262 → **90.129 B**; 1.278 → **1.284 linhas**; sha `2eaa9c14…` → `8384014b…`.

## 4 · Convenções aplicadas

- Overlay e glossário editados por `json.loads` + `json.dumps(ensure_ascii=False, indent=2) + "\n"` em **LF** (round-trip byte a byte conferido antes e depois: `raw == dumps(loads(raw))` → `True` nos dois).
- Cada troca feita com asserção de contagem (`count(old) == 1` por item; 10 células × 2), então uma repetição inesperada falharia em vez de alterar em silêncio.
- `manifest.pt-BR.json` regenerado pelo script do repo (`--write`), nunca à mão.
- Evidência do PT-19 corrigida **no lugar** (só `:41`, `:50` e `amostras:165`); totais históricos preservados; nenhuma linha adicionada/removida nos 2 arquivos (95 e 180 linhas).
- `srd-5.2.1.json`, `nomes-canonicos-EN.json`, `catalog/manifest.json`, `web\` do original: **não lidos como fonte de escrita** (snapshot só leitura para o EN).

## 5 · Arquivos alterados (só os meus)

| Arquivo | `git diff --numstat` |
|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | 12/12 (12 `descricaoPt`, 35 trocas de string) |
| `app\server\catalog\pt-BR\glossario.json` | 10/4 (`regras.fase7b` + termo novo + `nota` de `bead` + `aplicaSe`/`card`) |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | 1/1 (`sha256`) |
| `evidencia\pos-fase-b\pt19-fase7b.md` | 2/2 (`:41`, `:50`) |
| `evidencia\pos-fase-b\pt19-fase7b\03-dossiers\amostras-e-anomalias.md` | 1/1 (`:165`) |
| `evidencia\pos-fase-b\fixpt-j.md` + `evidencia\pos-fase-b\fixpt-j\**` | novos |

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :6106 :6154 :6222 :6238 :6246 :6286 :6302 :6314 :6350 :6354 :6618 :6706 (12 descricaoPt alterados)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :21 regras.fase7b (23); :1027 bead; :1084-1088 Neutral evil; :1111 aplicaSe; :1113 card
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b.md
 -> :41 (REV41-06), :50 (REV41-08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b\03-dossiers\amostras-e-anomalias.md
 -> :165 (REV41-08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7c.md
 -> PT-20: achados (:24-77), tabela-resumo (:68-77)
```
