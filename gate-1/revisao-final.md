# Gate final da Fase B — revisão do app reconstruído (B6)

- **Card:** B6 · **Data:** 2026-12-29 · **Revisor:** reviewer (gate final, sem editar código de outros)
- **Base lida:** `gate-0\relatorio.md`; `decisoes\ADR-0001..0015` (foco 0010–0015); `ux\00..12` (inventário, jornadas, arquitetura de informação, wireframes, DS, mockups, protótipo, critérios, revisão crítica, morte, V/D, splash); `app\docs\fase-b\` (arquitetura, contrato-api, modelo-dados, plano, paridade-escopo, paridade-final, seguranca, implementacao-servidor, implementacao-web, deploy-fly); `evidencia\fase-b\` (resumo-validacao B4, paridade-relatorio, screenshots); código em `app\server\` e `app\web\`. Original `mestral-rpg-app` **não** foi lido em `web\` (proibido) — só o permitido teria sido, e esta revisão não precisou abrir o original além do que B1/B2/B5 já citaram.
- **Método:** suítes e build rodados por mim; servidor local em porta efêmera 3229 com DB temporário em scratch (fora do projeto), harness Playwright reaproveitado do B4 (fora do projeto, em scratch do perfil reviewer) nos dois viewports; probes HTTP/WS por API para isolar servidor × web; prints conferidos visualmente. Servidor encerrado e DB temporário removido ao fim (§8).

---

## 1 · Veredito

**REPROVADO** — o app está visualmente fiel ao protótipo e as suítes estão verdes, mas há 2 bloqueadores provados no código/execução (tomada de conta via reset delegado, S-01; reimport de export com `death_save` quebrado, F7) e as linhas de aceite F1–F4 (sussurro/handout ao jogador, Caderno, NPC da mesa) **não têm evidência e2e válida** — o harness B4/B6 tem confoundos que invalidam a prova nos dois sentidos (detalhe em R2-03).

Contagens: **3 Bloqueador · 7 Atrito · 7 Polimento** (R2-01…R2-17, §7). Correções cabem aos cards **BF** (backend) e **FF** (frontend), já criados como filhos deste gate.

## 2 · Pergunta-chave: o construído corresponde ao protótipo aprovado (sem redesenho)?

**Sim, visual e estruturalmente — sem redesenho detectado.** Conferi no app real (prints meus, 1280×720 e 360×800) contra `ux\06-mockups\` e `ux\07-prototipo\`:

| Tela conferida | Evidência |
|---|---|
| Splash / Entrar (cold start) | print `01-splash-ou-entrar` nos dois viewports; splash 1×/sessão some sozinho (`visto=1`) |
| Minhas campanhas | `02-campanhas-mestre` — lista, criar, importar |
| Mesa (feed + compositor 2 linhas, filtro, presença) | `03..07` — «Para: a mesa», `1d20`, **Rolar** amarela única primária, CD, Privada; dock inferior no 360, abas no topo no 1280 |
| Ficha: template novo (5 escolhas) e folha rolável | `08-template-mestre`, `09-folha-mestre` — selos Calculado, rolagens da folha |
| Combate (+ iniciar) | `12-combate-ativo`, `13-combate-turno-caido`, `14-combate-encerrado` |
| Caderno (lista/editor) | `15-nota-gm-only` + leitor nas checagens do jogador |
| Biblioteca: catálogo/registro, Minha biblioteca, NPCs da mesa | `17-catalogo-registro`, `18-minha-biblioteca`, `19-npc-compartilhar` |
| Convites (prévia pública → aceitar) / Campanha-ajustes (export) | `20-convites-gerado`, `21-ajustes-export`, `22-convite-previa-jogador` |
| Ajuda + tema claro / 404 | checagens AC-016/024/103 nos dois viewports |
| Papel jogador (Mesa, Caderno, ficha alheia) | `23-mesa-jogador1`, `24-…-privacidade`, `25-caderno-jogador` (1280 completo; 360 parcial, §6) |

Conferência de código coerente com o visual: `app\web\src\styles\ds.css`/`app.css` declaram cópia literal do DS/protótipo (`implementacao-web.md`), o roteador próprio lista as 36 rotas + 404 (`app\web\src\router.js`), e os componentes (`Compositor.jsx`, `feed.jsx`, `Shells.jsx`) reproduzem as 5 abas (ADR-0001), compositor em 2 linhas (ADR-0004), contador 3×3 e selos. **As divergências encontradas são funcionais/de contrato, não de redesenho** — nenhuma tela foi redesenhada em relação ao aprovado.

## 3 · Arquitetura × ADRs (0010–0015) e contrato

| ADR / contrato | Conformidade | Desvio |
|---|---|---|
| **0010** monorepo `app\` workspaces, reuso do servidor, router próprio History, PWA sem biblioteca, servidor serve a SPA | Conforme: `app\package.json` workspaces, lock único, `STATIC_DIR` → `app\web\dist` (`config.js:36`), SW próprio, migrações 001–013 | — |
| **0011** sessão opaca httpOnly/SameSite/Secure 30 d, CSRF SameSite+Origin, sem CORS, logs sem segredos | Conforme no essencial (`auth.js`, hook global em `app.js`, conferir B5 §4) | S-09: schemas não-estritos em algumas rotas aceitam chave extra (contrato §1 promete 400) → R2-12 |
| **0012** `POST /invites/:token/join` idempotente, sem evento, sem migration | Conforme: rota existe, `alreadyMember` provado por mim (200 duas vezes seguidas, probe5) | E2e «outra mesa até o fim» segue PARCIAL (paridade-final linha 4) → R2-03 |
| **0013** morte: DTO `deathState/deathSaves`, `/hp`, `/death-save`, `/death-state`, `/skip-turn`, evento `death_save`, migração 013 | Servidor conforme e provado por API (`dying` com dano = PV atual; skip 200; death-save 201 — probe4/probe5) | **F7:** o enum de import não inclui `death_save` → R2-02. UI do turno do caído existe no código (`Combate.jsx:27,133-141`) mas sem prova e2e determinística → R2-10 |
| **0014** V/D por expressão `2d20kh1/kl1`, sem campo `mode`, selo derivado de `keep/kept` | Conforme: `mode` → 400 em teste; cartão com descartado no feed (AC-076 OK nos dois viewports) | — |
| **0015** deploy GitHub/Fly (`app\Dockerfile`, `fly.toml`, workflows na raiz, volume `/data/fase-b`) | **Não verificável neste gate:** nenhum desses artefatos existe no HEAD (`app\Dockerfile`, `app\fly.toml`, `.github\workflows\` ausentes) e o repo local não tem remote | Confirmar se BG/BFly são cards posteriores ao gate; se a Fase B prometia esses arquivos já, vira achado para o card de deploy (§8) |
| **Contrato** 76 rotas + WS; idempotência escopada por dono | 76 rotas provadas por `contrato-rotas.test.js` (verde na suíte) | **S-03:** `POST /campaigns` e `/campaigns/import` buscam idempotência só por `request_id` global → R2-04 (reproduzido) |

Desvios **justificados** (registrados nos docs de implementação): módulos novos `death.js`/`hp.js`, 4 rotas novas (join, hp, death-save, death-state, skip-turn = 5 contando o DELETE de retrato), migração 013 única. Nenhum desvio de arquitetura além dos 3 acima.

## 4 · Paridade (`paridade-final.md`)

A matriz tem **23 linhas** e cobre o pedido: escopo herdado (acesso…licença) **+** teste de morte (linha 11) **+** V/D (7) **+** tema claro (18) **+** splash (19) **+** convite-logado (4) **+** retrato (16). Cada linha nomeia tela, rota de API e teste — boa rastreabilidade.

Problemas:

1. **Resumo contraditório:** o parágrafo final diz primeiro «OK 13 · PARCIAL 6 · FALHA 3 · SEM TESTE 1» e logo depois «Contagem fina: … PARCIAL=5; FALHA=4». A contagem fina bate com a tabela (FALHA = 11, 13, 14, 15); a primeira frase está errada. → R2-16.
2. **Linha 16 (retrato) sem teste e2e:** declarado `SEM TESTE` com motivo (seletor do SO). Servidor coberto (`join-portrait.test.js`) e meu probe5 provou upload por API (201 com campo `image`; campo errado → 400), mas a UI nunca foi dirigida de ponta a ponta. FF deve dirigir com `setInputFiles`.
3. **Linhas 4, 5, 10, 11, 13, 14, 20, 21 dependem do e2e B4** — e o e2e tem confoundos (§6/R2-03): as falhas F1–F4 **não** se sustentam como prova de bug do app, mas também não há prova válida de aceite. Status honesto hoje: **evidência inválida**, não OK nem FALHA atribuída.
4. Suítes citadas (98 + 88) conferem com a minha execução (§6) — a matriz não inventa números de teste unitário/integração.

## 5 · Segurança (achados S-\* do B5)

**Nenhum S-\* foi corrigido ainda** — o B5 foi revisão (só documento) e as correções são justamente os cards BF/FF filhos deste gate. Estado por achado (código conferido por mim; S-03 e F7 com PoC executado):

| S-\* | Classe B5 | Aberto para | Evidência B6 |
|---|---|---|---|
| S-01 reset delegado → tomada de conta global | Bloqueador | **BF** | `password-reset.route.js:50-77,79-103` gera para `player` da mesa e consome com senha de quem chama; papel é por campanha, conta é global → **R2-01** |
| S-02 outbox global entre contas | Atrito | **FF** | `outbox.js:5` chave única sem `userId`; 401 não limpa fila → **R2-06** |
| S-03 idempotência sem escopo de dono | Atrito | **BF** | `campaigns.route.js:59-65`, `transfer.route.js:61-67`; **reproduzido:** GM com `requestId` do J1 recebeu a campanha do J1 (200) → **R2-04** |
| S-04 import cria membership por e-mail sem consentimento (+ oráculo) | Atrito | **BF** | `transfer/import.js:87-118` insere `player`; `summary.members` conta existentes (`import.js:364`) → **R2-05** |
| S-05 health/metrics públicos com probe de escrita | Atrito | **BF** | `health.route.js:298,306` públicas; probe faz I/O + `BEGIN IMMEDIATE` por chamada → **R2-07** |
| S-06 sem teto de sockets WS | Atrito | **BF** | `ws.js` só limita mensagens/s e backpressure; sem cap por usuário/IP → **R2-08** |
| S-07 cache/outbox sobrevivem ao 401 | Polimento | **FF** | handler 401 não limpa (logout limpa) → **R2-14** |
| S-08 contrato diz «6 chars», código emite 43 | Polimento | **BF** (docs) | `password-reset.js` base64url 32 B; docs desatualizados → **R2-11** |
| S-09 Zod não-estrito aceita chave extra | Polimento | **BF** | `auth.route.js`, `campaigns.route.js` etc. com `z.object` → **R2-12** |
| S-10 import resolve retrato por fingerprint global | Polimento | **BF** | `import.js:126-132` sem escopo de campanha/dono → **R2-13** |

O restante da superfície foi bem avaliado no B5 (matriz das 76 rotas + WS sem divergência de autorização; `npm audit` 0 vulnerabilidades segundo o B5 — **não reexecutei o audit** neste gate, ver §8).

## 6 · Qualidade — o que eu rodei (números reais)

| Execução | Resultado |
|---|---|
| `npm test` em `app\server` (node v22.22.3, npm 10.9.8) | **17 arquivos · 98/98 testes verdes** (3,22 s) |
| `npm test` em `app\web` | **8 arquivos · 88/88 testes verdes** (2,89 s) |
| `npm run build` em `app\` | OK — JS 501,84 kB (gzip 135,85 kB) **com aviso de chunk > 500 kB**; CSS 87,85 kB; SW com precache de 10 arquivos |
| E2e Playwright (harness B4 adaptado, fora do projeto) 1280×720 | **55 OK · 9 FALHA · 1 NV em 65 checagens** — mesma contagem do B4 (falhas: AC-085 turno do caído, AC-089 handout, AC-045/047 jogador, AC-046 Caderno×2, AC-094/048 NPC, AC-014 Esc-foco) |
| E2e 360×800 (1ª corrida) | travou no combate reusado do probe (botão de iniciar ausente) — artefato de reuso de DB |
| E2e 360×800 (2ª corrida, combate encerrado antes) | parcial: **AC-085 passou** (banner/pular), mas o aceite do jogador falhou porque `jogador-ui@b6.test` já existia da corrida 1280 (409) e o harness caiu no login → 360 incompleto nas checagens de jogador; **novo sinal:** contraste da Mesa no 360 reprovou (`Mestre Lira B4` 3,57 < 4,5; no 1280 o mínimo foi 4,50) → R2-15 |
| Probes por API (fora do projeto) | sussurro/handout/nota pública **chegam ao J1 pela API** (tail e `after=0`); `/join` idempotente 200; retrato 201; `/hp` dano=PV → `dying`; `skip-turn` 200; `death-save` 201; **reimport com `death_save` → 400, sem ele → 201**; **S-03 reproduzido** |

Fluxos críticos, síntese honesta:

- **Feed/rolagem:** OK nos dois viewports (1 gesto, CD/veredito, inválida legível, privada só GM, filtro, V/D com descartado, offline fila→reconexão sem duplicar).
- **Combate/morte:** fora de combate OK (Caída→Estável→Caída→cura); no servidor, caminho `dying` provado por API; na UI, banner/código existem e uma corrida 360 passou — mas a prova e2e é não-determinística (dano massivo 999 → `dead`, ordem de iniciativa) → R2-10.
- **Ficha/template:** OK (5 escolhas GM e jogador, folha jogável, selos, leitura alheia sem editar).
- **Privacidade por papel:** no servidor, provado (probe2: J1 não vê nota `gm_only` nem rolagem `gm`; par do sussurro vê). Na UI do jogador, inconclusivo pelo harness → R2-03.
- **Offline/PWA:** fila e reconexão OK no e2e; manifest/SW cobertos por teste; instalação pelo SO não verificada.
- **Acessibilidade:** sem overflow horizontal nas rotas varridas (1280: 15 rotas; 360: até a interrupção), alvos ≥ 44 px, skip-link é o 1º Tab, tema claro por teclado persiste, contraste AA nas telas medidas — **exceto** Esc sem devolver foco (F6, reproduzido) e o contraste do nome de participante no 360 (R2-15). Sem leitor de tela real (§8).

## 7 · Achados R2

Formato: severidade · card · onde · o que está errado → correção mínima.

### Bloqueadores

**R2-01 · Bloqueador · BF — S-01: reset de senha delegado permite tomada de conta global.**
Onde: `app\server\src\routes\password-reset.route.js:50-77,79-103` (+ `password-reset.js`). O GM gera token para um `player` da própria mesa e **o mesmo ator pode consumi-lo** com senha própria na rota pública, ganhando sessão da vítima — que pode ser GM em outra campanha (papel é por campanha; conta é global). Correção mínima: troca de senha só autenticada do próprio usuário (`POST /api/auth/change-password` com senha atual) ou confirmação dentro da sessão do alvo; nunca quem gera consome. Mitigação parcial imediata: bloquear alvo com papel `gm` em qualquer campanha.

**R2-02 · Bloqueador · BF — F7: export não pode ser reimportado quando contém `death_save`.**
Onde: `app\server\src\transfer\schema.js:148` — `eventSchema.type` sem `'death_save'` (tipo criado pela migração 013/ADR-0013). Reproduzi: reimport do próprio export (15 eventos, incl. `death_save`) → `400 invalid_input`; sem `death_save` → `201`. Backup/restore da mesa quebra exatamente no fluxo de morte. Correção mínima: incluir `death_save` no enum (e validar o payload mínimo) + teste de round-trip export→import com evento de morte presente.

**R2-03 · Bloqueador · FF — F1–F4 sem evidência válida de aceite (sussurro/handout ao jogador, Caderno, NPC da mesa).**
Onde: telas Mesa/Caderno/Biblioteca do jogador × harness e2e. O e2e B4/B6 falha nessas linhas, **mas** meus probes por API provam que o servidor entrega certo (J1 recebe sussurro do par, handout com trecho, nota pública na lista; `privateNotes` fora). Os confoundos do harness: (a) o sussurro de teste foi endereçado ao «Jogador Um» pré-criado via API, e quem lê a Mesa na UI é outro usuário («Jogador Um UI») — que **não deve** ver esse sussurro; (b) a nota «pública» do roteiro permaneceu `gm_only` no banco (seletor «Quem vê» não aplicado), logo Caderno vazio para o jogador estava **correto** e o botão clicado era o de «só o título»; (c) compartilhar NPC marcava checkbox via `.check()` sem acionar o estado React. Ou seja: nem posso aprovar (sem prova válida) nem atribuir o bug ao app. Correção mínima (FF): corrigir o harness (sussurro para o próprio usuário da UI; assertir via API que a nota está `public` antes do handout; compartilhar via clique no `<label>` ou seed por API) e reexecutar nos dois viewports; se então a UI falhar, corrigir `feed.jsx`/`Caderno.jsx`/`Biblioteca.jsx` no mesmo card.

### Atritos

**R2-04 · Atrito · BF — S-03: idempotência de campanhas/import sem escopo de dono.** `campaigns.route.js:59-65`, `transfer.route.js:61-67`, índice global em `010-request-idempotency.sql:9`. Reproduzido: `POST /campaigns` do GM com `requestId` do J1 devolveu a campanha do J1 (200). Correção: filtrar por participação do chamador (`JOIN memberships … user_id = ?`) nas duas rotas.

**R2-05 · Atrito · BF — S-04: import cria membership por e-mail sem consentimento e vaza oráculo.** `transfer\import.js:87-118,364`. Qualquer autenticado importa JSON com e-mails de terceiros e vira membro deles; `summary.members` revela quais têm conta. Correção: não inserir memberships de terceiros no import (importador é o único GM; `ownerEmail` só mapeia quem já é membro) e remover/neutralizar a contagem no summary.

**R2-06 · Atrito · FF — S-02: outbox offline global, sem escopo de conta.** `app\web\src\outbox.js:5` (`mestral:outbox:v1`), dreno sem checar `autorId` (`CampaignContext.jsx:215-216` só compara campanha). Numa sessão expirada, item de A pode subir com cookie de B. Correção: chave por usuário + descartar item de outro `autorId` no dreno + limpar fila também no caminho 401.

**R2-07 · Atrito · BF — S-05: `/api/health` e `/api/metrics` públicos executando I/O e lock por chamada.** `health.route.js:23-53,298-310`; limitador só cobre escritas. Correção: resposta de health cacheada por alguns segundos e/ou token de sonda, limite por IP também nesses GETs.

**R2-08 · Atrito · BF — S-06: sem teto de conexões WS por usuário/IP.** `ws.js` valida cookie/Origin e limita mensagens, mas não o número de sockets. Correção: cap de sockets por usuário/sessão/IP no handshake (fechar excedente com código próprio).

**R2-09 · Atrito · FF — F6: Esc fecha o diálogo sem devolver o foco ao gatilho.** `app\web\src\components\ui.jsx:251-283` — o comentário promete «foco volta ao gatilho», mas o `Dialogo` nunca guarda o elemento disparador; após Esc, `document.activeElement` volta ao `body` (reproduzido no e2e). Correção: guardar `document.activeElement` ao abrir e restaurá-lo no `onClose`/cleanup.

**R2-10 · Atrito · FF — prova e2e do turno do caído não-determinística.** O roteiro aplica dano massivo (999 → `dead`, não `dying`) e depende da ordem de iniciativa; numa corrida falhou, noutra (360) passou. Servidor provado por API (probe4/5). Correção: no harness, curar antes, aplicar dano = PV atual, avançar até o turno do caído e assertir banner + `skip-turn`/`death-save` — ou aceitar o teste de servidor + componente como evidência e baixar a linha 11 para PARCIAL honesto.

### Polimentos

**R2-11 · Polimento · BF (docs) — S-08:** contrato/ADR-0011/arquitetura dizem «código de 6 chars»; a implementação emite token base64url de 43 chars (`password-reset.js`). Atualizar os três textos (a implementação é a mais forte).

**R2-12 · Polimento · BF — S-09:** trocar `z.object` por `.strict()`/`.strictObject()` nas rotas ainda não-estritas (`auth.route.js:16-25`, `campaigns.route.js:11-23` etc.) ou registrar a exceção no contrato §1.

**R2-13 · Polimento · BF — S-10:** restringir `findUploadByFingerprint` (`import.js:126-132`) a uploads do próprio usuário/campanhas dele.

**R2-14 · Polimento · FF — S-07:** no handler de 401 (`AuthContext.jsx`), executar a mesma limpeza do logout (cache local + fila + `CLEAR_CACHES`); persistir escopo do SW ou não cachear API com escopo `anon`.

**R2-15 · Polimento · FF — contraste do nome de participante no 360:** minha medição no 360×800 achou 3,57:1 (< 4,5) para «Mestre Lira B4» no feed da Mesa (no 1280 o mínimo foi 4,50, a um passo do limite). A cor vem de `corDe` (`ui.jsx:38-42`) por hash do id — alguma cor da paleta fica ilegível em corpo pequeno. Correção: escurecer/clarear o token mais fraco ou usar a cor só como borda/avatar, com texto em cor de AA garantido.

**R2-16 · Polimento · BF (docs) — resumo contraditório da paridade-final** (§4.1): corrigir a primeira frase para a contagem fina (OK 13 · PARCIAL 5 · FALHA 4 · SEM TESTE 1).

**R2-17 · Polimento · FF — chunk JS > 500 kB sem code-splitting:** build emite 501,84 kB (gzip 135,85 kB) com warning do Vite. Não bloqueia (mesa pequena, PWA cacheia), mas `dynamic import()` por rota reduziria o cold start no 360. Opcional neste ciclo.

## 8 · O que não verifiquei (e por quê)

- **Leitor de tela real, aparelho físico (teclado virtual, `safe-area`/notch), Safari/Firefox, zoom 200%, alto contraste do Windows** — sem esse ambiente neste card; só DOM/aria/teclado em Chromium headless (mesma limitação herdada do A9/R-11).
- **Instalação PWA pelo SO e upload/import pelos seletores de arquivo do SO na UI** — `input[type=file]` dirigido só por API/teste; o prompt de instalação não foi exercitado.
- **PoC dinâmico de S-01, S-04, S-05, S-06** — revisão estática de código (B5) + conferência minhas das linhas; S-03 e F7 tiveram PoC executado. Flood de WS/health não foi disparado contra a instância temporária.
- **`npm audit`** — não reexecutei; o registro do B5 (0 vulnerabilidades, 212 deps) consta em `seguranca.md`.
- **Deploy Fly/GitHub (ADR-0015)** — sem remote e sem os artefatos no repo; nada a subir/conferir neste gate.
- **Reexecução limpa do 360×800 nas checagens de jogador** — o harness reaproveitou o DB da corrida 1280 (usuário já existente) e falhou no aceite; fica para a reexecução corrigida do FF (R2-03). O 1280 completou as 65 checagens.
- **Original em `web\`** — proibido; não lido. A comparação de fidelidade foi protótipo (`ux\06`/`ux\07`) × app construído.

**Higiene/teardown (provado):** servidor temporário encerrado (porta 3229 livre, `curl` falha), DB e scripts ficaram só em scratch fora do projeto (`…\profiles\reviewer\cache\scratch\b6\`), prints da minha corrida removidos do repo, `git status` limpo antes do commit deste arquivo. Nenhum código ou artefato alheio foi editado.

---

## SOURCES (navegação)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md
 -> Gate 0 e decisões do dono que originam a Fase B
C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010..0015
 -> arquitetura, sessão, /join, morte, V/D e deploy — régua do §3
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md
 -> 76 rotas + WS; idempotência e estrictez cobradas em R2-04/R2-12
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md
 -> matriz 23 linhas avaliada no §4
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\seguranca.md
 -> achados S-01..S-10 e matriz de autorização do B5 (§5)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\resumo-validacao.md
 -> falhas F1-F7 do B4 reavaliadas no §6/R2
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html
 -> protótipo aprovado comparado no §2
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\ + app\web\test\
 -> suítes 98 + 88 reexecutadas por mim (§6)
```
