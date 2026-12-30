# PWA — como instalar o Mestral e como atualizar/limpar um app antigo

**URL de produção:** https://mestral-rpg.fly.dev
**O Mestral é um PWA instalável** (manifest, ícones 192/512/maskable, service worker com `fetch`). Navegadores Chromium (Chrome/Edge) oferecem a instalação quando a página está em HTTPS e o manifest/ícones/SW passam nos critérios de installability; **o Safari do iOS não tem prompt automático** — a instalação é manual pelo menu Compartilhar.

## Instalar por plataforma

### Android — Chrome
1. Abra https://mestral-rpg.fly.dev no **Chrome**.
2. No próprio app, depois de entrar numa campanha, o cartão **«Instalar o Mestral como app»** aparece no topo da Mesa; toque em **Instalar app** (ou em **Agora não**, que dispensa neste aparelho — dá para religar em **Ajuda → Este dispositivo**).
3. Se o cartão não aparecer (ou o toast nativo do Chrome aparecer antes), use o menu **⋮ → «Instalar app»** (em versões antigas: **«Adicionar à tela inicial»**).
4. Confirme em **Instalar**. O ícone «Mestral» entra na gaveta/tela inicial e o app abre em janela própria (`standalone`).

### Desktop — Chrome / Edge
1. Abra https://mestral-rpg.fly.dev.
2. Clique no **ícone de instalar** (monitorzinho com seta) na extremidade direita da barra de endereço → **Instalar**.
   Alternativa: menu **⋮ (Chrome) / ··· (Edge) → «Instalar Mestral…»** (Chrome) / **«Aplicativos → Instalar este site como um aplicativo»** (Edge).
3. O app instalado abre numa janela própria; a Mesa também mostra o cartão **«Instalar o Mestral como app»** com o botão **Instalar app** quando o navegador expõe o prompt.
4. Para remover: **chrome://apps** (ou Configurações → Apps) → Mestral → Remover; no Edge: **edge://apps** → Desinstalar.

### iPhone / iPad — Safari (sem prompt automático)
1. Abra https://mestral-rpg.fly.dev no **Safari** (não funciona no Chrome do iOS).
2. Toque em **Compartilhar** (quadradinho com seta ↑).
3. Role e toque em **«Adicionar à Tela de Início»** → **Adicionar**.
4. O Mestral aparece na tela inicial e abre em tela cheia. O cartão da Mesa mostra essa instrução (no iOS ele não traz botão «Instalar app», porque o Safari não expõe prompt).

### Desktop — Firefox
O Firefox desktop **não instala PWA** (não tem prompt nem «Instalar app»). Use Chrome ou Edge para instalar; no Firefox o site funciona normalmente no navegador.

### Conferir se instalou
- O app abre numa **janela própria**, sem barra de endereço (`display: standalone`).
- Android: ícone na tela inicial/gaveta. Desktop: atalho no Menu Iniciar/apps e janela própria.
- A página `https://mestral-rpg.fly.dev` no navegador continua funcionando — o app instalado é a mesma origem, mesmos dados e mesma sessão.

## Limpar um PWA/SW antigo (app antigo preso no aparelho)

Se o aparelho já teve o **PWA antigo** (ou uma versão anterior deste app), o service worker/cache antigo pode continuar servindo uma página velha (sem o manifest novo) e esconder a opção de instalar. Em cada aparelho/navegador onde isso acontecer:

1. **Desinstale o app antigo**: Android → segure o ícone → Desinstalar (ou Configurações → Apps → Mestral → Desinstalar); Desktop → `chrome://apps` → Mestral → Remover.
2. **Limpe os dados do site**: Chrome (Android) → ícone de cadeado/ajustes ao lado da URL → **Configurações do site → Limpar dados**; Chrome/Edge (desktop) → cadeado/ícone de ajustes → **Dados do site → Limpar dados** (ou `chrome://settings/content/all` → buscar `mestral-rpg.fly.dev` → Remover). Isso apaga service worker, Cache Storage, `localStorage` (tema, convite de instalação dispensado, fila offline) e cookies.
3. Feche as abas do site, **reabra** `https://mestral-rpg.fly.dev`, aguarde 2–5 s (o service worker novo registra depois do `load`) e siga o passo a passo da sua plataforma acima.
4. No app novo, **Ajuda → Este dispositivo** mostra o estado («permite instalar com um toque» / instrução do navegador / «já está aberto como app») e permite **«Mostrar de novo o convite na Mesa»** caso você tenha tocado em «Agora não» antes.

## Onde a instalação vive no app

| Onde | O que mostra |
|---|---|
| **Mesa** (cartão dispensável, topo do feed) | Com prompt do navegador: texto offline + **Instalar app** (chama `prompt()`) + **Agora não**. Sem prompt (iOS, navegador sem suporte): instrução curta da plataforma + **Agora não**. Não aparece em modo app (`display-mode: standalone`) nem depois de dispensado. |
| **Ajuda → Este dispositivo** | Estado da instalação, instrução por plataforma, botão **Instalar app** quando há prompt, **Mostrar de novo o convite na Mesa** se dispensado, e como remover/limpar. |
| **Manifest** (`/manifest.webmanifest`) | `id: "/"`, `start_url: "/"`, `scope: "/"`, `display: standalone`, cores `#12100d`, ícones 192 e 512 (`any`) + 512 `maskable`. |
| **`index.html`** | `manifest`, ícone 192/512, `apple-touch-icon` 180×180, `theme-color`, `viewport`, metas `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`. |
| **Service worker** (`/sw.js`) | Gerado no build com hash (`VERSION`), precache do app shell, `fetch` (navegação network-first; assets cache-first), registro em produção com `scope: '/'`. `Cache-Control: no-cache`. |

O «dispensado» do cartão fica em `localStorage` (`mestral.instalacao = 'dispensada'`) por dispositivo e só vale para este origin.

## Verificação objetiva

Critérios do Chromium (o que o Chrome usa para oferecer instalação) podem ser checados por CDP: `Page.getInstallabilityErrors` (esperado: lista vazia) + `Page.getAppManifest` (sem erros), e `beforeinstallprompt` disparando no Chrome real. O resultado do diagnóstico antes/depois está em `evidencia/pos-fase-b/pwa-instalacao.md`.
