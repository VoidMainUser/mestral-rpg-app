# PWA — como o app instalado recebe a versão nova depois de um deploy (PU)

**URL de produção:** https://mestral-rpg.fly.dev
**Código do ciclo:** `app/web/sw/sw-template.js` (service worker), `app/web/scripts/pwa-build.mjs` (build/versão), `app/web/src/pwa.js` (registro + aviso), `app/web/src/components/AvisoAtualizacao.jsx` (aviso nas telas públicas), `app/web/src/components/Shells.jsx` (banner na campanha).
**Evidência com as medições reais:** `evidencia/pos-fase-b/pwa-update.md`.

## Decisão de UX: **aviso, não reload automático**

Quando o deploy troca a versão, o service worker novo **instala e fica em espera** (o `install` não chama `skipWaiting()`). O app mostra um **aviso discreto** — «Nova versão disponível — atualize quando puder» com **Atualizar / Agora não** dentro da campanha; «Há uma nova versão.» com **Recarregar / Agora não** nas telas públicas (`role="status"`, `aria-live="polite"`, alvos de 48 px) — e **só recarrega quando o usuário confirma**. Motivos: (1) a Mesa tem fila offline (mensagens, sussurros, rolagens no `localStorage`) — um reload automático no meio da digitação ou antes de sincronizar a fila perderia contexto e contraria o aviso «sincronize antes de atualizar»; (2) recarregar a aba de quem está no meio de uma rolagem é intrusivo. **Menos é mais:** o aviso é uma linha, sem animação, nos dois temas e em 360/1280. Se a fila offline estiver vazia, o botão atualiza na hora; se houver itens na fila, o banner da campanha mantém o botão desabilitado até a fila sincronizar (comportamento já existente, preservado).

Ao confirmar: `SKIP_WAITING` → o SW ativa → apaga os caches antigos → `clients.claim()` → a página recarrega **uma única vez** (`controllerchange`; um segundo evento no mesmo ciclo não dispara outro reload). A sessão é cookie (`mestral_sid`) e sobrevive ao reload — o usuário cai na mesma rota/campanha.

## O que o ciclo faz (em ordem)

1. **Build/versão** — `scripts/pwa-build.mjs` calcula `VERSION` = sha256 (12 hex) do conteúdo de todos os arquivos precacheados (`index.html`, `/`, manifest, ícones, `/tema.js` e os chunks hashed `/assets/*`); qualquer mudança no bundle muda a versão e portanto o texto do `/sw.js`, que o servidor entrega com `Cache-Control: no-cache`. `dist/sw.js` é gerado a partir de `sw/sw-template.js`.
2. **Detecção** — o navegador revalida `/sw.js` a cada navegação; além disso o app chama `registration.update()` **ao voltar para a aba** (`visibilitychange`), **ao voltar a conexão** (`online`) e **a cada 30 min**, e o registro usa `updateViaCache: 'none'` (nunca aceita um `/sw.js` do cache HTTP). Assim um PWA instalado deixado aberto também descobre o deploy.
3. **Instalação em espera** — o SW novo baixa o precache com `cache: 'reload'` (ignora o cache HTTP: o shell da versão nova é sempre o do deploy novo) e fica em `waiting`; o `updatefound`/`statechange=installed` com um controller antigo por trás marca «nova versão» e o aviso aparece.
4. **Atualização confirmada** — `Atualizar`/`Recarregar` manda `SKIP_WAITING` (`self.skipWaiting()`), o SW novo ativa, apaga caches de shell antigos, faz `clients.claim()` → `controllerchange` → **reload único**. Depois do reload só existe o shell da versão nova nos caches (medido nos dois viewports).
5. **Navegação/HTML é network-first** (`sw-template.js`, `navegacao()`): cada navegação busca o `index.html` na rede e o guarda como fallback offline; se a rede falha **ou** o servidor responde 5xx (meio de deploy), cai no último shell guardado em vez de prender a aba num `index.html` que aponta para assets já substituídos. Os assets com hash continuam **cache-first** (ficam no cache, servem offline) e `/sw.js`, `/tema.js`, `/api/*`, `/ws` nunca entram no cache de shell.
6. **Outra aba/janela** — se a atualização foi aplicada em outra aba (o `controllerchange` chega sem clique aqui), esta aba **não** recarrega sozinha: o aviso passa a oferecer «Atualizar/Recarregar», que só faz o reload (o SW novo já está ativo). Um `controllerchange` da primeira instalação (`clients.claim()` sem controller antigo) não é tratado como atualização — nada aparece e nada recarrega.

## Como cada tipo de usuário recebe a atualização

| Quem | O que acontece depois do `flyctl deploy` |
|---|---|
| **Navegador — aba aberta** (login, campanhas, convites) | Ao voltar para a aba (ou em até 30 min, ou ao voltar a conexão) o app checa `/sw.js`, acha a versão nova e mostra «Há uma nova versão.» no rodapé (fundo de superfície, borda de informação, `aria-live="polite"`). Tocar em **Recarregar** aplica o SW novo e recarrega. «Agora não» esconde o aviso até a próxima carga (o próximo carregamento já vem novo, graças ao network-first). |
| **Navegador — aba na campanha (Mesa/Ficha/Combate/Caderno/Biblioteca)** | O banner do topo mostra «Nova versão disponível — atualize quando puder.» com **Atualizar** (desabilitado enquanto há itens na fila offline, com o texto «Há N itens na fila — sincronize antes de atualizar») e **Agora não**. Ao confirmar, reload único na mesma rota. |
| **Navegador — próxima visita/recarga (sem clicar em nada)** | A navegação é network-first: o HTML novo vem da rede e os assets novos do build novo; o SW novo instala em segundo plano e o aviso aparece se houver controller antigo. Um simples F5/visita depois do deploy já entrega o conteúdo novo. |
| **PWA instalado — aberto** (janela própria, `display-mode: standalone`) | Igual a «aba aberta»: a checagem ao voltar para a janela / 30 min / `online` acha o deploy; o aviso aparece dentro do app; **Recarregar/Atualizar** recarrega a janela uma vez. **Não é preciso reinstalar nem limpar dados.** |
| **PWA instalado — fechado e reaberto** | Ao abrir, o app revalida o `/sw.js`: a versão nova é instalada/ativada e a navegação network-first já serve o HTML novo. Se o SW antigo ainda estiver no controle no instante da abertura, o aviso aparece como nas linhas acima. |
| **Offline** | O último shell precacheado continua abrindo (medido: com a rede desligada, `/entrar` abre com o bundle da última versão e o controller ativo). Nada é apagado ao ficar offline; quando a conexão volta (`online`), o app checa `/sw.js` e segue o ciclo normal. |
| **Instalação antiga (v4 ou anterior, SW `76acc6a218a2`)** | Esse SW já era network-first na navegação e esperava clique para ativar, então o primeiro deploy que trouxe este código chega pelo banner «Nova versão disponível» da campanha ao entrar numa campanha; depois de atualizar uma vez, todas as telas (inclusive login/convites) passam a ter o aviso discreto e a checagem periódica. |

> Nota de UX (apontada em `ux/12-splashscreen.md`): o aviso de atualização não muda o splashscreen nem a arquitetura de informação — é um recado de sistema (mesma família visual do `.ms-banner`/`.ms-toast`), sem tela nova.
