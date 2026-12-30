# 16 · Excluir a própria conta — UI (zona de perigo, aviso, confirmação forte, tela final) — índice da pirâmide

- **Card:** E2 · UI da exclusão da própria conta (sobre «Vela e tinta») · **Data:** 2026-12-30
- **Cadeia:** E1 (`ux\15-auth-account-delete`) → **E2 (este)** → E3 (artefatos + `ux\08` + `ux\03`) → U4/U5/U6.
- **Escopo:** forma visual, componentes, estados, 2 temas, 360×800 e 1280×720, AA medido, das 3 telas do E1 (`/conta`, `/conta/excluir`, `/conta/excluida`) + os 2 deltas (`/campanhas`, Ajuda → Conta). **Fora:** implementação, alteração de `ux\04…08`, de `ux\15`, de `app\`, copy nova (a copy é a do E1 `03`).
- **Fronteira:** só `ux\16-auth-account-delete-ui\`. `web\` do original não foi tocado (nem lido).
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\16-auth-account-delete-ui\
├── 00-index.md                                  ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                      ← L1: veredito, 6 decisões, números, o que muda p/ E3/U6
├── 02-analysis\                                 ← L2: por dimensão
│   ├── 01-componentes-novos.md                  ← C33–C41: anatomia, tokens, estados, aria, teclado
│   ├── 02-tokens-novos.md                       ← 1 token novo (--largura-conta-cartao) + 110 herdados + blocos do DS que entraram
│   ├── 03-telas-e-estados.md                    ← SC-01 (6), SC-02 (17), SC-03 (3), 2 deltas, dobra, ordem de foco, amostras
│   ├── 04-contraste-alvos-medicoes.md           ← AA, alvos, overflow, foco — o que foi medido (e o que não foi)
│   ├── 05-handoff-e3-u6.md                      ← classes, tokens, seletores/aria, o que vira quadro, comandos
│   └── 06-divergencias-e-decisoes.md            ← diálogo × página (ED-26), ordem de foco (ED-06), ajustes sobre o DS
├── 03-dossiers\                                 ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── medicoes-account-delete-ui.md            ← saída comentada do medir.mjs (totais, dobra, quadro a quadro)
│   ├── prints\medicoes.json                     ← números brutos (contraste, alvos, overflow, dobra, foco)
│   ├── prints\*.png                             ← 19 prints 1:1 dos quadros-chave (360/1280 × escuro/claro)
│   ├── gerar_catalogo.py                        ← gerador (CSS + index.html + telas) — reprodutível
│   └── medir.mjs                                ← medição Playwright/Chromium — reprodutível
├── css\
│   ├── account-delete-ui.css                    ← FONTE ÚNICA (auth-ui.css + extensões) — o que o E3 copia
│   └── extensoes-ds.css                         ← delta: 1 token + C1 destrutivo/C3/C7/C15 + C33–C41
├── index.html                                   ← catálogo offline: §1 direção · §2 C33–C41 · §3 token · §4 58 quadros 1:1 · §5 medidas · §6 handoff
└── telas\                                       ← amostras 1:1 standalone (?tema=claro)
    ├── conta.html                               ← SC-01
    ├── conta-excluir.html                       ← SC-02 (validação local viva; envio simulado)
    ├── conta-excluida.html                      ← SC-03
    └── dialogo-excluir.html                     ← C39 ao vivo (fora do fluxo)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\06-divergencias-e-decisoes.md` §1 (diálogo × página) |
| E3 (artefatos + `ux\08`) | `02-analysis\05-handoff-e3-u6.md` | `03-telas-e-estados.md` · `01-componentes-novos.md` · `06-divergencias…` §2–3 |
| U6 (e2e) | `05-handoff-e3-u6.md` §3–4 | `04-contraste-alvos-medicoes.md` §4 |
| Quem audita o AA/alvos | `03-dossiers\medicoes-account-delete-ui.md` | `03-dossiers\prints\medicoes.json` |
| Quem abre o catálogo | `index.html` | `telas\*.html` |

## Proveniência e limites

- **Base lida (somente leitura):** `ux\15-auth-account-delete\` (E1: `00-index`, `01-summary`, `02-analysis\01`, `03`, `04`, `05`, `07`, `09`), `ux\14-auth-ui\` (`00-index`, `02-analysis\02`, `05`, `css\auth-ui.css`, `index.html`, `telas\entrar.html`), `ux\05-design-system\` (`README.md`, `index.html` — C1/C2/C3/C7/C15/C16/C23 e tokens).
- **Não lido (proibido):** `web\` do original, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\15`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = medido no navegador neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada (registrada em `06-divergencias-e-decisoes.md`); `[NV]` = não verificado (leitor de tela real, Safari/iOS, Firefox, rede real, entregabilidade de e-mail).
- **Conflito registrado:** o card E2 pede «diálogo de confirmação destrutivo»; o E1 (§04 §2.4) e o **ED-26 (P0)** fixam **página**. Entrega dupla: página SC-02 canônica + componente **C39** (fora do fluxo). Detalhe em `02-analysis\06-divergencias-e-decisoes.md` §1.

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\01-summary\resumo-ui.md` → L1: veredito, decisões, números, o que muda p/ E3/U6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\01-componentes-novos.md` → C33–C41 (anatomia, tokens, aria, teclado)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\02-tokens-novos.md` → 1 token novo, 110 herdados, blocos do DS que entraram
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\03-telas-e-estados.md` → SC-01/SC-02/SC-03, deltas, matriz de estados, dobra, foco, amostras
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\04-contraste-alvos-medicoes.md` → AA, alvos, overflow, foco medidos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\05-handoff-e3-u6.md` → o que E3 e U6 copiam (classes, seletores, ordem de foco, comandos)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\06-divergencias-e-decisoes.md` → diálogo × página, ordem de foco, ajustes sobre o DS
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\03-dossiers\medicoes-account-delete-ui.md` → saída comentada das medições (quadro a quadro)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\03-dossiers\prints\medicoes.json` → números brutos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\css\account-delete-ui.css` → fonte única de CSS do pacote
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\index.html` → catálogo offline (componentes + 58 quadros 1:1 + medidas + handoff)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\telas\conta-excluir.html` → amostra 1:1 de SC-02 (validação local viva)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\00-index.md` → E1 (fonte da verdade de fluxo, copy e critérios)
