// Fase B / Auth v2 · Modelos de e-mail (texto puro + HTML simples), segundo
// a copy de ux\13\02-analysis\02-fluxos-e-estados.md §4 (auth), ux\15 (exclusão)
// e ux\17\02-analysis\03-copy-pt-br-e-email.md §5 (convite).
//
// Regras: sempre texto E html; sem imagem remota/pixel/UTM/Reply-To; toda
// interpolação passa por escape HTML; datas em America/Sao_Paulo; links
// absolutos no domínio canônico (config.mailLinkBase).
const SAO_PAULO = 'America/Sao_Paulo'

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

// FIX-S/SA3-04: valor de cabeçalho (assunto) nunca leva CR/LF/TAB/controle —
// remove `[\u0000-\u001f\u007f-\u009f]` e colapsa espaços. Defesa em
// profundidade: os nomes também são validados no Zod na entrada.
export function sanitizeHeaderValue(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function formatSaoPaulo(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  if (Number.isNaN(date.getTime())) return ''
  const day = new Intl.DateTimeFormat('pt-BR', {
    timeZone: SAO_PAULO,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
  const time = new Intl.DateTimeFormat('pt-BR', {
    timeZone: SAO_PAULO,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return `${day}, ${time}`
}

function footerText(base) {
  return `Mestral\nPrivacidade: ${base}/privacidade\nTermos: ${base}/termos`
}

function renderHtml({ title, paragraphs, cta, links = [], footerNote, base }) {
  const parts = []
  parts.push(
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      escapeHtml(title) +
      '</title></head><body style="margin:0;padding:24px;background:#f5f1e8;color:#1c1915;font-family:Arial,Helvetica,sans-serif;">',
  )
  parts.push(
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;">',
  )
  parts.push(`<h1 style="font-size:20px;line-height:1.3;margin:0 0 16px;">${escapeHtml(title)}</h1>`)
  for (const paragraph of paragraphs) {
    if (paragraph instanceof Object && paragraph.link) {
      parts.push(
        `<p style="font-size:15px;line-height:1.55;margin:0 0 12px;">${escapeHtml(paragraph.before ?? '')}<a href="${escapeHtml(paragraph.link)}" style="color:#7a4b1e;">${escapeHtml(paragraph.link)}</a>${escapeHtml(paragraph.after ?? '')}</p>`,
      )
    } else {
      parts.push(`<p style="font-size:15px;line-height:1.55;margin:0 0 12px;">${escapeHtml(paragraph)}</p>`)
    }
  }
  if (cta) {
    parts.push(
      `<p style="margin:20px 0;"><a href="${escapeHtml(cta.href)}" style="display:inline-block;background:#7a4b1e;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;">${escapeHtml(cta.label)}</a></p>`,
    )
    parts.push(
      `<p style="font-size:13px;line-height:1.5;margin:0 0 12px;color:#4a443b;">Se o botão não abrir, copie e cole este endereço no navegador: <a href="${escapeHtml(cta.href)}" style="color:#7a4b1e;">${escapeHtml(cta.href)}</a></p>`,
    )
  }
  for (const link of links) {
    parts.push(
      `<p style="font-size:14px;line-height:1.5;margin:0 0 8px;">${escapeHtml(link.label)}: <a href="${escapeHtml(link.href)}" style="color:#7a4b1e;">${escapeHtml(link.href)}</a></p>`,
    )
  }
  parts.push('<hr style="border:0;border-top:1px solid #ddd5c6;margin:20px 0;">')
  parts.push(`<p style="font-size:12px;line-height:1.5;margin:0 0 6px;color:#4a443b;">${escapeHtml(footerNote || 'Mestral')}</p>`)
  parts.push(
    `<p style="font-size:12px;line-height:1.5;margin:0;color:#4a443b;"><a href="${escapeHtml(`${base}/privacidade`)}" style="color:#7a4b1e;">Privacidade</a> · <a href="${escapeHtml(`${base}/termos`)}" style="color:#7a4b1e;">Termos</a></p>`,
  )
  parts.push('</div></body></html>')
  return parts.join('')
}

export function renderVerifyEmail({ base, token, expiresIn = '24 horas' }) {
  const link = `${base}/confirmar-email?token=${encodeURIComponent(token)}`
  const subject = 'Confirme seu e-mail no Mestral'
  const text = [
    'Você pediu para criar sua conta no Mestral.',
    '',
    'Toque no link para ativar sua conta:',
    link,
    '',
    `O link vale por ${expiresIn} e serve uma vez só.`,
    'Se não foi você, ignore este e-mail.',
    '',
    footerText(base),
  ].join('\n')
  const html = renderHtml({
    title: subject,
    paragraphs: [
      'Você pediu para criar sua conta no Mestral.',
      `O link vale por ${expiresIn} e serve uma vez só.`,
      'Se não foi você, ignore este e-mail.',
    ],
    cta: { label: 'Ativar minha conta', href: link },
    footerNote: 'Mestral · você recebeu este e-mail porque alguém pediu para criar uma conta com este endereço.',
    base,
  })
  return { subject, text, html }
}

export function renderExistingAccount({ base }) {
  const subject = 'Você já tem conta no Mestral'
  const enter = `${base}/entrar`
  const forgot = `${base}/esqueci-senha`
  const text = [
    'Alguém (provavelmente você) tentou criar uma conta com este e-mail, que já existe no Mestral.',
    '',
    'Entre com a sua conta ou crie uma nova senha:',
    enter,
    forgot,
    '',
    'Se não foi você, ignore este e-mail.',
    '',
    footerText(base),
  ].join('\n')
  const html = renderHtml({
    title: subject,
    paragraphs: [
      'Alguém (provavelmente você) tentou criar uma conta com este e-mail, que já existe no Mestral.',
      'Entre com a sua conta ou crie uma nova senha pelos links abaixo. Se não foi você, ignore este e-mail.',
    ],
    links: [
      { label: 'Entrar', href: enter },
      { label: 'Esqueci minha senha', href: forgot },
    ],
    footerNote: 'Mestral · você recebeu este e-mail porque alguém tentou criar uma conta com este endereço.',
    base,
  })
  return { subject, text, html }
}

export function renderPasswordReset({ base, token, expiresIn = '30 minutos' }) {
  const link = `${base}/redefinir-senha?token=${encodeURIComponent(token)}`
  const subject = 'Crie uma nova senha no Mestral'
  const text = [
    'Recebemos um pedido para criar uma nova senha no Mestral.',
    '',
    'Toque no link para criar uma nova senha:',
    link,
    '',
    `O link vale por ${expiresIn} e serve uma vez só.`,
    'Ao salvar, as outras sessões da conta serão encerradas.',
    'Se não foi você, ignore este e-mail — sua senha continua a mesma.',
    '',
    footerText(base),
  ].join('\n')
  const html = renderHtml({
    title: subject,
    paragraphs: [
      'Recebemos um pedido para criar uma nova senha no Mestral.',
      `O link vale por ${expiresIn} e serve uma vez só. Ao salvar, as outras sessões da conta serão encerradas.`,
      'Se não foi você, ignore este e-mail — sua senha continua a mesma.',
    ],
    cta: { label: 'Criar nova senha', href: link },
    footerNote: 'Mestral · você recebeu este e-mail porque alguém pediu uma nova senha para este endereço.',
    base,
  })
  return { subject, text, html }
}

export function renderInviteEmail({ base, token, campaignName, inviterName, expiresAt }) {
  const link = `${base}/convite/${encodeURIComponent(token)}`
  // FIX-S/SA3-04: assunto é cabeçalho — nunca interpola CR/LF/controle.
  const master = inviterName && sanitizeHeaderValue(inviterName) !== '' ? sanitizeHeaderValue(inviterName) : null
  const tableName = sanitizeHeaderValue(campaignName)
  const subject = master
    ? `${master} convidou você para a mesa «${tableName}»`
    : `Você foi convidado para a mesa «${tableName}»`
  const validity = formatSaoPaulo(expiresAt)
  const text = [
    master
      ? `${master} convidou você para a mesa «${campaignName}», como Jogador.`
      : `Você foi convidado para a mesa «${campaignName}», como Jogador.`,
    '',
    'Aceite o convite aqui:',
    link,
    '',
    'Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».',
    'Se ainda não tem, o link cria a sua conta.',
    '',
    `O convite vale até ${validity} (horário de Brasília).`,
    'Não esperava este e-mail? Ignore — o convite expira sozinho.',
    '',
    'Mestral',
    `Você recebeu este e-mail porque ${master ?? 'o mestre da mesa'} convidou este endereço.`,
    `Privacidade: ${base}/privacidade`,
    `Termos: ${base}/termos`,
  ].join('\n')
  const html = renderHtml({
    title: subject,
    paragraphs: [
      master
        ? `${master} convidou você para a mesa «${campaignName}».`
        : `Você foi convidado para a mesa «${campaignName}».`,
      'Você entra como Jogador.',
      'Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa». Se ainda não tem, o link cria a sua conta.',
      `O convite vale até ${validity} (horário de Brasília).`,
      'Não esperava este e-mail? Ignore — o convite expira sozinho.',
    ],
    cta: { label: 'Aceitar convite', href: link },
    footerNote: `Mestral · você recebeu este e-mail porque ${master ?? 'o mestre da mesa'} convidou este endereço.`,
    base,
  })
  return { subject, text, html }
}

export function renderAccountDeleted({ base, name, email, deletedAt }) {
  const subject = 'Sua conta no Mestral foi excluída'
  const when = formatSaoPaulo(deletedAt)
  const firstName = typeof name === 'string' && name.trim() !== '' ? name.trim() : 'Olá'
  const createAccount = `${base}/criar-conta`
  const privacy = `${base}/privacidade`
  const text = [
    `Olá, ${firstName}.`,
    '',
    `Sua conta no Mestral foi excluída em ${when} (horário de Brasília).`,
    'Apagamos sua conta e o que era seu: personagens, mensagens, rolagens, notas e handouts; você saiu de todas as mesas e de todos os aparelhos.',
    'As mesas das quais você era mestre passaram para outra pessoa, ou foram apagadas se eram só suas.',
    '',
    'Não temos como recuperar a conta. Se quiser voltar, crie uma conta nova — ela começa vazia:',
    createAccount,
    '',
    'Se você não pediu isso, avise o responsável pelo Mestral pelo canal de contato da Política de Privacidade:',
    privacy,
    '',
    `Este e-mail foi enviado porque a conta ${email} foi excluída no Mestral. É uma mensagem automática — não responda.`,
  ].join('\n')
  const html = renderHtml({
    title: subject,
    paragraphs: [
      `Olá, ${firstName}.`,
      `Sua conta no Mestral foi excluída em ${when} (horário de Brasília).`,
      'Apagamos sua conta e o que era seu: personagens, mensagens, rolagens, notas e handouts; você saiu de todas as mesas e de todos os aparelhos.',
      'As mesas das quais você era mestre passaram para outra pessoa, ou foram apagadas se eram só suas.',
      'Não temos como recuperar a conta. Se quiser voltar, crie uma conta nova — ela começa vazia.',
      'Se você não pediu isso, avise o responsável pelo Mestral pelo canal de contato da Política de Privacidade.',
    ],
    links: [
      { label: 'Criar conta', href: createAccount },
      { label: 'Política de Privacidade', href: privacy },
    ],
    footerNote: `Este e-mail foi enviado porque a conta ${email} foi excluída no Mestral. É uma mensagem automática — não responda.`,
    base,
  })
  return { subject, text, html }
}
