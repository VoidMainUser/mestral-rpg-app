# 04 · Confirmação forte, irreversibilidade e efeitos pós-exclusão

- **Card:** E1 · **Data:** 2026-12-30
- **Pergunta que este arquivo responde:** *o que exatamente o usuário precisa fazer para apagar a conta, por que é assim, e o que acontece depois do `200`?*
- **Convenção:** `[V]` fato lido; `[D]` decisão E1; `[NV]` não verificado.

## 1 · Contra o que a confirmação protege

| Risco | O que ataca | Como a UX responde |
|---|---|---|
| **A. Toque por engano / curiosidade** | Usuário na lista de campanhas ou na conta toca em algo destrutivo | A ação não mora no cartão nem no cabeçalho; fica no fim de `/conta`, atrás de um link; o aviso é uma página só de conseqüências; o botão destrutivo fica **depois** de tudo e só habilita com a palavra **EXCLUIR** digitada. |
| **B. Roteiro / hábito** («já vi que tem botão, clico» e some) | Quem apaga sem ler | Digitar `EXCLUIR` (não é «OK», não é um toque) + a credencial; a linha «Falta: …» mostra em texto o que ainda falta; o botão nunca nasce habilitado. |
| **C. Aparelho destravado na mão de outra pessoa** | Sessão roubada/deixada aberta | Conta com senha: **senha atual** (a pessoa pode não saber). Conta só-Google: e-mail + `EXCLUIR` — **decisão deliberada** (§2.3): a sessão já dá acesso total a tudo (mensagens, fichas, campanhas), então a exclusão não ganha proteção nova por re-auth do Google; ver risco residual em §7. |
| **D. Engano de escopo** («achei que apagava só a mesa») | Confusão com «Excluir campanha» | O título é «Excluir **minha conta**»; a página lista **uma a uma** as mesas em que a pessoa está, com papel e o que acontece com cada uma; «Excluir campanha» continua só em `Campanha → Ajustes`; o aviso diz «Sua conta» e «suas mesas». |
| **E. Mestre saindo e deixando a mesa órfã / apagando dados dos outros** | Dano a terceiros | Com outros membros, é **obrigatório** escolher o novo mestre; a mesa continua; nunca se apaga dado de terceiro (`02` §0 R5–R6). |
| **F. Exclusão pela metade** (rede cai no meio) | Estado inconsistente | Exclusão é uma transação no servidor; qualquer erro → nada muda e a tela diz «Nada foi apagado»; o cliente não enfileira; `409` reabre o impacto. |

## 2 · A confirmação (decisão `[D]`)

### 2.1 Duas travas, na mesma página

- **Trava 1 — identidade:** conta com senha → **Senha atual** (`type=password`, `autocomplete=current-password`, [Mostrar]/[Ocultar]); conta só-Google (sem senha) → **E-mail da conta**, ecoado na ajuda para digitar igual.
- **Trava 2 — intenção:** campo **Digite EXCLUIR** (`text`, `autocomplete=off`, `autocapitalize=characters`); libera com `trim()` + caixa alta igual a `EXCLUIR` (espacos nas pontas tolerados).

**O botão [Excluir minha conta] só existe habilitado quando:** o impacto carregou; a trava 1 está preenchida (e, no caso do e-mail, batendo com o eco); `EXCLUIR` bate; **e** cada mesa de mestre com outros tem um novo mestre escolhido. Enquanto falta algo, o botão está `disabled` **e** uma linha `role=status` diz «Falta: …» (nunca botão mudo). O `submit`/Enter com o formulário incompleto **não** dispara requisição — a validação local mostra o que falta e o foco vai ao primeiro item pendente.

### 2.2 Por que conta com senha pede a senha atual

- É a prova de identidade que o usuário já tem (padrão do `change-password`, `referencia.md:33`; AX-34).
- Custa um campo e um gesto; `429`/erro de senha seguem o mesmo idioma do AV-10 («Senha atual incorreta.» + foco no campo; U1 §2 F-09).

### 2.3 Por que conta só-Google **não** vai ao Google (DE-03)

**Decisão `[D]`:** conta só-Google confirma com **e-mail da conta + EXCLUIR**; **sem** ida ao Google.

- **Determinismo:** o passo mais crítico do app não depende de terceiro, de redirect, de popup, de consentimento, de segunda conta Google logada ou de rede até `accounts.google.com` (o botão Google já tem 5 erros mapeados no U1 §0; não ampliamos essa superfície).
- **Coerência:** é o mesmo padrão de «Excluir campanha» — digitar exatamente o nome (`Campanha.jsx:336-345`) — aplicado à conta («digite o e-mail da sua conta + EXCLUIR»).
- **Segurança:** o e-mail está visível em `/conta`, então digitar o e-mail é **fricção**, não segredo; a prova real é a sessão ativa — a única que existe para uma conta sem senha. Re-autenticar no Google com `prompt=login` provaria posse do Google (mais forte), mas adiciona um fluxo novo (retorno com marca de re-auth de curta duração, `state`, erros) e **não** protege melhor contra o caso «aparelho destravado com o Google logado», que é o cenário principal.
- **Alternativa documentada ao dono:** DE-03 (re-autenticar no Google). Se o dono escolher, o campo de e-mail sai e entra um botão [Confirmar no Google] — o resto da tela não muda.
- **Conta com senha + Google:** vale a **senha** (é a trava 1).

### 2.4 Por que página, não diálogo

- O conteúdo do aviso é **longo e dinâmico** (5 blocos, um cartão por mesa, selects) — não cabe num diálogo em 360×800 (`12-splashscreen.md`/U1 §5: sem modal; `Campanha.jsx` usa diálogo só porque é **um** campo: o nome da campanha).
- Página dá link direto (`/conta/excluir`), «Voltar» do navegador, recarregamento seguro (não perde o aviso) e permite ao E3 fazer um roteiro de protótipo com página própria.
- **Nada de modal e nada de «tem certeza?» em cima de «tem certeza?»:** a página **é** o aviso; o botão final é uma única ação.

### 2.5 O que a confirmação **não** faz

- Não manda e-mail antes, não pede código, não usa captcha, não usa 2FA (não há 2FA no produto), não usa checkbox «estou ciente» (o `EXCLUIR` é mais forte e não depende de toque acidental em caixa), não faz contagem regressiva, não pergunta «tem certeza?» de novo.

## 3 · Irreversível, imediato, sem segunda chance (DE-01)

**Decisão `[D]`:** a exclusão é **imediata** (na resposta `200`, transação commitada), **não há período de carência**, **não há «recuperar conta»**.

Por quê:
1. **LGPD (art. 18):** eliminação dos dados a pedido do titular; quanto antes, mais simples de cumprir. Não há base para manter uma conta «meio viva» à qual o usuário pediu para pôr fim (`Legais.jsx:117`).
2. **Evita o beco do e-mail preso:** numa carência de 30 dias, o e-mail teria de ficar bloqueado (ou a nova conta herdaria/colidiria) → «seu e-mail está em uso por uma conta que você mandou apagar» é uma armadilha. Imediato: o e-mail fica livre e a conta nova nasce vazia.
3. **Um só estado no servidor:** nada de `deleted_at`, «conta pendente de exclusão», cron job, «cancelar exclusão», login impossível-explicado, e-mail de «sua conta será excluída». Menos superfície, menos bug, menos estado para o usuário entender.
4. **O ônus se inverte:** a decisão irreversível se concentra na tela de confirmação (duas travas + texto «Não tem volta»); depois do `200`, não há nada para desfazer — e a tela final diz isso («Não guardamos cópia para recuperar depois. Se quiser voltar, crie uma conta nova — ela começa vazia.»).
5. **Backups não são exceção:** as cópias diárias expiram em até 90 dias (`Legais.jsx:102`) e não são usadas para reativar conta; a tela de aviso diz isso em texto simples («expira sozinhas em até 90 dias e não servem para trazer sua conta de volta»).

**Alternativa ao dono:** DE-01 (carência de 30 dias com botão «Cancelar exclusão» num e-mail). Se adotada: muda o contrato (estado `deletion_scheduled`), a tela final e o login-durante-a-carência — **não recomendado**.

**«Segunda chance» em forma de desfazer:** não existe. A segunda chance **é antes**: (a) a tela mostra o que vai embora e o que fica; (b) oferece exportar a mesa (mestre) antes; (c) o botão só libera com credencial + EXCLUIR; (d) [Cancelar] está ao lado.

## 4 · Efeitos no instante do `200`

| Efeito | Como | Evidência/nota |
|---|---|---|
| Conta apagada | `users` sem a linha (nome, e-mail, hash, vínculos Google e tokens pendentes) | §0 R1; `modelo-dados.md:51` |
| Sessões encerradas **em todos os aparelhos** | todas as `sessions` do usuário apagadas/revogadas; o `Set-Cookie` da resposta expira `mestral_sid` | `modelo-dados.md:52`; o `change-password` já revoga todas — mesmo princípio (`referencia.md:33`) |
| Abas abertas no mesmo aparelho | na próxima ação, `401` → `/entrar?motivo=sessao` (padrão global) | U1 AX-36; `03:387` |
| WebSocket das mesas | o sweep por `publish` revalida sessão+membership → fecha **4401** e para de entregar | ADR-0011:29; `contrato-api.md:425` |
| Outro aparelho conectado | mesma coisa: `401` → `/entrar?motivo=sessao` («Sua sessão expirou. Entre de novo para continuar.») — **não** «conta excluída» | não vaza para quem pegou o aparelho |
| Memória local | o mesmo do «Sair»: limpa cache, fila e chaves locais (`mestral.ajuda.*`, tema não) | `03:333`; `ADR-0011:14` |
| E-mail | envia «Sua conta no Mestral foi excluída» (1×, sem link de retorno) para o endereço da conta; falha não desfaz a exclusão | `02` §4; §6 |
| E-mail reutilizável | o endereço fica livre na hora | §5 |
| Sessão do navegador que pediu | o cliente navega para `/conta/excluida` (SC-03, pública) | `01` §4.1 |
| `setupRequired` | se era a única conta, `/api/auth/status` passa a `true`; `/entrar` → `/primeiro-acesso` | U1 AX-33; DE-06 |

## 5 · Pós-exclusão: o que o usuário vê ao tentar voltar

| Ação do usuário | O que vê | Por quê |
|---|---|---|
| **Entrar** com e-mail+senha | `401` genérico: «E-mail ou senha não conferem. Confira e tente de novo.» | não revela existência de conta (mesmo princípio do U1 §2 F-01 e AX-23) |
| **Continuar com o Google** com o mesmo e-mail | conta **nova**, vazia (se o e-mail era Google verificado); entra em `/campanhas` sem mesas | o e-mail foi liberado; nada da conta antiga é herdado |
| **Esqueci minha senha** | resposta uniforme «Se existir uma conta com esse e-mail, enviamos um link…» — **nada** é enviado | uniformidade (U1 AX-28) |
| **Criar conta** com o mesmo e-mail | fluxo normal (202 → «Verifique seu e-mail» → link) → conta nova, **vazia** | e-mail livre (ver DE-01) |
| **Link antigo de convite** que a pessoa recebeu e ainda vale | funciona: aceitar cria uma conta nova (o token é do convite, não da pessoa) | `referencia.md:58`; ADR-0012 |
| **Link antigo de redefinir senha / confirmar e-mail** | «Este link não vale mais» / link inválido | tokens pendentes foram apagados (R1) |
| **Voltar a uma mesa** onde era membro | não aparece em `/campanhas`; se tentar URL da mesa → `404 campaign_not_found` (não é membro) | `referencia.md:12` |
| **Abrir `/conta/excluida`** | tela final pública, mesmo após F5 (sem o e-mail ecoado) | `02` §2 |

## 6 · E-mail de confirmação — regras de efeito

- **Quando:** depois do commit; **não** antes (não há e-mail «confirme sua exclusão» — isso daria uma janela de cancelamento que decidimos não ter).
- **Se o e-mail falhar:** a exclusão **já aconteceu**; a resposta devolve `emailSent:false`; a tela final **não** mostra a frase do e-mail; nenhum erro visível; não há reenvio (o endereço não está mais guardado).
- **Conteúdo:** `03` §4; remetente `nao-responda@mestral-rpg.com.br` (canônico — `dominio.md:12-15`; credenciais/domínio do provedor no U1 D-02); **sem** rastreio/abertura; **sem** token.
- **Dependência:** Resend e DNS (MX/SPF/DKIM/DMARC) – `dominio.md:49`; canal de contato oficial (DE-05). **`[NV]`** entregabilidade e reputação.

## 7 · Riscos residuais (honestos)

| Risco | Mitigação atual | O que sobra |
|---|---|---|
| Sessão roubada em **conta com senha** | pede a senha atual | sem a senha, o atacante não exclui (mas já lê tudo) |
| Sessão roubada em **conta só-Google** | e-mail + EXCLUIR (fricção) | o atacante com a sessão viva e o e-mail visível consegue excluir; **DE-03** oferece re-auth Google como alternativa |
| Pessoa desatenta que lê «Não tem volta» e mesmo assim exclui | duas travas + export antes | sem undo (decisão DE-01); o suporte não recupera |
| Mestre escolhe um novo mestre de má-fé ou por engano | lista só com **outros membros** (nome); a mesa continua para todos | o novo mestre tem os poderes de GM (como qualquer GM) |
| Mesa com outros membros onde ninguém quer ser mestre | escolha obrigatória (alguém tem de assumir ou o mestre fica) | não há «entregar para ninguém»; o dono pode pedir DE-02 alternativa |
| E-mail de confirmação não chega | a exclusão não depende dele; SC-03 confirma na hora | usuário sem comprovação por e-mail (a tela é a comprovação) |
| Dados antigos em **backup** | backup expira em até 90 dias; não é usado para reativar | um restauro de desastre devolveria o banco de antes — política de operação (`runbook.md:85`), dita ao usuário na tela |
| `EXCLUIR` colado de lugar errado | a palavra é lida; o e-mail/senha ainda tem de bater | colar não é bloqueado (não é captcha) |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Fluxos F-01…F-06, matriz de dados e estados que esta decisão alimenta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md
 -> Textos exatos da confirmação, do erro e do e-mail
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\08-decisoes-abertas.md
 -> DE-01 (carência), DE-03 (Google), DE-05 (canal), DE-06 (última conta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> Sessões, esquema, retenções e páginas legais citados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> ADR-0011 (revogação/WS), U1 (AV-10, motivos, AX-28/33/36), `08` AC-140
