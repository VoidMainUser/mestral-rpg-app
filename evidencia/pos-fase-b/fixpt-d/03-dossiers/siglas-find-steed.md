# FIX-PT-D · Dossiê — siglas de `spells/find-steed` (REV21-03)

Texto PT (overlay, **intocado** — `app\server\catalog\pt-BR\catalog.pt-BR.json:570` → `entries["spells/find-steed"].campos.higher_level`):

```
| Atributo | Valor | MOD | RES |
|---|---|---|---|
| For | 18 | +4 | +4 |
...
ND Nenhum (XP 0; BP igual ao seu Bônus de Proficiência)
```

EN de origem (`app\server\catalog\srd-5.2.1.json` → `categories.spells[find-steed].higher_level`):

```
| Ability | Score | MOD | SAVE |
...
CR None (XP 0; PB equals your Proficiency Bonus)
```

Registro em `app\server\catalog\pt-BR\glossario.json` → `siglas` (`:349-401`; `nota` + `itens` 8):

| `sigla` | `en` | `pt` | `onde` | ocorrências no overlay PT |
|---|---|---|---|---:|
| `CA` | `AC` | Classe de Armadura | texto em geral (ficha e regras) | 8 |
| `CD` | `DC` | Classe de Dificuldade | texto em geral (ficha e regras) | 14 |
| `PV` | `HP` | pontos de vida | texto em geral (ficha e regras) | 1 |
| `MOD` | `MOD` | modificador | cabeçalho da tabela de atributos de `find-steed` | 1 |
| `RES` | `SAVE` | bônus de teste de resistência | cabeçalho da tabela de atributos de `find-steed` | 1 |
| `XP` | `XP` | pontos de experiência | linha do Nível de Desafio de `find-steed` | 1 |
| `ND` | `CR` | Nível de Desafio | linha do Nível de Desafio de `find-steed`; termo `Challenge Rating → Nível de Desafio` (`:289`); UI `Biblioteca.jsx:408` | 1 |
| `BP` | `PB` | Bônus de Proficiência | linha do Nível de Desafio de `find-steed` («BP igual ao seu Bônus de Proficiência») | 1 |

Decisão e alternativas descartadas:
- **Registrar no glossário** (escolhido) — cobre `RES`/`BP` (cunhagem PT), `MOD` (cabeçalho EN) e `XP`/`ND`; não mexe no texto do overlay.
- Expandir `BP` → «Bônus de Proficiência» no texto — **descartado**: a frase já traz «BP igual ao seu Bônus de Proficiência»; expandir vira «Bônus de Proficiência igual ao seu Bônus de Proficiência» (EN é template: «PB equals your Proficiency Bonus»).
- Trocar `MOD` no texto — **não feito**: `MOD` é o mesmo cabeçalho nos dois idiomas (modificador) e ficou registrado como sigla PT de `modificador` na `nota` da seção.

Conferência por script: as 8 siglas de `siglas.itens` aparecem no `higher_level` de `find-steed`; `MOD`, `RES`, `XP`, `ND` e `BP` ocorrem **1×** cada no overlay inteiro (todas nesse campo).
`CA`/`CD`/`PV` já existiam em `termos[].abreviacao` (`armor class`, `difficulty class`, `hit points`) — a seção `siglas` as repete para ser o registro único das siglas do texto PT.

Efeito na evidência do PT-5 (`evidencia\pos-fase-b\pt5-fase2.md:69`):
- Antes: «0 palavra inglesa remanescente no corpo PT (fora de nomes de magia em EN e abreviações CA/CD)».
- Depois: «… (fora de nomes de magia em EN e das siglas registradas em `glossario.json` → `siglas`: CA, CD e PV no texto geral e MOD, RES, XP, ND e BP no bloco de estatísticas de `spells/find-steed` — recorte corrigido no FIX-PT-D …)».

SOURCES (NAVEGAÇÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :570 campos.higher_level de spells/find-steed (intocado)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> categories.spells[find-steed].higher_level (EN de origem)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :349-401 siglas (nota + itens)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt5-fase2.md
 -> :69 frase corrigida
