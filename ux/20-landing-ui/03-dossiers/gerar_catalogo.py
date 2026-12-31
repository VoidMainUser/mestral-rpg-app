#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""20 · Landing `/` — gerador reproduzível do pacote (H2).

    python3 ux/20-landing-ui/03-dossiers/gerar_catalogo.py

Escreve:
  ux/20-landing-ui/css/landing-ui.css    = ux/14-auth-ui/css/auth-ui.css (literal)
                                         + ux/20-landing-ui/css/extensoes-landing.css
  ux/20-landing-ui/index.html            = catálogo offline (direção, C51–C58, token,
                                           24 quadros 1:1, medidas, handoff)
  ux/20-landing-ui/telas/*.html          = amostras 1:1 standalone (?tema=claro)
                                            landing, landing-boot, landing-offline, landing-erro

Lê (se existir) 03-dossiers/prints/medicoes.json para preencher a §5 do
catálogo com os números medidos no navegador (medir.mjs).
"""
from pathlib import Path
import html
import json
import re

HERE = Path(__file__).resolve().parent
PKG = HERE.parent
REPO = PKG.parent.parent
AUTH_CSS = REPO / "ux" / "14-auth-ui" / "css" / "auth-ui.css"
EXT_CSS = PKG / "css" / "extensoes-landing.css"
MEDICOES = HERE / "prints" / "medicoes.json"

# ---------------------------------------------------------------- copy (H1 03, literal)
KICKER = "D&amp;D 5e 2024 · SRD 5.2.1"
H1 = "Mestral RPG"
FRASE = ("A mesa do seu grupo de D&amp;D 5e 2024, no&nbsp;celular: chat e rolagem "
         "em tempo&nbsp;real, fichas que se calculam sozinhas.")
CONVITE = "Recebeu um convite? Abra o link que chegou no&nbsp;seu&nbsp;e-mail."
CREDITO = ("Mestral RPG · D&amp;D 5e 2024 (SRD 5.2.1, CC BY 4.0). "
           "Não&nbsp;afiliado à Wizards&nbsp;of&nbsp;the&nbsp;Coast.")
OFFLINE_TXT = ("Você está sem&nbsp;conexão. Esta página abre offline; criar conta e entrar "
               "precisam de internet.")
ERRO_TXT = "Não consegui falar com o servidor agora. Tente de&nbsp;novo em instantes."
TITULO_DOC = "Mestral RPG — sua mesa de D&D 5e 2024 ao vivo"
DESC_DOC = ("Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, "
            "catálogo SRD e NPCs. No celular e sem sinal.")
SLOP = (
    "<b>Auto-auditoria (10 tells de IA) — 0/10 disparados na versão final.</b> "
    "1 gradiente tech: não (tinta chapada; o âmbar é só a cor de ação) · 2 hue tech padrão: não (âmbar de chama do DS) · "
    "3 grade de três cartões iguais: não (4 blocos em lista editorial numerada, com filete) · 4 filete-accent em cartões: "
    "não (nenhum <code>border-left</code> decorativo na tela; a arte ilustrativa saiu — REV4-03) · 5 blur sem elevação: não "
    "(elevação = <code>--sombra-1/2</code>) · 6 stat-monumento: não (1.326 fica dentro da frase) · 7 ícone-topper em cada "
    "título: não (números mono 01–04) · 8 pilha centralizada: não (herói à esquerda; só o <b>boot LN-02</b> é centrado — "
    "e ele <b>não</b> é o splash C23, ver <code>04-telas</code> §1.1) · 9 tipo default: não (serifa de livro + sans do "
    "sistema, do DS) · 10 superfície errada: não (<b>Decide/Learn</b>, a única onde o herói é correto). "
    "<b>Correções que saíram da inspeção dos prints:</b> ícone das faixas herdava fill preto (faltava "
    "<code>stroke: currentColor</code>) → visível; prancha de 232 → 200 → 184 → <b>148 px</b> (REV4-06) e o símbolo "
    "de 40 px voltou a acompanhar o <code>h1</code> também em ≥ 720; frase com <code>max-width 60ch</code> em ≥ 720 "
    "(2 linhas) e <code>&nbsp;</code> em «no celular», «tempo real», «de novo», «no seu e-mail», «Não afiliado»; crédito "
    "em 1 linha em ≥ 720 (<code>max-width: none</code>)."
)

BLOCOS = [
    ("Mesa ao vivo",
     "Chat e rolagem em tempo real. Você rola em 1 toque e todo mundo vê a mesma expressão, "
     "os dados e o total — na hora, e fica registrado no feed."),
    ("Ficha que faz as contas",
     "Fichas de D&amp;D 5e 2024: CA, PV, iniciativa e perícias saem calculados. Comece por "
     "um modelo de personagem e role a perícia em 1 toque direto da ficha."),
    ("Regra à mão e NPCs da mesa",
     "Magias, monstros, itens mágicos, equipamentos, classes e mais: 1.326 registros do SRD "
     "5.2.1 no catálogo. NPCs da mesa com o que o mestre publicou; as notas dele ficam só com ele."),
    ("Sem sinal, a mesa continua",
     "Instale na tela inicial. O que já carregou continua legível sem conexão; mensagens e "
     "rolagens esperam o sinal e sobem quando a internet voltar."),
]

# ---------------------------------------------------------------- sprite (idêntico ao 14-auth-ui)
SPRITE = (
    '<symbol id="i-dado" viewBox="0 0 24 24"><path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/>'
    '<path d="M12 7.2l4.2 2.4v4.8L12 16.8l-4.2-2.4V9.6z"/>'
    '<path d="M12 2.8v4.4M20 7.4l-4 2.4M20 16.6l-4-2.2M12 21.2v-4.4M4 16.6l4-2.2M4 7.4l4 2.2"/></symbol>'
    '<symbol id="i-alerta" viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></symbol>'
    '<symbol id="i-info" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/>'
    '<path d="M12 11v6M12 7.5v.5"/></symbol>'
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></symbol>'
    '<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></symbol>'
    '<symbol id="i-sol" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>'
    '<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8'
    'M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></symbol>'
    '<symbol id="i-lua" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></symbol>'
)
SPRITE_SVG = ('<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" '
              'focusable="false" style="position:absolute;overflow:hidden">' + SPRITE + '</svg>')


def svg_use(cls, sym, extra=""):
    return (f'<svg class="{cls}" aria-hidden="true" focusable="false"{extra}>'
            f'<use href="#{sym}"/></svg>')


# ---------------------------------------------------------------- peças da landing
def botao_tema(tema):
    alvo = "Mudar para o tema escuro" if tema == "claro" else "Mudar para o tema claro"
    ic = "#i-lua" if tema == "claro" else "#i-sol"
    return (f'<button type="button" class="ms-btn ms-btn--icone ms-btn--terciario '
            f'ms-land-topo__tema" aria-label="{alvo}">'
            f'<svg class="ms-icone" aria-hidden="true" focusable="false"><use href="{ic}"/></svg></button>')


def topo_html(tema="escuro"):
    return (
        '<a class="ms-land-pular" href="#{p}conteudo">Pular para o conteúdo</a>'
        '<header class="ms-land-topo">'
        '<a class="ms-land-topo__marca" href="/" aria-label="Mestral — início">'
        + svg_use("ms-land-topo__simbolo", "i-dado")
        + '<span class="ms-land-topo__nome">Mestral</span></a>'
        + botao_tema(tema) +
        '</header>'
    )


def faixa_html(kind):
    if kind == "offline":
        return ('<div class="ms-land-faixa">'
                + svg_use("ms-land-faixa__icone", "i-info")
                + f'<p class="ms-land-faixa__texto" role="status">{OFFLINE_TXT}</p>'
                '</div>')
    return ('<div class="ms-land-faixa ms-land-faixa--erro">'
            + svg_use("ms-land-faixa__icone", "i-alerta")
            + f'<p class="ms-land-faixa__texto" role="status">{ERRO_TXT}</p>'
            '<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 ms-land-faixa__acao">'
            'Tentar de novo</button></div>')


def hero_html(p, foco=False):
    prim = "ms-btn ms-btn--primario ms-btn--48" + (" is-foco" if foco else "")
    return (
        '<section class="ms-land-hero">'
        '<div class="ms-land-hero__texto">'
        f'<p class="ms-land-kicker">{KICKER}</p>'
        '<div class="ms-land-hero__marca">'
        + svg_use("ms-land-hero__simbolo", "i-dado")
        + f'<h1 class="ms-land-hero__titulo" id="{p}h1" tabindex="-1">{H1}</h1>'
        '</div>'
        f'<p class="ms-land-hero__frase">{FRASE}</p>'
        '<div class="ms-land-hero__acoes">'
        f'<a class="{prim}" href="/criar-conta">Criar conta</a>'
        '<a class="ms-btn ms-btn--secundario ms-btn--48" href="/entrar">Entrar</a>'
        '</div>'
        f'<p class="ms-land-convite">{CONVITE}</p>'
        '</div>'
        '<div class="ms-land-hero__prancha" aria-hidden="true">'
        + svg_use("ms-land-prancha__simbolo", "i-dado", ' width="148" height="148"')
        + '</div>'
        '</section>'
    )


def blocos_html(p):
    itens = ""
    for i, (tit, txt) in enumerate(BLOCOS, start=1):
        itens += ('<article class="ms-land-bloco">'
                  f'<p class="ms-land-bloco__num" aria-hidden="true">{i:02d}</p>'
                  f'<h3 class="ms-land-bloco__titulo">{tit}</h3>'
                  f'<p class="ms-land-bloco__texto">{txt}</p></article>')
    return (
        f'<section class="ms-land-secao ms-land-blocs" aria-labelledby="{p}h-blocs">'
        f'<h2 class="ms-land-secao__titulo" id="{p}h-blocs">O que tem na mesa</h2>'
        f'<div class="ms-land-blocs__grade">{itens}</div></section>'
    )


def fecho_html(p):
    return (
        f'<section class="ms-land-fecho" aria-labelledby="{p}h-fecho">'
        f'<h2 class="ms-land-fecho__titulo" id="{p}h-fecho">Comece a sua mesa</h2>'
        '<div class="ms-land-fecho__acoes">'
        '<a class="ms-btn ms-btn--primario ms-btn--48" href="/criar-conta">Criar conta</a>'
        '<a class="ms-btn ms-btn--secundario ms-btn--48" href="/entrar">Entrar</a>'
        '</div></section>'
    )


def rodape_html():
    return (
        '<footer class="ms-land-rodape"><div class="ms-land-conteudo ms-land-rodape__linha">'
        '<nav aria-label="Legal"><ul class="ms-land-rodape__links">'
        '<li><a href="/licenca">Licença e créditos</a></li>'
        '<li><a href="/privacidade">Privacidade</a></li>'
        '<li><a href="/termos">Termos</a></li>'
        '</ul></nav>'
        f'<p class="ms-land-rodape__credito">{CREDITO}</p>'
        '</div></footer>'
    )


def boot_html(p, tema_attr=False, extra_cls=""):
    alvo = tema_attr if tema_attr else ""
    return (
        f'<div class="ms-land-boot{extra_cls}"{alvo} aria-busy="true">'
        '<span class="ms-marca" aria-hidden="true">'
        + svg_use("ms-marca__simbolo", "i-dado")
        + '<span class="ms-marca__nome">Mestral</span></span>'
        '<p class="ms-land-boot__status" role="status">Abrindo o Mestral…</p>'
        '</div>'
    )


def landing_body(variant="padrao", tema="escuro", p=""):
    """Conteúdo da landing (sem o contêiner .ms-land) — o prefixo `p` gera ids únicos."""
    if variant == "boot":
        return boot_html(p)
    faixa = faixa_html(variant) if variant in ("offline", "erro") else ""
    foco = variant == "foco"
    return (
        topo_html(tema).replace("#{p}", "#" + p)
        + faixa
        + f'<main class="ms-land__principal" id="{p}conteudo" tabindex="-1">'
        + '<div class="ms-land-conteudo">'
        + hero_html(p, foco) + blocos_html(p) + fecho_html(p)
        + '</div></main>'
        + rodape_html()
    )


def landing_wrap(variant="padrao", tema="escuro", p="", data_attrs="", extra_cls=""):
    """`.ms-land` (tela) ou `.ms-land-boot` (boot) com data-tema no próprio contêiner
    — usado nos quadros do catálogo (o tema cascateia pelos tokens)."""
    if variant == "boot":
        return boot_html(p, f' data-tema="{tema}"')
    dt = f' data-tema="{tema}"{data_attrs}'
    return f'<div class="ms-land{extra_cls}"{dt}>{landing_body(variant, tema, p)}</div>'


# ---------------------------------------------------------------- variantes de quadro
ESTADOS = {
    "padrao": ("LN-01", "padrão"),
    "offline": ("LN-03", "offline"),
    "erro": ("LN-04", "erro de boot"),
    "boot": ("LN-02", "boot (abrindo)"),
    "foco": ("LN-05", "foco visível"),
}

# quadros: (id, variant, vp, altura, rotulo_extra)
QUADROS = []
for variant, (cod, nome) in ESTADOS.items():
    for vp, h in (("360", 800), ("1280", 720)):
        for tema in ("escuro", "claro"):
            QUADROS.append({
                "id": f"fr-{cod.lower()}-{variant}-{vp}-{tema}",
                "variant": variant, "cod": cod, "estado": variant,
                "vp": vp, "w": int(vp), "h": h, "tema": tema,
                "grupo": f"{cod} · {nome}",
            })

# página inteira (LN-01): altura real preenchida por 03-dossiers/medicoes.json
ALT_PAGINA = {"360": 1760, "1280": 1180}      # fallback; MEDICOES sobrescreve
if MEDICOES.exists():
    _m = json.loads(MEDICOES.read_text(encoding="utf-8"))
    pg = _m.get("pagina_altura", {})
    ALT_PAGINA = {k: int(v) for k, v in pg.items()} or ALT_PAGINA

QUADROS_PAG = []
for vp in ("360", "1280"):
    for tema in ("escuro", "claro"):
        QUADROS_PAG.append({
            "id": f"fr-ln-01-pagina-{vp}-{tema}",
            "variant": "padrao", "cod": "LN-01", "estado": "pagina",
            "vp": vp, "w": int(vp), "h": ALT_PAGINA[vp], "tema": tema,
            "grupo": "LN-01 · página inteira",
        })


def frame_html(q):
    fid = q["id"]
    p = re.sub(r"[^a-z0-9]+", "-", fid.lower()) + "--"
    tela = landing_wrap(q["variant"], q["tema"], p)
    rot = f'{q["cod"]} · {q["estado"]} · {q["vp"]}×{q["h"]}' if q["estado"] != "pagina" else \
          f'LN-01 · página inteira · {q["vp"]}px'
    outro = "escuro" if q["tema"] == "claro" else "claro"
    return (
        f'<figure class="fr" id="{fid}" data-tela="{q["cod"]}" data-estado="{q["estado"]}" '
        f'data-vp="{q["vp"]}" data-tema="{q["tema"]}">'
        f'<figcaption class="fr__cap"><span class="fr__rot">{rot}</span>'
        f'<button type="button" class="fr__tema" aria-label="Quadro {fid} — alternar para {outro}">'
        f'Tema: {outro}</button></figcaption>'
        f'<div class="fr__palco"><div class="fr__moldura" style="width:{q["w"]}px;height:{q["h"]}px">'
        f'<div class="fr__tela" data-vp="{q["vp"]}">{tela}</div>'
        '</div></div></figure>'
    )


# ---------------------------------------------------------------- estágios de componente (catálogo)
def est(inner, tema="escuro", w=336, rot=None, cls=""):
    rot = rot or tema
    return (f'<div class="cat-est{cls}" data-tema="{tema}" style="width:{w}px">'
            f'<span>{rot}</span><div class="cat-est__corpo">{inner}</div></div>')


def stage_land(inner, tema="escuro", w=360, rot=None):
    """Um pedaço da landing dentro de `.ms-land` com largura própria (container query)."""
    return est(f'<div class="ms-land" data-tema="{tema}" style="width:{w}px;min-height:0">'
               f'{inner}</div>', tema=tema, w=w, rot=rot)


# ---------------------------------------------------------------- amostras standalone
def standalone(variant, fname, titulo, desc, canonical=None):
    body = landing_body(variant, "escuro", "")
    if variant == "boot":
        page = boot_html("")
    else:
        page = f'<div class="ms-land">{body}</div>'
    head_meta = '<meta name="theme-color" content="#12100d">'
    if canonical:
        head_meta = (
            f'<meta name="description" content="{html.escape(desc, quote=True)}">\n'
            f'<link rel="canonical" href="{canonical}">\n'
            '<meta property="og:type" content="website">\n'
            '<meta property="og:site_name" content="Mestral RPG">\n'
            '<meta property="og:locale" content="pt_BR">\n'
            f'<meta property="og:title" content="{html.escape(titulo, quote=True)}">\n'
            f'<meta property="og:description" content="{html.escape(desc, quote=True)}">\n'
            f'<meta property="og:url" content="{canonical}">\n'
            '<meta property="og:image" content="https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png">\n'
            '<meta property="og:image:secure_url" content="https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png">\n'
            '<meta property="og:image:type" content="image/png">\n'
            '<meta property="og:image:width" content="1200">\n'
            '<meta property="og:image:height" content="630">\n'
            '<meta property="og:image:alt" content="Símbolo do dado do Mestral e o nome Mestral RPG">\n'
            '<meta name="twitter:card" content="summary_large_image">\n'
            f'<meta name="twitter:title" content="{html.escape(titulo, quote=True)}">\n'
            f'<meta name="twitter:description" content="{html.escape(desc, quote=True)}">\n'
            '<meta name="twitter:image" content="https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png">\n'
            '<meta name="twitter:image:alt" content="Símbolo do dado do Mestral e o nome Mestral RPG">\n'
            '<meta name="theme-color" content="#12100d">\n'
            '<meta name="robots" content="index,follow">'
        )
    doc = f"""<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titulo}</title>
{head_meta}
<link rel="stylesheet" href="../css/landing-ui.css">
<script>
/* tema antes do primeiro paint (ADR-0009): ?tema=claro|escuro > localStorage.mestral.tema */
(function(){{try{{
  var q=new URLSearchParams(location.search).get('tema');
  var t=q||localStorage.getItem('mestral.tema');
  var claro = t==='claro';
  if(claro) document.documentElement.setAttribute('data-tema','claro');
  /* LA-16: theme-color troca JUNTO com data-tema, antes do paint (#12100d escuro / #ece3d0 claro) */
  var m=document.querySelector('meta[name="theme-color"]');
  if(m) m.setAttribute('content', claro ? '#ece3d0' : '#12100d');
  if(q) localStorage.setItem('mestral.tema', claro?'claro':'escuro');
}}catch(e){{}}}})();
</script>
</head>
<body>
{SPRITE_SVG}
{page}
<script>
(function(){{
  var btn = document.querySelector('.ms-land-topo__tema');
  if(!btn) return;
  function claro(){{ return document.documentElement.getAttribute('data-tema') === 'claro'; }}
  function rot(){{
    btn.setAttribute('aria-label', claro() ? 'Mudar para o tema escuro' : 'Mudar para o tema claro');
    btn.querySelector('use').setAttribute('href', claro() ? '#i-lua' : '#i-sol');
  }}
  rot();
  btn.addEventListener('click', function(){{
    var t = claro() ? 'escuro' : 'claro';
    document.documentElement.setAttribute('data-tema', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if(m) m.setAttribute('content', t==='claro' ? '#ece3d0' : '#12100d');
    try{{ localStorage.setItem('mestral.tema', t); }}catch(e){{}}
    rot();
  }});
}})();
</script>
</body>
</html>
"""
    (PKG / "telas" / fname).write_text(doc, encoding="utf-8")


# ---------------------------------------------------------------- CSS do catálogo
CAT_CSS = """
:root{ --cat-fundo:#0d0c0a; --cat-superficie:#16140f; --cat-linha:#2e2a22; --cat-texto:#e9dfc9; --cat-texto-2:#b3a68d; --cat-texto-3:#8b806b; }
*{ box-sizing:border-box; }
body{ margin:0; background:var(--cat-fundo); color:var(--cat-texto); font:15px/1.5 var(--fonte-ui); }
a{ color:var(--cor-primaria); text-underline-offset:3px; }
.cat-wrap{ max-width:1240px; margin:0 auto; padding:0 24px 96px; }
.cat-topo{ padding:40px 0 8px; }
.cat-kicker{ margin:0 0 8px; font-size:12px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--cor-primaria); }
.cat-topo h1{ margin:0 0 12px; font-family:var(--fonte-titulo); font-size:clamp(30px,4.6vw,44px); line-height:1.1; font-weight:700; letter-spacing:-.01em; }
.cat-lead{ margin:0; max-width:78ch; font-size:17px; line-height:1.6; color:var(--cat-texto-2); }
.cat-lead b{ color:var(--cat-texto); }
.cat-base{ margin-top:16px; font-size:13px; color:var(--cat-texto-3); }
.cat-nav{ position:sticky; top:0; z-index:6; display:flex; align-items:center; gap:8px; margin-top:24px;
  background:rgba(13,12,10,.96); border-top:1px solid var(--cat-linha); border-bottom:1px solid var(--cat-linha); }
.cat-nav ul{ flex:1 1 auto; min-width:0; margin:0; padding:0 12px; list-style:none; display:flex; gap:2px; overflow-x:auto; }
.cat-nav a{ display:inline-flex; align-items:center; min-height:44px; padding:0 12px; color:var(--cat-texto-2); text-decoration:none;
  font-size:13px; font-weight:600; white-space:nowrap; border-bottom:2px solid transparent; }
.cat-nav a:hover{ color:var(--cat-texto); }
.cat-harness{ display:flex; flex-wrap:wrap; gap:8px 16px; align-items:center; padding:8px 12px; border-bottom:1px solid var(--cat-linha); }
.cat-harness__grp{ display:flex; align-items:center; gap:6px; }
.cat-harness__rot{ font-size:12px; color:var(--cat-texto-3); text-transform:uppercase; letter-spacing:.06em; font-weight:600; }
.cat-seg{ display:inline-flex; border:1px solid var(--cat-linha); border-radius:6px; overflow:hidden; }
.cat-seg button{ min-height:44px; padding:0 12px; background:transparent; border:0; color:var(--cat-texto-2); font:600 13px var(--fonte-ui); cursor:pointer; }
.cat-seg button[aria-pressed="true"]{ background:var(--cor-primaria); color:var(--cor-texto-sobre-primaria); }
.cat-secao{ padding-top:40px; scroll-margin-top:96px; }
.cat-secao > h2{ margin:0 0 16px; padding-bottom:12px; font-family:var(--fonte-titulo); font-size:clamp(24px,3.2vw,32px);
  border-bottom:1px solid var(--cat-linha); }
.cat-secao > h2 small{ font-family:var(--fonte-ui); font-size:13px; font-weight:500; color:var(--cat-texto-3); letter-spacing:0; }
.cat-sub{ margin:32px 0 12px; font-family:var(--fonte-titulo); font-size:20px; }
.cat-p{ margin:0 0 12px; max-width:82ch; color:var(--cat-texto-2); }
.cat-p b{ color:var(--cat-texto); }
.cat-lista{ margin:0 0 16px; padding-left:20px; max-width:84ch; color:var(--cat-texto-2); }
.cat-lista li + li{ margin-top:6px; }
.cat-lista b{ color:var(--cat-texto); }
code, kbd{ font-family:var(--fonte-dado); font-size:.9em; background:var(--cat-superficie); border:1px solid var(--cat-linha);
  border-radius:4px; padding:1px 5px; color:var(--cat-texto); overflow-wrap:anywhere; }
.cat-tab-rol{ overflow-x:auto; margin:0 0 20px; border:1px solid var(--cat-linha); border-radius:10px; }
.cat-tab{ width:100%; border-collapse:collapse; font-size:13px; line-height:1.45; }
.cat-tab caption{ text-align:left; padding:10px 12px; color:var(--cat-texto-3); font-size:12px; text-transform:uppercase; letter-spacing:.06em; font-weight:600; border-bottom:1px solid var(--cat-linha); }
.cat-tab th{ text-align:left; padding:8px 12px; font-size:11px; text-transform:uppercase; letter-spacing:.06em; color:var(--cat-texto-3);
  font-weight:600; background:var(--cat-superficie); border-bottom:1px solid var(--cat-linha); vertical-align:bottom; }
.cat-tab td{ padding:8px 12px; border-top:1px solid var(--cat-linha); vertical-align:top; color:var(--cat-texto); }
.cat-tab td.mut{ color:var(--cat-texto-2); }
.cat-tab td.num{ font-family:var(--fonte-dado); font-size:12.5px; white-space:nowrap; font-variant-numeric:tabular-nums; }
.cat-ok{ display:inline-block; font-family:var(--fonte-dado); font-size:11.5px; font-weight:700; padding:2px 7px; border-radius:999px;
  background:var(--cor-sucesso-fundo); color:var(--cor-sucesso); border:1px solid var(--cor-sucesso-borda); white-space:nowrap; }
.cat-falha{ background:var(--cor-erro-fundo); color:var(--cor-erro); border-color:var(--cor-erro-borda); }
.cat-isento{ background:var(--cat-superficie); color:var(--cat-texto-2); border-color:var(--cat-linha); }
.cat-cartao{ background:var(--cat-superficie); border:1px solid var(--cat-linha); border-radius:14px; padding:20px; margin:0 0 20px; scroll-margin-top:100px; }
.cat-cartao > h3{ margin:0 0 4px; font-family:var(--fonte-titulo); font-size:20px; }
.cat-cartao > h3 small{ font-family:var(--fonte-dado); font-size:12px; font-weight:400; color:var(--cat-texto-3); margin-left:8px; }
.cat-cartao > p{ margin:0 0 10px; color:var(--cat-texto-2); max-width:82ch; }
.cat-cartao > p b{ color:var(--cat-texto); }
.cat-palco{ display:flex; flex-wrap:wrap; gap:16px; align-items:flex-start; padding:16px; background:var(--cor-fundo);
  border:1px solid var(--cat-linha); border-radius:10px; margin:12px 0; }
.cat-palco > *{ flex:0 0 auto; }
.cat-est{ display:flex; flex-direction:column; gap:6px; align-items:flex-start; padding:12px; border-radius:10px; background:var(--cor-fundo); max-width:100%; }
.cat-est > span{ font-family:var(--fonte-dado); font-size:11px; color:var(--cat-texto-3); text-transform:uppercase; letter-spacing:.05em; }
.cat-est[data-tema="claro"]{ background:var(--cor-fundo); color:var(--cor-texto); }
.cat-detalhes{ margin-top:12px; }
.cat-detalhes summary{ min-height:44px; display:flex; align-items:center; cursor:pointer; font-weight:600; color:var(--cat-texto); }
.cat-detalhes summary:hover{ color:var(--cor-primaria); }
.cat-detalhes .cat-dl{ display:grid; grid-template-columns:150px 1fr; gap:6px 12px; font-size:13px; padding:8px 0 4px; }
.cat-detalhes dt{ color:var(--cat-texto-3); text-transform:uppercase; font-size:11px; letter-spacing:.06em; font-weight:600; padding-top:2px; }
.cat-detalhes dd{ margin:0; color:var(--cat-texto-2); }
.cat-detalhes dd b{ color:var(--cat-texto); }
.cat-tela{ margin:0 0 8px; padding:20px 0 8px; border-top:1px solid var(--cat-linha); scroll-margin-top:100px; }
.cat-tela__cab{ display:flex; flex-wrap:wrap; gap:8px 16px; align-items:baseline; margin-bottom:6px; }
.cat-tela__cab h3{ margin:0; font-family:var(--fonte-titulo); font-size:22px; }
.cat-tela__cab code{ font-size:12px; }
.cat-chips{ display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 4px; }
.cat-chip{ display:inline-flex; align-items:center; gap:6px; min-height:32px; padding:2px 10px; border-radius:999px;
  background:var(--cat-superficie); border:1px solid var(--cat-linha); font-size:12px; color:var(--cat-texto-2); }
.cat-chip b{ color:var(--cat-texto); font-weight:600; }
.cat-grade{ display:grid; grid-template-columns:repeat(auto-fit, minmax(360px, 1fr)); gap:20px; align-items:start; margin-bottom:20px; }
.cat-grade--desk{ grid-template-columns:minmax(0,1fr); }
.cat-grade--pag{ display:flex; flex-wrap:wrap; gap:20px; align-items:flex-start; margin-bottom:20px; }
.fr{ margin:0; display:flex; flex-direction:column; gap:6px; min-width:0; scroll-margin-top:100px; }
.fr__cap{ display:flex; align-items:center; justify-content:space-between; gap:8px; }
.fr__rot{ font-family:var(--fonte-dado); font-size:11.5px; color:var(--cat-texto-3); text-transform:uppercase; letter-spacing:.05em; }
.fr__tema{ min-height:44px; padding:0 10px; flex:none; white-space:nowrap; background:transparent; border:1px solid var(--cat-linha); border-radius:6px;
  color:var(--cat-texto-2); font:600 12px var(--fonte-ui); cursor:pointer; }
.fr__tema:hover{ color:var(--cat-texto); border-color:var(--cat-texto-3); }
.fr__palco{ overflow-x:auto; overflow-y:hidden; border:1px solid var(--cat-linha); border-radius:10px; background:var(--cor-fundo); }
.fr__moldura{ position:relative; overflow:hidden; }
.fr__tela{ height:100%; overflow-y:auto; overflow-x:hidden; background:var(--cor-fundo); scrollbar-width:none; }
.fr__tela::-webkit-scrollbar{ width:0; height:0; }
.fr__tela .ms-land{ min-height:0; }
.fr__tela .ms-land-boot{ min-height:100%; }
.fr__nota{ font-size:12px; color:var(--cat-texto-3); }
.cat-est .ms-land{ min-height:0; }
.cat-est__corpo{ display:flex; flex-direction:column; gap:8px; min-width:0; }
@media (max-width: 860px){
  .cat-wrap{ padding:0 14px 64px; }
  .cat-grade{ grid-template-columns:minmax(0,1fr); }
  .cat-detalhes .cat-dl{ grid-template-columns:1fr; }
}
"""

CAT_JS = """
(function(){
  function temaAcao(t){ return t === 'claro' ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'; }
  function temaIcone(t){ return t === 'claro' ? '#i-lua' : '#i-sol'; }
  function pintarBotao(fr){
    var b = fr.querySelector('.ms-land-topo__tema');
    if(!b) return;
    var t = fr.querySelector('.ms-land').getAttribute('data-tema') || 'escuro';
    b.setAttribute('aria-label', temaAcao(t));
    var u = b.querySelector('use'); if(u) u.setAttribute('href', temaIcone(t));
  }
  function setTema(fr, t){
    var raiz = fr.querySelector('.ms-land');
    if(raiz) raiz.setAttribute('data-tema', t);
    fr.setAttribute('data-tema', t);
    var btn = fr.querySelector('.fr__tema');
    btn.textContent = t === 'claro' ? 'Tema: escuro' : 'Tema: claro';
    btn.setAttribute('aria-label', 'Quadro ' + fr.id + ' — alternar para ' + (t === 'claro' ? 'escuro' : 'claro'));
    pintarBotao(fr);
  }
  var frames = Array.prototype.slice.call(document.querySelectorAll('.fr'));
  frames.forEach(function(fr){
    fr.querySelector('.fr__tema').addEventListener('click', function(){
      setTema(fr, fr.getAttribute('data-tema') === 'claro' ? 'escuro' : 'claro');
    });
    pintarBotao(fr);
  });
  var segTema = document.getElementById('seg-tema');
  segTema.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var t = b.getAttribute('data-tema');
    Array.prototype.forEach.call(segTema.querySelectorAll('button'), function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    frames.forEach(function(fr){ setTema(fr, t); });
  });
  var segVp = document.getElementById('seg-vp');
  segVp.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var vp = b.getAttribute('data-vp');
    Array.prototype.forEach.call(segVp.querySelectorAll('button'), function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    frames.forEach(function(fr){ fr.hidden = !(vp === 'ambos' || fr.getAttribute('data-vp') === vp); });
  });
})();
"""


# ---------------------------------------------------------------- catálogo
def _med():
    if MEDICOES.exists():
        return json.loads(MEDICOES.read_text(encoding="utf-8"))
    return {}


def _chk(ok):
    return '<span class="cat-ok">%s</span>' % ("✓ AA" if ok else "✗ falha")


def sec_medidas(m):
    """§5 — preenchida por prints/medicoes.json quando existe."""
    if not m:
        return ('<p class="cat-p"><b>Pendente:</b> rode <code>node ux/20-landing-ui/03-dossiers/medir.mjs</code> '
                'e regere o catálogo — os números medidos entram aqui.</p>')
    out = []
    c = m.get("contraste", {})
    out.append('<p class="cat-p"><b>Contraste (WCAG 2.x, medido em Chromium headless nos quadros e nas '
               'amostras, nos 2 temas):</b> mínimo de texto <b>%s:1</b> no escuro e <b>%s:1</b> no claro; '
               'mínimo de UI (bordas/ícones/foco) <b>%s:1</b> e <b>%s:1</b>; <b>%s</b> falhas AA.</p>' % (
                   c.get("texto_min_escuro", "—"), c.get("texto_min_claro", "—"),
                   c.get("ui_min_escuro", "—"), c.get("ui_min_claro", "—"),
                   c.get("falhas", "—")))
    out.append('<div class="cat-tab-rol"><table class="cat-tab"><caption>Pares mais apertados — texto e UI ('
               'medidos em getComputedStyle, fundo efetivo)</caption><thead><tr><th>Par</th><th>Tipo</th>'
               '<th>Escuro</th><th>Claro</th><th>AA</th></tr></thead><tbody>')
    for p in c.get("tabela", []):
        out.append('<tr><td>%s</td><td class="mut">%s</td><td class="num">%s:1</td><td class="num">%s:1</td><td>%s</td></tr>' % (
            p["par"], p.get("tipo", "texto"), p["escuro"], p["claro"],
            _chk(p.get("ok", True))))
    out.append('</tbody></table></div>')
    a = m.get("alvos", {})
    out.append('<p class="cat-p"><b>Alvos:</b> %s controles medidos (a, button) — menor lado <b>%s px</b>; '
               'CTAs <code>.ms-btn--48</code> altura <b>%s px</b>; controles &lt; 44 px: <b>%s</b>; '
               'ações &lt; 48 px: <b>%s</b>.</p>' % (
                   a.get("total", "—"), a.get("menor_lado", "—"), a.get("cta_altura_min", "—"),
                   a.get("abaixo_44", "—"), a.get("acoes_abaixo_48", "—")))
    out.append('<div class="cat-tab-rol"><table class="cat-tab"><caption>Dobra e overflow por quadro '
               '(LN-01..LN-05, 360×800 e 1280×720)</caption><thead><tr><th>Quadro</th><th>h1 (topo)</th>'
               '<th>[Criar conta] (topo)</th><th>[Entrar] (topo)</th><th>altura real</th><th>overflow-x</th>'
               '</tr></thead><tbody>')
    for f in m.get("dobra", []):
        out.append('<tr><td><code>%s</code></td><td class="num">%s</td><td class="num">%s</td><td class="num">%s</td>'
                   '<td class="num">%s</td><td class="num">%s</td></tr>' % (
                       f["id"], f.get("h1", "—"), f.get("cta1", "—"), f.get("cta2", "—"),
                       f.get("altura", "—"), f.get("overflow", 0)))
    out.append('</tbody></table></div>')
    foco = m.get("foco", {})
    out.append('<p class="cat-p"><b>Foco/teclado (amostra standalone <code>telas/landing.html</code>, 360 e 1280):</b> '
               'ordem de Tab medida = <b>%s</b>. Armadilhas: <b>%s</b>. <code>document.activeElement</code> ao abrir = '
               '<b>%s</b>.</p>' % (
                   " → ".join(foco.get("ordem", [])) or "—",
                   foco.get("armadilha", "0"), foco.get("ativo_inicial", "—")))
    out.append('<p class="cat-p"><b>Movimento:</b> com <code>prefers-reduced-motion: reduce</code> a entrada do '
               'hero/prancha/boot fica <b>%s</b> (animation-name medido: <code>%s</code>).</p>' % (
                   foco.get("rm_ok", "—"), foco.get("rm_animation", "—")))
    out.append('<p class="cat-p"><b>Não verificado [NV]:</b> leitor de tela real (NVDA/VoiceOver), Safari/iOS, '
               'Firefox, LCP/CLS reais, teste de ~5 s com pessoas, capturas reais (H3/U5), redirects HTTP do '
               'SPA e entregabilidade de e-mail.</p>')
    return "".join(out)


def build_catalogo(m):
    q_dobra = [q for q in QUADROS]
    # agrupa por código/estado
    grupos = {}
    for q in QUADROS:
        grupos.setdefault(q["grupo"], []).append(q)

    def grade(qs):
        f360 = "".join(frame_html(q) for q in qs if q["vp"] == "360")
        f1280 = "".join(frame_html(q) for q in qs if q["vp"] == "1280")
        return ('<div class="cat-grade">' + f360 + '</div>'
                '<div class="cat-grade cat-grade--desk">' + f1280 + '</div>')

    telas_html = []
    meta_tela = {
        "LN-01": ("Landing `/` — deslogado (herói, 4 blocos, fecho, rodapé)", "/", "hero + 4 blocos + fecho + rodapé — <b>sem</b> a seção de prova (LA-10: sem captura real não existe)",
                  "Criar conta (48, primário)", "hero + 2 seções + rodapé"),
        "LN-02": ("Landing `/` — boot: a sessão está sendo checada", "/", "só o lockup + status; landing e formulário ainda não",
                  "— (espera)", "1 estado"),
        "LN-03": ("Landing `/` — offline (faixa sob o cabeçalho)", "/", "landing inteira + faixa de conexão (role=status)",
                  "Criar conta (48, primário)", "hero + 2 seções + rodapé + faixa"),
        "LN-04": ("Landing `/` — erro de boot (5xx/sem rede)", "/", "landing inteira + faixa + [Tentar de novo] (role=status)",
                  "Criar conta (48, primário)", "hero + 2 seções + rodapé + faixa"),
        "LN-05": ("Landing `/` — foco visível em [Criar conta]", "/", "anel 2 px --cor-foco, offset 2 (quadro forçado com .is-foco)",
                  "Criar conta (48, primário)", "hero + 2 seções + rodapé"),
    }
    for cod, (nome, rota, o_que, acao, est) in meta_tela.items():
        qs = [q for q in q_dobra if q["cod"] == cod]
        telas_html.append(
            f'<div class="cat-tela"><div class="cat-tela__cab"><h3>{cod} · {nome}</h3><code>{rota}</code></div>'
            f'<div class="cat-chips">'
            f'<span class="cat-chip"><b>O que mostra</b> {o_que}</span>'
            f'<span class="cat-chip"><b>Ação principal</b> {acao}</span>'
            f'<span class="cat-chip"><b>Estados</b> {est}</span>'
            f'<span class="cat-chip"><b>Quadros</b> 4 ({cod} dobra) + 4 na página inteira (LN-01)</span>'
            f'</div>' + grade(qs) + '</div>')
    pag_html = "".join(frame_html(q) for q in QUADROS_PAG)
    telas_full = "".join(telas_html)

    # ---------------- §1 direção
    direcao = f"""
<section class="cat-secao" id="direcao"><h2>1 · Direção <small>a superfície e as decisões visuais — antes do token</small></h2>
<p class="cat-p"><b>Superfície: Decide/Learn</b> (a única das sete em que o herói é a composição certa). A página tem
que responder em ~5 s: <i>«é uma mesa de D&amp;D 5e 2024 ao vivo, no celular — e posso criar conta ou entrar»</i>
(H1 <code>04</code> §1). Por isso: <b>uma ideia por seção</b> (hero → 4 blocos → fecho), <b>um</b> h1,
<b>dois</b> destinos, e o resto é ritmo vertical e hierarquia de tipo. A marca vem de «Vela e tinta»: tinta quente
escura por padrão, âmbar de chama como <b>única</b> cor de ação, serifa de livro nos títulos, sans do sistema em
UI, mono nos dados.</p>
<div class="cat-tab-rol"><table class="cat-tab"><caption>Decisões visuais desta camada (LD-01…LD-10) — o que o H1 deixou em aberto p/ o H2</caption>
<thead><tr><th>#</th><th>Decisão</th><th>Regra que sai daqui</th></tr></thead><tbody>
<tr><td class="num">LD-01</td><td><b>Prova: só com captura real (LA-10 P0)</b></td><td class="mut">O card H2 pedia «prova visual (mocks ilustrativos)», mas LA-10 e o H1 <code>08</code> §1 são binários: sem captura real → <b>zero</b> <code>&lt;figure&gt;/&lt;img&gt;</code>, nenhum placeholder e o <code>h2</code> «A mesa por dentro» <b>não existe</b>. A FIX4 removeu a seção ilustrativa (REV4-03). <b>H3/U5: não copiar arte ilustrativa como prova</b>; quando houver captura real (Mesa e Ficha, 360×800) a seção volta com <code>&lt;figure&gt;&lt;img width height alt loading="lazy"&gt;&lt;figcaption&gt;</code> e as legendas do H1 <code>03</code> §1.2. O <code>og:image</code> = cartão de marca 1200×630 no <code>&lt;head&gt;</code> (M3/AC-301), independente da captura; a prova no corpo continua proibida sem captura real (LA-10).</td></tr>
<tr><td class="num">LD-02</td><td><b>1280: hero em 2 colunas</b></td><td class="mut">Coluna esquerda = kicker + <b>símbolo 40 + h1</b> + 1 frase + CTAs + linha do convite; coluna direita = <b>prancha</b> (o <code>#i-dado</code> em <b>148 px</b>, decorativo, <code>--cor-superficie-1</code>, filete, <code>--sombra-2</code>) — placa de marca, não prova. CTA primário sempre acima da dobra (medido em §5).</td></tr>
<tr><td class="num">LD-03</td><td><b>Um só símbolo: <code>#i-dado</code></b></td><td class="mut">Cabeçalho 24 px + herói <b>40 px ao lado do <code>h1</code> nos dois viewports</b> (REV4-06: em ≥ 720 o 40 não some mais) + a prancha decorativa (148 px) em ≥ 720. Nada de símbolo novo: o mesmo <code>#i-dado</code> (ux/12).</td></tr>
<tr><td class="num">LD-04</td><td><b>Breakpoint 720 px por <code>@container</code></b></td><td class="mut">Container query em <code>.ms-land</code> (<code>container-type: inline-size</code>) = largura da <b>tela</b>, não da janela: o mesmo DOM renderiza 360 e 1280 nos quadros do catálogo. <code>@media</code> só nas amostras standalone (que são a própria tela).</td></tr>
<tr><td class="num">LD-05</td><td><b>Blocos sem ícone-topper</b></td><td class="mut">4 blocos numerados em mono (01–04, <code>aria-hidden</code>) com filete no topo, título serif e texto literal do H1 <code>03</code> §1.3. Em ≥ 720 vira grade 2×2 com respiro de 48 px; em 360 é uma lista empilhada. Sem 4 cartões iguais.</td></tr>
<tr><td class="num">LD-06</td><td><b>Fecho = banda, não cartão repetido</b></td><td class="mut">«Comece a sua mesa» é uma banda de <code>--cor-superficie-1</code> com a <b>mesma</b> dupla de CTAs do hero (Criar conta primário, Entrar secundário) — em ≥ 720, título à esquerda e botões à direita.</td></tr>
<tr><td class="num">LD-07</td><td><b>Faixa de estado é <code>role="status"</code></b></td><td class="mut">Offline (tom info) e erro de boot (tom erro + [Tentar de novo]) ficam sob o cabeçalho, full-bleed. H1 §4: erro de boot é <b>status</b>, não <code>alert</code> — o boot é que falhou, não a pessoa.</td></tr>
<tr><td class="num">LD-08</td><td><b>Sem autofocus; foco inicial = body</b></td><td class="mut">O h1 tem <code>tabindex="-1"</code> só para foco programático. Nenhum campo na landing, então não há teclado forçado; ordem de Tab = H1 <code>04</code> §3.1.</td></tr>
<tr><td class="num">LD-09</td><td><b>Movimento: uma entrada só</b></td><td class="mut">Hero (e prancha) sobem 8 px com fade em <code>--dur-lenta</code> (280 ms) uma única vez; boot usa <code>ms-land-boot-marca</code> (o LN-02 <b>não</b> é o splash C23 — ver <code>04-telas</code> §1.1). <code>prefers-reduced-motion: reduce</code> desliga tudo (medido em §5). Nada de loop, paralaxe ou dado 3D.</td></tr>
<tr><td class="num">LD-10</td><td><b>Rodapé: âmbar sublinhado + crédito em texto-2</b></td><td class="mut">3 links legais (≥ 44) em <code>--cor-primaria</code> <b>com</b> sublinhado permanente (não só cor); crédito em <code>--cor-texto-2</code> (H1 §6 diz que <code>texto-3</code> sobre S1 é o par mais apertado — não usado aqui).</td></tr>
</tbody></table></div>
<div class="cat-tab-rol"><table class="cat-tab"><caption>O que a direção recusa (evitar por princípio)</caption>
<thead><tr><th>Recusa</th><th>Por quê</th></tr></thead><tbody>
<tr><td><b>Gradiente / brilho animado atrás do herói</b></td><td class="mut">«Vela e tinta» é tinta chapada + âmbar como AÇÃO; gradiente de fundo vira «tech gradient» e tira o foco do primário.</td></tr>
<tr><td><b>Glassmorphism / blur</b></td><td class="mut">A elevação do DS é <code>--sombra-1/2/3</code> (opacas, quentes). Uma prancha <code>--cor-superficie-1</code> com filete basta.</td></tr>
<tr><td><b>Herói centralizado em pilha</b></td><td class="mut">Frase+botões à esquerda: alinha com a margem da coluna, dá leitura em bloco e casa com o hero em 2 colunas.</td></tr>
<tr><td><b>Ícone-topper em cada bloco</b></td><td class="mut">Número mono + filete já dão ordem visual; ícone decorativo em cada <code>h3</code> é o tell nº 7.</td></tr>
<tr><td><b>Números-monumento (1.326 gigante)</b></td><td class="mut">O número do SRD é fato dentro da frase do bloco 03 — não vira <i>stat</i> decorativo.</td></tr>
<tr><td><b>Terceira ação («Saiba mais») no hero</b></td><td class="mut">A landing tem 2 destinos: <code>/criar-conta</code> e <code>/entrar</code>. Linha do convite é texto, sem link (H1 §1.2).</td></tr>
</tbody></table></div>
<div class="cat-cartao"><h3>Slop diagnostic <small>auto-auditoria antes e depois</small></h3>
<p>{SLOP}</p></div>
</section>"""

    # ---------------- §2 componentes
    reuso = """
<div class="cat-sub" id="reuso">2.0 · O que a landing REUSA do DS (nada reinventado)</div>
<div class="cat-tab-rol"><table class="cat-tab"><caption>Reuso obrigatório (H1 08 §1) — mesmas classes, mesmos tokens</caption>
<thead><tr><th>Componente do DS</th><th>Classe</th><th>Onde na landing</th></tr></thead><tbody>
<tr><td>C1 Botão — primário, secundário, 48, ícone-terciário</td><td><code>.ms-btn</code> · <code>--primario</code> · <code>--secundario</code> · <code>--48</code> · <code>--icone</code> · <code>--terciario</code></td><td class="mut">[Criar conta] e [Entrar] (hero e fecho), [Tentar de novo] (faixa), botão de tema (44×44)</td></tr>
<tr><td>C23 Marca + splash</td><td><code>.ms-marca</code> · <code>__simbolo</code> · <code>__nome</code> · <code>#i-dado</code></td><td class="mut">o <code>#i-dado</code> é o símbolo do topo, do hero e da prancha; o boot LN-02 reusa o lockup <code>.ms-marca</code>, mas <b>não</b> é o splash C23 (ver <code>04-telas</code> §1.1)</td></tr>
</tbody></table></div>
<p class="cat-p"><b>C9/C11/C13 (feed/rolagem/selo) não entram:</b> eram usados só na arte ilustrativa da prova, removida por LA-10 (REV4-03). Nada de <code>.ms-feed</code>/<code>.ms-evento</code>/<code>.ms-selo</code> no pacote.</p>
"""
    comps = [
        ("C51", "TELA, CABEÇALHO E COLUNA", ".ms-land · .ms-land-pular · .ms-land-topo · .ms-land-topo__marca/__simbolo/__nome/__tema · .ms-land__principal · .ms-land-conteudo",
         'Contêiner <code>container-type: inline-size</code> (= a tela), cabeçalho de 56 px com o lockup <b>◈ Mestral</b> (→ <code>/</code>, <code>aria-label="Mestral — início"</code>) e o botão de tema 44×44 à direita; coluna com <code>--largura-landing</code> (1120 px) em ≥ 720. O skip-link <b>«Pular para o conteúdo»</b> é o 1º foco e aparece no foco.',
         '<div class="ms-land" data-tema="escuro" style="width:360px;min-height:0">' +
         topo_html("escuro").replace("#{p}", "#c51-") + '</div>'),
        ("C52", "HERO — símbolo + wordmark, 1 frase, CTAs, linha do convite",
         ".ms-land-hero__texto · .ms-land-kicker · .ms-land-hero__marca/__simbolo/__titulo/__frase/__acoes · .ms-land-convite · .ms-land-hero__prancha · .ms-land-prancha__simbolo",
         "Em 360: coluna, símbolo 40 px ao lado do <code>h1</code>, CTAs empilhados (48 de altura, primário acima); em ≥ 720: 2 colunas, <code>h1</code> 56 px <b>com o símbolo 40 ao lado</b>, frase em 20 px, CTAs em linha (min-width 172) e a <b>prancha</b> à direita (símbolo 148 px em <code>--cor-superficie-1</code>). A frase é <b>uma só</b> (literal do H1 <code>03</code>).",
         stage_land(hero_html("c52-"), "escuro", 360, "hero · 360 · escuro") +
         stage_land(hero_html("c52c-"), "claro", 360, "hero · 360 · claro")),
        ("C54", "BLOCOS DE VALOR — «O que tem na mesa»",
         ".ms-land-blocs__grade · .ms-land-bloco · .ms-land-bloco__num/__titulo/__texto",
         "4 blocos com filete no topo, número mono 01–04 (<code>aria-hidden</code>), <code>h3</code> serif 20 px e texto do H1. Em 360 empilhado; em ≥ 720 grade 2×2 com 48 px de respiro entre colunas. Sem ícone-topper.",
         stage_land(blocos_html("c54-"), "escuro", 360, "blocos · 360")),
        ("C55", "FECHO — «Comece a sua mesa»",
         ".ms-land-fecho · .ms-land-fecho__titulo · .ms-land-fecho__acoes",
         "Banda de <code>--cor-superficie-1</code> com filete e raio <code>--raio-lg</code>; <code>h2</code> + a mesma dupla de CTAs do hero. Em ≥ 720: linha (título à esquerda, botões à direita).",
         stage_land(fecho_html("c55-"), "escuro", 360, "fecho · 360") +
         stage_land(fecho_html("c55c-"), "claro", 360, "fecho · 360 · claro")),
        ("C56", "RODAPÉ — 3 links legais + crédito",
         ".ms-land-rodape · .ms-land-rodape__linha · .ms-land-rodape__links · .ms-land-rodape__credito",
         'Nav <code>aria-label="Legal"</code> com [Licença e créditos] → <code>/licenca</code>, [Privacidade] → <code>/privacidade</code>, [Termos] → <code>/termos</code> (cada um ≥ 44 de altura, sublinhado permanente, âmbar) + a linha de crédito do H1.',
         stage_land(rodape_html(), "escuro", 360, "rodapé · 360 · escuro") +
         stage_land(rodape_html(), "claro", 360, "rodapé · 360 · claro")),
        ("C57", "FAIXA DE ESTADO — offline e erro de boot",
         ".ms-land-faixa · --erro · .ms-land-faixa__icone/__texto/__acao",
         'Faixa full-bleed sob o cabeçalho, <code>role="status"</code>: offline em tom <b>info</b> (ícone + texto); erro de boot em tom <b>erro</b> + <code>[Tentar de novo]</code> (48, secundário). Texto em <code>--cor-texto</code> sobre os fundos tingidos (alto contraste nos 2 temas).',
         stage_land(topo_html("escuro").replace("#{p}", "#c57-") + faixa_html("offline"), "escuro", 360, "faixa offline · 360 · escuro") +
         stage_land(topo_html("claro").replace("#{p}", "#c57c-") + faixa_html("erro"), "claro", 360, "faixa erro · 360 · claro")),
        ("C58", "BOOT — «Abrindo o Mestral…»",
         ".ms-land-boot · .ms-land-boot__status · .ms-marca (C23)",
         'Tela cheia centrada com o lockup do C23 (símbolo 96 + «Mestral» 34) <code>aria-hidden</code> e <code>&lt;p role="status"&gt;</code> «Abrindo o Mestral…»; <code>aria-busy="true"</code> no contêiner. Sem botão, sem campo, sem armadilha de foco.',
         '<div class="ms-land-boot" data-tema="escuro" style="width:360px;min-height:420px">' +
         boot_html("c58-").replace(' aria-busy="true">', ' aria-busy="true">') + '</div>'),
    ]
    comp_html = []
    for cod, tit, cls, desc, stage in comps:
        comp_html.append(
            f'<div class="cat-cartao" id="{cod.lower()}"><h3>{cod} · {tit} <small>{cls}</small></h3>'
            f'<p>{desc}</p><div class="cat-palco">{stage}</div>'
            f'<details class="cat-detalhes"><summary>Anatomia e consumo — {cod}</summary><div class="cat-dl">'
            f'<dt>Classes</dt><dd><code>{cls}</code></dd>'
            f'<dt>Tokens</dt><dd>só os do DS + os 8 novos de §3 — nenhum hex solto</dd>'
            f'<dt>Foco</dt><dd><code>:focus-visible</code> global (anel 2 px <code>--cor-foco</code>, offset 2); h1 com <code>tabindex="-1"</code> não mostra anel</dd>'
            f'</div></details></div>')

    componentes = ('<section class="cat-secao" id="componentes"><h2>2 · Componentes <small>reuso (2: C1, C23) + 7 novos (C51–C58; C53 reservado à prova com captura) — palco em 360 (o 1280 está nos quadros)</small></h2>'
                   + reuso + "".join(comp_html) + '</section>')

    # ---------------- §3 tokens
    tokens = """
<section class="cat-secao" id="tokens"><h2>3 · Tokens novos <small>8 medidas (px) — nenhuma cor nova</small></h2>
<p class="cat-p">Só medidas da landing: coluna, escala do <code>h1</code>, símbolo do hero/prancha, alturas mínimas.
<b>Zero hex/oklch novo</b>: as cores saem dos 110 tokens do DS; no claro, os <b>mesmos</b> nomes são sobrescritos pelo
bloco do auth-ui.css — nenhum token novo tem sobrescrita.</p>
<div class="cat-tab-rol"><table class="cat-tab"><caption>Tokens novos no <code>:root</code> (bloco <code>extensoes-landing.css</code>)</caption>
<thead><tr><th>Token</th><th>Valor</th><th>Onde</th></tr></thead><tbody>
<tr><td><code>--largura-landing</code></td><td class="num">1120px</td><td class="mut">coluna <code>.ms-land-conteudo</code> (≥ 720)</td></tr>
<tr><td><code>--land-hero-titulo-sm</code></td><td class="num">34px</td><td class="mut">h1 do hero em 360 (= <code>--t-3xl</code>)</td></tr>
<tr><td><code>--land-hero-titulo-lg</code></td><td class="num">56px</td><td class="mut">h1 do hero em ≥ 720 (display do hero; o DS para em 34)</td></tr>
<tr><td><code>--land-hero-frase-sm</code></td><td class="num">16px</td><td class="mut">a 1 frase em 360 (3 linhas limpas com os <code>&amp;nbsp;</code> de «no celular»/«tempo real»)</td></tr>
<tr><td><code>--land-hero-frase-lg</code></td><td class="num">20px</td><td class="mut">a 1 frase em ≥ 720 (= <code>--t-xl</code>) — 2 linhas</td></tr>
<tr><td><code>--land-simbolo-hero-sm</code></td><td class="num">40px</td><td class="mut">símbolo ao lado do h1 (360 <b>e</b> ≥ 720 — REV4-06)</td></tr>
<tr><td><code>--land-simbolo-prancha</code></td><td class="num">148px</td><td class="mut">símbolo da prancha (coluna direita ≥ 720; 184 → 148 na FIX4)</td></tr>
<tr><td><code>--land-prancha-min</code></td><td class="num">180px</td><td class="mut">altura mínima da prancha (148 + 2×16 de respiro)</td></tr>
</tbody></table></div>
<p class="cat-p"><b>Fonte única:</b> <code>css/landing-ui.css</code> = <code>ux/14-auth-ui/css/auth-ui.css</code>
(110 tokens + C1/C2/C17/C18/C23/C24–C32, literal) + <code>css/extensoes-landing.css</code> (estes 8 tokens +
C51–C58, sem C53). O E3 copia o arquivo inteiro; nada é recalculado.</p>
</section>"""

    # ---------------- §4 telas
    telas = f"""
<section class="cat-secao" id="telas"><h2>4 · Telas e estados <small>5 códigos · 24 quadros 1:1 = (5 estados × 2 viewports × 2 temas) + 4 da página inteira</small></h2>
<p class="cat-p">Cada quadro é um <code>&lt;figure class="fr"&gt;</code> com moldura de width/height reais
(360×800 ou 1280×720) e o botão <b>Tema</b> do quadro; os seletores do cabeçalho trocam tema e viewport de todos.
Os quadros <b>dobra</b> cortam em 800/720 — o que rola está na «página inteira» e nas amostras <code>telas/*.html</code>.</p>
<div class="cat-sub">LN-01 · página inteira (moldura = altura real medida do conteúdo, 2 temas)</div>
<div class="cat-grade--pag">{pag_html}</div>
{telas_full}
</section>"""

    # ---------------- §6 handoff
    handoff = """
<section class="cat-secao" id="handoff"><h2>6 · Handoff para H3 / U6 <small>o que copiar, o que medir, o que testar</small></h2>
<div class="cat-tab-rol"><table class="cat-tab"><caption>Classes e tokens que o H3/U5 leva (nada além disso)</caption>
<thead><tr><th>Peça</th><th>Classes</th><th>Atributos / aria</th><th>Regra</th></tr></thead><tbody>
<tr><td>Tela</td><td><code>.ms-land</code></td><td>—</td><td class="mut"><code>container-type: inline-size</code>; <code>min-height: 100dvh</code>; dentro do <code>.fr__tela</code> do catálogo vira <code>min-height: 0</code></td></tr>
<tr><td>Skip-link</td><td><code>.ms-land-pular</code></td><td><code>href="#conteudo"</code></td><td class="mut">1º foco; visível no foco (<code>:focus</code>)</td></tr>
<tr><td>Cabeçalho</td><td><code>.ms-land-topo</code>, <code>__marca/__simbolo/__nome/__tema</code></td><td>marca: <code>aria-label="Mestral — início"</code> · tema: <code>aria-label</code> «Mudar para o tema claro/escuro»</td><td class="mut">56 px; botão tema 44×44 <code>ms-btn--icone ms-btn--terciario</code></td></tr>
<tr><td>Faixa</td><td><code>.ms-land-faixa</code>, <code>--erro</code>, <code>__icone/__texto/__acao</code></td><td><code>role="status"</code> (os dois)</td><td class="mut">offline: ícone <code>#i-info</code>; erro: <code>#i-alerta</code> + <code>[Tentar de novo]</code> 48</td></tr>
<tr><td>Hero</td><td><code>.ms-land-hero__texto</code>, <code>.ms-land-kicker</code>, <code>.ms-land-hero__marca/__simbolo/__titulo/__frase/__acoes</code>, <code>.ms-land-convite</code>, <code>.ms-land-hero__prancha</code>, <code>.ms-land-prancha__simbolo</code></td><td><code>h1 tabindex="-1"</code> · símbolo <code>aria-hidden</code> · prancha <code>aria-hidden</code></td><td class="mut">CTAs: <code>a.ms-btn.ms-btn--primario.ms-btn--48</code> → <code>/criar-conta</code> e <code>a.ms-btn.ms-btn--secundario.ms-btn--48</code> → <code>/entrar</code></td></tr>
<tr><td>Seções</td><td><code>.ms-land-secao</code>, <code>__titulo</code></td><td><code>&lt;section aria-labelledby="h-…"&gt;</code></td><td class="mut">h2 por seção; h3 nos 4 blocos</td></tr>
<tr><td>Prova</td><td><b>não existe</b> (C53 reservado)</td><td>—</td><td class="mut"><b>Não copiar arte ilustrativa.</b> Sem captura real a seção «A mesa por dentro» não existe (LA-10); com captura (Mesa e Ficha 360×800): <code>&lt;figure&gt;&lt;img width height alt loading="lazy"&gt;&lt;figcaption&gt;</code> + legendas do H1 <code>03</code> §1.2, e <code>og:image</code> = cartão de marca 1200×630 no <code>&lt;head&gt;</code> (M3/AC-301), independente da captura; a prova no corpo continua proibida sem captura real (LA-10)</td></tr>
<tr><td>Blocos</td><td><code>.ms-land-blocs__grade</code>, <code>.ms-land-bloco</code>, <code>__num/__titulo/__texto</code></td><td><code>__num aria-hidden</code></td><td class="mut">texto literal do H1 <code>03</code> §1.3</td></tr>
<tr><td>Fecho</td><td><code>.ms-land-fecho</code>, <code>__titulo</code>, <code>__acoes</code></td><td>—</td><td class="mut">mesma dupla de CTAs (48/48)</td></tr>
<tr><td>Rodapé</td><td><code>.ms-land-rodape</code>, <code>__linha</code>, <code>__links</code>, <code>__credito</code></td><td><code>&lt;nav aria-label="Legal"&gt;</code></td><td class="mut">3 links ≥ 44; crédito literal do H1</td></tr>
<tr><td>Boot</td><td><code>.ms-land-boot</code>, <code>__status</code> + <code>.ms-marca</code></td><td><code>aria-busy="true"</code> · <code>&lt;p role="status"&gt;</code></td><td class="mut">sem botão/campo; não é a landing; <b>não é o splash C23</b> (o splash é irmão do app, sai antes do <code>h1</code>, fora do MED-BOOT — <code>04-telas</code> §1.1)</td></tr>
</tbody></table></div>
<div class="cat-tab-rol"><table class="cat-tab"><caption>Roteiro U6 (Playwright) — o que estas telas pedem</caption>
<thead><tr><th>Spec</th><th>Critério</th><th>Como provar</th></tr></thead><tbody>
<tr><td><code>landing.spec</code></td><td class="mut">LA-01/02/03 · LA-07/08</td><td class="mut">sem sessão: h1 «Mestral RPG», 2 CTAs com hrefs, topo de [Criar conta] &lt; 400 no 360 (&lt; 520 com faixa: offline 308, erro 364), tudo acima da dobra; ordem de Tab de §5</td></tr>
<tr><td><code>landing.spec</code></td><td class="mut">LA-12 (sem flash) · LA-13 (offline) · LA-14 (500 no <code>/me</code>)</td><td class="mut">boot → LN-02 (sem hero antes); offline → faixa info; 5xx → faixa erro + [Tentar de novo] refaz o boot</td></tr>
<tr><td><code>landing.spec</code></td><td class="mut">LA-16 tema</td><td class="mut">?tema=claro aplica <code>data-tema</code> <b>e</b> <code>meta[name=theme-color]</code> (#12100d ⇄ #ece3d0) antes do paint, e o botão de tema troca os dois; contraste AA nos 2 (números em §5)</td></tr>
<tr><td><code>landing.spec</code></td><td class="mut">LA-05 / LA-10 (prova)</td><td class="mut">sem captura real: <b>0</b> <code>figure</code>/<code>img</code> e nenhum <code>h2</code> «A mesa por dentro»; com captura: <code>img</code> + <code>alt</code> escrito e legendas do H1</td></tr>
<tr><td><code>landing.spec</code></td><td class="mut">LA-37..40 regressão · links legais</td><td class="mut">refs de <code>/licenca</code>, <code>/privacidade</code>, <code>/termos</code> resolvem; nada de <code>web/</code></td></tr>
</tbody></table></div>
<div class="cat-tab-rol"><table class="cat-tab"><caption>Comandos (reprodutível)</caption>
<thead><tr><th>Passo</th><th>Comando</th></tr></thead><tbody>
<tr><td>Regerar CSS + catálogo + amostras</td><td><code>python3 ux/20-landing-ui/03-dossiers/gerar_catalogo.py</code></td></tr>
<tr><td>Medir (Playwright/Chromium)</td><td><code>node ux/20-landing-ui/03-dossiers/medir.mjs</code></td></tr>
<tr><td>Abrir o catálogo</td><td><code>python3 -m http.server 8120 --directory ux/20-landing-ui</code> → <code>http://localhost:8120/</code></td></tr>
<tr><td>Amostra 1:1 (tema claro)</td><td><code>telas/landing.html?tema=claro</code> (idem <code>landing-boot</code>, <code>landing-offline</code>, <code>landing-erro</code>)</td></tr>
<tr><td>Cartão OG de marca (M3 · 1200×630) — só no <code>&lt;head&gt;</code></td><td><code>og/mestral-rpg-1200x630.png</code> (cópia do M2 <code>ux/22-conta-membros-ui/og/</code>) + as 12 tags <code>og:image*</code>/<code>twitter:*</code> em <code>telas/landing.html</code>; <code>og:image=https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png</code>; LA-10 intacto (0 <code>figure</code>/<code>img</code> no corpo); critérios AC-301…AC-305 (MC-49…MC-53)</td></tr>
</tbody></table></div>
<p class="cat-p"><b>Meta/OG (M3, 2026-12-30):</b> o <code>&lt;head&gt;</code> de <code>telas/landing.html</code> ganhou <code>og:image</code> = <b>cartão de marca 1200×630</b> (<code>https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png</code>, cópia em <code>og/</code>), <code>og:image:secure_url/type/width/height/alt</code> e <code>twitter:card=summary_large_image</code> + <code>twitter:title/description/image/image:alt</code>; <b>LA-08 emendada</b> (antes «só com captura real»), <b>LA-10 intacto</b> (o cartão nunca vira <code>&lt;img&gt;</code>/<code>&lt;figure&gt;</code> no corpo); critérios <b>AC-220 emendado</b> e <b>AC-301…AC-305</b> em <code>ux/08</code>.</p>
<p class="cat-p"><b>Fora do H2:</b> implementar no app (<code>router.js</code>, <code>App.jsx</code>, <code>Publicas.jsx</code>),
alterar <code>ux/04…08</code>, copy nova (a copy é o H1 <code>03</code>), capturar telas do app (H3/U5), textos legais.</p>
</section>"""

    cat = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>20 · Landing `/` — UI («Vela e tinta») · catálogo de componentes, estados e quadros</title>
<link rel="stylesheet" href="css/landing-ui.css">
<style>{CAT_CSS}</style>
</head>
<body>
{SPRITE_SVG}
<div class="cat-wrap">
<header class="cat-topo">
  <p class="cat-kicker">H2 · UI da landing `/` · catálogo</p>
  <h1>Landing `/` sobre «Vela e tinta» — herói, 4 blocos, CTAs e rodapé</h1>
  <p class="cat-lead"><b>Superfície: Decide/Learn.</b> Um único DOM nos dois viewports: <b>360×800</b> primeiro
  (coluna: lockup ◈ Mestral RPG → 1 frase → [Criar conta] + [Entrar]) e <b>1280×720</b> depois (2 colunas: texto+CTAs
  à esquerda com o símbolo 40 ao lado do h1, a prancha da marca à direita). <b>Escuro</b> é o padrão; o <b>claro</b> é a
  sobrescrita dos mesmos tokens. Consome o DS «Vela e tinta» (C1, C23) e o Auth v2 — <b>8 tokens
  novos</b> (medidas) e <b>7 componentes novos (C51–C58; C53 reservado)</b>. Sem captura real não há seção de prova
  (LA-10, REV4-03).</p>
  <p class="cat-base">Data: 2026-12-30 · 5 códigos (LN-01…LN-05) · 24 quadros 1:1 (dobra + página inteira, 2 viewports ×
  2 temas) · 4 amostras standalone · base: <code>ux\\19-landing</code> (H1), <code>ux\\14-auth-ui</code> (U2),
  <code>ux\\05-design-system</code> (C1–C23) e <code>ux\\12-splashscreen</code>.</p>
</header>
<nav class="cat-nav" aria-label="Seções"><ul><li><a href="#direcao">1 · Direção</a></li><li><a href="#componentes">2 · Componentes</a></li><li><a href="#tokens">3 · Tokens</a></li><li><a href="#telas">4 · Telas</a></li><li><a href="#medidas">5 · Medidas</a></li><li><a href="#handoff">6 · Handoff</a></li></ul><div class="cat-harness"><div class="cat-harness__grp"><span class="cat-harness__rot">Tema dos quadros</span><div class="cat-seg" id="seg-tema" role="group" aria-label="Tema dos quadros"><button type="button" data-tema="escuro" aria-pressed="true">Escuro</button><button type="button" data-tema="claro" aria-pressed="false">Claro</button></div></div><div class="cat-harness__grp"><span class="cat-harness__rot">Viewport</span><div class="cat-seg" id="seg-vp" role="group" aria-label="Viewport dos quadros"><button type="button" data-vp="ambos" aria-pressed="true">Ambos</button><button type="button" data-vp="360" aria-pressed="false">360×800</button><button type="button" data-vp="1280" aria-pressed="false">1280×720</button></div></div></div></nav>
<main>
{direcao}
{componentes}
{tokens}
{telas}
<section class="cat-secao" id="medidas"><h2>5 · Medidas <small>contraste, alvos, dobra, overflow, foco — medidos em Chromium headless</small></h2>
{sec_medidas(m)}
</section>
{handoff}
</main>
</div>
<script>{CAT_JS}</script>
</body>
</html>
"""
    (PKG / "index.html").write_text(cat, encoding="utf-8")
    return len(QUADROS) + len(QUADROS_PAG)


def build_css():
    base = AUTH_CSS.read_text(encoding="utf-8")
    ext = EXT_CSS.read_text(encoding="utf-8")
    head = (
        "/* =========================================================================\n"
        "   20 · Landing `/` — «Vela e tinta» — FONTE ÚNICA de CSS deste pacote\n"
        "   -------------------------------------------------------------------------\n"
        "   Gerado por 03-dossiers/gerar_catalogo.py:\n"
        "     [1] ux/14-auth-ui/css/auth-ui.css  (110 tokens + C1/C2/C17/C18/C23/C24–C32)\n"
        "     [2] ux/20-landing-ui/css/extensoes-landing.css\n"
        "         (8 tokens novos + C51–C58; C53 reservado à prova com captura real)\n"
        "   Consumido por index.html (catálogo) e telas/*.html (amostras standalone).\n"
        "   Zero hex fora dos blocos de token; zero CDN; sem fontes externas.\n"
        "   ========================================================================= */\n\n"
    )
    out = head + base + "\n\n" + ext
    (PKG / "css" / "landing-ui.css").write_text(out, encoding="utf-8")
    return len(out)


def main():
    n = build_css()
    print(f"css/landing-ui.css: {n} bytes")
    m = _med()
    q = build_catalogo(m)
    print(f"index.html: {q} quadros")
    (PKG / "telas").mkdir(exist_ok=True)
    standalone("padrao", "landing.html", TITULO_DOC, DESC_DOC, "https://mestral-rpg.com.br/")
    standalone("boot", "landing-boot.html", "Abrindo o Mestral… · Mestral RPG", "Checando a sessão.", None)
    standalone("offline", "landing-offline.html", TITULO_DOC, "Landing offline (faixa de conexão).", None)
    standalone("erro", "landing-erro.html", TITULO_DOC, "Erro de boot: [Tentar de novo].", None)
    print("telas/: landing.html, landing-boot.html, landing-offline.html, landing-erro.html")


if __name__ == "__main__":
    main()
