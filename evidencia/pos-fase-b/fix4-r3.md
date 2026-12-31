# FIX4 · Ajustes da revisão R3 no H2 — UI da landing (`ux\20-landing-ui\`)

- **Card:** FIX4 (`t_1b7c1f91`) · **Data:** 2026-12-30 · **Base:** `ux\23-revisoes\R3-H2-landing-ui.md` (commit `5bc4d6b`, achados `REV4-01…09`; H2 em `2fcab1a`).
- **Destino:** só `ux\20-landing-ui\` + este arquivo. `app\`, `ux\04…08` (H3/X), `ux\19`, `ux\05`, `ux\14`, `decisoes\`, `docs\` e `web\` do original **não** foram tocados (original nem lido). Sem `kanban_create`.
- **Regra:** o que a R3 aprovou (DOM `@container`, hero, CTAs 48/48, 4 blocos, dobra, AA, Tab, reduced-motion) **não** foi reaberto. Só os 9 achados e suas consequências diretas (altura/posições remedidas).
- **Método:** edições no gerador (`gerar_catalogo.py`), CSS (`extensoes-landing.css`), medidor (`medir.mjs`) e docs L1/L2/L3; ciclo **gerar → medir → gerar** com Chromium/Playwright (`app\e2e`), 360×800 e 1280×720, 2 temas; inspeção dos prints 1:1.

## 1 · Mapa REV4 → corrigido → como verificar

| # (sev.) | Achado R3 | O que foi feito | Como verificar (arquivo → evidência) |
|---|---|---|---|
| **REV4-01** (B) | Frase do hero com «ao vivo» (regressão do FIX2/REV3-05; LA-02) | `FRASE` no gerador passou ao literal do FIX2: «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.» — sem «ao vivo» (`&nbsp;` em «no celular»/«tempo real»); regenerado (catálogo + 4 amostras) | `gerar_catalogo.py` (`FRASE`) · `telas/landing.html` grep «ao vivo no celular» = **0** · `medicoes.json` → `standalone.360/1280` (`h1` 108/102, `cta1` 244/245, `hero_fim` 427/341) · frase 3 linhas em 360 (74 px) |
| **REV4-02** (B) | Blocos 2/3: «role a perícia direto da ficha» (sem «em 1 toque») e «as notas privadas só dele» (posse invertida) | `BLOCOS` → literal do H1 `03` §1.3 pós-FIX2: «…e role a perícia **em 1 toque** direto da ficha.» e «…o que o mestre publicou; **as notas dele ficam só com ele**.»; regenerado | `gerar_catalogo.py` (`BLOCOS`) · `telas/landing.html` contém «em 1 toque direto da ficha» e «as notas dele ficam só com ele» · grep do texto antigo = **0** |
| **REV4-03** (B) | Prova ilustrativa × LA-10 P0 (rotular não cumpre; LA-10 mede DOM) | **Ramo (b) da R3:** seção «A mesa por dentro» **removida inteira** — `prova_html`, `h2`, figuras, CSS de arte/ficha (`--land-prova-alt`, `.ms-land-prova*`, `.ms-land-ficha*`), C53 (reservado) e C9/C11/C13 copiados do DS saíram; handoff e catálogo dizem **«não copiar sem captura»** | grep `ms-land-prova|ms-land-ficha|Exemplo ilustrativo|A mesa por dentro` no `index.html`, `telas/*.html`, `css/*.css` = **0** · `medicoes.json` → `standalone.*.figuras` = **0** (360 e 1280) · `index.html`: `figure`=0, `img`=0 dentro dos `.fr` (probe Chromium) · `06-handoff` §3 / `07` §1 |
| **REV4-04** (B) | `theme-color` não trocava com `data-tema` (LA-16); doc dizia «opcional» | `<head>` das amostras e o clique do botão trocam `meta[name=theme-color]` junto com `data-tema`: `#12100d` (escuro) ⇄ `#ece3d0` (claro), **antes do paint**; `theme-color` também nas amostras de estado (boot/offline/erro); docs: «opcional» → **obrigatório** | `telas/landing.html` script `<head>` + handler do botão · `medicoes.json` → `foco.tema`: antes `#12100d` → depois `#ece3d0`; `foco.tema.claro_query` (`?tema=claro`): `data-tema=claro` + `#ece3d0` · `01-summary` §5 / `07` §3 A11 / `06-handoff` §2 |
| **REV4-05** (B) | Splash C23 × boot LN-02 sem fronteira escrita | 1 frase de contrato em `04-telas-e-estados.md` **§1.1** (splash C23 é irmão do app, 1×/sessão, sai antes do `h1`, **não é o LN-02**, não conta no MED-BOOT; LN-02 é o esqueleto de sessão `aria-busy` que vem depois) + referência em `02-componentes` C58, `07` A13, `06-handoff` §2 e no catálogo (§2/§6); textos que chamavam o boot de «splash» corrigidos (`SLOP`, LD-09) | `02-analysis/04-telas-e-estados.md` §1.1 · grep «splash do C23» no gerador/docs = **0** (agora «o LN-02 **não** é o splash C23») |
| **REV4-06** (A) | Em 1280 o símbolo 40 sumia do `h1` e a prancha 184 virava «hexágono vazio» | Removido o `display:none` do `.ms-land-hero__simbolo` em ≥ 720 → **símbolo 40×40 ao lado do `h1` nos 2 viewports**; prancha virou placa de marca menor: `--land-simbolo-prancha` **184 → 148**, `--land-prancha-min` 216 → 180, `max-width: 240px; justify-self: end` (~4:3, não faixa 2,4:1); trade-off registrado em LD-02/LD-03 como **marca, não prova** | `extensoes-landing.css` (`@container` ≥ 720) · `medicoes.json` → `standalone.360.simbolo_hero` 40×40 visível, `standalone.1280.simbolo_hero` 40×40 visível, `prancha` 240×182 · prints `ln-01-1280-{escuro,claro}.png` |
| **REV4-07** (A) | Ruído no JSON (`…-claro` com `tema:"escuro"`; `por_quadro.escuro` com quadro claro) | `medir.mjs`: a varredura passou a medir **cada quadro no próprio tema** (lê `data-tema` do `.fr` em vez de sobrescrever todos), dedup por `id+tema`, aviso se o sufixo do id divergir; `dobra` montada a partir disso (20 linhas, 1 por id) e `altura` do conteúdo medida no `.ms-land` (não no `scrollHeight` da moldura) | `medicoes.json` → `por_quadro.escuro` só ids `…-escuro` (12), `por_quadro.claro` só `…-claro` (12); `dobra` = 20 (10+10) sem duplicata; `ok: por_tema escuro 12 claro 12 \| dobra 20` no stdout |
| **REV4-08** (P) | `h2` «O que tem na mesa» em 682 (título órfão na dobra) e docs dizendo «≈722» | `padding-top: 40` (§ `--esp-8`) é da **seção** e empurra o `h2` junto; respiro título→grade `--esp-6` (24). Com a prova removida (REV4-03) o `h2` passou a medir **451** (360) e **381** (1280) — **dentro** da dobra, com a grade abrindo em seguida; docs corrigidas | `medicoes.json` → `standalone.360.blocos_h2` 451, `standalone.1280.blocos_h2` 381 · `01-direcao` §4–5 (A8) · `02-componentes` C54 · `index.html` §5 |
| **REV4-09** (P) | Handoff U6 sem os tetos com-faixa de LA-02 | `06-handoff` §4 e o roteiro U6 do catálogo agora trazem: **com faixa offline 360: CTA1 308; com faixa de erro: 364 (teto LA-02 com faixa < 520)** — medidos também em `medicoes.json` → `com_faixa` | `medicoes.json` → `com_faixa.offline.cta1` 308, `com_faixa.erro.cta1` 364 · `06-handoff` §4 linha LA-01/02/03 · `index.html` §6 |

**Corrigidos: 9/9** (nenhum justificado, nenhum pendente de decisão do dono). Sem abertura de `kanban_create`.

## 2 · Números remedidos (pletos, `03-dossiers\prints\medicoes.json`)

| Medida | Antes (H2) | Depois (FIX4) |
|---|---|---|
| Quadros medidos | 24 em 2 temas = 48 medições (com ruído de id×tema) | 24 quadros, **12 escuro + 12 claro**, cada um no seu tema; `dobra` 20 linhas (10+10) |
| Nós de texto / controles por tema | 1240 / 184 (×2 temas) | **290 / 92** (×2 = 184 controles) |
| Menor nó de texto (escuro) | 6,02 (`20:41` da arte ilustrativa) | **9,6** (`ms-land-hero__frase`) — a arte saiu |
| Menor nó de texto (claro) | 5,11 (kicker) | 5,11 (kicker) |
| Falhas AA / alvos < 44 / CTAs < 48 / overflow | 0 / 0 / 0 / 0 | **0 / 0 / 0 / 0** |
| `h1` / CTA1 / herói fim 360 | 108 / 244 / 427 | 108 / 244 / 427 (idêntico) |
| `h1` / CTA1 / herói fim 1280 | 102 / 245 / 341 | 102 / 245 / 341 (idêntico) |
| Altura da página 360 / 1280 | 2395 / 1388 | **1661 / 1058** (sem a prova) |
| `h2` «O que tem na mesa» 1280 | 682 (órfão na dobra) | **381** (dentro da dobra) |
| `figure`/`img` na landing | 2 figuras ilustrativas | **0** |
| Símbolo do hero em 1280 | ausente (`display:none`) | **40×40 visível** |
| Prancha em 1280 | 184 px (placa 435×182) | **148 px** (placa 240×182) |
| `theme-color` em `?tema=claro` / após clique | `#12100d` (fixo) | **`#ece3d0`** nos dois |
| Com faixa 360 (offline / erro) | 308 / 364 (não registrado em JSON) | **308 / 364** em `com_faixa` |
| Tab / `activeElement` / armadilha / reduced-motion | 10 passos, BODY, 0, none | idêntico |

## 3 · Verificação em navegador (probe Chromium sobre `index.html` e `telas\*.html`)

- Catálogo `index.html`: **24** `.fr`; **0** `figure`/`img` dentro dos `.fr`; **0** `h2` «A mesa por dentro»; **0** overflow horizontal (1440×1000); **0** erro JS; seletor de tema → 24 quadros claros (0 overflow); seletor de viewport 360 → 12 visíveis; §3 = 8 tokens; §2 = 7 componentes (C51, C52, C54…C58).
- Amostras `landing.html`, `landing-boot.html`, `landing-offline.html`, `landing-erro.html` em 360, 360 + `?tema=claro` e 1280: **0 overflow**, **0 erro JS**, 1 `h1` (landing) / 0 (boot), `theme-color` `#12100d` (escuro) e `#ece3d0` (claro), 0 `figure`/`img`.
- Prints 1:1 regerados (21 PNG em `03-dossiers\prints\`); inspeção visual de `ln-01-360-escuro-full.png`, `ln-01-1280-escuro.png` e `ln-01-1280-claro.png`: símbolo 40 ao lado do `h1`, prancha 240×182 equilibrada, `h2` dentro da dobra, 4 blocos, fecho, rodapé, sem sobreposição/corte fora da dobra.

## 4 · Propagação para H3 / X / U5 / U6 (o que NÃO pode ser copiado do H2 antigo)

Nenhum arquivo em `ux\04…08` foi tocado por este card (é H3/X). Conferido por grep em `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo`, `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md`, `ux\02-jornadas.md`: **0 ocorrências** do texto antigo («ao vivo no celular», «notas privadas só dele», «role a perícia direto») — o H3 ainda não copiou nada do H2. O que **o H3/X precisa usar** (e o que o U5/U6 precisa testar):

1. **Hero (frase):** «A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.» (sem «ao vivo»).
2. **Bloco 2:** «…e role a perícia em 1 toque direto da ficha.» · **Bloco 3:** «…NPCs da mesa com o que o mestre publicou; as notas dele ficam só com ele.»
3. **Prova:** **não existe** sem captura real — nenhum `figure`/`img`/placeholder e nenhum `h2` «A mesa por dentro»; arte ilustrativa/C9/C11/C13 **não** copiar; C53 reservado. Só com captura da Mesa/Ficha (360×800): `<figure><img width height alt loading="lazy"><figcaption>` + legendas do H1 `03` §1.2, e então `og:image`.
4. **`theme-color`:** obrigatório trocar com `data-tema` antes do paint (`#12100d` ⇄ `#ece3d0`) — amostra e app (o `tema.js` real do app ainda não troca; delta do U5).
5. **Splash × boot:** splash C23 é irmão do app, sai antes do `h1`, **não** é o LN-02 e **não** conta no MED-BOOT; LN-02 é o esqueleto de sessão `aria-busy` que vem depois.
6. **1280:** símbolo 40 ao lado do `h1`; prancha 148 px (`--land-simbolo-prancha`), 240 de largura máxima — placa de marca, não prova.
7. **Tokens/componentes:** **8** tokens novos (saiu `--land-prova-alt`; prancha 148/180) e **7** componentes (C51–C52, C54–C58; C53 reservado) — atualizar o registro se o `ux\05` for tocar nisso.
8. **U6 (âncoras):** `h1` 108/102 · CTA1 244/245 · `hero_fim` 427/341 · `h2` blocos 451/381 · alturas 1661/1058 · com faixa 360: **308 (offline) / 364 (erro)** (< 520); `figure`/`img` = 0; `theme-color` `#12100d`⇄`#ece3d0`.
9. **Convenção de capitalização:** o kicker do hero mantém «5e» (sem `text-transform`).

## 5 · O que não foi verificado [NV]

Leitor de tela real (NVDA/VoiceOver/JAWS) · Safari/iOS e Firefox · LCP/CLS reais · teste de ~5 s com pessoas (LA-09) · contraste em tela física de baixo brilho · redirects HTTP do SPA · entregabilidade de e-mail · capturas reais do app (não existem; a seção de prova não existe) · Pages rebuild (verificado à parte no fechamento).

## SOURCES

- `ux\23-revisoes\R3-H2-landing-ui.md` → achados REV4-01…09 (origem)
- `ux\20-landing-ui\03-dossiers\gerar_catalogo.py` → literais (`FRASE`, `BLOCOS`), `prova_html` removida, `standalone()` com `theme-color` antes do paint
- `ux\20-landing-ui\css\extensoes-landing.css` → 8 tokens, C53 retirado, símbolo 40 em ≥ 720, prancha 148/max 240, `padding-top` nos blocos
- `ux\20-landing-ui\03-dossiers\medir.mjs` → varredura por tema próprio, dedup, `theme_color`, `com_faixa`, `blocos_h2`, `simbolo_hero`, `prancha`, `figuras`
- `ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números pós-FIX4
- `ux\20-landing-ui\03-dossiers\medicoes-landing-ui.md` · `02-analysis\04-telas-e-estados.md` §1.1 · `02-analysis\06-handoff-h3-u6.md` · `02-analysis\07-divergencias-e-decisoes.md` → docs atualizadas
- `ux\19-landing\02-analysis\03-copy-pt-br.md:46,57-58` · `06-criterios-aceite-la.md:18,26` · `deltas-para-U4-U5-U6.md:36,49` → literais e critérios (LA-02, LA-10, LA-16)
