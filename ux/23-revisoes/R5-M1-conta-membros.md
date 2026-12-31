# R5 · Revisão paralela do M1 — «Sua conta», «Membros da campanha», sessão expirada, meta/OG

- **Card:** R5 · Revisão paralela do M1 (`ux\21-conta-membros\`, pirâmide CM-01…CM-05 + CM-OG) · **Data:** 2026-12-30 · **HEAD revisado:** `abd9fe9` («docs(ux): UX de minha conta, membros e sessao expirada»; durante a revisão o HEAD avançou para `bf28dd2` só com o FIX5/R4, sem tocar o M1 — as citações de `ux\03`/`ux\02` foram reconferidas nesse HEAD) — todo `arquivo:linha` abaixo é do HEAD commitado lido no disco; a árvore de trabalho tem edições de terceiros (X/M2/FIX5 em `ux\03…08`) que **não** foram tocadas nem revisadas. **Nada foi corrigido** — só este arquivo foi criado. M2 em execução foi ignorado, como manda o card.
- **Escopo:** `/conta` («Sua conta»: e-mail somente leitura, método de login, trocar/definir senha, [Sair], bloco de perigo de E1, links legais) coerente com E1 (`ux\15-auth-account-delete\`) e com o auth v2 (`ux\13-auth-ux\`)? Membros (papel, GM remove, jogador sai, transferir GM, regra do GM único, ficha do removido, aceite → membro) coerente com G1 (`ux\17-invite-email\`)? Sessão expirada 401 (`/entrar` + `voltar` seguro)? meta/OG da landing (title/description/`og:image` 1200×630) coerente com H1 (`ux\19-landing\`)? Critérios `MC-01…MC-56` testáveis; estados vazio/carregando/erro/offline/429; acessibilidade (foco/aria/teclado/≥44), 360-first, 2 temas; «menos é mais» (sem 6ª aba)?
- **Método:** leitura integral da pirâmide M1 (00-index, L1, 01…08, deltas, 3 dossiers) e conferência linha a linha contra E1 (SC-01/02/03, ED), U1 (AV-01/AV-10, AX-36), G1 (IV-24), H1 (LA-01/08/10/16/26), `ux\03`/`ux\02`/`ux\08` no HEAD, mais o código deste repo citado pelo M1 (`router.js`, `App.jsx`, `AuthContext.jsx`, ADR-0011). É revisão de **spec**: não há tela M1 renderizada para medir (a cadeia é M1 → UI → artefatos → U4/U5). `web\` do original **não** foi lido nem tocado.

## 1 · Veredito do M1

**AJUSTES — 2 Bloqueadores, 4 Atritos, 4 Polimentos.** O desenho está certo no essencial e é o mais fechado dos lotes até aqui: «Sua conta» em `/conta` fora do shell (sem 6ª aba), exclusão no mesmo lugar de E1 e sem duplicar, e-mail somente leitura, método de login vindo de `/me` (nunca chutado), definir senha condicional a DM-03 sem link quebrado, Membros para todos com confirmação inline (sem modal), regra do GM único sem botão [Sair], ficha/mensagens do removido ficando na mesa (comportamento atual do servidor), sessão expirada com fronteira explícita contra offline/5xx/403/429/`invalid_credentials` e `voltar` sanitizado, e OG de marca 1200×630 emendando LA-08 sem tocar LA-10. Os 56 critérios conferem (33 P0 / 23 P1, `06-criterios-aceite-mc.md:15`) e a matriz de estados cobre vazio/carregando/erro/offline/429/401 por tela (`02-fluxos-e-estados.md:128-137`). Os ajustes são de contrato de implementação: o delta de `casarRota` omite `/conta/excluir` e `/conta/excluida` (REV6-01), a falha de rede no logout é descrita com um fato errado sobre o cookie (REV6-02), e faltam/podem falhar 4 critérios de borda (Google no `voltar`, campanha arquivada, MC-03×MC-11, MC-09 como P1). Nada exige redesenho.

## 2 · Achados

### Bloqueadores

**REV6-01 · Bloqueador · Dono: frontend (router) / ux**
- **Evidência:** o delta do router casa só duas rotas de conta: «`casarRota` casa `seg[0]==='conta'` (`['conta']` e `['conta','definir-senha']`)» (`01-onde-vive-ia-e-mapa-telas.md:68`; idem `deltas-para-U4-U5-U6.md:12`). Mas o próprio quadro diz que `/conta/excluir` e `/conta/excluida` «já existem e não mudam» (`01:67`) — no app **não existem** (`03-dossiers\02:9`: «Não existem no app (só nas specs): `/conta`, `/conta/excluir`, `/conta/excluida`…»). Quem registrar o router literalmente como escrito deixa `/conta/excluir` e `/conta/excluida` caindo no `nao-encontrada` (`router.js:40,68` — nome default, sem os casos novos) e a exclusão de E1 sem porta; e o delta diz «`publicas` não muda (`/conta/excluida` fica com E1)» (`01:68`, `deltas:16`) sem apontar que E1 já exige `/conta/excluida` em `publicas` (`15\09-handoff:74`: «`/conta/excluida` entra em `publicas` (`router.js:97`)») — hoje a lista não a tem (`router.js:97`).
- **Correção mínima:** completar o delta: `casarRota` casa também `['conta','excluir']` e `['conta','excluida']` (nomes `conta-excluir`/`conta-excluida`), `ROTAS` ganha as 4 rotas de conta e `publicas` += `conta-excluida`; registrar que `/conta/excluir` segue autenticada (sem sessão → `/entrar?voltar=%2Fconta%2Fexcluir`). Acrescentar a conferência das 4 rotas ao MC-01/MC-02.
- **Dono:** ux (delta) → frontend (U5).

**REV6-02 · Bloqueador · Dono: ux (fluxo) / frontend**
- **Evidência:** no logout com falha de rede/5xx, o M1 manda sair localmente mesmo assim e justifica: «**ainda sai localmente** (o cookie expira sozinho; o logout é idempotente)» (`02-fluxos-e-estados.md:42`). O cookie **não** expira sozinho: é opaco de 30 dias (`decisoes\ADR-0011:11,19` — `Max-Age` 30 dias, expiração fixa em `expires_at`). Se o POST não chega ao servidor, a sessão continua válida no banco; o `limparLocal` limpa cache/fila/snapshot, não o cookie (`AuthContext.jsx:127-134` — o `catch` atual engole a falha e limpa o aparelho). No próximo boot com rede, `/auth/me` com o cookie antigo responde 200 e a sessão «ressurge» — o usuário (ou quem pegou o aparelho) está dentro de novo, sem ter entrado. O MC-10 só cobra o caminho feliz (`06:31`: `GET /api/campaigns` com cookie antigo → 401 após logout com sucesso).
- **Correção mínima:** reescrever a frase do F-04 (o cookie só morre no servidor, com o POST entregue; até lá a sessão pode voltar no próximo boot) e dar saída honesta ao erro: ou bloquear o [Sair] offline/5xx com «Não foi possível sair agora. Nada mudou.» + [Tentar de novo] (leitura offline continua), ou manter a saída local **com aviso** de que a sessão continua válida no aparelho e o próximo acesso pode retomar. Cobrar com 1 cenário em MC-10 (logout com Network Offline → sessão antiga segue válida/sem ressurreição silenciosa, conforme a opção).
- **Dono:** ux (decisão) → frontend.

### Atritos

**REV6-03 · Atrito · Dono: ux (critérios)**
- **Evidência:** o ramo sem DM-03 está protegido só por critério **P1**: «**MC-09** — Condicional de DM-03…» é P1 (`06:30`), e MC-15…MC-19 (a tela CM-02 inteira) também são P1 (`06:39-43`). Pela semântica do próprio `06:5` («3+ falhas P1 reprovam o conjunto»), um U6 pode entregar o M1 **sem** CM-02 e sem perceber: nada falha em P0, o botão some e o conjunto passa. Some a isso que «`/conta/definir-senha` não oferece formulário (404/redirect a `/conta`)» (`06:30`) deixa as duas saídas abertas — 404 aqui é a tela `nao-encontrada` pública (`router.js:97`), com título «Não encontrada», bem diferente do redirect para `/conta` que a copy pressupõe.
- **Correção mínima:** promover MC-09 a **P0 condicional** («se DM-03 = não, este critério é P0; se sim, MC-15…MC-19 sobem a P0») e fixar **uma** saída para a URL sem a rota: redirect `replace` para `/conta` (nunca a 404 pública). Manter o resto condicional como está — o desenho «sem botão, sem link quebrado» está certo.
- **Dono:** ux.

**REV6-04 · Atrito · Dono: ux (critérios)**
- **Evidência:** o `voltar` pelo Google está no fluxo («ou Google com `voltar` no `state`», `02:107`) mas **nenhum MC o exercita**: o MC-40 (`06:73`) diz apenas «logar» (senha) ao testar `/conta`, `/c/:id/mesa?x=1`, `/convite/<token>` e `/c/:id/campanha`. O auth v2 já tem os critérios-mãe (AX-20/AX-32: `13\07:39,60` — «`voltar` sobrevive ao Google e só aceita caminho interno»), mas o M1 amplia o `voltar` (≤512, rotas de auth/`/` → `/campanhas`, `perdidos`) e o login por Google passa pelo **callback do servidor** (`13\02:41-42`: 302 direto a `voltar`), que precisa aplicar a **mesma** sanitização — inclusive descartar `voltar` de `/conta/excluir` recém-excluída e de convite já aceito. Sem critério, o U5 pode sanitizar só no cliente de senha e deixar o callback com a regra antiga (`Publicas.jsx:99`: só `/` e não `//`).
- **Correção mínima:** acrescentar ao MC-40 o caminho Google (sessão expirada em `/conta` e em `/convite/<token>` → [Continuar com o Google] → volta sanitizado à rota; `voltar` externo/`//`/auth/`/` >512 → `/campanhas` **também pelo callback**), com MED-VOLTA nos dois caminhos.
- **Dono:** ux → U4 (callback) / frontend.

**REV6-05 · Atrito · Dono: ux (fluxos/critérios)**
- **Evidência:** campanha **arquivada** só aparece uma vez: «pode sair (mesma regra); a meta mostra o selo «Arquivada»» (`02:97`, F-10). Não há regra para **transferir** nem **remover** em mesa arquivada (o servidor só conhece `status: 'active'|'archived'` no PATCH, `campaigns.route.js:21` — nada bloqueia as outras rotas), nem para o impacto de E1 de um GM cuja única mesa está arquivada (transfere para quem? exclui a arquivada?). `06-criterios-aceite-mc.md` inteiro tem **zero** ocorrência de «arquivad» — nenhum MC cobre o caso, e a copy (`03`) não tem a variante com selo.
- **Correção mínima:** decidir e escrever em F-06/F-07/F-10 + 1 MC por ramo: recomendação — arquivada aceita sair (jogador), remover e transferir **com a mesma regra** de ativa (é cadastro de mesa, não sessão ao vivo), com o selo «Arquivada» visível na confirmação; se preferirem congelar, o bloqueio tem de ser de servidor (409) com copy própria. Não deixar para o U4 adivinhar.
- **Dono:** ux (dono confirma) → U4.

**REV6-06 · Atrito · Dono: ux (critérios)**
- **Evidência:** contradição interna entre dois critérios da mesma tela: MC-03 exige «só há **um** botão destrutivo na tela (o do bloco final)» (`06:21`), mas MC-11 exige, na mesma CM-01 com fila pendente, «[Sair mesmo assim] destrutivo 48» (`06:32`) — dois destrutivos simultâneos (o do bloco «Excluir» e o da confirmação de saída). Um U6 que rode o MC-03 com fila sintética reprova o MC-11, e vice-versa.
- **Correção mínima:** qualificar o MC-03: «na **abertura** (antes de qualquer confirmação), o único destrutivo é o do bloco final; a confirmação inline de [Sair] com fila é o segundo destrutivo permitido, nunca primário e nunca foco inicial». Uma frase resolve.
- **Dono:** ux.

### Polimentos

**REV6-07 · Polimento · Dono: docs (card X)**
- **Evidência:** as jornadas ainda negam o que o M1 desenha: «**jogador não tem "sair da campanha"**… não desenhar um botão que não existe» e «não existe transferir GM» (`ux\02-jornadas.md:811-812`), e a IA vigente ainda diz «⚙ Campanha (só Mestre; o botão não existe para jogador)» (`ux\03:359`, HEAD), «Sair: único lugar = `/campanhas`» (`ux\03:434`) e «não existe» para jogador (`ux\03:450`). O M1 lista as emendas certas (`08-handoff:§2`) mas não as aplica (correto: é do card de artefatos/X, filho deste R5) — fica o registro de que `ux\02`/`ux\03`/`ux\08` seguem contradizendo o M1 até o X propagar. De quebra, `deltas-para-U4-U5-U6.md` e `03-dossiers\01-fontes-lidas.md` são os únicos arquivos da pirâmide sem bloco `SOURCES` de navegação.
- **Correção mínima:** nenhuma no M1; o card X (consistência global) deve emendar `ux\02:811-812`, `ux\03:359,434,450` e incorporar MC→AC-253…308 antes de qualquer UI/U5 consumir «sair/transferir». (O X já é filho deste card.)
- **Dono:** docs (X).

**REV6-08 · Polimento · Dono: ux/frontend**
- **Evidência:** divergência herdada de sufixo de título: o M1 (com E1/U1) fixa «Sua conta · Mestral» (`06:19`, MC-01), mas o app monta `document.title = t + ' · ' + 'Mestral RPG'` (`App.jsx:154-162`) e a landing exige o `<title>` estático integral «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» (LA-01, `19\06:17`). Se o U5 mapear `conta: 'Sua conta'` no dicionário atual, o título sai «Sua conta · Mestral RPG» e o MC-01 reprova; se mapear literal, quebra o padrão das demais telas.
- **Correção mínima:** fixar **um** contrato no handoff do U4/U5: ou o sufixo global vira «· Mestral» (e E1/U1/H1 emendam junto), ou os títulos valem com «· Mestral RPG» e MC-01/LA-01 ajustam. Não deixar os dois literais vivos.
- **Dono:** ux → frontend.

**REV6-09 · Polimento · Dono: ux (copy)**
- **Evidência:** dois literais de Membros não cobrem os dados: (a) o sucesso ao remover é «{nome} foi removido da mesa. **O personagem dele** fica na mesa.» (`03-copy-pt-br.md:83`) — gênero presumido e singular mesmo quando há 0 ou 2+ personagens (a variante sem personagem existe; a de 2+ não); (b) a variante 2+ enumera só dois nomes — «Os personagens {X} e {Y} ficam na mesa» (`03:79`; idem jogador `{X} e {Y}`, `03:101`) — para quem tem 3+ personagens, o texto mente por omissão e, com nomes de 80 chars (MC-37), estoura a dobra de qualquer forma.
- **Correção mínima:** sucesso sem pronome e com contagem: «{nome} foi removido da mesa.» + (com personagens) «Os personagens dele ficam na mesa.» → melhor: «{nome} foi removido da mesa. **Os personagens ficam na mesa.**» (1: «O personagem fica na mesa.»); 2+ personagens: «Os personagens {X}, {Y} e mais {k} ficam na mesa.» — e o MC-22/MC-32 ganham a conferência com 3 personagens.
- **Dono:** ux.

**REV6-10 · Polimento · Dono: ui**
- **Evidência:** no painel de transferir, a ordem de Tab declarada é «checkbox → [Cancelar] → [ação]» mas o **foco inicial é [Cancelar]** (`04-hierarquia:317`): o usuário de teclado que aperta Tab uma vez sai de [Cancelar] para a ação e **nunca alcança** a caixa «Sair da mesa depois de transferir» no fluxo direto — só via Shift+Tab para trás, sem nenhuma dica. O MC-24 (`06:51`) cobra foco inicial e Esc, mas não a sequência completa a partir do foco inicial.
- **Correção mínima:** explicitar a sequência testável no MC-24: foco inicial [Cancelar]; **Shift+Tab → checkbox**; Tab → [Transferir mestre]; Esc fecha e devolve o foco. Alternativa (se o UI preferir): foco inicial no checkbox quando o painel abre — mas aí foge do padrão anti-erro de G1/E1; recomendo manter [Cancelar] e só documentar/testar a sequência.
- **Dono:** ui.

## 3 · O que entrou certo (não reabrir)

- **«Sua conta» é a casa, e a exclusão mora no mesmo lugar de E1.** Nome e rota de E1/E3 mantidos (`ux\03:427` no HEAD; `15\03:21,25,30` = literais de `03:24-36` do M1), bloco final de perigo idêntico e por último, Ajuda **sem** exclusão (MC-14), 2 toques do hub / 3 de dentro da mesa. DM-01 resolve o «Minha conta» do card sem quebrar E1/E2/E3.
- **E-mail somente leitura de verdade** — texto, não `<input readonly>`, com a nota honesta «Ainda não dá para trocar o e-mail aqui.» (`03:29`; MC-07 cobra ausência de input/botão e quebra de 254 chars). Trocar e-mail/nome fora, como proposta.
- **Método de login e senha condicionais ao servidor, nunca chutados** — `hasPassword`/`hasGoogle` aditivos no `/me` sem papel global (`01:76`, LA-26); sem `/me`, o bloco não inventa valor (MC-08/MC-12); [Definir senha] só existe com `POST /api/auth/set-password` ratificado (DM-03, `02:34`), com `409` → estado «já tem senha» sem campos. O desenho do ramo DM-03=não está certo — o problema é só a prioridade do critério (REV6-03).
- **Membros sem modal e com o GM único travado dos dois lados** — confirmação inline na linha/bloco com foco em [Cancelar] e Esc (padrão G1/E1), servidor recusando (`400` self-remove, `409 gm_must_transfer`): mestre com jogadores lê «transfira antes» sem botão; mestre único lê «transfira ou exclua a campanha» + [Abrir Ajustes], sem duplicar «Excluir campanha» em Membros (`02:79-84`). Transferir é transacional, nunca deixa mesa sem GM, e o E1 reaproveita a mesma regra no `transfers` (MC-38).
- **O que fica do removido está certo e é o comportamento do servidor** — personagens ficam com o dono `owner_user_id` (só o GM edita/apaga), mensagens/rolagens ficam no feed, volta só com convite novo e a mesma conta recupera os personagens (`01:79,89`; `campaigns.route.js:180-198` via dossier M1). Aceite → membro continua sendo G1 (IV-24/MC-40), sem reabrir o fluxo de convite.
- **Sessão expirada com fronteira explícita** — só `401 unauthorized`/`4401` disparam; offline/5xx/403/404/429/`invalid_credentials` têm saída própria e **nunca** limpam fila/cache (`02:11,114-127`); `voltar` interno ≤512 sem rotas de auth/`/` (`02:10,108`); `perdidos=N` contado **antes** da limpeza; toast duplicado removido. O caminho Google está no desenho (`02:107`) — falta só o critério (REV6-04).
- **meta/OG fechado** — literais de H1 no `<head>` estático (crawlers sem JS), `canonical`/`og:*`/`twitter:*` completos, `og:image` de marca 1200×630 PNG opaco ≤300 KB só com símbolo + wordmark (`03:145-166`), emenda a LA-08 registrada e LA-10 intacto (landing sem `<img>`/`<figure>`), nenhum `.fly.dev` (MC-49…MC-53). A única observação é o contrato de sufixo de título em runtime (REV6-08), não o conteúdo das tags.
- **«Menos é mais» respeitado** — sem 6ª aba, sem cabeçalho de conta, sem modal, sem «Excluir campanha» duplicado, sem prometer trocar e-mail/avatar/2FA/sessões (MC-56). Estados, foco (`h1` inicial, nunca campo/perigo), `aria-label` com label-in-name («Remover {nome} da mesa»), alvos ≥44/48 e 2 temas só com tokens «Vela e tinta» estão especificados em `04 §3-4` e cobrados por MC-04…MC-06 — medição é do UI/U5, não desta revisão.

## 4 · Perguntas ao dono (com recomendação)

As seis do M1 (`DM-01…DM-06`) estão bem formuladas e com recomendação; esta revisão **endossa todas**: manter «Sua conta» (DM-01a), ⚙ para o jogador abrindo só Membros (DM-02a — é a única porta coerente para «sair da campanha» sem destrutivo na lista global), **criar `set-password` + CM-02** (DM-03a — sessão já prova a posse; o desvio por e-mail de «Esqueci minha senha» para quem já está logado é fricção sem ganho), emendar LA-08 com o cartão de marca (DM-04a), [Sair] também em `/conta` (DM-05a) e «tudo fica» para quem sai/é removido (DM-06a, comportamento atual do servidor). Nenhuma pergunta nova: os dois pontos que precisam de sim antes do U4 são DM-02 (altera `Shells.jsx`/`router.js`) e DM-03 (altera o contrato) — se o dono responder «não» a qualquer um, os critérios condicionais (MC-09, MC-29) já protegem o resto; arquivada (REV6-05) é a única decisão nova que o M1 não levantou.

## 5 · O que não foi verificado

- **Implementação/UI/artefatos do M1:** não existem ainda (cadeia M1 → UI → artefatos → U4/U5); nada de CM-01…CM-05 foi medido em Chromium — dobras, contraste, overflow e alvos são `[NV]` na própria spec (`04:6`) e pertencem ao UI Designer/U5. Esta revisão é de contrato/copy/critérios.
- **Leitor de tela real, TalkBack/VoiceOver, Safari/Firefox, zoom 200%** — não executados (spec + código lidos).
- **Validadores externos de OG** (WhatsApp/Facebook/Discord/Telegram/X) e **entregabilidade** de qualquer e-mail — fora de alcance; MC-52 os marca `[NV]` corretamente.
- **WS 4401 real, revogação de sessão em segundo contexto, concorrência de duas abas** — cobertos pelos métodos MED-401/MED-4401/MED-CONTA do M1, não reproduzidos aqui (não há app M1 para exercitar).
- **M2** (rodando em paralelo) e as edições não commitadas de `ux\03…08` na árvore — ignorados por instrução do card; as citações de `ux\03` acima são do HEAD (`abd9fe9`).

SOURCES (NAVEGAÇÃO — REVISÃO)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\00-index.md
 -> Pirâmide M1 revisada (entrada, proveniência e limites)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> Critérios MC-01…MC-56 conferidos (contagens e prioridades)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md
 -> Literais SC-01 de E1 confrontados com CM-01
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> AX-20/AX-32/AX-36 do auth v2 (voltar/Google/sessão)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-01/LA-08/LA-10 da landing confrontados com CM-OG
