# R14 · Revisão do IB1 — spec UX da barra de topo (ícones, tema global, «< Mesa», rolagem)

- **HEAD revisado:** `3a43034` (`docs(ux): barra de topo — engrenagem real, tema global, < Mesa nas configuracoes`), 2026-12-31 19:04 -03:00 — é o HEAD no início e no fim desta revisão.
- **Em paralelo (não revisado):** `ux\25-barra-topo-icones-ui\` (IB2) e `app\e2e\tests\zz-probe.spec.mjs` (IB5) existem como não-commitados no workspace; não foram lidos como evidência do IB1.
- **Método:** leitura integral de `ux\24-barra-topo-icones\` (00-index, L1, 8 L2, 3 dossiers) + conferência linha a linha contra `app\web\` (somente leitura), `ux\03`, `ux\08`, `ux\21-conta-membros\`, `ux\05-design-system\` e `decisoes\ADR-0001/0002/0009`.

## 1 · Veredito do IB1: **AJUSTES**

O núcleo está certo e provado no código real: o ⚙ atual é `#i-engrenagem` = círculo r=4 + 8 raios (`app\web\index.html:63`), indistinguível de `#i-sol` (`index.html:69`, mesmo círculo); o tema está ausente **só** no `CampaignShell` (`Shells.jsx:202–207` só tem `?` e ⚙; `BotaoTema` existe em `Shells.jsx:43`/PublicShell e `auth.jsx:24`/AuthShell); «< Mesa» falta em Membros/Convites/Ajustes (`grep VoltarLink` em `Campanha.jsx` = 0); e a causa da rolagem em `/conta` é exatamente a descrita (`.ms-auth` com `min-height:100dvh` sem `flex/min-height:0`, `auth.css:34`; `__principal` sem `overflow-y`, `auth.css:44`; `body{overflow:hidden}`, `app.css:9`). A taxonomia (engrenagem ≠ sol/lua ≠ `?`), a barra de 3 botões na ordem tema → Ajuda → ⚙ para M e J, a regra do «< Mesa» e o padrão «um scroller por tela» são acionáveis e fiéis aos 4 pontos do relato do dono e ao que já está aprovado (2 temas, AA, 360, sem hover-only, `prefers-reduced-motion`, «Vela e tinta»).

O ajuste que impede APROVADO é um erro de destino **declarado correto pelo spec** (REV16-01): se o IB4 seguir o "preservar" do IB1, o link «Mesa» da Ajuda vinda das configurações continua levando a `/c/:id/campanha`, não à Mesa. Corrigido esse ponto (e os dois atritos), o IB1 pode ser aprovado sem redesenho — nada aqui pede rota nova, 6ª aba ou tela nova.

## 2 · Achados `REV16-xx`

### REV16-01 · Bloqueador · dono: ux (spec) → IB4
**O que está errado:** IB1 (`02-taxonomia…` §3, F-06 passo 3, TO-19) afirma que, vinda das configurações, a Ajuda «mostra "Mesa" e aponta para `/c/:id/mesa` — comportamento atual **correto** e a preservar». No código real, `Ajuda.jsx:48` monta `to={'/c/' + camp.cid + '/' + origem}` com `origem='campanha'` (gravada por `App.jsx:178–180` para toda aba ≠ `ajuda`, inclusive `campanha`), enquanto `Ajuda.jsx:21` só resolve o **texto** para «Mesa» pelo fallback. Resultado hoje: link com texto «Mesa» e destino `/c/:id/campanha` (Membros) — texto e destino mentem um para o outro. TO-19 como escrito passaria conferindo só o texto.
**Correção mínima:** no contrato DT-04/F-06, dizer que a origem `campanha` normaliza para **nome «Mesa» + href `/c/:id/mesa`** (não só o nome), e em TO-19 exigir a conferência do `href`. Delta correspondente em `07-deltas…` §7.4: além do `ariaLabel`, mapear `origem==='campanha'` → destino `mesa` em `Ajuda.jsx:48` (ou normalizar `origem` na leitura, `Ajuda.jsx:18–21`). Correlato menor: `Ajuda.jsx:47` passa `aba={origem}` ao `CampaignShell`; vindo de configurações, `aba='campanha'` não casa nenhuma das 5 abas (`Shells.jsx:52–58`) — sem aba marcada no desktop/dock durante a Ajuda; aceitável, mas o spec deve dizer isso em vez de deixar implícito.

### REV16-02 · Atrito · dono: ux
**O que está errado:** DT-05 manda marcar `aria-current="page"` em `?`/⚙ conforme a rota, mas o delta executável (`07-deltas…` §7.2) propõe derivá-lo da prop `aba` do `CampaignShell` (`aba==='ajuda'` / `aba==='campanha'`). Na Ajuda, `aba={origem}` (`Ajuda.jsx:47`): vinda de Membros, `aba='campanha'` marcaria o ⚙ como página atual **na tela de Ajuda** — estado errado anunciado ao leitor de tela (TO-24 reprovaria um IB4 fiel ao delta).
**Correção mínima:** no delta, chavear `aria-current` pela **rota/pathname** (`/ajuda`, `/campanha` e sub-rotas), nunca pela prop `aba`; registrar a exceção da Ajuda. TO-09/TO-22 já pedem o esperado certo — só o delta precisa parar de contradizê-los.

### REV16-03 · Atrito · dono: ux/ui
**O que está faltando:** o «< Mesa» entra como primeiro elemento do `<main>` acima de `.app-subabas` (sticky, `app.css:72`), mas o spec não fecha o comportamento nos dois viewports: no celular a sticky é `top:0` dentro de `.app-corpo`; no desktop ≥768 ela vira `top:-20px` (`app.css:86`). R-07/TO-18 dizem "testar se cobre", sem dizer o esperado (o «< Mesa» rola para fora de vista e as sub-abas fixam? o foco no `h1` ao trocar de sub-aba fica sob a sticky?). Sem esperado, TO-18 vira inspeção subjetiva.
**Correção mínima:** uma frase no contrato do «< Mesa» + esperado em TO-18: «< Mesa» **não** é sticky (some ao rolar); as sub-abas fixam no topo do scroller; `scroll-margin-top` no `h1`/sub-abas ≥ altura da faixa sticky nos dois viewports, verificado com Tab até o `h1` após trocar de sub-aba rolada.

### REV16-04 · Polimento · dono: ui
**O que está vago:** o `title` do botão de tema tem duas redações admitidas ("`Tema escuro — mudar para claro`" ou o atual "`… — toque para …`", `Shells.jsx:25`) e TO-15 cobra apenas "`title` coerente". Dois implementadores fariam diferente sem reprovar.
**Correção mínima:** fixar uma literal no IB2 (sugestão: manter a atual de `Shells.jsx:25`, já aprovada pelo uso) e citá-la em TO-15.

### REV16-05 · Polimento · dono: ux
**O que está incompleto:** TO-02 (MED-5S, ≥4/5 nomeiam cada ícone) é P1 com escape `[NV]`, mas o IB1 não nomeia **quem** roda as 5 pessoas nem até quando (IB2 entrega prints; IB6 testa?). O IB2 já está em andamento (`ux\25\` não-commitado) sem esse dono fechado — risco de o critério nascer `[NV]` por omissão.
**Correção mínima:** atribuir nominalmente: IB2 entrega os prints 1:1 lado a lado; a rodada com 5 pessoas é do IB6 (ou antes do aceite do IB4), e até lá TO-02 fica `[NV]` declarado no relatório — nunca aprovado por inspeção.

### REV16-06 · Polimento · dono: ux/frontend
**O que está faltando:** com o novo scroller `.ms-auth__principal`, o skip-link do `AuthShell` aponta para `#conteudo` (`auth.jsx:26`), um `<main>` sem `tabindex`, e o foco vai ao `h1` com `outline:none` (`auth.css:53–54`). IB1 cita AC-016/foco no `h1` (R-07) só para o shell da campanha; para `/conta` o caminho teclado→último controle (TO-27) depende desse salto funcionar dentro do contêiner novo.
**Correção mínima:** em TO-27, incluir explicitamente `/conta`: após o skip-link, Tab alcança o último controle com o elemento visível dentro de `.ms-auth__principal` (sem corte por `overflow:hidden` de ancestral), nos dois viewports.

## 3 · Conferência do inventário contra o `app\web` real (HEAD `3a43034`)

Confirmado, sem divergência no núcleo:

| Afirmação do IB1 | Código real | Status |
|---|---|---|
| ⚙ = `#i-engrenagem` círculo r=4 + 8 raios; `#i-sol` idêntico | `index.html:63` × `:69` (literais iguais aos do dossier §1) | ✅ |
| Tema ausente no CampaignShell; presente em Public/Auth | `Shells.jsx:202–207` (só `?`/⚙); `Shells.jsx:43`; `auth.jsx:24` | ✅ |
| `BotaoTema`: ícone = tema atual, `aria-label` = ação, sem `aria-pressed`, estado local | `Shells.jsx:16–30` | ✅ |
| «< Mesa» ausente em Membros/Convites/Ajustes; presente na Ajuda | `Campanha.jsx` grep `VoltarLink`=0; `Ajuda.jsx:48` | ✅ |
| Jogador sem sub-abas em Membros; guarda devolve Convites/Ajustes à Mesa | `Campanha.jsx:226`; `router.js:170–176` | ✅ (DM-02 coerente) |
| Papel «Jogador» para o mestre enquanto carrega | `Shells.jsx:190` + `CampaignContext.jsx:56–60` (`papel=null → gm=false`) | ✅ |
| Rolagem: `body overflow:hidden`; `.pub-corpo`/`.app-corpo` ok; Mesa pelo feed; AuthShell sem scroller | `app.css:9,15,42,64–65,91,102`; `auth.css:34,44` | ✅ |
| Reset de rolagem só zera `window`/feed | `App.jsx:163–165` | ✅ |
| `tema.js`: `data-tema`, `theme-color`, `tema-trocando` 320 ms; script no head | `theme.js:12–34`; `index.html:41` | ✅ |
| Sprite com 35 símbolos; `Icon` com `aria-hidden`/`focusable=false`; `SubAbas` tablist | `grep -c <symbol` = 35; `ui.jsx:6,162,170` | ✅ |
| `ux\03 §6.4` e `ux\08 AC-024` dizem "sem botão de tema no cabeçalho"; contagem 310 | `ux\03:519,523,527`; `ux\08:141` (AC-024), `:831` (310) | ✅ (superado pelo dono, bem registrado) |
| ADR-0009 manteve o controle só em Ajuda | `decisoes\ADR-0009:29–35,47` | ✅ |
| DM-02 (⚙ do jogador só abre Membros) | `ux\21…\07-decisoes-abertas.md:11,35`; `ADR-0001:26`; `ADR-0022:27` | ✅ |

**Única divergência encontrada:** o destino do `VoltarLink` da Ajuda vindo de configurações (REV16-01). Todo o resto do inventário `arquivo:linha` que chequei (sprite, shells, `BotaoTema`, guards, CSS de altura) bate com o código em `3a43034`.

## 4 · Demais pontos do foco

- **Taxonomia/barra:** DT-01/DT-02 fiéis ao relato (4 pontos) e executáveis: ordem tema → Ajuda → ⚙ idêntica M/J, sem 6ª aba, sem 4º botão; matriz TB-01…TB-10 cobre Campanha M/J, Ajuda, Membros/Convites/Ajustes, Sua conta, Campanhas e públicas nos dois viewports, com alvo ≥44 (`ds.css:116,378`; `.app-cab .ms-btn` min-width 44, `app.css:53`), `aria-label` por ação/destino e `aria-current` DT-05. A conta de 360 (~144 px ao título: 360 − 16 padding − 4×44 − 4×6 gap, `app.css:47–56`) fecha; o IB1 manda medir e proíbe encolher alvo — correto.
- **«< Mesa»:** regra clara (acima das sub-abas no mestre, acima do kicker no jogador, também carregando/erro; destino `/c/:id/mesa`; anatomia do `VoltarLink`, `app.css:157` mín. 44). Os 7 pontos de inserção do delta §7.5 conferem com os retornos reais (`Campanha.jsx:209,213,226,537,541,686,693,741`). Coerência com DM-02 preservada (jogador ganha o link sem ganhar sub-abas).
- **Rolagem:** documento de referência acionável para o IB5 — modelo «um shell, um viewport, um container», R-01…R-08, correção medida (variante C: `main` rola 777 px em 360 / 666 px em 1280 com cabeçalho fixo) e MED-SCROLL com critério mensurável (último bloco `bottom <= innerHeight`, `window.scrollY===0`, teclado até o fim). A sonda é honesta sobre não ser o app real (`[NV]` iOS/leitor de tela).
- **TO-01…TO-33:** testáveis na maioria (método + esperado + P0/P1; contagem 16 P0/17 P1 confere), exceto os pontos de REV16-03/04/05. Os deltas para `ux\03`, `ux\04…08` (AC-013/016/017/024, P-78…P-81, 310→343), `ux\19…22`, `decisoes\` e `app\web` por `arquivo:linha` são executáveis e não redesenham telas inteiras.
- **Fidelidade:** nada de redesenho além do topo + «< Mesa» + rolagem do AuthShell; escuro padrão e persistência local mantidos (`theme.js:6–34`), sem `prefers-color-scheme` automático.

## 5 · O que não foi verificado

- App rodando com backend/sessão (a rolagem foi conferida por leitura de CSS + sonda do dossier, não reexecutada nesta revisão); aparelho iOS/Android real, teclado virtual e leitor de tela (`[NV]`, como o próprio IB1 declara).
- `ux\25-barra-topo-icones-ui\` (IB2 em andamento, não-commitado) e o probe do IB5 — fora do escopo desta revisão do IB1.
- Linha `Conta.jsx:689` (tela excluída) citada no dossier: conferi `73,243,403,507`; a de 689 não foi aberta — sem impacto no veredito.
- Sugerido, fora do escopo: aplicar REV16-01 também como teste de regressão no IB4 (clicar «Mesa» na Ajuda vindo de Membros e conferir `location.pathname`).

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\00-index.md
 -> Pirâmide revisada (IB1, commit 3a43034)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\index.html:63,69
 -> Sprite: #i-engrenagem x #i-sol (conferência REV16 núcleo)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Ajuda.jsx:21,47-48
 -> REV16-01: texto "Mesa" com href /campanha
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\App.jsx:178-180
 -> Origem da Ajuda gravada incl. aba=campanha
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx:16-30,190,195-207,239-245
 -> BotaoTema, papel no carregamento, header, VoltarLink
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Campanha.jsx:209,213,226,537,541,686,693,741
 -> Pontos do «< Mesa» conferidos contra o delta 7.5
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\auth.css:34,44 + app.css:9,42,64-65,72,86,91,102
 -> Causa e padrão de rolagem; sticky das sub-abas (REV16-03)
```
