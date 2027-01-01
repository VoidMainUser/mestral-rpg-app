# 03 · Trechos de código e decisões (literais) — sessão, logout, 401, confirmação inline

- **Card:** SES1 · **Data:** 2026-01-01 · **Convenção:** extratos **literais** do repositório (cópia), sem interpretação. Linhas indicadas no início de cada bloco.

## 1 · `app/server/src/auth.js:149-186` — criar e revalidar sessão

```js
export function createSession(db, userId, { ttlDays = 30, now = new Date() } = {}) {
  const id = randomUUID()
  const token = randomBytes(32).toString('base64url')
  const createdAt = now.toISOString()
  const expiresAt = new Date(now.getTime() + ttlDays * 86400000).toISOString()
  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, revoked_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL)`,
  ).run(id, userId, sha256Hex(token), createdAt, expiresAt, createdAt)
  return { token, expiresAt }
}

// BE-06 (MEL-21): `last_seen_at` é atualizado no uso da sessão, mas com
// histerese (TOUCH_INTERVAL) para não virar uma escrita por requisição em
// rota quente. ...
export const LAST_SEEN_TOUCH_INTERVAL_MS = 5 * 60 * 1000

export function getSessionUser(db, token, { now = new Date() } = {}) {
  ...
  const row = db
    .prepare(
      `SELECT s.id AS sessionId, s.last_seen_at AS lastSeenAt,
              u.id, u.email, u.name
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ?`,
    )
    .get(sha256Hex(token), nowIso)
  if (!row) return null
  ...
    db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(nowIso, row.sessionId)
  }
  return { id: row.id, email: row.email, name: row.name }
}
```

## 2 · `app/server/src/auth.js:143-147` e `:221-227` — revogar (todas × atual)

```js
export function revokeAllSessions(db, userId, nowIso = new Date().toISOString()) {
  db.prepare(
    'UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL',
  ).run(nowIso, userId)
}
```

```js
export function revokeSession(db, token) {
  if (typeof token !== 'string' || token === '') return false
  const result = db
    .prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
    .run(new Date().toISOString(), sha256Hex(token))
  return result.changes > 0
}
```

## 3 · `app/server/src/routes/auth.route.js:372-382` — logout e `/me`

```js
  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies?.[SESSION_COOKIE]
    if (token) revokeSession(db, token)
    clearSessionCookie(reply, config)
    return reply.code(204).send()
  })

  app.get('/api/auth/me', { preHandler: requireAuth(db) }, async (request) => ({
    user: publicUser(db, request.user.id),
  }))
```

## 4 · `app/server/src/write-limit.js:51-64` — famílias sensíveis (nenhuma de sessões)

```js
export function sensitiveFamily(pathname) {
  if (pathname === '/api/campaigns/import') return 'import'
  if (/^\/api\/campaigns\/[^/]+\/whispers$/.test(pathname)) return 'whisper'
  if (/^\/api\/campaigns\/[^/]+\/messages$/.test(pathname)) return 'message'
  if (/^\/api\/campaigns\/[^/]+\/rolls$/.test(pathname)) return 'roll'
  if (/^\/api\/campaigns\/[^/]+\/handouts$/.test(pathname)) return 'handout'
  if (pathname === '/api/auth/change-password') return 'password'
  if (pathname === '/api/auth/set-password') return 'password'
  if (pathname === '/api/auth/account/delete') return 'account_delete'
  if (/^\/api\/campaigns\/[^/]+\/invites(\/[^/]+\/resend)?$/.test(pathname)) return 'invite'
  if (/^\/api\/campaigns\/[^/]+\/characters\/[^/]+\/death-save$/.test(pathname)) return 'death_save'
  return null
}
```

## 5 · `app/web/src/context/AuthContext.jsx:151-172` — 401 global (contrato M1)

```js
  /* Sessão expirada (401 em qualquer chamada — contrato-auth §4): sem toast; conta a fila antes de
     limpar o aparelho; volta para /entrar?motivo=sessao&voltar=…&perdidos=N (N 1–99). */
  useEffect(() => {
    const on401 = () => {
      const u = ref.current.user
      if (!u) return
      let perdidos = 0
      try { perdidos = lerFila(u.id).length } catch { perdidos = 0 }
      limparLocal(u.id)
      const p = window.location.pathname
      setEstado((s) => ({ ...s, user: null, campanhas: [], sessaoExpirada: true }))
      if (p !== '/entrar') {
        const voltar = p + window.location.search
        let destino = '/entrar?motivo=sessao&voltar=' + encodeURIComponent(voltar)
        if (perdidos >= 1 && perdidos <= 99) destino += '&perdidos=' + perdidos
        window.history.replaceState(null, '', destino)
        window.dispatchEvent(new CustomEvent('mestral:navegar'))
      }
    }
    window.addEventListener('mestral:nao-autorizado', on401)
    return () => window.removeEventListener('mestral:nao-autorizado', on401)
  }, [limparLocal])
```

## 6 · `app/web/src/screens/Conta.jsx:111-141` — bloco «Sair» e bloco de perigo (onde o novo bloco entra)

```jsx
      <section className="conta-sec">
        <h2 className="conta-sec__titulo">Sair</h2>
        <p className="ap-p">Você sai neste aparelho. O que estava guardado para ler offline é apagado.</p>
        {sairEstado.erro ? (
          <AlertaAuth tipo="erro" titulo="Não foi possível sair" texto={sairEstado.erro} foco={false}>
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setTick((t) => t + 1); sairAgora() }} disabled={sairEstado.ocupado || sairEstado.espera > 0}>Tentar de novo</button>
          </AlertaAuth>
        ) : null}
        {sairEstado.confirmar ? (
          <div className="ms-confirmar" role="group" aria-label="Confirmar saída">
            <p className="ap-p"><b>Confirmar saída</b></p>
            <p className="ap-p">{fila === 1 ? 'Você tem 1 item ainda não enviado. Ele será perdido ao sair.' : 'Você tem ' + fila + ' itens ainda não enviados. Eles serão perdidos ao sair.'}</p>
            <div className="ms-confirmar__acoes">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" autoFocus onClick={() => setSairEstado((s) => ({ ...s, confirmar: false }))}>Cancelar</button>
              <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={sairAgora} disabled={sairEstado.ocupado}>{sairEstado.ocupado ? 'Saindo…' : 'Sair mesmo assim'}</button>
            </div>
          </div>
        ) : (
          <div className="conta-acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={clicarSair} disabled={sairEstado.ocupado || sairEstado.espera > 0}><Icon n="sair" s={18} />Sair</button>
            {sairEstado.espera > 0 ? <p className="ap-nota" role="status">Aguarde {sairEstado.espera} s para tentar de novo.</p> : null}
          </div>
        )}
      </section>

      <section className="conta-perigo" aria-labelledby="conta-perigo-t">
        <h2 className="conta-perigo__titulo" id="conta-perigo-t"><Icon n="alerta" s={18} />Excluir minha conta</h2>
        <p className="ap-p">Apaga sua conta, seus personagens e o que você escreveu nas mesas. <b>Não tem volta.</b></p>
        <div className="conta-acoes"><Link className="ms-btn ms-btn--destrutivo ms-btn--48" to="/conta/excluir">Excluir minha conta</Link></div>
        <p className="ap-note">Antes de confirmar, mostramos exatamente o que é apagado e o que fica.</p>
      </section>
```

## 7 · `app/web/src/screens/Conta.jsx:401-427` — padrão de carregando e erro de bloco (M1)

```jsx
  if (carregando) {
    return (
      <AuthShell largo ... rodape={false}>
        <div className="ms-auth__esqueleto" role="status" aria-busy="true" aria-label="Conferindo o que será apagado">
          <p className="ms-auth__apoio">Conferindo o que será apagado…</p>
          <span className="ms-esqueleto ms-esqueleto--texto"></span>
          <span className="ms-esqueleto ms-esqueleto--texto-2"></span>
          <span className="ms-esqueleto ms-esqueleto--campo"></span>
        </div>
      </AuthShell>
    )
  }
  ...
        <AlertaAuth
          tipo="erro"
          titulo={offline ? 'Sem conexão' : 'Não consegui conferir o que será apagado'}
          texto={offline ? 'Conferir o que será apagado precisa de conexão. Nada foi apagado.' : 'Nada foi apagado. Tente de novo em instantes.'}
          foco={false}
        >
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setTick((t) => t + 1)}>Tentar de novo</button>
        </AlertaAuth>
```

## 8 · Decisões existentes que o SES1 herda

- **`decisoes\ADR-0011:11` (cópia):** «cookie `mestral_sid` opaco (token aleatório 32 bytes base64url; só o SHA-256 no banco), **HttpOnly**, **SameSite=Lax**, **Secure** quando `COOKIE_SECURE=true` ou `NODE_ENV=production`, `Path=/`, `Max-Age = SESSION_TTL_DAYS × 86400` (**30 dias**), expiração fixa por `expires_at`, revogação por `revoked_at`; `last_seen_at` atualizado com histerese (5 min)».
- **`decisoes\ADR-0011:29` (cópia):** «**Revalidação contínua:** toda requisição revalida a sessão no banco (`getSessionUser`); WS faz sweep de sessão/membership a cada `publish` (sessão revogada → fecha 4401; perdeu papel → corta entrega). Sem cache de autorização entre eventos.»
- **`decisoes\ADR-0011:58` (cópia):** «- Multi-device/sessões ativas por usuário (não há tela de gerenciar sessões; só revogação no logout/reset).»
- **`decisoes\ADR-0022:24` (cópia, §6):** «`401 unauthorized` em qualquer `/api/*` com `!noAuthRedirect` e WS `4401` disparam o evento global → **sem toast**; contar a fila (`contarFila`) **antes** de `limparLocal(uid)`; `replaceState('/entrar?motivo=sessao&voltar=' + encodeURIComponent(pathname+search) + (perdidos ? '&perdidos=' + N : ''))`…».
- **`ux\21-conta-membros\06-criterios-aceite-mc.md:95` (cópia, MC-56):** «**não existe** controle de trocar e-mail, editar nome, avatar/foto de conta, 2FA, gerenciar sessões/aparelhos, «sair de todos os aparelhos»…».
- **`ux\26-push\00-index.md:5` (cópia):** «…o cartão explícito em `Sua conta → Notificações` (`/conta`, sem rota nova)…» e `resumo-ux.md:20`: «lista de aparelhos com rótulo e remoção individual (fica para o SES1, se quiser — aqui só o total e "desativar nos outros")».
