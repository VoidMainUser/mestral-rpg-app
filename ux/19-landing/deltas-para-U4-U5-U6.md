# Deltas para U4 / U5 / U6 — FIX2 (revisão R2 do H1)

- **Card:** FIX2 (H1, `ux\19-landing\`) · **Data:** 2026-12-30 · **Base:** `ux\23-revisoes\R2-H1-landing.md` (commit `7a0dfe4`) — achados `REV3-01…09`.
- **Para quem:** U4 (spec técnica), U5 (implementação em `app\web`), U6 (e2e Playwright).
- **Regra:** os 5 assuntos abaixo foram fechados pelo H1; o resto do H1 continua valendo (`06-criterios-aceite-la.md`, `08-handoff-h2-h3-u4.md`). **Nada em `app\` foi tocado por este card** — é delta de especificação.

## 1 · Contrato `checarAcesso`: `{id, role, status}` (REV3-01)

| Onde | Hoje | Depois (H1) |
|---|---|---|
| `app\web\src\App.jsx:136` | `.map((c) => ({ id: c.id, role: c.role }))` | **`.map((c) => ({ id: c.id, role: c.role, status: c.status }))`** |
| `app\web\src\router.js:83-84` (comentário do contrato) | `campanhas: [{id, role}]` | `campanhas: [{id, role, status}]` |
| `GET /api/campaigns` | já devolve `role` e `status` (`campaigns.route.js:110,122`) | **sem mudança de API** |

- **Regra:** «ativa» = **`status !== 'archived'`**; quem conta é o `checarAcesso` (regra `raiz` logado), nunca o componente.
  - **exatamente 1 ativa** → `/c/<idDaAtiva>/mesa` (mesmo com arquivadas ao lado);
  - **0 ou ≥ 2 ativas** → `/campanhas` (inclui «só 1 arquivada»);
  - `replace` em ambos; offline com sessão guardada, a mesma regra vale com as `campanhas` do cache.
- **Testes:** unidade de `checarAcesso` (0, 1 ativa, 2 ativas, 1 ativa + 1 arquivada, só arquivada); e2e LA-11 casos A–E.

## 2 · Rotas e destinos de `/` logado — e a marca do topo (REV3-02)

| Rota | Deslogado | Logado |
|---|---|---|
| `/` | **L-01 landing** (qualquer `setupRequired`; nunca redireciona para `/entrar`) | 1 ativa → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 ativas → `/campanhas`; `replace`; **nunca** a landing (LA-11/LA-12) |
| `/setup`, `/primeiro-acesso` | `setupRequired` ? `/criar-conta` : `/entrar` (`replace`) | `/entrar` (`replace`; ≥ 1 conta) |
| `/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email` | tela normal (`setupRequired` não gateia) | `/campanhas` |
| `/convite/:token` | prévia (não passa por `/`) | prévia (IV-05) |

- **Marca do topo (`PublicShell`, `Shells.jsx:39`):** `to="/"` **sempre** — delta de `to={auth.user ? '/campanhas' : '/'}`. Logado, clicar na marca leva a `/` e o destino é o da regra acima (1 ativa → Mesa; senão `/campanhas`). LA-34.

## 3 · Teto de boot de 10 s + splash C23 (REV3-02)

- **Dono do teto: `AuthContext.iniciar`** (`app\web\src\context\AuthContext.jsx:45-76`) — timer/abort de **10 s** sobre a cadeia `/api/auth/status` → `/api/auth/me` → `/api/campaigns`. Ao estourar: `carregando:false`, `erro` setado → `/` mostra a landing + faixa «Não consegui falar com o servidor agora. Tente de novo em instantes.» + **[Tentar de novo]** (LA-14/LA-15). **`App` não dispara timeout próprio.**
- **`Campanhas.carregar`** (`Publicas.jsx:504-508`, chama `auth.carregarCampanhas`) com o mesmo teto → `BlocoErro` «Não consegui carregar suas campanhas.» + [Tentar de novo] (LA-25), nunca o onboarding.
- **Splash C23** (`app\web\index.html:62-68`, 1×/sessão, ≤ 1,2 s, `ux\12`): é **irmão do app** e não muda; **não conta** como frame da landing no MED-BOOT (LA-12); **não** precede o `h1` focado (LA-35); dispensa por toque/Enter/Esc sem roubar foco.

## 4 · Offline na raiz: 2 ramos (REV3-03)

| Ramo | Condição | Resultado |
|---|---|---|
| **(a)** | há sessão guardada válida neste aparelho (`lerSessaoLocal()` / cache) e a rede falha | o boot reabre o **app em cache** (`AuthContext.jsx:63-72`; `offlineBoot=true`): em `/` vale LA-11 **com as `campanhas` do cache**; a **landing nunca aparece**; `/c/:id/mesa` em cache e a fila de mensagem/rolagem continuam como hoje |
| **(b)** | **não** há sessão guardada | `/` → **L-01** + faixa: LA-13 (shell abriu do cache, offline) ou LA-14 («Não consegui falar com o servidor agora.» + [Tentar de novo], se o boot falhou sem cache) |

- **`App.jsx:180-182` (`auth.erro && raiz → <PrimeiroAcesso/>`) é removido** — prova: LA-14. `/`, `/setup` e `/primeiro-acesso` nunca mostram o setup antigo.

## 5 · Outros deltas do FIX2 (U5/U6)

- **`tema.js`:** troca `meta[name=theme-color]` junto com `data-tema` — `#12100d` (escuro) ↔ `#ece3d0` (claro), antes do paint (LA-16; obrigatório).
- **L-03 «Tenho um convite»:** `Esc` fecha o painel e devolve o foco ao botão (LA-21/LA-36).
- **Link colado:** navega só pelo `pathname` (sem open redirect); **host precisa ser o do Mestral** (`mestral-rpg.com.br`/`www.mestral-rpg.com.br`); `localhost`/`127.0.0.1` (qualquer porta) **só em dev**; caminho relativo `/convite/<token>` vale em qualquer host; outro host → erro inline, **sem navegar** (LA-22/23).
- **`robots index,follow`** na raiz: sinal, **sem LA próprio** (o app autenticado não é indexável na prática; o crawler que executa JS vê a landing, que é o público).
- **Copy (`03-copy-pt-br.md`):** hero sem «ao vivo» («A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.»); bloco 3 «…as notas dele ficam só com ele.»; bloco 2 «em 1 toque».
- **Critérios (`06-criterios-aceite-la.md`):** LA-02 (< 400 px sem faixa / < 520 px com faixa de estado); LA-09 (≥ 80%, n≥3; com n=5, ≥ 4 de 5); LA-17 (LCP do `h1` **após o boot** ≤ 2,5 s em 4G lento, `[NV]`, separado de 0 terceiros/CLS); LA-11 caso E (1 ativa + 1 arquivada → Mesa da ativa).

## 6 · Como verificar (U6)

- `landing.spec`: LA-11 (A–E), LA-12 (sem flash; splash ignorado), LA-13 (2 ramos), LA-14 (500 + estouro de 10 s), LA-15 (atraso > 10 s), LA-16 (`theme-color` nos 2 temas), LA-22/23 (host/localhost), LA-34 (marca → `/`).
- `papeis.spec`: LA-11 caso E; marca logada (→ `/` → regra).
- Unidade: `checarAcesso` (0 / 1 ativa / ≥ 2 ativas / 1 ativa + arquivada / só arquivada); parser do link (host canônico × `localhost` em dev).

SOURCES (NAVEGAÇÃO — DELTA)

- `ux\23-revisoes\R2-H1-landing.md` → achados `REV3-01…09` (base do FIX2)
- `ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md` → §3/§5/§6 (contrato `{id, role, status}`, marca → `/`, deltas de `App.jsx`/`Shells.jsx`/`AuthContext.jsx`)
- `ux\19-landing\02-analysis\02-fluxos-e-estados.md` → §0 (regras 8–10), F-01, F-07 ⟲ (2 ramos), §2.1, §3 (link colado), §5
- `ux\19-landing\02-analysis\06-criterios-aceite-la.md` → LA-02, LA-09, LA-11, LA-12, LA-13, LA-14, LA-15, LA-16, LA-17, LA-21, LA-22, LA-23, LA-34, LA-36
- `ux\19-landing\02-analysis\03-copy-pt-br.md` → §1.1 (`theme-color`, `robots`), §1.2 (hero), §1.3 (blocos 2 e 3), §3 (`Esc`, host)
- `ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md` → §3 (itens 1, 6, 9, 11–14) e §4 (U5/U6)
- `ux\19-landing\02-analysis\07-decisoes-abertas.md` → «Decisões de UX fechadas na revisão R2 (FIX2)»
