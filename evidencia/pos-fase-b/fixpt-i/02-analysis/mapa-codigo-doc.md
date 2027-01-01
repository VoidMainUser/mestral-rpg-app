# FIX-PT-I · Mapa doc ↔ código (evidência dupla)

**Base:** HEAD `2821d4d` + working tree (working tree = pós-fix). Linhas do overlay conferidas no arquivo pós-fix; linhas de código conferidas por leitura (`git show HEAD:<path>` não mudou nada em código).

## 1 · REV40-03…06 — arquivo → linha → string

| REV40 | `arquivo:linha` (pós-fix) | id | antes → depois | EN no snapshot (`srd-5.2.1.json`, `categories['magic-items']`) |
|---|---|---|---|---|
| 03 | `app\server\catalog\pt-BR\catalog.pt-BR.json:5635` | `magic-items/ammunition-of-slaying` | «6d10 de dano de **energia** extra» → «6d10 de dano de **força** extra» | «taking an extra 6d10 Force damage» |
| 03 | `:5679` | `magic-items/armor-of-resistance` | `\| 4 \| energia \|` → `\| 4 \| força \|` | `\| 4 \| Force \|` |
| 03 | `:5691` | `magic-items/bag-of-beans` | «5d4 de dano de **energia**» / «10d6 de dano de **energia**» → «de **força**» (2×) | «5d4 Force damage» / «10d6 Force damage» |
| 04 | `:6046` | `magic-items/horn-of-valhalla` | «guerreiros vivos que respiram» → «guerreiros vivos e que respiram» | «living, breathing warriors» |
| 04 | `:6050` | `magic-items/horn-of-valhalla-1` | idem | idem |
| 04 | `:6054` / `:6058` / `:6062` | `horn-of-valhalla-2/-3/-4` | já «vivos e que respiram» (base da forma única) | idem |
| 05 | `:5858` | `magic-items/deck-of-illusions` | `\| 97–00 \| Quem compra a carta \|` → `\| 97–00 \| Quem saca a carta \|`; rodapé «(exceto quem compra a carta)» → «(exceto quem saca a carta)» | `\| 97–00 \| The card drawer \|`; «(except the card drawer)» |
| 06 | `:5858` | `deck-of-illusions` | `\| 16–18 \| berserker \|` → `Berserker`; `\| 31–33 \| ettin \|` → `Ettin`; `\| 88–90 \| troll \|` → `Troll` | `Berserker` / `Ettin` / `Troll` (tabela) + `nomePt` em `catalog.pt-BR.json` (`monsters/berserker`, `monsters/ettin`, `monsters/troll`, fase 4) |
| 06 | `:5794` | `magic-items/cloak-of-arachnida` | «**Escalada de Aranha.**» → «**Escalada de aranha.**» | «Spider Climb.» (títulos de propriedade em caixa de frase: «Caminhada de aranha.», «Resistência a veneno.») |
| 06 | `:5874` | `magic-items/dragon-orb` | «**_Chamar Dragões._**» → «**_Chamar dragões._**»; «**_Destruindo um Orbe._**» → «**_Destruindo um orbe._**» | «**_Call Dragons._**» / «**_Destroying an Orb._**» |

## 2 · REV40-07 — evidência (doc) × arquivo (fonte)

| Ponto | doc antes | doc depois | fonte que confirma |
|---|---|---|---|
| comprimentos | `pt17-fase7.md:47` «4.203 (EN 4.041) / 3.144 (EN 3.027)» | «5.966 (EN 5.444) / 4.308 (EN 3.890)» + nota FIX-PT-I | `len(descricaoPt)` real: `figurine-of-wondrous-power` 5966 (EN `\n`.join(desc) 5444); `ioun-stone` 4308 (EN 3890); e `pt17-fase7\03-dossiers\ids-fase7.md:91`/`:124` |
| «dano de força restaurado» | `pt17-fase7.md:56`; `glossario.json` → `regras.fase7` (12) | anotado «efetivado só no FIX-PT-I (REV40-03)» (+ nota das trompas, REV40-04); `regras.fase7` ganhou (14) | arquivo pós-fix: `:5635` «dano de força extra», `:5679` `\| 4 \| força \|`, `:5691` 2× «dano de força»; `:6046`/`:6050` «vivos e que respiram» |
| exemplo de Shield | `amostras-e-anomalias.md:113` citava `shield-of-missile-attraction` | 5 `animated-shield` + 3 `arrow-catching-shield` + 1 `bracers-of-defense` («using no Shield» → «não estiver usando Escudo») | `\bShield\b` no EN dos 123 = 10: 5+3+1 (escudo físico) + 1 (magia, `cube-of-force`); `shield-of-missile-attraction` é M–Z (`magic-items` M–Z traduzidos no PT-19) |

## 3 · REV40-01 e REV40-02 — código/teste (fora do DESTINO, não tocado)

| Achado | `arquivo:linha` | estado no HEAD `2821d4d` | por que não foi feito |
|---|---|---|---|
| REV40-01 | `app\e2e\tests\18-pt2-traducao.spec.mjs:93-101` (comentário «FIX-E2E18 … `vorpal-sword` não tem chave no overlay … 1.052 entradas»), `:102` teste, `:110` assert `/^Vorpal Sword$/`; `app\server\test\catalog-i18n.test.js:285-289` (já espera `i18n` em `vorpal-sword`) | `magic-items/vorpal-sword` tem `nomePt` «Espada vorpal» + `descricaoPt` (PT-19) → spec **12 passed · 2 failed** (desktop+mobile, `:110`) | teste e2e é código (`app\e2e`), fora do DESTINO autorizado |
| REV40-02 | `app\server\scripts\i18n-lint.mjs:80-85` (`recordDescriptionEN` lê `record.description`), `:171-180` (`checkProsePair`); `app\server\src\catalog-i18n.js:34-36` (doc do `desc` array) | `node scripts\i18n-lint.mjs` → `1206/1206 ok` (mas sem par EN×PT nos 277 `magic-items`) | script de produto (`app\server\scripts`), fora do DESTINO |

## 4 · Convenções aplicadas

- Overlay editado por `json.loads` + `json.dumps(ensure_ascii=False, indent=2) + "\n"` em **LF** (round-trip byte a byte conferido antes: `raw == dumps(loads(raw))`); mesmo formato do arquivo.
- `manifest.pt-BR.json` regenerado pelo script do repo (`--write`), nunca à mão.
- Glossário: só texto de `regras.fase7` (string); `termos`/`ocorrencias`/`notas` sem toque.
- Evidência do PT-17 corrigida **no lugar** (só os 3 pontos do REV40-07); totais históricos preservados.
- `srd-5.2.1.json`, `nomes-canonicos-EN.json`, `catalog/manifest.json`, `web\` do original: **não lidos como fonte de escrita** (snapshot só leitura para EN).

## 5 · Arquivos alterados (só os meus)

| Arquivo | `git diff --numstat` |
|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | 8/8 (8 `descricaoPt`, 14 trocas de string) |
| `app\server\catalog\pt-BR\glossario.json` | 1/1 (`regras.fase7`) |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | 2/2 (sha256 + bytes) |
| `evidencia\pos-fase-b\pt17-fase7.md` | 2/2 (`:47`, `:56`) |
| `evidencia\pos-fase-b\pt17-fase7\03-dossiers\amostras-e-anomalias.md` | 1/1 (`:113`) |
| `evidencia\pos-fase-b\fixpt-i.md` + `evidencia\pos-fase-b\fixpt-i\**` | novos |
