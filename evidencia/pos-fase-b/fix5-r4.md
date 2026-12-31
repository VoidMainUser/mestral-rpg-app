# Evidência — FIX5 · Ajustes da revisão R4 (H3 — landing/papéis nos artefatos)

**Card:** FIX5 (`t_1a34f043`) · **Data:** 2026-12-30
**Revisão de origem:** R4 `ux\23-revisoes\R4-H3-landing-artefatos.md` (commit `cb28e9a`) — veredito **AJUSTES**: 3 Bloqueador (`REV5-01…03`), 2 Atrito (`REV5-04…05`), 2 Polimento (`REV5-06…07`).
**HEAD revalidado:** `cb28e9a` (R4; H3 em `8b1e584`, evidência H3 em `19ed544`).
**DESTINO editado (só ele):** `ux\04-wireframes\index.html`, `ux\05-design-system\index.html`, `ux\06-mockups\index.html`, `ux\07-prototipo\index.html`, `ux\08-criterios-aceite.md`, `ux\03-arquitetura-informacao.md`, `evidencia\pos-fase-b\fix5-r4.md` (novo).
**Não tocado:** `app\`, `ux\19-landing\`, `ux\20-landing-ui\`, `ux\23-revisoes\`, docs do M1 (untracked de terceiros `.tmp-p3-pyramid/` e `ux\21-conta-membros/`). `web\` do original nunca lido. Sem `kanban_create`.

## 1 · Resultado: 7/7 corrigidos

| REV | Sev. | O que era | Correção aplicada | Onde (`arquivo:linha` no estado novo) |
|---|---|---|---|---|
| **REV5-01** | Bloqueador | E1 (`ux\04`) e AV-08 (`ux\06`) eram **telas vivas** de setup: «Sua mesa começa aqui», 3 campos, [Criar conta de mestre], `409 → /entrar?motivo=configurada` | Corpo trocado por **1 quadro de redirect** (sem `h1`, sem formulário): «`/primeiro-acesso` · `/setup` — aposentadas (`replace`): 0 contas → `/criar-conta`; ≥ 1 conta → `/entrar`», com `five`/`focus`/`beh` de AC-242 e ponteiro para LN-07. E1 virou `k:'estado'`, `mode:'plain'` (ficha de redirect); AV-08 manteve o id com corpo de redirect | `ux\04:1324-1364` (E1), `ux\04:864` (rastreabilidade), `ux\04:1299` (link da anterior); `ux\06:2974-2996` (AV-08) |
| **REV5-02** | Bloqueador | AC-139 (`08:255`), AC-142 (`08:261`) e P-69 (`08:685`) ainda cobravam o setup aposentado (`?motivo=configurada`, `409 setup_closed`, kicker «Primeiro acesso») | AC-139 → **SUBSTITUÍDO por AC-242…AC-244** + Nota H3 (mesma emenda de AC-052); AC-142 → método sem `configurada` + Nota H3 «some `?motivo=configurada`» (como AC-053); P-69 reescrito como **exercício do redirect** (0 contas → `#/criar-conta`; ≥ 1 → `#/entrar`; `replace`; 0 `h1`/formulário/POST; `?motivo=configurada` sem faixa) citando AC-242/243/245; nota de emenda na §2.1.1 | `ux\08:255` (AC-139), `ux\08:261` (AC-142), `ux\08:685` (P-69), `ux\08:200` (§2.1.1 emenda) |
| **REV5-03** | Bloqueador | DS C29 ensinava o motivo aposentado: «mesa configurada» na lista de usos (`05:4965`) e o estado «aviso · motivo=configurada» (`05:4983-4989`) | Lista de usos agora só «sessão, senha, saiu, e-mail confirmado»; o palco perdeu o estado `configurada` — o cartão de aviso passou a ser o **offline** («Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.»), que já era citado no próprio C29 | `ux\05:4970` (desc), `ux\05:4988-4996` (palco) |
| **REV5-04** | Atrito | `theme-color` ausente nos 4 `<head>` (medido `null`) | `<meta name="theme-color" content="#12100d">` nos 4 heads + troca **junto com `data-tema`** para `#ece3d0` no claro: pré-paint (05/07), toggle do DS (`aplicarTema`), toggle do protótipo (`aplicarTema`), toggle do harness lo-fi (04, `setTemaDoc`) e alternador por quadro do mockup (06, `data-set-tema`) | `ux\04:8,1197-1199`; `ux\05:7,16-21,7328-7330`; `ux\06:7,4522-4524`; `ux\07:7,16-21,3432-3434` |
| **REV5-05** | Atrito | `/documentos` só declarada em `ux\03` (`:170,200,818`); `#/documentos` caía em `#/campanhas` | Desenhada a tela-índice no **wireframe** (E13b) e no **protótipo** (`#/documentos` pública), com o mesmo DOM do app (`app\web\src\screens\Legais.jsx · Documentos`): `h1` «Documentos», 1 frase, 3 cartões (Privacidade · Termos · Licença e créditos) com botão de 48 px e [Voltar para Entrar]; `documentos` entrou na lista de rotas públicas (passa antes do guarda de autenticado) e as 3 páginas legais ganharam o link «Documentos» (como no app). `ux\03` atualizada nas 3 linhas | `ux\04:1771-1821` (E13b), `ux\04:477` (índice); `ux\07:3571` (públicas), `ux\07:7256-7275` (`viewDocumentos`), `ux\07:7290` (`case`), `ux\07:4628` (links em `/licenca`), `ux\07:7249-7251` (links em `/privacidade`/`/termos`); `ux\03:170,200,818` |
| **REV5-06** | Polimento | Boot LN-02 anotado como «lockup do C23» (`04:4770`) | Passou a «esqueleto de boot — lockup de marca (símbolo 96 + «Mestral» 34), **não o splash C23**» | `ux\04:4829` |
| **REV5-07** | Polimento | Cobertura `08:715` sem remeter o setup aposentado | Linha virou «Auth v2 (entrar/criar/recuperar/trocar; setup aposentado → P-74/P-75, AC-242) | P-65–P-69 | AC-107–AC-142» | `ux\08:715` |

**Extra de coerência (mesma classe do REV5-02/03, dentro do DESTINO):** o wireframe ainda listava «mesa configurada» como motivo de `/entrar` em 3 pontos — `ux\04:1375` (E2 `why`), `ux\04:1393` (E2 `beh`) e `ux\04:1703` (E12 «A · motivo»). Removido (a faixa agora só tem sessão/senha/saiu/confirmado, com a nota de que `configurada` não existe mais).

**Decisão registrada (REV5-05):** o índice foi **desenhado** (não retirado da IA) porque o app real tem `/documentos` (`app\web\src\router.js:6,60,97`; `Legais.jsx:35-64`). Alcance igual ao de `/licenca`: **wireframe + protótipo**. O mockup **não** desenha `/licenca` nem `/privacidade`/`/termos` (grep `licenca` em `ux\06` = só `href`; nenhuma tela legal no grupo Auth v2), então `/documentos` segue o mesmo alcance — o mockup ficou com as 103 telas / 206 quadros intactos. Wireframe passou de 86 → **87 telas** (o fallback estático de `data-total-telas` e a `description` foram para 87; em runtime o total é `SCREENS.length`).

## 2 · Revalidação em Chromium (Playwright de `app\e2e`, harness próprio)

Ambiente: `file://` local, Chromium headless; viewports **360×800** e **1280×720**; temas escuro/claro por **clique real** nos controles do documento (e por `localStorage.mestral.tema=claro` + reload para o caminho pré-paint). **0 erro de console / `pageerror`** em todos os passos.

| Artefato | Medição | Resultado |
|---|---|---|
| `ux\04` wireframes | 87 `section.screen`; overflow 360/1280 = 0/0; `#e1` sem `h1` e sem «Sua mesa começa aqui»/«Criar conta de mestre» no frame; `#e13b` com `h1` «Documentos» e 3 cartões por viewport; toggle «Claro» → `theme-color #ece3d0` + `data-wf-tema=claro`; «Escuro» → `#12100d` | OK |
| `ux\06` mockups | 103 `section.mk-tela` (inalterado); overflow 360/1280 = 0/0; `#t-av08` sem `h1`, sem `form`/`input`, sem texto antigo; alternador «Claro» do quadro AV-08 → `theme-color #ece3d0` | OK |
| `ux\05` DS | overflow 360/1280 = 0/0; `motivo=configurada`/«A mesa já está configurada» = **0** no texto do documento; C29 presente; clique no segmento «Claro» → `data-tema=claro` + `#ece3d0`; «Escuro» → `#12100d`; pré-paint com `localStorage=claro` → `#ece3d0` | OK |
| `ux\07` protótipo | `#/documentos` (360 e 1280): `h1` «Documentos» com foco inicial, 3 cartões, links `#/privacidade`/`#/termos`/`#/licenca`/`#/entrar`, **0 controle < 44**, overflow 0; **logado** (demo mestre) também abre `#/documentos` (rota pública, sem redirect); link «Documentos» de `#/privacidade` navega para `#/documentos`; `#/setup` e `#/primeiro-acesso` → `#/entrar` (`replace`, sem texto antigo); `#/entrar?motivo=configurada` → AV-01 normal, **sem faixa**; tema claro por `localStorage` → `theme-color #ece3d0` | OK |

**O que não foi exercitado (como no R4):** ramo **0 contas** do redirect no protótipo (o storage limpo re-semeia contas demo → `setupRequired=false` → mediu-se `#/entrar`; o ramo `0 → #/criar-conta` é `ux\07:3568-3570`, lido, não exercitado com base zerada pelo demo); leitor de tela real, Safari/Firefox, zoom 200%, AA medido de novo (os pares de contraste do C29 offline usam os mesmos tokens já medidos — texto `--cor-texto` sobre `--cor-aviso-fundo`); `/privacidade` e `/termos` no wireframe/mockup (não existem como tela lá, por escopo do H3).

## 3 · Publicação

- Commit deste card: `docs(ux): ajustes da revisao R4 (H3)` — 7 arquivos (6 de `ux\` + esta evidência).
- `git push origin main` (ff) e conferência das **5 URLs** do Pages (`/`, `/ux/04-wireframes/`, `/ux/05-design-system/`, `/ux/06-mockups/`, `/ux/07-prototipo/`) — HTTP 200 e conteúdo novo (ver §5 do comentário do card / metadata `pages_ok`).
- Árvore limpa no escopo; untracked de terceiros preservados (`.tmp-p3-pyramid/`, `ux\21-conta-membros/`).

## SOURCES

- `ux\23-revisoes\R4-H3-landing-artefatos.md` (`cb28e9a`) §2 → REV5-01…07 (evidência e correção mínima)
- `ux\04-wireframes\index.html:1324-1364,1771-1821,4829` · `ux\06-mockups\index.html:2974-2996` → redirect E1/AV-08 + E13b
- `ux\05-design-system\index.html:4970,4988-4996` → C29 sem `configurada`
- `ux\08-criterios-aceite.md:200,255,261,685,715` → AC-139/AC-142/P-69/cobertura
- `ux\03-arquitetura-informacao.md:170,200,818` → `/documentos` índice desenhado
- `app\web\src\router.js:6,60,97` e `app\web\src\screens\Legais.jsx:35-64` (somente leitura) → DOM/rota reais de `/documentos`
- `ux\07-prototipo\index.html:3571,4628,7249-7251,7256-7275,7290` → rota pública e tela
- Chromium/Playwright (`app\e2e\node_modules`) — medições desta evidência
