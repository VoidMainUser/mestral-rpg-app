# 27 · Notificações push — UI: banner de permissão, cartão de preferências, estados — índice da pirâmide

- **Card:** PU2 · UI das notificações push (Web Push) do Mestral · **Data:** 2027-01-01
- **Cadeia:** PU1 (UX: `ux\26-push`) → **PU2 (esta UI)** → PU3 (artefatos + `ux\04…08`) → PU4 (backend `app\server`) → PU5 (web `app\web`).
- **Escopo:** forma visual (componentes C71–C78, tokens, estados, foco, `aria`), amostras 1:1 standalone, catálogo offline, prints 360×800/1280×720 × 2 temas e medições de contraste AA / alvos ≥ 44 / overflow 0 de: **bloco «Notificações» em `/conta`** (NP-01, 15 amostras A…I), **banner de permissão contextual** (NP-02: PM-1…PM-3 + bloqueado + erro), **faixa de reativação** (NP-05: reativar e bloqueada) e o **badge 96×96** (NP-03, P1). **Fora:** implementação em `app\web`, copy nova (a copy é do PU1/FIX-PU1), rotas/HTTP (PU4), `ux\04…08` (PU3), `web\` do original.
- **Fronteira:** só `ux\27-push-ui\`. `ux\04…08`, `ux\26-push`, `ux\25`, `ux\24`, `ux\05`, `app\`, `decisoes\`, `docs\` não foram alterados. Sem `kanban_create`. Original (`mestral-rpg-app\web\`) não lido.
- **Base de copy/estados (lida, somente leitura):** `ux\26-push\` — **FIX-PU1** (commit `c830403` — «docs(ux): ajustes da revisao R20 (PU1 push)»; lido no working tree antes do commit e conferido no commit) **+ revisão R20** (`ux\23-revisoes\R20-PU1-push-ux.md`, veredito **AJUSTES**, `REV24-01…16`). O FIX fechou a estrutura: **A = só o interruptor-mestre** (sem botão «Ativar notificações neste aparelho»), linha de estado persistente `id="conta-notif-estado"` (não-live) + uma região `role="status"` de feedback, `prefs: null` = nenhum tipo ligado, C78 com as duas copy, NP-05 bloqueada, E sem HTTPS. O pacote desenha **essa** versão (ver `02-analysis\05-decisoes-e-divergencias.md` §1). Se o FIX mudar algum literal depois, **o visual não muda** — só o texto (PU5 lê o `ux\26` corrigido).
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. Este `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Convenção de IDs

- **Componentes novos:** `C71…C78` — continuação do DS, que está em **C1–C70** (69 componentes, sem o C53; C66–C70 são do IB2, `ux\25`): **C71** interruptor, **C72** linha de tipo de aviso, **C73** banner de permissão contextual, **C74** painel «Como desbloquear», **C75** faixa de reativação, **C76** estado informativo discreto (E/F/G), **C77** bloco «Notificações», **C78** linha «outros aparelhos».
- **Telas/estados:** `NP-01` (15 amostras: A, A+outros, B, B+outros, B com `prefs: null`, C, D, D expandido, E, E sem HTTPS, F, G, H, I offline, I erro) · `NP-02` (PM-1, PM-2, PM-3, bloqueado, erro) · `NP-05` (reativar e bloqueada) · badge `NP-03` (P1).
- **Decisões de forma:** `D-PU2-01…15` · **Divergências/registros:** `DIV-01…08`.
- **Evidência:** `[V]` = medido no browser neste pacote (`03-dossiers\prints\medicoes.json`) · `[D]` = decisão de design desta camada · `[NV]` = não verificado.

## Estrutura

```
ux\27-push-ui\
├── 00-index.md                                   ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ui.md                       ← L1: veredito, números, decisões, o que muda p/ PU3/PU5
├── 02-analysis\                                  ← L2: por dimensão
│   ├── 01-componentes-push.md                    ← C71–C78: anatomia, estados, tokens, aria, teclado, markup
│   ├── 02-telas-e-estados.md                     ← NP-01 (A–I), NP-02 (PM-1…3 + bloqueado + erro), NP-05; matriz S×P×C×A×T → variante
│   ├── 03-tokens-push.md                         ← 10 tokens novos + reuso + pares medidos (2 temas)
│   ├── 04-contraste-alvos-medicoes.md            ← o que foi medido (AA, alvos, overflow, foco, reduced-motion) e o que ficou [NV]
│   ├── 05-decisoes-e-divergencias.md             ← D-PU2-01…15, DIV-01…07, versão usada do PU1 (80f4ae2 + R20), riscos
│   └── 06-handoff-pu3-pu5.md                     ← handoff curto: nomes, markup/aria, tokens, deltas por arquivo
├── 03-dossiers\                                  ← L3: evidência bruta (biblioteca de referência, plana)
│   ├── medicoes-push-ui.md                       ← saída comentada do medir.mjs (gerada do JSON)
│   ├── prints\medicoes.json                      ← números brutos (resumo, pares, 90 quadros, ordem de foco, reduced-motion)
│   ├── prints\*.png                              ← 102 prints 1:1 (88 quadros de tela × 2 temas + 12 «-rodape» de bloco > viewport + 2 da folha de estados) + badge-96.png
│   ├── gerar_catalogo.py                         ← gerador (CSS combinado + 22 telas + folha de estados + catálogo + dossiê)
│   ├── medir.mjs                                 ← medição/exportação Playwright/Chromium
│   ├── gerar_badge.mjs                           ← renderiza o badge 96×96 RGBA
│   └── badge-96.svg                              ← fonte vetorial do badge (P1)
├── css\
│   ├── push-ui.css                               ← FONTE ÚNICA do pacote (ds.css + app.css + auth.css + delta) — só catálogo/telas
│   └── extensoes-push.css                        ← delta ENTREGÁVEL (10 tokens + C71–C78; nenhum hex novo)
├── index.html                                    ← catálogo offline (§1 direção · §2 C71/C72 · §3 C73–C78 · §4 telas · §5 tokens · §6 medições · §7 handoff)
└── telas\                                        ← 22 amostras 1:1 standalone (?tema=claro|escuro; botão de tema vivo; [Como desbloquear] vivo) + _estados.html
    ├── np-01-a.html · np-01-a-outros.html · np-01-b.html · np-01-b-outros.html · np-01-b-prefs-null.html · np-01-c.html
    ├── np-01-d.html · np-01-d-expandido.html · np-01-e.html · np-01-e-http.html · np-01-f.html · np-01-g.html
    ├── np-01-h.html · np-01-i.html · np-01-i-erro.html
    ├── np-02-pm1.html · np-02-pm2.html · np-02-pm3.html · np-02-bloqueado.html · np-02-erro.html
    ├── np-05.html · np-05-bloqueado.html
    └── _estados.html                             ← folha C71/C72 (2 temas por iframe)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ui.md` | `02-analysis\05-decisoes-e-divergencias.md` |
| PU3 (artefatos + `ux\04…08`) | `02-analysis\06-handoff-pu3-pu5.md` §1 · `01-componentes-push.md` | `02-telas-e-estados.md` · `telas\*.html` · `index.html` |
| PU5 (implementação `app\web`) | `02-analysis\06-handoff-pu3-pu5.md` §2 · `css\extensoes-push.css` | `01-componentes-push.md` · `02-telas-e-estados.md` · `03-dossiers\badge-96.svg` |
| Quem audita AA/alvos | `02-analysis\04-contraste-alvos-medicoes.md` | `03-dossiers\prints\medicoes.json` · `03-dossiers\medicoes-push-ui.md` |
| Quem abre o catálogo | `index.html` | `telas\*.html` · `03-dossiers\prints\*.png` |

## Proveniência e limites

- **Base lida (somente leitura):** `ux\26-push\` (`00-index`, `01-summary`, `02-analysis\01…09`, `03-dossiers\01…03`) no commit `80f4ae2`; `ux\23-revisoes\R20-PU1-push-ux.md` (commit `2823688`); `ux\05-design-system\` (tokens «Vela e tinta»); `ux\25-barra-topo-icones-ui\` (padrão de pacote: catálogo, telas, `medir.mjs`, CSS combinado, sprite); `app\web\src\styles\{ds,app,auth}.css` (copiados só para o CSS combinado do pacote); `app\web\src\components\auth.jsx` (`AuthShell`, `AlertaAuth`, `StatusBanner`), `components\Shells.jsx` (`Banners`, `CampanhaShell`), `components\ui.jsx` (`Avatar`), `screens\Conta.jsx` (ordem de `/conta`, `BackLink`), `app\web\src\pwa.js` (instrução de instalação citada na variante F).
- **Medido:** Chromium headless via Playwright (`app\e2e\node_modules`), 90 quadros (22 telas + folha de estados, 360×800 e 1280×720, escuro e claro) (`03-dossiers\prints\medicoes.json`).
- **Não lido (proibido):** `web\` do original (`C:\Users\jonna\Documents\mestral-rpg-app\`), `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\26-push`, `ux\25`, `ux\24`, `ux\05`, `app\`, `decisoes\`, `docs\`, `evidencia\` (há trabalho de outros cards no working tree de `app\` — não tocado).
- **O que o PU2 não decide:** rotas/HTTP/campos (`PU4`), copy final e numeragem de AC (`PU1/FIX-PU1` + `PU3`), o que vai para `localStorage` (PU1 §4.3), implementação React/SW (`PU5`). **Limites de verificação:** leitor de tela real (NVDA/VoiceOver/TalkBack), aparelhos físicos/zoom 200% e notificação do SO real ficam `[NV]`.
- **Ferramentas/reprodutibilidade:** `python3 ux/27-push-ui/03-dossiers/gerar_catalogo.py` → `node ux/27-push-ui/03-dossiers/medir.mjs` → `python3 ux/27-push-ui/03-dossiers/gerar_catalogo.py` (2º passe embute as medições) → `node ux/27-push-ui/03-dossiers/gerar_badge.mjs`. O CSS combinado (`css\push-ui.css`) lê `app\web\src\styles\{ds,app,auth}.css` de **HEAD** (`git show`), não do working tree — o pacote não herda trabalho de outros cards.
- **Contagem de referência:** 8 componentes (`C71…C78`), 22 telas (+ folha de estados), 90 quadros medidos, 102 prints, 10 tokens, 15 decisões de forma, 8 registros de divergência, **0** falhas de contraste de texto / UI / alvo / overflow / aria / reduced-motion.

## Ajustes da revisão R20c (FIX-PU2)

A revisão `ux\23-revisoes\R20c-PU2-push-ui.md` (commit `aac6141`) deu **AJUSTES** ao PU2 (`645a294`): 1 Bloqueador / 4 Atritos / 4 Polimentos — `REV29-01…09`. Todos aplicados em `ux\27-push-ui\`; evidência em `evidencia\pos-fase-b\fixpu2-r20c.md`. O que mudou de forma visível:

| Achado | O que mudou no pacote |
|---|---|
| **REV29-01** (B) | Estado **A**: os 3 tipos agora saem `aria-checked="false"` + `disabled` com o **polegar à esquerda** (gerador: `tipos_group` com default dependente de `habilitados`; A passa `checked=(False,False,False)`). `medir.mjs` ganhou a asserção: em A/D os 3 tipos `aria-checked="false"` + `disabled` + polegar na metade esquerda do trilho, e todo `[role=switch]:disabled` com `aria-checked="false"`. |
| **REV29-02** (A) | Estado **C** (T=1 sem id local) passa a desenhar o **C78 «todos»**: «Você recebe avisos em 1 aparelho.» + `[Desativar em todos os aparelhos]` (singular/plural no gerador). |
| **REV29-03** (A) | Handoff §2.2 (banner bloqueado): `[Entendi]` dentro de `.push-desbloq__acoes`, junto de `[Já desbloqueei, verificar]` (`.push-banner__acoes` fica só com `[Como desbloquear]`). |
| **REV29-04** (A) | Handoff §2.1: `#conta-notif-estado` do `.push-mestre` só monta quando não bloqueado (`{!bloqueado && …}`); em D o id vive no alerta — nunca os dois. |
| **REV29-09** (A) | Nova amostra **`np-01-b-prefs-null.html`** (B com `prefs: null`, PU-23: POST ok + PUT falho): interruptor ligado, 3 tipos `disabled` + `aria-checked="false"`, `.ms-alerta` de erro `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + `[Tentar de novo]` (48). Linha na matriz `02` §4 e regra `prefs !== null` no handoff `06`. |
| **REV29-05** (P) | Contagens: 90 quadros (22 telas × 4 + 2 da folha), 102 prints (88 de tela + 12 `-rodape` + 2 da folha) + `badge-96.png`; NP-01 = **15 estados**; alturas do bloco numa base só (`corte.fim − corte.topo`). |
| **REV29-06** (P) | Comentários do delta CSS (`extensoes-push.css`): linha de estado persistente **não-live** (a única `role="status"` é o feedback) e a mesma linha `role="switch"` em A–D (`disabled` só em D). |
| **REV29-07** (P) | `04` §3: larguras de alvo por amostra conferidas com `alvos` do `medicoes.json`. |
| **REV29-08** (P) | Clone de `/conta` (`tela_conta()` do gerador): CTA «Excluir minha conta» (`ms-btn--destrutivo --48`) na `conta-perigo` + BackLink inferior «Minhas campanhas» em `.ms-auth__links` (igual a `Conta.jsx:139,144`). |

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\01-summary\resumo-ui.md
 -> L1: veredito, números, decisões de forma e o que muda para PU3/PU5

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\01-componentes-push.md
 -> C71–C78: anatomia, estados, tokens, aria, teclado e markup literal

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\02-telas-e-estados.md
 -> NP-01 (A–I + A+outros, B+outros, D expandido, I erro), NP-02 (PM-1…3 + bloqueado + erro), NP-05; matriz estado → variante

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\03-tokens-push.md
 -> 10 tokens novos, reuso e pares de contraste medidos nos 2 temas

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\04-contraste-alvos-medicoes.md
 -> o que foi medido (AA, alvos, overflow, foco, reduced-motion) e o que ficou [NV]

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\05-decisoes-e-divergencias.md
 -> D-PU2-01…15, DIV-01…08, versão usada do PU1 (80f4ae2 + R20 + FIX-PU1b), riscos

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\02-analysis\06-handoff-pu3-pu5.md
 -> handoff curto PU3/PU5: classes, tokens, markup/aria, deltas por arquivo

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\medicoes-push-ui.md
 -> saída comentada das medições (resumo, pares, por tela)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\prints\medicoes.json
 -> números brutos (resumo, pares, 90 quadros, ordem de foco, reduced-motion)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\gerar_catalogo.py
 -> gerador do CSS combinado, das 22 telas, da folha de estados, do catálogo e do dossiê

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\medir.mjs
 -> script Playwright que mede os 90 quadros e exporta os prints (inclui a asserção do estado A/D desligado — REV29-01)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\03-dossiers\badge-96.svg
 -> fonte do badge monocromático 96×96 (P1); gerar_badge.mjs gera prints\badge-96.png

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\css\extensoes-push.css
 -> delta entregável (10 tokens + C71–C78)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\index.html
 -> catálogo offline 1:1 (iframes 360/1280 × 2 temas, medições embutidas)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\27-push-ui\telas\
 -> 22 amostras standalone + _estados.html (folha C71/C72)
```
