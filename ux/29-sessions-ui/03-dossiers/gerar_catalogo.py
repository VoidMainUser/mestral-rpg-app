#!/usr/bin/env python3
"""SES2 · Sessões / aparelhos em «Sua conta» — gera CSS combinado, telas 1:1, folha de estados e o catálogo offline.

    python3 ux/29-sessions-ui/03-dossiers/gerar_catalogo.py

- Lê (somente leitura) app/web/src/styles/{ds,app,auth}.css e concatena com css/extensoes-sessoes.css
  → css/sessoes-ui.css (fonte única do pacote: ds + app + auth + delta SES2).
- Reaproveita (somente leitura) o shell de /conta da amostra NP-01 B de ux/27-push-ui/telas/np-01-b.html
  (AuthShell largo + blocos «Seu e-mail», «Como você entra», «Senha», «Notificações», «Sair», «Excluir»)
  e insere o bloco «Onde você está conectado» (C79) ENTRE «Notificações» e «Sair».
- Escreve telas/*.html (16 amostras 1:1 standalone, ?tema=claro|escuro) + telas/_estados.html.
- Escreve index.html (catálogo). Se 03-dossiers/prints/medicoes.json existir, embute os números
  e escreve 03-dossiers/medicoes-sessions-ui.md.
Reprodutível: rodar 2x (1º gera; medir.mjs mede; 2º embute os números).

Copy: ux/28-sessions/02-analysis/03-copy-pt-br.md (literal — não reescrever).
"""
import datetime
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent                      # ux/29-sessions-ui
REPO = RAIZ.parent.parent               # raiz do repo
APP = REPO / "app" / "web" / "src" / "styles"
TOPO = REPO / "ux" / "25-barra-topo-icones-ui" / "03-dossiers" / "sprite-topo.svg"
TELA_NP01 = REPO / "ux" / "27-push-ui" / "telas" / "np-01-b.html"

CSS_FONTES = ["ds.css", "app.css", "auth.css"]
CSS_DELTA = RAIZ / "css" / "extensoes-sessoes.css"
CSS_FINAL = RAIZ / "css" / "sessoes-ui.css"
MEDICOES = AQUI / "prints" / "medicoes.json"

# ---------------------------------------------------------------- sprite (topo IB2 + extras usados aqui)
SPRITE_TOPO = TOPO.read_text(encoding="utf-8")
EXTRA = """<symbol id="i-dado" viewBox="0 0 24 24"><path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="M12 7.2l4.2 2.4v4.8L12 16.8l-4.2-2.4V9.6z"/><path d="M12 2.8v4.4M20 7.4l-4 2.4M20 16.6l-4-2.2M12 21.2v-4.4M4 16.6l4-2.2M4 7.4l4 2.2"/></symbol>
<symbol id="i-sair" viewBox="0 0 24 24"><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></symbol>
<symbol id="i-alerta" viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></symbol>
<symbol id="i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></symbol>"""
SPRITE_ALL = SPRITE_TOPO.replace("</svg>", EXTRA + "\n</svg>")


def ICONE(n, s=24, cls="ms-icone"):
    return f'<svg class="{cls}" width="{s}" height="{s}" aria-hidden="true" focusable="false"><use href="#i-{n}"/></svg>'


# ---------------------------------------------------------------- copy fixa (ux/28-sessions/02-analysis/03-copy-pt-br.md)
TX01 = "Onde você está conectado"
TX02 = ("Estes são os aparelhos que entram na sua conta agora. Se você não reconhece um deles, "
        "saia dele e troque a sua senha.")
TX03_HTML = "O aparelho onde você está agora só sai pelo botão <b>Sair</b>, logo abaixo."
TX03C = "O último uso é atualizado a cada 5 minutos."
SELO_TXT = "Este aparelho"
SELO_SR = " (onde você está agora)"
NOTA_ATUAL_HTML = "Para sair aqui, use <b>Sair</b> logo abaixo."

TX_VAZIO = "Você só está conectado neste aparelho."
TX_CARREGANDO = "Carregando onde você está conectado…"
TX_ERRO_OFFLINE = ("Sem conexão", "Ver os aparelhos conectados precisa de conexão. Nada mudou.")
TX_ERRO_5XX = ("Não consegui ver seus aparelhos", "Nada mudou. Tente de novo em instantes.")
TX_429 = "Muitas tentativas. Aguarde 27 s e tente de novo."
TX_SAIU_UM = "Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo."
TX_JA_NAO_ESTAVA = "Esse aparelho já não estava conectado. A lista foi atualizada."

# SS-02
TX10 = "Confirmar saída dos outros aparelhos"
TX11 = "Sair dos outros aparelhos?"
TX12A = "Você continua conectado neste aparelho. O outro aparelho (Chrome · Windows) vai precisar entrar de novo."
TX12B = "Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo."
TX13 = "Se algum deles tiver coisa ainda não enviada na mesa, isso se perde."
TX14 = "Cancelar"
TX15A = "Sair do aparelho"
TX15B = "Sair dos outros aparelhos (2)"
TX15C = "Saindo…"
TX16 = ("Não consegui desconectar os aparelhos", "Nada mudou — eles continuam conectados. Tente de novo.")
TX17 = ("Sem conexão", "Nada mudou — os aparelhos continuam conectados.")
BTN_RETRY = "Tentar de novo"

# ---------------------------------------------------------------- sessões (dados de exemplo; data-base 01/01/2027 10:48 −03:00)
def S(rotulo, uso_iso, uso_title, uso_txt, criada_iso, criada_title, criada_pre, criada_txt):
    return dict(rotulo=rotulo, uso_iso=uso_iso, uso_title=uso_title, uso_txt=uso_txt,
                criada_iso=criada_iso, criada_title=criada_title, criada_pre=criada_pre, criada_txt=criada_txt)


ATUAL = S("Chrome · Android", "2027-01-01T10:47:30-03:00", "01/01/2027 às 10:47", "agora mesmo",
          "2027-01-01T09:12:00-03:00", "01/01/2027 às 09:12", "Entrou", "hoje")
WIN = S("Chrome · Windows", "2027-01-01T10:36:00-03:00", "01/01/2027 às 10:36", "há 12 min",
        "2026-12-29T15:02:00-03:00", "29/12/2026 às 15:02", "Entrou em", "29/12/2026")
IPH = S("Safari · iPhone", "2026-12-31T21:04:00-03:00", "31/12/2026 às 21:04", "ontem, 21:04",
        "2026-12-28T18:30:00-03:00", "28/12/2026 às 18:30", "Entrou em", "28/12/2026")
SAM = S("Samsung Internet · Android", "2026-12-30T08:15:00-03:00", "30/12/2026 às 08:15", "30/12/2026, 08:15",
        "2026-12-20T10:00:00-03:00", "20/12/2026 às 10:00", "Entrou em", "20/12/2026")
DESC = S("Aparelho desconhecido", "2026-12-27T09:30:00-03:00", "27/12/2026 às 09:30", "27/12/2026, 09:30",
         "2026-12-18T09:00:00-03:00", "18/12/2026 às 09:00", "Entrou em", "18/12/2026")
AND2 = S("Chrome · Android", "2026-12-29T14:10:00-03:00", "29/12/2026 às 14:10", "29/12/2026, 14:10",
         "2026-12-27T14:20:00-03:00", "27/12/2026 às 14:20", "Entrou em", "27/12/2026")
FFX = S("Firefox · Linux", "2026-12-29T19:20:00-03:00", "29/12/2026 às 19:20", "29/12/2026, 19:20",
        "2026-12-19T11:00:00-03:00", "19/12/2026 às 11:00", "Entrou em", "19/12/2026")
HOJE4H = S("Firefox · Android", "2027-01-01T06:48:00-03:00", "01/01/2027 às 06:48", "há 4 h",
           "2026-12-26T12:00:00-03:00", "26/12/2026 às 12:00", "Entrou em", "26/12/2026")

# ---------------------------------------------------------------- scripts das amostras
TEMA_PRE_PAINT = """<script>
(function(){try{
  var q = new URLSearchParams(location.search).get('tema');
  var t = q || localStorage.getItem('mestral.tema');
  if (t === 'claro') document.documentElement.setAttribute('data-tema', 'claro');
  if (q) localStorage.setItem('mestral.tema', t === 'claro' ? 'claro' : 'escuro');
}catch(e){}})();
</script>"""

SCRIPT_TELA = r"""<script>
(function(){
  var btn = document.querySelector('[data-btn-tema]');
  var anuncio = document.getElementById('tema-anuncio');
  function claro(){ return document.documentElement.getAttribute('data-tema') === 'claro'; }
  function pintar(anunciar){
    if (btn){
      btn.innerHTML = '<svg class="ms-icone" width="24" height="24" aria-hidden="true" focusable="false"><use href="#' + (claro() ? 'i-sol' : 'i-lua') + '"/></svg>';
      btn.setAttribute('aria-label', claro() ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
      btn.setAttribute('title', claro() ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro');
    }
    if (anunciar && anuncio) anuncio.textContent = claro() ? 'Tema claro ativado — vale só neste aparelho.' : 'Tema escuro ativado (padrão) — vale só neste aparelho.';
  }
  function trocar(novo){
    if (novo === 'claro') document.documentElement.setAttribute('data-tema', 'claro');
    else document.documentElement.removeAttribute('data-tema');
    try { localStorage.setItem('mestral.tema', novo); } catch (e) {}
  }
  if (btn) btn.addEventListener('click', function(){ trocar(claro() ? 'escuro' : 'claro'); pintar(true); });
  pintar(false);

  /* foco inicial: SS-02 → [Cancelar] (autofocus); demais telas → h1 (MC-06) */
  var af = document.querySelector('[autofocus]');
  if (af && typeof af.focus === 'function') { try { af.focus({ preventScroll: true }); } catch (e) {} }
  else {
    var h1 = document.querySelector('h1');
    if (h1 && location.hash !== '#conteudo') { try { h1.focus({ preventScroll: true }); } catch (e) {} }
  }
})();
</script>"""

ANUNCIO = '<p class="sr" id="tema-anuncio" role="status" aria-live="polite"></p>'


def pagina_shell(shell_html, titulo, tela_id):
    """Página standalone: shell /conta (extraído de NP-01 B) + sprite + scripts + anúncio de tema."""
    sh = shell_html.replace('data-tela="NP-01"', f'data-tela="{tela_id}"', 1)
    return (
        "<!doctype html>\n<html lang=\"pt-BR\" data-tema=\"escuro\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
        f"<meta name=\"description\" content=\"\">\n<title>{titulo}</title>\n"
        "<link rel=\"stylesheet\" href=\"../css/sessoes-ui.css\">\n" + TEMA_PRE_PAINT + "\n</head>\n<body>\n"
        + SPRITE_ALL + "\n" + sh + "\n" + ANUNCIO + "\n" + SCRIPT_TELA + "\n</body>\n</html>\n"
    )


SHELL_RAW = TELA_NP01.read_text(encoding="utf-8")
_m = re.search(r'<div class="ms-auth".*?</main></div>', SHELL_RAW, re.S)
assert _m, "shell da NP-01 B não encontrado em ux/27-push-ui/telas/np-01-b.html"
SHELL = _m.group(0)
ANCORA_SAIR = '<section class="conta-sec"><h2 class="conta-sec__titulo">Sair</h2>'
assert SHELL.count(ANCORA_SAIR) == 1, "âncora do bloco «Sair» não encontrada uma única vez"
assert SHELL.count('push-bloco') == 1, "bloco «Notificações» (PU1) ausente no shell"


def com_bloco(bloco_html):
    """Insere o bloco de sessões imediatamente ANTES de «Sair» (depois de «Notificações»)."""
    return SHELL.replace(ANCORA_SAIR, bloco_html + ANCORA_SAIR, 1)


# ---------------------------------------------------------------- C79–C88 — markup
def selo():
    return (
        '<span class="ms-selo ses-selo"><span class="ses-selo__ponto" aria-hidden="true"></span>'
        + SELO_TXT + '<span class="ms-sr">' + SELO_SR + '</span></span>'
    )


def linha_info(s, atual=False):
    meta = (
        f'<p class="ses-linha__meta">Último uso <time datetime="{s["uso_iso"]}" title="{s["uso_title"]}">{s["uso_txt"]}</time>'
        f' · {s["criada_pre"]} <time datetime="{s["criada_iso"]}" title="{s["criada_title"]}">{s["criada_txt"]}</time></p>'
    )
    return (
        '<div class="ses-linha__info">'
        f'<div class="ses-linha__topo"><span class="ses-linha__rotulo">{s["rotulo"]}</span>'
        + (selo() if atual else '') + '</div>'
        + meta
        + (f'<p class="ap-note ses-linha__nota">{NOTA_ATUAL_HTML}</p>' if atual else '')
        + '</div>'
    )


def linha_atual(s=ATUAL):
    return f'<li class="ses-linha ses-linha--atual">{linha_info(s, True)}</li>'


def linha_outro(s, saindo=False, extra_cls=""):
    rot = s["rotulo"]
    if saindo:
        # REV26-02: NUNCA `disabled` (o Chromium tira o foco do botão); aria-disabled + guarda no clique
        acao = (f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-acao" '
                f'aria-label="Sair deste aparelho — {rot}" aria-disabled="true" aria-busy="true">{TX15C}</button>')
    else:
        acao = (f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-acao" '
                f'aria-label="Sair deste aparelho — {rot}">Sair deste aparelho</button>')
    cls = "ses-linha" + (" ses-linha--saindo" if saindo else "") + ((" " + extra_cls) if extra_cls else "")
    return (f'<li class="{cls}">{linha_info(s, False)}'
            f'<div class="ses-linha__acao">{acao}</div></li>')


def lista(itens):
    return f'<ul class="ses-lista" aria-label="Aparelhos conectados">{"".join(itens)}</ul>'


def notas():
    """Notas do rodapé do bloco: TX-03 e, junto dela, TX-03c (histerese de 5 min — SES-46 / REV28-01)."""
    return (
        '<div class="ses-notas">'
        f'<p class="ap-note ses-em-massa__nota">{TX03_HTML}</p>'
        f'<p class="ap-note ses-em-massa__nota ses-em-massa__nota-uso">{TX03C}</p>'
        '</div>'
    )


def em_massa(n_outros):
    txt = "Sair dos outros aparelhos" if n_outros <= 1 else f"Sair dos outros aparelhos ({n_outros})"
    return (
        '<div class="ses-em-massa">'
        f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn">{txt}</button>'
        + notas() + '</div>'
    )


def em_massa_vazio():
    return (
        '<div class="ses-em-massa">'
        f'<p class="ap-p ses-vazio">{TX_VAZIO}</p>'
        + notas() + '</div>'
    )


def em_massa_429():
    return (
        '<div class="ses-em-massa">'
        '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn" aria-disabled="true">Sair dos outros aparelhos</button>'
        f'<div class="ms-alerta ms-alerta--aviso ses-espera">{ICONE("info", 20)}'
        f'<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">{TX_429}</p></div></div>'
        + notas() + '</div>'
    )


def alerta_erro(titulo, texto):
    return (
        '<div class="ms-alerta ms-alerta--auth ms-alerta--status ses-erro" role="alert" aria-atomic="true" tabindex="-1">'
        + ICONE("alerta", 20) +
        '<div class="ms-alerta__corpo">'
        f'<p class="ms-alerta__titulo">{titulo}</p><p class="ms-alerta__texto">{texto}</p>'
        f'<div class="ms-alerta__acao"><button type="button" class="ms-btn ms-btn--secundario ms-btn--48">{BTN_RETRY}</button></div>'
        '</div></div>'
    )


def confirmar(corpo, n_confirm=1, nota="", ocupado=False, sufixo=""):
    """SS-02 — `.ms-confirmar`. Ocupado = aria-disabled + aria-busy (REV26-02: nunca `disabled`)."""
    if ocupado:
        conf = (f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48" aria-disabled="true" aria-busy="true">{TX15C}</button>')
        cancel = (f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48" aria-disabled="true">{TX14}</button>')
    else:
        conf_txt = TX15A if n_confirm == 1 else TX15B
        cancel = f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48" autofocus>{TX14}</button>'
        conf = f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48">{conf_txt}</button>'
    cid = f"ses-conf-corpo{sufixo}"
    return (
        f'<div class="ms-confirmar ses-confirmar" role="group" aria-label="{TX10}" aria-describedby="{cid}">'
        f'<p class="ses-confirmar__titulo">{TX11}</p>'
        f'<p class="ap-p" id="{cid}">{corpo}</p>'
        + (f'<p class="ap-note ses-confirmar__nota">{nota}</p>' if nota else '')
        + f'<div class="ms-confirmar__acoes">{cancel}{conf}</div></div>'
    )


def esqueleto():
    linhas = "".join(
        '<div class="ses-esqueleto__linha">'
        '<span class="ms-esqueleto ms-esqueleto--titulo"></span>'
        '<span class="ms-esqueleto ms-esqueleto--texto"></span>'
        '<span class="ms-esqueleto ms-esqueleto--texto-2"></span></div>'
        for _ in range(2)
    )
    return (
        '<div class="ses-esqueleto" role="status" aria-busy="true" aria-label="Carregando onde você está conectado">'
        f'<p class="ap-p ses-esqueleto__texto">{TX_CARREGANDO}</p>'
        f'<div class="ses-esqueleto__linhas" aria-hidden="true">{linhas}</div></div>'
    )


def bloco(variante, conteudo, vivo="", demo=""):
    """C79 — <section class="conta-sec ses-bloco"> com região viva única (ms-sr) no fim."""
    html = (
        f'<section class="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t" data-variante="{variante}">'
        f'<h2 class="conta-sec__titulo ses-bloco__titulo" id="conta-sessoes-t" tabindex="-1">{TX01}</h2>'
        f'<p class="ap-p ses-apoio">{TX02}</p>'
        + conteudo +
        f'<div class="ms-sr" role="status" aria-live="polite" aria-atomic="true">{vivo}</div>'
        '</section>'
    )
    if demo:
        html += (
            '<p class="ses-demo" data-demo="vivo">'
            'Anúncio na região viva (<code>role="status"</code>, só para leitor de tela; mostrado aqui apenas na amostra): '
            f'«{demo}»</p>'
        )
    return html


# ---------------------------------------------------------------- as 16 amostras SS-01 / SS-02
def amostras():
    A = {}
    A["ss-01-a"] = ("SS-01 A", "carregando — esqueleto de 2 linhas (role=status aria-busy)",
                    bloco("A", esqueleto() + notas()))
    A["ss-01-b"] = ("SS-01 B", "lista com 2 outros aparelhos (padrão)",
                    bloco("B", lista([linha_atual(ATUAL), linha_outro(WIN), linha_outro(IPH)]) + em_massa(2)))
    A["ss-01-b-1-outro"] = ("SS-01 B", "lista com 1 outro aparelho (botão sem contagem)",
                            bloco("B", lista([linha_atual(ATUAL), linha_outro(WIN)]) + em_massa(1)))
    A["ss-01-c"] = ("SS-01 C", "só este aparelho (vazio — sem botão em massa)",
                    bloco("C", lista([linha_atual(ATUAL)]) + em_massa_vazio()))
    A["ss-01-d-offline"] = ("SS-01 D", "erro de carga — offline",
                            bloco("D", alerta_erro(*TX_ERRO_OFFLINE) + notas()))
    A["ss-01-d-5xx"] = ("SS-01 D", "erro de carga — 5xx", bloco("D", alerta_erro(*TX_ERRO_5XX) + notas()))
    A["ss-01-e-linha-saindo"] = ("SS-01 E", "revogando linha — «Saindo…» (aria-disabled, aria-busy)",
                                 bloco("E", lista([linha_atual(ATUAL), linha_outro(WIN, saindo=True), linha_outro(IPH)]) + em_massa(2)))
    A["ss-01-e-linha-removida"] = ("SS-01 E", "resultado — linha removida + anúncio na região viva",
                                   bloco("E", lista([linha_atual(ATUAL), linha_outro(IPH)]) + em_massa(1),
                                         vivo=TX_SAIU_UM, demo=TX_SAIU_UM))
    A["ss-01-f-429"] = ("SS-01 F", "429 — «Aguarde 27 s» (botão aria-disabled)",
                        bloco("F", lista([linha_atual(ATUAL), linha_outro(WIN), linha_outro(IPH)]) + em_massa_429(),
                              vivo=TX_429, demo=TX_429))
    A["ss-01-h-ja-nao-estava"] = ("SS-01 H", "«já não estava conectado» — lista atualizada + anúncio",
                                  bloco("H", lista([linha_atual(ATUAL), linha_outro(IPH)]) + em_massa(1),
                                        vivo=TX_JA_NAO_ESTAVA, demo=TX_JA_NAO_ESTAVA))
    A["ss-01-i-longos"] = ("SS-01 I", "borda — 6 aparelhos: rótulo longo, desconhecido e repetido",
                           bloco("I", lista([linha_atual(SAM), linha_outro(WIN), linha_outro(AND2),
                                             linha_outro(DESC), linha_outro(FFX), linha_outro(IPH)]) + em_massa(5)))
    A["ss-02-a-1-outro"] = ("SS-02 A", "confirmar «Sair dos outros aparelhos» — 1 outro",
                            bloco("S2A", lista([linha_atual(ATUAL), linha_outro(WIN)]) + confirmar(TX12A, n_confirm=1) + notas()))
    A["ss-02-b-2-outros"] = ("SS-02 B", "confirmar — 2+ outros (corpo + nota TX-13)",
                             bloco("S2B", lista([linha_atual(ATUAL), linha_outro(WIN), linha_outro(IPH)])
                                   + confirmar(TX12B, n_confirm=2, nota=TX13) + notas()))
    A["ss-02-c-ocupado"] = ("SS-02 C", "confirmando — «Saindo…» (aria-disabled + aria-busy; Cancelar aria-disabled)",
                            bloco("S2C", lista([linha_atual(ATUAL), linha_outro(WIN), linha_outro(IPH)])
                                  + confirmar(TX12B, n_confirm=2, nota=TX13, ocupado=True)
                                  + notas()))
    A["ss-02-d-offline"] = ("SS-02 D", "erro inline — offline (grupo continua aberto)",
                            bloco("S2D", lista([linha_atual(ATUAL), linha_outro(WIN), linha_outro(IPH)])
                                  + alerta_erro(*TX17) + confirmar(TX12B, n_confirm=2, nota=TX13)
                                  + notas()))
    A["ss-02-d-5xx"] = ("SS-02 D", "erro inline — 5xx (TX-16)",
                        bloco("S2D", lista([linha_atual(ATUAL), linha_outro(WIN), linha_outro(IPH)])
                              + alerta_erro(*TX16) + confirmar(TX12B, n_confirm=2, nota=TX13)
                              + notas()))
    return A


AMOSTRAS = amostras()


# ---------------------------------------------------------------- folha de estados (_estados.html)
def tela_estados():
    def cel(rot, inner, largura=""):
        style = f' style="max-width:{largura}"' if largura else ""
        return (f'<div class="est-cel"{style}><div class="est-palco">{inner}</div><code>{rot}</code></div>')

    def palco_lista(itens):
        return lista(itens)

    cels_linha = "".join([
        cel("C81 · atual (selo «Este aparelho», sem botão)", palco_lista([linha_atual(ATUAL)])),
        cel("C81 · outro (botão 48)", palco_lista([linha_outro(WIN)])),
        cel("C81 · outro · saindo (aria-disabled=\"true\" + aria-busy)", palco_lista([linha_outro(WIN, saindo=True)])),
        cel("C81 · outro · último uso «há 4 h» (bucket 1–24 h)", palco_lista([linha_outro(HOJE4H)])),
        cel("C81 · rótulo longo (Samsung Internet · Android)", palco_lista([linha_outro(SAM)]), "360px"),
        cel("C81 · Aparelho desconhecido (UA nulo)", palco_lista([linha_outro(DESC)])),
        cel("C82 · selo isolado", selo()),
    ])

    def botao_estado(rot, cls="", dis=False, busy=False, txt="Sair deste aparelho", lbl="Sair deste aparelho — Chrome · Windows"):
        attrs = f' class="ms-btn ms-btn--secundario ms-btn--48 ses-acao {cls}" aria-label="{lbl}"'
        if dis:
            attrs += ' aria-disabled="true"'
        if busy:
            attrs += ' aria-busy="true"'
        return cel(f"C83 · {rot}", f'<div class="ses-linha__acao"><button type="button"{attrs}>{txt}</button></div>')

    cels_acao = "".join([
        botao_estado("normal"),
        botao_estado("hover (is-hover)", cls="is-hover"),
        botao_estado("pressionado (is-pressionado)", cls="is-pressionado"),
        botao_estado("foco (is-foco)", cls="is-foco"),
        botao_estado("ⅹ ocupado (aria-disabled + aria-busy, «Saindo…» — foco fica no botão)", dis=True, busy=True, txt=TX15C),
    ])

    cels_massa = "".join([
        cel("C84 · 1 outro — sem contagem", '<div class="ses-em-massa">'
            '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn">Sair dos outros aparelhos</button></div>'),
        cel("C84 · 2+ outros — com contagem", '<div class="ses-em-massa">'
            '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn">Sair dos outros aparelhos (2)</button></div>'),
        cel("C84 · vazio (C) — frase no lugar do botão", em_massa_vazio()),
        cel("C84 + C88 · 429 — botão aria-disabled + aviso (sem botão destrutivo)", em_massa_429()),
    ])

    cels_conf = "".join([
        cel("C85 · SS-02 A — 1 outro (foco em Cancelar)", confirmar(TX12A, n_confirm=1, sufixo="-a"), "440px"),
        cel("C85 · SS-02 B — 2+ outros + nota TX-13", confirmar(TX12B, n_confirm=2, nota=TX13, sufixo="-b"), "440px"),
        cel("C85 · SS-02 C — ocupado («Saindo…»; Cancelar aria-disabled)", confirmar(TX12B, n_confirm=2, nota=TX13, ocupado=True, sufixo="-c"), "440px"),
    ])

    cels_estado = "".join([
        cel("C86 · A — esqueleto de 2 linhas (role=status aria-busy)", esqueleto(), "440px"),
        cel("C87 · D — erro de carga offline", alerta_erro(*TX_ERRO_OFFLINE), "440px"),
        cel("C87 · D — erro de carga 5xx", alerta_erro(*TX_ERRO_5XX), "440px"),
        cel("C88 · demo do anúncio (em produção é .ms-sr, fora da tela)",
            f'<p class="ses-demo" data-demo="vivo">«{TX_SAIU_UM}»</p>', "440px"),
    ])

    estilo = (
        '<style>'
        'html,body{height:auto!important;overflow:auto!important}'
        '.est-folha{padding:20px}'
        '.est-folha__cartao{max-width:1060px;margin:0 auto;display:flex;flex-direction:column;gap:12px}'
        '.est-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}'
        '.est-cel{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--cor-linha);border-radius:var(--raio-md);background:var(--cor-superficie-1);min-width:0}'
        '.est-cel code{font-family:var(--fonte-dado);font-size:12px;color:var(--cor-texto-3);overflow-wrap:anywhere}'
        '.est-palco{min-width:0}'
        '.est-bloco{padding-top:0;border-top:0}'
        '</style>'
    )
    corpo = (
        estilo + '<div class="est-folha" data-tela="SES2 estados">' +
        '<a class="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>'
        '<div class="est-folha__cartao">'
        '<p class="ap-kicker">SES2 · Catálogo de estados</p>'
        '<h1 class="ap-h1" tabindex="-1">Sessões em Sua conta — C81…C88 (1:1)</h1>'
        '<h2 class="ses-bloco__titulo" style="margin:8px 0 0;font-family:var(--fonte-titulo);font-size:17px;color:var(--cor-texto)">C81 · linha de sessão (C80 lista · C82 selo)</h2>'
        f'<div class="est-grade">{cels_linha}</div>'
        '<h2 class="ses-bloco__titulo" style="margin:8px 0 0;font-family:var(--fonte-titulo);font-size:17px;color:var(--cor-texto)">C83 · botão por linha — estados</h2>'
        f'<div class="est-grade">{cels_acao}</div>'
        '<h2 class="ses-bloco__titulo" style="margin:8px 0 0;font-family:var(--fonte-titulo);font-size:17px;color:var(--cor-texto)">C84 · ação em massa · vazio · 429</h2>'
        f'<div class="est-grade">{cels_massa}</div>'
        '<h2 class="ses-bloco__titulo" style="margin:8px 0 0;font-family:var(--fonte-titulo);font-size:17px;color:var(--cor-texto)">C85 · confirmação inline SS-02</h2>'
        f'<div class="est-grade">{cels_conf}</div>'
        '<h2 class="ses-bloco__titulo" style="margin:8px 0 0;font-family:var(--fonte-titulo);font-size:17px;color:var(--cor-texto)">C86 · carregando · C87 · erro · C88 · anúncio</h2>'
        f'<div class="est-grade">{cels_estado}</div>'
        '</div></div>'
    )
    return (
        "<!doctype html>\n<html lang=\"pt-BR\" data-tema=\"escuro\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>SES2 · estados C81…C88</title>\n"
        "<link rel=\"stylesheet\" href=\"../css/sessoes-ui.css\">\n" + TEMA_PRE_PAINT + "\n</head>\n<body>\n"
        + SPRITE_ALL + "\n" + corpo + "\n" + ANUNCIO + "\n" + SCRIPT_TELA + "\n</body>\n</html>\n"
    )


# ---------------------------------------------------------------- CSS combinado
def escrever_css():
    import subprocess
    partes = []
    for nome in CSS_FONTES:
        rel = f"app/web/src/styles/{nome}"
        try:
            blob = subprocess.run(["git", "-C", str(REPO), "show", f"HEAD:{rel}"],
                                  capture_output=True, timeout=20)
            txt = blob.stdout.decode("utf-8") if blob.returncode == 0 and blob.stdout else (APP / nome).read_text(encoding="utf-8")
        except Exception:
            txt = (APP / nome).read_text(encoding="utf-8")
        partes.append(f"/* ===== {rel} (cópia somente leitura do HEAD — {datetime.date.today().isoformat()}) ===== */\n")
        partes.append(txt)
    partes.append("\n/* ===== delta SES2: css/extensoes-sessoes.css ===== */\n")
    partes.append(CSS_DELTA.read_text(encoding="utf-8"))
    CSS_FINAL.write_text("\n".join(partes), encoding="utf-8")


# ---------------------------------------------------------------- catálogo
CSS_CATALOGO = """
:root{ --cat-fundo:#0e0c0a; --cat-papel:#17140f; --cat-linha:#2c261e; }
/* o catálogo não é o app: anula o body flex/overflow:hidden de app.css (que cliparia a página) */
html, body{ height: auto !important; }
body{ display: block !important; overflow: auto !important; min-height: 100dvh; background: var(--cat-fundo); }
.cat{ max-width: 1760px; margin: 0 auto; padding: 24px 20px 80px; }
.cat-topo{ padding: 16px 0 8px; border-bottom: 1px solid var(--cat-linha); margin-bottom: 8px; }
.cat-topo .ds-kicker{ margin: 0 0 6px; }
.cat-topo h1{ margin: 0 0 8px; font-family: var(--fonte-titulo); font-size: 30px; font-weight: 700; color: var(--cor-texto); }
.cat-topo p{ margin: 0; max-width: 980px; color: var(--cor-texto-2); font-size: 14px; }
.cat-nav{ display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 0 18px; position: sticky; top: 0; z-index: 5; background: var(--cat-fundo); border-bottom: 1px solid var(--cat-linha); }
.cat-nav a{ display: inline-flex; align-items: center; min-height: 36px; padding: 0 12px; border: 1px solid var(--cat-linha); border-radius: 999px; color: var(--cor-texto-3); font-size: 13px; text-decoration: none; }
.cat-nav a:hover{ color: var(--cor-texto); border-color: var(--cor-linha-forte); }
.cx{ padding: 28px 0 8px; }
.cx h2{ margin: 0 0 10px; font-family: var(--fonte-titulo); font-size: 22px; color: var(--cor-texto); }
.cx h3{ margin: 18px 0 8px; font-size: 14px; color: var(--cor-texto); }
.cx-p{ margin: 0 0 12px; max-width: 1040px; font-size: 14px; color: var(--cor-texto-2); line-height: 1.55; }
.cx-nota{ margin: 10px 0 0; font-size: 12px; color: var(--cor-texto-3); }
.cx code{ font-family: var(--fonte-dado); font-size: 12px; color: var(--cor-texto); }
.cx pre{ margin: 8px 0 14px; padding: 12px 14px; max-width: 1040px; overflow-x: auto; border: 1px solid var(--cat-linha); border-radius: 10px; background: var(--cat-papel); font-family: var(--fonte-dado); font-size: 12px; line-height: 1.5; color: var(--cor-texto-2); }
.cx-tab{ display: block; overflow-x: auto; width: 100%; border-collapse: collapse; font-size: 13px; margin: 8px 0; color: var(--cor-texto-2); }
.cx-tab th, .cx-tab td{ text-align: left; padding: 7px 8px; border-bottom: 1px solid var(--cat-linha); vertical-align: top; }
.cx-tab th{ color: var(--cor-texto-3); font-weight: 600; font-size: 12px; }
.cx-cards{ display: flex; gap: 10px; flex-wrap: wrap; margin: 8px 0 14px; }
.cx-card{ flex: 1 1 150px; padding: 12px 14px; border: 1px solid var(--cat-linha); border-radius: 10px; background: var(--cat-papel); }
.cx-card b{ display: block; font-family: var(--fonte-dado); font-size: 22px; color: var(--cor-primaria); }
.cx-card span{ font-size: 12px; color: var(--cor-texto-2); }
.tela-bloco{ margin: 18px 0 26px; }
.tela-bloco h4{ margin: 12px 0 6px; font-size: 13px; color: var(--cor-primaria); letter-spacing: .04em; text-transform: uppercase; }
.tela-frames{ display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start; overflow-x: auto; max-width: 100%; padding-bottom: 6px; }
.fr{ margin: 0; display: flex; flex-direction: column; gap: 4px; }
.fr figcaption{ font-size: 11px; color: var(--cor-texto-3); font-family: var(--fonte-dado); }
.fr iframe{ border: 1px solid var(--cat-linha); border-radius: 8px; background: #12100d; display: block; }
.est-par{ display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start; }
.folha-fr iframe{ border: 1px solid var(--cat-linha); border-radius: 8px; display: block; }
"""

GRUPOS = [
    ("SS-01 — bloco «Onde você está conectado» em Sua conta (A–F, H, I)",
     ["ss-01-a.html", "ss-01-b.html", "ss-01-b-1-outro.html", "ss-01-c.html", "ss-01-d-offline.html", "ss-01-d-5xx.html",
      "ss-01-e-linha-saindo.html", "ss-01-e-linha-removida.html", "ss-01-f-429.html", "ss-01-h-ja-nao-estava.html", "ss-01-i-longos.html"]),
    ("SS-02 — confirmação inline «Sair dos outros aparelhos» (A–D)",
     ["ss-02-a-1-outro.html", "ss-02-b-2-outros.html", "ss-02-c-ocupado.html", "ss-02-d-offline.html", "ss-02-d-5xx.html"]),
]


def bloco_estados_catalogo():
    fr = "".join(
        f'<figure class="fr"><figcaption>1:1 · {tema}</figcaption>'
        f'<iframe src="telas/_estados.html?tema={tema}" width="1100" height="760" loading="lazy" title="C81…C88 estados — {tema}"></iframe></figure>'
        for tema in ("escuro", "claro")
    )
    return f'''
<section class="cx" id="estados">
  <h2>§2 · C81…C88 — folha de estados 1:1 (2 temas)</h2>
  <p class="cx-p">A folha <code>telas/_estados.html</code> roda com o tema real do documento (<code>?tema=escuro|claro</code> → <code>html[data-tema]</code>), então cada cor vem dos mesmos tokens do app. Estados de repouso, hover, pressionado e foco forçados por <code>.is-*</code> (só na folha; em produção valem <code>:hover</code>, <code>:active</code>, <code>:focus-visible</code>). A linha <b>atual</b> nunca tem botão; o selo «Este aparelho» é a marca (texto + forma), não a cor.</p>
  <div class="est-par">{fr}</div>
</section>'''


def bloco_componentes():
    return '''
<section class="cx" id="componentes">
  <h2>§3 · Componentes C79…C88 — catálogo</h2>
  <p class="cx-p"><b>C79 bloco:</b> <code>&lt;section class="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t"&gt;</code> em <code>/conta</code>, <b>entre «Notificações» e «Sair»</b> (ou entre «Senha» e «Sair» se o PU1 ainda não estiver no código). Reusa <code>.conta-sec</code> / <code>.conta-sec__titulo</code> / <code>.ap-p</code> / <code>.ap-note</code> / <code>.ms-selo</code> / <code>.ms-btn--secundario .ms-btn--48</code> / <code>.ms-confirmar</code> / <code>.ms-alerta</code> / <code>.ms-esqueleto</code> / <code>.ms-sr</code>. <b>Nenhum</b> botão primário, <b>nenhum</b> destrutivo, <b>nenhum</b> <code>&lt;dialog&gt;</code>.</p>
  <table class="cx-tab">
    <thead><tr><th>Componente</th><th>Classe raiz</th><th>Semântica / aria</th><th>Alvo</th><th>Onde aparece</th></tr></thead>
    <tbody>
      <tr><td>C79 bloco «Onde você está conectado»</td><td><code>.ses-bloco</code></td><td><code>&lt;section aria-labelledby="conta-sessoes-t"&gt;</code> · <code>h2 tabindex="-1"</code> · 1 região viva <code>.ms-sr[role=status][aria-live=polite]</code></td><td>—</td><td>SS-01 A–I, SS-02 A–D</td></tr>
      <tr><td>C80 lista com separadores</td><td><code>.ses-lista</code></td><td><code>&lt;ul aria-label="Aparelhos conectados"&gt;</code> + <code>&lt;li&gt;</code>; divisória 1 px <code>--ses-divisoria</code> (<code>--cor-linha-forte</code> ≥ 3:1)</td><td>—</td><td>SS-01 B–F, H, I · SS-02</td></tr>
      <tr><td>C81 linha de sessão</td><td><code>.ses-linha</code> (+ <code>--atual</code> / <code>--saindo</code>)</td><td>rótulo <code>.ses-linha__rotulo</code> + <code>.ses-linha__meta</code> com 2 <code>&lt;time datetime&gt;</code>; atual não tem botão; saindo = botão <code>aria-disabled="true" aria-busy="true"</code> (nunca <code>disabled</code>)</td><td>min-height 56 (1280); botão 48</td><td>SS-01, SS-02</td></tr>
      <tr><td>C82 selo «Este aparelho»</td><td><code>.ms-selo.ses-selo</code></td><td>texto visível + <code>ms-sr</code> « (onde você está agora)»; ponto <code>aria-hidden</code></td><td>24 de altura</td><td>linha atual</td></tr>
      <tr><td>C83 botão «Sair deste aparelho»</td><td><code>.ms-btn--secundario .ms-btn--48 .ses-acao</code></td><td><code>button</code> nativo · <code>aria-label="Sair deste aparelho — {rotulo}"</code></td><td>≥ 48 (100% em 360)</td><td>linhas que não são a atual</td></tr>
      <tr><td>C84 ação em massa · vazio · nota</td><td><code>.ses-em-massa</code> · <code>.ses-notas</code></td><td>botão <code>.ses-em-massa__btn</code> (<code>ms-btn--secundario ms-btn--48</code> — <b>não destrutivo</b>); vazio = <code>.ses-vazio</code>; notas <b>TX-03</b> e <b>TX-03c</b> («O último uso é atualizado a cada 5 minutos.»)</td><td>≥ 48 · 360: 100% · 1280: à direita</td><td>SS-01 B, E, F, H, I · SS-02 D · C = só frase</td></tr>
      <tr><td>C85 confirmação inline SS-02</td><td><code>.ms-confirmar.ses-confirmar</code></td><td><code>role="group" aria-label="Confirmar saída dos outros aparelhos" aria-describedby</code>; foco em [Cancelar]; Esc devolve ao gatilho</td><td>2 × 48</td><td>SS-02 A–D</td></tr>
      <tr><td>C86 carregando (A)</td><td><code>.ses-esqueleto</code></td><td><code>role="status" aria-busy="true" aria-label="Carregando onde você está conectado"</code> + texto visível</td><td>—</td><td>SS-01 A</td></tr>
      <tr><td>C87 erro de carga (D)</td><td><code>.ms-alerta.ms-alerta--auth.ses-erro</code></td><td><code>role="alert" aria-atomic="true" tabindex="-1"</code>; [Tentar de novo] 48</td><td>48</td><td>SS-01 D (offline · 5xx) · SS-02 D</td></tr>
      <tr><td>C88 espera 429 (F) + anúncio</td><td><code>.ms-alerta--aviso.ses-espera</code> · <code>.ses-demo</code> (só amostra)</td><td>aviso visível sem role (o anúncio é da região viva única do bloco); demo mostra o texto de 03 §7</td><td>—</td><td>SS-01 F · E · H</td></tr>
    </tbody>
  </table>
  <pre>&lt;section class="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t" data-variante="B"&gt;
  &lt;h2 class="conta-sec__titulo ses-bloco__titulo" id="conta-sessoes-t" tabindex="-1"&gt;Onde você está conectado&lt;/h2&gt;
  &lt;p class="ap-p ses-apoio"&gt;Estes são os aparelhos que entram na sua conta agora. […]&lt;/p&gt;
  &lt;ul class="ses-lista" aria-label="Aparelhos conectados"&gt;
    &lt;li class="ses-linha ses-linha--atual"&gt;
      &lt;div class="ses-linha__info"&gt;
        &lt;div class="ses-linha__topo"&gt;&lt;span class="ses-linha__rotulo"&gt;Chrome · Android&lt;/span&gt;
          &lt;span class="ms-selo ses-selo"&gt;&lt;span class="ses-selo__ponto" aria-hidden="true"&gt;&lt;/span&gt;Este aparelho&lt;span class="ms-sr"&gt; (onde você está agora)&lt;/span&gt;&lt;/span&gt;&lt;/div&gt;
        &lt;p class="ses-linha__meta"&gt;Último uso &lt;time datetime="2027-01-01T10:47:30-03:00"&gt;agora mesmo&lt;/time&gt; · Entrou &lt;time datetime="2027-01-01T09:12:00-03:00"&gt;hoje&lt;/time&gt;&lt;/p&gt;
        &lt;p class="ap-note ses-linha__nota"&gt;Para sair aqui, use &lt;b&gt;Sair&lt;/b&gt; logo abaixo.&lt;/p&gt;
      &lt;/div&gt;
    &lt;/li&gt;
    &lt;li class="ses-linha"&gt;
      &lt;div class="ses-linha__info"&gt;…&lt;/div&gt;
      &lt;div class="ses-linha__acao"&gt;
        &lt;button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-acao" aria-label="Sair deste aparelho — Chrome · Windows"&gt;Sair deste aparelho&lt;/button&gt;
      &lt;/div&gt;
    &lt;/li&gt;
  &lt;/ul&gt;
  &lt;div class="ses-em-massa"&gt;
    &lt;button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn"&gt;Sair dos outros aparelhos (2)&lt;/button&gt;
    &lt;div class="ses-notas"&gt;
      &lt;p class="ap-note ses-em-massa__nota"&gt;O aparelho onde você está agora só sai pelo botão &lt;b&gt;Sair&lt;/b&gt;, logo abaixo.&lt;/p&gt;
      &lt;p class="ap-note ses-em-massa__nota ses-em-massa__nota-uso"&gt;O último uso é atualizado a cada 5 minutos.&lt;/p&gt;
    &lt;/div&gt;
  &lt;/div&gt;
  &lt;div class="ms-sr" role="status" aria-live="polite" aria-atomic="true"&gt;&lt;/div&gt;
&lt;/section&gt;</pre>
</section>'''


def bloco_tokens():
    return '''
<section class="cx" id="tokens">
  <h2>§5 · Tokens do delta (8) e reuso</h2>
  <table class="cx-tab">
    <thead><tr><th>Token</th><th>Valor</th><th>Onde / por quê</th></tr></thead>
    <tbody>
      <tr><td><code>--ses-divisoria</code></td><td><code>var(--cor-linha-forte)</code></td><td>border-top de 1 px entre linhas (<code>.ses-linha + .ses-linha</code>, esqueleto). ≥ 3:1 nos 2 temas; não é o único separador (respiro 16 px).</td></tr>
      <tr><td><code>--ses-selo-fundo</code></td><td><code>var(--cor-primaria)</code></td><td>fundo do selo «Este aparelho» (C82) — pílula âmbar cheia (a variante suave <code>--cor-primaria-suave</code> foi rejeitada: 1,34:1 / 1,12:1 contra a linha)</td></tr>
      <tr><td><code>--ses-selo-borda</code></td><td><code>var(--cor-primaria)</code></td><td>borda 1 px do selo (≥ 3:1 contra o cartão e a página)</td></tr>
      <tr><td><code>--ses-selo-texto</code></td><td><code>var(--cor-texto-sobre-primaria)</code></td><td>texto do selo (9,72:1 escuro / 6,41:1 claro sobre <code>--ses-selo-fundo</code>)</td></tr>
      <tr><td><code>--ses-alvo</code></td><td><code>48px</code></td><td>alvo dos botões do bloco (registro; <code>.ms-btn--48</code> já define <code>min-height:48px</code>)</td></tr>
      <tr><td><code>--ses-esqueleto-linha</code></td><td><code>134px</code> (360) / <code>107px</code> (≥768, via <code>--ses-esqueleto-linha-1280</code>)</td><td>altura de cada linha do esqueleto (C86) — calibrada para A ≈ B com 1 outro (<code>salto</code> medido 1 px; limite 8). As notas TX-03/TX-03c aparecem em A e em B; o esqueleto reserva só a lista + o botão.</td></tr>
      <tr><td><code>--ses-confirmar-fundo</code></td><td><code>var(--cor-superficie-2)</code></td><td>fundo do grupo SS-02 (C85) — sobre <code>.ms-confirmar</code></td></tr>
      <tr><td><code>--ses-confirmar-borda</code></td><td><code>var(--cor-linha-forte)</code></td><td>borda 1 px do grupo SS-02 (≥ 3:1)</td></tr>
    </tbody>
  </table>
  <p class="cx-p"><b>Reuso sem token novo:</b> <code>.conta-sec</code> / <code>.conta-sec__titulo</code> / <code>.ap-p</code> / <code>.ap-note</code> · <code>.ms-selo</code> · <code>.ms-btn--secundario</code> / <code>--48</code> / <code>--bloco</code> · <code>.ms-confirmar</code> / <code>.ms-confirmar__acoes</code> · <code>.ms-alerta</code> + <code>--auth</code> + <code>--aviso</code> · <code>.ms-esqueleto</code> + <code>--titulo|--texto|--texto-2</code> · <code>.ms-sr</code> · anel de foco global. <b>Nenhum hex novo no delta.</b></p>
</section>'''


def bloco_medidas():
    if not MEDICOES.exists():
        return '<section class="cx" id="medidas"><h2>§6 · Medições</h2><p class="cx-p">[pendente: rodar <code>node 03-dossiers/medir.mjs</code> e regerar o catálogo]</p></section>'
    m = json.loads(MEDICOES.read_text(encoding="utf-8"))
    r = m.get("resumo", {})
    linhas = "".join(
        f"<tr><td>{x['rot']}</td><td>{x.get('escuro', '—')}:1</td><td>{x.get('claro', '—')}:1</td><td>{'ok' if x.get('ok') else 'FALHA'}</td></tr>"
        for x in m.get("pares", [])
    )
    return f'''
<section class="cx" id="medidas">
  <h2>§6 · Medições (Chromium headless, 1:1) — <code>03-dossiers\\prints\\medicoes.json</code></h2>
  <div class="cx-cards">
    <div class="cx-card"><b>{r.get("textos_falhas", "—")}</b><span>falhas de contraste de texto (AA 4,5:1)</span></div>
    <div class="cx-card"><b>{r.get("ui_falhas", "—")}</b><span>falhas de contraste de UI (selo/divisória/borda/foco — 3:1)</span></div>
    <div class="cx-card"><b>{r.get("alvos_abaixo", "—")}</b><span>alvos &lt; 44 px</span></div>
    <div class="cx-card"><b>{r.get("alvos_48_falhas", "—")}</b><span>botões do bloco &lt; 48 px</span></div>
    <div class="cx-card"><b>{r.get("overflow", "—")}</b><span>quadros com rolagem horizontal</span></div>
    <div class="cx-card"><b>{r.get("aria_falhas", "—")}</b><span>falhas de aria/estrutura</span></div>
    <div class="cx-card"><b>{r.get("menor_texto", "—")}</b><span>menor contraste de texto</span></div>
    <div class="cx-card"><b>{r.get("menor_ui", "—")}</b><span>menor contraste de UI</span></div>
    <div class="cx-card"><b>{r.get("menor_foco", "—")}</b><span>menor contraste do anel de foco</span></div>
    <div class="cx-card"><b>{r.get("prints", "—")}</b><span>prints 1:1</span></div>
    <div class="cx-card"><b>{r.get("quadros", "—")}</b><span>quadros medidos (tela × viewport × tema)</span></div>
    <div class="cx-card"><b>{r.get("reduced_motion_falhas", "—")}</b><span>falhas de reduced-motion</span></div>
  </div>
  <h3>Pares de contraste (tokens)</h3>
  <table class="cx-tab"><thead><tr><th>Par</th><th>escuro</th><th>claro</th><th>AA</th></tr></thead><tbody>{linhas}</tbody></table>
  <p class="cx-p">Detalhe por tela/estado: <code>02-analysis\\04-contraste-alvos-medicoes.md</code> e <code>03-dossiers\\medicoes-sessions-ui.md</code>.</p>
</section>'''


def bloco_telas():
    out = []
    for titulo, arqs in GRUPOS:
        blocos = []
        for arq in arqs:
            slug = arq[:-5]
            tid, descr, _ = AMOSTRAS[slug]
            frames = "".join(
                f'<figure class="fr"><figcaption>{w}×{h} · {tema}</figcaption>'
                f'<iframe src="telas/{arq}?tema={tema}" width="{w}" height="{h}" loading="lazy" title="{tid} {descr} — {w} {tema}"></iframe></figure>'
                for w, h in [(360, 800), (1280, 720)] for tema in ("escuro", "claro")
            )
            blocos.append(f'<div class="tela-bloco"><h3>{tid} · {descr} <code>telas/{arq}</code></h3><div class="tela-frames">{frames}</div></div>')
        out.append(f'<h3>{titulo}</h3>' + "".join(blocos))
    return (
        '<section class="cx" id="telas">\n'
        '  <h2>§4 · Telas resultantes — 360×800 e 1280×720, escuro e claro (1:1)</h2>\n'
        '  <p class="cx-p">Cada quadro é um <code>iframe</code> na largura real (o <code>@media</code> e o <code>@container</code> do app valem dentro do quadro). '
        'As amostras são a página <b>/conta</b> inteira (AuthShell largo + blocos de CM-01 + «Notificações» do PU1), com o bloco novo entre «Notificações» e «Sair»; '
        'o print rola o cartão até o bloco. As amostras são standalone com <code>?tema=claro|escuro</code>; o botão de tema alterna ao vivo. '
        'A faixa tracejada <code>.ses-demo</code> existe só na amostra: mostra o texto que em produção vive na região viva <code>ms-sr</code>. '
        '<b>SS-03</b> (aparelho derrubado → <code>/entrar?motivo=sessao&amp;voltar=%2Fconta</code>) é reuso de CM-05 (M1) — sem peça nova.</p>\n'
        + "".join(out) + '\n</section>'
    )


def gerar_catalogo():
    est = bloco_estados_catalogo()
    comp = bloco_componentes()
    telas = bloco_telas()
    tok = bloco_tokens()
    med = bloco_medidas()
    toc = [("direcao", "§1 Direção"), ("estados", "§2 Estados C81…C88"), ("componentes", "§3 C79–C88"),
           ("telas", "§4 Telas SS-01/SS-02"), ("tokens", "§5 Tokens"), ("medidas", "§6 Medições"), ("handoff", "§7 Handoff SES3/SES5")]
    nav = "".join(f'<a href="#{i}">{t}</a>' for i, t in toc)
    html = f'''<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SES2 · Sessões em Sua conta — catálogo 1:1 (linha, lista, confirmação, estados)</title>
<link rel="stylesheet" href="css/sessoes-ui.css">
<style>{CSS_CATALOGO}</style>
</head>
<body>
{SPRITE_ALL}
<div class="cat">
  <header class="cat-topo">
    <p class="ds-kicker">Mestral RPG · «Vela e tinta» · SES2</p>
    <h1>Sessões ativas: linha de aparelho, lista, ação em massa e confirmação em Sua conta</h1>
    <p>Catálogo offline e 1:1 do pacote <code>ux\\29-sessions-ui</code>. Superfície: <b>Configure</b> — bloco «Onde você está conectado» em <code>/conta</code>. Base de copy/estados: <code>ux\\28-sessions</code> (SES1); visual: <code>ux\\05-design-system</code>. Tema padrão escuro (ADR-0009); claro por <code>html[data-tema="claro"]</code>. Nada de <code>Dialogo</code>/<code>aria-modal</code>: a confirmação é inline (<code>.ms-confirmar</code>).</p>
  </header>
  <nav class="cat-nav" aria-label="Seções do catálogo">{nav}</nav>

<section class="cx" id="direcao">
  <h2>§1 · Direção em 6 linhas</h2>
  <p class="cx-p"><b>Superfície:</b> um bloco <code>.conta-sec</code> em <code>/conta</code>, entre «Notificações» e «Sair» — sem rota, aba ou modal. <b>Hierarquia:</b> 360 primeiro; ① o <code>h2</code> (igual a «Senha»/«Sair») ② a lista (rótulo em negrito + metadados; a linha atual com o selo «Este aparelho» e <b>sem botão</b>) ③ as ações: [Sair deste aparelho] em cada outra linha e [Sair dos outros aparelhos (N)] abaixo da lista, depois da nota. <b>Peso das ações:</b> todas <code>.ms-btn--secundario .ms-btn--48</code>; <b>nenhuma primária, nenhuma destrutiva</b> — o rótulo é «Sair dos outros aparelhos» (nunca «todos»: o atual nunca cai) e a confirmação inline não usa vermelho. <b>Marca de estado:</b> selo textual «Este aparelho» com ponto e borda âmbar (texto + forma, nunca só cor); divisória de 1 px <code>--cor-linha-forte</code> ≥ 3:1 + 16 px de respiro. <b>Estados:</b> A esqueleto de 2 linhas (altura ≈ B com 1 outro) · B lista · C só este (frase no lugar do botão) · D alerta de erro inline · E «Saindo…» → linha some · F 429 «Aguarde N s» · H «já não estava». <b>Movimento:</b> nada anima; <code>prefers-reduced-motion</code> desliga o pouco que o DS anima. <b>Sem hover-only:</b> tudo visível em repouso; o <code>title</code> do <code>&lt;time&gt;</code> é redundante.</p>
</section>

{est}
{comp}
{telas}
{tok}
{med}

<section class="cx" id="handoff">
  <h2>§7 · Handoff curto</h2>
  <p class="cx-p"><b>SES3 (artefatos + ux\\04…08):</b> copie C79–C88 de <code>02-analysis\\01-componentes-sessoes.md</code> e as 16 amostras de <code>telas\\</code> (SS-01 A–F/H/I = 11; SS-02 A–D = 5); incorpore SS-01/SS-02 ao mockup de <code>/conta</code> (CM-01) entre «Notificações» e «Sair»; mantenha a copy literal de <code>ux\\28-sessions\\02-analysis\\03-copy-pt-br.md</code> (as notas <b>TX-03</b> e <b>TX-03c</b> andam juntas no bloco); anote no <code>ux\\08</code> que SES-01…SES-48 são UX e que o bloco tem 10 componentes novos C79–C88.</p>
  <p class="cx-p"><b>SES5 (app\\web):</b> copie <code>css\\extensoes-sessoes.css</code> (8 tokens + C79–C88, sem hex novo) e o markup/aria de <code>02-analysis\\06-handoff-ses3-ses5.md</code> §2. Delta: <code>Conta.jsx</code> — seção entre «Notificações» e «Sair» (ou entre «Senha» e «Sair» se o PU1 não estiver lá), <code>GET /api/auth/sessions</code> ao montar, <code>DELETE /api/auth/sessions/:id</code>, <code>POST /api/auth/sessions/revoke-others</code>, esqueleto com <code>aria-busy</code>, região viva única, foco por linha → próxima linha → <code>h2</code>, SS-02 com <code>autoFocus</code> em [Cancelar] e Esc no gatilho. <b>Não</b> use <code>.ms-btn--destrutivo</code>, <code>&lt;dialog&gt;</code> nem cache para a lista.</p>
  <p class="cx-p" style="color:var(--cor-texto-3);font-size:12px">Arquivos do pacote: <code>00-index.md</code> · <code>01-summary\\resumo-ui.md</code> · <code>02-analysis\\01…06</code> · <code>03-dossiers\\</code> (geradores, medições, prints) · <code>css\\</code> · <code>telas\\</code>.</p>
</section>
</div>
</body>
</html>
'''
    (RAIZ / "index.html").write_text(html, encoding="utf-8")


# ---------------------------------------------------------------- dossiê md das medições
def gerar_dossie_medicoes():
    if not MEDICOES.exists():
        return
    m = json.loads(MEDICOES.read_text(encoding="utf-8"))
    r = m.get("resumo", {})
    L = []
    L.append("# Medições — SES2 · Sessões / aparelhos em «Sua conta» (saída comentada do `medir.mjs`)\n")
    L.append(f"- **Card:** SES2 · **Data da medição:** {m.get('data', '—')} · **Motor:** Chromium headless (Playwright de `app\\e2e\\node_modules`).")
    L.append(f"- **Bruto:** `03-dossiers\\prints\\medicoes.json` · **Script:** `03-dossiers\\medir.mjs` · **Prints:** `03-dossiers\\prints\\*.png`.\n")
    L.append("## Resumo\n")
    L.append("| Métrica | Valor |")
    L.append("|---|---|")
    for k, rot in [("quadros", "quadros medidos (tela × viewport × tema)"), ("prints", "prints 1:1"),
                   ("textos_falhas", "falhas de contraste de texto (AA 4,5:1)"),
                   ("ui_falhas", "falhas de contraste de UI (selo/divisória/borda/foco 3:1)"),
                   ("alvos_abaixo", "alvos < 44 px"), ("alvos_48_falhas", "botões do bloco < 48 px"),
                   ("overflow", "quadros com rolagem horizontal"), ("aria_falhas", "falhas de aria/estrutura"),
                   ("reduced_motion_falhas", "falhas de reduced-motion"), ("menor_texto", "menor contraste de texto"),
                   ("menor_ui", "menor contraste de UI"), ("menor_foco", "menor contraste do anel de foco"),
                   ("salto_a_b_360", "salto A → B (1 outro) em 360 px"), ("salto_a_b_1280", "salto A → B (1 outro) em 1280 px"),
                   ("falhas_total", "falhas totais")]:
        L.append(f"| {rot} | **{r.get(k, m.get(k, '—'))}** |")
    L.append("\n## Pares de contraste (tokens, 2 temas)\n")
    L.append("| Par | escuro | claro | AA |")
    L.append("|---|---|---|---|")
    for x in m.get("pares", []):
        L.append(f"| {x['rot']} | {x.get('escuro', '—')}:1 | {x.get('claro', '—')}:1 | {'ok' if x.get('ok') else 'FALHA'} |")
    L.append("\n## Por tela (menor contraste de texto, menor UI, alvos, overflow, aria)\n")
    L.append("| Tela | viewport | tema | menor texto | menor UI | alvos (n) | alvo mín | overflow | aria |")
    L.append("|---|---|---|---|---|---|---|---|---|")
    for slug, t in m.get("telas", {}).items():
        for vp, temas in t.get("views", {}).items():
            for tema, d in temas.items():
                L.append(f"| {slug} | {vp} | {tema} | {d.get('menorTexto', '—')} | {d.get('menorUI', '—')} | {len(d.get('alvos', []))} | "
                         f"{d.get('alvoMin', '—')} | {d.get('overflowDoc', 0)} | {d.get('ariaOk', '—')} |")
    L.append("\n## Alertas / observações\n")
    obs = m.get("observacoes", [])
    if obs:
        for o in obs:
            L.append(f"- {o}")
    else:
        L.append("- nenhuma observação.")
    L.append("\n## Reproduzir\n")
    L.append("```bash\npython3 ux/29-sessions-ui/03-dossiers/gerar_catalogo.py\nnode ux/29-sessions-ui/03-dossiers/medir.mjs\npython3 ux/29-sessions-ui/03-dossiers/gerar_catalogo.py   # 2º passe embute os números\n```")
    (AQUI / "medicoes-sessions-ui.md").write_text("\n".join(L) + "\n", encoding="utf-8")


def main():
    escrever_css()
    (RAIZ / "telas").mkdir(exist_ok=True)
    for slug, (tid, descr, bloco_html) in AMOSTRAS.items():
        (RAIZ / "telas" / f"{slug}.html").write_text(
            pagina_shell(com_bloco(bloco_html), "Sua conta · Mestral RPG", f"{tid} · {descr}"), encoding="utf-8")
    (RAIZ / "telas" / "_estados.html").write_text(tela_estados(), encoding="utf-8")
    gerar_catalogo()
    gerar_dossie_medicoes()
    print("css:", CSS_FINAL.relative_to(REPO), CSS_FINAL.stat().st_size, "bytes")
    print("telas:", len(AMOSTRAS), "+ _estados | catálogo:", (RAIZ / "index.html").stat().st_size, "bytes")


if __name__ == "__main__":
    main()
