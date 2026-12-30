#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
16 · Exclusão de conta — gerador do pacote (catálogo + telas 1:1 + CSS).

  python3 ux/16-auth-account-delete-ui/03-dossiers/gerar_catalogo.py

Lê (somente leitura): ux/14-auth-ui/css/auth-ui.css, ux/14-auth-ui/index.html
(estilo do catálogo e sprite SVG). Escreve SÓ dentro de ux/16-auth-account-delete-ui:
  css/account-delete-ui.css   = auth-ui.css + extensoes-ds.css
  index.html                  = catálogo offline (componentes C33–C41 + telas)
  telas/conta.html · conta-excluir.html · conta-excluida.html · dialogo-excluir.html

Se 03-dossiers/prints/medicoes.json existir, as tabelas da seção 5 do catálogo
são preenchidas com os números medidos (Playwright/Chromium, ver medir.mjs).
"""
import html
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)                      # ux/16-auth-account-delete-ui
UX = os.path.dirname(RAIZ)                        # ux
AUTH = os.path.join(UX, "14-auth-ui")
PRINTS = os.path.join(AQUI, "prints")

# ---------------------------------------------------------------------------
# 0 · CSS do pacote
# ---------------------------------------------------------------------------
def build_css():
    base = open(os.path.join(AUTH, "css", "auth-ui.css"), encoding="utf-8").read()
    ext = open(os.path.join(RAIZ, "css", "extensoes-ds.css"), encoding="utf-8").read()
    cab = (
        "/* =========================================================================\n"
        "   16 · Exclusão de conta — «Vela e tinta»\n"
        "   -------------------------------------------------------------------------\n"
        "   Fonte única de CSS deste pacote. Gerado por 03-dossiers/gerar_catalogo.py:\n"
        "     [1] ux/14-auth-ui/css/auth-ui.css  (110 tokens + C1/C2/C17/C18/C23/C24–C32)\n"
        "     [2] ux/16-auth-account-delete-ui/css/extensoes-ds.css\n"
        "         (1 token novo + C1 destrutivo/C3 seleção/C7 cartão/C15 diálogo + C33–C41)\n"
        "   Consumido por index.html (catálogo) e telas/*.html (amostras standalone).\n"
        "   Zero hex fora dos blocos de token; zero CDN; sem fontes externas.\n"
        "   ========================================================================= */\n\n"
    )
    out = cab + base + "\n\n/* =======================================================================\n"
    out += "   [2] EXTENSÕES DO DS + COMPONENTES DA EXCLUSÃO (C33–C41)\n"
    out += "   ======================================================================= */\n\n" + ext
    p = os.path.join(RAIZ, "css", "account-delete-ui.css")
    open(p, "w", encoding="utf-8", newline="\n").write(out)
    return p


# ---------------------------------------------------------------------------
# 1 · Sprite, tema e helpers de marcação
# ---------------------------------------------------------------------------
def ler_sprite_auth():
    src = open(os.path.join(AUTH, "index.html"), encoding="utf-8").read()
    m = re.search(r'(<svg xmlns="http://www\.w3\.org/2000/svg" width="0" height="0"[^>]*>.*?</svg>)', src, re.S)
    return m.group(1)


def ler_estilo_catalogo():
    src = open(os.path.join(AUTH, "index.html"), encoding="utf-8").read()
    m = re.search(r'<style>(.*?)</style>', src, re.S)
    css = m.group(1)
    # As regras `.cat-cartao p{color:var(--cat-texto-2)}` / `.cat-cartao p b{color:var(--cat-texto)}`
    # vazariam para dentro das molduras de componente (.cat-est) e pintariam o texto com as
    # cores do CATÁLOGO no tema claro. Restringe-as aos parágrafos diretos do cartão.
    for a, b in [
        (".cat-cartao h3{", ".cat-cartao > h3{"),
        (".cat-cartao h3 small{", ".cat-cartao > h3 small{"),
        (".cat-cartao p{", ".cat-cartao > p{"),
        (".cat-cartao p b{", ".cat-cartao > p b{"),
    ]:
        css = css.replace(a, b)
    return css


SPRITE = ler_sprite_auth()

ICONES = ("i-dado", "i-alerta", "i-info", "i-check", "i-x", "i-sol", "i-lua",
          "i-seta-esquerda", "i-circulo")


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
    """Cabeçalho C24 (marca + BotaoTema) — mesmo dos 2 viewports."""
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


def moldura(conteudo, tela):
    return f'<div class="ms-auth ms-conta" data-tela="{tela}">{topo(tela)}<main class="ms-auth__principal">{conteudo}</main></div>'


def campo_senha(valor="", erro=None, desab=False):
    cls = "ms-campo ms-campo-senha" + (" ms-campo--erro" if erro else "")
    desc = "ajuda-senha erro-senha" if erro else "ajuda-senha"
    inv = ' aria-invalid="true"' if erro else ""
    dis = " disabled" if desab else ""
    erro_html = ""
    if erro:
        erro_html = (f'<p class="ms-campo__erro" id="erro-senha">{ico("i-alerta")}'
                     f'<span>{esc(erro)}</span></p>')
    return (
        f'<div class="{cls}">'
        '<label class="ms-campo__rotulo" for="f-senha">Senha atual</label>'
        '<div class="ms-campo__controle">'
        f'<input class="ms-campo__entrada" id="f-senha" name="senha" type="password" '
        f'autocomplete="current-password" maxlength="200" value="{esc(valor)}" '
        f'aria-describedby="{desc}"{inv}{dis}>'
        f'<button type="button" class="ms-campo-senha__alternar" aria-pressed="false" '
        f'aria-label="Mostrar senha" aria-controls="f-senha"{dis}>Mostrar</button>'
        '</div>'
        '<p class="ms-campo__dica" id="ajuda-senha">Sua senha atual.</p>'
        f'{erro_html}'
        '</div>'
    )


def campo_email(valor="", erro=None, desab=False):
    cls = "ms-campo" + (" ms-campo--erro" if erro else "")
    desc = "ajuda-email erro-email" if erro else "ajuda-email"
    inv = ' aria-invalid="true"' if erro else ""
    dis = " disabled" if desab else ""
    erro_html = ""
    if erro:
        erro_html = (f'<p class="ms-campo__erro" id="erro-email">{ico("i-alerta")}'
                     f'<span>{esc(erro)}</span></p>')
    return (
        f'<div class="{cls}">'
        '<label class="ms-campo__rotulo" for="f-email">E-mail da conta</label>'
        '<div class="ms-campo__controle">'
        f'<input class="ms-campo__entrada" id="f-email" name="email" type="email" inputmode="email" '
        f'autocomplete="off" autocapitalize="none" spellcheck="false" autocorrect="off" maxlength="254" '
        f'value="{esc(valor)}" aria-describedby="{desc}"{inv}{dis}>'
        '</div>'
        '<p class="ms-campo__dica" id="ajuda-email">Digite o e-mail da sua conta: <b>leo@exemplo.com</b>.</p>'
        f'{erro_html}'
        '</div>'
    )


def campo_excluir(valor="", erro=None, desab=False):
    cls = "ms-campo" + (" ms-campo--erro" if erro else "")
    desc = "ajuda-excluir erro-excluir" if erro else "ajuda-excluir"
    inv = ' aria-invalid="true"' if erro else ""
    dis = " disabled" if desab else ""
    erro_html = ""
    if erro:
        erro_html = (f'<p class="ms-campo__erro" id="erro-excluir">{ico("i-alerta")}'
                     f'<span>{esc(erro)}</span></p>')
    return (
        f'<div class="{cls}">'
        '<label class="ms-campo__rotulo" for="f-excluir">Digite EXCLUIR</label>'
        '<div class="ms-campo__controle">'
        f'<input class="ms-campo__entrada" id="f-excluir" name="confirm" type="text" autocomplete="off" '
        f'autocapitalize="characters" spellcheck="false" autocorrect="off" maxlength="20" '
        f'value="{esc(valor)}" aria-describedby="{desc}"{inv}{dis}>'
        '</div>'
        '<p class="ms-campo__dica" id="ajuda-excluir">A palavra EXCLUIR, para você não excluir por engano.</p>'
        f'{erro_html}'
        '</div>'
    )


def alerta(titulo, texto, variante="", acao=None, role="alert", tabindex=True, compacto=False):
    cls = "ms-alerta ms-alerta--auth" + (f" ms-alerta--{variante}" if variante else "")
    if compacto:
        cls += " ms-alerta--compacto ms-alerta--status"
    ic = "i-info" if variante in ("aviso", "info") else "i-alerta"
    ti = f'<p class="ms-alerta__titulo">{esc(titulo)}</p>' if titulo else ""
    tc = "ms-alerta__texto ms-alerta__texto--unico" if not titulo else "ms-alerta__texto"
    ac = ""
    if acao:
        ac = (f'<div class="ms-alerta__acao"><button type="button" class="ms-btn ms-btn--secundario">'
              f'{esc(acao)}</button></div>')
    tb = ' tabindex="-1"' if tabindex else ""
    return (
        f'<div class="{cls}" role="{role}"{tb}>{ico(ic, "ms-icone ms-alerta__icone")}'
        f'<div class="ms-alerta__corpo">{ti}<p class="{tc}">{texto}</p>{ac}</div></div>'
    )


# ---------------------------------------------------------------------------
# 2 · SC-01 · /conta — Sua conta
# ---------------------------------------------------------------------------
def bloco_perigo():
    return (
        '<section class="ms-perigo" aria-labelledby="t-perigo">'
        f'<h2 class="ms-perigo__titulo" id="t-perigo">{ico("i-alerta")} Excluir minha conta</h2>'
        '<p class="ms-perigo__texto">Apaga sua conta, seus personagens e o que você escreveu nas mesas. '
        '<b>Não tem volta.</b></p>'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo" href="/conta/excluir">Excluir minha conta</a>'
        '<p class="ms-perigo__nota">Antes de confirmar, mostramos exatamente o que é apagado e o que fica.</p>'
        '</section>'
    )


RODAPE_PRIV = (
    '<p class="ms-conta__rodape"><span>Privacidade:</span>'
    '<a class="ms-btn-link ms-btn-link--sm" href="/privacidade">Política de Privacidade</a>'
    '<a class="ms-btn-link ms-btn-link--sm" href="/termos">Termos de Serviço</a></p>'
)


def sc01(estado="padrao"):
    apoio = {
        "padrao": "Você entra com e-mail e senha.",
        "so-google": "Você entra com o Google.",
        "ambos": "Você entra com e-mail e senha e com o Google.",
    }
    cab = (marca_cartao() +
           '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">Sua conta</p>'
           '<h1 class="ms-auth__titulo" tabindex="-1">Sua conta</h1></div>')
    if estado == "carregando":
        corpo = (
            '<div class="ms-auth__esqueleto" aria-busy="true" aria-label="Carregando sua conta">'
            '<div class="ms-conta-id"><span class="ms-esqueleto" style="width:48px;height:48px;border-radius:50%"></span>'
            '<div style="flex:1 1 auto;display:flex;flex-direction:column;gap:6px">'
            '<span class="ms-esqueleto ms-esqueleto--titulo"></span>'
            '<span class="ms-esqueleto ms-esqueleto--curto"></span></div></div>'
            '<span class="ms-esqueleto ms-esqueleto--texto"></span>'
            '<span class="ms-esqueleto ms-esqueleto--botao"></span>'
            '</div>'
            '<p class="ms-sr" role="status">Carregando sua conta…</p>'
        )
        return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-01")
    if estado == "erro":
        corpo = alerta("Não consegui abrir sua conta", "Tente de novo em instantes.", "", "Tentar de novo")
        return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-01")
    if estado == "offline":
        corpo = alerta("", "Abrir sua conta precisa de conexão.", "aviso", "Tentar de novo")
        return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-01")
    corpo = (
        '<div class="ms-conta-id">'
        '<span class="ms-conta-id__avatar" aria-hidden="true">L</span>'
        '<div><p class="ms-conta-id__nome">Léo</p>'
        '<p class="ms-conta-id__email">leo@exemplo.com</p></div></div>'
        f'<p class="ms-auth__apoio">{apoio.get(estado, apoio["padrao"])}</p>'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/trocar-senha">Trocar senha</a>'
        f'<a class="ms-btn-link ms-conta__voltar" href="/campanhas">{ico("i-seta-esquerda")} Minhas campanhas</a>'
        + bloco_perigo() + RODAPE_PRIV
    )
    return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-01")


# ---------------------------------------------------------------------------
# 3 · SC-02 · /conta/excluir — Excluir minha conta
# ---------------------------------------------------------------------------
ITENS_APAGADO = [
    ("Sua conta:", " seu nome, seu e-mail, sua senha e o acesso pelo Google."),
    ("Todos os aparelhos:", " você sai de onde estiver conectado."),
    ("Seus personagens e fichas,", " com os retratos."),
    ("Sua biblioteca de NPCs", " e os convites que você criou."),
    ("Suas mensagens, sussurros e rolagens", " nas mesas em que você é jogador."),
    ("", "Os sussurros com você são apagados dos dois lados — eles já expiravam em 30 dias."),
]
ITENS_NAO_APAGADO = [
    ("", "Os dados das outras pessoas nas mesas que continuam: as fichas delas, as mensagens, as notas e as sessões."),
    ("", "As cópias de segurança do servidor: elas expiram sozinhas em até 90 dias e não servem para trazer sua conta de volta."),
    ("", "Não guardamos seu nome nem seu e-mail depois de excluir. Sobram só registros técnicos de funcionamento e segurança, sem os seus dados."),
]


def lista(itens):
    lis = []
    for neg, resto in itens:
        lis.append(f'<li class="ms-conseq__item"><b>{neg}</b>{resto}</li>' if neg
                   else f'<li class="ms-conseq__item">{resto}</li>')
    return '<ul class="ms-conseq">' + "".join(lis) + '</ul>'


def mesa_gm(nome, outros, candidatos, escolhido=None, erro=None, desab=False, sid="m1"):
    txt = (f'Em «{esc(nome)}» você é <b>mestre</b> e há {outros} outras pessoas. A mesa continua — fichas, notas, '
           'sessões, handouts e o feed ficam como estão — e o seu nome nesses lugares vira <b>«Conta excluída»</b>. '
           'Escolha quem passa a ser o mestre:')
    opts = '<option value="">— Escolha —</option>'
    for i, c in enumerate(candidatos):
        opts += f'<option value="{i}"{" selected" if escolhido == c else ""}>{esc(c)}</option>'
    cls = "ms-mesa__campo" + (" ms-campo--erro" if erro else "")
    desc = f' aria-describedby="erro-sel-{sid}"' if erro else ""
    inv = ' aria-invalid="true"' if erro else ""
    dis = " disabled" if desab else ""
    e = (f'<p class="ms-campo__erro" id="erro-sel-{sid}">{ico("i-alerta")}<span>{esc(erro)}</span></p>'
         if erro else "")
    return (
        f'<div class="ms-mesa"><p class="ms-mesa__texto">{txt}</p>'
        f'<div class="{cls}">'
        f'<label class="ms-campo__rotulo" for="sel-{sid}">Quem passa a ser mestre em «{esc(nome)}»</label>'
        f'<select class="ms-selecao" id="sel-{sid}" aria-required="true"{desc}{inv}{dis}>{opts}</select>{e}</div></div>'
    )


def mesa_jogador(nome, personagem=None):
    if personagem:
        txt = (f'Em «{esc(nome)}» você é <b>jogador</b>. Você sai da mesa; seu personagem <b>{esc(personagem)}</b> '
               'sai das fichas; suas mensagens e rolagens saem do feed. A mesa continua com o mestre e os outros jogadores.')
    else:
        txt = (f'Em «{esc(nome)}» você é <b>jogador</b>. Você sai da mesa e suas mensagens e rolagens saem do feed. '
               'A mesa continua com o mestre e os outros jogadores.')
    return f'<div class="ms-mesa"><p class="ms-mesa__texto">{txt}</p></div>'


def mesa_gm_unico(nome):
    txt = (f'Em «{esc(nome)}» você é o <b>único membro</b>. A mesa inteira é apagada: fichas, notas, sessões, '
           'combate, convites e o feed.')
    return f'<div class="ms-mesa"><p class="ms-mesa__texto">{txt}</p></div>'


def bloco_exportar(mesas_gm):
    botoes = ""
    for nome in mesas_gm:
        botoes += (
            f'<p class="ms-conta-sec__texto">Em «{esc(nome)}», você pode baixar a mesa inteira em JSON, como em Ajustes.</p>'
            f'<button type="button" class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario ms-btn--quebra">Exportar «{esc(nome)}» (JSON)</button>'
        )
    aviso = ('<p class="ms-nota">Não vão: sussurros, convites, senhas e códigos.</p>' if mesas_gm else "")
    return botoes + aviso


def bloco_confirmar(estado):
    """Devolve o HTML da seção «Confirmar a exclusão» para cada estado."""
    cfg = {
        "padrao": dict(tipo="senha", falta="Falta: digitar a senha atual · digitar EXCLUIR · escolher quem passa a ser mestre em «Crônicas do Vale».", botao="disabled"),
        "pronto": dict(tipo="senha", senha="mesa longa 24", excluir="EXCLUIR", escolhido="Ana", falta="", botao="on"),
        "senha-errada": dict(tipo="senha", senha="errada", senha_erro="Senha atual incorreta.", excluir="EXCLUIR", escolhido="Ana", falta="", botao="on"),
        "so-google": dict(tipo="email", falta="Falta: digitar o e-mail da conta · digitar EXCLUIR · escolher quem passa a ser mestre em «Crônicas do Vale».", botao="disabled"),
        "409": dict(tipo="senha", excluir="EXCLUIR",
                    alerta=("A mesa mudou", "A mesa mudou desde que você abriu esta página. Nada foi apagado. Confira de novo o que vai acontecer.", "Conferir de novo"),
                    falta="Falta: digitar a senha atual · escolher quem passa a ser mestre em «Crônicas do Vale».", botao="disabled"),
        "429": dict(tipo="senha", senha="mesa longa 24", excluir="EXCLUIR", escolhido="Ana", falta="", botao="disabled",
                    alerta=("", "Muitas tentativas. Aguarde 12 s e tente de novo.", None)),
        "5xx": dict(tipo="senha", excluir="EXCLUIR", escolhido="Ana", falta="Falta: digitar a senha atual.", botao="disabled",
                    alerta=("Não foi possível excluir", "Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.", None)),
        "offline": dict(tipo="senha", excluir="EXCLUIR", escolhido="Ana", falta="Falta: digitar a senha atual.", botao="disabled",
                        alerta=("", "Excluir sua conta precisa de conexão. Nada foi apagado.", None)),
        "enviando": dict(tipo="senha", senha="mesa longa 24", excluir="EXCLUIR", escolhido="Ana", falta="", botao="loading", desab=True),
    }[estado]

    al = ""
    if cfg.get("alerta"):
        t, tx, ac = cfg["alerta"]
        al = alerta(t, tx, "", ac)

    desab = cfg.get("desab", False)
    if cfg["tipo"] == "senha":
        campo1 = campo_senha(cfg.get("senha", ""), cfg.get("senha_erro"), desab)
    else:
        campo1 = campo_email("", cfg.get("email_erro"), desab)
    campo2 = campo_excluir(cfg.get("excluir", ""), None, desab)

    if cfg["botao"] == "loading":
        btn = ('<button type="submit" class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo ms-btn--quebra is-carregando" '
               'aria-busy="true" disabled><span class="ms-girando" aria-hidden="true"></span>Excluindo…'
               '<span class="ms-sr"> Excluir minha conta</span></button>')
    else:
        d = " disabled" if cfg["botao"] == "disabled" else ""
        btn = f'<button type="submit" class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo ms-btn--quebra"{d}>Excluir minha conta</button>'
    cancelar = ('<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario ms-btn--quebra" href="/conta"'
                + (' aria-disabled="true" tabindex="-1"' if desab else '') + '>Cancelar</a>')
    falta = f'<p class="ms-falta" role="status" aria-live="polite">{esc(cfg["falta"])}</p>'
    busy = ' aria-busy="true"' if cfg["botao"] == "loading" else ""

    return (
        '<section class="ms-confirmar" aria-labelledby="h-confirmar" data-ancora-alvo="confirmar">'
        '<h2 class="ms-conta-sec__titulo" id="h-confirmar">Confirmar a exclusão</h2>'
        f'{al}'
        '<p class="ms-confirmar__introducao"><b>Não tem volta.</b> Para liberar o botão, confirme que é você e digite <b>EXCLUIR</b>.</p>'
        f'<form class="ms-auth__form" novalidate{busy}>'
        f'{campo1}{campo2}{falta}'
        f'<div class="ms-confirmar__acoes">{cancelar}{btn}</div>'
        '</form></section>'
    )


def sc02(estado="padrao"):
    kicker = "Sua conta · Léo"
    intro = ('Apaga a sua conta e o que é seu. <b>Não tem volta.</b> Veja com calma o que acontece antes de confirmar.')
    cab = (marca_cartao() +
           '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">' + kicker + '</p>'
           '<h1 class="ms-auth__titulo" tabindex="-1">Excluir minha conta</h1>'
           f'<p class="ms-auth__apoio">{intro}</p></div>'
           f'<a class="ms-btn-link ms-conta__voltar" href="/conta">{ico("i-seta-esquerda")} Sua conta</a>')

    if estado == "carregando":
        corpo = (
            '<div class="ms-auth__esqueleto" aria-busy="true" aria-label="Conferindo o que será apagado">'
            '<p class="ms-auth__apoio" role="status">Conferindo o que será apagado…</p>'
            '<span class="ms-esqueleto ms-esqueleto--titulo"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto-2"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto"></span>'
            '<span class="ms-esqueleto ms-esqueleto--botao"></span>'
            '</div>'
        )
        return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-02")
    if estado == "erro-carga":
        corpo = alerta("Não consegui conferir o que será apagado", "Nada foi apagado. Tente de novo em instantes.", "", "Tentar de novo")
        return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-02")
    if estado == "offline-carga":
        corpo = alerta("", "Conferir o que será apagado precisa de conexão. Nada foi apagado.", "aviso", "Tentar de novo")
        return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-02")

    # --- perfil de dados por estado ---
    longa = ("Crônicas do Vale — A Lenda do Rei Sem Nome e da Coroa de Cinzas que Caiu Sobre o Reino de Eldoria no Inverno "
             "Passado, Edição Estendida com Todos os Anexos e Mapas")
    longa_membro = ("Ana Beatriz de Albuquerque e Vasconcelos Montenegro da Silva e Souza Cavalcanti Figueiredo dos Santos")
    longa_char = ("Thorin Escudo-de-Carvalho Filho de Dáin Pé-de-Ferro, o Último dos Guerreiros da Casa de Durin")
    perfil = "default"
    if estado in ("so-jogador",):
        perfil = "jogador"
    elif estado in ("mestre-unico",):
        perfil = "mestre-unico"
    elif estado in ("sem-mesas",):
        perfil = "sem-mesas"
    elif estado == "dados-longos":
        perfil = "longos"

    if perfil == "sem-mesas":
        mesas_html = '<p class="ms-conta-sec__texto">Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.</p>'
        export_html = ""
    elif perfil == "jogador":
        mesas_html = mesa_jogador("Mesa do Rafa", "Thorin") + mesa_jogador("One-shot do Bia")
        export_html = ('<p class="ms-conta-sec__texto">Suas mensagens e a sua ficha não têm download. Se quiser guardar algo, '
                       'copie da Mesa ou da Ficha antes de excluir.</p>')
    elif perfil == "mestre-unico":
        mesas_html = mesa_gm_unico("One-shot")
        export_html = bloco_exportar(["One-shot"])
    elif perfil == "longos":
        mesas_html = (mesa_gm(longa, 1, [longa_membro]) +
                      mesa_jogador("Mesa do Rafa com um nome bem comprido de campanha que não termina nunca mais", longa_char))
        export_html = bloco_exportar([longa])
    else:
        escolhido = None
        erro_sel = None
        if estado in ("pronto", "senha-errada", "enviando"):
            escolhido = "Ana"
        mesas_html = (mesa_gm("Crônicas do Vale", 3, ["Ana", "Bruno", "Carla"], escolhido, erro_sel) +
                      mesa_jogador("Mesa do Rafa", "Thorin") +
                      mesa_gm_unico("One-shot"))
        export_html = bloco_exportar(["Crônicas do Vale", "One-shot"])

    faixa_unica = ""
    if estado == "ultima-conta":
        faixa_unica = alerta("", "Você é a única conta do Mestral. Depois de excluir, o app volta ao primeiro acesso — "
                             "você pode criar outra conta quando quiser.", "info", None, role="status", tabindex=False)

    sec_apagado = (
        '<section class="ms-conta-sec" aria-labelledby="h-apagado">'
        '<h2 class="ms-conta-sec__titulo" id="h-apagado">O que é apagado</h2>'
        + lista(ITENS_APAGADO) + '</section>'
    )
    sec_mesas = (
        '<section class="ms-conta-sec" aria-labelledby="h-mesas">'
        '<h2 class="ms-conta-sec__titulo" id="h-mesas">Suas mesas</h2>'
        + faixa_unica + mesas_html + '</section>'
    )
    sec_nao = (
        '<section class="ms-conta-sec" aria-labelledby="h-nao-apagado">'
        '<h2 class="ms-conta-sec__titulo" id="h-nao-apagado">O que não é apagado</h2>'
        + lista(ITENS_NAO_APAGADO) +
        '<p class="ms-conta-sec__texto">Detalhes na '
        '<a class="ms-btn-link ms-btn-link--sm" href="/privacidade">Política de Privacidade</a>.</p>'
        '</section>'
    )
    nota_export = ('<p class="ms-nota">Baixar a cópia não exclui nada — a exclusão é só no botão lá embaixo.</p>'
                   if export_html else "")
    sec_export = (
        '<section class="ms-conta-sec" aria-labelledby="h-export">'
        '<h2 class="ms-conta-sec__titulo" id="h-export">Quer guardar uma cópia antes?</h2>'
        + export_html + nota_export + '</section>'
    )
    estado_conf = "padrao"
    if estado in ("pronto", "senha-errada", "so-google", "409", "429", "5xx", "offline", "enviando"):
        estado_conf = estado
    conf = bloco_confirmar(estado_conf)

    corpo = sec_apagado + sec_mesas + sec_nao + sec_export + conf
    return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "SC-02")


# ---------------------------------------------------------------------------
# 4 · SC-03 · /conta/excluida — Conta excluída
# ---------------------------------------------------------------------------
def sc03_conteudo(estado="email"):
    cab = (marca_cartao() +
           '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">Mestral</p>'
           '<h1 class="ms-auth__titulo" tabindex="-1">Sua conta foi excluída</h1></div>')
    eco = ""
    if estado in ("email", "onlyuser-email"):
        eco = alerta("", "Se você ainda usa o e-mail leo@exemplo.com, mandamos uma confirmação para lá.",
                     "info", None, role="status", tabindex=False, compacto=True)
    unica = ""
    if estado in ("onlyuser", "onlyuser-email"):
        unica = alerta("", "Como esta era a única conta do Mestral, daqui em diante o app vai pedir o primeiro acesso.",
                       "info", None, role="status", tabindex=False, compacto=True)
    corpo = (
        '<div class="ms-fim">'
        '<div class="ms-fim__topo">'
        f'<span class="ms-fim__selo" aria-hidden="true">{ico("i-check", "ms-icone")}</span>'
        '<p class="ms-auth__apoio">Apagamos sua conta e o que era seu. Você saiu de todas as mesas e de todos os aparelhos.</p>'
        '</div>'
        f'{eco}{unica}'
        '<p class="ms-auth__apoio">Não guardamos cópia para recuperar depois. Se quiser voltar, crie uma conta nova — '
        'ela começa vazia.</p>'
        '<div class="ms-fim__acoes">'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--primario" href="/entrar">Entrar</a>'
        '<a class="ms-btn-link" href="/criar-conta">Quero criar outra conta</a>'
        '</div></div>'
        '<p class="ms-conta__rodape"><a class="ms-btn-link ms-btn-link--sm" href="/licenca">Licença e créditos</a></p>'
    )
    return cab + corpo


def sc03(estado="email"):
    return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{sc03_conteudo(estado)}</div>', "SC-03")


# ---------------------------------------------------------------------------
# 5 · Deltas (E1 §4.2) — /campanhas e Ajuda → Conta
# ---------------------------------------------------------------------------
def delta_campanhas():
    cab = (marca_cartao() +
           '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">Mestral</p>'
           '<h1 class="ms-auth__titulo" tabindex="-1">Minhas campanhas</h1></div>')
    corpo = (
        '<section class="ms-cartao ms-cartao-conta" aria-label="Sua conta">'
        '<div class="ms-conta-id"><span class="ms-conta-id__avatar" aria-hidden="true">L</span>'
        '<div><p class="ms-conta-id__nome">Léo</p><p class="ms-conta-id__email">leo@exemplo.com</p></div></div>'
        '<div class="ms-cartao-conta__acoes">'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/conta" aria-label="Sua conta">Sua conta</a>'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/sair">Sair</a>'
        '</div>'
        '<p class="ms-nota">Sair é o único lugar de sair da conta.</p>'
        '</section>'
        '<p class="ms-nota">Delta do E1 §4.2: o cartão da conta ganha [Sua conta] (secundário, 48 px) '
        '<b>antes</b> de [Sair]. Nenhum controle de exclusão aqui.</p>'
    )
    return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "DELTA-CAMPANHAS")


def delta_ajuda():
    cab = (marca_cartao() +
           '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">Crônicas do Vale · Ajuda</p>'
           '<h1 class="ms-auth__titulo" tabindex="-1">Ajuda</h1></div>')
    corpo = (
        '<section class="ms-cartao ms-mesa" aria-labelledby="h-conta">'
        '<h2 class="ms-conta-sec__titulo" id="h-conta">Conta</h2>'
        '<p class="ms-mesa__texto"><b>Léo</b><br>leo@exemplo.com</p>'
        '<div class="ms-cartao-conta__acoes">'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/conta" aria-label="Sua conta">Sua conta</a>'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/trocar-senha">Trocar senha</a>'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/sair">Sair da conta</a>'
        '</div></section>'
        '<p class="ms-nota">Delta do E1 §4.2: o bloco «Conta» da Ajuda ganha [Sua conta] → /conta. '
        'A Ajuda continua sem botão de excluir.</p>'
    )
    return moldura(f'<div class="ms-auth__cartao ms-conta__cartao">{cab}{corpo}</div>', "DELTA-AJUDA")


# ---------------------------------------------------------------------------
# 6 · C39 · Diálogo destrutivo da conta (C15 estendido)
# ---------------------------------------------------------------------------
def dlg_caixa(estado="padrao"):
    """Caixa do diálogo (sem <dialog>) — usada nas molduras congeladas do catálogo."""
    if estado == "padrao":
        al, senha, erro, exc, falta, btn, desab = "", "", None, "", \
            "Falta: digitar a senha atual · digitar EXCLUIR.", "disabled", False
    elif estado == "senha-errada":
        al = alerta("", "Senha atual incorreta. Nada foi apagado.", "", None)
        senha, erro, exc, falta, btn, desab = "errada", "Senha atual incorreta.", "EXCLUIR", "", "on", False
    elif estado == "enviando":
        al, senha, erro, exc, falta, btn, desab = "", "mesa longa 24", None, "EXCLUIR", "", "loading", True
    else:  # 5xx
        al = alerta("Não foi possível excluir", "Nada foi apagado. Tente de novo em instantes.", "", None)
        senha, erro, exc, falta, btn, desab = "", None, "EXCLUIR", "Falta: digitar a senha atual.", "disabled", False

    if btn == "loading":
        b = ('<button type="submit" class="ms-btn ms-btn--48 ms-btn--destrutivo is-carregando" aria-busy="true" disabled>'
             '<span class="ms-girando" aria-hidden="true"></span>Excluindo…<span class="ms-sr"> Excluir minha conta</span></button>')
    else:
        d = " disabled" if btn == "disabled" else ""
        b = f'<button type="submit" class="ms-btn ms-btn--48 ms-btn--destrutivo"{d}>Excluir minha conta</button>'
    cancel = ('<button type="button" class="ms-btn ms-btn--48 ms-btn--secundario"'
              + (" disabled" if desab else "") + '>Cancelar</button>')
    busy = ' aria-busy="true"' if btn == "loading" else ""
    return (
        '<div class="ms-dialogo__caixa">'
        '<div class="ms-dialogo__cabeca">'
        '<h2 class="ms-dialogo__titulo" id="dlg-titulo">Excluir minha conta?</h2>'
        '<button type="button" class="ms-btn ms-btn--terciario ms-btn--icone" aria-label="Fechar" data-fechar>'
        f'{ico("i-x")}</button></div>'
        '<p class="ms-dialogo__consequencia"><b>Apaga na hora, sem volta:</b> sua conta, seus personagens e fichas, '
        'sua biblioteca de NPCs, seus convites e suas mensagens, sussurros e rolagens nas mesas em que você é jogador. '
        'Você sai de todos os aparelhos e de todas as mesas.</p>'
        f'{al}'
        f'<form class="ms-dialogo__form" novalidate{busy}>'
        f'{campo_senha(senha, erro, desab)}{campo_excluir(exc, None, desab)}'
        f'<p class="ms-falta" role="status" aria-live="polite">{esc(falta)}</p>'
        f'<div class="ms-dialogo__acoes">{cancel}{b}</div>'
        '</form></div>'
    )


# ---------------------------------------------------------------------------
# 7 · Catálogo (index.html)
# ---------------------------------------------------------------------------
FRAMES = []  # (id, tela, estado, rotulo_curto, html, ancora)


def add_frame(tela, estado, rotulo, html, ancora=None, vps=(360, 1280)):
    for vp in vps:
        fid = f"fr-{tela.lower().replace('delta-', 'd-')}-{estado}-{vp}".replace("_", "-")
        if ancora:
            fid += "-conf"
        FRAMES.append(dict(id=fid, tela=tela, estado=estado, vp=vp,
                           rot=f"{tela} · {rotulo} · {'360×800' if vp == 360 else '1280×720'}",
                           html=html, ancora=ancora))


def montar_frames():
    FRAMES.clear()
    # SC-01
    for est, rot in [("padrao", "padrão (e-mail e senha)"), ("so-google", "padrão (só-Google)"),
                     ("ambos", "padrão (senha e Google)"), ("carregando", "carregando"),
                     ("erro", "erro de carga"), ("offline", "offline")]:
        add_frame("SC-01", est, rot, sc01(est))
    # SC-02 — estados de topo (dobra) e estados ancorados na confirmação
    add_frame("SC-02", "carregando", "carregando", sc02("carregando"))
    add_frame("SC-02", "padrao", "padrão — topo (dobra)", sc02("padrao"))
    add_frame("SC-02", "padrao", "padrão — «Falta: …» + botão desabilitado", sc02("padrao"), ancora="confirmar")
    add_frame("SC-02", "pronto", "pronto (botão liberado)", sc02("pronto"), ancora="confirmar")
    add_frame("SC-02", "senha-errada", "senha atual incorreta (inline)", sc02("senha-errada"), ancora="confirmar")
    add_frame("SC-02", "so-google", "conta só-Google (e-mail + EXCLUIR)", sc02("so-google"), ancora="confirmar")
    add_frame("SC-02", "409", "409 · a mesa mudou", sc02("409"), ancora="confirmar")
    add_frame("SC-02", "429", "429 · muitas tentativas", sc02("429"), ancora="confirmar")
    add_frame("SC-02", "5xx", "5xx · não foi possível excluir", sc02("5xx"), ancora="confirmar")
    add_frame("SC-02", "offline", "offline no envio", sc02("offline"), ancora="confirmar")
    add_frame("SC-02", "enviando", "enviando («Excluindo…»)", sc02("enviando"), ancora="confirmar")
    add_frame("SC-02", "so-jogador", "só jogador", sc02("so-jogador"))
    add_frame("SC-02", "mestre-unico", "mestre único", sc02("mestre-unico"))
    add_frame("SC-02", "sem-mesas", "sem mesas", sc02("sem-mesas"))
    add_frame("SC-02", "ultima-conta", "última conta (faixa)", sc02("ultima-conta"))
    add_frame("SC-02", "erro-carga", "erro de carga", sc02("erro-carga"))
    add_frame("SC-02", "offline-carga", "offline na carga", sc02("offline-carga"))
    add_frame("SC-02", "dados-longos", "textos longos (overflow)", sc02("dados-longos"))
    # SC-03
    for est, rot in [("email", "com e-mail ecoado"), ("sem-email", "sem e-mail (após F5)"),
                     ("onlyuser-email", "com e-mail + última conta")]:
        add_frame("SC-03", est, rot, sc03(est))
    # Deltas
    add_frame("DELTA-CAMPANHAS", "padrao", "delta · cartão da conta", delta_campanhas())
    add_frame("DELTA-AJUDA", "padrao", "delta · Ajuda → Conta", delta_ajuda())


def frame_html(f):
    w, h = (360, 800) if f["vp"] == 360 else (1280, 720)
    anc = f' data-ancora="{f["ancora"]}"' if f["ancora"] else ""
    return (
        f'<figure class="fr fr--{f["vp"]}" id="{f["id"]}" data-tela="{f["tela"]}" data-estado="{f["estado"]}" '
        f'data-vp="{f["vp"]}" data-tema="escuro"{anc}>'
        f'<figcaption class="fr__cap"><span class="fr__rot">{f["rot"]}</span>'
        f'<button type="button" class="fr__tema" aria-label="Quadro {f["id"]} — alternar para claro">Tema: claro</button>'
        f'</figcaption>'
        f'<div class="fr__palco"><div class="fr__moldura" style="width:{w}px;height:{h}px">'
        f'<div class="fr__tela" data-tema="escuro" data-vp="{f["vp"]}">{f["html"]}</div>'
        f'</div></div></figure>'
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


def bloco_medidas():
    p = os.path.join(PRINTS, "medicoes.json")
    if not os.path.exists(p):
        return ('<p class="cat-p"><b>Pendente:</b> rode <code>medir.mjs</code> e regenere o catálogo '
                '(<code>gerar_catalogo.py</code>) para preencher as tabelas com os números medidos.</p>')
    d = json.load(open(p, encoding="utf-8"))
    escuro, claro = d["tema"]["escuro"], d["tema"]["claro"]
    linhas = []
    linhas.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Varredura do DOM — todos os quadros × 2 temas (Chromium headless, 1:1)</caption>'
        '<thead><tr><th>Medida</th><th>Escuro</th><th>Claro</th><th>Limite</th></tr></thead><tbody>'
        f'<tr><td>Nós de texto medidos (visíveis; fora de desabilitado/esqueleto/sr-only)</td><td class="num">{escuro["nos_texto"]}</td><td class="num">{claro["nos_texto"]}</td><td class="mut">—</td></tr>'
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
    # molduras de componente (§2)
    es = d.get("espec")
    if es:
        linhas.append(
            '<div class="cat-tab-rol"><table class="cat-tab">'
            '<caption>Molduras de componente (§2 — C33…C41, cada uma no seu tema)</caption>'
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
    # pares de token
    def badge(p):
        if p.get("isento"):
            return '<span class="cat-ok isento">isento</span>'
        return '<span class="cat-ok ok">AA ✓</span>' if p["ok"] else '<span class="cat-ok cat-falha">falha</span>'
    rows = "".join(
        f'<tr><td>{p["nome"]}</td><td class="mut"><code>{p["tokens"]}</code></td>'
        f'<td class="num">{p["escuro"]}</td><td>{badge(p)}</td>'
        f'<td class="num">{p["claro"]}</td><td>{badge(p)}</td></tr>'
        for p in d["pares"]["linhas"])
    linhas.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Pares de token da exclusão — texto (limite 4,5:1) e UI (limite 3:1)</caption>'
        '<thead><tr><th>Par</th><th>Tokens</th><th>Escuro</th><th></th><th>Claro</th><th></th></tr></thead>'
        f'<tbody>{rows}</tbody></table></div>'
    )
    # dobra
    rows = "".join(
        f'<tr><td><b>{r["tela"]}</b></td><td class="num">{r["h1"]}</td><td class="num">{r["acao"]}</td><td class="mut">{r["obs"]}</td></tr>'
        for r in d["dobra"])
    linhas.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Dobra em 360×800 — topo do h1, do bloco de estado e da 1ª ação (px a partir do topo da tela)</caption>'
        '<thead><tr><th>Tela</th><th>h1</th><th>1ª ação / bloco</th><th>Observação</th></tr></thead>'
        f'<tbody>{rows}</tbody></table></div>'
    )
    # rolagem por quadro
    def st(rola):
        return '<span class="cat-ok isento">rola</span>' if rola else '<span class="cat-ok">cabe</span>'
    rows = "".join(
        f'<tr><td class="mut">{esc(r["id"])}</td><td class="num">{r["altura"]}</td><td class="num">{r["quadro"]}</td>'
        f'<td>{st(r["rola"])}</td></tr>'
        for r in d["rolagem"][:60])
    linhas.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Altura real de cada quadro em 360×800 (1:1) — rolagem interna</caption>'
        '<thead><tr><th>Quadro</th><th>altura (px)</th><th>quadro (px)</th><th>status</th></tr></thead>'
        f'<tbody>{rows}</tbody></table></div>'
    )
    linhas.append(
        f'<p class="cat-p"><b>Menor par de texto:</b> {d["pares"]["min_texto_desc"]}. '
        f'<b>Foco:</b> {d["foco"]["resumo"]}</p>'
    )
    return "".join(linhas)


def construir_catalogo():
    frames = "".join(frame_html(f) for f in FRAMES)
    f360 = "".join(frame_html(f) for f in FRAMES if f["vp"] == 360)
    f1280 = "".join(frame_html(f) for f in FRAMES if f["vp"] == 1280)

    estilo = ler_estilo_catalogo()
    extra = """
.cat-scrim{ background: rgba(8,7,5,.72); border: 1px dashed var(--cor-linha-forte); border-radius: 14px; padding: 14px; display: flex; justify-content: center; }
[data-tema="claro"] .cat-scrim{ background: rgba(60,48,28,.42); }
.cat-dlg{ width: 100%; max-width: 380px; }
.cat-est__corpo{ display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.cat-est__corpo--col{ gap: 12px; }
.cat-est .ms-auth__cartao{ max-width: 100%; }
.cat-palco--col{ flex-direction: column; align-items: stretch; }
"""
    sprite_extra = ('<symbol id="i-seta-esquerda" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>')
    # --- seção 2 · componentes ---
    comp = []
    comp.append(cartao_comp(
        "c33", "C33 · Moldura de tela de conta", ".ms-conta · .ms-conta__cartao · .ms-conta-sec · .ms-conta-sec__titulo · .ms-conta__voltar · .ms-conta-id",
        "Reusa <b>.ms-auth</b> (C24) e o cartão; o cartão fica com <code>--largura-conta-cartao</code> (600 px) em ≥ 720 e as seções ganham um <code>h2</code> em serifa separado por linha. <b>Mesmo DOM nos dois viewports</b> — o que muda é só a moldura. As 3 telas herdam o <code>PublicShell</code> (marca + tema) e ficam fora do shell de campanha.",
        est("seção · escuro", '<section class="ms-conta-sec" style="border-top:0;padding-top:0"><h2 class="ms-conta-sec__titulo">O que é apagado</h2><p class="ms-conta-sec__texto">Texto de apoio em <b>--cor-texto-2</b> com termo em negrito.</p></section>')
        + est("seção · claro", '<section class="ms-conta-sec" style="border-top:0;padding-top:0"><h2 class="ms-conta-sec__titulo">O que é apagado</h2><p class="ms-conta-sec__texto">Texto de apoio em <b>--cor-texto-2</b> com termo em negrito.</p></section>', "claro"),
        dl("&lt;div class=\"ms-auth ms-conta\"&gt; … &lt;div class=\"ms-auth__cartao ms-conta__cartao\"&gt; … &lt;section class=\"ms-conta-sec\"&gt;&lt;h2 class=\"ms-conta-sec__titulo\"&gt;…&lt;/h2&gt;…&lt;/section&gt;",
           "Nenhum papel especial; as seções são <code>&lt;section aria-labelledby&gt;</code> com o <code>h2</code> real (navegável por leitor de tela).",
           "O <code>h1</code> (<code>tabindex=\"-1\"</code>) recebe foco ao abrir a rota nas 3 telas — nunca um campo, nunca <code>autofocus</code>.",
           "Tokens: <code>--largura-conta-cartao</code> (novo) · <code>--cor-superficie-1</code> · <code>--cor-linha</code> · <code>--raio-lg</code> · <code>--sombra-2</code>. A moldura troca para cartão em <code>@container (min-width:720px)</code> sobre <code>.ms-auth</code> — <b>não</b> use <code>@media</code> em quadro de catálogo.")
    ))
    comp.append(cartao_comp(
        "c34", "C34 · Zona de perigo", ".ms-perigo · .ms-perigo__titulo · .ms-perigo__texto · .ms-perigo__nota",
        "O bloco final de <code>/conta</code>: divisor <code>--cor-linha-forte</code>, <code>h2</code> com ícone decorativo, o texto do que é apagado com «<b>Não tem volta.</b>» em negrito e o botão <code>.ms-btn--destrutivo--48--bloco</code> — <b>nunca primário</b>, sempre o último bloco da página. O perigo se lê pelo texto e pelo <code>h2</code>, não pela cor.",
        est("escuro", bloco_perigo()) + est("claro", bloco_perigo(), "claro"),
        dl("&lt;section class=\"ms-perigo\" aria-labelledby=\"t-perigo\"&gt; &lt;h2 class=\"ms-perigo__titulo\" id=\"t-perigo\"&gt;…&lt;/h2&gt; &lt;p class=\"ms-perigo__texto\"&gt;…&lt;b&gt;Não tem volta.&lt;/b&gt;&lt;/p&gt; &lt;a class=\"ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo\" href=\"/conta/excluir\"&gt;Excluir minha conta&lt;/a&gt; &lt;p class=\"ms-perigo__nota\"&gt;…&lt;/p&gt; &lt;/section&gt;",
           "Ícone <code>aria-hidden</code>; o nome acessível do botão é o texto visível («Excluir minha conta»). É um link para a página de aviso, não um envio.",
           "Penúltimo/último controle focável de <code>/conta</code> (ED-01). Alvo 48 de altura, largura total no 360.",
           "Tokens: <code>--cor-linha-forte</code> · <code>--cor-destrutivo-borda</code> (ícone) · <code>--cor-destrutivo</code> / <code>--cor-destrutivo-hover</code> / <code>--cor-destrutivo-pressionada</code> (C1) · <code>--cor-texto-sobre-destrutivo</code> · <code>--cor-texto-3</code> (nota).")
    ))
    comp.append(cartao_comp(
        "c35", "C35 · Lista de consequências", ".ms-conseq · .ms-conseq__item",
        "«O que é apagado» (6 itens) e «O que não é apagado» (3 itens). Marcador redondo decorativo em <code>::before</code>; termo em negrito; texto em <code>--cor-texto-2</code>. Sem cartão por item — a lista mora direto na coluna (o cartão é a página).",
        est("escuro", lista(ITENS_APAGADO[:3]), largura=336) + est("claro", lista(ITENS_APAGADO[:3]), "claro", 336),
        dl("&lt;ul class=\"ms-conseq\"&gt;&lt;li class=\"ms-conseq__item\"&gt;&lt;b&gt;Sua conta:&lt;/b&gt; …&lt;/li&gt;…&lt;/ul&gt;",
           "Lista comum (<code>ul/li</code>): o leitor de tela anuncia «lista com N itens». O marcador é CSS — não é texto.",
           "Sem controles.",
           "Tokens: <code>--cor-texto-2</code> · <code>--cor-texto</code> (negrito) · <code>--cor-texto-3</code> (marcador). <code>overflow-wrap:anywhere</code> nos itens (ED-04).")
    ))
    comp.append(cartao_comp(
        "c36", "C36 · Cartão de mesa no aviso", ".ms-mesa · .ms-mesa__texto · .ms-mesa__campo · .ms-selecao (C3)",
        "Um cartão por vínculo — mestre primeiro, depois jogador, cada um por nome. No 360 o cartão é <code>--cor-superficie-1</code> (sobre o fundo); em ≥ 720, dentro do cartão da página, sobe para <code>--cor-superficie-2</code>. O <code>&lt;select&gt;</code> é o C3 do DS, com rótulo visível, opção vazia «— Escolha —» e erro inline colado abaixo.",
        est("mestre com outros · escuro", mesa_gm("Crônicas do Vale", 3, ["Ana", "Bruno", "Carla"]), 336)
        + est("mestre com outros · erro", mesa_gm("Crônicas do Vale", 3, ["Ana", "Bruno", "Carla"], erro="Escolha uma pessoa."), 336)
        + est("claro", mesa_gm("Crônicas do Vale", 3, ["Ana", "Bruno", "Carla"]), "claro", 336),
        dl("&lt;div class=\"ms-mesa\"&gt;&lt;p class=\"ms-mesa__texto\"&gt;…&lt;/p&gt;&lt;div class=\"ms-mesa__campo\"&gt;&lt;label class=\"ms-campo__rotulo\" for=\"sel-…\"&gt;Quem passa a ser mestre em «…»&lt;/label&gt;&lt;select class=\"ms-selecao\" id=\"sel-…\" aria-required=\"true\" aria-describedby=\"erro-sel-…\"&gt;…&lt;/select&gt;&lt;p class=\"ms-campo__erro\" id=\"erro-sel-…\"&gt;…&lt;/p&gt;&lt;/div&gt;&lt;/div&gt;",
           "<code>aria-required=\"true\"</code>; em erro, <code>aria-invalid=\"true\"</code> + <code>aria-describedby</code> → <code>&lt;p class=\"ms-campo__erro\"&gt;</code>. As opções são só <b>outros</b> membros (nome), nunca o próprio usuário nem e-mail.",
           "<code>&lt;select&gt;</code> nativo (setas/Home/End). Erro → foco no select. Opção longa trunca por CSS (<code>text-overflow:ellipsis</code>) — o rótulo visível é o <code>label</code>.",
           "Tokens: <code>--cor-superficie-1/2</code> · <code>--cor-linha</code> · <code>--raio-md</code> · <code>--cor-erro</code> (C2) · <code>--cor-borda-campo</code> (C3).")
    ))
    comp.append(cartao_comp(
        "c37", "C37 · Linha «Falta: …»", ".ms-falta [role=status][aria-live=polite]",
        "A razão de o botão estar desabilitado, em texto (nunca botão mudo). Quando nada falta fica <b>vazia</b> (sem texto; <code>visibility:hidden</code> reserva a altura — sem pulo de layout). Itens na ordem fixa do E1 §2.5, ligados por « · ».",
        est("com falta", '<p class="ms-falta" role="status" aria-live="polite">Falta: digitar a senha atual · digitar EXCLUIR · escolher quem passa a ser mestre em «Crônicas do Vale».</p>', 336)
        + est("vazia", '<p class="ms-falta" role="status" aria-live="polite"></p>', 336)
        + est("claro", '<p class="ms-falta" role="status" aria-live="polite">Falta: digitar a senha atual · digitar EXCLUIR.</p>', "claro", 336),
        dl("&lt;p class=\"ms-falta\" role=\"status\" aria-live=\"polite\"&gt;Falta: …&lt;/p&gt;",
           "<code>role=\"status\"</code> + <code>aria-live=\"polite\"</code>; nunca recebe foco. O anúncio deve disparar na mudança do <i>conjunto</i> de pendências (blur/submit), não a cada tecla (ED-11).",
           "Sem controles.",
           "Tokens: <code>--cor-texto-2</code> · <code>--cor-texto</code> (negrito).")
    ))
    comp.append(cartao_comp(
        "c38", "C38 · Bloco «Confirmar a exclusão»", ".ms-confirmar · .ms-confirmar__introducao · .ms-confirmar__acoes",
        "A última seção da página <code>SC-02</code>: alerta da ação (<code>role=alert</code>, <b>acima</b> dos campos), introdução com «Não tem volta», campos (C26 senha ou e-mail + EXCLUIR), a linha «Falta: …» (C37) e as duas ações — <b>[Cancelar] antes do destrutivo no DOM</b>. No 360 empilham (largura total, 12 px de folga); em ≥ 720 lado a lado.",
        est("falta · escuro", bloco_confirmar("padrao"), 336)
        + est("pronto · escuro", bloco_confirmar("pronto"), 336)
        + est("senha errada · escuro", bloco_confirmar("senha-errada"), 336)
        + est("enviando · escuro", bloco_confirmar("enviando"), 336)
        + est("falta · claro", bloco_confirmar("padrao"), "claro", 336)
        + est("409 · claro", bloco_confirmar("409"), "claro", 336),
        dl("&lt;section class=\"ms-confirmar\" aria-labelledby=\"h-confirmar\"&gt;&lt;h2&gt;Confirmar a exclusão&lt;/h2&gt; [alerta role=alert tabindex=-1] &lt;form class=\"ms-auth__form\" novalidate [aria-busy]&gt; campos + &lt;p class=\"ms-falta\"&gt; + &lt;div class=\"ms-confirmar__acoes\"&gt;&lt;a class=\"ms-btn ms-btn--secundario ms-btn--48\"&gt;Cancelar&lt;/a&gt;&lt;button class=\"ms-btn ms-btn--destrutivo ms-btn--48\"&gt;Excluir minha conta&lt;/button&gt;&lt;/div&gt;",
           "<code>role=\"alert\"</code> + <code>tabindex=\"-1\"</code> (1 por erro, recebe foco); campos com <code>aria-describedby</code> → ajuda + erro e <code>aria-invalid=\"true\"</code>; botão <code>disabled</code> até tudo válido; durante o envio o form leva <code>aria-busy=\"true\"</code> e o botão «Excluindo…» (<code>.is-carregando</code>) mantém o nome acessível («Excluir minha conta» em <code>.ms-sr</code>).",
           "Tab: senha → [Mostrar] → EXCLUIR → [Cancelar] → [Excluir minha conta]. Enter com o form incompleto não envia. Erro de campo → foco no campo; erro de ação → foco no alerta. <b>Sem diálogo</b> (ED-26).",
           "Tokens: <code>--cor-linha-forte</code> (divisor) · C26/C2/C28/C31 · <code>--cor-destrutivo*</code>. Classe de estado congelado só no catálogo; em produção valem os atributos (<code>disabled</code>, <code>aria-busy</code>, <code>aria-invalid</code>).")
    ))
    comp.append(cartao_comp(
        "c39", "C39 · Diálogo destrutivo da conta (C15 estendido)", "dialog.ms-dialogo.ms-dialogo--conta · .ms-dialogo__caixa · .ms-dialogo__acoes · .ms-dialogo__form",
        "<b>Entregue como componente, fora do fluxo da conta.</b> O card E2 pede um diálogo destrutivo; o E1 (§04 §2.4) e o <b>ED-26 (P0)</b> fixam <b>página</b> — «nenhum diálogo/modal/confirm» no fluxo de exclusão. Este componente é o C15 do DS estendido com o campo de confirmação (senha atual ou e-mail + EXCLUIR), a linha «Falta: …» e o alerta dentro da caixa: <b>foco inicial em [Cancelar]</b> (<code>autofocus</code>), <kbd>Esc</kbd> fecha (nativo), foco devolvido ao abridor, foco preso dentro de <code>showModal()</code>, alvos ≥ 44 e botão destrutivo separado/não default. Serve a confirmações destrutivas de 1 campo (ex.: «Excluir campanha») e fica pronto se o dono decidir rever o ED-26 — nesse caso o E1 precisa mudar junto.",
        est("padrão (desabilitado) · escuro", f'<div class="cat-scrim"><div class="cat-dlg">{dlg_caixa("padrao")}</div></div>', 336)
        + est("senha errada · escuro", f'<div class="cat-scrim"><div class="cat-dlg">{dlg_caixa("senha-errada")}</div></div>', 336)
        + est("enviando · escuro", f'<div class="cat-scrim"><div class="cat-dlg">{dlg_caixa("enviando")}</div></div>', 336)
        + est("padrão · claro", f'<div class="cat-scrim"><div class="cat-dlg">{dlg_caixa("padrao")}</div></div>', "claro", 336),
        dl("&lt;dialog class=\"ms-dialogo ms-dialogo--conta\" aria-labelledby=\"dlg-titulo\"&gt;&lt;div class=\"ms-dialogo__caixa\"&gt; cabeça (h2 + [×] aria-label=Fechar) · texto · consequência · [alerta role=alert] · &lt;form&gt; campos (C26 + EXCLUIR) · &lt;p class=\"ms-falta\"&gt; · &lt;div class=\"ms-dialogo__acoes\"&gt;&lt;button autofocus&gt;Cancelar&lt;/button&gt;&lt;button class=\"ms-btn--destrutivo\" disabled&gt;Excluir minha conta&lt;/button&gt;&lt;/div&gt;",
           "<code>&lt;dialog&gt;</code> + <code>showModal()</code> dá <code>role=\"dialog\"</code> e <code>aria-modal</code>; nome por <code>aria-labelledby</code>; erro: <code>role=\"alert\"</code> dentro da caixa; campo com <code>aria-describedby</code> + <code>aria-invalid</code>; «Falta: …» em <code>role=status</code>.",
           "<b>Foco inicial em [Cancelar]</b> (<code>autofocus</code> no botão seguro), não no campo nem no destrutivo. Tab circula dentro; <kbd>Esc</kbd> fecha; o foco volta ao botão que abriu (nativo). O destrutivo nasce <code>disabled</code> e nunca é o default.",
           "Demo ao vivo abaixo (botão «Abrir diálogo»). Tokens: <code>--largura-dialogo</code> · <code>--sombra-3</code> · <code>--cor-superficie-1</code> · <code>--cor-erro*</code> · <code>--z-dialogo</code>.")
    ))
    comp.append(cartao_comp(
        "c40", "C40 · Tela final «conta excluída»", ".ms-fim · .ms-fim__selo · .ms-fim__acoes",
        "SC-03 (<code>/conta/excluida</code>, pública): selo de sucesso (forma ✓ + cor, decorativo), corpo, eco do e-mail e faixa da última conta em banner de status (C29), e as duas saídas — <b>[Entrar]</b> primário (48) e «Quero criar outra conta» (link, 44). Sobrevive a F5 sem o eco.",
        est("com e-mail · escuro", f'<div class="ms-auth__cartao ms-conta__cartao" style="background:transparent;border:0;padding:0;box-shadow:none">{sc03_conteudo("email")}</div>', 336)
        + est("sem e-mail (F5) · claro", f'<div class="ms-auth__cartao ms-conta__cartao" style="background:transparent;border:0;padding:0;box-shadow:none">{sc03_conteudo("sem-email")}</div>', "claro", 336),
        dl("&lt;div class=\"ms-fim\"&gt;&lt;span class=\"ms-fim__selo\" aria-hidden=\"true\"&gt;✓&lt;/span&gt; corpo · [role=status] eco · &lt;div class=\"ms-fim__acoes\"&gt;&lt;a class=\"ms-btn ms-btn--primario ms-btn--48\"&gt;Entrar&lt;/a&gt;&lt;a class=\"ms-btn-link\"&gt;Quero criar outra conta&lt;/a&gt;&lt;/div&gt;&lt;/div&gt;",
           "O selo é decorativo (<code>aria-hidden</code>); o eco do e-mail e a faixa da última conta são <code>role=\"status\"</code> (<code>aria-live=\"polite\"</code>). Uma só ação primária: [Entrar].",
           "Foco no <code>h1</code> ao abrir (inclusive depois do sucesso e do F5). Tab: [Entrar] → «Quero criar outra conta» → [Licença e créditos].",
           "Tokens: <code>--cor-sucesso*</code> (selo e banner) · <code>--cor-primaria</code> (C1) · <code>--cor-info*</code> (C29).")
    ))
    comp.append(cartao_comp(
        "c41", "C41 · Deltas — cartão da conta e Ajuda → Conta", ".ms-cartao-conta · .ms-cartao-conta__acoes · .ms-nota",
        "O delta mínimo do E1 §4.2: no cartão da conta de <code>/campanhas</code>, <b>[Sua conta]</b> (secundário, 48) <b>antes</b> de [Sair]; na Ajuda, o mesmo botão no bloco «Conta». <b>Nenhum controle de exclusão</b> nessas telas (ED-01).",
        est("cartão da conta · escuro", '<section class="ms-cartao ms-cartao-conta"><div class="ms-conta-id"><span class="ms-conta-id__avatar" aria-hidden="true">L</span><div><p class="ms-conta-id__nome">Léo</p><p class="ms-conta-id__email">leo@exemplo.com</p></div></div><div class="ms-cartao-conta__acoes"><a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/conta">Sua conta</a><a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/sair">Sair</a></div></section>', 336)
        + est("cartão da conta · claro", '<section class="ms-cartao ms-cartao-conta"><div class="ms-conta-id"><span class="ms-conta-id__avatar" aria-hidden="true">L</span><div><p class="ms-conta-id__nome">Léo</p><p class="ms-conta-id__email">leo@exemplo.com</p></div></div><div class="ms-cartao-conta__acoes"><a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/conta">Sua conta</a><a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario" href="/sair">Sair</a></div></section>', "claro", 336),
        dl("&lt;div class=\"ms-cartao-conta__acoes\"&gt;&lt;a class=\"ms-btn ms-btn--48 ms-btn--secundario\" href=\"/conta\"&gt;Sua conta&lt;/a&gt;&lt;a …&gt;Sair&lt;/a&gt;&lt;/div&gt;",
           "Botão com nome acessível = texto visível («Sua conta»). Não é a ação primária do cartão.",
           "Ordem no cartão: [Sua conta] → [Sair] (ED-02). Alvos 48 de altura.",
           "Tokens: <code>--cor-superficie-1</code> · <code>--cor-linha</code> (C7) · C1 secundário.")
    ))

    # --- seção 3 · tokens ---
    tokens_html = """
<div class="cat-tab-rol"><table class="cat-tab">
<caption>Token novo (1) — os outros 110 continuam idênticos aos do DS + Auth v2</caption>
<thead><tr><th>Token</th><th>Escuro</th><th>Claro</th><th>Uso</th></tr></thead>
<tbody>
<tr><td><code>--largura-conta-cartao</code></td><td class="num">600px</td><td class="num">600px</td><td class="mut">C33 · largura máxima do cartão da conta em ≥ 720 px (E1 §2.5: ~560–600 px). Não tem sobrescrita no claro.</td></tr>
</tbody></table></div>
<p class="cat-p"><b>Reusados sem mudança</b> (do DS «Vela e tinta» e do Auth v2): <code>--cor-fundo</code> · <code>--cor-superficie-1/2/3</code> · <code>--cor-linha</code> · <code>--cor-linha-forte</code> · <code>--cor-borda-campo</code> · <code>--cor-texto</code> / <code>-2</code> / <code>-3</code> / <code>-desabilitado</code> · <code>--cor-primaria*</code> · <code>--cor-destrutivo</code> / <code>-hover</code> / <code>-pressionada</code> / <code>-borda</code> · <code>--cor-texto-sobre-destrutivo</code> · <code>--cor-erro*</code> / <code>--cor-aviso*</code> / <code>--cor-info*</code> / <code>--cor-sucesso*</code> · <code>--cor-foco</code> · <code>--alvo-min</code> (44) · <code>--alvo-campo</code> (48) · <code>--altura-cabecalho</code> (56) · <code>--esp-1…10</code> · <code>--raio-*</code> · <code>--sombra-1/2/3</code> · <code>--t-*</code> · <code>--fonte-*</code> · <code>--dur-*</code> / <code>--ease-*</code> · <code>--largura-dialogo</code> · <code>--z-dialogo</code>.</p>
<p class="cat-p"><b>Nada de cor nova:</b> o bloco de perigo usa o vermelho <i>que já existia</i> (<code>--cor-destrutivo*</code>) e só como reforço — o texto «Não tem volta» e o <code>h2</code> carregam o significado.</p>
"""
    # --- seção 5/6 ---
    medidas = bloco_medidas()

    handoff = """
<p class="cat-p"><b>O que o E3 copia:</b> as classes desta página (<code>.ms-conta*</code>, <code>.ms-perigo*</code>, <code>.ms-conseq*</code>, <code>.ms-mesa*</code>, <code>.ms-falta</code>, <code>.ms-confirmar*</code>, <code>.ms-fim*</code>, <code>.ms-cartao-conta*</code>) + o CSS <code>css/account-delete-ui.css</code>. O <b>estado</b> não é classe em produção: é atributo (<code>disabled</code>, <code>aria-invalid</code>, <code>aria-describedby</code>, <code>aria-busy</code>, <code>role=alert</code>, <code>role=status</code>).</p>
<div class="cat-tab-rol"><table class="cat-tab">
<caption>Seletores e ganchos de teste (E3 · U6)</caption>
<thead><tr><th>Peça</th><th>Seletor</th><th>Estado / atributo</th><th>Critério</th></tr></thead>
<tbody>
<tr><td>Moldura da conta</td><td><code>.ms-conta .ms-auth__cartao</code></td><td>—</td><td>ED-03</td></tr>
<tr><td>Zona de perigo</td><td><code>.ms-perigo</code></td><td>último bloco de <code>/conta</code></td><td>ED-01</td></tr>
<tr><td>Botão de entrada</td><td><code>.ms-perigo .ms-btn--destrutivo</code></td><td><code>href="/conta/excluir"</code> · 48 px</td><td>ED-02</td></tr>
<tr><td>Mesa de mestre</td><td><code>.ms-mesa .ms-selecao</code></td><td><code>aria-required="true"</code> · <code>aria-invalid</code></td><td>ED-16/17</td></tr>
<tr><td>Linha «Falta»</td><td><code>.ms-falta</code></td><td><code>role="status"</code> · <code>:empty</code> quando nada falta</td><td>ED-25/ED-11</td></tr>
<tr><td>Bloco de confirmação</td><td><code>.ms-confirmar</code></td><td><code>[data-ancora-alvo]</code> só no catálogo</td><td>ED-15</td></tr>
<tr><td>Senha atual</td><td><code>#f-senha</code> / <code>.ms-campo-senha__alternar</code></td><td><code>type=password</code> · <code>autocomplete=current-password</code> · <code>aria-pressed</code></td><td>ED-23</td></tr>
<tr><td>E-mail da conta (só-Google)</td><td><code>#f-email</code></td><td><code>type=email</code> · <code>autocomplete=off</code> · <code>aria-describedby="ajuda-email"</code></td><td>ED-24</td></tr>
<tr><td>Palavra EXCLUIR</td><td><code>#f-excluir</code></td><td><code>autocapitalize="characters"</code> · <code>maxlength=20</code></td><td>ED-25</td></tr>
<tr><td>Ação destrutiva</td><td><code>.ms-confirmar .ms-btn--destrutivo</code></td><td><code>disabled</code> → habilitado · <code>.is-carregando</code> + <code>aria-busy</code> no form</td><td>ED-25/26</td></tr>
<tr><td>Ação segura</td><td><code>.ms-confirmar .ms-btn--secundario</code></td><td><b>antes</b> do destrutivo no DOM · <code>href="/conta"</code></td><td>ED-06/07</td></tr>
<tr><td>Alerta de ação</td><td><code>.ms-confirmar .ms-alerta[role=alert]</code></td><td><code>tabindex="-1"</code> · 1 por erro</td><td>ED-11/27–29</td></tr>
<tr><td>Tela final</td><td><code>.ms-fim</code></td><td><code>h1</code> · <code>[role=status]</code> eco</td><td>ED-31</td></tr>
<tr><td>Diálogo (fora do fluxo)</td><td><code>dialog.ms-dialogo--conta</code></td><td><code>showModal()</code> · <code>autofocus</code> no [Cancelar]</td><td>ED-26 (não usar)</td></tr>
</tbody></table></div>
<p class="cat-p"><b>Divergência registrada (ordem de foco):</b> o ED-06 lista «Privacidade» como último controle de <code>SC-02</code>, mas a estrutura do E1 §2 coloca o link [Política de Privacidade] no bloco 3 («O que não é apagado»). Como «DOM = visual», a ordem real é: <code>← Sua conta → select(s) → Exportar → [Política de Privacidade] → senha/e-mail → [Mostrar] → EXCLUIR → [Cancelar] → [Excluir minha conta]</code>. O E3/U6 deve conferir essa ordem (e ajustar o texto do AC), não a do ED-06.</p>
<p class="cat-p"><b>Conflito card × E1 (diálogo):</b> o card E2 pede «diálogo de confirmação destrutivo»; o E1 (04 §2.4) e o ED-26 (P0) fixam <b>página</b> e proíbem <code>[role=dialog]</code>/<code>[aria-modal]</code> no fluxo. Entregue: a <b>página SC-02</b> como fluxo canônico (é o que os 36 ED testam) <b>e</b> o componente <b>C39</b> (diálogo destrutivo da conta, com foco inicial em [Cancelar], Esc, aria-live, ≥44) pronto para uso fora do fluxo ou se o dono mudar o ED-26.</p>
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
    n_estados_sc02 = len({f["estado"] for f in FRAMES if f["tela"] == "SC-02"})

    dialogo_vivo = f"""
  <div class="ds-vivo" style="margin-top:14px">
    <p class="ds-vivo__rotulo">Ao vivo — diálogo nativo (foco inicial em [Cancelar], foco preso, Esc fecha e devolve o foco)</p>
    <div class="ds-vivo__linha"><button type="button" class="ms-btn ms-btn--destrutivo ms-btn--48" id="dlg-abrir">Abrir diálogo destrutivo</button></div>
    <p class="ds-vivo__saida" id="dlg-saida" role="status" aria-live="polite">O botão abre o diálogo; o foco vai para [Cancelar]; digite a senha e EXCLUIR para liberar o botão destrutivo.</p>
  </div>
  <dialog class="ms-dialogo ms-dialogo--conta" id="dlg-conta" aria-labelledby="dlg-titulo" aria-describedby="dlg-desc">
    <div class="ms-dialogo__caixa">
      <div class="ms-dialogo__cabeca">
        <h2 class="ms-dialogo__titulo" id="dlg-titulo">Excluir minha conta?</h2>
        <button type="button" class="ms-btn ms-btn--terciario ms-btn--icone" aria-label="Fechar" data-fechar>{ico("i-x")}</button>
      </div>
      <p class="ms-dialogo__consequencia" id="dlg-desc"><b>Apaga na hora, sem volta:</b> sua conta, seus personagens e fichas, sua biblioteca de NPCs, seus convites e suas mensagens, sussurros e rolagens nas mesas em que você é jogador. Você sai de todos os aparelhos e de todas as mesas.</p>
      <div class="ms-alerta ms-alerta--auth" role="alert" id="dlg-erro" hidden>
        <svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-alerta"/></svg>
        <div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Senha atual incorreta. Nada foi apagado.</p></div>
      </div>
      <form class="ms-dialogo__form" novalidate>
        <div class="ms-campo ms-campo-senha">
          <label class="ms-campo__rotulo" for="dlg-senha">Senha atual</label>
          <div class="ms-campo__controle">
            <input class="ms-campo__entrada" id="dlg-senha" type="password" autocomplete="current-password" maxlength="200" aria-describedby="dlg-ajuda-senha">
            <button type="button" class="ms-campo-senha__alternar" aria-pressed="false" aria-label="Mostrar senha" aria-controls="dlg-senha">Mostrar</button>
          </div>
          <p class="ms-campo__dica" id="dlg-ajuda-senha">Sua senha atual.</p>
        </div>
        <div class="ms-campo">
          <label class="ms-campo__rotulo" for="dlg-excluir">Digite EXCLUIR</label>
          <div class="ms-campo__controle">
            <input class="ms-campo__entrada" id="dlg-excluir" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" aria-describedby="dlg-ajuda-excluir">
          </div>
          <p class="ms-campo__dica" id="dlg-ajuda-excluir">A palavra EXCLUIR, para você não excluir por engano.</p>
        </div>
        <p class="ms-falta" role="status" aria-live="polite" id="dlg-falta"></p>
        <div class="ms-dialogo__acoes">
          <button type="button" class="ms-btn ms-btn--48 ms-btn--secundario" autofocus data-fechar>Cancelar</button>
          <button type="submit" class="ms-btn ms-btn--48 ms-btn--destrutivo" id="dlg-confirmar" disabled>Excluir minha conta</button>
        </div>
      </form>
    </div>
  </dialog>"""

    js = """
<script>
(function(){
  var frames = Array.prototype.slice.call(document.querySelectorAll('.fr'));

  /* tema por quadro */
  frames.forEach(function(fr){
    var btn = fr.querySelector('.fr__tema');
    var tela = fr.querySelector('.fr__tela');
    btn.addEventListener('click', function(){
      var claro = tela.getAttribute('data-tema') === 'claro';
      var t = claro ? 'escuro' : 'claro';
      tela.setAttribute('data-tema', t);
      fr.setAttribute('data-tema', t);
      btn.textContent = t === 'claro' ? 'Tema: escuro' : 'Tema: claro';
    });
  });

  /* tema global dos quadros */
  var segTema = document.getElementById('seg-tema');
  segTema.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var t = b.getAttribute('data-tema');
    Array.prototype.forEach.call(segTema.querySelectorAll('button'), function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    frames.forEach(function(fr){
      fr.querySelector('.fr__tela').setAttribute('data-tema', t);
      fr.setAttribute('data-tema', t);
      fr.querySelector('.fr__tema').textContent = t === 'claro' ? 'Tema: escuro' : 'Tema: claro';
    });
  });

  /* filtro de viewport */
  var segVp = document.getElementById('seg-vp');
  segVp.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var vp = b.getAttribute('data-vp');
    Array.prototype.forEach.call(segVp.querySelectorAll('button'), function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    frames.forEach(function(fr){
      fr.hidden = !(vp === 'ambos' || fr.getAttribute('data-vp') === vp);
    });
  });

  /* âncora de rolagem: quadros de estado mostram o bloco «Confirmar a exclusão» */
  frames.forEach(function(fr){
    var ancora = fr.getAttribute('data-ancora'); if(!ancora) return;
    var tela = fr.querySelector('.fr__tela');
    var alvo = fr.querySelector('[data-ancora-alvo="' + ancora + '"]');
    if(tela && alvo){
      var d = alvo.getBoundingClientRect().top - tela.getBoundingClientRect().top + tela.scrollTop - 10;
      tela.scrollTop = Math.max(0, d);
    }
  });

  /* [Mostrar]/[Ocultar] congelado não precisa de JS; o diálogo ao vivo sim */
  var dlg = document.getElementById('dlg-conta');
  if(dlg){
    var abrir = document.getElementById('dlg-abrir');
    var saida = document.getElementById('dlg-saida');
    var senha = dlg.querySelector('#dlg-senha');
    var excluir = dlg.querySelector('#dlg-excluir');
    var falta = dlg.querySelector('#dlg-falta');
    var btn = dlg.querySelector('#dlg-confirmar');
    var erro = dlg.querySelector('#dlg-erro');
    function val(){
      var miss = [];
      if(!senha.value) miss.push('digitar a senha atual');
      if(excluir.value.trim().toUpperCase() !== 'EXCLUIR') miss.push('digitar EXCLUIR');
      falta.textContent = miss.length ? 'Falta: ' + miss.join(' · ') + '.' : '';
      btn.disabled = miss.length > 0;
    }
    senha.addEventListener('input', val);
    excluir.addEventListener('input', val);
    abrir.addEventListener('click', function(){
      erro.hidden = true; senha.value = ''; excluir.value = ''; val();
      dlg.showModal();
      saida.textContent = 'Diálogo aberto — foco em [Cancelar]. Esc fecha e devolve o foco.';
    });
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-fechar]'), function(b){
      b.addEventListener('click', function(){ dlg.close(); });
    });
    dlg.addEventListener('close', function(){
      saida.textContent = 'Diálogo fechado — foco devolvido a «Abrir diálogo destrutivo».';
    });
    dlg.querySelector('.ms-campo-senha__alternar').addEventListener('click', function(){
      var b = this, inp = dlg.querySelector('#dlg-senha');
      var mostrar = inp.type === 'password';
      inp.type = mostrar ? 'text' : 'password';
      b.textContent = mostrar ? 'Ocultar' : 'Mostrar';
      b.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      b.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
    });
    dlg.querySelector('form').addEventListener('submit', function(e){
      e.preventDefault();
      if(btn.disabled) return;
      saida.textContent = 'Envio simulado no catálogo — nenhuma conta é excluída aqui.';
    });
    val();
  }
})();
</script>"""

    html_out = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>16 · Exclusão de conta — UI («Vela e tinta») · catálogo de componentes e telas</title>
<link rel="stylesheet" href="css/account-delete-ui.css">
<style>
{estilo}
{extra}
</style>
</head>
<body>
{SPRITE}
<div class="cat-wrap">
<header class="cat-topo">
  <p class="cat-kicker">E2 · UI da exclusão da própria conta · catálogo</p>
  <h1>Excluir minha conta sobre «Vela e tinta» — zona de perigo, aviso, confirmação forte e tela final</h1>
  <p class="cat-lead"><b>Superfície: Configure</b> (conta fora do shell) com um degrau de <b>Decide</b> no bloco «Confirmar a exclusão». Um único DOM nos dois viewports: <b>360×800</b> primeiro (tela plana, marca no cabeçalho de 56 px) e <b>1280×720</b> depois (cartão de 600 px). <b>Escuro</b> é o padrão; o <b>claro</b> é a sobrescrita dos mesmos tokens. Consome o DS «Vela e tinta» e o Auth v2 (C1, C2, C3, C7, C15, C17, C18, C24, C26, C28–C31) — <b>1 token novo</b> e <b>9 componentes novos (C33–C41)</b>.</p>
  <p class="cat-base">Data: 2026-12-30 · 3 telas (SC-01, SC-02, SC-03) + 2 deltas · {n_estados_sc02} estados de SC-02 · {n_frames} quadros 1:1 (2 viewports × 2 temas) · base: <code>ux\\15-auth-account-delete</code> (E1) e <code>ux\\14-auth-ui</code> (U2).</p>
</header>
{nav}
<section class="cat-secao" id="direcao"><h2>1 · Direção <small>o que esta superfície é — e o que ela recusa</small></h2>
<p class="cat-p"><b>Uma linha:</b> a exclusão mora no <b>fim</b> de «Sua conta», num bloco de perigo que se lê pelo texto (<code>h2</code> + «Não tem volta»), e o aviso é uma <b>página</b> longa com inventário, um cartão por mesa, o que não é apagado, a cópia opcional e — só no fim — a confirmação em duas travas.</p>
<ul class="cat-lista">
<li><b>O que veio do login (U2):</b> a moldura <code>.ms-auth</code> (marca no cabeçalho no 360, no topo do cartão em ≥ 720), os campos C2/C26, o alerta C28, o banner C29, o botão-link C30, o «enviando» C31 e os alvos 44/48.</li>
<li><b>O que é novo aqui:</b> cartão de 600 px com seções (<code>--largura-conta-cartao</code>), o bloco de perigo, a lista de consequências, o cartão de mesa com <code>&lt;select&gt;</code>, a linha «Falta: …», o bloco de confirmação com as duas ações empilhadas no 360, o diálogo destrutivo (fora do fluxo) e a tela final.</li>
<li><b>Recusa:</b> modal no fluxo (ED-26), 6ª aba, «tem certeza?» em cima de «tem certeza?», checkbox «estou ciente», contagem regressiva, carência/desfazer, cor como único sinal de perigo, hover obrigatório, campo com <code>autofocus</code>, botão destrutivo como primário, botão destrutivo na dobra em 360.</li>
</ul>
<p class="cat-p"><b>Conflito registrado (card × E1):</b> o card E2 pede «diálogo de confirmação destrutivo»; o E1 (04 §2.4) e o <b>ED-26 (P0)</b> fixam <b>página</b> e proíbem <code>[role=dialog]</code>/<code>[aria-modal]</code> no fluxo da conta. Entrega: <b>página SC-02</b> como fluxo canônico + componente <b>C39</b> (diálogo destrutivo da conta) com foco inicial em [Cancelar], Esc, aria-live e ≥ 44 — pronto para uso fora do fluxo (ex.: «Excluir campanha») ou se o dono decidir rever o ED-26.</p>
</section>

<section class="cat-secao" id="componentes"><h2>2 · Componentes novos (C33–C41) <small>reutilizando C1, C2, C3, C7, C15, C17, C18, C24, C26, C28–C31 do DS</small></h2>
<p class="cat-p">Cada cartão tem <b>palco de estados</b> nos dois temas, <b>anatomia</b> (estrutura, <code>aria</code>, teclado, tokens) e a classe que o E3 copia. Nada aqui usa hex solto: só <code>var(--…)</code>.</p>
{''.join(comp)}
{dialogo_vivo}
</section>

<section class="cat-secao" id="tokens"><h2>3 · Token novo <small>1 de 111 — o resto é o DS + Auth v2, literal</small></h2>
{tokens_html}
</section>

<section class="cat-secao" id="telas"><h2>4 · Telas <small>SC-01, SC-02, SC-03 + 2 deltas · {n_frames} quadros 1:1 (360×800 e 1280×720) · 2 temas</small></h2>
<p class="cat-p">Cada quadro é uma moldura literal: <b>360×800</b> (celular, desenhado primeiro) e <b>1280×720</b>. O alternador <b>Escuro | Claro</b> no topo troca o tema de todos os quadros; cada quadro também tem o seu. Os quadros de <code>SC-02</code> marcados <b>«Falta: …», «pronto», «senha atual incorreta», «409», «429», «5xx», «offline», «enviando»</b> rolam até o bloco «Confirmar a exclusão» (o resto da página fica acima). Copy: <code>ux\\15-auth-account-delete\\02-analysis\\03-copy-pt-br.md</code>.</p>
<section class="cat-tela" id="tela-sc-01"><div class="cat-tela__cab"><h3>SC-01 · Sua conta</h3><code>/conta</code><span class="cat-chip"><b>Papel</b> autenticada · fora do shell</span></div>
<div class="cat-chips"><span class="cat-chip"><b>Título</b> Sua conta</span><span class="cat-chip"><b>Ação principal</b> Trocar senha (48, secundário)</span><span class="cat-chip"><b>Perigo</b> bloco final · [Excluir minha conta]</span><span class="cat-chip"><b>Estados</b> 6</span></div>
<div class="cat-grade">{''.join(frame_html(f) for f in FRAMES if f["tela"] == "SC-01" and f["vp"] == 360)}</div>
<div class="cat-grade cat-grade--desk">{''.join(frame_html(f) for f in FRAMES if f["tela"] == "SC-01" and f["vp"] == 1280)}</div>
</section>
<section class="cat-tela" id="tela-sc-02"><div class="cat-tela__cab"><h3>SC-02 · Excluir minha conta</h3><code>/conta/excluir</code><span class="cat-chip"><b>Papel</b> autenticada · aviso + confirmação</span></div>
<div class="cat-chips"><span class="cat-chip"><b>Título</b> Excluir minha conta</span><span class="cat-chip"><b>Ação principal</b> nenhuma (a destrutiva é o fim da página)</span><span class="cat-chip"><b>Estados</b> {n_estados_sc02}</span><span class="cat-chip"><b>Ordem</b> intro → apagado → mesas → não apagado → cópia → confirmar</span></div>
<div class="cat-grade">{''.join(frame_html(f) for f in FRAMES if f["tela"] == "SC-02" and f["vp"] == 360)}</div>
<div class="cat-grade cat-grade--desk">{''.join(frame_html(f) for f in FRAMES if f["tela"] == "SC-02" and f["vp"] == 1280)}</div>
</section>
<section class="cat-tela" id="tela-sc-03"><div class="cat-tela__cab"><h3>SC-03 · Conta excluída</h3><code>/conta/excluida</code><span class="cat-chip"><b>Papel</b> pública</span></div>
<div class="cat-chips"><span class="cat-chip"><b>Título</b> Sua conta foi excluída</span><span class="cat-chip"><b>Ação principal</b> Entrar (48, primário)</span><span class="cat-chip"><b>Estados</b> 3</span></div>
<div class="cat-grade">{''.join(frame_html(f) for f in FRAMES if f["tela"] == "SC-03" and f["vp"] == 360)}</div>
<div class="cat-grade cat-grade--desk">{''.join(frame_html(f) for f in FRAMES if f["tela"] == "SC-03" and f["vp"] == 1280)}</div>
</section>
<section class="cat-tela" id="tela-deltas"><div class="cat-tela__cab"><h3>Deltas · /campanhas e Ajuda → Conta</h3><code>E1 §4.2</code><span class="cat-chip"><b>Delta</b> mínimo</span></div>
<div class="cat-chips"><span class="cat-chip"><b>/campanhas</b> [Sua conta] antes de [Sair]</span><span class="cat-chip"><b>Ajuda</b> [Sua conta] no bloco Conta</span><span class="cat-chip"><b>Exclusão nessas telas</b> nenhuma (ED-01)</span></div>
<div class="cat-grade">{''.join(frame_html(f) for f in FRAMES if f["tela"].startswith("DELTA") and f["vp"] == 360)}</div>
<div class="cat-grade cat-grade--desk">{''.join(frame_html(f) for f in FRAMES if f["tela"].startswith("DELTA") and f["vp"] == 1280)}</div>
</section>
</section>

<section class="cat-secao" id="medidas"><h2>5 · Contraste e alvos <small>medidos no navegador, nos dois temas</small></h2>
<p class="cat-p">Método: (1) <b>pares de token</b> pela fórmula WCAG 2.x (luminância relativa) sobre <code>:root</code> e <code>[data-tema="claro"]</code>; (2) <b>varredura do DOM</b> de todos os quadros — cada nó de texto visível (cor computada × fundo efetivo) e cada controle (retângulo) em cada tema. Script e saída bruta em <code>03-dossiers\\medicoes-account-delete-ui.md</code>.</p>
{medidas}
</section>

<section class="cat-secao" id="handoff"><h2>6 · Handoff para o E3 e o U6 <small>classes, atributos, seletores e divergências</small></h2>
{handoff}
</section>
</div>
{js}
</body>
</html>
"""
    p = os.path.join(RAIZ, "index.html")
    open(p, "w", encoding="utf-8", newline="\n").write(html_out)
    return p, n_frames


# ---------------------------------------------------------------------------
# 8 · Telas standalone (1:1) + diálogo
# ---------------------------------------------------------------------------
def pagina(titulo, corpo, scripts=""):
    return f"""<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titulo}</title>
<link rel="stylesheet" href="../css/account-delete-ui.css">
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
  var h1 = document.querySelector('h1.ms-auth__titulo');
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


def escrever_telas():
    out = os.path.join(RAIZ, "telas")
    os.makedirs(out, exist_ok=True)
    # SC-01
    open(os.path.join(out, "conta.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Sua conta · Mestral", sc01("padrao")))
    # SC-02 (demo: validação local viva; o envio é simulado — sem servidor)
    js02 = """
  /* Demo local (sem servidor): a linha «Falta: …» e o botão seguem as duas travas do E1 §2.5. */
  var fSenha = document.getElementById('f-senha');
  var fExcluir = document.getElementById('f-excluir');
  var sels = Array.prototype.slice.call(document.querySelectorAll('.ms-selecao'));
  var falta = document.querySelector('.ms-falta');
  var btnExcluir = document.querySelector('.ms-confirmar .ms-btn--destrutivo');
  var form = document.querySelector('.ms-confirmar form');
  function validar(){
    var miss = [];
    if(fSenha && !fSenha.value) miss.push('digitar a senha atual');
    if(fExcluir && fExcluir.value.trim().toUpperCase() !== 'EXCLUIR') miss.push('digitar EXCLUIR');
    sels.forEach(function(s){
      if(!s.value){
        var lab = document.querySelector('label[for="' + s.id + '"]');
        miss.push('escolher quem passa a ser mestre em ' + (lab ? '«' + lab.textContent.replace(/^Quem passa a ser mestre em /, '') : 'uma mesa'));
      }
    });
    if(falta) falta.textContent = miss.length ? 'Falta: ' + miss.join(' · ') + '.' : '';
    if(btnExcluir) btnExcluir.disabled = miss.length > 0;
    if(fSenha) fSenha.setAttribute('aria-invalid', fSenha.value ? 'false' : 'true');
  }
  if(fSenha) fSenha.addEventListener('input', validar);
  if(fExcluir) fExcluir.addEventListener('input', validar);
  sels.forEach(function(s){ s.addEventListener('change', validar); });
  if(form) form.addEventListener('submit', function(e){
    e.preventDefault();
    if(btnExcluir && btnExcluir.disabled) return;
    form.setAttribute('aria-busy', 'true');
    btnExcluir.classList.add('is-carregando');
    btnExcluir.disabled = true;
    btnExcluir.innerHTML = '<span class="ms-girando" aria-hidden="true"></span>Excluindo…<span class="ms-sr"> Excluir minha conta</span>';
    Array.prototype.forEach.call(form.querySelectorAll('input, select, button, a'), function(c){ c.setAttribute('disabled', 'disabled'); });
    setTimeout(function(){ location.href = 'conta-excluida.html'; }, 900);
  });
  validar();
"""
    open(os.path.join(out, "conta-excluir.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Excluir minha conta · Mestral", sc02("padrao"), js02))
    # SC-03
    open(os.path.join(out, "conta-excluida.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Conta excluída · Mestral", sc03("email")))
    # C39 ao vivo
    dialogo = f"""
<div class="ms-auth ms-conta">
{topo("C39")}
<main class="ms-auth__principal">
  <div class="ms-auth__cartao ms-conta__cartao">
    {marca_cartao()}
    <div class="ms-auth__cabeca"><p class="ms-auth__kicker">C39 · componente</p>
    <h1 class="ms-auth__titulo" tabindex="-1">Diálogo destrutivo da conta</h1>
    <p class="ms-auth__apoio">Componente do card E2 (fora do fluxo da conta — ED-26 fixa página). Abre com <code>showModal()</code>: foco inicial em [Cancelar], foco preso, <kbd>Esc</kbd> fecha e devolve o foco.</p></div>
    <button type="button" class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo" id="abrir">Abrir diálogo destrutivo</button>
    <p class="ms-nota" id="saida" role="status" aria-live="polite">O botão abre o diálogo.</p>
  </div>
</main>
</div>
<dialog class="ms-dialogo ms-dialogo--conta" id="dlg" aria-labelledby="dlg-titulo" aria-describedby="dlg-desc">
  <div class="ms-dialogo__caixa">
    <div class="ms-dialogo__cabeca">
      <h2 class="ms-dialogo__titulo" id="dlg-titulo">Excluir minha conta?</h2>
      <button type="button" class="ms-btn ms-btn--terciario ms-btn--icone" aria-label="Fechar" data-fechar>{ico("i-x")}</button>
    </div>
    <p class="ms-dialogo__consequencia" id="dlg-desc"><b>Apaga na hora, sem volta:</b> sua conta, seus personagens e fichas, sua biblioteca de NPCs, seus convites e suas mensagens, sussurros e rolagens nas mesas em que você é jogador. Você sai de todos os aparelhos e de todas as mesas.</p>
    <div class="ms-alerta ms-alerta--auth" role="alert" id="dlg-erro" hidden>
      <svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-alerta"/></svg>
      <div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Senha atual incorreta. Nada foi apagado.</p></div>
    </div>
    <form class="ms-dialogo__form" novalidate>
      <div class="ms-campo ms-campo-senha">
        <label class="ms-campo__rotulo" for="d-senha">Senha atual</label>
        <div class="ms-campo__controle">
          <input class="ms-campo__entrada" id="d-senha" type="password" autocomplete="current-password" maxlength="200" aria-describedby="d-ajuda-senha">
          <button type="button" class="ms-campo-senha__alternar" aria-pressed="false" aria-label="Mostrar senha" aria-controls="d-senha">Mostrar</button>
        </div>
        <p class="ms-campo__dica" id="d-ajuda-senha">Sua senha atual.</p>
      </div>
      <div class="ms-campo">
        <label class="ms-campo__rotulo" for="d-excluir">Digite EXCLUIR</label>
        <div class="ms-campo__controle">
          <input class="ms-campo__entrada" id="d-excluir" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" aria-describedby="d-ajuda-excluir">
        </div>
        <p class="ms-campo__dica" id="d-ajuda-excluir">A palavra EXCLUIR, para você não excluir por engano.</p>
      </div>
      <p class="ms-falta" role="status" aria-live="polite" id="d-falta"></p>
      <div class="ms-dialogo__acoes">
        <button type="button" class="ms-btn ms-btn--48 ms-btn--secundario" autofocus data-fechar>Cancelar</button>
        <button type="submit" class="ms-btn ms-btn--48 ms-btn--destrutivo" id="d-confirmar" disabled>Excluir minha conta</button>
      </div>
    </form>
  </div>
</dialog>
"""
    jsdlg = """
  var dlg = document.getElementById('dlg');
  var saida = document.getElementById('saida');
  var senha = document.getElementById('d-senha');
  var excluir = document.getElementById('d-excluir');
  var falta = document.getElementById('d-falta');
  var btn = document.getElementById('d-confirmar');
  function val(){
    var miss = [];
    if(!senha.value) miss.push('digitar a senha atual');
    if(excluir.value.trim().toUpperCase() !== 'EXCLUIR') miss.push('digitar EXCLUIR');
    falta.textContent = miss.length ? 'Falta: ' + miss.join(' · ') + '.' : '';
    btn.disabled = miss.length > 0;
  }
  senha.addEventListener('input', val); excluir.addEventListener('input', val);
  document.getElementById('abrir').addEventListener('click', function(){ dlg.showModal(); saida.textContent = 'Diálogo aberto — foco em [Cancelar].'; });
  Array.prototype.forEach.call(dlg.querySelectorAll('[data-fechar]'), function(b){ b.addEventListener('click', function(){ dlg.close(); }); });
  dlg.addEventListener('close', function(){ saida.textContent = 'Diálogo fechado — foco devolvido ao botão que abriu.'; });
  dlg.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); saida.textContent = 'Envio simulado (componente) — nada foi apagado.'; });
  val();
"""
    open(os.path.join(out, "dialogo-excluir.html"), "w", encoding="utf-8", newline="\n").write(
        pagina("Diálogo destrutivo da conta · Mestral", dialogo, jsdlg))
    return sorted(os.listdir(out))


# ---------------------------------------------------------------------------
def main():
    p_css = build_css()
    montar_frames()
    p_idx, n = construir_catalogo()
    telas = escrever_telas()
    print("css :", p_css)
    print("html:", p_idx, f"({n} quadros)")
    print("telas:", ", ".join(telas))


if __name__ == "__main__":
    main()
