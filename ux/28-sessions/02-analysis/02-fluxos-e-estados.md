# 02 · Fluxos (F-01…F-12), matriz de estados e comportamento (quando a sessão cai, confirmação, 429, 401)

- **Card:** SES1 · **Data:** 2026-01-01 · **Telas:** `SS-01` (A–H), `SS-02` (A–D), `SS-03` (reuso) · **Base:** `01-onde-vive…`, `03-dossiers\02…03`.
- **Convenção:** `[V]` lido no código; `[D]` decisão desta UX; `[NV]` não verificado.

## 1 · Matriz de estados de SS-01 (o bloco sozinho)

O bloco carrega **sozinho**, sem bloquear o resto de `/conta` (identidade, e-mail, senha, notificações, sair e excluir seguem funcionais em qualquer estado).

| Variante | Gatilho | O que aparece | Ação disponível |
|---|---|---|---|
| **A · carregando** | `GET /api/auth/sessions` em voo | Esqueleto de 2 linhas + `role="status" aria-busy="true"` e texto «Carregando onde você está conectado…»; **nenhum** botão | — |
| **B · lista (≥1 outro)** | 200 com `total ≥ 2` | Linha «Este aparelho» (selo) + N−1 linhas de outros aparelhos ordenadas por último uso; **[Sair dos outros aparelhos (N−1)]** | Sair de um · Sair dos outros |
| **C · só este** | 200 com `total = 1` | Só a linha «Este aparelho» + frase `TX-03b` «Você só está conectado neste aparelho.» | Nenhuma (sem botão) |
| **D · erro de carga** | rede (`status 0`) ou `5xx` | `AlertaAuth tipo="erro"` inline **dentro do bloco**: offline «Sem conexão» / «Ver os aparelhos conectados precisa de conexão. Nada mudou.»; 5xx «Não consegui ver seus aparelhos» / «Nada mudou. Tente de novo em instantes.» + **[Tentar de novo]** | Tentar de novo |
| **E · em andamento / resultado** | clique em sair | Linha: botão vira «Saindo…» (`aria-disabled="true"` + guarda no clique, `aria-busy="true"`; o foco **permanece** nele — §5.9); resultado: linha removida, anúncio `role="status"` (ver §4) | Continuar |
| **F · 429** | `429 too_many_requests` (header `Retry-After`) | Ação bloqueada; texto «Muitas tentativas. Aguarde {N} s e tente de novo.» anunciado **uma vez** na região viva (com o N inicial); a contagem regressiva (1 s) fica visível num elemento **não-live** (`aria-hidden="true"` no número que muda); ação com `aria-disabled="true"` + guarda até zerar; reabilita sozinha ao zerar | Tentar depois |
| **G · 401** | `401 unauthorized` em qualquer chamada | Fluxo global de M1: **sem toast**, limpa o aparelho, vai para `/entrar?motivo=sessao&voltar=%2Fconta` (SS-03) | Entrar de novo |
| **H · desatualizada (só `404`)** | `DELETE` devolve `404 not_found` (id inexistente ou de outro usuário) para linha que já não está lá | Trata como sucesso: remove a linha, anuncia «Esse aparelho já não estava conectado. A lista foi atualizada.», refaz `GET` | — |

> **`204` idempotente × estado H (REV36-04 / SES-39):** `DELETE /api/auth/sessions/:id` de uma sessão do próprio usuário que já estava revogada/expirada responde **204 idempotente** (`sessions-auth.route.js:61-63`; `auth.js:229-244` — `'revoked'` e `'already'` → `204`). O cliente **não** distingue «revogou agora» de «já estava revogada»: `204` → **sucesso normal (F-03)** — remove a linha, anuncia «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (fallback de `03` §7) e refaz `GET`. **Só o `404`** dispara o estado **H** (`sessoes.jsx:270-273`; testes `sessoes.test.jsx:704-717` e `:328-337`).

> **Não existe** estado «sem conexão mostrando lista velha»: a lista **nunca** é servida de cache (`mestral.cache.v1.*`) — dado de segurança lido ao vivo. Offline = variante D.

## 2 · SS-02 — confirmação inline (só para **Sair dos outros aparelhos**)

- **Por que só a ação em massa confirma [D]:** «Sair deste aparelho» atinge 1 aparelho que a pessoa escolheu na linha e a recuperação é entrar de novo — confirmação ali seria fricção que atrapalha uma ação de segurança. «Sair dos outros aparelhos» atinge **N** aparelhos de uma vez e pode derrubar um aparelho com **fila offline** (o 401 limpa a fila local — `AuthContext.jsx:153-172`, `perdidos=N`): um passo de confirmação é barato para evitar perda silenciosa. **Nunca modal** — reusa `.ms-confirmar` (`Conta.jsx:120-127`).
- **SS-02 A** (1 outro): «**Sair dos outros aparelhos?**» · «Você continua conectado neste aparelho. O outro aparelho (Chrome · Android) vai precisar entrar de novo.» · [Cancelar] (foco inicial, `autoFocus`) · [Sair do aparelho] (secundário 48 — **não** é destrutivo: não apaga dado, só sessão).
- **SS-02 B** (2+): «**Sair dos outros aparelhos?**» · «Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.» + nota «Se um deles tiver coisa ainda não enviada na mesa, isso se perde.» + [Cancelar] · [Sair dos outros aparelhos].
- **SS-02 C** (ocupado): botão «Saindo…», `aria-disabled="true"` + guarda no clique, `aria-busy="true"`; [Cancelar] também fica `aria-disabled="true"` durante o envio (o foco permanece no botão; ambos seguem focáveis).
- **SS-02 D** (erro): alerta inline **acima do grupo** (`AlertaAuth tipo="erro"`), o grupo continua aberto para retentar; texto em §4/Tabela de erros.
- `Esc` fecha o grupo e devolve o foco ao gatilho **[Sair dos outros aparelhos]**. [Cancelar] idem. Ao confirmar com sucesso: o grupo some junto com o botão (só sobra a atual) e o foco vai para o `h2` do bloco (`tabIndex=-1`).

## 3 · Fluxos F-01…F-12

| # | Fluxo | Passos | Esperado | Critérios |
|---|---|---|---|---|
| **F-01** | Abrir `/conta` e ver o bloco | abre `/conta` → bloco em A → `GET /api/auth/sessions` 200 → B ou C | Bloco carrega sozinho; o resto de `/conta` aparece antes; sem salto de layout quando a lista chega (reservar espaço do esqueleto); `GET` 1× ao abrir (e ao voltar o foco, ver F-10) | SES-05, 08, 09 |
| **F-02** | Só este aparelho (vazio) | 200 `total=1` | Linha «Este aparelho» com selo + «Você só está conectado neste aparelho.»; **sem** [Sair dos outros aparelhos]; nenhum botão de sair na linha | SES-10, 11 |
| **F-03** | Sair de **um** outro aparelho (sucesso) | clique **[Sair deste aparelho]** (linha X) → `DELETE /api/auth/sessions/{id}` → `204` | Sem confirmação; botão da linha vira «Saindo…»; linha some; `role="status"` «Você saiu de Chrome · Android. Esse aparelho vai precisar entrar de novo.»; as demais linhas ficam; foco vai para o botão «Sair deste aparelho» da próxima linha, ou para o `h2` do bloco se não houver mais ninguém; a atual **não** muda | SES-12…15 |
| **F-04** | Sair de um aparelho que **já** saiu (aba velha) | `DELETE` → `404` (id inexistente/de outro usuário) **ou** 204 idempotente (sessão do próprio usuário já revogada/expirada, SES-39) | **`404` → H:** tratado como sucesso, linha some, `role="status"` «Esse aparelho já não estava conectado. A lista foi atualizada.», refaz `GET`. **`204` idempotente → F-03 (REV36-04):** sucesso normal, linha some, anúncio «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (fallback de `03` §7), refaz `GET`; a lista se corrige na recarga. Em nenhum dos dois há alerta de erro | SES-16, SES-39 |
| **F-05** | **Sair dos outros aparelhos** | clique → SS-02 (A/B) → [Sair dos outros aparelhos] → `POST /api/auth/sessions/revoke-others` → `200 {revogadas:N}` | Lista passa a mostrar **só** a atual (C); anúncio «Você saiu dos {N} outros aparelhos. Eles vão precisar entrar de novo.» / «Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.»; **este** aparelho segue logado e com a fila intacta; `N=0` → «Não havia outros aparelhos conectados.» | SES-17…20 |
| **F-06** | Falha de rede/5xx ao revogar | `DELETE`/`POST` → `status 0` ou `500` | **Nada muda na lista**; alerta inline: offline «Sem conexão. Nada mudou — os aparelhos continuam conectados.»; 5xx «Não consegui desconectar o aparelho agora. Nada mudou. Tente de novo.» + **[Tentar de novo]** que repete a mesma chamada; foco natureza: o alerta (`role="alert"`); o grupo SS-02 segue aberto se era em massa | SES-21, 22 |
| **F-07** | Rate limit (429) | `DELETE`/`POST` → `429` + `Retry-After: N` | «Muitas tentativas. Aguarde {N} s e tente de novo.» anunciado **uma vez** em `role="status"` (com o N inicial); a contagem regressiva visível desce 1×/s num elemento **não-live** (`aria-hidden="true"` no número que muda); ação com `aria-disabled="true"` + guarda no clique até zerar; após zerar, reabilita **sozinha** (sem recarregar) | SES-25 |
| **F-08** | Erro ao **carregar** a lista | `GET` → offline ou `500` | Variante D do bloco; o resto de `/conta` funciona (inclusive «Sair» e «Excluir minha conta»); **[Tentar de novo]** refaz só o `GET` | SES-09, 24 |
| **F-09** | Sessão expirada durante o uso (ou a própria sessão revogada em outro lugar) | qualquer `/api/*` → `401`; ou WS `4401`; ou `/me` 401 no boot/foco | Fluxo global de M1 (`ADR-0022` §6): sem toast; conta a fila; `replaceState('/entrar?motivo=sessao&voltar=%2Fconta…&perdidos=N')`; SS-03 (reuso CM-05). **Nunca** um alerta só do bloco de sessões | SES-25, 26 |
| **F-10** | Outro aparelho me derrubou (o SLA «até X») | aparelho A faz «Sair deste aparelho» (linha do aparelho B) → B tenta qualquer coisa | **X = 1 requisição**: o servidor revalida a sessão em todo request (`auth.js:229-236`, `ADR-0011` §5) → o primeiro request de B recebe `401` → SS-03. WS: `close(4401)` no próximo publish (`ws.js:562-584`). Como um aparelho **parado** numa tela não faz request, o SES5 revalida em `visibilitychange` (voltou para a aba) e no foco da janela, **limitado a 1× a cada 30 s**, com `GET /api/auth/me` `noAuthRedirect:true`; `401` → fluxo global. Resultado: ao voltar para a aba, a pessoa é levada a `/entrar?motivo=sessao&voltar=…` em ~1 s. Sem temporizador no servidor, sem polling em segundo plano | SES-27, 28, 29 |
| **F-11** | Sair da conta (o «Sair» de baixo) com outros aparelhos conectados | clique em **[Sair]** (bloco «Sair») | **Não muda**: [Sair] sai só deste aparelho (MC-10), sem confirmação quando não há fila; os outros aparelhos **continuam** na lista (que some junto com a página). A frase do bloco «Sair» não é alterada. Não há botão «sair de todos» no bloco «Sair» — quem quiser isso usa o bloco de sessões antes de sair | SES-30, 31 |
| **F-12** | Duas abas / lista desatualizada | aba A revoga aparelho X; aba B (aberta) ainda mostra X | B clicando em sair de X recebe `204` idempotente (sessão do próprio usuário já revogada, SES-39) → F-03 (sucesso normal: some, anúncio normal, refaz) ou `404` → F-04/H (some, «já não estava», refaz). Se A fez «Sair dos outros», B recebe `200 {revogadas:0}` → «Não havia outros aparelhos conectados.» e refaz `GET` → C. Voltar para B (`visibilitychange`) refaz o `GET` e a lista já vem certa | SES-32, 33 |

## 4 · Vocabulário de anúncios (`aria-live`) e textos de erro [D]

| Situação | Região | Texto exato (pt-BR) |
|---|---|---|
| Carregando | `role="status" aria-busy="true"` (no esqueleto) | «Carregando onde você está conectado…» |
| Saiu de um | `role="status"` (região da seção) | «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (ex.: «Você saiu de Chrome · Android. Esse aparelho vai precisar entrar de novo.»; fallback do rótulo: «Você saiu do aparelho que não sabemos qual. Ele vai precisar entrar de novo.») |
| Já não estava | `role="status"` | «Esse aparelho já não estava conectado. A lista foi atualizada.» |
| Saiu dos outros (N=1) | `role="status"` | «Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.» |
| Saiu dos outros (N≥2) | `role="status"` | «Você saiu dos {N} outros aparelhos. Eles vão precisar entrar de novo.» |
| Nenhum outro | `role="status"` | «Não havia outros aparelhos conectados.» |
| 429 | `role="status"` **1×** (N inicial) + contagem em elemento não-live | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Erro (rede) | `role="alert"` | «Sem conexão. Nada mudou — os aparelhos continuam conectados.» |
| Erro (5xx) carga | `role="alert"` | «Não consegui ver seus aparelhos. Nada mudou. Tente de novo em instantes.» |
| Erro (5xx) revogar | `role="alert"` | «Não consegui desconectar o aparelho agora. Nada mudou. Tente de novo.» |
| `409 current_session` (inesperado) | `role="alert"` | «Esse é o aparelho onde você está. Para sair aqui, use Sair.» + refaz `GET` |

**Gatilho dos anúncios (REV36-04):** «Já não estava» é exclusivo do **`404`** (estado H); o `204` — inclusive o idempotente de SES-39 — usa «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (fallback de rótulo desconhecido em `03` §7).

A região viva fica **vazia** na carga e recebe texto só após uma ação (não anuncia a lista inteira). Região viva está no DOM desde a variante A (para leitor de tela registrar a região antes de falar).

## 5 · Regras de comportamento (consolidadas)

1. **SLA «até X» = 1 requisição.** Nada de expiração preguiçosa, cache de autorização ou *job*: a revogação vale no próximo request (servidor já faz isso). WS: próximo publish. Cliente: `visibilitychange`/foco com `GET /api/auth/me` (`noAuthRedirect:true`), throttle 30 s, e boot. `[D]`
2. **Este aparelho nunca é afetado** por «Sair deste aparelho» (em outra linha) nem por «Sair dos outros aparelhos». O servidor garante por construção (`revoke-others` exclui `sessionId` atual; `DELETE` do id atual → `409`). `[D]`
3. **A lista não é cacheada** no aparelho (nem em `mestral.cache.v1.*`, nem em `localStorage`). Some com a página. `[D]`
4. **Quem já não está na lista não pode ser revogado** — nada de guardar ids em memória longa; o clique usa o id que está na linha renderizada, trata `204` (novo ou idempotente, SES-39) como sucesso normal e reserva o estado H para o `404` (§1). `[D]`
5. **A sessão atual não tem botão de sair** no bloco: só «Sair» (bloco seguinte) encerra — ele limpa cache, snapshot, fila e caches do SW (`AuthContext.sair`, `182-188`). `[D]`
6. **Datas (regime único = `03` §2 + SES-46):** `ultimoUsoEm` e `criadaEm` vêm em ISO 8601 UTC na API; render local com `<time dateTime="…">`:
   - **último uso:** «agora mesmo» (< 60 s) → «há 1 min» / «há {N} min» (< 60 min) → «há 1 h» / «há {N} h» (< 24 h) → «ontem, {HH:MM}» (dia anterior no fuso local) → «{dd/mm/aaaa}, {HH:MM}» (qualquer outro). Sem bucket «hoje, HH:MM».
   - **entrou em (`criadaEm`):** «hoje» (mesmo dia local) → «ontem» → «{dd/mm/aaaa}» (sempre com ano; a sessão dura 30 dias e pode cruzar a virada). Forma na linha: «Entrou em 29/12/2026» · «Entrou hoje».
   - Relógio do cliente adiantado não gera «no futuro»: diferença negativa → «agora mesmo». `[D]`
   - **Histerese de 5 min (REV26-03):** `ultimoUsoEm` = `sessions.last_seen_at`, que só é tocado quando ≥ 5 min desde o toque anterior (`auth.js:165` `LAST_SEEN_TOUCH_INTERVAL_MS`, `:183-185`; `ADR-0011:19`). O valor exibido é **aproximado** (pode estar até ~5 min defasado; um aparelho ativo pode aparecer como «há 4 min»). Por isso o bloco traz sempre a nota `TX-03c` «O último uso é atualizado a cada 5 minutos.» (`ap-note`, junto de `TX-03`). Os buckets acima continuam iguais; **não** tocar `last_seen_at` no `GET` (seria escrita por leitura). `[D]`
7. **Atualização da lista:** depois de toda ação (sucesso ou erro tratado), refaz `GET` silencioso (sem esqueleto — mantém a lista; troca quando chega); ao voltar o foco (`visibilitychange` visível) refaz `GET` (throttle 30 s). `[D]`
8. **Reduced motion:** a linha removida some **sem** animação de colapso (`prefers-reduced-motion`); no padrão, no máximo um *fade* curto de 120 ms; nunca bloquear o anúncio. `[D]`
9. **Botão ocupado = `aria-disabled="true"` + guarda no `onClick` — nunca `disabled` nativo.** Sonda em Chromium (R-SES1 · REV26-02): ao aplicar `disabled` a um botão focado, `document.activeElement` cai para `BODY`; com `aria-disabled="true"` o botão continua no Tab e o **foco permanece nele**. O clique é ignorado por uma guarda (`if (ocupado) return`), o texto muda («Saindo…», «Aguarde…») e o estado é lido por `aria-disabled`/`aria-busy`. Aplicar a: botão da linha (SES-13), botão em massa e [Cancelar] de SS-02, e ação em espera de 429. `[D]`
