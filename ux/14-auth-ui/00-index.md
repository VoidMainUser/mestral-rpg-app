# 14 · Auth UI — UI do login v2 sobre «Vela e tinta» — índice da pirâmide

- **Card:** U2 · UI do login v2 (**spec visual + telas de amostra 1:1 — nada implementado**) · **Data:** 2026-12-30
- **Cadeia:** U1 (`ux\13-auth-ux`, UX) → **U2 (este)** → U3 (wireframes/mockups/protótipo/DS + `ux\08`) → U4 (spec técnica) → [passos do dono] → U5–U9 (implementação).
- **Escopo:** superfícies públicas/de entrada do auth (fora do shell da campanha, sem barra de abas). O splash (C23) **permanece antes** do auth e não é redesenhado aqui; a arquitetura de 5 abas e as telas internas não mudam.
- **Fronteira:** só `ux\14-auth-ui\`. Não altera `ux\04…08`, `decisoes\`, `app\`, `docs\` nem código de produto. Não cria cards.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. O `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\14-auth-ui\
├── 00-index.md                              ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                  ← L1: veredito, decisões visuais, o que o U3 consome, aberturas
├── 02-analysis\                             ← L2: por dimensão
│   ├── 01-componentes-novos.md              ← C24…C32: anatomia, tokens, estados, aria, teclado
│   ├── 02-tokens-novos.md                   ← 10 tokens novos (escuro/claro) e por que não há outros
│   ├── 03-telas-estados-splash.md           ← mapa tela × estado × viewport, dobra, splash → auth
│   ├── 04-contraste-alvos.md                ← pares AA, alvos ≥44, varredura do DOM, rolagem por quadro
│   └── 05-handoff-u3.md                     ← notas de handoff: classes, quadros, decisões para o U3/U1
├── 03-dossiers\                             ← L3: evidência bruta
│   ├── medicoes-auth-ui.md                  ← saída das medições (pares, dobra, overflow, contagens)
│   └── prints\                              ← PNGs 1:1 dos quadros-chave + `medicoes.json` (dados brutos)
├── css\auth-ui.css                          ← fonte única: 100 tokens do DS + 10 novos + C1/C2/C17/C18/C23 + C24…C32
├── index.html                               ← catálogo: direção · componentes (palco de estados) · tokens · 84 quadros 1:1 · medidas · handoff
└── telas\                                   ← 10 amostras standalone (HTML/CSS isolado, offline, `?tema=claro`)
    ├── entrar.html · criar-conta.html · link-enviado-cadastro.html · esqueci-senha.html
    ├── link-enviado-redefinicao.html · confirmar-email.html · redefinir-senha.html
    └── primeiro-acesso.html · aceite-convite.html · trocar-senha.html
```

## Como abrir

```bash
python3 -m http.server 8114 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/14-auth-ui
# http://localhost:8114/            → catálogo (index.html)
# http://localhost:8114/telas/entrar.html?tema=claro   → amostra no tema claro
```

Ou abra `index.html` direto (`file:///…/ux/14-auth-ui/index.html`): não há módulo, fetch, CDN nem fonte externa. Tema claro em cada amostra: `?tema=claro` (ou o botão do cabeçalho). No catálogo: **Tema dos quadros: Escuro | Claro** no topo + alternador por quadro.

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\05-handoff-u3.md` §6.4 (achados) |
| U3 (artefatos + `ux\08`) | `02-analysis\05-handoff-u3.md` · `02-analysis\01-componentes-novos.md` | `03-telas-estados-splash.md` · `css\auth-ui.css` · `index.html` |
| U4 (spec técnica) | `02-analysis\01-componentes-novos.md` (aria/atributos) · `03-telas-estados-splash.md` | `04-contraste-alvos.md` · `ux\13-auth-ux` (rotas) |
| U7 (e2e) | `03-telas-estados-splash.md` (estados) · `04-contraste-alvos.md` | `ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md` |
| Quem audita | `03-dossiers\medicoes-auth-ui.md` | qualquer camada L2 → `prints\` |

## Proveniência e limites

- **Lido (somente leitura):** `ux\13-auth-ux\00-index.md` + `01-summary\resumo-ux.md` + `02-analysis\01…08`; `ux\05-design-system\README.md` e `index.html` (tokens, C1–C23, regras de consumo, contraste e alvos); `ux\12-splashscreen.md`; `ux\06-mockups\README.md` (estilo de entrega); `ux\14` nasce dos dois.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores.
- **Não alterado:** `ux\04…08`, `decisoes\`, `app\`, `docs\`. Nada de código de produto; nenhum arquivo fora de `ux\14-auth-ui\`.
- **Convenção de evidência:** `[V]` = medido/verificado neste pacote (navegador headless, número na L2/L3); `[D]` = decisão de design desta UI; `[NV]` = não verificado (leitor de tela real, Safari/iOS, TalkBack, Firefox, zoom 200%, alto contraste do Windows).
- **Tema:** escuro é o padrão (`:root`); claro = sobrescrita dos mesmos nomes de token em `html[data-tema="claro"]` (ADR-0009). No catálogo o claro é por quadro (`[data-tema="claro"]` no contêiner do quadro).
- **O que ainda não existe e o U4 entrega:** rotas de cadastro/verificação/recuperação/Google, envio de e-mail, bloqueio do roteador com `setupRequired=true` (U1 §6). A UI pressupõe tudo isso.

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\01-summary\resumo-ui.md` → L1: veredito e o que fazer
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\01-componentes-novos.md` → C24…C32
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\02-tokens-novos.md` → tokens novos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\03-telas-estados-splash.md` → telas, estados, splash
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\04-contraste-alvos.md` → AA, alvos, rolagem
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\05-handoff-u3.md` → handoff e achados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\03-dossiers\medicoes-auth-ui.md` → medições brutas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\index.html` → catálogo visual (abrir no navegador)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\css\auth-ui.css` → fonte única de CSS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\00-index.md` → UX do U1 (base)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` → tokens e C1–C23 (base)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md` → splash C23 (base)
