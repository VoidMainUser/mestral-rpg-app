# Validação — FIX-PT-J (polimentos do PT-20, fase 7b `magic-items` M–Z)

Execução real em 2027-01-01, de `app\server` (Windows, git-bash), HEAD `b7baa4e` + working tree.

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (1206 entradas, sha256 0cf62e6a3dde…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** (9,46 s) — igual ao baseline do PT-19; 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `0cf62e6a3ddebdae8f79ee23e080b32988c374df4ae173362f2bb5ffa6349c5d` (912.458 B) · glossário `8384014bc94b77b1f4b8fe0f7666dc814b118b4f67688de43b2e97f3c43d4966` (90.129 B) · manifesto `f414151ed3e08b48bf2012a588efc7ca60024f4728cb131046b1a6c074d07fb2` (328 B) · canônicos `da887e48…` (766 B) · snapshot `20cab21f…` (1.966.533 B) |
| tamanhos/linhas | overlay 912.458 B · 6.721 linhas · 1206 entradas (HEAD `b7baa4e`: 912.458 B / 6.721 / 1206, sha `7f91e2cd…`) · glossário 90.129 B · 1.284 linhas · 191 termos (HEAD: 87.262 B / 1.278 / 190, sha `2eaa9c14…`) · manifesto 328 B (HEAD `efe12e02…`) · 0 `\r`; os 3 terminam em LF |
| `git diff --numstat` | `catalog.pt-BR.json` **12/12** · `glossario.json` **10/4** · `manifest.pt-BR.json` **1/1** · `pt19-fase7b.md` 2/2 · `amostras-e-anomalias.md` 1/1 (+ `fixpt-j.md` e `fixpt-j\**`) |
| round-trip JSON | `raw == json.dumps(json.loads(raw), ensure_ascii=False, indent=2) + "\n"` → `True` (overlay e glossário) |

## Auditoria própria (script Python, 154 itens M–Z)

```
== Estrutura ==
overlay entradas 1206 | magic-items 277 | recorte M-Z 154
ordem igual a HEAD: True | deep-equal: 1194 de 1206
alteradas 12 ['magic-items/mace-of-disruption', 'magic-items/mysterious-deck', 'magic-items/portable-hole',
              'magic-items/potion-of-diminution', 'magic-items/potion-of-growth', 'magic-items/potion-of-resistance',
              'magic-items/quarterstaff-of-the-acrobat', 'magic-items/ring-of-elemental-command',
              'magic-items/ring-of-resistance', 'magic-items/ring-of-shooting-stars', 'magic-items/vorpal-sword',
              'magic-items/well-of-many-worlds']

== Paridade EN x PT (154) ==
issues: []
chars EN 100354 PT 108546 ratio 1.0816 (HEAD PT 108545 )
grupos linha EN-idêntica: 553 divergentes: 0

== REV41 asserts ==
01 Neu Maligno: True | Mau: False
02 capital: True | minusc: False
03 Luz: True | Leve: False
04 gota: 1 1 | conta: 0        # potion-of-diminution / potion-of-growth
05 maiúsculas restantes (pot+ring): []
   potion: ['| 1 | ácido |', '| 2 | frio |', '| 3 | fogo |', '| 4 | força |', '| 5 | relâmpago |', '| 6 | necrótico |',
            '| 7 | veneno |', '| 8 | psíquico |', '| 9 | radiante |', '| 10 | trovão |']
   ring  : ['| 1 | ácido | Pérola |', '| 2 | frio | Turmalina |', '| 3 | fogo | Granada |'] … ['| 10 | trovão | Espinélio |']
   armor A-L :5679 ['| 10 | trovão |']        # já minúscula (referência)
06 iguais: True | Este tecido preto fino, macio como seda, está dobrado nas dimensões de um lenço. Ele se desdobra em uma folha circular de 6 pés de diâmetro.
07 titulos: ['**_Assistência acrobática (somente formas de Bordão e de vara de 10 pés)._**',
             '**_Deflexão de ataque (somente forma de Bordão)._**', '**_Arma à distância (somente forma de Bordão)._**',
             '**_Perdição elemental._**', '**_Compulsão elemental._**', '**_Foco elemental._**', '**_Conjuração._**',
             '**_Fogo Feérico._**', '**_Esferas de relâmpago._**', '**_Estrelas cadentes._**']
08 Shield EN 29 | Shield PT 0 | Escudo PT 29
      shield 4 · shield-1 3 · shield-2 3 · shield-3 3 · sentinel-shield 3 · shield-of-missile-attraction 4 ·
      shield-of-the-cavalier 7 · spellguard-shield 2

== Glossario ==
termos 191 | ultimo Neutral evil | ocorrSnapshot 31
Neutral evil prosa: 31 | no recorte: 1
regras.fase7b (23): True | bead nota REV41-04: True
aplicaSe +1 termo: True | card: …termo Neutral evil; `regras.fase7b` (23))

== Hashes ==
catalog.pt-BR.json 912458 B 0cf62e6a3ddebdae8f79ee23e080b32988c374df4ae173362f2bb5ffa6349c5d | CR 0 | LF final True
glossario.json 90129 B 8384014bc94b77b1f4b8fe0f7666dc814b118b4f67688de43b2e97f3c43d4966 | CR 0 | LF final True
manifest.pt-BR.json 328 B f414151ed3e08b48bf2012a588efc7ca60024f4728cb131046b1a6c074d07fb2 | CR 0 | LF final True
nomes-canonicos-EN.json 766 B da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45 | CR 0 | LF final True
srd-5.2.1.json 1966533 B 20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b

== Round-trip ==
catalog.pt-BR.json True
glossario.json True
```

## Contagens do recorte (pós-fix)

```
Shield: EN 29 · PT 'Shield' 0 · PT 'Escudo' 29
Neutral evil: snapshot (prosa) 31 · recorte 1 (mysterious-deck)
bead: EN 19 · tiny bead 2 (potion-of-diminution, potion-of-growth) → 'minúscula gota' 2
gota (PT, \b) 2 · 'minúscula conta' 0
PT chars 108.545 (HEAD) → 108.546 · EN 100.354 · razão 1,0816
```

## Saída do `npm test` (final)

```
RUN  v5.1.2 C:/Users/jonna/Documents/mestral-rpg-ui-driven/app/server

 Test Files  35 passed (35)
      Tests  325 passed (325)
   Start at  21:35:31
   Duration  9.46s
```

## Worktree

```
$ git status --short
 M app/server/catalog/pt-BR/catalog.pt-BR.json
 M app/server/catalog/pt-BR/glossario.json
 M app/server/catalog/pt-BR/manifest.pt-BR.json
 M evidencia/pos-fase-b/pt19-fase7b.md
 M evidencia/pos-fase-b/pt19-fase7b/03-dossiers/amostras-e-anomalias.md
(+ evidencia/pos-fase-b/fixpt-j.md e evidencia/pos-fase-b/fixpt-j/**, novos, antes do commit)
```

## Scripts

- `fixptj_verify.py` (scratch do perfil, não versionado): as mesmas conferências reproduzidas acima; nenhum arquivo temporário ficou no repositório.

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j.md
 -> evidência completa (placar REV41, antes → depois, glossário, decisões)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-j\02-analysis\mapa-codigo-doc.md
 -> evidência dupla (arquivo:linha × EN do snapshot)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> sha256 0cf62e6a…, bytes 912458, entries 1206, snapshot 20cab21f…
```
