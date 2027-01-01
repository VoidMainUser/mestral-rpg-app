# IB4 · Implementação — barra de topo (engrenagem real, sol/lua, ?), tema global e «< Mesa» nas configurações + e2e

- **Card:** `t_cb625345` (IB4) · **Data:** 2026-12-31 · **Base:** `183c5b2` (HEAD ao começar). **Commit local, sem push.**
- **Contrato:** `ux\24-barra-topo-icones` (IB1: taxonomia, rótulos, ordem, tema, «< Mesa», TO-01…TO-33) + `ux\25-barra-topo-icones-ui` (IB2/FIX-IB2: sprite `#i-engrenagem`/`#i-sol`/`#i-lua`/`#i-ajuda`, `css\extensoes-topo.css`, C66/C67/C69/C70, tokens) + `ux\04…08` (IB3/FIX-IB3).
- **Destino:** `app\web\` (+ `app\e2e\`), esta evidência. Original `web\` intocado; `app\server\` intocado; sem `kanban_create`.
- **Rolagem de `/conta` (IB5):** já corrigida em `8860e12` (FIX-IB5) antes deste card — **não foi tocada**; a suíte completa (incluindo `16-rolagem`, 8/8) foi reexecutada e confirma que continua ok.

---

## 1 · O que mudou (arquivos)

| Arquivo | O que mudou |
|---|---|
| `app\web\index.html` | 4 `<symbol>` trocados pelos do IB2 (`03-dossiers\sprite-topo.svg`): `#i-engrenagem` (coroa de 8 dentes + furo, `fill-rule=evenodd`, sem raios), `#i-sol` (disco `r=4.2` cheio + 8 raios `stroke-width=2`), `#i-lua` (crescente cheio), `#i-ajuda` (`?` em círculo `r=9.4` + ponto cheio). `#i-seta-esquerda` mantido. Novo `<link rel="stylesheet" href="/src/styles/topo.css">` **depois** de `ds.css/app.css/auth.css/landing.css`. |
| `app\web\src\styles\topo.css` | **Novo.** Delta do IB2 literal (`ux\25\css\extensoes-topo.css`): tokens `--icone-topo: 24px`, `--esp-topo: var(--esp-2)`, `--faixa-subabas-visivel: 45px`; **C66** `.ms-topo-btn` (44×44, glifo 24, raio 10, estados repouso/hover/pressionado/foco, `aria-current="page"` = fundo + borda + **barra 16×3** `::after`, `prefers-reduced-motion` desliga a transição); **C67** `.app-cab{ gap:6px }` + `.app-cab__acoes` (gap 8) + hover do `← Campanhas` 0,3,0; **C69** `.voltar-mesa` + `scroll-margin-top: calc(45px + 8px) = 53px` no `h1`/kicker/`.cab-tela`; **C70** margem do botão de tema no shell público/conta. |
| `app\web\src\theme.js` | Assinatura única: `assinarTema(fn)` (entrega o atual na inscrição, retorna cleanup) + `notificar` em `definirTema` (depois de gravar/aplicar; `localStorage` e `tema-trocando` de 320 ms mantidos; `try/catch` mantido → TO-16). `temaAtual()` inalterado. |
| `app\web\src\components\Shells.jsx` | `useTema()` (hook via `assinarTema`); `AnuncioTema` (região viva `aria-live="polite"` + `span.ms-sr`, anuncia **uma vez por troca** com as frases do IB1, nada no carregamento); `BotaoTema` = `<button class="ms-topo-btn ms-topo-btn--tema pub-tema" data-btn-tema>` com `<Icon s={24}>` (lua no escuro, sol no claro), `aria-label` = ação, `title` = literal única do IB1, hoje em `Shells.jsx:55`, **sem `aria-pressed`**; `CampaignShell`: papel só quando conhecido (`camp.papel`), `<div class="app-cab__acoes">` com **tema → Ajuda → ⚙** (`aria-label="Configurações da campanha"`, antes «Campanha»), `aria-current="page"` derivado de `rotaAtualPath()` (nunca da prop `aba`); `VoltarLink` aceita `ariaLabel` e `className`. |
| `app\web\src\screens\Ajuda.jsx` | Usa `useTema()` (sync com o botão do topo nos dois sentidos; segmented com `aria-pressed` e `#tema-status` mantidos); `origem='campanha'` normaliza a origem **inteira**: texto «Mesa», destino `/c/:id/mesa` e `aria-label="Voltar para a Mesa"` (REV16-01); nas 5 abas `aria-label="Voltar para {aba}"`. |
| `app\web\src\screens\Campanha.jsx` | Componente `MesaVoltar` (`VoltarLink className="voltar-mesa"`, texto «Mesa», `aria-label="Voltar para a Mesa"`, `to=/c/:id/mesa`) como **primeiro filho do conteúdo** em: Membros (carregando, erro, principal — M e J), Convites (carregando, principal), Ajustes (offline, carregando, principal) = 8 retornos. Nota dos Ajustes cita o botão de tema do topo. |
| `app\web\test\ib4-topo.test.jsx` | **Novo.** 16 testes: sprite/CSS (engrenagem distinta do sol, `topo.css` por último, alvo 44/glifo 24/barra de atual/reduced-motion/`scroll-margin` 53); `assinarTema`; `BotaoTema` (ícone/aria/title/localStorage/anúncio sem `aria-pressed`); `PublicShell` só com tema; shell da campanha (3 botões na ordem, labels, `aria-current` por pathname — Ajuda com `aba='campanha'` **não** marca o ⚙, papel omitido no carregamento); «< Mesa» primeiro no `<main>` em Membros M/J, Convites, Ajustes (carregando/erro/offline) e ausência nas 5 abas; `VoltarLink` com `ariaLabel/className`; Ajuda (origem `campanha` → `/mesa`, origem `ficha` → `/ficha`, sync topo ↔ segmented). |
| `app\e2e\tests\17-icones-topo.spec.mjs` | **Novo.** 4 testes × 2 projetos: (1) mestre Mesa — 3 botões na ordem tema → Ajuda → ⚙, 4 alvos ≥44, gaps ≥8, 0 overflow, título 80+ trunca com `…`, sem `aria-label="Campanha"`, glifos com bbox > 0, tema alterna/grava/`meta theme-color`/anúncio/`reload` persistente e volta; (2) mestre configurações — ⚙ `aria-current` em `/campanha`, «< Mesa» primeiro/acima das sub-abas/não sticky/`href=/c/:id/mesa`, clicar volta à Mesa; Ajuda aberta do ⚙ — `?` atual, ⚙ **não** atual, `VoltarLink` «Mesa» → `/c/:id/mesa`; (3) jogador — barra idêntica, papel «Jogador» (após chegar), ⚙ abre Membros sem sub-abas, «< Mesa», tema alterna, volta à Mesa; (4) sprite — engrenagem com dentes+furo sem raios × sol disco+raios × lua × `?`, todos com bbox > 0, `use` do ⚙ = `#i-engrenagem` e do `?` = `#i-ajuda`. |
| `app\e2e\package.json` | `"test": "playwright test"` adicionado (o card pede `npm test` em `app\e2e`; antes só existia `npm run e2e`). |

**Não tocado:** `app\server\`, `ux\`, `web\` do original, `dist/` (não versionado — o build é gerado no e2e via `npm run build`), CSS da Mesa (`.mesa-corpo`/`.mesa-feed`), `router.js` (nenhuma rota nova).

---

## 2 · Medições reais (Chromium, `npm test` do e2e — saída `IB4TOPO`)

Cabeçalho da campanha com o nome semeado («Mesa E2E»), 2 projetos, tema escuro (o claro é medido no teste 1: `data-tema="claro"`, `meta theme-color #ece3d0`, ícone `#i-sol`, anúncio).

| | 360×800 | 1280×720 |
|---|---|---|
| `.app-cab` | 360 × 56 | 1280 × 56 |
| ← Campanhas | x 8, 44×44 | x 16, 126×44 |
| Tema | x 204, 44×44 | x 1116, 44×44 |
| `?` Ajuda | x 256, 44×44 | x 1168, 44×44 |
| ⚙ Configurações | x 308, 44×44 | x 1220, 44×44 |
| Respiro entre os 3 | 8 / 8 | 8 / 8 |
| Overflow horizontal | **0** | **0** |
| Glifos (bbox do `<use>`) | lua 16×16 · `?` 19×19 · ⚙ 20×20 | idem |
| Nome de 200+ caracteres injetado no `b` | trunca (`scrollWidth > clientWidth`), `text-overflow: ellipsis`, `white-space: nowrap`, 0 overflow, 4 alvos dentro da viewport | idem |

Os números batem com os do IB2 (`ux\25\02-analysis\02-botao-e-barra-topo.md` §2: x 204/256/308 e 1116/1168/1220; gaps 8; altura 56). Contrastes AA vêm dos tokens medidos pelo IB2 (ícone 8,85/9,77; hover 13,01/17,14; pressionado 11,21/12,54; atual 6,97/5,33; foco 11,05/6,12) e não foram recalculados aqui.

---

## 3 · Critérios TO (onde cada um foi verificado)

| TO | Verificação |
|---|---|
| TO-01 | e2e 17 sprite (`A10.15` + `evenodd` + furo `M9.15 12`, sem `M12 3v3/A circle`) + `use` do ⚙ = `#i-engrenagem`; unidade `ib4-topo` sprite |
| TO-02 | `[NV]` — MED-5S (5 pessoas) é do IB6; prints 1:1 estão em `ux\25\03-dossiers\prints` |
| TO-03/04 | e2e 17: ícone `#i-lua` no escuro → `#i-sol` no claro (botão e shell do jogador); unidade `BotaoTema` |
| TO-05 | e2e 17: `?` → `/c/:id/ajuda` (nome «Ajuda»), ⚙ → `/c/:id/campanha` (nome «Configurações da campanha») |
| TO-06/10 | e2e 17 medição `IB4TOPO` (3 botões, ordem, 44×44, gaps 8, 0 overflow, truncamento) |
| TO-07 | unidade `PublicShell` (1 botão de tema, 0 `?`/⚙); e2e 08 (tema em `/entrar`) passa; e2e 12 (`/conta`) passa, mas **não exercita** o tema — a cobertura de tema em `/conta` e no shell público (`/campanhas`) foi acrescentada depois pelo FIX-IB4 (R18/REV20-01, teste 5 de `17-icones-topo.spec.mjs`) |
| TO-08 | e2e 17 jogador (barra idêntica, ⚙ → Membros sem sub-abas, «< Mesa» volta) |
| TO-09 | e2e 17 (⚙ atual em `/campanha`; Ajuda: `?` atual e ⚙ **não** atual); unidade testa também `/convites` e `/ajustes` |
| TO-11 | unidade (papel omitido com `carregando:true`/`papel:null`, título «Campanha»); e2e 17 jogador espera o `<small>` virar «Jogador» |
| TO-12/13 | e2e 17: clique → `data-tema`, `localStorage['mestral.tema']`, `meta theme-color`, sem navegação; `reload` mantém claro |
| TO-14 | unidade Ajuda (topo ↔ segmented nos dois sentidos, `#tema-status` acompanha); e2e 07 (segmented → reload) passa |
| TO-15 | unidade + e2e: `aria-label` de ação, `title` literal, sem `aria-pressed`, anúncio `[data-anuncio-tema]` «Tema claro ativado — vale só neste aparelho.» / «Tema escuro ativado (padrão) — vale só neste aparelho.», vazio no carregamento |
| TO-16 | `theme.js` mantém `try/catch` em `localStorage`; alterna em `data-tema` na sessão |
| TO-17/18 | e2e 17 (Membros M: primeiro no `.app-col`, acima da tablist, `position` não `sticky`, `href=/c/:id/mesa`, click volta; J também); unidade cobre Convites/Ajustes carregando/erro/offline |
| TO-19 | e2e 17 (Ajuda aberta do ⚙ → `VoltarLink` texto «Mesa», `aria-label="Voltar para a Mesa"`, `href=/c/:id/mesa`); unidade (origem `ficha` → `/ficha`, `aria-label="Voltar para Ficha"`) |
| TO-20 | unidade: nenhuma das 5 abas tem `MesaVoltar`/`voltar-mesa`/`ariaLabel`; Ajuda não ganha «< Mesa» |
| TO-21/22 | unidade: ordem DOM `Voltar para Campanhas → Mudar para o tema claro → Ajuda → Configurações da campanha`; e2e 17 confere os 4 labels e a ausência de `aria-label="Campanha"` |
| TO-23 | `topo.css` (reduced-motion, `:focus-visible` 2px, estado atual com barra além de cor) + contrato de unidade |
| TO-24 | `[NV]` — leitor de tela real (NVDA/VoiceOver/TalkBack) |
| TO-25…TO-30 | IB5 (`8860e12`); reexecutado: `16-rolagem` 8/8 na suíte completa, 236/236 OK |
| TO-31/32 | suíte completa 156/156; unidade (3 botões presentes no carregamento/erro; offline do shell coberto por 08/16) |
| TO-33 | unidade + e2e: `0` `aria-label="Campanha"`; strings dos rótulos/`title`/anúncio conferidas por asserção exata |

---

## 4 · Testes (executados de verdade)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (unidade/jsdom) | `cd app\web && npm test` | **20 arquivos, 207 testes passaram** (19/191 → 20/207: +16 em `test/ib4-topo.test.jsx`) |
| E2E novo | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/17-icones-topo.spec.mjs` (build fresco por `npm run build` antes) | **8 passed (4 testes × 2 projetos) em 19,9 s** — 0 falhas, 0 retries |
| E2E afetados | `… npx playwright test tests/07-biblioteca-tema-offline.spec.mjs tests/08-beta-q2.spec.mjs tests/12-conta-membros-sessao-og.spec.mjs tests/14-convite-email.spec.mjs` | **46 passed (23 testes × 2) em 1,9 min** |
| E2E suíte completa | `cd app\e2e && E2E_SKIP_BUILD=1 npm test` (script `test` novo; build fresco de `app\web` antes) | **156 passed (78 testes × 2 projetos) em 14,6 min** — 0 falhas, 0 flaky, incluindo `16-rolagem` 8/8 e `17-icones-topo` 8/8 |
| Server | não tocado | — |

**Regressão de antes/depois:** o sprite antigo (`M12 8a4 4…` + 8 traços radiais) e o `⚙` com `aria-label="Campanha"` fariam falhar `ib4-topo.test.jsx` (sprite/labels) e o e2e 17; o header sem `BotaoTema` falharia a contagem de 3 controles e `.../Mudar para o tema claro`; a Ajuda com `origem='campanha'` apontando para `/c/:id/campanha` falharia `href === /c/:id/mesa`.

---

## 5 · Não verificado / ressalvas

- **Google real:** `[NV]` — o login Google continua coberto só pelo stub (`10-google-stub.spec.mjs`, não alterado); nada no tema/topo depende do Google.
- **Leitor de tela real (TO-24):** `[NV]` — NVDA/VoiceOver/TalkBack não disponíveis aqui; a região viva é `aria-live="polite"` + `aria-atomic="true"` em `span.ms-sr` (sem `role="status"` para não colidir com as regiões `status` das telas — os rótulos/atributos foram verificados por DOM/asserções).
- **MED-5S (TO-02):** `[NV]` — rodada com 5 pessoas é do IB6; prints 1:1 dos 5 símbolos estão no pacote do IB2/FIX-IB2.
- **Safari/iOS/Android reais, alto contraste, zoom 200%:** `[NV]` — só Chromium/Playwright (desktop 1280×720 e emulação mobile 360×800, `isMobile`/`hasTouch`).
- **`prefers-reduced-motion` em dispositivo real:** coberto por CSS (`@media (prefers-reduced-motion: reduce)` em `topo.css` + regra global do DS); não emulado em runtime.
- **Rolagem de `/conta`:** **não** mexida (já corrigida pelo IB5 em `8860e12`); a suíte completa reconfirmou `16-rolagem` 8/8 (236/236 OK).
- **`dist/`:** não versionado no repo (`git ls-files app/web/dist` vazio); o e2e roda `npm run build` em `global-setup` (neste card o build foi feito antes e reusado com `E2E_SKIP_BUILD=1`).
- **`app\e2e\README.md`:** a tabela de specs já estava desatualizada antes deste card (7 arquivos listados × 16 existentes); não foi editada para não ampliar o diff — o spec novo está documentado no cabeçalho do próprio `17-icones-topo.spec.mjs` e nesta evidência.

---

## SOURCES (navegação)

```
ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md → contrato de rótulos/ordem/tema/< Mesa (DT-01…DT-07)
ux\24-barra-topo-icones\02-analysis\04-fluxos-estados-copy-acessibilidade.md → F-01…F-08, strings (anúncio do tema, §3)
ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md → TO-01…TO-33 (16 P0 / 17 P1)
ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md → §7 deltas por arquivo:linha (comportamento)
ux\25-barra-topo-icones-ui\02-analysis\02-botao-e-barra-topo.md → C66/C67/C70 e geometria 360/1280 medida
ux\25-barra-topo-icones-ui\02-analysis\07-handoff-ib3-ib4.md → §2 passos do IB4 (implementados)
ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg → os 5 <symbol> colados em app\web\index.html
ux\25-barra-topo-icones-ui\css\extensoes-topo.css → delta colado em app\web\src\styles\topo.css
app\web\src\theme.js → assinarTema/notificar (IB4)
app\web\src\components\Shells.jsx → useTema, AnuncioTema, BotaoTema, CampaignShell (3 botões, aria-current por pathname), VoltarLink
app\web\src\screens\Ajuda.jsx → sync de tema + normalização de origem (campanha → Mesa)
app\web\src\screens\Campanha.jsx → MesaVoltar nos 8 retornos das configurações
app\web\test\ib4-topo.test.jsx → 16 testes de unidade do contrato
app\e2e\tests\17-icones-topo.spec.mjs → 4 testes × 2 projetos (medições IB4TOPO)
evidencia\pos-fase-b\ib5-scroll-conta.md → IB5 (rolagem de /conta, não tocada aqui)
```
