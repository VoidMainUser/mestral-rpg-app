#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
22 · Sua conta · Membros · sessão expirada · cartão OG — gerador do pacote.

  python3 ux/22-conta-membros-ui/03-dossiers/gerar_catalogo.py

Lê (somente leitura): ux/14-auth-ui/css/auth-ui.css e index.html (tokens,
sprite, estilo do catálogo), ux/16-auth-account-delete-ui/css/extensoes-ds.css,
ux/18-invite-email-ui/css/extensoes-convite.css e index.html (estilo do
catálogo). Escreve SÓ dentro de ux/22-conta-membros-ui:
  css/conta-membros-ui.css   = auth-ui.css + extensoes-ds.css + extensoes-convite.css + extensoes-conta-membros.css
  index.html                 = catálogo offline (C59–C65 + CM-01…CM-05 + CM-OG + medidas + handoff)
  telas/*.html               = amostras 1:1 standalone (?tema=claro)
  og/og-1200x630.html        = fonte do cartão OG (o PNG é exportado por medir.mjs)

Se 03-dossiers/prints/medicoes.json existir, as tabelas da seção 5 do catálogo
são preenchidas com os números medidos (Chromium/Playwright, ver medir.mjs).
"""
import html
import json
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)                      # ux/22-conta-membros-ui
UX = os.path.dirname(RAIZ)                        # ux
AUTH = os.path.join(UX, "14-auth-ui")
E2 = os.path.join(UX, "16-auth-account-delete-ui")
G2 = os.path.join(UX, "18-invite-email-ui")
PRINTS = os.path.join(AQUI, "prints")

MESA = "Crônicas do Vale"
EMAIL = "leo.andrade@exemplo.com.br"
NOME = "Léo Andrade"

NOME_LONGO = ("Léo " + "Andrade de Albuquerque dos Santos " * 4)[:80].strip()
EMAIL_LONGO = ("leo.andrade." * 16 + "x" * 254)[:254]
EMAIL_LONGO = EMAIL_LONGO[:254 - len("@exemplo.com.br")] + "@exemplo.com.br"
MESA_LONGA = ("As Crônicas Intermináveis do Vale dos Reis Esquecidos e das Sete Torres de Marfim sob a Lua de "
              "Prata, parte segunda: o retorno do corvo branco")[:120]

MEMBROS_MESTRE = [
    dict(id="leo", nome="Léo Andrade", inicial="L", papel="gm", desde="12/12/2026", personagens=[], eu=True),
    dict(id="marina", nome="Marina Costa", inicial="M", papel="player", desde="14/12/2026", personagens=["Lira"], eu=False),
    dict(id="rui", nome="Rui Alves", inicial="R", papel="player", desde="15/12/2026", personagens=[], eu=False),
    dict(id="bia", nome="Bia Nunes", inicial="B", papel="player", desde="16/12/2026", personagens=["Tomo", "Yara"], eu=False),
]
MEMBROS_JOGADOR = [
    dict(id="leo", nome="Léo Andrade", inicial="L", papel="gm", desde="12/12/2026", personagens=[], eu=False),
    dict(id="marina", nome="Marina Costa", inicial="M", papel="player", desde="14/12/2026", personagens=["Lira"], eu=True),
    dict(id="rui", nome="Rui Alves", inicial="R", papel="player", desde="15/12/2026", personagens=[], eu=False),
    dict(id="bia", nome="Bia Nunes", inicial="B", papel="player", desde="16/12/2026", personagens=["Tomo", "Yara"], eu=False),
]


# ---------------------------------------------------------------------------
# 0 · CSS do pacote
# ---------------------------------------------------------------------------
def build_css():
    base = open(os.path.join(AUTH, "css", "auth-ui.css"), encoding="utf-8").read()
    e2 = open(os.path.join(E2, "css", "extensoes-ds.css"), encoding="utf-8").read()
    g2 = open(os.path.join(G2, "css", "extensoes-convite.css"), encoding="utf-8").read()
    ext = open(os.path.join(RAIZ, "css", "extensoes-conta-membros.css"), encoding="utf-8").read()
    cab = (
        "/* =========================================================================\n"
        "   22 · Sua conta · Membros · sessão expirada · cartão OG — «Vela e tinta»\n"
        "   -------------------------------------------------------------------------\n"
        "   Fonte única de CSS deste pacote. Gerado por 03-dossiers/gerar_catalogo.py:\n"
        "     [1] ux/14-auth-ui/css/auth-ui.css  (110 tokens + C1/C2/C17/C18/C23/C24–C32)\n"
        "     [2] ux/16-auth-account-delete-ui/css/extensoes-ds.css\n"
        "         (C33–C41: moldura de conta, zona de perigo, diálogo, deltas)\n"
        "     [3] ux/18-invite-email-ui/css/extensoes-convite.css\n"
        "         (C42–C50: shell da campanha, sub-abas, selo, vazio, esqueleto, C1 perigo)\n"
        "     [4] ux/22-conta-membros-ui/css/extensoes-conta-membros.css\n"
        "         (1 token novo + C59–C65: Sua conta ampliada, selo de papel, linha de\n"
        "          membro, confirmação inline de membro, bloco sair, aviso de sessão, OG)\n"
        "   Consumido por index.html (catálogo) e telas/*.html (amostras standalone).\n"
        "   Zero hex fora dos blocos de token; zero CDN; sem fontes externas.\n"
        "   ========================================================================= */\n\n"
    )
    out = cab + base
    out += "\n\n/* =======================================================================\n   [2] EXTENSÕES DO DS — EXCLUSÃO DE CONTA (C33–C41)\n   ======================================================================= */\n\n" + e2
    out += "\n\n/* =======================================================================\n   [3] EXTENSÕES DO DS — CONVITE POR E-MAIL (C42–C50)\n   ======================================================================= */\n\n" + g2
    out += "\n\n/* =======================================================================\n   [4] EXTENSÕES DO DS — CONTA · MEMBROS · SESSÃO EXPIRADA · OG (C59–C65)\n   ======================================================================= */\n\n" + ext
    p = os.path.join(RAIZ, "css", "conta-membros-ui.css")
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
    src = open(os.path.join(G2, "index.html"), encoding="utf-8").read()
    m = re.search(r"<style>(.*?)</style>", src, re.S)
    css = m.group(1)
    return css


ESTILO_CAT = ler_estilo_catalogo()

ESTILO_CAT_EXTRA = """
/* 22 · extras do catálogo (OG + membros) */
.og-linha{ display:flex; flex-wrap:wrap; gap:20px; align-items:flex-start; margin: 8px 0 20px; }
.og-fig{ margin:0; display:flex; flex-direction:column; gap:6px; }
.og-fig figcaption{ font-family:var(--fonte-dado); font-size:11.5px; color:var(--cat-texto-3); text-transform:uppercase; letter-spacing:.05em; }
.cat-est .ms-conta__cartao{ max-width:100%; }
.cat-est .ms-membro{ width:336px; max-width:100%; }
.cat-est[data-tema="escuro"] .ms-auth, .cat-est[data-tema="claro"] .ms-auth{ min-height:0; }
.cat-etq{ display:inline-flex; align-items:center; gap:6px; min-height:28px; padding:1px 9px; border-radius:999px;
  background:var(--cat-superficie); border:1px solid var(--cat-linha); font-size:12px; color:var(--cat-texto-2); }
"""


def ico(nome, cls="ms-icone"):
    return '<svg class="' + cls + '" aria-hidden="true" focusable="false"><use href="#' + nome + '"/></svg>'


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


def topo_auth():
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


def alerta(titulo, texto, variante="", acao=None, role="alert", tabindex=True, extra_cls=""):
    cls = "ms-alerta" + (" ms-alerta--" + variante if variante else "") + ((" " + extra_cls) if extra_cls else "")
    ic = "i-alerta" if variante in ("", "erro") else ("i-check" if variante == "sucesso" else "i-info")
    ti = '<p class="ms-alerta__titulo">' + titulo + '</p>' if titulo else ""
    tx = '<p class="ms-alerta__texto' + (' ms-alerta__texto--unico' if not titulo else '') + '">' + texto + '</p>'
    ac = '<div class="ms-alerta__acao">' + acao + '</div>' if acao else ""
    tb = ' tabindex="-1"' if tabindex else ""
    return ('<div class="' + cls + '" role="' + role + '"' + tb + '>' + ico(ic, "ms-icone ms-alerta__icone") +
            '<div class="ms-alerta__corpo">' + ti + tx + ac + '</div></div>')


def btn(txt, cls="ms-btn ms-btn--secundario ms-btn--48", aria=None, dis=False, extra="", data=None, tipo="button"):
    d = " disabled" if dis else ""
    al = ' aria-label="' + esc(aria) + '"' if aria else ""
    da = ' data-acao="' + data + '"' if data else ""
    return '<button type="' + tipo + '" class="' + cls + '"' + d + al + da + extra + '>' + txt + '</button>'


# ---------------------------------------------------------------------------
# 2 · CM-01 `/conta` — Sua conta
# ---------------------------------------------------------------------------
def bloco_perigo():
    return (
        '<section class="ms-perigo" aria-labelledby="t-perigo">'
        '<h2 class="ms-perigo__titulo" id="t-perigo">' + ico("i-alerta") + ' Excluir minha conta</h2>'
        '<p class="ms-perigo__texto">Apaga sua conta, seus personagens e o que você escreveu nas mesas. '
        '<b>Não tem volta.</b></p>'
        '<a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo" href="/conta/excluir">Excluir minha conta</a>'
        '<p class="ms-perigo__nota">Antes de confirmar, mostramos exatamente o que é apagado e o que fica.</p>'
        '</section>'
    )


def rodape_legal():
    return (
        '<p class="ms-conta__rodape"><span>Privacidade:</span>'
        '<a class="ms-btn-link ms-btn-link--sm" href="/privacidade">Política de Privacidade</a>'
        '<span aria-hidden="true">·</span>'
        '<a class="ms-btn-link ms-btn-link--sm" href="/termos">Termos de Serviço</a></p>'
    )


def conf_sair_fila(n=2, uid="a", modo="foco"):
    """C62 variant — confirmação inline de sair da conta quando há fila (ED/ F-04)."""
    if n == 1:
        txt = "Você tem 1 item ainda não enviado. Ele será perdido ao sair."
    else:
        txt = "Você tem " + str(n) + " itens ainda não enviados. Eles serão perdidos ao sair."
    foco = ' is-foco' if modo == "foco" else ""
    canc = btn("Cancelar", "ms-btn ms-btn--secundario" + foco, data="cancelar-sair")
    return (
        '<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="t-conf-sair-' + uid + '">'
        '<h3 class="ms-memb-conf__titulo" id="t-conf-sair-' + uid + '">Confirmar saída</h3>'
        '<p class="ms-memb-conf__texto">' + txt + '</p>'
        '<div class="ms-memb-conf__acoes">' + canc +
        btn("Sair mesmo assim", "ms-btn ms-btn--perigo ms-btn--48", data="confirmar-sair") +
        '</div></div>'
    )


def cm01(estado="padrao", uid="c1"):
    """CM-01 `/conta` ampliada. estado: padrao | so-google | so-google-sem | so-senha | sair-fila |
    carregando | erro | erro-sair | offline | erro-429 | longos | sucesso."""
    conta = "padrao"
    for k in ("so-google", "so-google-sem", "so-senha"):
        if estado == k:
            conta = k
    nome, email = NOME, EMAIL
    if estado == "longos":
        nome, email = NOME_LONGO, EMAIL_LONGO

    if conta == "so-google":
        como = "Você entra com o Google."
        senha_txt = ("Sua conta entra pelo Google e ainda não tem senha. Você pode criar uma para entrar também "
                     "com e-mail e senha.")
        senha_acao = '<a class="ms-btn ms-btn--48 ms-btn--secundario" href="/conta/definir-senha">Definir senha</a>'
    elif conta == "so-google-sem":
        como = "Você entra com o Google."
        senha_txt = "Sua conta entra pelo Google e ainda não tem senha."
        senha_acao = ""
    elif conta == "so-senha":
        como = "Você entra com e-mail e senha."
        senha_txt = "Para trocar a sua senha, confirme a atual e escolha a nova."
        senha_acao = '<a class="ms-btn ms-btn--48 ms-btn--secundario" href="/trocar-senha">Trocar senha</a>'
    else:
        como = "Você entra com e-mail e senha e com o Google."
        senha_txt = "Para trocar a sua senha, confirme a atual e escolha a nova."
        senha_acao = '<a class="ms-btn ms-btn--48 ms-btn--secundario" href="/trocar-senha">Trocar senha</a>'

    voltar = ('<a class="ms-btn-link ms-conta__voltar" href="/campanhas">' + ico("i-seta-esquerda") +
              ' Minhas campanhas</a>')
    cabeca = ('<div class="ms-conta__cabeca"><p class="ms-auth__kicker">Sua conta</p>'
              '<h1 class="ms-auth__titulo" tabindex="-1">Sua conta</h1></div>')

    aviso_topo = ""
    corpo = ""
    if estado == "sucesso":
        aviso_topo = alerta("", "Senha criada. Agora você também entra com e-mail e senha.",
                            variante="sucesso", role="status", tabindex=False)
    if estado == "carregando":
        corpo = (cabeca +
            '<div class="ms-conta-esq" role="status" aria-busy="true">'
            '<span class="ms-sr">Carregando sua conta</span>'
            '<div class="ms-conta-esq__linha" aria-hidden="true">'
            '<span class="ms-esqueleto ms-conta-esq__bolha"></span>'
            '<div style="flex:1 1 auto;display:flex;flex-direction:column;gap:8px">'
            '<span class="ms-esqueleto ms-esqueleto--texto" style="width:56%"></span>'
            '<span class="ms-esqueleto ms-esqueleto--curto" style="width:34%"></span></div></div>'
            '<span class="ms-esqueleto ms-conta-esq__bloco" aria-hidden="true"></span>'
            '<span class="ms-esqueleto ms-conta-esq__bloco" aria-hidden="true"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto" aria-hidden="true"></span>'
            '<span class="ms-esqueleto ms-esqueleto--botao" aria-hidden="true"></span>'
            '</div>'
        )
    elif estado in ("erro", "offline", "erro-429"):
        if estado == "erro":
            corpo = cabeca + alerta("Não consegui abrir sua conta", "Tente de novo em instantes.",
                                    acao=btn("Tentar de novo", "ms-btn ms-btn--secundario ms-btn--48"))
        elif estado == "offline":
            corpo = cabeca + alerta("", "Abrir sua conta precisa de conexão.", variante="aviso",
                                    acao=btn("Tentar de novo", "ms-btn ms-btn--secundario ms-btn--48"))
        else:
            corpo = cabeca + alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.",
                                    acao=btn("Tentar de novo", "ms-btn ms-btn--secundario ms-btn--48", dis=True))
    else:
        sec_email = (
            '<section class="ms-conta-sec" aria-labelledby="t-email-' + uid + '">'
            '<h2 class="ms-conta-sec__titulo" id="t-email-' + uid + '">Seu e-mail</h2>'
            '<p class="ms-conta__email" data-readonly="true">' + esc(email) + '</p>'
            '<p class="ms-nota">Ainda não dá para trocar o e-mail aqui.</p>'
            '</section>'
        )
        sec_como = (
            '<section class="ms-conta-sec" aria-labelledby="t-como-' + uid + '">'
            '<h2 class="ms-conta-sec__titulo" id="t-como-' + uid + '">Como você entra</h2>'
            '<p class="ms-conta-sec__texto">' + como + '</p>'
            '</section>'
        )
        sec_senha = (
            '<section class="ms-conta-sec" aria-labelledby="t-senha-' + uid + '">'
            '<h2 class="ms-conta-sec__titulo" id="t-senha-' + uid + '">Senha</h2>'
            '<p class="ms-conta-sec__texto">' + senha_txt + '</p>' + senha_acao +
            '</section>'
        )
        if estado == "sair-fila":
            sair_corpo = conf_sair_fila(2, uid, "foco")
        elif estado == "erro-sair":
            sair_corpo = (alerta("", "Não foi possível sair agora. Nada mudou. Tente de novo.",
                                  acao=btn("Tentar de novo", "ms-btn ms-btn--secundario ms-btn--48",
                                           data="sair-tentar-de-novo"), extra_cls="")
                          + '<a class="ms-btn ms-btn--48 ms-btn--secundario" href="/entrar?motivo=saiu">Sair</a>')
        else:
            sair_corpo = '<a class="ms-btn ms-btn--48 ms-btn--secundario" href="/entrar?motivo=saiu">Sair</a>'
        sec_sair = (
            '<section class="ms-conta-sec" aria-labelledby="t-sair-' + uid + '">'
            '<h2 class="ms-conta-sec__titulo" id="t-sair-' + uid + '">Sair</h2>'
            '<p class="ms-conta-sec__texto">Você sai neste aparelho. O que estava guardado para ler offline é apagado.</p>'
            + sair_corpo + '</section>'
        )
        corpo = (
            '<div class="ms-conta-grade">'
            '<div class="ms-conta-grade__col">'
            + cabeca +
            '<div class="ms-conta-id">'
            '<span class="ms-conta-id__avatar" aria-hidden="true">' + esc(nome[:1]) + '</span>'
            '<div><p class="ms-conta-id__nome">' + esc(nome) + '</p></div></div>'
            + sec_email +
            '</div>'
            '<div class="ms-conta-grade__col">' + sec_como + sec_senha + sec_sair + '</div>'
            '</div>'
            + bloco_perigo()
        )

    return (
        '<div class="ms-auth ms-conta ms-conta--ampla" data-tela="CM-01">' + topo_auth() +
        '<main class="ms-auth__principal"><div class="ms-auth__cartao ms-conta__cartao">' + marca_cartao() +
        voltar + aviso_topo + corpo + rodape_legal() +
        '</div></main></div>'
    )


# ---------------------------------------------------------------------------
# 3 · CM-02 `/conta/definir-senha`
# ---------------------------------------------------------------------------
def cm02(estado="padrao", uid="d1"):
    """estado: padrao | vazio | curta | enviando | ja-tem-senha | erro-429 | erro-5xx | offline |
    carregando | longos."""
    voltar = ('<a class="ms-btn-link ms-conta__voltar" href="/conta">' + ico("i-seta-esquerda") + ' Sua conta</a>')
    nome = NOME_LONGO if estado == "longos" else NOME
    cabeca = (
        '<div class="ms-conta__cabeca"><p class="ms-auth__kicker">Sua conta · ' + esc(nome) + '</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Definir senha</h1></div>'
    )
    corpo = ""
    if estado == "carregando":
        corpo = (cabeca +
            '<div class="ms-conta-esq" role="status" aria-busy="true">'
            '<span class="ms-sr">Carregando sua conta</span>'
            '<span class="ms-esqueleto ms-esqueleto--texto" aria-hidden="true"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto-2" aria-hidden="true"></span>'
            '<span class="ms-esqueleto ms-conta-esq__bloco" aria-hidden="true"></span>'
            '<span class="ms-esqueleto ms-esqueleto--botao" aria-hidden="true"></span>'
            '</div>'
        )
    elif estado == "ja-tem-senha":
        corpo = (
            cabeca +
            '<p class="ms-auth__apoio">Esta conta já tem senha. Para trocar, use «Trocar senha».</p>'
            '<div class="ms-conta-sec__acoes"><a class="ms-btn ms-btn--48 ms-btn--secundario ms-btn--bloco" '
            'href="/trocar-senha">Ir para Trocar senha</a></div>'
        )
    else:
        apoio = ('<p class="ms-auth__apoio">Sua conta entra pelo Google. Crie uma senha para entrar também com '
                 'e-mail e senha. O Google continua funcionando.</p>')
        erro_campo = ""
        inv = ""
        desc = "dica-nova-senha-" + uid
        alerta_geral = ""
        busy = ""
        dis = ""
        btn_txt = "Salvar senha"
        btn_cls = "ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco"
        valor = ""
        if estado == "vazio":
            erro_campo = '<p class="ms-campo__erro" id="erro-nova-senha-' + uid + '">' + ico("i-alerta") + 'Digite uma senha.</p>'
            inv = ' aria-invalid="true"'
            desc = "dica-nova-senha-" + uid + " erro-nova-senha-" + uid
        elif estado == "curta":
            erro_campo = ('<p class="ms-campo__erro" id="erro-nova-senha-' + uid + '">' + ico("i-alerta") +
                          'A senha precisa de pelo menos 10 caracteres.</p>')
            inv = ' aria-invalid="true"'
            desc = "dica-nova-senha-" + uid + " erro-nova-senha-" + uid
            valor = "curta123"
        elif estado == "enviando":
            busy = ' aria-busy="true"'
            dis = " disabled"
            btn_cls += " is-carregando"
            btn_txt = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Salvando…</span>'
            valor = "uma frase longa de senha"
        elif estado == "erro-429":
            alerta_geral = alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.", extra_cls="ms-alerta--auth")
            valor = "uma frase longa de senha"
        elif estado == "erro-5xx":
            alerta_geral = alerta("", "Não consegui salvar a senha agora. Nada mudou. Tente de novo.",
                                  extra_cls="ms-alerta--auth")
            valor = "uma frase longa de senha"
        elif estado == "offline":
            alerta_geral = alerta("", "Definir senha precisa de conexão.", variante="aviso", role="status",
                                  tabindex=False, extra_cls="ms-alerta--auth")
            valor = "uma frase longa de senha"
        corpo = (
            cabeca + apoio + alerta_geral +
            '<form class="ms-auth__form" novalidate' + busy + '>'
            '<div class="ms-campo ms-campo-senha' + (' ms-campo--erro' if erro_campo else '') + '">'
            '<label class="ms-campo__rotulo" for="f-nova-senha-' + uid + '">Nova senha</label>'
            '<div class="ms-campo__controle">'
            '<input class="ms-campo__entrada" id="f-nova-senha-' + uid + '" name="novaSenha" type="password" '
            'autocomplete="new-password" minlength="10" maxlength="200" enterkeyhint="send" '
            'aria-describedby="' + desc + '"' + inv + dis + ' value="' + esc(valor) + '">'
            '<button type="button" class="ms-campo-senha__alternar" aria-pressed="false" '
            'aria-label="Mostrar senha" aria-controls="f-nova-senha-' + uid + '"' + dis + '>Mostrar</button>'
            '</div>'
            '<p class="ms-campo__dica" id="dica-nova-senha-' + uid + '">Pelo menos 10 caracteres. Pode ser uma frase.</p>'
            + erro_campo + '</div>'
            + btn(btn_txt, btn_cls, tipo="submit", dis=bool(dis)) +
            '</form>'
        )
    return (
        '<div class="ms-auth ms-conta" data-tela="CM-02">' + topo_auth() +
        '<main class="ms-auth__principal"><div class="ms-auth__cartao ms-conta__cartao">' + marca_cartao() +
        voltar + corpo + '</div></main></div>'
    )


# ---------------------------------------------------------------------------
# 4 · Campanha → Membros (CM-03 mestre / CM-04 jogador)
# ---------------------------------------------------------------------------
def cab_campanha(papel="gm", subabas=True, ativa="membros", mesa=MESA):
    rot_papel = "Mestre" if papel == "gm" else "Jogador"
    h = (
        '<header class="ms-cab">'
        '<a class="ms-btn ms-btn--terciario ms-cab__voltar" href="/campanhas">' +
        ico("i-seta-esquerda") + 'Campanhas</a>'
        '<div class="ms-cab__titulo"><b>' + esc(mesa) + '</b><small>' + rot_papel + '</small></div>'
        '<button type="button" class="ms-btn ms-btn--icone ms-btn--terciario ms-cab__ajuda" aria-label="Ajuda">' +
        ico("i-ajuda") + '</button>'
        '</header>'
    )
    faixa = (
        '<div class="ms-cab__faixa"><p class="ms-cab__secao">' + ico("i-engrenagem") + 'Campanha</p>'
    )
    if subabas:
        itens = [("membros", "Membros"), ("convites", "Convites"), ("ajustes", "Ajustes")]
        tabs = "".join(
            '<button type="button" role="tab" class="ms-subaba" aria-selected="' +
            ('true' if k == ativa else 'false') + '"' + ('' if k == ativa else ' tabindex="-1"') +
            '>' + n + '</button>'
            for k, n in itens
        )
        faixa += '<div class="ms-subabas" role="tablist" aria-label="Seções da campanha">' + tabs + '</div>'
    faixa += '</div>'
    return h + faixa


def moldura_campanha(conteudo, tela, papel="gm", subabas=True, mesa=MESA):
    return (
        '<div class="ms-campanha" data-tela="' + tela + '">' + cab_campanha(papel, subabas, "membros", mesa) +
        '<main class="ms-conteudo"><div class="ms-conteudo__col">' + conteudo + '</div></main></div>'
    )


def personagens_txt(p):
    if not p:
        return ""
    if len(p) == 1:
        return "Personagem: " + p[0]
    return "Personagens: " + ", ".join(p[:-1]) + " e " + p[-1]


def def_selo_arquivada():
    return '<span class="ms-selo ms-papel ms-papel--arquivada">Arquivada</span>'


def selo_papel(papel):
    if papel == "gm":
        return '<span class="ms-selo ms-papel ms-papel--mestre">Mestre</span>'
    return ''


def frase_personagens_confirm(m):
    p = m["personagens"]
    if len(p) == 1:
        return ("O personagem " + esc(p[0]) + " fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.")
    if len(p) == 2:
        return ("Os personagens " + esc(p[0]) + " e " + esc(p[1]) + " ficam na mesa: você continua vendo as fichas "
                "e pode apagá-las em Ficha.")
    if len(p) >= 3:
        return ("Os personagens " + esc(p[0]) + ", " + esc(p[1]) + " e mais " + str(len(p) - 2) +
                " ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.")
    return ""


def frase_personagens_sair(m):
    p = m["personagens"]
    if len(p) == 1:
        return ("Seu personagem " + esc(p[0]) + " fica na mesa — você não vai poder editá-lo; o mestre continua "
                "vendo a ficha e pode apagá-la.")
    if len(p) == 2:
        return ("Seus personagens " + esc(p[0]) + " e " + esc(p[1]) + " ficam na mesa — você não vai poder editá-los; "
                "o mestre continua vendo as fichas e pode apagá-las.")
    if len(p) >= 3:
        return ("Seus personagens " + esc(p[0]) + ", " + esc(p[1]) + " e mais " + str(len(p) - 2) +
                " ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.")
    return ""


def conf_remover(m, uid, variante="normal", selo_arq=""):
    """variante: normal | removendo | erro-404 | erro-403 | erro-429 | erro-offline | erro-5xx.
    selo_arq: selo «Arquivada» no topo do grupo (DM-07 ramo (a))."""
    tid = "t-conf-rem-" + m["id"] + "-" + uid
    paras = ['<p class="ms-memb-conf__texto">' + esc(m["nome"]) + ' perde o acesso a esta mesa agora.</p>']
    fp = frase_personagens_confirm(m)
    if fp:
        paras.append('<p class="ms-memb-conf__texto">' + fp + '</p>')
    paras.append('<p class="ms-memb-conf__texto">As mensagens e rolagens que ' + esc(m["nome"]) +
                 ' já mandou ficam no feed.</p>')
    paras.append('<p class="ms-memb-conf__texto">Para voltar, só com um convite novo.</p>')
    erro = ""
    busy = False
    dis = ""
    txt_acao = "Remover da mesa"
    if variante == "removendo":
        busy = True
        dis = " disabled"
        txt_acao = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Removendo…</span>'
    elif variante == "erro-404":
        erro = alerta("", "Essa pessoa já não está na mesa. A lista foi atualizada.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-403":
        erro = alerta("", "Só o mestre da mesa faz isso.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-429":
        erro = alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-offline":
        erro = alerta("", "Remover precisa de conexão. Nada mudou.", variante="aviso", role="alert",
                      extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-5xx":
        erro = alerta("", "Não consegui remover " + esc(m["nome"]) + " agora. Nada mudou. Tente de novo.",
                      extra_cls="ms-memb-conf__alerta")
    cls_acao = "ms-btn ms-btn--destrutivo ms-btn--48" + (" is-carregando" if busy else "")
    return (
        '<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="' + tid + '">'
        + selo_arq
        + '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Remover ' + esc(m["nome"]) + ' da mesa?</h3>'
        + "".join(paras) + erro +
        '<div class="ms-memb-conf__acoes">' + btn("Cancelar", "ms-btn ms-btn--secundario", data="cancelar") +
        btn(txt_acao, cls_acao, dis=busy, data="confirmar-remover") +
        '</div></div>'
    )


def conf_transferir(m, uid, variante="normal", selo_arq=""):
    """variante: normal | marcado | transferindo | erro-404 | erro-403 | erro-429 | erro-offline | erro-5xx.
    selo_arq: selo «Arquivada» no topo do grupo (DM-07 ramo (a))."""
    tid = "t-conf-tra-" + m["id"] + "-" + uid
    cid = "chk-sair-" + uid
    erro = ""
    busy = False
    dis = ""
    txt_acao = "Transferir mestre"
    checked = ' checked' if variante == "marcado" else ''
    if variante == "transferindo":
        busy = True
        dis = " disabled"
        txt_acao = ('<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>'
                    'Transferindo…</span>')
    elif variante == "erro-404":
        erro = alerta("", "Essa pessoa já não está na mesa. A lista foi atualizada.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-403":
        erro = alerta("", "Você não é mais o mestre desta mesa.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-429":
        erro = alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-offline":
        erro = alerta("", "Transferir precisa de conexão. Nada mudou.", variante="aviso", role="alert",
                      extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-5xx":
        erro = alerta("", "Não consegui transferir agora. Nada mudou. Tente de novo.", extra_cls="ms-memb-conf__alerta")
    cls_acao = "ms-btn ms-btn--primario ms-btn--48" + (" is-carregando" if busy else "")
    return (
        '<div class="ms-memb-conf ms-memb-conf--transferir" role="group" aria-labelledby="' + tid + '">'
        + selo_arq
        + '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Transferir mestre para ' + esc(m["nome"]) + '?</h3>'
        '<p class="ms-memb-conf__texto">' + esc(m["nome"]) + ' passa a ser o mestre desta mesa e ganha as ações de '
        'mestre: convidar, remover e ajustes.</p>'
        '<p class="ms-memb-conf__texto">Você passa a ser jogador e continua na mesa. Seus personagens continuam seus.</p>'
        + erro +
        '<label class="ms-conf-check" for="' + cid + '">'
        '<input type="checkbox" class="ms-conf-check__entrada" id="' + cid + '" name="sairDepois" '
        'aria-describedby="ajuda-sair-' + uid + '"' + checked + dis + '>'
        '<span class="ms-conf-check__marca" aria-hidden="true"></span>'
        '<span class="ms-conf-check__texto">Sair da mesa depois de transferir'
        '<small id="ajuda-sair-' + uid + '">Seus personagens e as suas mensagens ficam na mesa.</small></span></label>'
        '<div class="ms-memb-conf__acoes">' + btn("Cancelar", "ms-btn ms-btn--secundario", data="cancelar") +
        btn(txt_acao, cls_acao, dis=busy, data="confirmar-transferir") +
        '</div></div>'
    )


def membro_linha(m, uid, acoes=True, dis=False, painel=None, sufixo_nota=None, selo_arq=False):
    """Linha de membro (C61). painel: html do bloco C62 no lugar das ações."""
    nome = esc(m["nome"]) + (" (você)" if m.get("eu") else "")
    if m["papel"] == "gm":
        meta = "Mestre · desde " + m["desde"]
    else:
        meta = "Jogador · desde " + m["desde"]
    if selo_arq:
        meta += " · Arquivada"
    p_txt = personagens_txt(m["personagens"])
    pers = '<p class="ms-membro__personagens">' + esc(p_txt) + '</p>' if p_txt else ""
    botoes = ""
    if acoes and m["papel"] == "player" and painel is None:
        d = " disabled" if dis else ""
        botoes = (
            '<div class="ms-membro__acoes">'
            '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48" aria-label="Transferir mestre para ' +
            esc(m["nome"]) + '" data-acao="transferir" data-membro="' + m["id"] + '"' + d + '>Transferir mestre</button>'
            '<button type="button" class="ms-btn ms-btn--perigo ms-btn--48" aria-label="Remover ' + esc(m["nome"]) +
            ' da mesa" data-acao="remover" data-membro="' + m["id"] + '"' + d + '>Remover</button>'
            '</div>'
        )
    return (
        '<li class="ms-membro" data-membro="' + m["id"] + '" data-papel="' + m["papel"] + '">'
        '<div class="ms-membro__topo">'
        '<span class="ms-membro__avatar" aria-hidden="true">' + esc(m["inicial"]) + '</span>'
        '<div class="ms-membro__quem"><p class="ms-membro__nome">' + nome + '</p>'
        '<p class="ms-membro__meta">' + meta + '</p></div>' + selo_papel(m["papel"]) +
        '</div>' + pers + botoes + (painel or '') + '</li>'
    )


def bloco_sair_mestre(uid, variante="com-jogadores"):
    """C63 — mestre: texto sem botão (com jogadores) / texto + [Abrir Ajustes] (único)."""
    if variante == "unico":
        txt = ("Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de "
               "mestre — precisa de outra pessoa na mesa — ou exclua a campanha.")
        acao = '<div class="ms-memb-sair__acoes"><a class="ms-btn ms-btn--secundario ms-btn--48" ' \
               'href="/c/1/campanha/ajustes">Abrir Ajustes</a></div>'
    else:
        txt = ("Você é o mestre desta mesa. Para sair, primeiro transfira o papel de mestre — toque em "
               "«Transferir mestre» ao lado do nome de quem fica no seu lugar.")
        acao = ""
    return (
        '<section class="ms-memb-sair" aria-labelledby="t-sair-mesa-' + uid + '">'
        '<h2 class="ms-memb-sair__titulo" id="t-sair-mesa-' + uid + '">Sair da mesa</h2>'
        '<p class="ms-memb-sair__texto">' + txt + '</p>' + acao + '</section>'
    )


def bloco_sair_jogador(m, uid, variante="normal", mesa=MESA):
    """C63 (jogador). variante: normal | confirmando | saindo | erro-409 | erro-404 | erro-429 | erro-offline | erro-5xx."""
    tid = "t-sair-campanha-" + uid
    fp = frase_personagens_sair(m)
    if fp:
        texto = ("Você deixa de ver esta mesa e de receber as mensagens dela. " + fp +
                 " As mensagens e rolagens que você já mandou ficam no feed. Se voltar com um convite novo, usando a "
                 "mesma conta, seus personagens voltam a ser seus.")
    else:
        texto = ("Você deixa de ver esta mesa e de receber as mensagens dela. As mensagens e rolagens que você já "
                 "mandou ficam no feed. Para voltar, precisa de um convite novo.")
    erro = ""
    if variante == "erro-409":
        erro = alerta("", "Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.",
                      extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-404":
        erro = alerta("", "Você já não está nesta mesa.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-429":
        erro = alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.", extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-offline":
        erro = alerta("", "Sair precisa de conexão. Nada mudou.", variante="aviso", role="alert",
                      extra_cls="ms-memb-conf__alerta")
    elif variante == "erro-5xx":
        erro = alerta("", "Não consegui sair agora. Nada mudou. Tente de novo.", extra_cls="ms-memb-conf__alerta")

    if variante in ("normal", "erro-409", "erro-404", "erro-429", "erro-offline", "erro-5xx"):
        acao = ('<div class="ms-memb-sair__acoes">'
                '<button type="button" class="ms-btn ms-btn--perigo ms-btn--48" data-acao="sair-campanha">'
                'Sair da campanha</button></div>')
        painel = erro if erro else ""
    elif variante == "confirmando":
        acao = ""
        paras = ['<p class="ms-memb-conf__texto">Você perde o acesso agora.</p>']
        if fp:
            paras.append('<p class="ms-memb-conf__texto">' + fp + '</p>')
        paras.append('<p class="ms-memb-conf__texto">As mensagens e rolagens que você já mandou ficam no feed.</p>')
        paras.append('<p class="ms-memb-conf__texto">Para voltar, precisa de um convite novo — se voltar com a mesma '
                     'conta, seus personagens voltam a ser seus.</p>')
        painel = (
            '<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="' + tid + '">'
            '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Sair de «' + esc(mesa) + '»?</h3>'
            + "".join(paras) +
            '<div class="ms-memb-conf__acoes">' + btn("Cancelar", "ms-btn ms-btn--secundario", data="cancelar-sair") +
            btn("Sair da campanha", "ms-btn ms-btn--destrutivo ms-btn--48", data="confirmar-sair-campanha") +
            '</div></div>'
        )
    else:  # saindo
        acao = ""
        painel = (
            '<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="' + tid + '">'
            '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Sair de «' + esc(mesa) + '»?</h3>'
            '<p class="ms-memb-conf__texto">Você perde o acesso agora.</p>'
            '<div class="ms-memb-conf__acoes">' +
            btn("Cancelar", "ms-btn ms-btn--secundario", dis=True) +
            btn('<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Saindo…</span>',
                "ms-btn ms-btn--destrutivo ms-btn--48 is-carregando", dis=True) +
            '</div></div>'
        )
    return (
        '<section class="ms-memb-sair" aria-labelledby="t-sair-camp-' + uid + '">'
        '<h2 class="ms-memb-sair__titulo" id="t-sair-camp-' + uid + '">Sair da campanha</h2>'
        '<p class="ms-memb-sair__texto">' + texto + '</p>'
        '<p class="ms-memb-sair__nota">Você continua com a sua conta — isto só sai desta mesa.</p>'
        + painel + acao + '</section>'
    )


def cabeca_membros(n=4, m=3, mesa=None, arquivada=False):
    meta = (str(n) + ' membros · 1 mestre · ' + str(m) + ' jogadores')
    if arquivada:
        meta += ' · Arquivada'
    return (
        '<div class="ms-pagina__cabeca"><p class="ms-pagina__kicker">Campanha · Membros</p>'
        '<h1 class="ms-pagina__titulo" tabindex="-1">Membros</h1>'
        '<p class="ms-pagina__meta">' + meta + '</p></div>'
    )


def cm03(estado="padrao", uid="m3"):
    """CM-03 Membros (mestre). estado: padrao | confirmar-remover | confirmar-remover-2p |
    confirmar-remover-3p | removendo |
    erro-remover-404 | erro-remover-5xx | confirmar-transferir | transferir-marcado | transferindo |
    erro-transferir-403 | erro-transferir-offline | sucesso-remover | sucesso-remover-2p |
    sucesso-remover-0p | arquivada | arquivada-confirmar | vazio | carregando | erro-carga |
    offline | erro-429 | longos | mestre-unico."""
    membros = [dict(x) for x in MEMBROS_MESTRE]
    mesa = MESA
    if estado == "longos":
        membros[0]["nome"] = NOME_LONGO
        membros[1]["nome"] = "Marina Costa de Albuquerque dos Santos e Vasconcelos"[:80]
        mesa = MESA_LONGA
        membros[2]["personagens"] = ["Lira", "Tomo"]

    topo = cabeca_membros(len(membros), 3)
    alerta_topo = ""
    lista = ""
    bloco = ""
    cab_acoes = ""
    pode_convidar = estado not in ("carregando", "erro-carga", "offline", "vazio", "mestre-unico")

    if estado == "carregando":
        lista = (
            '<div class="ms-membros-esq" role="status" aria-busy="true">'
            '<p class="ms-membros-esq__texto">Carregando os membros</p>'
            '<ul class="ms-membros-esq__lista" aria-hidden="true">' +
            ('<li class="ms-membro ms-membro--esq"><span class="ms-esqueleto ms-esqueleto--texto" style="width:46%"></span>'
             '<span class="ms-esqueleto ms-esqueleto--curto" style="width:30%"></span></li>') * 5 +
            '</ul></div>'
        )
        topo = cabeca_membros()
    elif estado == "erro-carga":
        topo = cabeca_membros()
        bloco = (
            '<div class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
            '<span class="ms-vazio__icone" aria-hidden="true">' + ico("i-alerta") + '</span>'
            '<h3 class="ms-vazio__titulo">Não consegui carregar os membros.</h3>'
            '<p class="ms-vazio__texto">Tente de novo em instantes.</p>'
            + btn("Tentar de novo", "ms-btn ms-btn--secundario ms-btn--48") + '</div></div>'
        )
    elif estado == "mestre-unico":
        so = [membros[0]]
        membros = so
        topo = cabeca_membros(1, 0)
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=False) for x in membros) + '</ul>'
        vazio = (
            '<div class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
            '<span class="ms-vazio__icone" aria-hidden="true">' + ico("i-grupo") + '</span>'
            '<h3 class="ms-vazio__titulo">Convide seus jogadores para a mesa</h3>'
            '<p class="ms-vazio__texto">O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.</p>'
            + btn("Ir para Convites", "ms-btn ms-btn--primario ms-btn--48") + '</div></div>'
        )
        bloco = vazio + bloco_sair_mestre(uid, "unico")
    elif estado == "vazio":
        topo = cabeca_membros(1, 0)
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + membro_linha(membros[0], uid, acoes=False) + '</ul>'
        bloco = (
            '<div class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
            '<span class="ms-vazio__icone" aria-hidden="true">' + ico("i-grupo") + '</span>'
            '<h3 class="ms-vazio__titulo">Convide seus jogadores para a mesa</h3>'
            '<p class="ms-vazio__texto">O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.</p>'
            + btn("Ir para Convites", "ms-btn ms-btn--primario ms-btn--48") + '</div></div>'
        )
    elif estado == "offline":
        alerta_topo = alerta("", "Sem conexão: esta é a última lista guardada no aparelho. Remover, transferir e sair "
                                 "precisam de conexão.", variante="aviso", role="status", tabindex=False)
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=True, dis=True) for x in membros) + '</ul>'
        bloco = bloco_sair_mestre(uid, "com-jogadores")
        cab_acoes = ('<div class="ms-membros-cab"><a class="ms-btn ms-btn--secundario ms-btn--48" '
                     'href="/c/1/campanha/convites" aria-disabled="true">Ir para Convites</a></div>')
    else:
        # lista com a variante pedida
        if estado == "sucesso-remover":
            alerta_topo = alerta("", "Marina Costa não está mais na mesa. O personagem fica na mesa.",
                                 variante="sucesso", role="status", tabindex=False)
            membros = [x for x in membros if x["id"] != "marina"]
            topo = cabeca_membros(len(membros), 2)
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid) for x in membros) + '</ul>'
        elif estado == "sucesso-remover-2p":
            alerta_topo = alerta("", "Bia Nunes não está mais na mesa. Os personagens ficam na mesa.",
                                 variante="sucesso", role="status", tabindex=False)
            membros = [x for x in membros if x["id"] != "bia"]
            topo = cabeca_membros(len(membros), 2)
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid) for x in membros) + '</ul>'
        elif estado == "sucesso-remover-0p":
            alerta_topo = alerta("", "Rui Alves não está mais na mesa.",
                                 variante="sucesso", role="status", tabindex=False)
            membros = [x for x in membros if x["id"] != "rui"]
            topo = cabeca_membros(len(membros), 2)
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid) for x in membros) + '</ul>'
        elif estado in ("confirmar-remover", "removendo", "erro-remover-404", "erro-remover-5xx"):
            v = {"confirmar-remover": "normal", "removendo": "removendo", "erro-remover-404": "erro-404",
                 "erro-remover-5xx": "erro-5xx"}[estado]
            paineis = {}
            for x in membros:
                if x["id"] == "marina":
                    paineis[x["id"]] = conf_remover(x, uid, v)
            if estado == "erro-remover-404":
                alerta_topo = alerta("", "Essa pessoa já não está na mesa. A lista foi atualizada.",
                                     variante="aviso", role="status", tabindex=False)
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid, painel=paineis.get(x["id"])) for x in membros) + '</ul>'
        elif estado == "confirmar-remover-2p":
            paineis = {}
            for x in membros:
                if x["id"] == "bia":
                    paineis[x["id"]] = conf_remover(x, uid, "normal")
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid, painel=paineis.get(x["id"])) for x in membros) + '</ul>'
        elif estado == "confirmar-remover-3p":
            for x in membros:
                if x["id"] == "bia":
                    x["personagens"] = ["Tomo", "Yara", "Nilo"]
            topo = cabeca_membros(len(membros), 3)
            paineis = {}
            for x in membros:
                if x["id"] == "bia":
                    paineis[x["id"]] = conf_remover(x, uid, "normal")
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid, painel=paineis.get(x["id"])) for x in membros) + '</ul>'
        elif estado == "arquivada":
            topo = cabeca_membros(len(membros), 3, arquivada=True)
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid, selo_arq=True) for x in membros) + '</ul>'
        elif estado == "arquivada-confirmar":
            topo = cabeca_membros(len(membros), 3, arquivada=True)
            paineis = {}
            for x in membros:
                if x["id"] == "marina":
                    paineis[x["id"]] = conf_remover(x, uid, "normal", selo_arq=def_selo_arquivada())
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid, painel=paineis.get(x["id"]), selo_arq=True) for x in membros) + '</ul>'
        elif estado in ("confirmar-transferir", "transferir-marcado", "transferindo", "erro-transferir-403",
                        "erro-transferir-offline", "erro-429"):
            v = {"confirmar-transferir": "normal", "transferir-marcado": "marcado", "transferindo": "transferindo",
                 "erro-transferir-403": "erro-403", "erro-transferir-offline": "erro-offline",
                 "erro-429": "erro-429"}[estado]
            paineis = {}
            for x in membros:
                if x["id"] == "marina":
                    paineis[x["id"]] = conf_transferir(x, uid, v)
            if estado == "erro-429":
                alerta_topo = alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.", variante="aviso",
                                     role="status", tabindex=False)
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid, painel=paineis.get(x["id"])) for x in membros) + '</ul>'
        else:  # padrao / longos
            lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
                membro_linha(x, uid) for x in membros) + '</ul>'
        bloco = bloco_sair_mestre(uid, "com-jogadores")

    if pode_convidar:
        cab_acoes = ('<div class="ms-membros-cab"><a class="ms-btn ms-btn--secundario ms-btn--48" '
                     'href="/c/1/campanha/convites">Ir para Convites</a></div>')
    conteudo = topo + alerta_topo + cab_acoes + lista + bloco
    return moldura_campanha(conteudo, "CM-03", "gm", True, mesa)


def cm04(estado="padrao", uid="m4"):
    """CM-04 Membros (jogador). estado: padrao | confirmando | confirmando-3p | saindo | erro-409 |
    erro-429 | erro-5xx |
    offline | arquivada | longos | carregando | erro-carga."""
    membros = [dict(x) for x in MEMBROS_JOGADOR]
    eu = membros[1]
    topo = cabeca_membros(len(membros), 3)
    alerta_topo = ""
    lista = ""
    bloco = ""
    if estado == "carregando":
        topo = cabeca_membros()
        lista = (
            '<div class="ms-membros-esq" role="status" aria-busy="true">'
            '<p class="ms-membros-esq__texto">Carregando os membros</p>'
            '<ul class="ms-membros-esq__lista" aria-hidden="true">' +
            ('<li class="ms-membro ms-membro--esq"><span class="ms-esqueleto ms-esqueleto--texto" style="width:46%"></span>'
             '<span class="ms-esqueleto ms-esqueleto--curto" style="width:30%"></span></li>') * 5 +
            '</ul></div>'
        )
    elif estado == "erro-carga":
        topo = cabeca_membros()
        bloco = (
            '<div class="ms-cartao"><div class="ms-vazio ms-vazio--compacto">'
            '<span class="ms-vazio__icone" aria-hidden="true">' + ico("i-alerta") + '</span>'
            '<h3 class="ms-vazio__titulo">Não consegui carregar os membros.</h3>'
            '<p class="ms-vazio__texto">Tente de novo em instantes.</p>'
            + btn("Tentar de novo", "ms-btn ms-btn--secundario ms-btn--48") + '</div></div>'
        )
    elif estado == "offline":
        alerta_topo = alerta("", "Sem conexão: esta é a última lista guardada no aparelho. Remover, transferir e sair "
                                 "precisam de conexão.", variante="aviso", role="status", tabindex=False)
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=False) for x in membros) + '</ul>'
        bloco = bloco_sair_jogador(eu, uid, "normal")
    elif estado == "arquivada":
        topo = cabeca_membros(len(membros), 3, arquivada=True)
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=False, selo_arq=True) for x in membros) + '</ul>'
        bloco = bloco_sair_jogador(eu, uid, "normal")
    elif estado == "confirmando-3p":
        eu["personagens"] = ["Lira", "Tomo", "Nilo"]
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=False) for x in membros) + '</ul>'
        bloco = bloco_sair_jogador(eu, uid, "confirmando")
    elif estado == "erro-409":
        alerta_topo = alerta("", "Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra "
                                 "pessoa.", variante="aviso", role="status", tabindex=False)
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=False) for x in membros) + '</ul>'
        bloco = bloco_sair_jogador(eu, uid, "erro-409")
    else:
        v = {"padrao": "normal", "confirmando": "confirmando", "saindo": "saindo", "erro-429": "erro-429",
             "erro-5xx": "erro-5xx"}[estado]
        lista = '<ul class="ms-membros" aria-label="Membros da mesa">' + "".join(
            membro_linha(x, uid, acoes=False) for x in membros) + '</ul>'
        bloco = bloco_sair_jogador(eu, uid, v)
    conteudo = topo + alerta_topo + lista + bloco
    return moldura_campanha(conteudo, "CM-04", "player", False)


# ---------------------------------------------------------------------------
# 5 · CM-05 `/entrar?motivo=sessao` — estado de AV-01
# ---------------------------------------------------------------------------
def cm05(estado="padrao", uid="s1"):
    """estado: padrao | so-aviso | perdidos-1 | voltar-convite | credencial | offline | erro-429 | online."""
    voltar = True
    perdidos = 2
    se_voltar_convite = False
    if estado == "so-aviso":
        voltar, perdidos = False, 0
    elif estado == "perdidos-1":
        perdidos = 1
    elif estado == "voltar-convite":
        se_voltar_convite = True
    elif estado in ("credencial", "offline", "erro-429", "online"):
        voltar, perdidos = False, 0

    aviso = ""
    if estado not in ("credencial", "offline", "erro-429", "online"):
        linhas = ['<p class="ms-alerta__texto ms-alerta__texto--unico">Entre de novo para continuar.</p>']
        if voltar:
            linhas.append('<p class="ms-alerta__texto">Depois de entrar, você volta para onde estava.</p>')
        if perdidos == 1:
            linhas.append('<p class="ms-alerta__texto">Você tinha 1 item ainda não enviado — ele não foi entregue.</p>')
        elif perdidos >= 2:
            linhas.append('<p class="ms-alerta__texto">Você tinha ' + str(perdidos) + ' itens ainda não enviados — '
                          'eles não foram entregues.</p>')
        aviso = (
            '<div class="ms-alerta ms-alerta--info ms-alerta--auth ms-sessao-aviso" role="status">' +
            ico("i-info", "ms-icone ms-alerta__icone") +
            '<div class="ms-alerta__corpo"><p class="ms-alerta__titulo">Sua sessão expirou.</p>' +
            "".join(linhas) + '</div></div>'
        )

    erro_geral = ""
    email_val = ""
    if estado == "credencial":
        erro_geral = alerta("Não foi possível entrar", "E-mail ou senha não conferem. Confira e tente de novo.",
                            extra_cls="ms-alerta--auth")
        email_val = "leo@exemplo"
    elif estado == "offline":
        erro_geral = alerta("", "Entrar precisa de conexão. Tente de novo quando o sinal voltar.", variante="aviso",
                            role="status", tabindex=False, extra_cls="ms-alerta--auth")
        email_val = "leo.andrade@exemplo.com.br"
    elif estado == "erro-429":
        erro_geral = alerta("", "Muitas tentativas. Aguarde 30 s e tente de novo.", tabindex=True,
                            extra_cls="ms-alerta--auth")
        email_val = "leo.andrade@exemplo.com.br"

    convite_link = ""
    if se_voltar_convite:
        convite_link = ('<p class="ms-auth__linha" style="margin-top:8px">'
                        '<a class="ms-btn-link" href="/convite/abc123">Voltar ao convite</a></p>')
    g_id = "f-email-" + uid
    s_id = "f-senha-" + uid
    google = (
        '<div class="ms-auth__acoes"><button type="button" class="ms-btn-google">'
        '<svg class="ms-btn-google__g" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
        '<path class="g-vermelho" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'
        '<path class="g-azul" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'
        '<path class="g-amarelo" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'
        '<path class="g-verde" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>'
        '</svg>Continuar com o Google</button></div>'
    )
    form = (
        google +
        '<p class="ms-auth-divisor"><span>ou entre com e-mail e senha</span></p>'
        '<form class="ms-auth__form" novalidate>'
        '<div class="ms-auth__pilha">'
        '<div class="ms-campo"><label class="ms-campo__rotulo" for="' + g_id + '">E-mail</label>'
        '<div class="ms-campo__controle"><input class="ms-campo__entrada" id="' + g_id + '" name="email" '
        'type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" '
        'autocorrect="off" enterkeyhint="next" placeholder="voce@exemplo.com" maxlength="254" value="' +
        esc(email_val) + '"></div></div>'
        '<div class="ms-campo ms-campo-senha"><label class="ms-campo__rotulo" for="' + s_id + '">Senha</label>'
        '<div class="ms-campo__controle"><input class="ms-campo__entrada" id="' + s_id + '" name="senha" '
        'type="password" autocomplete="current-password" enterkeyhint="send">'
        '<button type="button" class="ms-campo-senha__alternar" aria-pressed="false" '
        'aria-label="Mostrar senha" aria-controls="' + s_id + '">Mostrar</button></div></div>'
        '</div>'
        '<button type="submit" class="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco">Entrar</button>'
        '<div class="ms-auth__links"><a class="ms-btn-link" href="/esqueci-senha">Esqueci minha senha</a>'
        '<a class="ms-btn-link" href="/criar-conta">Criar conta</a></div>'
        '</form>' + convite_link
    )
    return (
        '<div class="ms-auth" data-tela="CM-05">' + topo_auth() +
        '<main class="ms-auth__principal"><div class="ms-auth__cartao">' + marca_cartao() +
        '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">Mestral · D&amp;D 5e 2024</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Entrar na mesa</h1></div>' +
        aviso + erro_geral + form + '</div>'
        '<p class="ms-auth__rodape"><a class="ms-btn-link ms-btn-link--sm" href="/licenca">Licença e créditos</a></p>'
        '</main></div>'
    )


# ---------------------------------------------------------------------------
# 6 · CM-OG — cartão de compartilhamento 1200×630
# ---------------------------------------------------------------------------
OG_SIMBOLO = (
    '<svg class="ms-og__simbolo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="M12 7.2l4.2 2.4v4.8L12 16.8l-4.2-2.4V9.6z"/>'
    '<path d="M12 2.8v4.4M20 7.4l-4 2.4M20 16.6l-4-2.2M12 21.2v-4.4M4 16.6l4-2.2M4 7.4l4 2.2"/></svg>'
)


def og_card():
    return ('<div class="ms-og" role="img" aria-label="Símbolo do dado do Mestral e o nome Mestral RPG">' +
            OG_SIMBOLO + '<p class="ms-og__nome">Mestral RPG</p></div>')


# ---------------------------------------------------------------------------
# 7 · Catálogo — componentes (C59–C65)
# ---------------------------------------------------------------------------
def est(rot, inner, tema="escuro", largura=336, col=False):
    style = ("width:" + str(largura) + "px") if largura else ""
    return ('<div class="cat-est" data-tema="' + tema + '" style="' + style + '">'
            '<span>' + rot + '</span><div class="cat-est__corpo' + (' cat-est__corpo--col' if col else '') + '">' +
            inner + '</div></div>')


def cartao_comp(cid, titulo, classes, desc, palco, anatomia):
    return (
        '<div class="cat-cartao" id="' + cid + '">'
        '<h3>' + titulo + ' <small>' + classes + '</small></h3>'
        '<p>' + desc + '</p>'
        '<div class="cat-palco">' + palco + '</div>'
        '<details class="cat-detalhes"><summary>Anatomia e consumo — ' + titulo.split(" · ")[0] + '</summary>'
        '<div class="cat-dl">' + anatomia + '</div></details></div>'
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
    return "".join('<dt>' + k + '</dt><dd>' + v + '</dd>' for k, v in itens)


def el(html_s):
    """escapa marcador para <code> em texto de anatomia."""
    return '<code>' + html.escape(html_s, quote=True) + '</code>'


def bloco_componentes():
    out = []

    # C59
    sec_email = (
        '<div style="width:340px;max-width:100%">'
        '<section class="ms-conta-sec" aria-labelledby="x-email">'
        '<h2 class="ms-conta-sec__titulo" id="x-email">Seu e-mail</h2>'
        '<p class="ms-conta__email" data-readonly="true">leo.andrade@exemplo.com.br</p>'
        '<p class="ms-nota">Ainda não dá para trocar o e-mail aqui.</p></section></div>'
    )
    palco = (
        est("escuro · e-mail somente leitura", sec_email, "escuro", 380) +
        est("claro · e-mail somente leitura", sec_email, "claro", 380) +
        est("escuro · «Como você entra» + «Senha»", '<div style="width:340px;max-width:100%">'
            '<section class="ms-conta-sec" aria-labelledby="x-como">'
            '<h2 class="ms-conta-sec__titulo" id="x-como">Como você entra</h2>'
            '<p class="ms-conta-sec__texto">Você entra com e-mail e senha e com o Google.</p></section>'
            '<section class="ms-conta-sec" aria-labelledby="x-senha">'
            '<h2 class="ms-conta-sec__titulo" id="x-senha">Senha</h2>'
            '<p class="ms-conta-sec__texto">Para trocar a sua senha, confirme a atual e escolha a nova.</p>'
            '<div class="ms-conta-sec__acoes"><a class="ms-btn ms-btn--48 ms-btn--secundario" href="#c59">'
            'Trocar senha</a><a class="ms-btn ms-btn--48 ms-btn--secundario" href="#c59">Definir senha</a>'
            '</div></section></div>', "escuro", 380, True)
    )
    out.append(cartao_comp(
        "c59", "C59 · Seção «Sua conta»",
        ".ms-conta--ampla · .ms-conta-grade · .ms-conta__email · .ms-conta-sec",
        "A casa da conta ampliada: <b>e-mail somente leitura</b> (texto em caixa recolhida, "
        "<code>data-readonly=\"true\"</code>, nunca <code>&lt;input&gt;</code>), «Como você entra» (3 frases) e «Senha» "
        "([Trocar senha] / [Definir senha] / só o texto). Em <b>360</b>: coluna única (h1 → identidade → e-mail → como "
        "entra → senha → sair → perigo). Em <b>≥ 900</b>: 2 colunas — col. 1 identidade + e-mail; col. 2 como entra + "
        "senha + sair; o bloco de perigo (C34) vem depois, no fim.",
        palco,
        dl(estrutura=el('<div class="ms-auth ms-conta ms-conta--ampla">…<div class="ms-conta-grade">…</div>…</div>')
           + " — 1 token novo: " + el("--largura-conta-ampla: 980px") + ".",
           aria="O e-mail é <code>&lt;p data-readonly=\"true\"&gt;</code>; a nota fica logo abaixo. Cada bloco é "
                "<code>&lt;section aria-labelledby&gt;</code> com <code>h2</code>.",
           teclado="Ordem: marca → tema → [← Minhas campanhas] → [Trocar/Definir senha] → [Sair] → [Excluir minha "
                   "conta] → links legais. Foco inicial no <code>h1</code> (tabindex=-1).",
           consumo="<code>ux\\16</code> (C33/C34) + <code>ux\\14</code> (cartão C24). O perigo é o C34 sem mudança.")
    ))

    # C60
    badges = ('<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">'
              '<span class="ms-selo ms-papel ms-papel--mestre">Mestre</span>'
              '<span class="ms-selo ms-papel ms-papel--jogador">Jogador</span>'
              '<span class="ms-selo ms-papel ms-papel--mestre">Mestre</span>'
              '<span class="ms-membro__meta" style="margin:0">Jogador · desde 14/12/2026</span></div>')
    out.append(cartao_comp(
        "c60", "C60 · Selo de papel",
        ".ms-papel · --mestre · --jogador",
        "Deriva C13 (<code>.ms-selo</code>). Palavra + cor: <b>Mestre</b> em âmbar suave com borda "
        "<code>--cor-primaria</code>; <b>Jogador</b> neutro. Nas linhas, o selo «Mestre» só aparece na linha do "
        "mestre — o papel de jogador já vive em palavra na meta («Jogador · desde …»). Nunca só cor.",
        est("escuro · Mestre e Jogador", badges, "escuro", 420) +
        est("claro · Mestre e Jogador", badges, "claro", 420),
        dl(estrutura=el('<span class="ms-selo ms-papel ms-papel--mestre">Mestre</span>'),
           aria="Texto visível é o nome acessível (sem <code>aria-label</code>).",
           consumo="Reusa <code>.ms-selo</code> (C13) — só o modificador de papel. Contraste medido em §5.")
    ))

    # C61
    m_gm = MEMBROS_MESTRE[0]
    m_marina = MEMBROS_MESTRE[1]
    m_bia = MEMBROS_MESTRE[3]
    flista = ('<ul class="ms-membros" aria-label="Membros da mesa" style="width:336px;max-width:100%">' +
              membro_linha(m_gm, "p1", acoes=False) + membro_linha(m_marina, "p1") + '</ul>')
    flista_desk = ('<div style="width:640px;max-width:100%"><ul class="ms-membros" aria-label="Membros da mesa" '
                   'style="width:100%">' + membro_linha(m_marina, "p2") + membro_linha(m_bia, "p2") + '</ul></div>')
    out.append(cartao_comp(
        "c61", "C61 · Linha de membro",
        ".ms-membros · .ms-membro__* · .ms-papel",
        "Um <code>&lt;li&gt;</code> por membro: avatar de iniciais (decorativo) + nome (+ «(você)») + meta "
        "«Mestre/Jogador · desde dd/mm/aaaa» + selo «Mestre» (só na linha do mestre) + personagens («Personagem: "
        "Lira» / «Personagens: Tomo e Yara») + ações do mestre na linha do jogador: <b>[Transferir mestre]</b> "
        "(secundário 48) e <b>[Remover]</b> (contorno destrutivo 48). <b>360</b>: tudo empilhado, botões lado a lado e "
        "flexíveis. <b>≥ 720</b>: ações à direita, à altura do nome. O mestre nunca tem [Remover] de si.",
        est("escuro · lista 360 (mestre + jogador)", flista, "escuro", 360) +
        est("claro · lista 360 (mestre + jogador)", flista, "claro", 360) +
        est("escuro · linha em ≥ 720 (640 px)", flista_desk, "escuro", 680) +
        est("claro · linha em ≥ 720 (640 px)", flista_desk, "claro", 680),
        dl(estrutura=el('<li class="ms-membro" data-membro="id"><div class="ms-membro__topo">avatar + nome + meta + '
                        'selo</div><p class="ms-membro__personagens">…</p><div class="ms-membro__acoes">…</div></li>'),
           aria="<code>ul aria-label=\"Membros da mesa\"</code>. Botões com <code>aria-label</code> contextual: "
                "«Transferir mestre para Marina Costa» / «Remover Marina Costa da mesa» (começam pelo texto visível). "
                "O papel é dito em palavra na meta. O avatar é <code>aria-hidden</code>.",
           teclado="[Transferir mestre] antes de [Remover] na ordem visual e de DOM. Foco inicial no <code>h1</code> "
                   "da página. O bloco de confirmação (C62) nasce dentro do <code>li</code> e recebe o foco em [Cancelar].",
           consumo="<code>.ms-btn--secundario.ms-btn--48</code> · <code>.ms-btn--perigo.ms-btn--48</code> · C13 selo.")
    ))

    # C62
    conf_d = conf_remover(m_marina, "p3", "normal")
    conf_t = conf_transferir(m_marina, "p3", "normal")
    conf_tm = conf_transferir(m_marina, "p3b", "marcado")
    out.append(cartao_comp(
        "c62", "C62 · Confirmação inline de membro",
        ".ms-memb-conf · --destrutivo · --transferir · .ms-conf-check",
        "Substitui os botões da linha (remover/transferir) ou o botão do bloco «Sair da campanha» — <b>sem modal</b> "
        "(ED-26). <code>role=\"group\"</code> + <code>aria-labelledby</code> → <code>h3</code> com a pergunta. Ordem "
        "do DOM: título → consequências → checkbox (só transferir) → <b>[Cancelar] antes da ação</b>. Destrutiva: "
        "fundo <code>--cor-erro-fundo</code>, ação cheia destrutiva 48. Transferir: <code>--cor-superficie-2</code> "
        "com borda tracejada, ação primária 48, checkbox «Sair da mesa depois de transferir» (alvo = label inteiro, "
        "≥ 52 px).",
        est("escuro · remover (destrutiva)", '<div style="width:336px;max-width:100%">' + conf_d + '</div>', "escuro", 360) +
        est("claro · remover (destrutiva)", '<div style="width:336px;max-width:100%">' + conf_d + '</div>', "claro", 360) +
        est("escuro · transferir (checkbox desmarcada)", '<div style="width:336px;max-width:100%">' + conf_t + '</div>', "escuro", 360) +
        est("claro · transferir (checkbox marcada)", '<div style="width:336px;max-width:100%">' + conf_tm + '</div>', "claro", 360),
        dl(estrutura=el('<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="id">'
                        '<h3 class="ms-memb-conf__titulo">…</h3><p class="ms-memb-conf__texto">…</p>'
                        '<div class="ms-memb-conf__acoes"><button>Cancelar</button><button>Remover da mesa</button></div></div>'),
           aria="<code>role=\\\"group\\\"</code> · <code>aria-labelledby</code> → <code>h3</code>. "
                "No painel de transferir, a ajuda da checkbox é <code>&lt;small id=\\\"ajuda-sair-*\\\"&gt;</code> "
                "ligada por <code>aria-describedby</code> no <code>&lt;input&gt;</code> (o rótulo visível fica sem a ajuda). "
                "Erro da ação: "
                "<code>role=\\\"alert\\\"</code> dentro do grupo (o handler de 401 de sessão não mostra alerta próprio). "
                "Busy: <code>aria-busy=\"true\"</code> + <code>disabled</code> + «Removendo…» / «Transferindo…» / «Saindo…».",
           teclado="Ao abrir: foco em [Cancelar]. No painel de transferir: <code>Tab</code> → [Transferir mestre]; "
                   "<code>Shift+Tab</code> → checkbox «Sair da mesa depois de transferir» (ajuda em "
                   "<code>aria-describedby</code>); do checkbox, <code>Tab</code> → [Cancelar]. Nos outros grupos: "
                   "<code>Tab</code> → ação. <code>Esc</code> fecha e devolve o foco ao gatilho. "
                   "Enter em [Remover da mesa]/[Transferir mestre] confirma. Sem <code>aria-modal</code>, sem prender foco.",
           consumo="Padrão G2 (C47) ampliado; checkbox reusa a mecânica do C3 [DS] (input 1×1 + marca decorativa).")
    ))

    # C63
    bloco_s = bloco_sair_mestre("p4", "unico")
    bloco_j = bloco_sair_jogador(MEMBROS_JOGADOR[1], "p4", "normal")
    out.append(cartao_comp(
        "c63", "C63 · Bloco «Sair da mesa» / «Sair da campanha»",
        ".ms-memb-sair · .ms-memb-sair__*",
        "Sempre <b>depois da lista</b>. Mestre com jogadores: só o texto que aponta [Transferir mestre] (sem botão). "
        "Mestre único: texto + <b>[Abrir Ajustes]</b> (secundário 48) — excluir campanha vive em Ajustes, nunca "
        "aqui. Jogador: consequência + nota fixa «Você continua com a sua conta — isto só sai desta mesa.» + "
        "<b>[Sair da campanha]</b> (contorno destrutivo 48, último controle, nunca primário). A confirmação (C62) "
        "troca o botão pelo grupo.",
        est("escuro · mestre único", '<div style="width:336px;max-width:100%">' + bloco_s + '</div>', "escuro", 360) +
        est("claro · mestre único", '<div style="width:336px;max-width:100%">' + bloco_s + '</div>', "claro", 360) +
        est("escuro · jogador", '<div style="width:336px;max-width:100%">' + bloco_j + '</div>', "escuro", 360) +
        est("claro · jogador", '<div style="width:336px;max-width:100%">' + bloco_j + '</div>', "claro", 360),
        dl(estrutura=el('<section class="ms-memb-sair" aria-labelledby="id"><h2 class="ms-memb-sair__titulo">Sair da '
                        'campanha</h2><p class="ms-memb-sair__texto">…</p><p class="ms-memb-sair__nota">…</p>'
                        '<div class="ms-memb-sair__acoes"><button class="ms-btn ms-btn--perigo ms-btn--48">…</button></div></section>'),
           aria="<code>section aria-labelledby</code> → <code>h2</code>. O texto de consequência é lido em ordem "
                "natural antes do botão. <code>disabled</code> no offline (com o banner a explicar).",
           teclado="É o último controle da tela. <code>Esc</code> dentro da confirmação devolve o foco a [Sair da campanha].",
           consumo="Reusa <code>.ms-btn--perigo</code> (G2). A ação destrutiva cheia só existe dentro do C62.")
    ))

    # C64
    av1 = ('<div class="ms-alerta ms-alerta--info ms-alerta--auth ms-sessao-aviso" role="status" style="width:336px;max-width:100%">' +
           ico("i-info", "ms-icone ms-alerta__icone") +
           '<div class="ms-alerta__corpo"><p class="ms-alerta__titulo">Sua sessão expirou.</p>'
           '<p class="ms-alerta__texto ms-alerta__texto--unico">Entre de novo para continuar.</p>'
           '<p class="ms-alerta__texto">Depois de entrar, você volta para onde estava.</p>'
           '<p class="ms-alerta__texto">Você tinha 2 itens ainda não enviados — eles não foram entregues.</p></div></div>')
    av2 = ('<div class="ms-alerta ms-alerta--info ms-alerta--auth ms-sessao-aviso" role="status" style="width:336px;max-width:100%">' +
           ico("i-info", "ms-icone ms-alerta__icone") +
           '<div class="ms-alerta__corpo"><p class="ms-alerta__titulo">Sua sessão expirou.</p>'
           '<p class="ms-alerta__texto ms-alerta__texto--unico">Entre de novo para continuar.</p></div></div>')
    out.append(cartao_comp(
        "c64", "C64 · Aviso de sessão expirada",
        ".ms-sessao-aviso (.ms-alerta--info.ms-alerta--auth)",
        "O estado de AV-01 em <code>/entrar?motivo=sessao</code>: logo abaixo do <code>h1</code> «Entrar na mesa». "
        "Título literal de U1 <b>«Sua sessão expirou.»</b> + «Entre de novo para continuar.» e as linhas opcionais "
        "de <code>voltar</code> («Depois de entrar, você volta para onde estava.») e <code>perdidos=N</code>. "
        "<code>role=\"status\"</code> — educado, nunca recebe foco, nunca modal, nunca toast. O foco inicial continua "
        "no <code>h1</code>.",
        est("escuro · com voltar + perdidos", av1, "escuro", 360) +
        est("claro · com voltar + perdidos", av1, "claro", 360) +
        est("escuro · só o aviso", av2, "escuro", 360) +
        est("claro · só o aviso", av2, "claro", 360),
        dl(estrutura=el('<div class="ms-alerta ms-alerta--info ms-alerta--auth ms-sessao-aviso" role="status">'
                        '<p class="ms-alerta__titulo">Sua sessão expirou.</p><p class="ms-alerta__texto">…</p></div>'),
           aria="<code>role=\"status\"</code> (polite). Um nó só por aviso — sem toast duplicado. "
                "<code>motivo</code>/<code>perdidos</code> saem da URL depois de anunciar.",
           teclado="Não é foco. <code>Esc</code> não se aplica. O login usa <code>401 invalid_credentials</code> como "
                   "erro de campo (C28) — nunca este aviso.",
           consumo="Reusa C29/C28. Não usar para offline, 5xx, 403, 404, 429.")
    ))

    # C65
    ogp = ('<div class="og-linha">'
           '<figure class="og-fig"><div class="og-mini og-mini--pq">' + og_card() + '</div>'
           '<figcaption>prévia 300×157 (¼)</figcaption></figure>'
           '<figure class="og-fig"><div class="og-mini og-mini--crop">' + og_card() + '</div>'
           '<figcaption>recorte 1:1 central 630×630 (½)</figcaption></figure>'
           '</div>')
    out.append(cartao_comp(
        "c65", "C65 · Cartão de compartilhamento (OG) 1200×630",
        ".ms-og · .ms-og__simbolo · .ms-og__nome",
        "Peça única, só tema escuro: fundo <code>--og-fundo</code> (#12100d) com halo de vela atrás do símbolo, "
        "moldura fina a 40 px, <b>símbolo #i-dado</b> (168 px, mesmo traço do sprite) e <b>wordmark «Mestral RPG»</b> "
        "em serifa 96 px, empilhados no centro. Margem segura ≥ 64 px; lockup inteiro dentro dos 90 % centrais e do "
        "recorte 1:1 central (630×630); caixa do wordmark ≥ 60 px no arquivo (≥ 15 px na prévia 300×157). Nada mais: "
        "sem tagline, CTA, URL, QR, captura ou UI.",
        ogp +
        '<p class="cat-p" style="margin-top:8px">Arquivo exportado: <code>og/mestral-rpg-1200x630.png</code> '
        '(1200×630, PNG opaco, sRGB) — números em §5 e em <code>02-analysis/04-contraste-alvos-medicoes.md</code>.</p>',
        dl(estrutura=el('<div class="ms-og"><svg class="ms-og__simbolo" viewBox="0 0 24 24">…i-dado…</svg>'
                        '<p class="ms-og__nome">Mestral RPG</p></div>'),
           aria="<code>role=\"img\" aria-label=\"Símbolo do dado do Mestral e o nome Mestral RPG\"</code> — o mesmo "
                "<code>og:image:alt</code> de M1 §8.",
           consumo="Fonte em <code>og/og-1200x630.html</code>; o U5 copia o PNG para "
                   "<code>app/web/public/og/</code>. O cartão <b>não</b> entra na landing (LA-10).")
    ))
    return "".join(out)


# ---------------------------------------------------------------------------
# 8 · Frames (quadros 1:1)
# ---------------------------------------------------------------------------
FRAMES = []
_contador = {"n": 0}


def add_frame(tela, estado, rotulo, fn, vps=(360, 1280)):
    for vp in vps:
        _contador["n"] += 1
        uid = (tela + estado + str(vp)).lower().replace("-", "")
        fid = ("fr-" + tela.lower() + "-" + estado + "-" + str(vp)).replace("_", "-")
        html_f = fn(uid)
        FRAMES.append(dict(id=fid, tela=tela, estado=estado, vp=vp,
                           rot=tela + " · " + rotulo + " · " + ("360×800" if vp == 360 else "1280×720"),
                           html=html_f))


def montar_frames():
    FRAMES.clear()
    # CM-01
    for est_, rot in [
        ("padrao", "padrão · senha + Google"),
        ("so-google", "conta só-Google · [Definir senha]"),
        ("so-google-sem", "conta só-Google · sem a rota (DM-03 não)"),
        ("so-senha", "conta só senha"),
        ("sair-fila", "confirmação inline de sair (com fila)"),
        ("erro-sair", "erro ao sair · nada mudou (REV7-04c)"),
        ("sucesso", "aviso de senha criada (role=status)"),
        ("carregando", "carregando (esqueleto)"),
        ("erro", "erro de carga"),
        ("offline", "offline"),
        ("erro-429", "429 · muitas tentativas"),
        ("longos", "nome 80 + e-mail 254"),
    ]:
        add_frame("CM-01", est_, rot, lambda uid, e=est_: cm01(e, uid))
    # CM-02
    for est_, rot in [
        ("padrao", "padrão"),
        ("vazio", "erro inline · vazio"),
        ("curta", "erro inline · menos de 10"),
        ("enviando", "enviando («Salvando…»)"),
        ("ja-tem-senha", "conta já tem senha"),
        ("erro-429", "429 · muitas tentativas"),
        ("erro-5xx", "5xx · não consegui salvar"),
        ("offline", "offline"),
        ("carregando", "carregando"),
        ("longos", "nome 80 no kicker"),
    ]:
        add_frame("CM-02", est_, rot, lambda uid, e=est_: cm02(e, uid))
    # CM-03
    for est_, rot in [
        ("padrao", "padrão · 4 membros"),
        ("confirmar-remover", "remover Marina · confirmação inline"),
        ("confirmar-remover-2p", "remover Bia · 2 personagens"),
        ("confirmar-remover-3p", "remover Bia · 3 personagens (e mais {k})"),
        ("arquivada", "mesa arquivada · selo na meta e nas linhas (DM-07)"),
        ("arquivada-confirmar", "mesa arquivada · selo «Arquivada» na confirmação"),
        ("removendo", "removendo («Removendo…»)"),
        ("erro-remover-404", "remover · alvo já saiu"),
        ("erro-remover-5xx", "remover · 5xx"),
        ("confirmar-transferir", "transferir · painel inline"),
        ("transferir-marcado", "transferir · «Sair da mesa depois»"),
        ("transferindo", "transferindo («Transferindo…»)"),
        ("erro-transferir-403", "transferir · não é mais o mestre"),
        ("erro-transferir-offline", "transferir · offline"),
        ("sucesso-remover", "sucesso ao remover · 1 personagem (role=status)"),
        ("sucesso-remover-2p", "sucesso ao remover · 2+ personagens"),
        ("sucesso-remover-0p", "sucesso ao remover · sem personagem"),
        ("vazio", "vazio (0 jogadores) · mestre único"),
        ("mestre-unico", "mestre único · [Abrir Ajustes]"),
        ("carregando", "carregando (esqueleto 5 linhas)"),
        ("erro-carga", "erro de carga"),
        ("offline", "offline (ações desabilitadas)"),
        ("erro-429", "429 · muitas tentativas"),
        ("longos", "nome 80 · mesa 120"),
    ]:
        add_frame("CM-03", est_, rot, lambda uid, e=est_: cm03(e, uid))
    # CM-04
    for est_, rot in [
        ("padrao", "padrão · lista somente leitura + sair"),
        ("confirmando", "sair · confirmação inline"),
        ("confirmando-3p", "sair · 3 personagens (e mais {k})"),
        ("arquivada", "mesa arquivada · selo na meta e nas linhas (DM-07)"),
        ("saindo", "saindo («Saindo…»)"),
        ("erro-409", "409 · virou mestre no meio-tempo"),
        ("erro-429", "429 · muitas tentativas"),
        ("erro-5xx", "5xx ao sair"),
        ("offline", "offline"),
        ("carregando", "carregando"),
        ("erro-carga", "erro de carga"),
    ]:
        add_frame("CM-04", est_, rot, lambda uid, e=est_: cm04(e, uid))
    # CM-05
    for est_, rot in [
        ("padrao", "aviso + voltar + perdidos=2"),
        ("so-aviso", "aviso sem voltar/perdidos"),
        ("perdidos-1", "perdidos=1 (singular)"),
        ("voltar-convite", "voltou de um convite"),
        ("credencial", "401 do login NÃO é sessão expirada"),
        ("offline", "offline (campos preservados)"),
        ("erro-429", "429 · muitas tentativas"),
    ]:
        add_frame("CM-05", est_, rot, lambda uid, e=est_: cm05(e, uid))


def frame_html(f):
    w, h = (360, 800) if f["vp"] == 360 else (1280, 720)
    return (
        '<figure class="fr fr--' + str(f["vp"]) + '" id="' + f["id"] + '" data-tela="' + f["tela"] +
        '" data-estado="' + f["estado"] + '" data-vp="' + str(f["vp"]) + '" data-tema="escuro">'
        '<figcaption class="fr__cap"><span class="fr__rot">' + esc(f["rot"]) + '</span>'
        '<button type="button" class="fr__tema" aria-label="Quadro ' + f["id"] + ' — alternar para claro">'
        'Tema: claro</button></figcaption>'
        '<div class="fr__palco"><div class="fr__moldura" style="width:' + str(w) + 'px;height:' + str(h) + 'px">'
        '<div class="fr__tela" data-tema="escuro" data-vp="' + str(f["vp"]) + '">' + f["html"] + '</div>'
        '</div></div></figure>'
    )


# ---------------------------------------------------------------------------
# 9 · Medidas (lê 03-dossiers/prints/medicoes.json)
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
        '<tr><td>Nós de texto medidos (visíveis; fora de desabilitado/esqueleto/sr-only)</td><td class="num">' + str(escuro["nos_texto"]) + '</td><td class="num">' + str(claro["nos_texto"]) + '</td><td class="mut">—</td></tr>'
        '<tr><td>Menor razão de texto</td><td class="num"><b>' + escuro["min_texto"] + '</b></td><td class="num"><b>' + claro["min_texto"] + '</b></td><td class="mut">≥ 4,5:1</td></tr>'
        '<tr><td>Falhas de texto</td><td><span class="cat-ok' + (' cat-falha' if escuro["falhas_texto"] else '') + '">' + str(escuro["falhas_texto"]) + '</span></td>'
        '<td><span class="cat-ok' + (' cat-falha' if claro["falhas_texto"] else '') + '">' + str(claro["falhas_texto"]) + '</span></td><td class="mut">0</td></tr>'
        '<tr><td>Controles medidos (a, button, input, select, label.ms-conf-check)</td><td class="num">' + str(escuro["controles"]) + '</td><td class="num">' + str(claro["controles"]) + '</td><td class="mut">—</td></tr>'
        '<tr><td>Menor lado de alvo</td><td class="num"><b>' + str(escuro["min_alvo"]) + ' px</b></td><td class="num"><b>' + str(claro["min_alvo"]) + ' px</b></td><td class="mut">≥ 44 px</td></tr>'
        '<tr><td>Alvos &lt; 44 px</td><td><span class="cat-ok' + (' cat-falha' if escuro["falhas_alvo"] else '') + '">' + str(escuro["falhas_alvo"]) + '</span></td>'
        '<td><span class="cat-ok' + (' cat-falha' if claro["falhas_alvo"] else '') + '">' + str(claro["falhas_alvo"]) + '</span></td><td class="mut">0</td></tr>'
        '<tr><td>Ações (.ms-btn--48) com altura &lt; 48 px</td><td><span class="cat-ok' + (' cat-falha' if escuro["falhas_48"] else '') + '">' + str(escuro["falhas_48"]) + '</span></td>'
        '<td><span class="cat-ok' + (' cat-falha' if claro["falhas_48"] else '') + '">' + str(claro["falhas_48"]) + '</span></td><td class="mut">0</td></tr>'
        '<tr><td>Quadros com rolagem horizontal (scrollWidth &gt; clientWidth)</td><td><span class="cat-ok' + (' cat-falha' if escuro["overflow"] else '') + '">' + str(escuro["overflow"]) + '</span></td>'
        '<td><span class="cat-ok' + (' cat-falha' if claro["overflow"] else '') + '">' + str(claro["overflow"]) + '</span></td><td class="mut">0</td></tr>'
        '<tr><td>Menor razão de UI (pares de token)</td><td class="num"><b>' + d["pares"]["min_ui_escuro"] + '</b></td><td class="num"><b>' + d["pares"]["min_ui_claro"] + '</b></td><td class="mut">≥ 3:1</td></tr>'
        '</tbody></table></div>'
    )
    if escuro.get("falhas_texto_det"):
        out.append('<p class="cat-p"><b>Falhas de texto (escuro):</b> ' + esc(" · ".join(escuro["falhas_texto_det"])) + '</p>')
    if claro.get("falhas_texto_det"):
        out.append('<p class="cat-p"><b>Falhas de texto (claro):</b> ' + esc(" · ".join(claro["falhas_texto_det"])) + '</p>')
    if escuro.get("falhas_alvo_det"):
        out.append('<p class="cat-p"><b>Alvos &lt; 44 (escuro):</b> ' + esc(" · ".join(escuro["falhas_alvo_det"])) + '</p>')
    if claro.get("falhas_alvo_det"):
        out.append('<p class="cat-p"><b>Alvos &lt; 44 (claro):</b> ' + esc(" · ".join(claro["falhas_alvo_det"])) + '</p>')
    if escuro.get("overflow_det"):
        out.append('<p class="cat-p"><b>Overflow (escuro):</b> ' + esc(" · ".join(escuro["overflow_det"])) + '</p>')

    es = d.get("espec")
    if es:
        out.append(
            '<div class="cat-tab-rol"><table class="cat-tab">'
            '<caption>Molduras de componente (§2 — C59…C65, cada uma no seu tema)</caption>'
            '<thead><tr><th>Medida</th><th>Valor</th><th>Limite</th></tr></thead><tbody>'
            '<tr><td>Molduras varridas</td><td class="num">' + str(es["total"]) + '</td><td class="mut">—</td></tr>'
            '<tr><td>Nós de texto medidos</td><td class="num">' + str(es["textos"]) + '</td><td class="mut">—</td></tr>'
            '<tr><td>Menor razão de texto</td><td class="num"><b>' + str(es["min"]).replace(".", ",") + ':1</b></td><td class="mut">≥ 4,5:1</td></tr>'
            '<tr><td>Falhas de texto</td><td><span class="cat-ok' + (' cat-falha' if es["falhas"] else '') + '">' + str(len(es["falhas"])) + '</span></td><td class="mut">0</td></tr>'
            '<tr><td>Controles</td><td class="num">' + str(es["controles"]) + '</td><td class="mut">—</td></tr>'
            '<tr><td>Menor lado de alvo</td><td class="num">' + str(es["minAlvo"]) + ' px</td><td class="mut">≥ 44 px</td></tr>'
            '<tr><td>Alvos &lt; 44 px</td><td><span class="cat-ok' + (' cat-falha' if es["falhasAlvo"] else '') + '">' + str(len(es["falhasAlvo"])) + '</span></td><td class="mut">0</td></tr>'
            '</tbody></table></div>'
        )
        if es["falhas"]:
            out.append('<p class="cat-p"><b>Falhas nas molduras:</b> ' + esc(" · ".join(es["falhas"][:12])) + '</p>')

    def badge(p):
        if p.get("isento"):
            return '<span class="cat-ok isento">isento</span>'
        return '<span class="cat-ok ok">AA ✓</span>' if p["ok"] else '<span class="cat-ok cat-falha">falha</span>'

    rows = "".join(
        '<tr><td>' + p["nome"] + '</td><td class="mut"><code>' + p["tokens"] + '</code></td>'
        '<td class="num">' + p["escuro"] + '</td><td>' + badge(p) + '</td>'
        '<td class="num">' + p["claro"] + '</td><td>' + badge(p) + '</td></tr>'
        for p in d["pares"]["linhas"])
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Pares de token novos ou tocados por M2 — texto (4,5:1) e UI (3:1)</caption>'
        '<thead><tr><th>Par</th><th>Tokens</th><th>Escuro</th><th></th><th>Claro</th><th></th></tr></thead>'
        '<tbody>' + rows + '</tbody></table></div>'
    )
    rows = "".join(
        '<tr><td><b>' + r["tela"] + '</b></td><td class="num">' + str(r["h1"]) + '</td>'
        '<td class="num">' + str(r["acao"]) + '</td><td class="mut">' + r["obs"] + '</td></tr>'
        for r in d["dobra"])
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>Dobra em 360×800 — topo do h1 e do primeiro bloco/ação (px a partir do topo da tela)</caption>'
        '<thead><tr><th>Tela · estado</th><th>h1</th><th>ação/bloco</th><th>Observação</th></tr></thead>'
        '<tbody>' + rows + '</tbody></table></div>'
    )

    def st(rola):
        return '<span class="cat-ok isento">rola</span>' if rola else '<span class="cat-ok">cabe</span>'

    rows = "".join(
        '<tr><td class="mut">' + esc(r["id"]) + '</td><td class="num">' + str(r["h1"]) + '</td>'
        '<td class="num">' + str(r["acao"]) + '</td>'
        '<td class="num">' + (str(r["linha1"]) if r.get("linha1") is not None else "—") + '</td>'
        '<td class="num">' + str(r["altura"]) + '</td><td>' + st(not r["cabe"]) + '</td></tr>'
        for r in d["dobra1280"])
    out.append(
        '<div class="cat-tab-rol"><table class="cat-tab">'
        '<caption>1280×720 — topo do h1, da 1ª ação e da 1ª linha de membro; altura total</caption>'
        '<thead><tr><th>Quadro</th><th>h1</th><th>1ª ação</th><th>1ª linha</th><th>altura</th><th>1280×720</th></tr></thead>'
        '<tbody>' + rows + '</tbody></table></div>'
    )
    og = d.get("og")
    if og:
        out.append(
            '<div class="cat-tab-rol"><table class="cat-tab">'
            '<caption>Cartão OG <code>og/mestral-rpg-1200x630.png</code> — contrato de M1 §8 conferido no arquivo e no DOM</caption>'
            '<thead><tr><th>Medida</th><th>Valor</th><th>Limite</th></tr></thead><tbody>'
            '<tr><td>Arquivo</td><td class="num">' + str(og["largura"]) + '×' + str(og["altura"]) + ' px · ' + og["kb"] + ' KB</td><td class="mut">1200×630 · ≤ 300 KB</td></tr>'
            '<tr><td>Tipo / opacidade</td><td class="num">' + og["tipo"] + ' · ' + og["opacidade"] + '</td><td class="mut">PNG opaco (sem alfa)</td></tr>'
            '<tr><td>Lockup (símbolo + wordmark) — caixa</td><td class="num">' + og["caixa"] + '</td><td class="mut">dentro de 60..1140 × 63..567 e do recorte 285..915</td></tr>'
            '<tr><td>Margem até a borda</td><td class="num">' + str(og["margem"]) + ' px</td><td class="mut">≥ 64 px</td></tr>'
            '<tr><td>Wordmark — caixa alta (cap height)</td><td class="num">' + str(og["cap"]) + ' px (' + str(og["cap_pq"]) + ' px na prévia 300×157)</td><td class="mut">≥ 60 px (≥ 15 px)</td></tr>'
            '<tr><td>Contraste wordmark / fundo</td><td class="num">' + og["c_wordmark"] + ':1</td><td class="mut">≥ 4,5:1</td></tr>'
            '<tr><td>Contraste símbolo / fundo</td><td class="num">' + og["c_simbolo"] + ':1</td><td class="mut">≥ 3:1</td></tr>'
            '</tbody></table></div>'
        )
    out.append('<p class="cat-p"><b>Menor par de texto:</b> ' + d["pares"]["min_texto_desc"] + '. '
               '<b>Foco:</b> ' + esc(d["foco"]["resumo"]) + '</p>')
    return "".join(out)


HANDOFF_HTML = """
<table class="cat-tab">
<caption>Handoff M3/U6 — o que copiar e o que testar</caption>
<thead><tr><th>Item</th><th>Onde</th><th>O que fazer</th></tr></thead>
<tbody>
<tr><td><b>CSS fonte única</b></td><td class="mut"><code>css/conta-membros-ui.css</code></td><td>auth-ui + E2 + G2 + C59–C65. Copiar <code>css/extensoes-conta-membros.css</code> para o DS (C59–C65) e 1 token (<code>--largura-conta-ampla: 980px</code>).</td></tr>
<tr><td><b>CM-01</b> <code>/conta</code></td><td class="mut"><code>telas/conta.html</code></td><td>Reusar <code>.ms-auth.ms-conta.ms-conta--ampla</code> + <code>.ms-conta-grade</code>; e-mail é <code>&lt;p data-readonly&gt;</code>; aviso de sucesso de CM-02 (<code>role=status</code>).</td></tr>
<tr><td><b>CM-02</b> <code>/conta/definir-senha</code></td><td class="mut"><code>telas/conta-definir-senha.html</code></td><td>1 campo (C26) + [Salvar senha] primário 48; estado «já tem senha» sem campos; condicional a DM-03 (U4).</td></tr>
<tr><td><b>CM-03</b> Membros (mestre)</td><td class="mut"><code>telas/membros-mestre.html</code></td><td>Lista C61; remover/transferir em C62 dentro do <code>li</code> (<code>role=group</code>, foco em [Cancelar], Esc); bloco C63; vazio; offline com ações <code>disabled</code>.</td></tr>
<tr><td><b>CM-04</b> Membros (jogador)</td><td class="mut"><code>telas/membros-jogador.html</code></td><td>Mesma lista sem ações; <code>⚙ Campanha</code> sem sub-abas; bloco «Sair da campanha» + confirmação; 409 → relê (vira CM-03).</td></tr>
<tr><td><b>CM-05</b> <code>/entrar?motivo=sessao</code></td><td class="mut"><code>telas/entrar-sessao.html</code></td><td><code>.ms-sessao-aviso</code> (<code>role=status</code>) logo abaixo do h1; linhas opcionais de <code>voltar</code>/<code>perdidos</code>; remover toast duplicado.</td></tr>
<tr><td><b>CM-OG</b></td><td class="mut"><code>og/mestral-rpg-1200x630.png</code></td><td>Copiar o PNG para <code>app/web/public/og/</code>; <code>og:image</code> absoluto em <code>https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png</code>; <code>&lt;head&gt;</code> estático.</td></tr>
<tr><td><b>U6 · roteiros</b></td><td class="mut"><code>ux\\21</code> §5 / MC-01…MC-58</td><td>conta, definir-senha (se DM-03), membros-mestre, membros-jogador, sessao-expirada, og, copy.</td></tr>
<tr><td><b>Não fazer</b></td><td class="mut">—</td><td><code>Dialogo</code>/<code>aria-modal</code> em Membros; <code>&lt;input&gt;</code> para o e-mail; destrutivo como primário ou 1º foco; tocar em <code>ux\\04…07</code>; <code>web\\</code> do original.</td></tr>
</tbody></table>
"""


# ---------------------------------------------------------------------------
# 10 · Catálogo
# ---------------------------------------------------------------------------
def construir_catalogo():
    por_tela = {}
    for f in FRAMES:
        por_tela.setdefault(f["tela"], []).append(f)

    def telas_html():
        ids = [("CM-01", "Sua conta", "`/conta` — rota autenticada fora do shell (PublicShell)"),
               ("CM-02", "Definir senha", "`/conta/definir-senha` — só-Google, condicional a DM-03"),
               ("CM-03", "Membros — mestre", "`/c/:id/campanha` — shell da campanha, sub-abas só do mestre"),
               ("CM-04", "Membros — jogador", "`/c/:id/campanha` — mesma tela, sem sub-abas nem ações"),
               ("CM-05", "Sessão expirada", "`/entrar?motivo=sessao` — estado de AV-01")]
        out = []
        for tid, nome, rota in ids:
            frs = por_tela.get(tid, [])
            f360 = "".join(frame_html(f) for f in frs if f["vp"] == 360)
            f1280 = "".join(frame_html(f) for f in frs if f["vp"] == 1280)
            n = len(frs) // 2
            out.append(
                '<h3 class="cat-sub" id="tela-' + tid.lower() + '">' + tid + ' · ' + nome +
                ' <small style="font-family:var(--fonte-ui);font-size:13px;color:var(--cat-texto-3)">' + rota +
                ' · ' + str(n) + ' estados × 2 viewports</small></h3>' +
                '<div class="cat-grade">' + f360 + '</div>' +
                '<div class="cat-grade cat-grade--desk">' + f1280 + '</div>'
            )
        return "".join(out)

    n_frames = len(FRAMES)
    og = ('<section class="cat-secao" id="og"><h2>4b · CM-OG — cartão de compartilhamento 1200×630 '
          '<small>símbolo + «Mestral RPG» · peça única, tema escuro</small></h2>'
          '<p class="cat-p">Fonte em <code>og/og-1200x630.html</code>; PNG exportado por <code>medir.mjs</code> em '
          '<code>og/mestral-rpg-1200x630.png</code> (1200×630, opaco, sRGB, ≤ 300 KB). O cartão <b>não</b> é '
          'renderizado na landing (LA-10): vive só no <code>&lt;head&gt;</code> como <code>og:image</code>.</p>'
          '<div class="og-linha">'
          '<figure class="og-fig"><img src="og/mestral-rpg-1200x630.png" width="600" height="315" '
          'alt="Símbolo do dado do Mestral e o nome Mestral RPG" style="display:block;width:600px;max-width:100%;height:auto;border-radius:8px;border:1px solid var(--cat-linha)">'
          '<figcaption>arquivo 1200×630 (visto a 600×315)</figcaption></figure>'
          '<figure class="og-fig"><div class="og-mini og-mini--pq">' + og_card() + '</div>'
          '<figcaption>prévia 300×157</figcaption></figure>'
          '<figure class="og-fig"><div class="og-mini og-mini--crop">' + og_card() + '</div>'
          '<figcaption>recorte 1:1 central 630×630</figcaption></figure>'
          '</div></section>')

    corpo = (
        '<div class="cat-wrap">'
        '<header class="cat-topo">'
        '<p class="cat-kicker">M2 · UI de M1 · catálogo</p>'
        '<h1>Sua conta, Membros, sessão expirada e o cartão OG sobre «Vela e tinta»</h1>'
        '<p class="cat-lead"><b>Superfície: Configure</b> (conta) + <b>Operate</b> (lista de membros: agir sobre '
        'pessoas). <b>«Sua conta»</b> ampliada (<code>/conta</code>) com e-mail somente leitura, como você entra, '
        'senha, sair e o bloco de perigo (E2); <b>Definir senha</b> (<code>/conta/definir-senha</code>, condicional); '
        '<b>Membros</b> para mestre e jogador (remover, transferir mestre, sair, aviso do GM único) com confirmações '
        '<b>inline</b> (sem modal — ED-26); <b>sessão expirada</b> como aviso em <code>/entrar?motivo=sessao</code>; '
        'e o <b>cartão OG 1200×630</b> (símbolo + wordmark). <b>360×800</b> primeiro, <b>1280×720</b> depois; '
        'escuro padrão, claro por tokens.</p>'
        '<p class="cat-base">Data: 2026-12-30 · 5 telas/estado (CM-01…CM-05) + CM-OG · ' + str(len(por_tela.get("CM-01", [])) // 2 + len(por_tela.get("CM-02", [])) // 2 + len(por_tela.get("CM-03", [])) // 2 + len(por_tela.get("CM-04", [])) // 2 + len(por_tela.get("CM-05", [])) // 2) +
        ' estados × 2 viewports = ' + str(n_frames) + ' quadros 1:1 · 2 temas · 7 componentes novos (C59–C65) · 1 token novo · base: '
        '<code>ux\\21-conta-membros</code> (M1), <code>ux\\05-design-system</code> (C1–C58), <code>ux\\14</code>, '
        '<code>ux\\16</code>, <code>ux\\18</code>.</p></header>'
        '<nav class="cat-nav" aria-label="Seções"><ul>'
        '<li><a href="#direcao">1 · Direção</a></li><li><a href="#componentes">2 · Componentes (C59–C65)</a></li>'
        '<li><a href="#tokens">3 · Tokens novos</a></li><li><a href="#telas">4 · Telas (CM-01…CM-05)</a></li>'
        '<li><a href="#og">4b · CM-OG</a></li><li><a href="#medidas">5 · Contraste e alvos</a></li>'
        '<li><a href="#handoff">6 · Handoff M3/U6</a></li></ul>'
        '<div class="cat-harness"><div class="cat-harness__grp"><span class="cat-harness__rot">Tema dos quadros</span>'
        '<div class="cat-seg" id="seg-tema" role="group" aria-label="Tema dos quadros">'
        '<button type="button" data-tema="escuro" aria-pressed="true">Escuro</button>'
        '<button type="button" data-tema="claro" aria-pressed="false">Claro</button></div></div>'
        '<div class="cat-harness__grp"><span class="cat-harness__rot">Viewport</span>'
        '<div class="cat-seg" id="seg-vp" role="group" aria-label="Viewport dos quadros">'
        '<button type="button" data-vp="ambos" aria-pressed="true">Ambos</button>'
        '<button type="button" data-vp="360" aria-pressed="false">360×800</button>'
        '<button type="button" data-vp="1280" aria-pressed="false">1280×720</button></div></div></div></nav>'
        '<main>'
        '<section class="cat-secao" id="direcao"><h2>1 · Direção <small>o que decide o desenho antes do token</small></h2>'
        '<p class="cat-p"><b>«Sua conta» é uma página de leitura, não um formulário.</b> O e-mail é texto em caixa '
        'recolhida (nunca um campo), cada bloco tem um <code>h2</code> em serifa e uma explicação curta; o perigo '
        'vem por último, depois de tudo, com divisor mais forte e botão destrutivo 48 — nunca primário.</p>'
        '<p class="cat-p"><b>Membros é uma lista que age.</b> Quem está na mesa primeiro; o papel em palavra + selo; '
        'as ações do mestre moram na linha do jogador ([Transferir mestre] → [Remover]). Nenhuma ação destrutiva '
        'dispara na primeira toque: abre um <b>grupo inline</b> (<code>role=group</code>) com a consequência escrita '
        'e <b>[Cancelar] em foco</b> — sem modal, sem prender foco (ED-26). O bloco «Sair da mesa/campanha» é sempre '
        'depois da lista.</p>'
        '<p class="cat-p"><b>A sessão expirada é um aviso, não um erro.</b> Faixa info <code>role=status</code> logo '
        'abaixo do <code>h1</code> de AV-01, com o literal de U1 «Sua sessão expirou.» e só as linhas que se aplicam '
        '(voltar / perdidos). O foco continua no <code>h1</code>; nunca há toast duplicado.</p>'
        '<p class="cat-p"><b>O cartão OG é marca, não prova.</b> Só o símbolo #i-dado e «Mestral RPG», fundo tinta, '
        'halo de vela; nada de captura, CTA ou URL. Vive no <code>&lt;head&gt;</code> — a landing continua sem '
        '<code>&lt;img&gt;</code> (LA-10).</p>'
        '<div class="cat-tab-rol"><table class="cat-tab"><caption>Decisões visuais de M2 (o que não estava em M1)</caption>'
        '<thead><tr><th>Decisão</th><th>Regra</th></tr></thead><tbody>'
        '<tr><td><b>CM-01 em 2 colunas só em ≥ 900 px</b></td><td class="mut">No 360: coluna única (h1 → identidade → '
        'e-mail → como entra → senha → sair → perigo). Em 1280: col. 1 identidade + e-mail; col. 2 como entra + senha '
        '+ sair; perigo depois da grade (fim da leitura). Card 980 px (<code>--largura-conta-ampla</code>); CM-02 '
        'segue no cartão de 600 px de E2.</td></tr>'
        '<tr><td><b>Sem primário em CM-01</b></td><td class="mut">A tela não tem ação principal: [Trocar senha], '
        '[Definir senha] e [Sair] são secundários 48; [Excluir minha conta] é destrutivo cheio 48 no fim; links '
        'legais em <code>.ms-btn-link--sm</code> (44 de alvo).</td></tr>'
        '<tr><td><b>[Remover] contorno; ação cheia só na confirmação</b></td><td class="mut">O gatilho na linha usa '
        '<code>.ms-btn--perigo</code> (contorno destrutivo 48); a ação cheia <code>.ms-btn--destrutivo</code> só '
        'existe dentro do grupo inline — mesma regra de G2 (C47). [Sair da campanha] também é contorno no bloco.</td></tr>'
        '<tr><td><b>Transferir é primário, não destrutivo</b></td><td class="mut">O painel de transferir tem fundo '
        'neutro (<code>--cor-superficie-2</code>) e ação primária 48 — transferir não apaga nada; a checkbox «Sair da '
        'mesa depois de transferir» decide se a membership é apagada.</td></tr>'
        '<tr><td><b>Checkbox = C3 do DS</b></td><td class="mut">O alvo é o <code>&lt;label class="ms-conf-check"&gt;</code> '
        'inteiro (≥ 52 px de altura); o <code>input</code> real fica 1×1 e a marca é decorativa (anel de foco na '
        'marca). Sem caixa nativa pequena.</td></tr>'
        '<tr><td><b>Seu sessão expirada reusa C29 info</b></td><td class="mut">Sem componente de alerta novo: '
        '<code>.ms-alerta--info.ms-alerta--auth.ms-sessao-aviso</code> <code>role=status</code>. O 401 do login '
        'continua C28 de erro de campo.</td></tr>'
        '<tr><td><b>OG empilhado e centrado</b></td><td class="mut">Símbolo 168 px acima do wordmark 96 px (serifa) — '
        'todo o lockup cabe no recorte 1:1 central (630 px) e em 300×157 o wordmark ainda tem ~16 px de caixa.</td></tr>'
        '</tbody></table></div></section>'
        '<section class="cat-secao" id="componentes"><h2>2 · Componentes novos (C59–C65) <small>estados, anatomia e consumo</small></h2>'
        + bloco_componentes() + '</section>'
        '<section class="cat-secao" id="tokens"><h2>3 · Token novo <small>1 medida, zero cor nova</small></h2>'
        '<p class="cat-p">A única variável nova é <code>--largura-conta-ampla: 980px</code> (largura do cartão de '
        'CM-01; vale nos dois temas, sem sobrescrita no claro). Todo o resto vem de auth-ui (110) + E2 (1) + G2 (1) = '
        '112 tokens herdados. O cartão OG define seus próprios tokens no escopo <code>.ms-og</code> (peça única escura, '
        'fora do tema do app).</p>'
        '<div class="cat-tab-rol"><table class="cat-tab"><caption>Blocos do DS que entraram neste pacote</caption>'
        '<thead><tr><th>Origem</th><th>O que entra</th></tr></thead><tbody>'
        '<tr><td class="mut"><code>ux/14-auth-ui/css/auth-ui.css</code></td><td>110 tokens + C1/C2/C17/C18/C23/C24–C32 (tela e cartão de auth, Google, campo de senha com [Mostrar], alertas, banner de status, botão-link).</td></tr>'
        '<tr><td class="mut"><code>ux/16-auth-account-delete-ui/css/extensoes-ds.css</code></td><td>C33–C41: moldura <code>.ms-conta</code>, identidade, seções, zona de perigo C34, coluna de consequências.</td></tr>'
        '<tr><td class="mut"><code>ux/18-invite-email-ui/css/extensoes-convite.css</code></td><td>C42–C50: shell da campanha (<code>.ms-campanha</code>, <code>.ms-cab</code>, <code>.ms-subabas</code>), <code>.ms-selo</code>, <code>.ms-vazio</code>, esqueleto, <code>.ms-btn--perigo</code>.</td></tr>'
        '<tr><td class="mut"><code>css/extensoes-conta-membros.css</code></td><td>1 token + C59–C65 (este pacote).</td></tr>'
        '</tbody></table></div></section>'
        '<section class="cat-secao" id="telas"><h2>4 · Telas e estados (CM-01…CM-05) <small>' + str(n_frames) +
        ' quadros 1:1 · 360×800 e 1280×720 · escuro/claro</small></h2>'
        '<p class="cat-p">Cada quadro é uma moldura literal: <b>360×800</b> (celular, desenhado primeiro) e '
        '<b>1280×720</b>. O alternador <b>Escuro | Claro</b> no topo troca o tema de todos os quadros; cada quadro '
        'também tem o seu. Copy: <code>ux\\21-conta-membros\\02-analysis\\03-copy-pt-br.md</code> (M1). As amostras '
        'vivas estão em <code>telas\\*.html</code>.</p>' + telas_html() + '</section>'
        + og +
        '<section class="cat-secao" id="medidas"><h2>5 · Contraste e alvos <small>medidos no navegador, nos dois temas</small></h2>'
        '<p class="cat-p">Método: (1) <b>pares de token</b> pela fórmula WCAG 2.x (luminância relativa) sobre '
        '<code>:root</code> e <code>[data-tema="claro"]</code>; (2) <b>varredura do DOM</b> de todos os quadros — cada '
        'nó de texto visível (cor computada × fundo efetivo) e cada controle (retângulo) em cada tema; (3) <b>cartão OG</b> '
        'medido no DOM (caixa do lockup, margem, cap height por <code>measureText</code>) e no PNG exportado. Script e '
        'saída bruta em <code>03-dossiers\\medicoes-conta-membros-ui.md</code>.</p>' + bloco_medidas() + '</section>'
        '<section class="cat-secao" id="handoff"><h2>6 · Handoff para o M3 e o U6 <small>classes, atributos, seletores e notas</small></h2>'
        + HANDOFF_HTML + '</section>'
        '</main></div>'
        '<script>'
        '(function(){'
        '  var frames = Array.prototype.slice.call(document.querySelectorAll(".fr"));'
        '  frames.forEach(function(fr){'
        '    var btn = fr.querySelector(".fr__tema"); var tela = fr.querySelector(".fr__tela");'
        '    btn.addEventListener("click", function(){'
        '      var claro = tela.getAttribute("data-tema") === "claro"; var t = claro ? "escuro" : "claro";'
        '      tela.setAttribute("data-tema", t); fr.setAttribute("data-tema", t);'
        '      btn.textContent = t === "claro" ? "Tema: escuro" : "Tema: claro";'
        '    });'
        '  });'
        '  var segTema = document.getElementById("seg-tema");'
        '  segTema.addEventListener("click", function(e){'
        '    var b = e.target.closest("button"); if(!b) return; var t = b.getAttribute("data-tema");'
        '    Array.prototype.forEach.call(segTema.querySelectorAll("button"), function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });'
        '    frames.forEach(function(fr){ fr.querySelector(".fr__tela").setAttribute("data-tema", t); fr.setAttribute("data-tema", t);'
        '      fr.querySelector(".fr__tema").textContent = t === "claro" ? "Tema: escuro" : "Tema: claro"; });'
        '  });'
        '  var segVp = document.getElementById("seg-vp");'
        '  segVp.addEventListener("click", function(e){'
        '    var b = e.target.closest("button"); if(!b) return; var vp = b.getAttribute("data-vp");'
        '    Array.prototype.forEach.call(segVp.querySelectorAll("button"), function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });'
        '    frames.forEach(function(fr){ fr.hidden = !(vp === "ambos" || fr.getAttribute("data-vp") === vp); });'
        '  });'
        '})();'
        '</script>'
        '</body></html>'
    )
    html_out = (
        '<!doctype html><html lang="pt-BR" data-tema="escuro"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>M2 · Sua conta, Membros, sessão expirada, OG — catálogo Mestral RPG «Vela e tinta»</title>'
        '<style>' + ESTILO_CAT + ESTILO_CAT_EXTRA + '</style>'
        '<link rel="stylesheet" href="css/conta-membros-ui.css">'
        '</head><body>' + SPRITE + corpo + '</html>'
    )
    p = os.path.join(RAIZ, "index.html")
    open(p, "w", encoding="utf-8", newline="\n").write(html_out)
    return p, n_frames


# ---------------------------------------------------------------------------
# 11 · Amostras standalone (telas/*.html) + fonte do OG
# ---------------------------------------------------------------------------
TEMA_BTN_JS = """
  var b = document.querySelector('[data-btn-tema]');
  function pintar(){
    if(!b) return;
    var claro = document.documentElement.getAttribute('data-tema') === 'claro';
    b.setAttribute('aria-label', claro ? 'Tema: escuro' : 'Tema: claro');
    b.innerHTML = '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#' + (claro ? 'i-lua' : 'i-sol') + '"/></svg>';
  }
  if(b){
    b.addEventListener('click', function(){
      var claro = document.documentElement.getAttribute('data-tema') === 'claro';
      if(claro) document.documentElement.removeAttribute('data-tema'); else document.documentElement.setAttribute('data-tema', 'claro');
      try{ localStorage.setItem('mestral.tema', claro ? 'escuro' : 'claro'); }catch(e){}
      pintar();
    });
    pintar();
  }
  var h1 = document.querySelector('h1');
  if(h1) h1.focus({preventScroll:true});
"""


def pagina(titulo, corpo, scripts=""):
    return (
        '<!doctype html>\n<html lang="pt-BR" data-tema="escuro">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '<title>' + titulo + '</title>\n<link rel="stylesheet" href="../css/conta-membros-ui.css">\n' + TEMA_SCRIPT +
        '\n</head>\n<body>\n' + SPRITE + '\n' + corpo +
        '\n<script>\n(function(){\n' + TEMA_BTN_JS + scripts + '\n})();\n</script>\n</body>\n</html>\n'
    )


SENHA_JS = """
  /* [Mostrar]/[Ocultar] (C26) */
  Array.prototype.forEach.call(document.querySelectorAll('.ms-campo-senha__alternar'), function(btn){
    btn.addEventListener('click', function(){
      var inp = document.getElementById(btn.getAttribute('aria-controls'));
      if(!inp) return;
      var mostrar = inp.type === 'password';
      inp.type = mostrar ? 'text' : 'password';
      btn.textContent = mostrar ? 'Ocultar' : 'Mostrar';
      btn.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      btn.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
    });
  });
"""


def js_conta():
    return SENHA_JS + """
  var btnSair = document.querySelector('[data-acao="sair-conta"]');
  var conf = document.getElementById('conf-sair');
  if(btnSair && conf){
    btnSair.addEventListener('click', function(){
      btnSair.hidden = true; conf.hidden = false;
      var c = conf.querySelector('[data-acao="cancelar-sair"]'); if(c) c.focus();
    });
    conf.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      if(b.getAttribute('data-acao') === 'cancelar-sair'){
        conf.hidden = true; btnSair.hidden = false; btnSair.focus();
      }
    });
    conf.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ conf.hidden = true; btnSair.hidden = false; btnSair.focus(); }
    });
  }
"""


def tela_conta():
    """CM-01 — com a confirmação inline de sair disfarçada (abre no clique; ?fila=1 abre aberta)."""
    miolo = cm01("padrao", "tela")
    # substitui o link [Sair] pelo botão + grupo oculto
    antigo = '<a class="ms-btn ms-btn--48 ms-btn--secundario" href="/entrar?motivo=saiu">Sair</a>'
    novo = ('<button type="button" class="ms-btn ms-btn--48 ms-btn--secundario" data-acao="sair-conta">Sair</button>'
            '<div id="conf-sair" hidden>' + conf_sair_fila(2, "tela", "foco") + '</div>')
    miolo = miolo.replace(antigo, novo)
    return pagina("Sua conta · Mestral RPG", miolo,
                  SENHA_JS + """
  var btnSair = document.querySelector('[data-acao="sair-conta"]');
  var conf = document.getElementById('conf-sair');
  if(btnSair && conf){
    btnSair.addEventListener('click', function(){
      btnSair.hidden = true; conf.hidden = false;
      var c = conf.querySelector('[data-acao="cancelar-sair"]'); if(c) c.focus();
    });
    conf.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      if(b.getAttribute('data-acao') === 'cancelar-sair'){ conf.hidden = true; btnSair.hidden = false; btnSair.focus(); }
      else if(b.getAttribute('data-acao') === 'confirmar-sair'){
        b.innerHTML = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Saindo…</span>';
        b.classList.add('is-carregando'); b.disabled = true;
      }
    });
    conf.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ conf.hidden = true; btnSair.hidden = false; btnSair.focus(); } });
    if(new URLSearchParams(location.search).get('fila') === '1'){
      btnSair.hidden = true; conf.hidden = false;
    }
  }
""")


def tela_definir_senha():
    miolo = cm02("padrao", "tela")
    return pagina("Definir senha · Mestral RPG", miolo.replace('href="/conta/definir-senha"', 'href="#f-nova-senha-tela"'),
                  SENHA_JS + """
  var form = document.querySelector('.ms-auth__form');
  var inp = document.getElementById('f-nova-senha-tela');
  var alternar = document.querySelector('.ms-campo-senha__alternar');
  function erro(txt){
    var campo = inp.closest('.ms-campo');
    var old = campo.querySelector('.ms-campo__erro'); if(old) old.remove();
    campo.classList.add('ms-campo--erro');
    inp.setAttribute('aria-invalid', 'true');
    inp.setAttribute('aria-describedby', 'dica-nova-senha-tela erro-nova-senha-tela');
    var p = document.createElement('p'); p.className = 'ms-campo__erro'; p.id = 'erro-nova-senha-tela';
    p.innerHTML = '<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="#i-alerta"/></svg>' + txt;
    campo.appendChild(p); inp.focus();
  }
  function limpa(){
    var campo = inp.closest('.ms-campo');
    var old = campo.querySelector('.ms-campo__erro'); if(old) old.remove();
    campo.classList.remove('ms-campo--erro');
    inp.removeAttribute('aria-invalid');
    inp.setAttribute('aria-describedby', 'dica-nova-senha-tela');
  }
  form.addEventListener('submit', function(e){
    e.preventDefault(); limpa();
    var v = inp.value;
    if(!v){ erro('Digite uma senha.'); return; }
    if(v.length < 10){ erro('A senha precisa de pelo menos 10 caracteres.'); return; }
    var b = form.querySelector('button[type="submit"]');
    form.setAttribute('aria-busy', 'true'); inp.disabled = true; if(alternar) alternar.disabled = true;
    b.disabled = true; b.classList.add('is-carregando');
    b.innerHTML = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Salvando…</span>';
    setTimeout(function(){
      var cartao = form.closest('.ms-auth__cartao');
      var aviso = document.createElement('div');
      aviso.className = 'ms-alerta ms-alerta--sucesso ms-alerta--auth';
      aviso.setAttribute('role', 'status');
      aviso.innerHTML = '<svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
        '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Senha criada. Agora você também entra com e-mail e senha.</p></div>';
      form.hidden = true; cartao.insertBefore(aviso, form);
      var h = cartao.querySelector('h1'); if(h) h.focus();
    }, 700);
  });
""")


def tela_membros_mestre():
    """CM-03 — mini-protótipo vivo: remover/transferir inline, Esc, foco, sucesso, transição 409."""
    miolo = cm03("padrao", "tela")
    return pagina("Membros · Mestral RPG", miolo, """
  var estado = {
    eu: 'leo',
    membros: [
      { id:'leo', nome:'Léo Andrade', inicial:'L', papel:'gm', desde:'12/12/2026', personagens:[], eu:true },
      { id:'marina', nome:'Marina Costa', inicial:'M', papel:'player', desde:'14/12/2026', personagens:['Lira'], eu:false },
      { id:'rui', nome:'Rui Alves', inicial:'R', papel:'player', desde:'15/12/2026', personagens:[], eu:false },
      { id:'bia', nome:'Bia Nunes', inicial:'B', papel:'player', desde:'16/12/2026', personagens:['Tomo','Yara'], eu:false }
    ],
    aberto: null,       /* {tipo:'remover'|'transferir', id} */
    status: ''
  };
  var col = document.querySelector('.ms-conteudo__col');
  var listaEl = col.querySelector('.ms-membros');
  var statusEl = null;

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function plural(n, s, p){ return n === 1 ? s : p; }
  function avisoStatus(txt){
    if(statusEl) statusEl.remove();
    statusEl = document.createElement('div');
    statusEl.className = 'ms-alerta ms-alerta--sucesso'; statusEl.setAttribute('role','status');
    statusEl.innerHTML = '<svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
      '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">' + esc(txt) + '</p></div>';
    col.insertBefore(statusEl, col.querySelector('.ms-pagina__cabeca').nextSibling);
  }
  function meta(m){
    if(m.papel === 'gm') return enfrentar('Mestre · desde ' + m.desde);
    return 'Jogador · desde ' + m.desde;
  }
  function enfrentar(s){ return s; }
  function persTxt(p){
    if(!p.length) return '';
    if(p.length === 1) return 'Personagem: ' + p[0];
    return 'Personagens: ' + p.slice(0,-1).join(', ') + ' e ' + p[p.length-1];
  }
  function fpRemover(m){
    var n = m.personagens.length;
    if(n === 1) return 'O personagem ' + esc(m.personagens[0]) + ' fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.';
    if(n === 2) return 'Os personagens ' + esc(m.personagens[0]) + ' e ' + esc(m.personagens[1]) + ' ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.';
    if(n >= 3) return 'Os personagens ' + esc(m.personagens[0]) + ', ' + esc(m.personagens[1]) + ' e mais ' + (n - 2) + ' ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.';
    return '';
  }
  function linha(m){
    var euMembro = estado.membros.filter(function(x){ return x.id === estado.eu; })[0];
    var euEhGm = !!(euMembro && euMembro.papel === 'gm');
    var nome = esc(m.nome) + (m.eu ? ' (você)' : '');
    var selo = m.papel === 'gm' ? '<span class="ms-selo ms-papel ms-papel--mestre">Mestre</span>' : '';
    var pers = persTxt(m.personagens);
    var h = '<li class="ms-membro" data-membro="' + m.id + '" data-papel="' + m.papel + '">' +
      '<div class="ms-membro__topo"><span class="ms-membro__avatar" aria-hidden="true">' + esc(m.inicial) + '</span>' +
      '<div class="ms-membro__quem"><p class="ms-membro__nome">' + nome + '</p><p class="ms-membro__meta">' + esc(meta(m)) + '</p></div>' + selo + '</div>' +
      (pers ? '<p class="ms-membro__personagens">' + esc(pers) + '</p>' : '');
    if(m.papel === 'player' && euEhGm && !(estado.aberto && estado.aberto.id === m.id)){
      h += '<div class="ms-membro__acoes">' +
        '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48" aria-label="Transferir mestre para ' + esc(m.nome) + '" data-acao="transferir" data-membro="' + m.id + '">Transferir mestre</button>' +
        '<button type="button" class="ms-btn ms-btn--perigo ms-btn--48" aria-label="Remover ' + esc(m.nome) + ' da mesa" data-acao="remover" data-membro="' + m.id + '">Remover</button></div>';
    }
    if(estado.aberto && estado.aberto.id === m.id){
      var tid = 't-conf-' + estado.aberto.tipo + '-' + m.id;
      if(estado.aberto.tipo === 'remover'){
        var fp = fpRemover(m);
        h += '<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="' + tid + '">' +
          '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Remover ' + esc(m.nome) + ' da mesa?</h3>' +
          '<p class="ms-memb-conf__texto">' + esc(m.nome) + ' perde o acesso a esta mesa agora.</p>' +
          (fp ? '<p class="ms-memb-conf__texto">' + fp + '</p>' : '') +
          '<p class="ms-memb-conf__texto">As mensagens e rolagens que ' + esc(m.nome) + ' já mandou ficam no feed.</p>' +
          '<p class="ms-memb-conf__texto">Para voltar, só com um convite novo.</p>' +
          '<div class="ms-memb-conf__acoes"><button type="button" class="ms-btn ms-btn--secundario" data-acao="cancelar">Cancelar</button>' +
          '<button type="button" class="ms-btn ms-btn--destrutivo ms-btn--48" data-acao="confirmar-remover" data-membro="' + m.id + '">Remover da mesa</button></div></div>';
      } else {
        h += '<div class="ms-memb-conf ms-memb-conf--transferir" role="group" aria-labelledby="' + tid + '">' +
          '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Transferir mestre para ' + esc(m.nome) + '?</h3>' +
          '<p class="ms-memb-conf__texto">' + esc(m.nome) + ' passa a ser o mestre desta mesa e ganha as ações de mestre: convidar, remover e ajustes.</p>' +
          '<p class="ms-memb-conf__texto">Você passa a ser jogador e continua na mesa. Seus personagens continuam seus.</p>' +
          '<label class="ms-conf-check" for="chk-sair-vivo"><input type="checkbox" class="ms-conf-check__entrada" id="chk-sair-vivo" name="sairDepois" aria-describedby="ajuda-sair-vivo">' +
          '<span class="ms-conf-check__marca" aria-hidden="true"></span><span class="ms-conf-check__texto">Sair da mesa depois de transferir<small id="ajuda-sair-vivo">Seus personagens e as suas mensagens ficam na mesa.</small></span></label>' +
          '<div class="ms-memb-conf__acoes"><button type="button" class="ms-btn ms-btn--secundario" data-acao="cancelar">Cancelar</button>' +
          '<button type="button" class="ms-btn ms-btn--primario ms-btn--48" data-acao="confirmar-transferir" data-membro="' + m.id + '">Transferir mestre</button></div></div>';
      }
    }
    return h + '</li>';
  }
  function pinta(){
    var m = estado.membros;
    var gm = m.filter(function(x){ return x.papel === 'gm'; }).length;
    listaEl.innerHTML = m.map(linha).join('');
    var metaEl = col.querySelector('.ms-pagina__meta');
    metaEl.textContent = m.length + ' ' + plural(m.length,'membro','membros') + ' · ' + gm + ' ' + plural(gm,'mestre','mestres') + ' · ' + (m.length - gm) + ' ' + plural(m.length - gm,'jogador','jogadores');
    var eu = m.filter(function(x){ return x.id === estado.eu; })[0];
    var papelEu = eu ? eu.papel : 'player';
    var cab = document.querySelector('.ms-cab');
    if(cab){
      cab.querySelector('.ms-cab__titulo small').textContent = papelEu === 'gm' ? 'Mestre' : 'Jogador';
      var faixa = document.querySelector('.ms-cab__faixa');
      if(faixa && papelEu !== 'gm'){ faixa.querySelector('.ms-subabas').style.display = 'none'; }
    }
    var bloco = col.querySelector('.ms-memb-sair');
    if(bloco){
      var h2 = bloco.querySelector('.ms-memb-sair__titulo');
      var corpo = bloco.querySelector('.ms-memb-sair__texto');
      var nota = bloco.querySelector('.ms-memb-sair__nota');
      var acoes = bloco.querySelector('.ms-memb-sair__acoes');
      if(papelEu === 'gm'){
        if(nota) nota.remove(); if(acoes) acoes.remove();
        h2.textContent = 'Sair da mesa';
        corpo.textContent = 'Você é o mestre desta mesa. Para sair, primeiro transfira o papel de mestre — toque em «Transferir mestre» ao lado do nome de quem fica no seu lugar.';
      } else {
        h2.textContent = 'Sair da campanha';
        corpo.textContent = 'Você deixa de ver esta mesa e de receber as mensagens dela. As mensagens e rolagens que você já mandou ficam no feed. Para voltar, precisa de um convite novo.';
        if(!nota){ nota = document.createElement('p'); nota.className = 'ms-memb-sair__nota'; nota.textContent = 'Você continua com a sua conta — isto só sai desta mesa.'; bloco.appendChild(nota); }
        if(!acoes){ acoes = document.createElement('div'); acoes.className = 'ms-memb-sair__acoes'; acoes.innerHTML = '<button type="button" class="ms-btn ms-btn--perigo ms-btn--48">Sair da campanha</button>'; bloco.appendChild(acoes); }
      }
    }
    var conv = col.querySelector('.ms-membros-cab');
    if(conv && papelEu !== 'gm') conv.remove();
  }
  function focoCancelar(){
    var c = listaEl.querySelector('.ms-memb-conf [data-acao="cancelar"]');
    if(c) c.focus();
  }
  listaEl.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var acao = b.getAttribute('data-acao'), id = b.getAttribute('data-membro');
    if(acao === 'remover' || acao === 'transferir'){
      estado.aberto = { tipo: acao, id: id }; pinta(); focoCancelar(); return;
    }
    if(acao === 'cancelar'){
      var gatilho = estado.aberto ? document.querySelector('[data-acao="' + estado.aberto.tipo + '"][data-membro="' + estado.aberto.id + '"]') : null;
      estado.aberto = null; pinta(); if(gatilho) gatilho.focus(); return;
    }
    if(acao === 'confirmar-remover'){
      var m = estado.membros.filter(function(x){ return x.id === id; })[0];
      b.innerHTML = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Removendo…</span>';
      b.classList.add('is-carregando'); b.disabled = true;
      setTimeout(function(){
        estado.membros = estado.membros.filter(function(x){ return x.id !== id; });
        estado.aberto = null; pinta();
        avisoStatus(m.nome + ' não está mais na mesa.' + (m.personagens.length === 1 ? ' O personagem fica na mesa.' : (m.personagens.length >= 2 ? ' Os personagens ficam na mesa.' : '')));
        var h = col.querySelector('h1'); if(h) h.focus();
      }, 650); return;
    }
    if(acao === 'confirmar-transferir'){
      var alvo = estado.membros.filter(function(x){ return x.id === id; })[0];
      var sair = document.getElementById('chk-sair-vivo') && document.getElementById('chk-sair-vivo').checked;
      b.innerHTML = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Transferindo…</span>';
      b.classList.add('is-carregando'); b.disabled = true;
      setTimeout(function(){
        estado.membros.forEach(function(x){ if(x.id === id) x.papel = 'gm'; else if(x.id === estado.eu){ if(sair){ x.papel = 'fora'; } else { x.papel = 'player'; } } });
        if(sair){ estado.membros = estado.membros.filter(function(x){ return x.papel !== 'fora'; }); }
        estado.aberto = null; if(!sair){ estado.eu = estado.eu; }
        pinta();
        if(sair){ avisoStatus('Você transferiu a mesa para ' + alvo.nome + ' e saiu. (Destino: /campanhas)'); }
        else { avisoStatus('Agora ' + alvo.nome + ' é o mestre desta mesa. Você passou a jogador.'); }
        var h = col.querySelector('h1'); if(h) h.focus();
      }, 650); return;
    }
  });
  col.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && estado.aberto){
      var tipo = estado.aberto.tipo, id = estado.aberto.id;
      estado.aberto = null; pinta();
      var g = document.querySelector('[data-acao="' + tipo + '"][data-membro="' + id + '"]'); if(g) g.focus();
    }
  });
  pinta();
""")


def tela_membros_jogador():
    miolo = cm04("padrao", "tela")
    return pagina("Membros · Mestral RPG", miolo, """
  var bloco = document.querySelector('.ms-memb-sair');
  var acoes = bloco.querySelector('.ms-memb-sair__acoes');
  var eu = { nome: 'Marina Costa', personagens: ['Lira'] };
  var aberto = false;
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function abrir(){
    var tid = 't-sair-campanha-vivo';
    acoes.innerHTML = '<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="' + tid + '">' +
      '<h3 class="ms-memb-conf__titulo" id="' + tid + '">Sair de «Crônicas do Vale»?</h3>' +
      '<p class="ms-memb-conf__texto">Você perde o acesso agora.</p>' +
      '<p class="ms-memb-conf__texto">Seu personagem Lira fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.</p>' +
      '<p class="ms-memb-conf__texto">As mensagens e rolagens que você já mandou ficam no feed.</p>' +
      '<p class="ms-memb-conf__texto">Para voltar, precisa de um convite novo — se voltar com a mesma conta, seus personagens voltam a ser seus.</p>' +
      '<div class="ms-memb-conf__acoes"><button type="button" class="ms-btn ms-btn--secundario" data-acao="cancelar-sair">Cancelar</button>' +
      '<button type="button" class="ms-btn ms-btn--destrutivo ms-btn--48" data-acao="confirmar-sair-campanha">Sair da campanha</button></div></div>';
    acoes.removeAttribute('data-estado');
    var c = acoes.querySelector('[data-acao="cancelar-sair"]'); if(c) c.focus();
    aberto = true;
  }
  function fechar(){
    acoes.innerHTML = '<button type="button" class="ms-btn ms-btn--perigo ms-btn--48" data-acao="sair-campanha">Sair da campanha</button>';
    aberto = false; var t = acoes.querySelector('[data-acao="sair-campanha"]'); if(t) t.focus();
  }
  bloco.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var a = b.getAttribute('data-acao');
    if(a === 'sair-campanha'){ abrir(); return; }
    if(a === 'cancelar-sair'){ fechar(); return; }
    if(a === 'confirmar-sair-campanha'){
      b.innerHTML = '<span class="ms-memb-conf__busy"><span class="ms-girando" aria-hidden="true"></span>Saindo…</span>';
      b.classList.add('is-carregando'); b.disabled = true;
      setTimeout(function(){
        acoes.innerHTML = '<div class="ms-alerta ms-alerta--sucesso" role="status"><svg class="ms-icone ms-alerta__icone" aria-hidden="true" focusable="false"><use href="#i-check"/></svg>' +
          '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">Você saiu de «Crônicas do Vale». (Destino: /campanhas)</p></div></div>';
        var h = document.querySelector('h1'); if(h) h.focus();
      }, 650);
    }
  });
  bloco.addEventListener('keydown', function(e){ if(e.key === 'Escape' && aberto){ fechar(); } });
""")


def tela_entrar_sessao():
    miolo = cm05("padrao", "tela")
    return pagina("Entrar · Mestral RPG", miolo, SENHA_JS)


def escrever_telas():
    telas = {
        "conta.html": tela_conta(),
        "conta-definir-senha.html": tela_definir_senha(),
        "membros-mestre.html": tela_membros_mestre(),
        "membros-jogador.html": tela_membros_jogador(),
        "entrar-sessao.html": tela_entrar_sessao(),
    }
    d = os.path.join(RAIZ, "telas")
    os.makedirs(d, exist_ok=True)
    for nome, conteudo in telas.items():
        open(os.path.join(d, nome), "w", encoding="utf-8", newline="\n").write(conteudo)
    return list(telas)


def escrever_og():
    """Fonte do cartão 1200×630 (o PNG é exportado por medir.mjs)."""
    s = (
        '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=1200, initial-scale=1">\n'
        '<title>Cartão OG 1200×630 — Mestral RPG</title>\n'
        '<link rel="stylesheet" href="../css/conta-membros-ui.css">\n'
        '<style>html,body{margin:0;padding:0;background:#12100d;overflow:hidden}'
        '*,*::before,*::after{box-sizing:border-box}</style>\n</head>\n<body>\n' + og_card() + '\n</body>\n</html>\n'
    )
    open(os.path.join(RAIZ, "og", "og-1200x630.html"), "w", encoding="utf-8", newline="\n").write(s)
    return os.path.join(RAIZ, "og", "og-1200x630.html")


# ---------------------------------------------------------------------------
# 12 · main
# ---------------------------------------------------------------------------
def main():
    css = build_css()
    montar_frames()
    idx, n = construir_catalogo()
    telas = escrever_telas()
    og = escrever_og()
    n_estados = n // 2
    print("css  :", css)
    print("index:", idx, "| frames:", n, "| estados x 2 viewports:", n_estados)
    print("telas:", ", ".join(telas))
    print("og   :", og)


if __name__ == "__main__":
    main()
