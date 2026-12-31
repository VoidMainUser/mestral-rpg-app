# 20 · UI · Medições da landing — saída comentada do `medir.mjs`

- **Card:** H2 · **Data:** 2026-12-30 · **Raiz bruta:** `prints/medicoes.json` · **Script:** `medir.mjs` (Playwright/Chromium headless via `app/e2e`).
- **Comando:** `node ux/20-landing-ui/03-dossiers/medir.mjs` · **Objeto:** 24 quadros do catálogo + 4 amostras `telas/*.html` + 21 pares de token, nos 2 temas.
- **Convenção:** `[V]` = medido neste pacote; `[NV]` = não verificado (ver §6).

## 1 · Totais

- Quadros: **24** (dobra: 360×800 e 1280×720 × 5 estados/estados × 2 temas = 20; página inteira: LN-01 × 2 viewports × 2 temas = 4).
- Pares de token: **21** · **falhas AA: 0**.
- Texto mínimo (pares): escuro **7,33:1** (Texto sobre primária / primária pressionada — 7,33:1); claro **5,11:1** (Primária — kicker, rodapé / fundo — 5,11:1).
- UI mínima (pares): escuro **4,13:1** (Borda do secundário / erro-fundo ([Tentar de novo]) — 4,13:1); claro **4,38:1** (Borda do secundário / fundo — 4,38:1).
- Quadros **escuro**: 1240 nós de texto · mínimo **6,02:1** (ms-evento__hora — «20:41») · falhas texto **0** · 184 controles · menor alvo **44** (a.ms-land-topo__marca «Mestral» 98×44) · <44 **0** · ações <48 **0** (CTA mínimo 48) · overflow **0** · status 12 · alert 0 · busy 4.
- Quadros **claro**: 1240 nós de texto · mínimo **5,11:1** (ms-land-kicker — «D&D 5e 2024 · SRD 5.2.1») · falhas texto **0** · 184 controles · menor alvo **44** (a.ms-land-topo__marca «Mestral» 98×44) · <44 **0** · ações <48 **0** (CTA mínimo 48) · overflow **0** · status 12 · alert 0 · busy 4.
- Alvos (2 temas): **368** controles · menor lado **44 px** · CTA altura mín. **48 px** · <44 **0** · ações <48 **0**.

## 2 · Pares de token (contraste computado por token, no navegador)

| Par | Tipo | Escuro | Claro | Limite | AA |
|---|---|---|---|---|---|
| Texto principal / fundo | texto | 15,63:1 | 13,78:1 | 4,5 | ✓ |
| Texto 2 — frase, legenda, crédito / fundo | texto | 9,6:1 | 8,34:1 | 4,5 | ✓ |
| Texto 2 — arte, legenda, rótulo / superfície 1 | texto | 8,85:1 | 9,77:1 | 4,5 | ✓ |
| Texto 2 — rótulo da ficha / superfície 2 | texto | 7,99:1 | 10,37:1 | 4,5 | ✓ |
| Texto / superfície 1 (arte, fecho) | texto | 14,41:1 | 16,15:1 | 4,5 | ✓ |
| Texto / superfície 2 (valor da ficha) | texto | 13,01:1 | 17,14:1 | 4,5 | ✓ |
| Primária — kicker, rodapé / fundo | texto | 10,1:1 | 5,11:1 | 4,5 | ✓ |
| Primária — perícia +5 / superfície 1 | texto | 9,32:1 | 5,99:1 | 4,5 | ✓ |
| Primária hover — link do rodapé :hover / superfície 1 | texto | 10,88:1 | 7,75:1 | 4,5 | ✓ |
| Texto sobre primária / primária (CTA primário) | texto | 9,72:1 | 6,41:1 | 4,5 | ✓ |
| Texto sobre primária / primária hover | texto | 11,36:1 | 8,29:1 | 4,5 | ✓ |
| Texto sobre primária / primária pressionada | texto | 7,33:1 | 10,57:1 | 4,5 | ✓ |
| Texto / info-fundo (faixa offline) | texto | 13,31:1 | 14,91:1 | 4,5 | ✓ |
| Info / info-fundo (ícone da faixa) | UI | 10,21:1 | 6,25:1 | 3 | ✓ |
| Texto / erro-fundo (faixa de erro) | texto | 14,03:1 | 14,45:1 | 4,5 | ✓ |
| Erro / erro-fundo (ícone da faixa) | UI | 8,45:1 | 6,22:1 | 3 | ✓ |
| Borda do secundário / fundo | UI | 4,6:1 | 4,38:1 | 3 | ✓ |
| Borda do secundário / superfície 1 (fecho) | UI | 4,24:1 | 5,13:1 | 3 | ✓ |
| Borda do secundário / erro-fundo ([Tentar de novo]) | UI | 4,13:1 | 4,59:1 | 3 | ✓ |
| Anel de foco / fundo | UI | 11,99:1 | 5,22:1 | 3 | ✓ |
| Anel de foco / superfície 1 | UI | 11,05:1 | 6,12:1 | 3 | ✓ |

## 3 · Quadros 1:1 do catálogo (dobra, por tema e viewport)

| Quadro | `h1` topo | [Criar conta] | [Entrar] | altura real | overflow |
|---|---|---|---|---|---|
| `fr-ln-01-padrao-360-escuro` | 108 | 244 | 304 | 2395 | 0 |
| `fr-ln-01-padrao-360-claro` | 108 | 244 | 304 | 2395 | 0 |
| `fr-ln-01-padrao-1280-escuro` | 102 | 245 | 245 | 1388 | 0 |
| `fr-ln-01-padrao-1280-claro` | 102 | 245 | 245 | 1388 | 0 |
| `fr-ln-02-boot-360-escuro` | — | — | — | 800 | 0 |
| `fr-ln-02-boot-360-claro` | — | — | — | 800 | 0 |
| `fr-ln-02-boot-1280-escuro` | — | — | — | 720 | 0 |
| `fr-ln-02-boot-1280-claro` | — | — | — | 720 | 0 |
| `fr-ln-03-offline-360-escuro` | 172 | 308 | 368 | 2459 | 0 |
| `fr-ln-03-offline-360-claro` | 172 | 308 | 368 | 2459 | 0 |
| `fr-ln-03-offline-1280-escuro` | 149 | 292 | 292 | 1435 | 0 |
| `fr-ln-03-offline-1280-claro` | 149 | 292 | 292 | 1435 | 0 |
| `fr-ln-04-erro-360-escuro` | 228 | 364 | 424 | 2515 | 0 |
| `fr-ln-04-erro-360-claro` | 228 | 364 | 424 | 2515 | 0 |
| `fr-ln-04-erro-1280-escuro` | 175 | 318 | 318 | 1461 | 0 |
| `fr-ln-04-erro-1280-claro` | 175 | 318 | 318 | 1461 | 0 |
| `fr-ln-05-foco-360-escuro` | 108 | 244 | 304 | 2395 | 0 |
| `fr-ln-05-foco-360-claro` | 108 | 244 | 304 | 2395 | 0 |
| `fr-ln-05-foco-1280-escuro` | 102 | 245 | 245 | 1388 | 0 |
| `fr-ln-05-foco-1280-claro` | 102 | 245 | 245 | 1388 | 0 |

> O tema claro repete os mesmos números em todos os quadros de dobra (mesmos valores medidos); LN-05 = LN-01 com `.is-foco` em [Criar conta].

### 3.1 · Por quadro, tema escuro (nós de texto, mínimo e controles)

| Quadro | textos | mínimo | controles |
|---|---|---|---|
| `fr-ln-01-pagina-360-escuro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-pagina-360-claro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-pagina-1280-escuro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-pagina-1280-claro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-padrao-360-escuro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-padrao-360-claro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-padrao-1280-escuro` | 61 | 6,02:1 | 9 |
| `fr-ln-01-padrao-1280-claro` | 61 | 6,02:1 | 9 |
| `fr-ln-02-boot-360-escuro` | 2 | 9,6:1 | 0 |
| `fr-ln-02-boot-360-claro` | 2 | 9,6:1 | 0 |
| `fr-ln-02-boot-1280-escuro` | 2 | 9,6:1 | 0 |
| `fr-ln-02-boot-1280-claro` | 2 | 9,6:1 | 0 |
| `fr-ln-03-offline-360-escuro` | 62 | 6,02:1 | 9 |
| `fr-ln-03-offline-360-claro` | 62 | 6,02:1 | 9 |
| `fr-ln-03-offline-1280-escuro` | 62 | 6,02:1 | 9 |
| `fr-ln-03-offline-1280-claro` | 62 | 6,02:1 | 9 |
| `fr-ln-04-erro-360-escuro` | 63 | 6,02:1 | 10 |
| `fr-ln-04-erro-360-claro` | 63 | 6,02:1 | 10 |
| `fr-ln-04-erro-1280-escuro` | 63 | 6,02:1 | 10 |
| `fr-ln-04-erro-1280-claro` | 63 | 6,02:1 | 10 |
| `fr-ln-05-foco-360-escuro` | 61 | 6,02:1 | 9 |
| `fr-ln-05-foco-360-claro` | 61 | 6,02:1 | 9 |
| `fr-ln-05-foco-1280-escuro` | 61 | 6,02:1 | 9 |
| `fr-ln-05-foco-1280-claro` | 61 | 6,02:1 | 9 |

## 4 · Amostras standalone `telas/landing.html`

| Viewport | `h1` | [Criar conta] | [Entrar] | herói termina | prova termina | fecho | altura | overflow | `<title>` | canonical |
|---|---|---|---|---|---|---|---|---|---|---|
| 360 | 108 | 244 | 304 | 427 | 1161 | 2011 | 2395 | 0 | Mestral RPG — sua mesa de D&D 5e 2024 ao vivo | https://mestral-rpg.com.br/ |
| 1280 | 102 | 245 | 245 | 341 | 682 | 1141 | 1388 | 0 | Mestral RPG — sua mesa de D&D 5e 2024 ao vivo | https://mestral-rpg.com.br/ |

- `hero_fim`/`prova_topo` = 427 (360) e 341 (1280); em 1280 a prova (**682**) cabe na dobra de 720.
- `pagina_altura` medida: 360 → **2395** px · 1280 → **1388** px (molduras «página inteira» do catálogo).

## 5 · Foco, teclado, tema e movimento (amostra 360)

- **Ordem de Tab** (10 tabuláveis): Pular para o conteúdo → Mestral — início → Mudar para o tema claro → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos → `body`.
- **Armadilha de foco:** 0 · **`document.activeElement` inicial:** `BODY`.
- **Skip-link no 1º Tab:** focado `True`, `left 0`, `top 0`, altura `47`.
- **Tema (clique):** antes `escuro` / «Mudar para o tema claro» → depois `claro` / «Mudar para o tema escuro».
- **`prefers-reduced-motion: reduce`:** `animation-name: none` (sem animação).

## 6 · Prints (16–20 PNG 1:1 em `prints/`)

`cat-medidas.png`, `cat-telas.png`, `cat-topo.png`, `ln-01-1280-claro-full.png`, `ln-01-1280-claro.png`, `ln-01-1280-escuro-full.png`, `ln-01-1280-escuro.png`, `ln-01-360-claro-full.png`, `ln-01-360-claro.png`, `ln-01-360-escuro-full.png`, `ln-01-360-escuro.png`, `ln-02-boot-1280-escuro.png`, `ln-02-boot-360-claro.png`, `ln-02-boot-360-escuro.png`, `ln-03-offline-1280-escuro.png`, `ln-03-offline-360-claro.png`, `ln-03-offline-360-escuro.png`, `ln-04-erro-1280-claro.png`, `ln-04-erro-1280-escuro.png`, `ln-04-erro-360-claro.png`, `ln-04-erro-360-escuro.png`

## 7 · O que não foi verificado [NV]

Leitor de tela real (NVDA/VoiceOver/JAWS) · Safari/iOS e Firefox (motores diferentes do Chromium) · LCP/CLS reais · teste de ~5 s com pessoas (LA-09) · contraste em tela física de baixo brilho · redirects HTTP do SPA · entregabilidade de e-mail.

## SOURCES (NAVEGAÇÃO — CAMADA 3)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\medicoes.json` → números brutos de todas as tabelas acima
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\medir.mjs` → script que produziu (rodar de novo: `node ...`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\03-dossiers\prints\ln-01-1280-escuro.png` → dobra 1280 escura
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\20-landing-ui\02-analysis\05-contraste-alvos-medicoes.md` → leitura dos números (mínimos, o que fazer com eles)
