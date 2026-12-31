# 03 · Copy PT-BR de mesa — telas, estados, erros e o texto do e-mail

- **Card:** G1 · **Data:** 2026-12-30
- **Regra:** voz de mesa («mesa», «mestre», «jogador», «convite»), sem jargão de sistema (`token`, `link` no lado GM, `invite_*`, `404`, `API`, `payload`, «usuário», `snake_case`). Aspas de texto: «…» (padrão do repo). `{…}` = interpolação. O texto entre crases nesta camada é **literal**.
- **Onde vale:** IV-01…IV-06 (`01` §4) e IV-E1 (e-mail). Os textos de AV-01/AV-09 que **não** mudam (Google, senha 10+, `voltar`) ficam com o U1 (`13\02\03`).

## 1 · IV-01 · Campanha → Convites (GM)

| Bloco | Texto |
|---|---|
| Cabeçalho de contexto | kicker `Campanha · só mestre` · `h1` `Convites` · meta `Convide um jogador pelo e-mail. Ele recebe um e-mail com o link para entrar na mesa como Jogador.` |
| Título do cartão do formulário | `Convidar por e-mail` |
| Campo 1 (obrigatório) | rótulo `E-mail do jogador` · `type=email` · `autocomplete=off` · `inputmode=email` · `autocapitalize=none` · `spellcheck=false` · `maxlength=254` · ajuda `É para este endereço que o convite vai.` |
| Campo 2 (opcional) | rótulo `Nome ou apelido (opcional)` · `maxlength=40` · ajuda `Só você vê na lista — ajuda a lembrar de quem é o e-mail.` |
| «Mais opções» (details) | resumo `Mais opções · vale por 7 dias` · rótulo `Validade do convite` · opções `1 dia` · `3 dias` · `7 dias (padrão)` · ajuda `Depois disso o link do e-mail para de funcionar.` |
| Ação primária | `[Enviar convite]` · ocupado: `Enviando…` |
| Ajuda sob o botão | `O convite vai só para o e-mail acima — não aparece nenhum link aqui para copiar.` |
| Seção da lista | `h2` `Convites desta mesa` · botão `[Atualizar]` |

## 2 · IV-01 · Estado «Convite enviado» (uniforme) e variantes

| Estado | Texto |
|---|---|
| **Sucesso (uniforme)** — `role="status"` | título `Convite enviado para {email}` · corpo `A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até {data por extenso, ex.: 06/01/2027, 20:00}.` · ação `[Enviar outro convite]` |
| **E-mail já tem convite pendente** (`200 duplicate`) — `role="status"` | `Este e-mail já tem um convite pendente — ele está na lista abaixo.` · (foco vai para o `[Reenviar]` daquela linha) |
| **Convite criado, e-mail não saiu** (`201 emailSent:false`) — `role="alert"` | título `Convite criado, mas o e-mail não saiu` · corpo `O convite está na lista. Toque em «Reenviar» para tentar de novo.` |
| **429** — `role="alert"` | título `Muitos convites seguidos` · corpo `Aguarde {N} s e tente de novo.` |
| **5xx** — `role="alert"` | título `Não consegui enviar o convite` · corpo `Não foi possível enviar o convite agora. Nenhum convite foi criado — tente de novo em instantes.` |
| **Offline** — `role="alert"` | título `Enviar convite precisa de conexão` · corpo `Nada foi enviado. Tente de novo quando o sinal voltar.` |
| **Campo vazio** (inline) | `Digite o e-mail do jogador.` |
| **Campo formato** (inline) | `Use um e-mail como nome@exemplo.com.` |
| **Nota longa** (inline) | `O apelido pode ter até 40 caracteres.` |

## 3 · IV-01 · Lista (vazia, carregando, erro, offline) e IV-02 linhas

| Bloco | Texto |
|---|---|
| **Vazio** | título `Nenhum convite ainda` · corpo `Convide um jogador pelo e-mail no formulário acima. O convite vale 7 dias e ele entra como Jogador.` |
| **Carregando** | `Carregando os convites` (esqueleto de 4 linhas, `aria-busy="true"`) |
| **Erro** | título `Não consegui carregar os convites` · corpo `Tente de novo em instantes.` · ação `[Tentar de novo]` |
| **Offline** | aviso `Sem conexão: esta é a última lista guardada no aparelho. Ler funciona; convidar, reenviar e revogar precisam de conexão.` |
| **Linha — e-mail** | `{email}` (texto principal; quebra com `overflow-wrap:anywhere`) · segunda linha: `«{note}»` só quando houver nota |
| **Selo — Pendente** | `Pendente` · meta `enviado {dd/mm, hh:mm} · vale até {dd/mm, hh:mm}` |
| **Selo — Pendente, e-mail não saiu** | `Pendente` + aviso na linha `o e-mail não saiu — toque em Reenviar` · meta `criado {dd/mm, hh:mm} · vale até {dd/mm, hh:mm}` |
| **Selo — Aceito** | `Aceito` · meta `aceito em {dd/mm, hh:mm}` · (se disponível) `por {nome}` |
| **Selo — Revogado** | `Revogado` · meta `revogado em {dd/mm, hh:mm}` |
| **Selo — Expirado** | `Expirado` · meta `expirou em {dd/mm, hh:mm}` |
| **Selo — legado** | `Pendente` + `convite por link (anterior)` · meta `criado {dd/mm, hh:mm} · expira {dd/mm, hh:mm}` |
| **Ações (nomes visíveis)** | `[Reenviar]` · `[Revogar]` · `[Convidar de novo]` |
| **Ações (nome acessível, `aria-label`)** | `Reenviar convite para {email}` · `Revogar convite para {email}` · `Convidar de novo {email}` |
| **Reenviar — ocupado** | `Reenviando…` |
| **Reenviar — cooldown** | `Reenviar em {m:ss}` (ex.: `Reenviar em 0:45`), `disabled` |
| **Reenviar — sucesso** (`role="status"`) | `Convite reenviado para {email}.` |
| **Reenviar — cooldown acabou** (`role="status"`) | `Pode reenviar para {email} de novo.` *(uma vez; sem contagem a cada segundo)* |
| **Reenviar — 429** (`role="alert"`) | `Muitos reenvios seguidos. Aguarde {N} s e tente de novo.` |
| **Reenviar — 5xx / e-mail não saiu** | `Não consegui reenviar para {email}. Tente de novo.` |
| **Reenviar — offline** | `Reenviar precisa de conexão.` |
| **Revogar — confirmação inline** | `Revogar este convite? O link enviado por e-mail deixa de funcionar.` · `[Revogar convite]` (destrutivo) · `[Cancelar]` |
| **Revogar — ocupado** | `Revogando…` |
| **Revogar — sucesso** (`role="status"`) | `Convite revogado.` |
| **Revogar — falha** (`role="alert"`) | `Não consegui revogar o convite. Ele continua valendo — tente de novo.` |
| **Revogar — offline** | `Revogar precisa de conexão. O convite continua valendo.` |
| **Lista — botão Atualizar, ocupado** | `Atualizando…` (e, ao fim, nada se mudou: sem toast) |

## 4 · Lado jogador — IV-03 (prévia), IV-05 (com sessão), IV-06 (não vale mais)

### 4.1 IV-03 · prévia deslogada (`/convite/:token`)

| Bloco | Texto |
|---|---|
| Kicker | `Convite` |
| `h1` | `Você foi convidado para «{mesa}»` |
| Meta | `{Mestre} convidou você pelo e-mail. Veja a mesa e o seu papel antes de aceitar.` *(sem `{Mestre}`: `Veja a mesa e o seu papel antes de aceitar.`)* |
| Linha `Mesa` | `{mesa}` |
| Linha `Seu papel` | `Jogador` (selo textual) |
| Linha `Para` | `{emailMascarado}` (ex.: `a•••@exemplo.com`) |
| Linha `Validade` | `até {dd/mm/aaaa, hh:mm}` |
| Ação primária (48) | `[Aceitar convite]` |
| Ação secundária (48) | `[Já tenho conta — entrar]` → `/entrar?voltar=/convite/{token}` |
| Nota | `O convite cria sua conta e leva você direto para a Mesa. Se o seu e-mail já tem conta no Mestral, use «Já tenho conta» — o convite é aceito com a sua conta.` |

### 4.2 IV-04 · aceite (`/convite/:token/aceitar`)

| Bloco | Texto |
|---|---|
| Kicker | `Passo 2 de 2` |
| `h1` | `Entrar em «{mesa}»` |
| Meta | `Você entra como Jogador e cai direto na Mesa. A Ficha vazia ensina a criar o personagem depois.` |
| Ação 1 (Google, 48, 1º alvo) | `[Continuar com o Google]` |
| Divisor | `ou crie sua conta com e-mail e senha` |
| Campo `Seu nome` | `maxlength=80` · `autocomplete=name` · erro vazio: `Digite como você quer aparecer na mesa.` · erro curto: `O nome precisa ter pelo menos 2 letras.` |
| Campo `E-mail` | `autocomplete=email` · erro: `Use um e-mail como nome@exemplo.com.` |
| Campo `Senha` | ajuda `Pelo menos 10 caracteres. Pode ser uma frase.` · botão `[Mostrar]`/`[Ocultar]` · erro: `A senha precisa de pelo menos 10 caracteres.` |
| Ação primária (48) | `[Aceitar convite e entrar]` · ocupado: `Entrando…` |
| Link | `Já tem conta? Entrar` → `/entrar?voltar=/convite/{token}` |
| Volta | `Voltar à prévia do convite` → `/convite/{token}` |
| **`409 email_taken`** | cartão: título `Este e-mail já tem conta no Mestral` · corpo `Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».` · `[Entrar]` (48) → `/entrar?voltar=/convite/{token}` · link `Voltar à prévia do convite` |
| **Erro de rede no envio** (`role="alert"`) | título `Não consegui aceitar agora` · corpo `Nada foi criado. Tente de novo em instantes.` |
| **Offline** | `O aceite precisa de conexão. Nada foi criado.` · `[Tentar de novo]` |
| **429** | `Muitas tentativas. Aguarde {N} s e tente de novo.` |

> **Removido:** o cartão antigo mandava «Copiar mensagem para o mestre» (`Publicas.jsx:216-218, 427`). Com o convite por e-mail o 409 tem saída direta ([Entrar] → volta → [Entrar nesta mesa]) — o U1 já retirou essa necessidade; G3/U4 confirmam a remoção (`08` §3).

### 4.3 IV-05 · com sessão (`/convite/:token`)

| Variante | Texto |
|---|---|
| **(a) mesmo e-mail, não membro** | aviso `Você está conectado como {nome} ({e-mail}).` · corpo `«Entrar nesta mesa» usa a sua conta atual — sem criar conta nova.` · ação primária `[Entrar nesta mesa]` · ocupado `Entrando…` · secundária `[Ir para Minhas campanhas]` · nota `Prefere usar outra conta? Saia em Minhas campanhas e abra o link de novo.` |
| **(b) outro e-mail logado** | aviso `Este convite foi enviado para {emailMascarado}.` · corpo `Você está conectado como {nome} ({e-mail}). «Entrar nesta mesa» usa a sua conta atual.` · ação primária `[Entrar nesta mesa]` (48; IV-05(b) **confirmada pelo dono em 31/12/2026**) · ação secundária `[Sair e usar outra conta]` (48) · nota `Ao sair, você volta para esta mesma página.` |
| **(c) já membro** | `h1` `Você já está nesta mesa` · corpo `Sua conta já participa de «{mesa}» como {papel}.` · ação primária `[Ir para a mesa]` → `/c/{id}/mesa` · nota `Se você abriu o convite por engano, pode fechar esta página.` |
| **Erro `/join` `404`** | cai na IV-06 (texto de 4.4) |
| **Erro `/join` rede** | `Entrar nesta mesa precisa de conexão. O convite continua valendo.` · `[Tentar de novo]` |
| **Erro `/join` 429** | `Muitas tentativas. Aguarde {N} s e tente de novo.` |
| **Erro `/join` 5xx** | `Não consegui entrar nesta mesa agora. O convite continua valendo — tente de novo.` |

### 4.4 IV-06 · não vale mais / link incompleto

| Bloco | Texto |
|---|---|
| Kicker | `Convite` |
| `h1` | `Este convite não vale mais` |
| Cartão | título `Convite inválido` · corpo `Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.` |
| Próximo passo | `Peça a quem te convidou um novo convite pelo e-mail.` *(a frase-chave do card)* |
| Saída (deslogado) | `[Já tenho conta — entrar]` (48) → `/entrar` · `[Ir para o início]` (44) → `/` |
| Saída (logado) | `[Ir para Minhas campanhas]` (48) → `/campanhas` |
| **Sem token** (`/convite`) | `h1` `Link de convite incompleto` · corpo `Abra o e-mail de novo. Se o botão não funcionar, copie o endereço inteiro do e-mail e cole no navegador.` · mesmo próximo passo e saídas |
| **Carregando** | `Conferindo o convite…` (esqueleto do cartão, `aria-busy="true"`) |
| **Offline** | título `O convite precisa de conexão para ser conferido` · corpo `O convite não fica guardado no aparelho. Conecte-se e abra o link de novo.` · `[Tentar de novo]` |
| **5xx** | título `Não consegui conferir o convite agora` · corpo `Tente de novo em instantes.` · `[Tentar de novo]` |
| `<title>` | `Convite · Mestral RPG` |

## 5 · IV-E1 · Texto do e-mail de convite (o copy conta)

**Metadados**

| Campo | Valor |
|---|---|
| De | `Mestral <nao-responda@mestral-rpg.com.br>` (sem Reply-To — U1 D-02) |
| Para | o e-mail convidado |
| Assunto | `{Mestre} convidou você para a mesa «{mesa}»` · sem `{Mestre}`: `Você foi convidado para a mesa «{mesa}»` |
| Pré-cabeçalho (preheader, oculto no corpo) | `Entre como Jogador — o convite vale até {dd/mm, hh:mm}.` |
| Link (único destino) | `https://mestral-rpg.com.br/convite/{token}` |
| Rastreio | **nenhum** (sem pixel, sem UTM, sem imagem remota) |
| Tipos | `multipart/alternative`: texto puro **e** HTML |

**Corpo — versão texto puro (literal; o HTML usa o mesmo texto + botão)**

```
{ Mestre } convidou você para a mesa «{mesa}», como Jogador.

Aceite o convite aqui:
https://mestral-rpg.com.br/convite/{token}

Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».
Se ainda não tem, o link cria a sua conta.

O convite vale até {dd/mm/aaaa, hh:mm} (horário de Brasília).
Não esperava este e-mail? Ignore — o convite expira sozinho.

Mestral
Você recebeu este e-mail porque {Mestre} convidou este endereço.
Privacidade: https://mestral-rpg.com.br/privacidade
Termos: https://mestral-rpg.com.br/termos
```

**Corpo — versão HTML (estrutura, não desenho; G2 descreve o layout, `08` §1)**

| Bloco | Texto/conteúdo |
|---|---|
| 1. Título | `{Mestre} convidou você para a mesa «{mesa}»` |
| 2. Linha de papel | `Você entra como Jogador.` |
| 3. **Botão (CTA único)** | `[Aceitar convite]` → `https://mestral-rpg.com.br/convite/{token}` |
| 4. Link em texto | `Se o botão não abrir, copie e cole este endereço no navegador: https://mestral-rpg.com.br/convite/{token}` |
| 5. Conta existente | `Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa». Se ainda não tem, o link cria a sua conta.` |
| 6. Validade | `O convite vale até {dd/mm/aaaa, hh:mm} (horário de Brasília).` |
| 7. Não esperava | `Não esperava este e-mail? Ignore — o convite expira sozinho.` |
| 8. Rodapé | `Mestral · você recebeu este e-mail porque {Mestre} convidou este endereço.` · `Privacidade` · `Termos` |

**Regras do e-mail**
- O CTA diz **`Aceitar convite`** — exatamente o texto do botão que a pessoa encontra na prévia (IV-03); «Entrar na mesa» só aparece depois, com sessão (IV-05).
- O texto **não muda** conforme o endereço tenha ou não conta (uniformidade §5 de `02`).
- **Reenvio** = mesma mensagem (mesmo assunto, mesmo link) — o convidado vê na mesma conversa.
- Sem nome do destinatário (não sabemos) — sem «Olá {nome}».
- `{mesa}` e `{Mestre}` entram escapados no HTML; assinatura e nome nunca quebram linha de assunto (G2 trunca o preheader se preciso).
- O servidor registra falha de envio **sem** gravar o token nem o e-mail completo em log (mascarar).

## 6 · Lista de termos proibidos (varredura de copy)

- Lado GM: `token`, `link de convite`, `copiar link`, `conta nova`, `usuário`, `e-mail já cadastrado`, `invite_invalid`, `404`, `201`, `email_taken`, `API`, `payload`, `snake_case`, `Resend`, «clique aqui».
- Lado jogador: `token` (usar «link»/«link do e-mail» é aceitável na nota do link quebrado? — **não**: a tela diz «e-mail»/«link»), `404`, `invite_invalid`, `email_taken`, `401`, `API`, `payload`.
- E-mail: `token` (o endereço contém o código, mas o texto não usa a palavra), «clique aqui», «promoção», «conta nova» (dizer «criar a sua conta»).

## 7 · Rastreio (texto → onde aparece)

| Texto-chave | Onde |
|---|---|
| `Convide um jogador pelo e-mail…` | IV-01 meta |
| `Convite enviado para {email}` (uniforme) | IV-01 §2; IV-05 |
| `Este e-mail já tem um convite pendente…` | IV-01 §2; IV-07 |
| `O convite foi criado, mas o e-mail não saiu…` | IV-01 §2; IV-08 |
| `Revogar este convite? O link enviado por e-mail deixa de funcionar.` | IV-02 §3; IV-13 |
| `Você foi convidado para «{mesa}»` + `Para: a•••@exemplo.com` | IV-03; IV-17/18 |
| `Você já está nesta mesa` | IV-05(c); IV-23 |
| `Este convite não vale mais` / `Peça a quem te convidou um novo convite pelo e-mail.` | IV-06; IV-25 |
| `{Mestre} convidou você para a mesa «{mesa}»` + `[Aceitar convite]` | IV-E1; IV-34 |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> Onde cada texto é disparado (fluxos e matrizes)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md
 -> Critérios que conferem estes literais (IV-03, IV-04, IV-05, IV-06, IV-31, IV-34)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Copy base do AV-09 e do 409 email_taken (U1) referenciada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md
 -> Formato de copy e de e-mail seguido (E1)
