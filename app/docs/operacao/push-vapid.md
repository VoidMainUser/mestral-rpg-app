# Operação — Web Push (VAPID): checklist do dono

- **Card:** PU4 · **Data:** 01/01/2027 · **Contrato:** `app\docs\fase-b\contrato-api.md` §11 · **Código:** `app\server\src\push.js`
- **Regra de ouro:** as três variáveis VAPID são **segredos** e nunca aparecem em doc, commit, log ou chat. Este arquivo lista os comandos **sem valores**.

## 1 · O que o recurso precisa

| Variável | Formato | Onde vive |
|---|---|---|
| `VAPID_PUBLIC_KEY` | base64url, 87 caracteres (ponto P-256 não comprimido, 65 bytes) | `fly secrets` |
| `VAPID_PRIVATE_KEY` | base64url, 43 caracteres (32 bytes) | `fly secrets` |
| `VAPID_SUBJECT` | `mailto:<e-mail de contato>` ou `https://<url do site>` | `fly secrets` |

- **Sem os três** (ou com valor inválido) o recurso fica **DESLIGADO**: o boot não quebra, loga `push.disabled` (ou `config_warning` com `issue` quando há configuração parcial pareada inválida) e `GET /api/push/status` responde `configurado:false, vapidPublicKey:null`.
- Pública e privada têm de ser **geradas juntas** (o par). A pública também é entregue ao navegador por `GET /api/push/status` (não vai para o bundle). A privada nunca sai do servidor.

## 2 · Gerar o par de chaves (na sua máquina, não no servidor)

```bash
npx web-push generate-vapid-keys
```

Saída: duas linhas — `Public Key:` e `Private Key:`. Copie cada uma para o comando abaixo **no mesmo terminal** (não cole em arquivo, issue, chat nem commit).

## 3 · Gravar os secrets no Fly (comandos exatos, sem valores)

Opção A — um comando (troque os três `<...>` pelos valores gerados; o subject pelo seu e-mail de contato):

```bash
flyctl secrets set -a mestral-rpg VAPID_PUBLIC_KEY="<publicKey>" VAPID_PRIVATE_KEY="<privateKey>" VAPID_SUBJECT="mailto:<seu-email>"
```

> **Não copie um `***`**: `***` aqui é só máscara de doc (e, se colado, o `*` literal reprova `invalid_private_key` e **desliga** o recurso com os 3 secrets aparentemente gravados). No comando acima troque os três `<...>` pelos valores reais: `VAPID_PUBLIC_KEY="<cole-aqui>"`, `VAPID_PRIVATE_KEY="<cole-aqui>"`, `VAPID_SUBJECT="mailto:<seu-email>"`.

Opção B — um por vez (pede o valor por stdin e não fica no histórico do shell):

```bash
flyctl secrets set -a mestral-rpg --stage VAPID_PUBLIC_KEY
flyctl secrets set -a mestral-rpg --stage VAPID_PRIVATE_KEY
flyctl secrets set -a mestral-rpg --stage VAPID_SUBJECT
flyctl secrets deploy -a mestral-rpg
```

- O `VAPID_SUBJECT` precisa começar com `mailto:` (com `@` no endereço) **ou** ser uma URL `https://`. Qualquer outra coisa desliga o recurso.
- Gravar um secret no Fly já reinicia as máquinas; `flyctl secrets deploy` só é necessário na Opção B (com `--stage`).

## 4 · Conferir (nunca imprimir valores)

```bash
flyctl secrets list -a mestral-rpg          # SÓ os nomes: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT
flyctl logs -a mestral-rpg | grep -E "push\.|config_warning"   # boot: sem `push.disabled` e sem `config_warning` = ligado
```

Depois de entrar no app, abra Sua conta → Notificações: o bloco não deve mostrar «As notificações estão indisponíveis no momento» (variante G = servidor com `configurado:false`). A checagem técnica é `GET /api/push/status` autenticado → `configurado:true` e `vapidPublicKey` preenchida.

## 5 · Rotacionar (trocar o par)

1. Gere um par novo (`npx web-push generate-vapid-keys`).
2. Regrave os dois secrets da chave em um único `flyctl secrets set` (secao 3, Opção A) — trocar só um lado quebra o envio.
3. **As assinaturas existentes deixam de valer** (o `applicationServerKey` do navegador era a chave antiga): cada aparelho precisa reassinar. O servidor limpa as assinaturas que responderem `404`/`410`; o cliente re-sincroniza quando a permissão está dada e o usuário aciona «Ativar» (o `total` pode continuar > 0 até o próximo envio falhar — em dúvida, peça «Desativar nos outros aparelhos» e reassine).

## 6 · Desligar o recurso

```bash
flyctl secrets unset -a mestral-rpg VAPID_PUBLIC_KEY VAPID_PRIVATE_KEY VAPID_SUBJECT
```

O boot segue normal; `GET /api/push/status` passa a responder `configurado:false` e nenhum push é enviado. As assinaturas guardadas em `push_subscriptions` ficam inertes (podem ser reutilizadas se o mesmo par voltar).

## 7 · Opcionais (env comum, não são segredo)

| Variável | Padrão | Efeito |
|---|---|---|
| `PUSH_MAX_PER_USER_PER_MINUTE` | `20` | teto de envios por usuário por minuto (acima disso o aviso é descartado e loga `push.skipped`) |
| `PUSH_VEZ_DEDUPE_SECONDS` | `30` | janela do dedupe de «É sua vez» por (combate, rodada, combatente, usuário); `0` desliga |
| `PUSH_TTL_SECONDS` | `600` | TTL da mensagem no serviço de push (se o aparelho estiver offline nesse prazo, o serviço descarta) |
| `PUSH_ALLOWED_HOSTS` | lista padrão | sufixos de host aceitos em `POST /api/push/subscriptions` (separados por vírgula; `*` desliga a restrição). Padrão: `fcm.googleapis.com`, `push.apple.com`, `push.services.mozilla.com`, `notify.windows.com` |
| `PUSH_RETENTION_DAYS` | `7` | dias que uma assinatura **revogada** fica retida (`revogado:true` no status) antes de o housekeeping apagar a linha; `0` = expurgo imediato |
| `PUSH_MAX_SUBSCRIPTIONS_PER_USER` | `10` | teto de assinaturas **ativas** por usuário; ao passar do teto (POST de um endpoint novo), a ativa mais antiga (`created_at ASC, id ASC`) vira `revogado:true` — determinístico. As revogadas retidas ficam limitadas ao teto (as mais antigas por `revoked_at` são apagadas), então a tabela fica em até `2 × teto` linhas por usuário e `GET /api/push/status` (`itens`) nunca devolve mais que isso |

## 8 · O que fica no banco

- `push_subscriptions`: `id`, `user_id`, `endpoint` (único), `p256dh`, `auth`, `created_at`, `last_seen_at`, `revoked_at`. Excluir a conta apaga em cascata. `404`/`410` do serviço de push apaga a linha.
- `notification_prefs`: `user_id`, `convites`, `vez`, `sessao` (0/1, `DEFAULT 0`), `updated_at`. **Sem linha = nenhum tipo ligado** (o usuário só passa a receber depois de gravar as preferências no `PUT /api/push/prefs` — o `POST /subscriptions` não grava prefs). No logout, o cliente pode mandar `{ pushId }` no `POST /api/auth/logout` e a assinatura daquele aparelho é revogada na mesma requisição. Assinatura revogada fica retida 7 dias (`PUSH_RETENTION_DAYS`) e depois o housekeeping expurga a linha (vira "ausente").
- `GET /api/push/status`: `prefs:null` sem linha; `aparelhos.total` = ativas (≤ teto, padrão 10); `aparelhos.itens` lista ativas e revogadas com `revogado` (`true` = desativada pelo usuário **ou** expulsa pelo teto de assinaturas; id fora da lista = apagada por `404`/`410`), limitado a `2 × teto` (padrão 20).
- Logs nunca trazem `endpoint`, `p256dh`, `auth` nem as chaves VAPID — no máximo `subscription_id`, `tipo` e `status`.

## 9 · Diagnóstico rápido

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `/api/push/status` → `configurado:false` e log `push.disabled` | nenhum secret VAPID gravado | seção 3 |
| log `config_warning` com `push:true, issue:"invalid_private_key"` (ou `invalid_public_key`/`invalid_subject`) | valor gravado truncado/trocado ou subject sem `mailto:`/`https://` | regravar o par (seção 3) |
| log `push.subscription_removed` | o serviço de push respondeu `404`/`410` (aparelho desinstalou/limpou o navegador) | nada: a linha foi apagada; o cliente reassina ao ativar |
| log `push.failed` com `status: 429/5xx` | serviço de push limitou/instável | nada: sem retry por desenho; o próximo evento tenta de novo |
| usuário não recebe | prefs nunca definidas (sem linha = **nenhum tipo ligado**), tipo desligado nas prefs, sem aparelho ativo, online na campanha, ou dentro do dedupe de 30 s | conferir em Sua conta → Notificações (ou `GET /api/push/status`: `prefs:null` = nada ligado) |
