# Evidência — E3 · Exclusão de conta nos artefatos (wireframes, mockups, protótipo, DS, IA, critérios) + texto legal

**Card:** E3 (depende de E1 `ux\15-auth-account-delete` e E2 `ux\16-auth-account-delete-ui`) · **Data:** 2026-12-30
**Escopo:** `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo` (index + READMEs), `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md`, `app\web\src\screens\Legais.jsx` (+ teste) e esta evidência. **Sem redesenho:** os componentes C33–C41, o token `--largura-conta-cartao` e a copy vêm de E1/E2 (`ux\16…\css\extensoes-ds.css` e `ux\15…\02-analysis\03-copy-pt-br.md`); o que mudou foi a transferência para os artefatos, o texto legal e a medição de cada um. **Sem push** (o U9 empurra).

## 1 · O que mudou, por arquivo

| Arquivo | O que entrou |
|---|---|
| `ux\04-wireframes\index.html` + `README.md` | Grupo novo **Conta** com 6 telas **E19–E24** (lo-fi, `mode:'auth'`, `wide`, 360 + 1280, anotações completas): **E19** Sua conta (SC-01: identidade, [Trocar senha], bloco final de perigo com «Não tem volta», rodapé Privacidade · Termos) · **E20** Sua conta — estados (só-Google, ambos, carregando, erro de carga, offline) · **E21** Excluir minha conta (SC-02: os 5 blocos na ordem do ED-15, cartões de mestre com `<select>` e de jogador, export, confirmação com linha «Falta: …», [Cancelar] antes do destrutivo `disabled`) · **E22** estados de confirmação (falta/pronto, senha errada inline, 409 + [Conferir de novo], 429, 5xx, offline, enviando) · **E23** perfis (só-Google com «E-mail da conta», jogador com personagem, mestre único sem select, sem mesas, única conta) · **E24** Conta excluída (SC-03: e-mail ecoado + linha da única conta anotados como efêmeros). **Deltas:** E14 ganhou [Sua conta] **antes** de [Sair] no cartão da conta; A1 (Ajuda) ganhou o bloco «Sua conta» com [Sua conta] → `/conta` (e a nota de que a exclusão não vive ali). Índice e contagem automáticos (67 → 73). |
| `ux\05-design-system\index.html` + `README.md` | **C33–C41** (9 fichas `.ds-comp`, com palco de estados nos 2 temas + anatomia/aria/teclado/consumo): C33 moldura de tela de conta · C34 zona de perigo · C35 lista de consequências · C36 cartão de mesa com `<select>` · C37 linha «Falta: …» · C38 bloco «Confirmar a exclusão» · C39 diálogo destrutivo da conta (fora do fluxo — ED-26) · C40 tela final «Conta excluída» · C41 deltas (`/campanhas` e Ajuda). **Token:** `--largura-conta-cartao: 600px` (§2.13; 111 tokens no `:root`, nenhum outro novo). **CSS:** bloco novo com `.ms-btn--quebra`, superfície do campo `:disabled` e o `@container (min-width:720px)`. **Contraste:** +8 pares (68 no total, medidos pelo próprio JS nos 2 temas). **Alvos:** +8 (31 no total). |
| `ux\06-mockups\index.html` + `README.md` | Grupo novo **Conta · exclusão**: **22 telas / 44 quadros** (360×800 e 1280×720) — **CT-01** Sua conta · CT-01C (claro) · CT-01K (esqueleto) · CT-01X (erro/offline) · **CT-02** Excluir minha conta (mestre com outros, select «— Escolha —», linha «Falta: …», botão `disabled`) · CT-02C (claro) · CT-02F (pronto) · CT-02E (senha errada inline) · CT-02409 (409 + [Conferir de novo]) · CT-02G (só-Google) · CT-02J (jogador) · CT-02U (mestre único) · CT-02S (sem mesas + única conta) · CT-02429 (429) · CT-025XX (5xx/offline) · CT-02ENV (enviando) · **CT-03** Conta excluída · CT-03C (claro) · CT-03O (onlyUser, sem eco) · CT-DLG (C39 fora do fluxo) · **DEL-01** Minhas campanhas com [Sua conta] antes de [Sair] · **DEL-02** Ajuda → Sua conta com [Sua conta]. CSS do E2 copiado no bloco «EXCLUSÃO DE CONTA (E2/E3)». |
| `ux\07-prototipo\index.html` + `README.md` | Rotas novas **`#/conta`, `#/conta/excluir`, `#/conta/excluida`** (pública) e o resumo público **`#/privacidade` · `#/termos`**; `checarAcesso` com `/entrar` → `/primeiro-acesso` quando `setupFeito=false` (ED-36). **SC-01/SC-02/SC-03** com `contaShell()` (C33–C41) e impacto calculado do estado da demo (um cartão por vínculo; `<select>` só com os outros membros; mestre único sem select; jogador com o personagem). **Validação viva:** linha «Falta: …» (`role=status`, vazia quando nada falta), botão travado até não faltar nada, `excluir`/`EXCLUIR ` aceitos, senha errada e e-mail que não confere inline (validação real: senha da demo `mesa-forte-2026`), 409 «A mesa mudou» + [Conferir de novo], 429 com contagem, 5xx «Nada foi apagado», offline. **Exclusão simulada:** transfere o mestre escolhido, apaga mesa de mestre único, tira o personagem do jogador, encerra a sessão, `onlyUser` → `setupFeito=false`, vai a `#/conta/excluida` com eco em memória (some no F5). **Deltas:** `#/campanhas` com [Sua conta] antes de [Sair]; Ajuda → Sua conta com [Sua conta]. **Demo:** seção «Exclusão de conta (E3)» (perfis Padrão · Só Google · Mestre único · Sem mesas · Única conta; erros Sem erro · 409 · 429 · 5xx). **Roteiro:** passo **14**. |
| `ux\03-arquitetura-informacao.md` | §1.4 (fora do shell: `/conta`, `/conta/excluir`, `/conta/excluida`, `/privacidade`, `/termos`) · §3.6 (Ajuda → **Sua conta** com [Sua conta] → `/conta`, sem exclusão) · §3.7 (3 linhas novas de rota + `/campanhas` com [Sua conta] antes de [Sair] + parágrafo «Sua conta: a casa global e onde a exclusão vive», 2 toques do hub / 3 de dentro da mesa) · §8.1 (estados de `/conta`, `/conta/excluir` e `/conta/excluida`) · §10.1 (3 rotas) · §11 (linha de rastreio «Excluir a própria conta» → E1/E2/E3). |
| `ux\08-criterios-aceite.md` | Bloco novo **2.1.2 Exclusão da própria conta — AC-143…AC-178** (36 critérios = ED-01…ED-36, um a um, com método, esperado, prioridade: **24 P0 · 11 P1 · 1 P2**), com a nota de decisão **página × diálogo (ED-26)** e a **correção do ED-06** (ordem real de Tab: o link [Política de Privacidade] fica no bloco 3, antes dos campos — E2 §2) e os métodos novos **MED-EXCLUSAO** / **MED-IMPACTO**. Roteiro **P-70** (fluxo como jogador e como mestre com outros + perfis/erros) e **P-71** (pós-exclusão: cookie, 2º contexto/WS 4401, tela final + F5, login genérico, recriar conta, e-mail, sem carência, `onlyUser`). Linha na cobertura (§3.14). |
| `app\web\src\screens\Legais.jsx` (+ `test\legais.test.jsx`) | **Privacidade §6 «Retenção e encerramento»:** saiu «use o canal de contato abaixo»; entrou o parágrafo **«Excluir a sua conta»** com o caminho pelo próprio app (**Sua conta → Excluir minha conta**), efeito **imediato**, o que é apagado, o que continua com os outros participantes (mestre escolhido / «Conta excluída» / mesa apagada se único membro), cópias de segurança «até 90 dias» que não trazem a conta de volta, nada de nome/e-mail guardado e a conta nova nasce vazia. **§7 «Seus direitos»:** acrescentado «**excluir a sua conta pelo próprio app** (Sua conta → Excluir minha conta)». **Termos §6 «Encerramento»:** «excluir a sua conta pelo próprio app, em Sua conta → Excluir minha conta» + link para a Política. Teste: 3 termos novos assertados (Privacidade) e 1 (Termos). |

## 2 · Contagens

| Artefato | Antes | Depois | Detalhe |
|---|---|---|---|
| Wireframes (telas) | 67 | **73** | grupo **Conta** = 6 (E19–E24) · 146 quadros (2 viewports) · 73 links no índice |
| Mockups (telas) | 52 | **74** | grupo **Conta · exclusão** = 22 telas / 44 quadros (4 no claro, 2 deltas) · 148 quadros no total |
| DS (componentes) | 32 | **41** | C33–C41 (9) · 111 tokens (`:root`, 110 + `--largura-conta-cartao`) · 68 pares de contraste · 31 alvos |
| DS (contraste / alvos) | 60 pares · 23 alvos | **68 pares · 31 alvos** | +8 pares (3 texto, 5 UI) · +8 alvos (C34, C36, C37, C39, C40×2, C41×2) |
| Critérios de aceite | AC-142 | **+36 (AC-143…AC-178)** | 24 P0 · 11 P1 · 1 P2 · roteiro P-70, P-71 |
| Protótipo (rotas) | 42 + 404 | **47 + 404** | +5 (`#/conta`, `#/conta/excluir`, `#/conta/excluida`, `#/privacidade`, `#/termos`) · Roteiro 13 → 14 passos |
| Texto legal (`app\web`) | — | **3 trechos** | Privacidade §6 e §7 · Termos §6 · 4 termos novos no teste |

## 3 · Revalidação em Chromium (headless, Playwright do `app\e2e`; servido por `python3 -m http.server`; cache-buster)

### 3.1 Contagens e integridade (independente dos subagentes que editaram 04/05/06)

| Artefato | Medido | Erros de console/página | Overflow da página |
|---|---|---|---|
| `ux\04-wireframes` | 73 `section.screen` · 146 `.frame` · 73 links em `#indice-in` · grupos: Abertura 1 · Entrada 18 · **Conta 6** · Mesa 11 · Ficha 8 · Combate 11 · Caderno 6 · Biblioteca 8 · Campanha 3 · Ajuda 1 · `#e19`…`#e24` presentes · 0 `undefined`/`NaN` | **0** | **0** (1440) |
| `ux\05-design-system` | 41 `article.ds-comp` (`c33`…`c41` presentes) · 68 `tr[data-contraste]` · resumo: texto **4,68** (escuro) / **4,92** (claro) · UI **3,17** / **3,27** · pares **68 / 68** · falhas **0 / 0** · alvos **31 / 0 abaixo** · `--largura-conta-cartao` = **600px** | **0** | **0** (1440) |
| `ux\06-mockups` | 74 `.mk-tela` · 148 `.mk-quadro` · grupo Conta = **22 telas / 44 quadros** (CT-01…CT-03O, CT-DLG, DEL-01, DEL-02) · 0 quadro com rolagem horizontal interna · **0** `[role=dialog]`/`[aria-modal]` no fluxo da conta (C39 é painel estático) | **0** | **0** (1440) |
| `ux\07-prototipo` | `node --check` OK (2 scripts) · 47 rotas + 404 | **0** | **0** (360 e 1280, 2 temas) |

- **Mockups — números do subagente que os mediu:** 44 quadros novos com 360×800/1280×720 exatos; **358 controles** novos, **0 abaixo de 44** (menor lado 44; nenhum `.ms-btn--48` abaixo de 48); contraste dos nós novos: 1 639 nós/tema, **mínimo 5,93:1** (escuro) e **5,11:1** (claro), **0 falhas**; 28 isentos/tema (desabilitado/travado); catálogo inteiro: 4 102 nós/tema, mínimo 4,50:1 (escuro) / 5,11:1 (claro), 0 falhas, 820 controles ≥ 44; 0 rolagem horizontal da página em 1440/390/360; 24 quadros de SC-02 rolam só na vertical.
- **Wireframes — nota de decisão:** no `<select>` de E21 entraram 3 outros membros (**Nina, Rafa, Bento**), não a própria conta — ED-16/ED-17 (P0) proíbe o próprio usuário como opção; o delta de E14 mantém [Sair] no cabeçalho e [Sua conta] antes de [Sair] no cartão.

### 3.2 Protótipo — fluxo exercitado de ponta a ponta (cliques reais, 360×800 e 1280×720, 2 temas)

| Passo | Medido |
|---|---|
| `#/campanhas` → [Sua conta] | 1 link `a[href="#/conta"]` no cartão da conta, **antes** de [Sair] (`Sua conta` → `Sair`) |
| `#/conta` (SC-01) | `h1` «Sua conta» · `.ms-perigo` presente · título «Excluir minha conta» · destrutivo é o último bloco antes do rodapé |
| `#/conta/excluir` (SC-02) | seções na ordem **O que é apagado · Suas mesas · O que não é apagado · Quer guardar uma cópia antes? · Confirmar a exclusão** · `<select>`: `— Escolha —`, Léo, Nina, Rafa · linha «Falta: digitar a senha atual · digitar EXCLUIR · escolher quem passa a ser mestre em «Crônicas do Vale».» · botão `disabled` · **0** `[role=dialog]`/`[aria-modal]` |
| preenche senha + `excluir ` (minúsculas) | falta «escolher quem passa a ser mestre em «Crônicas do Vale».» · botão ainda `disabled` |
| escolhe o novo mestre | linha **vazia** · botão **habilitado** |
| envia | vai a `#/conta/excluida` · `h1` «Sua conta foi excluída» · eco «Se você ainda usa o e-mail voce@exemplo.com, mandamos uma confirmação para lá.» · ações [Entrar] e «Quero criar outra conta» |
| F5 em SC-03 | `h1` continua · **0** `.ms-alerta` (eco some, ED-31) · [Entrar] → `#/entrar` |
| senha errada | inline «Senha atual incorreta.» · continua em `#/conta/excluir` (nada apagado) |
| `409` | alerta «A mesa mudou» + botão «Conferir de novo» |
| `429` | «Muitas tentativas. Aguarde 12 s e tente de novo.» · botão vira «Aguarde 12 s» |
| `5xx` | «Não foi possível excluir» / «Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.» · `EXCLUIR` preservado |
| só-Google | campos do form: `email`, `confirm` (sem `senha`) · ajuda «Digite o e-mail da sua conta: voce@exemplo.com.» · e-mail errado → inline «O e-mail não confere com esta conta.» |
| mestre único | 2 cartões «… único membro. A mesa inteira é apagada: …» · **0** selects |
| sem mesas | «Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.» |
| única conta | faixa «Você é a única conta do Mestral…» · após excluir: SC-03 mostra «Como esta era a única conta do Mestral…» · [Entrar] → **`#/primeiro-acesso`** (ED-36) |
| jogador (Rafa) | cartão «… você é jogador. Você sai da mesa; seu personagem **Lira** sai das fichas…» · 0 selects · export «Suas mensagens e a sua ficha não têm download…» |
| carregando / erro / offline | esqueleto · «Não consegui abrir sua conta» · «Abrir sua conta precisa de conexão» · «Conferir o que será apagado precisa de conexão» |
| Demo | seção «Exclusão de conta (E3)»: chips `Padrão (mestre com outros)`, `Só Google`, `Mestre único`, `Sem mesas`, `Única conta`; erros `Sem erro`, `409 · a mesa mudou`, `429 · muitas tentativas`, `5xx · não respondeu` |
| Roteiro | 14 itens · passo 14 «Excluir a própria conta (E1/E2)» → `#/conta` |
| Ajuda (delta) | bloco «Sua conta» com `a[href="#/conta"]` + [Trocar senha] + nota de que a exclusão não vive ali |
| `#/privacidade` · `#/termos` | resumos públicos com «Sua conta → Excluir minha conta» |

### 3.3 Alvos, contraste e overflow (protótipo, 3 rotas × 2 viewports × 2 temas)

| Viewport · tema | Rota | Controles | < 44 px | Nós de texto | Mínimo | Falhas AA | Overflow |
|---|---|---|---|---|---|---|---|
| 360 · escuro | `#/conta` | 7 | 0 | 17 | 5,93:1 | 0 | 0 |
| 360 · escuro | `#/conta/excluir` | 12 | 0 | 50 | 6,53:1 | 0 | 0 |
| 360 · claro | `#/conta` | 7 | 0 | 17 | 5,93:1 | 0 | 0 |
| 360 · claro | `#/conta/excluir` | 12 | 0 | 50 | 6,53:1 | 0 | 0 |
| 1280 · escuro | `#/conta` | 6 | 0 | 17 | 5,93:1 | 0 | 0 |
| 1280 · escuro | `#/conta/excluir` | 11 | 0 | 50 | 6,02:1 | 0 | 0 |
| 1280 · claro | `#/conta` | 6 | 0 | 17 | 5,93:1 | 0 | 0 |
| 1280 · claro | `#/conta/excluir` | 11 | 0 | 50 | 6,02:1 | 0 | 0 |
| 360/1280 · 2 temas | `#/conta/excluida` | — | — | — | — | — | 0 |

(0 erros de console/página em todos os passos. Contraste = nós de texto visíveis com fundo efetivo composto; isentos: desabilitado/esqueleto.)

### 3.4 `app\web` — testes e build

- `npm test` (vitest): **14 arquivos, 130 testes, todos verdes** (inclui `test\legais.test.jsx` com os 4 termos novos: «Sua conta → Excluir minha conta», «90 dias», «excluir a sua conta pelo próprio app», «Excluir minha conta» nos Termos). O teste «contato pendente registrado e nenhum e-mail inventado» continua passando (o texto não tem nenhum e-mail; «pendente de definição» segue no §7).
- `npm run build`: **ok** (`✓ built in 466ms`; `pwa-build: sw.js versão dd2e2631a32f · 23 arquivos no precache`; `Legais-*.js` 14,45 kB).
- **Sem servidor tocado** (o `app\server` não foi alterado). **Sem push.**

## 4 · Decisões e divergências registradas

- **Diálogo × página (ED-26, P0):** o fluxo é **página** (`SC-02`) nos 4 artefatos; o componente **C39** existe no DS e nos mockups (CT-DLG) **fora do fluxo**, com foco inicial em [Cancelar] e `Esc`. Nenhum `[role=dialog]`/`[aria-modal]`/`window.confirm` no caminho (medido: 0 no protótipo e nos quadros).
- **Ordem de foco do ED-06 (E2 §2):** AC-148 foi escrito com a ordem **real** (link [Política de Privacidade] dentro do bloco 3, antes dos campos) e a nota diz que o U6 testa essa ordem, não a lista literal do ED-06.
- **Link «Excluir minha conta» em `app\web`:** o E1 define a entrada em `/campanhas` e na Ajuda como **[Sua conta] → `/conta`** e o link «Excluir minha conta» **dentro** de `/conta`. As rotas `/conta`, `/conta/excluir` e `/conta/excluida` ainda **não existem** em `app\web\src\router.js` (implementação é do U5). Por isso o texto legal **nomeia o caminho** («Sua conta → Excluir minha conta») sem link morto — um `Link to="/conta"` hoje cairia no 404. O U5 adiciona as 3 rotas e os botões [Sua conta] (E1 §2) no mesmo passe; o texto legal já está pronto para receber o link.
- **C33 colide com uma nota de comentário do `auth-ui.css`** (`.ms-auth__splash-nota`), não com componente do DS — mantido C33 conforme o DS.
- **`.ms-btn--quebra`** (novo modificador de C1) e o campo `:disabled` sobre `--cor-superficie-2` entraram no DS e nos artefatos (E2 §4–5).
- **Nada de novo no servidor**: sem rota, sem migração, sem `app\server`.

## 5 · Como reproduzir

```bash
python3 -m http.server 8130 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux
# wireframes  http://127.0.0.1:8130/04-wireframes/index.html      (#e19 … #e24, delta em #e14 e #a1)
# DS          http://127.0.0.1:8130/05-design-system/index.html  (#c33 … #c41, #tokens-exclusao, #contraste, #alvos)
# mockups     http://127.0.0.1:8130/06-mockups/index.html        (#t-ct01 … #t-ct03o, #t-ct-dlg, #t-del01/02)
# protótipo   http://127.0.0.1:8130/07-prototipo/index.html#/conta  (#/conta/excluir, #/conta/excluida, #/privacidade)
cd app/web && npm test && npm run build
```

Scripts de medição (scratch do agente, fora do repositório): Playwright (Chromium do `app\e2e\node_modules`) com `python3 -m http.server`; varredura de contraste própria (composição de fundo por ancestrais, isentos desabilitado/esqueleto), alvos por `getBoundingClientRect()`, overflow por `scrollWidth/clientWidth`, `node --check` nos scripts inline.

## 6 · Limites e o que não foi verificado

- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), árvore de acessibilidade CDP, Safari/iOS (`safe-area`, `visualViewport`), Firefox (`@container`, `color-mix()`), zoom 200% e alto contraste do Windows; backend real (`/api/auth/account/impact`, `/api/auth/account/delete`, WS 4401, e-mail) — o protótipo simula o efeito e os erros (409/429/5xx/offline); entregabilidade do e-mail de confirmação (ED-32).
- **O que fica para U5/U6:** as rotas `/conta…` e os botões [Sua conta] em `app\web`; o link [Excluir minha conta] no texto legal quando as rotas existirem; e2e dos 36 AC (P-70/P-71); verificação de que `Legais.jsx` e o comportamento do servidor batem (U4 §3 «Textos legais»).
