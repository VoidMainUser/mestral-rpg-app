# Mapa código ↔ doc — PT-3 condições

## 1 · Fontes (evidência dupla)

| Fato | Doc / proposta | Código / dado real |
|---|---|---|
| Overlay separado, snapshot intocado | `proposta.md:70-74` (arquivo em `pt-BR/`, id `<type>/<index>`) | `app\server\catalog\pt-BR\catalog.pt-BR.json` (15 entradas) + `manifest.pt-BR.json`; snapshot sha256 `20cab21f…` (1.966.533 bytes, conferido) |
| Schema da entrada | `proposta.md:76-99` | `catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS = nomePt/descricaoPt/campos`); `catalog-i18n.js:145-180` valida chaves/valores; condições usam só `nomePt`+`descricaoPt` (sem `campos`, `description` já coberta) |
| Glossário fixo | `proposta.md:127-148` (§5.1) | `glossario.json:15-39` (termos) + `:40` (`termosProibidosNoPt`); rótulos PT de referência em `srd.js:35-111` (`CONDITIONS`) |
| Não-traduzir / canônicos EN | `proposta.md:152-157` (§5.2) | `nomes-canonicos-EN.json:7-18` (10 nomes: Fireball…Bag of Holding — **nenhum** ocorre nas condições); `nomePtAprovado:{}` (`:19`) |
| Nomes PT já usados na ficha | `proposta.md:150` | `srd.js:37-110` — 15 `label`s idênticos aos `nomePt` aplicados (Cego, Enfeitiçado, Surdo, Exausto→**Exaustão**, Amedrontado, Agarrado, Incapacitado, Invisível, Paralisado, Petrificado, Envenenado, Caído, Impedido, Atordoado, Inconsciente); aliases de busca `catalog-aliases.js:70-86` batem com os mesmos termos |
| Validador / script do PT-1 | handoff PT-1 §5 | `src\catalog-i18n.js` + `scripts\catalog-ptbr.mjs` (`--write`/`--check`) — executados, saída no dossiê |

> Nota de consistência: `srd.js:53` rotula a condição `exhaustion` como **Exaustão** (substantivo), enquanto os demais rótulos são adjetivos masculinos. Mantive `Exaustão` como `nomePt` (é o termo já usado na ficha e nas buscas `catalog-aliases.js:81-82`) e registrei como decisão §4 — não inventei `Exausto`.

## 2 · IDs traduzidos (15/15)

Snapshot `categories.conditions` (15 registros, campos `index/name/description/url`):

`blinded, charmed, deafened, exhaustion, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious`

Overlay: `conditions/<index>` com `nomePt` + `descricaoPt` em cada um. Nenhum id faltando/sobrando (conferido por script: conjuntos iguais). Nenhum campo mecânico no overlay (o validador recusa `index/url/...` por construção — `catalog-i18n.js:147-149`); `url`, `index` e `name` seguem só no snapshot EN.

Volumes: EN 6.102 chars → PT 6.763 chars (prosa das 15 condições).

## 3 · Anomalias do EN preservadas (não «corrigidas»)

1. **`petrified` — blocos repetidos.** O EN repete `Saving Throws Affected / Resist Damage / Poison Immunity` duas vezes (linhas 8–10 do `description`). A tradução **repete igual** (mesma ordem, mesmos títulos) para não alterar a regra por conta própria. Se for erro do snapshot, a correção é upstream (Wizards/SRD), não no overlay.
2. **`unconscious` — `**` sem fechar.** Linha 2 do EN: `**When this condition ends, you remain Prone.` (abre negrito, nunca fecha). Traduzi como `**Ao fim desta condição, você permanece Caído.` mantendo o mesmo defeito de marcação — a UI que renderiza vai tratar como o EN trata. Registrar para o PT-4 decidir se vale normalizar depois.

## 4 · Decisões de termo (tabela)

Glossário aplicado = `glossario.json` (proposta §5.1) **sem adicionar sinônimos**. Abaixo, só os termos que **ocorrem nas condições** e como foram resolvidos; o resto do glossário (spell slot, cantrip, CA/PV/CD…) não ocorre neste recorte.

| EN (condições) | PT aplicado | Ocorrências EN→PT | Base |
|---|---|---|---|
| condition | condição | 25 → 24¹ | `glossario.json:29`; `srd.js` usa «condição» nos resumos |
| advantage / disadvantage | vantagem / desvantagem | 11+1² / 10 → 21 / 10 (com «vantagem social») | `glossario.json:17-18`; proibidos no PT (`:40`) — 0 vazamentos conferidos |
| saving throw (s) | teste(s) de resistência | 12 → 12 | `glossario.json:16` (singular); plural natural «testes» |
| ability check | teste de habilidade | 5 → 5 («testes de habilidade») | `srd.js:39,49` («testes de habilidade») |
| attack roll | jogada de ataque | 14 → 14 | `srd.js:59,89,99` («testes de ataque» nos resumos curtos; «jogada» = roll de ataque, mesa PT) |
| Speed | deslocamento | 14 → 14 | `srd.js:54,64,99` («deslocamento», «-5 pés de deslocamento») |
| Initiative | iniciativa | 2 → 2 | `srd.js`/`Ficha.jsx` («Iniciativa»); minúscula no corpo da frase |
| Concentration | concentração | 2 → 2 | `srd.js:69`; `glossario.json:37` |
| Long Rest | descanso longo | 1 → 1 | `Ficha.jsx:470,532` («descanso longo») |
| D20 Test | teste de d20 | 2 → 2 | `srd.js:54` («testes d20») |
| Critical Hit | acerto crítico | 4 → 4 («acertos críticos automáticos») | `Ficha.jsx:432,452` («crítico», «Dano crítico») |
| Resistance (to all damage) | resistência a todo o dano | 2 → 2 | `srd.js:84` («resistência a dano») — corpo completo do EN |
| Immunity to the Poisoned condition | imunidade à condição Envenenado | 2 → 2 | `glossario.json:30` («imunidade a condição») + crase |
| Bonus Action / Reaction / action | ação bônus / reação / ação | 1/1/1 → 1/1/1 | `glossario.json:25-27` |
| line of sight | alcance visual | 1 → 1 | PT de mesa («ao seu alcance visual»); sem termo no glossário — ver dúvidas |
| feet / foot | pés / pé (sem conversão) | 4 → 4 | `glossario.json:10` («30 pés», sem converter) |
| Tiny / sizes | Minúsculo / categorias de tamanho | 1 → 1 | «pelo menos duas categorias menor» = two or more sizes smaller |
| Exhaustion (nomePt) | Exaustão | — | `srd.js:53` label existente (substantivo); demais 14 labels adjetivos |

¹ Contagem de «condição» no EN inclui títulos de bloco; o PT usa «condições» no plural onde o EN usa plural — semântica idêntica.
² `advantage` minúsculo em `invisible` («have Advantage») + título «Social Advantage» do `charmed` — ambos viraram «vantagem».

**O que ficou em EN (e por quê):**
- **Nome canônico EN sempre visível** fora do overlay: `name`/`index`/`url` do snapshot intactos (proposta §1, §5.2.1). O `nomePt` é apoio, nunca substitui o título.
- **Nomes das condições dentro do texto:** traduzidos para o `nomePt` correspondente (ex.: «condição Caído», «condição Incapacitado») — **não** mantidos em EN, porque (a) todos têm rótulo PT oficial na ficha (`srd.js`) e (b) nenhum está em `nomes-canonicos-EN.json`. Se o dono preferir EN entre parênteses na 1ª ocorrência (proposta §5.2.3, opcional em fase 1), é ajuste de estilo posterior — registrei como dúvida, não apliquei.
- **Dados/números:** idênticos (`1, 6, 20, 2, 5, 0, 5 pés…` — multiconjuntos conferidos por script, dossiê §2). Siglas CA/CD/PV não ocorrem nas condições.

## 5 · Convenções aplicadas

- Preservados: quebras de linha, títulos em negrito `**… .**` na mesma posição e ordem, pontuação, valores numéricos e estrutura do EN (inclusive as 2 anomalias §3).
- Sem HTML (validador `catalog-i18n.js:65`); `nomePt` ≤120 chars, `descricaoPt` ≤20.000 — textos bem abaixo.
- Referências cruzadas entre condições (`Incapacitado`, `Caído`, `Envenenado`) usam o `nomePt` PT, para a mesa ler sem trocar de idioma no meio da frase.
- Ortografia: «você» (tratamento já usado na ficha/UI), concordância conferida na revisão (§6 do resumo).

SOURCES (LAYER 3 NAVIGATION)
`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt3-condicoes\03-dossiers\invariantes.md`
 -> Tabela EN×PT por condição (números/negritos), amostras antes/depois e comandos com saída real.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt3-condicoes\03-dossiers\validacao.md`
 -> Execução do validador e da suíte; os 2 testes da fase 0 que precisam de atualização (fora do lane).
