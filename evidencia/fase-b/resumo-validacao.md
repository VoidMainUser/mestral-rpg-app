# B4 · Resumo de validação — Fase B (app real, 2 viewports)

**Veredito: REPROVADO** (há falhas P0 de privacidade/aceite e P0/P1 de fluxo no app real; ver §3)

## 1 · Ambiente e método

- Alvo: `app\server` (76 rotas + WS) com `NODE_ENV=production` servindo `app\web\dist` (build fresco `npm run build` em `app\`), DB temporário em scratch (`…\qa-engineer\cache\scratch\b4\data`), porta efêmera 3217.
- Navegador: Chromium 1248 (Playwright Core, headless) — 1280×720 e 360×800 (DPR 1).
- Suítes: `cd app && npm test` → **server 98/98 · web 88/88** (Vitest, 17+8 arquivos). Build web ok (aviso chunk >500 kB).
- Papéis: mestre (setup+login pela UI), jogador novo por convite (prévia→aceite→Mesa), visitante do convite; jogador pré-criado via API para o destino do sussurro.
- Medições: `scrollWidth<=innerWidth`, alvos ≥44 (checkbox pelo `<label>`), contraste WCAG por cor computada (escuro e claro), teclado Tab/Enter/Esc, splash por sessão, offline via CDP `Network.emulateNetworkConditions`.
- Prints: 30 por viewport em `evidencia\fase-b\screenshots\<viewport>\`.

## 2 · Contagem (por viewport; as duas corridas convergiram)

| Viewport | OK | FALHA | NV | Total checagens |
|---|---|---|---|---|
| 1280×720 | 55 | 9 | 1 | 65 |
| 360×800 | 55 | 9 | 1 | 65 |

Sem overflow horizontal nas 15 rotas varridas nos dois viewports; alvos ≥44 e contraste AA (mín. escuro 4,50 · claro 5,11 na Ajuda) nas telas medidas — **exceto** os itens abaixo.

## 3 · Falhas (reproduzíveis; prints nos dois viewports)

### F1 · AC-045/AC-047 · Sussurro e handout não chegam ao feed do jogador (P0)
- Esperado: jogador destinatário vê o sussurro do GM (com direção) e o handout publicado.
- Obtido: feed do jogador mostra só rolagens públicas e a saudação; **sem** sussurro nem handout. O GM vê ambos (AC-045 no papel GM = OK).
- Passos: GM envia sussurro e publica handout → jogador novo entra pelo convite e lê a Mesa.
- Prints: `screenshots\<vp>\<vp>-16-mesa-handout.png`, `-23-mesa-jogador1.png`, `-24-mesa-jogador1-privacidade.png`.

### F2 · AC-089 · Handout público não aparece no feed do GM (P0)
- Esperado: cartão Handout com título, trecho e «Abrir nota».
- Obtido: nenhum cartão Handout no feed do GM após «Publicar no feed (handout)» → «Publicar handout».
- Print: `-16-mesa-handout.png` (só rolagens + saudação).

### F3 · AC-046/AC-087 · Caderno do jogador não lista/abre a nota pública (P0)
- Esperado: jogador vê a nota Pública na lista e abre o leitor; não vê a Só-mestre.
- Obtido: lista sem a pública; leitor direto não mostra o título. (A Só-mestre corretamente não aparece — metade P0 da privacidade ok.)
- Print: `-25-caderno-jogador.png`.

### F4 · AC-094/AC-048 · NPC compartilhado não lista para o jogador (P0)
- Esperado: «NPCs da mesa» lista o Goblin compartilhado, só com os campos marcados.
- Obtido: lista vazia/placeholder do catálogo; detalhe não abre. (Nenhum vazamento de `privateNotes` foi observado — porque nada chegou.)
- Prints: telas de biblioteca do jogador.

### F5 · AC-085 · Turno do caído sem banner/ação no combate (P0)
- Esperado: banner «Turno de <nome> — Teste de morte», ação «Rolar por…» e «Pular turno do caído».
- Obtido: combatente com PV 0/10, selo «Morta», 3/3 falhas segue como **Turno atual** com botões Anterior/Próximo turno; sem banner nem pular/rolar. Causa provável: dano massivo (999) gerou morte imediata (`dead`), não `dying` — o harness deveria ter usado dano = PV. Registrado como falha de fluxo, não como prova de ausência total da função (há teste unitário de servidor para `skip-turn`).
- Print: `-13-combate-turno-caido.png`.

### F6 · AC-014 · Esc fecha o diálogo mas não devolve o foco (P1)
- Esperado: Esc fecha e o foco volta ao gatilho («Destinatário: …»).
- Obtido: diálogo fecha; `document.activeElement` vazio (foco perdido para o `body`).
- Print: `-28-mesa-tema-claro.png` (contexto).

### F7 · Export/import com evento `death_save` (P0, servidor — herdado do B3)
- **Esperado:** importar o JSON do próprio export.
- **Obtido:** `POST /api/campaigns/import` → `400 invalid_input` quando o arquivo contém evento `death_save`. Causa localizada: `app\server\src\transfer\schema.js:148` — `eventSchema.type = z.enum(['message','roll','note','session','combat','whisper','handout','hp'])` **sem `death_save`** (migração 013). O export inclui `death_save` (15 eventos no arquivo de teste). Sem `death_save`, import = 201 (suíte + B3).
- **Pós-BF:** **corrigido** — `death_save` no enum + payload mínimo validado; teste `export-import.test.js` («F7/BF: export com evento death_save reimporta…»). Ver `evidencia\fase-b\correcoes-backend.md`.
- Print: `-21-ajustes-export.png` (export baixa ok; o reimport é a falha).

## 4 · Não verificáveis (NV) e limites honestos

- **AC-085/pular (NV parcial):** o botão «Pular turno do caído» não apareceu porque o combatente estava `dead` (não `dying`); o caminho `dying`→turno→pular não foi exercitado e2e (a regra tem teste de servidor `combat-death.test.js`).
- **AC-010/011:** teclado virtual real e `safe-area` física — sem aparelho/emulador com recorte.
- **Leitor de tela real** (NVDA/VoiceOver/TalkBack): só DOM/aria/teclado.
- **Instalação PWA no SO** (`beforeinstallprompt`): manifest/SW validados por teste e leitura offline/reconexão; o prompt de instalação não.
- **Upload via seletor do SO** (importar/retrato): o `input[type=file]` renderiza; a escolha de arquivo do SO não foi dirigida (retrato/import por API cobertos nos testes).
- **Frames de flash de tema:** `data-tema` aplicado antes do paint foi confirmado por leitura após F5; a sequência de frames com throttling de CPU não foi gravada.

## 5 · O que passou (resumo)

Login/setup, campanhas, Mesa (rolar 1 gesto, CD+veredito, rejeitada legível, mensagem, sussurro ao GM visível ao remetente, privada só GM, filtro), template 5 escolhas GM+jogador com folha jogável, V/D com descartado no feed, morte fora de combate (Caída→Estável→Caída→cura), combate iniciar/encerrar, nota Só-mestre padrão, catálogo/busca/registro com crédito, compartilhar 0 campos desabilitado, convites (token 1×, prévia sem conteúdo), export v2 sem sussurros, 404 com saída, rota GM digitada redireciona, ficha alheia em leitura, tema claro por teclado+persistência, offline fila+reconexão sem duplicar, splash 1×/sessão, varredura de overflow 15 rotas.

## 6 · Teardown (prova)

- Servidor de teste encerrado (processo morto; porta 3217 livre) e DB temporário removido com o scratch do perfil ao fim do card.
- Nenhum arquivo de produção alterado; escrita só em `evidencia\fase-b\` e `app\docs\fase-b\paridade-final.md`.

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md -> AC-001…AC-106 e roteiro P-01…P-64
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md -> matriz item→tela→rota→teste→status (23 linhas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md -> matriz inicial (B1) que esta valida
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\screenshots\ -> 60 prints (30/viewport)
