# Medições — E2 · UI da exclusão de conta (saída bruta comentada)

- **Data:** 2026-12-30 · **Ambiente:** Windows 11 · Node v22 · Playwright 1.66.1 (`app\e2e\node_modules`) · Chromium headless · catálogo por `file://`.
- **Script:** `03-dossiers\medir.mjs` · **JSON bruto:** `03-dossiers\prints\medicoes.json` · **PNGs 1:1:** `03-dossiers\prints\*.png` (19).
- **O que o script faz:** abre `index.html` (58 quadros), congela transições/animações, percorre cada `.fr` nos 2 temas (trocando `data-tema` em `.fr__tela`) e mede: contraste de cada nó de texto visível (cor computada × fundo efetivo por subida na árvore), retângulo de cada controle (`a, button, input, select`), `scrollWidth - clientWidth`, contagens de `role=alert` / `role=status|[aria-live]` / `aria-busy="true"`, topo do `h1`, da 1ª ação (fora do cabeçalho), do 1º `h2` de seção e do botão destrutivo; depois mede os 38 pares de token (fórmula WCAG 2.x) e roda as verificações de foco/validação nas amostras standalone.

## 1 · Totais (todos os quadros × 2 temas)

| | Escuro | Claro |
|---|---|---|
| Nós de texto medidos | 2 000 | 2 000 |
| Menor razão de texto | **5,93:1** (botão destrutivo, branco / `#b23a31`) | **5,11:1** (kicker «Sua conta», `#82540a` / `#ece3d0`) |
| Falhas de texto (< 4,5:1) | 0 | 0 |
| Isentos (desabilitado/`aria-disabled`/esqueleto) | 30 (mín. 4,07:1) | 30 (mín. 2,70:1 — artefato, ver `02-analysis\04` §1 nota ¹) |
| Controles | 441 | 441 |
| Menor lado de alvo | 44 px (`a.ms-auth-topo__marca` «Mestral» 98×44) | 44 px (idem) |
| Alvos < 44 | 0 | 0 |
| Ações `.ms-btn--48` com altura < 48 | 0 | 0 |
| Quadros com overflow horizontal | 0 | 0 |

**Pares de token (38):** menor texto **4,92:1** (`--cor-texto-sobre-destrutivo` / `--cor-destrutivo-hover`), menor UI **3,83:1** (`--cor-borda-campo` / `--cor-superficie-2`, escuro) e **4,65:1** (claro). Nenhum par reprovado; 4 isentos declarados (texto desabilitado, 2 divisores).


## 1b · Molduras de componente (`.cat-est`, §2 do catálogo)

```
{"total": 26, "textos": 188, "min": 5.11, "minOnde": "claro · ms-auth__kicker — «Mestral»",
 "falhas": [], "controles": 70, "minAlvo": 44, "falhasAlvo": []}
```

As 26 molduras (C33…C41, cada uma no seu tema) são varridas pelo mesmo algoritmo dos quadros. Achado desta rodada: `.cat-cartao p` do CSS do catálogo vazava para dentro de `.cat-est` e pintava o texto com as cores do catálogo no claro (1,04:1); corrigido escopando para `.cat-cartao > p` no `gerar_catalogo.py`.

## 2 · Dobra (360×800) e alturas

| Tela | h1 | 1ª ação / bloco | Veredito |
|---|---|---|---|
| SC-01 · padrão | 96 px | 248 px ([Trocar senha]) | < 400 ✓ |
| SC-02 · padrão | 96 px | 296 px (h2 «O que é apagado») | < 400 ✓ |
| SC-03 · e-mail | 96 px | 382 px ([Entrar]) | < 400 ✓ |
| SC-02 · botão destrutivo | — | **2 447 px** | fora da dobra ✓ |

**1280×720:** SC-01 = 720 · SC-03 = 720 · deltas = 720 (cabem) · SC-02 = 2 150 (rola, por desenho).
**360×800:** SC-01 = 800 · SC-03 = 800 · SC-02 = 2 515 · 15 dos 29 quadros rolam dentro da moldura (SC-02 + estados com alerta).

## 3 · Foco e validação (amostras standalone)

Saída literal do script:

```
telas/conta-excluir.html: activeElement=h1 · h1 top=96px · autofocus=0 · type=password · autocomplete=current-password · autocapitalize=characters · falta role=status · role=alert=0 · role=dialog=0 · overflow=0px · «excluir»(minúsculo)+senha+select → falta="" disabled=false · «EXCLUIRX» → disabled=true · «excluir » → disabled=false · diálogo: aberto=true :modal=true foco inicial=«Cancelar» · Esc fechou=true foco voltou=abrir · senha+EXCLUIR → botão disabled=false
```

Ordem de foco (DOM) em `telas/conta-excluir.html`: `h1` → `ms-conta__voltar` → `sel-m1` → `Exportar` → `Política de Privacidade` → `f-senha` → `ms-campo-senha__alternar` → `f-excluir` → `Cancelar` → `Excluir minha conta`.

## 4 · Quadro a quadro (tema escuro; o claro repete contraste/alvos/overflow)

| Quadro | altura (px) | rola? | overflow | role=alert | role=status | aria-busy | menor texto (escuro) |
|---|---:|---|---:|---:|---:|---:|---:|
| `fr-sc-01-padrao-360` | 800 | não | 0 | 0 | 0 | 0 | 5,93 |
| `fr-sc-01-so-google-360` | 800 | não | 0 | 0 | 0 | 0 | 5,93 |
| `fr-sc-01-ambos-360` | 800 | não | 0 | 0 | 0 | 0 | 5,93 |
| `fr-sc-01-carregando-360` | 800 | não | 0 | 0 | 1 | 1 | 10,1 |
| `fr-sc-01-erro-360` | 800 | não | 0 | 1 | 0 | 0 | 8,45 |
| `fr-sc-01-offline-360` | 800 | não | 0 | 1 | 0 | 0 | 10,1 |
| `fr-sc-01-padrao-1280` | 720 | não | 0 | 0 | 0 | 0 | 5,93 |
| `fr-sc-01-so-google-1280` | 720 | não | 0 | 0 | 0 | 0 | 5,93 |
| `fr-sc-01-ambos-1280` | 720 | não | 0 | 0 | 0 | 0 | 5,93 |
| `fr-sc-01-carregando-1280` | 720 | não | 0 | 0 | 1 | 1 | 9,32 |
| `fr-sc-01-erro-1280` | 720 | não | 0 | 1 | 0 | 0 | 8,45 |
| `fr-sc-01-offline-1280` | 720 | não | 0 | 1 | 0 | 0 | 9,32 |
| `fr-sc-02-carregando-360` | 800 | não | 0 | 0 | 1 | 1 | 9,6 |
| `fr-sc-02-padrao-360` | 2515 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-padrao-360-conf` | 2515 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-pronto-360-conf` | 2497 | sim | 0 | 0 | 1 | 0 | 5,93 |
| `fr-sc-02-senha-errada-360-conf` | 2547 | sim | 0 | 0 | 1 | 0 | 5,93 |
| `fr-sc-02-so-google-360-conf` | 2534 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-409-360-conf` | 2691 | sim | 0 | 1 | 1 | 0 | 6,53 |
| `fr-sc-02-429-360-conf` | 2580 | sim | 0 | 1 | 1 | 0 | 6,53 |
| `fr-sc-02-5xx-360-conf` | 2597 | sim | 0 | 1 | 1 | 0 | 6,53 |
| `fr-sc-02-offline-360-conf` | 2579 | sim | 0 | 1 | 1 | 0 | 6,53 |
| `fr-sc-02-enviando-360-conf` | 2497 | sim | 0 | 0 | 1 | 2 | 6,53 |
| `fr-sc-02-so-jogador-360` | 2088 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-mestre-unico-360` | 1975 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-sem-mesas-360` | 1721 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-ultima-conta-360` | 2643 | sim | 0 | 0 | 2 | 0 | 6,53 |
| `fr-sc-02-erro-carga-360` | 800 | não | 0 | 1 | 0 | 0 | 8,45 |
| `fr-sc-02-offline-carga-360` | 800 | não | 0 | 1 | 0 | 0 | 9,6 |
| `fr-sc-02-dados-longos-360` | 2669 | sim | 0 | 0 | 1 | 0 | 6,53 |
| `fr-sc-02-carregando-1280` | 720 | não | 0 | 0 | 1 | 1 | 8,85 |
| `fr-sc-02-padrao-1280` | 2150 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-02-padrao-1280-conf` | 2150 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-02-pronto-1280-conf` | 2132 | sim | 0 | 0 | 1 | 0 | 5,93 |
| `fr-sc-02-senha-errada-1280-conf` | 2182 | sim | 0 | 0 | 1 | 0 | 5,93 |
| `fr-sc-02-so-google-1280-conf` | 2150 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-02-409-1280-conf` | 2288 | sim | 0 | 1 | 1 | 0 | 6,02 |
| `fr-sc-02-429-1280-conf` | 2193 | sim | 0 | 1 | 1 | 0 | 6,02 |
| `fr-sc-02-5xx-1280-conf` | 2212 | sim | 0 | 1 | 1 | 0 | 6,02 |
| `fr-sc-02-offline-1280-conf` | 2192 | sim | 0 | 1 | 1 | 0 | 6,02 |
| `fr-sc-02-enviando-1280-conf` | 2132 | sim | 0 | 0 | 1 | 2 | 6,02 |
| `fr-sc-02-so-jogador-1280` | 1782 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-02-mestre-unico-1280` | 1729 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-02-sem-mesas-1280` | 1531 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-02-ultima-conta-1280` | 2233 | sim | 0 | 0 | 2 | 0 | 6,02 |
| `fr-sc-02-erro-carga-1280` | 720 | não | 0 | 1 | 0 | 0 | 8,45 |
| `fr-sc-02-offline-carga-1280` | 720 | não | 0 | 1 | 0 | 0 | 8,85 |
| `fr-sc-02-dados-longos-1280` | 2156 | sim | 0 | 0 | 1 | 0 | 6,02 |
| `fr-sc-03-email-360` | 800 | não | 0 | 0 | 1 | 0 | 9,6 |
| `fr-sc-03-sem-email-360` | 800 | não | 0 | 0 | 0 | 0 | 9,6 |
| `fr-sc-03-onlyuser-email-360` | 800 | não | 0 | 0 | 2 | 0 | 9,6 |
| `fr-sc-03-email-1280` | 720 | não | 0 | 0 | 1 | 0 | 8,85 |
| `fr-sc-03-sem-email-1280` | 720 | não | 0 | 0 | 0 | 0 | 8,85 |
| `fr-sc-03-onlyuser-email-1280` | 720 | não | 0 | 0 | 2 | 0 | 8,85 |
| `fr-d-campanhas-padrao-360` | 800 | não | 0 | 0 | 0 | 0 | 6,02 |
| `fr-d-ajuda-padrao-360` | 800 | não | 0 | 0 | 0 | 0 | 6,53 |
| `fr-d-campanhas-padrao-1280` | 720 | não | 0 | 0 | 0 | 0 | 6,02 |
| `fr-d-ajuda-padrao-1280` | 720 | não | 0 | 0 | 0 | 0 | 6,02 |

## 5 · Prints 1:1 (`03-dossiers\prints\`)

`sc-01-padrao-360--escuro.png` · `sc-01-padrao-360--claro.png` · `sc-01-padrao-1280--escuro.png` · `sc-01-erro-carga-360--escuro.png` · `sc-02-topo-360--escuro.png` · `sc-02-topo-360--claro.png` · `sc-02-falta-360--escuro.png` · `sc-02-pronto-360--escuro.png` · `sc-02-senha-errada-360--escuro.png` · `sc-02-409-360--escuro.png` · `sc-02-enviando-360--escuro.png` · `sc-02-topo-1280--escuro.png` · `sc-02-falta-1280--escuro.png` · `sc-02-409-1280--claro.png` · `sc-03-email-360--escuro.png` · `sc-03-email-360--claro.png` · `sc-03-sem-email-1280--escuro.png` · `delta-campanhas-360--escuro.png` · `delta-ajuda-360--claro.png`.

(Os prints são da `.fr__moldura` — o quadro de 360×800/1280×720 sem a legenda; o catálogo limita a largura a 1240 px, então o script solta a largura só durante a captura.)

## 6 · Reprodução

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven
python3 ux/16-auth-account-delete-ui/03-dossiers/gerar_catalogo.py
node    ux/16-auth-account-delete-ui/03-dossiers/medir.mjs
python3 ux/16-auth-account-delete-ui/03-dossiers/gerar_catalogo.py   # injeta as tabelas no catálogo
```

## 7 · Limites

Não verificado: leitor de tela real, árvore de acessibilidade via CDP, Safari/iOS, Firefox, zoom 200%, alto contraste do Windows, rede real (`409/429/5xx`/offline são estados desenhados, sem backend), entregabilidade do e-mail.
