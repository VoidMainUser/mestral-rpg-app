import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/* REV11-09(c) — contraste AA (WCAG 2.1, 4,5:1 para texto normal) medido nos tokens reais
   dos dois temas. Falha se algum par usado nas telas cair abaixo de 4,5:1. */
const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ds = readFileSync(resolve(WEB, 'src/styles/ds.css'), 'utf8')
const auth = readFileSync(resolve(WEB, 'src/styles/auth.css'), 'utf8')

function tokensDoBloco(css, seletor) {
  const re = new RegExp(seletor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}')
  const m = re.exec(css)
  const mapa = {}
  if (!m) return mapa
  for (const par of m[1].matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) mapa[par[1]] = par[2].toLowerCase()
  return mapa
}

function canal(v) {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}
function luminancia(hex) {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)
}
function contraste(a, b) {
  const la = luminancia(a)
  const lb = luminancia(b)
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

const escuro = { ...tokensDoBloco(ds, ':root'), ...tokensDoBloco(auth, ':root') }
const claro = {
  ...escuro,
  ...tokensDoBloco(ds, 'html[data-tema="claro"]'),
  ...tokensDoBloco(auth, 'html[data-tema="claro"], [data-tema="claro"]'),
}

const PARES = [
  ['texto nos cartões', '--cor-texto', '--cor-superficie-1'],
  ['texto-2 nos cartões', '--cor-texto-2', '--cor-superficie-1'],
  ['texto-3 nos cartões', '--cor-texto-3', '--cor-superficie-1'],
  ['primária como texto/ícone', '--cor-primaria', '--cor-superficie-1'],
  ['texto sobre primária (botão)', '--cor-texto-sobre-primaria', '--cor-primaria'],
  ['texto sobre destrutivo (botão)', '--cor-texto-sobre-destrutivo', '--cor-destrutivo'],
  ['erro em alerta', '--cor-erro', '--cor-erro-fundo'],
  ['sucesso em alerta', '--cor-sucesso', '--cor-sucesso-fundo'],
  ['aviso em alerta', '--cor-aviso', '--cor-aviso-fundo'],
  ['info em alerta', '--cor-info', '--cor-info-fundo'],
  ['botão Google', '--cor-google-texto', '--cor-google-fundo'],
]

describe('REV11-09(c) — contraste AA nos tokens reais (escuro e claro)', () => {
  it('todos os pares de texto usados nas telas ≥ 4,5:1', () => {
    const falhas = []
    for (const [tema, tokens] of [['escuro', escuro], ['claro', claro]]) {
      for (const [nome, fg, bg] of PARES) {
        expect(tokens[fg], tema + ' ' + fg).toMatch(/^#[0-9a-f]{6}$/)
        expect(tokens[bg], tema + ' ' + bg).toMatch(/^#[0-9a-f]{6}$/)
        const r = contraste(tokens[fg], tokens[bg])
        if (r < 4.5) falhas.push(tema + ' · ' + nome + ': ' + r.toFixed(2) + ':1')
      }
    }
    expect(falhas).toEqual([])
  })
})
