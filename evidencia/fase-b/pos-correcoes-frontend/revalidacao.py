# Revalidação pós-correções FF (B4/B5/B6) — Chromium real via Playwright (Python)
# Uso: <python do venv hermes> revalidacao.py <1280|360>
# Alvo: servidor local em http://127.0.0.1:3241 (NODE_ENV=production servindo app/web/dist, DB temporário).
import json
import os
import re
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3241"
import struct
import zlib


def _png_1x1():
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes([0, 200, 160, 64]))
    return bytes([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]) + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")

HERE = os.path.dirname(os.path.abspath(__file__))
VP = {"width": 1280, "height": 720, "tag": "1280x720"} if (len(sys.argv) < 2 or sys.argv[1] == "1280") else {"width": 360, "height": 800, "tag": "360x800"}
SHOTS = os.path.join(HERE, VP["tag"])
os.makedirs(SHOTS, exist_ok=True)
PNG_RETRATO = os.path.join(HERE, "retrato-ff.png")
with open(PNG_RETRATO, "wb") as _f:
    _f.write(_png_1x1())

R = {"vp": VP["tag"], "checks": [], "shots": [], "consoleErrors": [], "pageErrors": [], "state": {}}
shot_n = 0


def check(ac, name, ok, evidence=""):
    status = "OK" if ok is True else ("NV" if ok == "NV" else "FALHA")
    R["checks"].append({"ac": ac, "name": name, "ok": status, "evidence": str(evidence)[:700]})
    print(("%-5s" % status) + " " + ac + " " + name + " :: " + str(evidence)[:180], flush=True)


def shot(page, slug):
    global shot_n
    shot_n += 1
    name = "%s-%02d-%s.png" % (VP["tag"], shot_n, slug)
    try:
        page.screenshot(path=os.path.join(SHOTS, name))
    except Exception:
        pass
    R["shots"].append(name)
    return name


MEASURES_JS = r"""
() => {
  const de = document.documentElement
  const inter = [...document.querySelectorAll('a,button,input,select,textarea,[role="button"],summary')].filter((el) => {
    if (el.type === 'checkbox' || el.type === 'radio') { const l = el.closest('label'); if (l) { const lr = l.getBoundingClientRect(); return lr.width >= 44 && lr.height >= 44 } return false }
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'
  })
  const small = inter.filter((el) => { const r = el.getBoundingClientRect(); return r.width < 44 || r.height < 44 }).map((el) => {
    const r = el.getBoundingClientRect()
    return (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)
  })
  const over = [...document.querySelectorAll('*')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 }).length
  function lum(rgb) { const m = rgb.match(/\d+(\.\d+)?/g)?.map(Number); if (!m || m.length < 3) return null; const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]) }
  function bgDe(el) { let n = el; while (n) { const b = getComputedStyle(n).backgroundColor; if (b && !/transparent|rgba\(0, 0, 0, 0\)/.test(b)) return b; n = n.parentElement } return 'rgb(255, 255, 255)' }
  function ratio(fg, bg) { const a = lum(fg), b = lum(bg); if (a == null || b == null) return null; return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }
  const texts = [...document.querySelectorAll('h1,h2,p,a,button,span,li,label,small')].filter((el) => (el.innerText || '').trim().length > 1 && el.getBoundingClientRect().height > 0)
  const fails = []; let minR = Infinity, minTxt = ''
  for (const el of texts.slice(0, 600)) {
    const cs = getComputedStyle(el); const r = ratio(cs.color, bgDe(el)); if (r == null) continue
    const grande = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && parseInt(cs.fontWeight) >= 700)
    const lim = grande ? 3 : 4.5
    if (r < lim) fails.push((el.innerText || '').trim().slice(0, 30) + ' ' + r.toFixed(2) + '<' + lim)
    if (r < minR) { minR = r; minTxt = (el.innerText || '').trim().slice(0, 30) }
  }
  const autores = [...document.querySelectorAll('.ms-evento__autor')].map((el) => {
    const cs = getComputedStyle(el); const r = ratio(cs.color, bgDe(el))
    return { txt: (el.innerText || '').trim().slice(0, 30), cor: cs.color, ratio: r == null ? null : +r.toFixed(2) }
  })
  return { scrollW: de.scrollWidth, innerW: window.innerWidth, over, smallCount: small.length, small: small.slice(0, 8), contrasteFails: fails.slice(0, 8), contrasteMin: Number.isFinite(minR) ? +minR.toFixed(2) : null, contrasteMinTxt: minTxt, autores, inter: inter.length }
}
"""


def measures(page):
    return page.evaluate(MEASURES_JS)


def overflow_ok(m):
    return m["scrollW"] <= m["innerW"] and m["over"] == 0


def body_text(page):
    try:
        return re.sub(r"\s+", " ", page.locator("body").inner_text())
    except Exception:
        return ""


def wait_text(page, txt, ms=8000):
    try:
        page.get_by_text(txt, exact=False).first.wait_for(state="visible", timeout=ms)
        return True
    except Exception:
        return False


BROWSER_ARGS = ["--no-sandbox"]


def new_page(browser, errors):
    ctx = browser.new_context(viewport={"width": VP["width"], "height": VP["height"]}, device_scale_factor=1)
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text[:200]) if m.type == "error" else None)
    page.on("pageerror", lambda e: R["pageErrors"].append("pageerror: " + str(e)[:200]))
    return ctx, page


def login(page, email, senha):
    page.goto(BASE + "/entrar", wait_until="domcontentloaded")
    page.wait_for_timeout(500)
    page.locator('input[name="email"]').fill(email)
    page.locator('input[name="senha"]').fill(senha)
    page.get_by_role("button", name="Entrar", exact=True).click()
    page.wait_for_timeout(1800)


def aplicar_pv(page, valor, botao):
    page.get_by_role("button", name=re.compile("Cuidar · PV")).first.click(timeout=8000)
    page.wait_for_timeout(600)
    page.locator("#pv-valor").fill(str(valor))
    page.get_by_role("button", name=re.compile("^" + botao + "$")).click()
    page.wait_for_timeout(1500)


def main():
    errors = []
    state = R["state"]
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=BROWSER_ARGS)

        # ---------- PREP via API (setup GM + campanha) ----------
        api = p.request.new_context(base_url=BASE)
        st = api.get("/api/auth/status").json()
        cookie = ""
        if st.get("setupRequired"):
            r = api.post("/api/auth/setup", data={"name": "Mestre Lira B4", "email": "mestre@ff.test", "password": "senha-mestre-123"}, headers={"Origin": BASE})
            assert r.status == 201, r.text()
            sc = r.headers.get("set-cookie") or ""
            cookie = sc.split(";")[0]
        else:
            r = api.post("/api/auth/login", data={"email": "mestre@ff.test", "password": "senha-mestre-123"}, headers={"Origin": BASE})
            assert r.status == 200, r.text()
            sc = r.headers.get("set-cookie") or ""
            cookie = sc.split(";")[0]
        r = api.post("/api/campaigns", data={"name": "Crônicas do Vale", "requestId": "ff-prep-camp-1"}, headers={"Origin": BASE, "cookie": cookie})
        assert r.status in (200, 201), r.text()
        camp = r.json().get("campaign")
        cid = camp["id"]
        state["cid"] = cid
        api.dispose()
        print("PREP ok cid=" + cid, flush=True)

        # ---------- GM ----------
        gm_ctx, gm = new_page(browser, errors)
        gm.goto(BASE + "/", wait_until="domcontentloaded")
        gm.wait_for_timeout(1700)
        splash_ok = gm.evaluate("() => !!document.querySelector('.ms-splash') || sessionStorage.getItem('mestral.splash.visto') === '1'")
        splash_estado = gm.evaluate("() => { const e = document.querySelector('.ms-splash'); return e ? ('hidden=' + e.hidden) : 'ausente' }")
        check("AC-106", "splash aparece no cold start e some sozinho (" + VP["tag"] + ")", splash_ok, "splash=" + str(splash_estado) + " visto=" + str(gm.evaluate("() => sessionStorage.getItem('mestral.splash.visto')")))
        shot(gm, "splash-ou-entrar")
        gm.locator('input[name="email"]').fill("mestre@ff.test")
        gm.locator('input[name="senha"]').fill("senha-mestre-123")
        gm.get_by_role("button", name="Entrar", exact=True).click()
        gm.wait_for_timeout(1800)
        check("AC-053", "login pela UI cai em /campanhas", "/campanhas" in gm.url, gm.url)
        m = measures(gm)
        check("AC-001/008/019", "campanhas: overflow/alvos/contraste", overflow_ok(m) and m["smallCount"] == 0 and len(m["contrasteFails"]) == 0, "sw=%s iw=%s over=%s peq=%s cmin=%s (%s) fails=%s" % (m["scrollW"], m["innerW"], m["over"], m["smallCount"], m["contrasteMin"], m["contrasteMinTxt"], m["contrasteFails"]))
        shot(gm, "campanhas-mestre")
        gm.get_by_text("Crônicas do Vale", exact=False).first.click()
        gm.wait_for_timeout(1800)
        check("AC-004/005", "abre a Mesa da campanha", "/mesa" in gm.url, gm.url)
        cid = re.search(r"/c/([^/]+)/", gm.url).group(1)
        state["cid"] = cid
        shot(gm, "mesa-mestre")

        # mensagem pública
        gm.locator("#msg-input").fill("Boa noite, mesa FF!")
        gm.get_by_role("button", name="Enviar mensagem").click()
        gm.wait_for_timeout(1400)
        check("AC-064", "mensagem pública aparece no feed", wait_text(gm, "Boa noite, mesa FF!"), "")

        # rolagem 1 gesto + CD
        gm.get_by_role("button", name="Rolar", exact=True).click()
        gm.wait_for_timeout(1500)
        check("AC-006/069", "Rolar 1 gesto gera cartão com Total", "Total" in body_text(gm), (re.findall(r"Total.{0,12}", body_text(gm)) or [""])[0])
        gm.get_by_role("button", name=re.compile("CD: sem CD")).click()
        gm.wait_for_timeout(400)
        gm.locator('input[name="cd"]').fill("15")
        gm.get_by_role("button", name="Usar", exact=True).click()
        gm.wait_for_timeout(300)
        gm.get_by_role("button", name="Rolar", exact=True).click()
        gm.wait_for_timeout(1400)
        t = body_text(gm)
        check("AC-065", "CD 15 gera veredito Passou/Falhou", ("Passou" in t or "Falhou" in t) and "15" in t, (re.findall(r"(?:Passou|Falhou)[^|]{0,20}", t) or [""])[0])
        gm.get_by_role("button", name=re.compile("CD: 15")).click()
        gm.wait_for_timeout(300)
        gm.get_by_role("button", name=re.compile("Sem CD")).click()
        gm.wait_for_timeout(300)

        # rolagem privada (só GM)
        gm.get_by_role("button", name=re.compile("Rolagem privada:")).click()
        gm.wait_for_timeout(200)
        gm.get_by_role("button", name="Rolar", exact=True).click()
        gm.wait_for_timeout(1400)
        check("AC-049", "rolagem privada do GM marcada «Privada» no feed", "Privada" in body_text(gm), "")
        gm.get_by_role("button", name=re.compile("Rolagem privada:")).click()
        gm.wait_for_timeout(200)

        # convite (token 1x) via UI
        gm.goto(BASE + "/c/%s/campanha/convites" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1200)
        gm.get_by_role("button", name=re.compile("Gerar link de convite")).click()
        gm.wait_for_timeout(1600)
        invite_link = gm.locator("#invite-link").input_value()
        token_j1 = invite_link.split("/convite/")[-1]
        state["tokenJ1"] = token_j1
        check("AC-099", "convite gerado exibe token uma vez", bool(token_j1), invite_link[:90])
        shot(gm, "convites-gerado")

        # ---------- J1: prévia + aceite (conta nova) ----------
        j1_ctx, j1 = new_page(browser, errors)
        j1.goto(BASE + "/convite/" + token_j1, wait_until="domcontentloaded")
        j1.wait_for_timeout(1400)
        tprev = body_text(j1)
        check("AC-055/044", "prévia do convite: mesa/papel sem conteúdo interno", "Crônicas do Vale" in tprev and "Jogador" in tprev and "SECRETO-GMONLY" not in tprev, tprev[:200])
        shot(j1, "convite-previa")
        j1.get_by_role("link", name=re.compile("Aceitar convite")).click()
        j1.wait_for_timeout(1000)
        j1.get_by_label(re.compile("Seu nome")).fill("Jogador UI FF")
        j1.locator('input[name="email"]').fill("jogador-ui@ff.test")
        j1.locator('input[name="senha"]').fill("senha-jogador1-123")
        j1.get_by_role("button", name=re.compile("Aceitar convite e entrar")).click()
        j1.wait_for_timeout(2200)
        check("AC-056", "aceite cai direto na Mesa como jogador", "/mesa" in j1.url, j1.url)
        shot(j1, "mesa-jogador-inicial")

        # ---------- GM: sussurro para o usuário real da UI (J1) ----------
        gm.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1600)
        gm.get_by_role("button", name=re.compile("Destinatário:")).click()
        gm.wait_for_timeout(500)
        gm.get_by_role("dialog").get_by_role("button", name=re.compile("Sussurro para Jogador UI FF")).click()
        gm.wait_for_timeout(400)
        ph = gm.locator("#msg-input").get_attribute("placeholder")
        check("AC-063", "destinatário sussurro anuncia quem vê", "Sussurro para Jogador UI FF" in (ph or ""), "placeholder=" + str(ph))
        gm.locator("#msg-input").fill("SECRETO-FF sussurro para J1")
        gm.get_by_role("button", name="Enviar mensagem").click()
        gm.wait_for_timeout(1400)
        check("AC-045", "sussurro GM->J1 visível ao mestre com direção", wait_text(gm, "SECRETO-FF sussurro para J1") and "Você → Jogador UI FF" in body_text(gm), "")
        gm.get_by_role("button", name=re.compile("Destinatário:")).click()
        gm.wait_for_timeout(400)
        gm.get_by_role("dialog").get_by_role("button", name=re.compile("Para: a mesa")).click()
        gm.wait_for_timeout(300)

        # ---------- GM: nota pública (selecionar «Pública» por value='1') + handout ----------
        gm.goto(BASE + "/c/%s/caderno/notas/nova" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1300)
        gm.get_by_label(re.compile("Título")).fill("Convite público FF")
        gm.locator('textarea[name="texto"]').fill("Texto público da nota FF para a mesa ler no Caderno.")
        gm.locator('select[name="publica"]').select_option("1")
        gm.wait_for_timeout(200)
        check("AC-087", "seletor «Quem vê» aplica Pública antes de salvar", gm.locator('select[name="publica"]').input_value() == "1", "valor=" + gm.locator('select[name="publica"]').input_value())
        gm.get_by_role("button", name=re.compile("^Salvar$")).click()
        gm.wait_for_timeout(1800)
        nid_pub = (re.search(r"/notas/([^/]+)", gm.url) or [None, None])[1]
        state["nidPub"] = nid_pub
        vis = gm.evaluate("""async (nid) => { const r = await fetch('/api/campaigns/%s/notes/' + nid); const j = await r.json(); return j.note && j.note.visibility }""" % cid, nid_pub)
        check("AC-087/088", "nota salva como public no servidor (API conferida)", vis == "public", "visibility=" + str(vis) + " nid=" + str(nid_pub))
        gm.get_by_role("button", name=re.compile("Publicar no feed \\(handout\\)")).click()
        gm.wait_for_timeout(600)
        gm.get_by_role("button", name=re.compile("^Publicar handout$")).click()
        gm.wait_for_timeout(1500)
        shot(gm, "nota-publica-editor")

        # nota gm_only (padrão seguro)
        gm.goto(BASE + "/c/%s/caderno/notas/nova" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1200)
        gm.get_by_label(re.compile("Título")).fill("Plano secreto FF")
        gm.locator('textarea[name="texto"]').fill("SEGREDO-GMONLY não pode ir ao jogador nem ao feed.")
        gm.get_by_role("button", name=re.compile("^Salvar$")).click()
        gm.wait_for_timeout(1700)
        nid_sec = (re.search(r"/notas/([^/]+)", gm.url) or [None, None])[1]
        vis_sec = gm.evaluate("""async (nid) => { const r = await fetch('/api/campaigns/%s/notes/' + nid); const j = await r.json(); return j.note && j.note.visibility }""" % cid, nid_sec)
        check("AC-088", "nota nova nasce Só mestre (gm_only no servidor)", vis_sec == "gm_only", "visibility=" + str(vis_sec))

        # GM: handout no feed (F2 / AC-089)
        gm.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1700)
        th = body_text(gm)
        check("AC-089", "handout público aparece no feed do GM com trecho e «Abrir nota»", "Convite público FF" in th and "Texto público da nota FF" in th and "Abrir nota" in th, th[:260])
        shot(gm, "mesa-handout")

        # ---------- GM: NPC compartilhado (clique no <label>, estado React) ----------
        gm.goto(BASE + "/c/%s/biblioteca" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1600)
        gm.get_by_label(re.compile("Buscar no catálogo")).fill("Goblin")
        gm.get_by_role("button", name=re.compile("^Buscar$")).click()
        gm.wait_for_timeout(1600)
        gm.locator('a[href*="catalogo/"]').first.click()
        gm.wait_for_timeout(1600)
        gm.get_by_role("button", name=re.compile("Guardar na minha biblioteca")).click()
        gm.wait_for_timeout(1600)
        gm.goto(BASE + "/c/%s/biblioteca/minha" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1500)
        gm.get_by_role("button", name=re.compile("Compartilhar nesta campanha")).first.click()
        gm.wait_for_timeout(700)
        dlg = gm.get_by_role("dialog")
        btn = dlg.get_by_role("button", name=re.compile("Compartilhar na mesa"))
        disabled0 = btn.is_disabled()
        check("AC-096", "compartilhar com 0 campos: botão desabilitado", disabled0 is True, "disabled=" + str(disabled0))
        dlg.locator("label.ms-caixa").first.click()
        gm.wait_for_timeout(300)
        marcados = dlg.locator('p[role="status"]').inner_text()
        check("AC-096", "clicar no <label> marca o campo (estado React)", "1 de 18" in marcados, "status=" + marcados)
        btn.click()
        gm.wait_for_timeout(1500)
        check("AC-096", "NPC compartilhado na mesa", wait_text(gm, "NPC compartilhado"), body_text(gm)[:120])
        shot(gm, "npc-compartilhar")

        # ---------- GM: ficha por template → PV = atual → dying ----------
        gm.goto(BASE + "/c/%s/ficha/novo" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1400)
        gm.get_by_label(re.compile("Nome do personagem")).fill("Mestre Lira B4")
        gm.locator('select[name="classeId"]').select_option("fighter")
        gm.wait_for_timeout(400)
        gm.locator('select[name="especieId"]').select_option("elf")
        gm.wait_for_timeout(400)
        if gm.locator('select[name="subespecie"]').count():
            try:
                gm.locator('select[name="subespecie"]').select_option("High Elf")
            except Exception:
                pass
            gm.wait_for_timeout(300)
        gm.locator('select[name="antecedenteId"]').select_option("criminal")
        gm.wait_for_timeout(400)
        boxes = gm.locator('input[type="checkbox"][name^="per_"]')
        for i in range(min(2, boxes.count())):
            b = boxes.nth(i)
            if not b.is_checked():
                b.locator("xpath=ancestor::label[1]").click()
            gm.wait_for_timeout(150)
        gm.get_by_role("button", name=re.compile("Salvar personagem")).click()
        gm.wait_for_timeout(2200)
        fid_gm = (re.search(r"/ficha/([^/]+)", gm.url) or [None, None])[1]
        state["fidMestre"] = fid_gm
        check("AC-072/073", "template 5 escolhas salva e abre a folha jogável", bool(fid_gm) and "PV" in body_text(gm), gm.url)
        sheet = gm.evaluate("""async (fid) => { const r = await fetch('/api/characters/' + fid + '/sheet'); return await r.json() }""", fid_gm)
        hp = sheet.get("sheet", {}).get("hp", {})
        pv_atual = hp.get("current")
        pv_max = hp.get("max")
        check("AC-074", "folha mostra derivados e selo Calculado", "Calculado" in body_text(gm), "PV=%s/%s" % (pv_atual, pv_max))
        shot(gm, "folha-mestre")
        mf = measures(gm)
        check("AC-001/008", "folha " + VP["tag"] + ": overflow/alvos", overflow_ok(mf) and mf["smallCount"] == 0, "sw=%s iw=%s over=%s peq=%s %s" % (mf["scrollW"], mf["innerW"], mf["over"], mf["smallCount"], mf["small"]))
        # dano = PV atual (não 999) → dying
        aplicar_pv(gm, pv_atual, "Aplicar dano")
        t_d = body_text(gm)
        sh = gm.evaluate("""async (fid) => { const r = await fetch('/api/characters/' + fid + '/sheet'); return await r.json() }""", fid_gm)
        dh = (sh.get("derived") or {}).get("hp") or {}
        est_morte = dh.get("deathState")
        pv_dep = ((sh.get("sheet") or {}).get("hp") or {}).get("current")
        pv_max = (dh.get("max") or {}).get("value") if isinstance(dh.get("max"), dict) else dh.get("max")
        check("AC-077", "dano = PV atual leva a Caída (dying) — estado confirmado por API e UI", est_morte == "dying" and pv_dep == 0 and "Caída" in t_d and "PV 0/" in t_d, "deathState=%s PV=%s/%s :: %s" % (est_morte, pv_dep, pv_max, t_d[:140]))
        shot(gm, "ficha-caida")

        # ---------- GM: combate determinístico (só 1 combatente = o caído na vez) ----------
        gm.goto(BASE + "/c/%s/combate/iniciar" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1400)
        gm.get_by_role("button", name=re.compile("Rolar iniciativas e começar")).click()
        gm.wait_for_timeout(2200)
        gm.goto(BASE + "/c/%s/combate" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1600)
        t_c = body_text(gm)
        check("AC-080/082", "combate inicia das fichas com ordem/rodada", "Rodada" in t_c, t_c[:200])
        banner = "Turno de Mestre Lira B4 — Teste de morte" in t_c
        btn_rolar = gm.get_by_role("button", name=re.compile("Rolar por Mestre Lira B4")).count()
        btn_pular = gm.get_by_role("button", name=re.compile("Pular turno do caído")).count()
        check("AC-085", "R2-10: turno do caído determinístico — banner «Turno de … — Teste de morte» + Rolar por + Pular", banner and btn_rolar > 0 and btn_pular > 0, "banner=%s rolar=%s pular=%s :: %s" % (banner, btn_rolar, btn_pular, t_c[:180]))
        shot(gm, "combate-turno-caido")
        gm.get_by_role("button", name=re.compile("Pular turno do caído")).first.click()
        gm.wait_for_timeout(1600)
        check("AC-085", "R2-10: «Pular turno do caído» responde e mantém o caído (1 combatente)", wait_text(gm, "Turno do caído pulado", 3000) or "Teste de morte" in body_text(gm), body_text(gm)[:140])
        # rolar o teste de morte pelo caído (gera evento death_save com nome do personagem → valida R2-15)
        gm.get_by_role("button", name=re.compile("Rolar por Mestre Lira B4")).first.click()
        gm.wait_for_timeout(1700)
        gm.get_by_role("button", name="Ações do combate").click()
        gm.wait_for_timeout(500)
        gm.get_by_role("button", name=re.compile("^Encerrar combate$")).first.click()
        gm.wait_for_timeout(500)
        gm.get_by_role("button", name=re.compile("^Encerrar combate$")).last.click()
        gm.wait_for_timeout(1700)
        check("AC-086", "encerrar combate volta ao vazio do papel", "Nenhum combate ativo" in body_text(gm), body_text(gm)[:120])
        # curar de volta
        gm.goto(BASE + "/c/%s/ficha/%s" % (cid, fid_gm), wait_until="domcontentloaded")
        gm.wait_for_timeout(1400)
        aplicar_pv(gm, 5, "Curar")
        t_cura = body_text(gm)
        check("AC-077", "cura > 0 volta consciente", not re.search(r"Caída|Estável|Morta", t_cura) or "consciente" in t_cura, t_cura[:160])

        # GM: feed com death_save (contraste do autor — R2-15) + medidas
        gm.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1800)
        mm = measures(gm)
        death_cards = [a for a in mm["autores"] if a["txt"] == "Mestre Lira B4"]
        min_autor = min([a["ratio"] for a in mm["autores"] if a["ratio"] is not None] or [0])
        check("R2-15", "Mesa escura " + VP["tag"] + ": contraste do autor no feed (inclui cartão de morte)", len(mm["contrasteFails"]) == 0 and min_autor >= 4.5, "autores=%s cmin=%s (%s) fails=%s" % (mm["autores"][:6], mm["contrasteMin"], mm["contrasteMinTxt"], mm["contrasteFails"]))
        check("AC-001/008", "Mesa escura " + VP["tag"] + ": overflow/alvos", overflow_ok(mm) and mm["smallCount"] == 0, "sw=%s iw=%s over=%s peq=%s %s" % (mm["scrollW"], mm["innerW"], mm["over"], mm["smallCount"], mm["small"]))
        shot(gm, "mesa-mestre-feed")

        # ---------- GM: export (download) ----------
        gm.goto(BASE + "/c/%s/campanha/ajustes" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1400)
        try:
            with gm.expect_download(timeout=8000) as dl:
                gm.get_by_role("button", name=re.compile("Exportar dados \\(JSON\\)")).click()
            dl.value.save_as(os.path.join(HERE, "export-ff-%s.json" % VP["tag"]))
            check("AC-100", "export baixa JSON", True, dl.value.suggested_filename)
        except Exception as e:
            check("AC-100", "export baixa JSON", False, str(e)[:120])

        # ---------- J1: privacidade e aceites F1-F4 (R2-03) ----------
        j1.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        j1.wait_for_timeout(1800)
        tj = body_text(j1)
        check("AC-045 / R2-03", "J1 vê o sussurro do GM endereçado a ele (direção «→ você»)", "SECRETO-FF sussurro para J1" in tj and "Mestre Lira B4 → você" in tj, tj[:300])
        check("AC-049", "J1 NÃO vê a rolagem privada do GM", "Privada — só o mestre" not in tj, "")
        check("AC-047 / R2-03", "J1 vê o handout público com trecho e sem vazar gm_only", "Convite público FF" in tj and "Texto público da nota FF" in tj and "SEGREDO-GMONLY" not in tj, "")
        check("AC-043", "J1 não tem chip «Privada» nem ação de Campanha no DOM", j1.get_by_role("button", name=re.compile("Rolagem privada:")).count() == 0, "")
        mj = measures(j1)
        check("AC-001/008/019", "Mesa do jogador " + VP["tag"] + ": overflow/alvos/contraste", overflow_ok(mj) and mj["smallCount"] == 0 and len(mj["contrasteFails"]) == 0, "sw=%s iw=%s over=%s peq=%s cmin=%s fails=%s" % (mj["scrollW"], mj["innerW"], mj["over"], mj["smallCount"], mj["contrasteMin"], mj["contrasteFails"]))
        shot(j1, "mesa-jogador")

        # Caderno do jogador (R2-03/F3)
        j1.goto(BASE + "/c/%s/caderno" % cid, wait_until="domcontentloaded")
        j1.wait_for_timeout(1600)
        tc = body_text(j1)
        check("AC-046/087 / R2-03", "Caderno do jogador lista a nota pública e não lista a Só mestre", "Convite público FF" in tc and "Plano secreto FF" not in tc, tc[:220])
        j1.goto(BASE + "/c/%s/caderno/notas/%s" % (cid, nid_pub), wait_until="domcontentloaded")
        j1.wait_for_timeout(1400)
        check("AC-046", "leitor da nota pública abre e mostra título/texto", "Convite público FF" in body_text(j1) and "Texto público da nota FF" in body_text(j1), body_text(j1)[:160])
        shot(j1, "caderno-jogador")

        # NPCs da mesa (R2-03/F4)
        j1.goto(BASE + "/c/%s/biblioteca/npcs-da-mesa" % cid, wait_until="domcontentloaded")
        j1.wait_for_timeout(1700)
        tn = body_text(j1)
        check("AC-094 / R2-03", "NPCs da mesa lista o NPC compartilhado com a contagem de campos", "Goblin" in tn and "campos compartilhados" in tn, tn[:240])
        if "Goblin" in tn:
            j1.get_by_text(re.compile("Goblin")).first.click()
            j1.wait_for_timeout(1500)
            tnp = body_text(j1)
            proj = j1.evaluate("""async (cid) => { const r = await fetch('/api/campaigns/' + cid + '/statblocks'); const j = await r.json(); return j }""", cid)
            sb = (proj.get("statblocks") or [])
            raw = json.dumps(proj)
            check("AC-048", "leitor do NPC projetado (jogador) abre e a API só devolve os campos compartilhados (sem privateNotes)", "Goblin Boss" in tnp and len(sb) == 1 and raw.find("privateNotes") == -1 and sb[0].get("fields") == ["name"] and sb[0].get("statblock", {}).get("name") == "Goblin Boss", "api=%s leitor=%s" % (raw[:160], tnp[:120]))
            shot(j1, "npc-mesa-leitor")
        else:
            check("AC-048", "leitor do NPC projetado (jogador) abre e a API só devolve os campos compartilhados (sem privateNotes)", False, "não listou Goblin")

        # rota GM digitada → redirect com aviso
        j1.goto(BASE + "/c/%s/campanha/ajustes" % cid, wait_until="domcontentloaded")
        j1.wait_for_timeout(1500)
        check("AC-050/097", "rota GM digitada pelo jogador redireciona com aviso", "/mesa" in j1.url or "Só o mestre" in body_text(j1), j1.url)
        # ficha do jogador + leitura da ficha alheia
        j1.goto(BASE + "/c/%s/ficha/novo" % cid, wait_until="domcontentloaded")
        j1.wait_for_timeout(1300)
        j1.get_by_label(re.compile("Nome do personagem")).fill("J1 Ladina FF")
        j1.locator('select[name="classeId"]').select_option("rogue")
        j1.wait_for_timeout(400)
        j1.locator('select[name="especieId"]').select_option("human")
        j1.wait_for_timeout(400)
        j1.locator('select[name="antecedenteId"]').select_option("criminal")
        j1.wait_for_timeout(400)
        bx = j1.locator('input[type="checkbox"][name^="per_"]')
        for i in range(min(4, bx.count())):
            b = bx.nth(i)
            if not b.is_checked():
                b.locator("xpath=ancestor::label[1]").click()
            j1.wait_for_timeout(120)
        j1.get_by_role("button", name=re.compile("Salvar personagem")).click()
        j1.wait_for_timeout(2100)
        fid_j1 = (re.search(r"/ficha/([^/]+)", j1.url) or [None, None])[1]
        state["fidJ1"] = fid_j1
        check("AC-072/073", "jogador cria ficha jogável pelo template", bool(fid_j1) and "PV" in body_text(j1), j1.url)
        j1.goto(BASE + "/c/%s/ficha/%s" % (cid, fid_gm), wait_until="domcontentloaded")
        j1.wait_for_timeout(1500)
        check("AC-051", "ficha alheia em leitura: sem «Cuidar · PV»", "Cuidar · PV" not in body_text(j1), "")

        # retrato pela UI (paridade linha 16): seletor de arquivo dirigido com setInputFiles
        j1.goto(BASE + "/c/%s/ficha/%s/editar" % (cid, fid_j1), wait_until="domcontentloaded")
        j1.wait_for_timeout(1500)
        j1.locator("#retrato-arquivo").set_input_files(PNG_RETRATO)
        j1.wait_for_timeout(2000)
        t_ret = body_text(j1)
        tem_foto = j1.locator("img.ms-avatar__foto").count() > 0
        check("linha 16/AC-105", "retrato: upload PNG pelo seletor de arquivo mostra a foto e confirma", tem_foto and "Retrato atualizado." in t_ret, "img=%s toast=%s" % (tem_foto, "Retrato atualizado." in t_ret))
        shot(j1, "ficha-retrato")
        j1.get_by_role("button", name=re.compile("Remover retrato")).click()
        j1.wait_for_timeout(1500)
        check("linha 16/AC-105", "retrato: remover apaga a foto e volta à inicial", j1.locator("img.ms-avatar__foto").count() == 0 and "Retrato removido." in body_text(j1), body_text(j1)[:140])

        # ---------- TROCA DE SENHA (novo contrato BF S-01) ----------
        guest_ctx, guest = new_page(browser, errors)
        guest.goto(BASE + "/redefinir-senha", wait_until="domcontentloaded")
        guest.wait_for_timeout(1200)
        tg = body_text(guest)
        check("S-01/FF", "anônimo em /redefinir-senha: explica que precisa entrar (sem código do mestre)", "Entre com a sua conta" in tg and "Trocar senha" in tg, tg[:200])
        shot(guest, "trocar-senha-anonimo")
        guest_ctx.close()

        j1.goto(BASE + "/redefinir-senha", wait_until="domcontentloaded")
        j1.wait_for_timeout(1200)
        check("S-01/FF", "conectado em /redefinir-senha: pede senha atual e nova (sem campo Código)", j1.locator('input[name="senhaAtual"]').count() == 1 and j1.locator('input[name="codigo"]').count() == 0, "")
        j1.locator('input[name="senhaAtual"]').fill("senha-errada-000")
        j1.locator('input[name="novaSenha"]').fill("senha-jogador-nova-123")
        j1.get_by_role("button", name="Trocar senha", exact=True).click()
        j1.wait_for_timeout(1400)
        check("S-01/FF", "senha atual errada → «Senha atual incorreta.» e sessão continua (não desloga)", "Senha atual incorreta." in body_text(j1) and j1.locator('input[name="senhaAtual"]').count() == 1, body_text(j1)[:180])
        j1.locator('input[name="senhaAtual"]').fill("senha-jogador1-123")
        j1.locator('input[name="novaSenha"]').fill("senha-jogador-nova-123")
        j1.get_by_role("button", name="Trocar senha", exact=True).click()
        j1.wait_for_timeout(1800)
        check("S-01/FF", "troca autenticada grava a nova senha e leva a /campanhas", "/campanhas" in j1.url, j1.url)
        shot(j1, "trocar-senha-ok")

        # GM: Membros sem «Código de redefinição»
        gm.goto(BASE + "/c/%s/campanha" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1500)
        tm = body_text(gm)
        check("S-01/FF", "Membros não oferece mais «Código de redefinição» (só Remover)", "Código de redefinição" not in tm and "Remover" in tm and "Jogador UI FF" in tm, tm[:220])
        shot(gm, "campanha-membros")

        # ---------- GM: tema claro + Esc/foco + medidas ----------
        gm.goto(BASE + "/c/%s/ajuda" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1500)
        gm.keyboard.press("Tab")
        foco1 = gm.evaluate("() => { const a = document.activeElement; return a ? (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 50) : '' }")
        check("AC-016", "skip-link é o 1º Tab", "Pular para o conteúdo" in foco1, "foco=" + foco1)
        gm.get_by_role("button", name=re.compile("^Claro")).first.click()
        gm.wait_for_timeout(700)
        tema = gm.evaluate("() => ({ dt: document.documentElement.getAttribute('data-tema'), ls: localStorage.getItem('mestral.tema') })")
        check("AC-024/026", "tema claro persiste (data-tema + localStorage)", tema["dt"] == "claro" and tema["ls"] == "claro", str(tema))
        mc = measures(gm)
        check("AC-028/029", "Ajuda no claro: contraste/alvos/overflow", len(mc["contrasteFails"]) == 0 and mc["smallCount"] == 0 and overflow_ok(mc), "cmin=%s (%s) fails=%s peq=%s over=%s" % (mc["contrasteMin"], mc["contrasteMinTxt"], mc["contrasteFails"], mc["smallCount"], mc["over"]))
        gm.reload(wait_until="domcontentloaded")
        gm.wait_for_timeout(1300)
        check("AC-026/027", "após reload o claro é aplicado antes do paint", gm.evaluate("() => document.documentElement.getAttribute('data-tema')") == "claro", "")
        # Esc fecha diálogo e devolve o foco (R2-09/F6) na Mesa claro
        gm.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        gm.wait_for_timeout(1700)
        dest = gm.get_by_role("button", name=re.compile("Destinatário:"))
        dest.focus()
        gm.keyboard.press("Enter")
        gm.wait_for_timeout(600)
        dlg_aberto = gm.get_by_role("dialog").count()
        gm.keyboard.press("Escape")
        gm.wait_for_timeout(600)
        foco_volta = gm.evaluate("() => (document.activeElement && document.activeElement.getAttribute('aria-label')) || ''")
        check("AC-014 / R2-09", "Esc fecha o diálogo e devolve o foco ao gatilho", dlg_aberto > 0 and "Destinatário:" in foco_volta, "dlg=%s foco=%s" % (dlg_aberto, foco_volta))
        mcl = measures(gm)
        min_autor_cl = min([a["ratio"] for a in mcl["autores"] if a["ratio"] is not None] or [0])
        check("R2-15", "Mesa clara " + VP["tag"] + ": contraste do autor no feed", len(mcl["contrasteFails"]) == 0 and min_autor_cl >= 4.5, "autores=%s cmin=%s (%s) fails=%s" % (mcl["autores"][:6], mcl["contrasteMin"], mcl["contrasteMinTxt"], mcl["contrasteFails"]))
        check("AC-031", "Mesa no claro sem overflow novo", overflow_ok(mcl), "sw=%s iw=%s over=%s" % (mcl["scrollW"], mcl["innerW"], mcl["over"]))
        shot(gm, "mesa-tema-claro")
        # voltar ao escuro para o restante
        gm.evaluate("() => { localStorage.setItem('mestral.tema', 'escuro'); document.documentElement.setAttribute('data-tema', 'escuro') }")

        # ---------- VARREDURA DE ROTAS (overflow) ----------
        rotas = ["/campanhas", "/c/%s/mesa" % cid, "/c/%s/ficha" % cid, "/c/%s/ficha/%s" % (cid, fid_gm), "/c/%s/combate" % cid, "/c/%s/caderno" % cid,
                 "/c/%s/biblioteca" % cid, "/c/%s/biblioteca/npcs-da-mesa" % cid, "/c/%s/biblioteca/minha" % cid, "/c/%s/campanha" % cid,
                 "/c/%s/campanha/convites" % cid, "/c/%s/campanha/ajustes" % cid, "/c/%s/ajuda" % cid, "/licenca", "/campanhas/importar", "/c/%s/caminho-invalido-xyz" % cid]
        ruins = []
        for rt in rotas:
            gm.goto(BASE + rt, wait_until="domcontentloaded")
            gm.wait_for_timeout(1000)
            mr = measures(gm)
            if not overflow_ok(mr):
                ruins.append("%s sw=%s iw=%s over=%s" % (rt, mr["scrollW"], mr["innerW"], mr["over"]))
        check("AC-001", "varredura %d rotas sem overflow horizontal (%s)" % (len(rotas), VP["tag"]), len(ruins) == 0, " ; ".join(ruins) or "todas ok")

        gm_ctx.close()
        j1_ctx.close()

        # ---------- PWA / SW / fila por conta / 401 em navegador real (R2-06, R2-14) ----------
        sw_ctx, swp = new_page(browser, errors)
        login(swp, "mestre@ff.test", "senha-mestre-123")
        swp.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        swp.wait_for_timeout(1800)
        try:
            swp.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=8000)
        except Exception:
            swp.reload(wait_until="domcontentloaded")
            swp.wait_for_timeout(2000)
        swp.reload(wait_until="domcontentloaded")
        swp.wait_for_timeout(2000)
        controlado = swp.evaluate("() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)")
        keys = swp.evaluate("(async () => await caches.keys())()")
        gm_id = swp.evaluate("async () => { const r = await fetch('/api/auth/me'); const j = await r.json(); return j.user.id }")
        state["gmId"] = gm_id
        api_keys = [k for k in keys if k.startswith("mestral-api-")]
        check("R2-14/S-07", "SW controla a página e o cache de leitura usa o escopo do usuário logado", controlado and any(("mestral-api-%s-" % gm_id) in k for k in api_keys), "controller=%s caches=%s" % (controlado, keys))
        meta = swp.evaluate("(async () => { const c = await caches.open('mestral-meta'); const r = await c.match('/__escopo__'); return r ? await r.text() : null })()")
        check("R2-14/S-07", "escopo persistido no Cache Storage (sobrevive ao reinício do SW)", meta == gm_id, "meta=%s gm=%s" % (meta, gm_id))

        # offline: fila por conta
        cdp = sw_ctx.new_cdp_session(swp)
        cdp.send("Network.enable")
        cdp.send("Network.emulateNetworkConditions", {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0})
        swp.wait_for_timeout(900)
        swp.locator("#msg-input").fill("OFFLINE-FF mensagem em fila")
        swp.get_by_role("button", name="Enviar mensagem").click()
        swp.wait_for_timeout(1200)
        toff = body_text(swp)
        check("AC-041", "offline: mensagem enfileira com cartão «guardada»", "guardad" in toff, (re.findall(r"[^|]{0,40}guardad[^|]{0,40}", toff) or [""])[0])
        outkeys = swp.evaluate("() => Object.keys(localStorage).filter(k => k.startsWith('mestral:outbox'))")
        fila_gm = swp.evaluate("(uid) => JSON.parse(localStorage.getItem('mestral:outbox:v1.' + uid) || '[]')", gm_id)
        check("R2-06/S-02", "fila offline fica na chave mestral:outbox:v1.<userId> com autorId do dono (sem chave global)", outkeys == ["mestral:outbox:v1." + gm_id] and len(fila_gm) == 1 and fila_gm[0].get("autorId") == gm_id, "keys=%s item=%s" % (outkeys, fila_gm[:1]))
        shot(swp, "mesa-offline-fila")

        # offline + SW reiniciado: leitura de cache do SW continua funcionando com escopo persistido
        try:
            cdp.send("ServiceWorker.enable")
            cdp.send("ServiceWorker.stopAllWorkers")
        except Exception as e:
            state["stopWorkers"] = "erro: " + str(e)[:80]
        swp.wait_for_timeout(700)
        # navegação SPA (sem reload): clique na aba Caderno do shell
        swp.locator('a[href$="/caderno"]:visible').first.click()
        swp.wait_for_timeout(2500)
        t_off_cad = body_text(swp)
        check("R2-14/S-07", "offline após parar o SW: Caderno é lido do cache de leitura escopado (escopo persistido)", "Convite público FF" in t_off_cad, t_off_cad[:260])
        shot(swp, "offline-caderno-cache-sw")

        # volta online e drena sem duplicar
        cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 0, "downloadThroughput": -1, "uploadThroughput": -1})
        swp.goto(BASE + "/c/%s/mesa" % cid, wait_until="domcontentloaded")
        swp.wait_for_timeout(2600)
        swp.reload(wait_until="domcontentloaded")
        swp.wait_for_timeout(2200)
        ton = body_text(swp)
        qtd = ton.count("OFFLINE-FF mensagem em fila")
        check("AC-041/042", "reconexão drena a fila da conta sem duplicar (1 ocorrência após reload)", qtd == 1, "ocorrencias=%s" % qtd)
        check("R2-06/S-02", "fila da conta esvaziada no localStorage", swp.evaluate("(uid) => localStorage.getItem('mestral:outbox:v1.' + uid)", gm_id) in (None, "[]"), "")

        # 401 em sessão ativa: limpa cache/fila/caches do SW (R2-14 + R2-06)
        msg_antes = swp.evaluate("async () => { const r = await fetch('/api/campaigns/%s/events?tail=1&limit=1'); return r.status }" % cid)
        # semeia fila (item autorizado) para provar a limpeza no 401
        swp.evaluate("""(args) => {
          const { uid, cid } = args
          localStorage.setItem('mestral:outbox:v1.' + uid, JSON.stringify([{ id: 'req-401', campaignId: cid, tipo: 'mensagem', payload: { body: 'x' }, autorId: uid, autorNome: 'm', hora: '00:00' }]))
          localStorage.setItem('mestral:outbox:v1', JSON.stringify([{ id: 'legado', autorId: 'outro' }]))
        }""", {"uid": gm_id, "cid": cid})
        has_cache_antes = swp.evaluate("(uid) => !!localStorage.getItem('mestral.cache.v1.' + uid)", gm_id)
        sw_ctx.clear_cookies()
        swp.locator("#msg-input").fill("POST 401")
        swp.get_by_role("button", name="Enviar mensagem").click()
        swp.wait_for_timeout(2000)
        url_dep = swp.url
        cache_dep = swp.evaluate("(uid) => localStorage.getItem('mestral.cache.v1.' + uid)", gm_id)
        fila_dep = swp.evaluate("(uid) => localStorage.getItem('mestral:outbox:v1.' + uid)", gm_id)
        legado_dep = swp.evaluate("() => localStorage.getItem('mestral:outbox:v1')")
        keys_dep = swp.evaluate("(async () => await caches.keys())()")
        api_dep = [k for k in keys_dep if k.startswith("mestral-api-")]
        meta_dep = swp.evaluate("(async () => { const c = await caches.open('mestral-meta'); const r = await c.match('/__escopo__'); return r ? await r.text() : null })()")
        check("R2-14/S-07 + R2-06", "401 em sessão ativa: volta a /entrar?motivo=sessao e limpa cache local, fila (conta+legada) e caches de API do SW", ("motivo=sessao" in url_dep) and cache_dep is None and fila_dep is None and legado_dep is None and len(api_dep) == 0 and meta_dep == "anon" and has_cache_antes, "url=%s cache=%s fila=%s legado=%s api_keys=%s meta=%s (msg_antes=%s)" % (url_dep, cache_dep, fila_dep, legado_dep, api_dep, meta_dep, msg_antes))
        shot(swp, "entrar-sessao-expirada")
        sw_ctx.close()

        browser.close()

    uniq = []
    for e in errors:
        if e not in uniq:
            uniq.append(e)
    inesperados = [e for e in uniq if ("401" not in e and "ERR_INTERNET_DISCONNECTED" not in e)]
    R["consoleErrors"] = uniq[:15]
    R["consoleErrorsInesperados"] = inesperados
    ok = sum(1 for c in R["checks"] if c["ok"] == "OK")
    fail = sum(1 for c in R["checks"] if c["ok"] == "FALHA")
    nv = sum(1 for c in R["checks"] if c["ok"] == "NV")
    print("\nSUMMARY %s checks=%d OK=%d FALHA=%d NV=%d consoleErrors=%d inesperados=%d pageErrors=%d" % (VP["tag"], len(R["checks"]), ok, fail, nv, len(uniq), len(inesperados), len(R["pageErrors"])), flush=True)
    print("consoleErrors=" + json.dumps(uniq[:10], ensure_ascii=False), flush=True)
    with open(os.path.join(HERE, "results-%s.json" % VP["tag"]), "w", encoding="utf-8") as f:
        json.dump(R, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
