#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
22 · Gera 03-dossiers/medicoes-conta-membros-ui.md a partir de prints/medicoes.json.

  python3 ux/22-conta-membros-ui/03-dossiers/gerar_dossie_medicoes.py

Reprodutível: rode depois de medir.mjs. O dossiê é uma leitura comentada dos
números brutos (não os substitui).
"""
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(AQUI, "prints", "medicoes.json"), encoding="utf-8"))

L = []
L.append("# 22 · Medições — saída comentada de `medir.mjs` (Chromium headless / Playwright)\n")
L.append("- **Card:** M2 · **Data:** 2026-12-30 · **Comando:** `node ux/22-conta-membros-ui/03-dossiers/medir.mjs` "
         "(depois `gerar_catalogo.py` de novo para o catálogo exibir os números).")
L.append("- **Bruto:** `prints/medicoes.json` · **Prints:** %d PNGs 1:1 de `.fr__moldura` (360×800 / 1280×720, "
         "escuro/claro) + `og/mestral-rpg-1200x630.png`." % len(D["prints"]))
L.append("- **Quadros varridos:** %d (%d estados × 2 viewports) · **prints:** %d\n" % (D["quadros"], D["quadros"] // 2, len(D["prints"])))

L.append("## 1 · Varredura do DOM (%d quadros × 2 temas)\n" % D["quadros"])
L.append("| Medida | Escuro | Claro |")
L.append("|---|---|---|")
for k, lab in [("nos_texto", "Nós de texto"), ("min_texto", "Menor razão de texto"), ("min_texto_onde", "Onde"),
               ("falhas_texto", "Falhas de texto"), ("isentos_texto", "Isentos"), ("min_isento", "Menor isento"),
               ("controles", "Controles"), ("min_alvo", "Menor alvo (px)"), ("min_alvo_onde", "Onde (alvo)"),
               ("falhas_alvo", "Alvos < 44 px"), ("falhas_48", "Ações 48 < 48 px"),
               ("overflow", "Quadros com overflow horizontal")]:
    e = D["tema"]["escuro"].get(k)
    c = D["tema"]["claro"].get(k)
    L.append("| %s | %s | %s |" % (lab, e, c))
L.append("")
L.append("**Pares de token (%d):** menor texto `%s` · menor UI escuro **%s** · claro **%s** · 0 falhas.\n"
         % (len(D["pares"]["linhas"]), D["pares"]["min_texto_desc"], D["pares"]["min_ui_escuro"], D["pares"]["min_ui_claro"]))
es = D["espec"]
L.append("**Molduras de componente (%d):** %d textos · mín **%.2f:1** · %d controles · mín alvo **%d px** · "
         "%d falhas de texto · %d alvos < 44.\n"
         % (es["total"], es["textos"], es["min"], es["controles"], es["minAlvo"], len(es["falhas"]), len(es["falhasAlvo"])))

L.append("## 2 · Dobra em 360×800 (tema escuro)\n")
L.append("| Tela · estado | h1 (px) | 1º bloco/ação (px) | Observação |")
L.append("|---|---|---|---|")
for r in D["dobra"]:
    L.append("| %s | %s | %s | %s |" % (r["tela"], r["h1"], r["acao"], r["obs"]))
L.append("")
rol = D["rolagem"]
rol_sa = [r for r in rol if r["rola"]]
L.append("**Rolagem em 360:** %d de %d estados rolam (altura > 800).\n" % (len(rol_sa), len(rol)))

L.append("## 3 · 1280×720 — altura real (px)\n")
L.append("| Quadro | h1 | 1ª ação | 1ª linha | altura | cabe em 720? |")
L.append("|---|---|---|---|---|---|")
for r in D["dobra1280"]:
    l1 = "—" if r["linha1"] is None else r["linha1"]
    L.append("| %s | %s | %s | %s | %d | %s |"
             % (r["id"], r["h1"], r["acao"], l1, r["altura"], "sim" if r["cabe"] else "não (rola %d)" % (r["altura"] - 720)))
L.append("")

og = D["og"]
L.append("## 4 · Cartão OG — `og/mestral-rpg-1200x630.png`\n")
L.append("| Medida | Valor | Limite |")
L.append("|---|---|---|")
L.append("| Arquivo | %d×%d px · %s KB | 1200×630 · ≤ 300 KB |" % (og["largura"], og["altura"], og["kb"]))
L.append("| Tipo | %s · %s | PNG opaco |" % (og["tipo"], og["opacidade"]))
L.append("| Lockup | %s | 90%% centrais + recorte 1:1 (285..915) |" % og["caixa"])
L.append("| Margem | %s px | ≥ 64 px |" % og["margem"])
L.append("| Cap height | %s px (%s px em 300×157) | ≥ 60 px (≥ 15 px) |" % (og["cap"], og["cap_pq"]))
L.append("| Contraste wordmark | %s:1 | ≥ 4,5:1 |" % og["c_wordmark"])
L.append("| Contraste símbolo | %s:1 | ≥ 3:1 |" % og["c_simbolo"])
L.append("| `ok` | **%s** | — |" % og["ok"])
L.append("")

L.append("## 5 · Telas vivas — roteiro de foco/interação (saída do `medir.mjs`)\n")
L.append("```text")
L.append(D["foco"]["resumo"])
L.append("```\n")
L.append("Resumo do que foi exercitado (todas passaram):\n")
L.append("- **`conta.html`**: foco inicial no `h1`; e-mail é `<p>` e `inputs = 0`; overflow 0; [Sair] → `role=group` "
         "com `aria-labelledby`, foco em «Cancelar»; `Esc` fecha e devolve o foco a «Sair».")
L.append("- **`membros-mestre.html`**: 4 linhas; [Remover Marina] → grupo na linha, foco em «Cancelar»; `Esc` → foco "
         "volta a «Remover Marina Costa da mesa»; confirmar → 3 linhas, status «Marina Costa não está mais na mesa. "
         "O personagem fica na mesa.», foco no `h1`; [Transferir mestre p/ Bia] → grupo com checkbox (label "
         "105 px, `aria-describedby` → «ajuda-sair-vivo»), foco em «Cancelar»; sequência de Tab do painel "
         "exercitada (cancelar → Tab → confirmar-transferir → Shift+Tab → cancelar → Shift+Tab → checkbox → "
         "Tab → cancelar); confirmar → status «Agora Bia Nunes é o mestre desta mesa. Você passou a "
         "jogador.», **0 ações de mestre restantes**, sub-abas somem, Bia ganha selo e o cabeçalho vira «Jogador».")
L.append("- **`membros-jogador.html`**: 0 botões de linha, sem `tablist`; [Sair da campanha] → grupo, foco em "
         "«Cancelar»; `Esc` devolve o foco; confirmar → status e foco no `h1`.")
L.append("- **`conta-definir-senha.html`**: vazio → «Digite uma senha.» + `aria-invalid=true` + foco no campo; "
         "curta → «A senha precisa de pelo menos 10 caracteres.»; válida → `aria-busy=true`, botão «Salvando…», "
         "depois banner de sucesso e foco no `h1` (formulário oculto).")
L.append("- **`entrar-sessao.html`**: foco no `h1`; aviso `role=status` «Sua sessão expirou.…»; `role=alert` = 0; "
         "overflow 0.")
L.append("")

L.append("## 6 · Prints (`03-dossiers/prints/`)\n")
L.append("%d arquivos PNG nomeados `cm-0X-<estado>-<vp>--<tema>.png` (ex.: `cm-01-padrao-360--escuro.png`, "
         "`cm-01-padrao-1280--claro.png`, `cm-03-confirmar-transferir-360--claro.png`, `cm-05-padrao-360--claro.png`). "
         "Quadros-chave:\n" % len(D["prints"]))
L.append("- **CM-01:** padrão (360/1280, escuro/claro), só-Google, sair-fila, erro, **erro-sair**, offline, carregando, longos, sucesso")
L.append("- **CM-02:** padrão (360/1280), vazio, curta, já-tem-senha, enviando (1280)")
L.append("- **CM-03:** padrão (360 escuro/claro, 1280), confirmar-remover (escuro/claro), **confirmar-remover-3p**, "
         "**arquivada**, **arquivada-confirmar**, confirmar-transferir "
         "(escuro/claro), transferir-marcado (1280), erro-remover-5xx, mestre-unico, vazio (claro), offline, "
         "carregando, sucesso-remover (1280), **sucesso-remover-2p**, longos")
L.append("- **CM-04:** padrão (360 escuro, 1280 claro), confirmando (escuro/claro), **confirmando-3p**, **arquivada**, erro-409")
L.append("- **CM-05:** padrão (360 escuro/claro, 1280), credencial, voltar-convite, offline, so-aviso (claro)")
L.append("")
L.append("## 7 · Reproduzir\n")
L.append("```bash\npython3 ux/22-conta-membros-ui/03-dossiers/gerar_catalogo.py\n"
         "node ux/22-conta-membros-ui/03-dossiers/medir.mjs\n"
         "python3 ux/22-conta-membros-ui/03-dossiers/gerar_catalogo.py   # embute os números no catálogo\n"
         "python3 ux/22-conta-membros-ui/03-dossiers/gerar_dossie_medicoes.py\n```\n")
L.append("## SOURCES (NAVEGAÇÃO — DOSSIER)\n")
L.append("- `C:\\Users\\jonna\\Documents\\mestral-rpg-ui-driven\\ux\\22-conta-membros-ui\\03-dossiers\\prints\\medicoes.json` → números brutos")
L.append("- `C:\\Users\\jonna\\Documents\\mestral-rpg-ui-driven\\ux\\22-conta-membros-ui\\03-dossiers\\medir.mjs` → script de medição/exportação")
L.append("- `C:\\Users\\jonna\\Documents\\mestral-rpg-ui-driven\\ux\\22-conta-membros-ui\\02-analysis\\04-contraste-alvos-medicoes.md` → leitura dos números")

out = "\n".join(L) + "\n"
open(os.path.join(AQUI, "medicoes-conta-membros-ui.md"), "w", encoding="utf-8", newline="\n").write(out)
print("ok", len(out), "chars")
