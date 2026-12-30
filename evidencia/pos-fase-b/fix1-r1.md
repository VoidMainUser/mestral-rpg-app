# Evidência — FIX1 · Ajustes da revisão R1 (G3 · convite por e-mail) nos artefatos

**Card:** FIX1 (depende do FIX0 `t_29d290c6` e do R1 `ux\23-revisoes\R1-G3-convite-email.md`, commit `4b039f5`, HEAD revisado `b1b21cb`) · **Data:** 2026-12-30
**Base:** HEAD pós-FIX0 (`7b4c660`, com `d96f7c7`). Cada `REV2-01…06` foi **revalidado no HEAD atual** antes de mexer — o FIX0 já tinha resolvido a maior parte do que cruza a R0; só o que ainda existia virou correção.
**Escopo:** `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\index.html`, `ux\05-design-system\index.html`, `ux\06-mockups\index.html` + esta evidência. **`ux\07-prototipo` e `ux\08-criterios-aceite` não precisaram de edição** (revalidados). **`app\` não foi tocado**; `web\` do original nunca lido; sem `kanban_create`.

## 1 · Tabela REV2 → status → arquivo → como verificar

| REV2 | Sev. | Status | O que foi feito / onde | Como verificar |
|---|---|---|---|---|
| **REV2-01** | Bloqueador | **já resolvido no FIX0** (+ 3 resquícios limpos aqui) | O FIX0 (`d96f7c7`, REV-03) removeu `authCodigoDeCampanha`, o ramo do código em `F.redefinir`, o botão «Código de redefinição» em Membros, `H['gerar-codigo']` e as seeds; reescreveu a tela G1 do wireframe, `ux\08` AC-098/P-48 e `ux\03:433`. **Revalidado no HEAD:** 0 botão/código no protótipo (6 rotas, 2 vp, 2 temas) e 0 «Gerar código» em `04/05/06`. **Resíduo limpo aqui (só `ux\03`):** `§3.6` ainda trazia «(validade padrão 30 min, 5–1440; código mostrado **uma vez** com **Copiar**; alvo precisa ser `player`)» depois da negativa; a matriz GM×Jogador (`§4`) e a regra de honestidade ainda listavam «**código de reset**» em ⚙ Campanha. Três trechos apagados → `ux\03` não menciona mais o mecanismo como vivo. **Sem ADR**: o fluxo foi removido, não justificado. | `grep -n "authCodigoDeCampanha\|gerar-codigo\|Código de redefinição\|código de reset" ux\03 ux\04 ux\05 ux\06 ux\07` → só negativas/emendas; protótipo `#/c/cr/campanha` sem botão; `ux\03:315,356,359` sem os resquícios; `ux\08` AC-098/P-48 (emenda FIX0/REV-03). |
| **REV2-02** | Bloqueador | **já resolvido no FIX0** (+ 1 resíduo análogo limpo aqui) | Corpos de **AC-036** (`08:156`: passo 1 → «Convidar jogadores» → Campanha → Convites, convite por e-mail), **AC-055** (`:193`: 404 único + «Peça a quem te convidou um novo convite pelo e-mail.» + **Para** mascarado) e **AC-056** (`:194`: 409 novo + [Entrar] → `/entrar?voltar=/convite/:token`, Google primeiro) reescritos pelo FIX0 (REV-02 residual). **Revalidado no HEAD:** nenhum dos 3 corpos exige mais o fluxo abolido; 0 «novo link ao mestre» / «Gerar link de convite» como esperado. **Resíduo análogo limpo aqui:** o corpo de **AC-137** (`:253`) ainda tinha o passo «(e) [Copiar mensagem para o mestre] disponível no 409» + «Esperado: (a)–(e)» (a nota G3 só dizia que o passo «sai») → passo removido, «(a)–(d) como descrito», nota ajustada. | `ux\08:156,193,194,253`; `grep -rn "novo link ao mestre\|Gerar link de convite\|Copiar mensagem para o mestre" ux\03 ux\04 ux\05 ux\06 ux\07 ux\08` → só negativas/emendas. |
| **REV2-03** | Atrito | **decisão do dono — não decidido aqui** | As **3 hierarquias** de IV-05(b) seguem de pé no HEAD (nada foi escolhido): G1/AC-200 = `[Entrar nesta mesa]` **secundário** (`ux\17…02:54`, `ux\08:369`); mockup `06` (`:3740` primário + `:3817` «segue primário») e DS `05` (`:6708`, versão G2) = **Entrar primário**; protótipo `07` (`:4313-4314`) = **`[Sair e usar outra conta]` primário** e Entrar secundário. Mesma pergunta aberta pelo FIX0 (REV-12(b)). **Nada em `04/05/06/07`+AC-200 foi tocado** — alinhar só depois da resposta (**pergunta ao dono, §4**). | Ver §4 (pergunta 1). Código: `ux\06:3740`, `ux\07:4313-4314`, `ux\05:6708`, `ux\08:369`. |
| **REV2-04** | Atrito | **corrigido** | **Wireframe `04`:** o corpo duplicado de **G2** virou **ponteiro** para `#iv01` (cartão `.note` «O desenho desta tela está em IV-01 · Convites (convite por e-mail)» + links `#iv01`/`#iv02` + linha «Ponteiro: mesma rota de IV-01»); `five/focus/beh/st/mob` reescritos para o ponteiro (0 `undefined`). O corpo duplicado de **E9** (prévia) virou **ponteiro** para `#iv03` (links `#iv03`/`#iv04`/`#iv05`/`#iv06`), com `five/focus/beh/st/mob` idem. **Mockup `06`:** **E4** (mesma prévia) virou **ponteiro** para IV-03 — `.ms-cartao` «O desenho desta tela está em IV-03» + `[Abrir IV-03 · prévia do convite]` → `#t-iv03` (1 corpo por rota; IV-03 é o canônico, IV-03C o claro, IV-06/IV-06L o 404). Contagens preservadas: 79 telas/158 frames (`04`) e 93 telas/186 quadros (`06`). | `ux\04` G2/E9 (DOM: 8 e 14 links para `#iv01/#iv02` e `#iv03…`); `node probe_anchors` → 352 âncoras internas em `04`, **0 quebradas**; `#t-iv03` existe (`06`); screenshots §3. |
| **REV2-05** | Polimento | **corrigido** | **`ux\03` §3.6** ganhou o bloco **«IV-E1 · o e-mail que o jogador recebe (não renderizado)»** com a copy **literal** do G1 (`ux\17…03` §5): metadados (De `Mestral <nao-responda@mestral-rpg.com.br>` sem Reply-To, Assunto + variante sem `{Mestre}`, pré-cabeçalho, link único, `multipart/alternative`, sem rastreio), o **corpo texto puro** em bloco cercado, os **8 blocos HTML** na ordem (título → papel → CTA único `[Aceitar convite]` → link em texto → conta existente → validade → «Não esperava…» → rodapé) e as regras (CTA único, texto idêntico com/sem conta, reenvio = mesma mensagem, `America/Sao_Paulo`, log sem token). **`ux\05` C50**: `<details id="c50-iv-e1">` «IV-E1 · o e-mail que o jogador recebe (não renderizado) — bloco literal do G1» dentro da ficha C50 (fora de `.ds-comp`: a contagem **50 componentes** não muda). Critérios citados: AC-209 e AC-212. | `grep -rn "IV-E1" ux\03 ux\05 ux\08` → 03 (bloco), 05 (`c50-iv-e1`), 08 (AC-209/212); `ux\03` §3.6 «Corpo — versão texto puro (literal)»; screenshot §3. |
| **REV2-06** | Polimento | **parte 1: justificado (falso positivo do R1) · parte 2: já resolvido no FIX0** | **(1) Nota de IV-05(a) «Prefere usar outra conta? Saia em Minhas campanhas e abra o link de novo.»** (`ux\07:4308`, `ux\06:3730`): o R1 dizia «inventada, ausente do G1/G2», mas o literal está **no G1** desde `4db8ac1` — `ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md:108` (variante **(a) mesmo e-mail**, campo `nota`) — e no **G2** `ux\18-invite-email-ui\02-analysis\03-telas-e-estados.md:77` (coluna «nota»). Ou seja, é copy **com fonte**, não do G3; apagá-la quebraria a literalidade cobrada. **Nada mudou** em `06/07` (registrado como justificado). **(2) Token `--fonte-dado`** «…código do mestre»: o FIX0 já trocou por «Expressão e total da rolagem, hora, contagem, valores numéricos» (`ux\05:2202`). | `git show HEAD:ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md \| grep -n "Prefere usar outra conta"` (linha 108, arquivo de `4db8ac1`, anterior ao G3); `ux\18…03:77`; `ux\05:2202`; `grep -rn "código do mestre" ux\05` → 0. |

**Resumo:** 6 achados → **2 corrigidos** (REV2-04, REV2-05) · **2 já resolvidos no FIX0** (REV2-01 com 3 resquícios limpos aqui; REV2-02) · **1 decisão do dono** (REV2-03, coincide com a REV-12(b) do FIX0) · **1 justificado** (REV2-06 parte 1, com fonte no G1/G2; parte 2 já OK no FIX0).

## 2 · O que mudou por arquivo

| Arquivo | Mudança |
|---|---|
| `ux\03-arquitetura-informacao.md` | §3.6: novas linhas do bloco **IV-E1** (metadados + texto puro literal + 8 blocos HTML + regras); §3.6 Membros sem o resquício «validade 30 min · código uma vez com Copiar»; §4 matriz e regra de honestidade sem «código de reset». |
| `ux\04-wireframes\index.html` | **G2** e **E9** com **corpo-ponteiro** (`.note` + links internos) para `#iv01`/`#iv02` e `#iv03…`; anotações (`why/five/focus/beh/second/st/mob`) reescritas como ponteiro; `t` do G2 indica «ponteiro para IV-01». |
| `ux\05-design-system\index.html` | C50: `<details id="c50-iv-e1">` com o bloco literal **IV-E1** (assunto, texto puro, blocos HTML, regras). Sem tocar em `.ds-comp` (continua 50), 75 pares, 42 alvos, 112 tokens. |
| `ux\06-mockups\index.html` | **E4** com **corpo-ponteiro** para IV-03 (`vTela` com `.ms-cartao` + `[Abrir IV-03]` → `#t-iv03`); `why` aponta o desenho canônico. |
| `ux\08-criterios-aceite.md` | **AC-137:** removido o passo «(e) [Copiar mensagem para o mestre] disponível no 409» do corpo executável («Esperado: (a)–(d)»); nota G3 ajustada (FIX1/REV2-02). AC-036/055/056 e AC-098/P-48 já estavam emendados pelo FIX0 (revalidados). |

## 3 · Revalidação em Chromium (headless, Playwright do `app\e2e`; `python3 -m http.server 8160` na raiz)

`fix1_validate.mjs` → 4 artefatos × **2 viewports (1280×720, 360×800) × 2 temas (escuro/claro)**:

| Artefato | Medido | Erros de console/página | Overflow |
|---|---|---|---|
| `ux\04-wireframes` | **79** `section.screen` · **158** `.frame` · **79** links no índice · **0** `undefined`/`NaN` · **352** âncoras `#…` internas → **0 quebradas** · G2 → `#iv01`/`#iv02` (8 links), E9 → `#iv03/#iv04/#iv05/#iv06` (14 links) | **0** | **0** (doc e app) |
| `ux\05-design-system` | **50** `article.ds-comp` · **75** `tr[data-contraste]` · **42** `tr[data-alvo-linha]` · falhas **0 / 0** · `#c50-iv-e1` presente nos 2 temas · 0 `undefined` | **0** | **0** |
| `ux\06-mockups` | **93** `.mk-tela` · **186** `.mk-quadro` · **186** `.fr` exatos (93× 360×800 + 93× 1280×720, `frBadH=0`/`frBadW=0`) · E4 com 1 link `#t-iv03` (âncora existe) · 0 `undefined` | **0** | **0** |
| `ux\07-prototipo` | 6 rotas × 2 vp × 2 temas = **24 combinações** (`#/entrar`, `#/convite/convite-pendente`, `#/convite/convite-pendente/aceitar`, `#/c/cr/campanha`, `#/c/cr/campanha/convites`, `#/redefinir-senha?token=abc-1234`): **0** erro, **0** overflow, **0** alvo <44, **0** «gerar código»/«Código de redefinição» vivo, `#/redefinir-senha?token=abc-1234` → «Este link não vale mais» | **0** | **0** |

**Screenshots (conferência visual):** G2 e E9 renderizam o cartão-ponteiro legível, sem `undefined`; o `<details>` IV-E1 do DS abre com todos os blocos; E4 do mockup mostra o cartão «O desenho desta tela está em IV-03» + `[Abrir IV-03]`.

## 4 · Perguntas ao dono (não decididas aqui)

1. **REV2-03 / REV-12(b) — hierarquia de IV-05(b) (convite com sessão de outra conta):** continua com **3 versões** — (A) G1/AC-200: `[Entrar nesta mesa]` **secundário** (disponível, não bloqueia — DI-03); (B) mockup `06` + DS `05`: **Entrar primário**; (C) protótipo `07`: **`[Sair e usar outra conta]` primário** e Entrar secundário. Precisa de **uma** decisão do dono; as três superfícies (`04/05/06/07` + AC-200) só devem ser alinhadas depois dela. Recomendação da R1: (A), com `[Sair e usar outra conta]` secundário ao lado — nenhum primário empurrando para a conta errada.

## 5 · O que não foi verificado

- Leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS, Firefox, zoom 200% e alto contraste do Windows — fora do Chromium desta máquina.
- Varredura de contraste **por nó** depois da troca do corpo de E4 no mockup (o nó novo reusa `.ms-cartao`/`.ms-cartao__titulo`/`.ms-auth__apoio`, já medidos nos 75 pares do DS e nos nós do IV-06); contadores do DS conferidos (75 pares, 0 falhas).
- GitHub Pages em navegador (só HTTP + grep do conteúdo servido, §6).

## 6 · Publicação

- **Commit:** `5192e5b` — `docs(ux): ajustes da revisao R1 (convite por e-mail)` — em `origin/main` (ff: `a99e80f..5192e5b`).
- **Pages:** run `pages build and deployment` do `5192e5b` → **completed success**. As 5 URLs respondem **200**:
  - `/` → 200 · `/ux/04-wireframes/` → 200 · `/ux/05-design-system/` → 200 · `/ux/06-mockups/` → 200 · `/ux/07-prototipo/` → 200.
- **Conteúdo servido = HEAD:** `/ux/04-wireframes/` traz **`FIX1/REV2-04` (3×)** e **«Ponteiro: mesma rota» (2×)**; `/ux/05-design-system/` traz **`c50-iv-e1`** e **`FIX1/REV2-05`**; `/ux/06-mockups/` traz **«desenho único em IV-03»** e **`FIX1/REV2-04` (2×)**; `/ux/07-prototipo/` sem mudança (não foi tocado). **`pages_ok = true`.**
- Árvore de trabalho: só untracked de terceiros (`.tmp-p3-pyramid/`, `ux\20-landing-ui/`), não tocados — nada pendente do FIX1.

## SOURCES

- `ux\23-revisoes\R1-G3-convite-email.md` → achados REV2-01…06 (base deste card)
- `evidencia\pos-fase-b\fix0-r0.md` → o que o FIX0 já tinha resolvido (REV2-01/02/06-token)
- `ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md` §5 e `:108` → copy literal do e-mail (**IV-E1**) e a nota de IV-05(a)
- `ux\18-invite-email-ui\02-analysis\05-handoff-g3-u6.md` §5 e `03-telas-e-estados.md:77-78` → layout do e-mail e as notas de IV-05
- `ux\03-arquitetura-informacao.md` §3.6 → bloco IV-E1; Membros sem código
- `ux\04-wireframes\index.html` (G2/E9 ponteiros) · `ux\05-design-system\index.html` (C50 + IV-E1) · `ux\06-mockups\index.html` (E4 ponteiro)
- `ux\08-criterios-aceite.md` → AC-036/055/056 (REV2-02), AC-098/P-48 (REV2-01), AC-209/212 (IV-E1), AC-200 (REV2-03)
