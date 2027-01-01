# PT-4 · Revisão da fase 1 da tradução PT-BR — overlay (PT-1), condições (PT-3) e UI/Licença (PT-2)

- **Card:** PT-4 (`t_ba66c1e6`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase1.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `c441e3fb889bd06230b249f05eb8d7afb9393126` — «feat(web): overlay pt-BR no catalogo (EN + PT) e nota de traducao na Licenca» (PT-2), pai `b81b2d5`. É o HEAD no início e no fim da conferência; o commit desta revisão é o único que vem depois (§6).
- **Objeto (3 commits):** `1efa5c2` (PT-1, infra + API + busca), `37dc6a0` (PT-3, 15 condições), `c441e3f` (PT-2, UI/Licença). Diff `014032d..c441e3f` em `app\server\`, `app\web\`, `app\e2e\`, `app\server\catalog\pt-BR\` e `app\docs\fase-b\contrato-api.md`; snapshot e `manifest.json` **não** aparecem no diff (`git diff 014032d..HEAD -- app/server/catalog/srd-5.2.1.json app/server/catalog/manifest.json` = vazio; último commit neles: `a9190d7`).
- **Método:** leitura de `proposta.md`, das evidências de PT-1/PT-3/PT-2 e dos 3 diffs; **hash próprio** do snapshot; **script próprio** de invariantes (15 condições EN×PT: ids, números, dados, `**`, linhas, termos proibidos); **probes** em `node -e` sobre `catalog.js` real (busca, merge, deep-equal); `node scripts/catalog-ptbr.mjs`; `cd app\server && npm test`; `cd app\web && npm test`; `E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` (8/8, 17,1 s); **sonda Chromium** do `<summary>` com `display:flex` × `list-item`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`.

---

## 1 · Veredito: **AJUSTES**

**0 Bloqueadores · 4 Atritos · 4 Polimentos.**

O produto e o conteúdo passam: **15/15 condições traduzidas e fiéis** (0 erro grave, 0 campo mecânico tocado, snapshot byte a byte intocado), overlay em arquivo separado com hash próprio e degradação para EN (nunca 503), API aditiva (EN sempre presente) + busca EN+PT, UI com o nome canônico EN sempre visível e o PT como apoio, Licença com crédito literal + indicação de alteração + links reais CC BY 4.0 e sem logos. O que segura o APROVADO são **4 pendências de fechamento** — nenhuma no texto traduzido nem no produto da UI: a suíte do servidor está **vermelha no HEAD** por 2 asserts da fase 0 (REV15-01), o `SRD_MODIFICATIONS` da API ainda diz que **nada** foi traduzido (REV15-02), o lint de invariantes da proposta §6.3 **não existe** e não está no CI (REV15-03), e a preferência local «exibir traduções» da proposta §4/§10 **não foi implementada** (REV15-04). Os 4 polimentos são de UI/editorial (REV15-05…08).

---

## 2 · Achados `REV15-xx`

### REV15-01 · Atrito · dono: servidor (testes do PT-1)
**O que falta:** `cd app\server && npm test` → **216/218, 2 falhas**, ambas em `app\server\test\catalog-i18n.test.js`:
- `:129` `expect(loaded.overlay.entries.size).toBe(0)` → recebe `15`; idem `:134` (`catalogOverlayInfo().entries`), `:142` (`overlayManifest.entries`) e `:152` (`strict.entries.size`) no teste «overlay real valida, tem 0 entradas…» (o `describe` `:119` ainda diz «fase 0: sem conteúdo traduzido»).
- `:182` `expect(Object.hasOwn(prone, 'i18n')).toBe(false)` → `prone` agora tem `i18n` (`nomePt: 'Caído'`).

**Por que atrito:** não é regressão de mecânica (o overlay real valida em `:127-128`, antes do assert), mas o HEAD fica com a suíte vermelha e o job `test-server` do CI (`.github/workflows/ci.yml:59-61`) reprova no próximo push. PT-3 registrou as 2 falhas como fora do lane; ninguém as atualizou.
**Correção mínima:** no 1º teste trocar os 4 asserts para `15` (ou `Object.keys(overlay.entries).length` lido do arquivo) e o título do `describe`; no 2º, afirmar o merge esperado em `prone` (`expect(prone.i18n).toMatchObject({ locale: 'pt-BR', nomePt: 'Caído' })` + `prone.name === 'Prone'`) e manter o assert de ausência de `i18n` no `fireball` (`:177-179`, que continua válido).

### REV15-02 · Atrito · dono: servidor (`catalog-license.js`) + web (`Licenca`)
**O que falta:** `app\server\src\catalog-license.js:8-9` (`SRD_MODIFICATIONS`) ainda diz «**nenhum texto do SRD foi traduzido ou alterado**», e `GET /api/catalog/license` devolve esse texto em `modifications` (`:27`) — hoje é falso: o overlay tem 15 condições traduzidas. A proposta §7 (`proposta.md:179-180`) e §10 (`:222`) exigem alterar `SRD_MODIFICATIONS` e fazer a página renderizar `dados.modifications`; §9 (`:208`) lista isso como item de aceite da CC BY 4.0. PT-2 contornou na UI com um cartão próprio (`app\web\src\screens\Publicas.jsx:359-363`) e **não** renderiza `dados.modifications` (grep em `app\web\src` = 0 ocorrências), então o campo contraditório sobrevive na API — e o teste do PT-2 fixa o texto stale no fixture (`app\web\test\pt2-catalogo.test.jsx:235`).
**Por que atrito:** a página `/licenca` cumpre a CC BY 4.0, mas a API de licença publica uma afirmação incorreta sobre modificação (e o próprio texto «o texto fica em inglês» foi removido da página).
**Correção mínima:** novo texto em `catalog-license.js:8-9` (ex.: «As descrições foram parcialmente traduzidas para PT-BR a partir do inglês do SRD 5.2.1; os nomes canônicos e os campos mecânicos permanecem em inglês. O snapshot original é mantido intacto ao lado do overlay de tradução.»); em `Publicas.jsx:359-363`, exibir `dados.modifications` (com o texto próprio como fallback) e atualizar o fixture `:235`.

### REV15-03 · Atrito · dono: servidor (PT-1)
**O que falta:** o lint de invariantes da proposta §6.3 (`proposta.md:165-168`) não existe em lugar nenhum: `app\server\scripts\catalog-ptbr.mjs` (104 linhas) só valida header/manifesto/hash/ids/chaves/caminhos/valores e a presença de `glossario.json`/`nomes-canonicos-EN.json`; **não** há checagem do multiconjunto de dados/números EN ⊆ PT, de nomes canônicos EN no PT nem de `termosProibidosNoPt`; e o script não está em `package.json` nem no CI (`ci.yml` roda só `npm test -w server`/`-w web`, build e e2e).
**Por que atrito:** a mitigação do risco «tradução altera regra (dado, CD, alcance)» (`proposta.md:203`) fica só manual. Na fase 1 eu conferi à mão (15/15 números idênticos, 0 termo proibido), mas as fases 2–5 (≈130 mil palavras) dependem desse portão.
**Correção mínima:** `scripts/i18n-lint.mjs` (ou `catalog-ptbr.mjs --invariants`): para cada id do overlay, `Counter` de `\d+d\d+(kh|kl)?\d*` e de `\d+` do EN ⊆ PT; nomes de `nomes-canonicos-EN.json` proibidos no PT quando fora de `nomePtAprovado`; `termosProibidosNoPt` por `\b`; falha em texto vazio. Ligar num script npm e num passo do `ci.yml`.

### REV15-04 · Atrito · dono: web (PT-2) / decisão do dono
**O que falta:** a «preferência local «exibir traduções» (padrão ligada quando o overlay existe), guardada no aparelho como o tema» (`proposta.md:120`; item 3 da fase 1 em `:221`) não foi implementada — PT-2 a registrou como «opção futura». `Biblioteca.jsx` não tem estado/toggle nem leitura de `localStorage` para isso (grep = 0).
**Por que atrito:** é item aprovado da fase 1; hoje o PT aparece sempre que há tradução (o que atende «PT como apoio»), mas o controle prometido ao usuário não existe.
**Correção mínima:** controle «Exibir traduções» em `Catalogo`/`RegistroCatalogo` com chave em `localStorage` (padrão ligado) — desligado, a ficha usa o cartão EN atual e a lista omite `(nomePt)`; **ou** o dono registra explicitamente o adiamento da proposta.

### REV15-05 · Polimento · dono: web (PT-2)
**O que falta:** `.cat-origem > summary{ display: flex; … }` (`app\web\src\styles\app.css:336`) elimina o marcador nativo de abrir/fechar do `<details>` (o triângulo `::marker` só é gerado em `display: list-item`). Sonda própria em Chromium com o mesmo CSS: no `<summary>` nativo o texto começa **16,9 px** à direita da borda; com `display:flex` o delta é **0 px** — some qualquer sinal visual de que «Ver original em inglês» abre/fecha (o alvo de 44 px, o foco e o clique continuam; o spec 18 passa).
**Correção mínima:** `display: list-item` no `summary` (mantendo `min-height:44px`; com `list-item` a sonda mediu 44 px de altura e o delta de 16,9 px de volta) **ou** manter o flex e desenhar seta própria (`::after` com rotação em `details[open]`).

### REV15-06 · Polimento · dono: conteúdo/glossário (PT-3)
**O que falta:** a condição `exhaustion` recebe `nomePt: "Exaustão"` (`app\server\catalog\pt-BR\catalog.pt-BR.json:20`), mas a ficha/ruleset usa `label: 'Exausto'` (`app\server\src\rulesets\dnd5e-2024\srd.js:53`); é a **única** divergência de nome entre as 15 (as outras 14 batem com `CONDITIONS[].label`). O glossário não tem entrada `exhaustion` (`glossario.json:15-39`), então a decisão não está registrada.
**Correção mínima:** escolher um dos dois (mais natural «Exaustão», substantivo como o EN) e alinhar o outro lado; se for decisão nova, entrar no `glossario.json` no mesmo commit (regra `regras.consistencia`).

### REV15-07 · Polimento · dono: conteúdo/glossário (PT-3)
**O que falta:** concordância em `conditions/grappled`: «a menos que você seja Minúsculo ou pelo menos **duas categorias menor**» (`catalog.pt-BR.json:29`) → «duas categorias **menores**» (ou «duas categorias abaixo»). É o único deslize gramatical que encontrei nas 15. Ainda no mesmo item, preferência: em `charmed` «nem **atingi-lo** com habilidades ou efeitos mágicos» (`:13`) troca «target the charmer» por «hit»; «nem torná-lo alvo de…» é o mais fiel (não é erro).
**Correção mínima:** «menor» → «menores» em `grappled`; em `charmed`, opcionalmente «nem torná-lo alvo de habilidades ou efeitos mágicos que causem dano».

### REV15-08 · Polimento · dono: conteúdo/glossário (ficha × catálogo)
**O que falta:** os resumos do ruleset usam «**salvaguardas**» (`app\server\src\rulesets\dnd5e-2024\srd.js:79,99,104,109,151`), enquanto o glossário fixo (`proposta.md:131`; `glossario.json:16`) manda «saving throw → **teste de resistência**» e o overlay segue o glossário (12 ocorrências, 0 «salvaguarda»). O app fala as duas línguas para o mesmo termo: a ficha diz «falha em salvaguardas de Força e Destreza», o catálogo diz «falha automaticamente em testes de resistência de Força e Destreza».
**Correção mínima:** na próxima passada editorial, alinhar os 5 resumos ao glossário (ou registrar a exceção no `glossario.json`); não é regressão desta fase.

---

## 3 · Checklist

### 3.1 Integridade do snapshot e do overlay
| Item | Estado | Evidência |
|---|---|---|
| `srd-5.2.1.json` intocado (hash/boot ok) | ☑ | sha256 próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 bytes; `git diff 014032d..HEAD` nele e em `manifest.json` = vazio (último commit `a9190d7`); `catalog-ptbr.mjs` → «snapshot 20cab21f9836… intacto» |
| Overlay é arquivo separado | ☑ | `app\server\catalog\pt-BR\catalog.pt-BR.json` (8.591 bytes, sha256 `7e8850543820…` = `manifest.pt-BR.json:5-7`), `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json`; carregado por `src\catalog-i18n.js:290-318`, fora do caminho do hash do snapshot |
| Overlay ausente/inválido → só EN, nunca 503 | ☑ | `loadCatalogOverlay` não lança (`catalog-i18n.js:290-318`); `catalog-i18n.test.js:193-224, :367-544, :700-724` passam (o HEAD só falha nos 2 asserts do REV15-01) |
| ids só existentes (15/15) | ☑ | script próprio: snapshot `conditions` 15 índices × overlay 15 chaves `conditions/<index>`; diferença simétrica vazia |
| Nenhum campo mecânico alterado | ☑ | overlay só tem `nomePt` + `descricaoPt` (`catalog-i18n.js:145-180` recusa o resto); probe: `getCatalogEntry('conditions', x)` sem `i18n` = **deep-equal 15/15** ao registro do snapshot; registro do índice sem `i18n` (não mutado); `entry.record` da rota = snapshot puro (`catalog.route.js:86-99`) |
| Glossário fixo versionado conforme a proposta | ☑ | `glossario.json` com as **23** linhas da tabela §5.1 (contagens iguais: saving throw 910=522+388, advantage 260, disadvantage 91, spell slot 186, AC 30, DC 509, HP 283, proficiência 1095/34, ação 2378, ação bônus 129, reação 51, truque 96, condição 1272), `termosProibidosNoPt`, `regras` (fonte EN, mecânica EN, pés, texto do usuário); `nomes-canonicos-EN.json` com os **10** nomes de §5.2 + `nomePtAprovado:{}`; teste `catalog-i18n.test.js:155-173` passa |

### 3.2 API e busca
| Item | Estado | Evidência |
|---|---|---|
| Aditivo — EN sempre presente | ☑ | `GET /entries` → `entry.{name,record}` = snapshot + `entry.i18n` (`null` ou `{locale, nomePt?, descricaoPt?, campos?}`) (`catalog.route.js:83-100`); `GET /search` → `results[].nomePt` (string\|null) e `name` EN (`catalog.js:402-407`); `types`/`license` inalterados |
| Busca EN+PT funciona | ☑ | probes reais: `caido` → `conditions/prone: Prone (Caído)` 1º; `cego` → `blinded: Blinded (Cego)` 1º; `bola de fogo` → `spells/fireball` 1º; `prone` → `prone` 1º (nome EN 0–2 vence PT 3–5, `catalog.js:269-282`); texto PT: `testes de resistencia` → 5 condições, `nao pode se mover` → `frightened`; EN `Movement` segue achando 81 |
| Fallback sem tradução ok | ☑ | `getCatalogEntry('spells','fireball')` sem `i18n`; rota devolve `i18n: null` e `record` EN (`catalog-i18n.test.js:602-615`); e2e 18 (`:74-94`): Fireball só EN na lista e na ficha, sem bloco PT |
| Contrato atualizado | ☑ | `app\docs\fase-b\contrato-api.md:78,80,83` (§2.4): `nomePt` no search, `i18n` no entry, nota do overlay; as referências de linha (`catalog.route.js:43-65`, `:75-101`, `:103-109`) conferem com o arquivo no HEAD (110 linhas) |

### 3.3 Conteúdo das condições (PT-3) — **15/15**
- **Cobertura:** 15 de 15 condições do SRD (`blinded, charmed, deafened, exhaustion, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious`), sem faltar nem sobrar; todas com `nomePt` + `descricaoPt`.
- **Amostra auditada: 100% (15/15), não amostra.** Método: script próprio imprimindo EN do snapshot × PT do overlay lado a lado por condição + comparação de (a) multiconjunto de números, (b) expressões de dado, (c) contagem de `**` e de quebras de linha, (d) termos proibidos; depois leitura própria, sentença a sentença, contra o glossário e a lista canônica.
- **Resultado:** 15/15 fiéis ao EN. 0 expressão de dado (o recorte não tem dados); números idênticos em **15/15** (exhaustion 8=8: 1,6,20,20,2,5,1,0; grappled 3=3: 0,0,1; paralyzed 3=3: 0,0,5; petrified 2=2; prone 2=2: 0,5; restrained 2=2; unconscious 3=3: 0,0,5); `**` iguais em 15/15; 0 ocorrência de `saving throw`/`spell slot`/`advantage`/`disadvantage` no PT; glossário respeitado (vantagem/desvantagem, teste de resistência, condição, deslocamento, ação bônus, reação, concentração, descanso longo, acerto crítico; CD/CA/PV só onde cabia); 0 nome canônico EN relevante neste recorte; **as 2 anomalias do EN foram preservadas**: `petrified` repete os 3 blocos «Testes de resistência afetados / Resiste a dano / Imunidade a veneno» (`catalog.pt-BR.json:45`) e `unconscious` mantém o `**` aberto «**Ao fim desta condição, você permanece Caído.» (`:65`).
- **Erros graves: nenhum.** Observações editoriais viraram polimento (REV15-06, REV15-07, REV15-08).
- **Observação de escopo (não é achado):** a proposta §10 (`:223`) descreve a **fase 1 com 67 registros** (15 condições + 18 perícias + 8 masteries + 17 feats + 9 species); o recorte destes cards é «condições (PT-3)» e entrega 15/15 — os outros 52 não estão no overlay (nem foram pedidos). Fica registrado para o dono saber que a «fase 1» da proposta ainda não fechou.

| # | Condição | `nomePt` | Fidelidade ao EN | Números/dados EN=PT | Observação |
|---|---|---|---|---|---|
| 1 | `blinded` | Cego | ok | 0=0 | — |
| 2 | `charmed` | Enfeitiçado | ok | 0=0 | «atingi-lo» × «target the charmer» (REV15-07, preferência) |
| 3 | `deafened` | Surdo | ok | 0=0 | — |
| 4 | `exhaustion` | Exaustão | ok | 8=8 | `nomePt` ≠ ficha «Exausto» (REV15-06) |
| 5 | `frightened` | Amedrontado | ok | 0=0 | — |
| 6 | `grappled` | Agarrado | ok | 3=3 | concordância «duas categorias menor» (REV15-07) |
| 7 | `incapacitated` | Incapacitado | ok | 0=0 | — |
| 8 | `invisible` | Invisível | ok | 0=0 | — |
| 9 | `paralyzed` | Paralisado | ok | 3=3 | — |
| 10 | `petrified` | Petrificado | ok | 2=2 | repetição do EN preservada |
| 11 | `poisoned` | Envenenado | ok | 0=0 | — |
| 12 | `prone` | Caído | ok | 2=2 | — |
| 13 | `restrained` | Impedido | ok | 2=2 | — |
| 14 | `stunned` | Atordoado | ok | 0=0 | — |
| 15 | `unconscious` | Inconsciente | ok | 3=3 | `**` aberto do EN preservado |

### 3.4 UI (PT-2)
| Item | Estado | Evidência |
|---|---|---|
| Nome canônico EN sempre visível, não escondido | ☑ | lista: `<span lang="en">{reg.name}</span>` + ` (nomePt)` (`app\web\src\screens\Biblioteca.jsx:288-289`); ficha: `h1` = `entry.name` com `lang="en"` (`:353`), PT no subtítulo «PT-BR Nome em português: Caído» (`:355`); item sem tradução fica só EN (e2e `:74-94`) |
| PT como apoio | ☑ | cartão «PT-BR · Tradução de apoio» (`:369-383`) com blocos PT (rótulo EN + chave, ex. «Nível superior (higher_level)», «Ações · Tentacle» — `blocosPt` `:182-198`) e original EN em `<details>` «Ver original em inglês» (`:378-381`, `lang="en"`, sempre no DOM); rota/slug seguem `/<type>/<index>` canônico EN (e2e `:32`) |
| Acessível — leitor de tela, aria | ◻ parcial | marcação correta: `lang="en"` no `h1`, no nome da lista e no bloco EN; `<details>/<summary>` nativo; sem `aria-hidden` no PT; foco visível (`app.css:337`, `:435`); ordem DOM EN→PT. **NV:** leitor de tela real não executado (PT-2 declarou o mesmo) |
| 2 temas | ☑ | só tokens (`app.css:329-338`, 0 hex no bloco; `--cor-primaria-suave`/`--cor-linha-forte`/`--cor-foco`/`--cor-primaria` existem nos 2 temas — `ds.css:17-37` e `:149-169`); e2e roda no tema padrão (escuro) e mede no claro — 8/8 |
| 360/1280 | ☑ | minha corrida do spec 18 (2 projetos): 1280 → `h1` x200 w880, subtítulo PT x200 w880 h24, `summary` x217 w846 **h44**; 360 → `h1` x16 w328, PT x16 w328 h24, `summary` x33 w294 **h44**; `overflow: 0` nos dois |
| 44 px | ☑ | `summary` 44 px medido nos 2 viewports; `min-height:44px` (`app.css:336`); linhas da lista herdam 56 px (`.ms-lista__linha`, `ds.css:578`) |
| Busca PT | ☑ | placeholder «Nome em inglês (ex.: goblin, fireball) ou termo em português (ex.: bola de fogo, caído)» (`:235`); resultado «Prone (Caído)» com `<mark class="cat-realce">` no termo digitado ignorando caixa/acento (`realcar` `:132-161`); e2e `:16-72` (`caido` → Prone (Caído), `mark` «Caído»), `:96-106` (`cego` → Blinded (Cego)) |
| Página Licença: crédito + alteração + link CC BY 4.0, sem logos | ☑ (com REV15-02) | `Publicas.jsx:355-363`: crédito literal mantido, links reais `licenseUrl`/`licenseLegalUrl` (`target="_blank" rel="noopener noreferrer"`), cartão «Alterações ao SRD (CC BY 4.0)» com a indicação de tradução/adaptação, «nomes canônicos e campos mecânicos permanecem em inglês», «onde ainda não há tradução, o texto aparece só em inglês»; 0 `img`; Termos §4 (`Legais.jsx:150`) menciona a tradução parcial; e2e `:108-133` |
| Testes | ☑ | web `21 arquivos · 215/215` (+8 em `test/pt2-catalogo.test.jsx`); e2e novo `18-pt2-traducao` **8/8 em 17,1 s** (minha corrida); suíte e2e completa declarada 164 passed — **não reexecutei** |

---

## 4 · Testes e medições — rodados de verdade (HEAD `c441e3f`)

| Suíte | Comando | Resultado |
|---|---|---|
| Servidor (Vitest) | `cd app\server && npm test` | **30/31 arquivos · 216/218** — 2 falhas stale do PT-1 (`catalog-i18n.test.js:129,182`) = REV15-01 (8,3 s) |
| Web (Vitest/jsdom) | `cd app\web && npm test` | **21 arquivos · 215/215** (5,7 s) |
| Validador do overlay | `cd app\server && node scripts/catalog-ptbr.mjs` | `overlay valido: 15 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` |
| E2E `18-pt2-traducao` | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **8 passed em 17,1 s**; `PT2 {...}` 1280/360: `alturaSummary 44`, `overflow 0`, tema `claro` |
| Snapshot | hash próprio (Python) | `20cab21f…` · 1.966.533 bytes (idêntico ao pin) |
| Invariantes EN×PT | script próprio | 15/15 números iguais, 0 dado, `**` iguais em 15/15, 0 termo proibido |
| Mecânica deep-equal | probe `node -e` | 15/15 sem `i18n` = registro do snapshot; registro do índice sem `i18n` |
| Busca | probe `node -e` | `caido`, `cego`, `bola de fogo`, `prone`, `testes de resistencia` (resultados em 3.2) |
| `<summary>` marcador | sonda Chromium (data URL) | `list-item` delta do texto 16,9 px (marcador presente) × `flex` delta 0 px (sem marcador) → REV15-05 |

---

## 5 · O que não verifiquei e observações

- **Suíte e2e completa** (164 passed declarados no PT-2): não reexecutei (≈15 min).
- **Leitor de tela real** (NVDA/VoiceOver), Safari/iOS/Android, zoom 200 %, alto contraste: não testados (PT-2 declarou o mesmo); aria conferido só por marcação.
- **Contraste por razão:** não medido (só tokens; conferi que os tokens existem nos 2 temas).
- **Fases 2–5 / 67 registros da fase 1 da proposta:** fora deste recorte (o overlay tem as 15 condições).
- **`web\` do original:** não lido.
- **Obs.:** `.cat-origem` fecha o `<details>` por padrão — o original EN está no DOM mas oculto até o clique (a proposta pede «recolhível, sempre presente»; ok).

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `c441e3fb889bd06230b249f05eb8d7afb9393126` (`feat(web): overlay pt-BR no catalogo (EN + PT) e nota de traducao na Licenca`); pai `b81b2d5`.
- **Números:** server **216/218** (2 falhas stale = REV15-01); web **215/215** (21 arquivos); e2e `18-pt2-traducao` **8/8** (17,1 s); overlay **15/15** entradas válidas; snapshot **20cab21f…** intacto; busca EN+PT ok; invariantes 15/15.
- **Commit desta revisão:** `docs(review): revisao da fase 1 da traducao PT-BR` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).
- **`git status`:** limpo ao fim.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §4 formato/UI (:110-121), §5 glossário/não-traduzir (:127-157), §6 lint/testes (:161-170), §7 legal (:174-183), §10 fase 1 (:214-224)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :7-66 as 15 condições (nomePt + descricaoPt); :20 exhaustion; :29 grappled; :13 charmed; :45 petrified; :65 unconscious
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :15-39 os 23 termos; :40 termosProibidosNoPt; :41-44 naoTraduzir
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha256/bytes/entries 15/sourceSnapshotSha256
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> :30 chaves; :40-56 caminhos de prosa; :145-180 validação da entrada; :290-318 loader tolerante; :322-325 applyOverlayEntry
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :126-156 loadCatalog + overlay; :187-227 índice PT; :269-282 pontuação; :341-415 search; :418-428 getCatalogEntry
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\catalog.route.js
 -> :43-65 search; :75-101 entries (+i18n); :103-109 license
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-license.js
 -> :8-9 SRD_MODIFICATIONS stale (REV15-02); :27 modifications na resposta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\rulesets\dnd5e-2024\srd.js
 -> :53 label 'Exausto' (REV15-06); :79,99,104,109,151 'salvaguardas' (REV15-08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :119-153 e :175-190 os 2 testes stale (REV15-01: :129,134,142,152,182)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\catalog-ptbr.mjs
 -> :53-95 só schema/hash/glossário — sem invariantes de texto (REV15-03)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\ci.yml
 -> :59-61 test-server; :81-83 test-web; sem passo de lint i18n (REV15-03)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> :78,80,83 §2.4 com nomePt/i18n/nota do overlay
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :114 textoSrd inclui description; :126-161 realcar; :182-198 blocosPt; :288-289 lista; :353-390 ficha
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Publicas.jsx
 -> :355-363 crédito + links + «Alterações ao SRD (CC BY 4.0)»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Legais.jsx
 -> :150 Termos §4
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :329-338 bloco PT-2; :336 summary display:flex (REV15-05)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\pt2-catalogo.test.jsx
 -> :235 fixture com modifications stale (REV15-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :16-72 busca PT/ficha; :74-94 só EN; :96-106 cego; :108-133 Licença/Termos
```
