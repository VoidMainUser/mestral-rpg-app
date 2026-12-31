# X · Consistência global de UX/UI — auditoria, correções e revalidação (2026-12-30)

- **Card:** X · `t_da12cb56` · **Dono do passe:** frontend-engineer · **HEAD de partida:** `30255c5` (errata REV8-06 do R7; árvore limpa exceto `.tmp-p3-pyramid/` de terceiro) · **Base:** `main`.
- **Pedido do dono:** revisar **todos** os artefatos de UX/UI e atualizar o que for aplicável às novas telas/comportamentos (landing, cadastro/Google, recuperação, exclusão de conta, convite por e-mail, papéis, Sua conta/Membros/sessão) — inclusive **wireframes** e **protótipo funcional**.
- **Escopo tocado:** `ux\02-jornadas.md`, `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\`, `ux\05-design-system\`, `ux\06-mockups\`, `ux\07-prototipo\`, `ux\08-criterios-aceite.md`, `ux\10-testes-de-morte.md`, e — por atribuição explícita do orchestrator (REV6-08, REV8-05c) — os rótulos de `title` em `ux\13`, `ux\15`, `ux\17`, `ux\19` e 2 linhas do `ux\20-landing-ui`. **`app\` não foi tocado**; `web\` do original nunca lido; sem `kanban_create`; nenhuma funcionalidade nova (só alinhamento ao já decidido).
- **Não escolhido por mim:** REV2-03 / REV-12(b) (hierarquia de IV-05(b): [Entrar nesta mesa] primário × [Sair e usar outra conta]) continua **aguardando decisão do dono** — nada alterado em 04/05/06/07 nem em AC-200. Registrado em §5.

---

## 1 · Auditoria (checklist artefato × o que precisava mudar)

Legenda: ✅ corrigido neste passe · ➖ conferido, já estava certo · ⏳ pendência do dono (não decidida).

| # | Artefato | Problema encontrado (`arquivo:linha` / rota) | Estado |
|---|---|---|---|
| A1 | `ux\04-wireframes\index.html` | **G1** (`:4235-4255`, `/c/:id/campanha`) desenhava a rota com «Mestre (o jogador não tem ⚙)» (`:4237`), «O jogador não tem esta tela (não há ⚙ no cabeçalho dele)» (`:4254`), «Não existe «Sair da campanha» para o jogador» (`:4255`) e remoção com «O personagem dele fica na campanha» (`:4252`) **ao lado** da nova CM-03 (`:5320`) — 2 desenhos normativos na mesma rota (REV8-01). | ✅ G1 virou **ponteiro** para CM-03/CM-04 (corpo, `beh` e `st` antigos removidos; id/âncora preservados) |
| A2 | `ux\04-wireframes\index.html` | **E19** (`:2039-2082`, `/conta`) desenhava `/conta` pré-CM-01 (só [Trocar senha], sem «Como você entra»/«Sair») ao lado de CM-01 (`:5175`); **E20** (`:2084-2127`) repetia os estados da conta no desenho antigo (e CM-01E já existe). | ✅ E19 → **ponteiro** para CM-01; E20 → **ponteiro** para CM-01E (estados seguem em CM-01E) |
| A3 | `ux\04-wireframes\index.html` | Notas de foco com **⚙ só mestre / sem ⚙** no cabeçalho do jogador (`:1864`, `:2444`, `:2514`, `:2527`, `:2529`, `:2945`, `:3067`, `:3115`, `:3308`, `:3503`, `:4237`, `:4334`) contra §3.8/AC-281 (⚙ visível a todos — M3). | ✅ 11 linhas reescritas («⚙ Campanha; Membros para todos/leitura; Convites/Ajustes só do mestre») |
| A4 | `ux\04-wireframes\index.html` | `<head>` sem `<link rel="icon" href="data:,">` → 404 de `/favicon.ico` no console (REV8-06 / errata). | ✅ literal declarado (`:9`) |
| A5 | `ux\04-wireframes\index.html` | Cabeçalho de cobertura dizia «**Convite** (6 telas, **G1/G2**)» e «o vazio de **G1** (Membros)» (`:483`) e listava `G1 · G2` na linha de convites (`:875`) — G1 é Membros. | ✅ texto corrigido (IV-01…IV-06; vazio de CM-03; G2 ponteiro → IV-01/IV-02) |
| A6 | `ux\04-wireframes\index.html` | Títulos de aba «Convite · Mestral» / «Minhas campanhas · Mestral» (`:4772`, `:4925`) × contrato do sufixo único « · Mestral RPG» (AC-253; REV6-08). | ✅ «· Mestral RPG» |
| A7 | `ux\04-wireframes\index.html` | Linha de cobertura «Acesso: setup do mestre (aposentado), login, **reset sem e-mail**» (`:872`) — o reset sem e-mail não existe (J15 é link do e-mail). | ✅ reescrita (login Google/e-mail, criar conta, recuperação por link, trocar/definir senha) |
| B1 | `ux\05-design-system\index.html` | **C62** — checkbox «Sair da mesa depois de transferir» sem `aria-describedby` e `<small>` sem `id` nos 2 palcos (`:7821`, `:7836`) — perdeu o padrão do protótipo (REV8-02). | ✅ `id="ajuda-sair-c62"`/`"ajuda-sair-c62-c"` + `aria-describedby` casado (conferido no DOM: `chkDescOk=true`) |
| B2 | `ux\05-design-system\index.html` | Lead do documento com **cauda duplicada** do convite (`:2353`: «…que o frontend e os mockups (A6) vão consumir. moldura da aba Convites, … que o frontend e os mockups (A6) vão consumir.») — REV8-05a. | ✅ cauda removida |
| B3 | `ux\05-design-system\index.html` | Link «Tema claro» → `#tema` (`:2369`): âncora inexistente (o id real é `#tema-claro`, `:2749`). | ✅ `href="#tema-claro"` (0 âncora quebrada no artefato) |
| B4 | `ux\05-design-system\index.html` | «Ordem em SC-01: … [Trocar senha] → [Minhas campanhas] → [Excluir minha conta]» (`:5613`) repetia a ordem antiga de `/conta`. | ✅ ordem de CM-01 + nota de que SC-02/SC-03 seguem com C33 |
| B5 | `ux\05-design-system\index.html` | `title` de rota exemplificado como «Entrar · Mestral» (`:4949`). | ✅ «Entrar · Mestral RPG» (sufixo único) |
| C1 | `ux\06-mockups\index.html` | **CT-01/CT-01C/CT-01K/CT-01X** (`:3742-3778`) desenhavam `/conta` pré-CM-01 ao lado de CM-01 (`:4949`) — REV8-01 (o mockup não tem CM-01E; os estados ficam no wireframe/Demo). | ✅ 4 telas viraram **ponteiros** para CM-01/CM-01C (ids e âncoras preservados; 116/232 inalterados) |
| C2 | `ux\06-mockups\index.html` | Checkbox «Sair da mesa depois de transferir» do gerador `cmLinha` sem `aria-describedby`/`id` na ajuda (`:4810-4813`) — REV8-02. | ✅ `<small id="{p}-ajuda-sair">` + `aria-describedby` no `<input>` (2/2 checkboxes do artefato com `describedby` válido) |
| C3 | `ux\06-mockups\index.html` | README listava CT-01…CT-01X como telas de `/conta` (desenho antigo). | ✅ README atualizado (ponteiros + nota do passe X) |
| D1 | `ux\07-prototipo\index.html` | README `#/redefinir-senha` dizia «Aceita também o **código do mestre** (Campanha → Membros) como token» (`README:90`) — o código do mestre está aposentado (FIX0/REV-03) e o protótipo não o aceita. | ✅ README corrigido («só o link do e-mail vale») |
| D2 | `ux\07-prototipo\index.html` | Rota top-level desconhecida (`#/xyz`) e campanha com id inexistente (`#/c/nao-existe/mesa`) **redirecionavam** para `/campanhas` com toast, em vez de mostrar «Página não encontrada» — AC-103 (P1) sem correspondência no protótipo. | ✅ `checarAcesso` não desvia mais: render cai no 404 existente («Página não encontrada» + [Ir para Minhas campanhas]); conferido `#/xyz`, `#/c/cr/xyz`, `#/c/nao-existe/mesa` |
| D3 | `ux\07-prototipo\index.html` | Roteiro (20 passos) e rotas: conferir coerência `/` → cadastro → vazia → criar → Mesa, Google, esqueci → redefinir, excluir, convite por e-mail, Sua conta/Membros, sessão expirada. | ➖ **já coerente** (20 passos × 39 rotas medidas: ver §3) |
| E1 | `ux\08-criterios-aceite.md` | **AC-043** (`:166`, P0) exigia ausência de «⚙ Campanha» ao jogador, sem a nota de superação — reprovava CM-04/AC-281 (REV8-03). | ✅ nota M3/X + «exceto o ⚙ Campanha» + lista sem ⚙ |
| E2 | `ux\08-criterios-aceite.md` | **AC-097** (`:622`) com «Esperado: sem ⚙ no cabeçalho» apesar da nota M3 — contradição interna. | ✅ Esperado alinhado à nota (⚙ aparece; Membros leitura; convites/ajustes só mestre) |
| E3 | `ux\08-criterios-aceite.md` | **AC-001** (`:109`) e **P-04** (`:645`) cobravam MED-360 em «36 rotas + 404» × 49 rotas atuais (REV8-05b). | ✅ «49 rotas do protótipo + 404 (incl. L-01…L-05 e CM-01…CM-05)» |
| E4 | `ux\08-criterios-aceite.md` | Contagem «36 P0» × «35 P0 nominal» sem amarração (REV8-04); `Total ACs 106` no template de relatório (`:852,880-881`); «P-01…P-77» (`:24`); «J01–J16» (`:13,932`). | ✅ frase de amarração em §2.1.5; template → 310; P-01…P-77B; J01–J21 |
| E5 | `ux\08-criterios-aceite.md` | **Sem matriz AC ↔ tela** consolidada. | ✅ nova **§3.15 Matriz AC ↔ tela** (48 blocos, 310 ACs, soma conferida = 310) + nota de telas-ponteiro |
| E6 | `ux\08-criterios-aceite.md` | Título «2.8 Campanha (⚙ — **só mestre**: membros, convites, ajustes)» (`:620`) contra CM-03/CM-04. | ✅ «Membros para todos (CM-03/CM-04); Convites/Ajustes (só mestre)» |
| E7 | `ux\08-criterios-aceite.md` | §0 (observação do protótipo) dizia «Mesa (jogador Rafa): sem ⚙ Campanha» (`:81`). | ✅ «com ⚙ (Membros somente leitura — M3)» |
| F1 | `ux\03-arquitetura-informacao.md` | **§1.6** (`:104`): «para o jogador não existe o botão ⚙ Campanha»; diagrama «⚙ só Mestre» (`:209`) e «(só Mestre)» nas sub-abas (`:240`); matriz §4 «(sem ⚙)» (`:457`) e «**⚙ Campanha** … não existe» (`:463`); §6.4 «o jogador não tem ⚙» (`:521,523`) e §9.1 «⚙ só mestre» (`:733`) — contra §3.6/§3.8 (REV8-01). | ✅ 8 linhas emendadas para «⚙ visível a todos; Convites/Ajustes só do mestre; Membros leitura ao jogador» |
| F2 | `ux\03-arquitetura-informacao.md` | Resíduo REV2-01 pedido pelo orchestrator (`ux\03:570` «Só é possível gerar código para jogadores»): **já não existia** — a linha foi reescrita pelo M3 (`:640`, «Campanha — Membros (CM-03 mestre/CM-04 jogador)»). | ➖ reconferido por grep: «gerar código»/«Criar código» em `ux\03` = 0 |
| F3 | `ux\03-arquitetura-informacao.md` | Faltava o **mapa das rotas públicas** conferido contra o card (o card cita `/cadastrar` e `/esqueci`; as canônicas são `/criar-conta` e `/esqueci-senha`). | ✅ nota «Mapa das rotas públicas (passe X)» com as rotas canônicas + «`/cadastrar` e `/esqueci` **não são rotas**» |
| F4 | `ux\03-arquitetura-informacao.md` | §6 (ajuda de 1º uso) não cobria login v2/Google/recuperação; §8.1 sem estados de `/privacidade`, `/termos`, `/documentos`. | ✅ nova **§6.5 Ajuda no auth v2** (camada C; o que não aparece) + linha de estados em §8.1 |
| F5 | `ux\03-arquitetura-informacao.md` | Cache offline citava `password-reset` (`:563`/`:561`) e SOURCES citava «16 jornadas» (`:5`, `:930`). | ✅ «rotas de auth (`/api/auth/*`)»; «21 jornadas» |
| G1 | `ux\02-jornadas.md` | **J01** era o «setup do primeiro mestre» («Sua mesa começa aqui», «Criar conta de mestre», `setup_closed`) e o fluxo de «Gerar link de convite» copiável (`:78-129`) — aposentados (H1/H2/H3, LA-30…LA-32; IV-01). | ✅ **J01 reescrita**: landing `/` → Criar conta → `/campanhas` vazia (L-02) → «Criar minha primeira campanha» (vira mestre) → cartão «Próximo passo» → convite por e-mail → ficha |
| G2 | `ux\02-jornadas.md` | **J02** dizia que «o aceite sempre cria usuário» e «se já tem conta o convite não serve» (`:139-148,169`) — superado por G1/G2/G3 (IV-19…IV-23, `/join`, Google). | ✅ **J02 reescrita** (prévia IV-03, aceite AV-09 com Google 1º, 409 mantém o convite, 404 único) + novo **J19** (conta existente/Google/já membro) |
| G3 | `ux\02-jornadas.md` | **J15** era «Redefinir senha sem e-mail» com «Gerar código de redefinição», «Só é possível gerar código para jogadores» e «Copiar» (`:748-782`) — o código do mestre foi aposentado. | ✅ **J15 reescrita**: esqueci → link do e-mail → redefinir (AV-04→AV-05→AV-07), 30 min, uso único, sessões revogadas |
| G4 | `ux\02-jornadas.md` | **J16** usava «O personagem **dele** fica na campanha; ele perde o acesso» (`:800`), «jogador não tem «sair da campanha» … não desenhar um botão que não existe» (`:811`) e «não existe transferir GM» (`:812`) — REV6-07/REV8-01. | ✅ **J16 reescrita** (CM-03/CM-04: remover com confirmação inline e «O personagem fica na mesa.», transferir mestre, sair como jogador, GM único, arquivar, excluir) |
| G5 | `ux\02-jornadas.md` | Faltavam as jornadas novas (Google/login, convite por e-mail lado GM, aceite com conta existente, excluir conta, Sua conta); índice e matriz com 16 jornadas; lacunas de servidor que a Fase B resolveu (`:868-869`); SOURCES só da Fase A. | ✅ **J17–J21** novas; índice/roteiro/matriz/SOURCES/lacunas atualizados («Resolvidas na Fase B: saíram desta tabela») |
| H1 | `ux\10-testes-de-morte.md` | Referência `ux\04 F4 (linhas 2046, 2051, 2054)` (`:17`) apontava para linhas antigas (F4 agora em 2955+; o texto em 2877/2979/2984). | ✅ linha atualizada |
| H2 | `ux\13`, `ux\15`, `ux\17`, `ux\19` | 23 linhas de `title` com «· Mestral» em vez do sufixo único «· Mestral RPG» (REV6-08, carry do orchestrator). | ✅ 23 substituições (0 restantes com `· Mestral` sem RPG) |
| H3 | `ux\20-landing-ui\index.html` | `:135` e `:209` diziam «…e **só então `og:image`**», contra a nota M3 na mesma página (`:229,231`) — REV8-05c. | ✅ «`og:image` = cartão de marca 1200×630 no `<head>` (M3/AC-301), independente da captura; a prova no corpo continua proibida sem captura real (LA-10)» |
| H4 | `ux\10`, `ux\11`, `ux\12` | Labels/referências antigas. | ➖ sem resíduo de login/setup/convite/papéis; `ux\12` só fala do splash (C23, AC-106/P-64) |
| H5 | `ux\02…08` (texto) | Varredura de resíduo: «não envia e-mail nem gera código», «setup do primeiro mestre», «Sua mesa começa aqui», «Criar conta de mestre/link», «Código de redefinição», «Copiar mensagem», «copiar link», «· Mestral» | ✅ 0 ocorrências fora de notas históricas/negativas («Becos a evitar», «superado», «Removido») |
| I1 | `ux\04`/`06`/`03` | Tema claro nas telas antigas | ➖ wireframes são lo-fi com prévia de tema no harness (`data-wf-tema`); mockups: **todo** quadro tem o alternador Escuro\|Claro (116 grupos / 232 botões) e 44 quadros claros; **nenhuma** tela antiga sem tema |
| I2 | `ux\04`/`05`/`06` | Telas citadas que não existem / links quebrados no índice | ✅ 0 âncora quebrada: 95 links no índice de 04 (95/95 ids), 0 em 05 (corrigido `#tema`), 491 âncoras internas + 118 links de rota em 06 (todos os ids `t-*` existem) |
| J1 | REV2-03 / REV-12(b) | Hierarquia de IV-05(b): 04 + AC-200 em (A) [Entrar nesta mesa] secundário; 06 + 05 em (B) primário; 07 em (C) [Sair] primário. | ⏳ **aguardando o dono** (recomendação do orchestrator: [Entrar nesta mesa] primário). Nada alterado; registrado em §5 |

---

## 2 · O que mudou de verdade (por artefato)

| Artefato | Mudanças | Contagens depois |
|---|---|---|
| `ux\02-jornadas.md` | 4 jornadas reescritas (J01, J02, J15, J16) + 5 novas (J17 login/senha/Google + CM-05; J18 convite por e-mail lado GM; J19 aceite com conta existente; J20 excluir conta; J21 Sua conta) + header/roteiro/índice/matriz/SOURCES/lacunas | **21 jornadas** (J01–J21) |
| `ux\03-arquitetura-informacao.md` | 8 emendas de ⚙ (§1.6, diagrama, §4, §6.4, §9.1); mapa de rotas públicas; §6.5 ajuda do auth v2; §8.1 páginas legais; cache/auth; «21 jornadas» | 0 «⚙ só mestre» / «sem ⚙» |
| `ux\04-wireframes\` | G1→CM-03/CM-04, E19→CM-01, E20→CM-01E (ponteiros), favicon `data:,`, 11 notas de foco do ⚙, 2 titles, 3 linhas de cobertura, README | **95 telas · 190 quadros**, 95 links no índice, 0 âncora quebrada, 0 erro |
| `ux\05-design-system\` | C62 com `aria-describedby` (2 palcos), lead sem cauda duplicada, `#tema-claro`, ordem de CM-01, título com sufixo; README | **64 componentes · 121 tokens**, 0 âncora quebrada, 0 erro |
| `ux\06-mockups\` | CT-01/CT-01C/CT-01K/CT-01X → ponteiros (CM-01/CM-01C), checkbox com `aria-describedby` (gerador), README | **116 telas · 232 quadros**, 491 âncoras (0 quebrada), 0 erro |
| `ux\07-prototipo\` | AC-103: rota desconhecida/id inexistente → 404 «Página não encontrada» (não redireciona); README do reset corrigido. Roteiro 20 passos conferido como coerente | **49 rotas + 404**; 78 checagens de rota (39 × 2 viewports) PASS |
| `ux\08-criterios-aceite.md` | AC-043 (nota), AC-097 (esperado), AC-001/P-04 (49 rotas), amarração 36×35 P0, template 310, P-77B, J01–J21, título 2.8, §0; **nova §3.15 Matriz AC ↔ tela** (48 blocos, soma 310) | **310 ACs** (AC-001…AC-310) |
| `ux\10…12` | `ux\10` linha do F4 atualizada; 11/12 conferidos sem resíduo | — |
| `ux\13/15/17/19/20` | 23 `title` → «· Mestral RPG»; 1 frase de `og:image` no 20 | — |

---

## 3 · Revalidação em Chromium (real, headless; servidor estático local `http.server`)

**Ambiente:** Chromium do Playwright (`app\e2e\node_modules\playwright`), DPR 1, viewports **1280×720** e **360×800**, 2 temas (escuro padrão / claro pelo controle do harness). Scripts no scratch do agente, fora do repo.

| Artefato | Viewport | Telas/quadros | Âncoras (quebradas) | Overflow (scrollWidth−innerWidth) | Erro de console/página | Outros |
|---|---|---|---|---|---|---|
| `04-wireframes` | 1280×720 | 95 telas · 190 `.wf` | 95 no índice (0) | 0 | 0 | `data-total-telas=95`; 0 `/favicon.ico` 404 |
| `04-wireframes` | 360×800 | 95 · 190 | 95 (0) | 0 | 0 | — |
| `04` tema claro | 1280 | — | — | 0 | 0 | `data-wf-tema=claro`, `theme-color=#ece3d0`, `aria-pressed=true` |
| `05-design-system` | 1280×720 | 64 `article.ds-comp` · 121 tokens | 0 quebradas (corrigida `#tema`) | 0 | 0 | C62: `aria-describedby=ajuda-sair-c62` → id existe; claro idem |
| `05-design-system` | 360×800 | 64 · 121 | 0 | 0 | 0 | — |
| `05` tema claro | 1280 | — | — | 0 | 0 | `data-tema=claro`, `theme-color=#ece3d0` |
| `06-mockups` | 1280×720 | 116 `.mk-tela` · 232 `.mk-quadro` | 491 internas + 118 de rota (**0** quebradas) | 0 | 0 | CT-01 → link `#t-cm01` vivo; 2/2 checkboxes com `describedby` válido |
| `06-mockups` | 360×800 | 116 · 232 | 491 (0) | 0 | 0 | — |
| `07-prototipo` | 1280 + 360 | 39 rotas × 2 viewports = **78** checagens | — | 0 em todas | 0 em todas | **0 alvo < 44 px** fora da barra do protótipo; `h1` presente em todas (exceto os redirects esperados) |
| `07` Roteiro | 1280 | **20/20** passos | — | 0 | 0 | cada passo leva à rota esperada (passo 1 → `#/`; 14 → `#/conta`; 15 → `#/c/cr/campanha/convites`; 20 → `#/entrar?voltar=%23%2Fconta`) |
| `07` 404 (AC-103) | 1280 | 3 rotas | — | 0 | 0 | `#/xyz`, `#/c/cr/xyz`, `#/c/nao-existe/mesa` → `h1` «Página não encontrada» + [Ir para Minhas campanhas] |

**Resumo:** 0 erro JS, 0 overflow horizontal, 0 link/âncora quebrada no índice, alvos ≥ 44 px no protótipo (78 checagens), `theme-color` #12100d ⇄ #ece3d0 nos 4 artefatos; contagens batem com o texto (95/190 · 64/121 · 116/232 · 310 ACs · 21 jornadas).

**O que NÃO foi verificado (com motivo):**
- **Contraste AA** nó a nó dos 4 artefatos e dos 232 quadros: não re-medido neste passe (os números vigentes são os das evidências de M3/H3/FIX7 — 88 pares/59 alvos no DS; mín. 5,11:1 claro e 5,44:1+ escuro nos mockups; 0 falhas). Só as páginas-índice foram abertas aqui.
- **Alvos ≥44 nos artefatos 04/05/06**: não medidos elemento a elemento (catálogo do DS/README trazem as medições validadas nos passes anteriores); a medição de alvos deste passe foi no **protótipo**.
- **Leitor de tela real** (NVDA/JAWS/VoiceOver/TalkBack) e árvore de acessibilidade CDP — só atributos/ordem conferidos no DOM.
- **Safari/iOS, Firefox, zoom 200%, alto contraste do Windows**, `prefers-reduced-motion` nos artefatos tocados.
- **Rede real / backend**: 409/429/5xx, envio de e-mail (Resend), callback Google, WS 4401 — simulados no protótipo; são U4/U5/U6.
- **GitHub Pages** por HTTP — conferido após o push (ver §4).
- `app\` não foi lido para validar rotas reais; a fonte das rotas foi `ux\03` §10.1 + protótipo.

---

## 4 · Commits e publicação

- Commit único atômico na `main`: `docs(ux): consistencia global dos artefatos apos as novas telas` (só arquivos deste card; `app\` intocado; `.tmp-p3-pyramid/` de terceiro não entrou).
- Push **fast-forward** `30255c5..a1fb452` (`origin main`). **GitHub Pages conferido por HTTP:** `/`, `/ux/04-wireframes/`, `/ux/05-design-system/`, `/ux/06-mockups/`, `/ux/07-prototipo/` = **200**, e `ux/04-wireframes/index.html`, `ux/05-design-system/index.html`, `ux/06-mockups/index.html`, `ux/07-prototipo/index.html`, `ux/08-criterios-aceite.md` e `evidencia/pos-fase-b/consistencia-ux-ui.md` baixados do Pages com **hash idêntico ao HEAD** (md5 após normalizar CRLF). Marcadores conferidos no servido: «ponteiro para CM-03» (04), `ajuda-sair-c62` (05), «ponteiro para CM-01» (06), `__404__` (07), «3.15 Matriz AC» (08).

---

## 5 · Pendências e o que o U4/U5/U6 precisa saber

1. **⏳ REV2-03 / REV-12(b) — decisão do dono:** hierarquia de **IV-05(b)** (convite com sessão, outro e-mail). Hoje: `04`+AC-200 = [Entrar nesta mesa] **secundário**; `06`+`05` = primário; `07` = [Sair e usar outra conta] primário. Recomendação do orchestrator: **[Entrar nesta mesa] primário**. Nada foi alterado.
2. **Rotas canônicas (não trocar por apelidos):** `/criar-conta` (não `/cadastrar`), `/esqueci-senha` (não `/esqueci`), `/redefinir-senha?token=`, `/confirmar-email?token=`, `/convite/:token` + `/convite/:token/aceitar`, `/conta`, `/conta/definir-senha` (DM-03), `/conta/excluir`, `/conta/excluida` (pública), `/documentos`, `/licenca`, `/privacidade`, `/termos`, `/setup` + `/primeiro-acesso` → redirect (0 contas → `/criar-conta`; ≥ 1 → `/entrar`).
3. **`title` único:** sufixo ` · Mestral RPG` em todas as rotas (nunca `· Mestral`).
4. **⚙ e papéis:** ⚙ visível a todos (`aria-label="Campanha"`, AC-281); **Membros** para todos (mestre remove/transfere; jogador lê e sai); **Convites/Ajustes** só do mestre; conta sem papel global (`checarAcesso` recebe `{id, role, status}` e conta ativas).
5. **Protótipo = referência funcional do 404 (AC-103):** rota desconhecida ou id inexistente **não** redireciona para `/campanhas` — mostra «Página não encontrada» + [Ir para Minhas campanhas]. Quem implementar roteamento no app deve reproduzir isso (rota top-level desconhecida e `/c/:id` inexistente).
6. **Convite:** o único caminho é o **e-mail** (sem «Gerar link»/«Copiar link»/token na tela do GM — AC-179); o bloco de sucesso é uniforme (AC-183/184); `Pendente · e-mail não saiu` → [Reenviar] sem cooldown.
7. **Estados de `/conta`:** descritos em **CM-01E** (wireframe `ux\04`) e no Demo do protótipo; o desenho hi-fi é **CM-01** (`ux\06`). Não há tela CM-01E nos mockups (só ponteiros CT-01K/CT-01X).
8. **Vieram de REV6-08/REV8-05** (fora do destino original): 23 títulos em `ux\13/15/17/19` e 1 frase de `og:image` em `ux\20-landing-ui` foram corrigidos aqui; `og:image` é o cartão de marca 1200×630 no `<head>` (LA-08 emendada / AC-301), **não** depende de captura real; a prova no corpo continua proibida sem captura (LA-10).
9. **UI de referência para implementação:** `ux\04` (95 telas), `ux\05` (64 comp/121 tokens), `ux\06` (116/232), `ux\07` (49 rotas + Roteiro 20 passos), critérios em `ux\08` com a **§3.15** para achar a tela de cada bloco de AC.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — J01–J21 (J17–J21 novas neste passe).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §1.6, §2.1, §3.6–§3.8, §4, §6.5, §7, §8.1, §10.1.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` · `README.md` — G1/E19/E20 ponteiros, CM-01/CM-01E/CM-03/CM-04 canônicas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` — C62 (aria-describedby), lead, #tema-claro.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html` · `README.md` — CT-01* ponteiros, checkbox.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` · `README.md` — roteador (404 AC-103), Roteiro 20 passos, rotas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` — AC-001…AC-310, §3.15 matriz AC ↔ tela.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R7-M3-conta-membros-artefatos.md` — REV8-01…06 (aplicados aqui).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\` · `ux\14-auth-ui\` · `ux\15-auth-account-delete\` · `ux\16-auth-account-delete-ui\` · `ux\17-invite-email\` · `ux\18-invite-email-ui\` · `ux\19-landing\` · `ux\20-landing-ui\` · `ux\21-conta-membros\` · `ux\22-conta-membros-ui\` — decisões das cadeias novas (lidas, não editadas; só os títulos citados no H2).
