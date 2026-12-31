# 03 · Copy PT-BR de mesa — telas, blocos, erros e e-mail da exclusão da conta

- **Card:** E1 · **Data:** 2026-12-30
- **Tom:** linguagem de mesa, não de software (`13-auth-ux\02-analysis\03-copy-pt-br.md` §0; `01-pesquisa.md:49`). «Você», voz ativa, frase curta, sem culpa, sem termo de API/segurança na cara do usuário. A conta é «sua conta»; a mesa é «mesa»; a pessoa é «mestre» ou «jogador»; o conteúdo é «personagens e fichas», «mensagens e rolagens», «notas, sessões e handouts».
- **Convenção:** `[texto]` = botão/link; «texto» = título/ajuda/mensagem; `{variável}` = dado do servidor ou digitado. `aria`: rótulo falado pelo leitor de tela. **[novo]** = string que ainda não existe no app; **[reescrito]** = ajuste de string existente.
- **Vocabulário fixo (usar sempre):** **Sua conta** (a tela) · **Excluir minha conta** (a ação) · **«Conta excluída»** (o que aparece no lugar do nome de quem saiu) · **Nada foi apagado** (a garantia em todo erro) · **Não tem volta** (a irreversibilidade). **Não usar:** «deletar», «excluir usuário», «conta de usuário», «apagar o perfil», «resetar», «desativar», «LGPD», «dados pessoais», «token», «endpoint», «API», «POST/DELETE», `401/403/409/429/500`, `snake_case`, «comitar».
- **Tudo aqui é final** exceto onde marcado **(aberto)** — as escolhas do dono estão em `08-decisoes-abertas.md`.

## 0 · Onde a ação aparece (rótulos de entrada)

| Onde | Elemento | Texto |
|---|---|---|
| `/campanhas` — cartão da conta (`Publicas.jsx:583-592`) | botão novo | **[Sua conta]** (antes de [Sair]) — `aria-label`: «Sua conta» **[novo]** |
| Ajuda → bloco «Conta» (`Ajuda.jsx:107-115`) | botão novo | **[Sua conta]** → `/conta` **[novo]** |
| `/conta` — bloco final | botão | **[Excluir minha conta]** → `/conta/excluir` **[novo]** |

## 1 · SC-01 · `/conta` — Sua conta

| Elemento | Texto |
|---|---|
| `title` (aba) | «Sua conta · Mestral RPG» |
| kicker | «Sua conta» |
| `h1` | **Sua conta** |
| Identidade | (cartão da conta existente: avatar + `{nome}` + `{e-mail}`) |
| «Como você entra» (linha de apoio, conforme o caso) | senha: «Você entra com e-mail e senha.» · só-Google: «Você entra com o Google.» · ambos: «Você entra com e-mail e senha e com o Google.» |
| Ação principal (única) | **[Trocar senha]** → `/trocar-senha` (48, secundário; conta só-Google segue o AV-10: a tela de trocar senha explica que ainda não há senha) |
| Voltar | [← Minhas campanhas] → `/campanhas` |
| Bloco final (perigo) — `h2` | **Excluir minha conta** |
| Texto do bloco | «Apaga sua conta, seus personagens e o que você escreveu nas mesas. **Não tem volta.**» |
| Botão do bloco | **[Excluir minha conta]** → `/conta/excluir` (destrutivo, 48, nunca primário; nunca é o primeiro controle da página) |
| Nota do bloco | «Antes de confirmar, mostramos exatamente o que é apagado e o que fica.» |
| Rodapé | «Privacidade: [Política de Privacidade] · [Termos de Serviço]» |
| Carregando | esqueleto do cartão — `aria-label` «Carregando sua conta» (`aria-busy`) |
| Erro de carga | título «Não consegui abrir sua conta» · texto «Tente de novo em instantes.» · **[Tentar de novo]** |
| Offline | «Abrir sua conta precisa de conexão.» + **[Tentar de novo]** |

## 2 · SC-02 · `/conta/excluir` — Excluir minha conta

| Elemento | Texto |
|---|---|
| `title` | «Excluir minha conta · Mestral RPG» |
| kicker | «Sua conta · {nome}» |
| `h1` | **Excluir minha conta** |
| Intro (logo abaixo do `h1`) | «Apaga a sua conta e o que é seu. **Não tem volta.** Veja com calma o que acontece antes de confirmar.» |
| Voltar | [← Sua conta] → `/conta` |
| Carregando | «Conferindo o que será apagado…» (`aria-busy`, bloco de esqueleto) |
| Erro de carga | título «Não consegui conferir o que será apagado» · texto «Nada foi apagado. Tente de novo em instantes.» · **[Tentar de novo]** |
| Offline na carga | «Conferir o que será apagado precisa de conexão. Nada foi apagado.» + **[Tentar de novo]** |

### 2.1 Bloco 1 — `h2` «O que é apagado» (sempre; é o que sai com a conta)

| Item | Texto |
|---|---|
| Conta | «**Sua conta:** seu nome, seu e-mail, sua senha e o acesso pelo Google.» |
| Aparelhos | «**Todos os aparelhos:** você sai de onde estiver conectado.» |
| Personagens | «**Seus personagens e fichas**, com os retratos.» |
| Biblioteca e convites | «**Sua biblioteca de NPCs** e os convites que você criou.» |
| Suas falas (jogador) | «**Suas mensagens, sussurros e rolagens** nas mesas em que você é jogador.» |
| Sussurros (sempre) | «Os sussurros com você são apagados dos dois lados — eles já expiravam em 30 dias.» |

### 2.2 Bloco 2 — `h2` «Suas mesas» (dinâmico, um cartão por vínculo; ordem: mestre primeiro, depois jogador, cada um por nome)

| Caso | Texto |
|---|---|
| **Jogador**, com personagem | «Em «{mesa}» você é **jogador**. Você sai da mesa; seu personagem **{nome do personagem}** sai das fichas; suas mensagens e rolagens saem do feed. A mesa continua com o mestre e os outros jogadores.» |
| **Jogador**, sem personagem | «Em «{mesa}» você é **jogador**. Você sai da mesa e suas mensagens e rolagens saem do feed. A mesa continua com o mestre e os outros jogadores.» |
| **Mestre**, há outros membros | «Em «{mesa}» você é **mestre** e há {N} outras pessoas. A mesa continua — fichas, notas, sessões, handouts e o feed ficam como estão — e o seu nome nesses lugares vira **«Conta excluída»**. Escolha quem passa a ser o mestre:» |
| — select | rótulo visível: «Quem passa a ser mestre em «{mesa}»» · opção vazia «— Escolha —» · opções: `{nome}` dos **outros** membros · erro inline (se tentar enviar sem escolher): «Escolha uma pessoa.» |
| — (se o mestre tem personagem) | «Seu personagem **{nome do personagem}** sai das fichas.» |
| **Mestre**, único membro | «Em «{mesa}» você é o **único membro**. A mesa inteira é apagada: fichas, notas, sessões, combate, convites e o feed.» |
| **Sem mesas** (nem mestre nem jogador) | «Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.» |
| **Última conta** (`onlyUser`) — faixa no topo do bloco | «Você é a única conta do Mestral. Depois de excluir, o app volta ao primeiro acesso — você pode criar outra conta quando quiser.» |
| Erro de exportação (dentro da mesa do mestre) | «Não consegui exportar «{mesa}» agora. Tente de novo.» |

### 2.3 Bloco 3 — `h2` «O que não é apagado»

| Item | Texto |
|---|---|
| Terceiros | «Os dados das outras pessoas nas mesas que continuam: as fichas delas, as mensagens, as notas e as sessões.» |
| Cópias | «As cópias de segurança do servidor: elas expiram sozinhas em até 90 dias e não servem para trazer sua conta de volta.» |
| Registros | «Não guardamos seu nome nem seu e-mail depois de excluir. Sobram só registros técnicos de funcionamento e segurança, sem os seus dados.» |
| Política | «Detalhes na [Política de Privacidade].» (`/privacidade`) |

### 2.4 Bloco 4 — `h2` «Quer guardar uma cópia antes?»

| Caso | Texto |
|---|---|
| Mesa em que é **mestre** (um botão por mesa) | «Em «{mesa}», você pode baixar a mesa inteira em JSON, como em Ajustes.» · botão **[Exportar «{mesa}» (JSON)]** (rota existente `GET /api/campaigns/:id/export`) |
| — (aviso sob o botão, uma vez) | «Não vão: sussurros, convites, senhas e códigos.» |
| Só **jogador** (nenhuma mesa de mestre) | «Suas mensagens e a sua ficha não têm download. Se quiser guardar algo, copie da Mesa ou da Ficha antes de excluir.» |
| Jogador **e** mestre | os botões das mesas de mestre + «Nas mesas em que você é jogador, suas mensagens e sua ficha não têm download — copie da Mesa ou da Ficha antes de excluir, se quiser guardar.» |
| Offline ao exportar | «Exportar precisa de conexão.» |
| `429` ao exportar | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Nota | «Baixar a cópia não exclui nada — a exclusão é só no botão lá embaixo.» |

### 2.5 Bloco 5 — `h2` «Confirmar a exclusão»

| Elemento | Texto |
|---|---|
| Frase de abertura | «**Não tem volta.** Para liberar o botão, confirme que é você e digite **EXCLUIR**.» |
| Campo A (conta **com senha**) | rótulo **Senha atual** · `type=password` `autocomplete=current-password` · botão interno [Mostrar]/[Ocultar] (`aria-label` «Mostrar senha»/«Ocultar senha», `aria-pressed`) · ajuda: «Sua senha atual.» |
| Campo A (conta **só-Google**) | rótulo **E-mail da conta** · `type=email` `inputmode=email` `autocomplete=off` `autocapitalize=none` `spellcheck=false` · ajuda: «Digite o e-mail da sua conta: **{e-mail}**.» |
| Campo B (sempre) | rótulo **Digite EXCLUIR** · `type=text` `autocomplete=off` `autocapitalize=characters` `spellcheck=false` · ajuda: «A palavra EXCLUIR, para você não excluir por engano.» |
| Linha «falta» (sempre visível quando algo falta; `role=status`) | «Falta: {lista}.» — itens possíveis, nesta ordem e ligados por « · »: «digitar a senha atual» · «digitar o e-mail da conta» · «digitar EXCLUIR» · «escolher quem passa a ser mestre em «{mesa}»» · «conferir de novo o que vai acontecer» (quando o impacto está obsoleto). Quando não falta nada, a linha fica **vazia** (sem texto). |
| Botão destrutivo (o único) | **[Excluir minha conta]** · ocupado: «Excluindo…» · `disabled` até não faltar nada · 48 px, largura total no 360 · `.ms-btn--destrutivo` |
| Botão seguro (antes no DOM) | **[Cancelar]** → `/conta` (secundário, 48) |
| Erro — senha errada (`401`) | inline no campo: «Senha atual incorreta.» |
| Erro — e-mail errado | inline no campo: «O e-mail não confere com esta conta.» |
| Erro — `EXCLUIR` errado (não deveria chegar ao servidor) | genérico: título «Não foi possível excluir» · texto «Confira a palavra EXCLUIR e tente de novo. Nada foi apagado.» |
| Erro — mesa mudou (`409`) | título «A mesa mudou» · texto «A mesa mudou desde que você abriu esta página. Nada foi apagado. Confira de novo o que vai acontecer.» · **[Conferir de novo]**; em caso de novo mestre inválido: «{Nome} não é mais membro de «{mesa}». Escolha outra pessoa.» |
| Erro — `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» (botão desabilitado até zerar) |
| Erro — `5xx`/rede | título «Não foi possível excluir» · texto «Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.» |
| Offline no envio | «Excluir sua conta precisa de conexão. Nada foi apagado.» |
| Sessão expirada (`401` de sessão) | redireciona para `/entrar?motivo=sessao` («Sua sessão expirou. Entre de novo para continuar.») — nada foi apagado |

**Proibido nesta tela:** qualquer frase que ameace ou culpe («você vai perder tudo se…» como ameaça; escreva o que acontece), «tem certeza?» em modal, «digite sua senha para continuar» sem dizer por quê, emoji, confete, contagem regressiva de «última chance», link de suporte inexistente.

## 3 · SC-03 · `/conta/excluida` — Conta excluída

| Elemento | Texto |
|---|---|
| `title` | «Conta excluída · Mestral RPG» |
| kicker | «Mestral» |
| `h1` | **Sua conta foi excluída** |
| Corpo 1 | «Apagamos sua conta e o que era seu. Você saiu de todas as mesas e de todos os aparelhos.» |
| Corpo 2 (só se veio da exclusão com `emailSent=true` e há e-mail em memória; some após F5) | «Se você ainda usa o e-mail {e-mail}, mandamos uma confirmação para lá.» |
| Corpo 3 (só se `onlyUser=true`; some após F5) | «Como esta era a única conta do Mestral, daqui em diante o app vai pedir o primeiro acesso.» |
| Corpo 4 (sempre) | «Não guardamos cópia para recuperar depois. Se quiser voltar, crie uma conta nova — ela começa vazia.» |
| Ação primária | **[Entrar]** → `/entrar` (48) |
| Ação secundária | «Quero criar outra conta» → `/criar-conta` (link, 44) |
| Rodapé | «[Licença e créditos]» → `/licenca` |

**Proibido aqui:** «sua conta foi excluída» seguido de qualquer botão que sugira desfazer; mostrar dados do usuário além do e-mail ecoado; pedir login para «confirmar».

## 4 · E-mail de confirmação de exclusão (conteúdo; layout do E2/E3)

| Campo | Texto |
|---|---|
| De | `Mestral <nao-responda@mestral-rpg.com.br>` |
| Para | o e-mail da conta no momento da exclusão |
| Assunto | «Sua conta no Mestral foi excluída» |
| Corpo | «Olá, {nome}.» / «Sua conta no Mestral foi excluída em {data} às {hora} (horário de Brasília).» / «Apagamos sua conta e o que era seu: personagens, mensagens, rolagens, notas e handouts; você saiu de todas as mesas e de todos os aparelhos.» / «As mesas das quais você era mestre passaram para outra pessoa, ou foram apagadas se eram só suas.» / «Não temos como recuperar a conta. Se quiser voltar, crie uma conta nova — ela começa vazia: https://mestral-rpg.com.br/criar-conta» / «Se você não pediu isso, avise o responsável pelo Mestral pelo canal de contato da Política de Privacidade: https://mestral-rpg.com.br/privacidade» |
| Rodapé | «Este e-mail foi enviado porque a conta {e-mail} foi excluída no Mestral. É uma mensagem automática — não responda.» |
| Regras | sem rastreio, sem imagens remotas, **sem token e sem link de retorno à conta**; só os dois links acima (URLs no domínio canônico, `dominio.md:12-15`); 1 mensagem, best-effort |

## 5 · Tabela de correspondência (chave → onde aparece)

| Chave | Onde |
|---|---|
| `SC01.*` | §1 |
| `SC02.bloco1..5` | §2.1–2.5 |
| `SC02.falta` | §2.5 «Linha falta» |
| `SC03.*` | §3 |
| `EMAIL.exclusao` | §4 |

## 6 · O que não pode aparecer (checagem rápida — base do ED-12)

`login`, `logout`, `delete`, `account`, `token`, `OAuth`, `callback`, `API`, `endpoint`, `401`, `403`, `409`, `429`, `500`, `invalid_*`, `transfer_*`, `snake_case`, «0 usuários», «usuário», «payload», «backup» (usar «cópias de segurança»), «LGPD» (usar «Política de Privacidade»), «comitar», «banco de dados».

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Vocabulário e tom herdados do U1 (AV-01…AV-10)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Onde cada string é usada (F-01…F-06) e a matriz de estados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md
 -> Estrutura e atributos dos campos/controles citados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md
 -> Linhas citadas (`Ajuda.jsx:107-115`, `Publicas.jsx:583-592`, `Legais.jsx:112,117-118`)
