# Proposta — Tradução PT-BR do catálogo SRD 5.2.1 (overlay i18n + glossário)

**Status (02/01/2027):** **aprovada pelo dono em 31/12/2026 e executada por inteiro — catálogo completo (1.326/1.326, 14 categorias)** — infra (fase 0) + **fase 1 = condições 15/15** (PT-3, commit `37dc6a0`), **fase 1b = 52 registros** (perícias 18, maestrias de arma 8, talentos 17, espécies 9 — PT-7, commit `e65ad53`), **fase 2 = magias nv 0–3 183/183** (PT-5, commit `6bdf020`), **fase 3 = equipamentos 182/182** (PT-9, commit `0feb6fb`; revisão independente no card PT-10), **fase 4 = monstros CR ≤ 5 251/251** (PT-11, commit `6a5a3e8`), **fase 5c = monstros CR > 5 90/90** (PT-13, commit `7b54931`), **fase 6 = magias nv 4–9 156/156** (PT-15, commit `d4ce920`), **fase 7 = itens mágicos A–L 123** (PT-17, commit `2c8a70d`) + **fase 7b = M–Z 154** (PT-19, commit `2821d4d`) e **fase 8 = classes 12, subclasses 12, subespécies 24, antecedentes 4, traços 68 = 120** (PT-21, commit `8c2bded`) = **1.326 entradas** no overlay `app/server/catalog/pt-BR/catalog.pt-BR.json` (`manifest.pt-BR.json` `entries:1326`, sha256 `045ddbfa…`), cada fase com revisão independente (`revisao-fase1`…`revisao-fase8` em `app/docs/fase-b/traducao-srd/`). **0 registro sem PT** (1.326/1.326: todo registro tem `nomePt`, `descricaoPt` ou `campos`; 43 ficam sem `nomePt` por nome canônico EN ou auto-homônimo, decisão declarada em cada fase); a prosa aninhada de `classes` (12) e `backgrounds` (4) — `*.desc` de escolhas, 122 caminhos / 16.813 chars EN — foi traduzida no PT-23 (16.813 → 18.713 chars PT) depois de o FIX-I18N-PATHS abrir esses paths (`OVERLAY_PROSE_DEEP_PATHS`, `regras.fase8b` do glossário); **não sobra prosa EN** no overlay. Evidências: `evidencia/pos-fase-b/pt3-condicoes.md`, `pt5-fase2.md`, `pt7-fase1b.md`, `pt9-fase3.md`, `pt11-fase4.md`, `pt13-fase5.md`, `pt15-fase6.md`, `pt17-fase7.md`, `pt19-fase7b.md`, `pt21-fase8.md`, `pt23-prosa-classes-backgrounds.md`, `fixpt-e.md`, `fixpt-j.md`, `fixpt-k.md`.
**Data:** 31/12/2026 · **Base medida:** `app\server\catalog\srd-5.2.1.json` (sha256 `20cab21f…`, 14 categorias, 1.326 registros, 1.966.533 bytes) e `manifest.json`.

---

## 1 · O que se propõe (uma frase)

Traduzir para PT-BR as **descrições** do catálogo SRD 5.2.1 como **apoio de leitura**, em um **overlay separado** (`id → { nomePt?, descricaoPt, campos }`), mantendo o snapshot do SRD **byte a byte intocado**, os **nomes canônicos em inglês sempre visíveis** e **todos os campos mecânicos em inglês** (chaves, dados, tipos, propriedades).

Princípio de ouro: **o overlay é texto; o snapshot é contrato.** Ficha, template, mecânica e testes referenciam `index`/`url`/campos do snapshot — nada disso muda.

---

## 2 · Números reais (medidos no snapshot, não estimados)

Contagem por categoria (soma = **1.326** registros) e volume de prosa (campos `description`, `summary`, `higher_level`, `special_abilities[].description`, `actions[].description`, `traits[].description`, `features[].description`, `notes` — caracteres e palavras a 5,5 chars/palavra):

| Categoria | Registros | Prosa (chars) | ~palavras |
|---|---:|---:|---:|
| `spells` | 339 | 236.354 | 42.973 |
| `monsters` | 341 | 219.872 | 39.977 |
| `magic-items` | 277 | 189.271 | 34.413 |
| `subclasses` | 12 | 25.847 | 4.699 |
| `equipment` | 182 | 16.451 | 2.991 |
| `classes` | 12 | 16.285 | 2.961 |
| `traits` | 68 | 15.356 | 2.792 |
| `conditions` | 15 | 6.102 | 1.109 |
| `feats` | 17 | 5.095 | 926 |
| `subspecies` | 24 | 4.868 | 885 |
| `species` | 9 | 1.891 | 344 |
| `weapon-masteries` | 8 | 1.783 | 324 |
| `skills` | 18 | 1.085 | 197 |
| `backgrounds` | 4 | 528 | 96 |
| **Total** | **1.326** | **740.788** | **≈134.687** |

Recortes que orientam as fases:

- **Magias por nível:** nv 0–2 = 141 (≈12,6 mil palavras); nv 3 = 42 (≈5,0 mil); nv 4–9 = 156 (≈25,3 mil).
- **Monstros por CR:** CR ≤ 1 = 133; CR ≤ 5 = **251** (≈21,4 mil palavras); CR > 5 = 90 (≈18,5 mil).
- **Equipamento:** 182 registros, dos quais **38 armas** e **13 armaduras/escudos** praticamente **sem prosa** (só mecânica: `damage`, `properties`, `mastery`, `armor_class`); os 131 itens restantes têm 82 descrições (≈3,0 mil palavras).
- **Prosa por categoria:** 3 categorias concentram **87%** do texto (`spells` 32%, `monsters` 30%, `magic-items` 25%).
- **Ocorrências do glossário no texto EN:** `Saving Throw` 522 + `saving throw` 388 · `Advantage` 169 + `advantage` 91 · `Disadvantage` 78 + `disadvantage` 13 · `spell slot` 186 · `Armor Class` 30 · `DC` 509 (`Difficulty Class` 0× — o snapshot usa a sigla) · `Hit Points` 283 · `condition` 1.272 · `proficiency` 1.095 · `Bonus Action` 129 · `Reaction` 51 · `Cantrip` 60/36. (O recorte `ux\11-vantagem-desvantagem.md:31` — Advantage 169× / Disadvantage 78× — confere.)

---

## 3 · Fases por uso

Ordem pedida: **condições → magias de nível baixo → armas/equipamento → monstros comuns → resto**.

| Fase | Conteúdo | Registros | ~palavras | Tradução + revisão¹ |
|---|---|---:|---:|---|
| **0 — Infra** | Overlay, loader/validação, busca EN+PT, UI (nome EN sempre visível), Licença/créditos, glossário, lint e testes. **Sem texto traduzido.** | 0 | 0 | 2–3 dias de dev |
| **1 — Condições + consulta rápida** | `conditions` (15), `skills` (18), `weapon-masteries` (8), `feats` (17), `species` (9) + infra da fase 0 | 67 | ≈2.900 | 2–4 h |
| **2 — Magias de nível baixo (0–3)** | `spells` nv 0 (27), 1 (57), 2 (57), 3 (42) — `description` + `higher_level` | 183 | ≈17.700 | 12–18 h |
| **3 — Armas e equipamento** | `equipment` 182: `nomePt` das 51 armas/armaduras + glossário de propriedades/masteries; prosa dos 82 itens com descrição | 182 | ≈3.000 | 2–4 h |
| **4 — Monstros comuns (CR ≤ 5)** | `monsters` CR 0–5 (251 de 341): `special_abilities`, `actions`, `reactions`, `legendary_actions` | 251 | ≈21.400 | 14–22 h |
| **5 — Resto** | `magic-items` (277 · 34,4 mil), `spells` nv 4–9 (156 · 25,3 mil), `monsters` CR > 5 (90 · 18,5 mil), `classes`/`subclasses`/`species`/`subspecies`/`backgrounds`/`traits` (129 · ≈11,4 mil) | 643 | ≈89.700 | 60–90 h |
| **Total** | | **1.326** | **≈134.700** | **90–135 h** (≈112 h no centro) |

¹ Base: rascunho assistido + revisão editorial, **≈1.200 palavras/h efetivas** (faixa 1.000–1.500). Não inclui o dev/QA por fase (≈1–2 dias por fase para testes, amostra e ajustes de UI).

**Fase 5 pode ser quebrada** em 5a (`magic-items`, maior volume), 5b (`spells` nv 4–9), 5c (`monsters` CR > 5), 5d (classes/subclasses/espécies/traços) — cada uma é entregável sozinha.

---

## 4 · Formato do overlay

**Arquivo separado, fora do hash do snapshot:** `app/server/catalog/pt-BR/catalog.pt-BR.json` (+ `app/server/catalog/pt-BR/manifest.pt-BR.json` com `sha256`/`bytes`/`entries`/`locale` do próprio overlay).

- `app/server/catalog/srd-5.2.1.json` e `app/server/catalog/manifest.json` **não são tocados**. O loader (`server/src/catalog.js:70-119`) valida `manifest.snapshot.sha256` contra os bytes do arquivo e lança `503 catalog_unavailable`/`CATALOG_CORRUPT` se divergir — editar o snapshot quebra o boot. O overlay vive fora desse caminho.
- **Overlay ausente ou corrompido → catálogo sobe só em EN** (degradação, nunca 503). O hash do overlay é conferido no load e a falha é logada, não fatal.
- Id do overlay = **`<type>/<index>`** (ex.: `conditions/prone`, `spells/fireball`, `monsters/goblin`, `equipment/battleaxe`). Todos os 1.326 registros têm `index` único dentro da categoria (verificado).

```json
{
  "schemaVersion": 1,
  "locale": "pt-BR",
  "edition": "SRD 5.2.1",
  "sourceSnapshot": "srd-5.2.1.json",
  "entries": {
    "conditions/prone": {
      "nomePt": "Caído",
      "descricaoPt": "…"
    },
    "spells/fireball": {
      "descricaoPt": "…",
      "campos": { "higher_level": "…" }
    },
    "monsters/goblin": {
      "campos": {
        "special_abilities[0].description": "…",
        "actions[0].description": "…"
      }
    }
  }
}
```

Regras do validador (falha de build, não de runtime):

1. Chaves permitidas na entrada: **só** `nomePt`, `descricaoPt`, `campos`. Qualquer outra (incluindo `index`, `level`, `damage`, `properties`, `armor_class`, `hit_points`, `challenge_rating`, `saving_throws`, `proficiencies`, `classes`, `school`, `cost`, `weight`, `range`, `components`, `casting_time`, `duration`, `mastery`, `url`) → **erro**.
2. `campos` aceita só caminhos de prosa: `higher_level`, `summary`, `notes`, `description`, e `^(special_abilities|actions|reactions|legendary_actions|traits|features)\[\d+\]\.description$` — **lista fechada por tipo**.
3. Todo id precisa existir no snapshot; `nomePt: null` (ou ausente) = «só o nome canônico EN».
4. Valores são strings (≤ limite por campo), sem HTML.

**Loader/merge (módulo novo `server/src/catalog-i18n.js`):**

- `loadCatalog()` continua lendo snapshot+manifesto como hoje; o overlay entra como camada opcional: `getCatalogEntry` devolve `{ ...registroDoSnapshot, i18n: { locale, nomePt, descricaoPt, campos } }` — o registro do snapshot não é mutado.
- **Busca indexa EN + PT:** o índice (`buildCatalogIndex`) ganha `namePtNorm`/`textPtNorm`; pontuação: nome EN direto 0–2 · nome PT 3–5 · texto EN 6 · texto PT 6–7 (acerto direto de nome EN sempre vence). A tabela `catalog-aliases.js` (fallback `PT_ALIASES`) continua como está — o overlay a **substitui naturalmente** onde houver texto PT, sem remover o fallback das categorias ainda não traduzidas.
- **API:** `GET /api/catalog/...` devolve os campos do snapshot + bloco `i18n`; filtros e contratos atuais intactos.

**UI (`app/web/src/screens/Biblioteca.jsx`):**

- `h1` = **nome canônico EN, sempre**; `nomePt` (quando houver) como subtítulo/etiqueta «PT-BR».
- Descrição PT-BR num cartão «Descrição (PT-BR)» com o original EN recolhível («Ver original em inglês»), **sempre presente**.
- Blocos estruturados (ações de monstro, `higher_level`): tradução ao lado/abaixo do bloco EN, marcada «apoio».
- Sem overlay para o registro → tela atual, sem estado vazio.
- Preferência local «exibir traduções» (padrão ligada quando o overlay existe), guardada no aparelho como o tema.
- Busca: placeholder «Nome (ex.: goblin, Fireball) ou termo em português (ex.: bola de fogo)».

---

## 5 · Glossário fixo e regra de não-traduzir

### 5.1 Glossário (arquivo versionado `pt-BR/glossario.json`, usado pelo lint e pelos tradutores)

| EN (SRD) | PT-BR (fixo) | Ocorrências no snapshot |
|---|---|---:|
| saving throw | teste de resistência | 522 + 388 |
| advantage | vantagem | 169 + 91 |
| disadvantage | desvantagem | 78 + 13 |
| spell slot | espaço de magia | 186 |
| armor class | Classe de Armadura (**CA**) | 30 |
| difficulty class / DC | Classe de Dificuldade (**CD**) / CD | 509 (`DC`) |
| hit points | pontos de vida (**PV**) | 283 |
| proficiency / proficiency bonus | proficiência / bônus de proficiência | 1.095 / 34 |
| action / bonus action / reaction | ação / ação bônus / reação | 2.378 / 129 / 51 |
| cantrip | truque | 60 + 36 |
| condition / condition immunity | condição / imunidade a condição | 1.272 |
| ability score (Strength, Dexterity…) | valor de atributo (Força, Destreza…) | — |
| skill (Stealth, Perception…) | perícia (Furtividade, Percepção…) | — |
| school of magic (Evocation…) | escola de magia (Evocação…) | — |
| damage type (slashing/piercing/bludgeoning…) | tipo de dano (cortante/perfurante/contundente…) | — |
| attunement | sintonia | — |
| ritual / concentration | ritual / concentração | — |
| creature type (aberration, beast, fiend…) | tipo de criatura (aberração, fera, corruptor…) | — |

Os termos em PT já usados na ficha e nas regras (`server/src/rulesets/dnd5e-2024/srd.js` — 15 condições com resumos em PT, CA/PV/Iniciativa/CD) são a referência de consistência: **o glossário do overlay parte deles**, não inventa sinônimos.

### 5.2 Regra de não-traduzir

1. **Nomes canônicos EN sempre visíveis:** o nome do registro no snapshot (`name`) é o título; `nomePt` é apoio. Magias conhecidas (`Fireball`, `Cure Wounds`, `Shield`, `Magic Missile`, `Fire Bolt`), criaturas icônicas (`Beholder`, `Mind Flayer`, `Tarrasque`, `Owlbear`) e itens mágicos consagrados (`Bag of Holding`) entram numa **lista `nomes-canonicos-EN.json`** — o lint falha se `nomePt` ou o texto PT contiver tradução não aprovada para um nome dessa lista. `nomePt` só é usado quando a mesa brasileira já fala assim (ex.: `Prone` → «Caído», `Battleaxe` → «Machado de batalha», `Goblin` → (sem `nomePt`, fica EN)).
2. **Campos mecânicos seguem em EN, sempre:** `index`, `url`, `level`, `school.index`, `classes[].index`, `casting_time`, `range`, `components`, `material`, `duration`, `damage.damage_dice`, `damage.damage_type.index`, `properties[].index`, `mastery`, `armor_class`, `hit_points`, `hit_dice`, `speed`, `abilities`, `saving_throws`, `proficiencies`, `challenge_rating`, `xp`, `rarity`, `attunement`, `cost`, `weight` — **o overlay não tem como tocá-los** (validador, §4).
3. **Dentro do texto PT:** nomes da lista canônica ficam em EN («Você conjura *Fireball*…»); **dados e números idênticos ao EN** (`2d6`, `1d8 + 2`, `8d6`, `DC 15` → «CD 15»); distâncias em **pés sem conversão** (`30 feet` → «30 pés») para não alterar mecânica; o termo EN original pode aparecer entre parênteses na primeira ocorrência em fase 1–2 (ajuda de leitura) e é opcional depois.
4. **Não traduzir o que é da mesa:** nenhum texto do usuário (fichas, NPCs, notas) é tocado.

---

## 6 · Processo (não é MT pura)

1. **Rascunho assistido por lote** (por categoria e por fase), com o glossário e a lista canônica no prompt; saída em JSON já no formato do overlay.
2. **Revisão editorial humana** — 100% na fase 1 e na amostra; nas demais, 100% dos registros passam por uma passada editorial (obrigatória) e 10% por segunda leitura; divergências viram entrada de glossário.
3. **Lint automático (`scripts/i18n-lint.mjs`, roda no CI):**
   - **Campos mecânicos:** nenhum id desconhecido; nenhuma chave mecânica no overlay; `getCatalogEntry` devolve campos mecânicos **deep-equal** ao snapshot (teste de igualdade).
   - **Invariantes de texto:** multiconjunto de expressões de dado (`\d+d\d+(kh|kl)?\d*`) e de números do EN ⊆ PT; nomes canônicos EN presentes no PT; termos do glossário proibidos em EN (`saving throw`, `spell slot`, `advantage`/`disadvantage` fora de nome canônico) ausentes do PT.
   - **Paridade PT:** todo id do overlay existe no snapshot; `nomePt`/`descricaoPt` não vazios nem com placeholders; `sha256` do snapshot inalterado (`20cab21f…`).
4. **Testes de runtime (Vitest, ao lado da suíte do servidor — 32 arquivos · 229 testes em 31/12/2026; eram 105/105 na data da proposta):** overlay presente → merge e busca PT funcionam; **overlay ausente/corrompido → catálogo sobe em EN, sem 503**; snapshot com hash errado continua a falhar (comportamento atual preservado); `/api/catalog` mantém os contratos.
5. **Amostra revisada pelo dono** ao fim de cada fase (5–10 registros representativos: 1 condição, 1 magia, 1 arma, 1 monstro) antes de seguir para a próxima.

---

## 7 · Legal (CC BY 4.0)

- **Crédito atual (mantido literalmente):** `SRD_ATTRIBUTION` em `server/src/catalog-license.js:1-2` — «This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.»
- **Links:** `https://creativecommons.org/licenses/by/4.0/` e `…/legalcode` já expostos por `/api/catalog/license` e pela página `/licenca` (`Publicas.jsx:340-379`).
- **Indicar que houve alteração (exigência da CC BY 4.0):**
  - `SRD_MODIFICATIONS` (`catalog-license.js:8-9`) hoje diz que «nenhum texto do SRD foi traduzido ou alterado» — **precisa mudar** quando a fase 1 entrar: ex. «As descrições foram parcialmente traduzidas para PT-BR a partir do inglês do SRD 5.2.1; os nomes canônicos e os campos mecânicos permanecem em inglês. O snapshot original é mantido intacto ao lado do overlay de tradução.»
  - A página `/licenca` **hoje não renderiza `modifications`** (mostra só atribuição + link + uma frase fixa em `Publicas.jsx:362` dizendo que o texto fica em inglês) → passa a exibir a seção «Alterações ao SRD» com `dados.modifications`, e a frase fixa é atualizada.
  - Termos §4 (`Legais.jsx:150`) ganha a menção de tradução parcial; nada de logos, brasões ou marcas da Wizards; a marca é citada só em texto nominativo de licença.
- **Fonte da tradução:** sempre o **inglês do SRD 5.2.1** — **não** copiar a tradução oficial da Wizards/D&D Beyond nem traduções de terceiros.
- **Conformidade a conferir no card de implementação:** crédito preservado, link da licença, indicação de alteração, sem marcas — checklist no QA.

---

## 8 · O que NÃO faremos

- **Nada de editar `srd-5.2.1.json` ou `manifest.json`** (hash do loader → `503`).
- **Nada de traduzir chaves/ids/slugs/campos mecânicos** (`index`, `url`, `damage`, `properties`, `armor_class`, `challenge_rating`…), nem criar ids PT.
- **Nada de tradução automática publicada sem revisão** — MT pura está fora; o texto entra só com revisão editorial + lint verde.
- **Nada de esconder o inglês** — nome canônico EN é sempre o título e o original fica acessível.
- **Nada de traduzir conteúdo do usuário** ou de gerar ficha/statblock diferente por causa do idioma.
- **Nada de substrato/mudança de contrato da API** (o bloco `i18n` é aditivo).
- **Nada de prometer 100% dos 1.326 registros de uma vez** — entrega por fases; o que falta fica explicitamente «só EN».

---

## 9 · Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Tradução altera regra (dado, CD, alcance) | Lint de invariantes (dados/números) + revisão + terminologia mecânica congelada |
| Glossário deriva entre fases | `glossario.json` único, versionado, usado pelo prompt e pelo lint; decisão nova = PR no glossário |
| Nome traduzido cria confusão na mesa | Lista canônica EN + `nomePt` sempre como apoio + título EN fixo |
| Overlay quebra o boot do catálogo | Arquivo separado, hash próprio, falha → só EN; teste explícito de overlay ausente/corrompido |
| Busca PT degrada a busca EN | Pontuação: acerto direto de nome EN vence; teste de regressão da suíte atual (32 arquivos · 229 testes em 31/12/2026) |
| CC BY 4.0: falta da indicação de alteração | Item de aceite do card: `SRD_MODIFICATIONS` + página `/licenca` atualizados, crédito preservado |
| Esforço subestimado nas categorias grandes | Fase 5 quebrada em 5a–5d; fases 2 e 4 medidas a partir das contagens reais do snapshot |
| Tradução oficial da Wizards usada como atalho | Regra de processo: traduzir do EN do SRD; proibido copiar tradução oficial |

---

## 10 · Estimativa e o que entregar na Fase 1

**Estimativa total:** 90–135 h de tradução/revisão (≈112 h no centro) + 2–3 dias de dev (infra) + ≈1–2 dias por fase para QA/amostra. Somando tudo: **≈9–12 dias de dev/QA + 5–8 semanas de trabalho editorial em dedicação parcial** (ou ≈3 semanas dedicadas).

**Fase 1 (fatia vertical — ativa o recurso ponta a ponta):**
1. `app/server/catalog/pt-BR/catalog.pt-BR.json` + `manifest.pt-BR.json` + `glossario.json` + `nomes-canonicos-EN.json`.
2. `server/src/catalog-i18n.js` (validação, merge, hash, degradação para EN) e ajuste de `catalog.js` (índice e busca EN+PT).
3. `Biblioteca.jsx`: título EN + `nomePt` de apoio, descrição PT-BR com original EN, preferência local e placeholder da busca.
4. Licença/créditos: `SRD_MODIFICATIONS` + seção «Alterações ao SRD» em `/licenca` + menção nos Termos.
5. **67 registros traduzidos e revisados:** 15 condições, 18 perícias, 8 weapon masteries, 17 feats, 9 species (≈2,9 mil palavras · 2–4 h).
6. Lint + testes (Vitest) no CI; amostra de 5–10 registros para o dono aprovar antes da fase 2.

**Decisão pedida ao dono (histórico — aprovada em 31/12/2026; fases 1 e 2 já entregues):**
- [ ] Aprovar o princípio (overlay separado, EN canônico sempre visível, mecânica em EN)?
- [ ] Aprovar a ordem das fases e liberar a **Fase 1**?
- [ ] Confirmar o glossário e a lista canônica EN (pode crescer depois, sem retrabalho)?
- [ ] Confirmar que a fase 2 (magias nv 0–3) e as seguintes só entram após a amostra da fase 1?

---

## SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json`
 -> snapshot SRD 5.2.1 (1.326 registros, 14 categorias) — contagens e volumes de prosa desta proposta; **não editar**.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\manifest.json`
 -> hashes/contagens do snapshot (`snapshot.sha256 = 20cab21f…`, `counts` 14 chaves).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js`
 -> validação do manifesto/snapshot (linhas 70-119), índice e busca (143-250); ponto de entrada do merge do overlay.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-license.js`
 -> `SRD_ATTRIBUTION`, `SRD_LICENSE_URL`, `SRD_LICENSE_LEGAL_URL`, `SRD_MODIFICATIONS` (texto a atualizar na fase 1).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-aliases.js`
 -> tabela `PT_ALIASES` (fallback pt-BR→EN da busca) — convive com o overlay.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx`
 -> tela do catálogo (título `entry.name` na linha 267, lista e busca na 155-208) — ponto da UI do overlay.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Publicas.jsx`
 -> página `/licenca` (linhas 340-379) — hoje não mostra `modifications`; frase fixa na linha 362.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Legais.jsx`
 -> Termos §4 «SRD 5.2.1 e marcas» (linha 150).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\11-vantagem-desvantagem.md`
 -> linha 31: medição Advantage 169× / Disadvantage 78× no catálogo (insumo do glossário/teste).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md`
 -> §«Propostas futuras» (linha 227; nova linha em 255).
