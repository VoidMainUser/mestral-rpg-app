# 29 · Sessões ativas em «Sua conta» — UI (componentes C79–C88, estados, 2 temas, 360/1280, prints, handoff) — índice da pirâmide

- **Card:** SES2 · UI das sessões/aparelhos em `Sua conta` (`/conta`), sobre «Vela e tinta» · **Data:** 2026-01-01.
- **Cadeia:** SES1 (UX, `ux\28-sessions\`, `56870ed` = FIX-SES1 pós-R21b) → **SES2 (esta UI, `ux\29-sessions-ui\`)** → SES3 (artefatos + `ux\04…08`) → SES4 (backend `app\server\`) → SES5 (web `app\web\`). **Ajustes do R-SES2:** `FIX-SES2` (REV28-01…13) — ver `evidencia\pos-fase-b\fixses2-r22.md`.
- **Escopo:** forma visual, estados, aria, tokens, amostras 1:1, prints e medições do bloco **«Onde você está conectado»** em `/conta` — `<section class="conta-sec ses-bloco">` **entre «Notificações» e «Sair»** (ou entre «Senha» e «Sair» se o PU1 não estiver no código), sem rota/aba/modal; **C79…C88** (10 componentes novos, continuação de C78 do PU2); **8 tokens** (sem hex novo); **16 amostras** (SS-01 A–I = 11 · SS-02 A–D = 5) + folha de estados; **82 prints** (360×800 / 1280×720 × escuro/claro); catálogo offline; medições AA/alvo/overflow/foco/reduced-motion; handoff SES3/SES5. **Fora:** implementação (`app\`), contrato HTTP (SES4), `ux\04…08`, `ux\28`, `decisoes\`, copy (fixa em `ux\28\03`).
- **Fronteira:** só `ux\29-sessions-ui\`. `ux\04…08`, `ux\28`, `ux\21…27`, `app\`, `decisoes\` não alterados. `web\` do original **não lido**. Sem `kanban_create`.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Componentes novos:** **C79…C88** (continuação de C1–C78 do DS/`ux\22`/`ux\25`/`ux\27`): C79 bloco · C80 lista · C81 linha de sessão · C82 selo «Este aparelho» · C83 botão «Sair deste aparelho» · C84 ação em massa/vazio/nota · C85 confirmação inline SS-02 · C86 carregando (A) · C87 erro (D) · C88 429 (F) + anúncio.
- **Telas/estados:** os mesmos de `ux\28\` — `SS-01` (A–I), `SS-02` (A–D), `SS-03` = reuso de CM-05 (M1). Amostras em `telas\ss-01-*.html` / `ss-02-*.html`; folha de estados `telas\_estados.html`.
- **Decisões de forma:** `D-SES2-01…15`; divergências/registros: `DIV-01…07` (DIV-07 = REV36-04 / foco canônico `ux\28\04` §4).
- **Evidência:** `[V]` = medido no browser neste pacote (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada; `[NV]` = não verificado.
- **Ajustes do R-SES1:** `REV26-01/02/10/11` tratados em D-SES2-06/07/11 e DIV-01/03/04/05 (base pós-FIX-SES1 `56870ed`). **Ajustes do R-SES2:** `REV28-01…13` aplicados no `FIX-SES2` — TX-03c nas 16 amostras, tokens do catálogo alinhados ao delta, textos de `aria-disabled`, re-calibragem do esqueleto (134/107 px), datas, contagens e comentários.

## Estrutura

```
ux\29-sessions-ui\
├── 00-index.md                                   ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                       ← L1: veredito, números, decisões, o que muda p/ SES3/SES5, aberturas
├── 02-analysis\                                  ← L2: por dimensão
│   ├── 01-componentes-sessoes.md                 ← C79…C88: catálogo, anatomia, markup/aria, estados, amostras
│   ├── 02-tokens-novos.md                        ← 8 tokens + reuso + 33 pares de contraste (2 temas)
│   ├── 03-telas-e-estados.md                     ← as 16 amostras, matriz de estados, literais de copy, layout 360/1280, foco
│   ├── 04-contraste-alvos-medicoes.md            ← o que foi medido (AA, UI, foco, alvos 48, overflow, salto A→B) e o que não
│   ├── 05-decisoes-e-divergencias.md             ← D-SES2-01…15 · DIV-01…06 · riscos
│   └── 06-handoff-ses3-ses5.md                   ← handoff: o que SES3 copia, o que SES5 implementa (arquivo:linha, markup/aria, tokens)
├── 03-dossiers\                                  ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── prints\medicoes.json                      ← números brutos (resumo, pares, telas, estados, salto, foco)
│   ├── prints\*.png                              ← 82 prints 1:1 (64 amostras + 16 -rodape + 2 folha de estados)
│   ├── medicoes-sessions-ui.md                   ← saída comentada do medir.mjs
│   ├── gerar_catalogo.py                         ← gerador (CSS combinado + telas + folha de estados + catálogo; embute as medições)
│   └── medir.mjs                                 ← medição/exportação Chromium (Playwright de app\e2e)
├── css\
│   ├── extensoes-sessoes.css                     ← delta ENTREGÁVEL (8 tokens + C79–C88; + .ses-demo só amostra)
│   └── sessoes-ui.css                            ← FONTE ÚNICA do pacote (ds.css + app.css + auth.css + delta) — só catálogo/telas
├── index.html                                    ← catálogo offline (§1 direção · §2 estados · §3 C79–C88 · §4 telas · §5 tokens · §6 medições · §7 handoff)
└── telas\                                        ← 16 amostras 1:1 standalone (/conta inteira; ?tema=claro|escuro) + _estados.html
    ├── ss-01-a.html … ss-01-i-longos.html        ← SS-01 A, B (2 outros · 1 outro), C, D (offline · 5xx), E (saindo · removida), F 429, H, I (6 aparelhos)
    ├── ss-02-a-1-outro.html … ss-02-d-5xx.html   ← SS-02 A, B, C (ocupado), D (offline · 5xx)
    └── _estados.html                             ← folha de estados C81…C88 (hover/pressionado/foco/ocupado)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\05-decisoes-e-divergencias.md` · `04-contraste-alvos-medicoes.md` §1 |
| SES3 (artefatos + `ux\04…08`) | `02-analysis\06-handoff-ses3-ses5.md` §1 · `01-componentes-sessoes.md` | `03-telas-e-estados.md` · `02-tokens-novos.md` · `telas\` |
| SES5 (web, `app\web`) | `02-analysis\06-handoff-ses3-ses5.md` §2 · `css\extensoes-sessoes.css` | `01-componentes-sessoes.md` §2–§11 · `03-telas-e-estados.md` §3/§6 · `telas\ss-02-b-2-outros.html` |
| Quem audita | `04-contraste-alvos-medicoes.md` · `03-dossiers\prints\medicoes.json` | `03-dossiers\medicoes-sessions-ui.md` · `03-dossiers\medir.mjs` |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `ux\28-sessions\` (SES1: `00-index`, `01-onde-vive…`, `02-fluxos-e-estados`, `03-copy-pt-br`, `04-hierarquia-acessibilidade-360-1280`, `07-decisoes-abertas`, `09-handoff…`); `app\web\src\styles\{ds,app,auth}.css`; `app\web\src\components\auth.jsx` (`AlertaAuth` 56-83, `mensagem429` 255-258); `app\web\src\screens\Conta.jsx` (seções 80-141, esqueleto 401-427); `app\web\src\api.js` (`ApiError` 5-13); `ux\27-push-ui\telas\np-01-b.html` (shell de `/conta` com o bloco «Notificações» do PU1) e `ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg`; `ux\22-conta-membros-ui\telas\entrar-sessao.html` (CM-05/SS-03, reuso).
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`.
- **Não alterado:** `ux\04…08`, `ux\21…28`, `app\`, `decisoes\`, `docs\`, `README.md`.
- **O que ainda não existe no código (e o SES5 pressupõe do SES4):** rotas `/api/auth/sessions*`, `sessions.user_agent`, `sessionId` em `request.user`; o bloco em `Conta.jsx`; o bloco «Notificações» (PU1) em `Conta.jsx` — por isso as amostras montam «Notificações» → Sessões → «Sair», e o fallback é «Senha» → Sessões → «Sair».
- **O que não é desta pirâmide:** rotas/status/campos (SES4); implementação e testes e2e (SES5); artefatos gráficos e renumeração (SES3); copy (fixa em `ux\28\03`); revisão jurídica da Política (dono).
- **Sincronia com o FIX-SES1:** a base desta camada é `ux\28-sessions\` em `56870ed` (**FIX-SES1**, `R21b` = APROVADO 13/13) — copy com `TX-03`, `TX-03c`, regime único de datas e `aria-disabled`. O SES2 aplica esse desenho (D-SES2-06/07/11) e o `FIX-SES2` fechou o que faltava (`TX-03c` nas 16 amostras, REV28-01); as divergências históricas ficam em `05`.
- **Ajustes FIX-SES2 pós-R-SES5b (REV36-04, 2027-01-01 — revisão `98bda83`):** só spec/texto — `06` §2.2/§2.3/§2.5, `03` §1–§3, `05` DIV-07: `DELETE` `204` (novo ou idempotente, SES-39) = sucesso normal; só `404` = estado H; §2.3 alinhado ao canônico `ux\28\04` §4. **Nenhum HTML/CSS/print mudou** (`medir.mjs` reexecutado, 0 falhas); evidência em `evidencia\pos-fase-b\fixux-ses.md`.

SOURCES (NAVEGAÇÃO — CAMADA 1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\01-summary\resumo-ui.md
 -> Veredito, números, 10 decisões de forma, ajustes do R-SES1, o que não foi verificado, próximo passo

SOURCES (NAVEGAÇÃO — CAMADA 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md
 -> C79–C88: catálogo, anatomia, markup/aria, estados e amostras
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\02-tokens-novos.md
 -> 8 tokens novos, reuso e pares de contraste (2 temas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\03-telas-e-estados.md
 -> 16 amostras, matriz de estados, literais de copy, layout 360×1280, foco
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\04-contraste-alvos-medicoes.md
 -> Medições: AA, UI, foco, alvos 48, overflow, salto A→B — e o que não foi verificado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\05-decisoes-e-divergencias.md
 -> D-SES2-01…15, DIV-01…07, riscos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\06-handoff-ses3-ses5.md
 -> Handoff SES3 (artefatos) e SES5 (web): arquivo:linha, markup/aria, tokens, chamadas, testes

SOURCES (NAVEGAÇÃO — CAMADA 3)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\prints\medicoes.json
 -> Números brutos de todas as medições (resumo, pares, telas, estados, salto, foco, reducedMotion)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\medicoes-sessions-ui.md
 -> Saída comentada do medir.mjs
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\gerar_catalogo.py
 -> Gerador determinístico (CSS combinado, 16 telas, folha de estados, catálogo, dossiê de medições)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\03-dossiers\medir.mjs
 -> Script Playwright/Chromium que mede e exporta os 82 PNGs
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\css\extensoes-sessoes.css
 -> Delta entregável (tokens + C79–C88)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\index.html
 -> Catálogo offline 1:1
