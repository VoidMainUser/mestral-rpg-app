# Resumo UI — Login v2 sobre «Vela e tinta»

- **Card:** U2 · **Data:** 2026-12-30 · **Escopo:** camada de entrada (fora do shell). Nada implementado.
- **Base:** U1 (`ux\13-auth-ux` — 10 telas AV-01…AV-10, 9 fluxos, 36 critérios AX) + DS «Vela e tinta» (`ux\05-design-system` — 100 tokens, C1–C23, tema claro, AA, alvos ≥44) + splash (`ux\12`).

**Veredito:** o U1 definiu **o que** cada tela diz e em que ordem; este pacote define **como ela se parece**. São **9 componentes novos (C24…C32)** — cartão de auth, botão «Continuar com o Google», campo de senha com mostrar/ocultar, lista de requisitos, alerta inline, banner de status, botão-link, estado «enviando» e divisor «ou» — montados sobre os tokens e as classes do DS, com **10 telas (AV-01…AV-10), 42 estados e 84 quadros 1:1** (360×800 e 1280×720) nos dois temas. **Contraste: mínimo 6,02:1 no escuro e 5,11:1 no claro (0 falhas); alvos: menor lado 44 px (0 abaixo)** — medido no navegador, não estimado.

**As 7 decisões visuais que definem o desenho**
1. **Superfície: Configure.** Nada de herói nem de cartão de marketing: título → estado → ação em ~5 s, ritmo vertical e hierarquia de texto. 1 ação por bloco; nunca duas lado a lado.
2. **Cartão só em ≥ 720 px.** No 360 a tela é plana sobre `--cor-fundo` e a marca vive no cabeçalho de 56 px (PublicShell). Em 1280 a marca desce para o topo do cartão (símbolo 32 + «Mestral» 20 px) e o cabeçalho guarda só o tema. **A marca nunca aparece 2×.** Mesmo DOM, mesma ordem — só a moldura muda.
3. **Google é superfície de marca, não cor de ação.** O âmbar continua sendo a única cor de ação do produto; o botão do Google usa a superfície da diretriz Google Identity (branco no claro, `#131314` no escuro, borda `#747775`/`#8E918F`, raio 4 px) e o G em 4 cores oficiais **inline** (zero requisição externa).
4. **Ordem de tabulação vence o desenho ASCII do U1.** O U1 desenha «Esqueci minha senha» acima de [Entrar], mas declara a ordem de foco [Entrar] → [Esqueci] → [Criar conta] com a regra «DOM = visual». Prevalece a ordem de foco (AX-04): os links ficam **depois** do submit.
5. **Campo de senha com botão de TEXTO** («Mostrar»/«Ocultar», 13 px/600, alvo 44×44 dentro do campo, `aria-label` «Mostrar senha»/«Ocultar senha» + `aria-pressed`) — a palavra é a do U1 e o nome acessível contém o texto visível (SC 2.5.3).
6. **Requisitos de senha em lista de 1 item** (círculo vazio → ✓) + nota «Pode ser uma frase.»: reproduz a frase do U1 sem medidor de força, sem símbolo/número/maiúscula (AX-22).
7. **Erro de ação é um bloco que recebe foco** (`role="alert"` + `tabindex="-1"` abaixo do `h1`); motivo/sucesso/cooldown são `role="status"`, nunca focados. Erro de campo é `.ms-campo__erro` colado ao campo, com `aria-invalid` + `aria-describedby` e foco no primeiro inválido.

**O que o U3 consome**
- **CSS:** `css\auth-ui.css` (fonte única: 100 tokens do DS + 10 novos + C1/C2/C17/C18/C23 + C24…C32). Regra crítica: a troca 360 → cartão é **`@container (min-width: 720px)` sobre `.ms-auth`** (`container-type: inline-size`) — num quadro de largura fixa, `@media` olharia a janela e desenharia o layout errado.
- **Catálogo:** `index.html` — 84 quadros 1:1 (42 estados × 2 viewports), palco de estados de cada componente nos 2 temas, tabela de contraste/alvos ao vivo, handoff. Alternador global e por quadro (Escuro | Claro).
- **Amostras:** `telas\*.html` — as 10 telas em página standalone (`?tema=claro`; [Mostrar]/[Ocultar], tema e requisitos vivos).
- **O que vira quadro nos mockups/protótipo:** a tabela §6.2 do handoff (AV-01…AV-10 com os estados que viram quadro).

**Números medidos** (detalhe e método em `02-analysis\04-contraste-alvos.md`)
- Pares de token: **41 pares**, 0 falhas. Menor texto **5,44:1** (escuro) / **5,11:1** (claro); menor UI **3,83:1** / **3,55:1**.
- Varredura do DOM (84 quadros × 2 temas): **858 nós de texto** por tema, menor **6,02:1** (escuro) e **5,11:1** (claro), **0 falhas**; **576 controles** por tema, menor lado **44 px**, **0 abaixo**; 110 ações de 48 px, **0 com altura < 48**.
- Dobra em 360×800: `h1` em 72–96 px; 1ª ação em 142 px (AV-01, Google) … 519 px (AV-09, 3 campos antes do submit, por ordem do U1 §2).
- Rolagem interna: 16 dos 84 quadros rolam dentro da moldura — estados com alerta e as 3 telas de 3 campos em 1280×720 (AV-02 834 px, AV-08 767 px, AV-09 865 px de cartão).

**Aberturas para o dono / U1 (detalhe em `05-handoff-u3.md` §6.4)**
1. **AX-01 × 3 campos em 1280×720.** «Cartão inteiro sem rolagem» não é alcançável em AV-02/AV-08/AV-09 com alvos 44/48 (faltam 47–145 px). Recomendação: aceitar a rolagem nessas 3 telas — o formulário está inteiro até o submit; alternativa: pedir o nome depois (muda o U1 §2/§5).
2. **Raio 4 px no botão Google** (diretriz) × 10 px do DS (`--raio-md`). Recomendação: manter 4 px.
3. **Ordem de tabulação × desenho ASCII** (§ acima): confirmar que prevalece a ordem de foco declarada.
4. **D-03** segue em aberto no U1 (rótulo «Continuar com o Google»): se mudar, é uma string em 3 lugares.

**Limites:** medições em Chrome headless 159 (Playwright) em 1440×900 (catálogo), 360×800 e 1280×720 (amostras). **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS (`safe-area`, teclado virtual, `visualViewport`), Firefox (`color-mix`, `@container`), zoom 200%, alto contraste do Windows, teclado virtual em aparelho real (AX-12), tempo real de resposta do servidor.

SOURCES (NAVEGAÇÃO — CAMADA 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\01-componentes-novos.md
 -> C24…C32: anatomia, tokens, estados, aria, teclado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\02-tokens-novos.md
 -> tokens novos e por que não há outros
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\03-telas-estados-splash.md
 -> mapa tela × estado, dobra, splash → auth
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\04-contraste-alvos.md
 -> pares AA, alvos, varredura, rolagem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\05-handoff-u3.md
 -> handoff, quadros, achados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\03-dossiers\medicoes-auth-ui.md
 -> medições brutas
