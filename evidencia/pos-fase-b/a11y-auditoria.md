# A11Y1 · Auditoria de acessibilidade automatizada — Mestral RPG

**Veredito:** **APROVADO COM RESSALVAS** — 0 bloqueadores · 4 atritos (A11Y-01…04) · 3 polimentos (A11Y-05…07).
A base é sólida: axe-core sem violações em **21 das 23 rotas**, **0 overflow no zoom 200 %**, **0 alvo < 44 px**, **0 animação/transição com `prefers-reduced-motion: reduce`** e **0 falha de contraste** em 92 execuções (2 temas × 2 viewports). Os atritos estão concentrados em **nome acessível vs. texto visível** (WCAG 2.5.3), **falta de `<h1>` na Mesa** e **`aria-current` duplicado na Ajuda**.

- **Card:** A11Y1 (t_3f62f89a)
- **Data da execução:** 31/12/2026 23:43 → 01/01/2027 00:20 (America/Sao_Paulo)
- **Código auditado:** build fresco do `app/web` + servidor real (`app/server`) com **DB temporário** e seed determinístico por API. HEAD no início da execução: **`f900f4d`** (working tree com alterações de outros cards em andamento — ver §1.1). O HEAD avançou durante a verificação (`00c3f41` → `6d65e55`), mas **nenhum arquivo de tela/estilo/componente citado mudou** entre `f900f4d` e `6d65e55` (`git diff` vazio para `app/web/src/{screens,styles,components,App.jsx}`) — as linhas citadas continuam válidas.
- **Sem código de produto:** scripts, JSONs brutos e screenshots ficaram **fora do repo**, em `scratch/a11y/` (profil qa-engineer). Só este relatório entra no commit.

## Números

| Métrica | Valor |
|---|---|
| Rotas auditadas | **23** (`23 × 2 viewports × 2 temas = 92` execuções axe) |
| Violações axe-core (nós) | **36** em 6 execuções · **2 regras** (`label-content-name-mismatch` serious/WCAG 2.5.3; `page-has-heading-one` moderate/best-practice) |
| Resultados incompletos do axe (revisados à mão) | 24 nós (12 `color-contrast`, 8 `label-content-name-mismatch`, 4 `aria-prohibited-attr`) — todos **esclarecidos** (§9) |
| Alvos interativos < 44 px | **0** (46 combinações rota × viewport; nas amostras medidas o piso é 44 × 44) |
| Overflow horizontal a 200 % (640 × 360) | **0** rota/tema (46 execuções); 0 texto cortado |
| `prefers-reduced-motion: reduce` | **0** animação / **0** transição em 23 rotas |
| Stops de Tab sem anel de foco | **0** (92 execuções; anel consistente `outline: solid 2px #9bd4ff` no escuro) |
| Contraste por tokens | 90 pares calculados, 87 passam; 3 "falham" por razão e **nenhum é texto em uso real** (§8) |
| Achados | 0 Bloqueador · 4 Atrito · 3 Polimento |

---

## 1. Escopo e método

### 1.1 Ambiente

- **App real**: `npm run build` (Vite + PWA) de `app/web` servido por `app/server/src/server.js` com `DATA_DIR` temporário (mkdtemp), `NODE_ENV=e2e`, mailer em memória, porta efêmera, subido por `app/e2e/helpers/supervisor.mjs` (mesmo caminho da suíte E2E versionada).
- **Seed determinístico via API pública** (sem atalhos): `/api/auth/setup` → campanha → convite por e-mail → aceite (jogador) → campanha temporária p/ visitante → aceite → exclusão da temporária (visitante com 0 campanhas). Papéis: `anon`, `gm` (mestre, 1 campanha "Mesa A11Y", 1 membro), `visitor` (conta sem campanha).
- **Ferramentas**: Node 22.22.3 (Windows 11), Chromium via `@playwright/test` 1.66.1, **axe-core 4.14.1** (instalado **só em scratch**, injetado por `addInitScript` — o app é auditado com a **CSP ativa**; `page.addScriptTag` inline é bloqueado por `script-src 'self'`).
- **axe**: `runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] }` (WCAG 2.0/2.1/2.2 A+AA + boas práticas), `resultTypes: ['violations','incomplete']`. Inclui `target-size` (WCAG 2.5.8 AA).
- **Temas**: escuro (padrão, `:root`) e claro (`data-tema="claro"` via `localStorage['mestral.tema']='claro'` antes do primeiro script — `addInitScript`, exercitando `/tema.js`). O tema aplicado foi conferido no DOM (`data-tema`) em todas as 92 execuções.
- **Viewports**: `1280×720` e `360×800` (`isMobile`+`hasTouch` no 360, como na suíte E2E).
- **Pronto-para-medir**: splash dispensado, espera do `<h1>` visível, espera do esqueleto `role=status` sumir, 600 ms de settle. (O splash de 1×/sessão é `#splash`; quando presente não é auditado.)
- **Nota sobre o working tree**: a execução ocorreu enquanto outros cards tinham alterações não commitadas (servidor/push, `main.jsx`, `viewport.js`). O build usado foi o do working tree naquele momento; o relatório cita apenas arquivos de `screens/`, `components/` e `styles/` que não mudaram depois. Reexecutar é barato (§11).

### 1.2 Rotas (23)

| # | id | Caminho | Papel | Observação |
|---|---|---|---|---|
| 1 | `landing` | `/` | anon | landing deslogada |
| 2 | `entrar` | `/entrar` | anon | |
| 3 | `criar-conta` | `/criar-conta` | anon | |
| 4 | `esqueci-senha` | `/esqueci-senha` | anon | (rota real é `/esqueci-senha`; `/esqueci` não existe) |
| 5 | `documentos` | `/documentos` | anon | |
| 6 | `privacidade` | `/privacidade` | anon | |
| 7 | `termos` | `/termos` | anon | |
| 8 | `licenca` | `/licenca` | anon | |
| 9 | `convite-invalido` | `/convite/token-invalido-que-nao-existe-000` | anon | estado "Este convite não vale mais" |
| 10 | `404` | `/rota-que-nao-existe` | anon | |
| 11 | `conta` | `/conta` | gm | |
| 12 | `conta-excluir` | `/conta/excluir` | gm | |
| 13 | `conta-definir-senha` | `/conta/definir-senha` | gm | |
| 14 | `campanhas` | `/campanhas` | gm | 1 campanha |
| 15 | `campanhas-vazia` | `/campanhas` | visitor | estado vazio ("Nenhuma campanha ainda") |
| 16 | `mesa` | `/c/:id/mesa` | gm | **Mesa** |
| 17 | `campanha-membros` | `/c/:id/campanha` | gm | Membros |
| 18 | `campanha-convites` | `/c/:id/campanha/convites` | gm | Convites |
| 19 | `campanha-ajustes` | `/c/:id/campanha/ajustes` | gm | Ajustes |
| 20 | `ajuda` | `/c/:id/ajuda` | gm | **Ajuda** |
| 21 | `biblioteca` | `/c/:id/biblioteca` | gm | Biblioteca/catálogo (PT ligado por padrão) |
| 22 | `catalogo-pt-prone` | `/c/:id/biblioteca/catalogo/conditions/prone` | gm | registro do catálogo com overlay PT-BR |
| 23 | `catalogo-pt-fireball` | `/c/:id/biblioteca/catalogo/spells/fireball` | gm | registro da fase 2 PT-BR (Magia) |

**Fora do escopo deste card** (não listadas no corpo, verificadas só de passagem): `ficha`, `combate`, `caderno`, `importar`, `trocar-senha`, `convite/:token` válido, `convite/:token/aceitar`, `confirmar-email`, `redefinir-senha`, `criar-conta/enviado`, `esqueci-senha/enviado`, `conta/excluida`. Recomendo um A11Y2 para essas telas e para os fluxos com dado preenchido (ficha com personagem, combate ativo, caderno com notas).

---

## 2. Matriz axe-core — rota × viewport × tema

Célula = **nº de nós em violação** (`regra:nós`; `LCNM` = `label-content-name-mismatch`, `H1` = `page-has-heading-one`) + `· N inc` = resultados **incompletos** do axe (revisados à mão, §9).

| Rota | 1280·escuro | 1280·claro | 360·escuro | 360·claro |
|---|---|---|---|---|
| `landing` | 0 | 0 | 0 | 0 |
| `entrar` | 0 | 0 | 0 | 0 |
| `criar-conta` | 0 | 0 | 0 | 0 |
| `esqueci-senha` | 0 | 0 | 0 | 0 |
| `documentos` | 0 | 0 | 0 | 0 |
| `privacidade` | 0 | 0 | 0 | 0 |
| `termos` | 0 | 0 | 0 | 0 |
| `licenca` | 0 | 0 | 0 · 2 inc | 0 · 2 inc |
| `convite-invalido` | 0 | 0 | 0 | 0 |
| `404` | 0 | 0 | 0 | 0 |
| `conta` | 0 | 0 | 0 | 0 |
| `conta-excluir` | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc |
| `conta-definir-senha` | 0 | 0 | 0 | 0 |
| `campanhas` | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc |
| `campanhas-vazia` | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc |
| `mesa` | **2** (LCNM:1 H1:1) | **2** (LCNM:1 H1:1) | **2** (LCNM:1 H1:1) | **2** (LCNM:1 H1:1) |
| `campanha-membros` | 0 | 0 | 0 | 0 |
| `campanha-convites` | 0 | 0 | 0 | 0 |
| `campanha-ajustes` | 0 | 0 | 0 | 0 |
| `ajuda` | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc | 0 · 1 inc |
| `biblioteca` | **14** (LCNM) · 1 inc | **14** (LCNM) · 1 inc | 0 · 1 inc | 0 · 1 inc |
| `catalogo-pt-prone` | 0 | 0 | 0 | 0 |
| `catalogo-pt-fireball` | 0 | 0 | 0 | 0 |

### Por regra

| Regra axe | Impacto | Tag WCAG | Nós | Execuções | Rotas | Resumo |
|---|---|---|---|---|---|---|
| `label-content-name-mismatch` | serious | wcag21a · 2.5.3 | 32 | 6 | `biblioteca` (2×14), `mesa` (4×1) | nome acessível via `aria-label` não contém o texto visível → **A11Y-01, A11Y-02** |
| `page-has-heading-one` | moderate | best-practice | 4 | 4 | `mesa` (4×1) | Mesa não tem `<h1>` → **A11Y-03** |
| `color-contrast` | serious | wcag2aa · 1.4.3 | 0 | 0 | — | 0 violações (12 incompletos revisados em §9) |
| `target-size` (2.5.8 AA) | — | wcag22aa | 0 | 0 | — | 0 violações; medição própria em §7 |

**Falso-negativo do axe em emulação mobile:** os 14 chips `.cat-tipo` (Biblioteca) são violação **no desktop** (2 temas) e o axe **não os acusa** quando o contexto é criado com `isMobile: true` (mesmo DOM: 14 chips visíveis, conferido). É limitação do `label-content-name-mismatch` sob emulação mobile, não diferença de marcação — o achado A11Y-01 vale para **todos** os viewports. (Relevante para a suíte E2E, cujo projeto `mobile-360x800` usa `isMobile: true`.)

---

## 3. Achados priorizados

### A11Y-01 · Atrito — Chips de tipo do Catálogo: nome acessível ≠ texto visível (WCAG 2.5.3)
- **Onde:** `app/web/src/screens/Biblioteca.jsx:302` — `aria-label={t.label + ': ' + t.count + ' registros no catálogo'}` em `<button class="ms-chip cat-tipo"><b>{t.label}</b><span>{t.count}</span></button>`.
- **Evidência (axe, serious, wcag21a 2.5.3):** 14 nós por execução (desktop, escuro e claro) — "Elements must have their visible text as part of their accessible name". Texto visível `Magias 339`; nome acessível `Magias: 339 registros no catálogo`.
- **Impacto:** usuário de comando de voz / controle por voz que diga o que vê ("Magias 339") não aciona o botão.
- **Correção mínima:** remover o `:` → `aria-label={t.label + ' ' + t.count + ' registros no catálogo'}`. Se o "colado" (`Magias339`) continuar quebrando a regra no axe, usar `aria-labelledby` apontando para os dois filhos (`<b>`/`<span>`) e esconder só a contagem descritiva, ou manter `aria-label` **começando pelo texto visível**. Revalidar com axe (14 → 0).

### A11Y-02 · Atrito — Compositor da Mesa: botão de destinatário com nome acessível que troca o texto visível (WCAG 2.5.3)
- **Onde:** `app/web/src/components/Compositor.jsx:52` — `aria-label={'Destinatário: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}` no botão cujo texto visível é `Para: a mesa ▾`.
- **Evidência (axe, serious, wcag21a 2.5.3):** 1 nó em cada uma das 4 execuções da Mesa (`button[aria-label="Destinatário: a mesa"]`).
- **Correção mínima:** fazer o nome acessível **começar pelo texto visível**: `aria-label={'Para: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}` (e manter o `aria-haspopup="dialog"`).

### A11Y-03 · Atrito — Mesa não tem `<h1>` (best-practice; navegação por títulos)
- **Onde:** `app/web/src/screens/Mesa.jsx:245-246` — `<CampaignShell aba="mesa" …>` sem título de nível 1; a árvore da tela tem só `<h2>` ("Crie a primeira ficha", "Instalar o Mestral como app", "A mesa ainda está em silêncio").
- **Evidência (axe, moderate, best-practice):** `page-has-heading-one` em 4/4 execuções; `document.querySelectorAll('h1').length === 0`; as demais telas têm `h1` (ex.: `Ajuda`, `Catálogo`, `Membros`, `Minhas campanhas`).
- **Impacto:** a tela mais usada do app é a única sem título de página — quem navega por títulos (NVDA/VoiceOver "H") não confirma onde está; também é o rótulo padrão de "página" no leitor.
- **Correção mínima:** logo após `<CampaignShell …>` (linha 246), inserir `<h1 className="ap-h1 ms-sr">Mesa</h1>` (a utilidade `.ms-sr` existe em `styles/ds.css:1073`, mesmo padrão de título só-para-leitor). Se preferir visível, promover um dos títulos existentes a `h1` e ajustar a hierarquia.

### A11Y-04 · Atrito — Ajuda marca **dois destinos como "página atual"** (`aria-current="page"` duplicado)
- **Onde:** `app/web/src/screens/Ajuda.jsx:52` (`<CampaignShell aba={origem}>`) + `app/web/src/components/Shells.jsx:117/140` (`aria-current={at ? 'page' : undefined}` nas abas) + `Shells.jsx:245` (`aria-current` no botão Ajuda).
- **Evidência:** em `/c/:id/ajuda` há **3 elementos** com `aria-current="page"`:
  - origem padrão (carga direta): Ajuda (ícone) **+ aba "Mesa" `.is-ativa` + dock "Mesa" `.is-ativa`**;
  - vindo da Biblioteca: Ajuda **+ aba "Biblioteca" + dock "Biblioteca"** (reproduzido 2× com `sessionStorage['mestral.ajuda.origem']='biblioteca'`).
  - vindo de Campanha (`origem='campanha'`): só o botão Ajuda (correto, por acidente — `'campanha'` não está em `ABAS`).
- **Impacto:** leitor de tela anuncia duas "páginas atuais" na mesma tela; a aba marcada visualmente (`is-ativa`) destoa do destino real.
- **Correção mínima:** em `CampaignShell`, não marcar aba nenhuma quando estiver na Ajuda: `const abaAtiva = naAjuda ? null : aba` e usar `abaAtiva` em `AbasDesktop`/`DockCelular` (a origem continua valendo só para o botão "Voltar para …").

### A11Y-05 · Polimento — `div` com `aria-labelledby` sem role na Ajuda (`aria-prohibited-attr`)
- **Onde:** `app/web/src/screens/Ajuda.jsx:70` — `<div className="mesa-instalar ajuda-instalar" aria-labelledby="ajuda-inst-t">` (a Mesa usa `<section … aria-labelledby="inst-t">` em `Mesa.jsx:61`).
- **Evidência (axe, incomplete, 4 execuções):** `aria-prohibited-attr` em `.mesa-instalar` — `aria-labelledby` é proibido em `generic` (div sem role).
- **Correção mínima:** trocar `<div>` por `<section>` (paridade com a Mesa) ou adicionar `role="region"`.

### A11Y-06 · Polimento — Skip-link não é o 1º Tab em 6 telas de auth/conta (foco inicial vai ao `<h1>`)
- **Onde:** telas de auth/conta (`/entrar`, `/criar-conta`, `/esqueci-senha`, `/conta`, `/conta/excluir`, `/conta/definir-senha`) com foco programático no `h1[tabindex=-1]` (gerenciamento de rota).
- **Evidência:** em 17/23 rotas o 1º Tab é `Pular para o conteúdo` e Enter leva a `MAIN#conteudo` (34/46 verificações 1280+360 ✓). Nas 6 telas acima o 1º Tab vai para o 1º controle do formulário porque o foco está no `h1` (o skip-link fica antes do header e só é alcançável com Shift+Tab). Não é defeito WCAG (a página tem skip-link e landmarks), é trade-off do foco no título.
- **Sugestão (opcional):** manter; documentar no guia de teclado. Se quiser que o 1º Tab nunca pule o skip-link, mover o foco para `#conteudo` em vez do `h1` nas telas curtas de auth.

### A11Y-07 · Polimento — `prefers-contrast` não é tratado e `forced-colors` não tem ajuste dedicado
- **Evidência:** `grep` em `app/web/src/styles/*.css` → **nenhuma** media query `forced-colors` nem `prefers-contrast` (só `prefers-reduced-motion` em 4 arquivos). Em Chromium com `contrast: 'more'` o visual não muda (cor de texto/fundo idêntica em 5 rotas amostradas). Em `forced-colors: active` o app **funciona bem** com as cores do sistema: 0 elementos com `forced-color-adjust: none`, anel de foco `solid 2px` em todos os stops de Tab, axe sem violações além das já listadas. O `color-contrast` do axe em forced-colors emite **438 falsos positivos** (compara cores de sistema com o fundo transparente; verificado: link `rgb(0,0,159)`/LinkText sobre `Canvas` branco) — não usar esse número.
- **Correção mínima:** nada obrigatório (não é WCAG A/AA). Para "alto contraste": testar com NVDA + Alto Contraste do Windows e, se algum elemento sumir (bordas `--cor-linha`, selos, `.ms-chip--ligado`), adicionar 2–3 regras `@media (forced-colors: active){ … }` nos componentes afetados. `prefers-contrast: more` pode subir `--cor-texto-3`/`--cor-borda-campo` para os valores do tema claro/escuro mais fortes.

---

## 4. Teclado

Medido com `page.keyboard.press('Tab')` a partir do topo do documento (sem ativar Enter exceto no skip-link), até 18 stops (limite do probe) ou repetição; 92 execuções (23 rotas × 2 viewports × 2 temas), **736 stops**. O anel de foco foi lido em `getComputedStyle` do elemento focado (+ `::before`/`::after`).

### 4.1 Resumo por rota

| Rota | Tabs (1280/360) | Anel em todos os stops | 1º Tab = skip | Skip → MAIN#conteudo | aria-current | aria-live/status na tela |
|---|---|---|---|---|---|---|
| `landing` | 6 / 4 | sim | sim | sim | — | `span.ms-sr` (anúncio de tema) · `#toasts` region/polite · splash |
| `entrar` | 8 / 8 | sim | não (foco no h1) | n/a | — | `span.ms-sr` · `#toasts` · splash |
| `criar-conta` | 8 / 8 | sim | não (h1) | n/a | — | `span.ms-sr` · requisitos `aria-live=off` · `#toasts` |
| `esqueci-senha` | 4 / 4 | sim | não (h1) | n/a | — | `span.ms-sr` · `#toasts` |
| `documentos` | 5 / 5 | sim | sim | sim | — | `span.ms-sr` · `#toasts` |
| `privacidade` | 6 / 6 | sim | sim | sim | — | idem |
| `termos` | 4 / 4 | sim | sim | sim | — | idem |
| `licenca` | 9 / 9 | sim | sim | sim | — | idem |
| `convite-invalido` | 3 / 3 | sim | sim | sim | — | idem |
| `404` | 2 / 2 | sim | sim | sim | — | idem |
| `conta` | 6 / 6 | sim | não (h1) | n/a | — | idem |
| `conta-excluir` | 7 / 7 | sim | não (h1) | n/a | — | `p.ms-falta[role=status]` · `#toasts` |
| `conta-definir-senha` | 2 / 2 | sim | não (h1) | n/a | — | `span.ms-sr` · `#toasts` |
| `campanhas` | 8 / 8 | sim | sim | sim | — | idem |
| `campanhas-vazia` | 11 / 11 | sim | sim | sim | — | idem |
| `mesa` | 15 / 18* | sim | sim | sim | `Mesa` (aba + dock) | `span.ms-sr` · botão presença `aria-live=polite` · `#feed-mesa` `role=log` · `#toasts` |
| `campanha-membros` | 6 / 11 | sim | sim | sim | ícone ⚙ (`page`) | `span.ms-sr` · `#toasts` |
| `campanha-convites` | 9 / 14 | sim | sim | sim | ícone ⚙ (`page`) | idem |
| `campanha-ajustes` | 9 / 14 | sim | sim | sim | ícone ⚙ (`page`) | idem |
| `ajuda` | 10 / 15 | sim | sim | sim | ⚠ **duplicado** — ver A11Y-04 | `span.ms-sr` · 2× `p[role=status]` · `#toasts` |
| `biblioteca` | 18* / 18* | sim | sim | sim | `Biblioteca` (aba + dock) | `span.ms-sr` · `#toasts` |
| `catalogo-pt-prone` | 6 / 11 | sim | sim | sim | `Biblioteca` (aba + dock) | idem |
| `catalogo-pt-fireball` | 6 / 11 | sim | sim | sim | `Biblioteca` (aba + dock) | idem |

\* limite do probe (18 stops / 600 ms de settle); a lista continua em `#feed-mesa` e nos 14 chips do catálogo.

- **Skip-link:** presente em 23/23 (`a.ms-skip-link` → `#conteudo`); oculto em `left:-9999px` e visível ao focar (`app.css:162-163`, `:focus{left:8px}`; medido: `left=8` ao focar). **Enter leva o foco a `MAIN#conteudo`** (hash `#conteudo`) nas 17 rotas onde é o 1º Tab; nas 6 telas com foco no `h1` (A11Y-06) o link está no DOM antes do header (alcançável com Shift+Tab). Observação de harness: sem settle (~600 ms após o load) o primeiro Enter podia não virar clique no Chromium; com 1,5 s de settle o resultado ficou estável em 46/46 (34 = skip 1º Tab → `MAIN#conteudo`; 12 = foco inicial no `h1`) — **não é flake do app**.
- **Foco visível:** todos os stops medidos têm anel (`outline: solid 2px rgb(155,212,255)` = `--cor-foco` escuro; `box-shadow` só como reforço em 26 stops). 0 stops sem anel em 736 stops.
- **`aria-current`:** correto em Mesa/Biblioteca (aba ativa + item do dock, `page`) e no botão ⚙ em Membros/Convites/Ajustes; **incorreto na Ajuda** (A11Y-04).
- **`aria-live`/status:** presentes em todos os shells (`span.ms-sr[aria-live=polite]` para o anúncio de tema, `#toasts[role=region][aria-live=polite]` com toasts `role=status`/`alert`, banners `role=status`); aliases por tela: `#feed-mesa[role=log]`, `p.ms-falta[role=status]` em `/conta/excluir`, 2 `p[role=status]` na Ajuda, esqueletos `role=status`.
- **Ordem de Tab (1280×720, escuro, a partir do topo do documento):**

| Rota | Sequência de foco (14 primeiros stops) |
|---|---|
| `landing` | skip → Mestral — início → Mudar para o tema claro → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos |
| `entrar` | Continuar com o Google → voce@exemplo.com → senha → Mostrar senha → Entrar → Esqueci minha senha → Criar conta → Licença e créditos |
| `criar-conta` | nome → voce@exemplo.com → senha → Mostrar senha → Criar conta → Continuar com o Google → Entrar → Licença e créditos |
| `esqueci-senha` | voce@exemplo.com → Enviar link → Voltar a entrar → Licença e créditos |
| `documentos` | skip → Mestral — início → Mudar para o tema claro → Abrir Política de Privacidade → Abrir Termos de Serviço → Abrir Licença e créditos → Voltar para Entrar |
| `privacidade` | skip → Mestral — início → Mudar para o tema claro → Política de Privacidade → Termos de Serviço → Licença e créditos → Documentos → Voltar para Entrar |
| `termos` | skip → Mestral — início → Mudar para o tema claro → Política de Privacidade → Licença e créditos → Política de Privacidade → Política de Privacidade → Termos de Serviço → Licença e créditos → Documentos → Voltar para Entrar |
| `licenca` | skip → Mestral — início → Mudar para o tema claro → https://creativecommons.org/… → https://creativecommons.org/… → CC BY 4.0 → texto integral (legalcode) → Política de Privacidade → Termos de Serviço → Documentos → Voltar para o início |
| `convite-invalido` | skip → Mestral — início → Mudar para o tema claro → Já tenho conta — entrar → Ir para o início |
| `404` | skip → Mestral — início → Mudar para o tema claro → Ir para o início |
| `conta` | Trocar senha → Sair → Excluir minha conta → Política de Privacidade → Termos de Serviço → Minhas campanhas |
| `conta-excluir` | — Escolha — Jogadora A11Y → Política de Privacidade → Exportar «Mesa A11Y» (JSON) → senhaExclusao → Mostrar senha → confirmarExclusao → Cancelar |
| `conta-definir-senha` | Ir para Trocar senha → Licença e créditos |
| `campanhas` | skip → Mestral — início → Sua conta: Mestra A11Y → Mudar para o tema claro → Criar campanha → Importar campanha → Mesa A11Y Mestre · dnd5e-202… → Sua conta → Sair → Sua conta → Licença e créditos |
| `campanhas-vazia` | skip → Mestral — início → Sua conta: Visitante A11Y → Mudar para o tema claro → Criar minha primeira campanha → Tenho um convite → Importar campanha → Sua conta → Sair → Sua conta → Licença e créditos |
| `mesa` | skip → Voltar para Campanhas → Mudar para o tema claro → Ajuda → Configurações da campanha → Mesa → Ficha → Combate → Caderno → Biblioteca → 1 na mesa · ao vivo → Filtrar → Dispensar → Criar personagem … (+6) |
| `campanha-membros` | skip → Voltar para Campanhas → … → Biblioteca → Voltar para a Mesa → Membros → Ir para Convites → Transferir mestre para Jogad… (+1) |
| `campanha-convites` | skip → Voltar para Campanhas → … → Biblioteca → Voltar para a Mesa → Convites → emailJogador → noteJogador … (+4) |
| `campanha-ajustes` | skip → Voltar para Campanhas → … → Biblioteca → Voltar para a Mesa → Ajustes → nome → Salvar nome … (+4) |
| `ajuda` | skip → Voltar para Campanhas → … → Biblioteca → Voltar para a Mesa → Escuro → Claro → Rever apontamento da aba Mes… (+5) |
| `biblioteca` | skip → Voltar para Campanhas → … → Biblioteca → Catálogo → Entendi → input → Nome em inglês (ex.: goblin, … (+6) |
| `catalogo-pt-prone` | skip → … → Biblioteca → Catálogo → Catálogo → input → Ver original em inglês … (+1) |
| `catalogo-pt-fireball` | skip → … → Biblioteca → Catálogo → Catálogo → input → Ver original em inglês … (+1) |

*(As linhas com `…` foram elididas: o padrão do shell de campanha é `Voltar para Campanhas → tema → Ajuda → Configurações → Mesa → Ficha → Combate → Caderno → Biblioteca`.)*

- **Ordem visual × DOM:** não avaliada com número — o app tem **container de rolagem interno**, e a comparação `rect.top + scrollY` entre stops não é confiável (medidas davam "saltos" só por rolagem do container). Fica como `NV` (§10).

---

## 5. Zoom 200 %

Equivalência usada: **viewport CSS 640 × 360** (= 1280 × 720 com zoom de página 200 %), 23 rotas × 2 temas = 46 execuções, com o mesmo build/seed.

- `document.documentElement.scrollWidth − innerWidth` = **0** em 46/46 (limite ≤ 1 px).
- Elementos com `overflow-x: hidden` e `scrollWidth > clientWidth` (texto cortado): **0**.
- Único elemento fora da viewport: `a.ms-skip-link` (`left:-9999px`) — padrão deliberado de skip-link (visível ao focar; §4).
- Não foi testado **aumento só de texto** (font-size 200 %, WCAG 1.4.4) nem zoom do Safari/iOS → `NV` (§10).

---

## 6. `prefers-reduced-motion`, `forced-colors`, `prefers-contrast`

| Preferência | Como testado | Resultado |
|---|---|---|
| `prefers-reduced-motion: reduce` | 23 rotas, `reducedMotion:'reduce'`; varredura de `animation-name/duration` e `transition-duration/property` de todos os elementos visíveis | **0 animações ativas, 0 transições > 10 ms**; `scroll-behavior: auto` (sem rolagem suave) — o splash e os toasts não animam. **PASS** |
| `forced-colors: active` | 23 rotas: axe sem `color-contrast` + Tab (anel) + `forced-color-adjust` | 0 `forced-color-adjust: none`; anel `solid 2px` em todos os stops; axe só repete os achados A11Y-01/02/03. **PASS funcional** (contraste em forced-colors = falso positivo do axe, §3/A11Y-07) |
| `prefers-contrast: more` | `page.emulateMedia({contrast:'more'})` em `landing`, `entrar`, `conta`, `mesa`, `ajuda` | Nenhuma mudança visual (cálculo de cor idêntico) e **nenhuma media query** no CSS → não tratado (**A11Y-07**, polimento; não é WCAG A/AA) |
| `color-scheme` | conferido no DOM | `dark` no escuro, `light` no claro (form controls nativos acompanham) |

---

## 7. Alvos de toque ≥ 44 px

Medição própria (independente do `target-size` do axe): todos os `a[href]`, `button`, `input`, `select`, `textarea`, `summary`, `[role=button|link|tab|menuitem]`, `[tabindex="0"]` visíveis, habilitados e com `pointer-events !== none`, 23 rotas × 2 viewports (escuro) = 46 execuções.

- **Elementos < 44 px em qualquer dimensão: 0.**
- Menores alvos medidos: `44 × 44` (`a.ms-btn.app-cab__voltar`, `button.ms-topo-btn` do tema, ícones de topo, `.ms-btn--icone`, `.ms-skip-link` 183×47, `.ms-tema__opcao` 98×44, `input.cat-traducoes__entrada` 148×44). Botões de 48 px (`--alvo-campo`) nos campos e ações.
- Os chips `.cat-tipo` medem 160×44 no mobile (grid `minmax(150px,1fr)`), os itens do dock/abas 56/48 px de altura.
- **Exceção não medida:** alvos gerados dinamicamente só após interação (diálogos, menus "Mais opções", feed ao vivo) — o card não pedia abrir diálogos; recomendo cobrir no A11Y2.

---

## 8. Contraste por tokens (razão WCAG 2.x)

Cálculo estático sobre os tokens de `app/web/src/styles/ds.css` (`:root` escuro + `html[data-tema="claro"]`), 45 pares por tema = **90 pares**, aplicando o mínimo de 4,5:1 para texto e 3:1 para não-texto. O `color-contrast` do axe (dinâmico, 92 execuções) não acusou nada — a tabela abaixo é o retrato por token.

**Pares abaixo do mínimo (3):**

| Tema | Par | Razão | Mínimo | Uso real / veredito |
|---|---|---|---|---|
| escuro | `--cor-destrutivo` `#b23a31` como **texto** sobre `--cor-fundo` `#12100d` | 3,20 | 4,5 | **não usado como cor de texto** no CSS (só `background` de `.ms-btn--destrutivo`, com `--cor-texto-sobre-destrutivo` = 5,93:1). Se um dia virar texto, falha. |
| escuro | `--cor-destrutivo` sobre `--cor-superficie-1` `#1c1915` | 2,95 | 4,5 | idem |
| claro | `--cor-texto-desabilitado` `#958974` sobre `--cor-superficie-1` `#faf5e9` | 3,16 | 4,5 | **isento** — WCAG 1.4.3 exclui texto de controles desabilitados (uso: `:disabled` em `ds.css:375/413/438/461`, `auth.css:112/128`). |

**Combinações chave (todas passam):**

| Par | Escuro | Claro |
|---|---|---|
| `--cor-texto` sobre `--cor-fundo` | 15,63 | 13,78 |
| `--cor-texto-2` sobre `--cor-fundo` | 9,60 | 8,34 |
| `--cor-texto-3` sobre `--cor-fundo` | 6,53 | 5,64 |
| `--cor-texto-3` sobre `--cor-superficie-1` | 6,02 | 6,61 |
| `--cor-primaria` (texto) sobre `--cor-fundo` | 10,10 | 5,11 |
| `--cor-primaria` sobre `--cor-superficie-1` | 9,32 | 5,99 |
| `--cor-texto-sobre-primaria` sobre `--cor-primaria` | 9,72 | 6,41 |
| `--cor-texto-sobre-destrutivo` sobre `--cor-destrutivo` | 5,93 | 5,93 |
| `--cor-foco` sobre `--cor-fundo` (não-texto) | 11,99 | 5,22 |
| `--cor-foco` sobre `--cor-superficie-1` (não-texto) | 11,05 | 6,12 |
| `--cor-borda-campo` sobre `--cor-superficie-1` (não-texto) | 4,24 | 5,13 |

**Limítrofes, mas dentro do mínimo:** escuro — `--cor-sucesso-borda`/`--cor-sucesso-fundo` 3,17 (≥3), `--cor-erro-borda`/`--cor-erro-fundo` 3,17, `--cor-linha-forte`/`--cor-fundo` 3,88, `--cor-texto-desabilitado`/`--cor-superficie-1` 4,51; claro — `--cor-linha-forte`/`--cor-fundo` 3,27, `--cor-destrutivo` (texto)/`--cor-fundo` 4,65.

---

## 9. Resultados **incompletos** do axe — revisados à mão (24 nós)

| Seletor / rota | Regra | Motivo (axe) | Conclusão |
|---|---|---|---|
| `select#cx-mestre-…` (`/conta/excluir`) e `select[name="tipo"]` (Biblioteca), 4 execuções cada | `color-contrast` | "background color could not be determined due to a background image" | `texto #f2e8d5` sobre `superficie-2 #26221c` = **13,01:1** (escuro); `#1f180e`/`#fffcf4` = 17,14:1 (claro). **Passa** — o "background image" é a seta SVG data-URI de `.ms-selecao` (`ds.css:434`). |
| `.ap-p` (3º) e `a[target=_blank]` em `/licenca` 360, 2 execuções | `color-contrast` | "partially obscured by another element" | `texto-2 #c4b79e` sobre `#12100d` = **9,6:1**. O "obscured" é o elemento abaixo da dobra/sob o header ao rolar; o `elementFromPoint` no centro acerta o próprio texto na viewport. **Passa**. |
| `.pub-cab__conta` (`/campanhas` e `/campanhas-vazia`), 8 execuções | `label-content-name-mismatch` | "Unable to determine if the visible text is part of the accessible name" | `<button aria-label="Sua conta: Mestra A11Y"><span class="ms-avatar" aria-hidden="true">M</span></button>` (`Publicas.jsx:497`) — o único texto visível é a inicial do avatar, `aria-hidden`; o nome acessível é completo. **OK** (não é violação). |
| `.mesa-instalar` (`/ajuda`), 4 execuções | `aria-prohibited-attr` | `aria-labelledby` em `div` sem role | Confirmado → **A11Y-05**. |

---

## 10. NV — o que **não** dá para automatizar (retrato honesto)

| NV | O que falta | Por que não automatiza |
|---|---|---|
| **Leitor de tela real (NVDA + Chrome/Edge no Windows)** | anúncio de rota no SPA, leitura do feed `role=log` (rolagens/novidades), leitura do `span.ms-sr` de tema, ordem de leitura de diálogos `dialog`, toasts, `aria-current` (achado A11Y-04 só aparece com AT real e com navegação vinda de Mesa/Biblioteca) | o Chromium headless só expõe a árvore de acessibilidade; a fala e o timing de anúncio precisam de pessoa + NVDA (ou Narrator) |
| **VoiceOver / Safari (macOS e iOS)** | gestos de rotor, swipe, `aria-live` no iOS, teclado externo no iPad, `dialog` nativo | Safari/iOS não rodam no ambiente do harness (Windows); WebKit do Playwright não é Safari real |
| **Ordem visual × ordem de foco** | se a ordem de Tab segue o layout percebido (2 colunas, grid, dock fixo) | o app usa container de rolagem interno; `rect.top + scrollY` não é comparável entre stops e não há análise automatizada confiável de "ordem visual" (a conferência por imagem ficou indisponível nesta execução) |
| **Alto contraste do Windows (forced-colors real)** | aparência real das bordas/ selos/ chips selecionados com o tema **Alto Contraste** do SO (emulação do CDP ≠ tema do SO; contra­ste não avaliável pelo axe) | `forced-colors` emulado cobre parte; o restante é visual |
| **Zoom 200 % de texto (WCAG 1.4.4) e zoom do navegador real** | só texto em 200 % em 360 e 1280, e reflow a 320 CSS px (1.4.10) | medimos zoom de página 200 % via viewport 640×360 (passou); aumento só de fonte e 320 px ficam para verificação manual |
| **`prefers-contrast: more` com AT** | decisão de design (há um plano de contraste reforçado?) | o app não implementa (A11Y-07); decisão é do dono do produto/design |
| **Telas fora do escopo do card** | ficha (com personagem), combate ativo, caderno (notas/sessões), importar, trocar-senha, `convite/:token` válido, confirmar e-mail, redefinir senha, estados de erro/sucesso e diálogos abertos | não estavam na lista do card; recomendo A11Y2 |
| **Fluxos de estado dinâmico** | erros de campo em tempo real (`role=alert`), carregamento, offline/WS reconectando, toasts, fila offline | exigem roteiro interativo (não é a matriz de carga de rota) |
| **Foco no `h1` de rota** | se o leitor anuncia o `h1` ao trocar de tela (depende do AT) | comportamento de SPA, precisa de pessoa + NVDA/VoiceOver |

---

## 11. Como reproduzir

Tudo em `C:\Users\jonna\AppData\Local\hermes\profiles\qa-engineer\cache\scratch\a11y\` (fora do repo):

| Script | O que faz | Saída |
|---|---|---|
| `lib.mjs` | sobe servidor efêmero (supervisor) + seed por API; contextos por papel/viewport/tema; `axe-core` via `addInitScript` (CSP ativa) | — |
| `01-seed.mjs` | servidor + DB temp + seed → `state.json` | `state.json` |
| `02-axe.mjs` | 23 rotas × 2 vp × 2 temas, tags wcag2a/2aa/21a/21aa/22aa + best-practice | `out/axe.json` |
| `03-keyboard.mjs` | Tab (18 stops), anel de foco, aria-current, aria-live, skip-link | `out/keyboard.json` |
| `03b-skip-verify.mjs` | skip-link com settle de 1,5 s (1º Tab + Enter) em 2 viewports | `out/skip.json` |
| `03c-tab-order.mjs` | ordem de Tab a partir do topo (14–20 stops) 1280 e 360 | `out/tab-order.json` |
| `04-zoom.mjs` | viewport 640×360 (zoom 200 %): overflow e corte, 2 temas | `out/zoom.json` |
| `05-media.mjs` | reduced-motion, forced-colors, prefers-contrast | `out/media.json` |
| `06-targets.mjs` | alvos < 44 px (todos os interativos), 2 viewports | `out/targets.json` |
| `07-contrast.mjs` | razão de contraste entre tokens de `ds.css` (2 temas) | `out/contrast.json` |

Comandos: `cd scratch/a11y && npm i axe-core@4.14.1` → `node 01-seed.mjs` → `node 02-axe.mjs` … → `node 07-contrast.mjs` (o servidor fica órfão: encerrar pelo `pid` de `state.json`). Build: `cd app && npm run build`. Dados brutos agregados em `out/matrix.md`, `out/keyboard-table.md`, `out/tab-order-table.md`; screenshots `out/shot-{conta,conta-excluir,ajuda,mesa}.png`.

---

## SOURCES (navegação)

- `evidencia/pos-fase-b/a11y-auditoria.md` → este relatório (L1: veredito, número, matriz e achados).
- `app/web/src/screens/Biblioteca.jsx:302` → A11Y-01 (chips `.cat-tipo`).
- `app/web/src/components/Compositor.jsx:52` → A11Y-02 (botão de destinatário).
- `app/web/src/screens/Mesa.jsx:245-246` e `app/web/src/styles/ds.css:1073` (`.ms-sr`) → A11Y-03 (h1 da Mesa).
- `app/web/src/screens/Ajuda.jsx:52`, `app/web/src/components/Shells.jsx:117/140/245/253` → A11Y-04 (`aria-current` na Ajuda).
- `app/web/src/screens/Ajuda.jsx:70` → A11Y-05 (`aria-labelledby` em div).
- `app/web/src/styles/ds.css:9-197` → tokens e tema claro (§8).
- `app/web/src/styles/app.css:162-163` → `.ms-skip-link` (posicionamento/`:focus`).
- `app/web/src/components/ui.jsx:295-322` e `Shells.jsx:39` → regiões `aria-live`/toast (§4).
- Brutos: `scratch/a11y/out/axe.json`, `keyboard.json`, `skip.json`, `tab-order.json`, `zoom.json`, `media.json`, `targets.json`, `contrast.json` (fora do repo; caminho absoluto na §11).
