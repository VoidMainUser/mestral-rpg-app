# Revalidação pós-revisão (A11) — passos, medições e prints

- **Data:** 2026-12-29
- **Alvo:** `ux\07-prototipo\index.html` (após as correções do A11) — protótipo servido por servidor estático local em **porta efêmera 8791**, encerrado ao fim.
- **Navegador:** Chromium headless (`HeadlessChrome/158.0.0.0`, Windows 11), via CDP. Viewports: **1280×720** (DPR 1) e **360×800** (DPR 2, mobile).
- **Scripts/logs:** fora do projeto (`%LOCALAPPDATA%\Temp\a11\`); nada de harness dentro do repositório.
- **Código do original (`mestral-rpg-app`) e artefatos proibidos:** não tocados.

## Como foi aberto e encerrado

```bash
python3 -m http.server 8791 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/07-prototipo
# ... medições em Chromium headless via CDP ...
curl --max-time 2 http://127.0.0.1:8791/index.html   # depois do encerramento: 000 (exit 7) — porta livre
```

Estado inicial limpo: `localStorage.clear()` → recarga → `#/campanhas` com os dados de exemplo.

## Medições (o que mudou)

| Correção | Medição | Resultado |
|---|---|---|
| **R-01** link de texto | `a[href="#/licenca"]` em `#/campanhas` (1280×720) | **102×44 px** (antes 102×17) |
| **R-01** varredura de alvos | 360×800, 16 rotas (`campanhas`, `importar`, `licenca`, `mesa`, `ficha`, `ficha/lira`, `ficha/lira/editar`, `ficha/yara`, `combate`, `caderno`, `biblioteca`, `ajuda`, `campanha`, `convites`, `ajustes`, rota inexistente) | overflow horizontal **0** em todas; **0 alvos < 44 px** (só os `input.ms-caixa__entrada` 1×1 ocultos no editor, cujo `label` é o alvo ≥ 44 — mesma observação do A9) |
| **R-01/R-13** em 1280×720 | `#/campanhas` | overflow **0**; 0 ocorrências de «em cache» no texto visível |
| **R-08** ordem do feed | `#/c/cr/mesa` (dados de exemplo) e Mesa nova do e2e | `.ms-apontamento` índice **0**, `.mesa-instalar` índice **1** (Mesa nova: `Próximo passo` 0, apontamento 1, instalar 2) |
| **R-09** resumo sticky | `#/c/cr/ficha/lira` → `getComputedStyle(.ficha-resumo).position` | **`sticky`**; com `.app-corpo.scrollTop = 600` o bloco fica preso no topo (top 435 → 181 px) e o conteúdo rola por baixo |
| **R-10** selo Manual | `#/c/cr/ficha/yara` | `Calculado derivados pelo servidor · Manual CA ajustada à mão`; CA 15 com nota «Armadura de couro (11 + DES) + 1 (escudo do mestre)» |
| **R-12** identidade PT | `#/c/cr/ficha/lira` (Mestre) e `#/c/cr/ficha` (jogador Rafa) | «Guerreiro 1 · **Humano · Artesão**» (antes «Human · Artisan»); personagem do e2e: «Guerreiro 1 · Elfo (High Elf) · Artesão · de Você» |
| **R-13** rótulos offline | `#/c/cr/mesa` com `demoRede='offline'` | selo «guardado no aparelho · 17:39»; 0 «em cache» no texto visível |
| **R-14** Enviar × Rolar | `compositor` na Mesa | enviar = `ms-btn ms-btn--secundario ms-btn--48 ms-btn--icone` (**44×48**); rolar = `ms-btn--primario` (único primário amarelo) |
| **R-15** botão de histórico | feed com `inicio > 0` | texto exato «Carregar eventos anteriores» |
| **R-03** retrato | editor de Lira (`#/c/cr/ficha/lira/editar`), `DOM.setFileInputFiles` via CDP | `.txt` → «Use uma imagem PNG, JPEG ou WebP.» (sem foto); PNG 1×1 → foto no avatar + salva (`retrato` no `localStorage`) + toast «Retrato atualizado — visível só para a mesa.»; PNG > 2 MiB → «A imagem passa de 2 MiB — escolha uma menor.» e **mantém** a foto anterior; «Remover retrato» → `retrato = null`, avatar volta à inicial «L»; lista de fichas exibe 1 foto + iniciais «T», «Y» |
| **R-04** convite com sessão | usuário temporário «Bia» (fora da mesa) + `#/convite/vale-7k2p` e `…/aceitar` | prévia: alerta «Você já está na sua conta» + botões «Entrar nesta mesa» / «Ir para Minhas campanhas»; aceite: «Este convite não entra na sua conta atual» + «Copiar mensagem para o mestre» + campo `#convite-msg` com o texto (nome da mesa e e-mail). Sem permissão de clipboard no headless, a mensagem fica visível/selecionável no campo (fallback manual) |
| **R-04** aceite com e-mail existente | formulário de aceite com `nina.a11@exemplo.com` (conta criada antes) | alerta de erro + botão «Copiar mensagem para o mestre» + `#convite-msg` com o texto |
| Runtime | `window.__errs` em todas as etapas | **0 erros** |

## Roteiro P-05…P-13 (R-19) — exercitado em 360×800

1. **P-05** `reiniciarPrimeiroUso()` → `#/primeiro-acesso`; nome «A», e-mail «x», senha «123» → erros PT-BR campo a campo («Digite seu nome (2 a 80 caracteres)» etc.), hash permanece; válido («Mestre A11», `mestre.a11@exemplo.com`, senha 10+) → `#/campanhas`, `setupFeito = true`.
2. **P-06** criar campanha só pelo nome («Crônicas do Vale») → `#/c/<id>/mesa`; cartão «Próximo passo» presente; ordem no feed: Próximo passo → apontamento → instalar.
3. **P-07** Convites → gerar link (72 h) → token `vale-vc6kwt`, link copiável exibido uma vez.
4. **P-08** Template: Guerreiro + Elf → subespécie «High Elf» + Artesão + 2 de 2 perícias («2 de 2 escolhidas») → salva; folha abre com derivados (PV 10/10, CA 16, Iniciativa +0, avatar «L»).
5. **P-09** Rolar «Salvaguarda de Força» pela folha → cartão de rolagem cai no feed; Rolar 1d20 na Mesa → cartão no feed; «Próximo passo» some com os 3 passos concluídos.
6. **P-10** Visitante: prévia pública mostra mesa/papel/validade, sem conteúdo da campanha (botões «Aceitar convite» / «Já tenho conta — entrar»).
7. **P-11** Aceite com conta nova (`nina.a11@exemplo.com`) → `#/c/<id>/mesa` como jogador, `membros = 2`, apontamento de 1º uso visível.
8. **P-12** Aceite com e-mail já existente → barrado com dica + saída «Copiar mensagem para o mestre» + mensagem pronta.
9. **P-13** `reiniciarDemo()` + `trocarPapel('player')` → `#/c/cr/ficha` abre direto a folha de Lira (jogador não vê lista de fichas).

Depois do e2e o banco de demonstração foi restaurado (`reiniciarDemo()`).

## Prints (prova)

**1280×720**
- `1280x720-01-mesa-apontamento-antes-do-instalar.png` — apontamento antes do cartão de instalação; Enviar secundário, Rolar primário; «Carregar eventos anteriores» sem contagem (R-08, R-14, R-15).
- `1280x720-02-ficha-sticky-resumo-selo-manual.png` — folha da Yara: avatar, resumo sticky PV/CA/Iniciativa, selos Calculado + Manual (R-03, R-09, R-10, R-12).
- `1280x720-03-editor-retrato.png` — editor com a seção Retrato (avatar inicial, Trocar retrato, dica) (R-03).
- `1280x720-04-convite-previa-com-sessao.png` — prévia com sessão ativa: alerta + «Entrar nesta mesa» (R-04).
- `1280x720-05-convite-limite-com-saida.png` — aceite com sessão: limite honesto + copiar mensagem + campo com o texto (R-04).

**360×800**
- `360x800-01-mesa-apontamento-antes-do-instalar.png` — ordem do feed no celular; compositor em 2 linhas com Enviar secundário (R-08, R-14).
- `360x800-02-ficha-sticky-resumo-selo-manual.png` — folha 360 com resumo sticky + selos (R-09, R-10).
- `360x800-03-editor-retrato.png` — editor 360 com Retrato (R-03).
- `360x800-04-campanhas-link-licenca-44.png` — «Licença e créditos» com alvo 44 px (R-01).
- `360x800-05-convite-previa-com-sessao.png` — prévia 360 com sessão ativa (R-04).
- `360x800-06-convite-limite-com-saida.png` — aceite 360 com limite + saída (R-04).

## O que esta revalidação **não** verificou

- Leitor de tela real, teclado virtual real, safe-area real, Safari/iOS, Firefox, zoom 200%, alto contraste — seguem **não verificados** (R-11 → gate da Fase B em `ux\08`).
- Instalação PWA/service worker reais — simulados por desenho.
- O e2e foi dirigido por handlers do próprio protótipo (mesmos caminhos que os cliques) — não é prova de acessibilidade por teclado.
