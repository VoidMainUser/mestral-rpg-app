# 03 · Arquitetura de informação — abas, fluxo, ajuda e estados (Card A3)

- **Missão:** Fase A (UX) da reconstrução UI-driven do Mestral RPG — decidir a geografia da interface: quantas abas, onde ficam, o que cada uma guarda, como se entra em cada papel, onde nasce e se reabre a ajuda, e quais são os estados **vazio / carregando / erro / offline** de cada tela.
- **Data:** 2026-12-29.
- **Base:** `ux\00-inventario-funcional.md` (comportamento verificado no servidor), `ux\01-pesquisa.md` (personas, princípios, cortes), `ux\02-jornadas.md` (21 jornadasdas, 24 cortes, estados por passo) e as docs permitidas do original (`docs\fichas.md`, `docs\combate.md`, `docs\catalogo-mesa.md`, `docs\pwa.md`, `docs\exportacao.md`).
- **Nada foi olhado da interface atual** (`web\` do original, `docs\plano\`, `docs\investigacao\`, `mestral-rpg-app-design\`, relatório `arcane-dice…`): o desenho é folha em branco.
- **Convenção de evidência:** `[V]` = comportamento verificado no `00` (§x) ou em doc permitida · `[D]` = decisão de design desta reconstrução (A3) · `[NV]` = não verificável.
- **Decisões formalizadas:** `decisoes\ADR-0001-abas.md` … `ADR-0005-cortes-menos-e-mais.md`.

---

## 0 · A decisão em uma página

**A campanha tem 5 abas primárias, iguais para Mestre e Jogador, com uma barra só:**

| # | Aba | Em uma frase | Guarda | NÃO guarda | Vazio vira |
|---|---|---|---|---|---|
| 1 | **Mesa** | onde a noite acontece | feed cronológico único (8 tipos de evento), compositor de mensagem/sussurro, rolagem em 1 gesto (CD opcional, privada só do mestre), presença, banners, fila offline | ficha, notas, catálogo, NPCs, painel de combate, membros/convites | «A mesa ainda está em silêncio — diga oi ou role um d20» |
| 2 | **Ficha** | seu personagem e as fichas da mesa | ficha com derivados do servidor, rolagem por perícia/salvaguarda/ataque/iniciativa, PV/CA/iniciativa, dano/cura/descanso, edição (dono/mestre), **criar personagem por template** | ordem de combate, feed, notas | jogador: «Você ainda não tem personagem nesta mesa» + **Criar personagem** |
| 3 | **Combate** | a ordem, o turno e as condições | combate ativo (rodada, turno X/Y, próximo, ordem com auditoria de iniciativa, condições da ficha × do tracker, PV/CA dos vinculados, selo «Sua vez»), ações do mestre, iniciar das fichas, encerrar | histórico de combates encerrados (não existe [V 00 §5.3]), PV de avulso (não existe), dano (é na Ficha) | «Nenhum combate ativo» + **Iniciar combate** (mestre) |
| 4 | **Caderno** | o que a mesa lembra | Notas (`Só mestre` × `Pública`, etiquetas, sessão, publicar como handout) e Sessões (data, resumo = crônica da noite + notas vinculadas) | histórico do feed (é a Mesa), busca full-text, markdown, anexos | mestre: «Nenhuma nota ainda» + **Nova nota** · jogador: «O mestre ainda não publicou notas» |
| 5 | **Biblioteca** | o que se consulta | Catálogo SRD (14 tipos, 1.326 registros), NPCs da mesa (campos compartilhados), Minha biblioteca (NPCs do mestre, só GM) | fichas, tradução do SRD, homebrew, NPC em tempo real (não há evento WS) | catálogo: os 14 tipos como atalho; NPCs: «O mestre ainda não compartilhou NPCs nesta mesa» |

**Segundo nível** (não são abas; entram pelo cabeçalho): **Configurações da campanha** (⚙, `aria-label="Configurações da campanha"`, visível a todos: **Membros** para todos; **Convites** e **Ajustes** só do mestre) e **Ajuda** (?). Sub-abas só existem em **Caderno** (Notas · Sessões), **Biblioteca** (Catálogo · NPCs da mesa · Minha biblioteca [só mestre]) e nas **configurações da campanha** (Membros · Convites · Ajustes, só mestre); o **«< Mesa»** fica acima delas.

**Onde ficam:** celular (≤ 767 px, desenhado primeiro em **360×800**) → **barra fixa inferior**, 5 itens × 72 px, 56 px + área segura, ao alcance do polegar. Desktop (**1280×720**) → **abas no topo**, sob o cabeçalho da campanha, conteúdo em coluna centrada de 880 px.

**Entrada (H1/H2):** `/` é a **landing (L-01)** para quem está deslogado e o **roteador** para quem tem sessão (1 campanha ativa → Mesa; 0 ou ≥ 2 ativas → `/campanhas`, replace); visitante do convite → `/convite/:token` → aceite → **direto na Mesa**; conta nova → `/criar-conta` (AV-02, rota canônica de cadastro) → confirmação do e-mail → `/campanhas` vazia (**L-02**: [Criar minha primeira campanha] → diálogo só-nome → Mesa como **mestre daquela** campanha, ou [Tenho um convite] → L-03) → Mesa com o cartão **«Próximo passo»**. **Conta = identidade sem papel; o papel é por campanha** (§1.7: quem cria é mestre daquela campanha, quem aceita convite é jogador daquela). `/setup` e `/primeiro-acesso` são **redirect aposentado**: 0 contas → `/criar-conta`, ≥ 1 conta → `/entrar` (replace, sem tela e sem formulário).

**Ajuda:** nasce no lugar (cartão «Próximo passo» na Mesa + apontamentos de 1 frase na primeira visita a cada aba + todo estado vazio), é dispensável («Entendi») e reaberta pelo **?** do cabeçalho. Nunca modal.

**Sua conta, Membros e sessão expirada (M1/M2, 2026-12-30):** a casa global da conta é **`/conta` («Sua conta»)** — fora do shell, nunca 6ª aba —: identidade, **e-mail somente leitura** (texto, não campo), «Como você entra», Senha ([Trocar senha], ou [Definir senha] → `/conta/definir-senha` para conta só-Google), Sair (com fila, confirmação inline «Confirmar saída») e, por último, «Excluir minha conta» (§3.7, §3.8). **Membros** passou a ser de **todos** os membros (⚙ também para o jogador): o mestre remove (confirmação inline), **transfere o papel de mestre** (com «Sair da mesa depois de transferir»), vê o aviso de **mestre único** (sem [Sair]; [Abrir Ajustes]); o jogador vê a lista somente leitura e sai por «Sair da campanha» (§3.6, §3.8). A sessão expirada (401/4401) cai em **`/entrar?motivo=sessao`** com **um** aviso `role=status` («Sua sessão expirou.» + «Entre de novo para continuar.»), `voltar` sanitizado e `perdidos=N`; nada de toast duplicado (§7).

**Barra de topo, tema global e «< Mesa» (IB1/IB2/IB3, 2026-12-31):** o cabeçalho da campanha tem até **3 botões só-ícone** à direita — **tema → ? Ajuda → ⚙ Configurações da campanha** (44×44, glifo 24, respiro 8 px; ordem visual = DOM = Tab), iguais para Mestre e Jogador, com `aria-current="page"` derivado do **`pathname`** (`?` em `/c/:id/ajuda`; ⚙ em `/c/:id/campanha`, `/convites`, `/ajustes`) e a engrenagem desenhada como engrenagem de verdade (dentes + furo central, distinta do sol). O **tema** (lua no escuro, sol no claro; ícone = tema atual, nome = ação, sem `aria-pressed`) existe em **todos** os cabeçalhos (campanha, Sua conta/AuthShell, Minhas campanhas/PublicShell, landing) e alterna em 1 toque sem recarregar, sincronizado com o segmented de Ajuda → Aparência. Nas **configurações** (Membros mestre e jogador, Convites, Ajustes) o **«< Mesa»** (`.voltar-link`, `aria-label="Voltar para a Mesa"`, destino `/c/:id/mesa`, **não sticky**) é o **primeiro item do `<main>`**, acima das sub-abas (mestre) / do kicker (jogador); a **Ajuda** vinda das configurações (`origem='campanha'`) normaliza o voltar para texto «Mesa» e destino `/c/:id/mesa`. **Rolagem:** um scroller vertical por tela — o `<main>` do shell (`.app-corpo`, `.pub-corpo`, `.ms-auth__principal` em `/conta`), o feed da Mesa à parte; a página (`window`) não rola. Critérios **TO-01…TO-33 = AC-311…AC-343** em `ux\08` (§2.1.6).

**Sessões ativas em «Sua conta» (SES1/SES2/SES3, 2027-01-01):** `/conta` (CM-01) ganha o bloco **«Onde você está conectado»** (`<section>` com `h2` exato, `tabIndex=-1`, `aria-labelledby`) **entre «Notificações» (PU1) e «Sair»** — ou entre «Senha» e «Sair» enquanto o PU1 não estiver no código — **sem rota nova, sem aba, sem modal** (as rotas continuam as mesmas; §7/§10.1 não mudam). Dentro: apoio TX-02; lista `<ul>` de aparelhos com divisórias (atual com o **selo «Este aparelho»** em palavra + ponto e a nota «Para sair aqui, use **Sair** logo abaixo.», **sem botão**; cada outra linha com **[Sair deste aparelho]** — secundário 48, `aria-label` com o rótulo); **[Sair dos outros aparelhos (N)]** (sem número com 1 outro) que abre a **confirmação inline SS-02** (`role=group`, [Cancelar] focado, `Esc` devolve o foco — nunca `<dialog>`/`aria-modal`); notas **TX-03** e **TX-03c** («O último uso é atualizado a cada 5 minutos.»); e **uma** região viva (`role=status aria-live=polite`) no fim do bloco. **Ocupado = `aria-disabled="true"` + `aria-busy`** (nunca `disabled` — o foco permanece no botão). O 429 anuncia **1×** pela região viva e mostra a contagem num elemento **não-live**. Estados: A carregando (esqueleto) · B lista · C só este aparelho («Você só está conectado neste aparelho.») · D erro de carga (offline/5xx + [Tentar de novo]) · E saindo/removida · F 429 · H já não estava · I borda (6 aparelhos). O aparelho derrubado cai em CM-05 (`/entrar?motivo=sessao&voltar=%2Fconta`, SS-03 = reuso). Critérios **SES-01…SES-48 = AC-344…AC-391** (§2.1.7 do `ux/08`); handoff em `ux/28-sessions/02-analysis/09-handoff-ses2-ses3-ses4-ses5.md`.

**Tema (escuro padrão, claro opcional):** o **escuro** é o padrão aprovado («Vela e tinta»); o **claro** é uma preferência **do dispositivo**, guardada no **botão de tema do topo** (1 toque em qualquer tela) **e** em **Ajuda → «Este dispositivo» → Aparência** (§6.4), o segmented **Escuro | Claro** (`aria-pressed`, 44+ px, sem hover obrigatório) — os dois sincronizados. A escolha persiste em `localStorage` (`mestral.tema`), é aplicada antes do paint e **não** vai para o servidor; o app nunca troca sozinho por `prefers-color-scheme`. ADR-0009 (emenda §5 registrada pelo IB1).

---

## 1 · Decisões e justificativas

### 1.1 Quantas abas — 5

| Opção | Itens na barra (360 px) | Veredito |
|---|---|---|
| **5 abas** (escolhida) | 5 × 72 px | ✅ um propósito por aba; alvo folgado; rótulo legível; cobre ao vivo (Mesa, Ficha, Combate) e preparação/consulta (Caderno, Biblioteca) |
| 3 abas fundidas (Mesa · Ficha · «Mesa do mestre») | 3 | ❌ «Mesa do mestre» vira um dashboard com quatro propósitos (notas, sessões, NPCs, catálogo) — fere «uma tela = um propósito» |
| 4 abas (juntando Combate dentro da Mesa) | 4 | ❌ durante o combate o mestre precisa da ordem na tela enquanto conversa e rola; esconder o tracker atrás de um cartão custa 2 toques toda rodada e some com o estado «de quem é a vez» |
| 6 abas (Campanha como 6ª) | 6 × 60 px | ❌ Campanha é rara (1× por campanha + manutenção) → «raro desce para segundo nível»; 6 rótulos não cabem com 44 px de alvo |
| 7+ abas (Notas, Sessões, NPCs, Catálogo separados) | 7+ | ❌ alvos < 44 px, rótulos ilegíveis, barra rolável = destino escondido |
| «Mais»/hambúrguer | 4 + Mais | ❌ destino enterrado, dois toques, estado invisível — anti-meta «estado escondido» (01 §4) |

**Justificativa do corte em 5:** a linha de base é a *noite de jogo*: ao vivo o mestre alterna **Mesa** (falar/rolar), **Combate** (turno/condição) e **Ficha** (PV); entre turnos espia a **Biblioteca** (regra/NPC) e depois escreve no **Caderno**. As cinco têm uso frequente — exceto Caderno e Biblioteca em algumas mesas — e todas as demais necessidades são raras (Campanha) ou de leitura ocasional (Ajuda, Licença).

### 1.2 Onde ficam

| Faixa | Posição das abas | Por quê |
|---|---|---|
| **≤ 767 px** (base: 360×800) | **barra fixa inferior** (5 × 72 px, 56 px + `env(safe-area-inset-bottom)`) | o polegar alcança o terço inferior de uma mão só; o topo fica com o cabeçalho (título/estado) e os botões raros; **uma** barra de abas; o teclado virtual cobre o rodapé → enquanto digita, a barra de abas some e o compositor sobe colado ao teclado |
| **≥ 768 px** (base: 1280×720) | **abas no topo**, logo abaixo do cabeçalho da campanha, alinhadas à esquerda, texto + indicador de aba ativa | «abas claras no desktop»: nome por extenso, sempre visíveis, sem menu lateral roubando largura do feed |

O ponto de virada (768 px) é o menor tablet em retrato; abaixo dele a barra é inferior. Nada de hover em faixa nenhuma: todo controle é botão/chip com rótulo visível.

### 1.3 Nomes em linguagem de mesa (PT-BR)

| Aba | Nome | Por que este | Evita |
|---|---|---|---|
| 1 | **Mesa** | é onde a mesa está; já é o nome dado às superfícies em 01/02 | «Início», «Feed», «Chat», «Ao vivo» |
| 2 | **Ficha** | o papel do personagem; todos na mesa dizem «abre a ficha» | «Personagem», «Herói», «Character» |
| 3 | **Combate** | o nome que a mesa usa para a iniciativa/rodada | «Iniciativa» (é um número, não a superfície), «Tracker», «Encontro» |
| 4 | **Caderno** | o caderno da mesa: notas e sessões — o mestre escreve, o jogador lê o que é público | «Notas» (não cobre sessões), «Wiki», «Diário», «Documentos» |
| 5 | **Biblioteca** | guarda o que se consulta: catálogo de regras e NPCs | «Catálogo» (é uma sub-aba, não o todo), «Biblioteca de dados», «Referência» |
| 2º | **Campanha** | o abrigo: membros, convites, ajustes | «Configurações», «Ajustes» (é uma sub-aba), «Admin», «Settings» |
| 2º | **Ajuda** | o «?» do cabeçalho | «Suporte», «FAQ», «Tutorial» |
| sub | **Notas** · **Sessões** | palavras da mesa; «Sessões» inclui a crônica da noite | «Crônica» como sub-aba (é o conteúdo da sessão, não um documento separado [V 00 §5.6]) |
| sub | **Catálogo** · **NPCs da mesa** · **Minha biblioteca** | catálogo = SRD; «NPCs da mesa» = projeção compartilhada; «Minha biblioteca» = acervo pessoal do mestre [V 00 §5.5] | «Statblocks», «Monstros» (é 1 dos 14 tipos), «Compartilhados» |

No cabeçalho, sob o nome da campanha, o papel em uma palavra: **Mestre** ou **Jogador** — a pessoa entende em 5 s o que pode fazer.

### 1.4 Permanente × segundo nível (regra do «raro desce»)

| Nível | O que vive aqui | Onde fica |
|---|---|---|
| **Permanente** | 5 abas; cabeçalho (← Campanhas, nome · papel, **?** Ajuda, **⚙** Campanha [todos; sub-abas Convites/Ajustes só do mestre]); presença + estado de conexão (sub-cabeçalho da Mesa); compositor (mensagem + rolagem) na Mesa; «Rolar» nas linhas da Ficha; banner de conexão / fila; cartão «Próximo passo» enquanto a mesa é nova | shell |
| **Segundo nível — tela** | Campanha (Membros · Convites · Ajustes), Ajuda, Importar campanha, Template de personagem, Editor de ficha (+ «Avançado»), Iniciar combate, Nova nota / Editor de nota, Nova sessão / Sessão, Registro do catálogo, NPC (leitura/edição), Compartilhar NPC | rota própria, volta pelo «←» do cabeçalho ou pelo «Voltar» do telefone |
| **Segundo nível — dentro da aba** | sub-abas Notas/Sessões e Catálogo/NPCs da mesa/Minha biblioteca; filtro do feed («Filtrar»); folha de ajuste de PV; folha de condição do combatente; folha «Ações do combate» («⋯») | sem sair da aba; `role="tablist"` nas sub-abas |
| **Fora do shell** | `/` (landing L-01 deslogado; roteador logado), `/entrar`, `/criar-conta`, `/redefinir-senha`, `/convite/:token`, `/licenca`, `/privacidade`, `/termos`, `/campanhas`, `/campanhas/importar`, `/conta`, `/conta/definir-senha`, `/conta/excluir`, `/conta/excluida` | sem barra de abas · `/setup` e `/primeiro-acesso` **não são tela**: são redirect (§2.1, §7) |

**Mapa das rotas públicas (conferência do passe X — 2026-12-30):** `/` (landing, deslogado) · `/entrar` · `/criar-conta` → `/criar-conta/enviado` · `/confirmar-email?token=…` · `/esqueci-senha` → `/esqueci-senha/enviado` · `/redefinir-senha?token=…` · `/convite` (sem token) · `/convite/:token` → `/convite/:token/aceitar` · `/conta/excluida` · `/privacidade` · `/termos` · `/documentos` · `/licenca` · `/og/mestral-rpg-1200x630.png` · `/trocar-senha` e `/conta*` (autenticadas, fora do shell) · `/setup` e `/primeiro-acesso` (redirect). **Não existem rotas `/cadastrar` nem `/esqueci`**: as canônicas são `/criar-conta` e `/esqueci-senha` (H1; LA-30).

**Critério (aplicado caso a caso):** se o uso é **semanal ou mais** (falar, rolar, ver PV, ver de quem é a vez, achar uma regra) → permanente. Se o uso é **uma vez, por noite ou por incidente** (convidar, exportar, iniciar combate, editar ficha, registrar sessão, compartilhar NPC) → segundo nível. Se o uso é **uma vez na vida da campanha** (configurar, arquivar, excluir) → segundo nível dentro de Campanha.

**Tema não vira nível nem aba:** é uma preferência **rara e do dispositivo** — mora dentro de **Ajuda → Este dispositivo → Aparência** (§6.4), ao lado das outras preferências locais (apontamentos). Não entra no cabeçalho (competiria com `?` e `⚙` e com a ação principal), não vira 6ª aba e não vai para **Campanha → Ajustes** (não é dado da campanha).

### 1.5 «Ao vivo × preparação» — separados por aba, não por modo

| Aba | Natureza | O que é ao vivo | O que é preparação |
|---|---|---|---|
| Mesa | **ao vivo** | tudo: feed, presença, compositor, rolagem | — |
| Combate | **ao vivo** (quando ativo) | ordem, turno, condições, «Sua vez» | só a preparação de iniciar (tela própria) |
| Ficha | **ao vivo + preparação** | rolar perícia/ataque; dano/cura/descanso ao vivo | edição da ficha; criar personagem |
| Caderno | **preparação** (e leitura ao vivo) | — | notas, sessões, handout; o jogador só lê |
| Biblioteca | **consulta** (vale ao vivo e na preparação) | busca de regra durante a cena | copiar monstro, montar NPC, compartilhar |

Não existe um «modo preparação» que esconde a Mesa: as abas de preparação convivem com as de jogo na mesma barra, mas **não misturam conteúdo** — o feed nunca mostra o editor de notas, e o Caderno nunca mostra o feed.

### 1.6 Por que não abas diferentes por papel
O que muda entre Mestre e Jogador é **a ação dentro da aba** (botões de mestre só existem para o mestre), não a geografia. Dois mapas mentais diferentes custariam ajuda em dobro, confundiriam quem troca de mesa e quebrariam a regra «ensinar em 5 s». As únicas diferenças de estrutura: o **⚙ Configurações da campanha** é visível a **todos** (`aria-label="Configurações da campanha"`) — mas as sub-abas **Convites** e **Ajustes** só existem para o mestre, e **Membros** é somente leitura para o jogador (CM-04) — e a sub-aba **Minha biblioteca** também só existe para o mestre. (Emenda M3/X — a redação anterior, «para o jogador não existe o botão ⚙», foi superada por AC-281/AC-282.)

### 1.7 Modelo de papéis — conta sem papel, papel por campanha (H1/H2, 2026-12-30)

**Numa linha:** **conta = identidade sem papel; papel é por campanha** — quem **cria** uma campanha é **mestre (`gm`) daquela** campanha; quem **aceita um convite** é **jogador (`player`) daquela**; a **mesma conta** pode ser mestre numa e jogadora noutra; **cadastrar-se não faz ninguém mestre**; o `/api/auth/me` **não expõe papel global**; o copy nunca diz «conta de mestre/jogador».

| Regra | Consequência para a IA |
|---|---|
| Conta = identidade, sem papel fixo | `/criar-conta` (AV-02) cria só a identidade: a conta recém-confirmada **não tem papel nenhum** e cai em `/campanhas` vazia (**L-02**), não em setup nem em «criar conta de mestre» |
| Quem cria é **mestre daquela** campanha (`role='gm'` na membresia) | `POST /api/campaigns` grava o criador como `gm` — é o **único** ato que «faz alguém mestre» (de uma campanha); a Mesa nova nasce com o cartão «Próximo passo» |
| Quem aceita convite é **jogador daquela** campanha (`role='player'`) | o aceite (IV-04/AC-198) continua indo **direto na Mesa**, sem passar por `/campanhas`; em `/campanhas` a mesa aparece com «Jogador» no cartão (**L-04/L-05**) |
| O papel é do **cartão/campanha**, não da pessoa | `/campanhas` mostra a meta «{Mestre\|Jogador} · {sistema} · criada em {dd/mm/aaaa}» **por cartão** (L-04 só-jogadora · L-05 mista); o cabeçalho do shell mostra o papel **nesta** campanha; `aria-label`, títulos, `h1` e `data-*` nunca dão papel à conta |
| Copy e vocabulário | proibido «conta de mestre», «conta de jogador(a)», «você é mestre/jogador», «sua conta é de mestre»; permitido «Mestre»/«Jogador» **no cartão daquela campanha** e «Você vira mestre da campanha que criar» (per-campanha) |
| `GET /api/auth/me` | devolve só a conta (id, nome, e-mail); **nenhum** campo global de papel é exposto ou acrescentado (contrato do U4/U5) |
| Setup aposentado | não existe «setup do 1º mestre»: a 1ª conta de uma instância vazia nasce no **cadastro comum** (`/criar-conta`) e **não é mestre**; `/setup` e `/primeiro-acesso` só redirecionam (§2.1, §7); nenhuma tela diz «Sua mesa começa aqui» ou «Criar conta de mestre» |
| Regra do logado em `/` | com sessão, `/` **nunca** renderiza a landing: **exatamente 1 campanha ativa** (`status !== 'archived'`) → `/c/<idDaAtiva>/mesa`; **0 ou ≥ 2 ativas** → `/campanhas`; `replace`. `checarAcesso` recebe **`campanhas: [{id, role, status}]`** e conta as ativas nele (nunca no componente) |

---

## 2 · Diagrama — mapa de telas, abas e entrada

### 2.1 Raiz (fora do shell)

```
ENTRADA — sem barra de abas (landing H1/H2 + Auth v2 — U1/U3; C24…C32, C51…C58; AV-01…AV-10; L-01…L-05)
┌───────────────────────────────────────────────────────────────────────────┐
│  /  (landing L-01 se deslogado; roteador se há sessão)                    │
│   ├── sem sessão ───────────────────────► L-01 landing (fica em `/`)      │
│   │      ├─ [Criar conta] → /criar-conta · [Entrar] → /entrar             │
│   │      └─ setupRequired não muda nada: a landing é a mesma com 0 contas │
│   │         ou com contas; o boot (GET /api/auth/status + /api/auth/me)   │
│   │         só decide logado × deslogado (nunca chama /api/auth/setup)    │
│   └── com sessão ─► exatamente 1 campanha ativa (status !== 'archived')   │
│                        → /c/<idDaAtiva>/mesa  (replace)                   │
│                      0 ou ≥ 2 ativas → /campanhas  (replace)              │
│                                                                           │
│  ENTRADA APOSENTADA — redirect, sem tela e sem formulário (H1 §3)         │
│  /setup · /primeiro-acesso ─► 0 contas → /criar-conta                     │
│                               ≥ 1 conta → /entrar     (replace; query     │
│                               descartada; nunca chama /api/auth/setup)    │
│                                                                           │
│  AUTH V2 — telas públicas de conta                                        │
│  /entrar ──┬─[Continuar com o Google]─► accounts.google.com ─►            │
│            │   /api/auth/google/callback ─► voltar | /campanhas           │
│            ├─[Entrar][200 + cookie mestral_sid]──► /campanhas             │
│            │   (ou ?voltar= interno; externo/`//` é descartado)           │
│            ├─[Criar conta]─────────────► /criar-conta                     │
│            ├─[Esqueci minha senha]─────► /esqueci-senha                   │
│            └─?motivo=sessao|senha|saiu|confirmado                         │
│              ?erro=google_*  ·  ?voltar=/convite/:token                   │
│            (o motivo `configurada` não existe mais: o setup foi aposentado)
│  /criar-conta ─────────[202 sempre]──► /criar-conta/enviado (vale 24 h)   │
│  /esqueci-senha ───────[202 sempre]──► /esqueci-senha/enviado (30 min)    │
│  /confirmar-email?token=… ─[200]──► /campanhas (ou voltar)                │
│       └─ expirado/usado → «Não deu para confirmar este e-mail»            │
│  /redefinir-senha?token=… ─[200]──► /entrar?motivo=senha                  │
│       ├─ sem token → «Link incompleto» · expirado/usado → «Este link não vale mais»
│  /convite/:token ──► /convite/:token/aceitar ──[201]──► /c/:id/mesa       │
│       ├─ sem sessão: [Aceitar convite] · [Já tenho conta — entrar]        │
│       │   → /entrar?voltar=/convite/:token                                │
│       ├─ com sessão: (a) mesmo e-mail → «Conectado como…» + 1 toque      │
│       │   [Entrar nesta mesa]; (b) outro e-mail → aviso + [Entrar nesta  │
│       │   mesa] + [Sair e usar outra conta]; (c) já membro → «Você já    │
│       │   está nesta mesa» + [Ir para a mesa]                             │
│       └─ 404 único (expirado/revogado/usado/inválido) · /convite →        │
│          «Link de convite incompleto»                                     │
│  /trocar-senha (autenticada; Ajuda → Sua conta) ──[200]──► /campanhas     │
│       └─ sem sessão → /entrar?voltar=/trocar-senha                        │
│  /licenca · /privacidade · /termos (públicas, sem login; /documentos é o índice — E13b no wireframe, #/documentos no protótipo)
│                                                                           │
│  /campanhas (logado) — L-02 (conta nova, 0 campanhas) · L-03 (convite     │
│       colado, estado de L-02) · L-04 (só-jogadora) · L-05 (mista)         │
│       ├── L-02 [Criar minha primeira campanha] → diálogo «Criar campanha» │
│       │   (só o nome) ──[201]──► /c/:id/mesa (mestre daquela campanha)    │
│       ├── L-02 [Tenho um convite] → expande L-03 (#convite-colar) ──►     │
│       │   /convite/<token>   (0 chamada a /api/invites/ antes de sair)    │
│       ├── L-04/L-05 cartão (abrir) ──► /c/:campanhaId/mesa                │
│       └── /campanhas/importar ──[201]──► /c/:novoId/mesa (como Mestre)    │
│                               └─[200 deduped]──► /c/:existente/mesa       │
└───────────────────────────────────────────────────────────────────────────┘
```

**Rotas públicas — landing (H1/H2) e conta (Auth v2 — decisão do U1, aplicada aos artefatos pelo U3):**

| Rota | Tela | Papel | Observação |
|---|---|---|---|
| `/` | **L-01 · Landing** (deslogado) · roteador do logado | público | **deslogado**: L-01 (sempre, com 0 contas ou não) — `title` «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo»; [Criar conta] → `/criar-conta`, [Entrar] → `/entrar`; linha do convite em texto (sem campo/link); 4 blocos; rodapé legal. **logado**: 1 campanha ativa → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 ativas → `/campanhas` (`replace`); nunca renderiza a landing |
| `/setup` · `/primeiro-acesso` | **rota aposentada — redirect** | qualquer | **0 contas → `/criar-conta`**; **≥ 1 conta → `/entrar`**; `replace`; sem tela, sem formulário, sem query preservada; `0` POST a `/api/auth/setup`. `/primeiro-acesso` é a rota do protótipo; `/setup` é o nome do endpoint (`POST /api/auth/setup`) — as duas são a mesma entrada aposentada. `/cadastrar` **não** é rota (a canônica de cadastro é `/criar-conta`) |
| `/entrar` | AV-01 · Entrar na mesa | público | Google (1º alvo) + e-mail/senha; `?motivo=sessao\|senha\|saiu\|confirmado`, `?erro=google_*`, `?voltar=` interno; **`?motivo=configurada` não existe mais** (o setup foi aposentado); a marca do topo leva a `/` |
| `/criar-conta` | AV-02 · Criar conta (**rota canônica de cadastro**; `/cadastrar` não é rota) | público | 3 campos (Seu nome, E-mail, Senha) + requisito 10+; 202 **sempre** → `/criar-conta/enviado`; cria só a **identidade** — a conta nasce sem papel |
| `/criar-conta/enviado` | AV-03 · Verifique seu e-mail (cadastro) | público | link vale **24 h**; reenvio com cooldown; [Trocar e-mail] · [Já tenho conta — entrar] |
| `/esqueci-senha` | AV-04 · Esqueci minha senha | público | 1 campo; 202 sempre → `/esqueci-senha/enviado` |
| `/esqueci-senha/enviado` | AV-05 · Verifique seu e-mail (nova senha) | público | link vale **30 min**; [Usei outro e-mail] · [Voltar a entrar] |
| `/confirmar-email?token=…` | AV-06 · Confirmar e-mail | público (deep link) | confirma e cai em `/campanhas` (ou `voltar`) com «E-mail confirmado.»; expirado/usado → estado próprio; sem token → «Link incompleto» |
| `/redefinir-senha?token=…` | AV-07 · Redefinir senha | público (deep link) | 1 campo Nova senha; sem token → «Link incompleto»; expirado/usado → «Este link não vale mais» (sem campos de senha); sucesso → `/entrar?motivo=senha` |
| `/setup` · `/primeiro-acesso` | **rota aposentada** — redirect (0 contas → `/criar-conta`; ≥ 1 → `/entrar`) | qualquer | **não é tela**: sem `h1`, sem formulário, sem `?motivo=configurada`; ver a tabela de rotas públicas acima e o §7 |
| `/convite/:token` · `/convite/:token/aceitar` | **Convite por e-mail** (IV-03/04/05/06 · AV-09) | público | prévia com mesa, papel, **Para mascarado** (`r•••@exemplo.com`), validade e quem convidou — **0 campos**; aceite AV-09 com **Google primeiro** + 3 campos; `409 email_taken` mantém o convite e devolve `/entrar?voltar=/convite/:token` + [Entrar]; com sessão: (a) mesmo e-mail → [Entrar nesta mesa], (b) outro e-mail → aviso + [Entrar nesta mesa] + [Sair e usar outra conta], (c) já membro → «Você já está nesta mesa» + [Ir para a mesa]; expirado/revogado/usado/inválido → 404 único («Peça a quem te convidou um novo convite pelo e-mail.») |
| `/trocar-senha` | AV-10 · Trocar senha | autenticado | Ajuda → Sua conta → [Trocar senha]; conta só-Google sem campos; sem sessão → `/entrar?voltar=/trocar-senha`; `/redefinir-senha` **não** mostra mais troca de senha logado |
| `/licenca` · `/privacidade` · `/termos` · `/documentos` | licença, privacidade, termos e **índice** (`/documentos`) | público | páginas públicas sem login (LGPD/SRD); links no rodapé das telas de auth e de campanhas; `/documentos` é o índice das 3 (E13b no wireframe, `#/documentos` no protótipo, `Legais.jsx · Documentos` no app) e as 3 apontam de volta para ele |

### 2.2 Shell da campanha — `/c/:campanhaId/*`

```
CABEÇALHO (sempre visível, 56 px + área segura no topo)
  ← Campanhas │ Crônicas do Vale · Mestre │ (Mesa: ● 3 na mesa) │ [tema] │ [?] Ajuda │ [⚙] Configurações
                                                      3 botões só-ícone à direita, 44×44, ordem tema → ? → ⚙; iguais para M e J
                                                      tema (lua/sol) em todos os shells; ⚙ = Configurações da campanha (não «Campanha»)
                                                      ⚙ a todos (Membros) · Convites/Ajustes só Mestre
ABAS PRIMÁRIAS — 5, mesma barra para os dois papéis
  no celular: barra INFERIOR (polegar)      no desktop: abas no TOPO
  ┌──────┬───────┬─────────┬─────────┬────────────┐
  │ Mesa │ Ficha │ Combate │ Caderno │ Biblioteca │
  └──┬───┴───┬───┴────┬────┴────┬────┴─────┬──────┘
     │       │        │         │          │
     ▼       ▼        ▼         ▼          ▼
  FEED +   Minhas   ATIVO:     sub:        sub:
  COMPOS.  fichas   ordem,     Notas       Catálogo
  (ao      (ou      turno,     Sessões     NPCs da mesa
  vivo)    «Fichas  condições, (crônica    Minha biblioteca (só Mestre)
           da mesa»  ações GM   da noite)
           p/ Mestre) VAZIO:
            │        «Iniciar
            │         combate»
            ├─ 2º nível: template de personagem  /ficha/novo
            ├─ 2º nível: ficha aberta             /ficha/:fid
            └─ 2º nível: editar (+ Avançado)      /ficha/:fid/editar
             │
             ├─ 2º nível: iniciar combate          /combate/iniciar
             └─ folhas: adicionar/editar combatente · condição · «⋯ Ações do combate»
             │
             ├─ 2º nível: nova nota / nota         /caderno/notas/nova · /caderno/notas/:nid
             └─ 2º nível: nova sessão / sessão     /caderno/sessoes/nova · /caderno/sessoes/:sid
             │
             ├─ 2º nível: registro do catálogo     /biblioteca/catalogo/:tipo/:indice
             ├─ 2º nível: NPC da mesa (leitura)    /biblioteca/npcs-da-mesa/:id
             └─ 2º nível: NPC da biblioteca + compartilhar  /biblioteca/minha/:id (só Mestre)

SEGUNDO NÍVEL pelo CABEÇALHO (não são abas; o conteúdo ocupa a tela, as abas continuam visíveis)
  ⚙ Configurações ──  ‹ Mesa ›  (primeiro item do <main>, NÃO sticky; aria-label="Voltar para a Mesa"; href /c/:id/mesa)
                      [ Membros (todos) | Convites | Ajustes ]   (sub-abas só Mestre; o Jogador abre Membros sem sub-abas)
  ? Ajuda     ──  [ ← aba de origem | Este dispositivo (Aparência: Escuro | Claro) | Como usar | Rever apontamentos | Glossário | Licença ]
                  (vinda das configurações: origem='campanha' → texto «Mesa» + destino /c/:id/mesa)
  aria-current="page" pelo pathname: ? em /c/:id/ajuda · ⚙ em /c/:id/campanha, /convites e /ajustes (nunca pela prop aba)

BANNERS TRANSVERSAIS (abaixo do cabeçalho, acima do conteúdo; nunca bloqueiam)
  «Sem conexão…» / «Conexão restabelecida.» · «Nova versão disponível» · «Instalar o Mestral…»
  (exibidos uma vez por evento; o de instalação só na Mesa; ver §8.9)
```

### 2.3 As rotas de entrada em uma figura (conta nova × convite) — papel por campanha

```
 CONTA NOVA (0 campanhas)                     VISITANTE DO CONVITE
 ────────────────────────────────             ─────────────────────────────────────────
 /  (deslogado) ─► L-01 landing               /convite/<token>   (prévia pública, IV-03)
   [Criar conta] → /criar-conta (AV-02)          │ «Aceitar convite» (IV-04 · AV-09)
   [Entrar]      → /entrar (AV-01)               ▼
   (a landing NÃO tem campo de convite)        /convite/<token>/aceitar (nome, e-mail, senha)
        │ 202 sempre                              │ 201 (conta criada + sessão); com sessão, /join
        ▼                                         ▼
 /criar-conta/enviado (AV-03)                 /c/<id>/mesa  (direto na Mesa, não na lista)
        │ link do e-mail (24 h)                  │ como JOGADOR daquela campanha
        ▼                                         │ banner «Você entrou na mesa de X»
 /confirmar-email?token=… ─► /campanhas       │ apontamentos de primeiro uso
        │ (L-02 · conta nova, 0 campanhas —     ▼
        │  a conta ainda NÃO tem papel)      Mesa · Ficha vazia → «Criar personagem»
        │  ├─ [Criar minha primeira campanha] → diálogo «Criar campanha» (só o nome)
        │  │      └─[201]─► /c/<id>/mesa  como MESTRE daquela campanha
        │  └─ [Tenho um convite] → L-03 (#convite-colar) → /convite/<token>
        ▼
 /c/<id>/mesa  com cartão «Próximo passo»
   passo 1 convidar  (Campanha → Convites: convite por e-mail)
   passo 2 criar ficha (Ficha → template)
   passo 3 rolar o 1º d20 (Mesa)

 A MESMA CONTA pode ser mestre numa campanha e jogadora noutra → L-05 (papel por cartão);
 L-04 é a conta só-jogadora (≥ 1 mesa como jogador, 0 próprias).

 APOSENTADO: /setup e /primeiro-acesso NÃO têm tela — redirecionam (0 contas → /criar-conta;
 ≥ 1 conta → /entrar; replace). Não existe «conta de mestre» nem «Sua mesa começa aqui».
```

---

## 3 · As cinco abas — o que cada uma guarda e o que NÃO guarda

### 3.1 Mesa — `/c/:id/mesa`

**Guarda (é a única superfície destas coisas):**
- **Feed cronológico único** com os 8 tipos de evento [V 00 §3]: `message` (pública), `whisper` (só o par GM↔jogador, selo «Sussurro» + direção «Você → Léo» / «Léo → você»), `roll` (pública ou privada do mestre, com CD e veredito), `handout` (título + trecho de 280 chars; `excerpt` vazio para não-mestre em nota `gm_only` [V 00 §1.2]; «Abrir nota» só se a nota é pública), `note` (título + ação published/updated/unpublished/deleted — nunca o corpo), `session` (título + data), `combat` (created/combatant_added/combatant_updated/combatant_removed/condition_added/condition_removed/turn_advanced/turn_retreated/ended → com «Ver combate» que leva à aba Combate), `hp` («Lira: 12 → 7 de 12») [V 00 §3].
- **Cartões locais pendentes** (não são eventos): «Rolando…», «guardada · aguardando conexão» (fila até 50) [V 00 §5.2].
- **Abertura pelo presente:** `GET /events?tail=1` (últimos 100 visíveis, ordem cronológica), botão **«Carregar eventos anteriores»** no topo quando `hasMore`; retomada por `after=<lastSeq>` na reconexão [V 00 §3].
- **Compositor em 2 linhas** (fixo no rodapé): linha de cima **mensagem/sussurro** (`[Para: a mesa ▾]` · campo · enviar); linha de baixo **rolagem** (`[1d20 ▾]` · **Rolar** · `[CD —]` · `[Privada]` só mestre) — a do polegar [D — ADR-0004; ordem vertical esclarecida na Emenda A11/R-18]. O botão de enviar é secundário: **Rolar** é a única ação primária amarela do compositor (A11/R-14). O chip de dado fala linguagem de mesa: **Normal (`1d20`) · Vantagem (`2d20kh1`) · Desvantagem (`2d20kl1`)**; a folha Expressão tem o bloco «Dado» de 3 opções, e **V + D se cancelam** (volta a Normal com selo «Cancelado») [D — ADR-0008]. O feed mostra os dois d20 com o descartado riscado e rotulado.
- **Presença** no sub-cabeçalho: «● 3 na mesa · ao vivo» (lista `{nome, papel}` ao tocar; derivada dos sockets [V 00 §3]); offline → «ao vivo pausado».
- **Filtro do feed** em segundo nível (`Filtrar`): tipos do feed; padrão «Tudo»; não persiste [D].
- **Cartão «Próximo passo»** enquanto a mesa é nova (só mestre; §6) e banner de instalação.

**NÃO guarda:** ficha (nem mini-ficha), lista de notas, sessões, catálogo, NPCs, membros/convites/ajustes, **edição/exclusão de evento** (não existe rota; o feed é registro [V 00 §5.10] — a correção é uma nova fala), compositor de ficha, dano/cura (é na Ficha).

### 3.2 Ficha — `/c/:id/ficha`

**Guarda:**
- **Jogador:** a(s) sua(s) ficha(s). Com 1 personagem, abre direto na folha; com 0 → vazio que ensina («Você ainda não tem personagem nesta mesa» + **Criar personagem** + «Preencher ficha em branco» em segundo nível [V qualquer membro cria personagem 00 §2.5]).
- **Mestre:** segmento **Minha ficha** (se tiver personagem) e **Fichas da mesa** (todas, com dono e retrato; abrir; **Criar personagem**; excluir personagem).
- **Folha:** avatar/retrato (foto ou inicial — A11/R-03) + **resumo fixo no topo (sticky): PV · CA · Iniciativa** enquanto o resto rola (A11/R-09); PV/CA/iniciativa/percepção passiva/deslocamento, perícias (18) e salvaguardas (6) com bônus e expressão derivados pelo servidor, ataques com **Acerto** e **Dano** (crítico com dados dobrados), espaços, preparadas, recursos, condições da ficha, concentração, estado de morte (**Caída** · **Estável** · **Morta**, derivado do servidor `dying`/`stable`/`dead`), selos **Calculado** (derivado pelo servidor) e **Manual** (override gravado pelo editor — ex.: CA ajustada à mão; A11/R-10) [V 00 §5.1]. **Dado das rolagens**: Normal · Vantagem · Desvantagem vale para Acerto e perícia (dano não tem V/D) [D — ADR-0008].
- **Rolagem da ficha:** botão ≥ 44 px em cada linha → o cartão cai na **Mesa** (mesmo feed de todos [V 00 §5.2]); «Com CD» abre ali mesmo; botões de rolagem só para o dono e o mestre [D].
- **Cuidar ao vivo:** folha de PV (dano, cura, PV temporários, **teste de morte** com contador 3×3), **Descanso curto** e **Descanso longo**, concentração; salvar com `expectedUpdatedAt`; `409` → «Recarregar ficha» [V 00 §5.1]. Em **PV 0 fora do combate** a ficha mostra o estado, o contador 3×3 e o botão explícito «Rolar teste de morte (1d20)» — sem turno não há cobrança automática [D — ADR-0007].
- **Retrato do personagem** (dono/mestre): avatar com foto ou inicial; no editor, **Trocar retrato** (PNG, JPEG ou WebP ≤ 2 MiB; erros em PT-BR — «Use uma imagem PNG, JPEG ou WebP.» / «A imagem passa de 2 MiB — escolha uma menor.» —, offline diz «precisa de conexão» e não enfileira) e **Remover retrato**; membros leem o retrato dos colegas, não-membro 404; a imagem some no DELETE do personagem (A11/R-03).
- **Editar** (dono/mestre): editor por blocos + **Avançado** (ajustes estruturados, overrides, notas) em seção recolhida [D].
- **Template de personagem** `/ficha/novo` (segundo nível): cinco decisões — **Nome → Classe → Espécie (→ subespécie) → Antecedente → perícias da classe (escolher N)**; atributos, equipamento, magias e PV já vêm com padrão sensato [D — ADR-0003].

**NÃO guarda:** ordem/turno/condições do **tracker** (é o Combate; a ficha tem as suas condições próprias [V 00 §5.3]), feed, notas; **não guarda** histórico/versões (não existe [V]), PDF/impressão (corte 13), level-up assistido (corte 14), classe/espécie fora do template.

### 3.3 Combate — `/c/:id/combate`

**Guarda:**
- **Combate ativo** (`GET /combat`): título; **«Rodada N · Turno X/Y · Próximo: [nome]»** (no último turno, «· nova rodada» [D]); lista `initiative DESC, position ASC, id ASC` com a **auditoria** da iniciativa («d20 14 + 2 = 16»), selo **«Sua vez»** (dono do combatente atual) / **«Turno atual»**, **PV/CA/condições da ficha** dos vinculados (derivados a cada leitura) e **condições do tracker** (listas separadas por origem) [V 00 §5.3].
- **Ações do mestre:** **Próximo turno** (barra fixa inferior — polegar) · **Anterior** (desabilitado no turno 0 da rodada 1 [V]); «⋯ Ações do combate» → Adicionar combatente (nome + iniciativa −99..999) · Rolar iniciativas dos vinculados · **Encerrar combate** (confirmação diz que não há histórico à parte); tocar num combatente → Editar (nome, iniciativa, vincular/desvincular) · Remover · Adicionar condição (15 do catálogo, duração 1–40, nível 1–6 só para Exaustão) · Remover condição; tocar no PV de um vinculado → folha da **Ficha** do personagem (dano) [V 00 §5.3].
- **Vazio:** «Nenhum combate ativo» + **Iniciar combate** (mestre) → `/combate/iniciar`: Título (padrão sensato: «Combate de hoje»/data) + lista de fichas **todas marcadas** + «Rolar iniciativas e começar» (`from-sheets` rola no servidor) [V 00 §5.3]; «adicionar combatente avulso» em segundo nível.
- **Jogador:** lê tudo isso; nenhum controle de mutação (o servidor responderia 403 [V 00 §5.3]).
- **PV 0 / testes de morte (ADR-0007):** combatente vinculado com `PV = 0` mostra **Caída** + contador **3×3** (✓ sucessos · ✗ falhas) + selo textual; no turno dele o banner vira **«Turno de &lt;nome&gt; — Teste de morte»** (aria-live) e a ação primária (48, polegar) é **Rolar teste de morte (1d20)** — 1 gesto, CD 10, cartão «Teste de morte» no feed visível a todos —; 3 sucessos = **Estável** (para de testar); 3 falhas = **Morta**. O GM pode **rolar por** o caído, **marcar à mão** (✓ Sucesso · ✗ Falha · Estável · Morta, 1 toque) ou **pular o turno**; encerrar o combate, curar ou marcar antes **não cobra** o teste. Cura > 0 zera contadores e volta **Consciente**. A área de dano/cura continua sendo a folha de PV da Ficha (F4).

**NÃO guarda:** histórico de combates encerrados (não existe [V]); PV/barra para combatente avulso (não existe no modelo [V] — a tela diz «sem ficha vinculada» e oferece **Vincular a uma ficha**); dano no avulso; mapa/tabuleiro (fora de escopo); rolagem automática por turno (corte 22); «reusar lineup anterior» ([NV], cortado).

### 3.4 Caderno — `/c/:id/caderno`

**Sub-abas** (`role="tablist"`, setas ←/→, última usada lembrada):

**Notas** (padrão) — `/caderno`
- Lista: mestre vê todas (ordem `position, created_at` [V]); jogador só as públicas.
- Editor (mestre): **Título** (1–120), **Texto** (≤ 20.000, texto puro, quebras preservadas, **sem markdown**), **Quem vê** (`Só mestre` — padrão — ou `Pública`); **Mais opções** (recolhido): Sessão (lista das sessões), Etiquetas (≤ 10 × 1–30), Ordem (0–9999) [V 00 §5.6].
- Ações da nota (mestre): Salvar · **Publicar no feed (handout)** (com aviso: nota `Só mestre` → jogadores veem só o título; para o texto aparecer, torne pública [V ADR-0011]) · Excluir · alternar visibilidade (evento só em transição pública, sem corpo [V]).
- Jogador: leitura das públicas; nota `Só mestre` nunca aparece (o servidor responde 404 honesto [V]).

**Sessões (crônica)** — `/caderno/sessoes`
- Lista por `date DESC, created_at ASC` [V]; **Registrar sessão** (mestre): Título (1–120), Data (`AAAA-MM-DD`, padrão hoje), Resumo (≤ 20.000); editar/excluir (excluir avisa «As notas desta sessão continuam na campanha, sem sessão» [V]).
- Detalhe da sessão = **crônica da noite**: cabeçalho com data + título, o resumo e as **notas vinculadas** (públicas para o jogador) [D — o servidor não tem rota de crônica [V 00 §5.6]]. Nada de texto gerado, nada de recorte por hora (a sessão só tem data).

**NÃO guarda:** o histórico do feed (é a Mesa), busca full-text (corte 10), markdown/HTML (corte 9), anexos (corte 12), notas escritas por jogador (403 [V]), edição de sessão pelo jogador.

### 3.5 Biblioteca — `/c/:id/biblioteca`

**Sub-abas:** **Catálogo** (padrão; todos) · **NPCs da mesa** (todos) · **Minha biblioteca** (só mestre [V 00 §2.14]).

**Catálogo** — `/biblioteca`
- Campo de busca (`q` ≤ 100), filtro **Tipo** («Todos» ou um dos 14, com contagem: Magias 339, Itens mágicos 277, Equipamentos 182, Monstros 341, Classes 12, Subclasses 12, Espécies 9, Subespécies 24, Antecedentes 4, Talentos 17, Condições 15, Maestrias de arma 8, Perícias 18, Traços 68 [V 00 §0]), limite até 50 (padrão 20), total de resultados; fallback PT→EN só quando nenhum nome casa [V 00 §5.4].
- **Registro** `/biblioteca/catalogo/:tipo/:indice`: tipo em PT-BR, resumo, **texto do SRD em inglês**, crédito CC BY 4.0 + link **Licença e créditos**; para monstro e usuário mestre: **Guardar na minha biblioteca** [V 00 §5.5].
- Voltar preserva busca e filtro (vivem na URL) [D].

**NPCs da mesa** — `/biblioteca/npcs-da-mesa`
- Lista das projeções por campanha: **só os campos compartilhados — inclusive para o mestre** [V 00 §5.5]; leitor do bloco. Sem tempo real (não há evento WS [V]): a tela avisa «os jogadores veem ao abrir/reabrir a lista» [D].

**Minha biblioteca** (mestre) — `/biblioteca/minha`
- Lista dos NPCs do próprio mestre (privados por padrão); ações: **Novo NPC**, **Copiar do catálogo** (via registro de monstro), **Duplicar** («Cópia de …», não herda compartilhamentos [V]), **Excluir**, **Compartilhar nesta campanha** → folha com os **18 campos** compartilháveis (caixas + «marcar os úteis»; **Anotações privadas não aparece**; botão desabilitado com 0 marcados; «Os jogadores veem só os campos marcados») e **Remover da mesa** (não apaga o NPC) [V 00 §5.5].
- Editor do NPC: campos do schema (nome, descrição, CA, PV, dados de vida, deslocamento, atributos, salvaguardas, perícias, sentidos, idiomas, ND, traços, ações, reações, ações lendárias, conjuração, **Anotações privadas**, etiquetas); sem markdown [V 00 §2.14].

**NÃO guarda:** fichas de personagem; homebrew de regras; biblioteca compartilhada entre mestres/marketplace (corte 15); tradução do SRD (corte 21); NPC em tempo real.

### 3.6 Segundo nível pelo cabeçalho

**Papel é da campanha, não da conta (§1.7):** o ⚙ e o papel do cabeçalho valem **nesta** campanha (a membresia `gm`/`player` daquela campanha); a pessoa pode ser mestre numa campanha e jogadora noutra (L-05). Em **Membros**, o papel listado é o daquela campanha, não um rótulo da conta — a interface nunca chama a conta de «conta de mestre/jogador» e o `/api/auth/me` não expõe papel global.

**⚙ Configurações da campanha** — `/c/:id/campanha` (**todos** os membros; `aria-label="Configurações da campanha"` — nunca `aria-label="Campanha"`; para o jogador a rota abre **Membros**, sem sub-abas; `convites` e `ajustes` seguem só do mestre — o jogador que digita a URL volta à Mesa com «Só o mestre da mesa faz isso.») — sub-abas **só do mestre**: **Membros · Convites · Ajustes**. O `aria-current="page"` do `?` e do ⚙ é **derivado do `pathname`** (`/c/:id/ajuda`; `/c/:id/campanha`, `/convites`, `/ajustes`), **nunca** da prop `aba` (na Ajuda, `aba={origem}` vale `campanha` quando ela vem das configurações — e mesmo assim só o `?` é atual).

**«< Mesa» (C69) — primeiro item do `<main>` nas configurações (Membros mestre e jogador, Convites e Ajustes; também nos estados de carregando/erro/offline).** É o `.voltar-link` reutilizado: seta `#i-seta-esquerda` 18 px + texto visível **`Mesa`**, `aria-label="Voltar para a Mesa"`, destino **`/c/:id/mesa`** (a mesma campanha), alvo 69×44, **`position: static` — não é sticky**. Fica **acima das sub-abas** (mestre) e **acima do kicker/`h1`** (jogador); as sub-abas é que fixam no topo do scroller (faixa sticky visível medida: **45 px** em 360 e 1280) e o `h1[tabindex="-1"]`/kicker tem `scroll-margin-top: calc(var(--faixa-subabas-visivel) + var(--esp-2))` = **53 px**, para o foco aparecer abaixo da faixa. Ordem de foco: skip-link → header (`← Campanhas` → tema → `?` → ⚙) → banner → **«< Mesa»** → sub-abas (1 Tab, setas internas) → `h1` → conteúdo. Fora das configurações — 5 abas, Ajuda, conta, campanhas — **não aparece** (0 ocorrências). É distinto do `← Campanhas`: aquele sai para `/campanhas`; este volta à Mesa.
- **Membros (M1/M2 · CM-03/CM-04) — para todos:** `ul.ms-membros[aria-label="Membros da mesa"]` com uma linha por membro (avatar, nome + «(você)», meta «Mestre/Jogador · desde dd/mm/aaaa», selo `Mestre` **só** na linha do mestre, linha «Personagem: {X}» / «Personagens: {X}, {Y}» quando há). **Mestre:** linhas de jogador com **[Transferir mestre]** (secundário 48, `aria-label` «Transferir mestre para {nome}») e **[Remover]** (perigo 48, `aria-label` «Remover {nome} da mesa»); **remover** abre confirmação **inline** na própria linha (`role="group"`, `aria-labelledby`, «Remover {nome} da mesa?», consequências por 0/1/2/3+ personagens + «As mensagens e rolagens … ficam no feed.» + «Para voltar, só com um convite novo.», [Cancelar] com **foco inicial** → [Remover da mesa], `Esc` devolve o foco ao gatilho, sem modal); **transferir** abre painel inline (`role="group"`, consequências, checkbox «Sair da mesa depois de transferir» com ajuda «Seus personagens e as suas mensagens ficam na mesa.», [Cancelar] → [Transferir mestre] primário 48) — sem sair, você vira jogador (a tela vira CM-04, sem sub-abas/ações, cabeçalho «Jogador») e `role=status` «Agora {nome} é o mestre desta mesa. Você passou a jogador.»; com sair, vai a `/campanhas` com «Você transferiu a mesa para {nome} e saiu.»; **vazio** (0 jogadores): cartão com `i-grupo` + «Convide seus jogadores para a mesa» + «O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.» + **[Ir para Convites]** (primário 48); **bloco final «Sair da mesa»:** mestre com jogadores → só o texto que aponta [Transferir mestre]; **mestre único** → «Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de mestre — precisa de outra pessoa na mesa — ou exclua a campanha.» + **[Abrir Ajustes]** → `/campanha/ajustes` (sem [Sair] e sem «Excluir campanha» em Membros). **Jogador (CM-04):** mesma lista **sem botões**, sem sub-abas e sem [Ir para Convites]; bloco final **«Sair da campanha»** com a consequência (personagens ficam, mensagens ficam, volta só com convite novo/same conta recupera personagens) + nota «Você continua com a sua conta — isto só sai desta mesa.» + **[Sair da campanha]** (contorno destrutivo 48, último controle) com confirmação inline (`role="group"`, «Sair de «{mesa}»?», [Cancelar] primeiro, `Esc`); `204` → `/campanhas` com «Você saiu de «{mesa}»»; `409` ao sair → alerta «Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.» e a tela vira CM-03. Erros de remover/transferir/sair (`404`/`403`/`429`/`5xx`/offline) vivem dentro da confirmação (`role=alert`). **Sem código de redefinição** (auth v2 aposentou o código do mestre — AC-054 substituído por AC-134…AC-136: a senha se recupera só pelo link do e-mail em «Esqueci minha senha»; FIX0/REV-03). Critérios em **MC-20…MC-38** (`ux/21-conta-membros`) → **AC-273…AC-291** (`ux/08`).
 (G1/G2/G3):** a rota continua `/c/:id/campanha/convites`, sem aba nova e **sem «Gerar link»/«Copiar link»/token na tela do GM** — o convite chega por **e-mail**. **Convidar por e-mail:** *E-mail do jogador* (`type=email`, `autocomplete=off`, `inputmode=email`, `maxlength=254`, ajuda «É para este endereço que o convite vai.»), *Nome ou apelido (opcional)* (`maxlength=40`, só visível ao mestre), `▸ Mais opções` com **Validade do convite** (1/3/7 dias, padrão **7**) e **uma** ação primária **[Enviar convite]** (48) — nota «O convite vai só para o e-mail acima — não aparece nenhum link aqui para copiar.». O e-mail transacional (G1 `03` §5; Resend/U4) tem um só CTA `[Aceitar convite]` e o link canônico `https://mestral-rpg.com.br/convite/<token>`, com texto puro alternative, data absoluta em `America/Sao_Paulo` e rodapé Privacidade/Termos; **sem pixel/UTM/imagem remota**; **mesmo texto** para e-mail com ou sem conta. **Estado de sucesso uniforme** (mesmo texto e tamanho para A/B/C): «Convite enviado para {email}. A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até {data}.» + **[Enviar outro convite]** (devolve o foco ao campo E-mail); campos limpos; a linha **Pendente** entra no topo da lista. **Lista de convites:** e-mail em destaque (quebra `overflow-wrap:anywhere`), `{apelido}` só quando houver, selo em **palavra** e meta `dd/mm, hh:mm`; mais recente primeiro; histórico nunca some. Status e ações: `Pendente` (selo tracejado/neutro; **[Reenviar]** ≥ 44 e **[Revogar]** em contorno destrutivo ≥ 44); `Pendente · e-mail não saiu` (aviso «o e-mail não saiu — toque em Reenviar» e [Reenviar] sem cooldown); `Aceito` (sucesso; **nenhuma ação**); `Revogado` (erro) e `Expirado` (aviso) → **só [Convidar de novo]** (pré-preenche e foca o campo E-mail; o antigo permanece no histórico); `convite por link (anterior)` (linha legada `email NULL`) → só [Revogar]; nomes acessíveis completos (`Reenviar convite para {email}`, `Revogar convite para {email}`, `Convidar de novo {email}`). **[Atualizar]** + refetch ao voltar o foco/visibilidade (sem polling); vazio «Nenhum convite ainda» + «Convide um jogador pelo e-mail no formulário acima. O convite vale 7 dias e ele entra como Jogador.»; erro de refetch não apaga a lista atual; offline da lista mostra a última guardada com selo `--cache` e ações `disabled`. **Reenviar:** cooldown de **60 s** (`Reenviar em m:ss`, `disabled`, contagem **sem** `aria-live` por segundo; F5 mantém pelo `resendAvailableAt`; ao zerar, um `role=status` «Pode reenviar para {email} de novo.»); `429` → «Muitos reenvios seguidos. Aguarde N s e tente de novo.»; a validade do convite não muda. **Revogar:** **confirmação inline** na própria linha (`role=group` «Confirmar revogação»): «Revogar este convite? O link enviado por e-mail deixa de funcionar.» + **[Revogar convite]** (destrutivo, 48) + **[Cancelar]** (44) com **foco inicial em [Cancelar]**; Esc cancela e devolve o foco ao [Revogar]; **sem modal/diálogo** (E1 ED-26); confirmar → linha `Revogado` no histórico, foco no e-mail da linha (`h3 tabindex=-1`). **Duplicado** (mesmo e-mail já pendente) não cria segundo convite → `role=status` «Este e-mail já tem um convite pendente — ele está na lista abaixo.» + foco em [Reenviar]. **Provedor falhou** → `201 {emailSent:false}` + `role=alert` «Convite criado, mas o e-mail não saiu» + «O convite está na lista. Toque em «Reenviar» para tentar de novo.». **Offline/429/5xx:** mensagens próprias, sem fila e sem convite pela metade. Tudo isso é coberto por **IV-01…IV-34** (`ux/17-invite-email`) → **AC-179…AC-212** (`ux/08`). No `ux/04` está o grupo **Convite** (IV-01…IV-06), no `ux/05` os componentes **C42–C50** + token `--largura-convite-cartao`, no `ux/06` os quadros 1:1 e no `ux/07` o fluxo simulado (`#/c/:id/campanha/convites`, `#/convite/:token`, `#/convite/:token/aceitar`).

**IV-E1 · o e-mail que o jogador recebe (não renderizado) — bloco de copy do G1 `ux/17-invite-email/02-analysis/03-copy-pt-br-e-email.md` §5 e layout do G2 `ux/18-invite-email-ui/02-analysis/05-handoff-g3-u6.md` §5 (FIX1/REV2-05):**

| Campo | Valor |
|---|---|
| De | `Mestral <nao-responda@mestral-rpg.com.br>` — **sem** `Reply-To` (U1 D-02) |
| Para | o e-mail convidado (sem nome do destinatário — não sabemos; nada de «Olá {nome}») |
| Assunto | `{Mestre} convidou você para a mesa «{mesa}»` · sem `{Mestre}`: `Você foi convidado para a mesa «{mesa}»` |
| Pré-cabeçalho (oculto no corpo) | `Entre como Jogador — o convite vale até {dd/mm, hh:mm}.` |
| Link (único destino) | `https://mestral-rpg.com.br/convite/{token}` |
| Rastreio | **nenhum** (sem pixel, sem UTM, sem imagem remota, sem script) |
| Tipos | `multipart/alternative` — texto puro **e** HTML, com o mesmo assunto e o mesmo link |

**Corpo — versão texto puro (literal):**

```
{ Mestre } convidou você para a mesa «{mesa}», como Jogador.

Aceite o convite aqui:
https://mestral-rpg.com.br/convite/{token}

Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».
Se ainda não tem, o link cria a sua conta.

O convite vale até {dd/mm/aaaa, hh:mm} (horário de Brasília).
Não esperava este e-mail? Ignore — o convite expira sozinho.

Mestral
Você recebeu este e-mail porque {Mestre} convidou este endereço.
Privacidade: https://mestral-rpg.com.br/privacidade
Termos: https://mestral-rpg.com.br/termos
```

**Corpo — versão HTML (blocos, na ordem; coluna única de ~600 px, sem o tema do app):**

| # | Bloco | Texto/conteúdo |
|---|---|---|
| 1 | Título | `{Mestre} convidou você para a mesa «{mesa}»` |
| 2 | Linha de papel | `Você entra como Jogador.` |
| 3 | **Botão (CTA único)** | `[Aceitar convite]` → `https://mestral-rpg.com.br/convite/{token}` (≥ 44 de altura) |
| 4 | Link em texto | `Se o botão não abrir, copie e cole este endereço no navegador: https://mestral-rpg.com.br/convite/{token}` |
| 5 | Conta existente | `Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa». Se ainda não tem, o link cria a sua conta.` |
| 6 | Validade | `O convite vale até {dd/mm/aaaa, hh:mm} (horário de Brasília).` |
| 7 | Não esperava | `Não esperava este e-mail? Ignore — o convite expira sozinho.` |
| 8 | Rodapé | `Mestral · você recebeu este e-mail porque {Mestre} convidou este endereço.` · `Privacidade` · `Termos` |

Regras: o CTA diz **`Aceitar convite`** (o mesmo texto do botão da prévia, IV-03; «Entrar na mesa» só aparece depois, com sessão, IV-05); o texto **não muda** conforme o endereço tenha ou não conta; **reenvio** = mesma mensagem (mesmo assunto, mesmo link, mesma validade); `{mesa}` e `{Mestre}` entram escapados no HTML; data sempre em `America/Sao_Paulo`; o servidor registra falha de envio **sem** gravar o token nem o e-mail completo. Critérios: **AC-209** (copy) e **AC-212** (MED-EMAIL). *(`ux/04` e `ux/06` não têm tela para o e-mail — ele não é renderizado; o desenho vivo das telas do fluxo está em IV-01…IV-06.)*

- **Ajustes:** Nome (renomear); Arquivar/Reabrir (a campanha continua na lista com selo «Arquivada» [V]); **Exportar dados (JSON)** com o aviso do que vai e do que não vai («Não vai: sussurros»; «contém notas privadas» [V 00 §5.7]); **Excluir campanha** (confirmação forte com o nome: «apaga a campanha inteira… Não tem volta» [V]).

**? Ajuda** — `/c/:id/ajuda` (todos; `aria-label="Ajuda"`; `aria-current="page"` no `?`; `VoltarLink` próprio → aba de origem; **vinda das configurações** `origem='campanha'`, normaliza para texto **«Mesa»** e destino **`/c/:id/mesa`** — não `/c/:id/campanha`): **Este dispositivo** (Aparência: **Escuro | Claro** — §6.4, sincronizado com o botão de tema do topo; e «Rever apontamentos») · Como usar · **Rever apontamentos** (desta aba; mestre também «Primeiros passos da mesa») · Glossário de mesa (PV, CA, CD, iniciativa, rodada/turno, sussurro, handout, `Só mestre`, privada, guardado no aparelho, aguardando conexão, Calculado/Manual) · **Sua conta** — identidade, **[Sua conta] → `/conta`** (a casa global, fora do shell), [Trocar senha] e [Sair da conta] · **Licença e créditos** → `/licenca`. Funciona offline (conteúdo local); só o link de licença busca a rota pública. A Ajuda **não** tem controle de exclusão (E1/ED-01): a exclusão vive em `/conta`.

### 3.7 Fora das abas (entrada) — resumo

| Rota | Tela | Papel |
|---|---|---|
| `/` | **Landing (L-01)** — hero com símbolo `#i-dado`, kicker «D&D 5e 2024 · SRD 5.2.1», `h1` «Mestral RPG», 1 frase, **[Criar conta]** (primário) → `/criar-conta`, **[Entrar]** (secundário) → `/entrar`, linha do convite em texto; 4 blocos «O que tem na mesa»; rodapé [Licença e créditos] · [Privacidade] · [Termos]; logado: **redireciona** (1 ativa → Mesa; 0/≥ 2 ativas → `/campanhas`). `<head>` estático com `title`/`description`/`canonical` + `og:image` = cartão de marca 1200×630 em `https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png` e `twitter:card=summary_large_image`; **sem** `<img>` no corpo (LA-10) | público (deslogado) |
| `/setup` · `/primeiro-acesso` | **aposentadas** — redirect: 0 contas → `/criar-conta`; ≥ 1 conta → `/entrar` (`replace`, query descartada). Nenhuma tela, nenhum formulário, nenhum `?motivo=configurada` | qualquer |
| `/entrar` | Entrar na mesa (AV-01): **Continuar com o Google** (1º alvo) · divisor «ou entre com e-mail e senha» · E-mail + Senha com [Mostrar] · [Entrar] · [Esqueci minha senha] · [Criar conta] · [Voltar ao convite] (`?voltar=`). **`?motivo=sessao` (CM-05):** aviso único `role=status` abaixo do `h1` «Sua sessão expirou.» + «Entre de novo para continuar.» (+ «Depois de entrar, você volta para onde estava.» se `voltar` aceito; + «Você tinha N itens ainda não enviados — eles não foram entregues.» se `perdidos=N`; N=1 no singular); não é `alert`, não é toast, não recebe foco; `motivo`/`perdidos` somem da URL (`replaceState`), `voltar` fica até o login; já logado → `voltar` sanitizado ou `/campanhas` | público |
| `/criar-conta` · `/criar-conta/enviado` | Criar conta (AV-02: 3 campos + requisito) → Verifique seu e-mail (AV-03: link 24 h, Reenviar, Trocar e-mail, Já tenho conta — entrar) | público |
| `/esqueci-senha` · `/esqueci-senha/enviado` | Esqueci minha senha (AV-04: 1 campo) → Verifique seu e-mail (AV-05: link 30 min, Reenviar, Usei outro e-mail, Voltar a entrar) | público |
| `/confirmar-email?token=…` | Confirmar e-mail (AV-06): carregando → sucesso → campanhas; expirado/usado → «Não deu para confirmar este e-mail»; sem token → «Link incompleto» | público (deep link) |
| `/redefinir-senha?token=…` | Redefinir senha (AV-07): Nova senha + [Mostrar] + requisito → `/entrar?motivo=senha`; sem token → «Link incompleto»; expirado/usado → «Este link não vale mais» | público (deep link) |
| `/convite/:token` → `/convite/:token/aceitar` | **Convite por e-mail** — prévia deslogada (mesa, papel, **Para** mascarado `r•••@exemplo.com`, validade, quem convidou; **0 campos** · [Aceitar convite] · [Já tenho conta — entrar]) e aceite (AV-09: **Google primeiro** · divisor «ou crie sua conta com e-mail e senha» · Seu nome, E-mail, Senha com [Mostrar] + requisito · [Aceitar convite e entrar] · [Já tem conta? Entrar] · [Voltar à prévia do convite]; `409` mantém o convite + [Entrar]). Com sessão: (a) mesmo e-mail → «Conectado como…» + [Entrar nesta mesa]; (b) outro e-mail → «Este convite foi enviado para r•••@exemplo.com.» + [Entrar nesta mesa] + [Sair e usar outra conta]; (c) já membro → «Você já está nesta mesa» + [Ir para a mesa]. Expirado/revogado/usado/inválido → **404 único** «Este convite não vale mais» («Peça a quem te convidou um novo convite pelo e-mail.»); `/convite` → «Link de convite incompleto» | público |
| `/trocar-senha` | Trocar senha (AV-10): Senha atual + Nova senha com [Mostrar] e requisito; conta só-Google sem campos; em Ajuda → Sua conta | autenticado |
| `/conta` | **Sua conta (CM-01/M1-M2/SES2/SES3 · C59–C64 · C79–C88):** cartão 980 px, 2 colunas em ≥ 900 px — col. 1 kicker «Sua conta» + `h1` «Sua conta», avatar + nome, **«Seu e-mail»** como texto (`<p data-readonly="true">`, nunca `<input>`) + «Ainda não dá para trocar o e-mail aqui.»; col. 2 «Como você entra» (senha / Google / ambos), **Senha** ([Trocar senha] → `/trocar-senha`; conta só-Google: [Definir senha] → `/conta/definir-senha`), **Sair** ([Sair]; com fila, confirmação inline «Confirmar saída» com N e [Cancelar] primeiro → [Sair mesmo assim]; `204` → `/entrar?motivo=saiu`; falha → «Não foi possível sair agora. Nada mudou. Tente de novo.»); [← Minhas campanhas]; e depois da grade o **bloco final de perigo** [Excluir minha conta] → `/conta/excluir` (último bloco, nunca o 1º foco, nunca primário); rodapé Privacidade · Termos; sucesso de CM-02 mostra `role=status` «Senha criada. Agora você também entra com e-mail e senha.» | autenticado (fora do shell) |
| `/conta/definir-senha` | **Definir senha (CM-02 · DM-03):** cartão 600 px, kicker «Sua conta · {nome}», `h1` «Definir senha», apoio literal, 1 campo **Nova senha** (`type=password`, `autocomplete=new-password`, `minlength=10`, `maxlength=200`, [Mostrar], dica «Pelo menos 10 caracteres. Pode ser uma frase.»), [Salvar senha] 48; vazio/curta inline + foco; sucesso → `/conta` (replace) com o aviso; conta que já tem senha (ou `409`) → «Esta conta já tem senha. Para trocar, use «Trocar senha».» + [Ir para Trocar senha] **sem campos**; rota confirmada pelo dono em 31/12/2026 (DM-03) | autenticado (fora do shell) |
| `/conta/excluir` | **Excluir minha conta** (SC-02): o aviso em **página** — o que é apagado · suas mesas (select de quem passa a ser mestre) · o que não é apagado · exportar a cópia · confirmar a exclusão (senha atual ou e-mail da conta + EXCLUIR; linha «Falta: …»; botão travado até não faltar nada). **Sem diálogo/modal** (ED-26) | autenticado (fora do shell) |
| `/conta/excluida` | **Conta excluída** (SC-03): h1, corpo, eco do e-mail e linha da única conta (só em memória), [Entrar] → `/entrar`, «Quero criar outra conta» → `/criar-conta` | público |
| `/licenca` | Licença e créditos (SRD 5.2.1, CC BY 4.0, atribuição) | público |
| `/campanhas` | Minhas campanhas: cartões (nome, **papel por cartão** «Mestre»/«Jogador», status, selo «Arquivada»), **Criar campanha** (nome só), **Importar campanha**, cartão da conta («Léo · e-mail · **[Sua conta]** · **Sair**» — [Sua conta] **antes** de [Sair]), link Licença. **Estados (H1):** **L-02** conta nova (0 campanhas) — cartão «Nenhuma campanha ainda» + [Criar minha primeira campanha] (primário) + [Tenho um convite] (secundário, expande L-03) + terciário importar; **L-03** painel `#convite-colar` aberto (campo «Cole o link do convite» + [Abrir convite] → `/convite/<token>`, erros inline, Esc fecha e devolve o foco); **L-04** só-jogadora (lista + bloco «Nenhuma campanha sua ainda» + [Criar campanha]); **L-05** mista (a mesma lista, papel por cartão, sem bloco novo) | autenticado |
| `/campanhas/importar` | Importar: escolher arquivo ≤ 8 MiB, o que acontece (campanha **nova**, importador **mestre**, membros sem conta ignorados), «Importar» → resumo + Abrir | autenticado |

**Sair:** vive em `/campanhas` (cartão da conta), em **Ajuda → Sua conta** ([Sair da conta]) e em **`/conta` («Sua conta» → bloco «Sair»)**. Com itens na fila, `/conta` pede confirmação **inline** («Confirmar saída»: «Você tem N itens ainda não enviados. Eles serão perdidos ao sair.», [Cancelar] com foco inicial → [Sair mesmo assim] destrutivo 48; N=1 no singular; `Esc` devolve o foco); sem fila, sai direto → `/entrar?motivo=saiu` («Você saiu. Até a próxima noite de jogo.»). Falha de rede/`5xx` não sai e não limpa cache/fila («Não foi possível sair agora. Nada mudou. Tente de novo.» + [Tentar de novo]); `429` mostra a espera. Sair limpa o que está guardado no aparelho e a fila [V 00 §5.8]. A troca de senha autenticada fica em `/trocar-senha` (AV-10, Ajuda → Sua conta e `/conta`); `/redefinir-senha` é só o deep link do e-mail (com token); `POST /api/auth/set-password` (CM-02) — DM-03 confirmada pelo dono em 31/12/2026.

**Sua conta:** `/conta` é a **casa global** da conta (fora do shell, sem barra de abas; `h1` «Sua conta» — nunca «Minha conta» como título; `document.title` «Sua conta · Mestral RPG») e é onde a **exclusão da própria conta** vive: `/campanhas` → [Sua conta] (antes de [Sair]) ou Ajuda → Sua conta → [Sua conta] → `/conta` → [Excluir minha conta] → `/conta/excluir` → `/conta/excluida`. São **2 toques** do hub ao aviso (3 de dentro de uma mesa). Nenhuma outra tela tem controle de exclusão de conta: `Campanha → Ajustes` mantém só «Excluir campanha». Fonte: `ux/15-auth-account-delete/` (E1), `ux/16-auth-account-delete-ui/` (E2) e **`ux/21-conta-membros/` (M1) + `ux/22-conta-membros-ui/` (M2)**; artefatos em `ux/04` (E19–E24 e CM-01…CM-05), `ux/05` (C33–C41 e C59–C65), `ux/06` (CT-* e CM-*), `ux/07` (`#/conta…`, `#/c/:id/campanha`, `#/entrar?motivo=sessao`) e `ux/08` (AC-253…AC-310 = MC-01…MC-58).

### 3.8 Sua conta, Membros e sessão expirada — onde vivem (M1/M2)

| Peça | Onde vive | O que é / regra |
|---|---|---|
| **Sua conta** (`/conta`, CM-01) | Fora do shell, sem abas; 2 entradas: `/campanhas` → [Sua conta] (antes de [Sair]) e **Ajuda → bloco «Sua conta»** → [Sua conta] (2 toques do `?`; 3 de dentro da mesa) | identidade + e-mail **somente leitura** (texto, não campo) + «Como você entra» + Senha ([Trocar senha] / [Definir senha]) + **«Onde você está conectado» (sessões / aparelhos, C79–C88 — SES1/SES2/SES3)** + Sair + perigo (E1) + rodapé legal. Nunca 6ª aba, nunca no cabeçalho |
| **Definir senha** (`/conta/definir-senha`, CM-02) | Filha de `/conta` (conta só-Google) — **DM-03** (confirmada pelo dono em 31/12/2026) | cria senha mantendo o Google |
| **Membros** (`/c/:id/campanha`, CM-03/CM-04) | **⚙ Configurações da campanha** no cabeçalho — visível a **todos**, `aria-label="Configurações da campanha"`; sub-abas Membros/Convites/Ajustes **só do mestre** | todos veem quem está na mesa; mestre remove/transfere o papel de mestre; jogador só lê e sai por «Sair da campanha»; mestre único vê o aviso e [Abrir Ajustes]; nenhum controle de «Excluir campanha» aqui |
| **Sessão expirada** (`/entrar?motivo=sessao`, CM-05) | Estado de AV-01 (`/entrar`), fora do shell | 401 em qualquer rota autenticada (GET ou escrita) e WS `4401` → `replace` para `/entrar?motivo=sessao&voltar=<rota>[&perdidos=N]`; aviso único `role=status`; `voltar` interno sanitizado (≤ 512, sem rota de auth/`/`); offline/5xx/403/404/429/credencial inválida **não** disparam |
| **Cartão OG** (`/og/mestral-rpg-1200x630.png`, CM-OG) | `<head>` estático da landing (`/`) | 1200×630, opaco, ≤ 300 KB, só símbolo `#i-dado` + wordmark «Mestral RPG»; `og:image`/`twitter:image` absolutos em `https://mestral-rpg.com.br`; `twitter:card=summary_large_image`; **fora do corpo** da landing (LA-10 intacto) |

---

## 4 · GM × Jogador — matriz de tela

| Superfície | Mestre | Jogador |
|---|---|---|
| Cabeçalho | ← Campanhas · nome · **Mestre** · `?` · **⚙** | ← Campanhas · nome · **Jogador** · `?` · **⚙** (Membros somente leitura — AC-281) |
| **Mesa** | feed completo (público + `gm` + seus sussurros); compositor com 「Para: a mesa / Sussurro para [jogador]」; rolar com 「CD」 e 「Privada」; filtrar; «Próximo passo» na mesa nova | feed filtrado (público + seus sussurros com o mestre); compositor com 「Para: a mesa / Sussurro para o mestre」; rolar com 「CD」; sem 「Privada」; cartão de handout de nota `Só mestre` sem trecho e sem «Abrir nota» |
| **Ficha** | Minha ficha + Fichas da mesa; abre/edita/exclui qualquer ficha; cria personagem | suas fichas; abre/edita só a sua; cria personagem; vê as demais só se acessar por link? — não: o jogador só tem a própria ficha na aba [D] |
| **Combate** | todos os controles; vazio com **Iniciar combate** | leitura (ordem, turno, condições, PV/CA dos vinculados, «Sua vez»); vazio sem ação: «Quando o mestre iniciar, a ordem aparece aqui» |
| **Caderno** | todas as notas; Nova/editar/excluir; publicar handout; registrar/editar/excluir sessão | notas públicas e sessões (com resumo e notas públicas vinculadas); somente leitura |
| **Biblioteca** | Catálogo · NPCs da mesa · Minha biblioteca (criar, copiar, duplicar, editar, compartilhar por campos, remover) | Catálogo · NPCs da mesa (leitura); sem Minha biblioteca |
| **⚙ Configurações** | Membros · Convites · Ajustes (exportar, arquivar, excluir) | **Membros** (somente leitura, com «Sair da campanha» no fim — CM-04); Convites e Ajustes **não existem** para o jogador |
| **? Ajuda** | Este dispositivo (Aparência: Escuro padrão / Claro) · Como usar · Rever apontamentos · **Primeiros passos da mesa** · Glossário · Licença | Este dispositivo (Aparência: Escuro padrão / Claro) · Como usar · Rever apontamentos · Glossário · Licença |

Regra de honestidade da UI: **nenhum botão que o servidor recusaria**. Tudo o que é `requireGm`/`403` (mutações de combate, notas, sessões, handout, convites, export, biblioteca) simplesmente **não é renderizado** para o jogador — a matriz acima é a regra.

---

## 5 · Ao vivo × preparação (resumo)

| Superfície | Ao vivo | Preparação | Leitura de apoio |
|---|---|---|---|
| Mesa | ✅ feed, presença, compositor, rolagem | — | — |
| Combate | ✅ ordem/turno/condições/ações | iniciar combate (tela própria) | — |
| Ficha | ✅ rolar, PV, descanso | ✅ editar, template | — |
| Caderno | — | ✅ notas, sessões, handout | ✅ jogador lê |
| Biblioteca | ✅ buscar regra/NPC durante a cena | ✅ montar NPC, compartilhar | ✅ |
| Campanha | — | ✅ | — |

O estado ao vivo «puxa» para a Mesa: `hp` e eventos `combat` no feed têm atalho para a aba correspondente («Ver combate»). O estado de preparação **não** interrompe o feed: o WS continua assinado em qualquer aba; a aba **Mesa** mostra o badge de novidades (§10.4).

---

## 6 · Ajuda de primeiro uso — onde nasce, onde reabre

### 6.1 Três camadas, todas no lugar (sem modal, sem overlay)

| Camada | O que é | Onde nasce | Como some | Como volta |
|---|---|---|---|---|
| **A · Cartão «Próximo passo»** | bloco de 1 passo por vez, com a ação que resolve: 1 «Convide seus jogadores» → **Convidar jogadores** (→ Campanha → Convites com o campo E-mail focado); 2 «Crie a primeira ficha» → **Criar personagem**; 3 «Role o primeiro d20» → foca/realça o **Rolar** da Mesa. Passo concluído = riscado e o próximo aparece; todos concluídos = o cartão some | **Mesa**, primeiro item do feed, só para o **mestre** da mesa nova (enquanto não houver (a) convite enviado, (b) ficha, (c) rolagem) [D] | «Dispensar» (44 px) ou conclusão dos 3 passos | **? → Rever apontamentos → «Primeiros passos da mesa»** |
| **B · Apontamentos da aba** | 1 frase + «Entendi», no topo do conteúdo da aba, **na primeira visita** de cada aba (por usuário/dispositivo) | Mesa · Ficha · Combate · Caderno · Biblioteca — ver textos em 6.2 | «Entendi» (some e não volta nesse dispositivo) | **? → Rever apontamentos desta aba** |
| **C · Vazio que ensina** | Todo estado vazio tem uma frase do que falta + a ação que resolve (§8) e **o que é privado por padrão se diz em voz alta** (ex.: no sussurro, «Só você e Léo veem»; no editor de nota, «Nota Só mestre não aparece para jogadores nem no feed»). Em `/campanhas` o vazio é **L-02** (conta nova, 0 campanhas) ou **L-04** (só-jogadora) | toda tela com lista vazia; folha de destinatário; compartilhar NPC | nunca some (é o estado) | é o próprio estado |

**Fora das abas (H1/H2, 2026-12-30):** a **landing `/` (L-01)** não usa nenhuma das três camadas — é uma tela pública de apresentação, com no máximo a linha do convite em texto («Recebeu um convite? Abra o link que chegou no seu e-mail.» — texto simples, não CTA) e nenhum campo. O onboarding de quem acabou de confirmar o e-mail é o **cartão de L-02** em `/campanhas` (camada C), com dois caminhos: criar a primeira campanha (→ diálogo só-nome → `/c/:id/mesa`) ou colar o link do convite (**L-03**). O cartão «Próximo passo» (camada A) continua nascendo **dentro da Mesa nova**, depois de a campanha existir.

### 6.2 Textos dos apontamentos (1 frase cada, PT-BR de mesa)

| Aba | Apontamento |
|---|---|
| Mesa | «Rolar e conversar ficam aqui embaixo: um toque em Rolar já rola 1d20; para outro dado, toque em `1d20` antes.» |
| Ficha | «Toque em qualquer perícia, salvaguarda ou ataque para rolar no feed da Mesa. Editar aparece só para você e para o mestre.» |
| Combate | «É a ordem e de quem é a vez. O mestre avança o turno; todos veem igual. O PV vem da ficha do combatente vinculado.» |
| Caderno | «`Só mestre` fica em segredo; `Pública` aparece no feed — só o título, nunca o texto. Publicar como handout manda o trecho para a mesa.» |
| Biblioteca | «Catálogo é a regra (em inglês). Minha biblioteca são os seus NPCs. Os jogadores veem só os campos que você marcar — Anotações privadas nunca.» |

### 6.3 Regras da ajuda
- **Nunca modal, nunca bloqueia o feed nem um gesto** (o cartão A é o primeiro item do feed e rola para cima junto; o apontamento B é um bloco no topo do conteúdo e rola).
- **Nunca rouba foco**: `role="note"`; o botão «Entendi» está na ordem de tabulação depois do conteúdo; o bloco não recebe foco automático; sem animação que capture a atenção (e nada de animação com `prefers-reduced-motion`).
- **Persistência:** só local, por usuário e dispositivo (`mestral.ajuda.v1.<userId>`): não há rota de preferência no servidor [V 70 rotas 00 §2]. Trocar de dispositivo mostra os apontamentos de novo — aceitável, é help não estado de jogo.
- **Reabertura pelo `?`** (44×44, sempre no cabeçalho, em todas as abas): a tela **Ajuda** tem «Rever apontamentos desta aba» (religa os apontamentos B somente desta aba) e, para o mestre, «Primeiros passos da mesa» (religa o cartão A se ainda faltar passo). O **Ajuda** também é o dono do **Glossário de mesa** e do link **Licença e créditos**.
- **O agente de ajuda é o próprio fluxo:** os textos mandam tocar no que está na tela («toque em `1d20`»), não em lugares abstratos.
- **Nada de ajuda «de segundo uso»**: depois de dispensada, só volta se a pessoa pedir (`?`).

### 6.4 Este dispositivo → Aparência (tema claro) — decisão do card T

**Decisão (atualizada pela decisão do dono de 31/12/2026 — IB1/IB2):** o tema tem **dois** controles sincronizados: (a) o **botão de tema do topo** — `.ms-topo-btn` 44×44, glifo 24 (`#i-lua` no escuro, `#i-sol` no claro; ícone = tema atual, nome = ação `Mudar para o tema claro/escuro`, `title` literal `Tema escuro — toque para claro`/`Tema claro — toque para escuro`, **sem `aria-pressed`**; região `role="status"` anuncia uma vez por troca) — presente em **todos** os cabeçalhos (campanha, Sua conta/AuthShell, Minhas campanhas/PublicShell, landing), com **1 toque em qualquer tela, sem recarregar** e sem perder rascunho/scroll; e (b) o segmented **Escuro | Claro** em **Ajuda → «Este dispositivo» → Aparência**, como **primeiro bloco** da tela Ajuda (`role="group"` + dois `<button>` com `aria-pressed`; rótulo visível; cada opção ≥ 44×44; sem hover obrigatório; estado por texto + preenchimento, nunca só cor). **Escuro é o padrão**; **Claro** é opção do **dispositivo** (`localStorage`, chave `mestral.tema`), aplicada em `html[data-tema="claro"]` **antes do primeiro paint** (script no `<head>`; sem piscar). O app **não** liga o claro sozinho por `prefers-color-scheme`. ADR-0009 (emenda §5: a alternativa «botão de tema no cabeçalho» foi reavaliada e **adotada**).

| Pergunta | Resposta e por quê |
|---|---|
| **Por que também no cabeçalho? (supera a cláusula «só em Ajuda»)** | Decisão do dono (31/12/2026): o topo passa a ter **até 3 botões só-ícone** (tema → Ajuda → ⚙, 44×44, respiro 8 px; o título trunca em 360 — 140 px — e os alvos nunca encolhem). O cabeçalho dá o **1 toque em qualquer tela** (inclusive na campanha); a Ajuda mantém o bloco «Este dispositivo → Aparência» com o segmented, e os dois ficam **sincronizados** pelo mesmo estado/`localStorage`. O botão único não tem `aria-pressed`: ícone = estado atual, nome = ação. |
| **Por que não é 6ª aba?** | A barra tem 5 itens de 72 px em 360 px (ADR-0001); tema não é superfície de jogo e não se usa toda noite. |
| **Por que não em Campanha → Ajustes?** | É preferência **do dispositivo** e todos os papéis trocam (Ajustes é só do mestre); não é dado da campanha, não vai no export e não tem rota no servidor. |
| **Alcançável pelo polegar no 360?** | Sim: 1 toque no `?` do cabeçalho (44×44, sempre visível) abre Ajuda com **«Este dispositivo» acima da dobra**; o segmented ocupa a largura do cartão, com 44 px de altura por opção e alvos vizinhos ≥ 8 px. Sem hover e sem gesto escondido. |
| **O que muda nas telas?** | O tema troca só a **paleta** (os mesmos tokens semânticos sobrescritos; nenhum componente duplicado — DS §2.11). Nenhuma tela nova: o botão do topo (C66/C70, 44×44) entra em todos os cabeçalhos e o bloco de A1 permanece; wireframes, mockups e protótipo refletem os dois controles sincronizados. |
| **O que acontece ao trocar?** | `aria-pressed` migra para a opção tocada; `html[data-tema]` muda na hora; a escolha é gravada no dispositivo; o que está em andamento (feed, combate, formulário em edição) não é perdido — nada recarrega. |
| **E na primeira visita?** | Padrão = escuro, sempre. Sem escolha salva ⇒ escuro. «Sugestão pelo SO» só seria possível como texto documentado em Ajuda, nunca troca silenciosa (descartado). |
| **Estados:** | Aparência não tem estado de servidor (é local): não há carregando/erro/offline; funciona offline. O coração do bloco é o `aria-pressed` + selo textual «Escuro (padrão)» / «Claro». |

---

### 6.5 Ajuda no auth v2 — login, Google, criar conta e recuperação (passe X)

**Onde:** o auth vive **fora do shell** (`/entrar`, `/criar-conta`, `/esqueci-senha`, `/confirmar-email`, `/redefinir-senha`, `/convite/:token`) — **não há abas, não há `?` Ajuda**. Das três camadas, no auth vale **só a C** (verdade de operação no lugar, 1 frase); **não** há cartão «Próximo passo» nem apontamento de aba antes de existir mesa. O cartão A e o onboarding continuam **depois** da entrada: `/campanhas` vazia (**L-02**, camada C, dois caminhos) e a Mesa nova (camada A). Fonte: `ux\13-auth-ux\02-analysis\05-ajuda-primeiro-uso.md`.

| Tela | A frase que ensina (camada C) |
|---|---|
| AV-01 `/entrar` | «ou entre com e-mail e senha» (o divisor diz que são **dois** caminhos: Google e senha, não duas etapas); [Esqueci minha senha] ao lado de [Entrar] e [Criar conta] no fim |
| AV-02 `/criar-conta` · AV-09 aceite · AV-07 `/redefinir-senha` · AV-10 | «Pelo menos 10 caracteres. Pode ser uma frase.» (a única regra antes de digitar) |
| AV-03 `/criar-conta/enviado` | «Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha.» |
| AV-04 `/esqueci-senha` | «Digite o e-mail da sua conta. Mandamos um link para você criar uma nova senha.» |
| AV-05 `/esqueci-senha/enviado` | «Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha.» (resposta uniforme dita com honestidade) |
| AV-09 aceite | «O convite cria uma conta nova nesta mesa. Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».» e, no `409`, «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» |
| AV-09/AV-01 Google | erro `?erro=google_*` → frase própria e saída (sem beco); nunca um tour de «entre mais rápido com Google» |

**O que NÃO aparece no auth (não-insistência):** tour, modal, overlay, spotlight, slide de boas-vindas, banner promocional de Google, pedido de instalação do PWA (só na Mesa), cookie banner, medidor de força de senha, toast «conta criada» antes de a conta existir, ajuda de «como jogar». O **splash** é a única abertura (1×/sessão, ≤ ~1 s, dispensável, nunca bloqueia).

**O que mudou com o setup aposentado:** não há mais texto de «primeiro acesso» («Sua mesa começa aqui», «Criar conta de mestre»); a 1ª conta de uma instância vazia nasce em `/criar-conta` e cai em **L-02** (0 campanhas) com os dois caminhos — [Criar minha primeira campanha] (aí sim vira mestre **daquela** campanha) e [Tenho um convite] (L-03).

---

## 7 · Rotas de entrada (decisão) — papel é por campanha

> **Modelo (H1/H2, §1.7):** conta = identidade **sem papel**; o papel é **por campanha** — quem cria é mestre *daquela* campanha, quem aceita convite é jogador *daquela*; a mesma conta pode ser mestre numa e jogadora noutra; cadastrar-se **não** faz ninguém mestre. As linhas abaixo descrevem o que a **conta** pode fazer em cada situação (não existe «papel da conta»).

| Situação | Onde cai | Por quê |
|---|---|---|
| **Visitante deslogado (qualquer)** | `/` → **L-01 landing** (sempre, com 0 contas ou não) → **[Criar conta]** → `/criar-conta` (AV-02) · **[Entrar]** → `/entrar` (AV-01) | o domínio canônico é a porta de entrada: ~5 s para entender o que é e qual botão tocar (LA-01, LA-09). A landing **não** tem campo nem CTA de convite — só a linha em texto «Recebeu um convite? Abra o link que chegou no seu e-mail.» |
| **Visitante do convite** (sem conta) | `/convite/:token` → prévia (mesa, papel, **Para mascarado**, validade, quem convidou) → `/convite/:token/aceitar` → **`/c/:id/mesa`** (direto na Mesa, não na lista) | «cadastro antes do valor» é anti-meta: a prévia é pública e não pede nada; depois do aceite a pessoa está **na mesa**; a Mesa é a tela de maior valor |
| **Visitante do convite** com conta existente (sessão ativa) | `/convite/:token` com sessão: **mesmo e-mail** → «Conectado como…» + **[Entrar nesta mesa]** (1 toque, `POST /join`, sem criar conta); **outro e-mail** → «Este convite foi enviado para r•••@exemplo.com.» + **[Entrar nesta mesa]** (primário; IV-05(b) confirmada pelo dono em 31/12/2026) + **[Sair e usar outra conta]** (secundário) (logout e volta à prévia deslogada do mesmo token, sem consumir); **já membro** → «Você já está nesta mesa» + **[Ir para a mesa]** (não consome o convite). Sem sessão, «Já tenho conta — entrar» → `/entrar?voltar=/convite/:token` → volta à prévia com sessão | o e-mail é só entrega, não trava de conta (G1 DI-03): o aceite logado existe no servidor (`/join`); o convite segue **uniforme** para e-mail com ou sem conta (IV-05) |
| **Conta nova** (instância com 0 contas ou não, 0 campanhas) | `/` mostra a **landing** → **[Criar conta]** → `/criar-conta` (AV-02: 3 campos + Google, **sem «mestre» em lugar nenhum**) → `/criar-conta/enviado` (AV-03) → link do e-mail → `/confirmar-email?token=…` → `/campanhas` **vazia (L-02)** → [Criar minha primeira campanha] → diálogo só-nome → **`/c/:id/mesa`** como **mestre daquela** campanha, com o cartão «Próximo passo» | a 1ª conta nasce no **cadastro comum** e **não é mestre** de nada; não existe setup do 1º mestre. `POST /api/campaigns` é o único ato que faz alguém `gm` (de uma campanha); a primeira parada dentro da campanha já ensina convite → ficha → rolagem. Em L-02 o outro caminho é [Tenho um convite] → L-03 → `/convite/<token>` (LA-18…LA-20, LA-32) |
| **Conta só-jogadora (retorno)** | `/` (logado) → 1 ativa: `/c/<id>/mesa`; 0 ou ≥ 2 ativas: `/campanhas` → **L-04** (lista com «Jogador» por cartão + bloco «Nenhuma campanha sua ainda» + [Criar campanha]) | sempre abre na Mesa quando há exatamente 1 campanha ativa (é onde a noite está); a Ficha fica a 1 toque. Se só joga, vê as mesas dela e o caminho para ter a sua (LA-11, LA-27) |
| **Conta mista (retorno)** | `/` (logado) → `/campanhas` (**L-05**): a mesma lista mostra as duas, com «Mestre»/«Jogador» **por cartão** → cartão → **`/c/:id/mesa`** | a mesma conta mestra uma campanha e joga outra; o papel vive no cartão, não na conta (LA-26, LA-28); sem bloco «Nenhuma campanha sua ainda» e sem seções «como mestre / como jogador» |
| **Rota aposentada** (`/setup`, `/primeiro-acesso`) | **0 contas → `/criar-conta`**; **≥ 1 conta → `/entrar`** — `replace`, sem tela, sem formulário, query descartada | o setup do 1º mestre saiu de cena; nenhuma tela mostra «Sua mesa começa aqui», «conta de mestre» ou «Primeiro acesso» (LA-30, LA-31) |
| **Importador** (qualquer autenticado) | `/campanhas` → **Importar campanha** → `/campanhas/importar` → `201` → **`/c/:novoId/mesa`** como Mestre (dedupe → campanha existente) | importação sempre cria campanha nova e o importador é mestre [V 00 §5.7] |
| **Recuperação de senha (link do e-mail)** | `/entrar` → [Esqueci minha senha] → `/esqueci-senha` → `/esqueci-senha/enviado` → link do e-mail → `/redefinir-senha?token=…` → `/entrar?motivo=senha` → `/campanhas` → Mesa | o link é a prova de posse do e-mail; vale 30 min e uma vez só; a resposta é uniforme (não denuncia conta). **Não existe código do mestre**: o código de redefinição (Campanha → Membros) foi aposentado pelo auth v2 e não é aceito em `/redefinir-senha` (FIX0/REV-03); só o link do e-mail vale |
| **Conta só-Google quer criar uma senha** (DM-03) | `/conta` → [Definir senha] → `/conta/definir-senha` → `/conta` (aviso «Senha criada. Agora você também entra com e-mail e senha.») | passa a entrar dos dois jeitos — o Google continua funcionando; DM-03 confirmada pelo dono em 31/12/2026 (MC-09) |
| **Jogador abre ⚙ Configurações** | `/c/:id/campanha` → **Membros** (sem sub-abas; lista somente leitura + «Sair da campanha» no bloco final) | Membros é de todos; `convites`/`ajustes` continuam só do mestre (o jogador que digita a URL volta à Mesa com «Só o mestre da mesa faz isso.») |
| **Cadastro novo (e-mail e senha)** | `/entrar` → [Criar conta] → `/criar-conta` (rota canônica; `/cadastrar` não é rota) → `/criar-conta/enviado` → link do e-mail → `/confirmar-email?token=…` → `/campanhas` (ou `voltar`) | resposta uniforme para e-mail novo e existente; o link confirma o e-mail e abre a sessão; a conta nasce **sem papel** e cai em L-02 (0 campanhas) |
| **Entrada pelo Google** | `/entrar` (ou `/criar-conta`, `/convite/:token/aceitar`) → [Continuar com o Google] → `accounts.google.com` → `/api/auth/google/callback` → `voltar` interno | redirect de topo, sem popup e sem script de terceiros; `voltar` externo/`//` é descartado |
| **Conta que quer trocar a senha** | Ajuda → Sua conta → [Trocar senha] → `/trocar-senha` → `/campanhas` | tela autenticada; conta só-Google não tem campos e é mandada para «Esqueci minha senha» |
| **Qualquer pessoa** | `/licenca` (pública) | licença CC BY 4.0 acessível sem login [V 00 §5.9] |
| **Sessão expirada / revogada (4401)** | qualquer rota autenticada (GET, escrita ou WS `4401`) → `replace` para `/entrar?motivo=sessao&voltar=<rota>[&perdidos=N]`; aviso único `role=status` «Sua sessão expirou.» + «Entre de novo para continuar.» (+ «Depois de entrar, você volta para onde estava.» se `voltar` aceito; + «Você tinha N itens ainda não enviados — eles não foram entregues.» se `perdidos=N≥1`, singular em 1); `motivo`/`perdidos` somem da URL depois de anunciar (`replaceState`), `voltar` fica até o login; **não** é `alert`, não é toast, não recebe foco (foco no `h1`); offline, 5xx, 403, 404, 429 e `401 invalid_credentials` **não** disparam; boot com cookie inválido em `/` cai na landing sem aviso; já logado em `/entrar` → `voltar` sanitizado ou `/campanhas` | não há estado «meio logado»; cache/snapshot/fila do usuário são limpos no 401 de sessão |

---

## 8 · Estados: vazio / carregando / erro / offline (por tela)

Regras gerais de redação: **erro** = o que aconteceu + o que fazer (tentar de novo / recarregar / esperar N s), nunca código; erro de campo = foco no campo, `aria-invalid`, `aria-describedby`; **carregando** = esqueleto no lugar do conteúdo, nunca tela em branco, botão principal desabilitado enquanto depende da leitura, `aria-busy`; **vazio** = frase que ensina + ação; **offline** = selo «guardado no aparelho · HH:mm» na leitura, selo «aguardando conexão» na fila, e a frase «precisa de conexão» no que não é enfileirável. O servidor é a verdade (§0 de 02).

Cache disponível offline [V 00 §5.8]: `GET /api/campaigns` e `GET /api/campaigns/{id}/…` **exceto** `invites`, `export` e as rotas de auth (`/api/auth/*`). **Não** são cacheados: catálogo, biblioteca de NPCs (`/api/statblocks*`), convite, licença, login, export. Erro de servidor (4xx/5xx) **não** cai no cache.

### 8.1 Entrada (fora do shell)

| Tela | Vazio | Carregando | Erro | Offline |
|---|---|---|---|---|
| `/` — **L-01 landing** (deslogado) | n/a — a landing é estática (hero, 4 blocos, CTAs, rodapé); a linha do convite é texto, sem campo | esqueleto de boot neutro com `role="status"` «Abrindo o Mestral…» (`aria-busy="true"`) enquanto `/api/auth/status` + `/api/auth/me` respondem — **sem** formulário e **zero** frame da landing para quem tem sessão (a landing só aparece depois do boot, uma vez) | `/me`/`/status` com `500` ou offline **sem** sessão guardada → a landing continua renderizada + faixa `role="status"` «Não consegui falar com o servidor agora. Tente de novo em instantes.» + **[Tentar de novo]** (≥ 44) que refaz o boot; boot > 10 s → o mesmo estado (nada de spinner infinito); **zero** formulário de setup e **zero** `POST /api/auth/setup` | **sem sessão guardada:** a landing inteira renderiza + faixa «Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.»; os CTAs seguem clicáveis e levam a `/entrar` / `/criar-conta`, que mostram o «precisa de conexão» do Auth v2. **com sessão guardada válida:** o app reabre do cache e vale a regra do logado (§1.7, §7) — a landing **não** aparece |
| `/setup` · `/primeiro-acesso` | — (rota aposentada: **não é tela**) | — | — | — (redirect: 0 contas → `/criar-conta`; ≥ 1 → `/entrar`, `replace`; sem formulário e sem `?motivo=configurada`) |
| `/entrar` (AV-01) | n/a; links [Esqueci minha senha], [Criar conta] e [Voltar ao convite] (só com `?voltar=`) | esqueleto do cartão; «Entrando…» (campos + Google desabilitados) ou «Abrindo o Google…» | erro de campo inline; `401` → alerta «Não foi possível entrar» + «E-mail ou senha não conferem. Confira e tente de novo.»; `403` → aviso «Falta confirmar seu e-mail» + [Reenviar link de ativação]; `429` → «Muitas tentativas. Aguarde N s e tente de novo.»; `?erro=google_*` → 5 textos; `?motivo=` → faixa `role=status` (`sessao` = C64: título «Sua sessão expirou.» + «Entre de novo para continuar.» + linhas de `voltar`/`perdidos`, uma vez só — some da URL no F5) | «Entrar precisa de conexão. Tente de novo quando o sinal voltar.» + [Tentar de novo]; Google: «Continuar com o Google precisa de conexão.» sem navegar |
| `/criar-conta` (AV-02) | n/a — formulário limpo; requisito em círculo vazio | esqueleto; «Criando conta…» | erro de campo (nome 2–80, e-mail, senha ≥ 10) com foco no 1º inválido; `429`; rede → «Não consegui criar sua conta agora. Tente de novo em instantes.» | «Criar conta precisa de conexão. Tente de novo quando o sinal voltar.» |
| `/criar-conta/enviado` (AV-03) | n/a — confirmação com o e-mail ecoado (some após F5) | «Reenviando…» | `429` no reenvio → «Espere N s para pedir outro link.»; sucesso → «Link enviado de novo. Confira sua caixa de entrada.» | «Reenviar link precisa de conexão.» |
| `/esqueci-senha` (AV-04) | n/a — 1 campo | esqueleto; «Enviando…» | erro de campo (vazio/formato); `429`; rede → «Não consegui enviar o link agora. Tente de novo em instantes.» | «Enviar o link precisa de conexão.» |
| `/esqueci-senha/enviado` (AV-05) | n/a — copy condicional («Se existir uma conta com…») | «Reenviando…» | `429`; sucesso → «Se a conta existir, o link foi enviado de novo.» | «Reenviar link precisa de conexão.» |
| `/confirmar-email` (AV-06) | sem token → «Link incompleto» + [Ir para Entrar] | esqueleto + `aria-busy` + «Confirmando seu e-mail…» | `token` inválido/expirado/usado → «Não deu para confirmar este e-mail» + [Ir para Entrar] · [Criar conta de novo]; rede/5xx → [Tentar de novo] | «Confirmar e-mail precisa de conexão. Abra o link de novo quando a internet voltar.» |
| `/redefinir-senha` (AV-07) | sem token → «Link incompleto» + [Pedir novo link] · [Voltar a entrar]; expirado/usado → «Este link não vale mais» (sem campos) | «Conferindo o link…» (esqueleto + `aria-busy`); «Salvando…» | senha < 10 inline; `429`; rede → «Não consegui salvar a nova senha agora. Tente de novo em instantes.» | «Redefinir senha precisa de conexão.» + [Tentar de novo] no carregamento do link |
| `/trocar-senha` (AV-10) | conta só-Google → mensagem + [Ir para Esqueci minha senha] (sem campos) | «Salvando…» | «Senha atual incorreta.» inline + foco; nova < 10; `429` | «Trocar senha precisa de conexão.» |
| `/convite/:token` (prévia) | sem token → «Link de convite incompleto. Abra o e-mail de novo. Se o botão não funcionar, copie o endereço inteiro do e-mail e cole no navegador. Peça a quem te convidou um novo convite pelo e-mail.» (sem chamar `/api/invites/…`) | esqueleto do cartão («Conferindo o convite…», `aria-busy`) | **404 único** (expirado, revogado, usado, inválido): «Este convite não vale mais» · «Convite inválido» · «Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.» · «Peça a quem te convidou um novo convite pelo e-mail.» + saídas por sessão ([Já tenho conta — entrar] + [Ir para o início] deslogado; [Ir para Minhas campanhas] logado); `5xx` → «Não consegui conferir o convite agora…» + [Tentar de novo]; **sem nome de mesa/papel/data no 404** (IV-25/27) | «O convite precisa de conexão para ser conferido.» + [Tentar de novo] (não cacheado) |
| `/convite/:token/aceitar` (AV-09) | n/a | «Criando sua conta…» (campos e botão travados) | validação local (Seu nome, E-mail, Senha ≥ 10; [Mostrar]; erros inline, foco no 1º inválido); `409 email_taken` → «Este e-mail já tem conta no Mestral» + «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» + [Entrar] (→ `/entrar?voltar=/convite/:token`; o convite **não** é consumido); `404 invite_invalid` (venceu no meio) → mesma mensagem da prévia; `429` → «Muitas tentativas…»; `5xx` → «Não consegui aceitar agora. Nada foi criado…» | «O aceite precisa de conexão. Nada foi criado.» + [Tentar de novo] |
| `/licenca` | n/a | esqueleto do texto | «Não consegui carregar a licença agora» + «Tentar de novo» | «Licença e créditos precisa de conexão» (rota fora do cache) |
| `/privacidade` · `/termos` · `/documentos` | n/a — páginas de texto (o índice `/documentos` tem 3 cartões: Privacidade, Termos, Licença e créditos) | esqueleto do texto | «Não consegui carregar agora» + [Tentar de novo] | «Documentos precisa de conexão» + [Tentar de novo] (índice fora do cache; as 3 páginas apontam de volta para o índice) |
| `/campanhas` | **L-02** (conta nova, 0 campanhas): cartão «Nenhuma campanha ainda» + «Você ainda não está em nenhuma mesa. Peça um convite ao seu mestre ou crie a sua.» + os **dois caminhos** — [Criar minha primeira campanha] (primário, ≥ 48 → diálogo só-nome) e [Tenho um convite] (secundário, ≥ 48, `aria-expanded`/`aria-controls="convite-colar"` → **L-03**) — + [Importar campanha] terciário. **L-04** (só-jogadora): lista com papel por cartão + bloco «Nenhuma campanha sua ainda» + [Criar campanha]. (Saiu «Sua mesa ainda não tem campanhas»; zero «conta de mestre/jogador») | esqueleto de **3 cartões** com «Carregando suas campanhas» (`aria-busy`), **sem** o cartão de onboarding | «Não consegui carregar suas campanhas.» + «Você continua na sua conta. Tente de novo em instantes.» + [Tentar de novo] — **sem** onboarding; `401` → `/entrar` | última lista do usuário **guardada no aparelho** com selo; «Criar campanha» e «Importar» dizem «precisa de conexão»; «Abrir mesa» ainda entra (o que já foi carregado segue legível); **sem cache** → «Sem conexão e sem lista guardada neste aparelho.» + [Tentar de novo], **sem** onboarding |
| `/campanhas/importar` | n/a; texto fixo do que acontece (campanha nova, importador mestre, membros sem conta ignorados, convites refeitos) | «Importando…» (botão desabilitado, progresso indeterminado) | `400` → «Arquivo inválido ou de outro formato (esperado mestral-campaign v1/v2)»; `413` → «Arquivo maior que 8 MiB»; `429` → espere; `200 deduped` → «Você já importou este arquivo — abrindo a campanha existente» (fim alternativo) | «Importar precisa de conexão» |
| `/conta` (CM-01) | n/a — a conta sempre tem identidade; conta só-Google → «Você entra com o Google.» + [Definir senha] (sem campo de e-mail; e-mail é texto `data-readonly`). **Bloco «Onde você está conectado» (SS-01):** C (só este aparelho) → «Você só está conectado neste aparelho.» no lugar do botão em massa, TX-03 e TX-03c continuam | esqueleto do cartão (`role=status`, `aria-busy`, texto visível «Carregando sua conta»). **Bloco de sessões (A):** esqueleto de 2 linhas + «Carregando onde você está conectado…» (`role=status`, `aria-busy`, `aria-label`), **sem botão** e sem spinner — o resto de `/conta` já está renderizado; salto A→B = 1 px | «Não consegui abrir sua conta» + «Tente de novo em instantes.» + [Tentar de novo] (`role=alert`); `429` → «Muitas tentativas. Aguarde N s e tente de novo.» (botão reabilita ao zerar); `401` → `/entrar?motivo=sessao&voltar=%2Fconta` (`voltar=%2Fconta` também para o aparelho revogado — SS-03). **Bloco de sessões (D/F):** carga 5xx → «Não consegui ver seus aparelhos» + «Nada mudou. Tente de novo em instantes.» + [Tentar de novo]; revogar 5xx/409/429 → «Não consegui desconectar o aparelho» / «Não consegui desconectar os aparelhos» (nada muda; grupo SS-02 continua aberto) · «Esse é o aparelho onde você está» / «Para sair aqui, use Sair.» · «Muitas tentativas. Aguarde N s e tente de novo.» (anúncio 1× + contagem não-live; botão `aria-disabled` sem contagem) | «Abrir sua conta precisa de conexão.» + [Tentar de novo]. **Bloco de sessões (D offline):** «Sem conexão» / «Ver os aparelhos conectados precisa de conexão. Nada mudou.» + [Tentar de novo]; ao revogar: «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.» |
| `/conta/definir-senha` (CM-02) | conta que já tem senha → «Esta conta já tem senha. Para trocar, use «Trocar senha».» + [Ir para Trocar senha] (sem campos; também no `409`) | esqueleto; «Salvando…» (campo + botão `aria-busy`, `disabled`) | inline «Digite uma senha.» / «A senha precisa de pelo menos 10 caracteres.» + foco (`aria-invalid`, `aria-describedby`); `429` → «Muitas tentativas. Aguarde N s e tente de novo.» (campo preservado); `5xx`/rede → «Não consegui salvar a senha agora. Nada mudou. Tente de novo.» (campo preservado); `401` → `/entrar?motivo=sessao&voltar=%2Fconta%2Fdefinir-senha` | «Definir senha precisa de conexão.» |
| `/conta/excluir` (SC-02) | «Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.» (sem cartões) | «Conferindo o que será apagado…» (`aria-busy`); envio → «Excluindo…» (campos travados, `aria-busy`, uma requisição) | «Não consegui conferir o que será apagado» + «Nada foi apagado…»; envio: senha/e-mail inline, `409` «A mesa mudou» + [Conferir de novo], `429` «Aguarde N s…», `5xx` «Não foi possível excluir» + «Nada foi apagado…»; `401` de sessão → `/entrar?motivo=sessao` | carga: «Conferir o que será apagado precisa de conexão. Nada foi apagado.»; envio: «Excluir sua conta precisa de conexão. Nada foi apagado.» (sem fila/outbox) |
| `/conta/excluida` (SC-03) | n/a — sem e-mail ecoado após F5 (o eco e a linha da única conta vivem só em memória) | n/a — página estática | n/a — a tela final não depende de rede; o [Entrar] leva a `/entrar` | n/a — abre sem sessão e sem rede |

### 8.2 Mesa

| Estado | O que aparece |
|---|---|
| **Vazio** | «A mesa ainda está em silêncio — diga oi ou role um d20.» (os controles do compositor já estão lá; nenhuma ação separada). Se o mestre é o dono de mesa nova, o cartão «Próximo passo» (§6) ocupa o lugar dessa frase enquanto está visível |
| **Carregando** | esqueleto de 3 cartões no feed; compositor já ativo (não depende do histórico); sub-cabeçalho «conectando…» |
| **Erro** | histórico: «Não consegui abrir a mesa agora» + «Tentar de novo»; WS cai → banner (§8.9) — o feed guardado no aparelho permanece; envio rejeitado → cartão com `role=alert` e a razão (`400` «Não entendi “1d21”. Use d4, d6, d8, d10, d12, d20 ou d100 (ex.: 2d6+3)»; `400`/`403` sussurro inválido; `429` «Muitas rolagens seguidas. Espere N s»); `4401` → «Sua sessão expirou. Entre de novo» |
| **Offline** | banner «Sem conexão…» persistente; feed guardado no aparelho com selo «guardado no aparelho · HH:mm»; presença «ao vivo pausado»; **mensagem, sussurro e rolagem enfileiram** → cartão «guardada · aguardando conexão» (teto 50 → «Fila cheia: sincronize antes de enviar»); **nunca** total de dado antes do servidor; selo «N guardadas» no compositor; handout e nota **não** enfileiram («precisa de conexão») |

### 8.3 Ficha (aba, folha, template, editor)

| Tela | Vazio | Carregando | Erro | Offline |
|---|---|---|---|---|
| Ficha — lista (Minhas fichas / Fichas da mesa) | jogador: «Você ainda não tem personagem nesta mesa» + **Criar personagem** + «Preencher ficha em branco» · mestre: «A mesa ainda não tem fichas» + **Criar personagem** | esqueleto de linhas | «Não consegui carregar as fichas» + «Tentar de novo» | lista guardada no aparelho com selo |
| Ficha — folha `/ficha/:fid` | ficha nova já tem o básico (do template); sem ataques → «Adicione ataques em Editar» | esqueleto dos blocos; «Salvando…» | `404` → «Esta ficha não está mais aqui» + «Voltar às fichas»; `400` + `issues` → campo focado e marcado (o resto do formulário fica); `409` → «Outra pessoa salvou esta ficha (versão mais nova)» + **Recarregar ficha** (nunca sobrescreve); `413` → «a ficha passou do tamanho permitido»; `429` | leitura guardada no aparelho com selo; **Salvar/Editar/Descanso** dizem «precisa de conexão»; **rolagem da ficha enfileira** com selo; PV mudado offline fica não salvo (selo «alterações não salvas») |
| Ficha em PV 0 — morte (ADR-0007) | PV 0 mostrado como estado (**Caída**), contador 3×3 (0/3) e a ação explícita **Rolar teste de morte (1d20)**; sem turno não há cobrança | esqueleto; «Rolando teste…» | «Não consegui registrar o teste» + Tentar de novo; `409` → «Recarregar ficha»; botão de teste diz «precisa de conexão» | leitura guardada no aparelho com estado/contador; o teste não enfileira |
| Template `/ficha/novo` | n/a | esqueleto das listas (classes, espécies, antecedentes vêm do catálogo — exigem sessão/rede); «Salvando…» | «Escolha uma classe» / «Escolha exatamente N perícias»; `503 catalog_unavailable` → «Não consegui carregar as classes agora» + «Tentar de novo»; `400` (raro) → campo; `429` | «Criar personagem precisa de conexão» (catálogo não é cacheado) |
| Editor `/ficha/:fid/editar` (+ Avançado, Retrato) | n/a | «Salvando…» | `400 issues`; `409` → «Recarregar ficha»; `413`; `429`; **retrato**: tipo fora de PNG/JPEG/WebP ou > 2 MiB → erro no campo e a imagem anterior fica (A11/R-03) | «Editar ficha precisa de conexão» (não enfileira); rascunho fica em memória enquanto a aba está aberta, avisado «não salvo»; trocar/remover retrato offline diz «precisa de conexão» |

### 8.4 Combate (aba e iniciar)

| Tela | Vazio | Carregando | Erro | Offline |
|---|---|---|---|---|
| Combate `/combate` | mestre: «Nenhum combate ativo» + **Iniciar combate** (+ «avulso» em 2º nível) · jogador: «Nenhum combate ativo. Quando o mestre iniciar, a ordem aparece aqui» · sem combatentes no ativo: «Adicione um combatente para começar a rodada» (mestre) | esqueleto do painel / das linhas | «Não consegui abrir o combate» + «Tentar de novo»; `combat_not_found` durante o uso → «O combate acabou. Atualizar o painel»; `409 no_combatants`; `404 condition_not_found` → «já foi removida; atualizando»; `409 conflict` → «O combate mudou; recarregar»; WS cai → painel marcado «sem atualizações ao vivo» | última leitura guardada no aparelho com selo; **botões do mestre** desabilitados com «precisa de conexão»; jogador continua lendo ordem/turno do que está guardado |
| Iniciar `/combate/iniciar` | campanha sem fichas: «A mesa ainda não tem fichas — crie uma primeiro» (leva à Ficha) e botão desabilitado | «Rolando iniciativas e começando…» | «Dê um nome ao combate»; `409 combat_active` → «Já existe um combate ativo: [título]. Abrir o combate?»; `409 no_characters` → o vazio; `404 character_not_found` → «Uma ficha saiu da mesa — recarregue as fichas e escolha de novo» (transação desfeita); `429` | «Iniciar combate precisa de conexão» |
| PV 0 / testes de morte (ADR-0007) | combatente em 0 PV: linha com selo **Caída**, PV 0/N, contador 3×3; no turno dele o banner vira **«Turno de &lt;nome&gt; — Teste de morte»** e a ação primária é **Rolar teste de morte (1d20)** (jogador dono ou mestre); 3 sucessos → **Estável**; 3 falhas → **Morta** | «Rolando teste…» no botão; botões desabilitados enquanto envia | «Não consegui registrar o teste» + Tentar de novo; `409` → «O combate mudou; recarregar» / «Recarregar ficha» | leitura guardada no aparelho mostra estado/contador; o botão do teste diz «precisa de conexão» (não enfileira) |
| Ações do mestre (avançar, condição, combatente, encerrar) | — | botão no estado «…» (desabilitado durante o envio; `requestId` estável) | `409 no_combatants`; `409 no_linked_combatants` → «Nenhum combatente vinculado a ficha»; `400` (initiative fora de −99..999 / condição inválida); `429` | «precisa de conexão» (não enfileira) |

### 8.5 Caderno

| Tela | Vazio | Carregando | Erro | Offline |
|---|---|---|---|---|
| Notas (lista) | mestre: «Nenhuma nota ainda» + **Nova nota** · jogador: «O mestre ainda não publicou notas» | esqueleto de linhas | «Não consegui carregar as notas» + «Tentar de novo» | lista guardada no aparelho com selo |
| Nota (editor `/caderno/notas/nova`, `/:nid`) | editor abre com Título vazio, Texto vazio, **Quem vê = Só mestre** e a frase «Nota Só mestre não aparece para jogadores nem no feed» | «Salvando…» | «Dê um título à nota»; `400` (etiqueta > 30, sessão de outra campanha, `position` fora de 0–9999); `409` → «A nota mudou em outra aba; recarregar» (não sobrescreve); `429` | leitura do cache; editar «precisa de conexão»; rascunho em memória «não salvo» |
| Sessões (lista/detalhe) | mestre: «Nenhuma sessão registrada» + **Registrar sessão** · jogador: «O mestre ainda não registrou sessões» | esqueleto | «Use AAAA-MM-DD» (data inválida, local + 400); título vazio; `409` | cache com selo; escrever «precisa de conexão»; excluir avisa «As notas desta sessão continuam na campanha, sem sessão» |
| Publicar handout (na nota) | aviso prévio: nota `Só mestre` → «Os jogadores veem só o título…» | «Publicando…» | `404` «Esta nota não existe mais»; `429` | «Publicar handout precisa de conexão» (não enfileira) |

### 8.6 Biblioteca

| Tela | Vazio | Carregando | Erro | Offline |
|---|---|---|---|---|
| Catálogo `/biblioteca` | sem busca: os **14 tipos com contagem** como atalho de filtro; busca sem resultado: «Nada encontrado para “x”. Tente o nome em inglês ou limpe o filtro» + **Limpar filtro** | esqueleto de linhas; durante nova busca, resultados anteriores esmaecidos (não piscam) | `503 catalog_unavailable` → «Catálogo indisponível agora» + «Tentar de novo»; `400` (q > 100) → «Busca longa demais» | «O catálogo precisa de conexão» (não cacheado) |
| Registro `/biblioteca/catalogo/:tipo/:indice` | n/a | esqueleto do registro | `404` → «Este registro saiu do catálogo» | «precisa de conexão» |
| NPCs da mesa | jogador: «O mestre ainda não compartilhou NPCs nesta mesa» · mestre: «Nenhum NPC compartilhado nesta mesa ainda — abra Minha biblioteca e compartilhe» | esqueleto | «Não consegui carregar os NPCs da mesa» + «Tentar de novo» | última projeção guardada no aparelho com selo + nota «sem atualização ao vivo; abra de novo quando houver rede» |
| Minha biblioteca (só mestre) | «Sua biblioteca está vazia — copie um monstro do Catálogo ou crie um NPC» + **Ir ao Catálogo** / **Novo NPC** | esqueleto | `403` não deveria ocorrer (a sub-aba não aparece para quem não é mestre); `404` de outro mestre → «Este NPC não está na sua biblioteca»; `413` | «Minha biblioteca precisa de conexão» (rota fora da campanha, não cacheada) |
| Compartilhar NPC | 0 campos marcados → botão desabilitado «Escolha ao menos um campo» (o servidor exige 1–18) | «Compartilhando…» | `403` → «Você é mestre desta campanha, mas este NPC é de outra pessoa» (ou não é mestre aqui); `404` | «precisa de conexão» |
| Editor de NPC / Duplicar / Copiar do catálogo | n/a | «Salvando…» | `400` (schema); `404`/`503` (cópia do catálogo); `413` | «precisa de conexão» |

### 8.7 Campanha (Membros para todos; Convites/Ajustes do mestre) e Ajuda

| Tela | Vazio | Carregando | Erro | Offline |
|---|---|---|---|---|
| Campanha — Membros (CM-03 mestre / CM-04 jogador) | mestre com 0 jogadores: cartão `i-grupo` «Convide seus jogadores para a mesa» + «O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.» + **[Ir para Convites]** 48; mestre único: bloco «Sair da mesa» com o aviso literal + **[Abrir Ajustes]**; jogador: lista somente leitura + «Sair da campanha» | esqueleto de 5 linhas `role=status aria-busy` + «Carregando os membros» | carga: «Não consegui carregar os membros.» + «Tente de novo em instantes.» + [Tentar de novo]; remover: `404` «Essa pessoa já não está na mesa. A lista foi atualizada.» (relê), `403` «Só o mestre da mesa faz isso.», `429` espere N s, `5xx` «Não consegui remover {nome} agora. Nada mudou. Tente de novo.», offline «Remover precisa de conexão. Nada mudou.»; transferir: `404` idem, `403` «Você não é mais o mestre desta mesa.» (relê → CM-04/`/campanhas`), `429`, offline «Transferir precisa de conexão. Nada mudou.», `5xx` «Não consegui transferir agora. Nada mudou. Tente de novo.»; sair: `409` «Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.» (relê → CM-03), `404` → `/campanhas` «Você já não está nesta mesa.», `429`, offline «Sair precisa de conexão. Nada mudou.», `5xx` «Não consegui sair agora. Nada mudou. Tente de novo.» — todos `role=alert` dentro da confirmação | «Sem conexão: esta é a última lista guardada no aparelho. Remover, transferir e sair precisam de conexão.» (`role=status`) + última lista com **todas** as ações `disabled`; cabeçalho e bloco de saída legíveis |
| Campanha — Convites (convite por e-mail — IV-01/02) | «Nenhum convite ainda» + «Convide um jogador pelo e-mail no formulário acima. O convite vale 7 dias e ele entra como Jogador.» (o formulário continua no topo) | esqueleto de linhas + «Carregando os convites» (`aria-busy`); «Enviando…» no botão (`aria-busy`); «Atualizando…» | `429` no envio → «Muitos convites seguidos. Aguarde N s e tente de novo.» (botão reabilita ao zerar); `429` no reenvio → «Muitos reenvios seguidos. Aguarde N s e tente de novo.»; `5xx` → «Não foi possível enviar o convite agora. Nenhum convite foi criado…»; provedor fora → `201 {emailSent:false}` + alerta «Convite criado, mas o e-mail não saiu» + «O convite está na lista. Toque em «Reenviar» para tentar de novo.» (linha Pendente com aviso + [Reenviar] sem cooldown); duplicado → aviso «Este e-mail já tem convite pendente — ele está na lista abaixo.» + foco em [Reenviar]; erro ao recarregar a lista → aviso discreto + [Tentar de novo] **sem apagar** a lista atual | lista: «Sem conexão: esta é a última lista guardada no aparelho… Ler funciona; convidar, reenviar e revogar precisam de conexão.» + selo `--cache` + ações `disabled`; envio → «Enviar convite precisa de conexão. Nada foi enviado.»; reenvio → «Reenviar precisa de conexão.»; revogação → «Revogar precisa de conexão. O convite continua valendo.» — **sem fila/outbox** |
| Campanha — Ajustes | n/a | «Salvando…» / «Exportando…» / «Excluindo…» | `400` nome vazio; `413 export_too_large` → «A campanha passou do tamanho do arquivo…»; `429` | «Ajustes precisam de conexão»; export não é cacheado |
| Ajuda `/ajuda` | n/a | n/a (conteúdo local) | n/a | funciona offline; só «Licença e créditos» diz «precisa de conexão». «Este dispositivo → Aparência» (tema) é local: troca e persiste sem rede |

### 8.8 Estados transversais (banners) — não bloqueiam, não roubam foco

| Situação | Onde / o que aparece |
|---|---|
| **Sem conexão** | banner no topo do conteúdo, sob o cabeçalho, `role="status"`: «Sem conexão. Você continua vendo o que já carregou; mensagens, sussurros e rolagens ficam na fila.» |
| **Conexão restabelecida** | mesma faixa: «Conexão restabelecida.» por ~4 s [V docs/pwa.md]; em seguida o replay (`subscribe` + `after=lastSeq`) e o escoamento da fila (com «Sincronizando N…» em `role=status`) |
| **Nova versão** | mesma faixa: «Nova versão disponível — atualize quando puder.» + **Atualizar** / **Agora não** (≥ 44 px); com fila: «há N itens na fila — sincronize antes de atualizar»; se falhar, o botão restaura e diz «não foi possível atualizar agora» [V docs/pwa.md] |
| **Instalar o app** | cartão dispensável no topo da **Mesa** (não modal): Android «Instalar» + «Agora não»; iOS só a instrução «Compartilhar → Adicionar à Tela de Início»; dispensa definitiva; nada se já instalado [V docs/pwa.md] |
| **Fila** | selo «N guardadas» no compositor da Mesa; no cartão pendente «guardada · aguardando conexão» |
| **Sessão expirada (4401)** | `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo.»; se havia fila, avisa «N itens guardados serão perdidos ao sair» |
| **Reconexão com espera** | 1008/1013/4403 → tentativas com espera crescente [V códigos; backoff é D]; o sub-cabeçalho da Mesa mostra «reconectando…» |

### 8.9 Regras gerais de erro (como se escreve)
1. Dizer **o que aconteceu** e **o que fazer** em uma frase: «Não consegui carregar as notas. **Tentar de novo**».
2. Nunca mostrar código (`404`, `invalid_notation`, `combat_active`) nem nome de rota; `403`/`404` de recurso alheio viram «não encontrado» honesto.
3. Erro de campo: mensagem colada ao campo (`aria-describedby`), foco vai para o primeiro campo com problema, o resto do formulário fica.
4. `409` é sempre **recarregar** (nunca sobrescrita silenciosa) e diz quem mudou quando se sabe («Outra pessoa salvou esta ficha»).
5. `429` diz a espera (`Retry-After`) e desabilita a ação até dar o tempo.
6. `409 combat_active`/`deduped` são **fins alternativos** — levam ao objeto existente, não são beco (`setup_closed` saiu de cena com o setup aposentado).
7. Todo erro de ação tem **saída**: «Tentar de novo», «Recarregar ficha», «Voltar às fichas», «Voltar ao convite», «Ir para Convites».

---

## 9 · Comportamento em 360×800 e 1280×720

### 9.1 360×800 — primeiro cidadão (desenhado antes)

**Mesa (mestre):**
```
┌────────────────────────────────────────┐
│ ←  Crônicas do Vale           ☾  ?  ⚙ │ 56 + safe-area-top  (tema→?→⚙, 3×44)
│    Mestre                              │
├────────────────────────────────────────┤
│ ● 3 na mesa · ao vivo        [Filtrar] │ 36  sub-cabeçalho (aria-live)
├────────────────────────────────────────┤
│  ┌ Próximo passo: 1 de 3 ───────────┐  │ ← só na mesa nova (mestre)
│  │ Convide seus jogadores.          │  │
│  │ [ Convidar jogadores ]           │  │
│  └──────────────────────────────────┘  │
│  ┌ Léo · 20:41 ────────────────────┐   │
│  │ vou abrir a porta               │   │
│  └──────────────────────────────────┘   │
│  ┌ 🎲 Rafa · 20:42 ─────────────────┐  │
│  │ 1d20+5 · [14] + 5 = 19           │  │
│  │ [ Passou · CD 15 ]  (Privada)    │  │
│  └──────────────────────────────────┘  │
│                                        │
│                                        │  feed rola; o compositor fica
├────────────────────────────────────────┤  fixo acima das abas
│ [Para: a mesa ▾] [ Escreva…  ] [ ➤ ]   │ 48  linha de cima: mensagem/sussurro
│ [1d20 ▾] [      Rolar      ] [CD —] [Privada] │ 48  linha de baixo: rolagem (1 gesto · polegar)
├────────────────────────────────────────┤
│  Mesa   Ficha  Combate  Caderno  Bibl. │ 56 + safe-area-bottom
│  ▔▔▔▔                                  │      (polegar)
└────────────────────────────────────────┘
```
- **Rolar em 1 gesto:** o toque em **Rolar** dispara com a expressão atual (`1d20` por padrão) e o CD do chip «CD —» (vazio = sem CD) e o 「Privada」 (só mestre). Sem confirmação. O cartão «Rolando…» entra no feed; ao responder, vira o resultado do servidor.
- **CD:** tocar em «CD —» abre um campo pequeno (inteiro 0–100; «Sem CD» limpa); valor inválido bloqueia o gesto e explica ali.
- **Expressão:** tocar em 「1d20 ▾」 abre uma folha com atalhos (`1d20`, `d8`, `2d6`, `2d20kh1` = vantagem) + campo livre + a ajuda da gramática (d4/d6/d8/d10/d12/d20/d100, `kh/kl`, ±N).
- **Destinatário:** 「Para: a mesa ▾」 abre a folha «Para a mesa / Sussurro para Léo / Sussurro para Nina» (jogador: «Para a mesa / Sussurro para o mestre»). Ao escolher sussurro, o campo diz «Sussurro para Léo — só você e Léo veem»; o cartão no feed leva selo **Sussurro** + direção.

**Combate ativo (mestre):**
```
┌────────────────────────────────────────┐
│ ←  Crônicas do Vale           ☾  ?  ⚙ │
├────────────────────────────────────────┤
│ Emboscada na estrada              [⋯]  │  título + Ações do combate (2º nível)
│ Rodada 2 · Turno 3/5 · Próximo: Nina   │  estado (sticky, aria-live)
├────────────────────────────────────────┤
│ 1  Léo       16  ● Sua vez   PV 9/12   │
│     [ Envenenado · 2 rodadas  × ]      │  condição do tracker (44 px)
│ 2  Goblin A  14  CA 15  (sem ficha)    │
│ 3  Nina      12   Turno atual  PV 14/14│
│     Da ficha: [ Amedrontada ]          │  origem separada
│ 4  Goblin B   9                        │
│ 5  Rafa (você) 7                       │
│                                        │
├────────────────────────────────────────┤
│ [          Próximo turno          ]    │ 48  ação principal (polegar; mestre)
│  Mesa   Ficha  Combate  Caderno  Bibl. │ 56  aba ativa «Combate»
└────────────────────────────────────────┘
```
- 「⋯ Ações do combate» (44×44) → folha: **Adicionar combatente** · **Rolar iniciativas dos vinculados** · **Encerrar combate** (com a confirmação do que não fica).
- Jogador: sem 「⋯」 e sem a barra «Próximo turno»; «Sua vez» aparece na linha do combatente dele.

**Medidas de 360×800:**

| Elemento | Medida | Regra |
|---|---|---|
| Cabeçalho | 56 + `env(safe-area-inset-top)` | fixo; título 17 px/600 (trunca com … — 140 px úteis), papel 12 px; **4 alvos 44×44** (← Campanhas; tema; `?` Ajuda; `⚙` Configurações — visível a todos; Convites/Ajustes só do mestre) com respiro ≥ 8 px e ordem **tema → Ajuda → ⚙**; encaixe medido: 8+44+6+140+6+148+8 = 360 |
| Sub-cabeçalho de estado | 36–44 | sticky sob o cabeçalho; 13 px; `aria-live="polite"` para o que muda sozinho (presença, rodada/turno, «guardado no aparelho») |
| Conteúdo | flex (≈ 380–420 px livres na Mesa) | padding 16; uma coluna; `scroll-padding-bottom` = altura do compositor; sem rolagem horizontal |
| Cartões do feed | ≥ 56 de altura | 1 coluna; texto 15–16 px; selos textuais (Sussurro, Privada, Só mestre, guardado no aparelho, aguardando conexão) |
| Compositor | 2 × 48 + 8 de respiro | fixo acima da barra de abas; **sobe junto com o teclado** (`visualViewport`); a barra de abas **some** enquanto digita; o campo nunca fica coberto; o último cartão fica visível |
| Barra de ação primária | 48 | fixa acima da barra de abas (Combate: «Próximo turno») |
| Barra de abas | 56 + `env(safe-area-inset-bottom)` | 5 × 72 px; ícone 24 + rótulo 12; ativa = barra superior + peso (não só cor) + `aria-current="page"`; badges textuais («R2», «Sua vez», «N novas») |
| Alvos | ≥ 44×44; linhas de lista ≥ 56 | espaçamento ≥ 8; campos com texto 16 px (evita zoom no iOS); foco visível 2 px com offset |
| Hover | **nada depende dele** | chips abrem por toque; `:hover` é só realce em dispositivo com mouse |

**Landing `/` (L-01) e `/campanhas` vazia (L-02) em 360×800 (H1/H2, 2026-12-30):**

| Elemento | Medida | Regra |
|---|---|---|
| **L-01** hero (deslogado) | símbolo `#i-dado` 40 · kicker 12–13 · `h1` «Mestral RPG» ~34/1,1 · frase 16/1,45 · [Criar conta] 48 · [Entrar] 48 | na dobra: sem faixa de estado, `h1` 108 px, [Criar conta] 244 px, [Entrar] 304 px, herói termina em 427 px; **com faixa** (offline/erro de boot), topo de [Criar conta] < 520 px e ainda na dobra; [Criar conta] **antes** de [Entrar] no DOM; **um** só primário na dobra; texto ≥ 16 px; `scrollWidth <= innerWidth` (medido no H2: 0 overflow em 360 e 1280, 2 temas) |
| **L-01** topo e rodapé | marca 44 (98×44) · botão de tema 44×44 · links legais ≥ 44 · skip-link «Pular para o conteúdo» (47) no 1º Tab | ordem de Tab: pular → marca → tema → Criar conta → Entrar → Criar conta → Entrar → Licença e créditos → Privacidade → Termos → `body`; 0 armadilha de foco; `activeElement` inicial = `body` (sem autofocus) |
| **L-01** contraste | 0 falhas AA nos 2 temas; mínimos medidos: texto **7,33:1** (escuro) / **5,11:1** (claro); UI **4,13:1** / **4,38:1** | só tokens; `meta[name=theme-color]` = `#12100d` (escuro) / `#ece3d0` (claro) trocado antes do paint |
| **L-01** 1280×720 | hero em 2 colunas (texto+CTAs à esquerda; símbolo 40 + `h1` e prancha decorativa 148 à direita) | `h1`, frase, [Criar conta] e [Entrar] **acima da dobra** (medido no H2 FIX4: CTA em 245–318 px; blocos começam em 381 px; página com 1058 px; 1661 px no 360); sem prova ilustrativa (LA-10); sem rolagem horizontal |
| **L-02** `/campanhas` vazia | `h1` «Minhas campanhas» (foco ao abrir, `tabindex="-1"`) · cartão com `h2` «Nenhuma campanha ainda» + os 2 caminhos | [Criar minha primeira campanha] primário ≥ 48; [Tenho um convite] secundário ≥ 48 com `aria-expanded`/`aria-controls="convite-colar"`; [Importar campanha] terciário ≥ 44; **L-03** expande `#convite-colar` logo abaixo do botão, foco no campo («Cole o link do convite», 16 px, `inputMode=url`, `maxLength=500`), [Abrir convite] primário ≥ 48, `Esc` fecha e devolve o foco; **sem** modal/`role=dialog`; `scrollWidth <= innerWidth` com nome de 120 chars, nome 80, e-mail 254 e URL longa colada |

**Regras de teclado (360×800):** a página usa `100dvh` (não `100vh`); quando o teclado abre, o compositor é posicionado sobre o `visualViewport` (campo + botão sempre visíveis); a barra de abas recolhe enquanto digita e volta ao fechar; o feed reancora no último cartão. O mesmo vale para o editor de nota/ficha/nome: o campo focado é rolado para ficar acima do teclado.

### 9.2 1280×720 — desktop (bônus, mesma geografia)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ← Campanhas   Crônicas do Vale · Mestre       ● 3 na mesa      [tema] [? Ajuda] [⚙] │ 56
├──────────────────────────────────────────────────────────────────────────────┤
│   Mesa      Ficha      Combate      Caderno      Biblioteca                  │ 48  abas no topo
│   ▔▔▔▔                                                                       │
├──────────────────────────────────────────────────────────────────────────────┤
│                      ┌──────────────────────────────────────────────┐        │
│                      │  feed (coluna 880 px, centrada; padding 24)   │        │
│                      │  ...                                         │        │
│                      │                                              │        │
│                      └──────────────────────────────────────────────┘        │
│                      ┌──────────────────────────────────────────────┐        │
│                      │ [1d20▾] [Rolar] [CD —] [Privada]              │        │ sticky
│                      │ [Para: a mesa ▾] [Escreva para a mesa…  ] [➤] │        │ base da
│                      └──────────────────────────────────────────────┘        │ coluna
└──────────────────────────────────────────────────────────────────────────────┘
```
- **Cabeçalho 1280:** ← Campanhas com texto (126×44) + os **3 botões só-ícone** (tema → Ajuda → ⚙, 44×44, glifo 24, respiro 8) + título/presença; nas **configurações**, o **«< Mesa»** (não sticky) fica acima das sub-abas sticky (faixa visível 45 px; `scroll-margin-top` do `h1` = 53 px).
- Abas no **topo**, texto + indicador de ativação; **a mesma ordem e os mesmos nomes** do celular.
- Conteúdo em **uma coluna centrada de 880 px** (feed, ficha, combate, caderno lêem bem nessa largura; a ficha pode organizar os blocos em 2 colunas no desktop, preservando a ordem do DOM — decisão de A4).
- Compositor: 2 linhas na base da coluna (não atravessa 1280 px); **Enter envia**, **Shift+Enter quebra linha** (dica visível abaixo do campo); o botão Rolar continua sendo o gesto de 1 clique.
- Alvos ≥ 44 px continuam valendo (o mouse não reduz o alvo); foco visível; nada de menu suspenso que só abre com hover (os menus abrem com clique/Enter/setas).
- 720 px de altura: cabeçalho 56 + abas 48 + compositor ~112 → ~500 px de feed visível; o conteúdo rola dentro da coluna, a página não rola.

### 9.3 Entender em ~5 segundos: título / estado / ação principal

| Tela | 1 · Título (o quê) | 2 · Estado (como está) | 3 · Ação principal (o que faço) |
|---|---|---|---|
| Mesa | «Crônicas do Vale» | «● 3 na mesa · ao vivo» (ou «sem conexão — guardado no aparelho») | **Rolar** / **Enviar** (rodapé) |
| Ficha | «Lira · Guerreira 1» | «PV 12/12 · CA 16 · Iniciativa +2» | tocar na perícia/ataque para rolar; **Editar** (dono/mestre) |
| Combate | «Emboscada na estrada» | «Rodada 2 · Turno 3/5 · Próximo: Nina» + «Sua vez» | **Próximo turno** (mestre) · ler a ordem (jogador) |
| Caderno | «Caderno · Notas» | «7 notas · 3 públicas» (mestre) / lista | **Nova nota** (mestre) · abrir a nota |
| Biblioteca | «Biblioteca · Catálogo» | «14 tipos · 1.326 registros» | **Buscar** |
| Campanha | «Campanha · Membros» | «4 membros · 1 mestre» | **Convidar** (Convites) |
| Landing (L-01) | «Mestral RPG» | «D&D 5e 2024 · SRD 5.2.1» + a frase de apoio | **Criar conta** (primário) · [Entrar] (secundário) — um só primário na dobra |
| `/campanhas` vazia (L-02) | «Minhas campanhas» | «Nenhuma campanha ainda» + «Você ainda não está em nenhuma mesa…» | **Criar minha primeira campanha** · [Tenho um convite] (secundário) |
| Vazio (qualquer) | título da superfície | a frase do que falta | a única ação que resolve |

Regra de posição: **título e estado no topo** (fixos); **ação principal no terço inferior** (polegar). Nenhuma tela tem duas ações primárias lado a lado.

### 9.4 Acessibilidade desde o wireframe
- **Estrutura:** `<html lang="pt-BR">`; `<header>` (cabeçalho), `<nav aria-label="Seções da mesa">` para as abas (links com `aria-current="page"` — são páginas, não painéis), `<main id="conteudo">`, link «Pular para o conteúdo» (primeiro tabulável); sub-abas (Notas/Sessões, Catálogo/NPCs/Minha) são `role="tablist"` + `role="tab"` + `aria-selected` + `role="tabpanel"`, com setas ←/→ e Home/End.
- **Foco:** visível sempre (`outline` 2 px, offset 2, contraste ≥ 3:1), **ordem lógica** = skip-link → cabeçalho (**← Campanhas → tema → ? Ajuda → ⚙ Configurações**) → banner → **«< Mesa»** (só nas configurações) → sub-abas (desktop: abas do topo antes do conteúdo) → conteúdo → compositor/barra de ação → abas (no celular as abas são as últimas do DOM, na ordem visual inferior); ao navegar entre abas o foco vai para o título da aba (`h1`); ao abrir uma tela de segundo nível o foco vai para o título dela; o «voltar» devolve o foco ao elemento que abriu; em `/conta`, o 1º Tab (skip-link → `#conteudo`) e o `h1` têm foco **visível** dentro de `.ms-auth__principal` (o scroller). Nomes do topo: `Mudar para o tema claro/escuro`, `Ajuda`, `Configurações da campanha`, `Voltar para Campanhas`, `Voltar para a Mesa`.
- **Anúncios:** `aria-live="polite"` no sub-cabeçalho de estado (presença, turno, «guardado no aparelho») e para o cartão de rolagem que chega; `role="status"` para fila/replay/conexão; `role="alert"` para erro de ação; nunca anunciar o feed inteiro.
- **Rótulos:** todo controle tem nome acessível textual (os chips de expressão/CD/Privada anunciam o valor atual: «Expressão: 1d20», «CD: sem CD», «Rolagem privada: desligada»); ícones são decorativos (`aria-hidden`) quando o rótulo está visível.
- **Estado nunca só por cor:** selos textuais (Privada, Sussurro, Só mestre, Pública, Sua vez, Turno atual, Arquivada, Calculado/Manual, guardado no aparelho, aguardando conexão) + sublinhado/peso na aba ativa.
- **Contraste AA:** texto 4.5:1, elementos gráficos/estado 3:1; **sem hover obrigatório**; **sem animação essencial** e respeitar `prefers-reduced-motion`; **sem fontes/bibliotecas externas** (roda offline; fontes do sistema).
- **Erros:** `aria-invalid`, `aria-describedby`, foco no primeiro campo com problema; mensagens com o mesmo texto para todos (não «role=alert» duplicado).
- **Tema:** o par Escuro/Claro mantém AA nos dois temas (DS §3: 90 pares por tema, 0 falhas); há dois controles sincronizados — o **botão de tema do topo** (`.ms-topo-btn` 44×44, glifo 24, ícone = tema atual, nome = ação, **sem `aria-pressed`**, anúncio único em `role=status`: «Tema claro ativado — vale só neste aparelho.» / «Tema escuro ativado (padrão) — vale só neste aparelho.») e o **segmented** de Ajuda → Aparência (`aria-pressed` por opção, rótulo textual, nunca só ícone/posição), ambos com foco visível 2 px + offset 2 e alvo ≥ 44×44; o destino atual (`aria-current="page"`) do `?`/⚙ muda fundo + borda + barra 16×3 px (nunca só cor); `prefers-reduced-motion` desliga a transição de cor do botão.

### 9.5 Feed — comportamento decidido aqui
- Abre com `tail=1` (últimos 100 visíveis), rolado para o fim; `hasMore` → botão «Carregar eventos anteriores» no **topo** (não rola sozinho no histórico); `after=<lastSeq>` ao voltar a conexão.
- **Auto-seguir só perto do fim** (≤ 80 px do rodapé): com a pessoa lendo o histórico, o feed **não** pula; aparece o chip flutuante «N novas ↓» (≥ 44 px) e a leitura fica onde está.
- **Dedupe:** por `event.id` (id global crescente [V 00 §3]) e por `requestId` nos cartões pendentes; replay nunca duplica.
- **Pendentes:** «Rolando…» / «Enviando…» / «guardada · aguardando conexão» — substituídos pelo cartão oficial quando o servidor responde; **nenhum total antes da resposta**.
- **Sem editar/excluir** (não há rota): os cartões não têm menu.
- Filtro (2º nível): tipos do feed; padrão «Tudo».

---

## 10 · URL, histórico e memória

### 10.1 Rotas da aplicação (decididas)

| Rota | Tela | Quem |
|---|---|---|
| `/` | **Landing L-01** (deslogado: hero, 4 blocos, CTAs, rodapé) · roteador do logado (§2.1) | todos — deslogado vê L-01; logado: 1 ativa → Mesa, 0/≥ 2 ativas → `/campanhas` |
| `/setup` · `/primeiro-acesso` | **aposentadas** — redirect: 0 contas → `/criar-conta`; ≥ 1 conta → `/entrar`; `replace` | qualquer (sem tela, sem formulário) |
| `/entrar` (`?motivo=`, `?erro=`, `?voltar=`, `?perdidos=`) | Entrar na mesa (AV-01) — `?motivo=sessao` = estado CM-05 (aviso único C64) | público |
| `/criar-conta` · `/criar-conta/enviado` | Criar conta (AV-02 — **rota canônica de cadastro**; `/cadastrar` não é rota) · Verifique seu e-mail (AV-03) | público |
| `/esqueci-senha` · `/esqueci-senha/enviado` | Esqueci minha senha (AV-04) · Verifique seu e-mail (AV-05) | público |
| `/confirmar-email` (`?token=`) | Confirmar e-mail (AV-06) | público (deep link) |
| `/redefinir-senha` (`?token=`) | Redefinir senha (AV-07) | público (deep link) |
| `/convite/:token` · `/convite/:token/aceitar` | Convite por e-mail (prévia IV-03 com Para mascarado e sessão a/b/c; aceite AV-09 com Google primeiro) | público |
| `/trocar-senha` | Trocar senha (AV-10) | autenticado |
| `/conta` · `/conta/definir-senha` · `/conta/excluir` | Sua conta (CM-01, com o bloco de sessões «Onde você está conectado» — **sem rota nova**: `/api/auth/sessions*` são chamadas, não rotas de tela) · Definir senha (CM-02, DM-03) · Excluir minha conta (SC-02) — fora do shell | autenticado |
| `/conta/excluida` | Conta excluída (SC-03) — sobrevive a F5, sem o eco | público |
| `/licenca` · `/privacidade` · `/termos` · `/documentos` | Licença e créditos · Privacidade · Termos · índice de documentos | público (índice em E13b; `#/documentos` no protótipo) |
| `/campanhas` · `/campanhas/importar` | Minhas campanhas · Importar | autenticado |
| `/c/:id/mesa` | **Mesa** (aba 1; padrão ao abrir a campanha) | membro |
| `/c/:id/ficha` · `/ficha/novo` · `/ficha/:fid` · `/ficha/:fid/editar` | **Ficha** (aba 2) + 2º nível | membro (editar: dono/mestre) |
| `/c/:id/combate` · `/combate/iniciar` | **Combate** (aba 3) + 2º nível | membro (iniciar/ações: mestre) |
| `/c/:id/caderno` · `/caderno/notas/nova` · `/caderno/notas/:nid` · `/caderno/sessoes` · `/caderno/sessoes/nova` · `/caderno/sessoes/:sid` | **Caderno** (aba 4): Notas (padrão) · Sessões | leitura: membro; escrita: mestre |
| `/c/:id/biblioteca` (Catálogo) · `/biblioteca/catalogo/:tipo/:indice` · `/biblioteca/npcs-da-mesa` · `/biblioteca/npcs-da-mesa/:id` · `/biblioteca/minha` · `/biblioteca/minha/novo` · `/biblioteca/minha/:id` | **Biblioteca** (aba 5) | catálogo/NPCs da mesa: membro; minha biblioteca: mestre |
| `/c/:id/campanha` (Membros) · `/campanha/convites` · `/campanha/ajustes` | **Configurações da campanha** (⚙, 2º nível): Membros para todos (CM-03/CM-04); Convites/Ajustes só do mestre; **«< Mesa»** (`/c/:id/mesa`) é o primeiro item do `<main>`, acima das sub-abas | membro (Membros) · mestre (Convites/Ajustes) |
| `/c/:id/ajuda` | **Ajuda** (?, 2º nível; `VoltarLink` → aba de origem; de `origem='campanha'` → «Mesa» + `/c/:id/mesa`) | membro |

### 10.2 Regras de navegação
- **URL é a verdade da posição:** toda aba/sub-aba/tela de 2º nível é endereço próprio (favoritar, voltar, atualizar a página). O «voltar» do telefone volta à aba anterior (histórico real); «←» no cabeçalho das telas de 2º nível volta à aba de origem; «← Campanhas» (cabeçalho do shell) sai para a lista.
- **Abrir campanha cai sempre na Mesa** (a rota `/c/:id` redireciona para `/c/:id/mesa`).
- **Última sub-aba lembrada** por usuário/dispositivo em Caderno e Biblioteca (a URL continua canônica; a memória só decide para onde vai `/c/:id/caderno` e `/c/:id/biblioteca`).
- **Busca e filtro do catálogo** vivem na URL (`?q=&type=`) — voltar do registro restaura busca/filtro; o feed não guarda filtro entre recargas [D].
- **Rascunhos em memória** (texto do compositor, expressão, CD, editor aberto) sobrevivem a trocar de aba e voltar; não sobrevivem a recarregar a página nem a sair da campanha. Nunca vão para o cache offline (o que enfileira é só o que foi enviado e está na fila [V 00 §5.2]).
- **Aba ativa nunca é um estado de negócio:** «de quem é a vez», «combate ativo», «N na fila» são lidos do servidor/estado global — visíveis em qualquer aba pelos badges.

### 10.3 Badges da barra de abas
| Badge | Quando | Texto/`aria-label` |
|---|---|---|
| Combate | combate ativo | «R2» (rodada) → `aria-label="Combate — rodada 2, turno 3 de 5"` |
| Combate | combatente atual é do usuário | «Sua vez» → `aria-label="Combate — sua vez"` |
| Mesa | há eventos novos e a aba ativa não é a Mesa | «N novas» → `aria-label="Mesa — 3 eventos novos"`; limpa ao abrir a Mesa |
| — | sem badge | nada |

### 10.4 Estados que atravessam abas
O WS fica assinado em toda a campanha (não só na Mesa): eventos de combate, `hp` e presença atualizam o badge do Combate e o sub-cabeçalho da Mesa. Se o WS cair, o banner (§8.8) aparece em qualquer aba; na Mesa o feed marca «ao vivo pausado».

---

## 11 · Rastreabilidade — direção do dono → decisão → ADR

| Direção do dono | Como virou decisão nesta IA | Onde | ADR |
|---|---|---|---|
| **Abas** (claras no desktop, polegar no celular) | 5 abas primárias iguais para os papéis; barra inferior no celular, abas no topo no desktop; Campanha/Ajuda em 2º nível; sub-abas só em Caderno/Biblioteca | §1.1–1.3, §2, §9 | ADR-0001 |
| **Ajuda no primeiro uso** (ensina fazendo, dispensável, reabrível) | cartão «Próximo passo» + apontamentos de 1 frase por aba + vazio que ensina; «Entendi»; reabre pelo «?»; nunca modal | §6 | ADR-0002 |
| **Templates por raça/classe** | Ficha → «Criar personagem»: Nome → Classe → Espécie (→ subespécie) → Antecedente → N perícias; resto com padrão sensato e editável | §3.2, §7 | ADR-0003 |
| **Chat e rolagem ao vivo no mesmo lugar, rolar em 1 gesto** | um compositor em 2 linhas na Mesa; Rolar em 1 toque; resultado auditável no feed de todos; «Com CD» e 「Privada」 (só mestre) opcionais | §0, §3.1, §9.1 | ADR-0004 |
| **Menos é mais / dividir para conquistar** | 5 abas = 1 propósito; ao vivo × preparação por aba; raro desce a 2º nível; padrões sensatos; 24 cortes ratificados | §1.4–1.5, 01 §5 | ADR-0005 |
| **Fluxo bem definido** (começo, retorno, fim; vazio ensina; nenhum beco) | estados de cada tela com saída; pendente → oficial; fins alternativos (409/200 deduped) levam ao objeto | §8 | ADR-0005 |
| **Celular 360×800 cidadão de primeira classe** | desenhado primeiro; medidas, polegar, safe area, teclado, compositor visualViewport, alvos ≥ 44 | §9.1 | ADR-0001 |
| **Acessibilidade desde o wireframe** | foco visível/ordem lógica, aria, contraste AA, nunca só cor, nunca hover | §9.4 | ADR-0001, ADR-0002 |
| **Linguagem de mesa em PT-BR** | nomes das abas e de todos os rótulos de estado em PT-BR de mesa; zero termo de API na cara do usuário | §1.3, §8 | ADR-0001 |
| **Sem bibliotecas/fontes externas** | fontes do sistema; nenhum serviço além do próprio servidor (e a API do próprio) | §9.4 | — |
| **Excluir a própria conta** (o dono pediu que o usuário possa apagar a própria conta) | casa global `/conta` (fora do shell) · aviso em **página** (sem modal) · confirmação forte (senha atual ou e-mail da conta + EXCLUIR) · inventário do que é apagado/fica · transferência de mestre obrigatória · tela final pública · sem carência | §1.4, §3.6, §3.7, §8.1, §10.1 | E1 `ux/15-auth-account-delete/` · E2 `ux/16-auth-account-delete-ui/` · E3 (artefatos + `ux/08` AC-143…AC-178) |
| **Convite por e-mail** (o GM convida pelo e-mail do jogador; lista com status/reenviar/revogar; aceite pelo link do e-mail) | Campanha → Convites sem «Gerar link» · estado «Convite enviado» uniforme · linha de convite com status + [Reenviar] (cooldown 60 s) / [Revogar inline] / [Convidar de novo] · prévia com **Para mascarado** e sessão (entrar / já membro / outro e-mail) · 404 único · e-mail transacional com 1 CTA e link canônico `https://mestral-rpg.com.br/convite/<token>` | §2.1, §3.6, §3.7, §7, §8.1, §8.7, §10.1 | G1 `ux/17-invite-email/` · G2 `ux/18-invite-email-ui/` · G3 (artefatos + `ux/08` AC-179…AC-212) |
| **Landing e modelo de papéis** (H1/H2/H3 — landing pública em `/`; conta sem papel, papel por campanha; setup aposentado) | `/` = **L-01 landing** (deslogado, mesma com 0 contas ou não) e roteador do logado (1 ativa → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 ativas → `/campanhas`; `replace`); `/entrar` e `/criar-conta` com a marca → `/`; `/criar-conta` é a rota canônica de cadastro (`/cadastrar` não é rota); `/setup` e `/primeiro-acesso` = redirect (0 contas → `/criar-conta`; ≥ 1 → `/entrar`, `replace`); `/campanhas` vazia = **L-02** (dois caminhos: criar a 1ª campanha ou [Tenho um convite] → **L-03**) e **L-04** só-jogadora; **L-05** mista com papel por cartão; **conta sem papel** (mestre = quem cria; jogador = quem aceita convite) e `/api/auth/me` sem papel global. **Aposentados:** `/primeiro-acesso` (AV-08) e o setup do 1º mestre, `?motivo=configurada`, «Sua mesa começa aqui», «Criar conta de mestre», «Primeiro acesso · 0 usuários», «A mesa já está configurada» e o vazio «Sua mesa ainda não tem campanhas» | §0, §1.7, §2.1, §2.3, §3.6, §3.7, §6.1, §7, §8.1, §9.1 | H1 `ux/19-landing/02-analysis/…` · H2 `ux/20-landing-ui/` · H3 (artefatos + `ux/08` **AC-213…AC-252**) |
| **Sua conta ampliada, Membros para todos, sessão expirada e OG da landing** (M1/M2 — «Minha conta», Membros GM/jogador, transferir mestre, aviso de GM único, aviso de sessão, cartão OG 1200×630) | `/conta` ampliada (e-mail somente leitura, «Como você entra», Senha, Sair com confirmação inline, perigo por último) + `/conta/definir-senha`; **Membros de todos** (⚙ visível ao jogador, sub-abas só do mestre), remover/transferir/sair com confirmação inline, mestre único com aviso + [Abrir Ajustes]; `/entrar?motivo=sessao` com aviso único C64, `voltar` sanitizado e `perdidos=N`; cartão OG de marca 1200×630 no `<head>` da landing (LA-08 emendado; LA-10 intacto) | §0, §1.4, §3.6, §3.7, §3.8, §7, §8.1, §8.7, §10.1 | M1 `ux/21-conta-membros/` · M2 `ux/22-conta-membros-ui/` · M3 (artefatos + `ux/08` **AC-253…AC-310** = MC-01…MC-58) |
| **Tema claro** (lacuna apontada pelo dono: falta o modo claro nos wireframes e no design system; escuro continua padrão) | escuro padrão + claro por sobrescrita dos mesmos tokens; controle em Ajuda → Este dispositivo → Aparência (segmented Escuro \| Claro) **e** no botão de tema do topo (IB1/IB2); preferência do dispositivo; persistida em `localStorage` e aplicada antes do paint | §0, §1.4, §3.6, §6.4, §8.7, §9.4 | ADR-0009 (emenda §5) |
| **Dono 31/12/2026 — topo/ícones/tema/«< Mesa»/rolagem** (engrenagem real, sol/lua em todo cabeçalho, «< Mesa» nas configurações, rolagem de `/conta`) | 3 botões só-ícone no cabeçalho da campanha (tema → ? Ajuda → ⚙ Configurações da campanha; iguais para M e J; `aria-current` por pathname); tema global sincronizado (botão do topo + segmented); «< Mesa» (`.voltar-link`, não sticky) acima das sub-abas/kicker em Membros/Convites/Ajustes; Ajuda de configurações → «Mesa» + `/c/:id/mesa`; padrão de um scroller por tela (§6.4, §3.6, §9.1, §9.2, §9.4) | §0, §1.4, §2.2, §3.6, §6.4, §9.1, §9.2, §9.4, §10.1 | IB1 `ux\24-barra-topo-icones` · IB2 `ux\25-barra-topo-icones-ui` · IB3 (artefatos + `ux\08` **AC-311…AC-343** = TO-01…TO-33) |
| **Sessões ativas em «Sua conta»** (ver os aparelhos conectados, sair deste / dos outros, confirmação inline, estados, privacidade sem IP) | Bloco «Onde você está conectado» em `/conta` (entre «Senha»/«Notificações» e «Sair»), **sem rota nova**: linha atual com selo «Este aparelho» e sem botão; [Sair deste aparelho] por linha; [Sair dos outros aparelhos (N)] → SS-02 inline; estados A–I; região viva única; `aria-disabled` + `aria-busy` (nunca `disabled`); 429 com contagem não-live; SLA 1 requisição + revalidação no foco; `GET /api/auth/sessions`, `DELETE /api/auth/sessions/:id`, `POST /api/auth/sessions/revoke-others` | §0, §3.7, §8.1, §10.1 | SES1 `ux\28-sessions\` · SES2 `ux\29-sessions-ui\` · SES3 (artefatos + `ux\08` **AC-344…AC-391** = SES-01…SES-48) |
| **Notificações push (Web Push)** (PU1/PU2/PU3 — avisos de vez, sessão e convite aceito; bloco em Sua conta; banner contextual; faixa de reativação) | bloco «Notificações» em `/conta` **entre «Senha» e «Sair»** (interruptor-mestre único + 3 tipos + feedback `role=status`) · banner `role=region` em Convites/Combate/Sessões, 1× por aparelho e por momento · faixa NP-05 em `.app-banners` · sem rota nova · privacidade sem endpoint/segredo | §3.6, §3.7, §7, §8.1, §8.7, §13 | — (nota em `ux-push8`) |

---

## 12 · O que fica para os próximos cards · Não decidido aqui · Não verificável

**Passa para A4 (wireframes/telas):** desenho pixel-level dos cartões do feed (8 tipos + pendentes), da folha (blocos e ordem), do painel de combate, do editor de ficha, do template (passos e estados de cada passo), do editor de nota e do bloco de NPC; microcópia de cada estado (aqui só a regra e o texto-chave) — **incluindo o bloco «Este dispositivo → Aparência» em A1** (feito no card T). **Passa para A5 (direção visual):** tipografia, espaçamento, cores, ícones, elevação, o `ADR-0006-direcao-visual.md` e a sobrescrita de tokens do tema claro (`ADR-0009`, feita no card T). **Passa para A6 (mockups) e Fase B:** mockups, protótipo, critérios e validação **nos dois temas**; implementação (rotas, componentes, service worker, outbox, `visualViewport`, `aria-live`, script de tema antes do paint).

**Aplicado no IB1/IB2/IB3 (2026-12-31) — barra de topo, tema global, «< Mesa» e rolagem:** o cabeçalho da campanha ganhou os **3 botões só-ícone** (tema → ? Ajuda → ⚙ Configurações da campanha, 44×44, glifo 24), com a engrenagem redesenhada (dentes + furo; distinta do sol) e `aria-current="page"` pelo pathname; o **botão de tema** entrou em **todos** os cabeçalhos (campanha, conta, campanhas, landing) e sincroniza com o segmented de Ajuda → Aparência (a cláusula «o controle vive só em Ajuda; não há botão de tema no cabeçalho» está **superada** — decisão do dono de 31/12/2026; emenda do ADR-0009 §5); o **«< Mesa»** (`.voltar-link` reutilizado, `aria-label="Voltar para a Mesa"`, `/c/:id/mesa`, **não sticky**) é o primeiro item do `<main>` em Membros (M e J), Convites e Ajustes, acima das sub-abas/kicker, e o `h1`/kicker tem `scroll-margin-top` de 53 px (faixa sticky visível de 45 px); a Ajuda vinda das configurações normaliza o voltar para «Mesa» → `/c/:id/mesa`; o padrão de **um scroller por tela** (o `<main>` do shell / `.ms-auth__principal` em `/conta`, com `min-height:0` na cadeia flex) passa a valer como regra. Critérios **TO-01…TO-33 = AC-311…AC-343** em `ux\08` (§2.1.6); artefatos `ux\04…07` e DS (`C66…C70`, 3 tokens, 90 pares, 64 alvos) refletem. O que ficou `[NV]`: MED-5S/TO-02 (rodada com 5 pessoas), leitores de tela reais e Safari/iOS. **Superado:** «o controle de tema vive só em Ajuda e não há botão de tema no cabeçalho» (§6.4 anterior; AC-024 anterior), e `aria-label="Campanha"` no ⚙ (`ux\08` AC-024/AC-097/AC-098 e AC-281 anotados).

**Aplicado no SES1/SES2/SES3 (2027-01-01) — sessões ativas em «Sua conta»:** o bloco «Onde você está conectado» vive em `/conta` (CM-01), sem rota/aba/modal novos; wireframes **SS-01/SS-02** (`ux\04`), **14 telas** de mockup SS-01*/SS-02* (28 quadros, 360/1280 × escuro/claro, `ux\06`), DS **C79–C88** + **8 tokens** `--ses-*` sem hex novo (§2.20 do `ux\05`), protótipo com o fluxo real em `#/conta` (sair deste / dos outros, SS-02, estados, 429, anúncio na região viva; Demo → «Sessões / aparelhos» e Roteiro, parada 21) e critérios **AC-344…AC-391** (§2.1.7 do `ux\08`, P-82). Fica para o SES4 o backend (`app\server\`: `user_agent`, rotas, `409`, rate limit) e para o SES5 o `app\web\` (bloco em `Conta.jsx`, revalidação no foco, testes e2e e o parágrafo da Política). **Não decidido aqui:** retenção/ADR (nota em `ux\28\08`). **Não verificado (`[NV]`):** leitor de tela real, Safari/iOS/Firefox/alto contraste/zoom 200%, app real com backend.

**Aplicado no M1/M2 (2026-12-30):** **Sua conta** ampliada (`/conta`, CM-01) e `/conta/definir-senha` (CM-02, DM-03 confirmada pelo dono em 31/12/2026); **Membros** para todos (`/c/:id/campanha`, CM-03/CM-04 — ⚙ visível ao jogador, sub-abas só do mestre, remover/transferir GM/sair com confirmação inline, mestre único sem [Sair]); **sessão expirada** em `/entrar?motivo=sessao` (CM-05 · C64); **cartão OG 1200×630** no `<head>` da landing (CM-OG). Critérios **MC-01…MC-58 = AC-253…AC-310** em `ux/08`; DM-07 (campanha arquivada): mesma regra da ativa + selo «Arquivada» — confirmada pelo dono em 31/12/2026. A saída do jogador e o mestre único deixaram de ser «corte»: `sair da campanha pelo jogador` e `transferir mestre` agora existem.

**Aposentado no H1/H2/H3 (2026-12-30) — não volta:** o setup do 1º mestre (`/primeiro-acesso`, AV-08, `PrimeiroAcesso`), a rota `/setup`, `?motivo=configurada` e os textos «Sua mesa começa aqui», «Criar conta de mestre», «Primeiro acesso · 0 usuários» e «A mesa já está configurada»; o vazio «Sua mesa ainda não tem campanhas»; e o modelo «conta de mestre / conta de jogador» (o papel é **por campanha**, §1.7). A landing `/` (L-01), L-02…L-05 e o redirect de `/setup`/`/primeiro-acesso` estão nos artefatos do H3 (`ux/04…08`) e no e2e do U6 (roteiros **P-74** e **P-75** em `ux/08`; AC-213…AC-252); `ux/13` (regra 1 do roteador, `setupRequired`) fica superada — o delta é do U4/U5.

**Não decidido aqui (por não ser arquitetura de informação):** orientação da folha em duas colunas no desktop (A4); gesto/atalho opcional de teclado além de Enter/Shift+Enter; texto final do glossário (A4/A5).

**Não verificável (com motivo):** telas/comportamento de cliente do original (`web/` proibido); crônica AR-5 e «kit sessão zero» (doc fora da lista) — a superfície «crônica» aqui é `[D]` sobre sessões + notas vinculadas [V 00 §5.6]; «reusar lineup anterior» (sem rota); veredito por CA (servidor guarda só CD); `NOTICE.md` (fora da lista). Política de reconexão (códigos 4401/4403/1008/1013 são `[V]`; backoff explícito é `[D]`).

**Mudanças que só o dono autoriza (exigem servidor):** rótulo da rolagem viajar para todos; PV de combatente avulso; reset do GM; convite vinculado ao e-mail como trava de conta (G1 DI-03); crônica no servidor; preferência de ajuda no servidor; **tema por usuário no servidor** (ADR-0009 — hoje é do dispositivo). Nada disso está prometido nas telas acima.

---

### SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — inventário verificado (70 rotas, 8 tipos de evento, visibilidade, ficha, rolagem, combate, NPCs, notas, sessões, export/import, PWA/offline): base de todo `[V]`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — 3 personas, 17 trabalhos, 13 princípios, anti-metas, 24 cortes e as 6 lacunas verificadas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — 21 jornadas com passos, cliques, retorno imediato, fins e becos; de onde vêm os textos de estado e as rotas de entrada.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` — 5 abas, onde ficam, segundo nível, sub-abas, badges.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0002-ajuda-primeiro-uso.md` — cartão «Próximo passo», apontamentos, «?», persistência local.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0003-templates-de-personagem.md` — template como produtor de `sheet` (5 decisões, 2 escritas, limites do catálogo).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0004-chat-e-rolagem-ao-vivo.md` — compositor único em 2 linhas, Rolar em 1 gesto, resultado auditável, fila.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0005-cortes-menos-e-mais.md` — política «raro desce», padrões sensatos, 24 cortes ratificados e o que exigiria servidor.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0009-tema-claro.md` — escuro padrão + claro por sobrescrita de tokens; controle em Ajuda → Este dispositivo → Aparência; preferência do dispositivo.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\` — `pwa.md` (cache escopado, outbox 50, banners, instalação), `fichas.md` (derivados, dano/descanso no cliente, 409), `combate.md` (CD opcional, veredito no cliente), `catalogo-mesa.md` (NPCs por 18 campos, notas, sessões), `exportacao.md` (v2, exclusões).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\` — rotas que definem o que existe (ex.: `invites.route.js` 409 `email_taken`; `password-reset.route.js` alvo `player`; `transfer.route.js` export/import).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\migrations\` — schema que sustenta as decisões (um combate ativo por campanha; `events` como fonte do histórico).

---

## 13 · Emenda [D] — Notificações push (Web Push): onde vivem (PU1/PU2/PU3)

- **Escopo:** `ux\26-push` (PU1, FIX-PU1 `c830403` + R20), `ux\27-push-ui` (PU2, C71–C78), artefatos **PU-01…PU-05 / PU-01E / PU-02B / PU-02E / NP-01 A–I / NP-02 PM-1…PM-3 / NP-05** em `ux\04…07`, critérios **AC-392…AC-452** (§2.1.8 de `ux\08`). **Nenhuma rota nova no cliente**; nenhum item do manifesto/PWA muda (`ux\12`).
- **§3.6 / §3.7 — banner contextual (NP-02):** em **Convites** (PM-1, **depois** do envio confirmado do convite), **Combate** (PM-2, combate ativo **e** personagem do jogador na luta) e **Caderno → Sessões** (PM-3, ≥ 1 sessão marcada) pode aparecer — **uma vez por aparelho e por momento** (`mestral.push.visto.PM-x`) — o banner `role="region"` com título-pergunta, 1 frase, [Ativar avisos] e [Agora não]. Nunca modal, nunca `aria-live`, nunca move o foco; [Agora não] grava `dispensado='1'` e encerra os três momentos.
- **§7 — rotas:** o bloco **«Notificações»** vive em `/conta`, **entre «Senha» e «Sair»** (a ordem de CM-01 ganha esta linha; `#conta-notificacoes`); nenhuma rota nova (`/conta` é a mesma); `GET /api/push/status` só é chamado autenticado.
- **§8.1 — estados de `/conta`:** ganham o bloco **A–I** — **A** desligado (interruptor único, tipos desligados e desabilitados, nota), **B** ativo neste aparelho (tipos = prefs; `prefs: null` → tipos desligados + alerta de PU-23), **C** liberado sem assinatura (linha «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.»), **D** bloqueado (aviso `role="alert"` + [Como desbloquear] C74), **E** sem suporte, **F** iOS fora do modo app, **G** indisponível (`configurado:false`), **H** carregando (esqueleto `aria-busy`), **I** erro/offline com [Tentar de novo]. Linha persistente `#conta-notif-estado` **não-live**; **uma** região `role="status"` (`#conta-notif-feedback`, esvazia em ~8 s); em **B/C** com `total > 0`/`> 1` a linha **C78** («Você recebe avisos em N aparelho(s)» / «…em N outro(s) aparelho(s)») com [Desativar em todos] / [Desativar nos outros].
- **§8.7 — estados de membros/campanha:** a faixa **NP-05** («Este aparelho parou de receber avisos.» + [Reativar] + [×], `role="status"`) entra em `.app-banners` de qualquer `/c/:id/*` **depois** das faixas existentes, só para quem já ativou (`ativou='1'`) e falhou a re-sincronização; variante bloqueada com [Como desbloquear] e sem [Reativar]; nunca em `/conta`.
- **§10.1 — URL/histórico:** nada muda; notificação do SO abre `data.url` (`/c/:id/combate`, `/c/:id/caderno/sessoes`, `/c/:id/campanha/convites`) pelo `notificationclick`; sessão expirada cai em CM-05 com `voltar=<data.url>`.
- **§11 — rastreabilidade:** direção do dono «notificações push» → `ux\26-push` (PU-01…PU-61) → `ux\27-push-ui` (C71–C78, 10 tokens `--push-*`) → artefatos `ux\04…07` (PU-01…PU-05, PU-01E, PU-02B, PU-02E) → **AC-392…AC-452** (§2.1.8 de `ux\08`, roteiro **P-86**) → `app\web` (PU5) e `app\server` (PU4). **Sem ADR novo:** está em `ux\26-push\02-analysis\08-privacidade-lgpd-e-nota-adr.md` (nota do arquiteto/PU4).
- **§12 — não decidido aqui:** copy (fixa em `ux\26-push\03`), rotas/HTTP/campos (PU4), implementação React/SW (PU5), quiet hours/lembretes agendados (fora do v1).
- **Privacidade (`/privacidade`, AC-445):** a Política ganha os 4 blocos do §5 de `ux\26-push\02-analysis\08-privacidade-lgpd-e-nota-adr.md` — (a) «Notificações (push)» no §1, (b) a frase do §2, (c) o item «Serviços de notificação do navegador» no §4 com os **4 subprocessadores** (Google/FCM no Chrome e Android, Mozilla/autopush no Firefox, Apple/APNs no Safari e iPhone/iPad e **Microsoft/WNS no Edge do Windows**) e (d) a frase de revogação do §7. O `#/privacidade` do protótipo já desenha os 4 blocos; o `Legais.jsx` é do PU5.
