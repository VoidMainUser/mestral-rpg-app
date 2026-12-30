# Correções de frontend — achados do QA (B4), segurança (B5) e gate final (B6)

- **Card:** FF · **Data:** 2026-12-29 · **Workspace:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Escopo alterado:** `app\web\` (código, testes, SW), `app\docs\fase-b\{seguranca,paridade-final,implementacao-web}.md`, `evidencia\fase-b\` (este arquivo + `pos-correcoes-frontend\`). `app\server\` **não** foi tocado. Original `mestral-rpg-app` não foi lido.
- **Baseline (re-executado por mim antes de editar):** `cd app\web && npm test` → **8 arquivos · 88/88 verdes**; build → 500,98 kB (aviso > 500 kB), 10 arquivos no precache.
- **Depois:** `cd app\web && npm test` → **10 arquivos · 97/97 verdes** (3,24 s); `npm run build` → **ok**, JS 263,06 kB (gzip 82,79 kB) + 13 chunks por tela, CSS 88,24 kB, SW `02c48d3473d3` com **22 arquivos** no precache, sem aviso de chunk. `cd app\server && npm test` (regressão; não editado) → **18 arquivos · 105/105 verdes**.

---

## 1 · Tabela de achados (R2-*, S-*, F*, B6 §4)

| Achado (ID, classe) | O que mudou | Arquivo / trecho | Como verificar | Status |
|---|---|---|---|---|
| **R2-03** (Bloqueador) — F1–F4 sem evidência e2e válida (sussurro/handout ao jogador, Caderno, NPC da mesa) | Causa era o **harness** do B4/B6 (sussurro endereçado a outro usuário; select «Quem vê» com `label` regex inexistente ficava `gm_only`; checkbox do NPC marcado via `.check()` sem estado React). Harness reescrito: sussurro para o usuário real da UI (`Jogador UI FF`), `select[name="publica"]` por value `'1'` + conferência da nota via API (`visibility == "public"`) antes do handout, clique no `<label class="ms-caixa">`. A UI (`feed.jsx`, `Caderno.jsx`, `Biblioteca.jsx`) estava correta e não foi alterada. | `evidencia/fase-b/pos-correcoes-frontend/revalidacao.py` · bloco GM (sussurro/nota/handout/NPC) e bloco J1 | e2e 1280×720 e 360×800: J1 vê o sussurro com direção «Mestre Lira B4 → você», NÃO vê a rolagem privada, vê o handout com trecho e sem `SEGREDO-GMONLY`; Caderno do jogador lista/abre a pública e omite a Só mestre; «NPCs da mesa» lista e abre o Goblin e a API do jogador só devolve `fields: ["name"]`, `statblock: {"name": "Goblin Boss"}` (sem `privateNotes`). GM vê handout com trecho + «Abrir nota». **67/67 checagens OK nos dois viewports.** | **Corrigido** (evidência) |
| **R2-06 / S-02** (Atrito) — outbox offline global, sem escopo de conta | Chave por conta `mestral:outbox:v1.<userId>`; `autorId` obrigatório e checado em `lerFila`/`salvarFila`/`enfileirar`/`drenarFila` (item de outra conta é descartado sem envio); `limparFilaLegada()` descarta a chave global antiga; `CampaignContext` lê/drena só a fila do `uid` (e `enfileirarItem` garante `autorId`); 401 limpa a fila. | `app/web/src/outbox.js` (reescrito), `src/context/CampaignContext.jsx` (`fila: lerFila(uid)`, `drenar` com `drenarFila(..., uid)` e guarda `item.autorId !== uid`), `src/context/AuthContext.jsx` (`limparLocal`) | `test/outbox.test.js` (fila por conta; item de outro autor não drena; sem `autorId` recusado; `limparFilaLegada`; 12 casos no arquivo) + `test/auth-401.test.jsx`; e2e: offline enfileira em `mestral:outbox:v1.<gmId>` com `autorId` do dono (sem chave global), reconexão drena 1× sem duplicar. | **Corrigido** |
| **R2-09 / F6** (Atrito) — Esc fecha o diálogo sem devolver o foco ao gatilho | `Dialogo` guarda `document.activeElement` ao abrir (antes do `showModal`) e restaura o foco no cleanup/fechamento (`foco({ preventScroll: true })`), inclusive quando o `<dialog>` é desmontado pelo React. | `app/web/src/components/ui.jsx` · `Dialogo` (`gatilhoRef` + cleanup) | `test/dialogo.test.jsx` (foco volta pelo botão interno e pelo ×); e2e: gatilho «Destinatário: a mesa» focado → Enter abre → Esc fecha → `document.activeElement` com `aria-label` «Destinatário: a mesa» nos dois viewports. | **Corrigido** |
| **R2-10** (Atrito) — prova e2e do turno do caído não-determinística | Sem mudança de código na UI (o componente `Combate.jsx` já tinha banner/ações). Harness passou a criar **dano = PV atual** (não 999) → `dying` confirmado pela API (`derived.hp.deathState === "dying"`, PV 0), combate iniciado com **um** combatente (determinístico): banner «Turno de Mestre Lira B4 — Teste de morte», botões «Rolar por Mestre Lira B4 (1d20)» e «Pular turno do caído», `skip-turn` responde, rolagem de `death_save` gera cartão no feed, cura volta consciente. | `evidencia/fase-b/pos-correcoes-frontend/revalidacao.py` · bloco GM (ficha → combate) | e2e nos dois viewports (checagens AC-077, AC-085 ×2, AC-086); servidor já coberto por `combat-death.test.js`/`death-unit.test.js`. | **Corrigido** |
| **R2-14 / S-07** (Polimento) — cache do SW/cache local sobrevivem ao 401; escopo nasce `anon` | Handler 401 único em `AuthContext` (o duplicado de `App.jsx` foi removido) faz a mesma limpeza do logout: `limparCacheLocal`, `limparFila(uid)` + `limparFilaLegada`, `limparAjudaLocal`, `CLEAR_CACHES` no SW, e preserva `voltar` no redirect (o handler duplicado de App sobrescrevia `/entrar?motivo=sessao`). SW: escopo persistido em `mestral-meta` (`/__escopo__`) para sobreviver ao reinício; `redeApi` passa direto **sem ler/gravar cache** enquanto o escopo for `anon`; `CLEAR_CACHES` zera escopo/caches; `pwa.js` reenvia o escopo no `controllerchange`. | `app/web/src/context/AuthContext.jsx` (`limparLocal`, `on401`, `sair`), `src/App.jsx` (removido listener duplicado), `sw/sw-template.js` (`garantirEscopo`, `definirEscopo`, `redeApi`, `SET_SCOPE`/`CLEAR_CACHES`/`activate`), `src/pwa.js` (`enviarEscopo`) | `test/pwa.test.js` (novo caso S-07/B6: `META_CACHE`, `garantirEscopo`, `anon` antes de qualquer cache), `test/auth-401.test.jsx` (401 limpa cache/fila/legada/ajuda); e2e: `caches.keys()` mostra `mestral-api-<gmId>-…` + meta = gmId; offline com `ServiceWorker.stopAllWorkers` o Caderno é lido do cache (escopo persistido); 401 em sessão ativa → `/entrar?motivo=sessao&voltar=…`, cache/fila/legada `None`, 0 caches de API, meta `anon`, e 0 `pageerror`. | **Corrigido** |
| **R2-15** (Polimento) — contraste do nome de participante no 360 (3,57:1) | Origem: `.ms-evento__autor` sem classe de participante (cartão `death_save` — autor = nome do personagem «Mestre Lira B4») herdava `--cor-participante: var(--cor-linha-forte)` (#7d6f58) sobre `--cor-superficie-1` = **3,57:1**. Agora o autor padrão usa `--cor-texto-2` e as classes `.ms-evento--p1…p6` aplicam a cor de participante ao autor. | `app/web/src/styles/ds.css` · linhas de `.ms-evento__autor` (com comentário FF/R2-15) | Medição WCAG no e2e (cor computada): autor «Mestre Lira B4» no cartão de morte = **8,85:1** no escuro e **9,77:1** no claro (era 3,57); mínimo da Mesa = 5,44 (escuro) / 5,61 (claro); `contrasteFails = []` nos dois viewports. | **Corrigido** |
| **R2-17** (Polimento) — chunk JS > 500 kB sem code-splitting | `App.jsx` carrega cada tela por `React.lazy` + `Suspense` (`lazyNamed`), com fallback de esqueleto; o SW precacheia todos os chunks (22 arquivos) e o offline com SW parado foi exercitado. | `app/web/src/App.jsx` (imports dinâmicos + `CarregandoTela` + `Suspense`) | `npm run build`: chunk inicial **263,06 kB** (gzip 82,79 kB) + 13 chunks (4,99–35,07 kB), **sem warning** de >500 kB; `test/pwa.test.js` confere precache inclui `/assets/`; e2e navega por todas as telas nos dois viewports (inclusive offline na aba Caderno). | **Corrigido** |
| **S-01 remanescente de UI** (contrato BF visível ao frontend) — `/redefinir-senha` e bloco de reset em Membros chamavam rotas removidas | `/redefinir-senha` virou «Trocar senha» autenticado (`senha atual` + `nova`, `POST /api/auth/change-password`, `noAuthRedirect` para o 401 `invalid_credentials` não derrubar a sessão; anônimo vê «Entre com a sua conta…»). Removidos: link «Esqueci — preciso de um código do mestre» em Entrar, botão/diálogo «Código de redefinição» em Membros, mapeamento `reset_invalid` em `api.js`. | `src/screens/Publicas.jsx` · `TrocarSenha` + `Entrar`; `src/screens/Campanha.jsx` · `Membros`; `src/App.jsx` (import/título); `src/api.js` | e2e: anônimo em `/redefinir-senha`; conectado vê os 2 campos (sem campo Código); senha atual errada → «Senha atual incorreta.» e continua logado; correta → toast e `/campanhas`; Membros sem «Código de redefinição». Servidor: `routes-coverage.test.js` (change-password). | **Corrigido** |
| **B6 §4.2 · linha 16 da paridade (retrato)** — sem e2e na UI | Sem mudança na UI; harness passou a dirigir o seletor de arquivo com `setInputFiles` (PNG 1×1 gerado no próprio script). | `evidencia/fase-b/pos-correcoes-frontend/revalidacao.py` · bloco J1 (retrato) | e2e nos dois viewports: `#retrato-arquivo` → foto exibida em `img.ms-avatar__foto` + toast «Retrato atualizado.»; «Remover retrato» → sem foto + toast «Retrato removido.». Servidor: `join-portrait.test.js`. | **Corrigido** (e2e) |

**Contagem:** **9 corrigidos** (7 achados FF `R2-*` + remanescente de UI do S-01 + linha 16/retrato) · 0 justificados/recusados · **0 pendentes** — nenhum Bloqueador/Atrito de frontend aberto. Polimentos R2-14/R2-15/R2-17 foram feitos (eram baratos e seguros; R2-17 resolveu o warning de build).

### Verificação de integridade que acompanha as correções
- Provider `ToastProvider` envolve `AuthProvider` em `main.jsx`, então o handler 401 do `AuthContext` pode exibir o toast sem novo contexto.
- WS: o evento `mestral:nao-autorizado` do WS (`CampaignContext.onUnauthorized`) agora cai só no handler único (limpa + redireciona) — nada mais sobrescreve `voltar`.
- `pwa.js` guarda o último escopo pedido e reenvia ao receber `controller` (cobre o 1º load antes do SW assumir).

---

## 2 · Revalidação em navegador real (executada)

- **Alvo:** `app/server/src/server.js` com `NODE_ENV=production`, `PORT=3241`, `HOST=127.0.0.1`, `DATA_DIR` em DB temporário fora do projeto (`…\frontend-engineer\cache\scratch\ff\data`), servindo `app/web/dist` do build pós-correções (`sw.js` versão `02c48d3473d3`). DB **zerado a cada viewport** (setup GM + campanha via `p.request`; GM/J1 pela UI).
- **Navegador:** Chromium do Playwright (Python), headless, DPR 1, viewports **1280×720** e **360×800**.
- **Harness:** `evidencia/fase-b/pos-correcoes-frontend/revalidacao.py` (script no repo; rodado com o Python do venv do Hermes que tem Playwright). Prints em `pos-correcoes-frontend/1280x720/` e `/360x800/` (24 por viewport).
- **Resultado:** **1280×720: 67/67 checagens OK · 360×800: 67/67 OK** (`results-*.json`, `run-*.log`). **0 `pageerror`**; 0 overflow horizontal nas 17 rotas varridas (16 + 404); alvos ≥ 44 px; **0 falha de contraste AA** nas telas medidas (pior caso: 5,44 escuro · 5,61 claro na Mesa; «Mestre Lira B4» 8,85/9,77).
- **Erros de console:** 1 por corrida, esperado e deliberado — `Failed to load resource: 401 (Unauthorized)` disparado pelo teste de sessão expirada. Nenhum erro inesperado (`consoleErrorsInesperados=0`), nenhum `pageerror`.
- **Cobertura do roteiro (ambos os viewports):** splash 1×/sessão → login UI → campanhas → Mesa (mensagem, rolagem 1 gesto, CD 15 com veredito, privada, filtro) → convite gerado 1× → prévia → aceite J1 pela UI → sussurro GM→J1 com direção → nota pública (seleção «Pública» + API `visibility=public`) → handout (GM e J1) → nota `gm_only` (API) → NPC catálogo→minha biblioteca→compartilhar por clique no `<label>` (0 campos desabilitado) → template 5 escolhas → dano=PV→`dying` → combate determinístico (banner/Rolar por/Pular/death_save no feed/encerrar) → cura → export (download) → J1: privacidade, Caderno, NPCs da mesa, rota GM redireciona, template, ficha alheia, retrato (`setInputFiles`/remover) → troca de senha (anônimo/errada/ok) → Membros sem código → tema claro por teclado + persistência pós-reload → **Esc devolve foco** → varredura de rotas → PWA: SW controla, cache `mestral-api-<uid>-<V>` + meta persistido, offline enfileira por conta (`mestral:outbox:v1.<uid>`), offline com SW parado lê o Caderno do cache, reconexão drena 1×, **401 em sessão ativa limpa cache/fila/legada/caches de API e volta a `/entrar?motivo=sessao`**.

### Medições de contraste (cor computada, WCAG) — cartão de morte «Mestre Lira B4»
| Tema | Antes (B6) | Depois (FF) | Mínimo da Mesa |
|---|---|---|---|
| Escuro | 3,57:1 | **8,85:1** | 5,44:1 |
| Claro | 3,84:1 (calculado) | **9,77:1** | 5,61:1 |

---

## 3 · Suítes e build (executados de verdade, logs em `pos-correcoes-frontend/`)

| Comando | Antes | Depois |
|---|---|---|
| `cd app/web && npm test` | 8 arquivos · 88/88 | **10 arquivos · 97/97 verdes** (`router`, `outbox`, `feed`, `compositor`, `ficha`, `tema`, `api`, `pwa`, `dialogo`, `auth-401`) — `npm-test-web.txt` |
| `cd app/web && npm run build` | 500,98 kB (aviso >500 kB), 10 no precache | **ok** — JS 263,06 kB (gzip 82,79 kB) + 13 chunks; CSS 88,24 kB; SW `02c48d3473d3` com **22 arquivos**; sem aviso — `npm-build-web.txt` |
| `cd app/server && npm test` (regressão) | 18 · 105/105 | **18 arquivos · 105/105 verdes** |

---

## 4 · Como reproduzir a revalidação

```bash
cd app/web && npm run build
cd app/server
PORT=3241 HOST=127.0.0.1 DATA_DIR=<dir-temporario> NODE_ENV=production node src/server.js   # deixe rodando
# noutro terminal, com o Python que tem Playwright:
cd evidencia/fase-b/pos-correcoes-frontend
python revalidacao.py 1280   # e depois, com DATA_DIR novo, python revalidacao.py 360
```

---

## 5 · Teardown (prova)

- Servidor temporário encerrado (PID morto; `netstat` sem `:3241` LISTENING; `curl` → 000); `DATA_DIR` temporário removido e recriado vazio (0 arquivos). Nada foi escrito em `app/server`. `node_modules`/scratch do harness ficam fora do repo.

## 6 · Não verificado (herdado e declarado)

- Leitor de tela real (NVDA/VoiceOver), aparelho físico, Safari/Firefox, zoom 200%, alto contraste do Windows, instalação PWA pelo SO — mesmas limitações de ambiente do B4/B6; verificação por DOM/aria/teclado em Chromium.
- Reimport do export **pela UI** de Importar (o round-trip com `death_save` está coberto por `export-import.test.js` no servidor); a UI renderiza e chama o contrato.
- Paridade linhas 4 (join com conta existente até o fim), 15 (reimport UI) e 20 (reabrir apontamento «Rever») seguem **PARCIAL** — declaradas na própria matriz; não são Bloqueador/Atrito de frontend do B6.

---

## 7 · Arquivos tocados (só destino)

**Código (`app/web`):** `src/outbox.js`, `src/context/AuthContext.jsx`, `src/context/CampaignContext.jsx`, `src/App.jsx`, `src/components/ui.jsx`, `src/screens/Publicas.jsx`, `src/screens/Campanha.jsx`, `src/api.js`, `src/pwa.js`, `src/styles/ds.css`, `sw/sw-template.js`, `dist/` (build).
**Testes (`app/web/test`):** `outbox.test.js`, `pwa.test.js`, `dialogo.test.jsx` (novo), `auth-401.test.jsx` (novo).
**Docs:** `app/docs/fase-b/seguranca.md`, `paridade-final.md`, `implementacao-web.md`.
**Evidência:** `evidencia/fase-b/correcoes-frontend.md`, `evidencia/fase-b/pos-correcoes-frontend/` (harness, logs, results JSON, prints dos dois viewports, PNG do retrato, exports JSON).

SOURCES (navegação)
- `gate-1\revisao-final.md` → R2-03/06/09/10/14/15/17 e §4.2 (retrato)
- `evidencia\fase-b\correcoes-backend.md` → §3 mudanças de contrato visíveis ao FF (S-01)
- `evidencia\fase-b\resumo-validacao.md` → F1–F6 do B4
- `ux\06-mockups\`, `ux\07-prototipo\`, `ux\08-criterios-aceite.md` → régua visual e AC usada no harness
- `evidencia\fase-b\pos-correcoes-frontend\results-*.json` → checagens e medições completas
