# 01 · Fontes lidas (somente leitura) — com `arquivo:linha`

> **Data da leitura:** 2026-12-31 (mesmo dia do card). **Escopo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven\`.
> **Regra:** nada aqui foi alterado. O original `C:\Users\jonna\Documents\mestral-rpg-app` **não** foi lido (e seu `web\` é proibido pelo card).

## 1 · `app\web` — código lido

| Arquivo | Linhas lidas | O que foi extraído |
|---|---|---|
| `app\web\index.html` | 41 (`<script src="/tema.js">`), 45–81 (sprite), 83–90 (splash) | sprite completo; `#i-seta-esquerda` :61, `#i-ajuda` :62, `#i-engrenagem` :63, `#i-sol` :69, `#i-lua` :70; script de tema no `<head>` :41; sem header no HTML estático |
| `app\web\src\components\Shells.jsx` | 1–13 (imports, `usePWA`), 16–30 (`BotaoTema`), 32–50 (`PublicShell`), 52–58 (`ABAS`), 60–117 (abas/dock), 119–184 (`Banners`), 186–220 (`CampaignShell`), 222–247 (`Apontamento`, `VoltarLink`) | `BotaoTema`: ícone = `claro ? 'sol' : 'lua'` (:27), `aria-label` de ação (:24), `title` (:25), estado local (:17), sem `aria-pressed`; `PublicShell` põe `<BotaoTema />` depois de `{direita}` (:43); `ABAS` 5 itens (:52–58); `CampaignShell` header :194–208 (voltar :195–197, título/papel :198–201, Ajuda :202–204, Campanha :205–207), `AbasDesktop` :209, `Banners` :210–212, `<main>` :213–215, `DockCelular` :217; `VoltarLink` :239–245 |
| `app\web\src\components\ui.jsx` | 1–22 (`Icon`, `Link`), 146–180 (`SubAbas`) | `Icon` renderiza `<svg class="ms-icone" aria-hidden="true" focusable="false">` + `<use href="#i-…">` (:4–9); `Link` é `<a>` com `navegar` (:12–22); `SubAbas`: `role="tablist"`, `<a role="tab" aria-selected tabIndex>`, setas/Home/End (:146–180) |
| `app\web\src\components\auth.jsx` | 1–49 (`AuthShell`), 51–93 (`AlertaAuth`, `StatusBanner`) | `AuthShell`: `<div className="ms-auth">` → `<header className="ms-auth-topo">` (marca `/` + `<BotaoTema />` :19–25) → `<main className="ms-auth__principal" id="conteudo">` (:26–46); `BotaoTema` importado :3 |
| `app\web\src\screens\Ajuda.jsx` | 1–136 | `VoltarLink` para `/c/:cid/:origem` :48 (texto = nome da aba; origem padrão `mesa` :19; fallback `Mesa` :21); segmented `ms-tema` com lua/sol e `aria-pressed` :56–59; `#tema-status` :60; `trocar()` com toast :26–30 |
| `app\web\src\screens\Campanha.jsx` | 1–10 (imports), 35–44 (`SubCampanha`), 209–226 (retornos de `Membros`), 340 (fecho), 537–541 (Convites), 667, 683–693 (Ajustes offline/loading), 739–782 (Ajustes principal), 769 (nota do tema) | `SubCampanha` = `SubAbas grupo="Campanha"` com Membros/Convites/Ajustes (:35–44); linha 226: `{gm ? <SubCampanha ativo="membros" /> : null}` (jogador sem sub-abas); nenhum `VoltarLink` no arquivo (grep: 0); usos de `SubCampanha` em 209, 213, 226, 541, 686, 693, 741 |
| `app\web\src\screens\Conta.jsx` | 1–80, 146, 243–295, 403–426, 507, 671, 689–697 | `Conta` usa `AuthShell` :73 (com `antes` = «Minhas campanhas»); filhas também usam `AuthShell` (:243, :403, :507, :689) |
| `app\web\src\screens\Publicas.jsx` | 23–64 (404/convite), 403–606 (`Campanhas`) | `Campanhas` usa `PublicShell largo direita={direita}` :576; `direita` = botão avatar :480–484; cartão/links de conta :585, :591 |
| `app\web\src\screens\Landing.jsx`, `Legais.jsx`, `Auth.jsx` | grep de `AuthShell`/`PublicShell`; `Auth.jsx` 35 usos de `AuthShell`; `Landing.jsx:18`; `Legais.jsx:20–60` | confirmação de que todas as telas fora do shell da campanha usam `PublicShell`/`AuthShell` (têm `BotaoTema`) |
| `app\web\src\screens\Mesa.jsx` | grep `CampaignShell` (:246) | Mesa usa `CampaignShell aba="mesa" classeCorpo="mesa-corpo"` |
| `app\web\src\App.jsx` | 61–114 (`TelaCampanha`), 121–235 | `TelaCampanha` mapeia abas/sub; `conta`/`campanha-shell` (:207–226); efeito por `path`: `window.scrollTo(0,0)` e `#feed-mesa` (:162–165); origem da Ajuda em `sessionStorage` (`rota.aba`, :178–180); título do documento :166–177 |
| `app\web\src\router.js` | 7–28 (rotas), 45–101 (`casarRota`), 165–178 (guarda `rotaGm`) | rotas `/c/:id/campanha`, `/campanha/convites`, `/campanha/ajustes`, `/c/:id/ajuda` (:24–25); `rotaGm` para jogador → redirect à Mesa (:170–176) |
| `app\web\src\theme.js` | 1–34 | `TEMA_KEY` (`mestral.tema`) :4; `lerTemaSalvo` :6–8; `aplicarTema` (`data-tema`, `meta theme-color`) :12–21; `definirTema` (storage + `tema-trocando` 320 ms) :23–30; `temaAtual` :32–34 |
| `app\web\src\context\CampaignContext.jsx` | 30–65 | estado inicial `carregando:true`, `campanha:null` (:40); `papel` = membro?.role \|\| null (:55–58); `gm` = papel === 'gm' (:60) |
| `app\web\src\styles\app.css` | 1–100, 123–125, 157, 427–469 | `html,body` :6; `body{overflow:hidden;height:var(--vvh,100dvh)}` :8–15; `#app` :14; `.app` :33; `.pub-cab` :34–40; `.pub-corpo{overflow-y:auto}` :42; `.app-cab` :47–58; `.app-corpo{overflow-y:auto}` :64–67; `.app-dock` :69; `.app-subabas{sticky;top:0}` :72–75; `@media 768` :77–88; `.mesa-corpo{overflow:hidden}` :91; `.mesa-feed{overflow-y:auto}` :102; `.ms-dialogo` :123–125; `.voltar-link` :157; `html.tema-trocando` :427; `.pub-tema` :469; `@media (max-width:899px) .ms-dock` :442; `.app-corpo{-webkit-overflow-scrolling:touch}` :443 |
| `app\web\src\styles\auth.css` | 1–80, 145–196 | `.ms-auth{min-height:100dvh}` :34; `.ms-auth-topo` :35–39; `.ms-auth-topo .pub-tema{margin-left:auto}` :43; `.ms-auth__principal{flex:1 1 auto;padding}` :44 (sem `overflow`); `@container` :69–77; `prefers-reduced-motion` :192–196 |
| `app\web\src\styles\ds.css` | 137–215, 511–519, 1010–1050, 1098–1100 | `html[data-tema="claro"]` :141 e `:203–205`; `.ms-subabas/.ms-subaba` :511–519; `.ms-tema`/`.ms-tema__opcao` :1010–1034; reduced motion :1098–1100 |
| `app\web\package.json`, `app\web\vite.config.js` | 1–60 | scripts `dev`, `build`, `test` (vitest run); Vitest/jsdom; sem e2e no pacote web (e2e em `app\e2e`) |

## 2 · Documentos e decisões lidos (somente leitura)

| Arquivo | Seções | Uso |
|---|---|---|
| `ux\03-arquitetura-informacao.md` | §2.2 (ASCII do shell), §3.6 (segundo nível), §6.4 (tema em Ajuda), §9.1/9.2 (medidas 360/1280), §9.4 (acessibilidade), §11/§12 | Contrato atual que os deltas emendam |
| `ux\08-criterios-aceite.md` | 1–60 (métodos/prioridades), 109–145 (AC-001…AC-034), 791–806 (roteiro/cobertura §3.15–3.16), 857–871 | AC-013/016/017/024 e contagem 310; roteiro P-55…P-77B |
| `decisoes\ADR-0009-tema-claro.md` | 1–80 (decisão, alternativas, consequências) | Tema do dispositivo; C22; controle em Ajuda; alternativa «botão no cabeçalho» descartada — **superada** |
| `decisoes\ADR-0001-abas.md` | item 3 (emenda DM-02) | 5 abas + segundo nível pelo cabeçalho; ⚙ visível ao jogador (só Membros) |
| `decisoes\ADR-0022-conta-membros-e-sessao-expirada.md` | item 7, DM-02 | Confirmação de DM-02 e regra de guarda |
| `app\docs\fase-b\auth-v2\arquitetura-auth.md` | 220–240 (tabela DM) | DM-02 confirmada em 31/12/2026 |
| `ux\21-conta-membros\00-index.md`, `01-summary\resumo-ux.md`, `02-analysis\07-decisoes-abertas.md` | cabeçalhos/§DM | Contexto de M1/CM-03/CM-04 e DM-02; padrão de pirâmide |
| `ux\22-conta-membros-ui\00-index.md` | 1–60 | Contexto de M2 (telas CM-01…CM-05, /conta) |
| `ux\19-landing\00-index.md` (cabeçalho) | — | Conferir que landing já tem botão de tema (PublicShell) |
| `evidencia\pos-fase-b\cf-dec.md` | 1–40 | Registro CF-DEC das decisões do dono (DM-02/03/07) |

## 3 · O que **não** foi lido / usado

- `C:\Users\jonna\Documents\mestral-rpg-app\` (original) — **não lido**; `web\` do original é proibido pelo card.
- `docs\plano\`, `docs\investigacao\` — não lidos.
- `app\server\` — não lido (nenhuma mudança de API/rota é necessária; a confirmação de que nada no servidor muda vem do escopo do card e do router).
- `app\web\dist\` — não lido (artefato de build; não editar à mão).
- `ux\04…07` em detalhe — lidos apenas por grep/índice; os deltas de artefatos (IB3) indicam onde mexer.

## 4 · Comandos de leitura usados (para reproduzir)

```
git status --short ; git log --oneline -5
grep -n "engrenagem\|i-sol\|i-lua\|i-ajuda" app\web\index.html
grep -n "BotaoTema\|CampaignShell\|PublicShell\|VoltarLink" app\web\src\components\Shells.jsx
grep -n "SubCampanha\|VoltarLink\|CampaignShell" app\web\src\screens\Campanha.jsx
grep -n "AuthShell\|PublicShell" app\web\src\screens\*.jsx
grep -n "overflow\|min-height\|100dvh\|ms-auth\|app-corpo\|pub-corpo" app\web\src\styles\{app,auth,ds}.css
```
(Escrita: nada em `app\web`. A sonda foi rodada fora do repo, em `C:\Users\jonna\AppData\Local\hermes\profiles\ux-designer\cache\scratch`, e copiada para `03-dossiers\sonda-scroll.html`.)

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Onde cada fonte desta lista é usada (inventário do topo)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\03-sprite-e-codigo-bruto.md
 -> Trechos literais dos arquivos-chave
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\02-sonda-rolagem-medicoes.md
 -> Medições feitas com o CSS real (não é leitura de código)
```
