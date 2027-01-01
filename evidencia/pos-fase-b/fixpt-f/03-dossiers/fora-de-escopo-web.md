# FIX-PT-F · Fora de escopo — código `app\web` (REV34-01 e REV34-07)

Este card tinha DESTINO só em `app\server\catalog\pt-BR\` + `evidencia\pos-fase-b\fixpt-f.md` e a regra «não toque em código». Os dois achados do PT-12 que são de `app\web\src\screens\Biblioteca.jsx` **não foram tocados** (git diff vazio em `app\web`). O overlay/lint/testes do servidor não dependem deles.

## REV34-01 · Atrito — «Ver original em inglês» não traz `special_abilities`
- `Biblioteca.jsx:76-101` (`textoSrd`): `:96` chama só `bloco('Traits', record.traits)`; `monsters` do SRD 5.2.1 não têm `traits` — têm `special_abilities` (194 campos em 136 monstros do recorte; `statblock-schema.js:264` já mapeia `record.special_abilities → traits` ao guardar).
- `:83` lê `record.abilities`, que não existe em `monsters` (os atributos são `strength…charisma`).
- Também ficam de fora do bloco EN: `senses`, `languages`, imunidades/resistências e a lista `spellcasting.spells`.
- Consequência: em `monsters/troll`, `unicorn`, `black-pudding` as habilidades especiais aparecem **só em PT** na ficha; com «Exibir traduções» desligado, sem idioma algum.
- Correção mínima sugerida pelo PT-12: acrescentar `bloco('Special Abilities', record.special_abilities)` antes de `Actions`, ler `record.strength ?? record.abilities?.str`…, opcionalmente `senses`/`languages`/`spellcasting.spells`. Teste web: `monsters/troll` contém «Regeneration» no `details` EN.

## REV34-07 · Polimento — rótulo PT «Ações especiais»
- `Biblioteca.jsx:171` (`ROTULO_BLOCO_PT.special_abilities = 'Ações especiais'`; renderizado por `blocosPt` `:194`).
- Correção mínima: `special_abilities: 'Habilidades especiais'` (ou «Traços»). 1 string; 0 referência a «Ações especiais» em `app\web\test`/`app\e2e`.

## Ação pedida ao orchestrator
Abrir card de UI (`app\web`) cobrindo **REV34-01 + REV34-07** (mesmo arquivo, mesmo bloco da ficha de monstro). O re-review `PT-12b` (`t_494f8a88`) verá esses 2 como **ABERTOS / fora de escopo** — os outros 6 estão fechados neste card.
