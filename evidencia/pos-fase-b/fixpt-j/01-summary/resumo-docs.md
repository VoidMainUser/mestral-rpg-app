# FIX-PT-J · Resumo (1 tela)

**O que mudou:** 35 trocas de string em 12 campos `descricaoPt` do overlay (`magic-items/*` M–Z) + `glossario.json` (`regras.fase7b` (23), termo novo `Neutral evil` → 191 termos, `nota` de `bead`, `aplicaSe`/`card`) + manifest regenerado (LF) + 2 pontos da evidência do PT-19 (`pt19-fase7b.md:41`, `:50`; `amostras-e-anomalias.md:165`).

| REV41 | O que era | Correção |
|---|---|---|
| 01 (P) | `mysterious-deck` «Neutro e Mau» × «Caótico e Maligno» | «Neutro e Maligno» — 1 string (`:6154`) + termo `Neutral evil` (`:1084-1088`, snapshot 31) + `regras.fase7b` (23) |
| 02 (P) | `vorpal-sword` «resistência Lendária» | «Resistência Lendária» — 1 string (`:6618`) |
| 03 (P) | `mace-of-disruption` «Leve.» para a propriedade `Light.` | «Luz.» — 1 string (`:6106`); «Leve» é a propriedade de arma |
| 04 (P) | 2 poções «minúscula conta» para `tiny bead` | «minúscula gota» — 2 strings (`:6238`, `:6246`) + exceção anotada na `nota` de `bead` (`:1027`) |
| 05 (P) | tabela `Tipo de dano` minúscula (A–L) × Maiúscula (M–Z) — 20 células | minúscula nas 30: `potion-of-resistance` (`:6286`) e `ring-of-resistance` (`:6350`), 10 células cada |
| 06 (P) | `portable-hole` × `well-of-many-worlds`, EN idêntico, PT divergente + evidência «alinhados» | frase única nos 2 (`:6222`, `:6706`) = a declarada na evidência; `pt19-fase7b.md:41` anotada (efetivado no FIX-PT-J) |
| 07 (P) | 8 títulos `**_…._**` em Title Case (3 itens) | caixa de frase — 8 strings (`:6302` 3, `:6314` 3, `:6354` 2); `Bordão` e `Fogo Feérico` (`nomePt`) mantêm maiúscula |
| 08 (P) | evidência: `Shield` 29 EN → «1 PT» | real 0 PT / 29 «Escudo» (escudo físico; a magia *Shield* não ocorre) — `pt19-fase7b.md:50`, `amostras-e-anomalias.md:165` |

**Drift/decisão:** caixa da tabela = minúscula (recomendação do PT-20; 30 células); «gota» adotado (opção recomendada); redação do tecido = a que a evidência já declarava; parênteses do `quarterstaff-of-the-acrobat` também em caixa de frase.

**Verificação:** `catalog-ptbr --write` (manifest `f414151e…`, `sha256 0cf62e6a…`, 912458 B) · `--check` 1206/1206 exit 0 · `i18n-lint` 1206/1206 exit 0 · `npm test` **35/35 arquivos · 325/325** · auditoria própria 154 M–Z: paridade EN×PT 0 issue; 553 grupos EN-idêntico, 0 divergência; 1.194/1.206 entradas `deep-equal` ao HEAD; snapshot `20cab21f…` intocado; LF; sem push.

**Aberto (fora do DESTINO):** REV40-02 (lint não lê `desc` array em `magic-items` — card de lint em `scripts\`); docs de estado (`README.md:3`, `:261`, `proposta.md:3`) com drift de contagens; `Exaustão` em monstros das fases 4/5c (Observação 4 do PT-20).

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\00-index.md
 -> índice da pirâmide
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\02-analysis\mapa-codigo-doc.md
 -> evidência dupla (arquivo:linha × EN do snapshot)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\03-dossiers\validacao.md
 -> saídas reais
```
