# Evidência — FIX-A11Y · Ajustes da auditoria A11Y1 (A11Y-01…07)

**Card:** FIX-A11Y (`t_c343dc30`) · **Data:** 2027-01-01 · **Origem:** `evidencia/pos-fase-b/a11y-auditoria.md` (commit `8930a4e`, APROVADO COM RESSALVAS — 0 B / 4 A / 3 P)
**DESTINO editado:** `app\web\src\screens\Biblioteca.jsx`, `app\web\src\components\Compositor.jsx`, `app\web\src\screens\Mesa.jsx`, `app\web\src\components\Shells.jsx`, `app\web\src\screens\Ajuda.jsx`, `app\web\src\styles\ds.css`, `app\web\test\a11y-ajustes.test.jsx` (novo), `app\web\test\compositor.test.jsx`, `app\e2e\tests\20-a11y-ajustes.spec.mjs` (novo), `app\e2e\tests\03-mesa.spec.mjs`, `app\e2e\tests\07-biblioteca-tema-offline.spec.mjs`, `app\docs\fase-b\implementacao-web.md` (nota A11Y-06), `evidencia\pos-fase-b\fix-a11y.md` (este arquivo).
**Não tocado:** `app\server\`, `ux\`, `web\` do original (somente leitura); sem `kanban_create`; commit local, sem push.

## 0 · Resumo

| Achado | Grau | Situação | Onde ficou |
|---|---|---|---|
| A11Y-01 chips do Catálogo (WCAG 2.5.3) | A | **corrigido** | `Biblioteca.jsx:305` (+ nó de espaço entre `<b>` e `<span>`) |
| A11Y-02 botão de destinatário do Compositor (WCAG 2.5.3) | A | **corrigido** | `Compositor.jsx:54` |
| A11Y-03 Mesa sem `<h1>` | A | **corrigido** | `Mesa.jsx:249` |
| A11Y-04 `aria-current="page"` duplicado na Ajuda | A | **corrigido** | `Shells.jsx:231` (`abaAtiva`) + `:263`/`:271` |
| A11Y-05 `div[aria-labelledby]` na Ajuda | P | **corrigido** | `Ajuda.jsx:70-71` / `</section>` em `:92` |
| A11Y-06 skip-link × foco no `h1` (6 telas auth/conta) | P | **documentado, comportamento mantido** | `app/docs/fase-b/implementacao-web.md` (bullet em «Não verificado») |
| A11Y-07 `prefers-contrast: more` | P | **corrigido** (bloco de tokens, 2 temas) | `ds.css:1111-1136` |

## 1 · A11Y-01 · Chips de tipo do Catálogo — nome acessível × texto visível

**Antes** (`Biblioteca.jsx:302`):
`aria-label={t.label + ': ' + t.count + ' registros no catálogo'}` sobre `<b>{t.label}</b><span>{t.count}</span>` — 14 nós × 2 temas no desktop (axe `label-content-name-mismatch`, serious, wcag21a 2.5.3).

**Achado da sonda (importante):** a correção sugerida no relatório («remover o `:`») **não passa** no axe-core 4.14.1. O `visibleVirtual` do axe junta os filhos **sem espaço** (`<b>Magias</b><span>339</span>` → texto visível `Magias339`, 1 token), então `Magias 339 registros no catálogo` continua sem conter o token visível. Sonda executada em Chromium real com o `axe.min.js` 4.14.1 (`scratch/axe-probe.mjs`, fora do repo):

| Marcação | Resultado axe `label-content-name-mismatch` |
|---|---|
| `aria-label="Magias 339 registros no catálogo"` + `<b>Magias</b><span>339</span>` (sugestão do relatório) | **falha** |
| `aria-label="Magias: 339 registros no catálogo"` + `<b>Magias</b><span>339</span>` (estado anterior) | falha |
| `aria-label="Magias339 registros no catálogo"` + `<b>Magias</b><span>339</span>` | passa |
| `aria-label="Magias 339 registros no catálogo"` + `<b>Magias</b> <span>339</span>` | **passa** ← adotado |

**Depois** (`Biblioteca.jsx:303-308`): `<b>{t.label}</b> <span>{t.count}</span>` (um nó de texto de espaço entre os dois — o espaço visível do texto, como o relatório descrevia «Magias 339») + `aria-label={t.label + ' ' + t.count + ' registros no catálogo'}`.
- O espaço **não muda o layout**: `.ms-chip` é `display:inline-flex; gap:6px` (`ds.css:467-468`) e, em flex, nós de texto só com espaço não viram item (CSS Flexbox §4.1). A largura/alvo de 44–48 px medidos pela auditoria continuam.
- Nome acessível: «Magias 339 registros no catálogo» — começa pelo texto visível «Magias 339» (WCAG 2.5.3, controle por voz), sem `:`.
- Em mobile o axe não acusava (falso-negativo do emulador); a correção é de marcação e vale para os 4 viewports/temas (ver §8).

## 2 · A11Y-02 · Compositor — botão de destinatário

**Antes** (`Compositor.jsx:52`): `aria-label={'Destinatário: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}` com texto visível `Para: a mesa ▾` / `Para: <nome> ▾` (1 nó × 4 execuções da Mesa).
**Depois** (`Compositor.jsx:47-54`): `aria-label={'Para: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}`; `aria-haspopup="dialog"` mantido.
- Sem sussurro: nome = «Para: a mesa» = texto visível (sem o glifo ▾). 
- Com sussurro: visível «Para: <nome> ▾», nome «Para: sussurro para <nome>» — tokens visíveis `[para, <nome>]` são subsequência contígua de `[para, sussurro, para, <nome>]` (sonda: passa).
- Efeito colateral tratado: testes que buscavam por `/Destinatário/` atualizados — `web/test/compositor.test.jsx` (3 asserções), `e2e/tests/03-mesa.spec.mjs:52`, `e2e/tests/07-biblioteca-tema-offline.spec.mjs:86,93` (gatilho e foco devolvido após Esc).

## 3 · A11Y-03 · Mesa sem `<h1>`

**Antes:** `<CampaignShell aba="mesa" …>` sem título de nível 1 (`Mesa.jsx:245-246`) — `page-has-heading-one` em 4/4 execuções (`h1.length === 0`).
**Depois** (`Mesa.jsx:247-249`): `<h1 className="ap-h1 ms-sr">Mesa</h1>` logo após a abertura do `<CampaignShell>` (`.ms-sr` = `ds.css:1073`: 1 px, clipado), dentro de `main#conteudo`.
- **Sem duplicar título visível:** a Mesa não tem título visível «Mesa» (o cabeçalho mostra o nome da campanha + papel; os títulos internos são `<h2>` — «Crie a primeira ficha», «Instalar o Mestral como app», «A mesa ainda está em silêncio»). O e2e verifica `h1.length === 1`, caixa ≤ 2 px e **nenhum** `h1/h2/h3` visível com texto «Mesa».
- **Tab/skip/reduced-motion:** skip-link continua o primeiro nó focável (`.app > a.ms-skip-link` → `#conteudo`), 1º Tab = skip e Enter leva o foco a `MAIN#conteudo` (e2e 20, 2 viewports); `.ms-sr` é `position:absolute` sem animação — `prefers-reduced-motion` não é afetado (a auditoria já media 0 animações na Mesa e nenhuma regra nova foi criada).

## 4 · A11Y-04 · `aria-current="page"` duplicado na Ajuda

**Antes:** `Ajuda.jsx:52` passava `<CampaignShell aba={origem}>` (origem default `mesa`, ou `biblioteca` vinda da Biblioteca) e `CampaignShell` repassava `aba` para `AbasDesktop`/`DockCelular` → a aba/dock ficava `aria-current="page"` **junto** com o botão «?» (3 elementos marcados; a auditoria media 2).
**Depois** (`Shells.jsx:228-231`, `:263`, `:271`):
```jsx
const abaAtiva = naAjuda ? null : aba
…
<AbasDesktop ativa={abaAtiva} />
…
<DockCelular ativa={abaAtiva} />
```
A origem continua valendo só para o «Voltar para …» (`nomeOrigem`/`destinoOrigem` em `Ajuda.jsx:20-26`). Fora da Ajuda nada muda (Mesa/Biblioteca seguem marcando aba + dock; ⚙ nas configurações segue por pathname).
Verificado: unit (`a11y-ajustes.test.jsx`, origens `mesa`/`biblioteca`/`campanha` → 1 `aria-current`, zero `.is-ativa`) e e2e 20 (carga direta → `voltar=/c/:id/mesa`; vinda da Biblioteca pelo botão «?» → `voltar=/c/:id/biblioteca`, 1 `aria-current`, 0 `.is-ativa`; regressão: voltar à Biblioteca marca a aba de novo).

## 5 · A11Y-05 · `div` com `aria-labelledby` na Ajuda

**Antes** (`Ajuda.jsx:70`): `<div className="mesa-instalar ajuda-instalar" aria-labelledby="ajuda-inst-t">` (`aria-prohibited-attr` em `generic`, 4 execuções, incomplete).
**Depois** (`Ajuda.jsx:70-71`, fechamento `:92`): `<section … aria-labelledby="ajuda-inst-t">` — paridade com `Mesa.jsx:61`. O CSS é só por classe (`.mesa-instalar{display:flex;flex-direction:column;gap:var(--esp-2)}`, `app.css:489`; `.ajuda-instalar` `:493`) — nenhum seletor de tag, então o layout é idêntico. O e2e 19 (layout da Ajuda, 2 colunas/1 coluna, 0 overflow) passou depois da troca.

## 6 · A11Y-06 · Skip-link × foco no `h1` (6 telas auth/conta) — só documentado

Nenhuma mudança de comportamento (decisão da auditoria: não é defeito WCAG). Trade-off anotado em `app/docs/fase-b/implementacao-web.md`, seção «Não verificado» (bullet novo): foco programático de rota no `h1[tabindex=-1]` → 1º Tab vai ao 1º controle do formulário e o skip-link fica alcançável com Shift+Tab; nas outras 17 rotas o 1º Tab é o skip-link. Registra também o caminho alternativo (focar `#conteudo`) caso o critério mude. Não há arquivo de critérios de acessibilidade em `app\docs`; `implementacao-web.md` é o doc de web mais próximo (tem a seção de limitações de verificação).

## 7 · A11Y-07 · `prefers-contrast: more` — bloco de tokens nos 2 temas

`ds.css:1111-1136` (fim do arquivo, depois do bloco de `prefers-reduced-motion`):

```css
@media (prefers-contrast: more){
  :root{ --cor-texto-2:#e2d8c2; --cor-texto-3:#c9bda4; --cor-linha:#5c5342; --cor-borda-campo:#b7a688; }
  html[data-tema="claro"]{ --cor-texto-2:#2c2418; --cor-texto-3:#3a3124; --cor-linha:#a99a7e; --cor-borda-campo:#5c4e38; }
}
```
- Só tokens (nenhum componente novo); `ds.css` é o 1º stylesheet do `index.html`, e nenhum outro CSS redefine estes tokens.
- **Não quebra os 90 pares:** cálculo WCAG 2.x (script) par a par antes/depois — **nenhum par piora**; exemplos (escuro / claro): `--cor-texto-3` sobre `--cor-fundo` 6,53→10,22 / 5,64→10,01; sobre `--cor-superficie-1` 6,02→9,42 / 6,61→11,74; `--cor-borda-campo` sobre `--cor-superficie-1` 4,24→7,36 / 5,13→7,42; `--cor-linha` sobre `--cor-fundo` 1,59→2,51 / 1,28→2,16. `web/test/contraste.test.js` (AA nos tokens reais) segue passando (lê o primeiro bloco `:root`/claro).
- Efeito conferido no Chromium real com `page.emulateMedia({contrast:'more'})`: tokens aplicados nos 2 temas (`--cor-texto-3=#c9bda4` escuro, `#3a3124` claro); sem a preferência, valores base (`#a3967e` / `#615642`).
- `forced-colors` fica como estava (a auditoria já passou funcional; não é A/AA e não há ajuste necessário).

## 8 · Verificação (executada de verdade)

### 8.1 Unit — `cd app\web && npm test`
**25 arquivos · 252/252** (base 24 · 244; **+1 arquivo / +8 testes** em `a11y-ajustes.test.jsx`; `compositor.test.jsx` 13/13 com os nomes novos).
`a11y-ajustes.test.jsx` (8): 
1. A11Y-01 — `Catalogo` com fetch stub: cada chip tem `textContent` «Tipo N» (com espaço), `aria-label` == `«Tipo N registros no catálogo»`, sem `:`, `startsWith(texto visível)`, `getByRole('button', {name})` resolve e o clique filtra `type=spells`;
2. A11Y-02 mesa — `aria-label 'Para: a mesa'`, `aria-haspopup=dialog`, texto visível `Para: a mesa`;
3. A11Y-02 sussurro — `aria-label 'Para: sussurro para o mestre'`, visível `Para: o mestre`, subsequência contígua de tokens (mesmo critério do axe);
4. A11Y-03 — `<Mesa />`: 1 `h1`, texto «Mesa», `.ap-h1.ms-sr`, dentro de `main#conteudo`, nenhum outro título igual, skip-link primeiro nó do `.app` com `href="#conteudo"`;
5-7. A11Y-04 — `<Ajuda />` com origem `mesa`, `biblioteca`, `campanha`: 1 `[aria-current="page"]` = botão «Ajuda»; 0 `.ms-aba.is-ativa`/`.ms-dock__item.is-ativa`; `Voltar` aponta para a origem (`/c/c1/mesa` quando `campanha`);
8. regressão — `/c/c1/mesa`: 1 `aria-current` em `.ms-abas` e 1 em `.ms-dock`; «Ajuda» sem `aria-current`.

### 8.2 E2E — `cd app\e2e && npx playwright test …` (build do `app\web` feito pelo global-setup)
- **`tests/20-a11y-ajustes.spec.mjs` (novo): 8/8** (4 testes × desktop-1280x720 + mobile-360x800) — 13,5 s + 12,8 s.
  - A11Y-03: 1 `h1` «Mesa» `.ap-h1.ms-sr` dentro do `main`, caixa ≤ 2 px, `clip` != auto, 0 títulos visíveis «Mesa», skip 1º Tab → Enter foca `#conteudo`;
  - A11Y-02: botão «Para: a mesa» (visível e `aria-label`) e, pelo diálogo, «Para: sussurro para <jogadora>» com visível «Para: <jogadora>» (depois volta destino a «a mesa»);
  - A11Y-01: ≥ 10 chips reais do catálogo (14 tipos), `aria-label == texto visível + ' registros no catálogo'`, sem `:`, texto visível `/^.+ \d+$/`;
  - A11Y-04: Ajuda por carga direta (1 `aria-current` = Ajuda, `voltar=/c/:id/mesa`) e vinda da Biblioteca (1 `aria-current` = Ajuda, `voltar=/c/:id/biblioteca`, 0 aba/dock ativa) + regressão ao voltar à Biblioteca (aba marcada).
- **`tests/17-icones-topo.spec.mjs` + `tests/19-ajuda-layout.spec.mjs`: 16/16** (55,3 s) — barra do topo/`aria-current` do «?» e ⚙ intactos; Ajuda em 2 colunas/1 coluna e 0 overflow depois do `<section>`.
- **`tests/03-mesa.spec.mjs` + `tests/07-biblioteca-tema-offline.spec.mjs`: 24/24** (1,2 min) — incluindo o sussurro do GM (gatilho novo «Para: a mesa») e o Esc que devolve o foco ao gatilho.

### 8.3 axe-core 4.14.1 no app real (pós-correção) — `scratch/axe-verify.mjs`, fora do repo
Mesmo build/servidor/seed do e2e (global-setup do `app\e2e`), `axe-core` 4.14.1 via `addInitScript` (CSP ativa), tags `wcag2a/wcag2aa/wcag21a/wcag21aa/wcag22aa/best-practice`, rotas `mesa`, `ajuda`, `biblioteca` × 2 temas × 2 viewports = **12 execuções**:

| Rota | violações axe (12 execuções) | `label-content-name-mismatch` (viol + incompletos) | `aria-prohibited-attr` (incompletos) | `h1` | `aria-current="page"` |
|---|---|---|---|---|---|
| `mesa` | **0** | 0 | 0 | `['Mesa']` | `['Mesa','Mesa']` (aba desktop + dock — padrão do shell) |
| `ajuda` | **0** | 0 | 0 | `['Ajuda']` | `['Ajuda']` (**só 1**) |
| `biblioteca` | **0** | 0 (**era 14**) | 0 | `['Catálogo']` | `['Biblioteca','Biblioteca']` |

Antes (auditoria A11Y1 §2): Mesa 2 nós (`LCNM:1 H1:1`) × 4, Biblioteca 14 nós `LCNM` × 2 (desktop) e `.mesa-instalar` incomplete × 4. **Depois: 0 violação, 0 incomplete nas 3 regras.**

## 9 · Não coberto / próximos

- `forced-colors` com o tema Alto Contraste do SO + NVDA continua `NV` (é do A11Y1 §10; nada foi alterado aí).
- `prefers-contrast: more` é só tokens (texto 2/3, linha, borda de campo) — não redesenha selos/superfícies; se o design quiser um modo de alto contraste completo, isto é o ponto de partida.
- A11Y2 (telas fora do A11Y1: ficha com personagem, combate ativo, caderno, importar, trocas de senha, convite válido) segue recomendado pela auditoria.

## SOURCES (navegação)

- `evidencia/pos-fase-b/a11y-auditoria.md` → relatório A11Y1 (matriz axe, teclado, contraste por tokens, achados §3).
- `app/web/src/screens/Biblioteca.jsx:303-308` → A11Y-01 (chips `.cat-tipo`).
- `app/web/src/components/Compositor.jsx:47-54` → A11Y-02 (destinatário).
- `app/web/src/screens/Mesa.jsx:247-249` → A11Y-03 (`h1` só-para-leitor).
- `app/web/src/components/Shells.jsx:228-231`, `:263`, `:271` → A11Y-04 (`abaAtiva`).
- `app/web/src/screens/Ajuda.jsx:70-71`, `:92` → A11Y-05 (`<section>`).
- `app/web/src/styles/ds.css:1111-1136` → A11Y-07 (`prefers-contrast: more`).
- `app/docs/fase-b/implementacao-web.md` (seção «Não verificado») → A11Y-06 (trade-off documentado).
- `app/web/test/a11y-ajustes.test.jsx`, `app/e2e/tests/20-a11y-ajustes.spec.mjs` → garantias A11Y-01…04.
- Fora do repo: `scratch/axe-probe.mjs` (sonda que reprovou a sugestão do relatório e aprovou a marcação adotada), `scratch/axe-verify.mjs` + `scratch/axe-verify.json` (axe pós-correção e `prefers-contrast`), em `C:\Users\jonna\AppData\Local\hermes\profiles\frontend-engineer\cache\scratch\`.
