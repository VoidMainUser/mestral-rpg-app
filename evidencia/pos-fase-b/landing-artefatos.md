# Evidência — H3 · Landing `/` e modelo de papéis nos artefatos (wireframes, mockups, protótipo, DS, IA, critérios)

**Card:** H3 (consome H1 `ux\19-landing\` e H2 `ux\20-landing-ui\`, FIX4 `2c56d0f`) · **Data:** 2026-12-30
**Escopo:** `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo` (index + READMEs), `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md` e esta evidência. **Sem redesenho:** a landing, os 8 tokens, os 7 componentes ativos (C51, C52, C54–C58; **C53 retirado — LA-10**), a copy e os critérios `LA-01…LA-40` vêm de H1/H2; o que mudou foi a transferência para os artefatos, os critérios e a medição de cada um. **`app\` não foi tocado** (o U6 implementa). **Original nunca lido** (`C:\Users\jonna\Documents\mestral-rpg-app\web` proibido). Sem `kanban_create`.
**Fonte da UI:** H2 **FIX4** (commit `2c56d0f`, revisão R3) — 8 tokens (só px, sem `--land-prova-alt`), `.ms-land*` = C51, C52, C54, C55, C56, C57 e C58, **sem seção de prova ilustrativa** (LA-10), copy do H1 FIX2 (`A mesa do seu grupo de D&D 5e 2024, no celular: …`; blocos 2 e 3 literais), prancha 148 px e símbolo de 40 px também em ≥ 720.

## 1 · O que mudou, por arquivo

| Arquivo | O que entrou |
|---|---|
| `ux\04-wireframes\index.html` + `README.md` | Grupo novo **Landing e entrada** com **7 telas** lo-fi (2 viewports, anotações `five/focus/beh/second/marks/st/mob/next`): **LN-01** Landing `/` deslogado (kicker, `#i-dado` + `h1` «Mestral RPG», 1 frase, **[Criar conta]** e **[Entrar]** 48, linha do convite, 4 blocos numerados, fecho, rodapé; **sem** prova ilustrativa), **LN-02** boot (`Abrindo o Mestral…`, `aria-busy`, sem landing) · offline (faixa info `role=status`) · erro de boot (faixa erro + [Tentar de novo]), **LN-03** `/campanhas` vazia pós-cadastro (L-02: «Nenhuma campanha ainda» + os dois caminhos + importar + conta/Sair), **LN-04** «Tenho um convite» aberto/erro (L-03: painel inline, sem modal, campo url, ajuda, [Abrir convite], erro vazio/formato, Esc), **LN-05** só-jogadora (L-04: «Jogador» no cartão + bloco «Nenhuma campanha sua ainda»), **LN-06** mista (L-05: «Mestre»/«Jogador» por cartão, sem bloco), **LN-07** rotas aposentadas `/setup` · `/primeiro-acesso` (redirect 0 contas → `/criar-conta`, ≥ 1 → `/entrar`, replace) e `/` logado (1 ativa → Mesa, 0/≥ 2 → `/campanhas`). Índice e contagem automáticos; texto do cabeçalho, «Telas cobertas», rastreabilidade e README atualizados. **79 → 86 telas** · **172 quadros** · 86 links no índice. |
| `ux\05-design-system\index.html` + `README.md` | **8 tokens novos** no `:root` (§2.15: `--largura-landing` 1120, `--land-hero-titulo-sm/lg` 34/56, `--land-hero-frase-sm/lg` 16/20, `--land-simbolo-hero-sm` 40, `--land-simbolo-prancha` 148, `--land-prancha-min` 180 — só px, sem sobrescrita no claro) e **7 componentes novos**: **C51** tela/cabeçalho/skip-link/coluna, **C52** herói (2 CTAs 48 + prancha 148), **C54** 4 blocos de valor, **C55** fecho, **C56** rodapé legal, **C57** faixa offline/erro, **C58** boot (lockup C23) — cada um com palco nos 2 temas (360 e 720), anatomia (estrutura/ARIA/foco/consumo) e tokens/contraste. **C53** («A mesa por dentro») registrado como **retirado** (LA-10; não é `article.ds-comp`). CSS `.ms-land*` copiado de `extensoes-landing.css` (FIX4). **+2 pares de contraste** (link do rodapé em hover / S1; borda do secundário / fundo) → **77 pares × 2**, 0 falhas; **+6 alvos** (marca 44, tema 44×44, [Criar conta] 48, [Entrar] 48, link legal 44, [Tentar de novo] 48) → **48 alvos × 2**, mín. 44, 0 abaixo. **112 → 120 tokens · 50 → 57 componentes.** |
| `ux\06-mockups\index.html` + `README.md` | **10 telas / 20 quadros** novos (360×800 e 1280×720 exatos): **LN-01** landing (escuro), **LN-01C** (claro), **LN-02** boot, **LN-03** offline, **LN-04** erro de boot, **LN-05** `/campanhas` vazia pós-cadastro (L-02), **LN-05C** (claro), **LN-06** «Tenho um convite» aberto (L-03), **LN-07** só-jogadora (L-04), **LN-08** mista (L-05). CSS da landing (`.ms-land*`, 8 tokens, `@container 720 px`, `.app--land`, helpers `ln-*`) copiado de `extensoes-landing.css` (FIX4). **93 → 103 telas · 186 → 206 quadros** (36 claros, 170 escuros) · **412 links** no índice. |
| `ux\07-prototipo\index.html` + `README.md` | **`#/` deslogado = landing** (`viewLanding`: herói, 4 blocos, fecho, rodapé, tema, título «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo»; estados pelo Demo: Carregando = boot LN-02, Erro = faixa + [Tentar de novo], Rede Offline = faixa info) e **`#/` logado** → 1 campanha ativa → `#/c/:id/mesa`; 0/≥ 2 ativas → `#/campanhas`. **`/setup` e `/primeiro-acesso` aposentadas** (0 contas → `/criar-conta`; ≥ 1 → `/entrar`; replace; sem tela) — `viewPrimeiroAcesso` e `F.setup` removidos; some `?motivo=configurada` e a nota «A mesa ainda não foi configurada / Criar a conta de mestre». **Cadastro comum** ganha o link simulado do e-mail → `/confirmar-email?token=confirmacao` confirma a conta, abre a sessão (sem papel global) e cai em `/campanhas` vazia. **`/campanhas`** vazia = L-02 (dois caminhos + importar); **L-03** painel inline `#convite-colar` (foco ao abrir, Esc fecha e devolve o foco, erro vazio/formato inline com `aria-invalid`, host só `mestral-rpg.com.br`/`www`/`localhost`/`127.0.0.1` ou caminho relativo `/convite/…`, barra final e `/aceitar` descartados, link válido → `#/convite/<token>` sem chamada antes); **L-04** bloco «Nenhuma campanha sua ainda» depois da lista quando 0 campanhas como `gm`; **L-05** sem bloco, papel por cartão; diálogo «Criar campanha» com «Só o nome basta. A campanha nasce D&D 5e 2024, ativa, com você como **mestre dela**.» e `maxlength=120`. Marca do topo (`authShell`/`pubShell`/landing) → `#/`. Demo/Roteiro: chips «Ver a landing `/`», «Conta sem campanha (convite)», «Logado em `/`»; Roteiro **15 → 17 paradas** (1 = landing → conta → Campanhas vazia → 1ª campanha; 16 = `/` logado; 17 = «Tenho um convite»). |
| `ux\03-arquitetura-informacao.md` | **Mapa de rotas públicas**: `/` = L-01 deslogado e roteador quando logado; `/entrar` (AV-01, sem `motivo=configurada`); `/criar-conta` (AV-02; `/cadastrar` não é rota); `/convite/:token` (IV-03…IV-06); `/setup` e `/primeiro-acesso` → redirect (0 contas → `/criar-conta`; ≥ 1 → `/entrar`). **Modelo de papéis (§1.7 novo)**: conta = identidade sem papel; papel é **por campanha** (criador = `gm`; aceite = `player`; a mesma conta pode ser mestre numa e jogadora noutra; cadastrar não faz ninguém mestre; `/api/auth/me` sem papel; copy sem «conta de mestre/jogador»). Atualizados §0, §1.4, §2.1, §2.3, §3.6, §3.7, §6.1, §7, §8.1, §8.9, §9.1, §9.3, §10.1, §11 e §12 (aposentados). |
| `ux\08-criterios-aceite.md` | Bloco **2.1.4 Landing `/`, papéis por campanha e onboarding — AC-213…AC-252** = **LA-01…LA-40** um a um (27 P0 · 13 P1), com método, esperado e prioridade. **Emendas:** AC-052 **substituído** por AC-242…AC-244; AC-053 nota (marca → `/`, sem `?motivo=configurada`); AC-036 nota (passo 1 = convite por e-mail; vazio = L-02/L-04); AC-037 nota (AC-230…AC-241); AC-001/023/027/029 valem para L-01…L-05. **Roteiros P-74** (landing + `/campanhas` vazia + convite colado) e **P-75** (rotas do logado em `/` + setup aposentado); cobertura §3.14 e cabeçalho atualizados. |

## 2 · Contagens

| Artefato | Antes | Depois | Detalhe |
|---|---|---|---|
| Wireframes (telas / quadros) | 79 / 158 | **86 / 172** | grupo **Landing e entrada** = 7 (LN-01…LN-07) · 86 links no índice |
| Mockups (telas / quadros) | 93 / 186 | **103 / 206** | +10 telas (LN-01, LN-01C, LN-02, LN-03, LN-04, LN-05, LN-05C, LN-06, LN-07, LN-08) · 36 claros · 412 links |
| DS (componentes) | 50 | **57** | C51, C52, C54, C55, C56, C57, C58 (7); C53 retirado (LA-10, registrado em nota) |
| DS (tokens) | 112 | **120** | +8 só px (§2.15); claro continua com 49 sobrescritas (49 de 120) |
| DS (contraste / alvos) | 75 pares · 42 alvos | **77 pares · 48 alvos** | +1 par de texto e +1 de UI (=77); +6 alvos; 0 falhas; mín. 44 |
| Critérios de aceite | AC-212 | **+40 (AC-213…AC-252)** | 27 P0 · 13 P1 · LA-01…LA-40 · emendas AC-052/053/036/037/001/023/027/029 · roteiros P-74, P-75 |
| Protótipo | 47 rotas + 404 · Roteiro 15 | **48 rotas + 404 · Roteiro 17** | `#/setup` entrou; `#/` virou tela (L-01) e roteador do logado; 3 chips novos no Demo |
| IA (`ux\03`) | — | **14 pontos** | §0, §1.4, §1.7 (novo), §2.1, §2.3, §3.6, §3.7, §6.1, §7, §8.1, §8.9, §9.1/§9.3, §10.1, §11, §12 |

## 3 · Revalidação em Chromium (headless, Playwright do `app\e2e`)

### 3.1 Verificação independente dos artefatos estáticos (esta sessão)

| Artefato | Medido | Erros de console | Overflow |
|---|---|---|---|
| `ux\04-wireframes` | **86** `section.screen` · **172** `.frame` · **86** links em `#indice-in` · 7 ids LN presentes · 0 `undefined`/`NaN` · 0 `role=dialog`/`modal` · tela total auto `86` | **0** | **0** (1440 e 360) |
| `ux\05-design-system` | **120** tokens no `:root` · **57** `article.ds-comp` (c51/c52/c54/c55/c56/c57/c58 presentes) · **77** `tr[data-contraste]` × 2 temas = **0 falhas** · menor texto **4,68:1** (escuro) / **4,88:1** (claro) · menor UI **3,17:1** / **3,27:1** · **48** `[data-medir]` × 2 (48 linhas, 0 duplicados, 0 sem linha) · menor lado **44 px** · **0 < 44** · **0** ações 48 < 48 | **0** | **0** (1440 e 360) |
| `ux\06-mockups` | **103** `.mk-tela` · **206** `.mk-quadro` · **206** `.fr` medidos (103 × 360×800 e 103 × 1280×720 exatos; **0 fora**) · **412** links no índice · 10 ids LN presentes · `.ms-land figure/img` em LN = **0** · `role=status` nas faixas/boot | **0** | **0** (1440 e 360) |
| `ux\07-prototipo` | `node --check` OK (2 scripts) · fluxo exercitado (abaixo) | **0** | **0** |

- **`node --check`/parse nos 4 arquivos:** OK (0 erros de sintaxe; 04=1 script, 05=2, 06=1, 07=2).
- **Mockups — LN especificamente:** 20 quadros; **130 controles** (`a`/`button`/`input`), **0 < 44**, menor 44, **0** `.ms-btn--48` abaixo de 48; **446 nós de texto nos 20 quadros** — escuro **343 nós, mín. 6,02:1** («Você vira mestre da campanha que criar…», `--cor-texto-3` sobre S1) e claro **103 nós, mín. 5,11:1** (kicker); **0 falhas**; 0 overflow.
- **DS — pares novos:** link do rodapé em hover / S1 = 10,88:1 (escuro) / 7,75:1 (claro); borda do secundário / fundo = 4,60:1 (escuro) / 4,38:1 (claro). Os outros 19 pares medidos pelo H2 já existiam na tabela.
- **DS — alvos novos:** marca 98×44, tema 44×44, [Criar conta] 48, [Entrar] 48, link legal 44, [Tentar de novo] 48.

### 3.2 Protótipo — fluxo exercitado de ponta a ponta (cliques reais; **48 PASS / 0 FAIL**)

| Grupo | O que foi medido |
|---|---|
| Landing `#/` (0 contas) | `h1` «Mestral RPG» · `document.title` «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo» · CTAs «Criar conta»/«Entrar» (48) · 0 `<figure>/<img>` · 0 faixa no estado normal · **0 overflow em 360 e 1280** · prancha visível em 1280 |
| Estados | Rede Offline → faixa info `role=status`; Estado = Erro → faixa erro + [Tentar de novo] (volta ao normal); Estado = Carregando → `.ms-land-boot` (sem `.ms-land`, sem `h1`) |
| Cadastro → Mesa | [Criar conta] → `#/criar-conta` (AV-02) → submit → `#/criar-conta/enviado` → «Abrir o link do e-mail (simulação)» → `#/confirmar-email?token=confirmacao` («E-mail confirmado») → [Continuar] → `#/campanhas` |
| L-02 (0 campanhas) | «Nenhuma campanha ainda» + «Criar a sua mesa» + «Entrar por convite» + [Criar minha primeira campanha] + [Tenho um convite] (`aria-expanded=false`) · 0 «Sua mesa ainda não tem campanhas» · 0 «conta de mestre» · 0 overflow em 360 |
| Criar 1ª campanha | diálogo «Criar campanha» com «Só o nome basta. A campanha nasce D&D 5e 2024, ativa, com você como **mestre dela**.» → `#/c/<id>/mesa` · membro `papel='gm'` só nessa campanha · conta nova **sem** campo `papel` · em `/campanhas` o cartão diz «Mestre» e o bloco L-04 não aparece |
| Regra do logado em `/` | com 1 ativa → `#/c/<id>/mesa`; nenhum `.ms-land` renderizado |
| Setup aposentado | com ≥ 1 conta: `/setup` e `/primeiro-acesso` → `#/entrar`; com 0 contas: → `#/criar-conta`; `/entrar` sem «A mesa já está configurada»/«Sua mesa começa aqui»; base zerada `/` → landing |
| L-03 «Tenho um convite» | toggle → `aria-expanded=true`, foco em `#f-link`; vazio → «Cole o link que veio no seu e-mail.» (`aria-invalid=true`, URL inalterada); `abc` → «Esse link não parece um convite. Ele deve terminar em /convite/ seguido do código.»; **Esc** fecha e devolve o foco ao botão; `https://mestral-rpg.com.br/convite/convite-pendente/` → `#/convite/convite-pendente` (prévia «Você foi convidado para «Crônicas do Vale»»); `https://x.com/convite/…` → erro e **não navega** |
| L-04 (conta que só joga) | entrar como `nina@exemplo.com` → `#/campanhas` mostra «Jogador» no cartão + bloco «Nenhuma campanha sua ainda» + [Criar campanha] |
| Roteiro/Demo | `demo-zerar` → `#/` (landing); `rot-logado-raiz` → `#/c/cr/mesa`; 0 mensagens de console |

### 3.3 Protótipo — medição de contraste, alvos e overflow (2 temas, 360 e 1280)

| Tela | Tema/viewport | Nós de texto | Mínimo | Falhas AA | Controles | < 44 | Ações 48 < 48 | Overflow |
|---|---|---|---|---|---|---|---|---|
| Landing `#/` | escuro · 360 e 1280 | 28 | **9,60:1** | 0 | 10 | 0 | 0 | 0 |
| Landing `#/` | claro · 360 e 1280 | 28 | **5,11:1** | 0 | 10 | 0 | 0 | 0 |
| `/campanhas` vazia (L-02) | escuro · 360 e 1280 | 26 | **8,85:1** | 0 | 9 | 0 | 0 | 0 |
| `/campanhas` vazia (L-02) | claro · 360 e 1280 | 26 | **5,11:1** | 0 | 9 | 0 | 0 | 0 |

Menor lado encontrado: **44 px** (marca/links); CTAs 48 px. 0 erro de console nos dois temas.

## 4 · Decisões, divergências e pendências registradas

- **H2 FIX4 é a fonte:** no HEAD final do H2 (2c56d0f) a prova ilustrativa saiu (LA-10) — por isso **não existe C53** no DS nem seção «A mesa por dentro» em wireframes/mockups/protótipo; o `--land-prova-alt` não existe no DS; são **8 tokens** (não 9). A prancha é 148 px (`--land-simbolo-prancha`/`--land-prancha-min` 180) e o símbolo de 40 px acompanha o `h1` também em ≥ 720. O H2 `02-analysis` ainda cita 9 tokens/184 px/captura; a fonte de código/DSS é o FIX4 e os números desta evidência.
- **Copy literal do H1 FIX2** em todos os artefatos (`A mesa do seu grupo de D&D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.`; bloco 2 com «em 1 toque»; bloco 3 com «as notas dele ficam só com ele.») — o H2 FIX4 já estava alinhado.
- **Prova visual (LA-10):** mantida a regra — sem captura real, zero `<figure>/<img>` e nenhum placeholder; `og:image` continua fora. Quando houver captura real (U5), voltam C53 + a seção com `alt`, `width/height` e `loading=lazy`.
- **Modelo de papéis:** artefatos e protótipo dizem «Você vira mestre **da campanha que criar**»; a conta nunca recebe papel global (`/api/auth/me` só identidade); papel por cartão em `/campanhas` («Mestre»/«Jogador»); o bloco L-04 só existe para quem tem 0 campanhas como `gm`.
- **Setup aposentado:** `/setup` e `/primeiro-acesso` são redirect (`replace`) nos artefatos e no protótipo; nenhuma tela/formulário; textos antigos («Sua mesa começa aqui», «conta de mestre», «Criar conta de mestre», «Primeiro acesso», «0 usuários», «A mesa já está configurada») só aparecem nas anotações/demonstração que dizem que foram removidos — nunca em tela alcançável.
- **Validação de host do link colado (protótipo):** `mestral-rpg.com.br`, `www.mestral-rpg.com.br`, `localhost`, `127.0.0.1` (dev) e caminho relativo `/convite/…`; host externo é inválido e não navega (LA-22/LA-23). No app real o `localhost` só vale em dev (U6).
- **Wireframes: provas ausentes de propósito:** LN-02/LN-07 citam os textos antigos **apenas nas anotações** para documentar a remoção — não são desenho de tela.
- **Não tocado:** `app\`, `decisoes\`, `docs\`, `ux\19-landing\`, `ux\20-landing-ui\` (H2 fechou em 2c56d0f), `ux\14`, `ux\16`, `ux\17`, `ux\18`, `web\` do original.

## 5 · Como reproduzir

```bash
python3 -m http.server 8151 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux
# wireframes  http://127.0.0.1:8151/04-wireframes/index.html    (#ln01 … #ln07)
# DS          http://127.0.0.1:8151/05-design-system/index.html (#c51, #c52, #c54 … #c58, #tokens-landing)
# mockups     http://127.0.0.1:8151/06-mockups/index.html       (#t-ln01 … #t-ln08)
# protótipo   http://127.0.0.1:8151/07-prototipo/index.html#/   (Demo → Zerar / Ver a landing / Conta sem campanha (convite))
```

Scripts de medição ficaram no scratch do agente (fora do repositório): Playwright (Chromium do `app\e2e`) com `python3 -m http.server`; contagem de `.screen`/`.frame`/`.ds-comp`/`tr[data-contraste]`/`[data-medir]`/`.mk-tela`/`.mk-quadro`/`.fr`, `window.__medicao` do DS, TreeWalker de contraste (fundo efetivo pela cadeia de ancestrais) e o roteiro de 48 passos do protótipo (landing → estados → cadastro → confirmação → L-02 → criar 1ª campanha → Mesa → `/` logado → `/setup` e `/primeiro-acesso` → L-03 com foco/Esc/erros/host/link → prévia; L-04 via login da Nina).

## 6 · Limites e o que não foi verificado

- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), árvore de acessibilidade CDP, Safari/iOS (`safe-area`, `visualViewport`), Firefox (`@container`, `color-mix()`), zoom 200% e alto contraste do Windows; `prefers-reduced-motion` na landing do protótipo (a regra CSS está copiada; medido no H2/DS); LCP/CLS reais; teste de ~5 s com pessoas (LA-09); redirects HTTP do SPA (o protótipo usa hash); entregabilidade de e-mail; capturas reais Mesa/Ficha (LA-10 → seção ausente por design).
- **O que fica para U5/U6:** implementar `router.js`/`App.jsx`/`Publicas.jsx`/`Shells.jsx`/`AuthContext.jsx` conforme H1 §5 (`checarAcesso` com `{id, role, status}`, regra das ativas, marca → `/`, projeto sem `PrimeiroAcesso`), `/campanhas` vazia L-02/L-03/L-04, `/setup`/`/primeiro-acesso` como redirect, `theme-color` antes do paint no claro, e os e2e dos 40 AC (P-74/P-75). Os artefatos e o protótipo já refletem esse contrato.

## 7 · Publicação (GitHub Pages)

- **Push:** `origin/main = 8b1e584` (fast-forward, `1b2e0d0..8b1e584`).
- **URLs verificadas (HTTP 200):** `https://voidmainuser.github.io/mestral-rpg-app/` · `/ux/04-wireframes/` · `/ux/05-design-system/` · `/ux/06-mockups/` · `/ux/07-prototipo/`.
- **Conteúdo novo conferido no Pages após o rebuild:** `LN-07` em `/ux/04-wireframes/` (12 ocorrências), `tokens-landing` em `/ux/05-design-system/`, `LN-08` em `/ux/06-mockups/` (5), `function viewLanding` em `/ux/07-prototipo/`.
