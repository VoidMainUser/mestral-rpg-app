# FIX-PT-D · Resumo (1 tela)

**2 polimentos do PT-6 fechados, só no glossário e numa frase de evidência** — overlay, manifest, snapshot, código e testes intocados.

**REV21-02 — contagem na prosa (5 termos da fase 2)**
- Recontados e corrigidos em `glossario.json`: `Emanation` `:226` 94→**83**, `Blindsight` `:231` 85→**5**, `Truesight` `:236` 32→**13**, `Darkvision` `:241` 257→**17**, `spellcasting ability` `:301` 137→**129**.
- Método agora declarado no glossário (`ocorrencias`, `:334-348`): **prosa** = valores string do snapshot (chaves não contam), exceto os campos `index`, `url`, `name` e `type`, sem caixa e com limite de palavra. Reproduz **36/36** dos termos da fase 2 (os 31 que já batiam + os 5 corrigidos); os 24 da fase 1 ficaram como estavam (números da proposta §5.1).

**REV21-03 — siglas de `find-steed`**
- Nova seção `siglas` (`:349-401`) com as 8 siglas do texto PT: `CA`/`CD`/`PV` (já em `termos[].abreviacao`) e `MOD`/`RES`/`XP`/`ND`/`BP` do bloco de estatísticas (`MOD` = modificador, `RES` ↔ EN `SAVE`, `BP` ↔ EN `PB`, `ND` ↔ EN `CR`, `XP` = `XP`).
- Texto do `higher_level` de `find-steed` **não** mudou (números/dados/negritos intactos; expandir «BP» viraria «Bônus de Proficiência igual ao seu Bônus de Proficiência»).
- Frase da evidência do PT-5 (`pt5-fase2.md:69`) corrigida: «CA/CD» → «siglas registradas em `glossario.json` → `siglas` (CA, CD, PV; MOD, RES, XP, ND, BP no bloco de `find-steed`)».

**Validação real (app/server, 2026-12-31)**
- `node scripts\catalog-ptbr.mjs --check` → `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto`
- `node scripts\i18n-lint.mjs` → `invariantes ok: 198/198 … 0 termo proibido`
- `cd app\server && npm test` → **32 arquivos · 235/235** (antes: 235/235)
- `glossario.json` diff: `73 insertions(+), 5 deletions(-)`; `termos` continua 60; overlay `fac5ae12…` e manifest `cbf4490c…` inalterados.

**Gaps / decisões**
- Método vale só para a fase 2; fase 1 (24 termos) mantém contagem bruta antiga — finding registrado, não corrigido.
- Nada em código (`app\server\src|test|scripts`, `app\web`, `app\e2e`); `revisao-fase2.md` do PT-6 não foi editada (diagnóstico datado).
