# Evidência — FIX-UX-SES2 · REV36-04 (204 idempotente) + texto do foco (`ux\29\06` §2.3 × `ux\28\04` §4)

- **Card:** FIX-UX-SES2 (`t_0886fea0`) · **Data:** 01/01/2027 (America/Sao_Paulo) · **Perfil:** ux-designer.
- **Origem:** R-SES5b (`app\docs\fase-b\revisao-ses5b-sessions-web.md`, commit `98bda83`), veredito **APROVADO** com **1 pendência de spec/UX** — **REV36-04** — e o resíduo documental do **REV36-02** (`ux\29\06` §2.3 × `ux\28\04` §4).
- **Escopo escrito (só meu):** `ux\28-sessions\` (9 arquivos), `ux\29-sessions-ui\` (5 arquivos) e esta evidência. **Não toquei** `app\` (somente leitura), `decisoes\`, `ux\04…08`, `web\` do original (nunca lido); sem `kanban_create`. O working tree já estava com alterações de outros cards em `app\` (FIX-R3 / catálogo PT-16) — **não** lidas, não tocadas, não staged.
- **O que NÃO foi refeito:** desenho, CSS, HTML das amostras, prints e `medir.mjs` (nenhuma amostra/copy de tela mudou). Correção é de **spec/texto** (o próprio R-SES5b: «correção mínima (spec, não código)»).

## 1 · Achados → corrigido → como verificar

| Item | Sev. | Corrigido | Como verificar |
|---|---|---|---|
| **REV36-04** — estado H «já não estava» inalcançável com o servidor real; `ux\28`/`ux\29` não falavam do **204 idempotente** (SES-39) e F-04 dizia `204`/`404` | Atrito (spec) | **Decisão registrada (a única compatível com SES-39 e com o código já entregue):** `DELETE /api/auth/sessions/:id` de sessão do próprio usuário já revogada/expirada responde **204 idempotente** (`sessions-auth.route.js:61-63`; `auth.js:229-244` — `'revoked'` e `'already'` → `204`) e o cliente **não** distingue «revogou agora» de «já estava revogada» → **`204` = sucesso normal (F-03)** (linha some; anúncio «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» — fallback «do aparelho que não sabemos qual…» de `03` §7; `GET` silencioso); **só `404`** dispara o estado **H** (anúncio «Esse aparelho já não estava conectado. A lista foi atualizada.»; linha some; `GET`; sem alerta). Registrado em `ux\28\02` §1 (matriz H + nota REV36-04), F-04, F-12, §4 (gatilho dos anúncios), §5.4; `ux\28\06` SES-14, SES-16 (dois ramos), SES-39; `ux\28\03` §4/§7; `ux\28\01` §2/§4; `ux\28\05` §1 (heurística 5); `ux\28\09` §3 e §5.3/§5.10; `resumo-ux` item 8; `ux\29\06` §2.2/§2.5/§3; `ux\29\03` §1–§3; `ux\29\05` DIV-07. O código já estava assim (`sessoes.jsx:270-273`; testes `sessoes.test.jsx:704-717` e `:328-337`) — nada reaberto. | `grep -rn "204 idempotente" ux/28-sessions ux/29-sessions-ui` → **5 linhas** (antes: **0**); `grep -rn "REV36-04" ux/28-sessions ux/29-sessions-ui` → **23 linhas / 12 arquivos**; `grep -n "F-04" ux/28-sessions/02-analysis/02-fluxos-e-estados.md` → ramo `404`→H e ramo 204 idempotente→F-03; `grep -n "SES-16" ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` → critério com os dois ramos; contagem de critérios inalterada: **48 = 40 P0 · 8 P1**. |
| **REV36-02 (resíduo)** — `ux\29\06` §2.3 dizia que o foco vai a [Tentar de novo] «quando o usuário tabula», contra `ux\28\04` §4 (foco **programático**) | Atrito (documental) | **Canônico declarado: `ux\28\04` §4** (apoiado por `ux\28\03` §8 e `ux\28\09` §5.3) — nota de abertura no `ux\28\04` §4. `ux\29\06` §2.3 (linha «Erro (C87)») reescrita: `AlertaAuth` com `foco={false}`, **o foco vai programaticamente para [Tentar de novo]** em todo erro de carga D (inclusive no retry que falha) e em todo erro de revogação com retry (DELETE/POST); `409 current_session` (sem retry) mantém o foco; **não** espera o usuário tabular; remete a `ux\28\04` §4 e a DIV-07. A linha de foco após remover a linha também passou a dizer «canônico: `ux\28\04` §4; esta §2.3 só reproduz». `ux\29\05` ganhou **DIV-07** (a e b) registrando a divergência e o fechamento; o código segue o canônico (`sessoes.jsx:163-165, 286-287, 336-337`). | `grep -n "tabula" ux/29-sessions-ui/02-analysis/06-handoff-ses3-ses5.md` → **1 linha**, só a que nega o texto antigo («**Não** espera o usuário tabular (texto antigo desta §2.3, superado — DIV-07)»); `grep -n "canônico" ux/29-sessions-ui/02-analysis/06-handoff-ses3-ses5.md` → §2.3 (erro C87 e foco); `grep -n "DIV-07" ux/29-sessions-ui/02-analysis/05-decisoes-e-divergencias.md` → cabeçalho, linha de ajustes e tabela; `grep -n "Texto canônico do foco" ux/28-sessions/02-analysis/04-hierarquia-acessibilidade-360-1280.md`. |

**Total: 2 de 2 corrigidos** (REV36-04 + resíduo do REV36-02). Nenhum outro achado do R-SES5b foi reaberto.

## 2 · Arquivos alterados

| Arquivo | Delta |
|---|---|
| `ux\28-sessions\02-analysis\02-fluxos-e-estados.md` | Linha H renomeada para «só `404`» + nota REV36-04 (204 idempotente = F-03; fontes no servidor/cliente); **F-04** com os dois ramos (`404`→H · 204 idempotente→F-03); **F-12**; nota «Gatilho dos anúncios (REV36-04)»; regra §5.4. |
| `ux\28-sessions\02-analysis\06-criterios-aceite-ses.md` | **SES-14** (+ vale para 204 idempotente); **SES-16** reescrito em dois ramos (`404`→H; 204 idempotente→F-03, `sessoes.jsx:270-273`); **SES-39** (+ 204 indistinguível → SES-14; só 404 = H/SES-16). Contagem **48 = 40 P0 · 8 P1** inalterada. |
| `ux\28-sessions\02-analysis\03-copy-pt-br.md` | §4 H («só no `404`; 204 idempotente usa o anúncio normal»); §7 «Já não estava» exclusivo do `404`; `204` → «Saiu de um». |
| `ux\28-sessions\02-analysis\01-onde-vive-ia-e-mapa-telas.md` | SS-01 H (`404`→H; 204 idempotente = F-03 — REV36-04); §4 nota do `204` idempotente. |
| `ux\28-sessions\02-analysis\05-heuristicas-e-riscos.md` | Heurística 5 (prevenção de erro): `204` novo/idempotente = sucesso normal; só `404` → H. |
| `ux\28-sessions\02-analysis\04-hierarquia-acessibilidade-360-1280.md` | §4: nota «Texto canônico do foco» (foco programático em [Tentar de novo]; `AlertaAuth foco={false}`). |
| `ux\28-sessions\02-analysis\09-handoff-ses2-ses3-ses4-ses5.md` | §3 `DELETE` (cliente não distingue `'revoked'`/`'already'`); §5.3 (204→F-03; 404→H); §5.10 (stub de 204 idempotente). |
| `ux\28-sessions\01-summary\resumo-ux.md` | Cabeçalho «Ajustes FIX-SES2 (REV36-04)»; item 8 (lista desatualizada: 204 = sucesso; só 404 → H). |
| `ux\28-sessions\00-index.md` | Proveniência: linha «Ajustes FIX-SES2 (REV36-04)». |
| `ux\29-sessions-ui\02-analysis\06-handoff-ses3-ses5.md` | §2.2 linha [Sair deste aparelho] (204 nova/idempotente → F-03; 404 → H); §2.3 erro C87 alinhado ao canônico `ux\28\04` §4; §2.3 foco após remover (canônico); §2.5 testes (204 idempotente); §3 rastreabilidade. |
| `ux\29-sessions-ui\02-analysis\03-telas-e-estados.md` | §1 linha `ss-01-h-ja-nao-estava` (H só no `404`; 204 idempotente = E/resultado — REV36-04); §2 matriz H; §3 região viva (gatilho). **Nenhum HTML/print mudou.** |
| `ux\29-sessions-ui\02-analysis\05-decisoes-e-divergencias.md` | Título `DIV-01…07`; linha «Ajustes do R-SES5b / FIX-SES2»; **DIV-07** (a: 204 idempotente × H; b: `06` §2.3 × `ux\28\04` §4 — canônico `ux\28\04` §4). |
| `ux\29-sessions-ui\01-summary\resumo-ui.md` | §4: linha dos ajustes pós-R-SES5b (REV36-04). |
| `ux\29-sessions-ui\00-index.md` | `DIV-01…07` (2 linhas) + proveniência «Ajustes FIX-SES2 pós-R-SES5b». |
| `evidencia\pos-fase-b\fixux-ses.md` | Este arquivo. |

## 3 · Verificação (números reais)

- **`node ux/29-sessions-ui/03-dossiers/medir.mjs`** (só para revalidar; nenhuma amostra/CSS mudou):
  `quadros: 66 | prints: 82 | falhas texto: 0 | ui: 0 | alvos<44: 0 | alvos<48: 0 | overflow/layout: 0 | aria/copy: 0 | reduced-motion: 0 | pares: 0 | salto>8: 0 | total: 0`
  `menores — texto: 5.44 | ui: 3.23 | foco: 5.22 | salto 360: 1 px | salto 1280: 1 px`
  As 4 PNGs que o `medir.mjs` regravou com ruído de bytes (estados 1100 claro/escuro, `ss-01-a` 1280/360 escuro) foram **revertidas** ao HEAD — o commit é só de `.md` (0 binários).
- **Grep de controle (em `ux/28-sessions` + `ux/29-sessions-ui`):** `204 idempotente` = **5** linhas (antes **0**); `REV36-04` = **23** linhas / **12** arquivos; `DIV-07` em `ux\29` = **7** linhas; `tabula` em `ux\29\06` = **1** (a que nega o texto antigo); resíduos de `204/404` = só a linha histórica da DIV-07 (descrevendo o texto antigo).
- **Critérios:** `^| \*\*SES-` = **48**; `P0` = **40**; `P1` = **8** (inalterado).
- **Base conferida no HEAD, somente leitura:** `app\server\src\auth.js:232-244` (`revokeUserSession`: `'revoked'`/`'already'`/`'not_found'`); `app\server\src\routes\sessions-auth.route.js:61-63` (`not_found`→404, senão 204); `app\web\src\components\sessoes.jsx:270-273` (204 → `concluirRevogacao(s, false)`; 404 → `concluirRevogacao(s, true)`), `:163-165, 286-287, 336-337` (foco em [Tentar de novo]).
- **Fronteira:** `git status` — meus arquivos são só `ux/28-sessions/**` (9), `ux/29-sessions-ui/**` (5) e `evidencia/pos-fase-b/fixux-ses.md`. `app/server/src/catalog.js`, `app/server/test/catalog-i18n.test.js`, `app/web/src/push.js`, `app/web/src/components/Notificacoes.jsx`, `app/web/src/components/sessoes.jsx` e `app/e2e/tests/zz-fixr3-probe.spec.mjs` (outros cards) **não** entraram no commit.
- **Commit + push:** ver §5 (preenchido após o push).

## 4 · O que NÃO verifiquei

- Nada no código foi alterado; não rodei `npm test`/`e2e` (fora do meu escopo e o código não mudou). Os números de unidade/e2e citados são os do R-SES5b (`sessoes.test.jsx:704-717`, `:328-337`), não reexecutados aqui.
- Não abri leitor de tela nem navegador real: a correção é textual; o HTML/CSS/JS está idêntico ao HEAD (0 binários no commit).
- Não validei a renderização visual do Pages além do HTTP/sha256 (§5).

## 5 · Fechamento (commit, Pages)

- **Commit 1:** `fe0bdb4` — `docs(ux): registra 204 idempotente nas sessoes (REV36-04) e alinha o texto de foco` (15 arquivos: 9 de `ux/28-sessions/`, 5 de `ux/29-sessions-ui/`, esta evidência; +96/−27; 0 binários, 0 arquivos de `app/`).
- **Push:** `git push origin main` → **fast-forward** `e3ab81f..fe0bdb4` (inclui o `c1fb48a` PT-16 que já estava commitado localmente por outro card). `git rev-parse HEAD origin/main` → `fe0bdb41142cb1083fd245efc80b1c3b5bc74b22` nos dois.
- **GitHub Pages (HTTP + sha256 == HEAD, após ~35 s):** todos **200** e `sha256(download) == sha256(git show HEAD:<path>)` exatamente (LF, sem normalizar):
  - `/ux/28-sessions/02-analysis/02-fluxos-e-estados.md` → `f7829c2bb12ac192…`
  - `/ux/28-sessions/02-analysis/06-criterios-aceite-ses.md` → `9f088bff2a2a647a…`
  - `/ux/29-sessions-ui/02-analysis/06-handoff-ses3-ses5.md` → `7b775a4530308d18…`
  - `/ux/29-sessions-ui/02-analysis/05-decisoes-e-divergencias.md` → `9d7cd984459406f3…`
  - `/ux/29-sessions-ui/index.html` → `de3b13350a44ead3…`
  - `/evidencia/pos-fase-b/fixux-ses.md` → `047ba493054ec64d…`
  `pages_ok = true`.
- **Nota de ambiente:** `curl -o <arquivo>` no Git Bash deu `rc=23` (como já registrado em `github-pages.md`); o HTTP foi lido com `python3 urllib` (mesmo host `voidmainuser.github.io`).
