# Evidência — FIX0 · Ajustes da revisão R0 (U2/U3/E2/G2) nos artefatos/UI (pós-G3)

**Card:** FIX0 (depende de R0 `ux\23-revisoes\R0-lote-inicial.md` e do G3 `b1b21cb`) · **Data:** 2026-12-30
**Base revisada:** `4b039f5` (R1) sobre `b1b21cb` (G3) — o R0 mediu `20d7e5e`/`e3b4d15` **enquanto o G3 rodava**, então cada achado `REV-01…13` foi **revalidado no HEAD atual** antes de mexer: o que o G3 já resolveu ficou registrado como «já resolvido», só o que ainda existia virou correção.
**Escopo:** `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\index.html`, `ux\05-design-system\index.html`, `ux\06-mockups\index.html`, `ux\07-prototipo\index.html` + `README.md`, `ux\08-criterios-aceite.md`, `ux\13-auth-ux\02-analysis\*` e `ux\14-auth-ui\` (handoff, docs e `telas\aceite-convite.html`), `ux\18-invite-email-ui\02-analysis\06` (nota) e esta evidência. **`app\` não foi tocado**; `web\` do original nunca lido; sem `kanban_create`.

## 1 · Tabela REV → status → arquivo → como verificar

| REV | Severidade | Status | O que foi feito / onde | Como verificar |
|---|---|---|---|---|
| **REV-01** | Bloqueador | **já resolvido pelo G3** | O convite por e-mail entrou nos 6 artefatos no `b1b21cb` (IV-01…06, C42–C50, 20 telas de mockup, protótipo de ponta a ponta, AC-179…212). Revalidado no HEAD: **0** «Gerar link»/«Copiar link» como ação viva em `04/05/06/07`; «Gerar link» só aparece em negativas («sem «Gerar link»»). | `grep -n "Gerar link\|Copiar link" ux/0[4567]-*/index.html` → só notas de negação; `ux\04` tem grupo Convite (IV-01…IV-06); `ux\06` tem 93 telas/186 quadros; `ux\08` tem AC-179…212. |
| **REV-02** | Bloqueador | **já resolvido pelo G3 + emenda residual corrigida aqui** | G3 reformou **AC-099** e **P-47** e criou AC-179…212. **Restava aberto** e foi corrigido: o **corpo** de **AC-055** e **AC-056** ainda tinham o texto antigo («Peça um novo link ao mestre»; dica antiga do 409) e **AC-036** ainda mandava «Gerar link de convite»; a frase «o código do mestre… segue aceito como token legado» vivia em `ux\03:433`. | `ux\08`: AC-055 (404 único + «Peça a quem te convidou um novo convite pelo e-mail.» + Para mascarado), AC-056 (409 novo + [Entrar], Google primeiro), AC-036 (passo 1 → [Convidar jogadores] → Convites); `grep -n "novo link ao mestre\|Gerar link de convite\|segue aceito" ux\03… ux\08` → só negativas/emendas. |
| **REV-03** | Bloqueador | **corrigido** | **Protótipo (`07`):** removidos `authCodigoDeCampanha`, o ramo que aceitava o código em `F.redefinir`, o botão «Código de redefinição» em Membros, o handler `H['gerar-codigo']` (+ `copiar-codigo`/`abrir-redefinir`), os campos `codigos` das seeds e o CSS `.codigo-grande`; textos de backup/export sem «códigos». **Wireframe `04` G1:** cartão sem o botão, `t/why/five/focus/beh/second/st` reescritos. **`ux\03:315`** e `:433`: Membros sem código; código não é aceito. **`ux\07\README`:** rota `#/c/:id/campanha` sem código. **`ux\08`:** AC-098 reescrito (emenda FIX0/REV-03) e P-48 reescrito (conferir que **não há** código; recuperação = link do e-mail, AC-134…AC-136). **Sem ADR:** o fluxo foi removido, não justificado. | Protótipo `#/c/cr/campanha` (Membros): 0 botão «Código de redefinição»; `#/redefinir-senha?token=abc-1234` → h1 «Este link não vale mais»; `grep -n "gerar-codigo\|authCodigoDeCampanha\|Código de redefinição" ux/04 ux/07` → 0; `node --check` do JS inline do `07` OK. |
| **REV-04** | Atrito | **corrigido** | `ux\08`: **AC-052** emendado (botão nasce habilitado, sem `disabled` por campo vazio; validação inline no submit/blur; **sem medidor de força** — só «Pelo menos 10 caracteres. Pode ser uma frase.»); **AC-053** emendado ([Entrar] habilitado; saídas do auth v2 = [Esqueci minha senha], [Criar conta] e [Voltar ao convite] — não existe mais «Redefinir senha» no login); nota de substituição (`:200`) atualizada. UI já estava conforme (protótipo `#/primeiro-acesso`: botão sem `disabled`, sem medidor). | `ux\08` AC-052/AC-053 e linha «> Substituição»; protótipo `#/primeiro-acesso` com campos vazios: botão clicável. |
| **REV-05** | Atrito | **já resolvido pelo G3** | 409 devolve [Entrar] → `/entrar?voltar=/convite/:token`; 0 «Copiar mensagem para o mestre» como ação (só na negativa «saiu/nada de»); 0 «peça um novo link ao mestre»; IV-06 usa «Peça a quem te convidou um novo convite pelo e-mail.». Corpo de AC-055/AC-056 ajustado (ver REV-02). | `grep -rn "Copiar mensagem\|novo link ao mestre" ux\03 ux\04 ux\05 ux\06 ux\07 ux\08` → só negativas; protótipo 409 (passo 12 do fluxo) mostra o alerta com [Entrar]. |
| **REV-06** | Atrito | **justificado — nada a mudar** | C39 continua **fora do fluxo** (página SC-02 é o caminho canônico, ED-26 P0), no DS como componente congelado. O aviso que o R0 pedia além do AC-168 já está em `ux\08` §2.1.2 (`:268`, «Decisão de fluxo (ED-26)… C39 existe no DS fora do fluxo»); DS diz o mesmo. Travado no fluxo: 0 `[role=dialog]`/`aria-modal` no caminho de exclusão. | `ux\08:268`; `grep -n "C39" ux\08`; protótipo `#/conta/excluir`: 0 diálogo. |
| **REV-07** | Atrito | **corrigido (só o `ux\14` restava)** | **`ux\14-auth-ui\telas\aceite-convite.html`:** reordenado ao G1/G2 — `[Continuar com o Google]` (48 px, 1ª ação) → divisor «ou crie sua conta com e-mail e senha» → 3 campos + [Mostrar]/requisito → [Aceitar convite e entrar] → [Já tenho conta — entrar]. Mockup `06` (AV-09/IV-04), wireframe `04` (IV-04) e protótipo `07` **já estavam** com o Google primeiro desde o G3. Docs U2 acompanharam (`01-componentes-novos` C32, `03-telas-estados-splash` tabela/ordem de foco, `04-contraste-alvos`) e nota em `ux\18…06 §5`. | `telas\aceite-convite.html` (DOM: `ms-btn-google` antes do `<form>`); medido 360×800 e 1280×720, 2 temas: 0 erro, 0 overflow, 0 controle <44, foco inicial `H1`, Tab = Google → nome → e-mail → senha → Mostrar → Aceitar → Já tenho conta → Licença. |
| **REV-08** | Atrito | **já resolvido pelo G3** | Protótipo `07`: prévia com sessão em 3 ramos — (a) mesmo e-mail → [Entrar nesta mesa]; (b) outro e-mail → aviso «Este convite foi enviado para …» + [Entrar nesta mesa] + [Sair e usar outra conta]; (c) já membro → «Você já está nesta mesa» + [Ir para a mesa]. O aceite com sessão volta para a prévia (IV-05). Sumiu o texto «o Mestral ainda não junta um convite à conta que já existe». | Código em `07` (`viewConvite`: `jaMembro`/`mesmoEmail`/senão) e `viewConviteAceitar` (`if (usuarioAtual()) return viewConvite(r)`); medição: sessão de membro em `#/convite/convite-pendente` → «Você já está nesta mesa», 0 overflow. |
| **REV-09** | Atrito | **já resolvido pelo G3** | Cartão C48 nos 3 artefatos: **Mesa · Seu papel · Para (a•••@exemplo.com) · Validade** + «Léo convidou você pelo e-mail». «Sistema»/«Na mesa» saíram do cartão. | `07` `conviteCartaoHTML`; `06` `vDados()` (IV-03/E4); `04` IV-03; mockup/prévia medidos com «r•••@exemplo.com» e sem o e-mail completo. |
| **REV-10** | Atrito | **corrigido** | Prevaleceu a **ordem de tabulação** (DOM = visual, AX-04) e o **U1** passou a dizer isso: ASCII do AV-01 em `ux\13…\04-hierarquia-acessibilidade-360-1280.md` com `[Esqueci minha senha]`/`[Criar conta]` **depois** do `[Entrar]` + nota do ajuste; `03-copy` (Link 1), `05-ajuda` e `06-heuristicas` alinhados; decisão registrada em `ux\13…\08-decisoes-abertas.md`; achado 1 do `ux\14…\05-handoff-u3.md` marcado **confirmado**. | `ux\13…04` §2 ASCII; `ux\13…08` («Decisões de UX fechadas após a revisão R0»); Tab real em `#/entrar` 360: Google → E-mail → Senha → Mostrar → Entrar → Esqueci → Criar conta. |
| **REV-11** | Atrito | **verificado aqui (publicação)** | `git push origin main` (ff) após o R1 (`4b039f5`); Pages conferido por HTTP nas 5 URLs depois do rebuild (ver §3). | `curl -s https://voidmainuser.github.io/mestral-rpg-app/ux/06-mockups/` contém «FIX0/REV-13»; as 5 URLs respondem 200 (ver §3.3). |
| **REV-12** | Polimento | **decisão do dono** | Não decidido aqui: (a) dobra de 400 px do G1 no 360 (impossível no shell real — já escrito como «acima de 800 px» nos AC do G3); (b) hierarquia de **IV-05(b)** — G1/AC-200 pedem [Entrar nesta mesa] secundário, o mockup `06` desenha primário, o protótipo `07` inverte ([Sair e usar outra conta] primário) e o DS repete a versão do G2 (R1 REV2-03). **Pergunta ao dono no §5.** | Ver §5. |
| **REV-13** | Polimento | **corrigido** | Mockups (`06`), DS (`05`) e protótipo (`07`): `.ms-passos li` e `li.is-feito` passam de `--cor-texto-3` para **`--cor-texto-2`** → o «Próximo passo» (M2) sai de **4,50:1** para **6,62:1** no escuro. Meta do `06` atualizada com a medição nova (**escuro mínimo 5,44:1** em 4.179 nós; claro 5,11:1 em 893 nós; 5.072 nós no total; 0 falhas). **AC-116** com a contagem nova (era «2.449 nós/tema»; agora 5.072 nos 186 quadros e DS 75 pares). | `node mk_contraste.mjs` (§3.2); `ux\06` §«Conferência»; `ux\08` AC-116. |

**Resumo:** 13 achados → **1 já OK e ficou OK** (REV-06, justificado) · **5 já resolvidos pelo G3** com revalidação (REV-01, 05, 08, 09 — e REV-02 com resíduo corrigido) · **6 corrigidos aqui** (REV-02 residual, 03, 04, 07, 10, 13) · **1 verificado na publicação** (REV-11) · **1 decisão do dono** (REV-12).

## 2 · O que mudou por arquivo (fora a linha REV)

| Arquivo | Mudança |
|---|---|
| `ux\07-prototipo\index.html` + `README.md` | Código do mestre removido de ponta a ponta (função, ramo do form, botão, handlers, seeds, CSS, textos de backup); `.ms-passos` com `--cor-texto-2`. |
| `ux\04-wireframes\index.html` | Tela **G1** (Membros) sem o botão «Gerar código de redefinição»; anotações reescritas; `.ms-passos` com `--cor-texto-2` (CSS compartilhado). |
| `ux\05-design-system\index.html` | `.ms-passos` com `--cor-texto-2`; descrição do token `--fonte-dado` sem «código do mestre». |
| `ux\06-mockups\index.html` | `.ms-passos li`/`li.is-feito` com `--cor-texto-2`; meta de contraste do §«Conferência» atualizada (escuro mínimo 5,44:1; 4.179+893 = 5.072 nós; FIX0/REV-13). |
| `ux\03-arquitetura-informacao.md` | §3.6 Membros sem código; §«Recuperação de senha»: código **não** é aceito. |
| `ux\08-criterios-aceite.md` | AC-052, AC-053, AC-036, AC-055, AC-056, AC-098, AC-116 e P-48 emendados; nota de substituição (`:200`). |
| `ux\14-auth-ui\telas\aceite-convite.html` | Google primeiro + divisor «ou crie sua conta com e-mail e senha» + formulário. |
| `ux\13-auth-ux\02-analysis\04/03/05/06/08` | ASCII do AV-01 corrigido; copy/ajuda/heurística alinhadas; decisão de ordem de foco registrada. |
| `ux\14-auth-ui\02-analysis\01/03/04/05` | C32 (divisor), tabela de telas/ordem de foco, posições medidas e achado 1 do handoff. |
| `ux\18-invite-email-ui\02-analysis\06` | §5: `ux\14` alinhado ao Google primeiro (FIX0/REV-07). |

## 3 · Revalidação em Chromium (headless, Playwright do `app\e2e`; `python3 -m http.server 8160` na raiz do repo)

### 3.1 Contagens e erros (1440×1000 + 360×800)

| Artefato | Medido | Erros de console/página | Overflow |
|---|---|---|---|
| `ux\04-wireframes` | **79** `section.screen` · **158** `.frame` · **79** links em `#indice-in` · 0 `undefined`/`NaN` · G1 sem botão de código (`gerar código` = 0) | **0** | **0** (1440 e 360) |
| `ux\05-design-system` | **50** `article.ds-comp` · **75** `tr[data-contraste]` · **42** `tr[data-alvo-linha]` · resumo: escuro texto **4,68** / UI 3,17 · claro **4,88** / UI 3,27 · pares 75/75 · falhas **0/0** · alvos **42**, 0 abaixo · `--largura-convite-cartao` 560px | **0** | **0** |
| `ux\06-mockups` | **93** `.mk-tela` · **186** `.mk-quadro` · **186** `.fr` medidos: **93× 360×800 + 93× 1280×720 exatos, 0 fora** · 372 links · 0 «Gerar link» | **0** | **0** (1440 e 360) |
| `ux\07-prototipo` | JS inline `node --check` OK (04=1 script, 05=2, 06=1, 07=2) | **0** | **0** |
| `ux\14-auth-ui\telas\aceite-convite.html` | 360×800 e 1280×720 × escuro/claro: `H1` focado ao abrir; Google topo 225 px (360) / 305 px (1280); submit topo 609/668 px; **0** controle <44; 0 erro; 0 overflow | **0** | **0** |

### 3.2 Contraste do mockup (varredura por nó de texto, 186 quadros, cada um no seu tema)

- Antes: **escuro mínimo 4,50:1** — texto do cartão «Próximo passo» (M2), `li` em `--cor-texto-3` sobre `rgb(58,47,28)`.
- Depois (`--cor-texto-2`): M2 mede **6,62:1**; **escuro mínimo 5,44:1** (placeholder do campo falso / hora da rolagem, M1/M2); **claro mínimo 5,11:1** (kicker do auth, AV-01C/E4); **0 falhas**; **5.072 nós** (4.179 escuro + 893 claro).
- DS inalterado (75 pares, 4,68/4,88, 0 falhas).

### 3.3 Protótipo — fluxo e medições (2 viewports × 2 temas)

- **Fluxo do convite (22 passos clicados, 22 PASS):** enviar vazio → erro inline; enviar válido → «Convite enviado para…» + linha Pendente; [Revogar] → confirmação inline (`role=group`), foco em [Cancelar], `Esc` cancela; confirmar → Revogado; [Reenviar] → status + «Reenviar em m:ss» `disabled`; visitante abre a prévia (`Para` mascarado, sem e-mail completo) → aceite → cai em `/c/cr/mesa`; 404 único idêntico para expirado e revogado.
- **Código do mestre (REV-03):** `#/c/cr/campanha` (Membros) sem o botão; `#/redefinir-senha?token=abc-1234` → h1 «Este link não vale mais» (antes exibia o formulário); `#/redefinir-senha?token=exemplo-valido` → formulário de nova senha.
- **8 rotas × 2 viewports × 2 temas = 32 combinações** (`#/entrar`, `#/criar-conta`, `#/redefinir-senha` válido e inválido, `#/convite/convite-pendente`, `#/convite/…/aceitar`, `#/c/cr/campanha`, `#/c/cr/campanha/convites`): **0 erro de console**, **0 overflow** (doc e app), **0 controle <44 px**, contraste mínimo **5,93:1 escuro / 5,11:1 claro**, 0 `[role=dialog]`.
- **GitHub Pages (REV-11):** ver §4 (push ff e 5 URLs conferidas).

## 4 · Publicação

- `git push origin main` ff: `d96f7c7` entra sobre `a003c60` (outro card) e sobe ff (`4b039f5..d96f7c7`). Commits de outros cards (`7a0dfe4`, `4bca7d0`, `111edb7`) chegaram depois e `d96f7c7` é ancestral de `origin/main`.
- **Pages:** os builds ficaram `cancelled` na fila do GitHub desde 19:14 (cada push novo cancela o anterior pela concorrência do workflow). O build **`pages build and deployment` de `111edb7` concluiu `success`** (23:40 UTC) e publicou o HEAD que contém `d96f7c7`.
- **Conferência das 5 URLs (HTTP + conteúdo servido):** `200` em `/`, `/ux/04-wireframes/`, `/ux/05-design-system/`, `/ux/06-mockups/` e `/ux/07-prototipo/`; a `/ux/06-mockups/` já traz **«FIX0/REV-13»** (1 ocorrência), a `/ux/04-wireframes/` traz **«FIX0/REV-03»** (2) e a `/ux/07-prototipo/` **não tem mais `gerar-codigo`** (0; antes 2). Conteúdo publicado = HEAD. **`pages_ok = true`.**
- Árvore de trabalho local ao fechar: só `.tmp-p3-pyramid/` e `ux/19-landing/` (untracked de outros cards, não tocados) — nada pendente do FIX0.

## 5 · Perguntas ao dono (não decididas aqui)

1. **REV-12(a) — dobra de 400 px do G1 no 360:** o `h1` «Convites» fica em 169 px e [Enviar convite] termina ~677 px com o cromo do shell (cabeçalho 56 + faixa ⚙ + sub-abas); os AC do G3 já adotam «formulário visível acima de 800 px» no 360. Confirmar que vale essa leitura (hoje é o que está escrito) ou rever o desenho do shell.
2. **REV-12(b) — hierarquia de IV-05(b) (convite com sessão de outra conta):** G1/AC-200 pedem **[Entrar nesta mesa] secundário** (não empurrar para a conta errada); o mockup `06` desenha **primário** (e afirma que é «decisão do G1»); o protótipo `07` inverte e põe **[Sair e usar outra conta] primário**; o DS `05` repete a versão do G2. Precisa de **uma** decisão do dono: (A) G1/AC-200 (Entrar secundário disponível + Sair secundário ao lado, nenhum primário) — recomendação; (B) inverter com DI nova no G1 (Sair primário). As 3 superfícies só devem ser tocadas depois desta resposta (R1 REV2-03).

## 6 · Achados da revisão R1 (G3) que NÃO são da R0 — fora deste card

- **REV2-04** (duplicação G2×IV-01 no wireframe) e **REV2-05** (bloco IV-E1 ausente dos artefatos) seguem abertos para um card de artefatos do G3; **REV2-06** (nota «Prefere usar outra conta? Saia em Minhas campanhas…» inventada) também. Só o que tocava R0 foi tratado aqui (REV2-01 → REV-03; REV2-02 → REV-02 residual; REV2-06 token `--fonte-dado` → feito).

## 7 · O que não foi verificado

- Leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS, Firefox, zoom 200% e alto contraste do Windows — fora do Chromium desta máquina.
- Varredura de contraste **por nó** nos 3 artefatos além do mockup (04/05/07): medida por amostra de rotas do protótipo (32 combinações) e pelos contadores do DS (75 pares).
- GitHub Pages em navegador (só HTTP + grep de conteúdo no HTML servido).
- IV-05(b) ao vivo com sessão de conta não-membro: o assento Demo não tem um não-membro com sessão (conferido por código) — é a pergunta 2 do §5.

## SOURCES

- `ux\23-revisoes\R0-lote-inicial.md` → achados REV-01…13 (base deste card)
- `ux\23-revisoes\R1-G3-convite-email.md` → revisão do G3 (REV2-01…06); só o que cruza a R0 foi tratado
- `ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → ASCII do AV-01 corrigido (REV-10)
- `ux\13-auth-ux\02-analysis\08-decisoes-abertas.md` → registro da confirmação da ordem de foco
- `ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md` → copy do G1 (frase-chave do 404, «Para» mascarado)
- `ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md` → §5 (Google primeiro) e §4 (IV-05(b))
- `ux\08-criterios-aceite.md:156,190-200,220,452-453,567-568` → ACs emendados (REV-02/03/04/13)
- `ux\07-prototipo\index.html` · `ux\04-wireframes\index.html` · `ux\05-design-system\index.html` · `ux\06-mockups\index.html` → artefatos alterados
- `ux\14-auth-ui\telas\aceite-convite.html` → tela AV-09 do U2 alinhada ao Google primeiro
