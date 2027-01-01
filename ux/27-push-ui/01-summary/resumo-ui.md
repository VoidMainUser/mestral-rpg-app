# Resumo — PU2 · UI das notificações push (banner de permissão, cartão de preferências, estados)

- **Card:** PU2 · **Data:** 2027-01-01 · **Base:** `ux\26-push` (**FIX-PU1**, commit `c830403`, sobre `80f4ae2`) + **R20** (`REV24-xx`) · **Visual:** «Vela e tinta» (`ux\05`).
- **Veredito:** o visual das notificações push está fechado em **8 componentes novos (C71–C78)**, **22 amostras 1:1** (15 NP-01 + 5 NP-02 + 2 NP-05), **folha de estados C71/C72** e **badge 96×96 (P1)**; tudo em tokens (nenhum hex novo), 2 temas, 360×800 e 1280×720, medido em Chromium headless: **0 falhas** de contraste (texto 5,44–16,15:1; UI 3,23–11,99:1; foco 5,22–11,99:1), alvos ≥ 44 (primários 48), overflow 0, aria 0, reduced-motion 0.

## Números [V] (`03-dossiers\prints\medicoes.json`)

| Métrica | Valor |
|---|---|
| Componentes novos | 8 (`C71…C78`) |
| Telas/estados (amostras) | 22 + folha `_estados` |
| Quadros medidos (tela × viewport × tema) | 90 |
| Prints 1:1 | 102 (88 quadros de tela × 2 temas + 12 `-rodape` + 2 da folha)`*` + `badge-96.png` |
| Tokens novos | 10 (`--push-*`) |
| Falhas de contraste de texto (AA 4,5:1) | **0** (menor 5,44) |
| Falhas de contraste de UI (3:1: trilho, polegar, foco) | **0** (menor 3,23) |
| Alvos < 44 px / primários < 48 px | **0 / 0** (menor alvo 44; trilho 52×30) |
| Overflow horizontal | **0** |
| Falhas de aria/estrutura | **0** |
| Falhas de reduced-motion | **0** |
| Pares de contraste de tokens fora do AA | **0** (24 pares × 2 temas) |

`*` blocos mais altos que a viewport (base única `corte.fim − corte.topo`) → 2º print `-rodape`: **B com `prefs: null`** (360: 808 px · 1280: 711 px), **C** (360: 749 px), **D** (360: 748 px) e **D expandido** (360: 916 px · 1280: 783 px) = **12 prints** (6 quadros × 2 temas; registrado em `observacoes`).

## Decisões que definem o desenho (`D-PU2-01…15`, detalhe em `02-analysis\05`)

1. **Um controle por estado** (`D-PU2-01`, FIX-PU1/REV24-09): em **A/B/C** o controle é **a linha `role="switch"`** (48 de alvo, rótulo + trilho 52×30; em A `aria-checked="false"` e o clique pede a permissão) — **não existe** botão «Ativar notificações neste aparelho»; em **D** a mesma linha fica `disabled`. 1 parada de Tab por estado.
2. **Duas linhas, uma live** (`D-PU2-02`): `#conta-notif-estado` (`.push-este`) é a linha de estado **persistente e NÃO-live** (alvo do `aria-describedby` do interruptor); `#conta-notif-feedback` (`.push-feedback`) é **a única** região `role="status" aria-live="polite" aria-atomic="true"` do bloco (sempre no DOM; vazia em repouso; esvazia em ~8 s). (R20/REV24-08 fechado.)
3. **Prefs default = nenhum tipo ligado** (`D-PU2-03`): em A e D (sem linha de prefs) os 3 tipos aparecem **desligados e desabilitados** (`aria-checked="false"`, polegar à esquerda); em B (ativado pelo cartão) os 3 ligados; **B com `prefs: null`** (POST ok + PUT `/prefs` falho, PU-23, `REV29-09`): interruptor-mestre ligado, 3 tipos desligados e desabilitados, alerta `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + `[Tentar de novo]`; em C o exemplo mostra prefs mistas (2 ligadas, 1 desligada). O banner liga **só o tipo do momento**. (R20/REV24-01.)
4. **Interruptor nunca só por cor** (`D-PU2-04/05`): trilho 52×30 com **borda 2 px** `--cor-linha-forte` no desligado (3,57 escuro / 3,84 claro contra cartão; 3,88 / 3,27 contra a página), polegar 22 que muda de lado, `aria-checked` e linha de estado em texto. Desabilitado = borda **tracejada** + polegar `--cor-texto-desabilitado`; **o texto não rebaixa** (continua AA). No pressionado a borda do trilho sobe para `--cor-texto-2` (6,87 / 7,60).
5. **Banner no fluxo, não modal** (`D-PU2-06/07`): `.push-banner` = cartão `--cor-superficie-2` com barra esquerda `--cor-primaria`; 360 empilha [Ativar avisos] (48) e [Agora não] (44); ≥768 lado a lado à direita. Bloqueado inline usa `role="alert"` + `[Como desbloquear]` (`aria-expanded`) + `[Entendi]`. D em `/conta` usa `.ms-alerta--aviso` (tom de aviso, sem vermelho), sem `role` no estado estático.
6. **E/F/G discretos** (`D-PU2-08`): `.push-info` com barra neutra `--cor-linha-forte`, sem ícone, sem vermelho.
7. **C78 com as duas cópias** (`D-PU2-09`): «outros aparelhos» (`T>1` com id local) e «em todos os aparelhos» (`T>0` sem id local, `keep:null`). (R20/REV24-07 fechado.)
8. **NP-05** (`D-PU2-10`): reusa `.ms-banner--aviso` (`role="status"`) em `.app-banners`, [Reativar] 44 e [×] 44×44 (`aria-label="Fechar aviso"`); variante **bloqueada** (`--bloqueada`, `ativou='1'` + `denied`): sem [Reativar], `[Como desbloquear]` (C74) + `[Entendi]` no painel.
9. **Sem «desconectar este aparelho» separado, sem lista de aparelhos** (`D-PU2-11`): desligar o interruptor-mestre é desconectar; «lista de aparelhos (SES1)» está fora do v1 (`ux\26` fora de escopo).
10. **Badge P1** (`D-PU2-13`): vela branca sobre transparente, `badge-96.svg` + `prints\badge-96.png` (96×96 RGBA).

## O que muda para PU3 (artefatos + `ux\04…08`)

- Copiar os 8 componentes de `02-analysis\01-componentes-push.md` e as 22 telas de `telas\` (NP-01: A, A+outros, B, B+outros, B com `prefs: null`, C, D, D expandido, E, E sem HTTPS, F, G, H, I offline, I erro; NP-02: PM-1, PM-2, PM-3, bloqueado, erro; NP-05: reativar e bloqueada); 2 temas; 360 e 1280.
- Registrar em `ux\04` a estrutura fechada (D-PU2-01/02) e em `ux\03` §1 o estado A como **interruptor-mestre único**.
- Incorporar `PU-01…PU-56` (+ `PU-57…PU-61` do FIX-PU1, se aplicável) como AC; anotar que **E/F/G** não têm tom de erro e que o **D** estático não é live.

## O que muda para PU5 (`app\web`)

- Copiar `css\extensoes-push.css` (10 tokens + C71–C78) e o markup/aria de `02-analysis\06-handoff-pu3-pu5.md` §2.
- `Conta.jsx`: `<section class="conta-sec push-bloco" id="conta-notificacoes" aria-labelledby="conta-notif-t">` **entre «Senha» e «Sair»**, com `#conta-notif-estado` (linha persistente sem `role`) e `#conta-notif-feedback` (`role="status"`, sempre montada); **A = só o interruptor-mestre**.
- NP-02 em `Campanha.jsx` (Convites), `Combate.jsx`, `Caderno.jsx` (Sessões); NP-05 (reativar + bloqueada) em `Shells.jsx` (`Banners`, depois das faixas existentes).
- Badge: `public/icons/badge-96.png` (copiar de `03-dossiers\prints\badge-96.png`).
- Textos **exatos** do `ux\26-push\03` **corrigido pelo FIX-PU1** (ver `05` §1: C agora é «Os avisos já estão liberados neste navegador…»; E cita Edge; PM-2 exige personagem no combate).

## Ajustes da revisão R20c (`FIX-PU2`, `REV29-01…09`)

- **REV29-01 (B):** no estado **A** os 3 tipos agora saem `aria-checked="false"` + `disabled` com o polegar à **esquerda** (antes saíam `true`/direita); `medir.mjs` ganhou a asserção (A/D: 3 tipos `false` + `disabled` + polegar na metade esquerda; `[role=switch]:disabled` sempre `aria-checked="false"`).
- **REV29-02 (A):** **C** (T=1, sem id local) desenha o **C78 «todos»**: «Você recebe avisos em 1 aparelho.» + `[Desativar em todos os aparelhos]`.
- **REV29-09 (A):** nova amostra **`np-01-b-prefs-null.html`** — **B com `prefs: null`** (PU-23): interruptor-mestre ligado, 3 tipos `disabled` + `aria-checked="false"`, `.ms-alerta` de erro `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + `[Tentar de novo]` (48).
- **REV29-03/04 (A):** handoff `06` alinhado à amostra (`[Entendi]` no `.push-desbloq__acoes`; `#conta-notif-estado` só num lugar — no `.push-mestre` quando não bloqueado). **REV29-05…08 (P):** contagens (90 quadros · 102 prints · 15 estados NP-01), alturas em base única, comentários do delta CSS, larguras do `04` §3 e clone de `/conta` com «Excluir minha conta» + BackLink inferior. Detalhe: `00-index.md` → «Ajustes da revisão R20c» e `evidencia\pos-fase-b\fixpu2-r20c.md`.

## Aberturas / limites

- **FIX-PU1** (`c830403`) fechou a estrutura e a copy usadas aqui; se o PU3 mudar algum literal, o **layout** não muda.
- `[NV]`: leitor de tela real, zoom 200%, aparelhos físicos, notificação do SO real (o desenho do SO é do sistema; o badge é monocromático).
