# P4/C · Beta pass em produção — pirâmide de evidências (consolidado)

- **App:** https://mestral-rpg.fly.dev · **Data:** 2026-12-30 · **Viewports:** 1280×720 e 360×800 (CDP sobre navegador real)
- **Personas:** Mestre (login do cofre «Mestral-RPG», senha nunca impressa) · Jogador convidado por link · Visitante sem sessão (prévia de convite)
- **Entrada:** [relatorio-beta.md](relatorio-beta.md) — tabela consolidada (jornada/passo/esperado/visto/print/gravidade/impacto) + limitações agregadas

## Sumário executivo (1 tela — detalhe no relatório)

**Veredito: NÃO LIBERAR para mesa real sem tratar os bloqueadores de conexão/offline.** O miolo de jogo está provado em produção (ficha, rolagem, combate desktop, privacidade por papel, retomada pós-F5, fila offline sem reload); os bloqueios concentram-se em estado de conexão, boot offline a frio e um clique mobile a confirmar em aparelho físico.

| | Bloqueador | Atrito | Polimento |
|---|---|---|---|
| J1 setup/convite/ficha | 1 | 2 | 2 |
| J2 mesa ao vivo | 0 | 2 | 0 |
| J3 ficha→rolagem→combate | 1 | 3 | 1 |
| J4 catálogo/notas/crônica/export | 0 | 3 | 1 |
| J5 tema/splash/PWA/privacidade | 2 | 3 | 3 |
| **Total produto** | **4** | **13** | **7** |

Top-3 graves: **BETA-J1-03** teto WS 4408 derruba Convites/escritas do mestre · **BETA-J5-01** «Sem conexão» espúrio trava nota/convite com rede saudável · **BETA-J5-02** reload offline a frio não abre a mesa (splash preso + login «não configurada»).

## Camadas

- **L1 Sumário:** [relatorio-beta.md](relatorio-beta.md) · versão parcial pública anterior em [01-summary/resumo-beta.md](01-summary/resumo-beta.md) (histórico, abaixo)
- **L2 Análise — as 5 jornadas:**
  - [J1 · setup do mestre, convite (prévia/copiar/revogar/gerar de novo), visitante e ficha 5e 2024](jornadas/j1-setup-convite-ficha.md) — parcial: UI de convite bloqueada pelo gate WS; 4 estados provados no servidor
  - [J2 · mesa ao vivo (chat, sussurro, handout, CD, privada, retomada F5)](jornadas/j2-mesa-ao-vivo.md) — concluída; prova de ocultação por DOM/API nos 3 contextos
  - [J3 · ficha → rolagem V/D → combate com teste de morte (3×3)](jornadas/j3-ficha-rolagem-combate.md) — concluída no desktop; início de combate em 360 bloqueado em emulação (confirmar em device)
  - [J4 · catálogo/NPC por campos, notas gm_only × públicas, sessões/crônica, export→import](jornadas/j4-catalogo-notas-cronica-export.md) — concluída; import sempre cria campanha nova (por desenho)
  - [J5 · tema claro, splash, PWA/offline, privacidade por papel](jornadas/j5-tema-splash-pwa-privacidade.md) — parcial: fila ok sem reload; reload offline e banner espúrio bloqueadores
  - Análise parcial pública anterior: [02-analysis/cenarios-e-achados.md](02-analysis/cenarios-e-achados.md) (histórico)
- **L3 Dossiê:** prints em `imgs/` (13 públicos + `j1` 17, `j2` 16, `j3` 26, `j4` 17, `j5` 20); notas de campo do parcial em [03-dossiers/notas-de-campo.md](03-dossiers/notas-de-campo.md)

## Achados por gravidade (prints por link relativo)

### Bloqueadores (4)
- **BETA-J1-03** — teto WS `4408 too_many_connections` (≥5 sockets da conta/IP) deixa o mestre em «Sem conexão» permanente: Convites (gerar/copiar/revogar pela UI), ajustes e escritas indisponíveis com HTTP 200. [gate offline](imgs/j1/j1-05-convites-offline-mestre.png) · [lista](imgs/j1/j1-03-convites-lista-mestre.png)
- **J3-03** — «Rolar iniciativas e começar» não recebe toque/Enter em 360×800 (clique cai no título); 1280 ok. **Não confirmado em aparelho físico** — pode ser artefato CDP. [j3-22](imgs/j3/j3-22-iniciar-combate-360.png)
- **BETA-J5-01** — «Sem conexão» espúrio online trava Salvar nota e Gerar convite; 1 link de convite perdido e revogado. [banner/fila](imgs/j5/j5-03-offline-fila-1280.png) · [convites](imgs/j5/j5-06-mestre-convites-1280.png)
- **BETA-J5-02** — reload offline a frio: splash preso + `/entrar` «A mesa ainda não foi configurada». [j5-20](imgs/j5/j5-20-offline-reload-frio-splash-1280.png)

### Atritos (13)
- **BETA-J1-04** tela offline de Convites some com a lista · **BETA-J1-06** só 4 antecedentes no template — [ficha](imgs/j1/j1-09-ficha-desktop.png)
- **BETA-J2-02** ~4 min «Sem conexão» com health 200, Salvar desabilitado, envio «offline» entregue sem fila — [feed](imgs/j2/j2-09-mestre-feed-1280.png) · **BETA-J2-03** sessões caem p/ login 6+× (causa não isolada; sem print dedicado)
- **J3-01** V+D não se cancela na UI (segmented exclusivo) — [V](imgs/j3/j3-02-vantagem-percepcao.png) · **J3-02** Morta continua recebendo teste — [morta](imgs/j3/j3-08-kael-morto-dano-massivo.png) · **J3-04** curar Morta ressuscita sem confirmação — [cura](imgs/j3/j3-14-seraphine-curada-3-8.png)
- **BETA-J4-01** monstro guardado abre sem CA/PV/atributos · **BETA-J4-03** «Sem conexão» recorrente desabilita salvar sessão · **BETA-J4-04** import sempre cria campanha nova — [importada](imgs/j4/j4-09-gm-importada-npcs-1280.png)
- **BETA-J5-03** instalação PWA não concluída no harness (instalável ok) — [banner](imgs/j5/j5-01-mestre-mesa-claro-1280.png) · **BETA-J5-04** Aparência atrás do login — [ajuda](imgs/j5/j5-07-mestre-ajuda-claro-1280.png) · **BETA-J5-05** banner sem ação de reconexão

### Polimentos (7) + fora de contagem
- **BETA-J1-01** logout só no menu da conta · **BETA-J1-02** `/redefinir-senha` sem recuperação deslogado — [tela](imgs/j1/j1-01c-redefinir-senha.png)
- **J3-05** painel de combate sem conta da iniciativa — [ordem](imgs/j3/j3-04-combate-ordem-iniciativa.png)
- **BETA-J4-02** etiquetas coladas na projeção — [npc](imgs/j4/j4-11-jogador-npc-mesa-1280.png)
- **BETA-J5-06** splash sem indicador no frame — [splash](imgs/j5/j5-02-splash-1280.png) · **BETA-J5-07** tema reverteu 1× após re-login (frame único) · **BETA-J5-08** barra inferior sobre Ajuda em 1 frame (não reproduzido)
- Fora das contagens de produto: **BETA-J1-05** (token truncado em log da ferramenta — harness) e **BETA-J2-01** (cofre vazio no P4 → resolvido nas Jornadas).

## Verificações positivas (resumo; detalhe no relatório)
Privacidade por papel sem vazamento nos 3 papéis (sussurro/handout/privada/gm_only/NPC por campos/visitante) · retomada pós-F5 idêntica sem duplicatas nos 2 papéis/viewports · tema claro persistente (reload+aba) · fila offline sem reload drenando 1× (2 ciclos) · installability `[]` · ficha 5e 2024 coerente · export v2→import íntegro e idempotente.

## Histórico — parcial público BETA-01..06 (preservado do P4, 1ª/2ª tentativa)

> Estado da época: superfície pública exercitada; **jornadas autenticadas não executadas** porque o cofre do perfil `beta-tester` retornava `items=[]` (hoje resolvido: login do cofre entregou o item e J1–J5 rodaram autenticadas). Texto preservado como histórico; `BETA-01` está resolvido em produção para visitante novo (`setupRequired:false`, print `imgs/13`).

| ID | Sev. | Título | Evidência |
|---|---|---|---|
| BETA-01 | Bloqueador | Setup resolvido em prod; cofre do perfil vazio (capability da época) | [setup](imgs/01-setup-1280-vazio.png) · [pós-setup](imgs/13-entrar-pos-setup-1280.png) |
| BETA-02 | Atrito | Foco azul `rgb(155,212,255)` fora da marca (visível) | [setup](imgs/01-setup-1280-vazio.png) · [entrar](imgs/02-entrar-1280.png) |
| BETA-03 | Atrito | Splash offline sem feedback legível no frame | [offline](imgs/11-offline-entrar-1280.png) |
| BETA-04 | Polimento (resolvido) | «0 USUÁRIOS» exposto na 1ª passagem; hoje ausente | [setup](imgs/01-setup-1280-vazio.png) · [pós-setup](imgs/13-entrar-pos-setup-1280.png) |
| BETA-05 | Polimento | Alvo «Entrar» <44px de altura plena | [entrar 360](imgs/08-entrar-360.png) |
| BETA-06 | Polimento | Grande vazio inferior (setup/login) | [setup 360](imgs/07-setup-360.png) |

Superfície pública OK na época: validação de setup PT-BR sem overflow nos 2 viewports, convite inválido honesto sem vazar mesa ([03](imgs/03-convite-invalido-1280.png)), 404 com saída ([05](imgs/05-404-1280.png)), licença SRD completa ([04](imgs/04-licenca-1280.png)). Detalhe: [02-analysis/cenarios-e-achados.md](02-analysis/cenarios-e-achados.md) · [03-dossiers/notas-de-campo.md](03-dossiers/notas-de-campo.md).

## Higiene / limpeza
- Saída de `git status --porcelain` registrada na consolidação (antes do commit): `?? .tmp-p3-pyramid/` (pré-existente P3, não tocado) + `?? evidencia/beta/` (destino autorizado). HEAD no início da consolidação: `892eb2d13da8bdb7f3750acea2c89e9be5387cf9`; `origin/main` = `cfaf0de…` (≠ HEAD local, ahead by 2) — por isso **commit local sem push** (ver relatório do card).
- Nenhum script temporário remanescente: busca por `*.py/*.js/*.sh/*tmp*` em `evidencia/beta/` vazia; scratch do perfil esvaziado na consolidação (`j4-player-creds.json` removido; demais temporários das jornadas já removidos por cada jornada). Sessões de navegador descartáveis.
- Escrita só em `evidencia/beta/`; nenhum código de produto alterado; prints conferidos (todos os citados existem).

## Reteste pós-correções (Q4 · 2026-12-31 · release v12 / auth v2)

Reteste de usuário real em produção (`mestral-rpg.fly.dev`; `mestral-rpg.com.br` é o mesmo app — login autenticado na origem do cofre, ver `BETA-RT-01`): campanha `BETA-RT reteste pos-correcoes`, ficha Kael-RT, temas escuro/claro, 1280×720 e 360×800 (CDP), offline por CDP. Relatório completo: [reteste.md](reteste.md) (prints em [reteste/](reteste/)).

| Classe | Corrigidos | FALHA | NV |
|---|---|---|---|
| Bloqueador | **4/4** | 0 | 0 |
| Atrito | **10/13** | 0 (+2 novos) | 2 (J2-03 sem reprodução, J5-03 ambiente) |
| Polimento | 4/7 confirmados | 0 | 3 justificados/sem reprodução |

Achados novos: **BETA-RT-01** (cofre não preenche no domínio canônico — fricção de teste) · **BETA-RT-02** (reimportar o mesmo export reexportado duplica em vez de dedupar). Não verificáveis (caixa real/Google real/exclusão real/4408 em prod): 6 itens detalhados no relatório. Histórico acima preservado.

SOURCES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\relatorio-beta.md -> tabela consolidada, verificações positivas, limitações agregadas, veredito
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\jornadas\j1-setup-convite-ficha.md -> J1: login/campanha/convite/visitante/ficha/edit-persistência
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\jornadas\j2-mesa-ao-vivo.md -> J2: chat/sussurro/handout/CD/privada/F5 nos 3 contextos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\jornadas\j3-ficha-rolagem-combate.md -> J3: perícia/V-D/combate/condição/PV0/teste de morte 3×3
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\jornadas\j4-catalogo-notas-cronica-export.md -> J4: catálogo/filtro/NPC por campos/gm_only/sessões/export-import
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\jornadas\j5-tema-splash-pwa-privacidade.md -> J5: tema/splash/PWA/fila/privacidade por papel
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\02-analysis\cenarios-e-achados.md -> histórico público BETA-01..06 (parcial P4)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\03-dossiers\notas-de-campo.md -> medições DOM do parcial público
