# Implementação da interface web (Fase B · card B3)

`app/web` — React 19 + Vite 8, PWA sem biblioteca (manifest + service worker próprio), roteador próprio com History API (ADR-0010), consumindo a API REST e o WebSocket reais de `app/server` conforme `contrato-api.md`.

**Sem redesenhar:** o CSS do design system «Vela e tinta» e o layout do app foram copiados literalmente de `ux/07-prototipo/index.html` (`src/styles/ds.css` = linhas 25–1126 do protótipo; `src/styles/app.css` = linhas 1127–1553 + um bloco final marcado «B3 · acréscimos» com só 6 regras novas: `.ms-sprite`, `.mesa-novas`, foco dos chips, safe-area do dock). Sprite SVG (24 ícones do DS + 10 do protótipo) e splash `#splash` inline no `index.html`. Nenhuma fonte/CDN externa. Nenhuma dependência de UI (sem router/estado/libs de componente).

## Como rodar, buildar e testar

```bash
cd app
npm install                        # workspace web: react 19, vite 8, vitest 5, testing-library
npm run dev -w web                 # Vite em :5173 com proxy /api e /ws → :3000
npm run build -w web               # ícones (make-icons) → vite build → service worker (pwa-build) → web/dist
npm run build                      # raiz: delega para `npm run build -w web`
npm test -w web                    # vitest run (jsdom) — 8 arquivos, 88 testes
npm start -w server                # serve web/dist no / e faz fallback SPA (NODE_ENV=production aplica CSP)
```

O `server` serve `web/dist` (índices estáticos + fallback SPA + CSP/headers de segurança); o `<head>` chama `/tema.js` externo (script clássico, antes de qualquer pintura) e não há script/estilo inline — a CSP não precisa de `unsafe-inline`.

## Mapa protótipo → arquivo (rotas e telas)

Roteador: `src/router.js` — 36 rotas + 404 (`ROTAS`, `casarRota`, `checarAcesso`), `navegar()` com History API e evento `mestral:navegar`; guards por papel (GM / jogador / visitante).

| Rota (protótipo) | Tela | Arquivo / componente |
| --- | --- | --- |
| `/` | redireciona (setup/entrar/campanhas) | `App.jsx` + `checarAcesso` |
| `/primeiro-acesso` | Primeiro acesso | `screens/Publicas.jsx` · `PrimeiroAcesso` |
| `/entrar` | Entrar (com `motivo` e `voltar`) | `Publicas.jsx` · `Entrar` |
| `/redefinir-senha` | Redefinir senha (código) | `Publicas.jsx` · `RedefinirSenha` |
| `/convite/:token` · `/convite/:token/aceitar` | Convite (prévia) e aceite | `Publicas.jsx` · `Convite`, `ConviteAceitar` |
| `/licenca` | Licença e créditos (SRD 5.2.1) | `Publicas.jsx` · `Licenca` |
| `/campanhas` · `/campanhas/importar` | Minhas campanhas · Importar | `Publicas.jsx` · `Campanhas`, `Importar` |
| `/c/:id/mesa` | Mesa (feed, filtro, presença, instalador PWA) | `screens/Mesa.jsx` · `Mesa` |
| `/c/:id/ficha` · `/c/:id/ficha/:fid` · `/novo` · `/editar` | Ficha (lista, folha rolável, template, editar) | `screens/Ficha.jsx` · `FichaLista`, `FichaFolha`; `screens/FichaForm.jsx` · `FichaNovo`, `FichaEditar` |
| `/c/:id/combate` · `/combate/iniciar` | Combate (turno, tracker, condições, morte) · Iniciar | `screens/Combate.jsx` · `Combate`, `CombateIniciar` |
| `/c/:id/caderno` (+ `notas/nova`, `notas/:nid`, `notas/:nid/editar`, `sessoes`, `sessoes/nova`, `sessoes/:sid`, `editar`) | Caderno: notas, sessões | `screens/Caderno.jsx` · `NotasLista`, `NotaEditor`, `NotaLeitura`, `SessoesLista`, `SessaoForm`, `SessaoDetalhe` |
| `/c/:id/biblioteca` (+ `catalogo/:tipo/:slug`, `npcs-da-mesa`, `npcs-da-mesa/:nid`, `minha`, `minha/novo`, `minha/:nid`, `minha/:nid/editar`) | Biblioteca: catálogo, registro, NPCs da mesa, minha biblioteca | `screens/Biblioteca.jsx` · `Catalogo`, `RegistroCatalogo`, `NpcsDaMesa`, `NpcMesaLeitor`, `MinhaBiblioteca`, `NpcDetalhe`, `NpcEditor` |
| `/c/:id/campanha` (+ `/convites`, `/ajustes`) | Membros · Convites · Ajustes (nome, arquivar, exportar) | `screens/Campanha.jsx` · `Membros`, `Convites`, `Ajustes` |
| `/c/:id/ajuda` | Ajuda em 3 camadas (apontamento, glossário, tema) | `screens/Ajuda.jsx` · `Ajuda` |
| qualquer outra | 404 | `Publicas.jsx` · `NaoEncontrada` |

Infra de UI: `components/Shells.jsx` (PublicShell, CampaignShell com abas/dock/banners/apontamento), `components/Compositor.jsx` (2 linhas: mensagem em cima, rolagem embaixo; «Rolar» é a única primária amarela, «Enviar» secundário 44 px), `components/feed.jsx` (cartões de evento + filtros), `components/ui.jsx` (Icon/Link/Selo/Avatar/Campo/Dialogo/Caixa/Toast/useRecurso/Esqueletos/BlocoErro/Vazio/Contador3x3/SubAbas).

Dados e regras de cliente: `ficha/dados.js` (catálogos SRD, template 5 escolhas→sheet, derivados locais para exibição, V/D nas expressões `2d20kh1`/`2d20kl1`, campos de NPC e projeção de campos úteis), `ficha/rolagem.js` (total/descartado/mantido/crítico a partir de `result.groups[].keep`/`kept`), `ficha/api.js`, `context/AuthContext.jsx`, `context/CampaignContext.jsx` (feed, WS com retomada por `after`, presença, fila offline, próximo passo, dispensa de apontamentos), `api.js` (fetch + `ApiError` + mapeamento pt-BR + cache local por usuário), `outbox.js` (fila offline), `ws.js`, `theme.js`, `help.js`, `pwa.js`.

## PWA e offline

- `public/manifest.webmanifest` (nome «Mestral RPG», `lang pt-BR`, `display standalone`, `theme/background #12100d`, ícones 192/512 e maskable gerados por `scripts/make-icons.mjs` sem dependências a partir do símbolo `#i-dado`, fundo tinta + âmbar).
- `sw/sw-template.js` + `scripts/pwa-build.mjs` (preenche `VERSION` com sha256 do conteúdo e `PRECACHE` com os arquivos de `dist/` exceto `sw.js` e `.map`).
  - instala o precache do shell; **não** faz `skipWaiting` — a nova versão fica em waiting e a UI mostra «Nova versão disponível» com «Atualizar» (postMessage `SKIP_WAITING`) e «Agora não»; se houver fila, avisa e bloqueia o «Atualizar» até sincronizar.
  - navegação: network-first → `index.html` (fallback SPA offline); estáticos: cache-first; **GET de leitura** de `/api` (exceto invites, export, password-reset, catalog, statblocks, auth): network-first com cache por usuário+versão (`mestral-api-<escopo>-<VERSION>`) e resposta marcada `x-mestral-cached: 1`; só 2xx vão para o cache.
  - `/ws`, qualquer non-GET, e cross-origin passam direto — **nunca** se cacheia escrita.
- Fila offline (`outbox.js`, `localStorage mestral:outbox:v1`, teto 50): só `mensagem`, `sussurro` e `rolagem`; o mesmo `requestId` é reutilizado no replay (o servidor deduplica); 4xx descarta e mostra «rejeitada», 429/erro de rede param e mantêm a fila. Cartões «guardada · aguardando conexão» no feed até subir.
- Tema: escuro padrão; claro só por escolha do dispositivo (`localStorage mestral.tema`, ADR-0009), aplicado antes do paint por `public/tema.js` no `<head>`; splash `--splash-duracao: 1000ms`, teto 1,2 s, 1× por sessão (`sessionStorage mestral.splash.visto`), dispensa por clique/toque/Enter/Esc, `prefers-reduced-motion` respeitado (`html.sem-splash` / `.ms-splash[hidden]`).
- Ajuda: apontamentos de 1º uso por aba em `localStorage mestral.ajuda.v1.<userId>`, glossário, rearmar apontamento e «próximo passo»; a aba de origem fica em `sessionStorage mestral.ajuda.origem` para «Voltar para …» e rearmar.

## Diferenças em relação ao protótipo (justificadas)

1. **Chaves do contrato** — o protótipo usa ids lusos de atributo/perícia (`for`, `acrobacia`); o app usa as chaves do servidor/SRD (`str…cha`, `acrobatics`, `sleight-of-hand`, classes `barbaro…patrulheiro`) e traduz só na exibição (`ATTR_NOME`, `PERICIAS[].nome`, `classeTexto`, `especieTexto`, `antecedenteTexto`). O documento `sheet` enviado é o do contrato.
2. **Números vêm do servidor** — CA, perícias, PV máximo, espaços de magia e CD são os de `derived` (o cliente só faz um cálculo local para o template em pré-visualização); rolagens, dano, morte, turnos e handout são autorizados pelo servidor. O cliente deriva apenas «descartado/mantido/V/D/crítico» a partir de `result.groups[].keep|kept` (formato do contrato).
3. **Handout de nota `gm_only`** — para não-mestre o trecho chega vazio (ADR-0011/MEL-42): o cartão mostra só o título e o aviso «os jogadores veem só o título», sem «Abrir nota». No editor, «Publicar no feed» oferece «Publicar só o título» (não muda a visibilidade) ou «Tornar pública e publicar».
4. **Sem barra Demo** (papel/rede/estado/aparência/eventos) e sem dados de exemplo: o protótipo era um simulador; aqui o estado real vem da API/WS. O instalar-PWA substitui o cartão de demonstração («Instale o Mestral», dispensável em `mestral.instalacao`).
5. **Rolagem privada** continua existindo, mas só no chip de quem é mestre (o jogador nunca vê o chip; `visibility: 'gm'`); o jogador só escolhe destinatário (mesa ou sussurro para o mestre).
6. **`build.mjs` da raiz** — `spawnSync('npm.cmd')` falhava com EINVAL no Node 22/Windows (sem shell). Corrigido com `shell: true` no Windows; é o único arquivo fora de `app/web` alterado (fora de `app/server`).
7. **Acréscimos de CSS** — só o bloco final «B3 · acréscimos» em `app.css` (sprite oculto, chip «N novas ↓» sticky, foco dos chips de condição, `padding-bottom` do dock com `safe-area`); nenhuma regra existente do DS/layout foi editada.
8. **LimiteError** em `main.jsx` — boundary com alerta em pt-BR (o protótipo não tinha; evita tela em branco em erro de render).

## Verificação (executada de verdade)

- **Build**: `npm run build -w web` e `npm run build` (raiz) → ok. `dist/`: `index.html`, `assets/index-*.js` (~497 kB · 134 kB gzip — aviso de chunk > 500 kB do Vite; sem code-split), `assets/index-*.css` (~87 kB), `sw.js` (versão sha256, 10 arquivos no precache), `manifest.webmanifest`, `tema.js`, `icons/*.png`.
- **Testes**: `npm test -w web` → **8 arquivos, 88 testes, 88 passam, 0 falham** (`router`, `outbox`, `feed`, `compositor`, `ficha`, `tema`, `api`, `pwa`).
- **Navegador real** (Chromium headless via CDP, servidor `NODE_ENV=production` em :3199 servindo `dist`): fluxo mestre completo (setup → campanha → mesa → ficha por template → dano até 0 → teste de morte → combate com avulso, condição, pulo do caído, próximo turno → nota, handout, sessão → catálogo/NPC compartilhado → convite → ajustes/exportar); fluxo visitante (convite → aceite → mesa, sem nenhum controle de GM no DOM, rota do GM digitada redireciona com aviso, nota secreta não aparece no caderno e URL direta mostra «não está aqui», NPC da mesa só com campos compartilhados, ficha própria criada por template e editável); offline (CDP offline: banner, mensagem+rolagem na fila com cartões «guardada», caderno e ficha lidos do cache do SW offline, reconexão → «Conexão restabelecida. 2 itens da fila subiram.» e eventos no feed); PWA (banner «Nova versão disponível» com SW em waiting → «Atualizar» → reload e nova versão ativa); tema claro (alternado em Ajuda, persiste antes do paint após reload, `data-tema="claro"`); splash (aparece, some ≤ 1 s, 1× por sessão); login com `voltar` retorna à rota protegida; 404, licença e importar renderizam; sessão expirada volta para `/entrar?motivo=sessao&voltar=…` ao logar.
- **360×800**: sem rolagem horizontal em 16 rotas do mestre e nas principais do jogador (`scrollWidth === innerWidth`); nenhum `a/button/input/select/textarea/[role=button]/summary` visível abaixo de 44 px em ambas as dimensões nas 6 telas medidas; capturas em `evidencia/b3/` (360×800 e 1280×720, tema escuro e claro).
- **Zero erros de console** (window.onerror / unhandledrejection / console.error) nos fluxos acima após as correções.

## Achado de servidor (não corrigido — B2)

- **Exportar e reimportar quebra se a campanha tiver qualquer evento `death_save`**: `POST /api/campaigns/import` devolve **400 `invalid_input`** para o próprio JSON produzido por `GET /api/campaigns/:id/export`; removendo do arquivo só os eventos `death_save`, a importação responde 201 com o resumo correto. O schema de evento do transfer não conhece o tipo novo `death_save` (migração 013). A UI de importar mostra a mensagem de erro do contrato; nada a contornar no cliente. (Reproduzido via fetch autenticado no navegador contra o servidor real.)

## Não verificado

- Upload de arquivo na UI de Importar e de retrato (o `input[type=file]` renderiza com `accept` correto; os fluxos de API foram exercitados por fetch, não por escolha de arquivo no SO).
- Redefinir senha e exclusão/arquivamento pela UI (renderizam e chamam o contrato; não percorridos até o fim no navegador).
- Instalação real do PWA (prompt `beforeinstallprompt`/instalado no SO) e comportamento em navegador sem service worker (Safari/Firefox), iOS/Android físicos e leitor de tela real (foco/aria verificados por DOM e teclado, não com NVDA/VoiceOver).
- Contraste medido por ferramenta: tokens do DS mantidos sem edição; não rodei auditoria automática de contraste nem Lighthouse.
- Os 3 tamanhos de arte do ícone foram conferidos por assinatura PNG/tamanho; não a olho em todas as densidades.
