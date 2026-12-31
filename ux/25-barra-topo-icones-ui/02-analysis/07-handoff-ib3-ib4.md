# 07 · Handoff — IB3 (artefatos + `ux\04…08`) e IB4 (implementação em `app\web`)

- **Card:** IB2 · **Data:** 2026-12-31 · **Pacote:** `ux\25-barra-topo-icones-ui\` (catálogo `index.html`, 9 telas, 40 prints, `css\extensoes-topo.css`).
- **Regra:** o comportamento é do IB1 (`ux\24-barra-topo-icones\`, corrigido em `24d785d` / R14b `9305ae8`); a forma é daqui. Em conflito de forma × comportamento, vale o IB1 corrigido.

## 1 · Para o IB3 — artefatos + `ux\03`, `ux\04…08`, `ux\19…22`

**Copiar daqui:**
1. **C68** (`02-analysis\01-icones-catalogo.md`): 5 `<symbol>` + tabela de medidas + a regra «cheios em `fill=currentColor`». Onde entra em `ux\05`: § catálogo de ícones (`#i-engrenagem` REFEITO, `#i-sol`/`#i-lua` REFEITOS, `#i-ajuda` ajustado, `#i-seta-esquerda` mantido) e a nota de exceção ao traço (D-IB2-02).
2. **C66 · C67 · C70** (`02-analysis\02-botao-e-barra-topo.md`): anatomia `.ms-topo-btn` (44×44, glifo 24, raio 10), tabela de 5 estados (+ desabilitado inexistente) com contraste, geometria 360/1280, ordem, `aria-label`/`title`, sem `aria-pressed` no botão único; barra pública/conta.
3. **C69** (`02-analysis\03-mesa-voltar-e-telas.md`): «< Mesa» = `.voltar-link` reutilizado (69×44, 13/500/sublinhado, `static` não sticky) acima das sub-abas (mestre) / do kicker (jogador); `aria-label="Voltar para a Mesa"`; Ajuda vinda das configurações → `/c/:id/mesa`. Inclui o **`scroll-margin-top` medido** (REV16-03): faixa sticky visível = **45 px** em 360 e 1280 → margem **53 px** (`--faixa-subabas-visivel` + `--esp-2`).
4. **3 tokens** (`02-analysis\04-tokens-novos.md`): `--icone-topo: 24px`, `--esp-topo: var(--esp-2)` (= 8 px, alias semântico), `--faixa-subabas-visivel: 45px` + tabela de reuso + pares medidos (inclusive pressionado 11,21 / 12,54).
5. **Medições** (`02-analysis\05-contraste-alvos-medicoes.md`): 36 quadros, 0 falhas, menor contraste de ícone 5,33:1, menor texto 8,34:1, menor foco 5,22:1, 0 alvos < 44, 0 overflow, faixa sticky 45 px / margem 53 px, 0 `<use>` com `getBBox()` 0×0, hover do `← Campanhas` com fundo mudando nos 2 temas.

**Onde em cada doc (deltas do IB1 `07-deltas…` continuam válidos; a forma entra assim):**
- `ux\05-design-system`: seção de ícones do topo (C68) + C66/C67/C69/C70 + tokens novos + atualizar tabelas de contraste/alvos com as razões daqui.
- `ux\04` (wireframes/telas): header com 3 botões (tema → ? → ⚙), `◇` no destino atual, «< Mesa» acima das sub-abas em Membros/Convites/Ajustes (M e J), tema também em Sua conta e Minhas campanhas (só ele). Nota: segmented da Ajuda sincroniza com o botão do topo.
- `ux\06`/`ux\07`: refletem o mesmo (sem rota nova).
- `ux\08`: os TO-01…TO-33 do IB1 + as emendas já pedidas; a verificação visual usa os prints daqui (nomeados por TB).
- `ux\21`/`ux\22`: nota curta em CM-03/CM-04 — «< Mesa» acima das sub-abas/kicker, `⚙` com `aria-label="Configurações da campanha"` e ícone novo, tema no topo.

**Mapeamento rápido TO (IB1) → evidência daqui:**

| TO (IB1) | Evidência visual medida |
|---|---|
| TO-01/TO-02 (reconhecer engrenagem × sol/lua) | `#i-engrenagem` cobertura 44,1 %, furo central sim, 18 radiais; `#i-sol` 25,0 %, sem furo, 16 radiais; IoU 0,432 em 24 px; print `catalogo-icones-20-24-44.png` (antes × depois). MED-5S = `[NV]`. Piso de 20 px: furo + 4 dentes cardeais + 4 pontas |
| TO-03…TO-06 (3 botões, ordem, rótulos) | `medicoes.json` → `telas.*.views.*.topBtns` (3, ordem tema → Ajuda → ⚙, `aria-label` corretos) |
| TO-07 (tema também fora da campanha) | `telas\sua-conta.html`, `telas\minhas-campanhas.html` (tema 44×44; sem ?/⚙) |
| TO-08 (jogador: ⚙ → só Membros) | `telas\membros-jogador.html` (⚙ atual, sem sub-abas, «< Mesa» acima do kicker) |
| TO-09 (`aria-current`) | `aria-current="page"` em `?` (Ajuda) e `⚙` (Membros/Convites/Ajustes); marca visual = fundo + borda + barra |
| TO-10 (título trunca em 360) | título 140 px, `scroll 147 > client 140`, `ellipsis: true`; papel visível |
| TO-11 (papel omitido carregando) | `telas\campanha-carregando.html` (sem `<small>`; título «Campanha») |
| TO-12…TO-16 (tema alterna/sincroniza) | `05-contraste…` §7 (toggle + segmented nos dois sentidos, foco mantido, `localStorage`) |
| TO-17/TO-18 («< Mesa» acima das abas, mesmo destino; não sticky; foco sob a faixa) | `mesaVoltar` y 68 < `subabas` y 124 (360) e 125 < 181 (1280); `href="/c/1/mesa"`; `aria-label="Voltar para a Mesa"`; faixa sticky visível **45 px**, `scroll-margin-top` do `h1` **53 px**, `h1` em 155/163 > base da faixa 113/121 depois do foco |
| TO-19 (VoltarLink da Ajuda) | `telas\ajuda.html` → «Mesa» para `/c/1/mesa` |
| TO-21/TO-22/TO-23 (foco, ordem, sem hover-only) | `ordemFoco` por tela; anel 2 px visível nos 2 temas; estados em `catalogo-estados-botao-topo.png` |
| TO-25…TO-30 (rolagem) | `[NV]` aqui — IB5; só se garante que o topo não introduz overflow |

## 2 · Para o IB4 — implementação (`app\web`)

**Ordem (P0 primeiro) — cada item com o arquivo exato:**
1. `app\web\index.html:63,69,70,62` — substituir os `<symbol>` `#i-engrenagem` (`:63`), `#i-sol` (`:69`), `#i-lua` (`:70`) e `#i-ajuda` (`:62`) pelos de `03-dossiers\sprite-topo.svg`; `#i-seta-esquerda` (`:61`) **não muda**. Manter a ordem/ids. (C68 — linhas conferidas no HEAD `7e18168`; `:73`/`:71`/`:66` são `i-lixo`/`i-filtro`/`i-atualizar`.)
2. `app\web\src\styles\ds.css` (ou um `topo.css` importado depois) — colar o delta `css\extensoes-topo.css` (bloco `:root` com os 3 tokens + `.ms-topo-btn` + `.app-cab__acoes` + `.app-cab .app-cab__voltar:hover` (0,3,0 — precisa vir depois de `ds.css`; REV17-03) + `.voltar-mesa` + `scroll-margin-top` do `h1`/kicker/`.cab-tela` + `.pub-cab/.ms-auth-topo .pub-tema`). **Não** colar `css\barra-topo-ui.css` (é o combinado do catálogo). O `scroll-margin-top` (53 px) já vai junto — não re-medir.
3. `app\web\src\components\Shells.jsx`:
   - `BotaoTema` (16–30) → `<button type="button" className="ms-topo-btn ms-topo-btn--tema pub-tema" data-btn-tema …>` com `<Icon n={claro ? 'sol' : 'lua'} s={24} />`, `aria-label` = ação, `title` = literal atual (`claro ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro'`), **sem** `aria-pressed`; anunciar pela região viva única (`role="status" aria-live="polite"`, texto de IB1 `04` §3.2; não anunciar no carregamento; limpar/reusar o nó). Lê/escreve pelo mesmo caminho compartilhado de `theme.js` (sync com `Ajuda.jsx`).
   - `PublicShell` (43) — o `BotaoTema` continua no mesmo lugar (ganha a classe nova pelo próprio componente).
   - `CampaignShell` (186–220): `papel = gm == null ? null : (gm ? 'Mestre' : 'Jogador')` e **só renderizar `<small>` quando conhecido** (DT-07). No header, depois do `.app-cab__t`, inserir `<div className="app-cab__acoes">` com: `<BotaoTema />` → `<Link className="ms-topo-btn" to={'/c/'+cid+'/ajuda'} aria-label="Ajuda" aria-current={pathname === '/c/'+cid+'/ajuda' ? 'page' : undefined}><Icon n="ajuda" s={24} /></Link>` → `<Link className="ms-topo-btn" to={'/c/'+cid+'/campanha'} aria-label="Configurações da campanha" aria-current={/^\/c\/[^/]+\/campanha(\/convites|\/ajustes)?$/.test(pathname) ? 'page' : undefined}><Icon n="engrenagem" s={24} /></Link>`. **`aria-current` pelo `pathname`** (`rotaAtualPath()`), nunca pela prop `aba`. O `← Campanhas` fica como está (44×44 em 360; texto ≥ 768).
   - `VoltarLink` (239–245): aceitar `ariaLabel` e `classe` (ou `className`) — ex.: `className={'voltar-link' + (classe ? ' ' + classe : '')}` e `aria-label={ariaLabel}` — para o «< Mesa» usar `classe="voltar-mesa"` sem duplicar componente.
4. `app\web\src\components\auth.jsx` (AuthShell, ~24) — o botão de tema usa o mesmo `BotaoTema`/`.ms-topo-btn` (mantém `.pub-tema` para `margin-left:auto`; `auth.css:43` já cobre). **Não** mexer na rolagem aqui (é do IB5/IB4 conforme IB1 `03-rolagem` — fora da forma).
5. `app\web\src\screens\Ajuda.jsx`: linha 48 `VoltarLink` → quando a origem é `campanha`/configurações, **destino `/c/:id/mesa`** e texto «Mesa»; passar `ariaLabel={'Voltar para ' + nomeOrigem}`. O segmented (56–59) fica com `aria-pressed` e passa a ler/escrever pelo mesmo estado compartilhado do tema (sincroniza com o topo).
6. `app\web\src\screens\Campanha.jsx` (209, 213, 226, 537, 541, 686, 693, 741): impartir «< Mesa» como **primeiro filho do conteúdo** (`<VoltarLink className="voltar-link voltar-mesa" to={'/c/'+camp.cid+'/mesa'} ariaLabel="Voltar para a Mesa">Mesa</VoltarLink>`) em **todos** os retornos de Membros (mestre e jogador; carregando, erro, principal), Convites (carregando/principal) e Ajustes (offline/carregando/principal) — antes das sub-abas (mestre) e antes do kicker (jogador). Não mudar a ordem das sub-abas sticky.
7. `app\web\src\theme.js` — se ainda não houver, expor assinatura única (`assinarTema`/evento) para `BotaoTema` e `Ajuda` lerem/escreverem pelo mesmo lugar (ver IB1 `07-deltas` §7).
8. Testes: unitários de header (3 botões, ordem, `aria-label`, `aria-current` por pathname, papel omitido), de tema (toggle + sync + `localStorage` + anúncio), de «< Mesa» (presente nas 3 configurações M/J e nos estados de carregando/erro, `href` `/mesa`), de `VoltarLink` da Ajuda (`/mesa`) e de foco sob a faixa sticky (`scroll-margin-top` = 53 px; após rolar e focar o `h1`, `rect.top ≥ subabas.bottom`). Rodar `cd app\web && npm test`.

**Trechos que o IB4 pode copiar literal:** markup de `02-botao-e-barra-topo.md` §1–§2, markup do «< Mesa» em `03-mesa-voltar-e-telas.md` §1, os 5 `<symbol>` em `01-icones-catalogo.md` §3 e o CSS em `css\extensoes-topo.css`.

**Não fazer:** não alterar `ux\04…08` (é do IB3), não editar `app\web` a partir deste card, não criar 4º botão no shell, não esconder `?`/⚙ em 360, não reduzir alvo abaixo de 44, não trocar o ícone do tema para «mostrar o destino», não pôr `aria-pressed` no botão único do tema.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md` → deltas por arquivo:linha (comportamento)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css` → CSS a colar no `app\web`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg` → símbolos a colar em `index.html`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\02-botao-e-barra-topo.md` → markup/aria/estados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\03-mesa-voltar-e-telas.md` → «< Mesa» e telas
