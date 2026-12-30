# 18 · Convite por e-mail — UI (convites do GM com status/reenviar/revogar, aceite pelo link) — índice da pirâmide

- **Card:** G2 · UI do convite por e-mail (sobre «Vela e tinta») · **Data:** 2026-12-30
- **Cadeia:** G1 (`ux\17-invite-email`) → **G2 (este)** → G3 (artefatos + `ux\08`) → U4 (spec técnica) → U5/U6 (implementação/e2e).
- **Escopo:** forma visual, componentes, estados, 2 temas, 360×800 e 1280×720, AA medido, das 6 telas do G1 (`IV-01…IV-06`) + 2 deltas (`Mesa → Próximo passo`, `Membros` vazio) + a nota de layout do e-mail (`IV-E1`). **Fora:** implementação (`app\`), alteração de `ux\04…08`, de `ux\17`, copy nova (a copy é a do G1 `03`), renderização do e-mail.
- **Fronteira:** só `ux\18-invite-email-ui\`. `web\` do original não foi lido nem tocado. Sem `kanban_create`.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\18-invite-email-ui\
├── 00-index.md                                  ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                      ← L1: veredito, decisões, números, o que muda p/ G3/U6
├── 02-analysis\                                 ← L2: por dimensão
│   ├── 01-componentes-novos.md                  ← C42–C50: anatomia, tokens, estados, aria, teclado
│   ├── 02-tokens-novos.md                       ← 1 token novo (--largura-convite-cartao) + 110 herdados + blocos do DS que entraram
│   ├── 03-telas-e-estados.md                    ← IV-01…IV-06 + 2 deltas, matriz de estados, dobra, foco, amostras
│   ├── 04-contraste-alvos-medicoes.md           ← AA, alvos, overflow, foco — o que foi medido (e o que não foi)
│   ├── 05-handoff-g3-u6.md                      ← classes, tokens, seletores/aria, layout do e-mail (nota), comandos
│   └── 06-divergencias-e-decisoes.md            ← dobra 400 px × shell, selo neutro, [Revogar] contorno, hierarquia em IV-05(b)
├── 03-dossiers\                                 ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── medicoes-invite-email-ui.md              ← saída comentada do medir.mjs (totais, dobra, quadro a quadro)
│   ├── prints\medicoes.json                     ← números brutos (contraste, alvos, overflow, dobra, foco)
│   ├── prints\*.png                             ← 22 prints 1:1 dos quadros-chave (360/1280 × escuro/claro)
│   ├── gerar_catalogo.py                        ← gerador (CSS + index.html + telas) — reprodutível
│   └── medir.mjs                                ← medição Playwright/Chromium — reprodutível
├── css\
│   ├── invite-email-ui.css                      ← FONTE ÚNICA (auth-ui.css + extensões) — o que o G3 copia
│   └── extensoes-convite.css                    ← delta: 1 token + C1 destrutivo/perigo + C3/C5/C7/C13/C16/C17 + C42–C50
├── index.html                                   ← catálogo offline: §1 direção · §2 C42–C50 · §3 token · §4 70 quadros 1:1 · §5 medidas · §6 handoff
└── telas\                                       ← amostras 1:1 standalone (?tema=claro)
    ├── convites.html                            ← IV-01 viva (validação local, envio simulado, reenviar/cooldown, revogar inline, convidar de novo)
    ├── convite.html                             ← IV-03 prévia (deslogado)
    ├── convite-aceitar.html                     ← IV-04 aceite (AV-09; [Mostrar] vivo)
    ├── convite-sessao.html                      ← IV-05(a) com sessão
    └── convite-invalido.html                    ← IV-06 não vale mais (deslogado)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\06-divergencias-e-decisoes.md` |
| G3 (artefatos + `ux\08`) | `02-analysis\05-handoff-g3-u6.md` | `03-telas-e-estados.md` · `01-componentes-novos.md` · `06-divergencias…` |
| U6 (e2e) | `05-handoff-g3-u6.md` §3–4 | `04-contraste-alvos-medicoes.md` §4 |
| Quem audita o AA/alvos | `03-dossiers\medicoes-invite-email-ui.md` | `03-dossiers\prints\medicoes.json` |
| Quem abre o catálogo | `index.html` | `telas\*.html` |

## Proveniência e limites

- **Base lida (somente leitura):** `ux\17-invite-email\` (G1: `00-index`, `02-analysis\01`, `02`, `03`, `04`, `08`), `ux\05-design-system\` (`README.md`, `index.html` — C1/C2/C3/C5/C7/C13/C16/C17/C18/C24–C32 e tokens), `ux\14-auth-ui\` (`css\auth-ui.css`, `index.html`, `telas\aceite-convite.html`, `telas\entrar.html`), `ux\16-auth-account-delete-ui\` (`css\extensoes-ds.css`, `03-dossiers\medir.mjs` — só o método de medição e o bloco C1 destrutivo), `ux\06-mockups\index.html` (convenção do shell `.ap-cab`/sub-abas).
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\17`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = medido no navegador neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada (registrada em `02-analysis\06-divergencias-e-decisoes.md`); `[NV]` = não verificado (leitor de tela real, Safari/iOS, Firefox, zoom 200%, clientes de e-mail, entregabilidade, tempos de resposta).
- **Sem conflito bloqueante:** o G1 não pede modal (a confirmação é inline — E1 ED-26) e o card também não; a única tensão é a regra de dobra de 400 px do G1 no 360 (§`06`).
- **URLs:** o único domínio citado é o canônico `https://mestral-rpg.com.br` (rota do link do e-mail: `/convite/<token>`).

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\01-summary\resumo-ui.md` → L1: veredito, decisões, números, o que muda p/ G3/U6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\01-componentes-novos.md` → C42–C50 (anatomia, tokens, aria, teclado)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\02-tokens-novos.md` → 1 token novo, 110 herdados, blocos do DS que entraram
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\03-telas-e-estados.md` → IV-01…IV-06, deltas, matriz de estados, dobra, foco, amostras
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\04-contraste-alvos-medicoes.md` → AA, alvos, overflow, foco medidos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\05-handoff-g3-u6.md` → o que G3 e U6 copiam (classes, seletores, ordem de foco, nota do e-mail, comandos)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md` → divergências, decisões `[D]` e ajustes sobre o DS/G1
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\medicoes-invite-email-ui.md` → saída comentada das medições (quadro a quadro)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\prints\medicoes.json` → números brutos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\css\invite-email-ui.css` → fonte única de CSS do pacote
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\index.html` → catálogo offline (componentes + 70 quadros 1:1 + medidas + handoff)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\telas\convites.html` → amostra 1:1 de IV-01 (demo viva)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\00-index.md` → G1 (fonte da verdade de fluxo, copy e critérios IV)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\css\auth-ui.css` → base de CSS (C24–C32) que o pacote concatena
