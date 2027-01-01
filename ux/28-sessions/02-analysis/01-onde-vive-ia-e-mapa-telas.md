# 01 · Onde vive (IA), mapa de telas, rotas e contrato esperado — «Onde você está conectado»

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `03-dossiers\01…03`. **Convenção:** `[V]` lido no código/doc; `[D]` decisão desta UX (SES1); `[NV]` não verificado.
- **Cadeia:** SES1 (esta) → SES2 · UI Designer (`ux\29-sessions-ui\`) → SES3 · artefatos + `ux\08` → SES4 · backend (`app\server\`) → SES5 · web (`app\web\`).

## 1 · Onde a peça mora [D]

**Um bloco novo em `Sua conta` (`/conta`, CM-01) — sem rota nova, sem aba nova, sem modal.**

| Pergunta | Resposta [D] | Por quê |
|---|---|---|
| Rota | `/conta` (a mesma) | A conta é global; `ux\21` já fixou `/conta` como a casa de conta (`MC-01`). Rota nova `/conta/sessoes` criaria 2 telas para 12 linhas e um link de ida e volta a mais. |
| Posição no DOM | **depois** do bloco «Notificações» (PU1) e **antes** do bloco «Sair» | Ler onde estou conectado é pré-requisito para entender «Sair» (que encerra **este** aparelho). Se o PU1 ainda não estiver no código, o bloco entra **entre «Senha» e «Sair»** — a regra é: sempre imediatamente antes de «Sair». |
| Componente | `<section className="conta-sec" aria-labelledby="conta-sessoes-t">` com `h2.conta-sec__titulo#conta-sessoes-t` | Mesmo padrão de «Seu e-mail», «Como você entra», «Senha» (`Conta.jsx:80-109`). |
| Entradas | `/campanhas` → cartão da conta → **[Sua conta]** (2 toques) · `Ajuda → Conta` → **[Sua conta]** (3 de dentro da mesa) · URL direta `/conta` | Nenhum atalho novo: é a mesma porta de M1 (MC-01). |
| `document.title` / `h1` | **inalterados**: «Sua conta · Mestral RPG» / «Sua conta» | O bloco não é tela. |
| Fora do escopo | 6ª aba; ícone no topo; `Campanha → Ajustes`/`Membros`; `/entrar`; notificação push/e-mail «nova sessão»; tela de administrador | O cabeçalho é do IB1 (`ux\24`); painel de sessões de outro usuário não existe no produto. |

**Nome do bloco e dos botões [D]**

- `h2`: **«Onde você está conectado»** — escolhido entre «Sessões no aparelho» (confunde: parece *uma* sessão do aparelho) e «Sessões ativas» (jargão). Fala o que a pessoa quer saber, no tom «Vela e tinta».
- Ação por linha (sessões que **não** são a atual): **[Sair deste aparelho]** — singular, fala do aparelho da linha; `aria-label` contextual: `Sair deste aparelho — Chrome no Android`.
- Ação em massa: **[Sair dos outros aparelhos]** (rótulo curto; o card propunha «Sair de todos os outros aparelhos» — «dos outros aparelhos» já é exaustivo em PT-BR e cabe em 360 sem quebrar em 2 linhas; a confirmação inline diz «todos» por extenso). Com 2+ outros aparelhos, o botão aparece com contagem visível: «Sair dos outros aparelhos (2)».
- A sessão atual: **não tem botão de sair**. Ganha o selo **«Este aparelho»** e a nota «Para sair aqui, use **Sair** logo abaixo.» (o «Sair» do bloco seguinte).
- Vazio (só a atual): «Você só está conectado neste aparelho.» — e **[Sair dos outros aparelhos]** **não aparece**.

## 2 · Mapa de telas/estados

| ID | Onde | O que é | Estados/variantes |
|---|---|---|---|
| **SS-01** | `/conta` — bloco «Onde você está conectado» | Lista de sessões + ações | **A** carregando (esqueleto) · **B** lista com ≥1 outro aparelho · **C** só este aparelho (vazio) · **D** erro de carga (500/offline) · **E** revogação em andamento/resultado (linha «saindo…», linha removida, anúncio `aria-live`) · **F** 429 (aguarde N s, botão desabilitado) · **G** sessão expirada (401 → `/entrar?motivo=sessao`, SS-03) · **H** lista desatualizada (a linha escolhida já não existe: **`404`** → estado H; **`204` idempotente** de SES-39 é sucesso normal de F-03 — REV36-04; lista recarrega) |
| **SS-02** | `/conta` — confirmação inline | Grupo `.ms-confirmar` de «Sair dos outros aparelhos» | **A** com 1 outro aparelho · **B** com 2+ (contagem) · **C** ocupado («Saindo…») · **D** erro inline (rede/5xx/429) |
| **SS-03** | `/entrar?motivo=sessao&voltar=…&perdidos=N` | **Reuso de CM-05/CM-06 (M1)** — a pessoa chega aqui quando outro aparelho a derrubou | Sem desenho novo: só confirmar que `voltar=%2Fconta` volta para `/conta` e a fila local do aparelho derrubado informa `perdidos=N` |

> «Telas» contadas para o fechamento: **3** (`SS-01`, `SS-02`, `SS-03`; SS-03 é reuso declarado).

## 3 · Os 3 tipos de linha (o que o servidor precisa mandar)

O servidor deriva o rótulo do `user-agent` da sessão **uma vez** (no momento da resposta) e devolve campos estruturados; o cliente monta a linha e trata `null`/desconhecido.

### Regras de derivação do rótulo [D] (implementação sugerida ao SES4; a verdade é a tabela)

| Campo | Valores possíveis | Como decide (UA, case-insensitive) | Fallback |
|---|---|---|---|
| `aparelho` | `'computador'` \| `'celular'` \| `'tablet'` \| `'desconhecido'` | `iPad` ou `Tablet` → tablet; `iPhone`/`iPod` **ou** `Android` **com** `Mobile`/`Mobi` → celular; `Android` sem `Mobile`/`Mobi` → tablet; `Windows`/`Macintosh`/`X11`/`Linux` → computador. **Nota:** iPad com UA de desktop (`Macintosh`) cai em computador/macOS | `desconhecido` |
| `navegador` | `'Chrome'` \| `'Edge'` \| `'Firefox'` \| `'Safari'` \| `'Samsung Internet'` \| `'Opera'` \| `'Outro'` | Ordem: Edge (`Edg/`) → Opera (`OPR/`) → Samsung (`SamsungBrowser`) → Firefox (`Firefox/`/`FxiOS`) → Chrome (`Chrome/`/`CriOS`, sem Edge/Opera/Samsung) → Safari (`Safari/` com `Version/` e sem `Chrome`) | `Outro` |
| `sistema` | `'Android'` \| `'iOS'` \| `'iPadOS'` \| `'Windows'` \| `'macOS'` \| `'Linux'` | Android primeiro; iPhone/iPod → iOS; iPad → iPadOS; Windows; Macintosh → macOS; Linux | `null` (desconhecido **não** vira «Outro») |
| `rotulo` | string pronta | `navegador + (sistema ? ' · ' + sistema : '')` quando houver navegador; senão «Aparelho desconhecido». Sistema `null` → só «{navegador}» (nunca «Chrome · Outro») | «Aparelho desconhecido» |

- **Navegador não é confidencial**: o rótulo é apresentado como «Chrome · Android», nunca o UA completo. O UA bruto **não sai da API**.
- **Sessões antigas (UA nulo)** → `aparelho:'desconhecido'`, `navegador:null`, `sistema:null`, `rotulo:'Aparelho desconhecido'`; linha mostra «Aparelho desconhecido · não sabemos qual» e **continua revogável**.
- **Dois aparelhos iguais** (dois Chrome/Android): o rótulo se repete; a distinção é «último uso» e «entrou em» (data/hora) e a ordem (mais recente primeiro). Não inventar «Chrome 2».

## 4 · Contrato esperado (resumo; detalhe em `09-handoff`)

| Rota | Auth | Corpo | Sucesso | Erros |
|---|---|---|---|---|
| `GET /api/auth/sessions` | `requireAuth` | — | `200 { sessions:[{ id, atual, aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm }], total }` | `401 unauthorized`, `5xx` |
| `DELETE /api/auth/sessions/:id` | `requireAuth` + `Origin` | — | `204` (idempotente: já revogada/expirada → `204`) | `400 invalid_input` · `401` · `404 not_found` (id inexistente **ou de outro usuário**) · `409 current_session` · `429` |
| `POST /api/auth/sessions/revoke-others` | `requireAuth` + `Origin` | `{}` (vazio, estrito) | `200 { revogadas: N }` | `400 invalid_input` · `401` · `429` · `5xx` |

- `GET` lista **só** as sessões do usuário da sessão atual: `revoked_at IS NULL AND expires_at > now`, `ORDER BY (id = atual) DESC, last_seen_at DESC`.
- `id` é o `sessions.id` (uuid) — opaco; **nunca** `token_hash`.
- `409 current_session`: `DELETE` do id marcado `atual` é recusado pelo servidor (o cliente não oferece a ação; é defesa contra aba velha).
- `POST /api/auth/sessions/revoke-others` revoga **todas** as demais do usuário e **preserva** a atual.
- `retry-after` (header) em `429`; `204` em `DELETE` mesmo se já revogada/expirada (idempotente, SES-39 — evita erro em dupla aba). O cliente trata todo `204` como sucesso normal (F-03) e reserva o estado H para o `404` (REV36-04; `02` §1/§3).

## 5 · Cortes declarados (fora deste SES1)

- **IP / localização aproximada** — não guardar e não mostrar (`08-privacidade-lgpd…` §2; DS-02).
- **Expiração deslizante** ou «manter conectado» — o TTL é fixo de 30 dias (`ADR-0011` §1) e não muda aqui.
- **Sair deste aparelho / encerrar a própria sessão pelo botão da lista** — a sessão atual só sai por «Sair» (bloco seguinte), que também limpa cache/fila/snapshot; revogar pelo id não faria essa limpeza.
- **Notificação (push/e-mail) de «nova sessão»** — proposta futura (`07-decisoes-abertas.md` DS-06).
- **Histórico de sessões encerradas** — a lista só mostra as ativas; revogadas ficam no banco para auditoria (não aparecem).
- **Painel de administrador / suporte** — não existe papel global (`ADR-0021`).
- **«Encerrar todas, inclusive esta»** — já existe «Sair»; não duplicar.
