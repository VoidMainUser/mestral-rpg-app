// AR-9/B3 · Handout de lore/item (parecer UX #9): publicar uma Nota no
// feed da Mesa sem vazar o corpo completo de uma nota `gm_only`.
//
// O evento `handout` (visibility `public`) carrega um SNAPSHOT no payload:
// título, um trecho curto do corpo e a visibilidade da nota no momento da
// publicação. O corpo inteiro nunca trafega no evento — nem para nota
// pública (evita duplicar até 20k no feed/WS), nem para `gm_only` (o
// segredo de GM não entra no cartão, gate do parecer #9). A leitura
// completa segue em GET /notes/:id, que continua filtrando `gm_only`
// para jogadores: um handout de nota privada mostra título+trecho, e o
// clique responde 404 honesto para quem não pode ler a nota.
export const HANDOUT_EXCERPT_MAX = 280

export function extractHandoutExcerpt(body) {
  const collapsed = String(body ?? '').replace(/\s+/g, ' ').trim()
  if (collapsed.length <= HANDOUT_EXCERPT_MAX) return collapsed
  return `${collapsed.slice(0, HANDOUT_EXCERPT_MAX).trimEnd()}…`
}

export function buildHandoutPayload(note) {
  return {
    noteId: note.id,
    title: note.title,
    excerpt: extractHandoutExcerpt(note.body),
    noteVisibility: note.visibility === 'public' ? 'public' : 'gm_only',
  }
}

// REV B8 (decisão do dono, 2026-12-27 — ADR-0011/MEL-42): o trecho de um
// handout de nota `gm_only` é só do GM. O payload continua persistido com o
// snapshot completo (o GM precisa dele no histórico/feed e o export é GM-only),
// mas TODA entrega a não-GM (histórico/GET events e frame WS) passa por aqui e
// troca `excerpt` por '' — título, noteId e noteVisibility permanecem (o cartão
// segue no feed), e a leitura completa da nota já responde 404 a não-GM.
// Handout de nota pública não é alterado (o trecho é conteúdo público).
export function redactHandoutForViewer(event, role) {
  if (role === 'gm') return event
  if (!event || event.type !== 'handout') return event
  const payload = event.payload
  if (!payload || payload.noteVisibility !== 'gm_only') return event
  if (typeof payload.excerpt !== 'string' || payload.excerpt === '') return event
  return { ...event, payload: { ...payload, excerpt: '' } }
}
