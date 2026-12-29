/* Leitura do resultado de rolagem devolvido pelo servidor (dice.js):
   groups[].keep ('kh' = vantagem, 'kl' = desvantagem), dice[].kept (descartado/mantido). */

export function analisarResultado(expr, result) {
  const total = result?.total ?? 0
  const groups = result?.groups || []
  const g = groups[0]
  const keep = g?.keep || null
  const modo = keep === 'kh' ? 'vantagem' : keep === 'kl' ? 'desvantagem' : null
  const dados = []
  let descartado = null
  let mantido = null
  if (g && Array.isArray(g.dice)) {
    for (const d of g.dice) {
      if (d.kept) { dados.push(d.value); if (keep) mantido = d.value }
      else if (keep) descartado = d.value
    }
  }
  for (const outro of groups.slice(1)) {
    for (const d of outro.dice || []) dados.push(d.value)
  }
  const mod = typeof result?.modifier === 'number' ? result.modifier : null
  const critico = !keep && g && g.sides === 20 && g.count === 1 && g.dice?.[0]?.value === 20
  const falhaCritica = !keep && g && g.sides === 20 && g.count === 1 && g.dice?.[0]?.value === 1
  return { total, expr: expr || result?.expression || '', modo, dados, descartado, mantido, mod, critico, falhaCritica }
}

export function veredito(total, dc) {
  if (dc == null) return null
  return total >= dc ? 'passou' : 'falhou'
}

/* Expressão com V/D: o cliente compõe 2d20kh1/2d20kl1 na expressão (ADR-0014). */
export function expressaoComModo(base, modo) {
  const b = String(base || '1d20').trim()
  const m = /^1d20\s*([+-]\s*\d+)?$/.exec(b)
  const bonus = m && m[1] ? m[1].replace(/\s+/g, '') : ''
  const alvo = modo === 'vantagem' ? '2d20kh1' : modo === 'desvantagem' ? '2d20kl1' : '1d20'
  return alvo + bonus
}
