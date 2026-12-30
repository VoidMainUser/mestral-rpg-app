# Evidência — FIX2 · Ajustes da revisão R2 (H1 — landing/papéis) na spec UX `ux\19-landing\` + deltas para U4/U5/U6

**Card:** FIX2 (`t_02b16042`) · **Data:** 2026-12-30
**Base:** `ux\23-revisoes\R2-H1-landing.md` (commit `7a0dfe4`) — veredito **AJUSTES** ao H1 (`a003c60`), 3 Bloqueador / 4 Atrito / 2 Polimento: `REV3-01…09`.
**Escopo escrito:** só `ux\19-landing\` (spec H1 + novo `deltas-para-U4-U5-U6.md`) e esta evidência. **Não tocados:** `app\`, `ux\02`, `ux\03`, `ux\04…08`, `ux\13`, `ux\17`, `ux\20-landing-ui\` (untracked de outro card, em andamento), `.tmp-p3-pyramid\`; `web\` do original nunca lido; sem `kanban_create`.
**Não reaberto (segue como estava):** modelo de papéis por campanha, hero/CTAs/blocos, pós-cadastro com dois caminhos, setup aposentado, coerência AV/IV, `LA-01…LA-40` na forma/numeração (27 P0 / 13 P1).

## 1 · REV3 → status → onde → como verificar (9 corrigidos · 0 justificados)

| REV3 | Sev. | Status | O que foi feito / onde | Como verificar |
|---|---|---|---|---|
| **REV3-01** | Bloqueador | **corrigido** | Linha de contrato registrada: `checarAcesso` recebe **`campanhas: [{id, role, status}]`**; `App.jsx:136` projeta `status` (hoje só `{id, role}`) e `router.js:83-84` atualiza o comentário do contrato. «Ativa» = `status !== 'archived'`; conta-se o **nº de ativas** (exatamente 1 ativa → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 → `/campanhas`). Em: `01-mapa…` §3 (contrato + bloco de regra) e §5/§6 (deltas/API), `02-fluxos…` §4, `06-criterios…` LA-11 (caso E: 1 ativa + 1 arquivada), `08-handoff…` §3 itens 1/6 e §4, `07-decisoes…`, `deltas-para-U4-U5-U6.md` §1. | `grep -rniF "id, role, status" ux/19-landing` → **16** linhas (01 §3/§5/§6, 02 §4, 06 LA-11, 07, 08 §3, deltas, dossiês); `grep -rniF "exatamente 1 campanha ativa" ux/19-landing` → **4**; `01-mapa…` §3 tem o bloco `raiz:` com `status !== 'archived'`. |
| **REV3-02** | Bloqueador | **corrigido** | **(1) Marca logada decidida:** a marca do topo (`PublicShell`, `Shells.jsx:39`) aponta **sempre para `/`** (`to="/"`), inclusive logado; `/` logado aplica a regra do H1 (1 ativa → Mesa; senão `/campanhas`) — delta em `01-mapa…` §2/§3/§5, `06` LA-34, `08` §3 item 12 e §4, `03-dossiers\02…` §3.4, `07` e deltas §2. **(2) Teto de boot de 10 s com dono:** **`AuthContext.iniciar`** (timer/abort de 10 s sobre `/status` → `/me` → `/campaigns`; estouro → `erro` → LA-14/LA-15) e `Campanhas.carregar` (`Publicas.jsx:504-508`) com o mesmo teto → `BlocoErro` (LA-25); `App` não dispara timeout próprio — `01-mapa…` §5/§6, `02-fluxos…` §0.10/F-01/§2.1/§2.4, `06` LA-15, `08` §3 item 11/§4, deltas §3. **(3) Splash C23:** irmão do app (1×/sessão, ≤ 1,2 s, `index.html:62-68`); não é boot, **não conta como frame da landing no MED-BOOT** (LA-12), não precede o `h1` focado (LA-35) — `02-fluxos…` §0.8/F-01/§2.1/§5, `06` MED-BOOT/LA-12, `08` §3 item 13, `01-fontes-lidas` (`index.html:62-68`), deltas §3. | `grep -rniF "Shells.jsx:39" ux/19-landing` → **11** (deltas `to="/"`); `grep -rniF "AuthContext.iniciar" ux/19-landing` → **13**; `grep -rniF "splash (C23" ux/19-landing` → **4**; `06` LA-12 traz «o splash … não conta como frame da landing no MED-BOOT». |
| **REV3-03** | Bloqueador | **corrigido** | `F-07 ⟲` **reescrito em 2 ramos explícitos** (`02-fluxos…`): **(a)** sessão guardada válida → o boot reabre o **app em cache** (`AuthContext.jsx:63-72`; `/` vale LA-11 com as `campanhas` do cache; landing nunca); **(b)** sem sessão guardada → **L-01** + faixa (LA-13/LA-14). O delta de `App.jsx:180-182` (`auth.erro && raiz → <PrimeiroAcesso/>`) foi **promovido** ao handoff U5 (`08-handoff…` §4, com LA-14 como prova); `01-mapa…` §5/§6, `06` LA-13/LA-14, `02-fluxos…` §2.1 (nota) e §0.9, deltas §4. | `grep -rniF "App.jsx:180-182" ux/19-landing` → **8**; `02-fluxos…` F-07 tem `(a)` e `(b)`; `06` LA-13 tem «Ramo com sessão guardada válida (F-07 (a))»; `06` LA-14 cita «`App.jsx:180-182` … é **removido**». |
| **REV3-04** | Atrito | **corrigido** | `theme-color` deixou de ser «(opcional)»: `03-copy…` §1.1 = **obrigatório** trocar para `#ece3d0` **antes do paint** pelo `tema.js` (`index.html:20`), junto com `data-tema`; cobrado em `06` **LA-16** (e citado em LA-08), `04-hierarquia…` §6, `08` §3 item 9, deltas §5. | `grep -rniF "(opcional)" ux/19-landing` → **0**; `grep -rniF "#ece3d0" ux/19-landing` → **11**; `06` LA-16 contém «`meta[name=theme-color]` = `#12100d` … `#ece3d0` … antes do paint (obrigatório)». |
| **REV3-05** | Atrito | **corrigido** | Frase do hero sem a repetição «ao vivo / em tempo real»: «**A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.**» — `03-copy…` §1.2 (literal + nota «sem ‘ao vivo’»), ASCII de `04-hierarquia…` §2.1/§2.2, `06` LA-02 (literal), deltas §5. `LA-04`/`03` §1.3 seguem coerentes (bloco 1 mantém «Mesa ao vivo» como `h3` e «em tempo real» no corpo). | `grep -rniF "ao vivo no celular" ux/19-landing` → **0**; `grep -rniF "no celular: chat e rolagem em tempo real" ux/19-landing` → **3** (03 §1.2, 06 LA-02, deltas). |
| **REV3-06** | Atrito | **corrigido** | **(a) `Esc` decidido já no H1 (não adiado ao H2):** `Esc` **fecha o painel «Tenho um convite»** e devolve o foco ao botão — `04-hierarquia…` §3.2 (sem «H2 decide»), `03-copy…` §3 (linha «Fechar»), `02-fluxos…` §2.2 («L-03 colapsado»), `06` LA-21 e LA-36, `08` §1/§3 item 14/§4, deltas §5. **(b) `localhost` só em dev:** regra do campo (`02-fluxos…` §3) exige **host do Mestral** (`mestral-rpg.com.br`/`www.mestral-rpg.com.br`) para URL absoluta; `localhost`/`127.0.0.1` só quando a página roda em dev; em produção, `localhost` (e qualquer outro host) → erro «Esse link não parece um convite…», sem navegar. Em `02` §3 (texto + tabelas), `03-copy…` §3 («Erro 2 (formato ou host)»), `06` LA-22/LA-23, `05-heuristicas…` (heurística 5 + risco), `08` §3 item 14/§4, deltas §5. | `grep -rniF "Esc \*\*não\*\* é obrigatório" ux/19-landing` → **0**; `04-hierarquia…` §3.2 contém «**`Esc` fecha o painel e devolve o foco ao botão**»; `06` LA-21 contém «segundo toque **ou `Esc`**»; `grep -rniF "localhost" ux/19-landing` → **21** (02 §3, 03 §3, 05, 06 LA-22/23, 07, 08, deltas). |
| **REV3-07** | Atrito | **corrigido** | **(1) LA-02:** «topo < 400 px **sem faixa de estado**; **com faixa, < 520 px e [Criar conta] ainda na dobra**» — `06` LA-02, `04-hierarquia…` §1/§2.1/§2.2/§8, `08` §1, resumo; **(2) LA-09:** «**≥ 80% dos participantes em cada pergunta (mín. 3; com n=5, ≥ 4 de 5)**» + MED-5S com «n≥3; registrar n» — `06`; **(3) LA-17:** parte automática (0 terceiros, 0 fonte externa, CLS = 0, LCP é o `h1`) separada da medição «**LCP do `h1` após o boot ≤ 2,5 s em 4G lento** (`[NV]`, registrar, não inventar)» — `06` LA-17. | `grep -rniF "520 px" ux/19-landing` → **10**; `06` LA-09 contém «≥ 80%»; `06` LA-17 contém «LCP do `h1` após o boot»; `grep -rn "topo de \[Criar conta\] < 400 px" ux/19-landing` → todas as ocorrências com «sem faixa». |
| **REV3-08** | Polimento | **corrigido** | Copy: bloco 3 → «NPCs da mesa com o que o mestre publicou; **as notas dele ficam só com ele**.» (posse no mestre); bloco 2 → «role a perícia **em 1 toque** direto da ficha» (mesmo registro do bloco 1) — `03-copy…` §1.3, resumo (bloco 3), deltas §5. | `grep -rniF "notas privadas só dele" ux/19-landing` → **0**; `grep -rniF "as notas dele ficam só com ele" ux/19-landing` → **5**; `grep -rniF "em 1 toque direto da ficha" ux/19-landing` → **1**; `grep -rniF "role a perícia direto da ficha" ux/19-landing` → **0**. |
| **REV3-09** | Polimento | **corrigido** | `robots index,follow` na raiz fica como sinal, **sem LA próprio**: «o app autenticado não é indexável na prática; o crawler que executa JS vê a landing, que é o público» — `03-copy…` §1.1 (linha `robots`), `06` LA-08 (nota), `08` §3 item 9, deltas §5. | `grep -rniF "robots" ux/19-landing` → **7**; `06` LA-08 contém «**`robots` não é cobrado por LA**». |

**Resumo:** 9 achados → **9 corrigidos** (3 Bloqueador, 4 Atrito, 2 Polimento) · **0 justificados** (nenhum achado foi descartado). Nenhum item correto do H1 foi reaberto.

## 2 · Decisões tomadas onde o R2 dava duas opções

| Item | Opção escolhida | Por quê |
|---|---|---|
| REV3-02(1) marca logada | **Marca → `/` sempre** (`to="/"`; logado, `/` aplica a regra do H1) — recomendação do card/enunciado | Deixa LA-34 literal («a marca aponta para `/`»), mantém **uma** regra só (a do `raiz`) e o `PublicShell` sem caso especial (sai o ternário `auth.user ? '/campanhas' : '/'`). O R2 admitia também manter `/campanhas`; registrado como decisão do H1 em `07`/deltas §2. |
| REV3-02(2) dono do teto | **`AuthContext.iniciar`** (boot) + **`Campanhas.carregar`** (lista) | É onde o `carregando`/`erro` nasce (`AuthContext.jsx:45-76`, `Publicas.jsx:504-508`); `App` fica sem timer próprio. |
| REV3-04 `theme-color` | **Obrigatório** (`#ece3d0` no claro, antes do paint) | Recomendação do R2; o `tema.js` já roda no `<head>` (`index.html:20`). |
| REV3-06 `Esc` | **`Esc` fecha o painel** e devolve o foco ao botão | Mesma tecla do diálogo «Criar campanha» (consistência, heurística 4); não há handler global de Esc na `/campanhas`. |
| REV3-06 `localhost` | **Erro em produção**; aceito só em dev | Recomendação do R2 — o placeholder já ensina o domínio certo (`03` §3); host errado não navega. |
| REV3-07 LA-09 | **≥ 80% (n≥3; com n=5, ≥ 4 de 5)** | Compatível com amostra de 3 pessoas (impossível «4 de 5» com n=3). |

## 3 · Arquivos alterados / criados

| Arquivo | Mudança |
|---|---|
| `ux\19-landing\deltas-para-U4-U5-U6.md` (**novo**, 70 linhas) | Delta curto e operacional: `{id, role, status}`; rotas/destinos de `/` logado + marca → `/`; teto de boot de 10 s + splash; offline na raiz em 2 ramos; outros deltas (theme-color, Esc, host do link, robots, copy, critérios); como o U6 verifica. |
| `ux\19-landing\00-index.md` | Card com FIX2; árvore com o delta; linhas U4/U5/U6 na tabela «como consumir»; proveniência da R2/FIX2. |
| `ux\19-landing\01-summary\resumo-ux.md` | Bloco «Ajustes da revisão R2 (FIX2)»; literais do bloco 3 e do teto 520 px; delta FIX2 na linha do U4 + nova linha U5/U6. |
| `ux\19-landing\02-analysis\01-mapa…` | §2 (marca → `/`), §3 (linha `/` logado; contrato `{id, role, status}`; bloco `raiz` com ativas), §5 (linhas `App.jsx:136`, `Shells.jsx:39`, `AuthContext.jsx`; `App.jsx:180-182` promovido), §6 (`GET /api/campaigns` com `status`, linha do boot). |
| `ux\19-landing\02-analysis\02-fluxos-e-estados.md` | §0 regras 8–10 (splash, offline 2 ramos, teto de boot); F-01 (splash + ⟲ 10 s); F-05/F-06/F-07 (regra por ativas; F-07 ⟲ em 2 ramos); §2.1 (Boot, Carregando longo com dono, nota «offline com sessão guardada»); §2.2 (L-03 colapsado por `Esc`); §2.4 (teto); §3 (regra do host/`localhost` + tabelas); §4; §5 (splash irmão). |
| `ux\19-landing\02-analysis\03-copy-pt-br.md` | §1.1 `theme-color` obrigatório e `robots` sem LA; §1.2 frase do hero; §1.3 blocos 2 e 3; §3 «Erro 2 (formato ou host)» e «Fechar» com `Esc`. |
| `ux\19-landing\02-analysis\04-hierarquia…` | §1 e §8 (teto 400/520 px); ASCII §2.1/§2.2 (frase nova; anotação do teto); §2.2 contrato da dobra; §3.2 `Esc` fechado no H1; §6 `theme-color` no `tema.js`. |
| `ux\19-landing\02-analysis\05-heuristicas-e-riscos.md` | Heurística 3 (Esc), heurística 5 e risco do link colado (host canônico / `localhost` só em dev). |
| `ux\19-landing\02-analysis\06-criterios-aceite-la.md` | MED-5S (n≥3) e MED-BOOT (splash ignorado); LA-02, LA-08, LA-09, LA-11 (contrato + caso E), LA-12, LA-13 (2 ramos), LA-14, LA-15 (dono do teto), LA-16 (`theme-color`), LA-17 (auto × medição), LA-21, LA-22, LA-23, LA-34, LA-36. Numeração e prioridades preservadas (40 critérios, 27 P0 / 13 P1). |
| `ux\19-landing\02-analysis\07-decisoes-abertas.md` | Nota «Decidido no FIX2» + seção «Decisões de UX fechadas na revisão R2 (FIX2)» (REV3-01…09). DL-01…07 inalteradas. |
| `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` | H2: L-03 fecha com `Esc`; medição 400/520 px. U4: §3 itens 1, 6, 9 e novos 11–14. U5: deltas de `router.js`, `App.jsx:136/180-182`, `Shells.jsx:39`, `AuthContext.jsx`, `Campanhas.carregar`, L-03 e `tema.js`. U6: specs e casos novos. |
| `ux\19-landing\03-dossiers\01-fontes-lidas.md` | Linhas novas de evidência: `router.js:83-84`, `App.jsx:132-138` (projeção sem `status`), `AuthContext.jsx:45-76`, `Publicas.jsx:504-508`, `campaigns.route.js:110,122`, `index.html:6`/`:62-68`. |
| `ux\19-landing\03-dossiers\02-estado-atual-e-rotas.md` | §2 (`:136` sem `status`; delta) e §3.4 (`:39` marca → `/`; delta). |
| `evidencia\pos-fase-b\fix2-r2.md` | Esta evidência. |

## 4 · Verificação (grep + git + Pages)

### 4.1 Contagens de controle (rodadas em `ux/19-landing`, `grep -rniF … | wc -l`)

| Procurado | Contagem | Leitura |
|---|---|---|
| `ao vivo no celular` | **0** | frase antiga do hero não sobrou |
| `notas privadas só dele` | **0** | copy antiga (posse invertida) não sobrou |
| `as notas dele ficam só com ele` | **5** | 03 §1.3, resumo, 06?/07/08? e deltas (pelo menos 03/resumo/deltas) |
| `em 1 toque direto da ficha` | **1** | 03 §1.3 (bloco 2) |
| `role a perícia direto da ficha` | **0** | forma antiga removida |
| `(opcional)` | **0** | `theme-color` deixou de ser opcional |
| `id, role, status` | **16** | contrato nos 8 pontos (01/02/06/07/08/dossiês/delta) |
| `exatamente 1 campanha ativa` | **4** | regra por nº de ativas |
| `520 px` | **10** | teto com faixa de estado (04/06/08/resumo/07/delta) |
| `AuthContext.iniciar` | **13** | dono do teto de 10 s |
| `Shells.jsx:39` | **11** | delta da marca → `/` |
| `App.jsx:180-182` | **8** | remoção promovida ao U5 (LA-14) |
| `splash (C23` | **4** | splash em F-01/§0/§5/06 |
| `localhost` | **21** | regra «só em dev» + critérios/handoff/delta |
| `robots` | **7** | `robots` sem LA próprio |
| `Esc **não** é obrigatório` | **0** | decisão do `Esc` não é mais adiada ao H2 |

> Observação: `06` LA-04 e LA-37 apontam para `03` §1.3 por referência (não repetem o literal dos blocos) — a troca de copy do bloco 3 e o «em 1 toque» do bloco 2 propagam-se por essa referência.

### 4.2 Git e Pages

- Arquivos tocados: 13 em `ux\19-landing\` (12 modificados + `deltas-para-U4-U5-U6.md` novo) + esta evidência. **`app\`, `ux\02\`, `ux\03\`, `ux\04…08\`, `ux\13\`, `ux\17\` intocados** (`git status --porcelain` só mostra os meus + `ux/20-landing-ui/` e `.tmp-p3-pyramid/` untracked de terceiros).
- Commit: `4bca7d0` — `docs(ux): ajustes da revisao R2 no H1 (landing e papeis)` na `main`, push fast-forward `7a0dfe4..4bca7d0` para `origin/main` (GitHub Pages publica de `main:/`).
- **Pages (conferido por HTTP em 2026-12-30 23:35 UTC):** as 5 URLs do site (`/`, `/ux/04-wireframes/`, `/ux/05-design-system/`, `/ux/06-mockups/`, `/ux/07-prototipo/`) respondem **200**. Mas o **build do Pages para este commit está `queued`** (junto com a CI: `pages build and deployment` em `4bca7d0`, fila do GitHub Actions) e o site ainda serve um build anterior — os `.md` recentes (`ux/23-revisoes/R2-H1-landing.md`, `ux/19-landing/deltas-para-U4-U5-U6.md`, `evidencia/pos-fase-b/fix2-r2.md`) respondem **404**, enquanto `.md` antigos (`ux/01-pesquisa.md`, `ux/03-arquitetura-informacao.md`, `ux/08-criterios-aceite.md`) respondem 200 e o `ux/06-mockups` publicado ainda não traz o marcador `FIX0/REV-13`. Os builds dos commits anteriores (`7a0dfe4` do R2, `d96f7c7`) aparecem como `completed/cancelled` (substituídos pelo push seguinte). **Conclusão: push ff OK; o rebuild do Pages está pendente na fila do GitHub (fora deste card — o R2 já registrava «rebuild é do X/ops»).** Por isso o metadata do card traz `pages_ok: false`. Este card só altera **markdown** em `ux\19-landing\` e `evidencia\` — não há artefato HTML novo; quando o Pages publicar `4bca7d0`, os `.md` passam a servir a versão corrigida.

## 5 · O que não foi verificado

- **Sem navegador/medição de UI:** este card é spec/UX de documento; H2 (`ux\20-landing-ui\`) ainda não tinha L-01 em `ux\04…08` no HEAD revisado — nenhuma dobra/contraste foi medido aqui (segue para H2/H3/U6). As contagens de LA-02/LA-09/LA-17 são **critérios**, não medições: LA-09 continua `[NV]` (pessoas) e a meta de LCP continua `[NV]` (registrar, não inventar).
- **Leitor de tela real, Safari/iOS, teclado virtual, zoom 200%:** fora do escopo documental (`[NV]` mantido).
- **Código:** `app\` não foi tocado — os deltas (`App.jsx:136/180-182`, `Shells.jsx:39`, `AuthContext.jsx`, `Publicas.jsx:504-508`, `tema.js`) são instrução para U5/U6, verificáveis por `deltas-para-U4-U5-U6.md` §6 e `06` LA-11/LA-13/LA-14/LA-15/LA-16/LA-21/LA-22/LA-23/LA-34.
- **Pages em navegador:** conferido só por HTTP (status) nas 5 URLs — não há artefato visual novo para inspecionar neste card.

## SOURCES

- `ux\23-revisoes\R2-H1-landing.md` → achados `REV3-01…09` (base do FIX2)
- `ux\19-landing\deltas-para-U4-U5-U6.md` → delta curto e operacional para U4/U5/U6 (novo)
- `ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md` → §2, §3, §5, §6 (contrato `{id, role, status}`, marca → `/`, deltas)
- `ux\19-landing\02-analysis\02-fluxos-e-estados.md` → §0.8–10, F-01, F-05–F-07, §2.1, §2.2, §2.4, §3, §4, §5
- `ux\19-landing\02-analysis\03-copy-pt-br.md` → §1.1 (`theme-color`/`robots`), §1.2 hero, §1.3 blocos 2 e 3, §3 (`Esc`, host)
- `ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → §1, §2.1, §2.2, §3.2, §6, §8
- `ux\19-landing\02-analysis\05-heuristicas-e-riscos.md` → heurísticas 3 e 5, risco do link colado
- `ux\19-landing\02-analysis\06-criterios-aceite-la.md` → MED-5S, MED-BOOT, LA-02, 08, 09, 11–17, 21–23, 34, 36
- `ux\19-landing\02-analysis\07-decisoes-abertas.md` → «Decisões de UX fechadas na revisão R2 (FIX2)»
- `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` → §1 (H2), §3 (itens 1, 6, 9, 11–14), §4 (U5/U6)
- `ux\19-landing\03-dossiers\01-fontes-lidas.md` · `02-estado-atual-e-rotas.md` → evidência `arquivo:linha` nova (`App.jsx:136`, `router.js:83-84`, `AuthContext.jsx:45-76`, `Publicas.jsx:504-508`, `campaigns.route.js:110,122`, `index.html:6,62-68`)
- `app\web\src\App.jsx:131-182` · `app\web\src\router.js:83-116` · `app\web\src\context\AuthContext.jsx:45-76` · `app\web\src\components\Shells.jsx:33-51` · `app\web\src\screens\Publicas.jsx:492-540` · `app\web\index.html:6-20,62-68` · `app\server\src\routes\campaigns.route.js:110,122` → leitura somente (nada editado)
