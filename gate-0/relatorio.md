# Gate 0 — Relatório de fechamento da Fase A (UX)

**Projeto:** reconstrução UI-driven do Mestral RPG — mesa online de D&D 5e 2024 (SRD 5.2.1), pt-BR, GM + jogadores.
**Data:** 2026-12-29 · **Card:** A12 · **Destino:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
**Estado do Gate 0:** **AGUARDANDO APROVAÇÃO DO DONO** — a Fase B não foi iniciada (não existe `app\`, não há código de produção).
**Base deste relatório:** conferência real dos arquivos no disco (listagem, contagens, leitura dos
documentos de validação/revisão/correção) — nada abaixo foi copiado de resumo de card sem conferência;
divergências encontradas estão registradas.

---

## 1 · O que foi entregue (por subfase, com caminhos absolutos)

| Card | Entrega | Caminho absoluto |
|---|---|---|
| **A1** | Inventário funcional verificado do original (70 rotas, 8 tipos de evento, ficha, rolagem, combate, catálogo 14 tipos · 1.326 registros, NPCs, notas, export v2, PWA) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` |
| **A2** | Pesquisa: 3 personas, 17 trabalhos, 13 princípios, anti-metas, 24 cortes | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` |
| **A2** | Jornadas J01–J16 (roteiro de uma noite de jogo, com estados vazio/carregando/erro/offline) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` |
| **A3** | Arquitetura de informação: 5 abas (Mesa · Ficha · Combate · Caderno · Biblioteca), matriz GM×Jogador, estados, ajuda em 3 camadas, medidas 360×800 / 1280×720 | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` |
| **A3** | ADRs das direções do dono | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` · `ADR-0002-ajuda-primeiro-uso.md` · `ADR-0003-templates-de-personagem.md` · `ADR-0004-chat-e-rolagem-ao-vivo.md` · `ADR-0005-cortes-menos-e-mais.md` (pasta `decisoes\`) |
| **A4** | Wireframes lo-fi anotados — 57 telas × 2 viewports (114 quadros) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` · `README.md` |
| **A5** | Design system «Vela e tinta»: 97 tokens, C1–C22, contraste AA, alvos ≥ 44 px, tema claro (C22) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` · `README.md` |
| **A5** | ADR da direção visual | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0006-direcao-visual.md` |
| **A6** | Mockups hi-fi — 23 telas-chave × 2 viewports (46 quadros) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html` · `README.md` |
| **A7** | Protótipo funcional navegável — arquivo único (HTML+CSS+JS inline, ~509 KB), 36 rotas + 404, painel Demo e Roteiro de 11 paradas + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` · `README.md` |
| **A8** | Critérios de aceite por tela + roteiro de teste — AC-001…AC-105, P-01…P-63, template de relatório | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` |
| **A9** | Validação real em navegador (Chromium headless, 1280×720 e 360×800): 2 relatórios + resumo + 58 prints | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\validacao-1280x720.md` · `validacao-360x800.md` · `resumo-validacao.md` · `evidencia\screenshots\` |
| **A10** | Revisão crítica do pacote — veredito APROVADO COM RESSALVAS, 19 achados (R-01…R-19) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md` |
| **A11** | Correções pós-revisão: 18 corrigidos, 1 justificado; 11 prints de revalidação + notas | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` · `evidencia\pos-revisao\notas.md` · `evidencia\pos-revisao\` |
| **D** | Testes de morte (PV 0): fluxo, estados, wireframes C7–C11/F7 + registro | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\10-testes-de-morte.md` |
| **D (ext.)** | Vantagem/desvantagem: fluxo, estados, wireframes F8/M10/M11 | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\11-vantagem-desvantagem.md` |
| **D/T** | ADRs de morte, V/D e tema claro | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0007-testes-de-morte.md` · `ADR-0008-vantagem-desvantagem.md` · `ADR-0009-tema-claro.md` |
| **G3** | Repositório git local (`main`, sem remote), `CONTRIBUTING.md`, log de inicialização | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\CONTRIBUTING.md` · `evidencia\git-init-log.md` |

**Entregáveis deste card A12:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` e
`C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` (este arquivo).

**Contagem de arquivos no destino antes deste card (conferida):** 102 arquivos fora de `.git\` —
`ux\` 16 · `decisoes\` 9 · `evidencia\` 75 (69 PNG + 6 `.md`) · raiz 2 (`CONTRIBUTING.md`, `.gitignore`).

---

## 2 · O que ficou aberto

### 2.1 Achados da revisão A10 — 0 pendentes, 1 justificado

- A10 registrou **19 achados** (4 Bloqueador · 9 Atrito · 6 Polimento).
- A11 fechou **18 corrigidos** (R-01…R-10, R-12…R-19) e **1 justificado** (R-11 — os critérios NÃO
  VERIFICÁVEIS do headless; virou gate de aceite da Fase B registrado em `ux\08`, seção «Fechamento
  de prova antes da Fase B (A11 · R-11)»). **Nenhum achado pendente.**
- **Divergência de contagem encontrada (registro franco):** o resumo do card A11 diz «18 de 19
  achados (4 Bloqueador, 9 Atrito, 5 Polimento) e 1 justificado (R-11)». A tabela do artefato
  `evidencia\correcoes-pos-revisao.md` (lida no disco) traz **18 linhas «corrigido» + 1
  «justificado»**, cobrindo 4 B + **8 A** + **6 P** = 18 (o justificado R-11 é um Atrito). A contagem
  correta que este relatório usa: **4 B · 9 A · 6 P = 19**; **18 corrigidos = 4 B + 8 A + 6 P**.
  Não há trabalho faltando — só o texto-resumo do card A11 estava impreciso.

### 2.2 Itens NÃO VERIFICÁVEIS (com motivo) — herança do A9

O A9 avaliou **104 critérios** (AC-001…AC-104; o AC-105 nasceu depois, no A11) e marcou **24 como
NÃO VERIFICÁVEL** em cada viewport, por limite declarado do navegador headless:

- **AC-003** texto de 80+ caracteres sem espaço não colado; **AC-010** teclado virtual real indisponível
  em headless; **AC-011** sem aparelho com notch/`safe-area` real; **AC-018** sem leitor de tela real
  (NVDA/VoiceOver/TalkBack); **AC-027** flash do tema medido só por valor pós-load + script no `<head>`
  (frames com CPU throttling não capturados); **AC-032** troca de tema com rascunho/template até o fim;
  **AC-036** cartão «Próximo passo» nos 3 passos; **AC-038** becos de forma exaustiva; **AC-040**
  `aria-busy` ausente no nó medido; **AC-052/054/056** setup/reset/aceite e2e completos; **AC-060/100**
  import/export reais de arquivo; **AC-068** chip «N novas»; **AC-070** atalhos e2e; **AC-077**
  sequências 20/1/Estável/Morta forçadas (Caída + contador + ação foram exercitados); **AC-079/080/081/085/086**
  iniciar/avulso/banner do turno do caído/encerrar combate; **AC-091** exclusões até confirmar;
  **AC-095** CRUD de NPC; **AC-098** código de reset/remover último mestre até o fim.
- **Por desenho do protótipo (não é falha):** PWA/service worker, servidor/banco/tempo real por
  WebSocket, login/senha reais e rolagem determinística no servidor são **simulados** na Fase A —
  nada disso foi aprovado como real.
- **O que o A11 fechou dessa lista (parcialmente):** o roteiro **P-05 → P-13** foi re-executado em
  navegador real (360×800): setup inválido→válido, criar campanha, convite, template (Elf→High Elf),
  rolagem da ficha/Mesa, prévia pública, aceite com conta nova, aceite com e-mail existente (barrado +
  saída), jogador na ficha (detalhe em `evidencia\pos-revisao\notas.md`). Isso cobre parte de
  AC-052/056/072/073 — **não** houve re-escrita da tabela dos 104 critérios, então a contagem oficial
  de OK/FALHA/NV segue a do A9 (abaixo).
- **AC-105 (retrato do personagem)**: acrescentado ao `ux\08` e ao protótipo no A11; foi exercitado
  manualmente no A11 (tipo inválido, > 2 MiB, remover) e citado em `evidencia\pos-revisao\notas.md`,
  mas **não** tem linha na tabela de validação A9 (que tem 104 critérios).
- **Gate de prova da Fase B (decidido no A11/R-11):** (1) 1 aparelho físico ou emulador com teclado
  virtual e `safe-area` (AC-010/011); (2) 1 sessão com leitor de tela real (AC-018); (3) frames de
  reload com CPU throttling (AC-027); (4) testes e2e de acesso, combate e export/import
  (AC-052/054/056/060/079–086/100).

### 2.3 Limitações de validação (declaradas)

- Validação só em **Chromium headless** (A9: Chromium 156 via Playwright; A11: `HeadlessChrome/158`
  via CDP). **Não** verificado em Safari/iOS, Firefox, zoom 200%, alto contraste do Windows, toque em
  aparelho físico.
- **Sem servidor real, sem PWA real, sem WebSocket real** — por desenho da Fase A.
- **Catálogo SRD no protótipo é amostra de 167 registros** cobrindo os 14 tipos; os contadores exibem o
  total real (14 tipos · 1.326 registros). O critério cobre apresentação/comportamento, não completude.
- **A11 não refez a validação completa** dos 105 critérios após as correções: revalidou
  especificamente os achados R-01…R-19 (medições + 11 prints + P-05…P-13). Não há uma segunda rodada
  A9 pós-A11.
- **R-16 (mockups sem quadros de morte/V-D) e R-17 (8 de 46 quadros claros)** foram fechados por
  **registro** no README dos mockups, não por desenho novo (decisão do A11, prevista pela revisão).
- **Lacunas de servidor que o desenho contorna mas não resolve** (decisão do dono, §3.5): aceite de
  convite com conta existente, rótulo da rolagem viajar para todos, PV de combatente avulso, sair da
  campanha pelo jogador, reset do GM, crônica no servidor.

### 2.4 Falhas de card / incidentes registrados

- **Cards G (`t_886ebe53`) e G2 (`t_a5d4c8fe`) crasharam no spawn (exit 1)** e foram fechados por
  substituição: o trabalho foi entregue pelo **G3 (`t_9635d5e9`)** — repositório em `main`, commits
  semânticos de A1–A5, `CONTRIBUTING.md` (registrado em `evidencia\git-init-log.md`, seção «Supersede»).
- **Sonda P (`t_6667b92e`)** deixou um worktree e uma branch temporários; **removidos neste card A12**
  (ver §8 higiene).
- **Nenhum outro card falhou**; A1–A11, D, T e G3 constam como `done` no quadro.

---

## 3 · Decisões que precisam do dono (com recomendação)

| # | Decisão | Por que precisa de você | Recomendação |
|---|---|---|---|
| 1 | **Aprovar o Gate 0** | Fechamento da Fase A e início da Fase B | **Aprovar** (com a lista de ajustes em §5, se houver) |
| 2 | **Ratificar o ADR-0007** (testes de morte: regra 5e 2024, cobrança no turno do caído, mesma área de PV) | É **aumento de escopo**: o servidor não tem rota de teste de morte nem `deathState` no DTO de combate; a Fase B precisa criar rota/extensão atômica + evento de feed + «pular turno do caído» | **Ratificar** e incluir na Fase B como está desenhado (é o que o dono pediu ao ver os wireframes); se corte, cortar explicitamente para «estado de morte só informativo» |
| 3 | **Ratificar o ADR-0008** (V/D como segmento Normal · Vantagem · Desvantagem, `2d20kh1/kl1`, dois d20 no feed) | Decisão de desenho; a maior parte já é suportada pela gramática `kh/kl` do servidor | **Ratificar** (baixo custo de Fase B; só cliente compõe a expressão) |
| 4 | **Ratificar o ADR-0009** (tema claro opcional; escuro segue padrão; controle em Ajuda → Este dispositivo; preferência no dispositivo) | Ratificação do tom exato da paleta e da decisão «sem tema por usuário no servidor» | **Ratificar** o desenho; ajustes finos de cor podem entrar como polimento de Fase B |
| 5 | **Aceite de convite com conta existente** | Hoje é beco honesto: `409 email_taken`, sem rota de aceite logado; o protótipo dá a saída «Copiar mensagem para o mestre» (R-04). Fechar de verdade exige **rota nova no servidor** | **Incluir na Fase B** uma rota mínima «entrar na mesa com convite válido estando logado»; se não quiser mexer no servidor, manter a saída «copiar mensagem» (nenhum botão fantasma é desenhado) |
| 6 | **Itens de servidor listados em `ux\02` §«exigem mudança de servidor»** | São 6: aceite logado (acima), rótulo da rolagem viajar para todos, PV de combatente avulso, sair da campanha pelo jogador, reset do GM, crônica no servidor | **Só o aceite logado** (item 5) vale o custo agora; os outros cinco **adiar** — o desenho atual não promete nem oferece botão que o servidor recusaria |
| 7 | **Ratificar as adaptações do ADR-0001** (5 abas iguais para GM e jogador; barra inferior no celular, topo no desktop; segundo nível fora da barra) e do **ADR-0003** (template cobre nível 1; sem rota nova; nomes do catálogo em inglês; subclasse só a partir do nível 3) | São as formas adaptadas das direções originais; a Fase B herda-as | **Ratificar como estão** |
| 8 | **Escopo real da Fase B** | Após o Gate 0, o próximo passo natural é planejar a implementação do app (mesma `main`, escopo de `ux\08` + ADRs) | **Planejar a Fase B só depois do gate**, com o recorte: 5 abas + acesso/campanhas + feed/rolagem + ficha/template + combate + caderno + biblioteca + export/import + PWA (mapa tático, voz, dado 3D, push, e-mail, multissistema **fora**) |

**Nenhuma dessas decisões foi tomada por mim neste card** — estão aqui para o dono.

---

## 4 · Propostas fora de escopo (não entraram no protótipo)

**Fora de escopo do produto (decisão do dono — ADR-0005; nada foi desenhado):**
- mapa tático / tabuleiro;
- áudio / voz / vídeo;
- dado 3D (rolagem é 2D determinística — ADR-0015 do original);
- push notifications;
- e-mail / SMTP (reset por código do GM, sem envio);
- multissistema (só D&D 5e 2024 / SRD 5.2.1).

**Ideias que surgiram no caminho e que NÃO entraram no protótipo (para o dono decidir se um dia quer):**
- rótulo da rolagem (ex.: «Furtividade») viajar no evento do feed para todos;
- PV próprio para combatente avulso (hoje só combatente vinculado tem PV);
- sair da campanha pelo jogador (hoje só o GM remove);
- redefinição da própria senha pelo GM (reset é alvo `player`);
- crônica montada no servidor (hoje é a tela lendo sessões + notas);
- aceite de convite logado (ver §3.5);
- tema claro por usuário no servidor (hoje é preferência do dispositivo);
- impressão/PDF da ficha (fora do protótipo; existe como Ideia, sem botão);
- compartilhar ficha por link (declarado fora);
- upload além do retrato (retrato ≤ 2 MiB, PNG/JPEG/WebP, entrou no A11/R-03 como correção de cobertura);
- «última linha usada» fixa no topo da ficha (discutido no A10/R-09; só o resumo PV/CA/Iniciativa ficou sticky);
- lembretes/testes automáticos de condição (V/D automático por condição: rejeitado em ADR-0008).

---

## 5 · Pedido explícito de aprovação do Gate 0

> **Peço ao dono que aprove o Gate 0 ou devolva a lista de ajustes.**

Formato de resposta sugerido (uma linha):
- **`Gate 0: APROVADO`** — libera a Fase B e as ratificações do §3 como recomendadas; ou
- **`Gate 0: APROVADO COM AJUSTES`** — lista numerada (ex.: «3 — rejeitar ADR-0008»; «5 — manter só a
  mensagem ao mestre, sem rota nova na Fase B»; «6 — incluir também sair da campanha»); ou
- **`Gate 0: REPROVADO`** — com os pontos a refazer.

Itens que pedem decisão explícita: §3 itens **2, 3, 4, 5, 7**. Se você aprovar sem comentários,
interpreto as recomendações do §3 como aprovadas.

**O que acontece depois da aprovação:** planejamento e execução da **Fase B** (código de produção em
`app\`, na mesma `main`, seguindo `CONTRIBUTING.md` e o gate de prova de `ux\08`). **Nada da Fase B
foi iniciado.**

---

## 6 · Tabela de completude dos 13 itens do briefing

> Legenda: **OK** = entregue e verificado nas evidências / e2e; **PARCIAL** = desenhado e coberto por
> critérios, mas uma parte não foi exercitada em navegador ou é simulada por desenho da Fase A (motivo
> na coluna); **FALTA** = não existe no disco. Todos os caminhos foram conferidos no disco em 2026-12-29.

| # | Item do briefing | Caminho absoluto (principal) | Existe? | Validado por quem/card | Status |
|---|---|---|---|---|---|
| 1 | Acesso (setup do mestre, login, reset) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§7) · `ux\02-jornadas.md` (J01, J15) · `ux\07-prototipo\index.html` (`#/primeiro-acesso`, `#/entrar`, `#/redefinir-senha`) · `ux\08-criterios-aceite.md` (AC-052–054) | Sim | A9 (AC-053 OK*; AC-052/054 NV) + A11 (e2e P-05 setup inválido→válido) | **PARCIAL** — setup e login cobertos; o **fluxo de reset de senha** (código → nova senha) não foi executado de ponta a ponta no A9 nem no A11 (AC-054/AC-098 NV) |
| 2 | Campanhas (criar, listar, convite por link com prévia e revogar, entrar por convite; papéis GM e jogador) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` (J01, J02, J11, J16) · `ux\07-prototipo\index.html` (`#/campanhas`, `#/convite/:token`, `#/c/:id/campanha/convites`) · `ux\08-criterios-aceite.md` (AC-055–059, AC-099) | Sim | A9 (AC-055/058/059/097 OK/OK*; AC-099 OK*) + A11 (e2e P-06, P-07, P-10, P-11, P-12) | **OK** |
| 3 | Mesa em tempo real (feed cronológico único: mensagens públicas, sussurro privado do mestre, rolagens, handouts, notas, sessões, combate; retomada por sequência; presença) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.1, §9.5) · `ux\07-prototipo\index.html` (`#/c/:id/mesa`) · `ux\08-criterios-aceite.md` (AC-061–070) · `ux\07-prototipo\README.md` («o que é simulado») | Sim | A9 (AC-061–067/069 OK/OK*; AC-068 NV; AC-043/045/047/049 OK) | **PARCIAL** — feed de 9 tipos, sussurro, handout, presença e pendentes exercitados; **WebSocket/retomada por sequência é simulado por desenho**; chip «N novas» (AC-068) não exercitado |
| 4 | Dados no servidor | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` (§5) · `ux\03-arquitetura-informacao.md` (§8, §10) · `ux\07-prototipo\README.md` (tabela «simulado × real») · `ux\08-criterios-aceite.md` (AC-041/042/069) | Sim | A9 (AC-041/042/069 OK) + A1 (inventário do servidor verificado) | **PARCIAL** — regra «o servidor é a verdade» documentada e o cliente não antecipa total; **não há servidor na Fase A** (protótipo usa `localStorage`/`Math.random` por desenho) |
| 5 | Rolagem 2D determinística (sem dado 3D — ADR-0015), CD opcional com veredito, rolagem privada do mestre, fila offline idempotente | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.1) · `ux\07-prototipo\index.html` (`#/c/:id/mesa`) · `ux\08-criterios-aceite.md` (AC-006, AC-065, AC-066, AC-049, AC-041, AC-042, AC-069) | Sim | A9 (AC-006/065/049 OK/OK*; AC-041/042/069 OK; AC-066 OK*) | **PARCIAL** — 2D sem dado 3D, CD/veredito, privada e fila offline exercitados; **determinismo/idempotência no servidor é simulado** (mesma sintaxe e mesmo `requestId`, declarado) |
| 6 | Ficha 5e 2024 com derivados no servidor, edição pelo dono e pelo GM, rolagens da ficha, PV/CA/iniciativa | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.2) · `ux\07-prototipo\index.html` (`#/c/:id/ficha`, `/ficha/:fid`, `/editar`) · `ux\08-criterios-aceite.md` (AC-071–078, AC-105) | Sim | A9 (AC-071–076/078 OK/OK*; AC-077 OK*) + A11 (e2e P-08/P-09 + R-03 retrato, R-09 sticky, R-10 selo Manual, R-12 PT-BR) | **OK** |
| 7 | Combate (iniciativa, ordem, turnos/rodadas, condições, combatente vinculado, iniciar das fichas, encerrar) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.3) · `ux\07-prototipo\index.html` (`#/c/:id/combate`, `/combate/iniciar`) · `ux\08-criterios-aceite.md` (AC-079–086) · `decisoes\ADR-0007-testes-de-morte.md` | Sim | A9 (AC-082/083/084 OK/OK*; AC-079/080/081/085/086 NV) | **PARCIAL** — ordem/turnos/condições/PV exercitados; **iniciar das fichas, avulso/vínculo, turno do caído e encerrar não foram executados no A9** (NV) e não foram refeitos no A11 |
| 8 | Catálogo SRD 5.2.1 (busca, 14 tipos, 1.326 registros) + biblioteca privada de NPCs com compartilhamento seletivo por campos | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.5) · `ux\07-prototipo\index.html` (`#/c/:id/biblioteca*`) · `ux\08-criterios-aceite.md` (AC-092–096) | Sim | A9 (AC-092/094/096 OK; AC-093 OK*) | **PARCIAL** — busca, 14 tipos/1.326 registros (contador real), projeção por campos e anotações privadas cobertos; **catálogo do protótipo é amostra de 167 registros** (declarado) e **CRUD de NPC (AC-095) não foi executado** |
| 9 | Notas gm_only × públicas, sessões e crônica, handouts | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.4) · `ux\07-prototipo\index.html` (`#/c/:id/caderno*`) · `ux\08-criterios-aceite.md` (AC-087–091) | Sim | A9 (AC-087–090 OK/OK*; AC-046/047/048/089 OK; AC-091 NV) | **PARCIAL** — notas públicas/só-mestre, handout com aviso prévio, sessões e crônica exercitados; **exclusões com confirmação (AC-091) não executadas até o fim** |
| 10 | Export/import JSON (GM) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.6) · `ux\07-prototipo\index.html` (`#/c/:id/campanha/ajustes`, `#/campanhas/importar`) · `ux\08-criterios-aceite.md` (AC-100, AC-060) · `ux\07-prototipo\README.md` (v2) | Sim | A11 (R-05 alinhou v2 no README; código já exportava v2) · A9 (AC-060/100 NV) | **PARCIAL** — fluxo desenhado e implementado no protótipo (exporta `.json` v2 sem sussurros; importa v1/v2 com dedupe), mas **não houve execução e2e de export/import reais** no A9 nem no A11 |
| 11 | PWA instalável + leitura offline | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§8.8) · `ux\07-prototipo\index.html` (`#/c/:id/mesa` offline/PWA) · `ux\08-criterios-aceite.md` (AC-041, AC-042, AC-023, AC-053) | Sim | A9 (AC-041/042 OK; AC-023 OK) | **PARCIAL** — UX de offline (fila, cache «guardado no aparelho», reconexão) e cartões de PWA exercitados; **instalação/service worker/cache reais são simulados por desenho** (Fase B) |
| 12 | Licença e créditos | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` (`#/licenca`) · `ux\08-criterios-aceite.md` (AC-057) · `ux\03-arquitetura-informacao.md` (§3.6) | Sim | A9 (AC-057 OK; crédito CC BY 4.0 no registro do catálogo) | **OK** |
| 13 | Criação de personagem por template de raça/classe 5e 2024, editável depois | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` (§3.2, §7) · `ux\07-prototipo\index.html` (`#/c/:id/ficha/novo`) · `ux\08-criterios-aceite.md` (AC-072, AC-073) · `decisoes\ADR-0003-templates-de-personagem.md` | Sim | A9 (AC-072/073 OK) + A11 (e2e P-08/P-09: Guerreiro + Elf→High Elf + Artesão + 2 perícias → folha com derivados → editar) | **OK** |

**Total dos 13 itens: 4 OK · 9 PARCIAL · 0 FALTA.**
Nenhum item ficou **FALTA** (todos têm artefato no disco). Os 9 PARCIAL têm substância entregue e
coberta por critério; o que falta é **prova em navegador** de um subfluxo ou é **simulação declarada**
da Fase A (servidor/PWA/WebSocket), que vira requisito de verificação na Fase B.

---

## 7 · Contagens reais (conferidas no disco em 2026-12-29)

| Métrica | Número | Como foi conferido |
|---|---|---|
| **Telas — protótipo** | **36 rotas + 404** | `ux\07-prototipo\README.md` (tabela «Índice de telas e rotas») |
| **Telas — wireframes lo-fi** | **57 telas** (× 2 viewports = **114 quadros**) | `ux\04-wireframes\README.md` + conferência do A4 (57 seções, 57 links no índice) |
| **Telas — mockups hi-fi** | **23 telas** (× 2 = **46 quadros**) | `ux\06-mockups\README.md` (tabela «Telas (23)») |
| **Abas primárias** | **5** (Mesa · Ficha · Combate · Caderno · Biblioteca) | `ux\03` §1.1, ADR-0001 |
| **ADRs** | **9** (ADR-0001…ADR-0009) | `decisoes\` (9 arquivos); status: 6 «adotada/adaptada» + 3 «adotada (Fase A / UX)» pendentes de ratificação (ADR-0007/0008/0009) |
| **Critérios AC** | **105** (AC-001…AC-105) | `ux\08-criterios-aceite.md` — 105 linhas `- **AC-…`, 105 IDs únicos |
| **Achados da revisão A10** | **19** — **4 Bloqueador · 9 Atrito · 6 Polimento** | `ux\09-revisao-critica.md` §1 e §4 |
| **Achados A11** | **18 corrigidos** (4 B · 8 A · 6 P) · **1 justificado** (R-11) · **0 pendentes** | `evidencia\correcoes-pos-revisao.md` — 18 linhas «corrigido» + 1 «justificado» |
| **Screenshots em `evidencia\`** | **69 PNG** — 58 de validação (`screenshots\1280x720`: 30 · `screenshots\360x800`: 28) + 11 da revalidação (`pos-revisao\`) | `find evidencia -name "*.png"` |
| **Arquivos de evidência (texto)** | **6 `.md`** (`resumo-validacao`, `validacao-1280x720`, `validacao-360x800`, `correcoes-pos-revisao`, `git-init-log`, `pos-revisao\notas`) | listagem de `evidencia\` |
| **Itens do briefing** | **13** → **4 OK · 9 PARCIAL · 0 FALTA** | §6 (conferência real) |
| **Validação A9 — 1280×720 (104 critérios)** | **77 OK/OK\*** (52 OK + 25 OK\*) · **3 FALHA** (AC-008, AC-009, AC-029 — mesma causa, FALHA-1) · **24 NÃO VERIFICÁVEL** | `evidencia\validacao-1280x720.md` (linhas da tabela) |
| **Validação A9 — 360×800 (104 critérios)** | **78 OK/OK\*** (52 OK + 26 OK\*) · **2 FALHA** (AC-008, AC-029 — mesma causa) · **24 NÃO VERIFICÁVEL** | `evidencia\validacao-360x800.md` (linhas da tabela) |
| **Pós-A11** | FALHA-1 corrigida e remedida («Licença e créditos» **102×44 px**, era 102×17; 0 alvos < 44 em 16 rotas a 360×800); **AC-105** acrescentado (fora da tabela A9) → régua atual tem **105** critérios | `evidencia\correcoes-pos-revisao.md`, `evidencia\pos-revisao\notas.md` |
| **Commits no repo** | 15 até este card (A1→A11 + inicialização); este card acrescenta 1 commit próprio | `git log --oneline` |

**Falhas/lacunas francas:** ver §2.1 (divergência de contagem do resumo A11), §2.2 (24 NV + AC-105
fora da tabela A9), §2.3 (sem revalidação completa pós-A11; headless apenas; PWA/servidor simulados),
§2.4 (cards G e G2 crashados, substituídos pelo G3). **Não há nenhuma falha de conformidade aberta**
— a única falha P0 do A9 (link de 17 px) foi corrigida e remedida no A11.

---

## 8 · Evidência de higiene (o que foi possível conferir — sem inventar)

1. **Nada criado fora do destino neste card:** as únicas escritas foram
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` e
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` (e a pasta `gate-0\`), no
   workspace do card. O commit local foi feito só neste repositório.
2. **Pasta `app\` inexistente:** `ls app` → «No such file or directory» (conferido). Nenhum arquivo
   de produção, `package.json`, build ou service worker foi criado. **Fase B não iniciada.**
3. **Original `C:\Users\jonna\Documents\mestral-rpg-app`:** nenhuma leitura/escrita/`git`/`npm` foi
   executada nele neste card. Não é possível provar ausência histórica de acesso anterior por disco;
   o que se conferiu foi: (a) os artefatos citam o original **somente** como fonte permitida
   (`README.md`, `server\`, `docs\` permitidos) — busca por referências no destino não encontrou
   nenhuma citação a `web\`, `docs\plano`, `docs\investigacao`, `.hermes`, `melhorias` ou `artifacts`
   como fonte lida; as únicas menções a esses caminhos são nas seções «o que NÃO foi lido (proibido)»
   de `ux\00`, `ux\03` e `ux\04`; (b) `mestral-rpg-app-design` e `arcane-dice-relatorio-…` só aparecem
   nessas mesmas listas de proibidos, nunca como fonte.
4. **Repositório git:** `git status --short` **limpo**; **só a branch `main`**; **sem remote**, sem
   push, sem tag; 15 commits anteriores + 1 deste card.
5. **Limpeza da sonda P (pedida pelo orchestrator):** o worktree `.worktrees\t_6667b92e` (vazio, não
   registrado mais em `git worktree list`) foi removido, a branch temporária
   `mestral-rpg-ui-driven/t_6667b92e-p-sonda-worker-technical-architect-sem-s` foi apagada
   (`git branch -D`, era `c9bc4b6`), `git worktree prune` executado; `.worktrees\` **não existe mais**
   e não foi versionado. Nenhuma outra branch nem histórico foram tocados.
6. **Nenhum arquivo proibido citado/aberto neste card:** as leituras deste card ficaram todas dentro
   do destino (`README.md`, `ux\*.md`, READMEs das subpastas, `decisoes\ADR-*`, `evidencia\*.md`).
7. **Nada de cartão kanban criado** (`kanban_create` não foi usado).

---

## 9 · Verificação final — arquivos existentes no destino

Listagem real do destino (fora `.git\`), conferida em 2026-12-29:

**Raiz (4 arquivos + 3 pastas):** `README.md` (novo) · `CONTRIBUTING.md` · `.gitignore` · `gate-0\relatorio.md` (novo) · `ux\` · `decisoes\` · `evidencia\`

**`ux\` (16 arquivos):**
`00-inventario-funcional.md` · `01-pesquisa.md` · `02-jornadas.md` · `03-arquitetura-informacao.md` ·
`04-wireframes\{index.html, README.md}` · `05-design-system\{index.html, README.md}` ·
`06-mockups\{index.html, README.md}` · `07-prototipo\{index.html, README.md}` ·
`08-criterios-aceite.md` · `09-revisao-critica.md` · `10-testes-de-morte.md` · `11-vantagem-desvantagem.md`

**`decisoes\` (9 arquivos):**
`ADR-0001-abas.md` · `ADR-0002-ajuda-primeiro-uso.md` · `ADR-0003-templates-de-personagem.md` ·
`ADR-0004-chat-e-rolagem-ao-vivo.md` · `ADR-0005-cortes-menos-e-mais.md` · `ADR-0006-direcao-visual.md` ·
`ADR-0007-testes-de-morte.md` · `ADR-0008-vantagem-desvantagem.md` · `ADR-0009-tema-claro.md`

**`evidencia\` (75 arquivos):**
`resumo-validacao.md` · `validacao-1280x720.md` · `validacao-360x800.md` · `correcoes-pos-revisao.md` ·
`git-init-log.md` · `pos-revisao\notas.md` · `pos-revisao\*.png` (11) ·
`screenshots\1280x720\*.png` (30) · `screenshots\360x800\*.png` (28)

**Confronto com os 13 itens:** todos têm artefato correspondente (§6); **0 FALTA**. Nada foi criado
para "completar" o que faltasse — o dono decide.

---

## 10 · SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md`
  → estado (Fase A, aguardando Gate 0), índice com caminhos absolutos, comando exato do protótipo, ordem de revisão.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md` · `index.html`
  → rotas, Demo/Roteiro, simulado × real, conferência; origem das telas e do comando de abertura.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md`
  → 105 critérios, roteiro P-01…P-63, gate de prova da Fase B (A11/R-11).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md`
  → 19 achados (4 B · 9 A · 6 P) e lacunas; origem da tabela do §7.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md` · `validacao-1280x720.md` · `validacao-360x800.md`
  → veredito A9, FALHA-1, 24 NV, contagens por critério e teardown.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` · `evidencia\pos-revisao\notas.md`
  → 18 corrigidos + 1 justificado, medições e prints do A11, roteiro P-05…P-13.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\` (ADR-0001…ADR-0009)
  → decisões; ADR-0007/0008/0009 pendentes de ratificação; ADR-0001/0003 adaptações; ADR-0004 com Emenda A11.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` (cortes, lacunas) · `ux\02-jornadas.md` (itens que exigem servidor) · `ux\03-arquitetura-informacao.md` (§12 decisões do dono)
  → base da lista §3 e das propostas §4.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\git-init-log.md` · `CONTRIBUTING.md`
  → git local em `main`, sem remote; supersede G/G2 pelo G3; convenção de commits.
