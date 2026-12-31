# 04 · Contraste, alvos, overflow e OG — o que foi medido (e o que não foi)

- **Card:** M2 · **Data:** 2026-12-30 · **Método:** `03-dossiers\medir.mjs` (Chromium headless via Playwright, viewport 1440×1000 para o catálogo) · **Bruto:** `03-dossiers\prints\medicoes.json` · **Saída comentada:** `03-dossiers\medicoes-conta-membros-ui.md`.
- **Fórmula:** WCAG 2.x (luminância relativa sRGB); texto ≥ 4,5:1; UI/estado (borda de campo, anel de foco, selo, checkbox, painel) ≥ 3:1. Isentos: texto desabilitado (WCAG 1.4.3), divisores decorativos, esqueleto.

## 1 · Varredura do DOM — 128 quadros × 2 temas

| Medida | Escuro | Claro | Limite |
|---|---|---|---|
| Nós de texto medidos (visíveis; fora de desabilitado/esqueleto/sr-only) | **3 004** | **3 004** | — |
| Menor razão de texto | **5,93:1** — «Excluir minha conta» (texto `--cor-texto-sobre-destrutivo` sobre `--cor-destrutivo`) | **4,65:1** — [Sair da campanha] (contorno `--cor-destrutivo-borda` sobre `--cor-fundo`) | ≥ 4,5:1 · **0 falhas** |
| Nós isentos medidos | 28 · mín 4,07:1 (desabilitado) | 28 · mín 2,70:1 (desabilitado) | isento |
| Controles medidos (`a`, `button`, `input`, `select`, `label.ms-conf-check`) | **997** | **997** | — |
| Menor lado de alvo | **44 px** (`a.ms-auth-topo__marca` «Mestral» 98×44) | **44 px** | ≥ 44 px · **0 abaixo** |
| Ações `.ms-btn--48` com altura < 48 | **0** | **0** | 0 |
| Quadros com rolagem horizontal (`scrollWidth > clientWidth`) | **0** | **0** | 0 |

> O checkbox de C62 é medido pelo `<label class="ms-conf-check">` inteiro (alvo real = 105 px de altura em 360 com a ajuda); o `input` 1×1 é isento por construção (mecânica C3 do DS).

## 2 · Pares de token (36 pares, os dois temas)

Menor par de texto: **`--cor-destrutivo-borda` / `--cor-fundo` — 4,65:1 no claro**. Menor par de UI: **3,57:1 no escuro** (`--cor-linha-forte` / `--cor-superficie-1` — borda de painel) e **3,84:1 no claro** (mesmo par). **0 falhas** nos 36 pares.

Destaques dos pares novos/tocados por M2 (todos ≥ limite):

| Par | Tokens | Escuro | Claro | Limite |
|---|---|---|---|---|
| Texto sobre botão destrutivo (cheio) | `--cor-texto-sobre-destrutivo` / `--cor-destrutivo` | 5,93 | 5,93 | 4,5 |
| Texto sobre destrutivo em hover | `/ --cor-destrutivo-hover` | 4,92 | 4,92 | 4,5 |
| [Remover] contorno: texto/borda / S1 | `--cor-destrutivo-borda` / `--cor-superficie-1` | 6,68 | 5,45 | 4,5 |
| [Remover] contorno / fundo | `--cor-destrutivo-borda` / `--cor-fundo` | 7,25 | **4,65** | 4,5 |
| [Remover] contorno em hover / erro-fundo | `/ --cor-erro-fundo` | 6,50 | 4,88 | 4,5 |
| Selo Mestre: texto/borda / primária-suave | `--cor-primaria` / `--cor-primaria-suave` | 6,97 | 5,33 | 4,5 / 3 |
| Selo Jogador: texto / cartão | `--cor-texto-2` / `--cor-superficie-1` | 8,85 | 9,77 | 4,5 |
| Confirmação destrutiva: texto / erro-fundo | `--cor-texto` / `--cor-erro-fundo` | 14,03 | 14,45 | 4,5 |
| Confirmação de transferir: texto / S2 | `--cor-texto` / `--cor-superficie-2` | 13,01 | 17,14 | 4,5 |
| Checkbox: marca (marcada) / S1 | `--cor-primaria` / `--cor-superficie-1` | 9,32 | 5,99 | 3 |
| Checkbox: borda da marca (vazia) / S1 | `--cor-borda-campo` / `--cor-superficie-1` | 4,24 | 5,13 | 3 |
| Aviso de sessão: título / info-fundo | `--cor-info` / `--cor-info-fundo` | 10,21 | 6,25 | 4,5 |
| Aviso de sessão: corpo / info-fundo | `--cor-texto` / `--cor-info-fundo` | 13,31 | 14,91 | 4,5 |
| Banner de sucesso: corpo / sucesso-fundo | `--cor-texto` / `--cor-sucesso-fundo` | 12,73 | 15,16 | 4,5 |
| Kicker / cartão | `--cor-primaria` / `--cor-superficie-1` | 9,32 | 5,99 | 4,5 |
| Anel de foco / fundo | `--cor-foco` / `--cor-fundo` | 11,99 | 5,22 | 3 |

Tabela completa (36 linhas) em `medicoes.json` → `pares.linhas` e no catálogo §5.

## 3 · Molduras de componente (§2 do catálogo, 21 `.cat-est` — C59–C64 nos 2 temas)

| Medida | Valor | Limite |
|---|---|---|
| Molduras varridas | 21 | — |
| Textos medidos | 118 | — |
| Menor razão de texto | **4,65:1** | ≥ 4,5 |
| Falhas de texto | **0** | 0 |
| Controles | 28 | — |
| Menor lado de alvo | **44 px** | ≥ 44 |
| Alvos < 44 px | **0** | 0 |

(C65 tem tabela própria — §4 abaixo.)

## 4 · Cartão OG — arquivo e DOM `[V]`

| Medida | Valor | Limite (M1 §8) |
|---|---|---|
| Arquivo | `og\mestral-rpg-1200x630.png` · **1200×630 px** · **179,1 KB** | 1200×630 · ≤ 300 KB |
| Tipo / opacidade | PNG **RGB (color type 2)** — sem canal alfa, opaco | PNG opaco |
| Lockup (símbolo + wordmark) | **288..912 × 163..467 px** (624×304) | dentro dos 90 % (60..1140 × 63..567) e do recorte 1:1 central (285..915) — **sim / sim** |
| Margem até a borda | **163 px** | ≥ 64 px |
| Wordmark — cap height (caixa alta, `measureText('H').actualBoundingBoxAscent`) | **67 px** (**16,8 px** na prévia 300×157) | ≥ 60 px (≥ 15 px em 300×157) |
| Contraste wordmark / fundo | **15,75:1** | ≥ 4,5:1 |
| Contraste símbolo / fundo | **10,10:1** | ≥ 3:1 |
| Versão de contrato | `ok: true` | — |

Composição: `--og-fundo` #12100d, halo radial `--og-halo`, moldura `--og-linha` a 40 px, símbolo `#i-dado` 186 px (`stroke-width 1,5` no viewBox 24), wordmark 96 px serifa 700, gap 22. Sem captura, UI, tagline, CTA, URL, QR, preço, selo, marca d'água, UTM.

## 5 · Dobra e altura

- **360×800 (escuro):** tabela em `03-telas-e-estados.md` §4. `h1` em 96–169 px em todas as telas; CM-01 padrão: h1 156, [← Minhas campanhas] 72; CM-03: h1 169, [Ir para Convites] 244; CM-04: h1 125; CM-05: h1 96.
- **Altura em 360:** 39 dos 64 estados rolam (listas/confirmações/formulário AV-01). Nenhum overflow horizontal.
- **1280×720:** 19 dos 64 quadros cabem em 720 px sem rolar. CM-02 cabe em todos os estados. CM-01 padrão = 788 px (folga de 68 px só para o rodapé legal). CM-03 padrão = 792; CM-04 = 809; CM-05 = 823. Verificar em `medicoes.json` (`rolagem`, `dobra1280`).

## 6 · O que **não** foi verificado (`[NV]`)

- Leitor de tela real (NVDA/JAWS/VoiceOver/TalkBack) e anúncio de `role=status`/`role=alert` em AT.
- Safari/iOS (`safe-area`, `dvh`, zoom de campo), Firefox (`color-mix`, `:has`), alto contraste do Windows, zoom 200 % / texto grande.
- Tempos de resposta, rede real, `401`/`4401`/`409` reais, envio de e-mail, validadores externos de OG (WhatsApp/Discord/Facebook/Telegram/X) e o `<head>` servido pelo U5.
- Acentos/descendentes do wordmark: a caixa alta foi medida por `measureText` da fonte resolvida (Georgia no Windows); o arquivo PNG foi conferido visualmente (símbolo e texto nítidos, centrados, dentro da margem).

## SOURCES (NAVEGAÇÃO — ANÁLISE)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\prints\medicoes.json` → números brutos (tema, pares, espec, dobra, dobra1280, rolagem, foco, og)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medir.mjs` → script que mede e exporta o PNG
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medicoes-conta-membros-ui.md` → saída comentada
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\og\mestral-rpg-1200x630.png` → arquivo final
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md` → contrato de conteúdo do cartão (§8)
