# R1 · Revisão paralela do G3 — convite por e-mail nos artefatos (UX→UI→artefatos, DS, menos é mais)

- **Card:** R1 · Revisão paralela do G3 · **Data:** 2026-12-30 · **HEAD revisado:** `b1b21cb` («convite por email nos artefatos») — todo `arquivo:linha` abaixo é do **HEAD commitado**, lido via `git show`/HEAD; a árvore de trabalho tinha edição não commitada de terceiro (FIX0/H1–H3 em `ux\03,04,07,08,14`) que **não** foi revisada nem tocada (ver §5).
- **Escopo:** o convite por e-mail entrou de verdade nos 6 artefatos? Telas antigas «gerar link/copiar» removidas? ACs antigos emendados (AC-099/P-47/AC-055/056, código do mestre)? DS (tokens, 2 temas, AA, ≥44, C42–C50), «menos é mais», fluxo sem becos, acessibilidade (foco/ordem/aria), coerência wireframe↔mockup↔protótipo↔critérios (rotas), links do índice; protótipo de ponta a ponta sem beco. **Nada foi corrigido** — só este arquivo foi criado.
- **Método:** leitura de G1 (`ux\17`, IV-01…34), G2 (`ux\18`, C42–C50 + handoff + divergências) e R0 (`ux\23-revisoes\R0-lote-inicial.md`, REV-01…13); Chromium real sobre os 4 artefatos locais (`http.server` em `ux\`) em 1280×720 e 360×800 (emulação CDP), 2 temas, Tab/foco reais no protótipo; contagens por grep/DOM conferidas contra as alegações da evidência do G3 (`evidencia\pos-fase-b\convite-artefatos.md`). Prints: nenhum salvo (medições em texto, §4).

## 1 · Veredito do G3

**AJUSTES** — o convite por e-mail entrou de verdade nos 6 artefatos e o protótipo fecha o fluxo sem beco, mas sobra o **código do mestre vivo** (REV2-01, o REV-03 do R0 não resolvido pelo G3), **2 textos antigos testáveis** (AC-036 «Gerar link», corpo de AC-055/056) e a **hierarquia IV-05(b) divergente entre mockup e protótipo**.

## 2 · Achados

### Bloqueadores

**REV2-01 · Bloqueador · Dono: G3/FIX0 residual (R0 REV-03 não resolvido) · Dono sugerido: frontend**
- **Evidência:** `ux\07-prototipo\index.html:6229` (botão «Código de redefinição» por jogador em Membros) + `:6233` («vale 30 min, aparece uma só vez») + `:8486` (`H['gerar-codigo']`) + `:4128,4146,7313-7317` (`authCodigoDeCampanha` aceito como token válido em `/redefinir-senha`); `ux\04-wireframes\index.html:4166,4174,4189` (G1 desenha «Gerar código… mostra UMA vez com Copiar»); `ux\03-arquitetura-informacao.md:315` («Gerar código… uma vez com Copiar») e `:433` («O código do mestre… segue aceito como token legado»); `ux\08-criterios-aceite.md:452` (AC-098 «gerar código… código de 6 caracteres/30 min») e `:568` (P-48 «usá-lo em Redefinir senha»). **Medido ao vivo:** como Mestre, o botão gera `RGX-HZVQ` em diálogo e «Abrir tela de redefinição» cai em `#/redefinir-senha?token=RGX-HZVQ` com form de senha (1 campo) — o código **funciona** como credencial.
- **Errado:** o auth v2 aposentou o código (AC-054 substituído por AC-134…136, `ux\08:200`; `/redefinir-senha` = link do e-mail). O G3 trocou o convite mas **manteve o código operante e ensinado em 05 artefatos** — quem valida pelo protótipo aprende um caminho que não existirá, e o AC-098/P-48 o testam como válido. É o REV-03 do R0 (`ux\23-revisoes\R0-lote-inicial.md:41-44`) que o G3 não endereçou (a evidência do G3 nem o menciona).
- **Correção mínima:** remover botão/diálogo/`authCodigoDeCampanha` do protótipo e o desenho G1 do wireframe; emendar AC-098/P-48 (Membros sem código; recuperação só por e-mail) e tirar a frase «segue aceito» de `ux\03:433`. Se o código ficar por compatibilidade de API, registrar ADR — hoje não há nenhuma (mesma alternativa do REV-03).

**REV2-02 · Bloqueador · Dono: G3 (critérios) · Dono sugerido: ux**
- **Evidência:** `ux\08-criterios-aceite.md:156` (AC-036: passo 1 «Convide seus jogadores» → **«Gerar link de convite»**); `:193` (corpo de AC-055: «**Peça um novo link ao mestre**»); `:194` (corpo de AC-056: «`409` barrado com dica («use Entrar e peça um novo convite»)») — cada um seguido de `*Nota G3*` que diz o contrário (`:193-194`).
- **Errado:** o G3 emendou AC-099 (reformado, `:453`), P-47 (`:567`) e acrescentou AC-179…212 + notas em AC-055/056/137 — mas o **texto executável** dos 3 ACs antigos continua exigindo o fluxo abolido pelo G1 (gerar link; pedir link ao mestre; dica antiga do 409). Um QA que rode AC-036/055/056 aprova o comportamento errado e reprova o certo. Nota de rodapé não substitui o esperado: são dois critérios opostos para a mesma tela (o mesmo defeito de forma do R0 REV-02, agora dentro dos próprios ACs emendados).
- **Correção mínima:** reescrever o corpo de AC-036 (passo 1 → [Convidar jogadores] → Convites por e-mail), AC-055 (404 único + «Peça a quem te convidou…» + Para mascarado) e AC-056 (409 novo + [Entrar]) e apagar as notas repetidas; ou marcar os 3 como substituídos por AC-179…212 como foi feito com AC-054 (`:192`).

### Atrito

**REV2-03 · Atrito · Dono: G3 (coerência IV-05b) · Dono sugerido: ux/ui**
- **Evidência:** G1/AC-200 fixam em IV-05(b) `[Entrar nesta mesa]` **secundário** (`ux\17…\06:43`; `ux\08:369`); o mockup desenha **primário** (`ux\06-mockups\index.html:3748` `ms-btn--primario` + `:3825` «segue primário (decisão do G1)» — afirma o contrário do G1 e do próprio AC-200) e o wireframe anota «secundário» (`ux\04:4633,4661`); o protótipo inverte de novo (`ux\07:4324-4325`: Entrar secundário, **[Sair e usar outra conta] primário** — hierarquia que **nenhum** documento aprova: G2 a registrou como crítica não aplicada, `ux\18…\06:28`). DS repete a versão G2 (`ux\05:6708`).
- **Errado:** as 3 superfícies do mesmo estado mostram 3 ênfases diferentes, e o texto do mockup cita uma decisão que não existe. Não é beco (as duas ações funcionam), mas é incoerência wireframe↔mockup↔protótipo↔critérios no ponto exato que o R0 REV-12 deixou para o G3 fechar («decidir IV-05(b) com o dono»).
- **Correção mínima:** escolher 1 hierarquia com o dono e alinhar `04/06/07/05` + AC-200. Recomendo a do G1/AC-200 (Entrar secundário DISPONÍVEL, Sair secundário ao lado — nenhum primário empurrando para a conta errada) **ou** registrar DI nova invertendo com o G1; nunca deixar as três versões.

**REV2-04 · Atrito · Dono: G3 (menos é mais / duplicação) · Dono sugerido: ux**
- **Evidência:** `ux\04-wireframes\index.html:4205` (G2 «Campanha · Convites — convidar por e-mail e lista», desenho completo em miniatura) **e** `:4395+` (IV-01 «desenho completo (16 estados)») desenham a mesma tela duas vezes no mesmo artefato; idem E9 (`:1585`, prévia) × IV-03…IV-06 e E4 no mockup (`ux\06:2056`) × IV-03. Os `why` cruzam-referenciam («o desenho completo é IV-01», `:4209`), ou seja, o G2 virou **atalho duplicado** da IV-01.
- **Errado:** «menos é mais» violado por duplicação viva: 2 desenhos da mesma rota para manter em sincronia (já divergem em detalhe: G2 mostra 2 linhas, IV-01 mostra 5 status). O mockup fez certo (removeu o G2 antigo e deixou 20 quadros IV-*); o wireframe manteve os dois.
- **Correção mínima:** no wireframe, trocar o corpo do G2 por ponteiro («desenho completo em IV-01/IV-02» com link `#iv01`) ou removê-lo do índice; E9/E4 idem (manter 1 desenho canônico da prévia por artefato).

### Polimento

**REV2-05 · Polimento · Dono: G3 (IV-E1) · Dono sugerido: ux**
- **Evidência:** `IV-E1` = **0** ocorrências em `ux\03,04,05,06,07` (só `ux\08:384,387`, dentro do AC-209/212); os blocos literais do e-mail do G1 (`ux\17…\03` §5: remetente `nao-responda@…`, «Se o botão não abrir, copie…», `multipart/alternative`, data `America/Sao_Paulo`) não aparecem em nenhum artefato — só a nota de 1 linha em `ux\03:316` («um só CTA… link canônico… sem pixel/UTM») e o descarte em AC-212.
- **Errado:** o handoff G1→G3 pedia «IV-E1 como bloco de copy» (`ux\17…\08:26`) e o G2 entregou a nota de layout (`ux\18…\05` §5) «para o G3 copiar» — o G3 **não copiou**: quem monta o e-mail no U4/U5 encontra o texto só na pirâmide `ux\17`, não no artefato que devia mostrar «de verdade» o fluxo. Não bloqueia (AC-212 cobre por referência), mas é o elo mais fraco da cadeia.
- **Correção mínima:** bloco «IV-E1 · o e-mail que o jogador recebe (não renderizado)» em `ux\03` §3.6 ou no `ux\05` (C50): assunto, CTA único, link em texto puro, validade em pt-BR, rodapé — 8 linhas bastam.

**REV2-06 · Polimento · Dono: G3 (copy residual) · Dono sugerido: ux**
- **Evidência:** `ux\07-prototipo\index.html:4319` e `ux\06-mockups\index.html:3738` (IV-05a): «Prefere usar outra conta? **Saia em Minhas campanhas e abra o link de novo**.» — microcopy inventada no G3, ausente do G1/G2 (onde a saída é [Ir para Minhas campanhas] ao lado, sem instrução de logout+reabrir). E `ux\05-design-system\index.html:2202`: token `--fonte-dado` descrito como «…código do mestre».
- **Errado:** nada grave — a nota é inofensiva, mas é copy nova sem fonte (a cadeia R0 cobrava literalidade) e a descrição do token mantém vivo o nome do mecanismo aposentado na REV2-01.
- **Correção mínima:** apagar a nota ou promovê-la ao G1; trocar «código do mestre» por «código da rolagem» na descrição do token.

## 3 · O que entrou de verdade (para não reabrir à toa)

- **Os 6 artefatos têm o convite por e-mail:** wireframes 79 telas (73→79, grupo Convite IV-01…06 com `why/five/focus/beh/st/mob/next`, índice com links `#iv01…#iv06` resolvidos, 0 quebrados — medido); DS C42–C50 = 9 fichas com palco nos 2 temas e token `--largura-convite-cartao` 560 px (112 tokens, 75 pares de contraste, 42 alvos — contadores conferidos); mockups 93 telas/186 quadros (20 quadros IV-*, G2 antigo removido, 0 «Gerar link»); protótipo com C43–C47/C48–C50 vivos; IA §3.6/§3.7/§7/§8.7/§11 reescritos; critérios AC-179…212 = IV-01…34 um-a-um (25 P0/9 P1), AC-001…212 contínuos sem duplicados de definição.
- **Telas antigas de convite removidas/substituídas** (exceto REV2-01/04): 0 «Gerar link»/«Copiar link» como ação viva em `04/05/06/07` (só em notas de negação e nos ACs de REV2-02); mockup G2 obsoleto fora; AV-09 do mockup e do protótipo com Google **primeiro** (medido: `compareDocumentPosition` true nas duas superfícies).
- **Protótipo sem beco, de ponta a ponta (medido com cliques reais):** GM envia → «Convite enviado» `role=status` uniforme + foco em [Enviar outro convite] + linha Pendente; vazio → inline + foco + `aria-invalid`; [Revogar] → confirmação inline grupo sem dialog, foco em [Cancelar], Esc devolve ao [Revogar]; [Reenviar] → «Reenviar em 1:00» `disabled` + status, sem anúncio por segundo; visitante → prévia com Para `r•••@exemplo.com` (completo ausente do DOM) → aceite Google-primeiro → `#/c/cr/mesa` direto; expirado/revogado/inventado → mesma tela «Este convite não vale mais» + frase-chave, sem nome de mesa; `#/convite` → «Link de convite incompleto». 0 overflow horizontal em 360 e 1280, 0 diálogos no fluxo do convite.
- **DS/temas/alvos:** 360×800 medido — formulário inteiro acima da dobra de 800 (h1 ~199 px com cromo, [Enviar convite] termina ~677 px, decisão G2 §`06` aplicada nos ACs de dobra); tema claro aplicado antes do paint (`#c/cr/ajuda` → Claro muda `data-tema` e fundo; GM no claro 360: 0 overflow, 0 alvos <44 de altura entre controles visíveis).
- **Rotas iguais nos 6:** `/c/:id/campanha/convites`, `/convite/:token`, `/convite/:token/aceitar` consistentes entre `03`, `04`, `06`, `07`, `08` (o DS não carrega rotas, por desenho); nenhum token/link na tela do GM (busca DOM = 0 «Gerar link»; token só nos links `#/convite/…` do lado jogador e nos chips Demo nomeados).

## 4 · Medições próprias (Chromium, artefatos locais do HEAD)

- **Protótipo GM `#/c/cr/campanha/convites` (762 px de janela):** `#f-email` `type=email maxlength=254 autocomplete=off inputmode=email`; enviar vazio → «Digite o e-mail do jogador.» + foco no campo + `aria-invalid=true`; enviar válido → bloco «Convite enviado para teste-r1@exemplo.com…» (`role=status`), foco em [Enviar outro convite], lista 5→6 linhas; Revogar → `.ms-conv-confirmar[role=group]`, foco em [Cancelar], 0 `[role=dialog]`; Esc → fecha e foco volta ao [Revogar] (`data-act=convite-revogar`); Reenviar → «Convite reenviado…» + botão «Reenviar em 1:00» `disabled`.
- **Lado jogador:** prévia deslogada (Demo → Visitante → «Convite válido»): h1 «Você foi convidado para «Crônicas do Vale»», Para mascarado, 0 campos, [Aceitar convite]/[Já tenho conta — entrar]; aceite: Google antes do `#f-nome`, senha `minlength=10`; submeter conta nova → `#/c/cr/mesa` (sem `/campanhas`); 404 ×3 tokens → h1 e frase idênticos, nome da mesa ausente; `#/convite` sem token → «Link de convite incompleto» com saídas.
- **Índices:** `04` 30 links `#iv*` 0 quebrados; `06` links `#t-iv*`/`#q-iv*` 0 quebrados (amostra DOM); `05` âncoras `#c42…#c50` presentes.
- **360×800 (emulação CDP):** GM claro: overflow 0, [Enviar convite] bottom ~677 px (< 800), 0 controles com altura <44 (exceto headings `h1/h3`, que não são controles).

## 5 · O que não verificou (e por quê)

- **Árvore suja de terceiro (FIX0/H1–H3):** em `git status` havia edições não commitadas em `ux\03,04,07,08,14` durante a revisão (o HEAD commitado é `b1b21cb` = remoto; confirmado com `git ls-remote`). Tudo acima cita o HEAD; a árvore viva já remove parte da REV2-01 no protótipo — o orchestrator deve revalidar os achados contra o FIX0 antes de duplicar cards.
- **Leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS, Firefox, zoom 200%, alto contraste do Windows:** fora do Chromium desta máquina; os pacotes declaram `[NV]` — mantido.
- **Contraste AA integral por nó (5.072 nós do mockup / 75 pares do DS):** conferidos os contadores e amostras (GM/aceite nos 2 temas, alvos), não a varredura completa das evidências G2/G3 ([V] dos pacotes).
- **IV-05(a)/(b) ao vivo com sessão de outra conta não-membro:** o assento Demo só tem Mestre (membro), Rafa (membro → cai em IV-05c, medido «Você já está nesta mesa») e Visitante; IV-05(b) foi conferido por código nas 3 superfícies (REV2-03), não por clique.
- **`ux\02-jornadas.md`:** fora do escopo do card (o G3 também não o tocou, `evidencia…:Não tocado`); deltas J01/J02 ficam para o card X.
- **GitHub Pages (publicado × HEAD):** não re-conferido por HTTP nesta revisão (o R0 REV-11 já o registrou; o rebuild é do card X/ops).

## SOURCES

- `ux\17-invite-email\01-summary\resumo-ux.md` → G1: decisões (token só no e-mail, uniforme, 4 status, 404 único) e IV-01…34
- `ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md` → critérios IV-01…34 (base de AC-179…212; IV-22 define a hierarquia de IV-05b)
- `ux\17-invite-email\02-analysis\08-handoff-g2-g3-u4.md` → o que o G3 devia produzir (IV-E1 como bloco, emendas AC-099/055/056/137)
- `ux\18-invite-email-ui\01-summary\resumo-ui.md` + `02-analysis\05-handoff-g3-u6.md` + `06-divergencias-e-decisoes.md` → C42–C50, seletores, decisões [D] (dobra 800, selo, perigo, IV-05b, Google primeiro)
- `ux\23-revisoes\R0-lote-inicial.md` → REV-01 (G3 não entrou; resolvido), REV-02/03/05/08/09/12 (tratados em REV2-01…06)
- `evidencia\pos-fase-b\convite-artefatos.md` → alegações do G3 (contagens, fluxo 22 passos, decisões) conferidas contra HEAD e DOM
- `ux\03-arquitetura-informacao.md:315-316,331,433,461-462,523,751` → IA: §3.6 convites (novo) × Membros/código (antigo), rota do convite, sessão a/b/c
- `ux\04-wireframes\index.html:1585,4166,4205,4633` → prévia E9, Membros/código, duplicação G2×IV-01, IV-05b «secundário»
- `ux\05-design-system\index.html:1640,2202,5773,6708` → C42–C50 no catálogo; resquício «código do mestre» no token; IV-05b na versão G2
- `ux\06-mockups\index.html:2056,3748,3825` → E4/IV-03, IV-05b primário no mockup
- `ux\07-prototipo\index.html:4128,4204,4237,4324,6229,8486` → 409 novo, 404 único, IV-05b invertido, código do mestre vivo (botão+gerador+aceite)
- `ux\08-criterios-aceite.md:156,193-194,329-389,452-453,567-568,617-618` → AC-036/055/056 com corpo antigo; AC-179…212; AC-099 reformado; P-47/P-72/P-73
