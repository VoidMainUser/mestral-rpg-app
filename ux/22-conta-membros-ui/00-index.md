# 22 · Sua conta, Membros, sessão expirada e cartão OG — UI sobre «Vela e tinta» — índice da pirâmide

- **Card:** M2 · UI de M1 (`ux\21-conta-membros`) · **Data:** 2026-12-30
- **Cadeia:** M1 (UX) → **M2 (esta UI)** → M3 (artefatos + `ux\08`) → U4/U5/U6.
- **Escopo:** forma visual, componentes, estados, 2 temas, 360×800 e 1280×720, AA medido e cartão OG, das 5 telas/estados de M1 (`CM-01…CM-05`) + a peça `CM-OG`: **Sua conta** ampliada (`/conta`), **Definir senha** (`/conta/definir-senha`, condicional a DM-03), **Membros** para mestre e jogador (`/c/:id/campanha`), **sessão expirada** (`/entrar?motivo=sessao`) e o **cartão 1200×630**. **Fora:** implementação, alterar `ux\04…08`, copy nova (a copy é a de M1 `03`), `web\` do original.
- **Fronteira:** só `ux\22-conta-membros-ui\`. `ux\04…07` (já modificados por outro card) e `ux\08`, `ux\21`, `app\`, `decisoes\` não foram tocados. Sem `kanban_create`.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Componentes novos:** `C59…C65` (continuação de C1–C58 do DS `ux\05`).
- **Telas/estados:** `CM-01…CM-05` e `CM-OG` (os mesmos de M1).
- **Quadros do catálogo:** `fr-cm-01-padrao-360`, `fr-cm-03-confirmar-transferir-1280`… (56 estados × 2 viewports = **112 quadros 1:1**).
- **Evidência:** `[V]` = medido no navegador neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada (`02-analysis\06-divergencias-e-decisoes.md`); `[NV]` = não verificado.

## Estrutura

```
ux\22-conta-membros-ui\
├── 00-index.md                                   ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                       ← L1: veredito, decisões, números, o que muda p/ M3/U6
├── 02-analysis\                                  ← L2: por dimensão
│   ├── 01-componentes-novos.md                   ← C59–C65: anatomia, tokens, estados, aria, teclado
│   ├── 02-tokens-novos.md                        ← 1 token novo + 112 herdados + blocos do DS que entraram
│   ├── 03-telas-e-estados.md                     ← CM-01…CM-05, CM-OG: estados, dobra, foco, amostras vivas
│   ├── 04-contraste-alvos-medicoes.md            ← AA, alvos, overflow, OG — o que foi medido (e o que não)
│   ├── 05-handoff-m3-u6.md                       ← classes, tokens, seletores/aria, o que vira quadro, roteiros
│   └── 06-divergencias-e-decisoes.md             ← decisões visuais, ajustes sobre o DS e limites
├── 03-dossiers\                                  ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── medicoes-conta-membros-ui.md              ← saída comentada do medir.mjs (totais, dobra, OG, foco)
│   ├── prints\medicoes.json                      ← números brutos (contraste, alvos, overflow, dobra, OG, foco)
│   ├── prints\*.png                              ← 46 prints 1:1 dos quadros-chave (360/1280 × escuro/claro)
│   ├── gerar_catalogo.py                         ← gerador (CSS + index.html + telas + fonte do OG) — reprodutível
│   └── medir.mjs                                 ← medição/exportação Playwright/Chromium — reprodutível
├── css\
│   ├── conta-membros-ui.css                      ← FONTE ÚNICA (auth-ui + E2 + G2 + extensões) — o que o M3 copia
│   └── extensoes-conta-membros.css               ← delta: 1 token + C59–C65
├── index.html                                    ← catálogo offline: §1 direção · §2 C59–C65 · §3 token · §4 telas + CM-OG · §5 medidas · §6 handoff
├── og\
│   ├── og-1200x630.html                          ← fonte do cartão (1200×630)
│   └── mestral-rpg-1200x630.png                  ← arquivo final (1200×630, RGB opaco, 179 KB) — o U5 copia p/ app/web/public/og/
└── telas\                                        ← amostras 1:1 standalone (?tema=claro)
    ├── conta.html                                ← CM-01 (confirmação de sair viva; ?fila=1 abre aberta)
    ├── conta-definir-senha.html                  ← CM-02 (validação local viva; envio simulado)
    ├── membros-mestre.html                       ← CM-03 (mini-protótipo: remover/transferir inline, Esc, foco, transição p/ jogador)
    ├── membros-jogador.html                      ← CM-04 (sair inline, Esc, foco, sucesso)
    └── entrar-sessao.html                        ← CM-05 (aviso role=status sobre AV-01)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\06-divergencias-e-decisoes.md` |
| M3 (artefatos + `ux\08`) | `02-analysis\05-handoff-m3-u6.md` | `03-telas-e-estados.md` · `01-componentes-novos.md` |
| U6 (e2e) | `05-handoff-m3-u6.md` §3–4 | `03-dossiers\medicoes-conta-membros-ui.md` · `03-telas-e-estados.md` |
| Quem audita AA/alvos | `03-dossiers\medicoes-conta-membros-ui.md` | `03-dossiers\prints\medicoes.json` |
| Quem abre o catálogo | `index.html` | `telas\*.html` · `og\mestral-rpg-1200x630.png` |

## Proveniência e limites

- **Base lida (somente leitura):** `ux\21-conta-membros\` (M1: `00-index`, `01-summary`, `02-analysis\01…08`), `ux\05-design-system\` (`README.md`, `index.html` — C1/C3/C13/C15/C16/C17/C18/C23 e tokens), `ux\14-auth-ui\` (`css\auth-ui.css`, `index.html`, `telas\entrar.html`), `ux\16-auth-account-delete-ui\` (`css\extensoes-ds.css`, `telas\conta.html`, `00-index`), `ux\18-invite-email-ui\` (`css\extensoes-convite.css`, `index.html`, `03-dossiers\gerar_catalogo.py`/`medir.mjs` como padrão de ferramenta), `ux\20-landing-ui\` (contagem de tokens do README).
- **Não lido (proibido):** `web\` do original, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\13`, `ux\15`, `ux\17`, `ux\19`, `ux\21`, `decisoes\`, `app\`, `docs\`.
- **O que ainda não existe (e esta UI pressupõe do U4/U5):** `POST /api/auth/set-password` (DM-03 — CM-02 só existe se o U4 ratificar), `POST /api/campaigns/:id/transfer-gm`, `DELETE /api/campaigns/:id/memberships/me`, `hasPassword`/`hasGoogle` no `/me`, as rotas `/conta` e `/conta/definir-senha` no router, `⚙` para o jogador, e o `<head>` OG estático + `app/web/public/og/mestral-rpg-1200x630.png`.
- **Domínio canônico:** toda URL citada é `https://mestral-rpg.com.br`.
- **Ferramentas:** `gerar_catalogo.py` (Python 3) e `medir.mjs` (Node 22 + `@playwright/test` de `app\e2e`). Reprodutível: `python3 ux/22-conta-membros-ui/03-dossiers/gerar_catalogo.py` → `node ux/22-conta-membros-ui/03-dossiers/medir.mjs` → `python3 … gerar_catalogo.py` (o 2º passe embute os números no catálogo).

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\01-summary\resumo-ui.md` → L1: veredito, decisões, números, o que muda p/ M3/U6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\01-componentes-novos.md` → C59–C65 (anatomia, tokens, aria, teclado)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\02-tokens-novos.md` → 1 token novo, 112 herdados, blocos do DS que entraram
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\03-telas-e-estados.md` → CM-01…CM-05, CM-OG, estados, dobra, foco, amostras
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\04-contraste-alvos-medicoes.md` → AA, alvos, overflow, OG medidos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\05-handoff-m3-u6.md` → o que M3 e U6 copiam (classes, seletores, ordem de foco, comandos)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\06-divergencias-e-decisoes.md` → decisões visuais, ajustes sobre o DS, o que não foi verificado
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medicoes-conta-membros-ui.md` → saída comentada das medições
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\prints\medicoes.json` → números brutos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\css\conta-membros-ui.css` → fonte única de CSS do pacote
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\css\extensoes-conta-membros.css` → delta do DS (1 token + C59–C65)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\index.html` → catálogo offline (componentes + 112 quadros + medidas + handoff)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\og\mestral-rpg-1200x630.png` → cartão OG final
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\telas\membros-mestre.html` → amostra 1:1 viva de CM-03
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\00-index.md` → M1 (fonte da verdade de fluxo, copy e critérios)
