# 08 · Privacidade, LGPD e nota para ADR — o que se guarda, o que se mostra, por quanto tempo e o texto da Política

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01` §3, `03` §2/§9, `07` DS-01/DS-02; Política atual em `app\web\src\screens\Legais.jsx`. **Convenção:** `[V]` lido no código; `[D]` decisão SES1; `[NV]` não verificado.

## 1 · O que o app já guarda hoje numa sessão [V]

| Dado | Coluna (`001-init.sql:10-19`) | Finalidade | Retenção |
|---|---|---|---|
| id da sessão (uuid) | `id` | referência interna | até a exclusão da conta/limpeza |
| hash do token | `token_hash` (sha256) | autenticar (o token em si está só no cookie) | idem |
| datas | `created_at`, `expires_at`, `last_seen_at`, `revoked_at` | validade, «último uso», revogação | idem |
| **não existe** | `user_agent`, `ip` | — | — |

> Hoje a sessão **não** guarda navegador nem IP — o que existe já é mínimo. O SES1 acrescenta **um** campo (UA truncado) e **nenhum** outro.

## 2 · O que o SES1 acrescenta — e o que decide NÃO acrescentar [D]

| Dado | Guardar? | Onde | Tamanho | Para quê | Quem vê | Retenção |
|---|---|---|---|---|---|---|
| `user_agent` (truncado) | **Sim** (DS-01) | `sessions.user_agent` | ≤ 256 caracteres | **única** finalidade: derivar o rótulo «navegador · sistema» para a pessoa reconhecer o próprio aparelho na tela «Onde você está conectado» | só o servidor; **nunca** sai na API (a resposta traz só `aparelho/navegador/sistema/rotulo` enumerados) | enquanto a linha da sessão existir; apagada com a sessão e na cascata da conta |
| `ip` | **Não** (DS-02) | — | — | — | — | — |
| localização aproximada / cidade | **Não** | — | — | — | — | — |
| modelo exato do aparelho (ex.: «Galaxy S24») | **Não** | — | — | não é necessário; o UA não é confiável para isso | — | — |
| `user_id` na resposta | Não sai na resposta (`o usuário é o dono da sessão atual`) | — | — | — | — | — |
| `token`, `token_hash` | nunca na resposta | — | — | — | — | — |
| histórico de sessões encerradas na tela | **Não** (linha revogada fica no banco só para auditoria; não aparece) | — | — | — | — | — |

**Minimização:** o UA bruto fica no banco **apenas** porque é a matéria-prima do rótulo; se um dia o rótulo for derivado no `login` e gravado estruturado (`device_browser`, `device_os` — 2 campos curtos), o UA pode ser descartado. Fica registrado como opção do SES4 (mais limpo ainda), sem mudar contrato: a API continua devolvendo os campos enumerados.
**Necessidade:** a base legal é a **execução do contrato** (art. 7º, V, LGPD — segurança do acesso à conta é parte do serviço) + **legítimo interesse** em segurança (art. 7º, IX) com minimização (art. 6º, III); não há dado sensível (art. 5º, II) nem decisão automatizada; não há transferência internacional nova (fica no mesmo banco SQLite do servidor — Fly).
**Segurança:** o dado não é exibido em tela como texto livre (só rótulo), não vai para logs (`ADR-0011` §8: logs nunca incluem token/senha; acrescentar: **nem `user_agent`**), não é usado para rastrear a pessoa entre sessões, não há analytics.

## 3 · O que a pessoa pode fazer (direitos) [D]

| Direito (LGPD art. 18) | Como | Onde |
|---|---|---|
| Acesso | Ver os próprios aparelhos conectados com rótulo e datas | `/conta → Onde você está conectado` |
| Correção (do rótulo) | Não se aplica (derivado do UA do navegador; não é dado de cadastro); o fallback é «Aparelho desconhecido» | — |
| Revogação/eliminação do vínculo | Sair de um aparelho / de todos os outros; a linha da sessão revogada deixa de aparecer | `SS-01`/`SS-02` |
| Eliminação de todos os dados | Excluir a conta (apaga `sessions` por cascata) | `/conta/excluir` (E1) |
| Portabilidade | O export JSON (`GET /api/campaigns/:id/export`) é de **campanha** e não inclui sessões — **correto** (não é dado do usuário de interesse; registrar no `ux\15` só se o dono pedir) | — |

## 4 · Riscos de privacidade e mitigação

| Risco | Mitigação |
|---|---|
| Tela mostrada a quem está perto («aparelho desconhecido» de outra pessoa) | não mostra localização, IP, modelo exato nem último caminho visitado; mostra só navegador/sistema aproximados e datas |
| UA revela versão exata do SO/navegador | a tela usa **só** o rótulo derivado; versão não é exibida |
| UA em log de erro/telemetria | proibir em `logger` (nota ao SES4): `user_agent` não entra em `safeAudit`/log |
| Sessão revogada continuar visível no aparelho derrubado | não há cache da lista; o 401 global limpa cache/fila/snapshot do aparelho (`AuthContext.jsx:60-68, 153-172`) |
| Pessoa em aparelho compartilhado | «Sair» (logout) continua limpando cache/fila; a lista não guarda nada no aparelho |

## 5 · Texto pronto para a Política de Privacidade (`/privacidade`)

**Onde entra:** no bloco «Quais dados guardamos» de `Legais.jsx` (a redação atual tem a lista numerada §1–§8; o parágrafo entra como item novo da lista de dados de conta/acesso). **Quem edita:** dono + SES5 no mesmo deploy (como o PU1/DP-10). **Texto [D]:**

> **Aparelhos conectados.** Para você conseguir ver onde a sua conta está conectada, guardamos, em cada sessão aberta, o texto que o seu navegador envia para se identificar (o «user agent»), guardado de forma abreviada (até 256 caracteres). Usamos esse dado só para mostrar, na sua conta, o navegador e o sistema operacional aproximados daquela sessão (por exemplo, «Chrome · Android»). **Não** guardamos nem mostramos o seu endereço de IP, a sua localização ou o modelo exato do aparelho, e não usamos essa informação para acompanhar o seu comportamento. O texto fica guardado enquanto a sessão existir: a sessão vale por 30 dias; quando você sai do aparelho ou ela expira, a linha é apagada em até 7 dias, e nada disso guardamos depois que você exclui a sua conta. Você pode sair de um aparelho ou de todos os outros a qualquer momento em **Sua conta → Onde você está conectado**; o aparelho onde você está só sai pelo botão «Sair».

**Não muda:** o resto da Política nem os subprocessadores (não há serviço novo; nada de terceiro recebe UA).

## 6 · Impacto no `Legais.jsx` (para o SES5) [D]

- `VIGENCIA` da Política: atualizar a data quando o SES5 entrar no deploy (mesma regra de PU1/DP-10) — **anotar no card de fechamento**, não decidir aqui.
- Nenhum texto novo em Termos de Serviço (é a mesma sessão de sempre; só ganhou visibilidade).
- O parágrafo **não** entra em `Ajuda` (é Política, não suporte de tela).

## 7 · Nota proposta para ADR (arquiteto/SES4)

> **Sessões ativas por usuário (SES1).** `sessions` ganha `user_agent TEXT NULL` (≤ 256 chars, gravado em `createSession` a partir do header `User-Agent` em todas as origens de sessão); a API expõe `GET /api/auth/sessions` (só sessões ativas do usuário, com `atual`, `aparelho`, `navegador`, `sistema`, `rotulo`, `criadaEm`, `ultimoUsoEm`), `DELETE /api/auth/sessions/:id` (`204` idempotente, `404` para id alheio/inexistente, `409 current_session`) e `POST /api/auth/sessions/revoke-others` (`200 {revogadas}`), **sem** guardar IP nem localização. `request.user` passa a carregar `sessionId` (já selecionado em `getSessionUser`, hoje descartado). O cliente revê a sessão ao voltar o foco (`GET /api/auth/me`, throttle 30 s) — o SLA de queda continua sendo **a próxima requisição** (ADR-0011 §5) e o `close(4401)` do WS (`ws.js:562-584`). Revogação em massa não usa `revokeAllSessions` (que derruba a atual): atualiza `revoked_at` nas demais. **Atualiza `ADR-0011` §«Não decidido aqui» (multi-device deixa de ser não decidido).**

## 8 · Retenção real (verificada) e o que não foi verificado `[NV]`

- **`housekeeping.js:1-42` [V]:** `purgeSessions` apaga linhas de `sessions` cujo `revoked_at` ou `expires_at` é mais antigo que **7 dias** (padrão; roda no ciclo de higiene). Sessão ativa e dentro do TTL nunca é tocada. → a Política fala em «até 7 dias» com base nisso, e `sessions.user_agent` (novo) herda a mesma retenção (é a mesma linha). O `purgeSessions` **não** precisa mudar no SES4; só se o SES4 mudar a regra de retenção é que o texto da Política precisa acompanhar.
- **Exclusão de conta:** cascata `user_id` apaga `sessions` (e o UA) na hora (`ADR-0022` § «Exclusão de conta»).
- **Não verificado `[NV]`:** se o texto da Política será revisado por advogado/jurídico do dono; se o tom de `Legais.jsx` exige ajuste de estilo (o SES5 encaixa sem mudar o conteúdo); a frequência exata do ciclo de higiene em produção (`HOUSEKEEPING_*` em `config.js`, não lido nesta rodada).
