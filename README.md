# Mestral RPG — reconstrução UI-driven (Fase A · UX concluída + Fase B · em andamento)

**Estado atual:** **Fase B em andamento** — Gate 0 aprovado pelo dono (29/12/2026) e Fase A (UX) concluída, com o ajuste do card S (splash da marca) incorporado. A arquitetura da Fase B está fechada em
[`app\docs\fase-b\`](C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b) (`arquitetura.md`, `contrato-api.md`, `modelo-dados.md`, `plano-implementacao.md`, `deploy-fly.md`, `paridade-escopo.md`) e as decisões novas em `decisoes\ADR-0010…ADR-0015`. O código de produção nasce em `app\` (`app\server` + `app\web`) pelos cards B2–B6; o relatório do Gate 0 está em
[`gate-0\relatorio.md`](C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md).

- **O que é:** pacote de UX para reconstruir, do zero e a partir da interface, a mesa online de
  D&D 5e 2024 (SRD 5.2.1) em pt-BR — mestre + jogadores, celular 360×800 primeiro e desktop 1280×720.
- **Regra da reconstrução:** o app original (`C:\Users\jonna\Documents\mestral-rpg-app`) foi lido
  **somente** no servidor / docs permitidos (inventário em `ux\00`), **somente leitura**; a interface
  atual do original (`web\`), designs anteriores e relatórios de terceiros **não** foram consultados.
- **Fase A sem código de produção:** HTMLs autocontidos, offline, sem CDN, sem fontes externas. A Fase B (em andamento) cria o app em `app\` — ver `app\docs\fase-b\`.
- **Remoto:** nenhum. Repositório git local em `main` (ver `CONTRIBUTING.md`).

---

## O que revisar primeiro (ordem recomendada para o dono)

1. **Relatório do Gate 0** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md`
   (o que foi entregue, o que ficou aberto, decisões que precisam de você, pedido de aprovação,
   completude dos 13 itens do briefing e contagens).
2. **Protótipo, nos dois viewports** — abra em **1280×720** e **360×800** (celular primeiro) com o
   comando abaixo; use o botão **Roteiro** (12 paradas) e o painel **Demo** (papel · rede · estado ·
   aparência) para percorrer a noite de jogo: primeiro uso → convite → mesa → ficha → combate →
   biblioteca → caderno → export/import → offline → tema claro. Guia de rotas e do que é simulado:
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md`.
3. **Jornadas e Arquitetura de informação** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md`
   (J01–J16) e `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md`
   (5 abas, matriz GM × jogador, estados, ajuda, medidas 360×800).
4. **Critérios e evidência** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md`
   (AC-001…AC-106 + roteiro P-01…P-64), a revisão crítica
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md`, as correções
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` e os
   prints/validações em `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\`.

### Comando exato para abrir o protótipo

```bash
python3 -m http.server 8123 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/07-prototipo
```

Depois abra: **http://localhost:8123/index.html**

- A porta `8123` é a sugestão do guia; qualquer porta livre serve (troque nos dois lugares).
- Abrir `index.html` direto por `file://` também funciona (nada usa módulos nem `fetch`), mas sirva
  por HTTP para reproduzir o comportamento de produção. Nenhuma requisição de rede é feita ao abrir.
- Primeira abertura: cai em `#/campanhas` com dados de exemplo («Crônicas do Vale»). Para começar do
  zero: barra do protótipo → **Demo → Zerar (primeiro uso)**.

### Outros HTMLs do pacote (cada um tem README próprio)

```bash
# Wireframes lo-fi (58 telas × 2 viewports) — A4
python3 -m http.server 8104 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/04-wireframes
# Design system «Vela e tinta» (tokens, C1–C23, tema claro) — A5/T
python3 -m http.server 8105 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/05-design-system
# Mockups hi-fi (25 telas-chave × 2 viewports = 50 quadros) — A6
python3 -m http.server 8106 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/06-mockups
```

---

## Índice de artefatos (caminhos absolutos)

### Relatório e controle

| Artefato | Caminho absoluto |
|---|---|
| Relatório do Gate 0 (pedido de aprovação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` |
| Convenção de commits / fluxo | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\CONTRIBUTING.md` |
| Log da inicialização do git (card G3) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\git-init-log.md` |

### Fase A — UX (`ux\`)

| Card | Artefato | Caminho absoluto |
|---|---|---|
| A1 | Inventário funcional verificado do original | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` |
| A2 | Pesquisa, personas, princípios e cortes | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` |
| A2 | Jornadas — roteiro de uma noite de jogo (J01–J16) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` |
| A3 | Arquitetura de informação (5 abas, fluxo, ajuda, estados) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` |
| A4 | Wireframes lo-fi anotados (58 telas, incl. S0 splash) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\README.md` |
| A5/T | Design system «Vela e tinta» (tokens, C1–C23, tema claro) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md` |
| A6 | Mockups hi-fi (25 telas × 2 viewports = 50 quadros; S0/S0C splash) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\README.md` |
| A7 | Protótipo funcional navegável (arquivo único; splash real do card S) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md` |
| A8 | Critérios de aceite por tela + roteiro de teste (AC-001…AC-106) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` |
| A10 | Revisão crítica do pacote (19 achados) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md` |
| D | Testes de morte (PV 0) — fluxo e estados | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\10-testes-de-morte.md` |
| D | Vantagem e desvantagem — fluxo e estados | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\11-vantagem-desvantagem.md` |
| S | Splashscreen de abertura (web e mobile) com o símbolo da marca — spec | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md` |

### Decisões (`decisoes\`)

| ADR | Caminho absoluto |
|---|---|
| ADR-0001 · 5 abas | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` |
| ADR-0002 · Ajuda no primeiro uso | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0002-ajuda-primeiro-uso.md` |
| ADR-0003 · Templates de personagem | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0003-templates-de-personagem.md` |
| ADR-0004 · Chat e rolagem ao vivo (+ Emenda A11) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0004-chat-e-rolagem-ao-vivo.md` |
| ADR-0005 · Cortes do «menos é mais» | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0005-cortes-menos-e-mais.md` |
| ADR-0006 · Direção visual «Vela e tinta» | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0006-direcao-visual.md` |
| ADR-0007 · Testes de morte (pendente de ratificação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0007-testes-de-morte.md` |
| ADR-0008 · Vantagem/desvantagem (pendente de ratificação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0008-vantagem-desvantagem.md` |
| ADR-0009 · Tema claro (pendente de ratificação do tom) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0009-tema-claro.md` |

### Evidência e validação (`evidencia\`)

| Artefato | Caminho absoluto |
|---|---|
| Resumo da validação A9 (veredito, falha, NV, teardown) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md` |
| Validação A9 — 1280×720 (104 critérios) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\validacao-1280x720.md` |
| Validação A9 — 360×800 (104 critérios) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\validacao-360x800.md` |
| Prints da validação A9 (58 PNG) — 1280×720 (30) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\screenshots\1280x720\` |
| Prints da validação A9 (58 PNG) — 360×800 (28) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\screenshots\360x800\` |
| Correções pós-revisão A11 (tabela achado → correção → verificação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` |
| Revalidação A11 — medições, roteiro P-05…P-13 e 11 prints | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-revisao\notas.md` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-revisao\` |
| Revalidação do card S — splash nos 2 viewports e 2 temas (11 prints + medições) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash.md` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash\` |

### Fase B — produção (`app\docs\fase-b\`)

| Artefato | Caminho absoluto |
|---|---|
| Arquitetura (C4, componentes, execução, sessão/auth, PWA, backup, health, limites) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` |
| Contrato de API (76 rotas = 70 herdadas + 6 novas, payloads Zod, erros, WS, audiência) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` |
| Modelo de dados (001–012 + migração 013, índices) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` |
| Plano de implementação (B2–B6/BF/BG/BFly/BFin, critérios de pronto, mapa 36 rotas + 404) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\plano-implementacao.md` |
| Deploy Fly + GitHub (fatos lidos do original, sem segredos) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` |
| Paridade de escopo (matriz inicial escopo herdado → tela → rota → teste) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md` |
| ADRs da Fase B (0010 arquitetura · 0011 sessão/auth · 0012 convite logado · 0013 morte · 0014 V/D · 0015 deploy) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010-arquitetura-fase-b.md` … `ADR-0015-deploy-github-fly.md` |

### O que ficou para a Fase B (em andamento)

- **Código de produção em `app\`:** `app\server` (B2, Fastify 5 + SQLite WAL, reuso do servidor original + rotas novas) e `app\web` (B3, React 19 + Vite 8 + PWA sem biblioteca, a partir do protótipo aprovado), seguidos de QA (B4), segurança (B5), gate final (B6), correções (BF), GitHub/Fly (BG/BFly) e relatório final (BFin) — ver `app\docs\fase-b\plano-implementacao.md`.
- **Fora de escopo do produto (ADR-0005):** mapa tático/tabuleiro, áudio/voz/vídeo, dado 3D, push, e-mail/SMTP, multissistema — ver «Propostas futuras» abaixo.
- **Decisões do Gate 0:** registradas em `gate-0\relatorio.md` §3 (ratificações de ADR-0007/0008/0009 e inclusão do aceite de convite com conta existente — ADR-0012).

---

## Contagens resumidas (conferidas no disco em 2026-12-29)

| Item | Número |
|---|---|
| Abas primárias | 5 (Mesa · Ficha · Combate · Caderno · Biblioteca) |
| Telas no protótipo | 36 rotas + 404 |
| Telas nos wireframes | 58 (× 2 viewports = 116 quadros) |
| Telas nos mockups | 25 (× 2 = 50 quadros) |
| ADRs | 15 (ADR-0001…ADR-0009 Fase A + ADR-0010…ADR-0015 Fase B) |
| Critérios de aceite | 106 (AC-001…AC-106) |
| Rotas da API na Fase B | 76 HTTP (70 herdadas + 6 novas) + 1 WS (`/ws`) |
| Achados da revisão A10 | 19 (4 Bloqueador · 9 Atrito · 6 Polimento) — 18 corrigidos, 1 justificado (R-11) |
| Screenshots em `evidencia\` | 80 PNG (58 em `screenshots\` + 11 em `pos-revisao\` + 11 em `pos-splash\`) |
| Itens do briefing | 13 → 4 OK · 9 PARCIAL · 0 FALTA (detalhe no relatório do Gate 0) |

**Gate 0:** **aprovado pelo dono.** O ajuste pedido na aprovação — o **splashscreen** com o símbolo da marca (web e mobile) — está em `ux\12-splashscreen.md`, no DS (C23), nos wireframes (S0), nos mockups (S0/S0C), no protótipo (`#splash`) e em AC-106. **Fase B em andamento:** arquitetura, contrato de API, modelo de dados e plano em `app\docs\fase-b\`; ADRs 0010–0015 em `decisoes\`; código de produção em `app\` (pelos cards B2–B6).

---

## Propostas futuras (fora do escopo, não implementadas)

> Ideias registradas para o dono decidir um dia; **nada** abaixo está no protótipo, no contrato da Fase B nem nos ADRs implementados. Fonte: `gate-0\relatorio.md` §4 e lacunas declaradas em `ux\11`/`ux\00`.

| Proposta | Por que (uma linha) |
|---|---|
| Mapa tático / tabuleiro | exigiria grade, tokens e movimento sincronizado — outro produto; a mesa hoje resolve na narração + Combate (ADR-0005). |
| Áudio / voz / vídeo | chamada de voz/vídeo exige infraestrutura de mídia (SFU/TURN) e moderação; a mesa usa o áudio da call externa. |
| Dado 3D | rolagem é 2D determinística no servidor (ADR-0015 do original); o 3D era decorativo e foi removido. |
| Push notifications (Web Push) | exige VAPID/serviço de push e consentimento; sem isso o feed/WS + badge já avisam quem está no app. |
| E-mail / SMTP | recuperação de senha e convites por e-mail exigem provedor, domínio e tratamento de bounces; hoje o reset é por código do mestre. |
| Multissistema (além de D&D 5e 2024) | dobra catálogo, ficha, regras e QA; o ADR-0014 do original mantém a costura `rulesets/` para o futuro. |
| Rótulo da rolagem («Furtividade») viajar para todos no evento | o evento `roll` não carrega `label`; exigiria campo novo (e migração) para um ganho cosmético no feed. |
| PV próprio para combatente avulso | o modelo não guarda PV em `combatants` (corte 7); o desenho manda vincular a uma ficha. |
| Sair da campanha pelo jogador | só o GM remove membro hoje; permitir saída exige decisão de posse de personagens e de histórico. |
| Redefinição da própria senha pelo GM (fluxo autenticado) | o reset só tem alvo `player`; trocar a própria senha exigiria rota/validação de senha atual. |
| Crônica montada no servidor | hoje é a tela lendo sessões + notas vinculadas; uma rota própria exigiria modelar texto/filtros. |
| Tema claro por usuário no servidor | o tema é preferência do dispositivo (ADR-0009); sincronizar exigiria rota e migração para um gosto local. |
| Impressão / PDF da ficha | não há botão no protótipo; gerar PDF exigiria biblioteca/serviço no servidor. |
| Compartilhar ficha por link | criaria token público de leitura de ficha (privacidade) e rota nova; declarado fora. |
| Upload além do retrato | anexos/imagens exigiriam storage, antivírus, limites e moderação; só o retrato (≤ 2 MiB) foi aprovado. |
| «Última linha usada» fixa no topo da ficha | só o resumo PV/CA/Iniciativa é sticky (A11/R-09); fixar mais linhas reduz a área útil em 360×800. |
| V/D automático por condição (ficha/tracker) | o servidor não cruza condição × rolagem; hoje as condições são pista textual e o controle é manual (ADR-0008/0014). |
| Campo `mode` explícito de vantagem/desvantagem | desnecessário para o resultado (os dois d20 e `kept` já são gravados); mudaria o contrato de `POST /rolls` (ADR-0014). |
| Veredito por CA no servidor (acerto/erro de ataque) | o servidor guarda só o total e o CD; veredito por CA é do cliente — exigiria alvo no payload e regra de ataque. |
| Exportar os binários dos retratos no JSON de campanha | o export v2 leva só a referência (`mime/size/sha256`); embutir arquivos mudaria o formato e o limite de 8 MiB. |
| Migrar os dados do volume Fly antigo (`/data/mestral.db`) para o banco novo | o deploy usa `/data/fase-b/` sem tocar no antigo; migrar exige decisão do dono e script próprio. |
| Gerenciar sessões ativas / dispositivos por usuário | não há tela nem rota; hoje a saída revoga a sessão e o reset derruba as antigas. |
| Splash nativo do SO no PWA instalado | o splash in-app (`ux\12`) é o aprovado; o nativo depende de manifest/ícones e do comportamento de cada SO (NV). |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` · `contrato-api.md` · `modelo-dados.md` · `plano-implementacao.md` · `deploy-fly.md` · `paridade-escopo.md`
  → arquitetura, contrato de API (76 rotas), modelo de dados (migração 013), plano (B2–BFin), deploy Fly/GitHub e matriz de paridade da Fase B.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010-arquitetura-fase-b.md` … `ADR-0015-deploy-github-fly.md`
  → decisões da Fase B; ADR-0007/0008/0009 emendados com a ratificação do Gate 0 (29/12/2026).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md`
  → relatório de fechamento do Gate 0: entregas A1–A11, abertos, decisões do dono, fora de escopo, completude dos 13 itens, contagens e higiene.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md`
  → rotas, painel Demo, Roteiro de 12 paradas, o que é simulado × real, comando de abertura, splash real e correções do A11.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md`
  → régua de aceite (AC-001…AC-106), métodos de medição, roteiro P-01…P-64, gate de prova da Fase B.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md`
  → achados R-01…R-19 e lacunas; origem das correções do A11.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md`
  → o que mudou após a revisão, com medição e status de cada achado.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md`
  → veredito da validação A9, FALHA-1, lista de NÃO VERIFICÁVEIS e teardown.
