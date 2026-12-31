# FIX-U6 · Ajustes da revisão R10 (U6 — frontend do auth v2) + U7-A1/A3

- **Card:** FIX-U6 (`t_3a4a03d5`) · **Data:** 2026-12-31.
- **Base:** HEAD `b7067ac` (R10 em `app\docs\fase-b\auth-v2\revisao-u6.md`; código do U6 em `322c51f` / `7745094`). U7 em `evidencia\pos-fase-b\auth-qa.md` (`3b0e121`).
- **Escopo:** `app\web\` (src, public, tests) + `app\e2e\tests\`. `app\server\` e `web\` do original **não** foram tocados. **Sem push** (U9 empurra).
- **Acréscimo do orchestrator aplicado junto:** U7-A1 e U7-A3 (abaixo).

## 1 · Achados R10 → correção → como verificar

| Achado | Status | Correção (arquivo) | Como verificar |
|---|---|---|---|
| **REV11-01** (Atrito) — «Sair da campanha» do jogador com `editá-ele`/`apagá-{as}` literal | Corrigido | `src\screens\Campanha.jsx`: `textoMeusPersonagens`/`textoJogadorSaindo` agora são frases completas por cardinalidade (ux\21 §4 — «editá-lo… apagá-la»; 2 → «editá-los… apagá-las»; 3+ → «e mais k»). Sem placeholders. | Vitest `test\r10-ajustes.test.jsx` (1/2/3+/0 personagens, sem `{`); e2e `12-conta-membros-sessao-og`: jogador com 1 ficha vê a frase completa e o corpo não contém `editá-ele`/`{as}`. |
| **REV11-02** (Atrito) — teto de 10 s do boot ausente | Corrigido | `src\context\AuthContext.jsx`: `TETO_BOOT_MS = 10_000`, `comTeto(ms, fn)` com `AbortController` + timer; `iniciar` envolve a cadeia status→me→campaigns com um `signal` só e `carregarCampanhas` também tem teto. `AbortError` → erro `tempo_esgotado` (mensagem em `api.js`), cai na faixa de erro do boot com [Tentar de novo] (LA-14/LA-15/AX-14). | Vitest `r10-ajustes.test.jsx`: `comTeto` aborta em 10 s; boot pendurado mostra a faixa + [Tentar de novo] e `signal.aborted`; `carregarCampanhas` rejeita com `tempo_esgotado`. |
| **REV11-03** (Atrito) — `aria-describedby` aponta id inexistente sem dica | Corrigido | `src\components\auth.jsx`: `CampoTexto` e `CampoSenha` montam `aria-describedby` com `[ajudaId, erroId].filter(Boolean)`; o span de erro de `CampoSenha` ganhou `id={cid+'-erro'}`. | Vitest `r10-ajustes.test.jsx` (3 casos: só erro, dica+erro, `CampoSenha` com requisitos+erro: todo id referenciado existe e é o texto certo). |
| **REV11-04** (Polimento) — `Esc` não cancela as confirmações inline | Corrigido | `src\screens\Campanha.jsx`: Membros (remover/transferir/sair) e Convites (revogar) tratam `Escape` em `document` enquanto a confirmação está aberta: fecha, limpa o erro e devolve o foco ao botão que abriu (`gatilhoRef`/`btnSairRef`/`revogarRef`); sucessos não roubam o foco. | e2e `12-conta-membros-sessao-og` (remover GM e sair jogador: Esc fecha + foco no gatilho; depois confirma) e `14-convite-email` (revogar: Esc + foco). |
| **REV11-05** (Polimento) — `motivo`/`perdidos` ficam na URL (F5 repete) | Corrigido | `src\screens\Auth.jsx` (`Entrar`): snapshot do anúncio (`motivo`/`perdidos`) em `useRef`; `useEffect` remove só `motivo` e `perdidos` da query via `replaceState` (preserva `voltar`/`erro`); banner lê o snapshot. Contrato §4.4. | Vitest `r10-ajustes.test.jsx` (URL vira `?voltar=%2Fc%2Fc1%2Fmesa`, remontagem limpa não repete); e2e `12-conta-membros-sessao-og` (sessão expirada: sem `motivo`/`perdidos` na URL, `voltar=/campanhas`, F5 não repete). |
| **REV11-06** (Polimento) — cancelar o prompt do Google sem feedback / botão preso | Corrigido | `src\auth\gsi.js`: `tipoNotificacaoGoogle(notif)` lê `moment.type`; `iniciarGoogle({ onCredential, onCancel })` avisa dispensa/cancelamento. `src\screens\Auth.jsx` (`useGoogle`): `onCancel('cancel')` mostra o literal `ERROS_GOOGLE.google_cancelado` e destrava o botão; dispensa silenciosa (`skipped`) só destrava. | Vitest `r10-ajustes.test.jsx` (callback `cancel`/`skipped`/vazio; `useGoogle` com `moment.type='cancel'` mostra o literal e reabilita); e2e `10-google-stub` (stub com `moment:{type:'cancel'}`). |
| **REV11-07** (Polimento) — `theme-color` claro só depois do bundle (LA-16) | Corrigido | `public\tema.js`: no ramo `claro`, além de `data-tema`, seta `meta[name=theme-color]` para `#ece3d0` no `<head>` (antes do paint). | Vitest `test\tema.test.js` (claro → `#ece3d0`; escuro mantém `#12100d`). |
| **REV11-08** (Polimento) — marca do topo logada ia direto a `/campanhas` (LA-34) | Corrigido | `src\components\Shells.jsx` (`PublicShell`): marca sempre `to="/"` (import `useAuth` removido); logado com 1 ativa o guard resolve a Mesa. | e2e `11-landing-papeis`: logado com 1 ativa em `/campanhas` → marca (`href="/"`) → `/c/:id/mesa`. |
| **REV11-09** (Polimento) — cobertura: definir senha só-Google, Esc/foco, contraste | Corrigido | e2e `10-google-stub` (conta só-Google → `/conta` → Definir senha → salvar → aviso em `/conta`); e2e de Esc/foco (ver REV11-04); Vitest `test\contraste.test.js`: lê os tokens reais de `ds.css`/`auth.css` (escuro/claro) e exige ≥ 4,5:1 nos pares usados (texto/texto-2/texto-3/primária/sobre-primária/destrutivo/erro/sucesso/aviso/info/Google). | `npm test` em `app\web` (17 arquivos) e `npm run e2e` em `app\e2e`. |

## 2 · Acréscimo do orchestrator — QA do U7

### U7-A1 (P0) — `/redefinir-senha` com token usado/expirado mostrava o formulário

- **Corrigido o que o contrato permite no frontend:**
  - `src\screens\Auth.jsx` (`RedefinirSenha`): valida o **formato** do token na montagem (`/^[A-Za-z0-9_-]{20,200}$/`, o mesmo do schema do servidor) — token vazio → «Link incompleto»; token malformado (`lixo123`) → «Este link não vale mais», **sem campo de senha**.
  - **Link reaberto no mesmo aparelho:** tokens já consumidos (resposta `200` ou `410 link_invalid`) ficam em `localStorage['mestral.reset.usados']` (últimos 10, só tokens já mortos); reabrir `/redefinir-senha?token=<mesmo>` mostra «Este link não vale mais» **antes** de digitar (reproduz o print 63 do U7: reabrir após o reset).
- **Limite honesto:** o contrato-auth §2.1/§3.12 **não tem endpoint de verificação** de token de reset (só `POST /api/auth/reset-password`, que consome o token, faz hash e troca a senha — não é seguro "sondar" no mount). Portanto um token **expirado ou usado em outro aparelho** ainda só é detectado no envio (410 → tela «não vale mais», já coberto). Para antecipar esse caso é preciso um `GET /api/auth/reset-password/token?token=…` (ou equivalente) no **servidor** — fora do escopo do FIX-U6 (proibido tocar `app\server\`); registrado no comment do card para o U8/U9.
- **Como verificar:** Vitest `auth-v2.test.jsx` (token inválido curto sem formulário; reaberto após sucesso sem formulário); e2e `09-auth-v2` (`?token=lixo123` → «não vale mais» sem campo; reabrir o `mail.path` após o reset → «não vale mais» sem campo).

### U7-A3 (P1) — sessão expirada via guard caía em `/entrar?voltar=…` sem `motivo=sessao`

- **Correção:** `src\context\AuthContext.jsx`: no boot, se havia sessão guardada no aparelho (`lerSessaoLocal().user`) e o `GET /api/auth/me` responde `401`, a sessão **expirou** (`sessaoExpirada: true`; também marcado no `on401`). `src\router.js` (`checarAcesso`): com `sessaoExpirada`, o guard de rota usa o **mesmo caminho do 401** — `/entrar?motivo=sessao&voltar=<voltarSeguro(caminho)>` (regra única de `voltar`, fallback `/campanhas`). Visitante sem sessão nenhuma continua indo para `/entrar?voltar=…` **sem** motivo (contrato §4.5 preservado). `src\App.jsx` passa a flag ao guard.
- **Como verificar:** Vitest `router.test.js` (sessão expirada → `motivo=sessao` + `voltar` sanitizado); e2e `12-conta-membros-sessao-og` (login → `/campanhas` → sessão revogada no servidor → navegação direta a `/campanhas` → aviso «Sua sessão expirou.» e URL limpa com `voltar=/campanhas` → login volta à rota).

## 3 · Execução real (fechamento)

- **`cd app\web && npm test`** — Vitest 5.1.2: **17 arquivos · 166/166 testes** (eram 15/149; +2 arquivos: `r10-ajustes.test.jsx` e `contraste.test.js`; +17 casos).
- **`cd app\e2e && npm run e2e`** — comando documentado no README (build de `app\web` + servidor efêmero + seed + teardown): **134 passed · 0 failed** (67 testes × 2 projetos `desktop-1280x720` / `mobile-360x800`, 5,8 min). Eram 64 × 2 = 128; novos: 2 em `10-google-stub`, 1 em `12-conta-membros-sessao-og` (sessão expirada no boot) = 67.
- **`git status`:** limpo após os commits (o resíduo não versionado `.tmp-p3-pyramid/`, scratch de tarefa anterior, foi removido).
- **Sem push** (o U9 empurra). `app\server\` intocado.
