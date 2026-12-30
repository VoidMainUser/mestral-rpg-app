#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
18 · Convite por e-mail — gerador do pacote (catálogo + telas 1:1 + CSS).

  python3 ux/18-invite-email-ui/03-dossiers/gerar_catalogo.py

Lê (somente leitura): ux/14-auth-ui/css/auth-ui.css, ux/14-auth-ui/index.html
(estilo do catálogo e sprite SVG). Escreve SÓ dentro de ux/18-invite-email-ui:
  css/invite-email-ui.css   = auth-ui.css + extensoes-convite.css
  index.html                = catálogo offline (C42–C50 + telas IV-01…IV-06 + deltas)
  telas/convites.html · convite.html · convite-aceitar.html · convite-sessao.html · convite-invalido.html

Se 03-dossiers/prints/medicoes.json existir, as tabelas da seção 5 do catálogo
são preenchidas com os números medidos (Playwright/Chromium, ver medir.mjs).
"""
import html
import json
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)                      # ux/18-invite-email-ui
UX = os.path.dirname(RAIZ)                        # ux
AUTH = os.path.join(UX, "14-auth-ui")
PRINTS = os.path.join(AQUI, "prints")

MESA = "Crônicas do Vale"
EMAIL = "ana@exemplo.com"
VAL = "06/01/2027, 20:00"

MESA_LONGA = ("As Crônicas Intermináveis do Vale dos Reis Esquecidos e das Sete Torres de Marfim sob a Lua de "
              "Prata, parte segunda: o retorno do corvo branco")[:120]
EMAIL_LONGO = ("ana.maria.dos.santos.oliveira.souza.pereira.lima.mendes.batista.cardoso.ribeiro.almeida."
               "nogueira.teixeira.cavalcanti.macedo."
               * 3)[:238].rstrip(".") + "@exemplo.com.br"
NOTA_LONGA = "Ana — jogadora da mesa de quinta à noite"[:40]


# ---------------------------------------------------------------------------
# 0 · CSS do pacote
# ---------------------------------------------------------------------------
def build_css():
    base = open(os.path.join(AUTH, "css", "auth-ui.css"), encoding="utf-8").read()
    ext = open(os.path.join(RAIZ, "css", "extensoes-convite.css"), encoding="utf-8").read()
    cab = (
        "/* =========================================================================\n"
        "   18 · Convite por e-mail — «Vela e tinta»\n"
        "   -------------------------------------------------------------------------\n"
        "   Fonte única de CSS deste pacote. Gerado por 03-dossiers/gerar_catalogo.py:\n"
        "     [1] ux/14-auth-ui/css/auth-ui.css  (110 tokens + C1/C2/C17/C18/C23/C24–C32)\n"
        "     [2] ux/18-invite-email-ui/css/extensoes-convite.css\n"
        "         (1 token novo + C3/C5/C7/C13/C16/C17 do DS + C1 perigo + C42–C50)\n"
        "   Consumido por index.html (catálogo) e telas/*.html (amostras standalone).\n"
        "   Zero hex fora dos blocos de token; zero CDN; sem fontes externas.\n"
        "   ========================================================================= */\n\n"
    )
    out = cab + base + "\n\n/* =======================================================================\n"
    out += "   [2] EXTENSÕES DO DS + COMPONENTES DO CONVITE (C42–C50)\n"
    out += "   ======================================================================= */\n\n" + ext
    p = os.path.join(RAIZ, "css", "invite-email-ui.css")
    open(p, "w", encoding="utf-8", newline="\n").write(out)
    return p


# ---------------------------------------------------------------------------
# 1 · Sprite, tema e helpers de marcação
# ---------------------------------------------------------------------------
def ler_sprite_auth():
    src = open(os.path.join(AUTH, "index.html"), encoding="utf-8").read()
    m = re.search(r'(<svg xmlns="http://www\.w3\.org/2000/svg" width="0" height="0"[^>]*>.*?</svg>)', src, re.S)
    return m.group(1)


SPRITE_EXTRA = (
    '<symbol id="i-ajuda" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/>'
    '<path d="M9.4 9.2a2.7 2.7 0 1 1 3.7 2.5c-.7.3-1.1.8-1.1 1.5"/><path d="M12 16.4v.4"/></symbol>'
    '<symbol id="i-engrenagem" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/>'
    '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 '
    '1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83'
    'l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82'
    'l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 '
    '1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09'
    'a1.65 1.65 0 0 0-1.51 1z"/></symbol>'
    '<symbol id="i-envelope" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/>'
    '<path d="M3.6 7.2l8.4 6 8.4-6"/></symbol>'
    '<symbol id="i-grupo" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/>'
    '<path d="M16 5.1a3.2 3.2 0 0 1 0 5.8M17.5 14.4c2 .8 3.5 2.8 3.5 5.6"/></symbol>'
)

SPRITE = ler_sprite_auth().replace("</svg>", SPRITE_EXTRA + "</svg>")


def ler_estilo_catalogo():
    src = open(os.path.join(AUTH, "index.html"), encoding="utf-8").read()
    m = re.search(r"<style>(.*?)</style>", src, re.S)
    css = m.group(1)
    for a, b in [(".cat-cartao h3{", ".cat-cartao > h3{"), (".cat-cartao h3 small{", ".cat-cartao > h3 small{"),
                 (".cat-cartao p{", ".cat-cartao > p{"), (".cat-cartao p b{", ".cat-cartao > p b{")]:
        css = css.replace(a, b)
    return css


def ico(nome, cls="ms-icone"):
    return f'<svg class="{cls}" aria-hidden="true" focusable="false"><use href="#{nome}"/></svg>'


def esc(s):
    return html.escape(s, quote=True)


TEMA_SCRIPT = """<script>
/* tema antes do primeiro paint (ADR-0009): ?tema=claro|escuro > localStorage.mestral.tema */
(function(){try{
  var q=new URLSearchParams(location.search).get('tema');
  var t=q||localStorage.getItem('mestral.tema');
  if(t==='claro') document.documentElement.setAttribute('data-tema','claro');
  if(q) localStorage.setItem('mestral.tema', t==='claro'?'claro':'escuro');
}catch(e){}})();
</script>"""


def topo(tela):
    """Cabeçalho C24 do auth (marca + BotaoTema) — telas públicas do convite."""
    return (
        '<header class="ms-auth-topo">'
        '<a class="ms-auth-topo__marca" href="/" aria-label="Mestral — início">'
        '<svg class="ms-auth-topo__simbolo" aria-hidden="true" focusable="false"><use href="#i-dado"/></svg>'
        '<span class="ms-auth-topo__nome">Mestral</span></a>'
        '<button type="button" class="ms-btn ms-btn--icone ms-btn--terciario ms-auth-topo__tema" '
        'aria-label="Tema: claro" data-btn-tema>'
        '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#i-sol"/></svg>'
        '</button>'
        '</header>'
    )


def marca_cartao():
    return ('<span class="ms-auth__marca">'
            '<svg class="ms-auth__marca-simbolo" aria-hidden="true" focusable="false"><use href="#i-dado"/></svg>'
            '<span class="ms-auth__marca-nome">Mestral</span></span>')


# ---------------------------------------------------------------------------
# 2 · GM · shell, formulário, linha e lista
# ---------------------------------------------------------------------------
def cab_gm(mesa=MESA, abas=True, ativa="convites"):
    h = (
        '<header class="ms-cab">'
        '<a class="ms-btn ms-btn--terciario ms-cab__voltar" href="/campanhas">'
        '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#i-seta-esquerda"/></svg>Campanhas</a>'
        f'<div class="ms-cab__titulo"><b>{esc(mesa)}</b><small>Mestre</small></div>'
        '<button type="button" class="ms-btn ms-btn--icone ms-btn--terciario ms-cab__ajuda" aria-label="Ajuda">'
        '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#i-ajuda"/></svg></button>'
        '</header>'
    )
    if abas:
        itens = [("membros", "Membros"), ("convites", "Convites"), ("ajustes", "Ajustes")]
        tabs = "".join(
            f'<button type="button" role="tab" class="ms-subaba" aria-selected="{"true" if k == ativa else "false"}"'
            + (' tabindex="-1"' if k != ativa else "") + f'>{n}</button>'
            for k, n in itens
        )
        h += (
            '<div class="ms-cab__faixa"><p class="ms-cab__secao">'
            '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#i-engrenagem"/></svg>Campanha</p>'
            f'<div class="ms-subabas" role="tablist" aria-label="Seções da campanha">{tabs}</div></div>'
        )
    return h


def moldura_gm(conteudo, tela, mesa=MESA, abas=True, ativa="convites"):
    return (
        f'<div class="ms-campanha" data-tela="{tela}">{cab_gm(mesa, abas, ativa)}'
        f'<main class="ms-conteudo"><div class="ms-conteudo__col">{conteudo}</div></main></div>'
    )


def campo_email_gm(valor="", erro=None, desab=False):
    cls = "ms-campo" + (" ms-campo--erro" if erro else "")
    desc = "dica-email erro-email" if erro else "dica-email"
    inv = ' aria-invalid="true"' if erro else ""
    dis = " disabled" if desab else ""
    err = (""
           f'<p class="ms-campo__erro" id="erro-email">{ico("i-alerta")}{esc(erro)}</p>') if erro else ""
    return (
        f'<div class="{cls}">'
        '<label class="ms-campo__rotulo" for="f-email">E-mail do jogador</label>'
        '<div class="ms-campo__controle">'
        f'<input class="ms-campo__entrada" id="f-email" name="email" type="email" inputmode="email" '
        f'autocomplete="off" autocapitalize="none" spellcheck="false" autocorrect="off" enterkeyhint="send" '
        f'maxlength="254" placeholder="ana@exemplo.com" value="{esc(valor)}" required '
        f'aria-describedby="{desc}"{inv}{dis}>'
        '</div>'
        f'<p class="ms-campo__dica" id="dica-email">É para este endereço que o convite vai.</p>{err}'
        '</div>'
    )


def campo_apelido_gm(valor="", erro=None, desab=False):
    cls = "ms-campo" + (" ms-campo--erro" if erro else "")
    desc = "dica-apelido erro-apelido" if erro else "dica-apelido"
    inv = ' aria-invalid="true"' if erro else ""
    dis = " disabled" if desab else ""
    err = (""
           f'<p class="ms-campo__erro" id="erro-apelido">{ico("i-alerta")}{esc(erro)}</p>') if erro else ""
    return (
        f'<div class="{cls}">'
        '<label class="ms-campo__rotulo" for="f-apelido">Nome ou apelido (opcional)</label>'
        '<div class="ms-campo__controle">'
        f'<input class="ms-campo__entrada" id="f-apelido" name="apelido" type="text" autocomplete="off" '
        f'maxlength="40" enterkeyhint="send" placeholder="Ana" value="{esc(valor)}" '
        f'aria-describedby="{desc}"{inv}{dis}>'
        '</div>'
        f'<p class="ms-campo__dica" id="dica-apelido">Só você vê na lista — ajuda a lembrar de quem é o e-mail.</p>{err}'
        '</div>'
    )


def bloco_mais_opcoes(aberto=False, desab=False):
    op = " open" if aberto else ""
    dis = " disabled" if desab else ""
    sel = ('<option value="1">1 dia</option><option value="3">3 dias</option>'
           '<option value="7" selected>7 dias (padrão)</option>')
    return (
        f'<details class="ms-conv-mais"{op}><summary class="ms-conv-mais__resumo">Mais opções · vale por 7 dias</summary>'
        '<div class="ms-conv-mais__corpo">'
        '<label class="ms-campo__rotulo" for="f-validade">Validade do convite</label>'
        f'<select class="ms-selecao" id="f-validade" name="validade" aria-describedby="dica-validade"{dis}>{sel}</select>'
        '<p class="ms-campo__dica" id="dica-validade">Depois disso o link do e-mail para de funcionar.</p>'
        '</div></details>'
    )


def cartao_form(estado="padrao"):
    """C43 — o cartão «Convidar por e-mail». estado: padrao | opcoes | enviando | carregando |
    erro-campo | erro-formato | longos | offline."""
    email, apelido, erro_email, erro_apelido, desab = "", "", None, None, False
    aberto = estado == "opcoes"
    busy = ""
    btn_txt = "Enviar convite"
    btn_cls = "ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco ms-conv-form__enviar"
    btn_dis = ""
    if estado == "enviando":
        email, apelido, desab, busy = EMAIL, "Ana", True, ' aria-busy="true"'
        btn_txt = '<span class="ms-auth__enviando"><span class="ms-girando" aria-hidden="true"></span>Enviando…</span>'
        btn_cls += " is-carregando"
        btn_dis = " disabled"
    elif estado == "carregando":
        btn_dis = " disabled"
        erro_email = None
    elif estado == "offline":
        btn_dis = " disabled"
    elif estado == "erro-campo":
        erro_email = "Digite o e-mail do jogador."
    elif estado == "erro-formato":
        email = "ana@exemplo"
        erro_email = "Use um e-mail como nome@exemplo.com."
    elif estado == "longos":
        email, apelido = EMAIL_LONGO, NOTA_LONGA
    elif estado == "enviado-2":
        email = ""
    form = (
        f'<form class="ms-conv-form__form"{busy} novalidate>'
        f'<div class="ms-conv-form__grade">{campo_email_gm(email, erro_email, desab)}'
        f'{campo_apelido_gm(apelido, erro_apelido, desab)}</div>'
        f'{bloco_mais_opcoes(aberto, desab)}'
        f'<div class="ms-conv-form__acoes">'
        f'<button type="submit" class="{btn_cls}"{btn_dis}>{btn_txt}</button>'
        '<p class="ms-conv-form__nota">O convite vai só para o e-mail acima — não aparece nenhum link aqui para copiar.</p>'
        '</div></form>'
    )
    return (
        '<section class="ms-cartao ms-conv-form" aria-labelledby="h-convidar">'
        '<h2 class="ms-conv-form__titulo" id="h-convidar">Convidar por e-mail</h2>'
        f'{form}</section>'
    )


def bloco_enviado(email=EMAIL, validade=VAL, texto=None, acao=True):
    txt = texto or ("A pessoa recebe um e-mail com o link para entrar na mesa. "
                    f"O convite vale até {validade}.")
    ac = ('<div class="ms-alerta__acao">'
          '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Enviar outro convite</button></div>') if acao else ""
    return (
        '<div class="ms-alerta ms-alerta--sucesso ms-conv-enviado" role="status">'
        f'{ico("i-check", "ms-icone ms-alerta__icone")}'
        '<div class="ms-alerta__corpo">'
        f'<p class="ms-alerta__titulo">Convite enviado para {esc(email)}</p>'
        f'<p class="ms-alerta__texto">{txt}</p>{ac}'
        '</div></div>'
    )


def alerta(titulo, texto, variante="", acao=None, role="alert", tabindex=False):
    cls = "ms-alerta" + (f" ms-alerta--{variante}" if variante else "")
    ic = "i-alerta" if variante in ("", "erro") else ("i-check" if variante == "sucesso" else "i-info")
    ti = f'<p class="ms-alerta__titulo">{titulo}</p>' if titulo else ""
    tx = (f'<p class="ms-alerta__texto{" ms-alerta__texto--unico" if not titulo else ""}">{texto}</p>')
    ac = f'<div class="ms-alerta__acao">{acao}</div>' if acao else ""
    tb = ' tabindex="-1"' if tabindex else ""
    return (
        f'<div class="{cls}" role="{role}"{tb}>'
        f'{ico(ic, "ms-icone ms-alerta__icone")}'
        f'<div class="ms-alerta__corpo">{ti}{tx}{ac}</div></div>'
    )


SELOS = {
    "pendente": ("ms-selo--pendente", "Pendente"),
    "nao-saiu": ("ms-selo--pendente", "Pendente"),
    "cooldown": ("ms-selo--pendente", "Pendente"),
    "reenviando": ("ms-selo--pendente", "Pendente"),
    "confirmando": ("ms-selo--pendente", "Pendente"),
    "revogando": ("ms-selo--pendente", "Pendente"),
    "aceito": ("ms-selo--sucesso", "Aceito"),
    "revogado": ("ms-selo--erro", "Revogado"),
    "expirado": ("ms-selo--aviso", "Expirado"),
    "legado": ("ms-selo--pendente", "Pendente"),
}


def btn_linha(txt, aria, cls="ms-btn ms-btn--secundario", dis=False, extra=""):
    d = " disabled" if dis else ""
    al = f' aria-label="{esc(aria)}"' if aria else ""
    return f'<button type="button" class="{cls}"{d}{al}{extra}>{txt}</button>'


def linha(estado="pendente", email=EMAIL, nota="Ana",
          meta="enviado 30/12, 18:20 · vale até 06/01, 18:20", aviso=None, desab=False, cid="c1"):
    """C46/C47 — uma linha de convite. O selo é C13; o título é o e-mail (h3)."""
    selo_cls, selo_txt = SELOS[estado]
    if estado == "legado":
        email, nota = "Convite por link (anterior)", None
        meta = "criado em 29/12, 10:00 · expira em 01/01, 10:00"
    if estado == "aceito":
        meta = meta if "aceito" in meta else "aceito em 30/12, 19:02 · por Bia"
        nota = None
    if estado in ("revogado", "expirado"):
        nota = None
    if estado == "confirmando":
        aviso = None
    aviso_html = f'<p class="ms-conv-linha__aviso">{aviso}</p>' if aviso else ""
    meta_id = f"meta-{cid}"
    corpo = (
        '<div class="ms-conv-linha__corpo">'
        '<div class="ms-conv-linha__topo">'
        f'<h3 class="ms-conv-linha__email" tabindex="-1">{esc(email)}</h3>'
        f'<span class="ms-selo {selo_cls}">{selo_txt}</span>'
        '</div>'
        + (f'<p class="ms-conv-linha__nota">«{esc(nota)}»</p>' if nota else "")
        + f'{aviso_html}'
        + f'<p class="ms-conv-linha__meta" id="{meta_id}">{meta}</p>'
        '</div>'
    )
    # ações
    ar = f"Reenviar convite para {email}"
    av = f"Revogar convite para {email}"
    co = f"Convidar de novo {email}"
    acoes = ""
    if estado in ("pendente", "nao-saiu"):
        acoes = (
            '<div class="ms-conv-linha__acoes">'
            + btn_linha("Reenviar", ar, dis=desab, extra=' data-acao="reenviar"')
            + btn_linha("Revogar", av, "ms-btn ms-btn--perigo", dis=desab, extra=' data-acao="revogar"')
            + '</div>'
        )
    elif estado == "cooldown":
        acoes = (
            '<div class="ms-conv-linha__acoes">'
            + btn_linha("Reenviar em 0:45", f"{ar} — em 0:45", dis=True, extra=f' aria-describedby="{meta_id}" data-acao="reenviar"')
            + btn_linha("Revogar", av, "ms-btn ms-btn--perigo", extra=' data-acao="revogar"')
            + '</div>'
        )
    elif estado == "reenviando":
        acoes = (
            '<div class="ms-conv-linha__acoes">'
            + btn_linha('<span class="ms-auth__enviando"><span class="ms-girando" aria-hidden="true"></span>Reenviando…</span>',
                        f"{ar} — reenviando", "ms-btn ms-btn--secundario is-carregando", dis=True)
            + btn_linha("Revogar", av, "ms-btn ms-btn--perigo", dis=True)
            + '</div>'
        )
    elif estado == "confirmando":
        acoes = (
            '<div class="ms-conv-confirmar" role="group" aria-label="Confirmar revogação">'
            '<p class="ms-conv-confirmar__texto">Revogar este convite? O link enviado por e-mail deixa de funcionar.</p>'
            '<div class="ms-conv-confirmar__acoes">'
            + btn_linha("Revogar convite", f"Confirmar revogação do convite para {email}", "ms-btn ms-btn--destrutivo ms-btn--48")
            + btn_linha("Cancelar", f"Cancelar revogação do convite para {email}", "ms-btn ms-btn--secundario is-foco")
            + '</div></div>'
        )
    elif estado == "revogando":
        acoes = (
            '<div class="ms-conv-linha__acoes">'
            + btn_linha('<span class="ms-auth__enviando"><span class="ms-girando" aria-hidden="true"></span>Revogando…</span>',
                        f"{av} — revogando", "ms-btn ms-btn--destrutivo ms-btn--48 is-carregando", dis=True)
            + '</div>'
        )
    elif estado == "legado":
        acoes = ('<div class="ms-conv-linha__acoes">'
                 + btn_linha("Revogar", av, "ms-btn ms-btn--perigo", extra=' data-acao="revogar"') + '</div>')
    elif estado in ("revogado", "expirado"):
        acoes = ('<div class="ms-conv-linha__acoes">'
                 + btn_linha("Convidar de novo", co, "ms-btn ms-btn--secundario", extra=' data-acao="convidar"') + '</div>')
    return (f'<li class="ms-conv-linha" data-email="{esc(email)}" data-meta-id="{meta_id}">'
            f'{corpo}{acoes}</li>')


def linhas_padrao():
    return (
        linha("pendente", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20", cid="c1")
        + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", cid="c2")
        + linha("expirado", "caio@exemplo.com", None, "expirou em 28/12, 09:10", cid="c3")
        + linha("revogado", "davi@exemplo.com", None, "revogado em 29/12, 16:45", cid="c4")
    )


def linhas_enviado():
    return (
        linha("pendente", EMAIL, "Ana", "enviado 30/12, 20:00 · vale até 06/01/2027, 20:00", cid="c1")
        + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", cid="c2")
        + linha("expirado", "caio@exemplo.com", None, "expirou em 28/12, 09:10", cid="c3")
        + linha("revogado", "davi@exemplo.com", None, "revogado em 29/12, 16:45", cid="c4")
    )


def esqueleto_linha():
    return (
        '<li class="ms-conv-linha" aria-hidden="true">'
        '<div class="ms-conv-linha__corpo">'
        '<span class="ms-esqueleto ms-esqueleto--texto" style="width:58%"></span>'
        '<span class="ms-esqueleto ms-esqueleto--curto" style="width:36%"></span>'
        '</div></li>'
    )


def secao_lista(estado="padrao"):
    """C45 — seção «Convites desta mesa». estado: padrao | enviado | vazio | carregando | erro |
    offline | longos | cooldown | confirmando | revogando | reenviando | legado."""
    selo_cache = '<span class="ms-selo ms-selo--cache">guardado no aparelho</span>' if estado == "offline" else ""
    cab = (
        '<div class="ms-conv-lista-cab">'
        f'<div class="ms-conv-lista-cab__t"><h2 class="ms-conv-secao__titulo" id="h-lista">Convites desta mesa</h2>{selo_cache}</div>'
        '<button type="button" class="ms-btn ms-btn--secundario" aria-label="Atualizar a lista de convites">Atualizar</button>'
        '</div>'
    )
    corpo = ""
    if estado == "padrao":
        corpo = f'<ul class="ms-conv-lista">{linhas_padrao()}</ul>'
    elif estado == "enviado":
        corpo = f'<ul class="ms-conv-lista">{linhas_enviado()}</ul>'
    elif estado == "vazio":
        corpo = (
            '<div class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
            f'<span class="ms-vazio__icone" aria-hidden="true">{ico("i-envelope")}</span>'
            '<h3 class="ms-vazio__titulo">Nenhum convite ainda</h3>'
            '<p class="ms-vazio__texto">Convide um jogador pelo e-mail no formulário acima. '
            'O convite vale 7 dias e ele entra como Jogador.</p>'
            '</div></div>'
        )
    elif estado == "carregando":
        corpo = (
            '<div class="ms-conv-esqueleto" role="status" aria-busy="true">'
            '<p class="ms-conv-lista__carregando">Carregando os convites</p>'
            '<ul class="ms-conv-lista" aria-hidden="true">' + esqueleto_linha() * 4 + '</ul></div>'
        )
    elif estado == "erro":
        corpo = (
            '<div class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
            f'<span class="ms-vazio__icone" aria-hidden="true">{ico("i-alerta")}</span>'
            '<h3 class="ms-vazio__titulo">Não consegui carregar os convites</h3>'
            '<p class="ms-vazio__texto">Tente de novo em instantes.</p>'
            '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Tentar de novo</button>'
            '</div></div>'
        )
    elif estado == "offline":
        corpo = (
            alerta("", "Sem conexão: esta é a última lista guardada no aparelho. Ler funciona; "
                        "convidar, reenviar e revogar precisam de conexão.",
                   variante="aviso", role="status")
            + '<ul class="ms-conv-lista">'
            + linha("pendente", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20", desab=True, cid="c1")
            + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", desab=True, cid="c2")
            + '</ul>'
        )
    elif estado == "longos":
        corpo = (
            '<ul class="ms-conv-lista">'
            + linha("pendente", EMAIL_LONGO, NOTA_LONGA,
                    "enviado 30/12, 18:20 · vale até 06/01, 18:20", cid="c1")
            + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", cid="c2")
            + '</ul>'
        )
    elif estado == "cooldown":
        corpo = (
            '<ul class="ms-conv-lista">'
            + linha("cooldown", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20 · "
                                           "pode reenviar a partir de 18:21", cid="c1")
            + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", cid="c2")
            + '</ul>'
        )
    elif estado == "reenviando":
        corpo = (
            '<ul class="ms-conv-lista">'
            + linha("reenviando", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20", cid="c1")
            + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", cid="c2")
            + '</ul>'
        )
    elif estado == "confirmando":
        corpo = (
            '<ul class="ms-conv-lista">'
            + linha("confirmando", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20", cid="c1")
            + linha("aceito", "bia@exemplo.com", None, "aceito em 30/12, 19:02 · por Bia", cid="c2")
            + '</ul>'
        )
    elif estado == "revogando":
        corpo = (
            '<ul class="ms-conv-lista">'
            + linha("revogando", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20", cid="c1")
            + '</ul>'
        )
    elif estado == "legado":
        corpo = (
            '<ul class="ms-conv-lista">'
            + linha("legado", "", None, "", cid="c1")
            + linha("pendente", "bia@exemplo.com", None, "enviado 30/12, 09:40 · vale até 06/01, 09:40", cid="c2")
            + '</ul>'
        )
    return f'<section class="ms-conv-secao" aria-labelledby="h-lista">{cab}{corpo}</section>'


def pagina_cabeca():
    return (
        '<div class="ms-pagina__cabeca">'
        '<p class="ms-pagina__kicker">Campanha · só mestre</p>'
        '<h1 class="ms-pagina__titulo" tabindex="-1">Convites</h1>'
        '<p class="ms-pagina__meta">Convide um jogador pelo e-mail. Ele recebe um e-mail com o link para '
        'entrar na mesa como Jogador.</p>'
        '</div>'
    )


def gm_convites(estado="padrao"):
    """IV-01 — Campanha → Convites (GM), página inteira."""
    mesa = MESA_LONGA if estado == "longos" else MESA
    form_estado = "padrao"
    extra = ""
    lista_estado = "padrao"
    if estado == "opcoes":
        form_estado = "opcoes"
    elif estado == "enviando":
        form_estado = "enviando"
    elif estado == "enviado":
        extra = bloco_enviado(EMAIL, VAL)
        lista_estado = "enviado"
    elif estado == "duplicado":
        extra = bloco_enviado(EMAIL, texto="Este e-mail já tem um convite pendente — ele está na lista abaixo.", acao=False)
    elif estado == "nao-saiu":
        extra = alerta("Convite criado, mas o e-mail não saiu",
                       "O convite está na lista. Toque em «Reenviar» para tentar de novo.", role="alert", tabindex=True)
        lista_estado = "padrao"
        lista_estado = "nao-saiu"
    elif estado == "erro-campo":
        form_estado = "erro-campo"
    elif estado == "erro-formato":
        form_estado = "erro-formato"
    elif estado == "erro-429":
        extra = alerta("Muitos convites seguidos", "Aguarde 45 s e tente de novo.", role="alert", tabindex=True)
    elif estado == "erro-5xx":
        extra = alerta("Não consegui enviar o convite",
                       "Não foi possível enviar o convite agora. Nenhum convite foi criado — tente de novo em instantes.",
                       role="alert", tabindex=True)
    elif estado == "offline":
        extra = alerta("Enviar convite precisa de conexão",
                       "Nada foi enviado. Tente de novo quando o sinal voltar.", role="alert", tabindex=True)
    elif estado == "carregando":
        form_estado = "carregando"
        lista_estado = "carregando"
    elif estado == "vazio":
        lista_estado = "vazio"
    elif estado == "erro-lista":
        lista_estado = "erro"
    elif estado == "offline-lista":
        form_estado = "offline"
        lista_estado = "offline"
    elif estado == "longos":
        form_estado = "longos"
        lista_estado = "longos"
    lista = secao_lista(lista_estado)
    if lista_estado == "nao-saiu":
        lista = secao_lista("padrao").replace(
            linha("pendente", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20", cid="c1"),
            linha("nao-saiu", EMAIL, "Ana", "criado em 30/12, 18:20 · vale até 06/01, 18:20",
                  aviso="o e-mail não saiu — toque em Reenviar", cid="c1"))
    return moldura_gm(pagina_cabeca() + cartao_form(form_estado) + extra + lista, "IV-01", mesa=mesa)


def gm_lista(estado):
    """IV-02 — recorte: a seção «Convites desta mesa» nos estados da linha."""
    cabeca = (
        '<div class="ms-pagina__cabeca">'
        '<p class="ms-pagina__kicker">Campanha · só mestre</p>'
        '<h1 class="ms-pagina__titulo" tabindex="-1">Convites</h1>'
        '</div>'
    )
    return moldura_gm(cabeca + secao_lista(estado), "IV-02")


# ---------------------------------------------------------------------------
# 3 · Público · prévia, aceite, sessão, não vale mais
# ---------------------------------------------------------------------------
def moldura_publica(conteudo, tela):
    return (
        f'<div class="ms-auth ms-conv-publico" data-tela="{tela}">{topo(tela)}'
        '<main class="ms-auth__principal">'
        f'<div class="ms-auth__cartao ms-conv-cartao">{marca_cartao()}{conteudo}</div>'
        '<p class="ms-auth__rodape"><a class="ms-btn-link ms-btn-link--sm" href="/licenca">Licença e créditos</a></p>'
        '</main></div>'
    )


def dados_conv(mesa=MESA, para="a•••@exemplo.com", validade="até 06/01/2027, 20:00"):
    def l(rot, val):
        return (f'<div class="ms-conv-dados__linha"><dt class="ms-conv-dados__rot">{rot}</dt>'
                f'<dd class="ms-conv-dados__val">{val}</dd></div>')
    return (
        '<dl class="ms-conv-dados">'
        + l("Mesa", esc(mesa))
        + l("Seu papel", '<span class="ms-selo ms-selo--info">Jogador</span>')
        + l("Para", esc(para))
        + l("Validade", validade)
        + '</dl>'
    )


def iv03(estado="padrao"):
    """IV-03 — prévia do convite (deslogado) / carregando / offline / 5xx."""
    if estado == "carregando":
        corpo = (
            '<h1 class="ms-auth__titulo" tabindex="-1">Convite</h1>'
            '<div class="ms-auth__esqueleto" aria-busy="true">'
            '<span class="ms-esqueleto ms-esqueleto--titulo" style="width:64%"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto"></span>'
            '<span class="ms-esqueleto ms-esqueleto--campo"></span>'
            '<span class="ms-esqueleto ms-esqueleto--botao"></span></div>'
            '<p class="ms-auth__apoio">Conferindo o convite…</p>'
        )
        return moldura_publica(corpo, "IV-03")
    if estado == "offline":
        corpo = (
            '<p class="ms-auth__kicker">Convite</p>'
            '<h1 class="ms-auth__titulo" tabindex="-1">O convite precisa de conexão para ser conferido</h1>'
            '<p class="ms-auth__apoio">O convite não fica guardado no aparelho. Conecte-se e abra o link de novo.</p>'
            '<div class="ms-auth__acoes">'
            '<button type="button" class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco">Tentar de novo</button>'
            '</div>'
        )
        return moldura_publica(corpo, "IV-03")
    if estado == "5xx":
        corpo = (
            '<p class="ms-auth__kicker">Convite</p>'
            '<h1 class="ms-auth__titulo" tabindex="-1">Não consegui conferir o convite agora</h1>'
            '<p class="ms-auth__apoio">Tente de novo em instantes.</p>'
            '<div class="ms-auth__acoes">'
            '<button type="button" class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco">Tentar de novo</button>'
            '</div>'
        )
        return moldura_publica(corpo, "IV-03")
    # padrão
    corpo = (
        '<div class="ms-auth__cabeca">'
        '<p class="ms-auth__kicker">Convite</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Você foi convidado para «Crônicas do Vale»</h1>'
        '<p class="ms-auth__apoio">Léo convidou você pelo e-mail. Veja a mesa e o seu papel antes de aceitar.</p>'
        '</div>'
        + dados_conv()
        + '<div class="ms-auth__acoes">'
        '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="convite-aceitar.html">Aceitar convite</a>'
        '<a class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href="/entrar?voltar=%2Fconvite%2F9f3a">'
        'Já tenho conta — entrar</a>'
        '</div>'
        '<p class="ms-auth__apoio ms-conv-nota">O convite cria sua conta e leva você direto para a Mesa. '
        'Se o seu e-mail já tem conta no Mestral, use «Já tenho conta» — o convite é aceito com a sua conta.</p>'
    )
    return moldura_publica(corpo, "IV-03")


GOOGLE_BTN = (
    '<button type="button" class="ms-btn-google">'
    '<svg class="ms-btn-google__g" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
    '<path class="g-vermelho" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'
    '<path class="g-azul" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'
    '<path class="g-amarelo" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'
    '<path class="g-verde" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>'
    '</svg>Continuar com o Google</button>'
)


def campo_senha_conv():
    return (
        '<div class="ms-campo ms-campo-senha">'
        '<label class="ms-campo__rotulo" for="f-senha">Senha</label>'
        '<div class="ms-campo__controle">'
        '<input class="ms-campo__entrada" id="f-senha" name="senha" type="password" autocomplete="new-password" '
        'enterkeyhint="send" minlength="10" maxlength="200" value="" aria-describedby="ajuda-senha">'
        '<button type="button" class="ms-campo-senha__alternar" aria-pressed="false" aria-label="Mostrar senha" '
        'aria-controls="f-senha">Mostrar</button>'
        '</div>'
        '<div class="ms-auth__req" id="ajuda-senha">'
        '<ul class="ms-req-senha" aria-label="Requisitos da senha">'
        '<li class="ms-req-senha__item">' + ico("i-circulo", "ms-icone ms-req-senha__icone") +
        '<span>Pelo menos 10 caracteres.</span></li></ul>'
        '<p class="ms-req-senha__nota">Pode ser uma frase.</p>'
        '</div></div>'
    )


def iv04(estado="padrao"):
    """IV-04 — aceite (AV-09). estado: padrao | 409."""
    cab = (
        '<div class="ms-auth__cabeca">'
        '<p class="ms-auth__kicker">Passo 2 de 2</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Entrar em «Crônicas do Vale»</h1>'
        '<p class="ms-auth__apoio">Você entra como Jogador e cai direto na Mesa. '
        'A Ficha vazia ensina a criar o personagem depois.</p>'
        '</div>'
    )
    if estado == "409":
        corpo = (
            cab
            + '<div class="ms-alerta ms-alerta--aviso" role="alert" tabindex="-1">'
            + ico("i-info", "ms-icone ms-alerta__icone")
            + '<div class="ms-alerta__corpo">'
            '<p class="ms-alerta__titulo">Este e-mail já tem conta no Mestral</p>'
            '<p class="ms-alerta__texto">Seu convite continua valendo — entre com a sua conta e toque em '
            '«Entrar nesta mesa».</p>'
            '<div class="ms-alerta__acao"><a class="ms-btn ms-btn--secundario ms-btn--48" '
            'href="/entrar?voltar=%2Fconvite%2F9f3a">Entrar</a></div>'
            '</div></div>'
            + '<div class="ms-auth__links"><a class="ms-btn-link" href="convite.html">Voltar à prévia do convite</a></div>'
        )
        return moldura_publica(corpo, "IV-04")
    campos = (
        '<div class="ms-auth__pilha">'
        '<div class="ms-campo"><label class="ms-campo__rotulo" for="f-nome">Seu nome</label>'
        '<div class="ms-campo__controle"><input class="ms-campo__entrada" id="f-nome" name="nome" type="text" '
        'autocomplete="name" autocapitalize="words" enterkeyhint="next" maxlength="80" value=""></div></div>'
        '<div class="ms-campo"><label class="ms-campo__rotulo" for="f-email">E-mail</label>'
        '<div class="ms-campo__controle"><input class="ms-campo__entrada" id="f-email" name="email" type="email" '
        'inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" autocorrect="off" '
        'enterkeyhint="next" placeholder="voce@exemplo.com" maxlength="254" value=""></div></div>'
        + campo_senha_conv()
        + '</div>'
    )
    corpo = (
        cab
        + f'<div class="ms-auth__acoes">{GOOGLE_BTN}</div>'
        '<p class="ms-auth-divisor"><span>ou crie sua conta com e-mail e senha</span></p>'
        '<form class="ms-auth__form" novalidate>'
        + campos
        + '<button type="submit" class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--primario">Aceitar convite e entrar</button>'
        '<div class="ms-auth__links"><a class="ms-btn-link" href="/entrar?voltar=%2Fconvite%2F9f3a">'
        'Já tem conta? Entrar</a></div>'
        '</form>'
        '<div class="ms-auth__links"><a class="ms-btn-link" href="convite.html">Voltar à prévia do convite</a></div>'
    )
    return moldura_publica(corpo, "IV-04")


def iv05(variante="a"):
    """IV-05 — convite com sessão. variante: a (mesmo e-mail) | b (outro e-mail) | c (já membro)."""
    if variante == "c":
        corpo = (
            '<div class="ms-auth__cabeca">'
            '<p class="ms-auth__kicker">Convite</p>'
            '<h1 class="ms-auth__titulo" tabindex="-1">Você já está nesta mesa</h1>'
            '<p class="ms-auth__apoio">Sua conta já participa de «Crônicas do Vale» como Jogador.</p>'
            '</div>'
            '<div class="ms-auth__acoes">'
            '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/c/9f3a/mesa">Ir para a mesa</a>'
            '</div>'
            '<p class="ms-auth__apoio ms-conv-nota">Se você abriu o convite por engano, pode fechar esta página.</p>'
        )
        return moldura_publica(corpo, "IV-05")
    cab = (
        '<div class="ms-auth__cabeca">'
        '<p class="ms-auth__kicker">Convite</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Você foi convidado para «Crônicas do Vale»</h1>'
        '<p class="ms-auth__apoio">Léo convidou você pelo e-mail. Veja a mesa e o seu papel antes de aceitar.</p>'
        '</div>'
    )
    if variante == "a":
        sessao = (
            '<div class="ms-conv-sessao" role="status">'
            '<p class="ms-conv-sessao__titulo">Você está conectado como Léo (leo@exemplo.com).</p>'
            '<p class="ms-conv-sessao__texto">«Entrar nesta mesa» usa a sua conta atual — sem criar conta nova.</p>'
            '</div>'
        )
        acoes = (
            '<div class="ms-auth__acoes">'
            '<button type="button" class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco">Entrar nesta mesa</button>'
            '<a class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href="/campanhas">Ir para Minhas campanhas</a>'
            '</div>'
            '<p class="ms-auth__apoio ms-conv-nota">Prefere usar outra conta? Saia em Minhas campanhas e abra o link de novo.</p>'
        )
    else:
        sessao = (
            '<div class="ms-conv-sessao ms-conv-sessao--aviso" role="status">'
            '<p class="ms-conv-sessao__titulo">Este convite foi enviado para a•••@exemplo.com.</p>'
            '<p class="ms-conv-sessao__texto">Você está conectado como Nina (nina@outro.com). '
            '«Entrar nesta mesa» usa a sua conta atual.</p>'
            '</div>'
        )
        acoes = (
            '<div class="ms-auth__acoes">'
            '<button type="button" class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco">Entrar nesta mesa</button>'
            '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco">Sair e usar outra conta</button>'
            '</div>'
            '<p class="ms-auth__apoio ms-conv-nota">Ao sair, você volta para esta mesma página.</p>'
        )
    return moldura_publica(cab + dados_conv() + sessao + acoes, "IV-05")


def iv06(estado="deslogado"):
    """IV-06 — o convite não vale mais. estado: deslogado | logado | incompleto."""
    if estado == "incompleto":
        corpo = (
            '<div class="ms-auth__cabeca">'
            '<p class="ms-auth__kicker">Convite</p>'
            '<h1 class="ms-auth__titulo" tabindex="-1">Link de convite incompleto</h1>'
            '<p class="ms-auth__apoio">Abra o e-mail de novo. Se o botão não funcionar, copie o endereço inteiro '
            'do e-mail e cole no navegador.</p>'
            '</div>'
            '<p class="ms-conv-final__proximo">Peça a quem te convidou um novo convite pelo e-mail.</p>'
            '<div class="ms-auth__acoes">'
            '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/entrar">Já tenho conta — entrar</a>'
            '<a class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href="/">Ir para o início</a>'
            '</div>'
        )
        return moldura_publica(corpo, "IV-06")
    if estado == "logado":
        acoes = (
            '<div class="ms-auth__acoes">'
            '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/campanhas">Ir para Minhas campanhas</a>'
            '</div>'
        )
    else:
        acoes = (
            '<div class="ms-auth__acoes">'
            '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/entrar">Já tenho conta — entrar</a>'
            '<a class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href="/">Ir para o início</a>'
            '</div>'
        )
    corpo = (
        '<div class="ms-auth__cabeca">'
        '<p class="ms-auth__kicker">Convite</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Este convite não vale mais</h1>'
        '</div>'
        '<div class="ms-cartao"><p class="ms-cartao__titulo">Convite inválido</p>'
        '<p class="ms-auth__apoio">Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.</p></div>'
        '<p class="ms-conv-final__proximo">Peça a quem te convidou um novo convite pelo e-mail.</p>'
        + acoes
    )
    return moldura_publica(corpo, "IV-06")


def delta_passo():
    corpo = (
        '<div class="ms-pagina__cabeca">'
        '<p class="ms-pagina__kicker">Crônicas do Vale · Mesa</p>'
        '<h1 class="ms-pagina__titulo" tabindex="-1">Mesa</h1></div>'
        '<section class="ms-cartao ms-conv-passo" aria-labelledby="h-passo">'
        '<p class="ms-conv-passo__kicker">Próximo passo</p>'
        '<h2 class="ms-conv-passo__titulo" id="h-passo">1 · Convide seus jogadores</h2>'
        '<p class="ms-conv-passo__texto">Quem você convidar pelo e-mail entra na mesa como Jogador.</p>'
        '<div class="ms-conv-passo__acoes">'
        '<a class="ms-btn ms-btn--primario ms-btn--48" href="convites.html">Convidar jogadores</a>'
        '</div></section>'
    )
    return moldura_gm(corpo, "DELTA-PASSO", abas=False)


def delta_membros():
    corpo = (
        '<div class="ms-pagina__cabeca">'
        '<p class="ms-pagina__kicker">Campanha · só mestre</p>'
        '<h1 class="ms-pagina__titulo" tabindex="-1">Membros</h1></div>'
        '<section class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
        f'<span class="ms-vazio__icone" aria-hidden="true">{ico("i-grupo")}</span>'
        '<h2 class="ms-vazio__titulo">Só você nesta mesa</h2>'
        '<p class="ms-vazio__texto">Convide seus jogadores pelo e-mail para a mesa.</p>'
        '<a class="ms-btn ms-btn--primario ms-btn--48" href="convites.html">Ir para Convites</a>'
        '</div></section>'
    )
    return moldura_gm(corpo, "DELTA-MEMBROS", ativa="membros")


# ---------------------------------------------------------------------------
# 4 · Quadros do catálogo
# ---------------------------------------------------------------------------
FRAMES = []  # dict(id, tela, estado, vp, rot, html, ancora)


def add_frame(tela, estado, rotulo, html, ancora=None, vps=(360, 1280)):
    for vp in vps:
        fid = f"fr-{tela.lower()}-{estado}-{vp}".replace("_", "-")
        FRAMES.append(dict(id=fid, tela=tela, estado=estado, vp=vp,
                           rot=f"{tela} · {rotulo} · {'360×800' if vp == 360 else '1280×720'}",
                           html=html, ancora=ancora))


def montar_frames():
    FRAMES.clear()
    for est, rot in [
        ("padrao", "padrão · formulário + lista"),
        ("opcoes", "«Mais opções» aberto (validade)"),
        ("enviando", "enviando («Enviando…»)"),
        ("enviado", "«Convite enviado» uniforme (role=status)"),
        ("duplicado", "e-mail já tem convite pendente"),
        ("nao-saiu", "convite criado, e-mail não saiu"),
        ("erro-campo", "erro inline · e-mail vazio"),
        ("erro-formato", "erro inline · e-mail inválido"),
        ("erro-429", "429 · muitos convites seguidos"),
        ("erro-5xx", "5xx · não consegui enviar"),
        ("offline", "offline no envio"),
        ("carregando", "carregando a lista"),
        ("vazio", "lista vazia"),
        ("erro-lista", "erro ao carregar a lista"),
        ("offline-lista", "lista do cache (offline)"),
        ("longos", "e-mail de 253 e apelido de 40 (overflow)"),
    ]:
        add_frame("IV-01", est, rot, gm_convites(est))
    for est, rot in [
        ("cooldown", "linha · «Reenviar em 0:45» (cooldown)"),
        ("confirmando", "linha · confirmação inline (foco em [Cancelar])"),
        ("reenviando", "linha · «Reenviando…»"),
        ("revogando", "linha · «Revogando…»"),
        ("legado", "linha · legado «convite por link (anterior)»"),
    ]:
        add_frame("IV-02", est, rot, gm_lista(est))
    for est, rot in [("padrao", "prévia · deslogado"), ("carregando", "carregando"),
                     ("offline", "offline"), ("5xx", "5xx na conferência")]:
        add_frame("IV-03", est, rot, iv03(est))
    for est, rot in [("padrao", "aceite (AV-09)"), ("409", "409 · este e-mail já tem conta")]:
        add_frame("IV-04", est, rot, iv04(est))
    for est, rot in [("a", "sessão · mesmo e-mail"), ("b", "sessão · outro e-mail"), ("c", "já membro")]:
        add_frame("IV-05", est, rot, iv05(est))
    for est, rot in [("deslogado", "não vale mais · deslogado"), ("logado", "não vale mais · logado"),
                     ("incompleto", "link de convite incompleto")]:
        add_frame("IV-06", est, rot, iv06(est))
    add_frame("DELTA-PASSO", "padrao", "delta · Mesa, cartão «Próximo passo»", delta_passo())
    add_frame("DELTA-MEMBROS", "padrao", "delta · Membros vazio", delta_membros())


def frame_html(f):
    w, h = (360, 800) if f["vp"] == 360 else (1280, 720)
    anc = f' data-ancora="{f["ancora"]}"' if f["ancora"] else ""
    return (
        f'<figure class="fr fr--{f["vp"]}" id="{f["id"]}" data-tela="{f["tela"]}" data-estado="{f["estado"]}" '
        f'data-vp="{f["vp"]}" data-tema="escuro"{anc}>'
        f'<figcaption class="fr__cap"><span class="fr__rot">{f["rot"]}</span>'
        f'<button type="button" class="fr__tema" aria-label="Quadro {f["id"]} — alternar para claro">Tema: claro</button>'
        '</figcaption>'
        f'<div class="fr__palco"><div class="fr__moldura" style="width:{w}px;height:{h}px">'
        f'<div class="fr__tela" data-tema="escuro" data-vp="{f["vp"]}">{f["html"]}</div>'
        '</div></div></figure>'
    )


def est(rot, inner, tema="escuro", largura=336, col=False):
    style = f"width:{largura}px" if largura else ""
    return (f'<div class="cat-est" data-tema="{tema}" style="{style}">'
            f'<span>{rot}</span><div class="cat-est__corpo{" cat-est__corpo--col" if col else ""}">{inner}</div></div>')


def cartao_comp(cid, titulo, classes, desc, palco, anatomia):
    return (
        f'<div class="cat-cartao" id="{cid}">'
        f'<h3>{titulo} <small>{classes}</small></h3>'
        f'<p>{desc}</p>'
        f'<div class="cat-palco">{palco}</div>'
        f'<details class="cat-detalhes"><summary>Anatomia e consumo — {titulo.split(" · ")[0]}</summary>'
        f'<div class="cat-dl">{anatomia}</div></details></div>'
    )


def dl(estrutura="", aria="", teclado="", consumo=""):
    itens = []
    if estrutura:
        itens.append(("Estrutura", estrutura))
    if aria:
        itens.append(("ARIA", aria))
    if teclado:
        itens.append(("Teclado e foco", teclado))
    if consumo:
        itens.append(("Consumo", consumo))
    return "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in itens)


# ---------------------------------------------------------------------------
# 5 · Medidas (lê 03-dossiers/prints/medicoes.json)
# ---------------------------------------------------------------------------
def bloco_medidas():
    p = os.path.join(PRINTS, "medicoes.json")
    if not os.path.exists(p):
        return ('<p class="cat-p"><b>Pendente:</b> rode <code>medir.mjs</code> e regenere o catálogo '
                '(<code>gerar_catalogo.py</code>) para preencher as tabelas com os números medidos.</p>')
    d = json.load(open(p, encoding="utf-8"))
    escuro, claro = d["tema"]["escuro"], d["tema"]["claro"]
    out = []
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Varredura do DOM — todos os quadros × 2 temas (Chromium headless, 1:1)</caption>'
        '<thead><tr><th>Medida</th><th>Escuro</th><th>Claro</th><th>Limite</th></tr></thead><tbody>'
        f'<tr><td>Nós de texto medidos (visíveis; fora de desabilitado/esqueleiro/sr-only)</td><td class="num">{escuro["nos_texto"]}</td><td class="num">{claro["nos_texto"]}</td><td class="mut">—</td></tr>'
        f'<tr><td>Menor razão de texto</td><td class="num"><b>{escuro["min_texto"]}</b></td><td class="num"><b>{claro["min_texto"]}</b></td><td class="mut">≥ 4,5:1</td></tr>'
        f'<tr><td>Falhas de texto</td><td><span class="cat-ok{" cat-falha" if escuro["falhas_texto"] else ""}">{escuro["falhas_texto"]}</span></td>'
        f'<td><span class="cat-ok{" cat-falha" if claro["falhas_texto"] else ""}">{claro["falhas_texto"]}</span></td><td class="mut">0</td></tr>'
        f'<tr><td>Controles medidos (a, button, input, select)</td><td class="num">{escuro["controles"]}</td><td class="num">{claro["controles"]}</td><td class="mut">—</td></tr>'
        f'<tr><td>Menor lado de alvo</td><td class="num"><b>{escuro["min_alvo"]} px</b></td><td class="num"><b>{claro["min_alvo"]} px</b></td><td class="mut">≥ 44 px</td></tr>'
        f'<tr><td>Alvos &lt; 44 px</td><td><span class="cat-ok{" cat-falha" if escuro["falhas_alvo"] else ""}">{escuro["falhas_alvo"]}</span></td>'
        f'<td><span class="cat-ok{" cat-falha" if claro["falhas_alvo"] else ""}">{claro["falhas_alvo"]}</span></td><td class="mut">0</td></tr>'
        f'<tr><td>Ações (.ms-btn--48) com altura &lt; 48 px</td><td><span class="cat-ok{" cat-falha" if escuro["falhas_48"] else ""}">{escuro["falhas_48"]}</span></td>'
        f'<td><span class="cat-ok{" cat-falha" if claro["falhas_48"] else ""}">{claro["falhas_48"]}</span></td><td class="mut">0</td></tr>'
        f'<tr><td>Quadros com rolagem horizontal (scrollWidth &gt; innerWidth)</td><td><span class="cat-ok{" cat-falha" if escuro["overflow"] else ""}">{escuro["overflow"]}</span></td>'
        f'<td><span class="cat-ok{" cat-falha" if claro["overflow"] else ""}">{claro["overflow"]}</span></td><td class="mut">0</td></tr>'
        f'<tr><td>Menor razão de UI (pares de token)</td><td class="num"><b>{d["pares"]["min_ui_escuro"]}</b></td><td class="num"><b>{d["pares"]["min_ui_claro"]}</b></td><td class="mut">≥ 3:1</td></tr>'
        '</tbody></table></div>'
    )
    es = d.get("espec")
    if es:
        out.append(
            '<div class="cat-tab-rol"><table class="cat-tab">'
            '<caption>Molduras de componente (§2 — C42…C50, cada uma no seu tema)</caption>'
            '<thead><tr><th>Medida</th><th>Valor</th><th>Limite</th></tr></thead><tbody>'
            f'<tr><td>Molduras varridas</td><td class="num">{es["total"]}</td><td class="mut">—</td></tr>'
            f'<tr><td>Nós de texto medidos</td><td class="num">{es["textos"]}</td><td class="mut">—</td></tr>'
            f'<tr><td>Menor razão de texto</td><td class="num"><b>{str(es["min"]).replace(".", ",")}:1</b></td><td class="mut">≥ 4,5:1</td></tr>'
            f'<tr><td>Falhas de texto</td><td><span class="cat-ok{" cat-falha" if es["falhas"] else ""}">{len(es["falhas"])}</span></td><td class="mut">0</td></tr>'
            f'<tr><td>Controles</td><td class="num">{es["controles"]}</td><td class="mut">—</td></tr>'
            f'<tr><td>Menor lado de alvo</td><td class="num">{es["minAlvo"]} px</td><td class="mut">≥ 44 px</td></tr>'
            f'<tr><td>Alvos &lt; 44 px</td><td><span class="cat-ok{" cat-falha" if es["falhasAlvo"] else ""}">{len(es["falhasAlvo"])}</span></td><td class="mut">0</td></tr>'
            '</tbody></table></div>'
        )

    def badge(p):
        if p.get("isento"):
            return '<span class="cat-ok isento">isento</span>'
        return '<span class="cat-ok ok">AA ✓</span>' if p["ok"] else '<span class="cat-ok cat-falha">falha</span>'

    rows = "".join(
        f'<tr><td>{p["nome"]}</td><td class="mut"><code>{p["tokens"]}</code></td>'
        f'<td class="num">{p["escuro"]}</td><td>{badge(p)}</td>'
        f'<td class="num">{p["claro"]}</td><td>{badge(p)}</td></tr>'
        for p in d["pares"]["linhas"])
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Pares de token novos ou tocados pelo convite — texto (4,5:1) e UI (3:1)</caption>'
        '<thead><tr><th>Par</th><th>Tokens</th><th>Escuro</th><th></th><th>Claro</th><th></th></tr></thead>'
        f'<tbody>{rows}</tbody></table></div>'
    )
    rows = "".join(
        f'<tr><td><b>{r["tela"]}</b></td><td class="num">{r["h1"]}</td><td class="num">{r["acao"]}</td><td class="mut">{r["obs"]}</td></tr>'
        for r in d["dobra"])
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Dobra em 360×800 — topo do h1 e do botão/ação principal (px a partir do topo da tela)</caption>'
        '<thead><tr><th>Tela</th><th>h1</th><th>ação / bloco</th><th>Observação</th></tr></thead>'
        f'<tbody>{rows}</tbody></table></div>'
    )

    def st(rola):
        return '<span class="cat-ok isento">rola</span>' if rola else '<span class="cat-ok">cabe</span>'

    if d.get("dobra1280"):
        rows = "".join(
            f'<tr><td class="mut">{esc(r["id"])}</td><td class="num">{r["h1"]}</td><td class="num">{r["acao"]}</td>'
            f'<td class="num">{r["linha1"] if r["linha1"] is not None else "—"}</td>'
            f'<td class="num">{r["altura"]}</td><td>{st(not r["cabe"])}</td></tr>'
            for r in d["dobra1280"])
        out.append(
            '<div class="cat-tab-rol"><table class="cat-tab">'
            '<caption>1280×720 — topo do h1, da 1ª ação e da 1ª linha de convite; altura total (cabe sem rolar?)</caption>'
            '<thead><tr><th>Quadro</th><th>h1</th><th>1ª ação</th><th>1ª linha</th><th>altura</th><th>1280×720</th></tr></thead>'
            f'<tbody>{rows}</tbody></table></div>'
        )

    rows = "".join(
        f'<tr><td class="mut">{esc(r["id"])}</td><td class="num">{r["altura"]}</td><td class="num">{r["quadro"]}</td>'
        f'<td>{st(r["rola"])}</td></tr>'
        for r in d["rolagem"][:90])
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Altura real de cada quadro 360×800 (1:1) — rolagem interna</caption>'
        '<thead><tr><th>Quadro</th><th>altura (px)</th><th>quadro (px)</th><th>status</th></tr></thead>'
        f'<tbody>{rows}</tbody></table></div>'
    )
    out.append(
        f'<p class="cat-p"><b>Menor par de texto:</b> {d["pares"]["min_texto_desc"]}. '
        f'<b>Foco:</b> {d["foco"]["resumo"]}</p>'
    )
    return "".join(out)


# ---------------------------------------------------------------------------
# 6 · Catálogo
# ---------------------------------------------------------------------------
def construir_catalogo():
    estilo = ler_estilo_catalogo()
    extra = """
.cat-scrim{ background: rgba(8,7,5,.72); border: 1px dashed var(--cor-linha-forte); border-radius: 14px; padding: 14px; display: flex; justify-content: center; }
[data-tema="claro"] .cat-scrim{ background: rgba(60,48,28,.42); }
.cat-est__corpo{ display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.cat-est__corpo--col{ gap: 12px; }
.cat-est .ms-auth__cartao{ max-width: 100%; }
.cat-est .ms-auth{ min-height: 0; }
.cat-est .ms-campanha{ min-height: 0; }
.cat-est .ms-conteudo{ padding: 0; }
.cat-palco--col{ flex-direction: column; align-items: stretch; }
.cat-est .ms-conv-linha{ width: 336px; max-width: 100%; }
.cat-est .ms-conv-enviado .ms-alerta__acao .ms-btn{ width: 100%; }
"""
    # --- seção 2 · componentes ---
    comp = []
    comp.append(cartao_comp(
        "c42", "C42 · Moldura da aba Convites (shell da campanha)",
        ".ms-campanha · .ms-cab · .ms-cab__voltar · .ms-cab__titulo · .ms-cab__faixa · .ms-cab__secao · .ms-subabas (C5) · .ms-conteudo · .ms-conteudo__col · .ms-pagina__*",
        "Reusa o shell do app (cabeçalho de 56 px com <b>← Campanhas</b>, nome da mesa e Ajuda; faixa <b>⚙ Campanha</b> + sub-abas <code>Membros · Convites · Ajustes</code> do C5). A coluna de leitura é <code>--largura-coluna</code> (880 px) em ≥ 720. <b>Mesmo DOM nos dois viewports</b>; o <code>h1</code> real é o da página («Convites», <code>tabindex=\"-1\"</code>). Não há rota nova: é a mesma <code>/c/:id/campanha/convites</code>.",
        est("cabeçalho + faixa · escuro",
            '<div class="ms-campanha" style="width:336px">' + cab_gm() + '</div>', largura=360)
        + est("cabeçalho + faixa · claro",
            '<div class="ms-campanha" style="width:336px">' + cab_gm() + '</div>', "claro", 360),
        dl("&lt;div class=\"ms-campanha\"&gt; &lt;header class=\"ms-cab\"&gt; ← Campanhas · nome · [Ajuda] &lt;/header&gt; &lt;div class=\"ms-cab__faixa\"&gt; &lt;p class=\"ms-cab__secao\"&gt;⚙ Campanha&lt;/p&gt; &lt;div class=\"ms-subabas\" role=\"tablist\"&gt;…&lt;/div&gt; &lt;/div&gt; &lt;main class=\"ms-conteudo\"&gt;&lt;div class=\"ms-conteudo__col\"&gt;…&lt;/div&gt;&lt;/main&gt;",
           "Sub-abas = <code>role=\"tablist\"</code> + <code>role=\"tab\"</code> + <code>aria-selected</code> (a inativa leva <code>tabindex=\"-1\"</code>). [Ajuda] com <code>aria-label</code>; ícones decorativos com <code>aria-hidden</code>.",
           "Ordem: h1 (foco ao abrir) → sub-abas → campos do formulário → [Enviar convite] → [Atualizar] → ações das linhas.",
           "Tokens: <code>--cor-superficie-1</code> · <code>--cor-linha</code> · <code>--cor-texto-2</code> · <code>--cor-primaria</code> (ícone do ⚙) · <code>--altura-cabecalho</code> · <code>--largura-coluna</code>. Container query: <code>@container (min-width:720px)</code> sobre <code>.ms-campanha</code>.")
    ))
    comp.append(cartao_comp(
        "c43", "C43 · Formulário «Convidar por e-mail»",
        ".ms-conv-form · .ms-conv-form__grade · .ms-conv-mais · .ms-conv-mais__resumo · .ms-conv-mais__corpo · .ms-conv-form__acoes · .ms-conv-form__nota · C2 · C3",
        "Cartão (C7) com <b>E-mail do jogador</b> (C2, <code>type=email</code>, <code>autocomplete=off</code>, <code>inputmode=email</code>, <code>maxlength=254</code>) e <b>Nome ou apelido (opcional)</b> (lado a lado em ≥ 720), <b>▸ Mais opções · vale por 7 dias</b> (<code>details/summary</code> nativo, 44 de altura) com o <code>&lt;select&gt;</code> de validade (C3: 1 / 3 / 7 dias) e o <b>[Enviar convite]</b> (C1 primário 48). A nota embaixo lembra: <i>não aparece nenhum link aqui para copiar</i>.",
        est("padrão · escuro", f'<div style="width:336px">{cartao_form("padrao")}</div>', largura=360)
        + est("«Mais opções» aberto · escuro", f'<div style="width:336px">{cartao_form("opcoes")}</div>', largura=360)
        + est("erro inline (vazio) · escuro",
              f'<div style="width:336px">{cartao_form("erro-campo")}</div>', largura=360)
        + est("erro inline (formato) · escuro",
              f'<div style="width:336px">{cartao_form("erro-formato")}</div>', largura=360)
        + est("enviando · escuro", f'<div style="width:336px">{cartao_form("enviando")}</div>', largura=360)
        + est("padrão · claro", f'<div style="width:336px">{cartao_form("padrao")}</div>', "claro", 360)
        + est("enviando · claro", f'<div style="width:336px">{cartao_form("enviando")}</div>', "claro", 360),
        dl("&lt;section class=\"ms-cartao ms-conv-form\"&gt; &lt;h2 class=\"ms-conv-form__titulo\"&gt;Convidar por e-mail&lt;/h2&gt; &lt;form class=\"ms-conv-form__form\" novalidate [aria-busy]&gt; &lt;div class=\"ms-conv-form__grade\"&gt; C2 e-mail + C2 apelido &lt;/div&gt; &lt;details class=\"ms-conv-mais\"&gt;&lt;summary class=\"ms-conv-mais__resumo\"&gt;Mais opções · vale por 7 dias&lt;/summary&gt; … &lt;select class=\"ms-selecao\"&gt; &lt;/details&gt; &lt;div class=\"ms-conv-form__acoes\"&gt;&lt;button type=\"submit\" class=\"ms-btn ms-btn--primario ms-btn--48\"&gt;Enviar convite&lt;/button&gt;&lt;p class=\"ms-conv-form__nota\"&gt;…&lt;/p&gt;&lt;/div&gt; &lt;/form&gt;",
           "Rótulos visíveis com <code>for</code>; <code>aria-describedby</code> liga a ajuda e o erro; em erro <code>aria-invalid=\"true\"</code> + <code>.ms-campo--erro</code> (ícone + texto, nunca só cor). O <code>form</code> leva <code>aria-busy=\"true\"</code> durante o envio; o botão vira «Enviando…» (<code>.is-carregando</code>, <code>disabled</code>).",
           "Enter envia; erro local não sai do formulário e leva o foco ao campo. <code>summary</code> abre com Enter/Espaço; o <code>select</code> é operado por setas/Home/End. Em erro de envio o foco vai ao alerta (<code>tabindex=\"-1\"</code>).",
           "Tokens: C2/C3/C7 · <code>--cor-texto-3</code> (nota/dica) · <code>--cor-erro</code> (erro) · <code>--alvo-min</code> 44 / <code>--alvo-campo</code> 48. A borda tracejada em <code>:disabled</code> é do C1.")
    ))
    comp.append(cartao_comp(
        "c44", "C44 · Bloco «Convite enviado» uniforme",
        ".ms-alerta.ms-alerta--sucesso.ms-conv-enviado [role=status] · .ms-alerta__titulo · .ms-alerta__texto · .ms-alerta__acao",
        "O estado <b>uniforme</b> (C29 estendido): mesmo texto, mesma altura e o mesmo botão para e-mail <b>com</b> ou <b>sem</b> conta. Título = «Convite enviado para {email}», corpo com a validade, ação <b>[Enviar outro convite]</b> (48) — é para onde o foco vai depois do <code>201</code>. Variante sem ação para o <code>200 duplicate</code>.",
        est("sucesso uniforme · escuro",
            f'<div style="width:336px">{bloco_enviado(EMAIL, VAL)}</div>', largura=360)
        + est("duplicado (sem ação) · escuro",
              f'<div style="width:336px">{bloco_enviado(EMAIL, texto="Este e-mail já tem um convite pendente — ele está na lista abaixo.", acao=False)}</div>',
              largura=360)
        + est("sucesso uniforme · claro",
              f'<div style="width:336px">{bloco_enviado(EMAIL, VAL)}</div>', "claro", 360),
        dl("&lt;div class=\"ms-alerta ms-alerta--sucesso ms-conv-enviado\" role=\"status\"&gt; [✓] &lt;p class=\"ms-alerta__titulo\"&gt;Convite enviado para {email}&lt;/p&gt; &lt;p class=\"ms-alerta__texto\"&gt;… vale até {data}.&lt;/p&gt; &lt;div class=\"ms-alerta__acao\"&gt;&lt;button class=\"ms-btn ms-btn--secundario ms-btn--48\"&gt;Enviar outro convite&lt;/button&gt;&lt;/div&gt;",
           "<code>role=\"status\"</code> (anúncio educado, não recebe foco). O título usa <code>overflow-wrap:anywhere</code> para o e-mail de 254 caracteres.",
           "Depois do envio o foco vai para <b>[Enviar outro convite]</b>; o campo já foi limpo. O bloco some ao começar o próximo envio.",
           "Tokens: <code>--cor-sucesso-fundo</code> · <code>--cor-sucesso-borda</code> · <code>--cor-sucesso</code> (título/ícone) · <code>--cor-texto</code> (corpo). Nenhum texto extra só para um dos casos (uniformidade).")
    ))
    comp.append(cartao_comp(
        "c45", "C45 · Seção «Convites desta mesa»",
        ".ms-conv-secao · .ms-conv-lista-cab · .ms-conv-secao__titulo · .ms-conv-lista · C16 (vazio) · C17 (esqueleto)",
        "Cabeçalho com <code>h2</code> + <b>[Atualizar]</b> (44) e a lista de linhas-cartão (C46). Estados: lista, <b>vazia</b> (C16 dentro de C7: «Nenhum convite ainda»), <b>carregando</b> (C17 + <code>aria-busy</code> + texto «Carregando os convites»), <b>erro</b> («Não consegui carregar os convites» + [Tentar de novo]) e <b>offline</b> (banner C29 + selo <code>--cache</code> + ações desabilitadas).",
        est("vazia · escuro", f'<div style="width:336px">{secao_lista("vazio")}</div>', largura=360)
        + est("carregando · escuro", f'<div style="width:336px">{secao_lista("carregando")}</div>', largura=360)
        + est("erro · escuro", f'<div style="width:336px">{secao_lista("erro")}</div>', largura=360)
        + est("offline · escuro", f'<div style="width:336px">{secao_lista("offline")}</div>', largura=360)
        + est("vazia · claro", f'<div style="width:336px">{secao_lista("vazio")}</div>', "claro", 360),
        dl("&lt;section class=\"ms-conv-secao\" aria-labelledby=\"h-lista\"&gt; &lt;div class=\"ms-conv-lista-cab\"&gt;&lt;h2 id=\"h-lista\"&gt;Convites desta mesa&lt;/h2&gt;&lt;button&gt;Atualizar&lt;/button&gt;&lt;/div&gt; &lt;ul class=\"ms-conv-lista\"&gt; C46 × N &lt;/ul&gt;",
           "Lista é <code>ul/li</code> (não é tabela). Carregando: <code>role=\"status\"</code> + <code>aria-busy=\"true\"</code> + texto visível. Offline: banner <code>role=\"status\"</code> (não é erro novo) e selo <code>C13 --cache</code>.",
           "[Atualizar] refaz o GET; sem mudança não há toast. A lista também recarrega no foco/visibilidade da janela (refetch no foco).",
           "Tokens: C7/C13/C16/C17/C18 · <code>--cor-superficie-1</code> · <code>--cor-linha</code>.")
    ))
    comp.append(cartao_comp(
        "c46", "C46 · Linha de convite",
        ".ms-conv-linha · __corpo · __topo · __email (h3) · __nota · __aviso · __meta · __acoes · C13 (selo) · .ms-btn--perigo",
        "O objeto novo do GM: <b>e-mail em h3</b> (<code>tabindex=\"-1\"</code> para receber foco depois de revogar), <b>selo C13</b> (Pendente tracejado · Aceito sucesso · Revogado erro · Expirado aviso · legado neutro), a <b>nota</b> «…» só do GM, o <b>aviso</b> «o e-mail não saiu — toque em Reenviar» (<code>--cor-aviso</code>) e a <b>meta</b> em <code>--cor-texto-3</code>. Ações: <b>[Reenviar]</b> (secundário, 44) e <b>[Revogar]</b> (<code>.ms-btn--perigo</code>, contorno destrutivo, 44). Sem cooldown: «Reenviar em 0:45» <code>disabled</code>. Em ≥ 720: corpo à esquerda, ações à direita.",
        est("pendente · escuro", linha("pendente", EMAIL, "Ana", cid="x1"), largura=360, col=True)
        + est("pendente · e-mail não saiu · escuro",
              linha("nao-saiu", EMAIL, "Ana", "criado em 30/12, 18:20 · vale até 06/01, 18:20",
                    aviso="o e-mail não saiu — toque em Reenviar", cid="x2"), largura=360, col=True)
        + est("cooldown · escuro",
              linha("cooldown", EMAIL, "Ana", "enviado 30/12, 18:20 · vale até 06/01, 18:20 · pode reenviar a partir de 18:21", cid="x3"),
              largura=360, col=True)
        + est("reenviando · escuro", linha("reenviando", EMAIL, "Ana", cid="x4"), largura=360, col=True)
        + est("aceito · escuro", linha("aceito", "bia@exemplo.com", None, cid="x5"), largura=360, col=True)
        + est("revogado · escuro", linha("revogado", "davi@exemplo.com", None, cid="x6"), largura=360, col=True)
        + est("expirado · escuro", linha("expirado", "caio@exemplo.com", None, cid="x7"), largura=360, col=True)
        + est("legado · escuro", linha("legado", "", None, "", cid="x8"), largura=360, col=True)
        + est("pendente · claro", linha("pendente", EMAIL, "Ana", cid="x9"), "claro", 360, col=True)
        + est("confirmando · claro", linha("confirmando", EMAIL, "Ana", cid="x10"), "claro", 360, col=True),
        dl("&lt;li class=\"ms-conv-linha\"&gt; &lt;div class=\"ms-conv-linha__corpo\"&gt; &lt;div class=\"ms-conv-linha__topo\"&gt;&lt;h3 class=\"ms-conv-linha__email\" tabindex=\"-1\"&gt;ana@exemplo.com&lt;/h3&gt;&lt;span class=\"ms-selo ms-selo--pendente\"&gt;Pendente&lt;/span&gt;&lt;/div&gt; [nota] [aviso] &lt;p class=\"ms-conv-linha__meta\"&gt;…&lt;/p&gt; &lt;/div&gt; &lt;div class=\"ms-conv-linha__acoes\"&gt;&lt;button … aria-label=\"Reenviar convite para {email}\"&gt;Reenviar&lt;/button&gt;&lt;button class=\"ms-btn ms-btn--perigo\" aria-label=\"Revogar convite para {email}\"&gt;Revogar&lt;/button&gt;&lt;/div&gt;&lt;/li&gt;",
           "O selo é <b>palavra + cor</b> (o texto basta sozinho — nunca só cor). Botões com <code>aria-label</code> completo (<code>Reenviar convite para {email}</code> · <code>Revogar convite para {email}</code> · <code>Convidar de novo {email}</code>) porque o texto visível é curto. No cooldown o botão fica <code>disabled</code> com <code>aria-describedby</code> → meta «pode reenviar a partir de {hora}»; <b>nenhum aria-live por segundo</b>.",
           "Ordem por linha: [Reenviar] → [Revogar] (ou [Convidar de novo]). Enter/Espaço acionam. Depois de revogar, o foco vai para o <code>h3</code> da linha (<code>tabindex=\"-1\"</code>).",
           "Tokens: C13 (5 variantes semânticas) · <code>--cor-texto</code> / <code>-2</code> / <code>-3</code> · <code>--cor-aviso</code> · <code>--cor-destrutivo-borda</code> (texto e borda do [Revogar]: 6,68:1 no escuro, 5,45:1 no claro) · <code>--cor-superficie-1</code> · <code>--raio-md</code>. Em ≤ 719 as ações quebram com <code>flex:1 1 120px</code> (o e-mail de 253 chars não espreme os botões).")
    ))
    comp.append(cartao_comp(
        "c47", "C47 · Confirmação inline de revogar",
        ".ms-conv-confirmar [role=group][aria-label=\"Confirmar revogação\"] · __texto · __acoes · C1 destrutivo 48",
        "Sem modal (E1 ED-26): a linha troca as ações por um bloco com a pergunta em negrito («Revogar este convite? O link enviado por e-mail deixa de funcionar.»), <b>[Revogar convite]</b> (C1 destrutivo, 48) e <b>[Cancelar]</b> (secundário, 44). O foco vai para <b>[Cancelar]</b> (marcado aqui com <code>.is-foco</code> só no congelado); <kbd>Esc</kbd> cancela e devolve o foco ao [Revogar] da linha.",
        est("confirmando · escuro", linha("confirmando", EMAIL, "Ana", cid="y1"), largura=360, col=True)
        + est("revogando · escuro", linha("revogando", EMAIL, "Ana", cid="y2"), largura=360, col=True)
        + est("confirmando · claro", linha("confirmando", EMAIL, "Ana", cid="y3"), "claro", 360, col=True),
        dl("&lt;div class=\"ms-conv-confirmar\" role=\"group\" aria-label=\"Confirmar revogação\"&gt; &lt;p class=\"ms-conv-confirmar__texto\"&gt;Revogar este convite? …&lt;/p&gt; &lt;div class=\"ms-conv-confirmar__acoes\"&gt;&lt;button class=\"ms-btn ms-btn--destrutivo ms-btn--48\"&gt;Revogar convite&lt;/button&gt;&lt;button class=\"ms-btn ms-btn--secundario is-foco\"&gt;Cancelar&lt;/button&gt;&lt;/div&gt;&lt;/div&gt;",
           "<code>role=\"group\"</code> + <code>aria-label</code> (o leitor lê o grupo pelo nome; sem <code>aria-live</code>). Os dois botões têm <code>aria-label</code> com o e-mail («Confirmar revogação do convite para ana@exemplo.com» / «Cancelar revogação do convite para ana@exemplo.com»).",
           "<b>Foco inicial em [Cancelar]</b>; Esc cancela (devolve o foco a [Revogar]); Enter confirma. Enquanto revoga: botão «Revogando…» <code>disabled</code> + <code>.is-carregando</code>.",
           "Tokens: <code>--cor-erro-fundo</code> · <code>--cor-erro-borda</code> · <code>--cor-texto</code> · C1 destrutivo / secundário. Em ≥ 720 os botões ficam em linha.")
    ))
    comp.append(cartao_comp(
        "c48", "C48 · Cartão de dados do convite (prévia)",
        ".ms-conv-dados · __linha · __rot (dt) · __val (dd) · C13 --info (papel) · .ms-conv-cartao (cartão de 560 px)",
        "<code>&lt;dl&gt;</code> com as quatro linhas da prévia: <b>Mesa</b>, <b>Seu papel</b> (selo C13 «Jogador»), <b>Para</b> (e-mail mascarado <code>a•••@exemplo.com</code>) e <b>Validade</b> («até 06/01/2027, 20:00»). No 360 fica sobre <code>--cor-fundo</code> (superfície-1); em ≥ 720, dentro do cartão da página, sobe para <code>--cor-superficie-2</code>. Rótulo 80 px + valor que quebra.",
        est("prévia · escuro", f'<div style="width:336px">{dados_conv()}</div>', largura=360)
        + est("prévia · claro", f'<div style="width:336px">{dados_conv()}</div>', "claro", 360)
        + est("mesa longa (120) · escuro",
              f'<div style="width:336px">{dados_conv(mesa=MESA_LONGA)}</div>', largura=360),
        dl("&lt;dl class=\"ms-conv-dados\"&gt; &lt;div class=\"ms-conv-dados__linha\"&gt;&lt;dt class=\"ms-conv-dados__rot\"&gt;Mesa&lt;/dt&gt;&lt;dd class=\"ms-conv-dados__val\"&gt;Crônicas do Vale&lt;/dd&gt;&lt;/div&gt; … &lt;dt&gt;Seu papel&lt;/dt&gt;&lt;dd&gt;&lt;span class=\"ms-selo ms-selo--info\"&gt;Jogador&lt;/span&gt;&lt;/dd&gt; … &lt;dt&gt;Para&lt;/dt&gt;&lt;dd&gt;a•••@exemplo.com&lt;/dd&gt; &lt;dt&gt;Validade&lt;/dt&gt;&lt;dd&gt;até 06/01/2027, 20:00&lt;/dd&gt;",
           "O e-mail mascarado é texto simples (sem <code>title</code> com o endereço completo). O selo «Jogador» é C13 <code>--info</code>, decorativo-redundante (a palavra está lá).",
           "Sem controles. <code>overflow-wrap:anywhere</code> no valor (mesa de 120 caracteres).",
           "Tokens: <code>--cor-superficie-1/2</code> · <code>--cor-linha</code> · <code>--cor-texto-2</code> (rótulo) · <code>--cor-texto</code> (valor) · <code>--cor-info*</code> (selo). Em ≥ 720: <code>@container (min-width:720px)</code> sobre <code>.ms-auth</code>.")
    ))
    comp.append(cartao_comp(
        "c49", "C49 · Aviso de sessão no convite",
        ".ms-conv-sessao · __titulo · __texto · --aviso · [role=status]",
        "Três leituras do lado de quem já tem sessão: <b>(a)</b> «Você está conectado como Léo (leo@exemplo.com).» em <code>--cor-info</code> · <b>(b)</b> «Este convite foi enviado para a•••@exemplo.com.» em <code>--cor-aviso</code> (quando o e-mail da sessão é outro; o corpo diz quem está conectado) · <b>(c)</b> «Você já está nesta mesa» usa o <code>h1</code> + apoio, sem caixa.",
        est("(a) mesmo e-mail · escuro",
            '<div class="ms-conv-sessao" role="status" style="width:336px">'
            '<p class="ms-conv-sessao__titulo">Você está conectado como Léo (leo@exemplo.com).</p>'
            '<p class="ms-conv-sessao__texto">«Entrar nesta mesa» usa a sua conta atual — sem criar conta nova.</p></div>',
            largura=360)
        + est("(b) outro e-mail · escuro",
              '<div class="ms-conv-sessao ms-conv-sessao--aviso" role="status" style="width:336px">'
              '<p class="ms-conv-sessao__titulo">Este convite foi enviado para a•••@exemplo.com.</p>'
              '<p class="ms-conv-sessao__texto">Você está conectado como Nina (nina@outro.com). '
              '«Entrar nesta mesa» usa a sua conta atual.</p></div>', largura=360)
        + est("(b) outro e-mail · claro",
              '<div class="ms-conv-sessao ms-conv-sessao--aviso" role="status" style="width:336px">'
              '<p class="ms-conv-sessao__titulo">Este convite foi enviado para a•••@exemplo.com.</p>'
              '<p class="ms-conv-sessao__texto">Você está conectado como Nina (nina@outro.com). '
              '«Entrar nesta mesa» usa a sua conta atual.</p></div>', "claro", 360)
        + est("(a) · claro",
              '<div class="ms-conv-sessao" role="status" style="width:336px">'
              '<p class="ms-conv-sessao__titulo">Você está conectado como Léo (leo@exemplo.com).</p>'
              '<p class="ms-conv-sessao__texto">«Entrar nesta mesa» usa a sua conta atual — sem criar conta nova.</p></div>',
              "claro", 360),
        dl("&lt;div class=\"ms-conv-sessao[ ms-conv-sessao--aviso]\" role=\"status\"&gt; &lt;p class=\"ms-conv-sessao__titulo\"&gt;…&lt;/p&gt;&lt;p class=\"ms-conv-sessao__texto\"&gt;…&lt;/p&gt;&lt;/div&gt;",
           "<code>role=\"status\"</code> (o aviso é lido quando a prévia termina de carregar). Nunca recebe foco.",
           "Fica depois do cartão de dados (C48) e antes das ações. No 360 e no 1280 é o mesmo bloco.",
           "Tokens: <code>--cor-info*</code> (a) · <code>--cor-aviso*</code> (b) · <code>--cor-texto</code> (corpo).")
    ))
    comp.append(cartao_comp(
        "c50", "C50 · Tela do convite que não vale mais",
        ".ms-conv-final · __proximo · .ms-conv-cartao · C7 · C1 · C24/C33 (moldura pública)",
        "<code>h1</code> «Este convite não vale mais» + cartão C7 do motivo («Convite inválido — Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.») + a <b>frase-chave em destaque</b> («Peça a quem te convidou um novo convite pelo e-mail.» em <code>--cor-primaria-suave</code>) + saídas. Variantes: <b>logado</b> (só [Ir para Minhas campanhas]) e <b>link incompleto</b> (outro <code>h1</code>/corpo, mesmo esqueleto).",
        est("deslogado · escuro",
            '<div class="ms-conv-final" style="width:336px">'
            '<div class="ms-cartao"><p class="ms-cartao__titulo">Convite inválido</p>'
            '<p class="ms-auth__apoio">Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.</p></div>'
            '<p class="ms-conv-final__proximo">Peça a quem te convidou um novo convite pelo e-mail.</p>'
            '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/entrar">Já tenho conta — entrar</a>'
            '<a class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href="/">Ir para o início</a></div>',
            largura=360)
        + est("deslogado · claro",
              '<div class="ms-conv-final" style="width:336px">'
              '<div class="ms-cartao"><p class="ms-cartao__titulo">Convite inválido</p>'
              '<p class="ms-auth__apoio">Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.</p></div>'
              '<p class="ms-conv-final__proximo">Peça a quem te convidou um novo convite pelo e-mail.</p>'
              '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/entrar">Já tenho conta — entrar</a>'
              '<a class="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href="/">Ir para o início</a></div>',
              "claro", 360)
        + est("logado · escuro",
              '<div class="ms-conv-final" style="width:336px">'
              '<div class="ms-cartao"><p class="ms-cartao__titulo">Convite inválido</p>'
              '<p class="ms-auth__apoio">Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.</p></div>'
              '<p class="ms-conv-final__proximo">Peça a quem te convidou um novo convite pelo e-mail.</p>'
              '<a class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" href="/campanhas">Ir para Minhas campanhas</a></div>',
              largura=360),
        dl("&lt;div class=\"ms-auth ms-conv-publico\"&gt; … &lt;div class=\"ms-auth__cartao ms-conv-cartao\"&gt; &lt;p class=\"ms-auth__kicker\"&gt;Convite&lt;/p&gt; &lt;h1 class=\"ms-auth__titulo\" tabindex=\"-1\"&gt;Este convite não vale mais&lt;/h1&gt; &lt;div class=\"ms-cartao\"&gt;…&lt;/div&gt; &lt;p class=\"ms-conv-final__proximo\"&gt;Peça a quem te convidou…&lt;/p&gt; &lt;div class=\"ms-auth__acoes\"&gt;…&lt;/div&gt;",
           "Um único 404 para expirado/revogado/usado/inválido (ADR-0012:21): a tela diz os três motivos e <b>não</b> mostra nada da mesa. <code>h1</code> com <code>tabindex=\"-1\"</code> focado ao abrir.",
           "Foco no <code>h1</code> → saída principal → saída secundária → rodapé. Sem campos.",
           "Tokens: C7/C24 · <code>--cor-primaria-suave</code> + <code>--cor-primaria</code> (frase-chave) · <code>--cor-texto</code> · <code>--largura-convite-cartao</code> (560 px) em ≥ 720.")
    ))

    # --- seção 3 · tokens ---
    tokens_html = """
<div class="cat-tab-rol"><table class="cat-tab">
<caption>Token novo (1) — os outros 110 continuam idênticos aos do DS + Auth v2</caption>
<thead><tr><th>Token</th><th>Escuro</th><th>Claro</th><th>Uso</th></tr></thead>
<tbody>
<tr><td><code>--largura-convite-cartao</code></td><td class="num">560px</td><td class="num">560px</td><td class="mut">C48/C50 · largura máxima do cartão das telas públicas do convite em ≥ 720 px (prévia, aceite, sessão, não vale mais). Não tem sobrescrita no claro.</td></tr>
</tbody></table></div>
<p class="cat-p"><b>Reusados sem mudança</b> (DS «Vela e tinta» + Auth v2 + exclusão de conta): <code>--cor-fundo</code> · <code>--cor-superficie-1/2/3</code> · <code>--cor-linha</code> · <code>--cor-linha-forte</code> · <code>--cor-borda-campo</code> · <code>--cor-texto</code> / <code>-2</code> / <code>-3</code> / <code>-desabilitado</code> · <code>--cor-primaria*</code> · <code>--cor-primaria-suave</code> · <code>--cor-destrutivo</code> / <code>-hover</code> / <code>-pressionada</code> / <code>-borda</code> · <code>--cor-texto-sobre-destrutivo</code> · <code>--cor-sucesso*</code> · <code>--cor-aviso*</code> · <code>--cor-erro*</code> · <code>--cor-info*</code> · <code>--cor-foco</code> · <code>--cor-google-*</code> · <code>--alvo-min</code> (44) · <code>--alvo-campo</code> (48) · <code>--altura-cabecalho</code> (56) · <code>--largura-coluna</code> (880) · <code>--esp-1…10</code> · <code>--raio-*</code> · <code>--sombra-1/2/3</code> · <code>--t-*</code> · <code>--fonte-*</code> · <code>--dur-*</code> / <code>--ease-*</code>.</p>
<p class="cat-p"><b>Nada de cor nova:</b> os selos de status usam os botões semânticos que já existiam no C13 (<code>--pendente</code>, <code>--sucesso</code>, <code>--erro</code>, <code>--aviso</code>, <code>--neutro</code>, <code>--cache</code>) e o aviso «o e-mail não saiu» usa <code>--cor-aviso</code>.</p>
"""

    medidas = bloco_medidas()

    handoff = """
<p class="cat-p"><b>O que o G3 copia:</b> as classes desta página (<code>.ms-campanha</code>, <code>.ms-cab*</code>, <code>.ms-conteudo*</code>, <code>.ms-pagina__*</code>, <code>.ms-conv-*</code>) + o CSS <code>css/invite-email-ui.css</code> (auth-ui.css + extensões). O <b>estado</b> não é classe em produção: é atributo (<code>disabled</code>, <code>aria-invalid</code>, <code>aria-describedby</code>, <code>aria-busy</code>, <code>role=alert</code>, <code>role=status</code>, <code>role=group</code>, <code>aria-selected</code>, <code>tabindex=\"-1\"</code>).</p>
<div class="cat-tab-rol"><table class="cat-tab">
<caption>Seletores e ganchos de teste (G3 · U6)</caption>
<thead><tr><th>Peça</th><th>Seletor</th><th>Estado / atributo</th><th>Critério</th></tr></thead>
<tbody>
<tr><td>Moldura GM</td><td><code>.ms-campanha</code> · <code>.ms-cab</code> · <code>.ms-subabas</code></td><td>sub-aba ativa <code>aria-selected="true"</code></td><td>IV-01</td></tr>
<tr><td>Form convidar</td><td><code>.ms-conv-form</code> · <code>#f-email</code> · <code>#f-apelido</code> · <code>#f-validade</code></td><td><code>type=email</code> · <code>autocomplete=off</code> · <code>inputmode=email</code> · <code>maxlength=254/40</code></td><td>IV-03/04</td></tr>
<tr><td>Mais opções</td><td><code>details.ms-conv-mais</code> · <code>summary.ms-conv-mais__resumo</code></td><td><code>open</code> · 44 de altura</td><td>IV-02</td></tr>
<tr><td>Enviar convite</td><td><code>.ms-conv-form__acoes .ms-btn--primario.ms-btn--48</code></td><td><code>disabled</code> + <code>aria-busy</code> no form · texto «Enviando…»</td><td>IV-05/06</td></tr>
<tr><td>Convite enviado</td><td><code>.ms-conv-enviado[role=status]</code></td><td>título com o e-mail + validade + [Enviar outro convite]</td><td>IV-05 (uniforme)</td></tr>
<tr><td>Erro de envio</td><td><code>.ms-alerta[role=alert][tabindex="-1"]</code></td><td>429 · 5xx · offline · <code>emailSent:false</code></td><td>IV-07/08/30</td></tr>
<tr><td>Lista</td><td><code>.ms-conv-secao</code> · <code>ul.ms-conv-lista</code> · <code>li.ms-conv-linha</code></td><td>vazia / carregando / erro / offline</td><td>IV-09/15/28/29</td></tr>
<tr><td>Selo de status</td><td><code>.ms-conv-linha .ms-selo</code></td><td><code>--pendente</code> · <code>--sucesso</code> · <code>--erro</code> · <code>--aviso</code> · <code>--cache</code></td><td>IV-09/10/11</td></tr>
<tr><td>E-mail da linha</td><td><code>.ms-conv-linha__email</code> (h3)</td><td><code>tabindex="-1"</code> — foco depois de revogar</td><td>IV-13</td></tr>
<tr><td>Reenviar</td><td><code>.ms-conv-linha__acoes [aria-label^="Reenviar convite para"]</code></td><td>cooldown: <code>disabled</code> + texto «Reenviar em m:ss» + <code>aria-describedby</code></td><td>IV-12</td></tr>
<tr><td>Revogar</td><td><code>.ms-conv-linha__acoes .ms-btn--perigo</code></td><td>contorno destrutivo, 44</td><td>IV-13</td></tr>
<tr><td>Confirmação inline</td><td><code>.ms-conv-confirmar[role=group]</code></td><td>foco em [Cancelar] · Esc cancela · devolve foco ao [Revogar]</td><td>IV-13</td></tr>
<tr><td>Revogar convite</td><td><code>.ms-conv-confirmar .ms-btn--destrutivo.ms-btn--48</code></td><td>«Revogando…» <code>disabled</code></td><td>IV-13</td></tr>
<tr><td>Convidar de novo</td><td><code>.ms-conv-linha__acoes .ms-btn--secundario</code></td><td>preenche <code>#f-email</code> e foca o campo</td><td>IV-14</td></tr>
<tr><td>Prévia</td><td><code>.ms-conv-dados</code> · <code>.ms-conv-dados__rot</code>/<code>__val</code></td><td>Mesa · Seu papel · Para · Validade</td><td>IV-17/18</td></tr>
<tr><td>Sessão</td><td><code>.ms-conv-sessao</code> · <code>.ms-conv-sessao--aviso</code></td><td><code>role=status</code></td><td>IV-21/22</td></tr>
<tr><td>Já membro</td><td><code>h1</code> «Você já está nesta mesa»</td><td>[Ir para a mesa]</td><td>IV-23</td></tr>
<tr><td>Não vale mais</td><td><code>.ms-conv-final__proximo</code></td><td>frase-chave + saídas</td><td>IV-25/26/27</td></tr>
<tr><td>Aceite</td><td><code>.ms-btn-google</code> · <code>#f-nome</code>/<code>#f-email</code>/<code>#f-senha</code> · <code>.ms-campo-senha__alternar</code></td><td>AV-09 do U1 (C24–C32), <code>409</code> com [Entrar]</td><td>IV-19/20</td></tr>
</tbody></table></div>
<p class="cat-p"><b>Nota de layout do e-mail (IV-E1 — não renderizado):</b> coluna única de <b>~600 px</b> (largura máxima; 100 % até 320 px), fundo claro neutro do cliente, <b>um só botão</b> [Aceitar convite] (largura confortável, ≥ 44 de altura, âncora <code>https://mestral-rpg.com.br/convite/&lt;token&gt;</code> — <b>sem</b> UTM/pixel/imagem remota), marca «Mestral» em texto, título «{Mestre} convidou você para a mesa «{mesa}»», linha de papel, o endereço em texto puro logo abaixo do botão («Se o botão não abrir…»), a nota «Se você já tem conta… Se ainda não tem, o link cria a sua conta.», a validade absoluta em <code>America/Sao_Paulo</code>, «Não esperava este e-mail? Ignore — o convite expira sozinho.» e o rodapé com Privacidade · Termos. <code>multipart/alternative</code>: o texto puro (<code>03</code> §5 do G1) tem o mesmo assunto e o mesmo link; o reenvio é idêntico. O e-mail <b>não</b> segue o tema do app. Copy literal em <code>ux/17-invite-email/02-analysis/03-copy-pt-br-e-email.md</code> §5.</p>
<p class="cat-p"><b>Divergências registradas:</b> (1) o G1 pede o <code>h1</code> com topo &lt; 120 px e o [Enviar convite] acima de 400 px no 360; com o cabeçalho do shell (56 px) + a faixa «⚙ Campanha» + sub-abas (≈ 76 px), o <code>h1</code> fica em ~150 px e o botão em ~530 px — <b>todos acima da dobra real de 800 px</b>, mas a regra de 400 px não é atingível sem esconder o formulário. O campo «Nome ou apelido» continua visível no 360 (não desce para «Mais opções»). (2) O selo «Pendente» usa C13 <code>--pendente</code> tracejado (neutro) — não o <code>--atencao</code> âmbar, que é a cor de ação. (3) [Revogar] na linha é contorno destrutivo (<code>.ms-btn--perigo</code>); o preenchimento destrutivo cheio é o do segundo toque ([Revogar convite]).</p>
"""

    nav = ('<nav class="cat-nav" aria-label="Seções"><ul>'
           '<li><a href="#direcao">1 · Direção</a></li>'
           '<li><a href="#componentes">2 · Componentes</a></li>'
           '<li><a href="#tokens">3 · Token</a></li>'
           '<li><a href="#telas">4 · Telas</a></li>'
           '<li><a href="#medidas">5 · Medidas</a></li>'
           '<li><a href="#handoff">6 · Handoff</a></li></ul>'
           '<div class="cat-harness">'
           '<div class="cat-harness__grp"><span class="cat-harness__rot">Tema dos quadros</span>'
           '<div class="cat-seg" id="seg-tema" role="group" aria-label="Tema dos quadros">'
           '<button type="button" data-tema="escuro" aria-pressed="true">Escuro</button>'
           '<button type="button" data-tema="claro" aria-pressed="false">Claro</button></div></div>'
           '<div class="cat-harness__grp"><span class="cat-harness__rot">Viewport</span>'
           '<div class="cat-seg" id="seg-vp" role="group" aria-label="Viewport dos quadros">'
           '<button type="button" data-vp="ambos" aria-pressed="true">Ambos</button>'
           '<button type="button" data-vp="360" aria-pressed="false">360×800</button>'
           '<button type="button" data-vp="1280" aria-pressed="false">1280×720</button></div></div>'
           '</div></nav>')

    n_frames = len(FRAMES)
    n_est = len({(f["tela"], f["estado"]) for f in FRAMES})

    def grade(tela, vp):
        return "".join(frame_html(f) for f in FRAMES if f["tela"] == tela and f["vp"] == vp)

    def bloco_tela(tid, titulo, rota, papel, chips, telas):
        fr360 = "".join(grade(t, 360) for t in telas)
        fr1280 = "".join(grade(t, 1280) for t in telas)
        return (
            f'<section class="cat-tela" id="{tid}"><div class="cat-tela__cab"><h3>{titulo}</h3><code>{rota}</code>'
            f'<span class="cat-chip"><b>Papel</b> {papel}</span></div>'
            f'<div class="cat-chips">{chips}</div>'
            f'<div class="cat-grade">{fr360}</div>'
            f'<div class="cat-grade cat-grade--desk">{fr1280}</div></section>'
        )

    telas_html = (
        bloco_tela("tela-iv-01", "IV-01 · Campanha → Convites (GM)", "/c/:id/campanha/convites",
                   "mestre · dentro do shell · sub-aba Convites",
                   '<span class="cat-chip"><b>Título</b> Convites · {mesa} · Mestral</span>'
                   '<span class="cat-chip"><b>Ação principal</b> Enviar convite (48, primário)</span>'
                   '<span class="cat-chip"><b>Estados</b> 16</span>'
                   '<span class="cat-chip"><b>Sem token/link na tela</b> o convite vai só por e-mail</span>',
                   ["IV-01"])
        + bloco_tela("tela-iv-02", "IV-02 · Linha de convite e lista (estados)", "componente da lista",
                     "mestre · recorte da seção «Convites desta mesa»",
                     '<span class="cat-chip"><b>Status</b> Pendente · Aceito · Revogado · Expirado · legado</span>'
                     '<span class="cat-chip"><b>Reenviar</b> cooldown 60 s (servidor)</span>'
                     '<span class="cat-chip"><b>Revogar</b> confirmação inline (foco em [Cancelar])</span>'
                     '<span class="cat-chip"><b>Estados</b> 5 recortes + 10 no palco do C46</span>',
                     ["IV-02"])
        + bloco_tela("tela-iv-03", "IV-03 · Prévia do convite (deslogado)", "/convite/:token",
                     "público · fora do shell",
                     '<span class="cat-chip"><b>Título</b> Convite · Mestral</span>'
                     '<span class="cat-chip"><b>Ação principal</b> Aceitar convite (48, primário)</span>'
                     '<span class="cat-chip"><b>Mostra</b> Mesa · Papel · Para (mascarado) · Validade</span>'
                     '<span class="cat-chip"><b>Estados</b> 4</span>',
                     ["IV-03"])
        + bloco_tela("tela-iv-04", "IV-04 · Aceite (AV-09)", "/convite/:token/aceitar",
                     "público · fora do shell",
                     '<span class="cat-chip"><b>Título</b> Entrar em «{mesa}» · Mestral</span>'
                     '<span class="cat-chip"><b>1ª ação</b> Continuar com o Google (48)</span>'
                     '<span class="cat-chip"><b>Campos</b> Seu nome · E-mail · Senha ≥ 10 ([Mostrar])</span>'
                     '<span class="cat-chip"><b>Estados</b> 2 (padrão · 409)</span>',
                     ["IV-04"])
        + bloco_tela("tela-iv-05", "IV-05 · Convite com sessão", "/convite/:token",
                     "público · com cookie",
                     '<span class="cat-chip"><b>(a)</b> mesmo e-mail → [Entrar nesta mesa]</span>'
                     '<span class="cat-chip"><b>(b)</b> outro e-mail → aviso + [Sair e usar outra conta]</span>'
                     '<span class="cat-chip"><b>(c)</b> já membro → [Ir para a mesa]</span>',
                     ["IV-05"])
        + bloco_tela("tela-iv-06", "IV-06 · O convite não vale mais", "/convite/:token (404) · /convite",
                     "público · 404 único",
                     '<span class="cat-chip"><b>Título</b> Este convite não vale mais</span>'
                     '<span class="cat-chip"><b>Próximo passo</b> peça um novo convite pelo e-mail</span>'
                     '<span class="cat-chip"><b>Estados</b> 3 (deslogado · logado · link incompleto)</span>',
                     ["IV-06"])
        + bloco_tela("tela-deltas", "Deltas · Mesa («Próximo passo») e Membros vazio", "E1 §4.3 do G1",
                     "mestre · delta mínimo",
                     '<span class="cat-chip"><b>Mesa</b> [Convidar jogadores] → Convites</span>'
                     '<span class="cat-chip"><b>Membros</b> «Convide seus jogadores pelo e-mail para a mesa.»</span>',
                     ["DELTA-PASSO", "DELTA-MEMBROS"])
    )

    direcao = """
<p class="cat-p"><b>Uma linha:</b> o GM digita o <b>e-mail do jogador</b> e vê, no mesmo lugar de sempre (<b>Campanha → Convites</b>), que o convite saiu (sempre igual, tenha ele conta ou não) e a <b>lista viva</b> — quem falta, quem entrou, quem foi revogado e o que expirou. O jogador recebe o link por e-mail e <b>vê a mesa antes de aceitar</b>.</p>
<ul class="cat-lista">
<li><b>O que veio do login (U2):</b> a moldura pública <code>.ms-auth</code> (marca no cabeçalho no 360, no topo do cartão em ≥ 720), os campos C2/C26, o botão Google C25, o alerta C28, o banner C29, o botão-link C30 e os alvos 44/48.</li>
<li><b>O que veio do DS:</b> C1 (botão), C3 (select), C5 (sub-abas), C7 (cartão), C13 (selo — os 5 status reusam as variantes semânticas), C16 (vazio), C17 (esqueleto) e C18 (alerta).</li>
<li><b>O que é novo aqui:</b> a moldura da aba Convites no shell (C42), o formulário «Convidar por e-mail» (C43), o bloco uniforme «Convite enviado» (C44), a seção/lista (C45), a linha de convite com selo e ações (C46), a confirmação inline de revogar (C47), o cartão de dados da prévia (C48), o aviso de sessão (C49) e a tela «não vale mais» (C50).</li>
<li><b>Recusa:</b> token/link/copiar na tela do GM, modal de confirmação, contador com <code>aria-live</code> por segundo, cor como único sinal, texto que dependa de o e-mail ter conta (uniformidade), selo só de ícone, segundo botão primário na mesma tela.</li>
</ul>
"""

    html_out = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>18 · Convite por e-mail — UI («Vela e tinta») · catálogo de componentes e telas</title>
<link rel="stylesheet" href="css/invite-email-ui.css">
<style>
{estilo}
{extra}
</style>
</head>
<body>
{SPRITE}
<div class="cat-wrap">
<header class="cat-topo">
  <p class="cat-kicker">G2 · UI do convite por e-mail · catálogo</p>
  <h1>Convite por e-mail sobre «Vela e tinta» — convites do GM (status, reenviar, revogar) e aceite pelo link</h1>
  <p class="cat-lead"><b>Duas superfícies:</b> a <b>aba Convites do mestre</b> (dentro do shell, superfície Configure) e as <b>telas públicas do convite</b> em <code>/convite/:token</code> (fora do shell, modelo do auth v2). Um único DOM nos dois viewports: <b>360×800</b> primeiro e <b>1280×720</b> depois. <b>Escuro</b> é o padrão; o <b>claro</b> é a sobrescrita dos mesmos tokens. Consome o DS «Vela e tinta» e o Auth v2 (C1, C2, C3, C5, C7, C13, C16, C17, C18, C24–C32) — <b>1 token novo</b> e <b>9 componentes novos (C42–C50)</b>.</p>
  <p class="cat-base">Data: 2026-12-30 · 6 telas (IV-01…IV-06) + 2 deltas · {n_est} quadros lógicos · {n_frames} quadros 1:1 (2 viewports × 2 temas) · base: <code>ux\\17-invite-email</code> (G1), <code>ux\\14-auth-ui</code> (U2) e <code>ux\\05-design-system</code>.</p>
</header>
{nav}
<section class="cat-secao" id="direcao"><h2>1 · Direção <small>o que esta superfície é — e o que ela recusa</small></h2>
{direcao}
</section>

<section class="cat-secao" id="componentes"><h2>2 · Componentes novos (C42–C50) <small>reutilizando C1, C2, C3, C5, C7, C13, C16, C17, C18, C24–C32 do DS</small></h2>
<p class="cat-p">Cada cartão tem <b>palco de estados</b> nos dois temas, <b>anatomia</b> (estrutura, <code>aria</code>, teclado, tokens) e a classe que o G3 copia. Nada aqui usa hex solto: só <code>var(--…)</code>.</p>
{''.join(comp)}
</section>

<section class="cat-secao" id="tokens"><h2>3 · Token novo <small>1 de 111 — o resto é o DS + Auth v2, literal</small></h2>
{tokens_html}
</section>

<section class="cat-secao" id="telas"><h2>4 · Telas <small>IV-01…IV-06 + 2 deltas · {n_frames} quadros 1:1 (360×800 e 1280×720) · 2 temas</small></h2>
<p class="cat-p">Cada quadro é uma moldura literal: <b>360×800</b> (celular, desenhado primeiro) e <b>1280×720</b>. O alternador <b>Escuro | Claro</b> no topo troca o tema de todos os quadros; cada quadro também tem o seu. Copy: <code>ux\\17-invite-email\\02-analysis\\03-copy-pt-br-e-email.md</code> (G1). As amostras vivas estão em <code>telas\\*.html</code>.</p>
{telas_html}
</section>

<section class="cat-secao" id="medidas"><h2>5 · Contraste e alvos <small>medidos no navegador, nos dois temas</small></h2>
<p class="cat-p">Método: (1) <b>pares de token</b> pela fórmula WCAG 2.x (luminância relativa) sobre <code>:root</code> e <code>[data-tema="claro"]</code>; (2) <b>varredura do DOM</b> de todos os quadros — cada nó de texto visível (cor computada × fundo efetivo) e cada controle (retângulo) em cada tema. Script e saída bruta em <code>03-dossiers\\medicoes-invite-email-ui.md</code>.</p>
{medidas}
</section>

<section class="cat-secao" id="handoff"><h2>6 · Handoff para o G3 e o U6 <small>classes, atributos, seletores e notas</small></h2>
{handoff}
</section>
</div>
<script>
(function(){{
  var frames = Array.prototype.slice.call(document.querySelectorAll('.fr'));
  frames.forEach(function(fr){{
    var btn = fr.querySelector('.fr__tema');
    var tela = fr.querySelector('.fr__tela');
    btn.addEventListener('click', function(){{
      var claro = tela.getAttribute('data-tema') === 'claro';
      var t = claro ? 'escuro' : 'claro';
      tela.setAttribute('data-tema', t);
      fr.setAttribute('data-tema', t);
      btn.textContent = t === 'claro' ? 'Tema: escuro' : 'Tema: claro';
    }});
  }});
  var segTema = document.getElementById('seg-tema');
  segTema.addEventListener('click', function(e){{
    var b = e.target.closest('button'); if(!b) return;
    var t = b.getAttribute('data-tema');
    Array.prototype.forEach.call(segTema.querySelectorAll('button'), function(x){{ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }});
    frames.forEach(function(fr){{
      fr.querySelector('.fr__tela').setAttribute('data-tema', t);
      fr.setAttribute('data-tema', t);
      fr.querySelector('.fr__tema').textContent = t === 'claro' ? 'Tema: escuro' : 'Tema: claro';
    }});
  }});
  var segVp = document.getElementById('seg-vp');
  segVp.addEventListener('click', function(e){{
    var b = e.target.closest('button'); if(!b) return;
    var vp = b.getAttribute('data-vp');
    Array.prototype.forEach.call(segVp.querySelectorAll('button'), function(x){{ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }});
    frames.forEach(function(fr){{
      fr.hidden = !(vp === 'ambos' || fr.getAttribute('data-vp') === vp);
    }});
  }});
}})();
</script>
</body>
</html>
"""
    p = os.path.join(RAIZ, "index.html")
    open(p, "w", encoding="utf-8", newline="\n").write(html_out)
    return p, n_frames


# ---------------------------------------------------------------------------
# 7 · Telas standalone (amostras 1:1)
# ---------------------------------------------------------------------------
def pagina(titulo, corpo, scripts=""):
    return f"""<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titulo}</title>
<link rel="stylesheet" href="../css/invite-email-ui.css">
{TEMA_SCRIPT}
</head>
<body>
{SPRITE}
{corpo}
<script>
(function(){{
  var b = document.querySelector('[data-btn-tema]');
  function pintar(){{
    var claro = document.documentElement.getAttribute('data-tema') === 'claro';
    if(!b) return;
    b.setAttribute('aria-label', claro ? 'Tema: escuro' : 'Tema: claro');
    b.innerHTML = '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#' + (claro ? 'i-lua' : 'i-sol') + '"/></svg>';
  }}
  if(b){{
    b.addEventListener('click', function(){{
      var claro = document.documentElement.getAttribute('data-tema') === 'claro';
      if(claro) document.documentElement.removeAttribute('data-tema');
      else document.documentElement.setAttribute('data-tema', 'claro');
      try{{ localStorage.setItem('mestral.tema', claro ? 'escuro' : 'claro'); }}catch(e){{}}
      pintar();
    }});
  }}
  pintar();
  var h1 = document.querySelector('h1');
  if(h1) h1.focus({{preventScroll:true}});
  Array.prototype.forEach.call(document.querySelectorAll('.ms-campo-senha__alternar'), function(btn){{
    btn.addEventListener('click', function(){{
      var inp = document.getElementById(btn.getAttribute('aria-controls'));
      if(!inp) return;
      var mostrar = inp.type === 'password';
      inp.type = mostrar ? 'text' : 'password';
      btn.textContent = mostrar ? 'Ocultar' : 'Mostrar';
      btn.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      btn.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
    }});
  }});
  {scripts}
}})();
</script>
</body>
</html>
"""


CONVITES_JS = r"""
  /* ------- IV-01 vivo: validação local, envio simulado, reenviar/revogar inline ------- */
  var form = document.querySelector('.ms-conv-form__form');
  var fEmail = document.getElementById('f-email');
  var fApelido = document.getElementById('f-apelido');
  var fVal = document.getElementById('f-validade');
  var btnEnviar = document.querySelector('.ms-conv-form__enviar');
  var col = document.querySelector('.ms-conteudo__col');
  var lista = document.querySelector('.ms-conv-lista');
  var formCard = document.querySelector('.ms-conv-form');
  var focoDepoisDoEnvio = null;
  var timers = {};

  function escHtml(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function erroDoEmail(v){
    if(!v.trim()) return 'Digite o e-mail do jogador.';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return 'Use um e-mail como nome@exemplo.com.';
    return '';
  }
  function pintarErro(msg){
    var campo = fEmail.closest('.ms-campo');
    var antigo = campo.querySelector('.ms-campo__erro');
    if(antigo) antigo.remove();
    campo.classList.remove('ms-campo--erro');
    fEmail.removeAttribute('aria-invalid');
    fEmail.setAttribute('aria-describedby','dica-email');
    if(msg){
      campo.classList.add('ms-campo--erro');
      fEmail.setAttribute('aria-invalid','true');
      fEmail.setAttribute('aria-describedby','dica-email erro-email');
      var p = document.createElement('p');
      p.className = 'ms-campo__erro'; p.id = 'erro-email';
      p.innerHTML = '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#i-alerta"/></svg>';
      p.appendChild(document.createTextNode(msg));
      campo.appendChild(p);
    }
  }
  function formatarData(d){
    function z(n){ return n < 10 ? '0' + n : '' + n; }
    return z(d.getDate()) + '/' + z(d.getMonth()+1) + '/' + d.getFullYear() + ', ' + z(d.getHours()) + ':' + z(d.getMinutes());
  }
  function formatarCurta(d){
    function z(n){ return n < 10 ? '0' + n : '' + n; }
    return z(d.getDate()) + '/' + z(d.getMonth()+1) + ', ' + z(d.getHours()) + ':' + z(d.getMinutes());
  }
  function statusBloco(html){
    var antigo = document.querySelector('.ms-conv-enviado');
    if(antigo) antigo.remove();
    var div = document.createElement('div');
    div.innerHTML = html;
    var bloco = div.firstElementChild;
    formCard.insertAdjacentElement('afterend', bloco);
    return bloco;
  }
  function novaPendente(email, nota, dias, agora){
    var li = document.createElement('li');
    li.className = 'ms-conv-linha';
    var ate = new Date(agora.getTime() + dias * 86400000);
    var id = 'c' + Date.now();
    li.innerHTML =
      '<div class="ms-conv-linha__corpo">' +
        '<div class="ms-conv-linha__topo">' +
          '<h3 class="ms-conv-linha__email" tabindex="-1">' + escHtml(email) + '</h3>' +
          '<span class="ms-selo ms-selo--pendente">Pendente</span>' +
        '</div>' +
        (nota ? '<p class="ms-conv-linha__nota">«' + escHtml(nota) + '»</p>' : '') +
        '<p class="ms-conv-linha__meta" id="meta-' + id + '">enviado ' + formatarCurta(agora) + ' · vale até ' + formatarCurta(ate) + '</p>' +
      '</div>' +
      '<div class="ms-conv-linha__acoes">' +
        '<button type="button" class="ms-btn ms-btn--secundario" data-acao="reenviar" aria-label="Reenviar convite para ' + escHtml(email) + '">Reenviar</button>' +
        '<button type="button" class="ms-btn ms-btn--perigo" data-acao="revogar" aria-label="Revogar convite para ' + escHtml(email) + '">Revogar</button>' +
      '</div>';
    li.setAttribute('data-email', email);
    li.setAttribute('data-meta-id', 'meta-' + id);
    lista.insertBefore(li, lista.firstElementChild);
    return li;
  }

  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var msg = erroDoEmail(fEmail.value);
      if(msg){ pintarErro(msg); fEmail.focus(); return; }
      pintarErro('');
      var email = fEmail.value.trim().toLowerCase();
      var nota = fApelido.value.trim();
      var dias = parseInt(fVal.value, 10) || 7;
      form.setAttribute('aria-busy', 'true');
      Array.prototype.forEach.call(form.querySelectorAll('input, select, button'), function(c){ c.disabled = true; });
      btnEnviar.classList.add('is-carregando');
      btnEnviar.innerHTML = '<span class="ms-auth__enviando"><span class="ms-girando" aria-hidden="true"></span>Enviando…</span>';
      setTimeout(function(){
        var agora = new Date();
        /* coerência com a amostra: 30/12/2026, 20:00 como "agora" */
        agora = new Date(2026, 11, 30, 20, 0, 0);
        var ate = new Date(agora.getTime() + dias * 86400000);
        form.removeAttribute('aria-busy');
        Array.prototype.forEach.call(form.querySelectorAll('input, select, button'), function(c){ c.disabled = false; });
        btnEnviar.classList.remove('is-carregando');
        btnEnviar.textContent = 'Enviar convite';
        fEmail.value = ''; fApelido.value = '';
        var bloco = statusBloco(
          '<div class="ms-alerta ms-alerta--sucesso ms-conv-enviado" role="status">' +
          '<svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
          '<div class="ms-alerta__corpo">' +
          '<p class="ms-alerta__titulo">Convite enviado para ' + escHtml(email) + '</p>' +
          '<p class="ms-alerta__texto">A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até ' + formatarData(ate) + '.</p>' +
          '<div class="ms-alerta__acao"><button type="button" class="ms-btn ms-btn--secundario ms-btn--48" data-enviar-outro>Enviar outro convite</button></div>' +
          '</div></div>');
        var li = novaPendente(email, nota, dias, agora);
        focoDepoisDoEnvio = bloco.querySelector('[data-enviar-outro]');
        focoDepoisDoEnvio.addEventListener('click', function(){
          bloco.remove();
          fEmail.focus();
        });
        focoDepoisDoEnvio.focus();
      }, 700);
    });
  }

  function revogarInline(li){
    var acoes = li.querySelector('.ms-conv-linha__acoes');
    var email = li.getAttribute('data-email');
    var orig = acoes.innerHTML;
    acoes.innerHTML =
      '<div class="ms-conv-confirmar" role="group" aria-label="Confirmar revogação">' +
      '<p class="ms-conv-confirmar__texto">Revogar este convite? O link enviado por e-mail deixa de funcionar.</p>' +
      '<div class="ms-conv-confirmar__acoes">' +
      '<button type="button" class="ms-btn ms-btn--destrutivo ms-btn--48" data-acao="confirmar" aria-label="Confirmar revogação do convite para ' + escHtml(email) + '">Revogar convite</button>' +
      '<button type="button" class="ms-btn ms-btn--secundario" data-acao="cancelar" aria-label="Cancelar revogação do convite para ' + escHtml(email) + '">Cancelar</button>' +
      '</div></div>';
    var cancelar = acoes.querySelector('[data-acao="cancelar"]');
    function cancelarConfirmacao(){
      li.removeEventListener('keydown', onKey);
      acoes.innerHTML = orig;
      li.querySelector('[data-acao="revogar"]').focus();
    }
    function onKey(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); cancelarConfirmacao(); } }
    li.addEventListener('keydown', onKey);
    cancelar.addEventListener('click', cancelarConfirmacao);
    acoes.querySelector('[data-acao="confirmar"]').addEventListener('click', function(){
      var btn = this;
      btn.disabled = true; btn.classList.add('is-carregando');
      btn.innerHTML = '<span class="ms-auth__enviando"><span class="ms-girando" aria-hidden="true"></span>Revogando…</span>';
      setTimeout(function(){
        li.removeEventListener('keydown', onKey);
        li.querySelector('.ms-selo').className = 'ms-selo ms-selo--erro';
        li.querySelector('.ms-selo').textContent = 'Revogado';
        var meta = li.querySelector('.ms-conv-linha__meta');
        meta.textContent = 'revogado em 30/12, 20:02';
        acoes.innerHTML = '<button type="button" class="ms-btn ms-btn--secundario" data-acao="convidar" aria-label="Convidar de novo ' + escHtml(email) + '">Convidar de novo</button>';
        var status = statusBloco(
          '<div class="ms-alerta ms-alerta--sucesso ms-conv-enviado" role="status">' +
          '<svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
          '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Convite revogado.</p></div></div>');
        li.querySelector('.ms-conv-linha__email').focus();
      }, 700);
    });
    cancelar.focus();
  }

  function reenviar(li, btn){
    var email = li.getAttribute('data-email');
    var metaId = li.getAttribute('data-meta-id');
    var original = btn.textContent;
    btn.disabled = true; btn.classList.add('is-carregando');
    btn.innerHTML = '<span class="ms-auth__enviando"><span class="ms-girando" aria-hidden="true"></span>Reenviando…</span>';
    setTimeout(function(){
      btn.classList.remove('is-carregando');
      var status = statusBloco(
        '<div class="ms-alerta ms-alerta--sucesso ms-conv-enviado" role="status">' +
        '<svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
        '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Convite reenviado para ' + escHtml(email) + '.</p></div></div>');
      var meta = document.getElementById(metaId);
      var hora = new Date(2026, 11, 30, 20, 2 + 0);
      meta.textContent = 'enviado 30/12, 20:02 · vale até 06/01, 18:20 · pode reenviar a partir de 20:03';
      /* cooldown visual de 60 s (não conta por aria-live: só o texto do botão muda) */
      var fim = 60;
      btn.setAttribute('aria-describedby', metaId);
      btn.setAttribute('aria-label', 'Reenviar convite para ' + email + ' — em 0:45');
      btn.textContent = 'Reenviar em 0:45';
      btn.disabled = true;
      var restam = 45;
      clearInterval(timers[metaId]);
      timers[metaId] = setInterval(function(){
        restam -= 1;
        if(restam <= 0){
          clearInterval(timers[metaId]);
          btn.disabled = false;
          btn.textContent = 'Reenviar';
          btn.setAttribute('aria-label', 'Reenviar convite para ' + email);
          btn.removeAttribute('aria-describedby');
          statusBloco(
            '<div class="ms-alerta ms-alerta--sucesso ms-conv-enviado" role="status">' +
            '<svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
            '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Pode reenviar para ' + escHtml(email) + ' de novo.</p></div></div>');
          return;
        }
        var t = restam < 10 ? '0:0' + restam : '0:' + restam;
        btn.textContent = 'Reenviar em ' + t;
      }, 1000);
    }, 600);
  }

  if(lista){
    lista.addEventListener('click', function(e){
      var btn = e.target.closest('button'); if(!btn) return;
      var li = btn.closest('.ms-conv-linha'); if(!li) return;
      var acao = btn.getAttribute('data-acao');
      if(acao === 'revogar') revogarInline(li);
      else if(acao === 'reenviar') reenviar(li, btn);
      else if(acao === 'convidar'){
        fEmail.value = li.getAttribute('data-email') || '';
        fEmail.focus();
        fEmail.scrollIntoView({ block: 'center' });
      }
    });
  }
"""


def escrever_telas():
    out = os.path.join(RAIZ, "telas")
    os.makedirs(out, exist_ok=True)
    # IV-01 — amostra viva
    open(os.path.join(out, "convites.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Convites · Crônicas do Vale · Mestral", gm_convites("padrao"), CONVITES_JS))
    # IV-03 — prévia
    open(os.path.join(out, "convite.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Convite · Mestral", iv03("padrao")))
    # IV-04 — aceite
    open(os.path.join(out, "convite-aceitar.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Entrar em «Crônicas do Vale» · Mestral", iv04("padrao")))
    # IV-05(a) — com sessão
    open(os.path.join(out, "convite-sessao.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Convite · Mestral", iv05("a")))
    # IV-06 — não vale mais
    open(os.path.join(out, "convite-invalido.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Convite · Mestral", iv06("deslogado")))


def main():
    css = build_css()
    print("css:", css)
    montar_frames()
    print("quadros:", len(FRAMES), "· lógicos:", len({(f["tela"], f["estado"]) for f in FRAMES}))
    p, n = construir_catalogo()
    print("catálogo:", p, n, "quadros")
    escrever_telas()
    print("telas: convites.html · convite.html · convite-aceitar.html · convite-sessao.html · convite-invalido.html")


if __name__ == "__main__":
    main()
