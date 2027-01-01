# 09 · Handoff — PU2 (UI), PU3 (artefatos), PU4 (backend) e PU5 (web)

- **Card:** PU1 · **Data:** 2026-12-31 · **Base:** `01`–`08` desta pirâmide. Este arquivo é o resumo operacional; em conflito com L2, a L2 vence.

## 1 · Para o PU2 · UI Designer (`ux\27-push-ui\`)

**Telas/estados a desenhar (360×800 primeiro; 1280×720; 2 temas):**
1. **NP-01 — bloco «Notificações» em `/conta`**, 9 variantes: A (default), B (ativo), C (granted sem assinatura), D (bloqueado, recolhido e expandido), E (sem suporte), F (iOS sem PWA), G (indisponível), H (carregando), I (erro/offline/429). Estrutura e textos: `04` §2 e `03` §1.
2. **NP-02 — banner contextual** nos 3 momentos (PM-1 Convites, PM-2 Combate, PM-3 Caderno → Sessões) + estado bloqueado inline + estado de erro; 360 (botões empilhados) e 1280 (lado a lado).
3. **NP-03 — notificação do SO**: 4 payloads (vez, sessão marcada, sessão alterada, convite aceito) com o texto do `03` §3; `icon-192.png`; badge monocromático (P1 — pode ser tratado como peça nova).
4. **NP-04 — aterrissagem**: não é tela nova; basta a nota de destino por tipo (`01` NP-04) e o caso de sessão expirada (já desenhado em M2/CM-05).
5. **NP-05 — faixa «parou de receber»** na campanha, 360 e 1280, com [Reativar] e [×].

**Componentes novos (numeração fica com o PU2; o DS tem C1–C70 — 69 componentes, sem o C53 — `ux\05-design-system\README.md:27,92`; os últimos usados foram C66–C70 do IB2/IB3 — `ux\25\00-index.md:11`; **o PU2 começa em C71** — REV24-12):** «interruptor (switch) com rótulo e descrição» (estados ligado/desligado/desabilitado/foco, ≥44/48), «linha de tipo de aviso com descrição», «banner de permissão contextual» (título + frase + primário + «Agora não»), «painel de desbloqueio expansível» (`aria-expanded`), «faixa de reativação», «estado informativo discreto» (E/F/G sem tom de erro).

**Reuso obrigatório:** `AuthShell largo`, `.conta-sec` / `.conta-sec__titulo` / `.conta-acoes`, `.ms-alerta` (`AlertaAuth`), `StatusBanner`, `.ms-btn--primario--48`, `.ms-btn--secundario--48`, `.ms-banner`/`.ms-cartao` (como `Shells.jsx:151`), `.ap-note`, `.ap-p`, o anel de foco e os tokens de `ux\05`. **Proibido:** `Dialogo`/`<dialog>`/`aria-modal`; cores/hex novos; esconder o estado atrás de hover; estado só por cor; ícone de alerta vermelho em E/F/G; mudar a ordem dos blocos de `/conta` além de encaixar «Notificações» entre «Senha» e «Sair».

**O que o PU2 precisa provar (prints + medição):** contraste AA (texto 4,5:1; switch/bordas/foco 3:1) nos 2 temas **inclusive switch desligado**; alvos ≥44 (primário ≥48); 0 overflow em 360 e 1280; foco visível nos 2 temas; `prefers-reduced-motion` (sem transição); ordem de Tab do `04` §3; textos **exatos** do `03` (não reescrever).

**Não escolher aqui:** rotas (não há rota nova), status HTTP, nomes de campos, copy (fixa no `03`), o que vai para o `localStorage`.

## 2 · Para o PU3 · artefatos + `ux\08`

- **Artefatos:** criar `NP-01` (9 variantes) e `NP-02` (3 momentos + bloqueado), a peça `NP-03` (4 payloads), a faixa `NP-05`; ligar o bloco no mockup de `/conta` (CM-01) e os banners nas telas Convites/Combate/Caderno → Sessões; 2 temas; 360 e 1280.
- **`ux\08`:** incorporar **PU-01…PU-61** como AC (54 P0 · 7 P1; PU-57…PU-61 cobrem NP-05, F-08, F-13 e F-09 — REV24-05) na próxima faixa livre após as AC-310 de M1 (**conferir o maior AC vigente antes de numerar**); anotar que PU-05, 09, 12, 25, 28, 42, 43 são P1.
- **`ux\03` (emendas [D]):** §7 rotas — **nenhuma rota nova no cliente**; acrescentar o bloco «Notificações» em `/conta`; §8.1/§8.7 — estados de `/conta` ganham o bloco (A–I); §3.6/§7 — o banner contextual aparece em Convites/Combate/Sessões quando elegível.
- **`ux\21` (M1):** o bloco «Notificações» entra entre «Senha» e «Sair» na CM-01 (não reabre MC-01…MC-58; a ordem de CM-01 ganha uma linha).
- **`ux\12` (PWA/splash):** nada muda; a nota do ciclo de atualização (`ux\12:86-88`) continua valendo — o SW ganha `push`/`notificationclick` sem tocar no ciclo.
- **`decisoes\`:** não é do PU3; a nota de ADR está em `08` §7 (para o arquiteto/PU4).
- **`README`/`propostas futuras`:** «Push notifications (Web Push)» sai da lista de propostas quando o PU5 entrar no deploy (anotar no card de fechamento, não neste).

## 3 · Contrato de dados (referência comum a PU4 e PU5)

**Tabelas (nomes propostos; PU4 pode ajustar desde que mantenha os campos lógicos):**

```
push_subscriptions
  id            TEXT PRIMARY KEY (uuid)
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE
  endpoint      TEXT NOT NULL UNIQUE
  p256dh        TEXT NOT NULL
  auth          TEXT NOT NULL
  created_at    TEXT NOT NULL
  last_seen_at  TEXT
  revoked_at    TEXT

notification_prefs
  user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
  convites    INTEGER NOT NULL DEFAULT 0
  vez         INTEGER NOT NULL DEFAULT 0
  sessao      INTEGER NOT NULL DEFAULT 0
  updated_at  TEXT NOT NULL
```
> **Migração:** usar o **próximo número livre** (o PU4 lê o número usado pelo RL1 — não fixar aqui).
> Sem `user_agent` no v1 (DP-09). Sem tabela de histórico/envio. **`DEFAULT 0` (REV24-01):** linha ausente = nenhum tipo ligado.

**Rotas (todas autenticadas; escopo do próprio usuário; `Origin` nas escritas):**

| Rota | Corpo | 200/201 | Erros |
|---|---|---|---|
| `GET /api/push/status` | — | `{ configurado, vapidPublicKey\|null, prefs: {convites,vez,sessao} \| null, aparelhos:{ total, itens:[{id, criadoEm, ultimoUsoEm, revogado}] } }` | 401, 429, 5xx |
| `POST /api/push/subscriptions` | `{ endpoint, expirationTime\|null, keys:{p256dh, auth} }` | `201 {id}` novo / `200 {id}` upsert | 400, 401, 429 |
| `DELETE /api/push/subscriptions/:id` | — | `204` (idempotente) / `404` se não é do usuário | 401, 429 |
| `POST /api/push/subscriptions/revoke-others` | `{ keep: string\|null }` | `200 {revogadas}` | 400, 401, 429 |
| `PUT /api/push/prefs` | `{convites, vez, sessao}` (3 obrigatórios, booleanos) | `200 {prefs}` | 400, 401, 429 |
| `POST /api/auth/logout` (delta aditivo) | corpo opcional `{ pushId?: string }` | `204` (sempre) | — (corpo inválido é ignorado) |

- `GET /api/push/status` **nunca** devolve `endpoint`, `p256dh` nem `auth`.
- **`prefs` é `null` quando o usuário não tem linha em `notification_prefs`** (REV24-01) — nunca defaults `{true,true,true}`. Linha ausente = nenhum tipo ligado: **o despachante não envia nada**. A linha nasce no primeiro `PUT /api/push/prefs`.
- **`aparelhos.total`** conta só assinaturas **ativas** (`revoked_at IS NULL`); **`aparelhos.itens`** lista as ativas (`revogado:false`) **e** as revogadas ainda retidas (`revogado:true`, até 7 dias — REV24-04). O cliente procura o `id` local nesse array.
- **`POST /api/auth/logout` com `{ pushId }`:** se o `pushId` for do usuário da sessão, marcar `revoked_at` nessa assinatura **na mesma requisição** (antes de revogar a sessão); ausência/campo inválido = comportamento atual. É o logout que revoga a assinatura autenticado (REV24-03) — o cliente não precisa de `DELETE` depois do `204`.
- **Payloads do push (idênticos a `01` §4.2):** `convites` = `{ tipo:'convites', campanhaId, campanha, inviteId, nome, url }` (`inviteId` = `invites.id` do convite aceito, para o `tag` `convite-{inviteId}` — REV24-02); `vez` = `{ tipo:'vez', campanhaId, campanha, personagem, rodada, url }`; `sessao` = `{ tipo:'sessao', campanhaId, campanha, titulo, data:'DD/MM/AAAA', acao:'created'|'updated', sessionId, url }`.
- Novas rotas entram em `docs\fase-b\contrato-api.md` (PU4) — fora do escopo de `ux\26`.
- Rate limit: família sensível (120/min) ou escrita (300/min) — decisão do PU4; a UI trata `429` com `Retry-After`.

## 4 · Para o PU4 · backend (`app\server\`)

**Migração:** as duas tabelas de §3; índices em `user_id` e `endpoint` (único); cascata em `user_id`.

**Rotas:** as 5 de §3, com validação estrita (zod), ownership (id alheio → `404`), limite e `Origin`. `POST` faz upsert por `endpoint` (o mesmo navegador re-assina → mesmo `id`) e **não grava prefs**; `revoke-others` marca `revoked_at` em todas as outras do usuário (e devolve a contagem) — **mantendo as linhas** para que o outro aparelho leia `revogado:true` em `GET /status` até a retenção (7 dias; REV24-04); `DELETE` marca `revoked_at` (ou apaga — decisão do PU4; para o próprio aparelho a UI não distingue, porque ausente = re-`POST`; quem revoga outros precisa do `revoke-others` com a linha retida).

**Delta no logout (`POST /api/auth/logout`, `auth.route.js:398` — REV24-03; o PU4 já aceita `{ pushId }`; era `:391` no `79fd17a`):** aceitar corpo opcional `{ pushId }`; se o `pushId` existir e pertencer ao usuário da sessão (`push_subscriptions.id` + `user_id`), marcar `revoked_at` nessa assinatura **na mesma requisição** antes de revogar a sessão; corpo ausente/inválido ou `pushId` de outro usuário → ignora e devolve `204` como hoje. Sem campo novo no cookie, sem rota nova. O cliente envia `{ pushId }` só no handler de sair.

**Prefs (REV24-01):** `GET /api/push/status` devolve `prefs: null` quando não existe linha em `notification_prefs`; colunas `DEFAULT 0`; o despachante **não envia** para usuário sem linha (ou com os três `false`); a linha nasce no `PUT /api/push/prefs`.

**Envio:** `web-push` (ou equivalente) com `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT` por env — ausentes → desligado (`configurado:false`), log claro uma vez, nada quebra. Disparo **depois do commit**, best-effort, nos eventos:

| Origem | Quando | Destinatário | `tipo` |
|---|---|---|---|
| aceite de convite — `POST /api/invites/:token/accept` e `POST /api/invites/:token/join` (e o link legado, se houver) | convite aceito | `invites.created_by` (se ainda membro) | `convites` |
| `combat` — `action` ∈ `created` (se o 1º combatente já é de jogador), `turn_advanced`, `turn_skipped`, `turn_retreated` | o novo `currentCombatantId` tem `characterId` cujo personagem tem `owner_user_id` = X | X | `vez` |
| `session` — `created` / `updated` (nunca `deleted`) | sessão salva | membros da campanha menos o ator | `sessao` |

**Regras do destinatário (obrigatórias — `02` §3):**
1. ≠ ator;
2. membro ativo da campanha;
3. **não** online naquela campanha (`presenceSnapshot(campaignId)`, `ws.js:208-221`);
4. tem ≥ 1 assinatura não revogada e o `tipo` ligado nas prefs — **usuário sem linha em `notification_prefs` = nenhum tipo ligado: não envia** (nunca defaults `true`; REV24-01);
5. `vez`: não reenviar para a mesma dupla (combate, rodada, combatente) em janela de 30 s;
6. `404`/`410` do serviço de push → **apagar** a assinatura; `429`/`5xx`/rede → descartar sem retry; teto por usuário (ex.: 20/min) e 1 push por assinatura por evento;
7. **payload** = só os campos do `01` §4.2 (`tipo, campanhaId, campanha, …` + `url`; `convites` inclui `inviteId` — o `tag` é `convite-{inviteId}`, REV24-02); nunca texto de mensagem/sussurro/nota/ficha/token; nunca `endpoint`/chaves em log (logar `id` e, no máximo, o host do endpoint).

**Texto da notificação:** o **servidor** monta `title`/`body`/`tag` a partir do payload (os literais e os limites ≤60/≤120 estão no `03` §3) e envia `{ title, body, tag, icon:'/icons/icon-192.png', data:{ url, tipo, campanhaId } }`; o SW só exibe. Datas de sessão: `date` é `YYYY-MM-DD` → formatar `DD/MM/AAAA` para o corpo (igual à tela `dataBR`, `Caderno.jsx:370`).

**Testes (transporte stubado — nada sai de verdade):** subscribe/upsert/delete/revoke-others/prefs; ownership (`404` em id alheio); `410` limpa; sem VAPID → desligado; envio chamado no evento certo e **não** chamado para ator/online/tipo desligado; payload sem campos privados; `GET /status` sem segredos; suíte `cd app\server && npm test` (números no fechamento).

**Checklist do dono (sem valores):** `flyctl secrets set VAPID_PUBLIC_KEY="…" VAPID_PRIVATE_KEY="…" VAPID_SUBJECT="mailto:…"` (o `VAPID_SUBJECT` precisa ser `mailto:` ou URL; pública e privada geradas juntas — ex.: `npx web-push generate-vapid-keys`); registrar as variáveis **vazias** em `fly.toml`/README de env; a chave **pública** também é consumida pelo cliente via `GET /api/push/status` (não vai para o bundle).

## 5 · Para o PU5 · web (`app\web\`)

### 5.1 Deltas por arquivo
| Arquivo | Delta |
|---|---|
| `sw/sw-template.js` | + `addEventListener('push', …)`: `event.data.json()` → `showNotification(title, { body, icon, tag, data:{url,tipo,campanhaId}, renotify:false, requireInteraction:false, silent:false })` (fallback se JSON inválido: ignorar); + `addEventListener('notificationclick', …)`: `notification.close()`, `clients.matchAll({type:'window', includeUncontrolled:true})` → foca a primeira e navega/`postMessage` para `data.url`; senão `clients.openWindow(data.url)`. **Não tocar** em `install`/`activate`/`message`/`fetch`. (O `notificationclick` roda no SW; `client.navigate` só funciona em clientes controlados — o `postMessage` + `navigate` é o caminho; o PU5 escolhe o detalhe.) |
| `src/push.js` (novo; ou bloco em `pwa.js`) | `suportado()` (R2 de `02` §0, usa `emModoApp()` para iOS e trata iPad com UA de computador — `platform==='MacIntel' && maxTouchPoints>1` — como iOS; `!isSecureContext` distinguido para a copy de E); `estado()` → `'suportado'\|'ios-sem-pwa'\|'sem-suporte'`; `ativar({ tipoDoMomento })` (pede permissão no clique → `subscribe` → `POST` → `PUT prefs`: `prefs===null` → só o tipo do momento true; `prefs!==null` → mantém e liga o tipo → grava `id`/`ativou`; desfaz em falha); `desativarEste()`; `desativarOutros(keep)`; `sincronizar()` (boot e `online`; **só age com `mestral.push.id` presente** — id local em `itens` com `revogado:true` → cleanup local e não re-assina; id local presente e ausente de `itens`, ou `getSubscription()` nula → re-`POST`/`subscribe`; **`mestral.push.id` ausente do `localStorage` (estado C pós-F-05) → nada, 0 chamadas a `subscribe`/`POST`** — algoritmo em §5.2.1); `lerPrefs()`, `gravarPrefs()`; tratamento de `429`/`401` conforme `02` §4 |
| `src/screens/Conta.jsx` | + `<section className="conta-sec" aria-labelledby="conta-notif-t">` entre «Senha» (`:109`) e «Sair» (`:111`) — NP-01 A–I, copy do `03` §1, aria do `03` §8; estado A com o **interruptor-mestre como único controle** (sem botão extra); linha de estado persistente (não-live, `aria-describedby`) + **uma** região de feedback `role="status"` separada (esvazia em ~8 s); erro em `role="alert"`; foco permanece no controle |
| `src/screens/Campanha.jsx` (Convites) | + NP-02 PM-1 após convite enviado com sucesso (elegibilidade de `01` NP-02; grava `mestral.push.visto.PM-1='1'` na 1ª exibição) |
| `src/screens/Combate.jsx` | + NP-02 PM-2 quando há combate ativo **e** personagem do jogador vinculado a um combatente do combate (`Shells.jsx:95-100`; REV24-13); grava `visto.PM-2='1'` |
| `src/screens/Caderno.jsx` (sub `sessoes`) | + NP-02 PM-3 quando há ≥1 sessão marcada (jogador); grava `visto.PM-3='1'` |
| `src/components/Shells.jsx` (`Banners`) | + NP-05 (faixa «Este aparelho parou de receber avisos.») quando `ativou==='1'` e a sincronização automática falhou; `role="status"`; depois das faixas existentes; variante bloqueada com `ativou==='1'` + `permission==='denied'` («Os avisos estão bloqueados neste navegador.» + [Como desbloquear], sem [Reativar]; REV24-10) |
| `src/context/AuthContext.jsx` | no **[Sair]**: envia `POST /api/auth/logout` com corpo `{ pushId: localStorage['mestral.push.id'] \|\| null }` — o servidor revoga essa assinatura na mesma requisição; **depois do `204`**: `getSubscription()?.unsubscribe()` (best-effort) + remove `mestral.push.id`, `.ativou`, `.dispensado`, `.visto.PM-1`, `.visto.PM-2`, `.visto.PM-3`, `.pendenteRemocao`; se o logout falhar, nada muda (F-13/PU-60). Excluir a conta: só o cleanup local depois do 2xx (cascata no servidor). Na sessão expirada (`401`/`4401`): **não** cancelar |
| `src/screens/Ajuda.jsx` | (P1) 1 parágrafo «Notificações» em «Este dispositivo»: «Para receber avisos neste aparelho, ative em Sua conta → Notificações. Dá para desligar quando quiser.» + link `[Sua conta](/conta)` |
| `src/screens/Legais.jsx` | texto de `08` §5 (blocos (a)–(d)) + `VIGENCIA` (DP-10); nada nos Termos |
| `public/icons/badge-96.png` | (P1) badge monocromático (PU2 desenha) |

### 5.2 Regras do cliente (invariantes)
- `Notification.requestPermission` **só** em handler de clique (PU-01/02) — nunca em `useEffect`, no boot, em `visibilitychange` ou `beforeunload`.
- **Nenhuma** chamada a `subscribe`/`pushManager` no primeiro carregamento; `sincronizar()` no boot **só** lê (`getSubscription`/`GET /status`) e **re-assina unicamente com `mestral.push.id` presente no `localStorage`** (estado B), `permission==='granted'` e `ativou==='1'`, e (`getSubscription()` nula **ou** o `id` local **ausente** de `aparelhos.itens`, nem como revogado — vale com `total===0` ou `total>0`); **`mestral.push.id` ausente = estado C legítimo (pós-F-05, pós-F-14, pós-logout) → nada: 0 chamadas a `subscribe`/`POST`** (o app não assina sozinho — R-PU1b-01); quando o `id` local **presente** aparece em `itens` com `revogado:true`, **não** re-assina (precedência): `unsubscribe()` local e limpa `mestral.push.id`/`.ativou` (F-08/F-14; REV24-04). Algoritmo do reparo do boot em §5.2.1.
- `localStorage`: só as chaves de `01` §4.3 (`mestral.push.id`, `.ativou`, `.dispensado`, `.visto.PM-1`, `.visto.PM-2`, `.visto.PM-3`, `.pendenteRemocao`); **não** guardar permissão nem prefs; o banner contextual grava `visto.<momento>='1'` na primeira exibição (nunca reexibe aquele momento; REV24-06).
- O estado é sempre derivado na abertura de `/conta` (sem cache de estado) e nunca se mostra «ativo» com `permission==='denied'` (D vence).
- Erro: nada muda (`R6`); `401` não gera alerta local (fluxo global).
- `GET /api/push/status` não é chamado em rota pública nem antes do login.
- Textos: exatamente os do `03` (não reescrever).
- Sem novas rotas de cliente; sem mudança no `manifest.webmanifest`; sem tocar `outbox.js`.

### 5.2.1 Algoritmo do reparo do boot (`sincronizar()`) — condição de reparo (R-PU1b-01, FIX-PU1b)

```
sincronizar()   // 1x por boot (depois do login) e ao voltar `online`; timeout curto; sem toast; sem tocar em prefs
1. se !suportado() ou configurado === false -> retorna (nada)
2. se Notification.permission !== 'granted' -> retorna (nada; com ativou='1' + 'denied' a faixa NP-05 aparece bloqueada)
3. se localStorage['mestral.push.ativou'] !== '1' -> retorna (nunca ativou; 0 chamadas a subscribe/POST)
4. id = localStorage['mestral.push.id']
   se id AUSENTE -> retorna (estado C legítimo: pós-F-05 / pós-F-14 / pós-logout; 0 chamadas a subscribe/POST)
5. GET /api/push/status -> itens
   a. id em itens com revogado:true -> getSubscription()?.unsubscribe(); apaga 'mestral.push.id' e 'mestral.push.ativou'
      (mantém 'dispensado'); retorna (C, sem faixa; 0 chamadas a subscribe/POST)          // PRECEDÊNCIA
   b. id em itens com revogado:false ->
        getSubscription() presente -> retorna (saudável)
        getSubscription() nula     -> subscribe() -> POST /api/push/subscriptions -> grava o novo id
   c. id NÃO está em itens (nem como revogado; servidor limpou por 410/404) ->
        getSubscription() presente -> re-POST (upsert por endpoint) -> grava o id devolvido
        getSubscription() nula     -> subscribe() -> POST -> grava o novo id
        (vale com total === 0 e com total > 0)
6. falha no reparo (subscribe() ou POST) com ativou='1' -> NP-05 na campanha; em /conta, NP-01 C + role="alert"
   «Não consegui religar os avisos deste aparelho. Tente de novo.»
```

- **Nunca** chama `Notification.requestPermission` neste fluxo (spy = 0).
- **Condição de reparo, em uma frase:** `permission==='granted'` **e** `ativou==='1'` **e** `mestral.push.id` **presente** **e** (`getSubscription()` nula **ou** o `id` local ausente de `aparelhos.itens`, nem como revogado) → `subscribe()`/re-`POST`; `id` local em `itens` com `revogado:true` → limpa e para; `mestral.push.id` ausente do `localStorage` → **nada**.
- **Por que:** «Desativar neste aparelho» (F-05) deixa `ativou='1'` (para o banner não voltar) e apaga `mestral.push.id`; sem o guarda de `id` presente o boot re-assinava sozinho e desfazer não durava (R-PU1b-01; PU-24 × PU-58).

### 5.3 Testes que o PU5 deve deixar
Os critérios `PU-01…PU-61` de `06` (54 P0 · 7 P1) com stubs de `Notification`/`PushManager`/`serviceWorker` e rotas `/api/push/*` interceptadas; `sw.js` gerado pelo `pwa-build` contém `push` e `notificationclick`; o ciclo de update do SW (testes `pwa-atualizacao.test.jsx`, `pwa-instalacao.test.js`) continua verde sem alteração.

### 5.4 O que o PU5 **não** faz
Não altera o ciclo do SW, não cria segundo worker, não muda `/conta` além do bloco, não põe banner no primeiro acesso, não implementa quiet hours nem lembretes agendados, não guarda `user_agent`, não adiciona notificação de convite recebido, não altera Termos.

## 6 · Ordem e dependências
1. **PU2** (visual) pode começar já (nenhuma DP aberta bloqueia).
2. **PU4** depende de **DP-01** (tipos) e do número de migração do RL1; entrega contrato + `contrato-api.md` + passos do dono (VAPID).
3. **PU5** depende do contrato do PU4 (rotas/campos) e dos nomes/aria do PU2.
4. **PU3** pode começar já pelos critérios e telas; a numeração AC depende do maior AC do `ux\08` no momento.
