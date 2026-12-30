# P1 · Achados da suíte E2E versionada (Playwright)

- **Card:** P1 · **Data:** 2026-12-29 · **Suíte:** `app/e2e/` (Playwright 1.66.1, Chromium, 2 projetos)
- **Regra do card:** não corrigir código do app. Cada achado abaixo é de
  **harness/infra da suíte** (corrigido na suíte) ou de **comportamento do app**
  (registrado aqui para o dono/dono-da-cadeia decidir). Nenhuma falha de
  produto ficou vermelha na corrida final atribuída ao app — ver quadro.

## Resultado da corrida final

> `npm run e2e` completo (2 projetos). São **35 testes nomeados**
> (7+4+6+5+3+4+6) × 2 projetos = **70 execuções**.
> **Resultado final verde: 70 passed · 0 failed · 0 retries (3,3 min)**
> — após a correção de infra do §H5. Nenhum teste pulado por `test.skip`
> (todas as pré-condições do seed existiam).

### A1 · `ERR_ABORTED` intermitente derruba a corrida longa (resolvido no §H5)
- Falhas repetidas (`net::ERR_ABORTED`/timeout de primeiro `goto` da
  Mesa/Ficha; servidor vivo com `health` em timeout e event loop sem
  responder ao inspector) ocorriam **só com o servidor como filho do
  runner** no Windows. Com servidor externo ao runner — e, depois, com o
  supervisor órfão do §H5 — a mesma sequência é verde e rápida.
- **Leitura:** acoplamento runner↔servidor-filho no Windows sob carga
  serializada (main + worker + Chromium + servidor disputando o mesmo
  loopback/job), não defeito de produto reproduzível por comportamento:
  o servidor sobe por fora, responde em 1–3 ms e o log de requests não
  mostra erro antes do travamento.

### A2 · Cabo de guerra teardown × worker
- Na corrida completa o log fecha com `[e2e] servidor saiu cedo code=1`
  antes do teardown concluir: o `SIGTERM` do teardown (600 ms → `SIGKILL`)
  raceia com o fim do worker. O `DATA_DIR` foi removido nas corridas
  observadas; se um resíduo ficar em `%TEMP%\mestral-e2e-*`, o dono pode
  apagar — nada toca o banco de desenvolvimento.

## Achados de infra da suíte (corrigidos em `app/e2e/`, sem tocar o app)

### H1 · `baseURL` fixa divergia da porta efêmera (P0 da suíte)
- **Sintoma:** todos os specs falhavam com `ERR_CONNECTION_REFUSED` na porta
  fixa do config, enquanto o servidor efêmero subia noutra porta.
- **Causa:** `playwright.config.mjs` fixava `baseURL=http://127.0.0.1:4319`;
  o `global-setup` usa porta efêmera.
- **Correção (suíte):** config sem `baseURL`; cada fixture cria o contexto com
  `baseURL` lida de `.e2e-state.json` (`helpers/fixtures.mjs:pageFor`).
  Contextos avulsos nos specs receberam o mesmo par
  `{ baseURL, serviceWorkers: 'block' }`.

### H2 · `page.reload()`/segundo `goto` com WS aberto → `ERR_ABORTED` / frame destacado (P1 da suíte × Chromium novo)
- **Sintoma:** specs longos morriam com `net::ERR_ABORTED; maybe frame was
  detached?` no `page.reload()` e no `goto` seguinte **na mesma página** com a
  Mesa aberta; no limite, `worker process exited unexpectedly (code=143)`.
  Isolados, os mesmos specs passavam em ~5 s.
- **Evidência:** `03-mesa` (filtro/retomada) e `04-ficha` ao rodar em sequência;
  print do offline mostrava só o esqueleto “Carregando a tela”.
- **Mitigação (suíte, sem mascarar produto):** retomada/reconexão provadas por
  **nova navegação** (`goto`) ou **página nova no mesmo contexto**, nunca por
  `reload()` na página com WS. O comportamento de produto (reconectar e
  retomar por sequência) continua coberto: o feed relido traz o histórico.
- **Registro para o dono:** se em produção um reload digitado pelo usuário
  reproduzir `ERR_ABORTED`, é candidato a card de produto (WS `onclose` →
  `agendar` em `app/web/src/ws.js:51-58`); aqui não foi reproduzível como
  defeito de produto — só como atrito do driver com `reload()`.

### H3 · Service worker reaplicando shell em contexto novo (P1 da suíte)
- **Sintoma:** navegações seguintes ficavam no esqueleto; `controllerchange`
  pode disparar `window.location.reload()` (`pwa.js:92-94`).
- **Correção (suíte):** `serviceWorkers: 'block'` em todos os contextos.
  A fila offline é provada via CDP + outbox (não depende do SW).

### H4 · Strict-mode violations e sintaxe de TS em spec JS (P2 da suíte)
- `getByText(/de 3 sucessos…/)` casava banner + linha do combatente → `.first()`.
- `getByText(/não tem fichas|primeira ficha/)` casava `<h2>` + parágrafo → `.first()`.
- `path!` (non-null assertion de TS) vazou para `07-…spec.mjs` → removido.
- Botão “Rolar teste de morte” lido dentro do diálogo de PV; ele vive na
  seção de estado da ficha → spec fecha o diálogo (Esc) antes de rolar.

### H5 · Servidor filho do runner travava no Windows (P0 da suíte) — supervisor órfão
- **Sintoma:** em corrida longa, `goto` para a Mesa/Ficha estourava
  `ERR_ABORTED`/timeout 20 s (×3 no `gotoRetry`), o `health` do servidor
  efêmero entrava em timeout com o processo vivo e CPU baixa, e o
  inspector CDP (`Runtime.enable`) nunca respondia: event loop preso.
  Isolado, o mesmo teste passava em ~5 s; com o servidor **externo** ao
  runner, `03-mesa`+`04-ficha` foram 22/22 em ~49 s.
- **Tentativas que não resolveram sozinhas:** vídeo off, trace/screenshot
  off, `detached+unref` no spawn direto.
- **Correção (suíte):** `helpers/supervisor.mjs` — processo Node curto que
  spawna `app/server` **desanexado e sai**, deixando o servidor órfão
  (como um serviço externo); o `global-setup` lê o PID e o teardown
  encerra por PID. `E2E_BASE_URL` continua suportado para reuso de
  servidor dedicado (CI), sem teardown sobre ele.
- **Validação:** corrida completa **70 passed · 0 failed · 0 retries
  (3,3 min)** nos dois projetos.

### H6 · Contaminação entre testes na campanha compartilhada (P1 da suíte)
- `06-privacidade` (API): o visitante semeado já era **membro** após o
  aceite `/join` de `02-convites` → 200 correto, não vazamento. O teste
  agora cria um **terceiro efêmero garantidamente não-membro** e exige 404.
- `07-biblioteca`: `goblin-boss` já guardado por `06-privacidade` fazia o
  botão “Guardar” sumir (estado terminal “já está na biblioteca”); o clique
  esperava 60 s. O spec aceita os dois estados terminais do fluxo.

## Verificações de produto (o que a suíte provou verde)

- **Acesso:** splash some ≤1,2 s, 1×/sessão (`sessionStorage`), dispensa por
  Esc; login UI (teclado Tab/Enter) → Minhas campanhas; senha errada legível;
  `/primeiro-acesso` configurado redireciona; 404 com saída; troca de senha
  com atual errada recusada.
- **Convites:** token 1×, prévia pública sem feed, revogar invalida, aceite
  logado por `/join` (visitante→membro) e aceite `/accept` → Mesa.
- **Mesa:** mensagem GM↔jogador, CD com veredito, expressão inválida legível,
  sussurro só GM↔jogador (terceiro não recebe), rolagem privada do GM invisível
  ao jogador, filtro + retomada por nova navegação.
- **Ficha/V-D:** template 5 escolhas jogável/editável; folha semeada rola;
  `2d20kh1` mostra “descartado”; cancelar diálogo não rola; escrita alheia negada.
- **Combate/morte:** iniciar das fichas, condição do tracker, dano = PV →
  `dying` (banner “Teste de morte” no turno do caído com 3×3), **pular turno**,
  cura volta consciente, encerrar; fora de combate: Caída → rolar → 3×3;
  vazio sem fichas ensina.
- **Privacidade:** Só-mestre invisível ao jogador (UI + feed), handout público
  sem trecho privado, rota GM redireciona jogador, API 403/404 por papel,
  visitante não-membro 404, `privateNotes` fora da projeção compartilhada.
- **Biblioteca/notas/transferência:** catálogo Goblin + CC BY + guardar,
  sessão na crônica lida pelo jogador, export v2 sem sussurros, import
  round-trip pela UI (arquivo real baixado e reimportado).
- **Tema/offline/teclado:** Claro em Ajuda persiste no reload
  (`localStorage mestral.tema` + `data-tema`), Esc fecha diálogo e devolve
  foco ao gatilho, offline enfileira e reconexão entrega exatamente 1×.

## Prints

- Falhas de driver durante a construção ficaram em `app/e2e/test-results/`
  (ignorado pelo git; não versionado). Nenhum print de produto foi promovido
  a evidência permanente porque nenhum defeito de produto reproduziu.

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\README.md -> como rodar, infra, como adicionar spec
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\ -> 7 specs (35 testes × 2 projetos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md -> matriz que esta suíte automatiza
