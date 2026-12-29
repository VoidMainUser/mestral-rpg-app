/* Ajuda em 3 camadas: apontamentos de 1º uso por aba (localStorage mestral.ajuda.v1.<userId>),
   glossário da mesa e preferências do dispositivo (tema). Desligar/rearmar apontamento. */

export const APONTAMENTOS = {
  mesa: 'Rolar e conversar ficam aqui embaixo: um toque em Rolar já rola 1d20; para outro dado, toque em 1d20 antes.',
  ficha: 'Toque em qualquer perícia, salvaguarda ou ataque para rolar no feed da Mesa. Editar aparece só para você e para o mestre.',
  combate: 'É a ordem e de quem é a vez. O mestre avança o turno; todos veem igual. O PV vem da ficha do combatente vinculado.',
  caderno: 'Só mestre fica em segredo; Pública aparece no feed — só o título, nunca o texto. Publicar como handout manda o trecho para a mesa.',
  biblioteca: 'Catálogo é a regra (em inglês). Minha biblioteca são os seus NPCs. Os jogadores veem só os campos que você marcar — Anotações privadas nunca.',
}

export const GLOSSARIO = [
  ['PV · CA · CD', 'Pontos de vida; Classe de Armadura; Classe de Dificuldade (0–100). Sem CD não há veredito: o cartão mostra só o total.'],
  ['Iniciativa · rodada · turno', 'Iniciativa é a ordem (d20 + modificador de DES). Uma rodada tem um turno por combatente; no fim, a rodada vira.'],
  ['Sussurro', 'Mensagem só entre você e o mestre (ou o mestre e um jogador). Expira em ~30 dias e não vai no export.'],
  ['Handout', 'Título + trecho (até 280 caracteres) de uma nota publicado no feed. Nota Só mestre mostra só o título aos jogadores.'],
  ['Só mestre · Privada', 'Nota que ninguém mais vê × rolagem que só o mestre vê no feed dele.'],
  ['Calculado · Manual', 'Valor derivado pelo servidor (PV, CA, perícias) × valor ajustado à mão pelo mestre no editor.'],
  ['Guardado no aparelho · aguardando conexão', 'Leitura guardada no aparelho (o antigo «em cache») × ação na fila, à espera do servidor. Nenhum total aparece antes da resposta.'],
  ['Caída · Estável · Morta', 'Em PV 0: Caída (testa no seu turno, CD 10); 3 sucessos = Estável; 3 falhas = Morta. Cura > 0 volta consciente.'],
  ['Vantagem · Desvantagem', 'Role 2d20 e use o maior (vantagem) ou o menor (desvantagem); os dois se cancelam. Vale para ataques, perícias e salvaguardas — dano não tem V/D.'],
  ['Teste de morte', 'Em PV 0, no seu turno: 1d20, CD 10. 10+ = sucesso; 1–9 = falha; 1 natural = 2 falhas; 20 natural = volta com 1 PV.'],
]

const PREFIXO = 'mestral.ajuda.v1.'

function ler(uid) {
  try { return JSON.parse(localStorage.getItem(PREFIXO + uid) || '{}') || {} } catch { return {} }
}
function gravar(uid, obj) {
  try { localStorage.setItem(PREFIXO + uid, JSON.stringify(obj)) } catch { /* ignora */ }
}
export function apontamentoDispensado(uid, aba) {
  if (!uid) return true
  const a = ler(uid)
  return !!(a.apontamentos && a.apontamentos[aba])
}
export function dispensarApontamento(uid, aba) {
  if (!uid) return
  const a = ler(uid); a.apontamentos = a.apontamentos || {}; a.apontamentos[aba] = true; gravar(uid, a)
}
export function religarApontamento(uid, aba) {
  if (!uid) return
  const a = ler(uid); if (a.apontamentos) delete a.apontamentos[aba]; gravar(uid, a)
}
export function limparAjudaLocal(uid) {
  if (!uid) return
  try { localStorage.removeItem(PREFIXO + uid) } catch { /* ignora */ }
}
