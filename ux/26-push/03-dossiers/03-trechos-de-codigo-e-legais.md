# 03 · Trechos literais de código, copy vigente e ADRs (referência para auditoria)

- **Card:** PU1 · **Data:** 2026-12-31 · Trechos **verbatim** (recortados) dos arquivos citados. Não interpretar aqui: interpretação está nas camadas L2.

## 1 · Service worker — o que existe (e o vazio de push)

`app\web\sw\sw-template.js:1-13` (cabeçalho):
```
/* Service worker do Mestral (escrito à mão — arquitetura §4.3/§9).
   - install: precache do app shell (nunca /api, /ws, sw.js) …
   - message SKIP_WAITING: quando o usuário confirma, ativa a versão nova (skipWaiting()).
   - activate: apaga caches antigos, clients.claim(); a página recarrega uma vez no controllerchange.
   …
   - /ws, non-GET e cross-origin passam direto. Cache API nunca é usada para escrita (outbox é localStorage). */
```

`app\web\sw\sw-template.js:60-86` (handlers de mensagem existentes):
```
self.addEventListener('message', (event) => {
  const data = event.data || {}
  if (data.type === 'SKIP_WAITING') { self.skipWaiting() }
  else if (data.type === 'SET_SCOPE') { … }
  else if (data.type === 'CLEAR_CACHES') { … }
})
```
`app\web\sw\sw-template.js:164-185`: `fetch` (navegação network-first; `/api` só leitura de campanhas; `/sw.js` e `/ws` passam direto). **Não há** `addEventListener('push')` nem `addEventListener('notificationclick')` em todo o arquivo (1-185).

## 2 · PWA client — helpers que o push reusa

`app\web\src\pwa.js:40-52`:
```js
export function emModoApp() {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      if (window.matchMedia('(display-mode: standalone)').matches) return true
      if (window.matchMedia('(display-mode: window-controls-overlay)').matches) return true
      if (window.matchMedia('(display-mode: minimal-ui)').matches) return true
    }
  } catch { /* ignora */ }
  try {
    if (typeof navigator !== 'undefined' && navigator.standalone === true) return true
  } catch { /* ignora */ }
  return false
}
```
`app\web\src\pwa.js:54-68`:
```js
export function plataformaInstalacao(ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '')) {
  const s = String(ua || '')
  if (/iphone|ipad|ipod/i.test(s)) return 'ios'
  if (/android/i.test(s)) return 'android'
  return 'desktop'
}
export function instrucoesInstalacao(ua) {
  const p = plataformaInstalacao(ua)
  if (p === 'ios') return 'No iPhone/iPad (Safari): toque em Compartilhar → «Adicionar à Tela de Início».'
  if (p === 'android') return 'No Chrome do Android: menu ⋮ → «Instalar app» (ou «Adicionar à tela inicial»).'
  return 'No Chrome ou Edge do computador: ícone de instalar na barra de endereço → «Instalar».'
}
```
`app\web\src\pwa.js:182-184`:
```js
if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
if (!(import.meta && import.meta.env && import.meta.env.PROD)) return
```

## 3 · Badge in-app «Sua vez» — a regra que o servidor precisa repetir

`app\web\src\components\Shells.jsx:92-101`:
```js
function badgesAbas(camp) {
  const b = {}
  if (camp.combate) {
    b.combate = { txt: 'R' + (camp.combate.round ?? 1) }
    const atual = (camp.combate.combatants || []).find((x) => x.id === camp.combate.currentCombatantId)
    if (atual?.characterId) {
      const f = camp.personagens.find((x) => x.id === atual.characterId)
      if (f && f.ownerUserId === camp.uid) b.combate = { txt: 'Sua vez' }
    }
  }
  return b
}
```

## 4 · `/conta` — ordem dos blocos hoje

`app\web\src\screens\Conta.jsx:73-148` (recorte com as linhas de cada bloco):
```
73  <AuthShell largo titulo="Sua conta" kicker="Sua conta" antes={<BackLink to="/campanhas">Minhas campanhas</BackLink>} rodape={false}>
75    <div className="conta-id"> … avatar + nome … </div>
80    <section className="conta-sec"><h2 className="conta-sec__titulo">Seu e-mail</h2> … </section>
86    <section className="conta-sec"><h2 className="conta-sec__titulo">Como você entra</h2> … </section>
91    <section className="conta-sec"><h2 className="conta-sec__titulo">Senha</h2> … </section>
111   <section className="conta-sec"><h2 className="conta-sec__titulo">Sair</h2> … </section>
136   <section className="conta-perigo" aria-labelledby="conta-perigo-t"><h2 …>Excluir minha conta</h2> … </section>
143   <p className="ap-note conta-rodape">Privacidade: <Link to="/privacidade">…</Link> · <Link to="/termos">…</Link></p>
```
→ o bloco «Notificações» entra **entre :109 (fim de «Senha») e :111 (início de «Sair»)**.

## 5 · Política de Privacidade — trechos a emendar

`app\web\src\screens\Legais.jsx:15-16`:
```js
export const VIGENCIA = '30 de dezembro de 2026'
export const CONTATO_PENDENTE = 'pendente de definição pelo responsável do Mestral — nenhum e-mail oficial foi publicado ainda'
```
`:73-82` (§1):
```
<h3 className="ms-cartao__meta">Preferências locais</h3>
<p className="ap-p">No seu próprio aparelho ficam o tema (escuro ou claro), o controle de abertura (splash) e a cópia local do app para uso offline (service worker). Eles não são enviados ao servidor.</p>
```
`:85-87` (§2): «Para autenticar a sua conta e manter a sessão; entregar o feed ao vivo, …; enviar convites; manter cópias de segurança; e impedir abuso …»
`:95-102` (§4):
```
<li><b>Fly.io</b> — hospedagem do app, banco e arquivos.</li>
<li><b>Google</b> — apenas no login com Google, quando ele existir e você optar por usá-lo.</li>
<li><b>Resend</b> — apenas para e-mail de recuperação de senha, quando esse envio estiver ativo.</li>
```
`:117-118` (§7): direitos LGPD + «excluir a sua conta pelo próprio app … e exportar o conteúdo …».

## 6 · ADRs — frases que restringem o desenho

- `decisoes\ADR-0009-tema-claro.md`: «…tema é preferência do dispositivo (…), nunca no servidor»; «AA em texto (4,5:1) e UI (3:1); foco visível, nada dependendo de hover; **offline**, sem CDN, sem fontes externas…».
- `decisoes\ADR-0011-sessao-auth.md`: cookie `mestral_sid` `HttpOnly`, `SameSite=Lax`, `Secure`, `Max-Age = SESSION_TTL_DAYS × 86400` (30 dias); WS `4401` sessão inválida, `4403` Origin; «tema e apontamentos são do dispositivo, **nunca** do servidor».
- `decisoes\ADR-0020-convite-por-email.md`: «o token só existe em hash no banco (`invites.token_hash = sha256(token)`), então **um reenvio não consegue reenviar «o mesmo link»** sem guardar o token em claro»; aceite por `/api/invites/:token/join` (conta existente, ADR-0012) e `/accept` (conta nova); padrão 7 dias.
- `decisoes\ADR-0019-exclusao-conta.md`: exclusão imediata; FKs em cascata; o que apaga e o que fica.

## 7 · `README.md:244` (proposta que originou o card)
```
| Push notifications (Web Push) | exige VAPID/serviço de push e consentimento; sem isso o feed/WS + badge já avisam quem está no app. |
```
