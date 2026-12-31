# 20 · Landing `/` — UI («Vela e tinta») — índice da pirâmide

- **Card:** H2 · UI da landing `/` (herói, 4 blocos, CTAs, rodapé, estados) · **Data:** 2026-12-30 · **FIX4** (ajustes da revisão R3, `REV4-01…09`; mapa em `evidencia\pos-fase-b\fix4-r3.md`)
- **Cadeia:** H1 (`ux\19-landing`) → **H2 (este)** → H3 (artefatos + `ux\08`) → U4 (spec técnica) → U5/U6 (implementação/e2e).
- **Escopo:** o **desenho visual** da landing pública em `/` sobre «Vela e tinta»: herói (símbolo `#i-dado` 40 + `h1` «Mestral RPG» + 1 frase literal pós-FIX2 + **[Criar conta]** primário + **[Entrar]** secundário + linha do convite), **sem seção de prova** (LA-10: sem captura real não existe «A mesa por dentro» — REV4-03), 4 blocos «O que tem na mesa», fecho «Comece a sua mesa», rodapé legal+crédito; 5 estados (LN-01…LN-05: padrão, boot, offline, erro de boot, foco visível); 360×800 e 1280×720; tema escuro (padrão) e claro; AA medido; alvos; foco/teclado/aria; nota de handoff (tokens/classes) para H3/U6. **Fora:** implementação no app, alterar `ux\04…08`, copy nova (a copy é o H1 `03`), capturar telas do app (H3/U5), textos legais, `/campanhas` vazia e L-02…L-05 do H1.
- **Fronteira:** só `ux\20-landing-ui\`. `web\` do original do `mestral-rpg-app` não foi tocado nem lido. Sem `kanban_create`.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\20-landing-ui\
├── 00-index.md                                 ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                     ← L1: veredito, decisões, números, o que muda p/ H3/U6
├── 02-analysis\                                ← L2: por dimensão
│   ├── 01-direcao-e-composicao.md              ← superfície Decide/Learn, LD-01…LD-10, slop audit, 360→1280
│   ├── 02-componentes-c51-c58.md               ← reuso (C1, C23) + C51…C58 (C53 reservado): anatomia, tokens, aria
│   ├── 03-tokens-novos.md                      ← 8 tokens novos (medidas) + 110 herdados
│   ├── 04-telas-e-estados.md                   ← LN-01…LN-05, matriz de estados, splash×boot (§1.1), dobra, foco, amostras
│   ├── 05-contraste-alvos-medicoes.md          ← AA, alvos, overflow, foco — o que foi medido (e o que não foi)
│   ├── 06-handoff-h3-u6.md                     ← classes, tokens, aria, roteiro U6, comandos
│   └── 07-divergencias-e-decisoes.md           ← prova × LA-10 (removida), prancha, ajustes sobre o H1/DS
├── 03-dossiers\                                ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── medicoes-landing-ui.md                  ← saída comentada do medir.mjs (totais, dobra, quadro a quadro)
│   ├── prints\medicoes.json                    ← números brutos (contraste, alvos, dobra, com_faixa, foco, theme_color)
│   ├── prints\*.png                            ← 21 prints 1:1 (360/1280 × escuro/claro; boot/offline/erro; catálogo)
│   ├── gerar_catalogo.py                       ← gerador (CSS + catálogo + amostras) — reprodutível
│   └── medir.mjs                               ← medição Playwright/Chromium — reprodutível
├── css\
│   ├── landing-ui.css                          ← FONTE ÚNICA (auth-ui.css + extensões) — o que o E3/H3 copia
│   └── extensoes-landing.css                   ← delta: 8 tokens + C51…C58 (C53 reservado)
├── index.html                                  ← catálogo offline: §1 direção · §2 C51–C58 · §3 tokens · §4 24 quadros 1:1 · §5 medidas · §6 handoff
└── telas\                                      ← amostras 1:1 standalone (?tema=claro)
    ├── landing.html                            ← LN-01 (tema alterna ao vivo + theme-color; título/description/canonical reais)
    ├── landing-boot.html                       ← LN-02
    ├── landing-offline.html                    ← LN-03
    └── landing-erro.html                       ← LN-04
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\07-divergencias-e-decisoes.md` · `01-direcao-e-composicao.md` |
| H3 (artefatos + `ux\08`) | `02-analysis\06-handoff-h3-u6.md` | `04-telas-e-estados.md` · `02-componentes-c51-c58.md` · `03-tokens-novos.md` |
| U6 (e2e) | `06-handoff-h3-u6.md` §3–4 | `05-contraste-alvos-medicoes.md` §4 (foco) |
| Quem audita o AA/alvos | `03-dossiers\medicoes-landing-ui.md` | `03-dossiers\prints\medicoes.json` |
| Quem abre o catálogo | `index.html` | `telas\landing.html?tema=claro` |

## Proveniência e limites

- **Base lida (somente leitura):** `ux\19-landing\00-index`, `02-analysis\03-copy-pt-br` (literais), `04-hierarquia-acessibilidade-360-1280` (estrutura, foco, atributos, alvos, temas), `02-fluxos-e-estados` §4 (matrizes), `08-handoff-h2-h3-u4`, `deltas-para-U4-U5-U6` (FIX2), `06-criterios-aceite-la`; `ux\05-design-system\README.md` + `index.html`; `ux\12-splashscreen.md`; `ux\14-auth-ui\` (`00-index`, `css\auth-ui.css`, `index.html`, `telas\entrar.html`); `ux\16-auth-account-delete-ui\` e `ux\18-invite-email-ui\` (padrão de pacote, catálogo 1:1, medidor); `ux\23-revisoes\R3-H2-landing-ui.md` (achados REV4-01…09); `decisoes\ADR-0006`, `ADR-0009` (via DS).
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\19`, `ux\14`, `ux\05`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = medido no navegador neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada (02-analysis\01 e \07); `[NV]` = não verificado (leitor de tela real, Safari/iOS, Firefox, LCP/CLS reais, teste de ~5 s com pessoas, capturas reais do app, redirects HTTP do SPA, entregabilidade de e-mail).
- **P0 da prova (resolvido na FIX4, REV4-03):** o card H2 pedia «prova visual (mocks ilustrativos)», mas LA-10 e o H1 `08` §1 são binários — sem captura real **não existe** a seção «A mesa por dentro» (zero `<figure>`/`<img>`, nenhum placeholder, nenhum `h2`). A arte ilustrativa do H2 foi removida; a seção só volta com captura real da Mesa e da Ficha. Detalhe em `02-analysis\07-divergencias-e-decisoes.md` §1.
- **Domínio canônico:** toda URL citada é `https://mestral-rpg.com.br` (o `<link rel="canonical">` da amostra usa esse domínio; o alias técnico do Fly não aparece).
- **Fonte única de CSS:** `css\landing-ui.css` = `ux\14-auth-ui\css\auth-ui.css` (literal) + `css\extensoes-landing.css`; todo o pacote (catálogo + amostras) consome só esse arquivo.

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\01-summary\resumo-ui.md` → L1: veredito, decisões, números, o que muda para H3/U6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\01-direcao-e-composicao.md` → superfície, LD-01…LD-10, slop audit, composição 360→1280
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\02-componentes-c51-c58.md` → reuso do DS + 7 componentes novos (C51–C58, C53 reservado) — anatomia, aria, estados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\03-tokens-novos.md` → 8 tokens novos (medidas) + 110 herdados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\04-telas-e-estados.md` → LN-01…LN-05, matriz de estados, splash×boot, dobra, foco, amostras
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → AA, alvos, overflow, foco: o que foi medido e o que não
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\06-handoff-h3-u6.md` → classes, tokens, seletores/aria, roteiro U6, comandos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\07-divergencias-e-decisoes.md` → prova × LA-10, prancha, ajustes sobre H1/DS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medicoes-landing-ui.md` → saída comentada das medições (quadro a quadro)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → gerador reprodutível (CSS + catálogo + telas)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medir.mjs` → medição Playwright/Chromium reprodutível
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\landing-ui.css` → fonte única de CSS do pacote
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\css\extensoes-landing.css` → delta (8 tokens + C51…C58, C53 reservado)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\index.html` → catálogo offline (§1–§6)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing.html` → amostra 1:1 de LN-01 (tema claro: `?tema=claro`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing-boot.html` → amostra 1:1 de LN-02
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing-offline.html` → amostra 1:1 de LN-03
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\telas\landing-erro.html` → amostra 1:1 de LN-04
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix4-r3.md` → mapa REV4 → corrigido → como verificar
