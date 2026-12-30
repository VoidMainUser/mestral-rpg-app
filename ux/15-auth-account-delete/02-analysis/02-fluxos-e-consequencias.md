# 02 · O que acontece com cada dado, fluxos e estados — Excluir a própria conta

- **Card:** E1 · **Data:** 2026-12-30
- **Lê antes:** `01-onde-vive-e-mapa-telas.md` (SC-01…SC-03, rotas, API esperada).
- **Convenção:** `→` = navegação; `[ ]` = ação/toque; `(estado)` = estado da tela; *Itálico* = retorno imediato.
- **Regra de ouro (herdada do U1):** o servidor é a verdade; nada de «quase»; **erro nunca deixa estado pela metade** («Nada foi apagado» é literal); o que foi digitado não se perde em erro de rede/`5xx` (exceto a senha, que se re-digita); não existe exclusão sem confirmação completa.

## 0 · As sete regras do destino dos dados (decisão `[D]`)

| # | Regra | Por quê |
|---|---|---|
| R1 | **Identidade e dados pessoais somem sempre**: conta (nome, e-mail, hash da senha, vínculo Google, vínculos de login), **todas** as sessões, link pendentes (redefinição/verificação), convites criados, participações. | É o pedido do dono e o direito de eliminação (LGPD — `Legais.jsx:117`); o e-mail fica livre para uma conta nova. |
| R2 | **Personagens/fichas/retratos do usuário somem sempre** (em todas as mesas), e a biblioteca privada de NPCs e seus compartilhamentos. | São dele, em qualquer vínculo (`characters.owner_user_id … CASCADE`; `statblocks.owner_user_id … CASCADE` — `modelo-dados.md:56,70`). |
| R3 | **Jogador que sai**: a mesa continua para os outros; **mensagens, sussurros, rolagens** dele saem do feed; o **personagem** sai das fichas da mesa (e o vínculo no combate ativo é desfeito — `combatants.character_id ON DELETE SET NULL`, `modelo-dados.md:98`). | Ele não cede nada a ninguém; o pedido do dono lista mensagens/rolagens/fichas. |
| R4 | **Mestre e único membro**: a **mesa inteira** é apagada em cascata (fichas, notas, sessões, combate, convites, feed, uploads; arquivos de retrato após o commit — padrão de `DELETE /api/campaigns`). | Não há outro dono para a mesa (`03:313`; `referencia.md:45`). |
| R5 | **Mestre com outros membros**: é **obrigatório** escolher quem passa a ser mestre; a mesa **continua como está** (fichas dos outros, notas, sessões, handouts, feed, NPCs compartilhados); **o nome e o e-mail do antigo mestre somem de tudo** e a autoria vira **«Conta excluída»**. | Não apagar dado de terceiro; a mesa é a crônica do grupo; LGPD aceita anonimização (`Legais.jsx:117`). **DE-02** se o dono preferir apagar o conteúdo autoral. |
| R6 | **Nunca se apaga dado de terceiro**: fichas, mensagens, rolagens, notas e sessões dos outros; mesas que continuam; NPCs de outros donos. | Regra do pedido do dono e do ADR-0012 (limite de escopo de campanha). |
| R7 | **Não é «apagar por apagar» o que é operacional**: cópias de segurança (expiram em até 90 dias — `Legais.jsx:102`), registros técnicos **sem** nome/e-mail, e o `sussurro` já expira em 30 dias de qualquer forma (`housekeeping.js:115`). | Honestidade com o usuário e com a Política; o aviso diz isso. |

### 0.1 Matriz do destino dos dados (base do aviso e dos testes)

| Dado | Onde vive hoje `[V]` | Jogador (R3) | Mestre único (R4) | Mestre que transfere (R5) |
|---|---|---|---|---|
| Conta: nome, e-mail, senha (hash), login Google | `users`; identidades do U1/U4 | **apagada** | **apagada** | **apagada** |
| Sessões (todos os aparelhos) | `sessions` (`modelo-dados.md:52`) | **apagadas** | **apagadas** | **apagadas** |
| Convites que criou | `invites.created_by` (`:55`) | **apagados/revogados** | **apagados** | **apagados** |
| Participação na mesa | `memberships` (`:54`) | **removida** | **removida** (mesa apagada) | **removida** (mesa fica com o novo mestre) |
| Personagem + ficha + retrato | `characters`, `uploads` (`:56-57`) | **apagados** | **apagados** (mesa apagada) | **apagados** (só o personagem do mestre) |
| Biblioteca privada de NPCs + shares | `statblocks`, `statblock_shares` (`:70-71`) | **apagadas** | **apagadas** | **apagadas** |
| Mensagens (feed) | `events.type='message'` (`:103`) | **apagadas** | **apagadas** (mesa) | **ficam** na mesa; autor → «Conta excluída» |
| Sussurros (enviados/recebidos) | `events.visibility='whisper'` (`:103`) | **apagados** (dos dois lados) | **apagados** (mesa) | **apagados** (dos dois lados; já expiram em 30 dias) |
| Rolagens | `events.type='roll'`, `rolls` (`:58-59`) | **apagadas** | **apagadas** (mesa) | **ficam**; autor → «Conta excluída» |
| Notas, sessões, handouts | `notes`, `campaign_sessions`, `events.type='handout'` (`:72-73`) | n/a (jogador não cria) | **apagadas** (mesa) | **ficam**; autoria → «Conta excluída» |
| Combate (combatentes vinculados) | `combatants.character_id` (`:98`) | elo desfeito (`SET NULL`) | **apagado** (mesa) | elo do personagem do mestre desfeito; o resto fica |
| Feed/eventos restantes (eventos anônimos) | `events.actor_user_id` (`:103`) | os dele **saem** | tudo sai | os dele **ficam** com ator anulado |
| Uploads/retratos | `uploads` (`:57`) | arquivo apagado | arquivos apagados | arquivo do próprio personagem apagado |
| Memória local do aparelho | `localStorage`, cache, fila (`03:333`) | **limpa** (o mesmo do «Sair») | **limpa** | **limpa** |
| Cópias de segurança | `Legais.jsx:102` (até 90 dias) | expiram sozinhas | expiram sozinhas | expiram sozinhas |
| Registros técnicos de operação | `Legais.jsx:104` | sem nome/e-mail | sem nome/e-mail | sem nome/e-mail |

> **Para o U4 (fatos do esquema, não decisão de UI):** o `DELETE` em `users` **não** funciona hoje como cascata limpa: `events.actor_user_id` é `REFERENCES users(id)` **sem `ON DELETE`** (`modelo-dados.md:103`), `invites.used_by` idem (`:55`), `rolls.user_id NOT NULL` (`:59`). O U4 precisa de migração/rotina própria (anular `actor_user_id`/`used_by`, apagar ou anonimizar `rolls` conforme §0.1) — ver `03-dossiers\02-api-dados-e-legal-hoje.md` §3.

## 1 · Fluxos (6)

### F-01 · Entrar em «Sua conta» e chegar ao aviso · SC-01 → SC-02

- **Ator / pré:** pessoa autenticada (senha, Google ou ambos); rede.
- **Passos:** `/campanhas` (cartão da conta: avatar, nome, e-mail, **[Sua conta]**, [Sair]) ou `?` Ajuda → bloco «Conta» → **[Sua conta]** → *esqueleto do cartão enquanto `me`/`impact` respondem* → `/conta`: `h1` «Sua conta», identidade, «Como você entra: …», **[Trocar senha]** → `/trocar-senha`; no **fim** da tela, bloco «Excluir minha conta» com o texto «…Não tem volta.» e **[Excluir minha conta]** → `/conta/excluir`.
  1. Toque em [Sua conta] → `/conta` (foco no `h1`).
  2. Rola até o fim da página → bloco «Excluir minha conta» → [Excluir minha conta] → `/conta/excluir`.
- **SC-02 (aviso):** *carregando* «Conferindo o que será apagado…» (`aria-busy`) → `h1` «Excluir minha conta» + intro + 5 blocos (o que é apagado · **Suas mesas** (dinâmico) · o que não é apagado · «Quer guardar uma cópia antes?» · confirmar). Foco no `h1`.
- **Saídas:** [Sua conta] no topo (volta a `/conta`); [Cancelar] no bloco de confirmação → `/conta`; `voltar` do navegador.
- **Erros/estados:** SC-01 indisponível → alerta «Não consegui abrir sua conta agora.» + [Tentar de novo]; offline → «Abrir sua conta precisa de conexão.»; SC-02 indisponível → alerta «Não consegui conferir o que será apagado» + «Nada foi apagado. Tente de novo em instantes.» + [Tentar de novo]; offline → «Conferir o que será apagado precisa de conexão. Nada foi apagado.»; `401` em qualquer uma → `/entrar?motivo=sessao` (padrão global).
- **Cliques/taps:** 2 até o aviso (do hub). **Becos evitados:** sem sessão → login e volta (`?voltar=`); erro de carga tem [Tentar de novo]; o aviso não tem botão destrutivo no topo.

### F-02 · Conta com senha, jogador em uma ou mais mesas · SC-02 → SC-03

- **Ator / pré:** conta com senha (`hasPassword=true`); `memberships` só como `player` (ou vazio).
- **Passos (no fim do aviso):** bloco «Confirmar a exclusão»: **Senha atual** ([Mostrar]); campo **«Digite EXCLUIR»**; linha de estado «Falta: …»; [Cancelar] e [Excluir minha conta] (desabilitado).
  1. Digita a senha (ou cola).
  2. Digita `EXCLUIR` (maiúsculas, minúsculas ou com espaço nas pontas: aceita após `trim`+maiúsculas).
  3. Botão libera; linha «Falta: …» some (ou vira «Pode excluir.»? — não: **vazia**).
  4. [Excluir minha conta] → *botão «Excluindo…» desabilitado; campos travados; `aria-busy`*.
- **Sucesso:** `200 { deletedAt, emailSent }` → *cookies limpos, sessão revogada* → `navigate('/conta/excluida')` levando e-mail ecoado + `emailSent` + `onlyUser` em memória → SC-03 (F-06).
- **Efeitos no servidor:** R1–R3 e R6/R7 (`02` §0): conta, sessões, personagens, NPCs privados, convites, membership, suas mensagens/sussurros/rolagens; a mesa continua para os outros.
- **Erros:** senha errada (`401`) → «Senha atual incorreta.» inline no campo + foco; preserva o resto. `EXCLUIR` errado **não** gera erro: o botão só não libera (ver «falta»). `429` → «Muitas tentativas. Aguarde {N} s e tente de novo.» + botão desabilitado por N s. `409` (mesa mudou) → F-05. `5xx`/rede → alerta «Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.»; preserva e-mail?/EXCLUIR/escolha de mestre; **senha limpa** para re-digitar. Offline → «Excluir sua conta precisa de conexão. Nada foi apagado.»
- **Cliques/taps:** 1 (Excluir) + digitação. **Becos evitados:** nada é apagado antes do `200`; erro nunca some com o formulário.

### F-03 · Mestre com outros membros (transfere a mesa) — e misto (mestre numa, jogador noutra) · SC-02 → SC-03

- **Ator / pré:** `memberships` tem ao menos uma mesa com `role='gm'` e `memberCount > 1`.
- **Passos:** no bloco **«Suas mesas»** aparece, para cada mesa assim: «Em «{mesa}» você é mestre e há {N} outras pessoas. A mesa continua — com as fichas, as notas, as sessões, os handouts e o feed como estão — e o seu nome nesses lugares vira «Conta excluída». Escolha quem passa a ser o mestre:» + um **`<select>`** (rótulo visível «Quem passa a ser mestre em «{mesa}»») com opção vazia «— Escolha —» e os **outros membros** pelo nome (nunca o próprio; nunca papel; nunca e-mail).
  1. Escolhe alguém em cada select (se houver mais de uma mesa assim).
  2. Confirma a credencial (senha ou e-mail, conforme a conta) + digita `EXCLUIR`.
  3. [Excluir minha conta] → `POST` com `transfers: { "<campaignId>": "<newGmUserId>" }`.
- **Sucesso:** a mesa fica com o escolhido como `gm` (e você fora como membro); notas/sessões/handouts/feed/rolagens ficam, autoria do seu conteúdo vira «Conta excluída» (nome e e-mail anulado); seu personagem (se tinha «Minha ficha») é apagado. A outra mesa (se jogador) segue F-02. → SC-03.
- **Erros:** botão não libera **sem** a escolha em cada mesa → linha «Falta: escolher quem passa a ser mestre em «{mesa}».» e o select marcado com erro inline «Escolha uma pessoa.» se o `submit` for tentado. `409 transfer_invalid` (o escolhido saiu da mesa) → alerta «{Nome} não é mais membro de «{mesa}». Escolha outra pessoa.» + reabre a lista (F-05).
- **Cliques/taps:** 1 select por mesa + 1 (Excluir). **Becos evitados:** mesa com outros nunca é apagada por engano; sem escolha não há envio; o nome antigo não fica pendurado no feed/notas.

### F-04 · Mestre único da mesa · SC-02 → SC-03

- **Ator / pré:** ao menos uma mesa com `role='gm'` e `memberCount = 1` (`willDeleteCampaign=true`).
- **Passos:** bloco «Suas mesas»: «Em «{mesa}» você é o único membro. A mesa inteira é apagada: fichas, notas, sessões, combate, convites e o feed.» (sem select). Confirma credencial + `EXCLUIR` → [Excluir minha conta] → `POST` sem `transfers` para essa mesa.
- **Sucesso:** R1+R2+R4 — a mesa apaga em cascata (como `DELETE /api/campaigns`, `referencia.md:45`); arquivos apagados após o commit; nada dela aparece em `/campanhas` de ninguém. → SC-03.
- **Erros:** os mesmos de F-02; `409 transfer_required` se a mesa ganhou um membro entre a carga e o envio → alerta «A mesa «{mesa}» agora tem outra pessoa. Confira de novo quem recebe a mesa.» + [Conferir de novo].
- **Cliques/taps:** 1 + digitação. **Becos evitados:** o aviso diz «mesa inteira» e lista o que sai; não existe a opção «manter a mesa vazia» (uma mesa sem mestre é um beco).

### F-05 · Conta só-Google (e conta com Google + senha) · SC-02 → SC-03

- **Ator / pré:** `hasGoogle=true`; **só-Google** = `hasPassword=false`. Conta com os dois → vale a senha (F-02).
- **Passos (só-Google):** em «Confirmar a exclusão» **não** há campo de senha: há **E-mail da conta** (`type=email`, `autocomplete=off`, `inputmode=email`, `autocapitalize=none`, `spellcheck=false`) com a ajuda «Digite o e-mail da sua conta: **{e-mail}**.» + campo **«Digite EXCLUIR»**. **Nenhum redirect para o Google.** Confirmação local do e-mail (igual exato após `trim`+minúsculas). [Excluir minha conta] → `POST { confirm:'EXCLUIR', email }`.
- **Erros:** e-mail diferente (`401 email_mismatch` ou local) → «O e-mail não confere com esta conta.» inline + foco; `429`; `409`; `5xx`/rede (como F-02).
- **Por que sem re-auth Google:** ver `04` §2. **DE-03** dá ao dono a alternativa de re-autenticar no Google.
- **Cliques/taps:** 1 + digitação. **Becos evitados:** o campo de senha não aparece para quem não tem senha (não há «senha atual» que o usuário não conhece); o e-mail a digitar está na tela (não exige memorizar).

**Impacto obsoleto (`409`) — ramo de F-03/F-04/F-05 (mudou entre a carga e o envio):**
`409 transfer_required`/`transfer_invalid`/`membership_changed` → bloqueia o envio anterior; alerta (`role=alert`) no topo do bloco «Confirmar a exclusão»: «A mesa mudou desde que você abriu esta página. Nada foi apagado. Confira de novo o que vai acontecer.» + **[Conferir de novo]** → re-chama o impacto; a senha é limpada; EXCLUIR e escolhas válidas permanecem; escolhas inválidas voltam a «— Escolha —» com a mensagem inline.

### F-06 · Depois da exclusão: tela final, login de novo, conta nova, outros aparelhos · SC-03

- **SC-03 (`/conta/excluida`):** pública, sem sessão; `h1` «Sua conta foi excluída»; corpo com o que foi feito; se veio de F-02/F-03/F-04/F-05 leva em memória o **e-mail ecoado** e o `emailSent` → «Se você ainda usa o e-mail {e-mail}, mandamos uma confirmação para lá.»; se `onlyUser` → «Como esta era a única conta do Mestral, daqui em diante o app vai pedir o primeiro acesso.»; aviso «Não guardamos cópia para recuperar depois. Se quiser voltar, crie uma conta nova — ela começa vazia.»; **[Entrar]** (primário, → `/entrar`) e «Quero criar outra conta» (link, → `/criar-conta`).
- **F5 na SC-03:** sem o e-mail em memória → copy fica sem o eco (como AV-03/AV-05 do U1).
- **Outro aparelho conectado:** na próxima requisição autenticada, `401` → `/entrar?motivo=sessao` («Sua sessão expirou. Entre de novo para continuar.»); o WS da mesa fecha **4401** (revalidação a cada `publish` — ADR-0011:29). A tela que estava aberta não diz «conta excluída» — só a sessão expira (proposital: não vaza para quem pegou o aparelho emprestado).
- **Tentar entrar de novo com o mesmo e-mail:** `/entrar` → `401` genérico «E-mail ou senha não conferem. Confira e tente de novo.» (o mesmo de qualquer credencial errada — **nunca** «conta excluída»); **Google** → cria conta nova, vazia, e entra; **Esqueci minha senha** → resposta uniforme (AV-05) mas **nada** é enviado; **Criar conta** com o mesmo e-mail → fluxo normal (AV-02→AV-03→link) e nasce uma conta **vazia** (e-mail livre na hora).
- **E-mail de confirmação:** §5.

## 2 · Matriz de estados por tela

| Tela | Vazio | Carregando | Erro | Offline | `429` | Credencial errada | Ação bloqueada |
|---|---|---|---|---|---|---|---|
| **SC-01 `/conta`** | n/a (identidade sempre tem nome/e-mail) | esqueleto do cartão; `aria-busy` + «Carregando» | alerta «Não consegui abrir sua conta agora.» + [Tentar de novo] | «Abrir sua conta precisa de conexão.» + [Tentar de novo] | n/a | n/a | n/a (o bloco de excluir é só link) |
| **SC-02 `/conta/excluir`** | «Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.» (bloco «Suas mesas»); `onlyUser` → aviso da última conta | «Conferindo o que será apagado…» (`aria-busy`) + esqueleto dos blocos; no envio «Excluindo…» + campos travados | carga: «Não consegui conferir o que será apagado. Nada foi apagado.» + [Tentar de novo]; `409`: alerta + [Conferir de novo]; `5xx`: «Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.» | carga: «Conferir o que será apagado precisa de conexão. Nada foi apagado.» + [Tentar de novo]; envio: «Excluir sua conta precisa de conexão. Nada foi apagado.» | «Muitas tentativas. Aguarde {N} s e tente de novo.»; botão `disabled` até zerar | senha: inline «Senha atual incorreta.» + foco; e-mail: inline «O e-mail não confere com esta conta.» + foco | botão desabilitado com razão dita: «Falta: {lista}» — digitar EXCLUIR · senha atual/e-mail · escolher quem passa a ser mestre em «{mesa}» |
| **SC-03 `/conta/excluida`** | sem memória → versão sem e-mail; `onlyUser` ausente → versão sem a linha do primeiro acesso | n/a (é estática) | n/a | n/a (página pública estática; sem ação de rede) | n/a | n/a | n/a |

**Transversal de rede:** SC-01 e SC-02 **não** são cacheadas para sessão (como as telas de auth — U1 §2); o shell do PWA pode render e a ação diz «precisa de conexão»; **nada enfileira** (nem a exclusão, nem o export). Nenhum spinner infinito: falha de rede vira erro com saída em ≤ 10 s (`[D]`; timeout do cliente no U4).

## 3 · Tabela de saídas (prova de «sem beco», base do ED-14)

| Estado | Saída nomeada |
|---|---|
| SC-01 erro/offline | [Tentar de novo] · ← Minhas campanhas |
| SC-01 sem sessão | `/entrar?voltar=/conta` |
| SC-02 carga erro/offline | [Tentar de novo] · ← Sua conta |
| SC-02 sem sessão | `/entrar?voltar=/conta/excluir` |
| SC-02 sem mesas | bloco «Suas mesas» neutro + seguir para a confirmação |
| SC-02 senha errada | campo com inline + foco (corrige e reenvia) |
| SC-02 e-mail errado (só-Google) | campo com inline + foco |
| SC-02 `EXCLUIR`/mestre faltando | «Falta: …» + o próprio campo/select (não é erro; é pré-condição) |
| SC-02 `409` (mesa mudou) | [Conferir de novo] (recarrega o impacto) |
| SC-02 `429` | botão libera ao zerar a contagem; [Cancelar] |
| SC-02 `5xx`/rede | [Excluir minha conta] de novo (mesmos campos) · [Cancelar] |
| SC-02 export com erro | alerta «Não consegui exportar «{mesa}» agora. Tente de novo.» + [Tentar de novo] — a exclusão não depende do export |
| SC-03 | [Entrar] → `/entrar` · «Quero criar outra conta» → `/criar-conta` |
| Outro aparelho/aba | `/entrar?motivo=sessao` → [Entrar] |

## 4 · E-mails transacionais (conteúdo mínimo; o layout é do E2/E3)

| E-mail | Quando | Assunto | Conteúdo | Link |
|---|---|---|---|---|
| Confirmação de exclusão (novo) | **depois** do commit da exclusão, para o e-mail da conta; 1×; sem `Reply-To`; remetente «Mestral `nao-responda@mestral-rpg.com.br`» (domínio canônico — `dominio.md:12-15`) | «Sua conta no Mestral foi excluída» | «Olá, {nome}. Sua conta no Mestral foi excluída em {data} às {hora} (horário de Brasília). Apagamos sua conta e o que era seu: personagens, mensagens, rolagens, notas e handouts; você saiu de todas as mesas e de todos os aparelhos. As mesas das quais você era mestre passaram para outra pessoa, ou foram apagadas se eram só suas. Não temos como recuperar a conta. Se quiser voltar, crie uma conta nova — ela começa vazia. Se você não pediu isso, avise o responsável pelo Mestral pelo canal de contato da Política de Privacidade.» | `https://mestral-rpg.com.br/criar-conta` · `https://mestral-rpg.com.br/privacidade` |

Regras: sem rastreio/abertura, sem imagens remotas, **sem token e sem link de recuperação**; o envio é **best-effort** — se falhar, a exclusão continua feita e a resposta devolve `emailSent:false`; a tela final só fala do e-mail quando `emailSent:true`; o e-mail não fica guardado para reenvio (o endereço não existe mais na conta). **Dependência:** serviço de e-mail (U1 D-02/DMARC — `dominio.md:49`) e o **canal de contato** (DE-05). **`[NV]`** entregabilidade.

## 5 · O que muda nas outras pontas (registro para U4/E3)

- **Política de Privacidade (`Legais.jsx:112,117,118`):** §6 hoje manda «usar o canal de contato abaixo» e §7 diz que dá para «corrigir nome e e-mail e trocar senha» — passam a citar o **autoatendimento** (`Sua conta → Excluir minha conta`), o prazo imediato, as cópias (90 dias) e o novo destino; o canal de contato segue pendente (DE-05). Fora do meu escopo de escrita (`app\`), fica como requisito do U4.
- **Termos de Serviço (`Legais.jsx:159`):** a frase «para pedir o encerramento da conta e a exclusão dos dados, veja a Política de Privacidade» pode apontar para o mesmo lugar.
- **Ajuda (`Ajuda.jsx:107-115`):** delta de [Sua conta] → `/conta` (`01` §4.2).
- **`/campanhas`:** delta de [Sua conta] no cartão da conta (`01` §4.2).
- **`/trocar-senha`:** sem delta.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md
 -> Textos exatos de cada bloco, erro e e-mail
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md
 -> Justificativa da confirmação, da ausência de carência e dos efeitos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md
 -> Critérios testáveis derivados destes fluxos (ED-15…ED-21, ED-30…ED-36)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> Esquema, cascatas, retenções e textos legais que fundamentam §0 e §4
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> ADR-0011 (sessão/WS 4401), ADR-0012, U1 §0/§2, `08` AC-140
