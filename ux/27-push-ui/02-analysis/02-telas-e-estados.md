# 02 · Telas e estados — NP-01 (A–I), NP-02 (PM-1…3 + bloqueado + erro), NP-05

- **Card:** PU2 · **Data:** 2027-01-01 · **Fonte dos estados:** `ux\26-push\02-analysis\02-fluxos-e-estados.md` §2 + `01-onde-vive…` §3 + **R20** (REV24-01, -07, -08, -09, -14).
- **Amostras:** `telas\*.html` (21) — standalone, `?tema=claro|escuro`, botão de tema vivo, `[Como desbloquear]` expande/recolhe (Esc recolhe). **Catálogo:** `index.html` §4 (iframes 360×800 e 1280×720 × 2 temas).

## 1 · NP-01 — bloco «Notificações» em `/conta` (14 amostras)

Estados derivados de `S` (suporte) → `Notification.permission` → `GET /api/push/status` → `pushManager.getSubscription()` + `localStorage['mestral.push.id']` + **`prefs` presente ou nulo** (REV24-01). O bloco entra **entre «Senha» e «Sair»** no `AuthShell largo` (sem rota nova). `T` = `aparelhos.total`.

| Variante | Amostra | S | P | C | A (local) | T | Prefs | Controle-mestre | Tipos | C78 |
|---|---|---|---|---|---|---|---|---|---|---|
| **A** | `np-01-a.html` | ok | default | true | não | 0 | **null** | linha `role=switch` **desligada** (único controle; clique pede a permissão) | 3 desligados + `disabled`, nota T=0 | — |
| **A + outros** | `np-01-a-outros.html` | ok | default | true | não | 2 | definidas (3 on) | linha desligada | 3 habilitados | «Você recebe avisos em 2 aparelhos.» + `[Desativar em todos os aparelhos]` |
| **B** | `np-01-b.html` | ok | granted | true | sim | 1 | definidas (3 on) | linha `role=switch` ligada | 3 habilitados, ligados | — |
| **B + outros** | `np-01-b-outros.html` | ok | granted | true | sim | 3 | definidas | linha ligada | 3 habilitados | «Você também recebe avisos em 2 outros aparelhos.» + `[Desativar nos outros aparelhos]` |
| **C** | `np-01-c.html` | ok | granted | true | não | 1 | **mistas** (vez on · sessão off · convite on) | linha **desligada** | 3 habilitados (refletem prefs) | — |
| **D** | `np-01-d.html` | ok | denied | true | — | 0 | null | linha `disabled` (`aria-checked=false`) + alerta de aviso com a linha de bloqueio + `[Como desbloquear]` (recolhido) | 3 desligados + `disabled` | — |
| **D expandido** | `np-01-d-expandido.html` | ok | denied | true | — | 0 | null | idem + painel aberto (instrução Chrome/Edge; `[Já desbloqueei, verificar]`) | idem | — |
| **E** | `np-01-e.html` | sem suporte | — | — | — | — | — | ausente | ausentes | — |
| **E sem HTTPS** | `np-01-e-http.html` | `!isSecureContext` | — | — | — | — | — | ausente («Neste navegador não dá para receber avisos do Mestral.») | ausentes | — |
| **F** | `np-01-f.html` | ios-sem-pwa | — | — | — | — | — | ausente (título + instrução de instalação) | ausentes | — |
| **G** | `np-01-g.html` | ok | — | false | — | — | — | ausente | ausentes | — |
| **H** | `np-01-h.html` | (carga) | — | — | — | — | — | `role="status" aria-busy` «Carregando notificações» + esqueleto de 2 linhas | — | — |
| **I offline** | `np-01-i.html` | ok | — | — | — | — | — | `.ms-alerta` `role="alert"`: «Sem conexão» / «Abrir as notificações precisa de conexão.» / `[Tentar de novo]` (48) | — | — |
| **I erro 5xx** | `np-01-i-erro.html` | ok | — | — | — | — | — | idem: «Não consegui abrir suas notificações» / «Tente de novo em instantes.» / `[Tentar de novo]` | — | — |

**Linha de estado persistente (`.push-este`, NÃO-live)** por variante:
- A / A+outros → «Avisos desligados neste aparelho.»
- B / B+outros → «Avisos ativos neste aparelho.»
- C → «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.» (**REV24-14**)
- D → «Os avisos estão bloqueados neste navegador.» (dentro do `.ms-alerta--aviso`, `id="conta-notif-estado"`)

**Região de feedback (`#conta-notif-feedback`, `.push-feedback`, `role="status"` — FIX-PU1)**: uma só por bloco, sempre montada, vazia em repouso, **esvazia depois de ~8 s** ou quando a próxima ação começa. Recebe a mensagem transitória de sucesso depois do `fetch` resolver («Avisos ativados neste aparelho.», «Avisos desativados neste aparelho.», ««É sua vez» ligado.», «Não consegui salvar. Nada mudou. Tente de novo.»). O texto é do PU1/FIX-PU1 — o layout só reserva o lugar (linha de 1 frase com barra `--cor-sucesso` quando preenchida; ver `#c71` do catálogo, exemplo ««É sua vez» ligado.»).

**Onde o bloco cai na dobra [V]** (rolagem até o bloco no print): 360×800 → bloco começa no topo do scroller (y≈64) e tem 643 (B) a 924 (D expandido) px de altura; 1280×720 → 568 (B) a 791 (D expandido). Em A–C o bloco cabe inteiro na viewport depois da rolagem; **D (360: 756 px)** e **D expandido (360: 924 · 1280: 791)** passam da viewport → 2º print `-rodape` (6 prints).

## 2 · NP-02 — banner contextual (5 amostras)

| Momento / estado | Amostra | Tela | Título (h2, `id=push-pm-t`) | Frase |
|---|---|---|---|---|
| **PM-1** mestre, após enviar convite | `np-02-pm1.html` | Campanha → Convites (`ms-aba` Mesa; StatusBanner de sucesso «Convite enviado para bia@exemplo.com.br» antes do banner) | «Avisar quando aceitarem o convite?» | «Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta.» |
| **PM-2** jogador, combate ativo | `np-02-pm2.html` | Combate (`aria-current` em Combate, papel Jogador) | «Avisar quando for sua vez?» | «Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.» |
| **PM-3** jogador, sessão marcada | `np-02-pm3.html` | Caderno → Sessões | «Avisar quando marcarem sessão?» | «Mandamos um aviso quando o mestre marcar ou mudar uma sessão da mesa. Dá para desligar depois em Sua conta.» |
| **Bloqueado inline** (negou no prompt) | `np-02-bloqueado.html` | Combate (PM-2) | «Os avisos estão bloqueados neste navegador.» (`role="alert"`) | `[Como desbloquear]` (expandido no print) + `[Entendi]` + instrução do navegador + `[Já desbloqueei, verificar]` |
| **Erro de rede** | `np-02-erro.html` | Combate (PM-2) | idem PM-2 | banner continua; primário = **[Tentar de novo]** (`aria-label` «Ativar avisos neste aparelho»); `.ms-alerta` de erro (`role="alert"`): «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» |

**Posição:** primeiro elemento do conteúdo da tela do momento — **depois** do `kicker` + `h1` (+ `meta`) e **antes** do corpo; no PM-1, depois do `StatusBanner` de confirmação do convite (o banner não compete com o retorno da ação). Mesma largura da coluna (`.app-col`, máx. 880 px). Em 360 o `h1`/`meta` do corpo ficam logo acima do banner; nada empurra a viewport (sem overflow).

**Geometria [V]:** banner 360 = 328×240 (PM-1 é ~296); 1280 = 880×143. Botões: 360 empilhados (primário 48 em cima, `[Agora não]` 44); 1280 lado a lado à direita.

**Estados de copy (não desenhados como tela, especificados):** ativado → banner some e a tela mostra `role="status"` «Avisos ativados neste aparelho.»; prompt fechado sem escolha → banner continua, nada muda; `429` → «Muitas tentativas. Aguarde {N} s e tente de novo.»; offline → «Isto precisa de conexão. Nada mudou.».

## 3 · NP-05 — faixa «Este aparelho parou de receber avisos» (1 amostra)

| Amostra | Tela | Conteúdo | Alvos [V] |
|---|---|---|---|
| `np-05.html` | Mesa (Campanha) — dentro de `.app-banners` (`#banners`), depois de offline/WS/limite e antes de «nova versão» | `role="status"`: «Este aparelho parou de receber avisos.» · `[Reativar]` (`aria-label` «Reativar avisos neste aparelho») · `[×]` (`aria-label` «Fechar aviso») | `Reativar` 90×44 · `×` 44×44 (360 e 1280); faixa 360×91 (2 linhas) · 1280×61 |

Aparece sem mover foco; some sem mover foco. Variante bloqueada: texto de bloqueio + `[Como desbloquear]` (sem `[Reativar]`), painel inline com `[Entendi]` para dispensar na sessão (FIX-PU1/REV24-10).

## 4 · Matriz estado → variante (cliente decide em `/conta`)

```
S = ios-sem-pwa ................ → F (C76; instrução de instalação; iPhone/iPad)
S = sem-suporte ................ → E (C76; 1 frase; inclui !isSecureContext / iPad UA desktop → F)  [REV24-15]
C = false ....................... → G (C76; 1 frase; sem botão)
P = denied ...................... → D (linha disabled + aviso + C74)
P = default:
   T = 0 ......................... → A (interruptor-mestre desligado + tipos disabled + nota T=0)
   T > 0 ......................... → A+outros (interruptor desligado + tipos habilitados + C78 «todos» se id local ausente)
P = granted:
   A(local) = não, T = 0 ........ → C (linha desligada + tipos disabled + nota T=0)   [não desenhado à parte]
   A(local) = não, T > 0 ........ → C (amostra: prefs mistas; C78 «outros» se id local presente, «todos» se ausente)
   A(local) = sim, T = 1 ........ → B
   A(local) = sim, T > 1 ........ → B+outros
(carga) .......................... → H (carregando) ; falha de carga → I offline / I 5xx / 429
```

**Prefs (REV24-01):** `prefs: null` (sem linha) → **nenhum tipo ligado** → os tipos aparecem desligados (`aria-checked="false"`). Ativação **pelo cartão** salva `{true,true,true}` (B com 3 ligados); ativação **pelo banner** salva **só o tipo do momento** (B com 1 ligado — mesmo componente, só muda `aria-checked` e o feedback; não há amostra dedicada).

## 5 · Mapa amostra → print → catálogo

| Amostra | Print (360/1280 × 2 temas) | Catálogo | Observação |
|---|---|---|---|
| `np-01-a` | `np-01-a-360--escuro/claro.png` · `-1280--…` | §4 NP-01 | interruptor desligado + tipos disabled + nota T=0 |
| `np-01-a-outros` | `np-01-a-outros-…` | §4 | C78 «todos» |
| `np-01-b` | `np-01-b-…` | §4 | 643 px (360) |
| `np-01-b-outros` | `np-01-b-outros-…` | §4 | C78 «outros» |
| `np-01-c` | `np-01-c-…` | §4 | copy REV24-14; prefs mistas |
| `np-01-d` | `np-01-d-…` (+ `-rodape` 360) | §4 | aviso (sem `role` estático) |
| `np-01-d-expandido` | `np-01-d-expandido-…` (+ `-rodape` 360 e 1280) | §4 | painel aberto |
| `np-01-e` / `-e-http` / `-f` / `-g` | `np-01-e-…`, `np-01-e-http-…`, `np-01-f-…`, `np-01-g-…` | §4 | `.push-info` (E com e sem HTTPS) |
| `np-01-h` | `np-01-h-…` | §4 | esqueleto |
| `np-01-i` / `-i-erro` | `np-01-i-…`, `np-01-i-erro-…` | §4 | `.ms-alerta` erro |
| `np-02-pm1/2/3` | `np-02-pm*-…` | §4 (+2 iframes 360 em §3) | banner |
| `np-02-bloqueado`, `np-02-erro` | `np-02-bloqueado-…`, `np-02-erro-…` | §4 | alerta |
| `np-05` / `np-05-bloqueado` | `np-05-…`, `np-05-bloqueado-…` | §4 | faixa (reativar e bloqueada) |
| `_estados` | `estados-c71-1100--escuro/claro.png` (1100×841 full page) | §2 | C71/C72 estados |

**Total de prints:** 92 PNG 1:1 (86 quadros × 2 temas + 6 `-rodape` + 2 da folha de estados) + `badge-96.png` (96×96 RGBA). Em `index.html` §4 os quadros são `iframe` na largura real (as media queries e o `@container` do app valem dentro do quadro).
