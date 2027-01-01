#!/usr/bin/env python3
"""PU2 · Notificações push — gera CSS combinado, telas 1:1, folha de estados e o catálogo offline.

    python3 ux/27-push-ui/03-dossiers/gerar_catalogo.py

- Lê (somente leitura) app/web/src/styles/{ds,app,auth}.css e concatena com css/extensoes-push.css
  → css/push-ui.css (fonte única do pacote: ds + app + auth + delta PU2).
- Escreve telas/*.html (22 amostras 1:1 standalone, ?tema=claro|escuro) + telas/_estados.html.
- Escreve index.html (catálogo). Se 03-dossiers/prints/medicoes.json existir, embute os números
  e escreve 03-dossiers/medicoes-push-ui.md.
Reprodutível: rodar 2x (1º gera; medir.mjs mede; 2º embute os números).
"""
import datetime
import json
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent                      # ux/27-push-ui
REPO = RAIZ.parent.parent               # raiz do repo
APP = REPO / "app" / "web" / "src" / "styles"
TOPO = REPO / "ux" / "25-barra-topo-icones-ui" / "03-dossiers" / "sprite-topo.svg"
sys.path.insert(0, str(AQUI))

CSS_FONTES = ["ds.css", "app.css", "auth.css"]
CSS_DELTA = RAIZ / "css" / "extensoes-push.css"
CSS_FINAL = RAIZ / "css" / "push-ui.css"
MEDICOES = AQUI / "prints" / "medicoes.json"

# ---------------------------------------------------------------- sprite (topo IB2 + extras usados aqui)
SPRITE_TOPO = TOPO.read_text(encoding="utf-8")
EXTRA = """<symbol id="i-dado" viewBox="0 0 24 24"><path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="M12 7.2l4.2 2.4v4.8L12 16.8l-4.2-2.4V9.6z"/><path d="M12 2.8v4.4M20 7.4l-4 2.4M20 16.6l-4-2.2M12 21.2v-4.4M4 16.6l4-2.2M4 7.4l4 2.2"/></symbol>
<symbol id="i-mesa" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></symbol>
<symbol id="i-ficha" viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 8h6M9 12h6M9 16h4"/></symbol>
<symbol id="i-combate" viewBox="0 0 24 24"><path d="M5 19l9-9M14 5l5 5M11 7l6 6M5 5l4 4M4 20l4-4"/></symbol>
<symbol id="i-caderno" viewBox="0 0 24 24"><path d="M6 3h12v18H6z"/><path d="M9 3v18M12 8h4M12 12h4"/></symbol>
<symbol id="i-biblioteca" viewBox="0 0 24 24"><path d="M4 5h6v15H4zM10 4h6v16h-6z"/><path d="M16 6l4 1-3 14-4-1z"/></symbol>
<symbol id="i-grupo" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.1a3.2 3.2 0 0 1 0 5.8M17.5 14.4c2 .8 3.5 2.8 3.5 5.6"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>
<symbol id="i-info" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/><path d="M12 11v6M12 7.5v.5"/></symbol>
<symbol id="i-alerta" viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></symbol>
<symbol id="i-seta-baixo" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol>
<symbol id="i-seta-direita" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></symbol>
<symbol id="i-envelope" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.6 7.2l8.4 6 8.4-6"/></symbol>
<symbol id="i-sair" viewBox="0 0 24 24"><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></symbol>"""
SPRITE_ALL = SPRITE_TOPO.replace("</svg>", EXTRA + "\n</svg>")

ICONE = lambda n, s=24, cls="ms-icone": (
    f'<svg class="{cls}" width="{s}" height="{s}" aria-hidden="true" focusable="false"><use href="#i-{n}"/></svg>'
)

# ---------------------------------------------------------------- copy fixa (ux\26-push\02-analysis\03-copy-pt-br.md)
APOIO = "Avisamos neste aparelho quando for sua vez no combate, quando o mestre marcar sessão e quando alguém aceitar o seu convite."
ROTULO_MESTRE = "Receber notificações neste aparelho"
TIPOS = [
    ("vez", "«É sua vez» no combate", "Quando o turno chegar ao seu personagem, se você não estiver com a mesa aberta."),
    ("sessao", "Sessão marcada pelo mestre", "Quando o mestre marcar ou mudar uma sessão da mesa."),
    ("convite", "Convite aceito", "Quando alguém que você convidou entrar na mesa."),
]
NOTA_TIPOS_OFF = "Ative as notificações em um aparelho para escolher."
NOTA_RODAPE = ('Os avisos usam o serviço de notificações do seu navegador. Você pode desligar a qualquer momento — '
               'sem afetar a sua conta nem a mesa. Detalhes na <a href="/privacidade">Política de Privacidade</a>')
INSTRUCAO_CHROME = ("Clique no cadeado ao lado do endereço → Notificações → Permitir. Recarregue a página. "
                    "Depois toque em «Já desbloqueei, verificar».")
BANNERS = {
    "PM-1": dict(titulo="Avisar quando aceitarem o convite?",
                 texto="Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta."),
    "PM-2": dict(titulo="Avisar quando for sua vez?",
                 texto="Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta."),
    "PM-3": dict(titulo="Avisar quando marcarem sessão?",
                 texto="Mandamos um aviso quando o mestre marcar ou mudar uma sessão da mesa. Dá para desligar depois em Sua conta."),
}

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

  /* C74 · [Como desbloquear] alterna aria-expanded + painel (sem modal; Esc recolhe) */
  function alternar(b, abrir){
    var p = document.getElementById(b.getAttribute('aria-controls'));
    if (!p) return;
    b.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    p.hidden = !abrir;
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-desbloq]'), function(b){
    b.addEventListener('click', function(){ alternar(b, b.getAttribute('aria-expanded') !== 'true'); });
  });
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Escape') return;
    var b = document.querySelector('[data-desbloq][aria-expanded="true"]');
    if (!b) return;
    alternar(b, false); b.focus();
  });

  var h1 = document.querySelector('h1');
  if (h1 && location.hash !== '#conteudo') { try { h1.focus({ preventScroll: true }); } catch (e) {} }
})();
</script>"""

ANUNCIO = '<p class="sr" id="tema-anuncio" role="status" aria-live="polite"></p>'
SKIP = '<a class="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>'


def botao_tema(cls_extra="", tam=24):
    return (
        f'<button type="button" class="ms-topo-btn ms-topo-btn--tema{cls_extra}" data-btn-tema '
        f'aria-label="Mudar para o tema claro" title="Tema escuro — toque para claro">{ICONE("lua", tam)}</button>'
    )


def pagina(titulo, corpo, descr=""):
    return (
        "<!doctype html>\n<html lang=\"pt-BR\" data-tema=\"escuro\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
        f"<meta name=\"description\" content=\"{descr}\">\n<title>{titulo}</title>\n"
        "<link rel=\"stylesheet\" href=\"../css/push-ui.css\">\n" + TEMA_PRE_PAINT + "\n</head>\n<body>\n"
        + SPRITE_ALL + "\n" + corpo + "\n" + ANUNCIO + "\n" + SCRIPT_TELA + "\n</body>\n</html>\n"
    )


# ---------------------------------------------------------------- C71/C72/C77/C73/C74/C75/C76/C78 — markup
def switch(checked=True, disabled=False, com_id=False):
    attrs = f' role="switch" aria-checked="{"true" if checked else "false"}"'
    if disabled:
        attrs += " disabled"
    return attrs


def linha_switch(rotulo, checked=True, disabled=False, cid="", describedby=""):
    a = f' id="{cid}"' if cid else ""
    if describedby:
        a += f' aria-describedby="{describedby}"'
    a += f' role="switch" aria-checked="{"true" if checked else "false"}"'
    if disabled:
        a += " disabled"
    return (
        f'<button type="button" class="push-switch"{a}><span class="push-switch__rotulo">{rotulo}</span>'
        '<span class="ms-switch" aria-hidden="true"><span class="ms-switch__polegar"></span></span></button>'
    )


def painel_desbloq(aberto=False, btn_id="push-desbloq-b", painel_id="push-desbloq-p", instrucao=INSTRUCAO_CHROME,
                   com_entendi=False):
    exp = ' aria-expanded="true"' if aberto else ' aria-expanded="false"'
    hid = "" if aberto else " hidden"
    seta = ('<svg class="ms-icone push-seta" width="18" height="18" aria-hidden="true" focusable="false">'
            '<use href="#i-seta-baixo"/></svg>')
    return (
        f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="{btn_id}" data-desbloq{exp} '
        f'aria-controls="{painel_id}">Como desbloquear{seta}</button>'
        f'<div class="push-desbloq__painel" id="{painel_id}" role="region" aria-labelledby="{btn_id}"{hid}>'
        f'<p class="ap-p">{instrucao}</p>'
        '<div class="push-desbloq__acoes">'
        '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Já desbloqueei, verificar</button>'
        + ('<button type="button" class="ms-btn ms-btn--terciario">Entendi</button>' if com_entendi else '')
        + '</div></div>'
    )


def tipos_group(habilitados=True, checked=None, com_nota=True):
    """habilitados=False → os 3 switches ficam disabled (+ nota de T=0, salvo com_nota=False).

    REV29-01: sem `checked` explícito o padrão segue `habilitados` — desabilitado = DESLIGADO
    (`aria-checked="false"`, polegar à esquerda); só interruptor habilitado pode sair ligado
    por padrão. `prefs: null` = nenhum tipo ligado (REV24-01).
    """
    if checked is None:
        checked = (True, True, True) if habilitados else (False, False, False)
    itens = []
    for (chave, rotulo, desc), on in zip(TIPOS, checked):
        itens.append(
            '<div class="push-tipo">'
            f'<button type="button" class="push-tipo__btn" role="switch" aria-checked="{"true" if on else "false"}" '
            f'aria-describedby="conta-notif-{chave}-d"{"" if habilitados else " disabled"}>'
            f'<span class="push-tipo__rotulo">{rotulo}</span>'
            '<span class="ms-switch" aria-hidden="true"><span class="ms-switch__polegar"></span></span></button>'
            f'<p class="push-tipo__desc" id="conta-notif-{chave}-d">{desc}</p>'
            '</div>'
        )
    nota = '' if (habilitados or not com_nota) else f'<p class="push-tipos__nota">{NOTA_TIPOS_OFF}</p>'
    return (
        '<div class="push-tipos" role="group" aria-labelledby="conta-notif-tipos" aria-describedby="conta-notif-legenda">'
        '<h3 class="push-tipos__titulo" id="conta-notif-tipos">O que você recebe</h3>'
        '<p class="push-tipos__legenda" id="conta-notif-legenda">Vale para todos os aparelhos.</p>'
        + "".join(itens) + nota + '</div>'
    )


def outros(tipo="outros", n=2):
    """C78 — REV24-07: `outros` = T>1 com id local (mantém este aparelho); `todos` = T>0 sem id local.
    Singular/plural: «em 1 aparelho» / «em 2 aparelhos»; «em 1 outro aparelho» / «em 2 outros aparelhos»
    (REV29-02: C = T=1 sem id local → C78 «todos» com n=1)."""
    if tipo == "todos":
        txt = "Você recebe avisos em 1 aparelho." if n == 1 else f"Você recebe avisos em {n} aparelhos."
        rot, aria = "Desativar em todos os aparelhos", "Desativar avisos em todos os aparelhos"
    else:
        txt = "Você também recebe avisos em 1 outro aparelho." if n == 1 else f"Você também recebe avisos em {n} outros aparelhos."
        rot, aria = "Desativar nos outros aparelhos", "Desativar avisos nos outros aparelhos"
    return (
        '<div class="push-outros">'
        f'<p class="ap-p push-outros__texto">{txt}</p>'
        f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-outros__btn" aria-label="{aria}">{rot}</button>'
        '</div>'
    )


def alerta_erro(titulo, texto, botao="Tentar de novo", role="alert"):
    return (
        '<div class="ms-alerta ms-alerta--auth ms-alerta--status push-alerta" role="' + role + '" aria-atomic="true">'
        f'{ICONE("alerta", 20)}'
        '<div class="ms-alerta__corpo">'
        + (f'<p class="ms-alerta__titulo">{titulo}</p>' if titulo else '')
        + f'<p class="ms-alerta__texto{" ms-alerta__texto--unico" if not titulo else ""}">{texto}</p>'
        + (f'<div class="ms-alerta__acao"><button type="button" class="ms-btn ms-btn--secundario ms-btn--48">{botao}</button></div>' if botao else '')
        + '</div></div>'
    )


def bloco_notif(v):
    """NP-01 — bloco «Notificações» em /conta. v ∈ A, A2, B, B2, BN, C, D, D2, E, E2, F, G, H, I, I2.
    (BN = B com prefs: null — PU-23, REV29-09.)

    Estrutura (REV24-08): linha de estado PERSISTENTE (não-live, alvo do aria-describedby)
    + UMA região role="status" para o feedback transitório (vazia em repouso).
    Prefs (REV24-01): sem linha de prefs = nenhum tipo ligado; tipos default DESLIGADOS.
    """
    apoio = f'<p class="ap-p push-apoio">{APOIO}</p>'
    nota = f'<p class="ap-note push-nota">{NOTA_RODAPE}</p>'
    estado = lambda txt: f'<p class="push-este" id="conta-notif-estado">{txt}</p>'
    feedback = '<p class="push-feedback" id="conta-notif-feedback" role="status" aria-live="polite" aria-atomic="true"></p>'
    conteudo = ""

    if v in ("A", "A2"):
        # REV29-01: em A (prefs: null) os 3 tipos saem DESLIGADOS (aria-checked="false") + disabled
        tipos = tipos_group(habilitados=False, checked=(False, False, False)) if v == "A" else tipos_group(checked=(True, True, True))
        conteudo = (
            apoio +
            '<div class="push-mestre">'
            + linha_switch(ROTULO_MESTRE, checked=False, cid="conta-notif-mestre", describedby="conta-notif-estado")
            + estado("Avisos desligados neste aparelho.") +
            '</div>' + tipos + feedback + (outros("todos", 2) if v == "A2" else "") + nota
        )
    elif v in ("B", "B2"):
        conteudo = (
            apoio +
            '<div class="push-mestre">'
            + linha_switch(ROTULO_MESTRE, checked=True, cid="conta-notif-mestre", describedby="conta-notif-estado")
            + estado("Avisos ativos neste aparelho.") +
            '</div>' + tipos_group() + feedback + (outros("outros", 2) if v == "B2" else "") + nota
        )
    elif v == "C":
        # REV29-02: C = T=1 sem id local → C78 «todos» com n=1 (ux\26-push 03:28)
        conteudo = (
            apoio +
            '<div class="push-mestre">'
            + linha_switch(ROTULO_MESTRE, checked=False, cid="conta-notif-mestre", describedby="conta-notif-estado")
            + estado("Os avisos já estão liberados neste navegador. Ligue para voltar a receber.") +
            '</div>' + tipos_group(checked=(True, False, True)) + feedback + outros("todos", 1) + nota
        )
    elif v == "BN":
        # REV29-09 — B com prefs: null (PU-23/P0: POST ok + PUT /prefs falhou): este aparelho ativo,
        # 3 tipos DESLIGADOS + disabled, alerta role="alert" + [Tentar de novo] (repete só o PUT).
        conteudo = (
            apoio +
            '<div class="push-mestre">'
            + linha_switch(ROTULO_MESTRE, checked=True, cid="conta-notif-mestre", describedby="conta-notif-estado")
            + estado("Avisos ativos neste aparelho.") +
            '</div>' +
            alerta_erro("", "Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.",
                        botao="Tentar de novo") +
            tipos_group(habilitados=False, checked=(False, False, False), com_nota=False) + feedback + nota
        )
    elif v in ("D", "D2"):
        aberto = v == "D2"
        conteudo = (
            apoio +
            '<div class="push-mestre">'
            + linha_switch(ROTULO_MESTRE, checked=False, disabled=True, cid="conta-notif-mestre", describedby="conta-notif-estado")
            + '<div class="ms-alerta ms-alerta--aviso ms-alerta--auth ms-alerta--status push-alerta">'
            + ICONE("alerta", 20) +
            '<div class="ms-alerta__corpo">'
            '<p class="ms-alerta__texto ms-alerta__texto--unico push-este" id="conta-notif-estado">Os avisos estão bloqueados neste navegador.</p>'
            '<div class="ms-alerta__acao">' + painel_desbloq(aberto=aberto) + '</div>'
            '</div></div>'
            '</div>' + tipos_group(habilitados=False, checked=(False, False, False), com_nota=False) + feedback + nota
        )
    elif v == "E":
        conteudo = ('<p class="push-info">Este navegador não recebe notificações do Mestral. '
                    'Tente no Chrome, Edge, Firefox ou Safari atualizados.</p>')
    elif v == "E2":
        conteudo = '<p class="push-info">Neste navegador não dá para receber avisos do Mestral.</p>' 
    elif v == "F":
        conteudo = (
            '<div class="push-info push-info--ios">'
            '<p class="push-info__titulo">No iPhone e iPad, é preciso instalar o app</p>'
            '<p class="ap-p">As notificações só funcionam com o Mestral instalado na Tela de Início. No iPhone/iPad (Safari): '
            'toque em Compartilhar → «Adicionar à Tela de Início». Depois de instalar, abra o Mestral pelo ícone e ative aqui.</p>'
            '</div>'
        )
    elif v == "G":
        conteudo = '<p class="push-info">As notificações estão indisponíveis no momento.</p>'
    elif v == "H":
        conteudo = (
            apoio +
            '<div class="push-mestre">'
            '<p class="ap-nota push-carregando" role="status" aria-busy="true">Carregando notificações</p>'
            '<div class="push-esqueleto" aria-hidden="true">'
            '<span class="ms-esqueleto ms-esqueleto--texto"></span>'
            '<span class="ms-esqueleto ms-esqueleto--texto-2"></span>'
            '</div></div>' + feedback
        )
    elif v == "I":
        conteudo = apoio + alerta_erro("Sem conexão", "Abrir as notificações precisa de conexão.")
    elif v == "I2":
        conteudo = apoio + alerta_erro("Não consegui abrir suas notificações", "Tente de novo em instantes.")
    else:
        raise ValueError(v)

    return (
        f'<section class="conta-sec push-bloco" id="conta-notificacoes" aria-labelledby="conta-notif-t" data-variante="{v}">'
        '<h2 class="conta-sec__titulo" id="conta-notif-t">Notificações</h2>'
        + conteudo +
        '</section>'
    )


# ---------------------------------------------------------------- shell de /conta (AuthShell largo — igual a Conta.jsx)
def tela_conta(v):
    corpo = (
        '<div class="ms-auth" data-tela="NP-01">' + SKIP +
        '<header class="ms-auth-topo">'
        '<a class="ms-auth-topo__marca" href="/" aria-label="Mestral — início">'
        '<svg class="ms-auth-topo__simbolo" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-dado"/></svg>'
        '<span class="ms-auth-topo__nome">Mestral</span></a>' + botao_tema(" pub-tema") + '</header>'
        '<main class="ms-auth__principal" id="conteudo" tabindex="-1"><div class="ms-auth__cartao ms-auth__cartao--largo">'
        '<span class="ms-auth__marca" aria-hidden="true">'
        '<svg class="ms-auth__marca-simbolo" width="32" height="32" viewBox="0 0 24 24" focusable="false"><use href="#i-dado"/></svg>'
        '<span class="ms-auth__marca-nome">Mestral</span></span>'
        '<a class="voltar-link" href="/campanhas">' + ICONE("seta-esquerda", 18) + 'Minhas campanhas</a>'
        '<div class="ms-auth__cabeca"><p class="ms-auth__kicker">Sua conta</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Sua conta</h1></div>'
        '<div class="conta-id"><span class="ms-avatar ms-participante--5 ms-avatar--56" aria-hidden="true">L</span>'
        '<b class="conta-id__nome">Léo Andrade</b></div>'
        '<section class="conta-sec"><h2 class="conta-sec__titulo">Seu e-mail</h2>'
        '<p class="conta-sec__valor" data-readonly="true">leo.andrade@exemplo.com.br</p>'
        '<p class="ap-note">Ainda não dá para trocar o e-mail aqui.</p></section>'
        '<section class="conta-sec"><h2 class="conta-sec__titulo">Como você entra</h2>'
        '<p class="ap-p">Você entra com e-mail e senha e com o Google.</p></section>'
        '<section class="conta-sec"><h2 class="conta-sec__titulo">Senha</h2>'
        '<p class="ap-p">Para trocar a sua senha, confirme a atual e escolha a nova.</p>'
        '<div class="conta-acoes"><a class="ms-btn ms-btn--secundario ms-btn--48" href="/trocar-senha">Trocar senha</a></div></section>'
        + bloco_notif(v) +
        '<section class="conta-sec"><h2 class="conta-sec__titulo">Sair</h2>'
        '<p class="ap-p">Você sai neste aparelho. O que estava guardado para ler offline é apagado.</p>'
        '<div class="conta-acoes"><button type="button" class="ms-btn ms-btn--secundario ms-btn--48">'
        + ICONE("sair", 18) + 'Sair</button></div></section>'
        '<section class="conta-perigo" aria-labelledby="conta-perigo-t">'
        '<h2 class="conta-perigo__titulo" id="conta-perigo-t">' + ICONE("alerta", 18) + 'Excluir minha conta</h2>'
        '<p class="ap-p">Apaga sua conta, seus personagens e o que você escreveu nas mesas. <b>Não tem volta.</b></p>'
        '<div class="conta-acoes"><a class="ms-btn ms-btn--destrutivo ms-btn--48" href="/conta/excluir">Excluir minha conta</a></div>'
        '<p class="ap-note">Antes de confirmar, mostramos exatamente o que é apagado e o que fica.</p></section>'
        '<p class="ap-note conta-rodape">Privacidade: <a href="/privacidade">Política de Privacidade</a> · '
        '<a href="/termos">Termos de Serviço</a></p>'
        '<div class="ms-auth__links"><a class="voltar-link" href="/campanhas">' + ICONE("seta-esquerda", 18) + 'Minhas campanhas</a></div>'
        '</div></main></div>'
    )
    return pagina("Sua conta · Mestral RPG", corpo)


# ---------------------------------------------------------------- shell da campanha (CampaignShell — igual a Shells.jsx)
def cab_campanha(titulo="Crônicas do Vale", papel="Mestre", atual=None, cid="1"):
    cur_a = ' aria-current="page"' if atual == "ajuda" else ""
    cur_c = ' aria-current="page"' if atual == "config" else ""
    papel_html = f"<small>{papel}</small>" if papel else ""
    return (
        '<header class="app-cab">'
        '<a class="ms-btn ms-btn--terciario app-cab__voltar" href="/campanhas" aria-label="Voltar para Campanhas">'
        + ICONE("seta-esquerda", 20) + '<span class="app-cab__voltar-t">Campanhas</span></a>'
        f'<div class="app-cab__t"><b>{titulo}</b>{papel_html}</div>'
        '<div class="app-cab__acoes">' + botao_tema()
        + f'<a class="ms-topo-btn" href="/c/{cid}/ajuda" aria-label="Ajuda"{cur_a}>{ICONE("ajuda", 24)}</a>'
        + f'<a class="ms-topo-btn" href="/c/{cid}/campanha" aria-label="Configurações da campanha"{cur_c}>{ICONE("engrenagem", 24)}</a>'
        + '</div></header>'
    )


def abas_desktop(ativa="mesa"):
    itens = [("mesa", "Mesa"), ("ficha", "Ficha"), ("combate", "Combate"), ("caderno", "Caderno"), ("biblioteca", "Biblioteca")]
    lis = "".join(
        f'<a class="ms-aba" href="/c/1/{i}"' + (' aria-current="page"' if i == ativa else "") + f'>{ICONE(k, 20)}{n}</a>'
        for i, n in itens for k in [i]
    )
    return f'<div class="app-abas"><nav class="ms-abas" aria-label="Seções da campanha">{lis}</nav></div>'


def dock(ativa="mesa"):
    itens = [("mesa", "Mesa"), ("ficha", "Ficha"), ("combate", "Combate"), ("caderno", "Caderno"), ("biblioteca", "Biblioteca")]
    lis = "".join(
        f'<a class="ms-dock__item" href="/c/1/{i}"' + (' aria-current="page"' if i == ativa else "") + f'>{ICONE(i, 24)}{n}</a>'
        for i, n in itens
    )
    return f'<nav class="ms-dock app-dock" aria-label="Seções da campanha">{lis}</nav>'


def shell_campanha(conteudo, ativa="mesa", papel="Mestre", banners="", tela=""):
    return (
        f'<div class="app" data-shell="1" data-tela="{tela}">' + SKIP + cab_campanha(papel=papel) + abas_desktop(ativa)
        + f'<div class="app-banners" id="banners">{banners}</div>'
        + f'<main class="app-corpo" id="conteudo" tabindex="-1"><div class="app-col">{conteudo}</div></main>'
        + dock(ativa) + '</div>'
    )


# ---------------------------------------------------------------- NP-02 (C73) e NP-05 (C75)
def banner_pm(pm, primario_txt="Ativar avisos", primario_aria="Ativar avisos neste aparelho"):
    b = BANNERS[pm]
    return (
        f'<section class="push-banner" role="region" aria-labelledby="push-pm-t" data-pm="{pm}">'
        '<div class="push-banner__corpo">'
        f'<h2 class="push-banner__titulo" id="push-pm-t">{b["titulo"]}</h2>'
        f'<p class="push-banner__texto">{b["texto"]}</p>'
        '</div>'
        '<div class="push-banner__acoes">'
        f'<button type="button" class="ms-btn ms-btn--primario ms-btn--48 push-banner__primario" aria-label="{primario_aria}">{primario_txt}</button>'
        '<button type="button" class="ms-btn ms-btn--terciario push-banner__secundario" '
        'aria-label="Agora, não — não perguntar de novo neste aparelho">Agora não</button>'
        '</div></section>'
    )


def banner_bloqueado(aberto=True):
    return (
        '<div class="push-banner push-banner--bloqueado" role="alert" aria-labelledby="push-pm-t">'
        '<div class="push-banner__corpo">'
        '<p class="push-banner__titulo" id="push-pm-t">Os avisos estão bloqueados neste navegador.</p>'
        '</div>'
        '<div class="push-banner__acoes">' + painel_desbloq(aberto=aberto, com_entendi=True) + '</div>'
        '</div>'
    )


def faixa_reativar():
    return (
        '<div class="app-banner ms-banner ms-banner--aviso push-faixa" role="status" data-banner="push-reativar">'
        + ICONE("alerta", 18) +
        '<div class="ms-banner__corpo">Este aparelho parou de receber avisos.</div>'
        '<div class="ms-banner__acoes">'
        '<button type="button" class="ms-btn ms-btn--secundario push-faixa__reativar" aria-label="Reativar avisos neste aparelho">Reativar</button>'
        '<button type="button" class="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso">'
        + ICONE("x", 20) + '</button>'
        '</div></div>'
    )


def faixa_bloqueada(aberto=True):
    """NP-05 variante bloqueada (REV24-10): ativou='1' e a permissão virou denied — sem [Reativar];
    [Como desbloquear] (aria-expanded) + [Entendi] no painel para dispensar a faixa na sessão."""
    seta = ('<svg class="ms-icone push-seta" width="18" height="18" aria-hidden="true" focusable="false">'
            '<use href="#i-seta-baixo"/></svg>')
    exp = ' aria-expanded="true"' if aberto else ' aria-expanded="false"'
    hid = "" if aberto else " hidden"
    return (
        '<div class="app-banner ms-banner ms-banner--aviso push-faixa push-faixa--bloqueada" role="status" data-banner="push-bloqueado">'
        + ICONE("alerta", 18) +
        '<div class="ms-banner__corpo">Os avisos estão bloqueados neste navegador.</div>'
        '<div class="ms-banner__acoes">'
        f'<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="push-faixa-desbloq" data-desbloq{exp} aria-controls="push-faixa-painel">Como desbloquear{seta}</button>'
        '<button type="button" class="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso">'
        + ICONE("x", 20) + '</button>'
        '</div>'
        f'<div class="push-desbloq__painel" id="push-faixa-painel" role="region" aria-labelledby="push-faixa-desbloq"{hid}>'
        f'<p class="ap-p">{INSTRUCAO_CHROME}</p>'
        '<div class="push-desbloq__acoes"><button type="button" class="ms-btn ms-btn--terciario">Entendi</button></div>'
        '</div></div>'
    )


def corpo_combate():
    return (
        '<p class="ap-kicker">Campanha · Combate</p>'
        '<h1 class="ap-h1" tabindex="-1">Combate</h1>'
        '<p class="ap-meta">Rodada 2 · vez de <b>Lira</b></p>'
        + banner_pm("PM-2") +
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div>'
        '<p class="ms-cartao__titulo">Lira</p><p class="ms-cartao__meta">Marina Costa · PV 18/24 · CA 15</p></div>'
        '<span class="ms-selo ms-selo--atencao">Vez</span></div></div>'
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div>'
        '<p class="ms-cartao__titulo">Tomo</p><p class="ms-cartao__meta">Rui Alves · PV 12/16 · CA 13</p></div></div></div>'
    )


def corpo_convites():
    return (
        '<p class="ap-kicker">Campanha · Convites</p>'
        '<h1 class="ap-h1" tabindex="-1">Convites</h1>'
        '<p class="ap-meta">2 convites abertos · 1 aceito</p>'
        '<div class="ms-alerta ms-alerta--auth ms-alerta--status ms-alerta--sucesso" role="status" aria-live="polite" aria-atomic="true">'
        + ICONE("check", 20) +
        '<div class="ms-alerta__corpo">'
        '<p class="ms-alerta__titulo">Convite enviado para bia@exemplo.com.br</p>'
        '<p class="ms-alerta__texto">A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até 22 de dezembro de 2026.</p>'
        '</div></div>'
        + banner_pm("PM-1") +
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">bia@exemplo.com.br</p>'
        '<p class="ms-cartao__meta">Enviado em 16/12/2026 · aguardando aceite</p></div>'
        '<span class="ms-selo ms-selo--info">Pendente</span></div></div>'
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">rui@exemplo.com.br</p>'
        '<p class="ms-cartao__meta">Aceito em 15/12/2026</p></div>'
        '<span class="ms-selo ms-selo--sucesso">Aceito</span></div></div>'
    )


def corpo_sessoes():
    return (
        '<p class="ap-kicker">Caderno · Sessões</p>'
        '<h1 class="ap-h1" tabindex="-1">Sessões</h1>'
        '<p class="ap-meta">1 sessão marcada</p>'
        + banner_pm("PM-3") +
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">Sessão 4 — A Ponte Partida</p>'
        '<p class="ms-cartao__meta">20/12/2026 · 19h30 · marcada pelo mestre</p></div>'
        '<span class="ms-selo ms-selo--info">Marcada</span></div></div>'
    )


def corpo_mesa():
    return (
        '<div class="mesa-sub"><span class="mesa-sub__cache">Na mesa: 3 jogadores</span><span class="ms-chip">Mestre</span></div>'
        '<div class="mesa-feed">'
        '<article class="ms-evento"><p class="ms-evento__corpo"><b>Léo (Mestre)</b> — A névoa sobe do vale e cobre a estrada.</p></article>'
        '<article class="ms-evento"><p class="ms-evento__corpo"><b>Marina (Lira)</b> — Sigo pela trilha alta, corda na mão.</p></article>'
        '<article class="ms-evento"><p class="ms-evento__corpo"><b>Rui (Tomo)</b> — Acendo a lamparina e espero.</p></article>'
        '</div>'
        '<div class="mesa-comp"><p class="ms-compositor__dica">Mensagem para a mesa</p></div>'
    )


# ---------------------------------------------------------------- folha de estados (C71/C72) — 2 temas por iframe
def tela_estados():
    def cel(rot, extra_attrs, rotulo=ROTULO_MESTRE, cls=""):
        return (
            f'<div class="est-cel"><div class="est-palco">'
            f'<span class="push-switch {cls}" role="switch" {extra_attrs}>'
            f'<span class="push-switch__rotulo">{rotulo}</span>'
            '<span class="ms-switch" aria-hidden="true"><span class="ms-switch__polegar"></span></span></span>'
            f'</div><code>{rot}</code></div>'
        )

    cels = "".join([
        cel("desligado", 'aria-checked="false"'),
        cel("ligado", 'aria-checked="true"'),
        cel("desabilitado · desligado", 'aria-checked="false" aria-disabled="true"'),
        cel("desabilitado · ligado", 'aria-checked="true" aria-disabled="true"'),
        cel("hover (is-hover)", 'aria-checked="false"', cls="is-hover"),
        cel("pressionado (is-pressionado)", 'aria-checked="false"', cls="is-pressionado"),
        cel("foco (is-foco)", 'aria-checked="false"', cls="is-foco"),
    ])
    tipos = "".join(
        '<div class="push-tipo">'
        f'<button type="button" class="push-tipo__btn" role="switch" aria-checked="{"true" if on else "false"}" aria-describedby="est-{c}-d">'
        f'<span class="push-tipo__rotulo">{r}</span>'
        '<span class="ms-switch" aria-hidden="true"><span class="ms-switch__polegar"></span></span></button>'
        f'<p class="push-tipo__desc" id="est-{c}-d">{d}</p></div>'
        for (c, r, d), on in zip(TIPOS, (True, False, True))
    )
    estilo = (
        '<style>'
        'html,body{height:auto!important;overflow:auto!important}'
        '.est-folha{padding:20px}'
        '.est-folha__cartao{max-width:1060px;margin:0 auto;display:flex;flex-direction:column;gap:12px}'
        '.est-grade-2{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}'
        '.est-grade-2 .est-cel{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--cor-linha);border-radius:var(--raio-md);background:var(--cor-superficie-1)}'
        '.est-grade-2 .est-cel code{font-family:var(--fonte-dado);font-size:12px;color:var(--cor-texto-3)}'
        '</style>'
    )
    corpo = (
        estilo + '<div class="est-folha" data-tela="C71/C72">' + SKIP +
        '<div class="est-folha__cartao">'
        '<p class="ap-kicker">C71 · interruptor</p>'
        '<h1 class="ap-h1 ap-h1--sm" tabindex="-1">Estados do interruptor e da linha de tipo</h1>'
        '<p class="ap-meta">1:1 — trilho 52×30, polegar 22, linha 48 de alvo. O estado nunca depende só de cor: posição do polegar + aria-checked + texto.</p>'
        '<div class="est-grade-2">' + cels + '</div>'
        '<p class="ap-kicker" style="margin-top:8px">C72 · linha de tipo</p>'
        '<div class="push-tipos" style="max-width:520px">' + tipos + '</div>'
        '<p class="ap-kicker" style="margin-top:8px">C77 · linha de estado persistente × região de feedback</p>'
        '<div class="push-mestre" style="max-width:520px">'
        '<p class="push-este" id="est-este">Avisos ativos neste aparelho.</p>'
        '<p class="push-feedback" role="status" aria-live="polite" aria-atomic="true">«É sua vez» ligado.</p>'
        '</div>'
        '</div></div>'
    )
    return pagina("Estados — C71/C72 · Mestral RPG", corpo)


TELAS = {
    "np-01-a.html": ("NP-01 A", "permissão não pedida, nenhum aparelho com avisos (tipos desabilitados + nota)", lambda: tela_conta("A")),
    "np-01-a-outros.html": ("NP-01 A + outros", "sem avisos neste aparelho; outros 2 recebem (T>0, id local ausente) → «Desativar em todos os aparelhos»", lambda: tela_conta("A2")),
    "np-01-b.html": ("NP-01 B", "ativo neste aparelho", lambda: tela_conta("B")),
    "np-01-b-outros.html": ("NP-01 B + outros", "ativo + linha «outros aparelhos» (T=3)", lambda: tela_conta("B2")),
    "np-01-b-prefs-null.html": ("NP-01 B (prefs: null)", "este aparelho ativo, mas o PUT das preferências falhou (PU-23): tipos desligados + alerta + «Tentar de novo»", lambda: tela_conta("BN")),
    "np-01-c.html": ("NP-01 C", "permissão dada, sem assinatura (C com T=1, sem id local): C78 «todos»", lambda: tela_conta("C")),
    "np-01-d.html": ("NP-01 D", "bloqueado — recolhido", lambda: tela_conta("D")),
    "np-01-d-expandido.html": ("NP-01 D", "bloqueado — «Como desbloquear» expandido (Chrome/Edge no computador)", lambda: tela_conta("D2")),
    "np-01-e.html": ("NP-01 E", "sem suporte", lambda: tela_conta("E")),
    "np-01-e-http.html": ("NP-01 E (sem HTTPS)", "contexto inseguro (iPad UA desktop / !isSecureContext usa a mesma)", lambda: tela_conta("E2")),
    "np-01-f.html": ("NP-01 F", "iOS sem PWA instalada", lambda: tela_conta("F")),
    "np-01-g.html": ("NP-01 G", "indisponível (configurado:false, sem VAPID)", lambda: tela_conta("G")),
    "np-01-h.html": ("NP-01 H", "carregando (status + esqueleto de 2 linhas)", lambda: tela_conta("H")),
    "np-01-i.html": ("NP-01 I", "offline", lambda: tela_conta("I")),
    "np-01-i-erro.html": ("NP-01 I", "erro 5xx", lambda: tela_conta("I2")),
    "np-02-pm1.html": ("NP-02 PM-1", "Convites (mestre) — após enviar convite", lambda: pagina("Convites · Crônicas do Vale · Mestral RPG",
                                                                                    shell_campanha(corpo_convites(), ativa="mesa", papel="Mestre", tela="NP-02 PM-1"))),
    "np-02-pm2.html": ("NP-02 PM-2", "Combate (jogador) — combate ativo", lambda: pagina("Combate · Crônicas do Vale · Mestral RPG",
                                                                                          shell_campanha(corpo_combate(), ativa="combate", papel="Jogador", tela="NP-02 PM-2"))),
    "np-02-pm3.html": ("NP-02 PM-3", "Caderno → Sessões (jogador) — sessão marcada", lambda: pagina("Sessões · Crônicas do Vale · Mestral RPG",
                                                                                                    shell_campanha(corpo_sessoes(), ativa="caderno", papel="Jogador", tela="NP-02 PM-3"))),
    "np-02-bloqueado.html": ("NP-02 bloqueado", "PM-2 → negou: o banner vira o aviso bloqueado inline (expandido)", lambda: pagina(
        "Combate · Crônicas do Vale · Mestral RPG",
        shell_campanha(
            '<p class="ap-kicker">Campanha · Combate</p><h1 class="ap-h1" tabindex="-1">Combate</h1>'
            '<p class="ap-meta">Rodada 2 · vez de <b>Lira</b></p>' + banner_bloqueado(True)
            + '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">Lira</p>'
              '<p class="ms-cartao__meta">Marina Costa · PV 18/24 · CA 15</p></div>'
              '<span class="ms-selo ms-selo--atencao">Vez</span></div></div>',
            ativa="combate", papel="Jogador", tela="NP-02 bloqueado"))),
    "np-02-erro.html": ("NP-02 erro", "PM-2 → erro de rede: banner continua + alerta + «Tentar de novo»", lambda: pagina(
        "Combate · Crônicas do Vale · Mestral RPG",
        shell_campanha(
            '<p class="ap-kicker">Campanha · Combate</p><h1 class="ap-h1" tabindex="-1">Combate</h1>'
            '<p class="ap-meta">Rodada 2 · vez de <b>Lira</b></p>'
            + banner_pm("PM-2", primario_txt="Tentar de novo")
            + '<div class="ms-alerta ms-alerta--auth ms-alerta--status push-alerta push-banner-erro" role="alert" aria-atomic="true">'
            + ICONE("alerta", 20) +
            '<div class="ms-alerta__corpo"><p class="ms-alerta__texto ms-alerta__texto--unico">'
            'Não consegui ativar os avisos agora. Nada mudou. Tente de novo.</p></div></div>'
            + '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">Lira</p>'
              '<p class="ms-cartao__meta">Marina Costa · PV 18/24 · CA 15</p></div>'
              '<span class="ms-selo ms-selo--atencao">Vez</span></div></div>',
            ativa="combate", papel="Jogador", tela="NP-02 erro"))),
    "np-05.html": ("NP-05", "faixa «Este aparelho parou de receber avisos.» na campanha (Mesa)", lambda: pagina(
        "Mesa · Crônicas do Vale · Mestral RPG",
        shell_campanha(corpo_mesa(), ativa="mesa", papel="Mestre", banners=faixa_reativar(), tela="NP-05"))),
    "np-05-bloqueado.html": ("NP-05 bloqueada", "ativou='1' + permissão virada `denied`: sem [Reativar]; [Como desbloquear] expandido + [Entendi]", lambda: pagina(
        "Mesa · Crônicas do Vale · Mestral RPG",
        shell_campanha(corpo_mesa(), ativa="mesa", papel="Mestre", banners=faixa_bloqueada(True), tela="NP-05 bloqueada"))),
}

# ---------------------------------------------------------------- CSS combinado
def ler_fonte(nome):
    """Lê app/web/src/styles/<nome> de HEAD (git show) para o pacote não herdar o working tree
    de outros cards; cai para o arquivo em disco se o git não estiver disponível."""
    try:
        r = subprocess.run(["git", "-C", str(REPO), "show", f"HEAD:app/web/src/styles/{nome}"], capture_output=True, check=True)
        txt = r.stdout.decode("utf-8")
        if txt.strip():
            return txt, "HEAD"
    except Exception:
        pass
    return (APP / nome).read_text(encoding="utf-8"), "working tree"


def escrever_css():
    partes = []
    for nome in CSS_FONTES:
        txt, origem = ler_fonte(nome)
        partes.append(f"/* ===== app/web/src/styles/{nome} (cópia somente leitura — {origem} — em {datetime.date.today().isoformat()}) ===== */\n")
        partes.append(txt)
    partes.append("\n/* ===== delta PU2: css/extensoes-push.css ===== */\n")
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


def bloco_estados_catalogo():
    """§2 — C71/C72 em 1:1 nos 2 temas (iframes da folha de estados, tema real via html[data-tema])."""
    fr = "".join(
        f'<figure class="fr"><figcaption>1:1 · {tema}</figcaption>'
        f'<iframe src="telas/_estados.html?tema={tema}" width="1100" height="700" loading="lazy" title="C71/C72 estados — {tema}"></iframe></figure>'
        for tema in ("escuro", "claro")
    )
    return f'''
<section class="cx" id="c71">
  <h2>§2 · C71 interruptor + C72 linha de tipo — estados 1:1 (2 temas)</h2>
  <p class="cx-p">A folha <code>telas/_estados.html</code> roda com o tema real do documento (<code>?tema=escuro|claro</code> → <code>html[data-tema]</code>), então cada cor vem dos mesmos tokens do app — nada de cor fixa no catálogo. Estados: desligado, ligado, desabilitado (desligado e ligado), hover, pressionado e foco forçados por <code>.is-*</code> (só no catálogo; em produção valem <code>:hover</code>, <code>:active</code>, <code>:focus-visible</code>).</p>
  <div class="est-par">{fr}</div>
  <table class="cx-tab">
    <thead><tr><th>Estado</th><th>aria / atributo</th><th>Trilho</th><th>Polegar</th><th>Texto do rótulo</th></tr></thead>
    <tbody>
      <tr><td>desligado</td><td><code>role="switch" aria-checked="false"</code></td><td><code>--push-trilho-off</code> + borda 2 px <code>--push-trilho-borda</code></td><td>esquerda · <code>--push-polegar-off</code></td><td><code>--cor-texto</code></td></tr>
      <tr><td>ligado</td><td><code>aria-checked="true"</code></td><td><code>--push-trilho-on</code> (= <code>--cor-primaria</code>) + borda idem</td><td>direita · <code>--push-polegar-on</code></td><td><code>--cor-texto</code></td></tr>
      <tr><td>desabilitado</td><td><code>disabled</code> (fora do Tab)</td><td>borda <b>tracejada</b> <code>--push-trilho-borda</code> + <code>--push-trilho-off</code></td><td><code>--push-polegar-desab</code> (posição segue <code>aria-checked</code>)</td><td><b>AA mantido</b> (<code>--cor-texto</code>)</td></tr>
      <tr><td>hover</td><td>—</td><td>linha ganha <code>--cor-superficie-2</code></td><td>—</td><td>—</td></tr>
      <tr><td>pressionado</td><td>—</td><td>linha ganha <code>--cor-superficie-3</code></td><td>—</td><td>—</td></tr>
      <tr><td>foco</td><td><code>:focus-visible</code></td><td colspan="3">anel 2 px <code>--cor-foco</code>, offset 2 px (o mesmo do DS; visível no switch desligado e na linha)</td></tr>
    </tbody>
  </table>
</section>'''


def bloco_tokens():
    return '''
<section class="cx" id="tokens">
  <h2>§5 · Tokens novos (10) e reuso</h2>
  <table class="cx-tab">
    <thead><tr><th>Token</th><th>Valor</th><th>Onde</th></tr></thead>
    <tbody>
      <tr><td><code>--push-trilho-largura</code></td><td><code>52px</code></td><td>largura do trilho do C71</td></tr>
      <tr><td><code>--push-trilho-altura</code></td><td><code>30px</code></td><td>altura do trilho do C71</td></tr>
      <tr><td><code>--push-polegar-tam</code></td><td><code>22px</code></td><td>diâmetro do polegar do C71</td></tr>
      <tr><td><code>--push-alvo</code></td><td><code>48px</code></td><td>altura mínima da linha clicável do interruptor (C71/C72)</td></tr>
      <tr><td><code>--push-trilho-on</code></td><td><code>var(--cor-primaria)</code></td><td>trilho ligado (2 temas herdam a primária)</td></tr>
      <tr><td><code>--push-trilho-off</code></td><td><code>var(--cor-superficie-2)</code></td><td>preenchimento do trilho desligado/desabilitado</td></tr>
      <tr><td><code>--push-trilho-borda</code></td><td><code>var(--cor-linha-forte)</code></td><td>borda 2 px do trilho desligado e desabilitado (3:1 nos 2 temas)</td></tr>
      <tr><td><code>--push-polegar-on</code></td><td><code>var(--cor-texto-sobre-primaria)</code></td><td>polegar com o interruptor ligado</td></tr>
      <tr><td><code>--push-polegar-off</code></td><td><code>var(--cor-texto-2)</code></td><td>polegar com o interruptor desligado</td></tr>
      <tr><td><code>--push-polegar-desab</code></td><td><code>var(--cor-texto-desabilitado)</code></td><td>polegar do interruptor desabilitado</td></tr>
    </tbody>
  </table>
  <p class="cx-p"><b>Reuso sem token novo:</b> <code>.ms-btn</code> / <code>.ms-btn--primario|secundario|terciario</code> / <code>--48</code> / <code>--bloco</code> / <code>--icone</code> · <code>.ms-alerta</code> + <code>--auth</code> + <code>--aviso|sucesso|info</code> (AlertaAuth/StatusBanner) · <code>.ms-banner</code> + <code>--aviso</code> (faixa NP-05) · <code>.ms-esqueleto</code> · <code>.conta-sec</code> / <code>.ap-p</code> / <code>.ap-note</code> / <code>.conta-acoes</code> · anel de foco global. <b>Nenhum hex novo no delta.</b></p>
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
    <div class="cx-card"><b>{r.get("ui_falhas", "—")}</b><span>falhas de contraste de UI (trilho, polegar, foco — 3:1)</span></div>
    <div class="cx-card"><b>{r.get("alvos_abaixo", "—")}</b><span>alvos &lt; 44 px</span></div>
    <div class="cx-card"><b>{r.get("alvos_48_falhas", "—")}</b><span>ações primárias &lt; 48 px</span></div>
    <div class="cx-card"><b>{r.get("overflow", "—")}</b><span>quadros com rolagem horizontal</span></div>
    <div class="cx-card"><b>{r.get("aria_falhas", "—")}</b><span>falhas de aria/estrutura</span></div>
    <div class="cx-card"><b>{r.get("menor_texto", "—")}</b><span>menor contraste de texto</span></div>
    <div class="cx-card"><b>{r.get("menor_ui", "—")}</b><span>menor contraste de UI (trilho/polegar)</span></div>
    <div class="cx-card"><b>{r.get("menor_foco", "—")}</b><span>menor contraste do anel de foco</span></div>
    <div class="cx-card"><b>{r.get("prints", "—")}</b><span>prints 1:1</span></div>
    <div class="cx-card"><b>{r.get("quadros", "—")}</b><span>quadros medidos (tela × viewport × tema)</span></div>
    <div class="cx-card"><b>{r.get("reduced_motion_falhas", "—")}</b><span>falhas de reduced-motion (transição ≠ none)</span></div>
  </div>
  <h3>Pares de contraste (tokens)</h3>
  <table class="cx-tab"><thead><tr><th>Par</th><th>escuro</th><th>claro</th><th>AA</th></tr></thead><tbody>{linhas}</tbody></table>
  <p class="cx-p">Detalhe por tela/estado: <code>02-analysis\\04-contraste-alvos-medicoes.md</code> e <code>03-dossiers\\medicoes-push-ui.md</code>.</p>
</section>'''


def bloco_telas():
    grupos = [
        ("NP-01 — bloco «Notificações» em Sua conta (15 estados)", [
            "np-01-a.html", "np-01-a-outros.html", "np-01-b.html", "np-01-b-outros.html", "np-01-b-prefs-null.html", "np-01-c.html", "np-01-d.html", "np-01-d-expandido.html",
            "np-01-e.html", "np-01-e-http.html", "np-01-f.html", "np-01-g.html", "np-01-h.html", "np-01-i.html", "np-01-i-erro.html"]),
        ("NP-02 — banner contextual (3 momentos + bloqueado + erro)", [
            "np-02-pm1.html", "np-02-pm2.html", "np-02-pm3.html", "np-02-bloqueado.html", "np-02-erro.html"]),
        ("NP-05 — faixa «parou de receber» (reativar e bloqueada)", ["np-05.html", "np-05-bloqueado.html"]),
    ]
    out = []
    for titulo, arqs in grupos:
        blocos = []
        for arq in arqs:
            tid, descr, _ = TELAS[arq]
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
        '  <p class="cx-p">Cada quadro é um <code>iframe</code> na largura real (as media queries e o <code>@container</code> do app valem dentro do quadro). '
        'As amostras são standalone com <code>?tema=claro|escuro</code>; o botão de tema alterna ao vivo e o botão «Como desbloquear» expande/recolhe (Esc recolhe). '
        'Nos quadros de NP-01 o print rola o cartão até o bloco «Notificações» (ele fica abaixo da dobra, depois de «Senha»).</p>\n'
        + "".join(out) + '\n</section>'
    )


def gerar_catalogo():
    ic = bloco_estados_catalogo()
    telas = bloco_telas()
    tok = bloco_tokens()
    med = bloco_medidas()
    toc = [("direcao", "§1 Direção"), ("c71", "§2 C71/C72 estados"), ("blocos", "§3 C73–C78"), ("telas", "§4 Telas NP-01…NP-05"),
           ("tokens", "§5 Tokens"), ("medidas", "§6 Medições"), ("handoff", "§7 Handoff PU3/PU5")]
    nav = "".join(f'<a href="#{i}">{t}</a>' for i, t in toc)
    html = f'''<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PU2 · Notificações push — catálogo 1:1 (banner, cartão de preferências, estados)</title>
<link rel="stylesheet" href="css/push-ui.css">
<style>{CSS_CATALOGO}</style>
</head>
<body>
{SPRITE_ALL}
<div class="cat">
  <header class="cat-topo">
    <p class="ds-kicker">Mestral RPG · «Vela e tinta» · PU2</p>
    <h1>Notificações push: banner de permissão, cartão de preferências e estados</h1>
    <p>Catálogo offline e 1:1 do pacote <code>ux\\27-push-ui</code>. Superfície: <b>Configure</b> (Sua conta) + <b>Operate</b> (banner contextual no fluxo). Base de copy e estados: <code>ux\\26-push</code> (PU1); visual: <code>ux\\05-design-system</code>. Tema padrão escuro (ADR-0009); claro por <code>html[data-tema="claro"]</code>. Nada de <code>Dialogo</code>/<code>aria-modal</code>: o banner e o painel de desbloqueio vivem no fluxo.</p>
  </header>
  <nav class="cat-nav" aria-label="Seções do catálogo">{nav}</nav>

<section class="cx" id="direcao">
  <h2>§1 · Direção em 6 linhas</h2>
  <p class="cx-p"><b>Superfície:</b> cartão de preferências (Configure) e prompt contextual (Operate) — não um diálogo. <b>Hierarquia:</b> 360 primeiro; no bloco, ① o estado deste aparelho (o interruptor-mestre é o único controle em A/B/C) ② os 3 tipos com descrição ③ «outros aparelhos» ④ a nota de privacidade; no banner, ① a pergunta ② a frase com a saída («Dá para desligar depois em Sua conta.») ③ [Ativar avisos] (48) ④ [Agora não] (44). <b>Marca de estado:</b> interruptor = trilho com borda 2 px + polegar que muda de lado (posição + <code>aria-checked</code> + linha de estado em texto) — nunca só cor. <b>Tom:</b> E/F/G são informação discreta (barra neutra, sem ícone vermelho); D usa o tom de aviso do <code>.ms-alerta</code>; erro usa <code>.ms-alerta</code> de erro. <b>Movimento:</b> polegar e cores em 120 ms; <code>prefers-reduced-motion</code> desliga tudo; o banner não desliza. <b>Sem hover-only:</b> descrições e estados sempre visíveis.</p>
</section>

{ic}

<section class="cx" id="blocos">
  <h2>§3 · C73 banner · C74 painel de desbloqueio · C75 faixa · C76 info discreto · C77 bloco · C78 outros aparelhos</h2>
  <p class="cx-p"><b>C77 bloco «Notificações» (NP-01):</b> <code>&lt;section class="conta-sec push-bloco" id="conta-notificacoes" aria-labelledby="conta-notif-t"&gt;</code> entre «Senha» e «Sair», na mesma coluna do AuthShell (600 px); linha de estado persistente <code>id="conta-notif-estado"</code> (não-live) + <code>role="status"</code> de feedback (<code>conta-notif-feedback</code>). <b>C73 banner (NP-02):</b> <code>&lt;section class="push-banner" role="region" aria-labelledby="push-pm-t"&gt;</code> no topo do conteúdo da tela do momento, no fluxo; em 360 os botões empilham, em ≥768 ficam lado a lado à direita. <b>C74:</b> botão <code>[Como desbloquear]</code> com <code>aria-expanded</code> + <code>aria-controls</code>; painel <code>role="region"</code> com <code>hidden</code> quando recolhido; <kbd>Esc</kbd> recolhe e devolve o foco. <b>C75 faixa (NP-05):</b> <code>.app-banner.ms-banner.ms-banner--aviso.push-faixa</code> dentro de <code>.app-banners</code>, <code>role="status"</code>. <b>C76:</b> E/F/G em <code>.push-info</code>. <b>C78:</b> «outros aparelhos» quando T &gt; 1 com id local e «em todos os aparelhos» quando T &gt; 0 sem id local (inclui C, T=1); o botão tem <code>aria-label="Desativar avisos nos outros aparelhos"</code> ou <code>aria-label="Desativar avisos em todos os aparelhos"</code>.</p>
  <table class="cx-tab">
    <thead><tr><th>Componente</th><th>Classe raiz</th><th>Semântica</th><th>Alvo</th><th>Onde aparece</th></tr></thead>
    <tbody>
      <tr><td>C71 interruptor</td><td><code>.ms-switch</code> + <code>.push-switch</code> / <code>.push-tipo__btn</code></td><td><code>role="switch" aria-checked aria-describedby</code></td><td>linha ≥ 48 · trilho 52×30</td><td>NP-01 (A/B/C/D), C72</td></tr>
      <tr><td>C72 linha de tipo</td><td><code>.push-tipo</code></td><td><code>role="switch"</code> + descrição em <code>aria-describedby</code></td><td>linha ≥ 48</td><td>NP-01 (A–D)</td></tr>
      <tr><td>C73 banner de permissão</td><td><code>.push-banner</code></td><td><code>role="region" aria-labelledby</code> (bloqueado: <code>role="alert"</code>)</td><td>primário 48 · «Agora não» 44</td><td>Convites (PM-1), Combate (PM-2), Caderno → Sessões (PM-3)</td></tr>
      <tr><td>C74 painel «Como desbloquear»</td><td><code>.push-desbloq__painel</code></td><td>botão <code>aria-expanded aria-controls</code> · painel <code>role="region" hidden</code></td><td>44–48</td><td>NP-01 D, NP-02 bloqueado</td></tr>
      <tr><td>C75 faixa de reativação</td><td><code>.push-faixa</code> (+ <code>--bloqueada</code>)</td><td><code>role="status"</code> · <code>aria-label="Fechar aviso"</code> no ×</td><td>44 · 44×44</td><td>Campanha (Banners): reativar e bloqueada</td></tr>
      <tr><td>C76 estado informativo</td><td><code>.push-info</code></td><td>texto puro (sem ícone de erro)</td><td>—</td><td>NP-01 E/F/G</td></tr>
      <tr><td>C77 bloco «Notificações»</td><td><code>.push-bloco</code></td><td><code>&lt;section aria-labelledby&gt;</code> + 1 <code>role="status"</code></td><td>—</td><td>NP-01 A–I</td></tr>
      <tr><td>C78 outros aparelhos</td><td><code>.push-outros</code></td><td><code>&lt;p&gt;</code> + botão com <code>aria-label</code></td><td>48</td><td>NP-01 A+outros, B+outros (T &gt; 1) e C (T = 1 sem id local)</td></tr>
    </tbody>
  </table>
  <p class="cx-nota">Amostras 1:1 de cada um: §4 (iframes) e <code>telas\\*.html</code>. Anatomia/aria completos: <code>02-analysis\\01-componentes-push.md</code>.</p>
</section>

{telas}
{tok}
{med}

<section class="cx" id="handoff">
  <h2>§7 · Handoff curto</h2>
  <p class="cx-p"><b>PU3 (artefatos + ux\\04…08):</b> copie os 8 componentes de <code>02-analysis\\01-componentes-push.md</code> (C71–C78) e as 22 amostras de <code>telas\\</code>; NP-01 = 15 estados (A–I, D recolhido e expandido, B com outros aparelhos, B com <code>prefs: null</code> — PU-23, C com C78, I offline e erro); NP-02 = PM-1…PM-3 + bloqueado + erro; NP-05 = faixa. Incorpore PU-01…PU-56 sem reescrever a copy de <code>ux\\26-push\\03</code>.</p>
  <p class="cx-p"><b>PU5 (app\\web):</b> copie <code>css\\extensoes-push.css</code> (10 tokens + C71–C78, sem hex novo) e o markup/aria de <code>02-analysis\\06-handoff-pu3-pu5.md</code>. Deltas: <code>Conta.jsx</code> (bloco entre «Senha» e «Sair»), <code>Campanha.jsx</code>/<code>Combate.jsx</code>/<code>Caderno.jsx</code> (NP-02), <code>Shells.jsx Banners</code> (NP-05), <code>sw-template.js</code> (push/notificationclick), <code>src/push.js</code>. Badge (P1): <code>03-dossiers\\badge-96.svg</code>.</p>
  <p class="cx-p" style="color:var(--cor-texto-3);font-size:12px">Arquivos do pacote: <code>00-index.md</code> · <code>01-summary\\resumo-ui.md</code> · <code>02-analysis\\01…06</code> · <code>03-dossiers\\</code> (geradores, medições, prints, badge) · <code>css\\</code> · <code>telas\\</code>.</p>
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
    L.append("# Medições — PU2 · Notificações push (saída comentada do `medir.mjs`)\n")
    L.append(f"- **Card:** PU2 · **Data da medição:** {m.get('data', '—')} · **Motor:** Chromium headless (Playwright de `app\\e2e\\node_modules`).")
    L.append(f"- **Bruto:** `03-dossiers\\prints\\medicoes.json` · **Script:** `03-dossiers\\medir.mjs` · **Prints:** `03-dossiers\\prints\\*.png`.\n")
    L.append("## Resumo\n")
    L.append("| Métrica | Valor |")
    L.append("|---|---|")
    for k, rot in [("quadros", "quadros medidos (tela × viewport × tema)"), ("prints", "prints 1:1"), ("textos_falhas", "falhas de contraste de texto (AA 4,5:1)"),
                   ("ui_falhas", "falhas de contraste de UI (trilho/polegar/foco 3:1)"), ("alvos_abaixo", "alvos < 44 px"),
                   ("alvos_48_falhas", "ações primárias < 48 px"), ("overflow", "quadros com rolagem horizontal"),
                   ("aria_falhas", "falhas de aria/estrutura"), ("uses_vazios", "<use> com getBBox 0×0"),
                   ("reduced_motion_falhas", "falhas de reduced-motion"), ("menor_texto", "menor contraste de texto"),
                   ("menor_ui", "menor contraste de UI"), ("menor_foco", "menor contraste do anel de foco")]:
        L.append(f"| {rot} | **{r.get(k, '—')}** |")
    L.append(f"| falhas totais | **{m.get('falhas_total', '—')}** |")
    L.append("\n## Pares de contraste (tokens, 2 temas)\n")
    L.append("| Par | escuro | claro | AA |")
    L.append("|---|---|---|---|")
    for x in m.get("pares", []):
        L.append(f"| {x['rot']} | {x.get('escuro', '—')}:1 | {x.get('claro', '—')}:1 | {'ok' if x.get('ok') else 'FALHA'} |")
    L.append("\n## Por tela (menor contraste de texto, menor UI, alvos, overflow)\n")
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
    L.append("```bash\npython3 ux/27-push-ui/03-dossiers/gerar_catalogo.py\nnode ux/27-push-ui/03-dossiers/medir.mjs\npython3 ux/27-push-ui/03-dossiers/gerar_catalogo.py   # 2º passe embute os números\n```")
    (AQUI / "medicoes-push-ui.md").write_text("\n".join(L) + "\n", encoding="utf-8")


def main():
    escrever_css()
    (RAIZ / "telas").mkdir(exist_ok=True)
    for arq, (tid, descr, fn) in TELAS.items():
        (RAIZ / "telas" / arq).write_text(fn(), encoding="utf-8")
    (RAIZ / "telas" / "_estados.html").write_text(tela_estados(), encoding="utf-8")
    gerar_catalogo()
    gerar_dossie_medicoes()
    print("css:", CSS_FINAL.relative_to(REPO), CSS_FINAL.stat().st_size, "bytes")
    print("telas:", len(TELAS), "+ _estados | catálogo:", (RAIZ / "index.html").stat().st_size, "bytes")


if __name__ == "__main__":
    main()
