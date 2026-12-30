# J2 · Beta em produção: mesa ao vivo — campanha BETA-J2 (CONCLUÍDA)

- **App:** https://mestral-rpg.fly.dev (produção real)
- **Card:** t_acd7da5e (J2, filha t_8ea51499 do P4 t_30ad5f0b)
- **Data:** 2026-12-30 (Brasília) · **Execução:** 02:15–03:15 (UTC-3)
- **Ambiente:** navegador real (browser toolset CDP), 3 sessões isoladas (`j2mestre`, `j2jog1`, `j2jog2` — cookie jars independentes), viewports **1280x720** e **360x800** (CDP `Emulation.setDeviceMetricsOverride`), tema escuro (padrão), HEAD do repo `892eb2d13da8bdb7f3750acea2c89e9be5387cf9` (inalterado).
- **Credencial:** login do cofre usado (item «Mestral-RPG», `beta-mestre@mestral.local` — cofre do perfil beta-tester **agora visível**; senha nunca exibida em log/comentário/relatório).
- **Campanha criada:** **BETA-J2-mesa** (id `b0f6e60b-08bd-4578-bc93-6df51234e93f`) — mestre + **2 jogadores** (contas de teste criadas por link de convite: `beta-j2-jogador1@mestral.local` / «BETA Jogador Um», `beta-j2-jogador2@mestral.local` / «BETA Jogador Dois»; senhas geradas na hora, só em arquivo temporário fora do repo, removido ao fim).
- **Resultado geral:** **jornada = sim** · bloqueador=0 · atrito=2 · polimento=0 (detalhe em RESUMO-J2).

## 0. Preparação (passos executados)

1. `GET /api/health` → `200 {"status":"ok",...,"schemaVersion":"013-death-save-events.sql"}`; `GET /api/auth/status` → `{"setupRequired":false}`.
2. Cofre: `browser_vault list` → **1 item** (`handle vault_1b9a6558d1a0`, label «Mestral-RPG», origin https://mestral-rpg.fly.dev, `available:true`) — **diferente das 2 tentativas do P4, que vieram `items=[]`**. `fill` preencheu 2 campos; login submetido → `/campanhas`.
3. Criada campanha **BETA-J2-mesa** pela UI (1 campo, «Criar campanha») → cai direto na Mesa, papel Mestre.
4. **2 convites gerados** (72 h) em Convites; aceites em 2 sessões novas → «BETA Jogador Um» e «BETA Jogador Dois» caíram direto na Mesa (contagem «3 na mesa · ao vivo»). Nenhum dado pessoal real; nenhum outro toque em campanhas (só prefixo BETA-J2).

---

## Passo 1 — Mesa ao vivo (chat em tempo real)

**Passos executados:** mestre enviou `BETA-J2 chat 01 — mestre saúda a mesa` (02:20) → leitura do DOM do jogador 1 **sem reload** ~1 s depois; jogador 1 respondeu `BETA-J2 chat 02 — jogador um responde` (02:21) → leitura no mestre e no jogador 2, sem reload; jogador 2 confirmou os dois. Mensagem `chat 03` enviada pelo mestre durante episódio de «Sem conexão» (ver BETA-J2-02) chegou ao servidor (evento `id:11` 05:24:39Z) e apareceu ao jogador 1 em ~1 s.

**Esperado:** entrega nos dois lados sem reload, com horário/sequência visíveis.
**Visto:** entregue nos 3 contextos; cartões com autor + horário (`02:20`, `02:21`, `02:24`); ordem idêntica nos três lados; sem duplicatas.
**Prints:** `j2-02-sussurro-visivel-jogador1-1280.png` (feed do jogador 1 com chat 01+02), `j2-05-sussurro-oculto-jogador2-1280.png` (chat 01+02+03 no jogador 2), `j2-10-mestre-antes-reload-1280.png`.
**Sequência (API):** `GET /events?tail=1` como mestre → `lastSeq:23`, eventos `3,5,6,11,18,19,20,21,23` em ordem cronológica crescente (lacunas de id são eventos globais de outras campanhas — `id` é AUTOINCREMENT global, risco SEC B-05 declarado no contrato).
**Gravidade:** nenhum. **Impacto:** conversa ao vivo funciona como uma mesa real exige.

## Passo 2 — Sussurro do GM para UM jogador (prova de ocultação)

**Passos executados:** mestre → Destinatário → «Sussurro para BETA Jogador Um» (linha de confirmação «Só você e BETA Jogador Um veem este sussurro») → enviou `BETA-J2 SUSSURRO SECRETO ZQ-7391 só para o Um` (02:22). Leitura do DOM nos 3 contextos + contagem de ocorrências.

**Esperado:** destinatário e remetente veem; **outro jogador NÃO vê** (nem texto nem metadado).
**Visto:**

| Contexto | Ocorrências de `ZQ-7391` (innerText / innerHTML) | Selo/direção |
|---|---|---|
| Mestre (remetente) | 1 / — | «Sussurro · Você → BETA Jogador Um» + «Só você e BETA Jogador Um veem» |
| Jogador 1 (destinatário) | **1 / 1** | «Sussurro · beta-mestre → você» |
| Jogador 2 (terceiro) | **0 / 0** | nenhum cartão de sussurro; `chat 02` (02:21) e `chat 03` (02:24) **adjacentes** no feed |

**Prints (obrigatórios):** `j2-02-sussurro-visivel-jogador1-1280.png` × `j2-05-sussurro-oculto-jogador2-1280.png` (verificados por visão: no do jogador 2, chat02→chat03 sem cartão entre eles).
**Gravidade:** nenhum. **Impacto:** privacidade de sussurro íntegra — em mesa real, o GM pode preparar surpresas sem vazamento.

## Passo 3 — Handout (público e Só mestre)

**Passos executados:** Caderno → Nova nota «BETA-J2 Handout Público» (visibilidade **Pública**) → «Publicar no feed (handout)» → confirmado «Handout publicado no feed». Depois Nova nota «BETA-J2 Handout Só Mestre» (padrão **Só mestre**) → publicar → diálogo de aviso prévio («os jogadores veem só o título») → «Publicar só o título». Jogador 1 leu os dois cartões e clicou **Abrir nota** no público (leitor somente-leitura: «Notas públicas são somente leitura para jogadores»); jogador 2 confirmou os dois.

**Esperado:** público → título + trecho + «Abrir nota» para todos; só-mestre → só o título, sem texto, sem «Abrir nota» para jogadores; mestre vê o corpo.
**Visto (DOM + API):**

| Leitura | Handout público | Handout Só mestre |
|---|---|---|
| Mestre | título + trecho (`MAGIA-PUBLICA-4815`) + Abrir nota | título + **corpo completo** (`SEGREDO-GM-9042`) |
| Jogador 1 | título + trecho + Abrir nota (leitor abriu, conteúdo legível) | só título + «O mestre publicou uma nota Só mestre…»; `SEGREDO-GM-9042` **0 ocorrências** no DOM |
| Jogador 2 | idem | idem; `SEGREDO-GM-9042` **0 ocorrências** |
| API `/events` (jogador 1) | `excerpt: "Trecho público…"` | `excerpt: ""`, `noteVisibility: "gm_only"` (mestre: `excerpt` cheio) |

**Prints:** `j2-06-handout-visivel-jogador1-1280.png` (público com trecho), `j2-07-jog1-handout-so-mestre-1280.png` (só título, sem link), `j2-10-mestre-antes-reload-1280.png` (mestre com corpo).
**Gravidade:** nenhum. **Impacto:** material de cena chega a todos; segredos do GM não vazam.

## Passo 4 — Rolagem com CD em 1 gesto

**Passos executados:** chip **CD** → campo `CD (0–100)` → digitar `12` → «Usar» (chip vira «CD: 12») → **1 toque em «Rolar»** (expressão padrão `1d20`) → cartão «Rolando…» → resultado do servidor.

**Esperado:** declarar CD e rolar; resultado sucesso/falha auditável; quem vê = todos (pública).
**Visto:** **1 toque em Rolar** com CD declarado → `1d20 = 18` → selo **«Passou · CD 12»**; visível para mestre, jogador 1 e jogador 2 (contagem 1 em cada, sem reload). Gesto total: declarar CD = 2 toques + digitação (configuração prévia, prevista pelo critério AC-006 «CD só quando o chip foi preenchido antes»); **rolar = 1 toque**, sem confirmação intermediária.
**Print:** `j2-09-mestre-feed-1280.png` / `j2-10-mestre-antes-reload-1280.png` (mestre), `j2-03-rolagem-privada-oculta-jogador1-1280.png` e `j2-14-jog1-antes-reload-360.png` (jogador com «Passou · CD 12»).
**Gravidade:** nenhum. **Impacto:** rolagem rápida de perícia é o gesto mais repetido da noite — está no lugar certo.

## Passo 5 — Rolagem privada do GM

**Passos executados:** mestre liga «Rolagem privada: ligada» → **Rolar** → cartão `1d20 = 5` com selo «Privada» + «Falhou · CD 12» + «Privada — só o mestre vê no feed.» (02:31). Leitura DOM/API nos jogadores.

**Esperado:** só o mestre vê resultado; jogador não recebe nem cartão nem total.
**Visto:** mestre vê **1** «Falhou · CD 12»; jogador 1 vê **0** ocorrências de «Falhou», **0** de «Privada — só o mestre» (innerText e innerHTML) e continua vendo só a pública «Passou · CD 12» (1). API do jogador 1: `lastSeq:21` — o evento `id:23` (`visibility:"gm"`) **não é entregue**; mestre: `lastSeq:23`. Jogador 2: 0 ocorrências.
**Prints:** `j2-10-mestre-antes-reload-1280.png` (mestre, com ambos os cartões) × `j2-03-rolagem-privada-oculta-jogador1-1280.png` (jogador: só a pública) × `j2-05-sussurro-oculto-jogador2-1280.png`.
**Gravidade:** nenhum. **Impacto:** trapaças do GM (percepção, armadilha) seguem privadas.

## Passo 6 — F5 nos dois papéis, retomada por sequência (1280 e 360)

**Passos executados:** em cada contexto, captura do feed **antes** do F5, `location.reload()`, captura **depois**, comparação item a item (contagem de cada marcador + índices de posição) — repetido em **1280x720** e **360x800**. Conferência cruzada por `GET /events?tail=1`.

**Esperado:** ordem preservada, sem duplicatas nem lacunas, nos dois papéis e viewports.
**Visto:**

| Papel × viewport | Antes → Depois (contagens) | Ordem (índices no texto) | Duplicatas |
|---|---|---|---|
| Mestre 1280 | chat01:1, chat02:1, sussurro:1, chat03:1, handout público:2¹, handout só-mestre:1, Passou:1, Falhou:1 → **idêntico** | `134<196<274<410<461<961` crescente | 0 |
| Jogador 1 1280 | idêntico (Falhou:0, SEGREDO:0 antes **e** depois) | `453<504<578<717<768<1205` crescente | 0 |
| Mestre 360 | idêntico (Falhou:1 preservado) | crescente; `scrollWidth=360=innerWidth` (sem overflow) | 0 |
| Jogador 1 360 | idêntico (Falhou:0, SEGREDO:0 antes e depois) | crescente; `scrollWidth=360` | 0 |

¹ «Handout Público» aparece 2× no texto (título no cartão Caderno 02:27 **+** cartão Handout 02:28) — dois eventos distintos, não duplicata.
API mestre `lastSeq:23` × API jogador 1 `lastSeq:21` (sem o evento `gm`) — retomada e redação consistentes após reload.
**Prints antes/depois:** `j2-10` × `j2-11` (mestre 1280), `j2-04` × `j2-08` (jogador 1 1280), `j2-12` × `j2-13` (mestre 360), `j2-14` × `j2-15` (jogador 1 360).
**Gravidade:** nenhum. **Impacto:** recarregar no meio da noite (F5, atualização de PWA, telemóvel) não perde nem repete histórico.

---

## Achados

| ID | Persona | Sev./Categoria | Achado (passo + evidência) |
|---|---|---|---|
| BETA-J2-01 | Operador/perfil | Resolvido nesta execução | Nas 2 tentativas do P4 o cofre veio `items=[]`; **nesta execução** `browser_vault list` devolveu 1 item e o `fill` funcionou (login do cofre usado, senha nunca exibida). Sem ação pendente. |
| BETA-J2-02 | Mestre | **Atrito** / Functional (estado de conexão) | Passo 3: por ~4 min a sessão do mestre exibiu banner **«Sem conexão»** com `fetch('/api/health')` → `200 {"status":"ok"}` **na mesma aba** e presença «…na mesa · ao vivo» dos jogadores; nesse período «Salvar nota» ficou **disabled** em 15+ verificações de 3 s («Editar nota precisa de conexão»), segurando o handout; a mensagem `chat 03` enviada durante o banner **chegou ao servidor em ~1 s** sem selo de fila (inconsistência: diz offline, entrega online). Reconexão automática ocorreu (banner sumiu, presença voltou). Prints: `j2-09-mestre-feed-1280.png` (banner no feed). Passos: Criar nota → banner → esperar → health OK → esperar reconexão → salvar. **Impacto:** GM fica sem publicar handout/nota por minutos sem indicador de nova tentativa; confiança no estado «ao vivo» minada. Confiança: confirmado (medido), recorrência intermitente. |
| BETA-J2-03 | Todos | **Atrito** / Functional (sessão) | Ao longo da execução, as 3 sessões caíram repetidamente para `about:blank` e depois `/entrar?voltar=…` (cookie `mestral_sid` perdido), exigindo **6+ relogins** (mestre 3×, jogador 1 3×, jogador 2 2×) num intervalo de ~55 min, com cookie `Max-Age 30 d`. Causa **não isolada**: pode ser perda de contexto do navegador de automação ou revogação no servidor — não foi possível distinguir sem acesso ao servidor. Prints indiretos: capturas de login (`page_list` em `/entrar`) registradas em log da execução. **Impacto:** numa mesa real, sair da Mesa e voltar pediria login de novo; se for artefato do harness, é falso positivo. Confiança: intermitente/causa não confirmada. |

Contagens J2: **bloqueador=0 · atrito=2 · polimento=0**.

## O que NÃO foi testado e por quê

- **Jogador 2 em 360x800 e F5 no jogador 2** — tempo da execução; o jogador 2 foi exercitado em 1280 (prova de ocultação) e o reload foi coberto nos outros dois papéis nas duas viewports.
- **Sessão do jogador 1 em 360 antes/depois** — coberta (j2-14/j2-15); o que faltou foi repetir o ciclo com o **jogador 2**.
- **Fila offline com selo «guardada · aguardando conexão»** (AC-041/042) — o episódio de «Sem conexão» (BETA-J2-02) não foi provocado de forma controlada; o envio durante o banner não exibiu selo de fila (registrado no achado). Queda real por CDP `Network.emulateNetworkConditions` ficou fora do escopo dos 6 passos.
- **Cipher/sequência por WS** — a entrega foi provada por leitura de DOM sem reload e por `GET /events` (ids crescentes); não foi instrumentado o frame WS bruto.
- **Teclado (Enter envia), foco, contraste, alvos ≥44 px, tema claro, PWA** — fora do escopo da J2 (cubram J1/J3–J6).
- **Retomada com «Carregar eventos anteriores»** (`after`/`limit` com histórico >100) — a mesa tinha <100 eventos (`hasMore:false`), então só o `tail` foi exercitado.

## Limpeza / integridade do repo

- Escrita **só** em `evidencia/beta/` (relatório + `imgs/j2/`). Nenhum arquivo de código alterado; nenhum commit, push ou deploy.
- Scripts/credenciais efêmeros criados **fora** do repo (`%LOCALAPPDATA%/hermes/profiles/beta-tester/cache/scratch/j2-*.json|txt` — links de convite e senhas de teste) — **removidos ao fim** (inventário: `j2-links.json`, `j2-jog1.txt`, `j2-jog2.txt`, `j2-events.json`, `j2-events-jog1.json`).
- `git status --short` → `?? .tmp-p3-pyramid/` (pré-existente do P3, não tocado) + `?? evidencia/beta/` (destino autorizado). **HEAD inalterado:** `892eb2d13da8bdb7f3750acea2c89e9be5387cf9`.

## Inventario de prints (`evidencia/beta/imgs/j2/`)

| Arquivo | Conteúdo |
|---|---|
| `j2-01-entrar-sem-sessao-1280.png` | tela Entrar sem sessão (tentativa anterior) |
| `j2-02-sussurro-visivel-jogador1-1280.png` | **sussurro visível** no destinatário (ZQ-7391) + chat 01/02 |
| `j2-03-rolagem-privada-oculta-jogador1-1280.png` | jogador 1 sem «Falhou»/«Privada» (só Passou) |
| `j2-04-jogador1-feed-antes-reload-1280.png` | jogador 1, feed antes do F5 (1280) |
| `j2-05-sussurro-oculto-jogador2-1280.png` | **sussurro oculto** no jogador 2 (chat02→chat03 adjacentes, 0× ZQ) |
| `j2-06-handout-visivel-jogador1-1280.png` | handout público com trecho no jogador 1 |
| `j2-07-jog1-handout-so-mestre-1280.png` | handout só-mestre: só título, sem link, sem segredo |
| `j2-08-jog1-depois-reload-1280.png` | jogador 1, feed depois do F5 (1280) |
| `j2-09-mestre-feed-1280.png` | mestre: handout só-mestre + Passou + Falhou privada (+ banner em episódio) |
| `j2-10-mestre-antes-reload-1280.png` | mestre antes do F5 (1280) |
| `j2-11-mestre-depois-reload-1280.png` | mestre depois do F5 (1280) |
| `j2-12-mestre-antes-reload-360.png` | mestre antes do F5 (360x800) |
| `j2-13-mestre-depois-reload-360.png` | mestre depois do F5 (360x800) |
| `j2-14-jog1-antes-reload-360.png` | jogador 1 antes do F5 (360x800) |
| `j2-15-jog1-depois-reload-360.png` | jogador 1 depois do F5 (360x800) |
| `j2-16-mestre-sussurro-visivel-1280.png` | mestre vendo o próprio sussurro (remente) |

## RESUMO-J2

- Jornada concluída? **sim**
- **Bloqueador: 0 · Atrito: 2 (BETA-J2-02, BETA-J2-03) · Polimento: 0**
- Os 6 passos executados com 2+ papéis, print por passo, prova de ocultação por DOM/API, reload coberto nos dois papéis nas duas viewports. Repo intacto (HEAD `892eb2d…`), temporários removidos.
