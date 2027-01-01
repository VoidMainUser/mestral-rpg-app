# Evidência — PT-2 · Frontend do overlay `pt-BR` (EN canônico sempre visível + PT como apoio, busca PT, nota de alteração na Licença)

**Card:** PT-2 (`t_803e1148`) · **Data:** 2026-12-31
**Fonte:** `app\docs\fase-b\traducao-srd\proposta.md` (aprovada pelo dono em 31/12/2026 — §4 formato/UI, §5 regra de não-traduzir, §7 legal CC BY 4.0) + handoffs de PT-1 (`t_4c6ad4c3`, API aditiva `entry.i18n` / `results[].nomePt`) e PT-3 (`t_e4b820cd`, 15 condições traduzidas no overlay real).
**DESTINO editado:** `app\web\src\screens\Biblioteca.jsx`, `app\web\src\screens\Publicas.jsx`, `app\web\src\screens\Legais.jsx`, `app\web\src\styles\app.css`, `app\web\test\pt2-catalogo.test.jsx` (novo), `app\e2e\tests\18-pt2-traducao.spec.mjs` (novo), `evidencia\pos-fase-b\pt2-ui.md` (este arquivo).
**Não tocado:** `app\server\` (nem `catalog\pt-BR\`), `web\` do original (não lido), `ux\`; sem `kanban_create`; commits locais, sem push.

## 1 · Regra de exibição (resumo)

- **Nome canônico EN sempre visível:** na busca o título é `name` (EN, em `lang="en"`) e o `nomePt`, quando existe, entra como apoio entre parênteses — «Prone (Caído)»; na ficha o `h1` é `entry.name` (EN) e o PT vira subtítulo `PT-BR · Nome em português: Caído`. O EN nunca é escondido nem substituído.
- **Texto do SRD:** com `entry.i18n` (nome/descrição/campos), a ficha mostra o cartão **«PT-BR · Tradução de apoio»** com os blocos PT e o original EN num `<details>` **«Ver original em inglês»** (sempre no DOM, `lang="en"`). Sem `entry.i18n` → tela atual («Texto do SRD (inglês)»), sem estado vazio.
- **Campos mecânicos e ids intocados:** rota/slug continuam `/<type>/<index>` canônico EN; a lista e a ficha só leem `entry.name`, `entry.i18n`, `entry.record` como antes; rótulos de blocos PT usam o nome do bloco/item em EN («Ações · Tentacle») e mantêm a chave EN entre parênteses (`higher_level`).
- **Acessibilidade:** EN marcado com `lang="en"` (leitor de tela lê EN e depois o PT, nessa ordem, sem `aria-hidden` no PT e sem regiões duplicadas); `<details>/<summary>` nativo com alvo `min-height: 44px` e foco visível; listas já com 56 px. Só tokens de cor (`var(--cor-*)`) → 2 temas.

## 2 · Componentes/telas alterados

| Arquivo | Mudança |
|---|---|
| `app\web\src\screens\Biblioteca.jsx` | Helpers `normalizaTermo`, `realcar` (destaque `<mark class="cat-realce">` no termo digitado, ignorando caixa/acento, sem alterar o texto original), `ROTULO_CAMPO_PT`, `ROTULO_BLOCO_PT`, `blocosPt(entry)` (monta blocos PT a partir de `entry.i18n`: `descricaoPt` → «Descrição (PT-BR)»; `campos` escalares → rótulo EN + chave; `campos` `array[i].desc|description` → bloco + nome do item). **Catálogo:** meta/placeholder/notas/estado vazio passam a dizer que a busca aceita EN e PT (placeholder: «Nome em inglês (ex.: goblin, fireball) ou termo em português (ex.: bola de fogo, caído)» — o regex `/Nome em inglês/` dos specs 07/08 continua casando); resultado da busca: `name` EN (`lang="en"`) + ` (nomePt)` quando `nomePt` não é nulo, com destaque nos dois; `summary` e rota inalterados. **RegistroCatalogo:** `h1` EN com `lang="en"`; subtítulo `PT-BR` + `nomePt` quando há; cartão «PT-BR · Tradução de apoio» com blocos PT + `<details>` «Ver original em inglês» (+) crédito/link da Licença; fallback = cartão EN atual com `lang="en"`. Corrigido de passagem em `textoSrd`: inclui `record.description` (condições usam `description`; antes caía no `JSON.stringify` cru como "texto EN"). |
| `app\web\src\screens\Publicas.jsx` (`Licenca`) | Crédito atual preservado literalmente; URLs da licença viram links reais (`<a>` para `licenseUrl` e `licenseLegalUrl`, `target="_blank" rel="noopener noreferrer"`); **novo cartão «Alterações ao SRD (CC BY 4.0)»** com a indicação de alteração exigida: descrições/resumos traduzidos e adaptados para PT-BR como apoio de leitura, nomes canônicos e campos mecânicos em inglês, snapshot original intacto ao lado do overlay, e «onde ainda não há tradução, o texto aparece só em inglês»; frase fixa de «Marcas e afiliação» atualizada (antes dizia só que o texto ficava em inglês); nenhum logo/imagem. |
| `app\web\src\screens\Legais.jsx` (Termos §4) | Passa a mencionar a tradução parcial como apoio (nomes canônicos e campos mecânicos em inglês) e a indicação da alteração na Licença. |
| `app\web\src\styles\app.css` | Bloco `/* PT-2 — overlay pt-BR */` (só tokens): `.cat-nome-pt`, `.cat-nome-pt-linha`, `.cat-selo-pt`, `.cat-pt__bloco`, `.cat-pt__rotulo`, `.cat-origem` (+ `> summary` `min-height:44px` + foco), `.cat-realce`. Nenhum hex novo. |

Onde mais o catálogo aparece: `grep /api/catalog` em `app\web\src` → só `Biblioteca.jsx` e `Publicas.jsx` (Licença). «Minha biblioteca»/NPCs são conteúdo do usuário (regra §5.4: não traduzir) — não tocados.

## 3 · Busca PT + EN e destaque

- O cliente continua chamando `GET /api/catalog/search?q=…&type=…&limit=50`; o índice do servidor (PT-1) casa EN+PT e devolve `name` (EN) + `nomePt` (null|string). A lista mostra os dois nomes e `<mark class="cat-realce">` destaca o termo digitado (normalizado sem acento/caixa) em cada nome; termo com <2 caracteres não destaca; acento/caixa do texto exibido são preservados.
- Verificado de verdade contra o overlay real (15 condições do PT-3): `caido` → **Prone (Caído)** (marca em «Caído»); `prone` → marca em «Prone», sem marca no PT; `cego` → **Blinded (Cego)**; `fireball` (sem tradução) → **Fireball**, sem parênteses e ficha sem cartão PT.

## 4 · Testes — execução real

- **Unit/web:** `cd app\web && npm test` → **21 arquivos · 215/215** (baseline 20/207 + 8 em `test/pt2-catalogo.test.jsx`), Vitest 5.1.2.
  `test/pt2-catalogo.test.jsx`: busca EN+PT (EN em `lang="en"`, PT entre parênteses, `mark` no termo EN e no PT, slug canônico preservado); item sem tradução só EN; ficha com PT (h1 EN + subtítulo PT-BR, cartão PT, `<details>` «Ver original em inglês» com EN no DOM, crédito/link); ficha sem PT (cartão EN, sem `.cat-pt`, sem «Ver original em inglês», texto vindo de `description`, não JSON); monstro com `campos['actions[0].desc']` → rótulo «Ações · Tentacle» e mecânica EN (CA 17/PV 150) intacta; Licença (crédito literal, h2 «Alterações ao SRD (CC BY 4.0)», texto de alteração, hrefs CC BY 4.0 + legalcode, 0 `img/picture/image`); Termos §4; contrato CSS (44 px no summary, `--cor-primaria-suave` no realce, 0 hex no bloco).
- **E2E (novo `18-pt2-traducao.spec.mjs`, servidor real + web buildada, 2 projetos):** spec isolado → **8/8 em 19,6–20,1 s**. Fluxo real: buscar `caido` → «Prone (Caído)» com `mark`, trocar para tema claro e continuar legível, abrir a ficha → `h1` «Prone», subtítulo `PT-BR` + «Caído», cartão «Tradução de apoio» com o texto da condição do PT-3 («Enquanto você está com a condição Caído… **Movimento restrito.**»), `<details>` «Ver original em inglês» com o texto EN legível («While you have the Prone condition…», não JSON), abrir o `<details>`, link `/licenca`, summary com 44 px; Fireball só EN na lista e na ficha (0 `.cat-pt`, 0 «Ver original em inglês»); `cego` → Blinded (Cego) com `mark`; `/licenca` (crédito literal + «Alterações ao SRD (CC BY 4.0)» + links CC BY 4.0/legalcode + 0 `img` em `main`) e `/termos` §4. `expectNoHorizontalOverflow` em todos os passos.
- **Medições (spec 18, `console.log PT2`):** desktop 1280 — `summary` 44 px (x 217, w 846), subtítulo PT (x 200, w 880, h 24), overflow 0, tema `claro`; mobile 360 — `summary` 44 px (x 33, w 294), subtítulo PT (x 16, w 328, h 24), overflow 0, tema `claro`.
- **Suíte E2E completa:** `cd app\e2e && npm test` → **164 passed (82 testes × 2 projetos), 0 falhas, 15,0 min** (baseline 156 + 8 do novo 18-pt2-traducao; inclui 07-biblioteca fora do meu diff).

## 5 · O que NÃO verifiquei / pendências

- **Leitor de tela real (NVDA/VoiceOver):** não executado — garantido só por marcação (`lang="en"` no nome e nos blocos EN, ordem DOM EN→PT, `<details>` nativo, sem `aria-hidden` no PT). Contraste foi conferido por tokens (primária `#f0b24a`/`#82540a` sobre superfícies; realce `--cor-primaria-suave` + `--cor-texto`), não por medição automática de razão.
- **Navegadores:** só Chromium (projetos 1280×720 e 360×800); Safari/iOS/Android/zoom 200%/alto contraste não testados.
- **Imagens/prints:** não gerados (medições acima são de DOM/`getBoundingClientRect`); sem logo/marca na Licença (0 `img/picture/svg image`, só texto nominativo de licença).
- **Pendência fora do meu destino (app\server, SOMENTE LEITURA):** `app\server\src\catalog-license.js` → `SRD_MODIFICATIONS` ainda diz «nenhum texto do SRD foi traduzido ou alterado» (stale desde o PT-3). A página `/licenca` agora **não** renderiza esse campo `modifications` (ele contradiz o overlay real) e exibe a seção própria «Alterações ao SRD (CC BY 4.0)»; quando o servidor atualizar `SRD_MODIFICATIONS`, vale passar a mostrar `dados.modifications` (ou alinhar o texto). **Não toquei `app\server\`.**
- `app\server\src\catalog-i18n.test.js` (PT-1 fase 0, 2 asserts esperando overlay vazio) continuam falhando por causa do PT-3 — fora do meu lane (não rodei nem alterei `app\server`).
- Preferência local «exibir traduções» (chave no aparelho, sugerida na proposta §4) **não** foi implementada: o overlay é exibido sempre que há tradução (sem dependência extra de estado); fica registrado como opção futura.

## 6 · Fechamento

Um commit local (sem push): `feat(web): overlay pt-BR no catalogo (EN + PT) e nota de traducao na Licenca`. `git status` limpo para os meus arquivos.
