// Gera os ícones PNG do PWA a partir do símbolo #i-dado (hexágono em linha do C23).
// PNG mínimo escrito à mão (zlib do Node) — sem dependências.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')
mkdirSync(OUT, { recursive: true })

const FUNDO = [0x12, 0x10, 0x0d] // --cor-fundo (tema escuro)
const AMBAR = [0xf0, 0xb2, 0x4a] // --cor-primaria

// geometria do #i-dado (viewBox 24x24): 2 hexágonos + 6 nervuras
const SEGMENTOS = [
  // hexágono externo
  [12, 2.8, 20, 7.4], [20, 7.4, 20, 16.6], [20, 16.6, 12, 21.2], [12, 21.2, 4, 16.6], [4, 16.6, 4, 7.4], [4, 7.4, 12, 2.8],
  // hexágono interno
  [12, 7.2, 16.2, 9.6], [16.2, 9.6, 16.2, 14.4], [16.2, 14.4, 12, 16.8], [12, 16.8, 7.8, 14.4], [7.8, 14.4, 7.8, 9.6], [7.8, 9.6, 12, 7.2],
  // nervuras
  [12, 2.8, 12, 7.2], [20, 7.4, 16.2, 9.6], [20, 16.6, 16.2, 14.4], [12, 21.2, 12, 16.8], [4, 16.6, 7.8, 14.4], [4, 7.4, 7.8, 9.6],
]

function distSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
  const cx = x1 + t * dx, cy = y1 + t * dy
  return Math.hypot(px - cx, py - cy)
}

function cobertura(px, py, esc, traco) {
  // px/py em unidades do viewBox (24); esc = px por unidade
  let d = Infinity
  for (const [a, b, c, e] of SEGMENTOS) {
    const v = distSeg(px, py, a, b, c, e)
    if (v < d) d = v
  }
  const meia = (traco * 1.8) / 2 // traço 1.8 no viewBox
  return Math.max(0, Math.min(1, (meia - d) * esc + 0.5))
}

function rasterizar(tam, { margem = 0.16, traco = 1 } = {}) {
  const px = new Uint8Array(tam * tam * 4)
  const escalaInterna = (tam * (1 - 2 * margem)) / 24
  const off = (tam - 24 * escalaInterna) / 2
  for (let y = 0; y < tam; y++) {
    for (let x = 0; x < tam; x++) {
      const vx = (x + 0.5 - off) / escalaInterna
      const vy = (y + 0.5 - off) / escalaInterna
      const a = vx >= 0 && vx <= 24 && vy >= 0 && vy <= 24 ? cobertura(vx, vy, escalaInterna, traco) : 0
      const i = (y * tam + x) * 4
      px[i] = Math.round(FUNDO[0] + (AMBAR[0] - FUNDO[0]) * a)
      px[i + 1] = Math.round(FUNDO[1] + (AMBAR[1] - FUNDO[1]) * a)
      px[i + 2] = Math.round(FUNDO[2] + (AMBAR[2] - FUNDO[2]) * a)
      px[i + 3] = 255
    }
  }
  return px
}

const TABELA_CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = TABELA_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(tipo, dados) {
  const len = Buffer.alloc(4); len.writeUInt32BE(dados.length, 0)
  const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dados])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(corpo), 0)
  return Buffer.concat([len, corpo, crc])
}
function png(tam, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(tam, 0); ihdr.writeUInt32BE(tam, 4)
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  const linhas = Buffer.alloc((tam * 4 + 1) * tam)
  for (let y = 0; y < tam; y++) {
    linhas[y * (tam * 4 + 1)] = 0
    Buffer.from(rgba.buffer, y * tam * 4, tam * 4).copy(linhas, y * (tam * 4 + 1) + 1)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(linhas, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ])
}

const alvos = [
  ['icon-192.png', 192, { margem: 0.16 }],
  ['icon-512.png', 512, { margem: 0.16 }],
  ['maskable-512.png', 512, { margem: 0.24 }], // zona segura do maskable
  ['apple-touch-icon.png', 180, { margem: 0.16 }],
]
for (const [nome, tam, opts] of alvos) {
  writeFileSync(join(OUT, nome), png(tam, rasterizar(tam, opts)))
  console.log('ícone', nome, tam + 'x' + tam)
}
