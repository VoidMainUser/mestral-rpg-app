# 08 · Privacidade e LGPD — consentimento, finalidade, dados, retenção, texto da Política e nota para ADR

- **Card:** PU1 · **Data:** 2026-12-31 · **Base:** `Legais.jsx` (Privacidade §1–§8, `VIGENCIA` `:15`), `ADR-0009` (tema no dispositivo), `ADR-0011` (sessão), `ADR-0019` (exclusão), `ADR-0020` (convite/token), `01` §4 (rotas/contrato), `03` §3 (payloads).
- **Fronteira:** esta pirâmide **não** altera `Legais.jsx` nem `decisoes\`. Entrega o texto pronto e a nota para a ADR; a aplicação é do PU5 (texto) e do PU4/arquiteto (ADR).

## 1 · Base e consentimento

- **Base legal:** consentimento (Lei 13.709/2018, art. 7º, I) para o envio de notificações — o tratamento não é necessário para executar o contrato, é um extra. O consentimento é **específico** (3 finalidades descritas, cada uma desligável), **informado** (o bloco e o banner dizem o que será avisado) e **livre** (nada bloqueia a mesa; «Agora não» não tem custo).
- **Como o consentimento se dá:** por dois atos explícitos, ambos por clique: (a) **permissão do navegador** (`Notification.requestPermission` a partir do interruptor-mestre ou do banner — nunca no boot); (b) **assinatura do aparelho** (`pushManager.subscribe` + `POST /api/push/subscriptions`) + **escolha do que receber** (`PUT /api/push/prefs`). O clique no interruptor «Receber notificações neste aparelho» ou em «Ativar avisos» é, ele mesmo, o ato de consentimento — não há caixa pré-marcada, nem consentimento implícito, nem «ativado por padrão».
- **Registro:** `push_subscriptions.created_at` (quando consentiu naquele aparelho) e `notification_prefs.updated_at` (quando mudou o que quer receber). Não é necessário um campo `consented_at` separado. Sem consentimento não há linha — a ausência é a prova de que nunca ativou **e** significa **nenhum tipo ligado** (`GET /api/push/status` devolve `prefs: null`; nada é enviado — REV24-01).
- **Retirada:** a qualquer momento em `Sua conta → Notificações` — desligar este aparelho (imediato, inclusive offline) ou «Desativar nos outros aparelhos»; ou desinstalando o app/limpando os dados do site; ou sair da conta (cancela a assinatura local, F-13). A retirada **não** afeta a conta nem a mesa e não é condicionada (não há «para continuar, ative»).
- **Menores/dados sensíveis:** não há segmentação por conteúdo sensível; a campanha é o único contexto. Nenhum aviso contém conteúdo do feed (sussurro, mensagem, nota, ficha).

## 2 · Finalidade (por tipo)

| Tipo | Finalidade | Dado do evento no payload |
|---|---|---|
| `convites` | Avisar quem convidou que a pessoa entrou na mesa | nome da campanha, nome de quem entrou |
| `vez` | Avisar o dono do personagem que é o turno dele no combate | nome da campanha, nome do personagem, rodada |
| `sessao` | Avisar os membros que o mestre marcou ou alterou uma sessão | nome da campanha, título e data da sessão |

Nada além disso é coletado nem derivado (sem métricas de abertura, sem rastreio, sem publicidade — coerente com `Legais.jsx:69`).

## 3 · Dados guardados, onde e por quem

| Tabela (proposta PU4) | Campos | Para que | Observação de minimização |
|---|---|---|---|
| `push_subscriptions` | `id`, `user_id`, `endpoint` (único), `p256dh`, `auth`, `created_at`, `last_seen_at`, `revoked_at` | Saber para onde entregar e permitir desligar | `endpoint`/`p256dh`/`auth` são **credenciais de entrega** do navegador: nunca em log, nunca em resposta de API (`GET /api/push/status` devolve só `id`, `criadoEm`, `ultimoUsoEm`), nunca em export | 
| `notification_prefs` | `user_id`, `convites`, `vez`, `sessao`, `updated_at` | Lembrar o que a pessoa quer receber (vale para todos os aparelhos) | Booleans + data; nada de histórico |
| **Não guardado no v1** | `user_agent` (DP-09), IP, localização | — | Minimização: não é exibido para ninguém |

- **Subprocessadores novos (o caminho da entrega):** o Mestral **não** envia direto ao aparelho — entrega ao **serviço de push do navegador**, que é de terceiros: **Google (FCM)** no Chrome/Chromium/Android (também Brave, Opera e demais Chromium), **Mozilla (autopush)** no Firefox, **Apple (APNs)** no Safari/iOS/iPadOS e **Microsoft (WNS)** no Edge do Windows (REV24-11). O conteúdo do payload vai **cifrado de ponta a ponta** até o navegador (RFC 8291; o serviço de push não lê título/corpo), mas o serviço processa o `endpoint` e o metadado de entrega. Isso precisa aparecer na Política (§4).
- **Retenção:**
  - assinatura que responde `404`/`410` no envio → **apagada na hora** (PU4);
  - assinatura desligada pela usuária → `revoked_at` e apagada pelo housekeeping em **7 dias** (mesma janela das sessões revogadas — `Legais.jsx:112`; ou imediatamente, se o PU4 preferir — a UX não depende); enquanto a linha revogada existir, `GET /api/push/status` a devolve **só para o próprio usuário** com `revogado:true` (é o sinal que impede a re-assinatura automática de outro aparelho — REV24-04);
  - **exclusão da conta** (E1, ADR-0019) → `push_subscriptions` e `notification_prefs` saem **em cascata** (`ON DELETE CASCADE` em `user_id`);
  - logs: sem `endpoint` inteiro e sem chaves (só id de assinatura e prefixo de host, no máximo).
- **Onde ficam:** banco SQLite do Mestral no Fly.io (Virgínia, EUA) — como o resto (`Legais.jsx:96`).

## 4 · Direitos (LGPD) e como se exercem
- **Revogação do consentimento:** `Sua conta → Notificações` (desligar este aparelho, desativar outros), sem formulário e sem contato.
- **Acesso/portabilidade:** os dados guardados são os três campos acima; não há export específico (não são conteúdo da mesa) — o `GET /api/push/status` mostra o que existe (aparelhos e preferências).
- **Eliminação:** desligar apaga; excluir a conta apaga em cascata; a assinatura revogada expira em 7 dias.
- **Informação sobre compartilhamento:** a Política (§4) lista os serviços de push do navegador.
- **Contato do responsável:** segue o `CONTATO_PENDENTE` (`Legais.jsx:16`) — **não** inventar endereço.

## 5 · Texto proposto para a Política de Privacidade (`Legais.jsx`) — pronto para o PU5

> **Regra de aplicação:** inserir os blocos abaixo nos lugares indicados, literalmente (negrito e parênteses como no arquivo atual), e subir `VIGENCIA` (`Legais.jsx:15`) para a data do deploy (DP-10). **Não** alterar mais nada da Política; os Termos não mudam.

**(a) §1 «Quais dados guardamos» — novo `h3` depois de «Preferências locais» e antes de «Segurança e operação»:**

```
<h3 className="ms-cartao__meta">Notificações (push)</h3>
<p className="ap-p">Se você ativar as notificações, guardamos no servidor um código de inscrição do seu navegador para receber os avisos (endereço e chaves públicas de entrega, criados pelo próprio navegador), a data em que você ativou e a data do último uso, além das suas escolhas do que quer receber (qual é a sua vez no combate, sessão marcada pelo mestre e convite aceito). Esses dados servem só para entregar os avisos e não permitem ler o seu conteúdo. Desligar as notificações apaga essa inscrição; as desligadas são removidas em até 7 dias, e excluir a sua conta apaga tudo isso junto.</p>
```

**(b) §2 «Para que usamos» — acrescentar ao fim do parágrafo existente (`Legais.jsx:86`):**
«Se você ativar as notificações no seu navegador, usamos a sua inscrição para avisar sobre a sua mesa: quando o turno do combate chegar ao seu personagem, quando o mestre marcar ou mudar uma sessão e quando alguém que você convidou entrar na mesa. Esses avisos são opcionais e você pode desligá-los quando quiser.»

**(c) §4 «Onde ficam» — acrescentar aos subprocessadores (depois de Resend, `Legais.jsx:100`):**
```
<li><b>Serviços de notificação do navegador</b> — Google (Chrome e Android), Mozilla (Firefox), Apple (Safari e iPhone/iPad) e Microsoft (Edge no Windows): só quando você ativa as notificações. Eles entregam o aviso ao seu aparelho; o conteúdo viaja cifrado até o seu navegador e o serviço não lê o texto.</li>
```

**(d) §7 «Seus direitos (LGPD)» — acrescentar após «…e exportar o conteúdo das campanhas das quais é mestre pelo próprio app.» (`Legais.jsx:118`):**
«As notificações podem ser desligadas a qualquer momento em **Sua conta → Notificações** (neste aparelho ou nos outros), sem afetar a sua conta nem a sua mesa — isso retira o consentimento para esse envio.»

**(e) Tabela do §1, «Preferências locais» (`Legais.jsx:79`)** — nota: o texto atual continua verdadeiro (tema/splash/cópia offline não vão ao servidor); as chaves do push no `localStorage` (id da assinatura, dispensa do banner) são técnicas e não precisam ser listadas. Opcional (P1): acrescentar «Também fica gravado no aparelho o controle de dispensa do convite de notificações.»

## 6 · Riscos jurídicos e mitigação
| Risco | Mitigação |
|---|---|
| Notificar sem consentimento (ex.: assinar sozinho no boot) | Só assina por clique e só re-assina quem já tinha `ativou='1'` **e** `mestral.push.id` presente (reparo, não consentimento novo; R-PU1b-01) |
| Finalidade vaga | Finalidade por tipo (§2) + descrição de cada tipo na própria tela (`03` §1) |
| Compartilhamento não declarado (serviço de push) | Item (c) do §5 |
| Retenção indefinida | 404/410 apaga na hora; revogada em 7 dias; conta excluída em cascata |
| Vazamento por log | Nunca logar `endpoint` inteiro nem `p256dh`/`auth`/VAPID (contrato do PU4) |
| Conteúdo privado na notificação | Tipos sem conteúdo do feed; sussurro/mensagem fora do v1 (DP-01) |

## 7 · Nota curta para o U4 / ADR (proposta: **ADR-0024 — Web Push**, próximo número livre — conferir ao criar)

- **Título proposto:** «ADR-0024 — Notificações push (Web Push): consentimento por aparelho, 3 tipos da conta, VAPID, envio somente fora do app e 404/410 apaga».
- **Decisões a registrar:**
  1. Web Push padrão W3C + VAPID (`VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT` por env; ausência = desligado, `configurado:false`, nada quebra).
  2. Service worker existente ganha `push` e `notificationclick`; **não** se cria segundo SW nem se toca no ciclo de update.
  3. Consentimento por aparelho (`push_subscriptions`) e tipos por conta (`notification_prefs`: `convites`, `vez`, `sessao`, **`DEFAULT 0`**): linha ausente = **nenhum tipo ligado** (`GET /status` devolve `prefs: null`; o despachante não envia); a linha nasce no primeiro `PUT /api/push/prefs` (ver `01` §6).
  4. Disparo nos eventos já existentes (aceite de convite; `combat` → combatente atual do usuário; `session` created/updated) — best-effort, nunca reverte a ação; **não** envia ao ator, nem a quem está online na campanha, nem a quem desligou o tipo.
  5. 404/410 → apagar assinatura; revogação (`revoke-others`/`DELETE`/logout) → `revoked_at` mantido até a retenção (7 dias), exposto como `aparelhos.itens[].revogado` no `GET /status` do próprio usuário; sem retry infinito; limite por usuário; nunca logar chaves/endpoint. **Logout** (`POST /api/auth/logout`) aceita `{ pushId }` e revoga essa assinatura na mesma requisição autenticada.
  6. Dados: `endpoint`, `p256dh`, `auth`, datas, `revoked_at`; sem `user_agent` no v1; retenção 7 dias para revogadas; cascata na exclusão da conta (ADR-0019).
  7. Privacidade: subprocessadores de push declarados na Política (Google/Mozilla/Apple/**Microsoft** — Edge no Windows); payload sem conteúdo do feed; base legal = consentimento (art. 7º, I, LGPD).
  8. Fora do escopo: quiet hours, lembretes agendados, sussurro/mensagem, convite recebido (segue só e-mail), lista de aparelhos (SES1), `user_agent`.
- **Relação com ADRs existentes:** revisa o «push fora de escopo» de `arquitetura.md:29, 316`; não altera ADR-0009 (tema continua local), ADR-0011 (sessão), ADR-0019 (exclusão ganha mais uma tabela em cascata), ADR-0020 (token continua em hash — por isso `convite recebido` fica no e-mail).
