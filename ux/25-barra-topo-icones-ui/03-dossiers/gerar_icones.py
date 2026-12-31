#!/usr/bin/env python3
"""Gera os caminhos SVG do jogo de ícones do topo (IB2) — determinístico.

Uso: python3 ux/25-barra-topo-icones-ui/03-dossiers/gerar_icones.py
Imprime os <symbol> prontos e grava 03-dossiers/sprite-topo.svg.
"""
import math
from pathlib import Path

CX = CY = 12.0


def P(r, deg):
    a = math.radians(deg - 90)  # 0° no topo, sentido horário
    return (CX + r * math.cos(a), CY + r * math.sin(a))


def f(x):
    s = f"{x:.2f}".rstrip("0").rstrip(".")
    return s if s not in ("-0", "") else "0"


def gear_path(n=8, R=10.15, rr=7.6, hole=2.85, wo=9.0, wr=14.5):
    """Coroa de n dentes trapezoidais (arco no topo e no vão) + furo central (evenodd)."""
    partes = []
    passo = 360.0 / n
    for i in range(n):
        a = i * passo
        p1 = P(rr, a - wr)
        p2 = P(R, a - wo)
        p3 = P(R, a + wo)
        p4 = P(rr, a + wr)
        p5 = P(rr, a + passo - wr)
        if i == 0:
            partes.append(f"M{f(p1[0])} {f(p1[1])}")
        partes.append(f"L{f(p2[0])} {f(p2[1])}")
        # arco externo (raio R) até p3
        partes.append(f"A{f(R)} {f(R)} 0 0 1 {f(p3[0])} {f(p3[1])}")
        partes.append(f"L{f(p4[0])} {f(p4[1])}")
        # arco do vão (raio rr) até o início do próximo dente
        partes.append(f"A{f(rr)} {f(rr)} 0 0 1 {f(p5[0])} {f(p5[1])}")
    partes.append("Z")
    # furo central (sentido anti-horário, same subpath)
    h = hole
    partes.append(f"M{f(CX - h)} {f(CY)}")
    partes.append(f"a{f(h)} {f(h)} 0 1 0 {f(2*h)} 0")
    partes.append(f"a{f(h)} {f(h)} 0 1 0 {f(-2*h)} 0")
    partes.append("Z")
    return " ".join(partes)


def gear_outline(n=8, R=9.6, rr=7.05, hole=3.2, wo=8.5, wr=13.5):
    """Variante contorno (traço 1.8 herdado de .ms-icone): coroa + anel do furo."""
    partes = []
    passo = 360.0 / n
    for i in range(n):
        a = i * passo
        p1 = P(rr, a - wr)
        p2 = P(R, a - wo)
        p3 = P(R, a + wo)
        p4 = P(rr, a + wr)
        p5 = P(rr, a + passo - wr)
        if i == 0:
            partes.append(f"M{f(p1[0])} {f(p1[1])}")
        partes.append(f"L{f(p2[0])} {f(p2[1])}")
        partes.append(f"A{f(R)} {f(R)} 0 0 1 {f(p3[0])} {f(p3[1])}")
        partes.append(f"L{f(p4[0])} {f(p4[1])}")
        partes.append(f"A{f(rr)} {f(rr)} 0 0 1 {f(p5[0])} {f(p5[1])}")
    partes.append("Z")
    h = hole
    partes.append(f"M{f(CX - h)} {f(CY)}a{f(h)} {f(h)} 0 1 0 {f(2*h)} 0a{f(h)} {f(h)} 0 1 0 {f(-2*h)} 0Z")
    return " ".join(partes)


def sol_filled(rc=4.1, r1=6.6, r2=9.6, w=1.8):
    """Sol: disco cheio + 8 raios curtos e separados (traço herdado)."""
    raios = []
    for i in range(8):
        a = i * 45
        p1 = P(r1, a)
        p2 = P(r2, a)
        raios.append(f"M{f(p1[0])} {f(p1[1])}L{f(p2[0])} {f(p2[1])}")
    return (
        f'<circle cx="12" cy="12" r="{f(rc)}" fill="currentColor" stroke="none"/>'
        f'<path d="{"".join(raios)}"/>'
    )


def lua_filled():
    """Lua crescente cheia (disco menor deslocado)."""
    # crescente: arco externo r=8.4 de (20.2,14.9) até (9.6,3.7) + arco interno
    return '<path d="M20.4 14.8A8.4 8.4 0 1 1 9.2 3.6 6.9 6.9 0 0 0 20.4 14.8Z" fill="currentColor" stroke="none"/>'


def ajuda():
    """? em círculo: anel 1.6 (mais fino) e gancho ~12% maior; ponto redondo cheio."""
    return (
        '<circle cx="12" cy="12" r="9.4" stroke-width="1.6"/>'
        '<path d="M8.7 9.3a3.35 3.35 0 1 1 4.75 3c-.95.4-1.5 1.1-1.5 2.1v.45"/>'
        '<circle cx="12" cy="17.35" r="1" fill="currentColor" stroke="none"/>'
    )


SOL = (
    '<symbol id="i-sol" viewBox="0 0 24 24">'
    '<circle cx="12" cy="12" r="4" fill="none"/>'
    '<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>'
    '</symbol>'
)
SOL_R = (
    '<symbol id="i-sol" viewBox="0 0 24 24">'
    '<circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/>'
    '<path stroke-width="2" d="M12 2.4v2.5M12 19.1v2.5M2.4 12h2.5M19.1 12h2.5M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2L17 7M7 17l-1.8 1.8"/>'
    '</symbol>'
)
LUA = (
    '<symbol id="i-lua" viewBox="0 0 24 24">'
    '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'
    '</symbol>'
)
LUA_R = (
    '<symbol id="i-lua" viewBox="0 0 24 24">'
    '<path d="M20.4 14.8A8.4 8.4 0 1 1 9.2 3.6 6.9 6.9 0 0 0 20.4 14.8Z" fill="currentColor" stroke="none"/>'
    '</symbol>'
)
AJUDA = '<symbol id="i-ajuda" viewBox="0 0 24 24">' + ajuda() + '</symbol>'
SETA = '<symbol id="i-seta-esquerda" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>'
ENG = f'<symbol id="i-engrenagem" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="{gear_path()}"/></symbol>'
ENG6 = f'<symbol id="i-engrenagem" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="{gear_path(n=6, R=10.3, rr=7.4, wo=10.5, wr=17)}"/></symbol>'
ENGOUT = f'<symbol id="i-engrenagem" viewBox="0 0 24 24"><path d="{gear_outline()}"/></symbol>'

SPRITE = (
    '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;overflow:hidden">\n'
    + "\n".join([ENG, SOL_R, LUA_R, AJUDA, SETA]) + "\n</svg>\n"
)

if __name__ == "__main__":
    aqui = Path(__file__).resolve().parent
    (aqui / "sprite-topo.svg").write_text(SPRITE, encoding="utf-8")
    print(SPRITE)
    print("\n/* candidatos de teste */")
    print(ENG6)
    print(ENGOUT)
    print(SOL_R)
    print(LUA_R)
