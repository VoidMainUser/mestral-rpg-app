import { describe, expect, it } from 'vitest'
import {
  ROTULO_DESCONHECIDO,
  UA_MAX_LENGTH,
  derivarAparelho,
  derivarNavegador,
  derivarSistema,
  rotuloDeSessao,
  sanitizeUserAgent,
} from '../src/session-label.js'

// SES4 · unit — derivacao do rotulo da sessao (UX `ux\28-sessions\01` §3 +
// REV26-10 do R21-SES1). Nada aqui toca banco nem Fastify.
const UAS = {
  chromeAndroid:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  samsungAndroid:
    'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
  // Galaxy Tab: Android SEM o token Tablet e SEM Mobile (REV26-10a) -> tablet
  galaxyTab:
    'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  edgeWindows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
  operaLinux:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36 OPR/105.0.0.0',
  firefoxWindows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  safariMac:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
  safariIphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  safariIpad:
    'Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  firefoxIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15',
  chromeIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1',
  curl: 'curl/8.4.0',
  bot: 'Googlebot/2.1 (+http://www.google.com/bot.html)',
  // Safari sem Version/ (WebView) -> nao e Safari pelo contrato -> Outro
  webview: 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Safari/537.36',
  // navegador conhecido sem sistema identificavel -> rotulo so com o navegador
  semSistema: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0',
}

describe('rotuloDeSessao — tabela de derivacao (SES-34, SES-35, REV26-10)', () => {
  it.each([
    ['chromeAndroid', { aparelho: 'celular', navegador: 'Chrome', sistema: 'Android', rotulo: 'Chrome · Android' }],
    ['samsungAndroid', { aparelho: 'celular', navegador: 'Samsung Internet', sistema: 'Android', rotulo: 'Samsung Internet · Android' }],
    ['galaxyTab', { aparelho: 'tablet', navegador: 'Chrome', sistema: 'Android', rotulo: 'Chrome · Android' }],
    ['edgeWindows', { aparelho: 'computador', navegador: 'Edge', sistema: 'Windows', rotulo: 'Edge · Windows' }],
    ['operaLinux', { aparelho: 'computador', navegador: 'Opera', sistema: 'Linux', rotulo: 'Opera · Linux' }],
    ['firefoxWindows', { aparelho: 'computador', navegador: 'Firefox', sistema: 'Windows', rotulo: 'Firefox · Windows' }],
    ['safariMac', { aparelho: 'computador', navegador: 'Safari', sistema: 'macOS', rotulo: 'Safari · macOS' }],
    ['safariIphone', { aparelho: 'celular', navegador: 'Safari', sistema: 'iOS', rotulo: 'Safari · iOS' }],
    ['safariIpad', { aparelho: 'tablet', navegador: 'Safari', sistema: 'iPadOS', rotulo: 'Safari · iPadOS' }],
    ['firefoxIos', { aparelho: 'celular', navegador: 'Firefox', sistema: 'iOS', rotulo: 'Firefox · iOS' }],
    ['chromeIos', { aparelho: 'celular', navegador: 'Chrome', sistema: 'iOS', rotulo: 'Chrome · iOS' }],
    // navegador desconhecido -> 'Outro' no campo, rotulo nunca 'Outro · X' (REV26-10b/SES-35)
    ['curl', { aparelho: 'desconhecido', navegador: 'Outro', sistema: null, rotulo: ROTULO_DESCONHECIDO }],
    ['bot', { aparelho: 'desconhecido', navegador: 'Outro', sistema: null, rotulo: ROTULO_DESCONHECIDO }],
    ['webview', { aparelho: 'tablet', navegador: 'Outro', sistema: 'Android', rotulo: ROTULO_DESCONHECIDO }],
    // sem sistema -> rotulo so com o navegador (SES-35 admite «{navegador}»)
    ['semSistema', { aparelho: 'desconhecido', navegador: 'Chrome', sistema: null, rotulo: 'Chrome' }],
  ])('%s', (key, esperado) => {
    expect(rotuloDeSessao(UAS[key])).toEqual(esperado)
  })

  it('UA ausente/vazio/nulo -> Aparelho desconhecido (sessão anterior à migração)', () => {
    for (const ua of [null, undefined, '', '   ', '\n\t']) {
      expect(rotuloDeSessao(ua)).toEqual({
        aparelho: 'desconhecido',
        navegador: null,
        sistema: null,
        rotulo: 'Aparelho desconhecido',
      })
    }
  })

  it('a ordem de detecção respeita o contrato (Edge antes de Chrome; Opera antes de Chrome; Samsung antes de Chrome)', () => {
    expect(derivarNavegador(UAS.edgeWindows)).toBe('Edge')
    expect(derivarNavegador(UAS.operaLinux)).toBe('Opera')
    expect(derivarNavegador(UAS.samsungAndroid)).toBe('Samsung Internet')
    // Safari exige Version/ e ausência de Chrome
    expect(derivarNavegador(UAS.webview)).toBe('Outro')
    expect(derivarNavegador(UAS.safariMac)).toBe('Safari')
  })

  it('aparelho: iPad/Tablet, iPhone, Android com/sem Mobile, Mobi genérico, desktop e desconhecido', () => {
    expect(derivarAparelho('Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X)')).toBe('tablet')
    expect(derivarAparelho('Mozilla/5.0 (Linux; Android 14; Tablet)')).toBe('tablet')
    expect(derivarAparelho(UAS.safariIphone)).toBe('celular')
    expect(derivarAparelho(UAS.chromeAndroid)).toBe('celular')
    expect(derivarAparelho(UAS.galaxyTab)).toBe('tablet')
    expect(derivarAparelho('Mozilla/5.0 (Windows NT 10.0; ARM)')).toBe('computador')
    expect(derivarAparelho(UAS.safariMac)).toBe('computador')
    expect(derivarAparelho(UAS.operaLinux)).toBe('computador')
    expect(derivarAparelho('curl/8.4.0')).toBe('desconhecido')
  })

  it('sistema: Android primeiro, iPhone/iPod -> iOS, iPad -> iPadOS, Windows/macOS/Linux, senão null (nunca Outro)', () => {
    expect(derivarSistema(UAS.chromeAndroid)).toBe('Android')
    expect(derivarSistema(UAS.safariIphone)).toBe('iOS')
    expect(derivarSistema(UAS.safariIpad)).toBe('iPadOS')
    expect(derivarSistema(UAS.edgeWindows)).toBe('Windows')
    expect(derivarSistema(UAS.safariMac)).toBe('macOS')
    expect(derivarSistema(UAS.operaLinux)).toBe('Linux')
    expect(derivarSistema(UAS.curl)).toBeNull()
  })

  it('o rótulo nunca contém o UA bruto, versão nem palavras proibidas da tela (SES-35)', () => {
    for (const ua of Object.values(UAS)) {
      const r = rotuloDeSessao(ua)
      expect(r.rotulo).not.toMatch(/Mozilla|AppleWebKit|\d+\.\d+/)
      expect(r.rotulo).toMatch(new RegExp(`^(${['Chrome','Edge','Firefox','Safari','Opera','Samsung Internet'].join('|')})( · (Android|iOS|iPadOS|Windows|macOS|Linux))?$|^${ROTULO_DESCONHECIDO}$`))
    }
  })
})

describe('sanitizeUserAgent — higiene e truncamento (DS-01, SES-34)', () => {
  it('ausente/inválido/vazio -> null', () => {
    for (const raw of [undefined, null, '', '   ', '\u0000\u0001', 42, {}, []]) {
      expect(sanitizeUserAgent(raw)).toBeNull()
    }
  })

  it('colapsa espaços e remove controles C0/DEL/C1, separadores unicode, zero-width e bidi', () => {
    expect(sanitizeUserAgent('  Mozilla/5.0\n\t(X11; Linux)  ')).toBe('Mozilla/5.0 (X11; Linux)')
    expect(sanitizeUserAgent('A\u0000B\u007fC\u0085D\u2028E\u2029F')).toBe('A B C D E F')
    expect(sanitizeUserAgent('Chrome\u200b/120\u202e Batata\u2066x')).toBe('Chrome /120 Batata x')
    expect(sanitizeUserAgent('\ufeffMozilla/5.0')).toBe('Mozilla/5.0')
  })

  it('trunca em 256 code points (não em 256 unidades UTF-16) e nunca parte par surrogate', () => {
    const longo = 'Mozilla/5.0 ' + 'a'.repeat(500)
    const curto = sanitizeUserAgent(longo)
    expect(Array.from(curto).length).toBe(UA_MAX_LENGTH)
    expect(curto.length).toBe(UA_MAX_LENGTH)

    // 255 'a' + emoji (2 unidades UTF-16) + 'b' -> cabe em 256 code points
    const comEmoji = 'a'.repeat(255) + '😀' + 'b'
    const r1 = sanitizeUserAgent(comEmoji)
    expect(Array.from(r1).length).toBe(UA_MAX_LENGTH)
    expect(r1.endsWith('😀')).toBe(true)
    expect(r1.isWellFormed()).toBe(true)

    // 254 'a' + emoji (1 code point) + 'b' = 256 code points; 'c' e 'd' ficam fora
    const r2 = sanitizeUserAgent('a'.repeat(254) + '😀bcd')
    expect(Array.from(r2).length).toBe(UA_MAX_LENGTH)
    expect(r2).toBe('a'.repeat(254) + '😀b')
    expect(r2.isWellFormed()).toBe(true)

    // 300 emojis: corta em 256 emojis (nenhum surrogate solto)
    const r3 = sanitizeUserAgent('😀'.repeat(300))
    expect(Array.from(r3).length).toBe(UA_MAX_LENGTH)
    expect(r3.isWellFormed()).toBe(true)
  })

  it('preserva o UA real (com acentos não, mas com parênteses/ponto-e-vírgula) e o limite é 256', () => {
    const real = UAS.chromeAndroid
    expect(sanitizeUserAgent(real)).toBe(real)
    expect(sanitizeUserAgent(real).length).toBeLessThanOrEqual(256)
    expect(sanitizeUserAgent('x'.repeat(256))).toBe('x'.repeat(256))
    expect(sanitizeUserAgent('x'.repeat(257))).toBe('x'.repeat(256))
  })
})
