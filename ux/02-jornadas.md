# 02 · Jornadas — o roteiro de uma noite de jogo (Card A2)

- **Missão:** Fase A (UX) da reconstrução UI-driven do Mestral RPG. Este documento desdobra as personas e os princípios de `01-pesquisa.md` em passos, cliques e estados para as 16 jornadas críticas.
- **Data:** 2026-12-29.
- **Base de comportamento:** `ux\00-inventario-funcional.md` (verificado no servidor do original) + docs permitidas (`docs\fichas.md`, `docs\combate.md`, `docs\catalogo-mesa.md`, `docs\pwa.md`, `docs\exportacao.md`). Nada do `web\` do original, de `docs\plano\`, `docs\investigacao\` ou de material de design anterior foi consultado.
- **Convenção de evidência:** `[V]` + `00 §x` = comportamento verificado no inventário; `docs/<arq>` = documento permitido; **[D]** = decisão de design desta reconstrução (proposta, não comportamento verificado); **[NV]** = não verificável.

## Como ler cada jornada

| Campo | O que contém |
|---|---|
| **Ator** | Quem cumpre a jornada |
| **Objetivo** | O que a pessoa quer ao fim, em uma frase |
| **Pré-condição** | Estado necessário antes do passo 1 |
| **Base verificada** | De onde vem cada regra citada |
| **Passos** | Numerados; cada um diz **Vê → Faz → Retorno** e os estados que importam |
| **Cliques/taps** | Toques/cliques do usuário (digitar **não** conta como clique; escolher numa lista conta 1) |
| **Retorno imediato** | O que muda na tela em até 1 gesto, até a resposta do servidor |
| **Fim** | Condição verificável de conclusão |
| **Becos a evitar** | Armadilhas de desenho que quebram a jornada |

**Nomes de superfície:** "Mesa" (ao vivo — feed, compositor, presença), "Ficha", "Combate", "NPCs" (biblioteca e NPCs da mesa), "Catálogo", "Notas", "Sessões", "Campanha" (abrigo: membros, convites, ajustes). São **rótulos de trabalho**; a arquitetura de abas é decidida no Card A3 e não está fechada aqui.

**Estados transversais (valem para todas as jornadas):**

- **Carregando** — esqueleto/cartão no lugar do conteúdo; a tela não pisca em branco; a ação principal fica desabilitada até a leitura chegar (quando depende dela).
- **Vazio** — uma frase que ensina o próximo passo + uma ação que resolve. Nunca "Nenhum item".
- **Erro** — frase em PT-BR dizendo o que aconteceu e o que fazer (tentar de novo / recarregar / esperar N s); nunca código. Erro de campo: foco no campo, `aria-invalid`, mensagem ligada por `aria-describedby`.
- **Offline** — selo **"em cache"** (leitura) ou **"aguardando conexão"** (fila) + o que ainda pode e o que não pode ser feito.

**Regra de ouro:** o servidor é a verdade. Resultado de dado, derivados (CA, PV, iniciativa), visibilidade e histórico nascem no servidor — a interface nunca mostra um número que o servidor não confirmou.

---

## O roteiro de uma noite de jogo

| Momento | O que a mesa está fazendo | Jornadas |
|---|---|---|
| **Antes** | o mestre prepara (na primeira vez: conta, campanha, convite, ficha); NPC e regra à mão | J01 · J03 · J14 |
| **Chegada** | cada jogador abre o link, entra e abre a ficha | J02 |
| **Ao vivo** | rolagem rápida com CD; sussurro e handout; rolagem da ficha; PV, cura e descanso | J04 · J05 · J06 · J07 · J14 |
| **Combate** | começar das fichas; turno, condição, dano, encerrar | J08 · J09 |
| **Fim da noite** | sessão registrada; notas; crônica; o que ficou para a próxima | J10 |
| **Depois** | backup/restauração da campanha | J11 |
| **Se a rede cair** | leitura do que já carregou; fila; reconexão sem buraco | J12 |
| **Uma vez** | instalar o app e aceitar atualização | J13 |
| **Manutenção** | destravar a senha de um jogador; arquivar, remover membro, excluir | J15 · J16 |

## Índice das jornadas

| # | Jornada | Ator | Recorrência | Base |
|---|---|---|---|---|
| J01 | Primeiro uso do mestre — do zero à primeira ficha | Mestre | 1ª vez | 00 §2.1–2.3, §7.3 |
| J02 | Jogador entra pelo convite e abre a ficha | Visitante → Jogador | 1ª vez | 00 §2.3, §2.5–2.6 |
| J03 | O NPC do catálogo vai para a mesa | Mestre | preparação | 00 §5.4–5.5 |
| J04 | Rolagem rápida com CD | Todos | ao vivo (muitas) | 00 §5.2 |
| J05 | Sussurro e handout | Mestre ↔ Jogador | ao vivo | 00 §1.2, §2.9–2.10 |
| J06 | Rolagem a partir da ficha | Jogador / Mestre | ao vivo | 00 §5.1–5.2 |
| J07 | Cuidar da ficha ao vivo — dano, cura, descanso, edição | Dono / Mestre | ao vivo | 00 §5.1; docs/fichas.md |
| J08 | Combate — iniciar das fichas | Mestre | por combate | 00 §5.3 |
| J09 | Combate — turno, condição, dano, encerrar | Mestre (+ todos leem) | por combate | 00 §5.3 |
| J10 | Notas, sessão e crônica (e o fim da noite) | Mestre (+ todos leem) | fim da noite | 00 §5.6 |
| J11 | Exportar e importar a campanha | Mestre / qualquer | depois da noite | 00 §5.7 |
| J12 | Queda de rede — leitura offline, fila, reconexão | Todos | imprevisto | 00 §5.8; docs/pwa.md |
| J13 | Instalar o PWA e atualizar | Todos | 1ª vez + raro | 00 §5.8 |
| J14 | Consulta rápida de regra no catálogo | Todos | ao vivo / preparação | 00 §5.4 |
| J15 | Redefinir senha sem e-mail | Mestre + Jogador | quando a senha some | 00 §2.17 |
| J16 | Administrar a campanha — arquivar, remover, excluir | Mestre | manutenção | 00 §2.2 |

---

### J01 · Primeiro uso do mestre — do zero à primeira ficha

| | |
|---|---|
| **Ator** | Mestre, primeiro acesso (ainda não existe conta) |
| **Objetivo** | Ter a mesa pronta para a noite: conta, campanha, link de convite e primeira ficha jogável |
| **Pré-condição** | Servidor com 0 usuários (`GET /api/auth/status` → `setupRequired: true`) [V 00 §2.1]. Em mãos: e-mail, nome (2–80), senha (10–200) |
| **Base verificada** | 00 §2.1, §2.2, §2.3, §2.5, §5.1, §7.3; `docs/fichas.md` |

**Passos**

1. **Vê:** a entrada em estado de primeiro acesso — título "Sua mesa começa aqui", campos **Seu nome**, **E-mail**, **Senha** (com a regra à vista: "pelo menos 10 caracteres") e uma única ação **Criar conta de mestre**. Uma linha de ajuda explica que esta conta é o mestre da mesa [D].
   **Faz:** preenche e toca.
   **Retorno:** a sessão abre na hora (cookie) e a tela seguinte é a lista de campanhas.
   *Estados:* **carregando** — esqueleto dos campos enquanto o status responde; **erro** — validação local no campo (nome 2–80; senha 10–200) antes de enviar; `409 setup_closed` → a tela vira "Entrar" e explica "A mesa já está configurada — entre com a sua conta"; **offline** — "Para configurar a mesa, conecte-se à internet".

2. **Vê:** o estado vazio de campanhas — "Sua mesa ainda não tem campanhas", uma frase ("Crie a primeira para começar") e a ação **Criar campanha**.
   **Faz:** toca; o formulário tem **só** o **Nome da campanha** (1–120) e **Criar**.
   **Retorno:** a campanha nasce com você como **Mestre** e é aberta.
   *Estados:* **erro** — nome vazio → "Dê um nome à campanha"; **carregando** — botão em "Criando…" desabilitado (1 toque = 1 envio; `requestId` gerado uma vez para o retry não duplicar).

3. **Vê:** a campanha recém-criada com o cartão de primeiro uso: "A mesa está de pé. Próximo passo: convide seus jogadores." + **Gerar link de convite**.
   **Faz:** toca. O convite nasce com validade padrão de 72 h ("mudar validade" é opção, 1–168 h — segundo nível).
   **Retorno:** o cartão mostra o **link completo** com **Copiar** e o aviso em destaque: **"Este link aparece uma só vez aqui — copie agora."** O token só é devolvido na criação; um retry devolve `token: null` [V 00 §2.3]. A lista de convites mostra criado, expira em, foi usado e **Revogar**.
   *Estados:* **erro** — 429 → "Espere alguns segundos e tente de novo"; **offline** — "Criar convite precisa de conexão"; **vazio** — nenhum convite ainda → só a ação.

4. **Faz:** toca **Criar personagem**. **Vê:** o template de personagem (feature nova pedida pelo dono — não existe rota de template; o app monta a ficha e grava pelas rotas normais [V 00 §7.4]):
   - **Nome do personagem** (1–80) — primeiro campo;
   - **Classe** — 12, com dado de vida e "escolher N perícias";
   - **Espécie** — 9; se existir **subespécie** para a espécie, ela aparece em seguida (24 no total);
   - **Antecedente** — 4 (com o talento de origem);
   - **Perícias da classe** — escolher exatamente `N` (N = o `choose` da classe: 1 a 4).
   **Atributos, equipamento e magias vêm preenchidos com padrão sensato** (10 + bônus de antecedente; primeiro conjunto de equipamento; truques e magias de nível 1 para conjuradores) e ficam editáveis depois — não ocupam o caminho básico [V 00 §7.3, passo 11].
   *Estados:* **carregando** — esqueleto das listas (vêm do catálogo, que exige sessão); **erro** — "Escolha exatamente N perícias" / "Escolha uma classe"; `503 catalog_unavailable` → "Não consegui carregar as classes agora — tentar de novo"; **offline** — o template precisa de conexão (o catálogo não é cacheado [V 00 §5.8]).

5. **Faz:** toca **Salvar personagem** → "Salvando…". O app executa `POST /api/campaigns/:id/characters {name}` → `PUT /api/characters/:id/sheet {sheet}` e, como a ficha nova nasce com 8 PV [V 00 §7.3 passo 9], lê `derived.hp.max` e faz um segundo `PUT` gravando `hp.current = max`.
   **Retorno:** abre a ficha salva com o que o **servidor** derivou — "**Lira** · Guerreira 1 · PV 12/12 · CA 16 · Iniciativa +2" e o selo de origem (`Calculado`/`Manual`).
   *Estados:* **erro** — `400 invalid_input` com `issues` em PT-BR → o campo apontado é focado e marcado (`aria-invalid`); `409 conflict` não deve acontecer (ninguém mais editando) — se acontecer, "recarregar ficha"; **carregando** — esqueleto da ficha até os derivados chegarem.

6. **Fim do primeiro uso:** a ajuda aparece **no lugar** (não em modal): três apontamentos — "A Mesa é onde a noite acontece", "Sua ficha é aqui", "Rolar fica no compositor da Mesa". Botão **Entendi** (dispensar) e um **?** permanente para reabrir [D — direção do dono]. A mesa está pronta: campanha, link e ficha.

**Cliques/taps:** ≈ 12–15 (7 fixos: Criar conta · Criar campanha · Criar · Gerar link · Copiar · Criar personagem · Salvar; + 5–8 escolhas do template: classe, espécie, subespécie 0–1, antecedente, N perícias).

**Retorno imediato:** conta → lista de campanhas na mesma navegação; campanha → aberta, você como Mestre; convite → link na tela com "Copiado"; ficha → PV/CA/iniciativa vindos do servidor.

**Fim:** o mestre tem campanha, link e uma ficha jogável; o cartão de primeiro uso sumiu.

**Becos a evitar:**
- mostrar **login** quando `setupRequired` é verdadeiro (não existe conta ainda) — ou **setup** quando já existe;
- pedir para "entrar de novo" depois do setup (o cookie já está lá);
- esconder o link do convite atrás de "regerar": o token aparece **uma vez** — o aviso tem que estar na cara e copiar deve ser 1 toque;
- tutorial em modal bloqueante de 8 slides: a ajuda é no lugar, dispensável e reabrível;
- template com a ficha inteira no caminho básico (atributos, inventário, magias, ajustes) — isso é "Avançado";
- gravar a ficha com PV 8 quando o PV máximo é maior (o servidor nasce com 8);
- prometer subclasse no nível 1 (subclasse só a partir do nível 3 [V 00 §7.4]) ou tradução do SRD (espécies/antecedentes vêm em inglês; rótulo PT-BR só para perícias/condições);
- 429 durante o template: o salvamento tem limite de escrita — mostrar espera; não repetir o POST sem `requestId`.

**Estados desta jornada:** **vazio** — lista de campanhas ensina a criar; **carregando** — esqueleto no status, no formulário e nas listas do template; **erro** — 409 setup_closed, 400 com `issues`, 429, 503 catálogo; **offline** — setup, convite e template exigem rede; o que já foi salvo continua legível.

---

### J02 · Jogador entra pelo convite e abre a ficha

| | |
|---|---|
| **Ator** | Visitante do convite → Jogador |
| **Objetivo** | Conferir a mesa, criar a conta e estar olhando a própria ficha em menos de um minuto |
| **Pré-condição** | Link válido criado em J01 (não expirado, não revogado, não usado) [V 00 §2.3]. **Se já tem conta, o convite não serve** — ver becos |
| **Base verificada** | 00 §2.3, §2.5, §2.6; `docs/fichas.md`; `server/src/routes/invites.route.js:147-197` |

**Passos**

1. **Vê:** a página pública do convite (sem login): "Você foi convidado para **Crônicas do Vale** — como **jogador**. O link vale até 01/01, 20:00." + ação **Aceitar convite** + link discreto **Já tenho conta — entrar**. Nada de formulário antes disto [V 00 §2.3: a prévia devolve `campaignName`, `role`, `expiresAt`].
   *Estados:* **carregando** — esqueleto do cartão; **erro** — `404 invite_invalid` → "Este convite não vale mais (expirou, foi usado ou foi revogado). Peça um novo link ao mestre." + **Já tenho conta — entrar** (o servidor não distingue o motivo — a mensagem lista os três); **offline** — "O convite precisa de conexão para ser conferido."

2. **Faz:** toca **Aceitar convite**. **Vê:** o formulário — **Seu nome** (2–80), **E-mail**, **Senha** (10–200) — e uma linha que diz a verdade: "O convite cria uma conta nova nesta mesa." (o aceite sempre cria usuário [V `invites.route.js:147-197`]).
   *Estados:* **erro** — `409 email_taken` → "Este e-mail já tem conta. Use 'Entrar' e peça um novo convite ao mestre." (o servidor não deixa usuário pela metade); `404 invite_invalid` (o link venceu no meio do caminho — o servidor desfaz o usuário) → mesma mensagem do passo 1; `429` → espera; validação local nos campos.

3. **Faz:** envia. **Retorno:** o servidor marca o convite como usado, cria o vínculo de **jogador** e abre a sessão; a resposta traz `campaignId`. O app entra **direto na Mesa** (não passa por lista de campanhas).
   **Vê:** "Você entrou na mesa de Crônicas do Vale" (banner dispensável) e a Mesa com o histórico recente (abertura pelo presente, `tail=1`: os últimos eventos visíveis, padrão 100 [V 00 §3]) e a presença de quem está online.
   *Estados:* **carregando** — esqueleto do feed; **erro** — se a Mesa não abrir: "Não consegui abrir a mesa agora" + **Tentar de novo**; **vazio** — "A mesa ainda está em silêncio. Diga oi!" (se nunca houve mensagem).

4. **Faz:** toca **Minha ficha** (ou o cartão "Você ainda não tem personagem").
   - **Se o mestre já criou a ficha dele:** a ficha abre com os derivados do servidor.
   - **Se não:** vazio que ensina — "Você ainda não tem personagem nesta mesa" + **Criar personagem** (o template de J01.4–5, com o nome do jogador; qualquer membro pode criar personagem [V 00 §2.5]) e, em segundo nível, "Preencher ficha em branco".
   **Vê:** PV/CA/iniciativa, perícias, ataques, condições. **Editar** aparece só para o dono (e para o mestre) [V 00 §5.1].
   *Estados:* **carregando** — esqueleto dos blocos; **erro** — `404 not_found` se o personagem sumiu → "Esta ficha não está mais aqui" + voltar; **offline** — ficha em cache (se já aberta com rede), com selo "em cache".

5. **Fim:** o jogador está na mesa, vê o feed e a própria ficha. A ajuda de primeiro uso aparece em três apontamentos ("A Mesa", "Sua ficha", "Rolar"), dispensável e reabrível [D].

**Cliques/taps:** 3 + template (se não tiver ficha): Aceitar convite → (preencher) → Enviar → Minha ficha.

**Retorno imediato:** prévia em 1 tela; aceite → direto na Mesa; ficha → derivados do servidor.

**Fim:** jogador dentro da campanha, com sessão e ficha acessível.

**Becos a evitar:**
- **Conta existente:** não há rota para entrar em campanha com conta já existente — o aceite tenta criar usuário e devolve `409 email_taken`; não há rota de adicionar membro entre as 70 [V 00 §2] — a prévia avisa e oferece **Entrar**; não desenhar um "aceitar logado" que o servidor não tem (lacuna declarada);
- mostrar "erro 404" cru no link vencido — o motivo é um dos três e o mestre é quem resolve;
- cair numa tela vazia depois do aceite: o aceite leva à **Mesa**;
- tratar o papel como incerto: o convite é **sempre** `player`; a prévia diz isso;
- pedir o nome do personagem antes de aceitar o convite;
- exigir que o mestre crie a ficha antes de o jogador entrar: qualquer membro cria a própria (o template resolve);
- guardar o token do convite no aparelho depois de usado (ele já não vale).

**Estados desta jornada:** **vazio** — feed "em silêncio", ficha "você ainda não tem personagem"; **carregando** — prévia, Mesa, ficha; **erro** — 404 invite_invalid, 409 email_taken, 429; **offline** — o convite não é cacheado (precisa de rede); a Mesa e a ficha já carregadas ficam legíveis com selo.

---

### J03 · O NPC do catálogo vai para a mesa

| | |
|---|---|
| **Ator** | Mestre |
| **Objetivo** | Achar um monstro no catálogo SRD, guardar na biblioteca pessoal, compartilhar só os campos úteis e vê-lo disponível na mesa |
| **Pré-condição** | Autenticado com papel `gm` em pelo menos uma campanha (a biblioteca exige; jogador recebe 403) [V 00 §2.14]; campanha com a mesa pronta |
| **Base verificada** | 00 §5.4, §5.5; `docs/catalogo-mesa.md` |

**Passos**

1. **Vê:** o **Catálogo** (preparação): campo de busca, filtro por tipo e o resumo "14 tipos · 1.326 registros" — Magias 339, Itens mágicos 277, Equipamentos 182, Monstros 341, Classes 12, Subclasses 12, Espécies 9, Subespécies 24, Antecedentes 4, Talentos 17, Condições 15, Maestrias de arma 8, Perícias 18, Traços 68 [V 00 §0].
   *Estados:* **vazio** (sem busca ainda) — os tipos com contagem funcionam como atalho de filtro; **carregando** — esqueleto das linhas.

2. **Faz:** digita "goblin" e escolhe o tipo **Monstros** (opcional). **Vê:** resultados com nome, tipo (rótulo PT-BR) e resumo ("CR 1/4 · ..."), até 20 por vez (máx. 50) [V 00 §5.4]. Digitar "bola de fogo" acha "Fireball" pelo fallback PT→EN (só quando nenhum nome casa) [V 00 §5.4].
   *Estados:* **carregando** — resultados anteriores esmaecidos (não piscar); **vazio** — "Nada encontrado para 'x' em Monstros. Tente o nome em inglês ou limpe o filtro." + **Limpar filtro**; **erro** — `503 catalog_unavailable` → "Catálogo indisponível agora" + **Tentar de novo**; `400` (consulta > 100 caracteres) → "Busca longa demais"; **offline** — "O catálogo precisa de conexão" (não é cacheado [V 00 §5.8]).

3. **Faz:** toca o resultado. **Vê:** o detalhe do registro — conteúdo do SRD **em inglês**, rótulo do tipo em PT-BR, resumo e o crédito CC BY 4.0 / **Licença e créditos** [V 00 §5.4, §5.9]. Para monstro, o botão **Guardar na minha biblioteca** (só GM).
   *Estados:* **carregando** — esqueleto do registro; **erro** — `404 not_found` → "Este registro saiu do catálogo"; **offline** — precisa de rede.

4. **Faz:** toca **Guardar na minha biblioteca** → `POST /api/statblocks/from-catalog {index}` → o NPC nasce na **Biblioteca de NPCs** (pessoal, privada por padrão) com a etiqueta `SRD 5.2.1` [V 00 §5.5].
   **Vê:** o bloco (CA, PV, dados de vida, deslocamento, atributos, ações...) e o campo **Anotações privadas** — que **nunca** é compartilhável (não está entre os 18 campos) [V 00 §5.5].
   *Estados:* **erro** — `404` (índice), `503` (catálogo), `413` (documento grande); **offline** — precisa de rede; **carregando** — botão em "Guardando…".

5. **Faz:** toca **Compartilhar nesta campanha**. **Vê:** a lista dos **18 campos** compartilháveis (nome, descrição, CA, PV, dados de vida, deslocamento, atributos, salvaguardas, perícias, sentidos, idiomas, nível de desafio, traços, ações, reações, ações lendárias, conjuração, etiquetas) com caixas e um atalho "marcar os úteis"; **Anotações privadas não aparece**. A frase: "Os jogadores veem só os campos marcados." **Faz:** marca e confirma → `PUT /api/campaigns/:id/statblocks/:id/share {fields}`.
   *Estados:* **erro** — nenhum campo marcado → botão desabilitado (o servidor exige 1–18 [V 00 §2.14]); `403` → "Você é mestre desta campanha, mas este NPC é de outra pessoa" (ou não é mestre aqui); `404`; **offline** — precisa de rede.

6. **Vê:** a lista **NPCs da mesa** (projeção por campanha) com o NPC e **só os campos escolhidos — inclusive para o mestre** [V 00 §5.5]. **O jogador** abre "NPCs da mesa" e vê o mesmo bloco projetado. **Não há evento em tempo real para NPC**: a projeção nova aparece quando o jogador abre/atualiza a lista [V 00 §5.5] — por isso a tela do mestre diz "Disponível na mesa: os jogadores verão ao abrir a lista de NPCs".
   *Estados:* **vazio** (jogador) — "O mestre ainda não compartilhou NPCs nesta mesa"; **carregando** — esqueleto; **offline** — lista da campanha em cache (última projeção), com selo.

7. **Fim:** o NPC está na biblioteca do mestre e compartilhado na campanha com a projeção escolhida.

**Cliques/taps:** ≈ 7 (abrir Catálogo · digitar · tocar resultado · Guardar · Compartilhar · marcar campos · Salvar).

**Retorno imediato:** resultado por busca; guardar → biblioteca; compartilhar → "Compartilhado com a mesa" e os campos não marcados somem.

**Fim:** o NPC existe na biblioteca e na mesa; o jogador tem a projeção ao abrir a lista.

**Becos a evitar:**
- prometer que o jogador "vê na hora" (não há WebSocket para NPC);
- deixar compartilhar com 0 campos (servidor recusa);
- expor **Anotações privadas** em qualquer lugar da campanha — nunca;
- confundir biblioteca pessoal com acervo da campanha: o NPC não "pertence" à mesa, e remover o compartilhamento tira-o da mesa sem apagá-lo [V 00 §5.5];
- duplicar achando que a cópia herda compartilhamentos (não herda) [V 00 §5.5];
- tentar compartilhar NPC de outro GM (404) ou sem ser GM da campanha (403);
- esquecer que a busca é determinística (sem fuzzy, sem paginação): mostrar o total e permitir refinar por tipo.

**Estados desta jornada:** **vazio** — catálogo sem filtro, NPCs da mesa sem nada; **carregando** — busca, detalhe, botão de guardar; **erro** — 503, 404, 400, 403; **offline** — catálogo e biblioteca exigem rede; a lista da campanha já carregada fica em cache.

---

### J04 · Rolagem rápida com CD (1 gesto)

| | |
|---|---|
| **Ator** | Jogador e Mestre (qualquer membro) |
| **Objetivo** | Rolar algo agora, com ou sem CD, ver o resultado para todos e saber que ficou registrado |
| **Pré-condição** | Na Mesa, com sessão válida. (Sem rede → J12.) |
| **Base verificada** | 00 §5.2; `docs/combate.md` §2 e §"CD opcional" |

**Passos**

1. **Vê:** o compositor da Mesa — campo de expressão (padrão `1d20`), campo curto **CD (opcional)**, botão **Rolar** e, **só para o mestre**, o seletor "Só para mim". Atalhos de expressão prontos (ex.: `1d20`, `d8`, `2d6`, `2d20kh1` para vantagem) são opcionais e não exigem configuração [D].
   *Estados:* **vazio** — se o feed está vazio: "A mesa ainda está em silêncio — diga oi ou role um d20."; **carregando** — o compositor aparece na hora (não depende do histórico); **offline** — ver J12: o botão continua ativo e enfileira.

2. **Faz:** toca em **Rolar** sem digitar nada (expressão padrão) **ou** digita a expressão e toca. Com CD: preenche o campo (inteiro 0–100) antes — se o valor for inválido o campo bloqueia o gesto e explica [V `docs/combate.md` §"CD opcional"].
   **Retorno:** 1 toque = 1 rolagem.

3. **Vê:** um cartão pendente entra no feed: **"Rolando…"**. O campo de expressão limpa. O botão não dispara duas vezes pelo mesmo gesto.
   **Retorno:** ao responder, `201 { roll, event }` — o cartão pendente vira o resultado **vindo do servidor** (com o id do evento).

4. **Vê** o resultado auditável: expressão · dados (valores; o descartado legível, nunca só por cor) · modificador (`Mod +3`) · **Total** · veredito:
   - **com CD:** `Total: 17 vs CD 15 — Sucesso` + selo `Passou · CD 15` (ou `Falhou · CD 15`);
   - **sem CD:** `Total: 17` neutro, sem "sucesso" inventado;
   - **20 natural / 1 natural:** `Crítico` / `Falha crítica` **acompanha** o veredito, não o substitui [V `docs/combate.md`].
   Todos na sala recebem o mesmo cartão (WebSocket); quem chega depois vê no histórico, com o mesmo payload [V 00 §5.2].

5. **Erros:** expressão inválida → `400 invalid_notation` → "Não entendi '1d21'. Use d4, d6, d8, d10, d12, d20 ou d100 (ex.: 2d6+3)." e o texto fica no campo; CD inválido (decimal, booleano, fora de 0–100) → o campo já bloqueia antes de enviar; `429` → "Muitas rolagens seguidas. Espere N s." (`Retry-After`). *Nada é gravado quando a entrada é inválida* [V 00 §5.2].

6. **Mestre — rolagem privada:** marca **"Só para mim"** → `visibility:'gm'` → o cartão existe **só no feed do mestre**, com selo "Privada"; jogadores nunca recebem (nem por HTTP nem por WS) [V 00 §5.2]. O controle só existe para o mestre — jogador não vê, e o servidor recusaria com 403.

7. **Offline:** tocar **Rolar** sem resposta → cartão pendente com selo **"guardada · aguardando conexão"**; volta na reconexão com o **mesmo `requestId`** e o **mesmo resultado** (dedupe no servidor). **Nunca mostrar um total falso** [V 00 §5.2; `docs/pwa.md` §3.4].

**Cliques/taps:** 1 (Rolar) ou 2–3 (expressão e/ou CD + Rolar). Digitar não é clique.

**Retorno imediato:** cartão "Rolando…" em < 1 frame; total oficial quando o servidor responde.

**Fim:** o resultado está no feed de todos e no histórico; a rolagem existe no servidor (evento `roll` + linha em `rolls`).

**Becos a evitar:**
- **gerar um número no cliente antes da resposta** — proibido: o resultado é do servidor, e a rolagem é auditável;
- mostrar "sucesso" sem CD; mostrar "falhou" sem CD;
- pedir confirmação ("enviar rolagem?") — mata o gesto;
- mostrar só o total, sem os dados e o modificador — deixa de ser auditável;
- esconder crítico/falha crítica;
- rolagem privada do mestre aparecer no feed dos jogadores;
- repetir a rolagem no retry automático sem `requestId` (duplicaria o evento);
- validar CD só no servidor, depois de enviar (o gesto já foi);
- confundir rolagem sem CD (neutra) com falha/passe.

**Estados desta jornada:** **vazio** — feed em silêncio convida a rolar; **carregando** — cartão "Rolando…"; **erro** — `invalid_notation`, `invalid_input`, `429`, `403` (privada para jogador); **offline** — fila com selo, sem total falso.

### J05 · Sussurro e handout

| | |
|---|---|
| **Ator** | Mestre ↔ Jogador (os dois lados do par) |
| **Objetivo** | Mandar um recado que só um jogador vê e publicar um papel para a mesa inteira |
| **Pré-condição** | Na Mesa, com sessão válida. Para sussurro: existir um membro do outro lado (mestre→jogador ou jogador→mestre). Para handout: existir uma nota na campanha [V 00 §2.9, §2.10] |
| **Base verificada** | 00 §1.2, §5.6; 00 §2.9–2.10; `docs/catalogo-mesa.md`; ADR-0011 |

**Passos**

1. **Sussurro — Vê:** ao alternar o compositor para **Sussurro**, aparece **Para quem**: para o mestre, a lista dos jogadores da mesa; para o jogador, "o mestre". Ninguém aparece para si mesmo. A linha de confirmação: "Só você e Léo veem este sussurro." [V par GM↔jogador, 00 §1.2].
   *Estados:* **vazio** — mesa sem jogadores: "Convide um jogador para poder sussurrar"; **erro** — se o destinatário saiu da mesa: "Léo não está mais nesta mesa" e a lista atualiza.

2. **Faz:** escreve (1–2000) e envia → `POST /api/campaigns/:id/whispers {body, recipientUserId, requestId}`. **Retorno:** cartão no feed com selo **Sussurro** e a direção ("Você → Léo" / "Léo → você"); o par vê o mesmo cartão, mais ninguém [V 00 §1.2].
   *Estados:* **erro** — `403` (par inválido: jogador↔jogador, mestre↔mestre), `400` (destinatário inválido, corpo vazio ou > 2000), `429`; **offline** — sussurro **entra** na fila com selo "aguardando conexão".

3. **Handout — Faz:** o mestre abre uma **nota** e toca **Publicar no feed (handout)** → `POST /api/campaigns/:id/handouts {noteId, requestId}`. **Vê:** o cartão público com **título + trecho** (corpo colapsado, corte em 280 caracteres com "…") e **Abrir nota** (só se a nota é pública) [V 00 §1.2].
   - **Nota `gm_only`:** o servidor redige — os jogadores recebem **só o título** (trecho vazio, `noteVisibility:'gm_only'`) [V 00 §1.2, ADR-0011]. Antes de publicar, o cartão do mestre avisa: **"Nota privada: os jogadores veem só o título. Para o texto aparecer, torne a nota pública ou use uma nota pública."** [D]
   *Estados:* **erro** — `404 not_found` (nota não existe), `403` (jogador), `429`; **offline** — handout **não** entra na fila: precisa de rede.

4. **O que a mesa vê:** o cartão de handout carrega o selo de visibilidade da nota (`Pública` / `Só mestre`). No cartão de nota privada, o jogador não tem "abrir" — o servidor responde 404 para ele; a interface não oferece o que não existe [V 00 §1.2].

5. **Fim:** o sussurro existe só para o par; o handout está no feed público; o que está privado continua privado.

**Cliques/taps:** sussurro = 3 (alternar Sussurro · escolher destinatário · Enviar). Handout = 2 (na nota, Publicar · ok).

**Retorno imediato:** cartão pendente e depois confirmado; o par recebe o sussurro pelo WebSocket; o handout aparece no feed de todos.

**Fim:** os dois recados estão registrados no lugar certo (par × público).

**Becos a evitar:**
- oferecer "todos" no sussurro — o servidor exige **um** destinatário e o par é GM↔jogador;
- deixar o jogador tentar sussurrar outro jogador e só falhar no `403`;
- achar que o handout mostra o texto de uma nota privada — não mostra; o aviso tem que vir **antes** de publicar;
- achar que sussurro vai para o backup (não vai) ou que fica para sempre (retenção padrão de 30 dias [V 00 §1.2]) — dizer isso na ajuda do sussurro;
- enfileirar handout offline (não é enfileirável);
- botão "Publicar handout" visível ao jogador;
- mandar sussurro a si mesmo (o servidor responde `400`).

**Estados desta jornada:** **vazio** — sem jogador não há sussurro; nota sem handout ainda; **carregando** — envio em "Enviando…"; **erro** — 403/400/404/429; **offline** — sussurro enfileira, handout exige rede.

---

### J06 · Rolagem a partir da ficha

| | |
|---|---|
| **Ator** | Jogador dono da ficha e Mestre (na ficha de qualquer personagem) |
| **Objetivo** | Rolar perícia, salvaguarda, iniciativa ou ataque direto da ficha, com a expressão derivada pelo servidor, caindo no mesmo feed da Mesa |
| **Pré-condição** | Ficha carregada (`GET /characters/:id/sheet` → `{character, sheet, derived}`); na Mesa; com rede (ou fila, se rolagem) |
| **Base verificada** | 00 §5.1, §5.2; `docs/fichas.md` |

**Passos**

1. **Vê:** a ficha abre com esqueleto e depois os valores **derivados pelo servidor**: PV/CA/iniciativa no topo, perícias e salvaguardas com bônus assinado, ataques com acerto e dano. Selo `Calculado` ou `Manual` onde há override [V 00 §5.1].
   *Estados:* **carregando** — esqueleto dos blocos; **erro** — `404 not_found` → "Esta ficha não está mais aqui"; **offline** — ficha em cache (se já aberta com rede), com selo "em cache".

2. **Perícias — Faz:** toca o botão de rolagem ao lado de "Furtividade +5" (≥ 44 px) → `POST /api/campaigns/:id/rolls {expression:'1d20+5', requestId}` [V expressão derivada, 00 §5.1]. **Retorno:** cartão no feed: "Lira rolou 1d20+5 · Total 19".
   - **"Com CD"** é um campo que se abre ali mesmo, na linha da perícia, sem sair da ficha [D]; o fluxo é o mesmo de J04.
   - *Rotulagem [V, limitação]:* o payload do evento `roll` **não tem** campo de rótulo — para os outros membros o cartão mostra a expressão e o autor; "Furtividade" fica na tela de quem rolou. Se o rótulo precisa viajar para todos, exige mudança no servidor (fora da Fase A).
   *Estados:* **erro** — raro `400 invalid_notation` (expressão veio quebrada do derivado: "recarregue a ficha"); `429`; **offline** — enfileira (rolagem).

3. **Salvaguardas — Faz:** mesma mecânica ("Destreza +2" → `1d20+2`). **Iniciativa — Faz:** botão "Rolar iniciativa" → `1d20+mod` — é uma rolagem comum; **não** cria combatente nem inicia combate (isso é J08) [V `docs/combate.md` §1].

4. **Ataques — Faz:** cada ataque tem **dois** botões rotulados: **Acerto** (`1d20+6`) e **Dano** (`1d8+4`). O crítico dobra os dados e mantém o modificador (`2d8+4`) [V 00 §5.1]. Ataque com override de bônus/dano mostra o selo `Manual` [V `docs/fichas.md` §3].
   *Estados:* **erro** — como no passo 2; **offline** — enfileira.

5. **Quem pode rolar:** os botões de rolagem aparecem para o **dono** e para o **mestre**; nas demais fichas, a folha é só leitura [D — o servidor aceitaria qualquer membro, a UI restringe a autoria].

6. **Fim:** o resultado está no feed com o mesmo formato auditável de J04; a ficha permanece onde estava.

**Cliques/taps:** 1 por rolagem.

**Retorno imediato:** cartão "Rolando…" e, quando o servidor responde, o resultado. A ficha não pisca.

**Fim:** rolagem registrada e visível na Mesa, com expressão derivada do servidor.

**Becos a evitar:**
- recalcular a expressão no cliente em vez de usar o `derived` do servidor (exaustão, ajustes, overrides ficariam errados);
- rolar numa ficha desatualizada: se outra aba salvou (409), oferecer "recarregar ficha" antes de rolar;
- **rótulo** achando que todos veem "Furtividade" — não veem (limitação verificada);
- rolar dano como se fosse acerto: dois botões com rótulo textual, nunca só ícone;
- botão de rolar numa ficha que não é sua nem você é mestre;
- confundir "Rolar iniciativa" com "Iniciar combate".

**Estados desta jornada:** **vazio** — ficha sem ataques/perícias? mostrar "edite a ficha para adicionar ataques" (a ficha nasce com o básico do template); **carregando** — esqueleto da ficha; **erro** — 400/404/409/429; **offline** — leitura em cache, rolagem enfileira.

---

### J07 · Cuidar da ficha ao vivo — dano, cura, descanso, edição

| | |
|---|---|
| **Ator** | Dono do personagem ou Mestre |
| **Objetivo** | Aplicar dano, cura e PV temporários, usar um descanso e editar a ficha — com o servidor validando e a mesa sabendo |
| **Pré-condição** | Ficha carregada; **com rede** (o `PUT` da ficha não entra na fila offline) [V 00 §5.2] |
| **Base verificada** | 00 §5.1; `docs/fichas.md` §2–§4 |

**Passos**

1. **Vê:** na ficha, o bloco de **PV** (ex.: 12/12) com a ação de ajuste. Toca → painel curto: **Aplicar dano**, **Curar**, **PV temporários**, e **Testes contra a morte** (sucessos/falhas 0–3) quando faz sentido; o estado derivado aparece em texto: `consciente` / `morrendo` / `estável` / `morto` [V 00 §5.1].
   *Estados:* **carregando** — esqueleto; **erro** — `404 not_found` (não é dono nem mestre → a ficha abre em leitura); **offline** — "Ajustar PV precisa de conexão".

2. **Faz:** aplica **dano 5** → o número muda na hora no campo (operação do cliente com limite 0..max [V `docs/fichas.md`]) e **Salvar** fica ativo. Toca **Salvar** → `PUT /api/characters/:id/sheet {sheet, expectedUpdatedAt}`.
   **Retorno:** `200 { character, sheet, derived }` — PV 7/12 e derivados frescos; se `hp.current` mudou, o servidor grava o **evento público `hp`** ("Lira: 12 → 7 de 12") que aparece no feed para todos [V 00 §5.1].
   *Estados:* **erro** — `400 invalid_input` + `issues [{path, message}]` em PT-BR: o campo apontado é focado e marcado (`aria-invalid`), o resto do formulário fica; nada é salvo. `409 conflict` → "Outra pessoa salvou esta ficha (versão mais nova)." + **Recarregar ficha** (o servidor devolve `currentVersion` e `current`); **nunca sobrescrever em silêncio**. `413` (documento > 64 KiB) → "a ficha passou do tamanho permitido".

3. **Descanso — Faz:** **Descanso curto** aplica o que a ficha 2024 diz: zera recursos de recarga curta, limpa a concentração e só zera espaços quando a classe recupera em descanso curto (Bruxo de classe única); PV, exaustão, morte e dados de vida **não mudam** [V `docs/fichas.md` §4]. **Descanso longo:** PV atual = máximo; zera dados de vida gastos, testes contra a morte e espaços; zera recursos de recarga curta e longa; limpa a concentração; exaustão −1 (mín. 0); preserva PV temporário [V]. Depois, **Salvar** (mesmo `PUT`).
   - ⚠️ *[V] As operações são aplicadas no cliente e validadas no `PUT`* — o servidor recalcula derivados, mas não executa o descanso; a UI é quem precisa oferecer a operação certa.
   *Estados:* **erro** — o `PUT` pode recusar com `issues` (ficha incoerente); **offline** — precisa de rede.

4. **Editar — Faz:** toca **Editar** (visível só para dono/mestre). O editor mostra o conteúdo da ficha; **Avançado** (ajustes estruturados, overrides, notas) fica num segundo nível [D]. Salvar = mesmo `PUT` com `expectedUpdatedAt`.
   - Quem não é dono nem mestre: ficha em leitura (o `PUT` responde 404 sem alterar [V 00 §5.1]).

5. **Fim:** ficha válida no servidor, derivados recalculados, mesa ciente do PV pelo evento `hp` (quando o PV mudou).

**Cliques/taps:** dano = 3 (PV → valor/ação → Salvar); cura idem; descanso = 2 (Descanso → Salvar); edição = N.

**Retorno imediato:** o número muda no campo no toque; o selo "alterações não salvas" some quando o `PUT` responde; o feed ganha o evento `hp` se `hp.current` mudou.

**Fim:** o servidor tem a versão nova; ninguém perdeu o trabalho do outro (o conflito virou "recarregar", não sobrescrita).

**Becos a evitar:**
- auto-save a cada tecla (uma enxurrada de `PUT`, `409`, `429`);
- calcular CA/PV máximo no cliente e exibir como se fosse do servidor — derivados são do servidor;
- "Salvar" sem feedback: deixar explícito quando há alterações não salvas;
- descanso silencioso que cura/ressuscita sem a pessoa perceber (ação de mesa: confirmar o que vai mudar);
- editar com versão velha e sobrescrever o outro — `409` tem que virar **recarregar**, nunca "last write wins";
- PV temporário somando ao PV máximo;
- mostrar "morto" por texto solto: usar o `deathState` do servidor;
- ajustar PV sem o evento `hp` sair (acontece só quando `hp.current` muda — não prometer evento quando não há mudança).

**Estados desta jornada:** **vazio** — ficha recém-criada com o básico; **carregando** — save em "Salvando…"; **erro** — 400 `issues`, 409 conflito, 413, 404; **offline** — ver J12: a ficha não é enfileirável — o botão precisa dizer "precisa de conexão", nunca guardar em silêncio.

---

### J08 · Combate — iniciar das fichas

| | |
|---|---|
| **Ator** | Mestre |
| **Objetivo** | Começar o combate com as fichas da mesa, com iniciativa rolada no servidor, e ver a ordem |
| **Pré-condição** | Campanha com pelo menos 1 ficha; **sem combate ativo** (um combate ativo por campanha [V 00 §5.3]); com rede |
| **Base verificada** | 00 §5.3; `docs/combate.md` §1 |

**Passos**

1. **Vê:** o estado vazio do combate — **"Nenhum combate ativo"** + ação **Iniciar combate** (com o atalho "a partir das fichas" e "combatentes avulsos" no segundo nível) [D].
   *Estados:* **carregando** — esqueleto do painel; **erro** — se o painel não carregar: "Não consegui abrir o combate" + **Tentar de novo**; **offline** — "Iniciar combate precisa de conexão".

2. **Faz:** toca **Iniciar combate**. **Vê:** o formulário — **Título** (1–80; padrão sensato: "Combate de hoje" ou a data) e **Quem entra**: a lista das fichas com caixas, **todas marcadas por padrão** (ausente/vazio = todas [V 00 §2.13]); botão **Rolar iniciativas e começar**.
   *Estados:* **vazio** — campanha sem fichas: "A mesa ainda não tem fichas — crie uma primeiro" (link para personagem) — e o botão desabilitado; **erro** — título vazio → "Dê um nome ao combate".

3. **Faz:** confirma → `POST /api/campaigns/:id/combat/from-sheets {title, characterIds}`. O servidor rola `1d20 + mod` para cada ficha, **tudo ou nada numa transação**, e publica `combat.created (fromSheets)` + um `combatant_added` por ficha com `die`, `modifier`, `initiative` [V 00 §5.3].
   *Estados:* **erro** — `409 combat_active` → "Já existe um combate ativo: [título]. Abrir o combate?"; `409 no_characters` → o vazio do passo 2; `404 character_not_found` → a transação é desfeita: "Uma ficha saiu da mesa — recarregue as fichas e escolha de novo"; `429`.
   *Retry:* o `requestId` é o mesmo no reenvio — o servidor devolve o mesmo combate (`200` com `rolled`), sem duplicar [V 00 §5.2].

4. **Vê:** o painel do combate: lista em ordem (`initiative DESC, position ASC, id ASC` [V 00 §5.3]), cada linha com nome, iniciativa e a **auditoria** do dado ("d20 14 + 2 = 16"); no topo: **Rodada 1 · Turno 1/N**; o primeiro da ordem é o turno atual. Para o dono do combatente atual: selo **"Sua vez"**; para os demais: **"Turno atual"** [V docs].
   *Estados:* **carregando** — o painel já aparece com esqueleto de linhas; **erro** — se o WS cair, o painel fica e é marcado "sem atualizações ao vivo".

5. **Alternativa — combatentes avulsos:** "Adicionar combatente" (nome 1–80 + iniciativa −99..999) para quem não tem ficha — o restante é J09. "Rolar iniciativas dos vinculados" (`POST /combat/roll-initiatives`) rola só os combatentes com ficha vinculada e devolve `409 no_linked_combatants` quando não há nenhum [V 00 §5.3].

6. **Fim:** combate ativo com a ordem; o feed registra o início e cada combatente; a rodada 1 começa no primeiro.

**Cliques/taps:** 3–4 (Iniciar combate · título · (desmarcar) · confirmar).

**Retorno imediato:** o painel abre já com a ordem e a auditoria; os dois eventos aparecem no feed.

**Fim:** existe um combate ativo, ordenado, com turno 1 e todos sabem quem começa.

**Becos a evitar:**
- rolar iniciativa no cliente e mandar o número — o `from-sheets` rola no servidor; para iniciativa manual, o mestre digita;
- deixar marcar zero fichas e o botão sumir (ausente/vazio = **todas**), ou enviar `[]` achando que é "nenhuma";
- clique duplo gerar dois combates: `requestId` estável + o `409 combat_active` leva ao combate existente;
- achar que o combate **copia** PV/CA/condições da ficha — eles são derivados a cada leitura [V 00 §5.3];
- esconder de onde veio o número de iniciativa (dado e modificador são auditáveis);
- jogador vendo botão de iniciar (o servidor responde 403; a UI não mostra).

**Estados desta jornada:** **vazio** — "Nenhum combate ativo" e "a mesa ainda não tem fichas"; **carregando** — esqueleto do painel; **erro** — 409 combat_active, 409 no_characters, 404 character_not_found, 429; **offline** — precisa de rede.

---

### J09 · Combate — turno, condição, dano, encerrar

| | |
|---|---|
| **Ator** | Mestre (opera) e qualquer membro (acompanha) |
| **Objetivo** | Conduzir a rodada: avançar turno, marcar condição, aplicar dano no personagem vinculado e encerrar |
| **Pré-condição** | Combate ativo (J08); com rede para as ações do mestre |
| **Base verificada** | 00 §5.3; `docs/combate.md` §1 |

**Passos**

1. **Vê:** o painel do combate — topo **"Rodada N · Turno X/Y · Próximo: [nome]"** (no último turno, "· nova rodada" [D]); a lista na ordem; cada combatente com condições do tracker e, se vinculado, **PV/CA da ficha** (derivados a cada leitura) e as condições da ficha [V 00 §5.3].
   *Estados:* **carregando** — esqueleto; **erro** — `combat_not_found` (o combate foi encerrado em outra tela) → "O combate acabou. Atualizar o painel"; **offline** — o painel em cache mostra a última leitura, com selo "em cache" e sem os botões do mestre.

2. **Avançar — Faz:** **Próximo turno** → `POST /combat/advance {direction:'next'}` → o destaque anda; ao passar do último, volta ao primeiro e a rodada soma 1. **Anterior** → `direction:'previous'`; no turno 0 da rodada 1 o servidor **não muda nada** (200, sem evento) → o botão fica **desabilitado** nesse estado [V 00 §5.3].
   *Estados:* **erro** — `409 no_combatants` → "Adicione um combatente para começar a rodada"; `429`; **erro de concorrência** — outro mestre já avançou: recarregar o painel (o evento do WS já atualiza).
   **Retorno:** destaque e selos "Sua vez"/"Turno atual" mudam para todos via WS; o feed ganha `turn_advanced`/`turn_retreated`.

3. **Condição — Faz:** toca o combatente → **Adicionar condição** → lista das **15** condições (PT-BR, com o resumo), **duração** em texto (1–40, opcional) e **nível 1–6** (exibido só para Exaustão [D]). `POST …/conditions {conditionId, level?, duration?}` → **upsert**: reaplicar substitui (não duplica) [V 00 §5.3].
   - **Remover:** na condição aplicada, **Remover** → `DELETE …/conditions/:conditionId`. `404 condition_not_found` (já removida em outra aba) → "já foi removida; atualizando".
   - **Vê** as origens separadas: **Da ficha** (marcadas pelo dono/mestre na ficha) e **Do combate** (tracker) [V 00 §5.3].
   *Estados:* **erro** — 400 (`conditionId` inválido), 404, 429; **offline** — precisa de rede.

4. **Dano — Faz:** em combatente **vinculado**, toca no PV → abre o ajuste da ficha do personagem (J07) — o mestre pode editar qualquer ficha [V 00 §5.1]. Ao salvar com `hp.current` mudando, o evento **`hp`** é público e o painel reconsulta o combate para mostrar o PV novo [D — o PV do combatente é derivado da ficha, não copiado].
   - ⚠️ **[V] combatente sem vínculo não tem PV no modelo** [00 §5.3] — o painel **não** mostra barra de PV para avulso; oferece **Vincular a uma ficha** (`PATCH {characterId}`; `null` desvincula) para quem precisa controlar PV.
   *Estados:* **erro** — 409 conflito na ficha ou no combatente → "algo mudou; recarregar"; **offline** — precisa de rede.

5. **Editar/vincular/remover — Faz:** no combatente, "Editar": nome, iniciativa, vínculo (`characterId`), remover. `PATCH` com `expectedUpdatedAt` → `409 conflict` vira "o combate mudou; recarregar" [V 00 §5.3]. `DELETE` remove e mantém o turno no mesmo combatente quando ele continua (o servidor recalcula [V]).

6. **Encerrar — Faz:** **Encerrar combate** → confirmação com a consequência dita: **"O histórico deste combate não fica guardado à parte — o que fica é o registro no feed."** [V sem histórico de encerrados] → `POST /combat/end` → evento `ended` → o painel volta ao vazio "Nenhum combate ativo" + **Iniciar combate**.

7. **Jogador:** não vê nenhum controle de mutação (o servidor responde 403; a UI não mostra). Vê a ordem, o turno, as condições e o PV/CA das fichas vinculadas, e o selo "Sua vez" quando é o dono do combatente atual [V docs].

8. **Fim:** o combate terminou (ou a rodada foi conduzida); o feed registra cada passo; todos viram o mesmo estado.

**Cliques/taps:** avançar = 1; condição = 4 (combatente → Adicionar → escolher → aplicar); dano = 3 (PV → valor → Salvar); encerrar = 2 (Encerrar → confirmar).

**Retorno imediato:** o destaque muda na hora para todos; a condição aparece na linha; o PV novo aparece no painel; o fim aparece no feed.

**Becos a evitar:**
- dano em combatente avulso (não existe PV — explicar em vez de mostrar 0/0);
- avançar turno sem mostrar quem é o próximo;
- "Anterior" no começo gerar "erro" — é no-op, o botão fica desabilitado;
- condição duplicada — o upsert é do servidor; a UI deve atualizar o item existente;
- dano só no cliente, sem `PUT`, e o painel continuar mostrando o PV velho;
- encerrar sem avisar que não há histórico; 
- achar que a condição do tracker altera os derivados da ficha (são listas separadas: ficha × tracker);
- não reconsultar o combate depois do evento `hp` (PV velho);
- jogador vendo botão de encerrar.

**Estados desta jornada:** **vazio** — combate sem combatentes: "Adicione um combatente para começar a rodada"; **carregando** — esqueleto das linhas; **erro** — 409 no_combatants, 404 combat_not_found/condition_not_found, 409 conflict, 429; **offline** — leitura em cache; ações do mestre exigem rede.

### J10 · Notas, sessão e crônica (e o fim da noite)

| | |
|---|---|
| **Ator** | Mestre (escreve) e qualquer membro (lê o que é público) |
| **Objetivo** | Guardar o que aconteceu e o que vai acontecer; fechar a noite com uma sessão registrada e uma história consultável |
| **Pré-condição** | Campanha; mestre para escrever (jogador: leitura, 403 na escrita); com rede para escrever |
| **Base verificada** | 00 §5.6; `docs/catalogo-mesa.md` |

**Passos**

1. **Vê:** a lista de **Notas** — para o mestre, todas (ordem `position, created_at`); para o jogador, só as públicas [V 00 §5.6]. **Vazio:** mestre → "Nenhuma nota ainda" + **Nova nota**; jogador → "O mestre ainda não publicou notas".
   *Estados:* **carregando** — esqueleto da lista; **offline** — lista em cache (se já carregada), com selo; **erro** — "Não consegui carregar as notas" + **Tentar de novo**.

2. **Faz:** **Nova nota** → editor curto: **Título** (1–120), **Texto** (≤ 20.000; texto puro, quebras preservadas, **sem markdown** [V `docs/catalogo-mesa.md`]), **Quem vê** (`Só mestre` — padrão — ou `Pública` [V]), **Sessão** (opcional, lista das sessões da campanha), **Etiquetas** (≤ 10, cada 1–30). **Salvar** → `POST /notes {..., requestId}`.
   **Retorno:** a nota entra na lista. Se `Pública`, o feed ganha um cartão **`note published` com o título — nunca o corpo** [V 00 §5.6]: "O mestre publicou uma nota: [título]". Se `Só mestre`, **nada** vai ao feed (sem evento, sem WS) [V].
   *Estados:* **erro** — 400 (título vazio, `sessionId` de outra campanha, etiqueta > 30, `position` fora de 0–9999), 403 (jogador), 429; **offline** — precisa de rede; **carregando** — botão "Salvando…".

3. **Editar / alternar visibilidade:** `PATCH /notes/:id` com `expectedUpdatedAt`. Transições: `public→public` = `updated`; `gm_only→public` = `published`; `public→gm_only` = `unpublished`; excluir pública = `deleted`. Payload do evento: `{noteId, action, title}` — sem corpo [V]. `409` → "a nota mudou em outra aba; recarregar"; `400` idem.
   *Estados:* **erro** — 409/400; **offline** — precisa de rede.

4. **Publicar como handout** → J05 (a nota precisa existir).

5. **Sessão:** **Sessões** → lista (título e data; ordem `date DESC, created_at ASC` [V]). **Vazio:** "Nenhuma sessão registrada" + **Registrar sessão** (mestre). Formulário: **Título** (1–120), **Data** (AAAA-MM-DD; padrão hoje), **Resumo** (≤ 20.000). `POST /sessions {title, date, summary, requestId}` → evento público `session created` (título + data) [V]. Editar/excluir: `PATCH`/`DELETE`; eventos `updated`/`deleted`.
   - Excluir sessão **não apaga notas**: `notes.session_id → NULL` [V] — aviso: **"As notas desta sessão continuam na campanha, sem sessão."**
   *Estados:* **erro** — data inválida → "Use AAAA-MM-DD" (validação local + 400), título vazio; **offline** — precisa de rede.

6. **Crônica — o que o servidor permite:** não há rota de "crônica" [V]; o documento AR-5 é [NV]. O que a sustenta: sessões, notas com `sessionId` e o histórico paginado do feed (`after`/`limit`) [V 00 §5.6]. **[D]** A superfície "Crônica" mostra a sessão (data, resumo), as notas vinculadas (públicas para o jogador) e o que o mestre publicou; o "o que aconteceu na noite" é o próprio feed. Nada de texto gerado automaticamente, nada de recorte por hora (a sessão só tem **data**).

7. **Jogador:** lê notas públicas, sessões e resumos; não pode criar/editar (403; a UI não mostra).

8. **Encerrar a noite:** o mestre registra a sessão (passo 5) e, se quiser, publica um resumo como nota pública ou handout. A próxima mesa começa pelo mesmo botão "Registrar sessão".

9. **Fim:** a noite está registrada; o que é privado continua privado; o que é público está no feed.

**Cliques/taps:** sessão = 3 (Sessões → Registrar sessão → Salvar) + digitar; nota nova = 2 (Nova nota → Salvar) + digitar.

**Retorno imediato:** o cartão de evento entra no feed; a lista atualiza; o 409 vira "recarregar" e não sobrescreve.

**Fim:** sessão e notas gravadas; o mestre e a mesa sabem onde está o registro da noite.

**Becos a evitar:**
- achar que nota `gm_only` aparece no feed — não aparece: só transições públicas geram evento, e o payload nunca leva o corpo;
- mostrar o corpo da nota num evento ou handout (nunca);
- excluir sessão achando que apaga notas (não apaga);
- "Crônica" prometer geração automática ou recorte por início/fim de sessão — a sessão só tem data [V] e o servidor não tem rota;
- renderizar markdown (não há; texto puro com quebras);
- jogador abrindo link direto de nota privada → 404 honesto ("não encontrada"), sem "existe, mas você não pode";
- reordenar notas por data e perder a ordem do mestre (`position` primeiro) [V].

**Estados desta jornada:** **vazio** — notas/sessões vazias ensinam a criar; **carregando** — listas e editor; **erro** — 400, 403, 409, 429; **offline** — escrita exige rede; leitura em cache.

---

### J11 · Exportar e importar a campanha

| | |
|---|---|
| **Ator** | Mestre (exporta) / qualquer usuário autenticado (importa) |
| **Objetivo** | Um arquivo JSON com a campanha inteira (menos sussurros) e a possibilidade de restaurá-la como uma campanha nova |
| **Pré-condição** | Export: GM membro da campanha [V 00 §2.15]. Import: sessão (qualquer usuário) |
| **Base verificada** | 00 §5.7; `docs/exportacao.md` |

**Passos**

1. **Exportar — Vê:** em **Campanha → Ajustes**, a ação **Exportar dados (JSON)** (só GM). Antes de baixar, a tela diz o que vai e o que **não** vai: "Vai: campanha, membros, personagens e fichas, notas (inclusive privadas), sessões, combates, NPCs compartilhados e o histórico. **Não vai: sussurros.**" + "O arquivo contém notas privadas — guarde com cuidado." [V 00 §1.2, §5.7; `docs/exportacao.md`].
   **Faz:** toca → o navegador baixa `mestral-campanha-<slug>-<data>.json` (`Content-Disposition: attachment`, `no-store`) [V].
   *Estados:* **erro** — `403` (não é GM), `413 export_too_large` → "A campanha passou do tamanho do arquivo (8 MiB / limites por coleção). Use o backup do servidor."; **offline** — precisa de rede.

2. **Importar — Vê:** na lista de campanhas, **Importar campanha** (qualquer usuário autenticado). **Faz:** escolhe o arquivo (≤ 8 MiB) e envia → `POST /api/campaigns/import`.
   **Retorno:**
   - `201` → **"Campanha importada"** + resumo (membros, personagens, notas, sessões, combates, NPCs, eventos, retratos) + **Abrir campanha**. O importador é **GM** da campanha **nova** [V 00 §5.7];
   - `200 deduped: true` → **"Você já importou este arquivo — abrindo a campanha existente"** (não cria outra) [V];
   - `400 invalid_input` → "Arquivo inválido ou de outro formato (esperado `mestral-campaign` v1/v2, sistema `dnd5e-2024`).";
   - `413` → "Arquivo maior que 8 MiB.";
   - `429` → "Muitas importações em pouco tempo. Espere N s." (`Retry-After`);
   - **offline** — precisa de rede.

3. **Vê** o que aconteceu com as pessoas: membros com conta no servidor viram **jogador**; e-mails desconhecidos são ignorados (**não** cria conta); o importador nunca vira player e ninguém mais vira GM [V 00 §5.7]. Por isso a tela avisa: **"Membros sem conta aqui foram ignorados; convites precisam ser refeitos."**

4. **Fim:** a campanha nova aparece na lista, aberta; o arquivo é o backup manual.

**Cliques/taps:** export = 3 (Ajustes → Exportar → confirmar download); import = 4 (Importar → escolher arquivo → enviar).

**Retorno imediato:** download começa no toque; import responde com o resumo e o link "Abrir campanha".

**Fim:** campanha nova listada e aberta (ou o aviso de dedupe); o arquivo está guardado por fora.

**Becos a evitar:**
- prometer que sussurros voltam (não vão);
- importar achando que é "merge" — é **sempre** campanha nova; dizer isso antes de enviar;
- jogador achando que importa como player (o importador vira GM);
- importar 2× o mesmo arquivo e criar 2 campanhas — o dedupe por conteúdo + usuário já resolve; mostrar o aviso;
- estranhar campos vazios ao importar um arquivo v1 (é aceito; defaults vazios);
- achar que o export é o backup do servidor (retratos vão por referência; o backup completo é o do servidor [V `docs/exportacao.md`]);
- tentar exportar sem ser GM (403) ou sem sessão (401) — a UI não mostra a ação para jogador.

**Estados desta jornada:** **vazio** — lista de campanhas sem nada + "Importar campanha" disponível; **carregando** — "Exportando…"/"Importando…" com o botão desabilitado; **erro** — 400, 403, 413, 429; **offline** — precisa de rede.

---

### J12 · Queda de rede — leitura offline, fila, reconexão

| | |
|---|---|
| **Ator** | Qualquer membro na Mesa |
| **Objetivo** | Não perder o fio: ler o que já carregou, guardar o que é enfileirável e voltar sem buraco e sem duplicar |
| **Pré-condição** | O app aberto ao menos uma vez com rede na campanha atual (escopo de cache conhecido) [V `docs/pwa.md` §7] |
| **Base verificada** | 00 §5.8; `docs/pwa.md` §2, §3.3, §3.4, §7 |

**Passos**

1. **A rede cai.** **Vê** um banner **não bloqueante**: **"Sem conexão. Você continua vendo o que já carregou; mensagens, sussurros e rolagens ficam na fila."** [D — o comportamento verificado é o banner de conectividade que aparece ao ficar offline e nunca bloqueia a mesa]. O WebSocket cai; o feed para de crescer; a presença fica com o último retrato, rotulada **"ao vivo pausado"** [D].

2. **Leitura:** o que já abriu — a campanha e suas listas (`GET /api/campaigns` e `GET /api/campaigns/{id}/…`, **exceto** `invites`, `export` e `password-reset`) — é servido do cache e marcado **"dados em cache"** com a hora em que foi baixado [V cache escopado, `x-mestral-cached: 1`]. **Nunca** dados de outro usuário/campanha. **Não** são cacheados: catálogo, biblioteca de NPCs (rota fora da campanha), convites, export, login [V `docs/pwa.md` §2]. Esses dizem "precisa de conexão".
   *Estados:* **erro** — resposta de erro do servidor (4xx/5xx) **não** cai no cache: ela chega à tela como erro [V]; **offline** — se a página foi aberta fria (sem escopo), nada vem do cache [V].

3. **Escrita enfileirável:** **mensagem**, **sussurro** e **rolagem** → o cartão entra na fila com selo **"guardada · aguardando conexão"** (teto **50**). O campo limpa **só depois** de guardar; o palco de rolagem diz "a rolagem foi guardada" em vez de um total [V].
   - **O que não é enfileirável:** nota, ficha, combate, sessão, convite, upload, import → o botão diz **"precisa de conexão"** e não finge. "Em cache" é leitura, nunca sucesso de escrita [V].
   - **Fila cheia (50):** "Fila cheia: sincronize antes de enviar mais" [D].

4. **A rede volta.** **Vê:** **"Conexão restabelecida."** por ~4 s [V `docs/pwa.md` §3.3]. O app re-assina a sala (`subscribe`) e **retoma do último evento visto** (`GET /events?after=<lastSeq>`) — o que se perdeu chega em ordem, sem buraco, e sem duplicar (dedupe pelo id do evento e pelo `requestId` da fila) [V 00 §3].

5. **A fila escoa** na ordem, com o mesmo `requestId` de cada item: o resultado do servidor substitui o cartão pendente; **outro 4xx** → o item sai com aviso; **409** → sai com "conflitou — recarregue a mesa", **nunca sobrescreve**; rede/5xx → o restante fica para a próxima reconexão [V `docs/pwa.md` §3.4]. O selo "N mensagens/rolagens guardadas" some quando a fila esvazia.

6. **Caso especial — sessão expirada:** o socket fecha com **4401** → "Sua sessão expirou. Entre de novo." → tela de login; cache e fila são limpos no logout (avisar antes se houver N itens na fila) [V]. Outros fechamentos: 4403 (origem), 1008 (limite), 1013 (sobrecarga) → reconectar com espera crescente [V códigos; política de backoff é D].

7. **Fim:** nenhuma rolagem perdida ou duplicada; o feed contínuo; a fila vazia; a mesa sabe o que mudou.

**Cliques/taps:** 0 (tudo automático) — a única ação é **Tentar de novo** em telas sem cache.

**Retorno imediato:** banner no instante da queda; selo de fila no cartão; "Conexão restabelecida." em ~4 s; replay logo em seguida.

**Fim:** estado consistente: fila vazia, feed contínuo, presença atualizada.

**Becos a evitar:**
- mostrar total "chutado" offline (proibido: nada de número antes do servidor);
- aceitar nota/ficha/combate offline e só falhar depois;
- reconectar sem retomar (`after`) → buraco no feed;
- replay sem dedupe → mensagem/rolagem duas vezes (o WS também entrega o evento);
- servir cache de outro usuário/campanha (escopo; logout limpa tudo);
- limpar cache/fila no logout sem avisar que havia N guardadas;
- `409` do outbox sobrescrever;
- banner bloqueante ou modal de "sem internet";
- achar que "em cache" é sinal de que a escrita foi aceita.

**Estados desta jornada:** **vazio** — fila vazia: nada aparece; **carregando** — replay em "Sincronizando N…" com `role=status`; **erro** — 4xx do replay com aviso; 409 com "recarregue a mesa"; **offline** — é o assunto inteiro desta jornada.

---

### J13 · Instalar o PWA e atualizar

| | |
|---|---|
| **Ator** | Qualquer um (uma vez; atualização raramente) |
| **Objetivo** | Ter o app na tela inicial e aceitar (ou não) uma atualização sem atrapalhar a mesa |
| **Pré-condição** | HTTPS (localhost é exceção) e ao menos uma visita com rede [V `docs/pwa.md` §6] |
| **Base verificada** | 00 §5.8; `docs/pwa.md` §1, §3.1, §3.2, §5 |

**Passos**

1. **Vê:** na primeira visita com rede, um **convite discreto** (não modal) — "Instalar o Mestral na sua tela inicial" com **Instalar** e **Agora não**. No Android/Chrome vem do `beforeinstallprompt`; no **iOS** aparece só a instrução **"Compartilhar → Adicionar à Tela de Início"** (sem botão Instalar) [V].
   **Agora não** → grava a dispensa e **nunca mais insiste** naquele navegador; já instalado (`standalone`) → nenhum convite [V].
2. **Faz:** toca **Instalar** → aceita o prompt do navegador. **Retorno:** o app abre em tela cheia (`standalone`), nome "Mestral RPG", ícone e cores do manifest (`#0f1115`) [V 00 §5.8].
   *Estados:* **erro** — sem HTTPS: "A instalação precisa de conexão segura" (localhost funciona); sem suporte ao evento → o convite não aparece; **offline** — o convite não aparece.
3. **Nova versão publicada — Vê:** banner não modal **"Nova versão disponível — atualize quando puder."** com **Atualizar** e **Agora não** (≥ 44 px) [V `docs/pwa.md` §3.1].
   - **Atualizar** → `{type:'SKIP_WAITING'}` → o rótulo vira "Atualizando…"; quando o novo service worker assume, a página recarrega **uma única vez**; se não assumir em ~6 s, o botão volta [V].
   - **Agora não** → adia só nesta sessão; a nova versão continua esperando (pode assumir ao fechar as abas/recarregar) [V].
   *Estados:* **erro** — o `postMessage` falha → o botão restaura sozinho e o aviso diz "não foi possível atualizar agora"; **offline** — sem nova versão para detectar.
4. **Fim:** app instalado, aberto em standalone; atualização decidida pelo usuário, nunca aplicada no meio de uma rolagem.

**Cliques/taps:** instalar = 1–2 (Instalar → aceitar o prompt); atualizar = 1.

**Retorno imediato:** convite/banner aparecem sem roubar o foco; instalação abre o app; atualização recarrega uma vez.

**Fim:** o app está na tela inicial; a versão em uso é a que o usuário escolheu.

**Becos a evitar:**
- prompt de instalação insistindo toda visita (a dispensa é definitiva naquele navegador);
- "Agora não" jogado no lixo (a pessoa precisa poder atualizar depois — sair do app e voltar resolve);
- atualizar no meio de uma fila de outbox sem avisar (mostrar "há N itens na fila — sincronize antes de atualizar" [D]);
- modal de atualização no meio de um combate;
- esperar prompt automático no iOS (não existe; é instrução manual);
- imaginar push notifications (não há).

**Estados desta jornada:** **vazio** — não há convite quando já instalado ou já dispensado; **carregando** — "Atualizando…" com botões desabilitados; **erro** — restaura botão; **offline** — sem convite de rede; o app instalado abre com o shell em cache.

---

### J14 · Consulta rápida de regra no catálogo

| | |
|---|---|
| **Ator** | Qualquer membro (mestre na preparação; todos ao vivo) |
| **Objetivo** | Achar uma magia, condição ou monstro em poucos segundos e ler o registro |
| **Pré-condição** | Sessão válida (as rotas de busca exigem login [V 00 §2.4]); com rede (o catálogo não é cacheado) |
| **Base verificada** | 00 §5.4, §5.9; `docs/catalogo-mesa.md` |

**Passos**

1. **Vê:** o **Catálogo**: campo de busca, filtro **Tipo** ("Todos" ou um dos 14, com contagem) e o limite de resultados (padrão 20, até 50) [V 00 §5.4].
   *Estados:* **vazio** (sem busca) — os 14 tipos com contagem como atalho; **carregando** — esqueleto.

2. **Faz:** digita "bola de fogo" → a busca normaliza (sem acento, minúsculas) e, se nenhum nome casar, usa o fallback PT→EN ("bola de fogo" → Fireball) [V]. **Vê:** resultados com **nome, tipo (rótulo PT-BR) e resumo** ("Nível 3 · ..."), o total de resultados ao lado do recorte exibido.
   *Estados:* **vazio** — "Nada encontrado para '…'. Tente o nome em inglês — o catálogo é em inglês — ou escolha outro tipo." + **Limpar filtro**; **erro** — `503 catalog_unavailable` → "Catálogo indisponível agora" + **Tentar de novo**; `400` (consulta > 100) → "Busca longa demais"; **offline** — "O catálogo precisa de conexão".

3. **Faz:** toca o resultado. **Vê:** o registro completo (texto do SRD **em inglês**), o rótulo do tipo em PT-BR, a atribuição CC BY 4.0 e o link **Licença e créditos** (página pública, sem login) [V 00 §5.9].
   *Estados:* **carregando** — esqueleto; **erro** — `404 not_found` → "Registro não encontrado"; **offline** — precisa de rede.

4. **Ação extra:** se é um monstro e o usuário é mestre, **Guardar na minha biblioteca** → J03.

5. **Fim:** a regra está na tela; voltar preserva a última busca e o filtro [D].

**Cliques/taps:** 2 (digitar/buscar · tocar no resultado).

**Retorno imediato:** resultados a cada busca (com o anterior esmaecido); detalhe ao toque.

**Fim:** a pessoa leu o que precisava sem sair da mesa.

**Becos a evitar:**
- paginar além do limite de 50 ou prometer busca fuzzy;
- traduzir o texto do SRD (não é traduzido — a licença e o snapshot são em inglês);
- misturar tipos no resultado sem dizer o tipo;
- esconder o estado offline (parecer "sem resultados");
- botão "salvar NPC" para jogador (403) ou para tipo que não é monstro.

**Estados desta jornada:** **vazio** — busca sem resultados (com a dica do inglês); **carregando** — esqueleto; **erro** — 503, 400, 404; **offline** — indisponível com mensagem clara.

---

### J15 · Redefinir senha sem e-mail

| | |
|---|---|
| **Ator** | Mestre (gera o código) + Jogador (usa o código) |
| **Objetivo** | Destravar o acesso de um jogador sem depender de e-mail |
| **Pré-condição** | Alvo é `player` da campanha; o mestre é GM da campanha [V 00 §2.17] |
| **Base verificada** | 00 §2.17; `server/src/routes/password-reset.route.js` |

**Passos**

1. **Mestre — Faz:** abre **Campanha → Membros**, escolhe um jogador → **Gerar código de redefinição** → escolhe a validade (padrão 30 min; 5–1440) → `POST /api/campaigns/:id/members/:userId/password-reset`.
   **Vê:** o código **uma vez**: "Entregue este código ao jogador por fora (chat, voz). Ele aparece uma só vez. Vale até HH:mm." + **Copiar** [V 00 §2.17].
   *Estados:* **erro** — alvo não é `player` → "Só é possível gerar código para jogadores" (400/404); `429`; **offline** — precisa de rede; **vazio** — campanha com um único membro (você): a lista não tem jogador → "Convide um jogador primeiro".

2. **Jogador — Faz:** abre **Redefinir senha** (página pública), cola o código + nova senha (10–200) → `POST /api/auth/password-reset`.
   **Retorno:** `200 { user }` + sessão nova aberta; **as sessões antigas são revogadas** [V]. **Vê:** "Senha alterada. Suas outras sessões foram encerradas." e cai na lista de campanhas.
   *Estados:* **erro** — `404 reset_invalid` → "Código inválido ou expirado. Peça um novo ao mestre." (o servidor não diz o motivo); `429` (10/min por IP) → espere; validação local da senha (10–200).

3. **Fim:** o jogador volta para a mesa com sessão nova; o código não vale mais.

**Cliques/taps:** mestre = 3 (Membros → jogador → Gerar código → Copiar); jogador = 2 (Redefinir → Enviar).

**Retorno imediato:** código na tela do mestre com o aviso de uso único; senha trocada e sessão aberta para o jogador.

**Fim:** o acesso do jogador foi restaurado.

**Becos a evitar:**
- mostrar o código de novo depois (o servidor só devolve em claro na criação);
- tentar gerar para o **GM**: o alvo precisa ser `player` da campanha — **o GM não tem reset** (lacuna verificada; não prometer);
- esconder que o código expira;
- procurar "esqueci minha senha" por e-mail (não há SMTP);
- não avisar que as sessões antigas caem.

**Estados desta jornada:** **vazio** — sem jogador na campanha, sem código; **carregando** — botão "Gerando…"; **erro** — 400/404/429; **offline** — precisa de rede.

---

### J16 · Administrar a campanha — arquivar, remover membro, excluir

| | |
|---|---|
| **Ator** | Mestre |
| **Objetivo** | Renomear, arquivar/reabrir, remover um membro e excluir a campanha com segurança |
| **Pré-condição** | GM da campanha [V 00 §2.2] |
| **Base verificada** | 00 §1.1, §2.2 |

**Passos**

1. **Vê:** em **Campanha → Ajustes** (segundo nível): **Nome** (editar), **Arquivar / Reabrir**, **Membros** (lista com papel e entrada), **Excluir campanha** (perigo, separada) [D para a organização; as ações existem em 00 §2.2].
2. **Renomear:** edita **Nome** e salva → `PATCH /api/campaigns/:id {name}` → nome novo no topo e na lista. *Estados:* **erro** — 400 nome vazio; 403 (não é GM); **offline** — precisa de rede.
3. **Arquivar:** `PATCH {status:'archived'}` → a campanha continua na lista, com selo **"Arquivada"** (reabrir = `status:'active'`). *Estados:* **erro** — 400/403.
4. **Remover membro:** na lista de membros, **Remover** → confirmação que diz o que fica e o que sai: **"Remover [nome]? O personagem dele fica na campanha; ele perde o acesso."** → `DELETE /api/campaigns/:id/members/:userId` → some da lista [V: personagens ficam]. O mestre **não** vê "Remover" para si mesmo (o servidor responde 400) [V].
5. **Excluir campanha:** confirmação forte — **"Excluir [nome] apaga a campanha inteira (personagens, notas, combates, eventos, retratos). Não tem volta."** → `DELETE /api/campaigns/:id` → 204 → volta para a lista [V cascata total + arquivos de retrato apagados após o commit].
6. **Fim:** a campanha está no estado pedido; quem devia perder acesso perdeu; nada foi apagado por engano.

**Cliques/taps:** 2–3 por ação (Ajustes → ação → confirmar).

**Retorno imediato:** o nome muda na hora; o selo "Arquivada" aparece; o membro some da lista; a campanha some da lista após excluir.

**Fim:** a mesa está administrada como o mestre pediu.

**Becos a evitar:**
- **jogador não tem "sair da campanha"** — só o mestre remove (lacuna verificada); não desenhar um botão que não existe;
- não existe transferir GM, promover ou rebaixar — não oferecer (não há rota);
- excluir sem confirmação forte, ou com o nome errado na frase;
- achar que remover membro apaga o personagem (não apaga);
- achar que arquivar some da lista (continua, com selo);
- mostrar "Excluir" para jogador (o servidor responde 403).

**Estados desta jornada:** **vazio** — sem outros membros, "Remover" não existe; **carregando** — "Salvando…"/"Removendo…"; **erro** — 400, 403, 404; **offline** — precisa de rede.

---

## Matriz de cobertura (card A2 → jornadas)

| Item pedido no card | Jornada(s) | Evidência âncora |
|---|---|---|
| Primeiro uso do mestre com ajuda (setup → campanha → convite → primeira ficha por template) | J01 | 00 §2.1–2.3, §7.3 |
| Jogador entra pelo convite e abre a ficha | J02 | 00 §2.3, §2.5–2.6 |
| Rolagem rápida com CD | J04 | 00 §5.2; `docs/combate.md` |
| Sussurro e handout | J05 | 00 §1.2, §2.9–2.10 |
| Rolagem a partir da ficha | J06 | 00 §5.1–5.2 |
| Combate (iniciar das fichas, turno, condição, dano, encerrar) | J08, J09 | 00 §5.3 |
| NPC do catálogo compartilhado na mesa | J03 | 00 §5.4–5.5 |
| Notas, sessão e crônica | J10 | 00 §5.6 |
| Export/import | J11 | 00 §5.7 |
| Queda de rede, leitura offline, reconexão e instalação do PWA | J12, J13 | 00 §5.8; `docs/pwa.md` |
| **Extras** — dano/cura/descanso/edição de ficha | J07 | 00 §5.1; `docs/fichas.md` |
| **Extras** — consulta de regra | J14 | 00 §5.4 |
| **Extras** — reset de senha sem e-mail | J15 | 00 §2.17 |
| **Extras** — arquivar, remover membro, excluir | J16 | 00 §2.2 |

## Requisitos do card conferidos nestas jornadas

- **Estados vazio / carregando / erro / offline** aparecem em todas as jornadas (bloco "Estados desta jornada" + estados por passo).
- **Retorno imediato** em toda ação (cartão pendente → resposta do servidor; selo; toast/status com `role=status`).
- **Fim** explícito em toda jornada e **nenhum beco**: todo vazio tem uma ação, todo erro diz o que fazer, todo offline diz o que ainda funciona.
- **Celular 360×800:** alvos ≥ 44 px; ação principal ao alcance do polegar; nada depende de hover; teclado não cobre o campo (a barra de composição acompanha o viewport virtual) [D para a disposição; direção do dono].
- **Acessibilidade:** foco visível e ordem lógica; `role=status` para o que muda sozinho (rolagem, conexão, fila); `role=alert` para erro de ação; `aria-invalid` nos campos com `issues`; estado nunca só por cor [D a partir da direção do dono; os docs citam `role=status` na rolagem e no palco].
- **PT-BR de mesa** em todos os rótulos e mensagens (nenhum termo de API na cara do usuário).

## Não verificável (com motivo)

1. **Comportamento de cliente do original** (telas, filtros, animações, `web/`): leitura proibida — por isso nada aqui descreve nem compara com a interface anterior; o que é de cliente nos docs foi tratado como comportamento documentado, não como código lido.
2. **Crônica da sessão (AR-5) e "kit sessão zero":** o documento que os descreve está fora da lista permitida; a superfície "Crônica" de J10 é **[D]** sobre a base verificada (sessões, notas com `sessionId`, histórico paginado do feed).
3. **"Reusar lineup anterior"** (`docs/combate.md:69`): reconstrução no cliente a partir de eventos de combate; **não há rota nem regra de servidor** — não foi incluída em nenhuma jornada (cortada; ver 01 §6.2).
4. **Veredito por CA ("Acerto · CA N") e crítico/falha crítica:** lógica de cliente descrita em `docs/combate.md`; o servidor guarda só `dc` 0–100. As jornadas usam **só CD**; CA-alvo não foi proposto.
5. **Troca de senha autenticada:** comentário em `password-reset.route.js:59-61` cita fluxo autenticado, mas **nenhuma rota existe** entre as 70.
6. **`NOTICE.md`:** fora da lista permitida; créditos verificados pela rota `GET /api/catalog/license` e `README`.
7. **Filtro/ordenação do feed, auto-recuperação de scroll, `combatSubtitle`, `DiceSvg`:** citados em docs como cliente; o desenho de filtros e da apresentação da rolagem é do Card A3 (não decidido aqui).
8. **Reação do painel de combate ao evento `hp`** (reconsultar o combate): o evento `hp` é verificado [V]; a reconsulta é **[D]**.

## Itens que, se o dono quiser, exigem mudança de servidor (fora da Fase A)

| Lacuna | Onde aparece | Efeito no desenho |
|---|---|---|
| Aceitar convite com conta existente | J02 | hoje: `409 email_taken`; a prévia avisa e manda para o login |
| Rótulo da rolagem viajar para todos | J06 | hoje: os outros veem só a expressão |
| PV de combatente avulso | J09 | hoje: só vinculado tem PV |
| "Sair da campanha" pelo jogador | J16 | hoje: só o GM remove |
| Reset do GM | J15 | hoje: alvo precisa ser `player` |
| Crônica no servidor | J10 | hoje: cliente monta sobre sessões + notas |

---

### SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — inventário verificado (rotas, eventos, visibilidade, ficha, rolagem, combate, NPC, notas, export, PWA); fonte de todo `[V]` citado como `00 §x`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — personas, trabalhos, princípios, anti-metas e cortes que estas jornadas aplicam.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\fichas.md` — derivados da ficha, dano/cura/descanso (cliente), conflito de versão, `issues`.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\combate.md` — iniciativa, turnos, condições, rolagem 2D, CD opcional, veredito.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\catalogo-mesa.md` — catálogo SRD, biblioteca de NPCs e projeção por 18 campos, notas e sessões.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\pwa.md` — manifest, service worker, cache escopado, outbox (50), banners, instalação, atualização e limites do offline.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\exportacao.md` — formato `mestral-campaign` v2, export (GM), import (qualquer usuário), dedupe, limites e exclusões.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\invites.route.js` — aceite de convite (cria usuário; `409 email_taken`) — relido para a lacuna de J02.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\password-reset.route.js` e `server\src\password-reset.js` — reset por código do GM (alvo `player`, 5–1440 min, sessões revogadas).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\` e `server\src\` (demais regras) — ver `00 §2`–§5 para as evidências por rota.

