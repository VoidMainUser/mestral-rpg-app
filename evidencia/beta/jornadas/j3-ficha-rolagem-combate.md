# Jornada 3 · Ficha → Rolagem (V/D) → Combate com Teste de Morte

- **App:** https://mestral-rpg.fly.dev · **Data:** 2026-12-30 · **Login usado:** login do cofre usado (Mestral-RPG, `beta-mestre@mestral.local`, sem imprimir senha — `browser_vault list` devolveu o item, `fill` ok, 2 campos preenchidos).
- **Viewports:** 1280×720 e 360×800 (emulação CDP sobre navegador real; sessões isoladas `beta-j3-gm`/`beta-j3-gm2`).
- **Campanha:** `BETA-J3` (id `8be5b077-7502-480e-abfd-9f846fa1455c`) — criada com o mestre; **2 personagens pelo template 5e 2024**: **Kael-J3** (Guerreiro/Humano/Criminoso; PV 10/10, CA 16, prof. +2, ficha `a82a32d9…`) e **Seraphine-J3** (Ladino/Elfo Wood Elf/Artesão; PV 8/8, CA 11, prof. +2, ficha `e81123c7…`). Nenhuma outra campanha tocada.

> **Atrito de ambiente (contexto, não achado de produto):** com 6 jornadas em paralelo, o teto de conexões WS do servidor (`4408 too_many_connections`, `wsClients` ~5–12) deixou a sessão em estado «Sem conexão / ao vivo pausado» por longos trechos. O app degrada graciosamente (cache + fila), mas ações que exigem conexão (criar personagem, iniciar combate, dano/cura) ficam bloqueadas até o socket voltar. Reconexão automática com backoff funcionou quando houve vaga. Prints `j3-00-*`.

---

## Passo 1 · Ficha → rolagem (perícia e ataque)

| Campo | Conteúdo |
|---|---|
| **Ação executada** | Na folha do Kael-J3 (1280): clique em **Percepção (1d20+2, proficiente)**; depois em **Acerto · Longsword (1d20+2)**. |
| **Esperado** | 1 toque rola usando a expressão derivada do servidor; cartão auditável no feed (expressão, dados, modificador, total) com o modificador da ficha; toast com o rótulo. |
| **Viu** | Percepção: `1d20+2 · 13 + 2 = 15`; Acerto Longsword: `1d20+2 · 3 + 2 = 5`. Ambos no feed com autor «Você», hora e «Sem CD · Total N». Toast «Percepção: 15» / «Acerto · Longsword: 5». **Modificadores conferem**: Percepção proficiente = SAB(+0) + prof(+2) = **+2**; ataque = FOR(+0) + prof(+2) = **+2** — batem com a folha (atributos, PV/CA/iniciativa derivados pelo servidor, selo «Calculado»). |
| **Print** | `imgs/j3/j3-01-pericia-percepcao-feed.png` |
| **Gravidade** | — (passou) |
| **Impacto numa mesa real** | Rolagem da ficha é imediata e auditável; o mestre/jogador confia no número porque a conta aparece. |

## Passo 2 · V/D (vantagem, desvantagem, cancelamento)

| Campo | Conteúdo |
|---|---|
| **Ação executada** | Segmented **Normal · Vantagem · Desvantagem** na folha do Kael: (a) Vantagem → Percepção; (b) Desvantagem → Percepção; (c) tentar V+D ao mesmo tempo; (d) repetir Vantagem→Percepção em **360×800** na ficha da Seraphine. |
| **Esperado** | Vantagem = rola 2d20 e fica o maior (dado descartado legível, não só por cor); desvantagem = o menor; **V+D se cancelam** (rolagem normal); anúncio visual claro do estado; dano sem V/D. |
| **Viu** | (a) Vantagem: `2d20kh1+2 · 2 (descartado) 6 + 2 = 8` — selo «Vantagem» no cartão, maior mantido. (b) Desvantagem: `2d20kl1+2 · 14 (descartado) 9 + 2 = 11` — menor mantido, selo «Desvantagem». Segmented migra com `aria-pressed` e os rótulos dos botões mudam para «… (2d20kh1+2) com vantagem» / «… (2d20kl1+2) com desvantagem». (c) **Cancelamento inalcançável na UI**: o controle é um segmented **exclusivo** (Normal/Vantagem/Desvantagem); clicar Vantagem com Desvantagem ativa **substitui** (estado vira Vantagem pura, `aria-pressed` sai de Desvantagem). Não há combinação V+D nem texto «Vantagem e desvantagem se cancelam». (d) Em 360 o mesmo fluxo funcionou (Seraphine, Percepção com vantagem: `2d20kh1+2 · 1 (descartado) 1 + 2 = 3`). Dano não tem V/D (texto da folha: «dano não tem V/D»). |
| **Prints** | `imgs/j3/j3-02-vantagem-percepcao.png` · `imgs/j3/j3-03-desvantagem-percepcao.png` · `imgs/j3/j3-21-mesa-vantagem-360.png` |
| **Gravidade** | **Atrito (J3-01)** — cancelamento V+D não representável na ficha |
| **Impacto numa mesa real** | Mesa de 5e lida com V+D o tempo todo (ex.: lutador com vantagem de flanco + desvantagem de exaustão). Hoje o jogador precisa **saber** que deve clicar em «Normal» — nada na tela diz isso; risco de rolar com vantagem/desvantagem errada sem perceber. |

## Passo 3 · Combate a partir das fichas + ordem/turno

| Campo | Conteúdo |
|---|---|
| **Ação executada** | Combate → **Iniciar combate** → título «BETA-J3 · Emboscada», as 2 fichas marcadas → **Rolar iniciativas e começar**. Depois, pelo menu **⋯ Ações do combate → Adicionar combatente avulso** («Goblin-J3», iniciativa 12). Repetir o início em 360×800. |
| **Esperado** | Servidor rola iniciativa (d20+DES) para cada ficha e monta a ordem; topo «Rodada N · Turno X/Y · Próximo: …»; turno atual destacado **com texto** (não só cor); avulso entra na ordem sem PV. |
| **Viu** | 1280: painel «**BETA-J3 · Emboscada · Rodada 1 · Turno 1/2 · Próximo: Seraphine-J3**», linhas Kael (15, CA 16, PV 10/10, selo «Turno atual») e Seraphine (15, CA 11, PV 8/8); a aba Combate ganha o selo «**Sua vez**» (ambos são do mestre). **Avançar** funcionou: Turno 2/2 «último turno (depois nova rodada)» → **Rodada 2 · Turno 1/2**; «Anterior» **desabilitado** no turno 1/1 (no-op honesto). Avulso Goblin-J3 entrou em 3º (iniciativa 12) com «sem ficha vinculada» e **sem PV** (texto correto do modelo). **Em 360×800 o início travou (ver J3-03)**: o botão «Rolar iniciativas e começar» é visível e habilitado, mas cliques físicos e Enter não chegam ao botão (ver Passo 6/360). |
| **Prints** | `imgs/j3/j3-04-combate-ordem-iniciativa.png` · `imgs/j3/j3-05-combate-rodada-2.png` · `imgs/j3/j3-16-acoes-do-combate.png` · `imgs/j3/j3-22-iniciar-combate-360.png` |
| **Gravidade** | **Bloqueador em 360 (J3-03)** — iniciar combate |
| **Impacto numa mesa real** | No desktop o caminho «das fichas» está completo e legível. **No celular o mestre não consegue começar o combate por toque/teclado** nesta tela — fluxo central da noite travado no viewport «primeiro cidadão». |

## Passo 4 · Condição, dano, PV 0

| Campo | Conteúdo |
|---|---|
| **Ação executada** | Folha do combatente Kael → **Condições do tracker**: aplicar **Envenenado · 2 rodadas**; fechar e conferir a linha; depois **dano 4** pelo botão de PV da linha (folha «Cuidar · PV»); depois levá-lo a 0; e a Seraphine a 0 com dano exato. |
| **Esperado** | Condição aparece na linha do painel (e separada de «Da ficha»); dano muda o PV da **ficha** (mesma fonte) e gera evento no feed; PV 0 = estado **Caída** (ou **Morta** se excedente ≥ PV máx.). |
| **Viu** | Condição **«Envenenado · 2 rodadas»** aplicada no tracker, visível na linha do painel e removível por botão nomeado («Remover condição Envenenado de Kael-J3»). Dano 4: PV **10 → 6** na linha e na ficha (evento `hp` no feed «Kael-J3: 8 → 10» do setup + «PV: 10 → 6»). Dano 99 no Kael (6 PV, máx. 10): **morte direta** — selo «**Morta**», contador **0✓ · 3✗**, PV 0/10 (regra 5e 2024 aplicada pelo servidor, como a própria folha «Cuidar · PV» anuncia). Seraphine com dano exato 8 (8→0): selo «**Caída**», contador 0✓ 0✗, PV 0/8 — **sem** morte. Os dois estados coexistem corretamente no mesmo painel. |
| **Prints** | `imgs/j3/j3-06-condicao-envenenado.png` · `imgs/j3/j3-06b-condicao-na-linha.png` · `imgs/j3/j3-07-dano-4-kael.png` · `imgs/j3/j3-08-kael-morto-dano-massivo.png` · `imgs/j3/j3-09-seraphine-caida-0-0.png` |
| **Gravidade** | — (passou) · exceção coberta em J3-02 (morta continua recebendo teste) |
| **Impacto numa mesa real** | Condições do tracker e PV da ficha são uma fonte só — sem divergência painel × ficha. A linha «excedente ≥ máx → morte» está explicada na folha **antes** de aplicar. |

## Passo 5 · Teste de morte no turno do caído (3 sucessos / 3 falhas)

| Campo | Conteúdo |
|---|---|
| **Ação executada** | Com Seraphine **Caída** (0 PV) e Kael **Morta**: **Próximo turno** até o turno dela; rolar testes pelo botão do painel; pular e re-rolar em rodadas seguintes até um terminal; repetir o ciclo (curar 1 → dano 1) para buscar o outro terminal. |
| **Esperado** | Ao chegar o turno do caído: banner «Turno de \<nome\> — Teste de morte», ação única grande **Rolar por \<nome\> (1d20)**, contador 3×3 na linha; 3 sucessos → **Estável**, 3 falhas → **Morta**; mestre pode pular o turno. |
| **Viu** | **O turno NÃO é automático nem pulado**: ao avançar para o turno da Seraphine, o painel troca os botões de navegação por **«Rolar por Seraphine-J3 (1d20)»** + **«Pular turno do caído»** e mostra o banner «**Turno de Seraphine-J3 — Teste de morte · role 1d20 · CD 10 · 0 de 3 sucessos · 0 de 3 falhas**». Quem avança é o mestre (botão manual); o próximo turno/rodada só anda com a rolagem ou com «Pular turno do caído» («Turno do caído pulado» no feed). Rolar: resultado no painel («1 de 3 sucessos») **e** cartão próprio no feed com a conta (`1d20 16 · Sucesso · 1 de 3 sucessos · 1 de 3 falhas · CD 10`). Caminhos exercitados: **Morta** na 1ª sequência (2✓ 3✗ — marcados ✓✓··· ✗✗✗) e, após curar/re-cair, **Estável** na 2ª (3✓ 2✗ — ✓✓✓ ✗✗·), com o chip do feed «23→13 · **Estável**». No turno dela **estável**, o teste **não** é mais cobrado (botões voltam a Anterior/Próximo turno). **Exceção (J3-02)**: a Kael **Morta** manteve «0✓ 3✗» e **continuou recebendo botão de teste** («Rolar por Kael-J3 (1d20)» na barra) nos seus turnos — ver achado. |
| **Prints** | `imgs/j3/j3-10-turno-do-caido-banner.png` · `imgs/j3/j3-11-seraphine-1-sucesso.png` · `imgs/j3/j3-12-seraphine-1s-1f.png` · `imgs/j3/j3-13-seraphine-morta-2s-3f.png` · `imgs/j3/j3-15-seraphine-estavel.png` · feed auditável em `imgs/j3/j3-18-combate-encerrado.png` (transcrição no relatório) |
| **Gravidade** | **Atrito (J3-02)** — morta ainda cobra teste no painel de combate |
| **Impacto numa mesa real** | O núcleo está certo e é legível para a mesa inteira (banner + botão único + contador + feed). O risco é operacional: **mestre distraído rola teste para quem já morreu** e o feed passa a dizer «Morta» repetidamente, confundindo o registro da noite. |

## Passo 6 · Cura, pular turno, encerrar (e pós-encerramento)

| Campo | Conteúdo |
|---|---|
| **Ação executada** | (a) **Pular turno do caído** (já no Passo 5); (b) **curar** a Seraphine Morta com 3 PV; (c) re-cair e estabilizar (Passo 5); (d) **Encerrar combate** pelo menu ⋯ com confirmação; (e) conferir as fichas depois; (f) repetir início + clique físico em **360×800** e o controle em 1280. |
| **Esperado** | Cura > 0 zera contadores e devolve consciência; encerrar confirma («histórico não fica») e volta ao vazio do papel; PV 0/morta sobrevivem ao encerramento na ficha; em 360, o botão primário responde a toque. |
| **Viu** | (a) Pular funciona («Turno do caído pulado» no feed, rodada avança). (b) Curar a **Morta** com 3 PV **ressuscita direto**: PV 3/8, selos de morte somem, contadores zerados no evento («Seraphine-J3: 0 → 3 de 8») — a folha «Cuidar · PV» da ficha também oferece «**Voltar a Caída**»/«Estável»/«Morta»/«✓ Sucesso»/«✗ Falha» manuais e «Rolar teste de morte (1d20)» fora do combate (print `j3-20`). (d) Confirmação diz a consequência («O histórico deste combate não fica guardado à parte — o que fica é o registro no feed») → painel volta a «**Nenhum combate ativo**» + Iniciar; selo «Sua vez» some da aba. (e) Fichas **persistem**: Kael «PV 0/10 · **Morta**», Seraphine «PV 0/8 · **Estável**» na lista de fichas após encerrar. (f) **360×800 (J3-03)**: com o formulário aberto (ambas as fichas marcadas, botão **habilitado** e visível, `getBoundingClientRect` [16,553,328,48] em 360×800), o clique físico no centro (180,577) atinge **LABEL/INPUT do título** (listener de captura registrou `LABEL :: Título do combate (opcional)` + `INPUT`), e Enter com o botão focado **também não dispara**; em 1280 o controle idêntico funcionou (clique registrou `BUTTON :: Rolar iniciativas e começar` e o combate começou). Logo, o bloqueio é específico do viewport 360 (camada/clique entregues ao campo de título, não ao botão). |
| **Prints** | `imgs/j3/j3-14-seraphine-curada-3-8.png` · `imgs/j3/j3-17-encerrar-confirmacao.png` · `imgs/j3/j3-18-combate-encerrado.png` · `imgs/j3/j3-20-ficha-kael-morto-360.png` · `imgs/j3/j3-22-iniciar-combate-360.png` |
| **Gravidade** | **Bloqueador em 360 (J3-03)** · cura-de-morta sem confirmação = **Atrito (J3-04)** |
| **Impacto numa mesa real** | Cura, pulo e encerramento são legíveis e o pós-estado é honesto. Mas **curar uma morta ressuscita sem nenhum aviso** (nem na folha «Cuidar · PV», que só diz «Estado final até o mestre reverter **ou alguém curar**») — um clique errado muda a história para sempre, sem confirmação nem desfazer. E no celular o combate sequer começa por esse botão. |

---

## Achados (J3)

### J3-01 · Atrito · V+D não se cancela na UI da ficha (segmented exclusivo)
- **Persona/ambiente:** Mestre, ficha do Kael-J3, 1280×720 (reproduzível em 360).
- **Passos:** folha → Desvantagem (pressionado) → Vantagem.
- **Esperado:** V+D = rolagem normal anunciada (AC-076: «cancelar V+D visível quando ambos marcados»).
- **Viu:** Vantagem **substitui** Desvantagem (`aria-pressed` sai de Desvantagem); Percepção volta a `2d20kh1+2`. Sem estado combinado nem texto explicativo.
- **Evidência:** transcrição dos botões acima; prints `j3-02`/`j3-03`.
- **Impacto:** jogador precisa saber de cabeça que deve voltar para «Normal».

### J3-02 · Atrito · Personagem Morto continua recebendo teste de morte no painel
- **Persona/ambiente:** Mestre, painel de combate, 1280×720.
- **Passos:** Kael Morta (0✓ 3✗) no topo da ordem → avançar até o turno dela → observar a barra de ações.
- **Esperado:** morta não rola mais teste (estados terminais silenciam o turno, como acontece com a Estável).
- **Viu:** barra mostra «**Rolar por Kael-J3 (1d20)**» + «Pular turno do caído» mesmo com 3 falhas; a folha da ficha reforça («Morta · use «Rolar por …» na barra do combate no turno do caído»).
- **Evidência:** painel após a morte (`j3-08`), banner do caído (`j3-10`), folha da morta (`j3-20`).
- **Impacto:** risco de rolar teste indevido e poluir o feed com «Morta» repetido.

### J3-03 · Bloqueador (360×800) · «Rolar iniciativas e começar» não recebe o toque
- **Persona/ambiente:** Mestre, `/combate/iniciar`, 360×800 (emulação CDP, DPR 2).
- **Passos:** abrir o formulário (2 fichas marcadas, botão habilitado e visível) → tocar no centro do botão (180,577) → nada acontece; repetir com Enter no botão focado → nada.
- **Esperado:** 1 toque começa o combate (como em 1280).
- **Viu:** listener de captura registrou o clique em `LABEL`/`INPUT` do título, não no botão; `elementFromPoint` no centro devolve o próprio botão e a cadeia de ancestrais está limpa (sem overlay/z-index), ou seja, o **alvo físico dos eventos de ponteiro/teclado emulaçã** cai no campo de título. Em 1280 o mesmo gesto registrou `BUTTON` e iniciou o combate (controle). **Não foi possível confirmar em aparelho físico** — pode ser artefato da emulação CDP em 360 (DPR 2/mobile) ou hit-area real do layout mobile; por isso bloqueia a jornada **neste ambiente** e precisa de confirmação em device real/emulador antes de virar correção.
- **Evidência:** `imgs/j3/j3-22-iniciar-combate-360.png`; rect [16,553,328,48]; log de cliques acima; controle 1280 ok.
- **Impacto:** se real no celular, o mestre não inicia combate pelo caminho principal no viewport prioritário.

### J3-04 · Atrito · Curar uma Morta ressuscita sem confirmação
- **Persona/ambiente:** Mestre, folha «Cuidar · PV» (painel de combate e ficha), 1280×720.
- **Passos:** Seraphine Morta (2✓ 3✗) → Curar 3.
- **Esperado:** ressurreição é ato pesado: confirmação/«desfazer» ou aviso de que cura > 0 volta a consciência mesmo após a morte.
- **Viu:** PV 0→3 direto, estado Morta removido, contadores zerados; único aviso prévio é a frase genérica da folha.
- **Evidência:** `j3-14-seraphine-curada-3-8.png`; feed «Seraphine-J3: 0 → 3 de 8».
- **Impacto:** clique errado apaga a morte da história sem volta fácil.

### J3-05 · Polimento · Painel de combate não mostra a conta da iniciativa
- **Esperado (AC-082/doc):** iniciativa exibida com a auditoria `(d20 n ± m)`.
- **Viu:** linha mostra só «Iniciativa 15» (sem dado/modificador); a auditoria só aparece no feed do evento de criação. Turno, próximo e selos estão corretos.
- **Evidência:** `j3-04-combate-ordem-iniciativa.png`.
- **Impacto:** conferir empate/desempate exige ir ao feed.

---

## O que NÃO foi testado (e por quê)

- **Turno do caído como jogador (segunda conta):** não criei jogador convidado — com o teto de WS (4408) e o tempo de jornada, o caminho do mestre (dono das duas fichas) cobriu banner/botões; a visão do jogador dono do caído (selo «Sua vez» no seu combatente) ficou **não verificada**.
- **Nat 20 / nat 1 no teste de morte** (crítico: volta com 1 PV / 2 falhas): não ocorreu nas sequências roladas (naturais observadas no feed: 9, 16, 5, 3, 4, 11, 17, 13). Regras anunciadas na folha, não exercitadas.
- **Dano em Caída = +1 falha** e **dano em Estável → volta a Caída**: não exercitados (prioridade foi 3×3/estável/morta/cura/encerrar).
- **Iniciar combate em 360 em aparelho físico:** só emulação CDP (ver J3-03) — confirmação pendente.
- **Combate como jogador (sem controles de mestre):** não exercitado (segunda conta não criada).
- **Offline real (fila de rolagem→reconexão) e tema claro:** fora do escopo J3 estrito; a degradação por teto WS foi observada incidentalmente, sem desligar a rede de propósito.

## Limpeza

- Repo: `git status` apenas `?? evidencia/beta/` (destino autorizado) + `?? .tmp-p3-pyramid/` pré-existente (P3, não tocado). HEAD inalterado `892eb2d`. Nenhum código alterado/commit/push.
- Scripts efêmeros: nenhum script de teste criado no repo; o único artefato temporário (bundle JS baixado para diagnóstico do WS) foi removido do scratch. Sessões de navegador descartáveis.
- Prints: `evidencia/beta/imgs/j3/` (26 arquivos `j3-00…j3-23`, incluindo 360: `j3-19`, `j3-20`, `j3-21`, `j3-22`).

RESUMO-J3
jornada: sim
bloqueador: 1
atrito: 3
polimento: 1
prints: 26

SOURCES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\imgs\j3\ -> prints numerados da jornada (V/D, ordem, condição, dano, PV0, cada estágio 3×3, estável, morta, cura, encerramento, 360)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md -> J06 (rolagem da ficha), J07 (PV/morte), J08/J09 (combate) como régua dos passos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md -> AC-075/076/077/079–086 como critérios implícitos dos passos
