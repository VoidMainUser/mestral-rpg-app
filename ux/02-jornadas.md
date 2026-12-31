# 02 · Jornadas — o roteiro de uma noite de jogo (Card A2)

- **Missão:** Fase A (UX) da reconstrução UI-driven do Mestral RPG. Este documento desdobra as personas e os princípios de `01-pesquisa.md` em passos, cliques e estados para as 21 jornadas críticas (16 originais + J17–J21 do passe X).
- **Data:** 2026-12-29 · **Passe X (consistência global, 2026-12-30):** J01, J02, J15 e J16 reescritas e jornadas novas J17–J21 (Google/login e sessão expirada, convite por e-mail no lado do mestre, aceite com conta existente, excluir a própria conta, Sua conta) — alinhadas às decisões da Fase B (auth v2, convite por e-mail, exclusão de conta, landing/papéis por campanha, Sua conta e Membros).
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
| **Antes** | a porta é a **landing `/`** → **Criar conta** → `/campanhas` vazia → «Criar minha primeira campanha» (vira mestre dela) → convite por e-mail → ficha; NPC e regra à mão | J01 · J03 · J14 |
| **Chegada** | cada jogador abre o link do **e-mail** do convite, cria a conta (ou entra com a que já tem / Google) e abre a ficha | J02 · J18 · J19 |
| **Ao vivo** | rolagem rápida com CD; sussurro e handout; rolagem da ficha; PV, cura e descanso | J04 · J05 · J06 · J07 · J14 |
| **Combate** | começar das fichas; turno, condição, dano, encerrar | J08 · J09 |
| **Fim da noite** | sessão registrada; notas; crônica; o que ficou para a próxima | J10 |
| **Depois** | backup/restauração da campanha | J11 |
| **Se a rede cair** | leitura do que já carregou; fila; reconexão sem buraco | J12 |
| **Uma vez** | instalar o app e aceitar atualização | J13 |
| **Se a senha some** | «Esqueci minha senha» → link do e-mail → redefinir (não há código do mestre) | J15 |
| **Conta** | entrar com senha ou Google; Sua conta (e-mail em texto, definir/trocar senha, sair); excluir a própria conta | J17 · J20 · J21 |
| **Manutenção** | arquivar, remover membro, transferir mestre, sair, excluir a campanha | J16 |

## Índice das jornadas

| # | Jornada | Ator | Recorrência | Base |
|---|---|---|---|---|
| J01 | Primeiro uso — da landing à primeira mesa (cadastro → `/campanhas` vazia → criar a 1ª campanha) | Visitante → Mestre da campanha | 1ª vez | 00 §2.1–2.3, §7.3; H1/H2/H3 |
| J02 | Jogador entra pelo convite por e-mail e abre a ficha (conta nova) | Visitante → Jogador | 1ª vez | 00 §2.3, §2.5–2.6; G1/G2 |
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
| J15 | Recuperar a senha pelo link do e-mail («esqueci → link → redefinir») | Qualquer com conta | quando a senha some | U1 (AV-04/05/07) |
| J16 | Administrar a campanha — arquivar, remover membro, transferir mestre, sair, excluir | Mestre (e Jogador para sair) | manutenção | 00 §2.2; M1/M2 (AC-272…AC-290) |
| J17 | Entrar na mesa — e-mail e senha ou Google; sessão expirada | Qualquer com conta | todo dia | U1/U2 (AV-01); M1 (CM-05) |
| J18 | Convite por e-mail — convidar, status, reenviar, revogar | Mestre | por convite | G1/G2 (AC-179…AC-194) |
| J19 | Aceite de quem já tem conta (ou já é membro) | Conta existente | por convite | G1/G2 (AC-199…AC-201) |
| J20 | Excluir a própria conta | Qualquer com conta | raro | E1/E2 (AC-143…AC-178) |
| J21 | Sua conta — e-mail, como entra, definir/trocar senha, sair | Qualquer com conta | raro | M1/M2 (AC-253…AC-271) |

---

### J01 · Primeiro uso — da landing à primeira mesa (cadastro → `/campanhas` vazia → criar a 1ª campanha)

> **Reescrita no passe X (2026-12-30).** O «setup do primeiro mestre» (`/setup`, `/primeiro-acesso`) foi **aposentado** (H1/H2/H3; LA-30…LA-32): a primeira conta de uma instância vazia nasce no **cadastro comum** e **não é mestre de nada**; o papel `gm` nasce no `POST /api/campanhas`. O caminho antigo (J01 «Sua mesa começa aqui» → «Criar conta de mestre» → link de convite copiável) não existe mais.

| | |
|---|---|
| **Ator** | Visitante sem conta (vai virar mestre **de uma campanha** — não de um «papel») |
| **Objetivo** | Ter a mesa pronta para a noite: conta, campanha, convite por e-mail e primeira ficha jogável |
| **Pré-condição** | Sem sessão, com rede. Pode haver 0 contas ou mil — a entrada é a mesma: `/`. Em mãos: nome (2–80), e-mail, senha (10–200) |
| **Base verificada** | `ux\19-landing\` (H1), `ux\20-landing-ui\` (H2), `ux\13-auth-ux\` (U1) e `ux\03` §1.7/§7 — decisões da Fase B (2026-12-30) |

**Passos**

1. **Vê:** `/` deslogado — a **landing** (L-01): `h1` «Mestral RPG», 1 frase de apoio, **[Criar conta]** (primário, 48) e **[Entrar]** (secundário, 48) na dobra, 4 blocos «O que tem na mesa», fecho, rodapé legal (Licença e créditos · Privacidade · Termos) e, em texto, a linha do convite («Recebeu um convite? Abra o link que chegou no seu e-mail.»). **Sem** campo, **sem** prova ilustrativa (`<figure>`/`<img>` — LA-10) e **sem** redirecionar para login/setup.
   **Faz:** toca **Criar conta**.
   *Estados:* **carregando** — não há: a landing é estática (o boot com sessão guardada mostra o esqueleto de boot, LN-02); **erro** — `/api/auth/status` ou `/me` com `5xx`/offline sem sessão → a landing continua e entra a faixa `role=status` «Não consegui falar com o servidor agora. Tente de novo em instantes.» + **[Tentar de novo]** (boot > 10 s vira o mesmo estado — LA-15); **offline** — faixa «Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.»; os CTAs seguem clicáveis e levam ao «precisa de conexão» de cada tela.

2. **Faz:** preenche **Seu nome**, **E-mail** e **Senha** (regra à vista: «Pelo menos 10 caracteres. Pode ser uma frase.», com [Mostrar]) e toca **[Criar conta]** (AV-02). **Vê:** «Verifique seu e-mail» (AV-03) — link válido por **24 h**, [Reenviar link] (cooldown 30 s), [Trocar e-mail], [Já tenho conta — entrar]. A resposta é **uniforme** com ou sem conta (não denuncia e-mail existente). No mesmo cartão existe **[Continuar com o Google]** (entra pelo Google e cria a conta na hora — ver J17), depois do formulário.
   **Retorno:** o e-mail chega em ~1 min; o botão **[Abrir o link do e-mail]** (só no protótipo) simula o clique.
   *Estados:* **erro** — validação local nos 3 campos com foco no 1º inválido; `429` → «Muitas tentativas. Aguarde N s e tente de novo.»; `5xx`/rede → «Não consegui criar sua conta agora. Tente de novo em instantes.»; **offline** — «Criar conta precisa de conexão. Tente de novo quando o sinal voltar.»; **carregando** — «Criando conta…» (botão desabilitado).

3. **Faz:** abre o link do e-mail → `/confirmar-email?token=…` (AV-06). **Retorno:** «E-mail confirmado» + [Continuar] → sessão aberta → **`/campanhas` vazia (L-02)**. A conta nasceu **sem papel**: `GET /api/auth/me` não tem papel; nada na tela diz «mestre» ou «jogador» ainda.
   *Estados:* **erro** — link expirado/usado → «Não deu para confirmar este e-mail» + [Pedir outro link] / [Já tenho conta — entrar]; sem token → «Link incompleto»; **offline** — «Confirmar e-mail precisa de conexão.».

4. **Vê:** `/campanhas` **vazia** (L-02) — cartão «Nenhuma campanha ainda» + os **dois caminhos**: **[Criar minha primeira campanha]** (primário, 48) e **[Tenho um convite]** (secundário, 48, expande o painel **L-03** «Cole o link do convite»); em terceiro nível, Importar campanha; o cartão da conta (nome · e-mail · [Sua conta] · [Sair]).
   **Faz:** toca **Criar minha primeira campanha**.
   *Estados:* **vazio** — é o próprio L-02; **erro** — refetch da lista falhou: «Não consegui carregar suas campanhas» + [Tentar de novo], o resto do hub fica; **carregando** — esqueleto de 3 cartões `aria-busy`; **offline** — última lista guardada com selo `--cache`, criar/importar dizem «precisa de conexão».

5. **Faz:** digita só o **Nome da campanha** (1–120) e toca **Criar** → `POST /api/campanhas`. **Retorno:** `201` — a campanha nasce com você como **mestre (`gm`) dela** (o **único** ato que «faz alguém mestre»), e o app abre **`/c/:id/mesa`**. É a primeira vez que a palavra «Mestre» aparece na sua conta — no cabeçalho daquela campanha, não na conta.
   *Estados:* **erro** — nome vazio → «Dê um nome à campanha» inline + foco; `429`; `5xx` → «Não consegui criar a campanha agora. Nada foi criado…»; **carregando** — botão «Criando…» desabilitado (1 toque = 1 envio, `requestId` estável); **offline** — «Criar campanha precisa de conexão»; **vazio** — sem outro.

6. **Vê:** a Mesa nova com o cartão **«Próximo passo»** (camada A da ajuda): 1 «Convide seus jogadores» → **[Convidar jogadores]**; 2 «Crie a primeira ficha» → **[Criar personagem]**; 3 «Role o primeiro d20» → realça o **Rolar**.
   **Faz:** toca **[Convidar jogadores]** → `/c/:id/campanha/convites` (IV-01) com o campo **E-mail do jogador** focado. Digita o e-mail, vê «Mais opções» (Validade 1/3/7 dias, padrão 7) e toca **[Enviar convite]**.
   **Retorno:** `201` → estado **uniforme** «Convite enviado para {email}. A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até {data}.» (mesmo texto e altura com ou sem conta no e-mail) + **[Enviar outro convite]** + a linha **Pendente** no topo da lista. **Não existe link na tela do mestre** — só o e-mail (DI-01); o link canônico no e-mail é `https://mestral-rpg.com.br/convite/<token>`.
   *Estados:* **erro** — e-mail vazio/inválido → inline + foco; duplicado (mesmo e-mail pendente) → «Este e-mail já tem um convite pendente — ele está na lista abaixo.» + foco em [Reenviar]; provedor falhou → `201 {emailSent:false}` + `role=alert` «Convite criado, mas o e-mail não saiu» + [Reenviar]; `429` → «Muitos convites seguidos. Aguarde N s e tente de novo.»; `5xx` → «Não foi possível enviar o convite agora. Nenhum convite foi criado.»; **offline** — «Enviar convite precisa de conexão» (lista guardada com selo, ações `disabled`); **vazio** — «Nenhum convite ainda».

7. **Faz:** toca **Criar personagem** (cartão «Próximo passo», passo 2). **Vê:** o template de personagem (F6) — **Nome do personagem** (1–80), **Classe** (12, com dado de vida e «escolher N perícias»), **Espécie** (9; subespécie 24 quando existir), **Antecedente** (4) e **Perícias da classe** (exatamente N). Atributos, equipamento e magias vêm com padrão sensato e ficam editáveis depois [V 00 §7.3].
   *Estados:* **erro** — «Escolha exatamente N perícias» / «Escolha uma classe»; `503 catalog_unavailable` → «Não consegui carregar as classes agora — tentar de novo»; **offline** — o template precisa de conexão (o catálogo não é cacheado); **carregando** — esqueleto das listas.

8. **Faz:** **Salvar personagem** → `POST /api/campanhas/:id/characters {name}` → `PUT /api/characters/:id/sheet` → segundo `PUT` com `hp.current = derived.hp.max` (a ficha nasce com 8 PV) [V 00 §7.3]. **Retorno:** a ficha abre com o que o **servidor** derivou — «**Lira** · Guerreira 1 · PV 12/12 · CA 16 · Iniciativa +2» e o selo de origem.
   *Estados:* **erro** — `400 invalid_input` com `issues` em PT-BR → campo focado e `aria-invalid`; `409 conflict` → «recarregar ficha»; **carregando** — esqueleto da ficha.

9. **Fim do primeiro uso:** a ajuda aparece **no lugar** (não em modal): apontamento da aba («Rolar e conversar ficam aqui embaixo…») + cartão «Próximo passo» (passo 3 «Role o primeiro d20», que some ao rolar) + **?** permanente para reabrir. A mesa está pronta: campanha, convite por e-mail e ficha.

**Cliques/taps:** ≈ 11–14 (Criar conta · (link do e-mail) · Criar minha primeira campanha · Criar campanha · Convidar jogadores · Enviar convite · Criar personagem · Salvar + 5–8 escolhas do template).

**Retorno imediato:** landing → cadastro → `#/campanhas` vazia → 1ª campanha aberta na Mesa (você como **Mestre daquela** campanha); convite → «Convite enviado» uniforme + linha Pendente; ficha → derivados do servidor.

**Fim:** você tem uma conta **sem papel**, uma campanha em que é **mestre**, um convite pendente por e-mail e uma ficha jogável; o cartão «Próximo passo» some ao concluir os 3 passos.

**Becos a evitar:**
- dizer «conta de mestre» ou «você é mestre» antes de existir uma campanha (o papel nasce no `POST /api/campanhas` — §1.7 do `ux\03`);
- mandar o deslogado para `/entrar` ou `/setup` — o deslogado em `/` vê a **landing**; `/setup` e `/primeiro-acesso` só redirecionam (0 contas → `/criar-conta`; ≥ 1 → `/entrar`);
- esconder o convite do primeiro uso atrás de «Criar campanha»: na Mesa nova o passo 1 é **convite por e-mail**, não um link para copiar;
- mostrar «Gerar link»/«Copiar link»/token na tela do GM — o convite é **por e-mail** (IV-01; AC-179);
- prometer que o e-mail tem conta (a resposta é uniforme para e-mail novo, existente e já membro);
- indicar no e-mail do convite que «a pessoa precisa criar conta» (quem já tem conta entra pelo link, J19);
- tutorial em modal bloqueante: a ajuda é no lugar, dispensável e reabrível;
- template com a ficha inteira no caminho básico;
- gravar a ficha com PV 8 quando o máximo é maior;
- prometer subclasse no nível 1 (só a partir do nível 3 [V 00 §7.4]);
- 429 durante o template: o salvamento tem limite de escrita — mostrar espera e não repetir o POST sem `requestId`.

**Estados desta jornada:** **vazio** — `/campanhas` vazia (L-02) com os dois caminhos; **carregando** — esqueleto do hub, do formulário, das listas do template e da ficha; **erro** — validações inline, 409 do link, 429, 503 do catálogo, provedor de e-mail falhou; **offline** — criar conta, criar campanha, convitar e o template precisam de rede; o que já foi salvo continua legível.

---

### J02 · Jogador entra pelo convite **por e-mail** e abre a ficha (conta nova)

> **Reescrita no passe X (2026-12-30).** O convite deixou de ser «um link que o mestre gera e copia» (G1/G2/G3): o mestre digita o e-mail e o convite **chega por e-mail** com o link `https://mestral-rpg.com.br/convite/<token>`. O aceite é o **AV-09** (Google primeiro + 3 campos) e deixa de criar **sempre** conta nova: quem já tem conta entra pelo fluxo de J19.

| | |
|---|---|
| **Ator** | Visitante do convite (sem sessão) → Jogador |
| **Objetivo** | Conferir a mesa, criar a conta e estar olhando a própria ficha em menos de um minuto |
| **Pré-condição** | Convite **pendente** criado em J01.6 (não aceito, não revogado, não expirado — padrão 7 dias), com o e-mail enviado ao endereço convidado [G1/G3] |
| **Base verificada** | `ux\17-invite-email\` (G1), `ux\18-invite-email-ui\` (G2), `ux\13-auth-ux\` (U1 AV-09) — Fase B (2026-12-30) |

**Passos**

1. **Vê:** a página pública da prévia do convite (**IV-03**, `/convite/:token`, **0 campos**): `h1` «Você foi convidado para «Crônicas do Vale»», «Léo convidou você…», o cartão **Mesa · Seu papel (Jogador) · Para (`r•••@exemplo.com` — e-mail mascarado) · Validade (até dd/mm, hh:mm)**, **[Aceitar convite]** (primário, 48) e **[Já tenho conta — entrar]** → `/entrar?voltar=/convite/:token`. Nada da mesa aparece antes de entrar (AC-044).
   *Estados:* **carregando** — esqueleto do cartão («Conferindo o convite…»); **erro** — link expirado, revogado, usado ou inventado → **a mesma tela** «Este convite não vale mais» + «Peça a quem te convidou um novo convite pelo e-mail.» (sem nome de mesa, papel ou data) — o servidor não distingue o motivo; `/convite` sem token → «Link de convite incompleto»; `429`; `5xx` → «Não consegui abrir o convite agora» + [Tentar de novo]; **offline** — «O convite precisa de conexão para ser conferido.» + [Tentar de novo].

2. **Faz:** toca **Aceitar convite** → `/convite/:token/aceitar` (**IV-04 · AV-09**). **Vê:** **[Continuar com o Google]** como **1ª ação** (48, 1º alvo de Tab), o divisor «ou crie sua conta com e-mail e senha», **Seu nome** (maxlength 80), **E-mail** (prefill com o e-mail convidado), **Senha** (mín. 10, [Mostrar] com `aria-pressed`, dica «Pelo menos 10 caracteres. Pode ser uma frase.»), **[Aceitar convite e entrar]** (48), «Já tem conta? Entrar» → `/entrar?voltar=/convite/<token>` e «Voltar à prévia do convite».
   **Faz:** preenche e envia → `201` → o vínculo `player` nasce e a sessão abre; o app cai **direto na Mesa** (`/c/:id/mesa`), sem passar por `/campanhas`. O convite vira **Aceito** na lista do mestre (J18).
   **Vê:** «Você entrou na mesa de Crônicas do Vale» (aviso dispensável) e a Mesa com o feed recente e a presença de quem está online.
   *Estados:* **erro** — `409 email_taken` → alerta «Este e-mail já tem conta no Mestral» + «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» + **[Entrar]** → `/entrar?voltar=/convite/:token` (**o convite não é consumido** — depois do login, ver J19); `404 invite_invalid` (venceu no meio) → a mesma mensagem da prévia; validação local com foco no 1º campo inválido; `429` → «Muitas tentativas…»; `5xx` → «Não consegui aceitar agora. Nada foi criado…»; **offline** — «O aceite precisa de conexão. Nada foi criado.» + [Tentar de novo]; **carregando** — «Criando sua conta…» (campos e botão travados).

3. **Faz:** toca **Minha ficha** (ou o cartão «Você ainda não tem personagem»).
   - **Se o mestre já criou a ficha dele:** a ficha abre com os derivados do servidor.
   - **Se não:** vazio que ensina — «Você ainda não tem personagem nesta mesa» + **Criar personagem** (o template de J01.7–8) e, em segundo nível, «Preencher ficha em branco». Qualquer membro pode criar personagem [V 00 §2.5].
   **Vê:** PV/CA/iniciativa, perícias, ataques, condições. **Editar** aparece só para o dono (e para o mestre) [V 00 §5.1].
   *Estados:* **carregando** — esqueleto dos blocos; **erro** — `404 not_found` se o personagem sumiu → «Esta ficha não está mais aqui» + voltar; **offline** — ficha em cache (se já aberta com rede), com selo «em cache».

4. **Fim:** o jogador está na mesa, vê o feed e a própria ficha. A ajuda de primeiro uso aparece em três apontamentos («A Mesa», «Sua ficha», «Rolar»), dispensável e reabrível [D].

**Cliques/taps:** 3 + template (se não tiver ficha): Aceitar convite → (preencher) → Aceitar convite e entrar → Minha ficha.

**Retorno imediato:** prévia em 1 tela; aceite → direto na Mesa; ficha → derivados do servidor.

**Fim:** jogador dentro da campanha, com sessão e ficha acessível; convite marcado **Aceito** na lista do mestre.

**Becos a evitar:**
- desenhar «Copiar mensagem para o mestre» ou um código de convite — saiu (DI-01; IV-19);
- mostrar o e-mail completo do convidado na prévia (é mascarado: `r•••@exemplo.com`; AC-196);
- distinguir no 404 o motivo (expirado/revogado/usado) — a mensagem é uma só, com o mesmo texto e DOM (AC-203);
- consumir o convite no `409` ou no «Já tenho conta — entrar»: o convite segue **pendente** até o aceite de fato;
- substituir «Já tenho conta? Entrar» por um cadastro novo — quem já tem conta entra por J19;
- cair numa tela vazia depois do aceite: o aceite leva à **Mesa** (sem passar por `/campanhas`);
- tratar o papel como incerto: o convite é **sempre** `player` daquela campanha; a prévia diz isso;
- pedir o nome do personagem antes de aceitar o convite.

**Estados desta jornada:** **vazio** — feed «em silêncio», ficha «você ainda não tem personagem»; **carregando** — prévia, aceite, Mesa, ficha; **erro** — 404 único, 409 email_taken, 429, 5xx; **offline** — o convite não é cacheado; a Mesa e a ficha já carregadas ficam legíveis com selo.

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

2. **Leitura:** o que já abriu — a campanha e suas listas (`GET /api/campaigns` e `GET /api/campaigns/{id}/…`, **exceto** `invites`, `export` e as rotas de auth (`/api/auth/*`) — o antigo `password-reset` do mestre foi aposentado) — é servido do cache e marcado **"dados em cache"** com a hora em que foi baixado [V cache escopado, `x-mestral-cached: 1`]. **Nunca** dados de outro usuário/campanha. **Não** são cacheados: catálogo, biblioteca de NPCs (rota fora da campanha), convites, export, login [V `docs/pwa.md` §2]. Esses dizem "precisa de conexão".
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

### J15 · Recuperar a senha pelo link do e-mail («esqueci → link → redefinir»)

> **Reescrita no passe X (2026-12-30).** O «código de redefinição do mestre» foi **aposentado** (FIX0/REV-03; AC-054 substituído por AC-134…AC-136): não existe código, nem validade de código, nem `password-reset` pelo mestre. A senha se recupera **só** pelo link enviado ao e-mail da conta (Resend). Em `Campanha → Membros` não há mais «Gerar código».

| | |
|---|---|
| **Ator** | Qualquer pessoa com conta (mestre ou jogador) que esqueceu a senha |
| **Objetivo** | Entrar de novo na conta sem depender de outra pessoa |
| **Pré-condição** | Acesso à caixa de entrada do **e-mail da conta** (e-mail é o identificador; quem entrou só pelo Google não tem senha — ver J21). Com rede |
| **Base verificada** | `ux\13-auth-ux\` (U1: AV-04, AV-05, AV-07), `ux\03` §3.7 (rotas), `ux\14-auth-ui\` (U2) |

**Passos**

1. **Vê:** na tela **Entrar** (`/entrar`, AV-01), o link **[Esqueci minha senha]** abaixo do campo de senha. **Faz:** toca → `/esqueci-senha`.
   *Estados:* — (é só navegação).

2. **Vê:** **Esqueci minha senha** (AV-04): um campo **E-mail**, um botão **[Enviar link]** (48) e o link «Voltar a entrar». **Faz:** digita o e-mail e envia → `POST /api/auth/forgot`.
   **Retorno:** `202` **sempre o mesmo** (exista ou não a conta) → `/esqueci-senha/enviado` (AV-05): «Verifique seu e-mail», «Se o endereço estiver cadastrado, o link chega em instantes.», validade **30 min**, [Reenviar link] (cooldown 30 s), [Usei outro e-mail], [Voltar a entrar].
   *Estados:* **erro** — campo vazio/formato inválido → inline + foco; `429` → «Muitas tentativas. Aguarde N s e tente de novo.»; `5xx`/rede → «Não consegui enviar o link agora. Tente de novo em instantes.»; **offline** — «Enviar o link precisa de conexão.»; **carregando** — «Enviando…».

3. **Faz:** abre o link do e-mail → `/redefinir-senha?token=…` (AV-07). **Vê:** **Nova senha** (mín. 10, [Mostrar], dica «Pelo menos 10 caracteres. Pode ser uma frase.») + **[Salvar nova senha]** (48). **Faz:** define e envia → `POST /api/auth/reset` → `200`.
   **Retorno:** «Senha alterada. Suas outras sessões foram encerradas.» → **`/entrar?motivo=senha`** («Senha alterada. Entre com a nova senha.») → login → `/campanhas` (ou 1 ativa → Mesa). **Todas** as sessões antigas são revogadas [U1]. O link vale **uma vez só**; o token é hash no banco.
   *Estados:* **erro** — `404 reset_invalid` (expirado, usado ou desconhecido) → «Este link não vale mais» + [Pedir outro link] → `/esqueci-senha`; sem token → «Link incompleto»; `429` (10/min por IP) → espere; validação local da senha (10–200) inline + foco; **carregando** — esqueleto do cartão «Conferindo o link…» → «Salvando…»; **offline** — «Redefinir senha precisa de conexão.» + [Tentar de novo].

4. **Fim:** a conta tem senha nova; o link não vale mais; nenhuma sessão antiga continua viva.

**Cliques/taps:** 3 (Esqueci minha senha · Enviar link · Salvar nova senha) + o link no e-mail.

**Retorno imediato:** 202 uniforme em 1 tela; senha trocada e login aberto; sessões antigas encerradas.

**Fim:** o acesso foi restaurado sem ninguém gerar código por você.

**Becos a evitar:**
- dizer se o e-mail tem conta (a resposta é sempre a mesma; o texto é o mesmo com ou sem conta);
- voltar o «código do mestre» em qualquer tela — não existe código (AC-134…AC-136); `Campanha → Membros` não tem «Gerar código»;
- prometer validade de 30 dias ou reutilização do link: vale **30 min** e **uma vez**;
- deixar as sessões antigas vivas depois do reset;
- mandar para `/campanhas` sem pedir login: o destino depois do reset é `/entrar?motivo=senha`;
- mostrar «link inválido» como erro 404 cru — a frase é «Este link não vale mais» com saída para pedir outro.

**Estados desta jornada:** **vazio** — n/a; **carregando** — conferindo o link, enviando; **erro** — campo inválido, `429`, `5xx`, link expirado/usado/incompleto; **offline** — enviar o link e redefinir exigem rede.

---

### J16 · Administrar a campanha — renomear, arquivar, remover membro, transferir mestre, sair, excluir

> **Atualizada no passe X (2026-12-30).** A tela `Campanha → Membros` (`/c/:id/campanha`) deixou de ser «só do mestre» e de negar «Sair da campanha» (M1/M2 → M3; ver J18/J19): o **⚙ Campanha** é visível a **todos** (`aria-label="Campanha"`), **Membros** é para todos, o **mestre remove** (confirmação inline) e **transfere o papel de mestre**, o **jogador sai da campanha** e o **mestre único** é avisado. O texto antigo «o personagem **dele** fica na campanha» e as lacunas «não existe sair da campanha / transferir GM» saíram.

| | |
|---|---|
| **Ator** | Mestre (renomear, arquivar, remover, transferir, excluir) · Jogador (sair) |
| **Objetivo** | Renomear, arquivar/reabrir, remover um membro, transferir o papel de mestre, sair e excluir a campanha com segurança |
| **Pré-condição** | Membro da campanha; as ações de mestre exigem `gm` naquela campanha [V 00 §2.2] |
| **Base verificada** | 00 §1.1, §2.2; `ux\21-conta-membros\` (M1) → `ux\22-conta-membros-ui\` (M2) → M3; AC-272…AC-290 |

**Passos**

1. **Vê:** **⚙ Campanha** no cabeçalho (todos) → `/c/:id/campanha` (**CM-03** mestre · **CM-04** jogador): `h1` «Membros», kicker «Campanha · Membros», meta «N membros · 1 mestre · M jogadores» e a lista `ul.ms-membros` (avatar, nome + «(você)», meta «Mestre/Jogador · desde dd/mm/aaaa», selo «Mestre», «Personagem: {X}» quando há). **Mestre:** sub-abas **Membros · Convites · Ajustes** e, por jogador, **[Transferir mestre]** e **[Remover]**; **[Ir para Convites]** no topo. **Jogador:** a mesma lista **sem botões** e sem sub-abas; bloco final **«Sair da campanha»**.
2. **Renomear:** em **Ajustes** (`/c/:id/campanha/ajustes`, só mestre) edita **Nome** e salva → `PATCH /api/campanhas/:id {name}` → nome novo no topo e na lista. *Estados:* **erro** — 400 nome vazio; 403 (não é GM); **offline** — precisa de rede.
3. **Arquivar:** `PATCH {status:'archived'}` → a campanha continua na lista de campanhas, com o selo **«Arquivada»** em palavra (DM-07: mesma regra da ativa, o selo diz o estado; reabrir = `status:'active'`). *Estados:* **erro** — 400/403.
4. **Remover membro (mestre):** **[Remover]** → confirmação **inline** na própria linha (`role="group"`, `aria-labelledby`, «Remover {nome} da mesa?») com as consequências por 0/1/2/3+ personagens (**«O personagem fica na mesa.»** — nunca «dele»; 3+ usa «… e mais {k}»), «As mensagens e rolagens … ficam no feed.» e «Para voltar, só com um convite novo.»; **[Cancelar]** com foco inicial → **[Remover da mesa]**; `Esc` devolve o foco ao gatilho; sem modal/diálogo (ED-26) → `DELETE /api/campanhas/:id/members/:userId` → `role=status` «{nome} não está mais na mesa. O personagem fica na mesa.» O mestre **não** vê «Remover» para si e o **último mestre** nunca pode ser removido (botão ausente) [V + M1].
5. **Transferir mestre (mestre):** **[Transferir mestre]** → painel inline com as consequências e a checkbox **«Sair da mesa depois de transferir»** (ajuda «Seus personagens e as suas mensagens ficam na mesa.», ligada por `aria-describedby`), **[Cancelar]** → **[Transferir mestre]** → `POST /api/campanhas/:id/transfer-gm`. Sem marcar a checkbox você vira **jogador** e continua na mesa (`role=status` «Agora {nome} é o mestre desta mesa. Você passou a jogador.»); com a checkbox marcada, vai a `/campanhas` com «Você transferiu a mesa para {nome} e saiu.» Se o mestre tentar **sair** sem transferir: `409` → «Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.» e a tela vira CM-03.
6. **Sair da campanha (jogador):** bloco final **«Sair da campanha»** com a consequência (os personagens e as mensagens ficam; volta só com convite novo — mesma conta recupera os personagens) + **[Sair da campanha]** (48, último controle) → confirmação inline **[Cancelar]** primeiro → `POST /api/campanhas/:id/leave` → `204` → `/campanhas` com «Você saiu de «{mesa}»».
7. **Mestre único:** o bloco «Sair da mesa» mostra «Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de mestre — precisa de outra pessoa na mesa — ou exclua a campanha.» + **[Abrir Ajustes]** (sem [Sair] e sem «Excluir campanha» em Membros).
8. **Excluir campanha (mestre):** em **Ajustes**, confirmação forte — **«Excluir [nome] apaga a campanha inteira (personagens, notas, combates, eventos, retratos). Não tem volta.»** → `DELETE /api/campanhas/:id` → 204 → volta para a lista [V cascata total + arquivos de retrato apagados após o commit].
9. **Fim:** a campanha está no estado pedido; quem devia perder acesso perdeu; o personagem de quem saiu ou foi removido ficou na mesa; nada foi apagado por engano.

**Cliques/taps:** 2–3 por ação (⚙ → ação → confirmar).

**Retorno imediato:** o nome muda na hora; o selo «Arquivada» aparece; o membro sai da lista com aviso `role=status`; a campanha some da lista após excluir.

**Fim:** a mesa está administrada como o mestre pediu — e o jogador tem uma saída de verdade.

**Becos a evitar:**
- repetir «o jogador não tem ⚙» ou «não existe Sair da campanha»: **⚙ é de todos** e **Membros** é de todos (CM-04); só **Convites** e **Ajustes** são do mestre;
- texto de remoção com posse/gênero («o personagem dele»): a frase é «O personagem fica na mesa.» (MC-21/22/32);
- perguntar «tem certeza?» em modal/diálogo: a confirmação é **inline** na linha (ED-26);
- esconder do mestre único que ele não pode sair sem transferir;
- achar que remover membro apaga o personagem (não apaga — a ficha fica na mesa);
- achar que arquivar some da lista (continua, com selo);
- mostrar «Excluir campanha» em Membros: «Excluir campanha» mora em **Ajustes**; a exclusão da **conta** mora em `/conta` (J20);
- mostrar «Excluir campanha» para jogador (o servidor responde 403 e a UI não desenha).

**Estados desta jornada:** **vazio** — mestre com 0 jogadores (cartão «Convide seus jogadores para a mesa» + [Ir para Convites]); **carregando** — «Carregando os membros», esqueleto de 5 linhas; **erro** — 400/403/404/409/429/5xx dentro da confirmação (`role=alert`); **offline** — remover/transferir/sair precisam de conexão.

---

### J17 · Entrar na mesa — e-mail e senha ou Google (AV-01) e sessão expirada (CM-05)

| | |
|---|---|
| **Ator** | Quem já tem conta (mestre ou jogador, indistinto — conta sem papel) |
| **Objetivo** | Abrir a sessão em ≤ 2 gestos, com senha ou com o Google, e voltar para onde estava |
| **Pré-condição** | Conta existente (J01/J02). Sem sessão. Com rede |
| **Base verificada** | `ux\13-auth-ux\` (U1, AV-01), `ux\14-auth-ui\` (U2), `ux\21-conta-membros\` (M1, CM-05) — Fase B |

**Passos**

1. **Vê:** `/entrar` (AV-01): kicker, `h1` «Entrar na mesa», **[Continuar com o Google]** como **1ª ação** (48, 1º alvo de Tab), o divisor «ou entre com e-mail e senha», **E-mail** (`type=email`, `autocomplete=email`), **Senha** (`autocomplete=current-password`, [Mostrar]/[Ocultar] com `aria-pressed`), **[Entrar]** (48), **[Esqueci minha senha]** (→ J15), **[Criar conta]** (→ J01) e [Voltar ao convite] só quando há `?voltar=`.
   **Faz (senha):** preenche e envia → `POST /api/auth/login` → sessão (cookie `mestral_sid`) → destino: `voltar` interno (sanitizado) ou a regra do logado em `/` (1 campanha ativa → `/c/:id/mesa`; 0 ou ≥ 2 ativas → `/campanhas`).
   **Faz (Google):** toca **[Continuar com o Google]** → `accounts.google.com` → `/api/auth/google/callback` → mesma regra de destino. O Google entra na **mesma conta** de e-mail verificado igual (ADR-0018); não cria conta duplicada.
   *Estados:* **erro** — `401` → alerta «Não foi possível entrar» + «E-mail ou senha não conferem. Confira e tente de novo.» (sem dizer se o e-mail existe); `403` → aviso «Falta confirmar seu e-mail» + [Reenviar link de ativação]; `429` → «Muitas tentativas. Aguarde N s e tente de novo.»; `?erro=google_*` → os 5 textos do U1; **carregando** — «Entrando…» (campos + Google desabilitados) ou «Abrindo o Google…»; **offline** — «Entrar precisa de conexão. Tente de novo quando o sinal voltar.» + [Tentar de novo]; Google: «Continuar com o Google precisa de conexão.» sem navegar; **vazio** — validação local inline (e-mail vazio/formato; senha vazia) com foco no 1º inválido.
2. **Já logado em `/entrar`:** vai para o `voltar` sanitizado (≤ 512, caminho interno; externo/`//` descartado) ou `/campanhas` — nunca um laço (AC-300).
3. **Sessão expirada (CM-05):** com sessão vencida, qualquer rota autenticada (GET, escrita ou WS `4401`) → `replace` para `/entrar?motivo=sessao&voltar=<rota>[&perdidos=N]`. **Vê:** um único aviso `role=status` abaixo do `h1` — «Sua sessão expirou.» + «Entre de novo para continuar.» (+ «Depois de entrar, você volta para onde estava.» se `voltar` foi aceito; + «Você tinha N itens ainda não enviados — eles não foram entregues.» se `perdidos=N≥1`, singular em 1). `motivo`/`perdidos` somem da URL ao anunciar (`replaceState`) — F5 não repete; `voltar` fica até o login. **Não** é `alert`, não é toast, não recebe foco (o foco é o `h1`); offline, `5xx`, 403, 404, 429 e `401 invalid_credentials` **não** disparam.
4. **Outros `?motivo=`:** `senha` (depois do reset — J15), `saiu` (depois de sair — J21), `confirmado` (e-mail confirmado). `motivo=configurada` **não existe mais** (o setup foi aposentado).
5. **Fim:** sessão aberta na rota certa; a sessão expirada devolve o usuário ao ponto de origem com um aviso único.

**Cliques/taps:** 2 (e-mail/senha → Entrar) ou 2 (Google → conta Google).

**Retorno imediato:** «Entrando…» no botão; sessão aberta e navegação para a Mesa/campanhas; erro inline em ≤ 1 resposta.

**Fim:** o usuário está dentro, na rota que pediu.

**Becos a evitar:**
- abrir a página com o formulário antes do Google: **Google é o 1º alvo** em AV-01 e AV-09;
- usar popup ou script de terceiros no Google (GIS/redirect de topo — ADR-0016);
- aceitar `voltar` externo, `//outro.host` ou rota de auth (open redirect);
- dizer «e-mail não cadastrado» (enumeração);
- tratar `motivo=sessao` como `alert`/toast ou deixá-lo na URL (o F5 repetiria o aviso);
- disparar o aviso de sessão em erro de rede/5xx.

**Estados desta jornada:** **vazio** — campo vazio → inline; **carregando** — esqueletos e «Entrando…»/«Abrindo o Google…»; **erro** — 401/403/429/`google_*`; **offline** — «Entrar precisa de conexão» (senha e Google).

---

### J18 · Convite por e-mail — o mestre convida, acompanha o status, reenvia e revoga

| | |
|---|---|
| **Ator** | Mestre da campanha |
| **Objetivo** | Convidar por e-mail, ver quem já aceitou, reenviar o que não chegou e revogar o que não vale mais — sem link na tela |
| **Pré-condição** | `gm` na campanha; `Resend`/`MAIL_FROM` configurados no servidor (U4). Com rede |
| **Base verificada** | `ux\17-invite-email\` (G1), `ux\18-invite-email-ui\` (G2), `ux\03` §3.6 — AC-179…AC-194, AC-206…AC-212 |

**Passos**

1. **Vê:** `/c/:id/campanha/convites` (**IV-01**, **IV-02**): `h1` «Convites», meta «Os convidados recebem um e-mail com o link para entrar na mesa como Jogador.», o cartão **Convidar por e-mail** — **E-mail do jogador** (`type=email`, `inputmode=email`, `autocomplete=off`, `maxlength=254`, ajuda «É para este endereço que o convite vai.»), **Nome ou apelido (opcional)** (maxlength 40), `▸ Mais opções` com **Validade do convite** (1 / 3 / 7 dias, padrão **7**) — e uma só ação primária **[Enviar convite]** (48), sob a nota «O convite vai só para o e-mail acima — não aparece nenhum link aqui para copiar.».
   **Faz:** digita e envia. **Vê:** o estado **uniforme** (mesmo texto e altura para e-mail novo, com conta e já membro): `role=status` «Convite enviado para {email}. A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até {data}.» + **[Enviar outro convite]** (devolve o foco ao campo E-mail); campos limpos; a linha **Pendente** entra no topo da lista.
   *Estados:* **erro** — e-mail vazio/formato → inline + foco; apelido 41 → inline; duplicado (mesmo e-mail já pendente): `role=status` «Este e-mail já tem um convite pendente — ele está na lista abaixo.» + foco em [Reenviar]; provedor falhou → `201 {emailSent:false}` + `role=alert` «Convite criado, mas o e-mail não saiu» + «O convite está na lista. Toque em «Reenviar» para tentar de novo.» (a linha ganha `Pendente · e-mail não saiu` e [Reenviar] sem cooldown); `429` → «Muitos convites seguidos. Aguarde N s e tente de novo.»; `5xx` → «Não foi possível enviar o convite agora. Nenhum convite foi criado.»; **offline** — «Enviar convite precisa de conexão» (sem fila, sem convite pela metade); **carregando** — «Enviando…» (`aria-busy`).
2. **Lista «Convites desta mesa»:** e-mail em destaque (`overflow-wrap:anywhere`), apelido quando há, **selo em palavra** + meta `dd/mm, hh:mm`; mais recente primeiro; o histórico nunca some. Status e ações: **Pendente** → [Reenviar] (≥ 44) e [Revogar] (contorno destrutivo ≥ 44); **Pendente · e-mail não saiu** → [Reenviar] sem cooldown; **Aceito** → sem ação; **Revogado** e **Expirado** → só **[Convidar de novo]** (pré-preenche e foca o campo E-mail; o antigo fica no histórico); **convite por link (anterior)** (linha legada) → só [Revogar]. Nomes acessíveis completos («Reenviar convite para {email}», «Revogar convite para {email}», «Convidar de novo {email}»); [Atualizar] + refetch ao voltar o foco/visibilidade (sem polling).
3. **Reenviar:** cooldown de **60 s** («Reenviar em m:ss», `disabled`, contagem sem `aria-live` por segundo; F5 mantém pelo `resendAvailableAt`; ao zerar, `role=status` «Pode reenviar para {email} de novo.»). `429` → «Muitos reenvios seguidos. Aguarde N s e tente de novo.» A validade do convite **não** muda.
4. **Revogar:** **confirmação inline** na própria linha (`role=group` «Confirmar revogação»): «Revogar este convite? O link enviado por e-mail deixa de funcionar.» + **[Revogar convite]** (destrutivo, 48) + **[Cancelar]** (44) com **foco inicial em [Cancelar]**; `Esc` cancela e devolve o foco ao [Revogar]; **sem modal/diálogo** (ED-26) → confirmar → a linha vira **Revogado** no histórico e o foco vai ao e-mail da linha (`h3 tabindex=-1`).
   *Estados:* **vazio** — «Nenhum convite ainda» + «Convide um jogador pelo e-mail no formulário acima. O convite vale 7 dias e ele entra como Jogador.» (o formulário continua no topo); **carregando** — esqueleto de 4 linhas + «Carregando os convites» (`aria-busy`); **erro de refetch** — não apaga a lista atual; **offline** — última lista guardada com selo `--cache` e ações `disabled`.
5. **Fim:** o convite existe no servidor (`email`, `token_hash` ≥ 32 B, `expires_at`, `status`), o e-mail foi entregue (ou marcado «não saiu»), o aceite vira **Aceito** e o revogado não vale mais.

**Cliques/taps:** 3 (⚙ → aba Convites → Enviar convite); revogar = 2 (+ confirmar); reenviar = 1.

**Retorno imediato:** «Enviando…» → bloco uniforme + linha Pendente; linha muda de selo na hora; cooldown visível no botão.

**Fim:** o mestre sabe, pela lista, quem foi convidado, quem aceitou e quem precisa de um novo envio.

**Becos a evitar:**
- mostrar «Gerar link», «Copiar link», token ou `invite-link` na tela do GM (AC-179) — o único caminho é o e-mail;
- revelar se o e-mail tem conta (o bloco é uniforme — MED-UNIFORME);
- pedir confirmação em modal para revogar (é inline);
- reenviar sem cooldown ou dentro dele;
- apagar a linha revogada do histórico;
- dizer que o convite venceu o botão «Convidar de novo» com o e-mail pré-preenchido;
- enfileirar convite offline (não é enfileirável).

**Estados desta jornada:** **vazio** — «Nenhum convite ainda»; **carregando** — esqueleto, «Enviando…», «Atualizando…»; **erro** — validação, duplicado, provedor falhou, 429, 5xx; **offline** — lista guardada com selo, ações `disabled`.

---

### J19 · Aceite de quem já tem conta (ou já é membro) — Google ou senha

| | |
|---|---|
| **Ator** | Quem já tem conta (ou já está na mesa) e abre um link de convite por e-mail |
| **Objetivo** | Entrar na mesa pelo convite usando a conta que já tem — sem criar outra — ou entender que já está nela |
| **Pré-condição** | Convite pendente (J18) e sessão ativa (ou o caminho `/entrar?voltar=`) |
| **Base verificada** | `ux\17-invite-email\` (G1, DI-03), `ux\18-invite-email-ui\` (G2, IV-05) — AC-199…AC-201, AC-137 |

**Passos**

1. **Vê** (com sessão, `/convite/:token`): a prévia (mesa, papel **Jogador**, «Para» mascarado, validade, quem convidou) e **uma** das três variantes:
   - **(a) mesmo e-mail da sessão:** aviso «Você está conectado como {nome} ({e-mail})» + **[Entrar nesta mesa]** (primário, 1 toque) → `POST /api/campanhas/:id/join` → `/c/:id/mesa`;
   - **(b) outro e-mail:** aviso «Este convite foi enviado para r•••@exemplo.com. Você está conectado como l•••@exemplo.com.» + **[Entrar nesta mesa]** (secundário, continua disponível) + **[Sair e usar outra conta]** (sai e volta à prévia **deslogada** do mesmo token, sem consumir);
   - **(c) já é membro:** «Você já está nesta mesa» + **[Ir para a mesa]** (não consome o convite).
2. **Sem sessão, veio do `409` de J02:** «Este e-mail já tem conta no Mestral» → **[Entrar]** → `/entrar?voltar=/convite/:token` → login (senha ou Google) → volta à prévia **com sessão** → cai em (a), (b) ou (c) → **[Entrar nesta mesa]** → Mesa. **O convite não foi consumido no `409`.**
3. **Sessão vencida no meio do aceite:** `401` → `/entrar?motivo=sessao&voltar=…` (CM-05) → depois do login, volta à prévia do convite e ao [Entrar nesta mesa].
4. **Fim:** a conta existente virou membro `player` da campanha; o convite vira **Aceito** (J18); nenhuma conta nova foi criada.

**Cliques/taps:** 1 ([Entrar nesta mesa]) ou 2–3 (Entrar → login → [Entrar nesta mesa]).

**Retorno imediato:** «Entrando na mesa…» e a Mesa; no (b), «Sair e usar outra conta» desloga na hora e mostra a prévia deslogada.

**Fim:** a mesma conta pode ser mestre numa campanha e jogadora noutra (§1.7 do `ux\03`).

**Becos a evitar:**
- tratar o convite como «só cria conta nova» (o `409` mantém o convite e manda para o login);
- oferecer «Entrar nesta mesa» com o e-mail errado sem avisar — a variante (b) diz para onde o convite foi e oferece trocar de conta;
- consumir o convite no (c) (já membro) ou no simples fato de abrir o link;
- esconder a saída [Sair e usar outra conta] no (b).

**Estados desta jornada:** **carregando** — «Entrando na mesa…»; **erro** — 404 único (convite não vale mais), 409 de papel/membro, 429, 5xx, sessão expirada (CM-05); **offline** — «O aceite precisa de conexão.».

---

### J20 · Excluir a própria conta (da conta à página final)

| | |
|---|---|
| **Ator** | Qualquer pessoa com conta (mestre ou jogador, conta por senha ou só-Google) |
| **Objetivo** | Apagar a própria conta com consciência das consequências — em página, sem diálogo, com cópia antes de ir |
| **Pré-condição** | Sessão ativa e senha atual (ou, conta só-Google, o e-mail da conta digitado). Com rede. Onde vive: **`/conta` → [Excluir minha conta] → `/conta/excluir` → `/conta/excluida`** (E1/SC-01…03; 2 toques do hub, 3 de dentro de uma mesa) |
| **Base verificada** | `ux\15-auth-account-delete\` (E1), `ux\16-auth-account-delete-ui\` (E2), `ux\21-conta-membros\` (M1 — `/conta` é a casa) — AC-143…AC-178 |

**Passos**

1. **Vê:** `/campanhas` → **[Sua conta]** (antes de [Sair]) ou **? Ajuda → Sua conta** → **[Sua conta]** → `/conta` (**CM-01**, fora do shell, sem abas): identidade, «Seu e-mail» em **texto** (nunca campo), «Como você entra», «Senha», «Sair» e, **por último**, o bloco de perigo **[Excluir minha conta]** (destrutivo 48, nunca primário, nunca o 1º foco).
2. **Faz:** toca **[Excluir minha conta]** → `/conta/excluir` (**SC-02**). **Vê** o aviso em **página** (nunca diálogo/modal — ED-26), em 5 blocos: (1) **o que é apagado** (conta, personagens, o que você escreveu nas mesas); (2) **suas mesas** — por campanha em que você é mestre, um `select` de **quem passa a ser o mestre**; se for o único membro, a mesa inteira é apagada e o bloco diz isso; onde você é jogador, o **personagem fica na mesa** e o aviso é honesto; (3) **o que não é apagado** (o que é de outras pessoas); (4) **exportar a cópia** (opcional, por mesa); (5) **confirmar** — senha atual (conta só-Google: digitar o e-mail da conta) + digitar **EXCLUIR**, com a linha **«Falta: …»** e o botão **[Excluir minha conta]** travado até não faltar nada.
   **Faz:** preenche e confirma → `POST/DELETE /api/auth/account` → **`200`**: a exclusão é **imediata** (sem carência, sem «recuperar conta», sem login fantasma), todas as sessões são revogadas e a conta sai do ar.
   *Estados:* **erro** — senha atual incorreta (ou e-mail que não confere) → inline + foco, nada apagado; `409` → alerta «A mesa mudou» + [Conferir de novo] (re-seleciona o novo mestre); `429` → «Muitas tentativas. Aguarde N s e tente de novo.» e botão desabilitado; `5xx`/offline → «Não foi possível excluir» · «Nada foi apagado» + [Tentar de novo]; **carregando** — «Excluindo…», campos travados, `aria-busy` no formulário.
3. **Vê:** `/conta/excluida` (**SC-03**, **pública**, sobrevive a F5): `h1` «Sua conta foi excluída», o selo ​✓, o eco do e-mail (só em memória — some no F5), o corpo «Não guardamos cópia para recuperar depois.», **[Entrar]** (48), «Quero criar outra conta» e [Licença e créditos]. Nada sugere desfazer. O `h1` recebe o foco.
4. **Fim:** a conta não existe mais; ninguém perdeu dados por acidente (mesas de terceiros foram preservadas); o e-mail de aviso saiu pelo Resend.

**Cliques/taps:** 4–6 (Sua conta · Excluir minha conta · (exportar) · senha · EXCLUIR · exibir · Excluir minha conta).

**Retorno imediato:** folha de confirmação em página; botão travado até completar; depois do `200`, a tela final.

**Fim:** a conta foi apagada e o usuário sabe o que ficou e o que não ficou.

**Becos a evitar:**
- usar diálogo/modal ou `window.confirm` (`ED-26` proíbe no fluxo da conta);
- excluir conta **como** se fosse «Excluir campanha»: são coisas diferentes (campanha em Ajustes; conta em `/conta`);
- prometer «carência de 30 dias» ou «cancelar exclusão» — a exclusão é imediata;
- apagar dados de terceiros na cascata (mesas e personagens de outras pessoas);
- deixar o botão habilitado sem a senha/e-mail e sem o EXCLUIR;
- deixar a tela final com sessão aberta ou sugerindo desfazer.

**Estados desta jornada:** **vazio** — sem mesas (a página diz que você é a única conta, se for); **carregando** — «Excluindo…»; **erro** — senha errada, 409, 429, 5xx, offline (nada apagado); **offline** — «Excluir minha conta precisa de conexão».

---

### J21 · Sua conta — e-mail, como você entra, definir/trocar senha e sair (CM-01/CM-02)

| | |
|---|---|
| **Ator** | Qualquer pessoa com sessão (mestre ou jogador) |
| **Objetivo** | Ver com o que entra, criar senha se entrou só pelo Google, trocar a senha e sair — sem tocar em dados da mesa |
| **Pré-condição** | Sessão ativa. Com rede para salvar/sair sem fila |
| **Base verificada** | `ux\21-conta-membros\` (M1), `ux\22-conta-membros-ui\` (M2) — MC-01…MC-19, AC-253…AC-271 |

**Passos**

1. **Vê:** `/conta` (**CM-01**, fora do shell, sem barra de abas; `document.title` «Sua conta · Mestral RPG»): kicker + `h1` «Sua conta», avatar + nome; **«Seu e-mail»** como texto (`<p data-readonly="true">`) + «Ainda não dá para trocar o e-mail aqui.»; coluna «Como você entra» (e-mail e senha · Google · ambos); bloco **«Senha»** — **[Trocar senha]** → `/trocar-senha` (AV-10); conta só-Google: **[Definir senha]** → `/conta/definir-senha` (**CM-02**, condicional a DM-03); bloco **«Sair»**; **[← Minhas campanhas]**; e por último o bloco de perigo (J20). Duas entradas: `/campanhas` → [Sua conta] e **? Ajuda → Sua conta** → [Sua conta] (2 toques do `?`, 3 de dentro de uma mesa).
2. **Definir senha (CM-02, só-Google):** `/conta/definir-senha` — 1 campo **Nova senha** (`type=password`, `autocomplete=new-password`, `minlength=10`, `maxlength=200`, [Mostrar], «Pelo menos 10 caracteres. Pode ser uma frase.») + **[Salvar senha]** (48) → `POST /api/auth/set-password` → `/conta` com `role=status` «Senha criada. Agora você também entra com e-mail e senha.». Gabarito: conta que já tem senha (ou `409`) → «Esta conta já tem senha. Para trocar, use «Trocar senha».» + [Ir para Trocar senha] sem campos. *Estados:* validação inline + foco; `429`; `5xx`; offline — «Salvar senha precisa de conexão.».
3. **Trocar senha (AV-10):** `/trocar-senha` — Senha atual + Nova senha ([Mostrar], ≥ 10) → sucesso: todas as outras sessões caem e a atual continua. Conta só-Google não tem campos e é mandada para «Esqueci minha senha» (J15).
4. **Sair:** [Sair] em `/conta` (e no cartão da conta de `/campanhas`): sem fila, sai direto → `/entrar?motivo=saiu` («Você saiu. Até a próxima noite de jogo.»); **com itens na fila**, confirmação **inline** «Confirmar saída» («Você tem N itens ainda não enviados. Eles serão perdidos ao sair.», [Cancelar] com foco inicial → **[Sair mesmo assim]** destrutivo 48; N=1 no singular; `Esc` devolve o foco). **Falha de rede/`5xx` não sai e não limpa nada** («Não foi possível sair agora. Nada mudou. Tente de novo.» + [Tentar de novo]; é o que impede a sessão de «ressuscitar» com o cookie de 30 dias). Sair limpa cache e fila deste aparelho [V 00 §5.8].
5. **Fim:** a conta tem o que precisa (senha criada ou trocada) e a saída é segura.

**Cliques/taps:** 2 para abrir; definir senha = 2; trocar = 2; sair = 1 (ou 2 com fila).

**Retorno imediato:** `role=status` do sucesso; erro inline com foco; saída imediata com o motivo na tela de entrar.

**Fim:** você entra dos dois jeitos (se criou senha) ou saiu de verdade do aparelho.

**Becos a evitar:**
- colocar `/conta` como 6ª aba ou ícone no cabeçalho (ela mora fora do shell; entra por `/campanhas` e pela Ajuda);
- mostrar o e-mail como campo editável (é texto; troca de e-mail não existe);
- oferecer [Definir senha] para quem já tem senha;
- mostrar [Sair] sem a confirmação inline quando há fila;
- limpar a fila e o cache antes de o servidor confirmar a saída (cookie de 30 dias: a sessão ressuscita);
- voltar a `motivo=configurada` ou `?motivo=` desconhecido.

**Estados desta jornada:** **vazio** — só-Google × com Google × ambos na linha «Como você entra»; **carregando** — esqueleto do cartão + «Carregando sua conta» (CM-01E); **erro** — «Não consegui abrir sua conta» + [Tentar de novo]; senha errada inline; **offline** — «Abrir sua conta precisa de conexão.»; salvar/sair exigem rede.

---

---

## Matriz de cobertura (card A2 → jornadas)

| Item pedido no card | Jornada(s) | Evidência âncora |
|---|---|---|
| Primeiro uso com ajuda (landing → Criar conta → `/campanhas` vazia → «Criar minha primeira campanha» → convite por e-mail → primeira ficha por template) | J01 | 00 §2.1–2.3, §7.3; H1/H2/H3 |
| Jogador entra pelo convite por e-mail e abre a ficha | J02 · J19 | 00 §2.3, §2.5–2.6; G1/G2 |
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
| **Extras** — recuperar a senha pelo link do e-mail (sem código do mestre) | J15 | U1 (AV-04/05/07) |
| **Extras** — arquivar, remover membro, transferir mestre, sair, excluir a campanha | J16 | 00 §2.2; M1 (AC-272…AC-290) |
| **Novas (passe X)** — login com senha/Google e sessão expirada · convite por e-mail (status/reenviar/revogar) · aceite com conta existente · excluir a própria conta · Sua conta (definir/trocar senha, sair) | J17 · J18 · J19 · J20 · J21 | U1/U2 (AV-01, CM-05); G1/G2 (IV-01…IV-34); E1/E2 (SC-01…03); M1/M2 (CM-01/CM-02) |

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
5. **Troca de senha autenticada:** no servidor atual (70 rotas do original) nenhuma rota existia; a Fase B define `POST /api/auth/change-password`/`set-password` no contrato do auth v2 (U4) — o desenho de J15/J21 é da especificação, não do original.
6. **`NOTICE.md`:** fora da lista permitida; créditos verificados pela rota `GET /api/catalog/license` e `README`.
7. **Filtro/ordenação do feed, auto-recuperação de scroll, `combatSubtitle`, `DiceSvg`:** citados em docs como cliente; o desenho de filtros e da apresentação da rolagem é do Card A3 (não decidido aqui).
8. **Reação do painel de combate ao evento `hp`** (reconsultar o combate): o evento `hp` é verificado [V]; a reconsulta é **[D]**.

## Itens que, se o dono quiser, exigem mudança de servidor (fora da Fase A)

| Lacuna | Onde aparece | Efeito no desenho |
|---|---|---|
| Rótulo da rolagem viajar para todos | J06 | hoje: os outros veem só a expressão |
| PV de combatente avulso | J09 | hoje: só vinculado tem PV |
| Crônica no servidor | J10 | hoje: cliente monta sobre sessões + notas |

> **Resolvidas na Fase B (2026-12-30) — saíram desta tabela:** *aceitar convite com conta existente* (J02/J19: `409` mantém o convite, `/join` logado e fluxo por sessão — G1/G2), *«sair da campanha» pelo jogador* e *transferir mestre* (J16: `leave`/`transfer-gm` — M1), *reset do GM* (J15: o código do mestre foi **aposentado**; a recuperação é pelo link do e-mail para qualquer conta — U1). O `ux\00-inventario-funcional.md` descreve o **original** e por isso ainda lista essas lacunas.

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
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\password-reset.route.js` e `server\src\password-reset.js` — reset por código do GM **no original** (aposentado na Fase B: J15 usa o link do e-mail).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\` · `ux\14-auth-ui\` — login v2 (AV-01…AV-10), Google, recuperação, trocar/definir senha (J17, J15, J21).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\` · `ux\16-auth-account-delete-ui\` — exclusão da própria conta (J20).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\` · `ux\18-invite-email-ui\` — convite por e-mail (J02, J18, J19).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\` · `ux\20-landing-ui\` — landing, papéis por campanha, `/campanhas` vazia (J01).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\` · `ux\22-conta-membros-ui\` — Sua conta, Membros, sessão expirada (J16, J17, J19, J21).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\` e `server\src\` (demais regras) — ver `00 §2`–§5 para as evidências por rota.

