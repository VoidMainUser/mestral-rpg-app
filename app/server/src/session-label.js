// SES4 · Sessoes ativas por usuario — derivacao do rotulo do aparelho a
// partir do `user_agent` da sessao (UX `ux\28-sessions\02-analysis\01` §3,
// com os ajustes REV26-10 do R21-SES1).
//
// Regras (puras, sem banco — testaveis com UAs reais/estranhos/vazios):
// - `aparelho`: 'computador' | 'celular' | 'tablet' | 'desconhecido'
//     iPad/Tablet -> tablet; iPhone/iPod -> celular; Android COM token
//     Mobile/Mobi -> celular; Android SEM Mobile/Mobi (ex.: Galaxy Tab, que
//     nao diz `Tablet`) -> tablet (REV26-10a); Mobi generico -> celular;
//     Windows/Macintosh/X11/Linux -> computador; senao desconhecido.
// - `navegador`: ordem Edge (`Edg/`) -> Opera (`OPR/`) -> Samsung
//   (`SamsungBrowser`) -> Firefox (`Firefox/`/`FxiOS`) -> Chrome
//   (`Chrome/`/`CriOS`, sem Edge/Opera/Samsung) -> Safari (`Safari/` com
//   `Version/` e sem `Chrome`) -> 'Outro'. UA ausente/vazio -> null.
// - `sistema`: Android (primeiro) -> iOS (iPhone/iPod) -> iPadOS (iPad) ->
//   Windows -> macOS (Macintosh) -> Linux -> null (REV26-10b: sistema
//   desconhecido e `null`, nunca 'Outro', para o rotulo poder ser so o
//   navegador).
// - `rotulo`: `'{navegador} · {sistema}'` quando ha navegador conhecido e
//   sistema; `'{navegador}'` quando ha navegador conhecido e sistema null;
//   'Aparelho desconhecido' quando nao ha UA ou o navegador e 'Outro'
//   (REV26-10b: 'Outro · Windows' nao vai para a tela; SES-35 admite so as
//   tres formas).
// O `user_agent` bruto NUNCA sai da API — so estes campos enumerados.

// Limite contratado (DS-01 / SES-34): o UA e guardado truncado em 256.
export const UA_MAX_LENGTH = 256
export const ROTULO_DESCONHECIDO = 'Aparelho desconhecido'

// Remove controles C0/DEL/C1, separadores unicode e invisiveis (zero-width /
// bidi), colapsa espacos e trunca em UA_MAX_LENGTH pontos de codigo (nunca
// parte um par surrogate). Vazio/ausente -> null.
const UA_INVISIVEIS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g

export function sanitizeUserAgent(raw) {
  if (typeof raw !== 'string') return null
  const limpo = raw.replace(UA_INVISIVEIS, ' ').replace(/\s+/g, ' ').trim()
  if (limpo === '') return null
  const chars = Array.from(limpo)
  if (chars.length <= UA_MAX_LENGTH) return limpo
  return chars.slice(0, UA_MAX_LENGTH).join('').trim() || null
}

export function derivarAparelho(ua) {
  const texto = String(ua ?? '')
  if (/ipad/i.test(texto) || /tablet/i.test(texto)) return 'tablet'
  if (/iphone/i.test(texto) || /ipod/i.test(texto)) return 'celular'
  if (/android/i.test(texto)) return /mobile|mobi/i.test(texto) ? 'celular' : 'tablet'
  if (/mobi/i.test(texto)) return 'celular'
  if (/windows/i.test(texto) || /macintosh/i.test(texto) || /x11/i.test(texto) || /linux/i.test(texto)) {
    return 'computador'
  }
  return 'desconhecido'
}

export function derivarNavegador(ua) {
  const texto = String(ua ?? '')
  if (/edg\//i.test(texto)) return 'Edge'
  if (/opr\//i.test(texto)) return 'Opera'
  if (/samsungbrowser/i.test(texto)) return 'Samsung Internet'
  if (/firefox\//i.test(texto) || /fxios/i.test(texto)) return 'Firefox'
  if (/chrome\//i.test(texto) || /crios/i.test(texto)) return 'Chrome'
  if (/safari\//i.test(texto) && /version\//i.test(texto)) return 'Safari'
  return 'Outro'
}

export function derivarSistema(ua) {
  const texto = String(ua ?? '')
  if (/android/i.test(texto)) return 'Android'
  if (/iphone/i.test(texto) || /ipod/i.test(texto)) return 'iOS'
  if (/ipad/i.test(texto)) return 'iPadOS'
  if (/windows/i.test(texto)) return 'Windows'
  if (/macintosh/i.test(texto)) return 'macOS'
  if (/linux/i.test(texto)) return 'Linux'
  return null
}

export function rotuloDeSessao(rawUserAgent) {
  const ua = typeof rawUserAgent === 'string' ? rawUserAgent.trim() : ''
  if (ua === '') {
    return { aparelho: 'desconhecido', navegador: null, sistema: null, rotulo: ROTULO_DESCONHECIDO }
  }
  const aparelho = derivarAparelho(ua)
  const navegador = derivarNavegador(ua)
  const sistema = derivarSistema(ua)
  const rotulo =
    navegador === 'Outro'
      ? ROTULO_DESCONHECIDO
      : sistema
        ? `${navegador} · ${sistema}`
        : navegador
  return { aparelho, navegador, sistema, rotulo }
}
