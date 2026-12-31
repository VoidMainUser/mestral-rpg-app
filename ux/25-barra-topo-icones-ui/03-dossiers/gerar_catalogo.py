#!/usr/bin/env python3
"""IB2 · Barra de topo — gera CSS combinado, telas 1:1 e o catálogo offline.

    python3 ux/25-barra-topo-icones-ui/03-dossiers/gerar_catalogo.py

- Lê (somente leitura) app/web/src/styles/{ds,app,auth}.css e concatena com css/extensoes-topo.css
  → css/barra-topo-ui.css (fonte única do pacote).
- Escreve telas/*.html (amostras 1:1 standalone, ?tema=claro|escuro).
- Escreve index.html (catálogo). Se 03-dossiers/prints/medicoes.json existir, embute os números.
Reprodutível: rodar 2x (1º gera; medir.mjs mede; 2º embute os números).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent                      # ux/25-barra-topo-icones-ui
REPO = RAIZ.parent.parent               # raiz do repo
APP = REPO / "app" / "web" / "src" / "styles"
sys.path.insert(0, str(AQUI))

CSS_FONTES = ["ds.css", "app.css", "auth.css"]
CSS_DELTA = RAIZ / "css" / "extensoes-topo.css"
CSS_FINAL = RAIZ / "css" / "barra-topo-ui.css"
SPRITE_TOPO = (AQUI / "sprite-topo.svg").read_text(encoding="utf-8")
MEDICOES = AQUI / "prints" / "medicoes.json"

# ---------------------------------------------------------------- sprite extra (conteúdo das telas)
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
<symbol id="i-seta-direita" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></symbol>
<symbol id="i-envelope" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.6 7.2l8.4 6 8.4-6"/></symbol>
<symbol id="i-sair" viewBox="0 0 24 24"><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></symbol>"""

# REV17-01: os 13 <symbol> extras precisam ficar DENTRO do <svg> do sprite (SPRITE_TOPO termina em "</svg>").
SPRITE_ALL = SPRITE_TOPO.replace("</svg>", EXTRA + "\n</svg>")

# ---------------------------------------------------------------- helpers
ICONE = lambda n, s=24: f'<svg class="ms-icone" width="{s}" height="{s}" aria-hidden="true" focusable="false"><use href="#i-{n}"/></svg>'


def botao_tema(cls_extra="", tam=24):
    return (
        f'<button type="button" class="ms-topo-btn ms-topo-btn--tema{cls_extra}" data-btn-tema '
        f'aria-label="Mudar para o tema claro" title="Tema escuro — toque para claro">{ICONE("lua", tam)}</button>'
    )


def cab_campanha(titulo="Crônicas do Vale", papel="Mestre", atual=None, cid="1"):
    cur_a = ' aria-current="page"' if atual == "ajuda" else ""
    cur_c = ' aria-current="page"' if atual == "config" else ""
    papel_html = f"<small>{papel}</small>" if papel else ""
    return (
        '<header class="app-cab">'
        f'<a class="ms-btn ms-btn--terciario app-cab__voltar" href="/campanhas" aria-label="Voltar para Campanhas">{ICONE("seta-esquerda", 20)}'
        '<span class="app-cab__voltar-t">Campanhas</span></a>'
        f'<div class="app-cab__t"><b>{titulo}</b>{papel_html}</div>'
        '<div class="app-cab__acoes">'
        f'{botao_tema()}'
        f'<a class="ms-topo-btn" href="/c/{cid}/ajuda" aria-label="Ajuda"{cur_a}>{ICONE("ajuda", 24)}</a>'
        f'<a class="ms-topo-btn" href="/c/{cid}/campanha" aria-label="Configurações da campanha"{cur_c}>{ICONE("engrenagem", 24)}</a>'
        "</div></header>"
    )


def abas_desktop(ativa="mesa"):
    itens = [("mesa", "Mesa"), ("ficha", "Ficha"), ("combate", "Combate"), ("caderno", "Caderno"), ("biblioteca", "Biblioteca")]
    lis = "".join(
        f'<a class="ms-aba" href="/c/1/{i}"' + (' aria-current="page"' if i == ativa else "") + f">{ICONE(k, 20)}{n}</a>"
        for i, n in itens for k in [i]
    )
    return f'<div class="app-abas"><nav class="ms-abas" aria-label="Seções da campanha">{lis}</nav></div>'


def dock(ativa="mesa"):
    itens = [("mesa", "Mesa"), ("ficha", "Ficha"), ("combate", "Combate"), ("caderno", "Caderno"), ("biblioteca", "Biblioteca")]
    lis = "".join(
        f'<a class="ms-dock__item" href="/c/1/{i}"' + (' aria-current="page"' if i == ativa else "") + f">{ICONE(i, 24)}{n}</a>"
        for i, n in itens
    )
    return f'<nav class="ms-dock app-dock" aria-label="Seções da campanha">{lis}</nav>'


def voltar_mesa():
    return f'<a class="voltar-link voltar-mesa" href="/c/1/mesa" aria-label="Voltar para a Mesa">{ICONE("seta-esquerda", 18)}Mesa</a>'


def subabas(ativa="membros"):
    itens = [("membros", "Membros"), ("convites", "Convites"), ("ajustes", "Ajustes")]
    def href(i):
        return "/c/1/campanha" if i == "membros" else "/c/1/campanha/" + i
    lis = "".join(
        f'<a class="ms-subaba" role="tab" id="tab-{i}" aria-selected="{"true" if i == ativa else "false"}" '
        f'href="{href(i)}" tabindex="{0 if i == ativa else -1}">{n}</a>'
        for i, n in itens
    )
    return f'<div class="app-subabas"><div class="ms-subabas" role="tablist" aria-label="Seções das configurações da campanha">{lis}</div></div>'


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
    var seg = document.querySelectorAll('[data-tema-opcao]');
    for (var i = 0; i < seg.length; i++) seg[i].setAttribute('aria-pressed', seg[i].getAttribute('data-tema-opcao') === (claro() ? 'claro' : 'escuro') ? 'true' : 'false');
    var st = document.getElementById('tema-status');
    if (st) st.textContent = claro() ? 'Claro selecionado — vale só neste aparelho.' : 'Escuro selecionado (padrão) — vale só neste aparelho.';
    if (anunciar && anuncio) anuncio.textContent = claro() ? 'Tema claro ativado — vale só neste aparelho.' : 'Tema escuro ativado (padrão) — vale só neste aparelho.';
  }
  function trocar(novo){
    if (novo === 'claro') document.documentElement.setAttribute('data-tema', 'claro');
    else document.documentElement.removeAttribute('data-tema');
    try { localStorage.setItem('mestral.tema', novo); } catch (e) {}
  }
  if (btn) btn.addEventListener('click', function(){ trocar(claro() ? 'escuro' : 'claro'); pintar(true); });
  document.addEventListener('click', function(e){
    var op = e.target && e.target.closest ? e.target.closest('[data-tema-opcao]') : null;
    if (!op) return;
    trocar(op.getAttribute('data-tema-opcao')); pintar(false);
  });
  pintar(false);
})();
</script>"""

TEMA_PRE_PAINT = """<script>
(function(){try{
  var q = new URLSearchParams(location.search).get('tema');
  var t = q || localStorage.getItem('mestral.tema');
  if (t === 'claro') document.documentElement.setAttribute('data-tema', 'claro');
  if (q) localStorage.setItem('mestral.tema', t === 'claro' ? 'claro' : 'escuro');
}catch(e){}})();
</script>"""


def pagina(titulo, corpo, descr=""):
    return (
        "<!doctype html>\n<html lang=\"pt-BR\" data-tema=\"escuro\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
        f"<meta name=\"description\" content=\"{descr}\">\n<title>{titulo}</title>\n"
        "<link rel=\"stylesheet\" href=\"../css/barra-topo-ui.css\">\n" + TEMA_PRE_PAINT + "\n</head>\n<body>\n"
        + SPRITE_ALL + "\n" + corpo + "\n" + SCRIPT_TELA + "\n</body>\n</html>\n"
    )


ANUNCIO = '<p class="sr" id="tema-anuncio" role="status" aria-live="polite"></p>'
SKIP = '<a class="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>'


# ---------------------------------------------------------------- telas (TB-01…TB-10)
def tela_mesa():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-01">' + SKIP + cab_campanha() + abas_desktop("mesa") +
        '<main class="app-corpo mesa-corpo" id="conteudo"><div class="app-col mesa-col">'
        '<div class="mesa-sub"><span class="mesa-sub__cache">Na mesa: 3 jogadores</span><span class="ms-chip">Mestre</span></div>'
        '<div class="mesa-feed">'
        '<article class="ms-evento"><p class="ms-evento__corpo"><b>Léo (Mestre)</b> — A névoa sobe do vale e cobre a estrada.</p></article>'
        '<article class="ms-evento"><p class="ms-evento__corpo"><b>Marina (Lira)</b> — Sigo pela trilha alta, corda na mão.</p></article>'
        '<article class="ms-evento"><p class="ms-evento__corpo"><b>Rui (Tomo)</b> — Acendo a lamparina e espero.</p></article>'
        '</div>'
        '<div class="mesa-comp"><p class="ms-compositor__dica">Mensagem para a mesa</p></div>'
        '</div></main>' + dock("mesa") + ANUNCIO + '</div>'
    )
    return pagina("Mesa · Crônicas do Vale · Mestral RPG", corpo)


def tela_ajuda():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-02">' + SKIP + cab_campanha(atual="ajuda") + abas_desktop() +
        '<main class="app-corpo" id="conteudo"><div class="app-col">'
        + voltar_mesa() +
        '<p class="ap-kicker">Ajuda · mestre</p>'
        '<h1 class="ap-h1" tabindex="-1">Ajuda</h1>'
        '<p class="ap-meta">Este dispositivo · Como usar · Rever apontamentos · Glossário de mesa · Licença e créditos</p>'
        '<section class="ms-cartao" id="este-dispositivo"><h2 class="ms-cartao__titulo">Este dispositivo</h2>'
        '<p class="ap-p"><b>Aparência</b></p>'
        '<div class="ms-tema" role="group" aria-label="Aparência: Escuro (padrão) ou Claro">'
        '<button type="button" class="ms-tema__opcao" data-tema-opcao="escuro" aria-pressed="true">' + ICONE("lua", 18) + 'Escuro</button>'
        '<button type="button" class="ms-tema__opcao" data-tema-opcao="claro" aria-pressed="false">' + ICONE("sol", 18) + 'Claro</button>'
        '</div>'
        '<p class="ap-nota" id="tema-status" role="status">Escuro selecionado (padrão) — vale só neste aparelho.</p>'
        '<p class="ap-nota">O botão do topo e este controle fazem o mesmo ajuste: um reflete o outro na hora.</p>'
        '</section>'
        '</div></main>' + dock() + ANUNCIO + '</div>'
    )
    return pagina("Ajuda · Crônicas do Vale · Mestral RPG", corpo)


def tela_membros_mestre():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-03">' + SKIP + cab_campanha(atual="config") + abas_desktop() +
        '<main class="app-corpo" id="conteudo"><div class="app-col">'
        + voltar_mesa() + subabas("membros") +
        '<p class="ap-kicker">Campanha · Membros</p>'
        '<h1 class="ap-h1" tabindex="-1">Membros</h1>'
        '<p class="ap-meta">4 membros · 1 mestre · 3 jogadores</p>'
        '<a class="ms-btn ms-btn--secundario ms-btn--48" href="/c/1/campanha/convites" style="align-self:flex-start">Ir para Convites</a>'
        + "".join(
            f'<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">{nome}</p>'
            f'<p class="ms-cartao__meta">{meta}</p></div>{selo}</div></div>'
            for nome, meta, selo in [
                ("Léo Andrade (você)", "Mestre · desde 12/12/2026", '<span class="ms-selo ms-selo--atencao">Mestre</span>'),
                ("Marina Costa", "Jogador · desde 14/12/2026 · Personagem: Lira", ""),
                ("Rui Alves", "Jogador · desde 15/12/2026", ""),
                ("Bia Nunes", "Jogador · desde 16/12/2026 · Personagens: Tomo e Yara", ""),
            ]
        ) +
        '</div></main>' + dock() + ANUNCIO + '</div>'
    )
    return pagina("Membros · Crônicas do Vale · Mestral RPG", corpo)


def tela_membros_jogador():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-04">' + SKIP + cab_campanha(papel="Jogador", atual="config") + abas_desktop() +
        '<main class="app-corpo" id="conteudo"><div class="app-col">'
        + voltar_mesa() +
        '<p class="ap-kicker">Campanha · Membros</p>'
        '<h1 class="ap-h1" tabindex="-1">Membros</h1>'
        '<p class="ap-meta">4 membros · 1 mestre · 3 jogadores</p>'
        '<div class="ms-cartao"><p class="ms-cartao__titulo">Léo Andrade</p><p class="ms-cartao__meta">Mestre · desde 12/12/2026</p></div>'
        '<div class="ms-cartao"><p class="ms-cartao__titulo">Marina Costa</p><p class="ms-cartao__meta">Jogador · desde 14/12/2026 · Personagem: Lira</p></div>'
        '<div class="ms-cartao"><p class="ms-cartao__titulo">Rui Alves</p><p class="ms-cartao__meta">Jogador · desde 15/12/2026</p></div>'
        '<p class="ap-nota">Você é jogador desta mesa. As configurações ficam com o mestre.</p>'
        '</div></main>' + dock() + ANUNCIO + '</div>'
    )
    return pagina("Membros · Crônicas do Vale · Mestral RPG", corpo)


def tela_convites():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-05">' + SKIP + cab_campanha(atual="config") + abas_desktop() +
        '<main class="app-corpo" id="conteudo"><div class="app-col">'
        + voltar_mesa() + subabas("convites") +
        '<p class="ap-kicker">Campanha · Convites</p>'
        '<h1 class="ap-h1" tabindex="-1">Convites</h1>'
        '<p class="ap-meta">2 convites abertos · 1 aceito</p>'
        '<a class="ms-btn ms-btn--primario ms-btn--48" href="#convidar" style="align-self:flex-start">' + ICONE("envelope", 20) + 'Convidar por e-mail</a>'
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">bia@exemplo.com.br</p>'
        '<p class="ms-cartao__meta">Enviado em 16/12/2026 · aguardando aceite</p></div><span class="ms-selo ms-selo--info">Pendente</span></div></div>'
        '<div class="ms-cartao"><div class="ms-cartao__linha"><div><p class="ms-cartao__titulo">rui@exemplo.com.br</p>'
        '<p class="ms-cartao__meta">Aceito em 15/12/2026</p></div><span class="ms-selo ms-selo--sucesso">Aceito</span></div></div>'
        '</div></main>' + dock() + ANUNCIO + '</div>'
    )
    return pagina("Convites · Crônicas do Vale · Mestral RPG", corpo)


def tela_ajustes():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-06">' + SKIP + cab_campanha(atual="config") + abas_desktop() +
        '<main class="app-corpo" id="conteudo"><div class="app-col">'
        + voltar_mesa() + subabas("ajustes") +
        '<p class="ap-kicker">Campanha · Ajustes</p>'
        '<h1 class="ap-h1" tabindex="-1">Ajustes</h1>'
        '<section class="ms-cartao"><h2 class="ms-cartao__titulo">Nome da campanha</h2>'
        '<div class="ms-campo"><label class="ms-campo__rotulo" for="nome-camp">Nome</label>'
        '<div class="ms-campo__controle"><input class="ms-campo__entrada" id="nome-camp" value="Crônicas do Vale"></div></div>'
        '<button type="button" class="ms-btn ms-btn--primario ms-btn--48" style="margin-top:12px">Salvar nome</button></section>'
        '<section class="ms-cartao"><h2 class="ms-cartao__titulo">Excluir campanha</h2>'
        '<p class="ms-cartao__meta">Some para todos os membros. Não dá para desfazer.</p>'
        '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48" style="margin-top:12px">Excluir campanha</button></section>'
        '</div></main>' + dock() + ANUNCIO + '</div>'
    )
    return pagina("Ajustes · Crônicas do Vale · Mestral RPG", corpo)


def tela_sua_conta():
    corpo = (
        '<div class="ms-auth" data-tela="TB-07">' + SKIP +
        '<header class="ms-auth-topo"><a class="ms-auth-topo__marca" href="/" aria-label="Mestral — início">'
        f'<svg class="ms-auth-topo__simbolo" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-dado"/></svg>'
        '<span class="ms-auth-topo__nome">Mestral</span></a>'
        + botao_tema(" pub-tema") + '</header>'
        '<main class="ms-auth__principal" id="conteudo"><div class="ms-auth__cartao ms-auth__cartao--largo">'
        '<p class="ms-auth__kicker">Sua conta</p>'
        '<h1 class="ms-auth__titulo" tabindex="-1">Sua conta</h1>'
        '<p class="ms-auth__apoio">Aqui ficam o seu e-mail, a sua senha e o que sai da sua conta.</p>'
        '<section class="ms-cartao"><h2 class="ms-cartao__titulo">Seu e-mail</h2><p class="ms-cartao__meta">leo.andrade@exemplo.com.br</p>'
        '<p class="ap-nota">Ainda não dá para trocar o e-mail aqui.</p></section>'
        '<section class="ms-cartao"><h2 class="ms-cartao__titulo">Senha</h2>'
        '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Trocar senha</button></section>'
        '<p class="ap-nota" style="text-align:center">O tema claro/escuro vale só neste aparelho.</p>'
        '</div></main>' + ANUNCIO + '</div>'
    )
    return pagina("Sua conta · Mestral RPG", corpo)


def tela_minhas_campanhas():
    corpo = (
        '<div class="app app--publica" data-tela="TB-08">' + SKIP +
        '<header class="pub-cab"><a class="pub-marca" href="/" aria-label="Mestral — início">' + ICONE("dado", 22) + 'Mestral</a>'
        '<span class="pub-cab__esp"></span>'
        '<a class="pub-cab__conta" href="/conta" aria-label="Sua conta">L</a>'
        + botao_tema(" pub-tema") + '</header>'
        '<main class="pub-corpo" id="conteudo"><div class="pub-col">'
        '<h1 class="ap-h1" tabindex="-1">Minhas campanhas</h1>'
        '<p class="ap-meta">1 mesa como mestre · 1 como jogador</p>'
        '<a class="ms-cartao" href="/c/1/mesa" style="text-decoration:none"><p class="ms-cartao__titulo">Crônicas do Vale</p>'
        '<p class="ms-cartao__meta">Mestre · 4 membros</p></a>'
        '<a class="ms-cartao" href="/c/2/mesa" style="text-decoration:none"><p class="ms-cartao__titulo">O Farol de Sal</p>'
        '<p class="ms-cartao__meta">Jogador · 5 membros</p></a>'
        '</div></main>' + ANUNCIO + '</div>'
    )
    return pagina("Minhas campanhas · Mestral RPG", corpo)


def tela_carregando():
    corpo = (
        '<div class="app" data-shell="1" data-tela="TB-10">' + SKIP + cab_campanha(titulo="Campanha", papel=None) + abas_desktop() +
        '<main class="app-corpo" id="conteudo"><div class="app-col">'
        '<p class="ap-kicker">Campanha</p>'
        '<h1 class="ap-h1" tabindex="-1">Campanha</h1>'
        '<p class="ap-meta" role="status" aria-busy="true">Carregando a campanha…</p>'
        '<div class="ms-cartao" aria-hidden="true"><span class="ms-esqueleto ms-esqueleto--titulo"></span>'
        '<span class="ms-esqueleto ms-esqueleto--texto" style="margin-top:10px"></span>'
        '<span class="ms-esqueleto ms-esqueleto--texto-2" style="margin-top:8px"></span></div>'
        '</div></main>' + dock() + ANUNCIO + '</div>'
    )
    return pagina("Campanha · Mestral RPG", corpo)


TELAS = {
    "mesa.html": ("TB-01", "Mesa (aba) — shell com 3 botões, sem «< Mesa»", tela_mesa),
    "ajuda.html": ("TB-02", "Ajuda — ? atual, «< Mesa» do VoltarLink e segmented de tema", tela_ajuda),
    "membros-mestre.html": ("TB-03", "Configurações → Membros (mestre) — ⚙ atual, «< Mesa» acima das sub-abas", tela_membros_mestre),
    "membros-jogador.html": ("TB-04", "Configurações → Membros (jogador) — «< Mesa» acima do kicker, sem sub-abas", tela_membros_jogador),
    "convites.html": ("TB-05", "Configurações → Convites (mestre)", tela_convites),
    "ajustes.html": ("TB-06", "Configurações → Ajustes (mestre)", tela_ajustes),
    "sua-conta.html": ("TB-07", "Sua conta (AuthShell) — só o tema no topo", tela_sua_conta),
    "minhas-campanhas.html": ("TB-08", "Minhas campanhas (PublicShell) — avatar + tema", tela_minhas_campanhas),
    "campanha-carregando.html": ("TB-10", "Shell carregando — «Campanha», sem papel, 3 botões", tela_carregando),
}


# ---------------------------------------------------------------- CSS combinado
def escrever_css():
    partes = []
    for nome in CSS_FONTES:
        partes.append(f"/* ===== app/web/src/styles/{nome} (cópia somente leitura em {__import__('datetime').date.today().isoformat()}) ===== */\n")
        partes.append((APP / nome).read_text(encoding="utf-8"))
    partes.append("\n/* ===== delta IB2: css/extensoes-topo.css ===== */\n")
    partes.append(CSS_DELTA.read_text(encoding="utf-8"))
    CSS_FINAL.write_text("\n".join(partes), encoding="utf-8")


# ---------------------------------------------------------------- catálogo
def bloco_icones():
    """C68 — grade dos ícones novos: 44/24/20 px nos 2 temas + antes/depois."""
    itens = [
        ("engrenagem", "Engrenagem", "configurações", "REFEITO — coroa de 8 dentes + furo (cheia, sem raios)"),
        ("sol", "Sol", "tema claro ativo", "REFEITO — disco cheio + 8 raios curtos separados"),
        ("lua", "Lua", "tema escuro ativo (padrão)", "REFEITO — crescente cheia"),
        ("ajuda", "Ajuda", "? em círculo", "AJUSTADO — anel 1,6 e gancho maior; ponto redondo"),
        ("seta-esquerda", "Seta", "«< Mesa» / voltar", "MANTIDO — chevron 18/20/24 px"),
    ]
    linhas = []
    for tid, nome, papel, nota in itens:
        cels = []
        for tam in (44, 24, 20):
            cels.append(
                f'<div class="ic-cel"><svg class="ms-icone" width="{tam}" height="{tam}" aria-hidden="true"><use href="#i-{tid}"/></svg>'
                f'<code>{tam} px</code></div>'
            )
        linhas.append(
            f'<div class="ic-linha"><div class="ic-nome"><b>{nome}</b><span>{papel}</span><small><code>#i-{tid}</code> · {nota}</small></div>'
            + "".join(cels) + "</div>"
        )
    grade_escuro = "".join(linhas)
    return f'''
<section class="cx" id="icones">
  <h2>§2 · C68 — Ícones do topo (20/24/44 px, 1:1)</h2>
  <p class="cx-p">Cinco símbolos do sprite. O glifo do botão de topo é <b>24 px</b> dentro do alvo de 44; o teste mostra 44 (ampliado), 24 (tamanho real) e 20 (piso). O par <b>engrenagem × sol</b> foi comparado lado a lado nos dois temas.</p>
  <div class="ic-tema" data-forca="escuro"><h3>Tema escuro — fundo do cabeçalho <code>#1c1915</code></h3>{grade_escuro}</div>
  <div class="ic-tema ic-claro"><h3>Tema claro — fundo do cabeçalho <code>#faf5e9</code></h3>{grade_escuro}</div>
  <h3>Antes × depois — engrenagem e sol</h3>
  <div class="ic-antesdepois">
    <figure><div class="ic-par ic-claro-velho"><svg class="ms-icone" width="44" height="44" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>
    <svg class="ms-icone" width="44" height="44" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></svg></div><figcaption>Antes (<code>index.html:63,69</code>): «⚙» = círculo + 8 raios = o próprio sol; ilegível como engrenagem.</figcaption></figure>
    <figure><div class="ic-par"><svg class="ms-icone" width="44" height="44" aria-hidden="true"><use href="#i-engrenagem"/></svg>
    <svg class="ms-icone" width="44" height="44" aria-hidden="true"><use href="#i-sol"/></svg></div><figcaption>Depois: dentes ligados ao corpo + furo (engrenagem) × raios soltos, sem furo (sol).</figcaption></figure>
  </div>
  <p class="cx-nota">Cada ícone é decorativo (<code>aria-hidden="true" focusable="false"</code>); o nome vem do <code>aria-label</code> do botão. Fonte dos caminhos: <code>03-dossiers\\gerar_icones.py</code> → <code>sprite-topo.svg</code>.</p>
</section>'''


def bloco_estados():
    """C66 — estados do botão de topo em 1:1, nos dois temas (classe .is-* para forçar o estado)."""
    def trio(tema):
        defs = [
            ("padrão", "", "ajuda", "Ajuda", ""),
            ("hover", "is-hover", "ajuda", "Ajuda", ""),
            ("pressionado", "is-pressionado", "ajuda", "Ajuda", ""),
            ("foco", "is-foco", "ajuda", "Ajuda", ""),
            ("destino atual", "", "engrenagem", "Configurações da campanha", ' aria-current="page"'),
            ("tema · escuro", "", "lua", "Mudar para o tema claro", ""),
        ]
        cels = []
        for rot, cls, ic, aria, extra in defs:
            cels.append(
                f'<div class="est-cel"><div class="est-palco"><a class="ms-topo-btn {cls}" href="#" role="button" '
                f'aria-label="{aria}"{extra}><svg class="ms-icone" width="24" height="24" aria-hidden="true"><use href="#i-{ic}"/></svg></a></div>'
                f'<code>{rot}</code></div>'
            )
        return "".join(cels)
    return f'''
<section class="cx" id="estados">
  <h2>§3 · C66 — Botão de topo só-ícone: 44×44, glifo 24, raios 10</h2>
  <p class="cx-p">Ordem na barra: <b>tema → Ajuda → ⚙</b>. Estados em 1:1 (<code>.is-hover</code>, <code>.is-pressionado</code>, <code>.is-foco</code> são só do catálogo; em produção valem <code>:hover</code>, <code>:active</code>, <code>:focus-visible</code>). O tema ativo mostra o <b>ícone do tema atual</b> (lua no escuro, sol no claro) e o <code>aria-label</code> da <b>ação</b>; sem <code>aria-pressed</code> (DT-03) — o <code>aria-pressed</code> fica no segmented da Ajuda.</p>
  <div class="est-grade"><div class="est-tema"><h3>Escuro</h3><div class="est-cab">{trio("escuro")}</div></div>
  <div class="est-tema ic-claro"><h3>Claro</h3><div class="est-cab">{trio("claro")}</div></div></div>
</section>'''


def bloco_tokens():
    return '''
<section class="cx" id="tokens">
  <h2>§6 · Tokens (3 novos) e reuso</h2>
  <table class="cx-tab">
    <thead><tr><th>Token</th><th>Valor</th><th>Onde</th></tr></thead>
    <tbody>
      <tr><td><code>--icone-topo</code></td><td><code>24px</code></td><td>glifo dentro do alvo de 44 (.ms-topo-btn svg)</td></tr>
      <tr><td><code>--esp-topo</code></td><td><code>var(--esp-2)</code> (= 8 px)</td><td>alias semântico de <code>--esp-2</code>; respiro entre tema, Ajuda e ⚙ (.app-cab__acoes)</td></tr>
      <tr><td><code>--faixa-subabas-visivel</code></td><td><code>45px</code></td><td>altura visível da faixa sticky das sub-abas, medida em 360 e 1280; o <code>scroll-margin-top</code> do <code>h1</code>/kicker é <code>calc(var(--faixa-subabas-visivel) + var(--esp-2))</code> = <b>53 px</b></td></tr>
    </tbody>
  </table>
  <p class="cx-p">Geometria da barra do destino atual (16×3 px, <code>bottom: 4px</code>, raio 2) é <b>fixa e não tokenizada</b> (D-IB2-04). Reuso sem token novo: <code>--alvo-min</code> (44) · <code>--cor-texto-2</code> (ícone em repouso) · <code>--cor-texto</code> (hover) · <code>--cor-superficie-2/3</code> (hover/pressionado) · <code>--cor-linha-forte</code> (borda em hover) · <code>--cor-foco</code> (anel 2 px) · <code>--cor-primaria</code> / <code>--cor-primaria-suave</code> / <code>--cor-primaria-hover</code> (destino atual).</p>
</section>'''


def bloco_telas():
    """Frames 1:1 via iframe (garante @media real de 360×800 e 1280×720)."""
    blocos = []
    for arq, (tid, descr, _) in TELAS.items():
        blocos.append(
            f'<div class="tela-bloco"><h3>{tid} · {descr} <code>telas/{arq}</code></h3><div class="tela-frames">'
            + "".join(
                f'<figure class="fr"><figcaption>{w}×{h} · {tema}</figcaption>'
                f'<iframe src="telas/{arq}?tema={tema}" width="{w}" height="{h}" loading="lazy" title="{tid} {descr} — {w} {tema}"></iframe></figure>'
                for w, h in [(360, 800), (1280, 720)] for tema in ("escuro", "claro")
            ) + "</div></div>"
        )
    return f'''
<section class="cx" id="telas">
  <h2>§5 · Telas resultantes — 360×800 e 1280×720, escuro e claro (1:1)</h2>
  <p class="cx-p">Cada quadro é um <code>iframe</code> na largura real (as media queries do app valem dentro do quadro). As amostras são standalone com <code>?tema=claro|escuro</code>; o botão de tema alterna ao vivo e sincroniza com o segmented da Ajuda.</p>
  {"".join(blocos)}
</section>'''


def bloco_medidas():
    if not MEDICOES.exists():
        return '<section class="cx" id="medidas"><h2>§7 · Medições</h2><p class="cx-p">[pendente: rodar <code>node 03-dossiers/medir.mjs</code> e regerar o catálogo]</p></section>'
    m = json.loads(MEDICOES.read_text(encoding="utf-8"))
    res = m.get("resumo", {})
    ic = m.get("icones", {})

    def linha_ic(nome, d):
        return (
            f"<tr><td><code>#i-{nome}</code></td><td>{d.get('cobertura_20','—')}%</td><td>{d.get('cobertura_24','—')}%</td>"
            f"<td>{'sim' if d.get('centro_furo_24') else ('não' if d.get('centro_furo_24') is False else '—')}</td>"
            f"<td>{d.get('radiais_24','—')}</td><td>{d.get('contraste_escuro','—')}</td><td>{d.get('contraste_claro','—')}</td></tr>"
        )
    linhas_ic = "".join(linha_ic(k, v) for k, v in ic.items())
    hv = m.get("hoverVoltar", {})
    linhas_hover = "".join(
        f"<tr><td>{t}</td><td><code>{d.get('cabBg', '—')}</code></td><td><code>{d.get('hoverBg', '—')}</code></td>"
        f"<td><code>{d.get('hoverCor', '—')}</code></td><td>{d.get('razaoHover', '—')}:1</td>"
        f"<td>{'sim' if d.get('fundoMudou') else 'não'}</td></tr>"
        for t, d in hv.items()
    )
    return f'''
<section class="cx" id="medidas">
  <h2>§7 · Medições (Chromium headless, 1:1) — <code>03-dossiers\\prints\\medicoes.json</code></h2>
  <div class="cx-cards">
    <div class="cx-card"><b>{res.get("textos_falhas", "—")}</b><span>falhas de contraste de texto (AA 4,5:1)</span></div>
    <div class="cx-card"><b>{res.get("ui_falhas", "—")}</b><span>falhas de contraste de UI/ícone (3:1)</span></div>
    <div class="cx-card"><b>{res.get("alvos_abaixo", "—")}</b><span>alvos &lt; 44 px (cabeçalho, botões de topo e «&lt; Mesa»)</span></div>
    <div class="cx-card"><b>{res.get("overflow", "—")}</b><span>quadros com rolagem horizontal</span></div>
    <div class="cx-card"><b>{res.get("menor_icone", "—")}</b><span>menor contraste de ícone do topo (2 temas)</span></div>
    <div class="cx-card"><b>{res.get("menor_foco", "—")}</b><span>menor contraste do anel de foco (2 temas)</span></div>
    <div class="cx-card"><b>{res.get("uses_vazios", "—")}</b><span><code>&lt;use&gt;</code> com <code>getBBox()</code> 0×0 (abas, dock e marca)</span></div>
  </div>
  <h3>Ícones — cobertura de tinta e centro (máscara rasterizada)</h3>
  <table class="cx-tab"><thead><tr><th>ícone</th><th>tinta 20 px</th><th>tinta 24 px</th><th>centro é furo?</th><th>elementos radiais (24 px)</th><th>contraste escuro</th><th>contraste claro</th></tr></thead>
  <tbody>{linhas_ic}</tbody></table>
  <h3>Hover do «← Campanhas» (REV17-03) — fundo muda de verdade</h3>
  <table class="cx-tab"><thead><tr><th>tema</th><th>fundo do cabeçalho</th><th>fundo em hover</th><th>cor em hover</th><th>contraste em hover</th><th>fundo mudou?</th></tr></thead>
  <tbody>{linhas_hover}</tbody></table>
  <p class="cx-p">Seletor do delta: <code>.app-cab .app-cab__voltar:hover</code> (0,3,0, depois de <code>ds.css</code>) — vence <code>.ms-btn--terciario:hover:not(:disabled)</code>. Prints do cabeçalho em hover: <code>03-dossiers\\prints\\hover-voltar-1280--escuro.png</code> e <code>hover-voltar-1280--claro.png</code>.</p>
  <p class="cx-p">Detalhe completo (por tela, alvos, foco, rótulos): <code>02-analysis\\05-contraste-alvos-medicoes.md</code> e <code>03-dossiers\\medicoes-barra-topo-ui.md</code>.</p>
</section>'''


CSS_CATALOGO = """
:root{ --cat-fundo:#0e0c0a; --cat-papel:#17140f; --cat-linha:#2c261e; }
/* o catálogo não é o app: anula o body flex/overflow:hidden de app.css (que cliparia a página) */
html, body{ height: auto !important; }
body{ display: block !important; overflow: auto !important; min-height: 100dvh; background: var(--cat-fundo); }
.cat{ max-width: 1760px; margin: 0 auto; padding: 24px 20px 80px; }
.cat-topo{ padding: 16px 0 8px; border-bottom: 1px solid var(--cat-linha); margin-bottom: 8px; }
.cat-topo .ds-kicker{ margin: 0 0 6px; }
.cat-topo h1{ margin: 0 0 8px; font-family: var(--fonte-titulo); font-size: 30px; font-weight: 700; color: var(--cor-texto); }
.cat-topo p{ margin: 0; max-width: 900px; color: var(--cor-texto-2); font-size: 14px; }
.cat-nav{ display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 0 18px; position: sticky; top: 0; z-index: 5; background: var(--cat-fundo); border-bottom: 1px solid var(--cat-linha); }
.cat-nav a{ display: inline-flex; align-items: center; min-height: 36px; padding: 0 12px; border: 1px solid var(--cat-linha); border-radius: 999px; color: var(--cor-texto-2); font-size: 13px; text-decoration: none; }
.cat-nav a:hover{ color: var(--cor-texto); border-color: var(--cor-linha-forte); }
.cx{ padding: 28px 0 8px; }
.cx h2{ margin: 0 0 10px; font-family: var(--fonte-titulo); font-size: 22px; color: var(--cor-texto); }
.cx h3{ margin: 18px 0 8px; font-size: 14px; color: var(--cor-texto); }
.cx-p{ margin: 0 0 12px; max-width: 980px; font-size: 14px; color: var(--cor-texto-2); }
.cx-nota{ margin: 10px 0 0; font-size: 12px; color: var(--cor-texto-3); }
.cx code{ font-family: var(--fonte-dado); font-size: 12px; }
.ic-tema{ padding: 14px 16px; background: #1c1915; color: #f2e8d5; border-radius: 12px; margin-bottom: 10px; overflow-x: auto; }
.ic-tema h3{ margin: 0 0 10px; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #c4b79e; }
.ic-tema.ic-claro{ background: #faf5e9; color: #1f180e; }
.ic-tema.ic-claro h3{ color: #473d2e; }
.ic-tema .ms-icone{ color: inherit; }
.ic-linha{ display: flex; align-items: center; gap: 18px; padding: 10px 0; border-top: 1px solid rgba(128,120,100,.25); flex-wrap: wrap; }
.ic-nome{ width: 300px; min-width: 220px; display: flex; flex-direction: column; }
.ic-nome b{ font-size: 14px; }
.ic-nome span{ font-size: 12px; opacity: .8; }
.ic-nome small{ font-size: 11px; opacity: .75; }
.ic-cel{ width: 64px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.ic-cel code{ font-size: 10px; opacity: .7; }
.ic-antesdepois{ display: flex; gap: 18px; flex-wrap: wrap; }
.ic-antesdepois figure{ margin: 0; padding: 12px 14px; border: 1px solid var(--cat-linha); border-radius: 10px; max-width: 420px; }
.ic-antesdepois figcaption{ font-size: 12px; color: var(--cor-texto-2); margin-top: 8px; }
.ic-par{ display: flex; gap: 16px; padding: 12px; background: #1c1915; color: #f2e8d5; border-radius: 8px; }
.est-grade{ display: flex; flex-direction: column; gap: 10px; }
.est-tema{ background: #1c1915; color: #f2e8d5; border-radius: 12px; padding: 12px 16px; }
.est-tema h3{ margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #c4b79e; }
.est-tema.ic-claro{ background: #faf5e9; color: #1f180e; }
.est-tema.ic-claro h3{ color: #473d2e; }
.est-cab{ display: flex; gap: 20px; flex-wrap: wrap; align-items: end; }
.est-cel{ display: flex; flex-direction: column; align-items: center; gap: 6px; }
.est-cel code{ font-size: 10px; color: #c4b79e; }
.ic-claro .est-cel code{ color: #473d2e; }
.est-palco{ display: grid; place-items: center; width: 44px; height: 44px; }
.est-palco .is-hover{ background: var(--cor-superficie-2); border-color: var(--cor-linha-forte); color: var(--cor-texto); }
.est-palco .is-pressionado{ background: var(--cor-superficie-3); border-color: var(--cor-texto-2); color: var(--cor-texto); }
.est-palco .is-foco{ outline: 2px solid var(--cor-foco); outline-offset: 2px; }
.tela-bloco{ margin: 18px 0 26px; }
.tela-frames{ display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start; overflow-x: auto; max-width: 100%; padding-bottom: 6px; }
.fr{ margin: 0; display: flex; flex-direction: column; gap: 4px; }
.fr figcaption{ font-size: 11px; color: var(--cor-texto-3); font-family: var(--fonte-dado); }
.fr iframe{ border: 1px solid var(--cat-linha); border-radius: 8px; background: #12100d; display: block; }
.cx-tab{ display: block; overflow-x: auto; width: 100%; border-collapse: collapse; font-size: 13px; margin: 8px 0; }
.cx-tab th, .cx-tab td{ text-align: left; padding: 7px 8px; border-bottom: 1px solid var(--cat-linha); }
.cx-tab th{ color: var(--cor-texto-3); font-weight: 600; font-size: 12px; }
.cx-cards{ display: flex; gap: 10px; flex-wrap: wrap; margin: 8px 0 14px; }
.cx-card{ flex: 1 1 150px; padding: 12px 14px; border: 1px solid var(--cat-linha); border-radius: 10px; background: var(--cat-papel); }
.cx-card b{ display: block; font-family: var(--fonte-dado); font-size: 22px; color: var(--cor-primaria); }
.cx-card span{ font-size: 12px; color: var(--cor-texto-2); }
"""


def gerar_catalogo():
    ic = bloco_icones()
    est = bloco_estados()
    telas = bloco_telas()
    tok = bloco_tokens()
    med = bloco_medidas()
    toc = [
        ("direcao", "§1 Direção"), ("icones", "§2 Ícones (C68)"), ("estados", "§3 Botão (C66)"),
        ("barras", "§4 Barras 360/1280"), ("telas", "§5 Telas TB-01…TB-10"), ("tokens", "§6 Tokens"),
        ("medidas", "§7 Medições"), ("handoff", "§8 Handoff IB3/IB4"),
    ]
    nav = "".join(f'<a href="#{i}">{t}</a>' for i, t in toc)
    barras = "".join(
        f'<figure class="fr"><figcaption>{w}×{h} · {tema} · {qual}</figcaption>'
        f'<iframe src="telas/{arq}?tema={tema}" width="{w}" height="{h}" loading="lazy" title="{qual} {w} {tema}"></iframe></figure>'
        for qual, arq in [("barra da campanha", "mesa.html"), ("barra pública", "minhas-campanhas.html"), ("barra da conta", "sua-conta.html")]
        for w, h in [(360, 800), (1280, 720)] for tema in ("escuro", "claro")
    )
    html = f'''<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>IB2 · Barra de topo — catálogo 1:1 (ícones, botões, «&lt; Mesa»)</title>
<link rel="stylesheet" href="css/barra-topo-ui.css">
<style>{CSS_CATALOGO}</style>
</head>
<body>
{SPRITE_ALL}
<div class="cat">
  <header class="cat-topo">
    <p class="ds-kicker">Mestral RPG · «Vela e tinta» · IB2</p>
    <h1>Barra de topo: engrenagem de verdade, tema sol/lua, <code>?</code> e «&lt; Mesa»</h1>
    <p>Catálogo offline e 1:1 do pacote <code>ux\\25-barra-topo-icones-ui</code>. Superfície: <b>Operate/Configure</b> — o topo é comando, não vitrine: alvos de 44, glifo de 24, ordem fixa tema → Ajuda → ⚙, destino atual marcado por forma (fundo + borda + barra) e não só cor. Base: <code>ux\\24-barra-topo-icones</code> (IB1) e <code>ux\\05-design-system</code>. Tema padrão escuro (ADR-0009); claro por <code>html[data-tema="claro"]</code>.</p>
  </header>
  <nav class="cat-nav" aria-label="Seções do catálogo">{nav}</nav>

<section class="cx" id="direcao">
  <h2>§1 · Direção em 6 linhas</h2>
  <p class="cx-p"><b>Superfície:</b> Operate/Configure (cabeçalho de app). <b>Hierarquia:</b> 1) botão de topo = alvo 44 + glifo 24; 2) o título da campanha trunca antes de qualquer alvo encolher; 3) «&lt; Mesa» é o primeiro item do conteúdo das configurações, acima das sub-abas. <b>Prova de reconhecimento:</b> engrenagem = coroa de 8 dentes ligada ao corpo + furo; sol = disco + raios soltos; lua = crescente cheia; <code>?</code> = anel + gancho com ponto. <b>Marca de estado:</b> destino atual = fundo âmbar-suave + borda âmbar + barra de 16×3 px embaixo do ícone. <b>Movimento:</b> só cor/borda em 120 ms; sem transformação no topo; reduced-motion desliga.</p>
</section>

{ic}
{est}

<section class="cx" id="barras">
  <h2>§4 · C67/C70 — As três barras de topo em 360 e 1280 (1:1)</h2>
  <p class="cx-p"><b>Campanha (C67):</b> ← Campanhas · título + papel · [tema][?][⚙], três alvos de 44 com 8 px entre si. Em 360 o título recebe o que sobra (~140 px) e trunca com «…»; o papel («Mestre»/«Jogador») fica legível. <b>Pública (C70):</b> marca · avatar · tema. <b>Conta (C70):</b> marca · tema. O botão de tema é o mesmo componente <code>.ms-topo-btn</code> nos três.</p>
  <div class="tela-frames">{barras}</div>
</section>

{telas}
{tok}
{med}

<section class="cx" id="handoff">
  <h2>§8 · Handoff curto</h2>
  <p class="cx-p"><b>IB3 (artefatos + ux\\04…08):</b> copie de <code>02-analysis\\01-icones-catalogo.md</code> (C68: 5 símbolos) e <code>02-botao-e-barra-topo.md</code> (C66/C67/C70); registre <code>aria-current</code> por forma; «&lt; Mesa» = <code>.voltar-link</code> reutilizado. <b>IB4 (implementação):</b> troque os 5 <code>&lt;symbol&gt;</code> em <code>app\\web\\index.html</code> pelos de <code>03-dossiers\\sprite-topo.svg</code> + as regras de <code>css\\extensoes-topo.css</code>; o botão de topo é <code>&lt;a class="ms-topo-btn" aria-label="…"&gt;</code> (Ajuda/⚙) e <code>&lt;button type="button" class="ms-topo-btn" data-btn-tema&gt;</code> (tema), com <code>Icon</code> em <code>s=24</code>. <code>aria-current</code> derivado de <code>location.pathname</code> (nunca da prop <code>aba</code>).</p>
  <p class="cx-p" style="color:var(--cor-texto-3);font-size:12px">Arquivos do pacote: <code>00-index.md</code> · <code>01-summary\\resumo-ui.md</code> · <code>02-analysis\\01…07</code> · <code>03-dossiers\\</code> (geradores, medições, prints) · <code>css\\</code> · <code>telas\\</code>.</p>
</section>
</div>
</body>
</html>
'''
    (RAIZ / "index.html").write_text(html, encoding="utf-8")


def main():
    escrever_css()
    (RAIZ / "telas").mkdir(exist_ok=True)
    for arq, (tid, descr, fn) in TELAS.items():
        (RAIZ / "telas" / arq).write_text(fn(), encoding="utf-8")
    gerar_catalogo()
    print("css:", CSS_FINAL.relative_to(REPO), CSS_FINAL.stat().st_size, "bytes")
    print("telas:", len(TELAS), "| catálogo:", (RAIZ / "index.html").stat().st_size, "bytes")


if __name__ == "__main__":
    main()
