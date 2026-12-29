import { get, guardarCache, lerCache } from '../api.js'

export async function buscarFicha(fid, uid) {
  try {
    const data = await get('/api/characters/' + fid + '/sheet')
    guardarCache(uid, 'sheet:' + fid, data)
    return { ...data, cachedAt: null }
  } catch (err) {
    if (err.offline) {
      const c = lerCache(uid, 'sheet:' + fid)
      if (c) return { ...c.data, cachedAt: c.em }
    }
    throw err
  }
}

export async function buscarFichaResumo(fid, uid) {
  try {
    const data = await buscarFicha(fid, uid)
    return { character: data.character, derived: data.derived, sheet: data.sheet, cachedAt: data.cachedAt }
  } catch {
    return null
  }
}
