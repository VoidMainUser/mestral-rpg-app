# 03 · Copy PT-BR de mesa — telas e e-mails do Auth v2

- **Card:** U1 · **Data:** 2026-12-30
- **Tom:** linguagem de mesa, não de software (`01-pesquisa.md:49`; `03:60-74`). Pessoa tratada por «você», voz ativa, frase curta, sem culpa («não conferem», não «você errou»). Zero termo de API/SO/segurança na cara do usuário.
- **Convenção:** `[texto]` = botão/link; «texto» = título/ajuda/mensagem; `{variável}` = dado do servidor ou digitado. `aria`: rótulo falado pelo leitor de tela.
- **Tudo aqui é final** exceto onde marcado **(opção)**; as escolhas abertas ao dono estão em `08-decisoes-abertas.md`.

## 0 · Vocabulário fixo (usar sempre assim)

| Use | Não use |
|---|---|
| **Entrar**, **Entrar na mesa**, **Sair** | Login, Logout, Sign in, Autenticar |
| **Criar conta**, **Sua conta** | Registrar, Cadastro, Usuário, Sign up |
| **Continuar com o Google** (um único rótulo em todo o app) | «Entrar com Google», «Login social», «Google» sozinho |
| **Esqueci minha senha** | «Recuperar senha», «Reset de senha», «Forgot password» |
| **Link**, **Link enviado**, **Verifique seu e-mail** | «E-mail de redefinição», «Token», «Magic link» |
| **Link expirou ou já foi usado** | «Token inválido», «410», «Expirado» |
| **O link vale por 30 minutos / 24 horas** | «TTL», «expira em» |
| **Conexão / internet** | «Rede», «Servidor offline» |
| **Mesa**, **Mestre**, **Jogador**, **Convite** (`03:60-74`) | «Campanha» no lugar de mesa fora do contexto de lista |
| **Senha** (10 caracteres, «Pode ser uma frase.») | «Password», «força da senha», «caracteres especiais» |

**Termos proibidos no texto visível:** `erro 401/403/409/429`, `invalid_credentials`, `email_taken`, `token`, `OAuth`, `callback`, `API`, `serivço/servidor` (exceto «Não consegui falar com o servidor agora»), `0 usuários`.

## 1 · AV-01 · `/entrar` — Entrar na mesa

| Elemento | Texto |
|---|---|
| `title` (aba) | «Entrar · Mestral RPG» |
| Kicker (canto/suporte) | «Mestral · D&D 5e 2024» |
| `h1` | **Entrar na mesa** |
| Mensagens de motivo (bloco `role="status"` logo abaixo do `h1`) | `motivo=sessao`: «Sua sessão expirou. Entre de novo para continuar.» · `motivo=senha`: «Senha alterada. Entre com a nova senha.» · `motivo=saiu`: «Você saiu. Até a próxima noite de jogo.» · `motivo=configurada`: «A mesa já está configurada. Entre com a sua conta.» · `motivo=confirmado`: «E-mail confirmado. Entre para continuar.» |
| Botão primário (1º alvo) | **[Continuar com o Google]** (estado ocupado: «Abrindo o Google…») |
| Separador | «ou entre com e-mail e senha» |
| Campo 1 | Rótulo **E-mail** · `placeholder="voce@exemplo.com"` · `autocomplete="username"` `type="email"` `inputmode="email"` `autocapitalize="none"` `spellcheck="false"` `enterkeyhint="next"` |
| Campo 2 | Rótulo **Senha** · `autocomplete="current-password"` `enterkeyhint="send"` · dentro: [Mostrar] (`aria-label="Mostrar senha"` → `"Ocultar senha"`, `aria-pressed`) |
| Botão do formulário | **[Entrar]** · ocupado: «Entrando…» |
| Link 1 (depois do botão [Entrar], na ordem do DOM = visual — REV-10) | [Esqueci minha senha] → `/esqueci-senha` |
| Link 2 | [Criar conta] → `/criar-conta` |
| Link 3 (só com `voltar` de convite/rota) | [Voltar ao convite] (ou [Voltar para onde estava]) → `voltar` |
| Rodapé | [Licença e créditos] → `/licenca` |
| Erros de campo | E-mail vazio: «Digite seu e-mail.» · E-mail formato: «Use um e-mail como nome@exemplo.com.» · Senha vazia: «Digite sua senha.» |
| Alerta `401` (`role="alert"`) | Título «Não foi possível entrar» · texto «E-mail ou senha não conferem. Confira e tente de novo.» |
| Conta não ativada (`403`) | Título «Falta confirmar seu e-mail» · texto «Enviamos um link para {e-mail}. Abra o link para ativar a conta, ou peça outro.» · botão **[Reenviar link de ativação]** (ocupado «Reenviando…»; sucesso «Link enviado de novo. Confira sua caixa de entrada.») |
| `429` (`role="alert"`) | «Muitas tentativas. Aguarde {N} s e tente de novo.» (botão **[Entrar]** desabilitado até zerar) |
| Rede/`5xx` (`role="alert"`) | «Não consegui falar com o servidor agora. Tente de novo em instantes.» |
| Offline (ao tentar) | «Entrar precisa de conexão. Tente de novo quando o sinal voltar.» |
| Erros do Google (`?erro=`, `role="status"`/`alert`) | `google_cancelado` → «Você cancelou o acesso pelo Google. Tente de novo ou entre com e-mail e senha.» · `google_falhou` → «Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.» · `google_nao_verificado` → «Sua conta do Google não tem e-mail verificado. Verifique no Google e tente de novo, ou entre com e-mail e senha.» · `google_sem_email` → «O Google não devolveu seu e-mail. Entre com e-mail e senha.» · `google_indisponivel` → «O acesso pelo Google está indisponível agora. Entre com e-mail e senha.» |
| Offline no Google | «Continuar com o Google precisa de conexão.» |
| Carregando inicial | Esqueleto do cartão (sem texto além de `aria-label="Carregando"` no bloco) |
| Sucesso | Toast «Bem-vindo, {nome}!» (já existe `[V Publicas.jsx:109]`) |

## 2 · AV-02 · `/criar-conta` — Criar conta

| Elemento | Texto |
|---|---|
| `title` | «Criar conta · Mestral RPG» |
| `h1` | **Criar conta** |
| Linha de apoio | «Sua conta serve para todas as mesas que você jogar ou mestrar.» |
| Campo 1 | Rótulo **Seu nome** · `autocomplete="name"` `autocapitalize="words"` `enterkeyhint="next"` |
| Campo 2 | Rótulo **E-mail** · `placeholder="voce@exemplo.com"` · `autocomplete="email"` `type="email"` `inputmode="email"` `autocapitalize="none"` `spellcheck="false"` `enterkeyhint="next"` |
| Campo 3 | Rótulo **Senha** · ajuda «Pelo menos 10 caracteres. Pode ser uma frase.» · `autocomplete="new-password"` `minlength="10"` `enterkeyhint="send"` · [Mostrar] `aria-label="Mostrar senha"`/`"Ocultar senha"` |
| Ação primária | **[Criar conta]** · ocupado: «Criando conta…» |
| Separador | «ou» |
| Ação alternativa | **[Continuar com o Google]** (ocupado «Abrindo o Google…») |
| Link de saída | «Já tem conta?» [Entrar] → `/entrar` |
| Rodapé | [Licença e créditos] |
| Erros de campo | Nome vazio «Digite seu nome.» · Nome <2 «O nome precisa de pelo menos 2 caracteres.» · Nome >80 «O nome pode ter até 80 caracteres.» · E-mail vazio «Digite seu e-mail.» · E-mail formato «Use um e-mail como nome@exemplo.com.» · Senha <10 «A senha precisa de pelo menos 10 caracteres.» |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Rede/`5xx` | «Não consegui criar sua conta agora. Tente de novo em instantes.» |
| Offline | «Criar conta precisa de conexão. Tente de novo quando o sinal voltar.» |

**Proibido nesta tela:** qualquer frase que denuncie se o e-mail já tem conta («Este e-mail já está cadastrado», «Use o login») — a resposta é sempre a tela AV-03.

## 3 · AV-03 · `/criar-conta/enviado` — Verifique seu e-mail (cadastro)

| Elemento | Texto |
|---|---|
| `title` | «Verifique seu e-mail · Mestral RPG» |
| `h1` | **Verifique seu e-mail** |
| Corpo (com e-mail em memória) | «Mandamos um link para **{e-mail}**. Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha. O link vale por 24 horas e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.» |
| Corpo (após refresh, sem e-mail em memória) | «Mandamos um link para o e-mail que você digitou. Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha. O link vale por 24 horas e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.» |
| Ação | **[Reenviar link]** · ocupado «Reenviando…» · cooldown «Reenviar em {N} s» (desabilitado) · sucesso «Link enviado de novo. Confira sua caixa de entrada.» (`role="status"`) |
| Links | [Trocar e-mail] → `/criar-conta` (campos preenchidos) · [Já tenho conta — entrar] → `/entrar` |
| `429` no reenvio | «Espere {N} s para pedir outro link.» |
| Offline | «Reenviar link precisa de conexão.» |

## 4 · AV-04 · `/esqueci-senha` — Esqueci minha senha

| Elemento | Texto |
|---|---|
| `title` | «Esqueci minha senha · Mestral RPG» |
| `h1` | **Esqueci minha senha** |
| Linha de apoio | «Digite o e-mail da sua conta. Mandamos um link para você criar uma nova senha.» |
| Campo | Rótulo **E-mail** · `placeholder="voce@exemplo.com"` · `autocomplete="email"` `type="email"` `inputmode="email"` `autocapitalize="none"` `spellcheck="false"` `enterkeyhint="send"` |
| Ação primária | **[Enviar link]** · ocupado «Enviando…» |
| Link | [Voltar a entrar] → `/entrar` |
| Erros de campo | vazio «Digite o e-mail da sua conta.» · formato «Use um e-mail como nome@exemplo.com.» |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Rede/`5xx` | «Não consegui enviar o link agora. Tente de novo em instantes.» |
| Offline | «Enviar o link precisa de conexão.» |

## 5 · AV-05 · `/esqueci-senha/enviado` — Verifique seu e-mail (redefinição)

| Elemento | Texto |
|---|---|
| `title` | «Verifique seu e-mail · Mestral RPG» |
| `h1` | **Verifique seu e-mail** |
| Corpo (com e-mail em memória) | «Se existir uma conta com **{e-mail}**, enviamos um link para criar uma nova senha. O link vale por 30 minutos e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.» |
| Corpo (após refresh) | «Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. O link vale por 30 minutos e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.» |
| Ação | **[Reenviar link]** · ocupado «Reenviando…» · cooldown «Reenviar em {N} s» · sucesso «Se a conta existir, o link foi enviado de novo.» |
| Links | [Usei outro e-mail] → `/esqueci-senha` · [Voltar a entrar] → `/entrar` |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Offline | «Reenviar link precisa de conexão.» |

## 6 · AV-06 · `/confirmar-email` — Confirmar e-mail

| Estado | Texto |
|---|---|
| `title` | «Confirmar e-mail · Mestral RPG» |
| `h1` (carregando) | **Confirmar e-mail** · corpo «Confirmando seu e-mail…» (`aria-busy`) |
| Sucesso (fallback se o redirecionar falhar) | `h1` **E-mail confirmado** · «Sua conta está pronta. Boas sessões de jogo.» · **[Continuar]** → `/campanhas` (ou `voltar`) |
| Token expirado/usado/inválido | `h1` **Não deu para confirmar este e-mail** · «Este link expirou ou já foi usado. Entre com a sua conta; se ainda não ativou, peça outro link ao entrar.» · **[Ir para Entrar]** → `/entrar` · **[Criar conta de novo]** → `/criar-conta` |
| Sem token | `h1` **Link incompleto** · «Abra o link do e-mail de novo.» · **[Ir para Entrar]** |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Rede/`5xx` | «Não consegui confirmar seu e-mail agora.» · **[Tentar de novo]** |
| Offline | «Confirmar e-mail precisa de conexão. Abra o link de novo quando a internet voltar.» · **[Tentar de novo]** |

## 7 · AV-07 · `/redefinir-senha` — Redefinir senha

| Estado | Texto |
|---|---|
| `title` | «Redefinir senha · Mestral RPG» |
| `h1` (carregando) | **Redefinir senha** · corpo «Conferindo o link…» (`aria-busy`) |
| Válido | `h1` **Redefinir senha** · apoio «Crie uma nova senha para a sua conta. Ao salvar, as outras sessões desta conta serão encerradas.» · Campo **Nova senha** (`autocomplete="new-password"` `minlength="10"` `enterkeyhint="send"`, ajuda «Pelo menos 10 caracteres. Pode ser uma frase.», [Mostrar]) · **[Salvar nova senha]** · ocupado «Salvando…» · sucesso → `/entrar?motivo=senha` |
| Senha <10 | «A senha precisa de pelo menos 10 caracteres.» (inline) |
| Sem token | `h1` **Link incompleto** · «Abra o link do e-mail de novo, ou peça um novo.» · **[Pedir novo link]** → `/esqueci-senha` · **[Voltar a entrar]** → `/entrar` |
| Token inválido/expirado/usado | `h1` **Este link não vale mais** · «Ele expirou ou já foi usado. Peça um novo link para criar a sua senha.» · **[Pedir novo link]** · **[Voltar a entrar]** |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Rede/`5xx` no envio | «Não consegui salvar a nova senha agora. Tente de novo em instantes.» (campo preservado) |
| Offline | «Redefinir senha precisa de conexão.» (com **[Tentar de novo]** no estado de carregamento do link) |

## 8 · AV-08 · `/primeiro-acesso` — Setup do 1º mestre (ajustes sobre o existente)

| Elemento | Texto |
|---|---|
| `title` | «Primeiro acesso · Mestral RPG» |
| Kicker | «Primeiro acesso» (**mudança**: sai «· 0 usuários`) |
| `h1` | **Sua mesa começa aqui** |
| Apoio | «Você é o primeiro a chegar: crie a conta de mestre. Depois a mesa guia convite → ficha → primeira rolagem.» |
| Campos | **Seu nome** · **E-mail** · **Senha** (ajuda «Pelo menos 10 caracteres. Pode ser uma frase.») · [Mostrar] (novo) |
| Ação | **[Criar conta de mestre]** · ocupado «Criando conta…» |
| Link | «Já tem uma mesa configurada?» [Entrar] |
| Erros | os mesmos de AV-02 (nome/e-mail/senha) |
| `409 setup_closed` | Toast «A mesa já está configurada — entre com sua conta.» → `/entrar?motivo=configurada` (existente) |
| Offline | «Para configurar a mesa, conecte-se à internet.» |

## 9 · AV-09 · `/convite/:token` e `/convite/:token/aceitar` (delta sobre o existente)

| Elemento | Texto (novo ou alterado) |
|---|---|
| Prévia — ações (sem sessão) | **[Aceitar convite]** (mantido) · [Já tenho conta — entrar] (mantido) |
| Prévia — com sessão | «Conectado como {nome} ({e-mail}).» + **[Entrar nesta mesa]** (mantido, `ADR-0012`) |
| Aceite — `h1` | **Entrar em «{campanha}»** (mantido) |
| Aceite — apoio | «O convite cria uma conta nova nesta mesa. Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».» |
| Aceite — campos | **Seu nome** · **E-mail** · **Senha** (ajuda «Pelo menos 10 caracteres. Pode ser uma frase.», [Mostrar] novo) |
| Aceite — ação primária | **[Aceitar convite e entrar]** (mantido) · ocupado «Entrando…» |
| Aceite — separador + alternativa | «ou» · **[Continuar com o Google]** (novo) |
| Aceite — `409 email_taken` | Cartão «**Este e-mail já tem conta no Mestral**» · «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» · **[Entrar]** → `/entrar?voltar=/convite/{token}` · [Copiar mensagem para o mestre] (mantido, último recurso) |
| Convite inválido | «Este convite não vale mais (expirou, foi usado ou foi revogado). Peça um novo link ao mestre.» · [Já tenho conta — entrar] (mantido) |
| Offline | «O convite precisa de conexão para ser conferido.» / «O aceite precisa de conexão.» (mantidos) |

## 10 · AV-10 · `/trocar-senha` — Trocar senha (conta autenticada)

| Elemento | Texto |
|---|---|
| `title` | «Trocar senha · Mestral RPG» |
| Kicker | «Sua conta · {nome}» |
| `h1` | **Trocar senha** |
| Apoio | «Confirme a senha atual e escolha a nova. Ao salvar, as outras sessões desta conta serão encerradas.» |
| Campos | **Senha atual** (`autocomplete="current-password"`) · **Nova senha** (`autocomplete="new-password"`, ajuda «Pelo menos 10 caracteres. Pode ser uma frase.», [Mostrar]) |
| Ação | **[Trocar senha]** · ocupado «Salvando…» |
| Erros | Senha atual vazia «Digite a senha atual.» · errada «Senha atual incorreta.» · nova <10 «A senha precisa de pelo menos 10 caracteres.» |
| Sucesso | Toast «Senha alterada. As outras sessões desta conta foram encerradas.» (existente) |
| Conta só-Google | `h1` **Trocar senha** · «Sua conta entra pelo Google e ainda não tem senha. Para criar uma, use «Esqueci minha senha» — mandamos um link no seu e-mail.» · **[Ir para Esqueci minha senha]** → `/esqueci-senha` |
| Offline | «Trocar senha precisa de conexão.» |

## 11 · E-mails (texto; HTML é do U3)

Veja a tabela completa em `02-fluxos-e-estados.md` §4. Pontos de copy:
- Remetente: «Mestral» `nao-responda@mestral-rpg.com.br`; sem reply-to.
- Sempre: «Se não foi você, ignore este e-mail.» no de senha; «Se não foi você, ignore este e-mail.» no de cadastro; e «serve uma vez só» + validade explícita (30 min / 24 h).
- Assuntos: «Confirme seu e-mail no Mestral» · «Você já tem conta no Mestral» · «Crie uma nova senha no Mestral».
- **Nunca** no e-mail: nome da mesa, nome de campanha, papel, dados de terceiros, tipo de login da conta (senha vs Google), existência de conta na frase de assunto.

## 12 · Textos que **saem** (estão no app atual)

| Onde estava | Texto | Motivo da saída |
|---|---|---|
| `Publicas.jsx:148` | «O Mestral não envia e-mail nem gera código de redefinição pelo mestre.» | deixou de ser verdade |
| `Publicas.jsx:144` | Link [Trocar senha] em `/entrar` | usuário sem sessão não troca senha; o link certo é [Esqueci minha senha] |
| `Publicas.jsx:67` | «Primeiro acesso · 0 usuários» | termo técnico; vira «Primeiro acesso» |
| `Publicas.jsx:189` | «Entrar para trocar a senha» em `/redefinir-senha` | `/redefinir-senha` agora é o link do e-mail; a tela autenticada foi para `/trocar-senha` |
| `03:287` / `02:763` | «Esqueci — preciso de um código do mestre» | código do mestre não existe desde o BF/S-01 (`ADR-0011:13`) |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> Fluxos e estados a que cada texto pertence
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Onde cada texto fica na tela, rótulos ARIA e ordem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> Opções abertas ao dono (rótulo do botão Google, domínio)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\ui-atual-auth.md
 -> Textos atuais e suas linhas
