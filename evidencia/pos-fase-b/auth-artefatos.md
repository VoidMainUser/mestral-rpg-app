# Evidência — U3 · Login v2 nos artefatos (wireframes, mockups, protótipo, DS, IA e critérios)

**Card:** U3 (depende de U1 `ux\13-auth-ux` e U2 `ux\14-auth-ui`) · **Data:** 2026-12-30
**Escopo:** `ux\04-wireframes`, `ux\05-design-system`, `ux\06-mockups`, `ux\07-prototipo` (index + READMEs), `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md` e esta evidência. **Sem redesenho:** os componentes C24–C32 e os 10 tokens vêm de `ux\14-auth-ui\css\auth-ui.css`; o que mudou foi a transferência para os artefatos e a medição de cada um.

## 1 · O que mudou, por arquivo

| Arquivo | O que entrou |
|---|---|
| `ux\04-wireframes\index.html` + `README.md` | Bloco **Entrada E1–E18** reescrito: E1 Primeiro acesso (AV-08), E2 Entrar (AV-01), E3 Criar conta (AV-02), E4 «Verifique seu e-mail» cadastro (AV-03), E5 Esqueci minha senha (AV-04), E6 «Verifique seu e-mail» nova senha (AV-05), E7 Confirmar e-mail (AV-06), E8 Redefinir senha (AV-07), E9 Convite prévia (com sessão: «Conectado como…» + Entrar nesta mesa), E10 Aceitar convite (AV-09), E11 Trocar senha (AV-10), **E12 · E17 · E18** folhas de estado (erro de campo, 401, 403, 429, erro do Google, offline, rede/5xx, `?voltar=`, requisito ok, cooldown do reenvio, link expirado/sem token), E13 Licença, E14 Minhas campanhas, E15 Criar campanha, E16 Importar. Anotações mantidas (5 s · foco · comportamento · quatro estados · 360×800). Índice e contagem automáticos. |
| `ux\05-design-system\index.html` + `README.md` | **C24–C32** (9 fichas `.ds-comp`, com todos os estados + anatomia/aria/teclado/consumo): tela + cartão de auth (amostra 360 e 720 viva com container query), botão «Continuar com o Google» (repouso/hover/pressionado/carregando/desabilitado), campo de senha com [Mostrar]/[Ocultar] (toggle vivo), requisitos (círculo → ✓ ao vivo), alerta inline (erro/aviso/uma frase), banner de status (motivo/sucesso/aviso/cooldown), botão-link, «enviando» (giro + texto + esqueleto) e divisor «ou». **Tokens:** 10 novos no `:root` (`--largura-auth-cartao`, `--cor-google-*`) + 5 sobrescritas no claro; tabela **2.12** nova; 2.11 atualizada (49 de 110). **Contraste:** 7 pares novos (3.1/3.2, medidos ao vivo). **Alvos:** 5 linhas novas (23 no total). Simbolo `#i-circulo` no sprite. |
| `ux\06-mockups\index.html` + `README.md` | Grupo **Auth v2**: **27 telas (54 quadros)** — AV-01…AV-10 no escuro; 13 estados (AV-01E 401, AV-01F 403, AV-01G 429, AV-01H erro do Google, AV-01O offline, AV-01R rede/5xx, AV-01V `?voltar=`, AV-02E erro de campo, AV-06E link expirado, AV-07E «Este link não vale mais», AV-09E 409, AV-09S convite com sessão, AV-10E conta só-Google); 4 telas no **claro** (AV-01C, AV-02C, AV-04C, AV-07C). Mesmo DOM de `ux\14-auth-ui`, mesma `@container (min-width:720px)`; harness de tema/quadro e índice preservados. |
| `ux\07-prototipo\index.html` + `README.md` | Telas de auth v2 com `authShell()` (C24–C32, tema no cabeçalho) e rotas novas: `#/criar-conta`, `#/criar-conta/enviado`, `#/esqueci-senha`, `#/esqueci-senha/enviado`, `#/confirmar-email`, `#/trocar-senha`; `#/entrar` e `#/redefinir-senha` reescritas (token do link; código do mestre segue aceito como token legado); `#/primeiro-acesso` e `#/convite/:token/aceitar` com a copy/enquadramento do U1/U2. Google **marcado «simulado — fora do protótipo»** (nota visível + mensagem ao clicar; não navega). [Mostrar] funcional; requisitos ao vivo; erro de campo inline; alerta `role=alert` com foco; reenvio com cooldown 30 s; «Abrir o link do e-mail (simulação)» na tela de link enviado; Ajuda → **Sua conta** → [Trocar senha]; Roteiro ganhou o passo **13** (Auth v2). |
| `ux\03-arquitetura-informacao.md` | §2.1 (mapa da raiz) reescrito com as rotas do Auth v2 + tabela «Rotas públicas de conta»; §3.7, §7, §8.1 e §10.1 atualizados (criar conta, esqueci, confirmar e-mail, redefinir por link, trocar senha, `/privacidade` e `/termos` no mapa). |
| `ux\08-criterios-aceite.md` | **AC-107…AC-142** (36 critérios = AX-01…AX-36 do U1, com método MED/viewport, prioridades 22 P0 + 14 P1); **AC-054 marcado como substituído** por AC-134…AC-136; roteiro **P-65…P-69**; linha na cobertura (§3.14). |

## 2 · Contagens

| Artefato | Antes | Depois | Detalhe |
|---|---|---|---|
| Wireframes (telas) | 58 | **67** | 18 na Entrada (E1–E18) · 134 quadros (2 viewports) · 67 links no índice |
| Mockups (telas) | 25 | **52** | Auth v2 = 27 telas / 54 quadros (escuro 23 · claro 4) · 104 quadros no total |
| DS (componentes) | 23 | **32** | C24–C32 novos (9) · 110 tokens no `:root` (100 + 10) · 49 sobrescritas no claro (44 + 5) |
| DS (contraste / alvos) | 53 pares · 18 alvos | **60 pares · 23 alvos** | +7 pares do Auth v2 · +5 alvos |
| Critérios de aceite | … AC-106 | **+36 (AC-107…AC-142)** | AC-054 substituído; roteiro P-65…P-69 |
| Protótipo (rotas) | 36 + 404 | **42 + 404** | +6 rotas de auth v2 |

## 3 · Revalidação em Chromium (headless, Playwright; servido por `python3 -m http.server`; cache-buster)

### 3.1 Erros e overflow (2 viewports e intermediários, 2 temas)

| Artefato | 360 | 390 | 768 | 1280 | 1440 | Erros de console/página |
|---|---|---|---|---|---|---|
| `ux\04-wireframes` | 360/360 | 390/390 | 768/768 | 1280/1280 | 1440/1440 | **0** |
| `ux\05-design-system` | 360/360 | 390/390 | 768/768 | 1280/1280 | 1440/1440 | **0** |
| `ux\06-mockups` | 360/360 | 390/390 | 768/768 | 1280/1280 | 1440/1440 | **0** |
| `ux\07-prototipo` | 360/360 | 390/390 | 768/768 | 1280/1280 | 1440/1440 | **0** |

(valores = `documentElement.scrollWidth / clientWidth`; 0 overflow horizontal em todos.)

- **Wireframes:** 67 `section.screen`, 134 `.frame` (2 por tela), 67 links no índice, nenhum `undefined`/`NaN` no texto; `node --check` OK.
- **Mockups:** 52 `.mk-tela`, 104 `.mk-quadro`, 52 cartões no índice; 104/104 frames com largura exata (360/1280); Auth v2: `ms-auth` em 360 mede 358 px (plano; marca no cabeçalho) e em 1280 o `.ms-auth__cartao` computa `rgb(28,25,21)` = `--cor-superficie-1` com raio 14 px (cartão). 15 dos 54 quadros rolam só na vertical dentro da moldura; 0 rolagem horizontal.
- **DS:** `window.__medicao` — `tokens: 110`, `componentes: 32` (c24…c32 presentes), `pares 60 / falhas 0` (escuro) e `60 / 0` (claro), `minTexto 4,68` / `4,92`, `minUi 3,19` / `3,55`, `alvos 23 / 0 abaixo`, `minLado 44`. Demonstração viva: C26 alterna `type` `password→text`, rótulo `Mostrar→Ocultar`, `aria-pressed=false→true`; C27 vira `is-ok` + `#i-check` e anuncia «Pelo menos 10 caracteres — ok.».
- **Protótipo:** `node --check` OK (2 scripts); 0 erros de console/página nos fluxos exercitados.

### 3.2 Alvos ≥ 44 em controles novos

- **Mockups (Auth v2):** 54 quadros · **415 controles** (`button, a, input`) · **0 abaixo de 44** (menor lado 44). Ex.: Google 320×48; [Mostrar] 63×44; botão-link 149×44; tema 44×44.
- **DS (C24–C32):** `auth-tema` 44×44 · `google` 320×48 · `senha-alternar` 63×44 · `alerta-acao` 206×44 · `botao-link` 149×44.
- **Protótipo (9 rotas de auth, 360):** 0 controles abaixo de 44 em `#/entrar`, `#/criar-conta`, `#/criar-conta/enviado`, `#/esqueci-senha`, `#/esqueci-senha/enviado`, `#/redefinir-senha?token=exemplo-valido`, `#/confirmar-email?token=expirado`, `#/primeiro-acesso`, `#/trocar-senha`.
- **Wireframes:** desenho estático (sem controles reais); os botões desenhados usam `.b`/`.b--48` (44/48) e a anotação declara alvos ≥ 44.

### 3.3 Contraste (varredura de nós de texto visíveis, fundo efetivo composto; 2 temas)

| Alvo | Nós/tema | Escuro · mínimo | Claro · mínimo | Falhas |
|---|---|---|---|---|
| Mockups — todos os 104 quadros (`#mk-telas`) | 2.449 | **4,50:1** | **5,11:1** | **0 / 0** |
| Protótipo — `#/entrar` | 22 | 6,53:1 | 5,11:1 | 0 / 0 |
| Protótipo — `#/criar-conta` | 17 | 6,53:1 | 5,11:1 | 0 / 0 |
| Protótipo — `#/esqueci-senha` | 8 | 9,60:1 | 5,11:1 | 0 / 0 |
| Protótipo — `#/esqueci-senha/enviado` | 14 | 6,53:1 | 5,11:1 | 0 / 0 |
| Protótipo — `#/redefinir-senha?token=exemplo-valido` | 10 | 9,60:1 | 5,11:1 | 0 / 0 |
| DS — pares de token (tabela 3, medidos pelo próprio JS) | 60 pares | 4,68:1 (texto) · 3,19:1 (UI) | 4,92:1 · 3,55:1 | **0 / 0** |

Pares novos do Auth v2 no DS: Google rótulo 14,47 / 16,63 · hover 12,83 / 15,78 · borda × cartão 5,50 / 4,16 · borda × fundo 5,97 / 3,55 · superfície × cartão 1,06 / 1,09 (isento — o limite é a borda) · requisito ✓ 10,13 / 5,98 · linha do divisor 1,47 / 1,51 (decorativa, isenta). Isentos por WCAG 1.4.3: desabilitado, logotipo G e linhas decorativas.

### 3.4 Fluxos exercitados no protótipo (cliques reais, 360×800)

- `#/entrar`: renderiza «Entrar na mesa»; Google mostra «Acesso pelo Google: simulado — fora do protótipo…» e não navega; [Mostrar] alterna `text/Ocultar/password/Mostrar`; credencial errada → bloco `role=alert` «Não foi possível entrar / E-mail ou senha não conferem. Confira e tente de novo.»; credencial correta → `#/campanhas`.
- `#/criar-conta` → `#/criar-conta/enviado` («Verifique seu e-mail»); [Reenviar link] → botão «Reenviar em 30 s» desabilitado + status «Link enviado de novo. Confira sua caixa de entrada.».
- `#/esqueci-senha` → `#/esqueci-senha/enviado`; «Abrir o link do e-mail (simulação)» → `#/redefinir-senha?token=<gerado>`; nova senha salva → `#/entrar?motivo=senha` com «Senha alterada. Entre com a nova senha.»; login com a nova senha → `#/campanhas`.
- `#/redefinir-senha?token=expirado` → «Este link não vale mais»; `#/redefinir-senha` sem token → «Link incompleto»; `#/confirmar-email?token=expirado` → «Não deu para confirmar este e-mail»; `?token=valido` → «E-mail confirmado».
- `#/trocar-senha` logado: troca válida → toast «Senha alterada. As outras sessões desta conta foram encerradas.» e `#/campanhas`; senha atual errada → inline «Senha atual incorreta.» com foco no campo; sem sessão → `#/entrar?voltar=%2Ftrocar-senha`.
- `#/convite/vale-7k2p/aceitar` como visitante → «Entrar em «Crônicas do Vale»» com [Continuar com o Google] (1) e 3 campos + requisito; com sessão, a prévia mostra «Conectado como …» + [Entrar nesta mesa].
- Roteiro → passo 13 (Auth v2) leva a `#/entrar` deslogado; Ajuda → Sua conta → [Trocar senha].

## 4 · Como reproduzir

```bash
python3 -m http.server 8130 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven
# wireframes  http://127.0.0.1:8130/ux/04-wireframes/index.html      (#e2, #e12, #e17, #e18)
# DS          http://127.0.0.1:8130/ux/05-design-system/index.html  (#c24 … #c32, #tokens-auth, #contraste)
# mockups     http://127.0.0.1:8130/ux/06-mockups/index.html        (#t-av01 … #t-av10, #t-av01e …)
# protótipo   http://127.0.0.1:8130/ux/07-prototipo/index.html#/entrar   (#/criar-conta, #/esqueci-senha, #/redefinir-senha?token=exemplo-valido, #/trocar-senha)
```

Scripts de medição (scratch do agente, fora do repositório): Playwright (Chromium do `app/e2e/node_modules`) com `python3 -m http.server`; varredura de contraste própria (composição de fundo por ancestrais, isentos desabilitado/logotipo/decorativo), alvos por `getBoundingClientRect()`, overflow por `scrollWidth/clientWidth` do `documentElement`, `node --check` nos scripts inline.

## 5 · Limites e o que não foi verificado

- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS (`safe-area`, `visualViewport`, teclado virtual) e Firefox (`@container`/`color-mix`) — as medições são Chromium headless; zoom 200% e alto contraste do Windows; backend real (OAuth Google, envio de e-mail, expiração de token) — o protótipo é simulado e o duplo do OAuth é do U4/U7.
- **Decisões registradas do U2 (handoff §4):** (1) ordem de tabulação vence o desenho ASCII (links depois do submit) — mantida nos 3 artefatos; (2) AX-01 nas 3 telas de 3 campos em 1280 aceita rolagem interna de 47–145 px até o submit (nota no AC-107); (3) raio 4 px no botão Google mantido; (4) rótulo único «Continuar com o Google»; (5) [Mostrar] é texto, não ícone; (6) nenhum botão desabilitado por campo vazio; (7) splash antes de `/entrar` e `/redefinir-senha` ligado no protótipo (`#splash`); (8) `h1` sem anel (destino de foco); (9) estados sem quadro no U2 (offline, 5xx, `?voltar=`, convite com sessão, 409) desenhados em AV-01O/R/V, AV-09E/S e AV-10E.
- **`ux\03` / `ux\08`** são documentos; a conferência foi por leitura (contagens, IDs, links conduzidos a `03`/`08`/READMEs).
