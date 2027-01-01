# 01 · Componentes novos C71–C78 — anatomia, estados, tokens, aria e teclado

- **Card:** PU2 · **Data:** 2027-01-01 · **Base visual:** «Vela e tinta» (`ux\05`, tokens de `app\web\src\styles\ds.css` + `auth.css`). **Delta entregável:** `css\extensoes-push.css`.
- **Regra:** nenhum hex novo; todo estado tem forma (posição/ícone/texto) além de cor; alvo ≥ 44 (primários ≥ 48); `:focus-visible` = anel 2 px `--cor-foco` offset 2 (global do DS); nada depende de hover; `prefers-reduced-motion` desliga transições.
- **Numeragem:** continuação do DS (**C1–C70**, sem C53): aqui começam em **C71** (R20/REV24-12).

## C71 · Interruptor (`role="switch"`) — trilho 52×30, polegar 22, alvo 48

**Anatomia:** linha clicável (`.push-switch`) = rótulo à esquerda (flex 1, `overflow-wrap:anywhere`) + trilho `.ms-switch` (52×30, borda 2, raio pílula) com polegar `.ms-switch__polegar` (22) à direita. O trilho e o polegar ficam **dentro** do `<button role="switch">` (o `aria-checked` mora no botão; o trilho é decorativo, `aria-hidden="true"`).

```html
<button type="button" class="push-switch" id="conta-notif-mestre" role="switch" aria-checked="true" aria-describedby="conta-notif-estado">
  <span class="push-switch__rotulo">Receber notificações neste aparelho</span>
  <span class="ms-switch" aria-hidden="true"><span class="ms-switch__polegar"></span></span>
</button>
```

| Estado | Atributo | Trilho | Polegar | Texto |
|---|---|---|---|---|
| desligado | `aria-checked="false"` | `--push-trilho-off` (`--cor-superficie-2`) + borda 2 px `--push-trilho-borda` (`--cor-linha-forte`) | esquerda · `--push-polegar-off` (`--cor-texto-2`) | `--cor-texto` |
| ligado | `aria-checked="true"` | `--push-trilho-on` (`--cor-primaria`) + borda idem | direita (`calc(100% - 22px - 2px)`) · `--push-polegar-on` (`--cor-texto-sobre-primaria`) | `--cor-texto` |
| desabilitado | `disabled` (fora do Tab) | borda **tracejada** `--cor-linha-forte` + `--push-trilho-off` | `--push-polegar-desab` (`--cor-texto-desabilitado`); a **posição** segue `aria-checked` | **segue AA** (`--cor-texto`) |
| hover | `:hover` (não desab.) | linha ganha `--cor-superficie-2` | — | — |
| pressionado | `:active` | linha `--cor-superficie-3`; **borda do trilho sobe para `--cor-texto-2`** (mantém 3:1) | — | — |
| foco | `:focus-visible` | anel 2 px `--cor-foco`, offset 2 px (no botão inteiro) | — | — |

- **Contraste medido [V]:** borda do trilho desligado × cartão **3,57** (escuro) / **3,84** (claro); × página **3,88** / **3,27**; polegar desligado × trilho **7,99** / **10,37**; trilho ligado × cartão **9,32** / **5,99**; polegar ligado × trilho **9,72** / **6,41**; foco × cartão **11,05** / **6,12**; foco × página **11,99** / **5,22**.
- **Teclado:** `Space`/`Enter` alternam; foco permanece no controle; nada de `tabindex` positivo; desabilitado = `disabled` (0 paradas).
- **Reduced motion:** `transition: none` em trilho, polegar e linha (`@media (prefers-reduced-motion: reduce)`); o polegar **salta** de lado sem deslizar.
- **Catálogo:** `index.html#c71` (folha `telas\_estados.html` nos 2 temas com `.is-hover`, `.is-pressionado`, `.is-foco`).

## C72 · Linha de tipo de aviso (`.push-tipo`)

```html
<div class="push-tipo">
  <button type="button" class="push-tipo__btn" role="switch" aria-checked="true" aria-describedby="conta-notif-vez-d">
    <span class="push-tipo__rotulo">«É sua vez» no combate</span>
    <span class="ms-switch" aria-hidden="true"><span class="ms-switch__polegar"></span></span>
  </button>
  <p class="push-tipo__desc" id="conta-notif-vez-d">Quando o turno chegar ao seu personagem, se você não estiver com a mesa aberta.</p>
</div>
```

- Mesmo interruptor do C71; **a descrição NÃO é clicável** (fica fora do botão, ligada por `aria-describedby`).
- 360: rótulo à esquerda (quebra em até 2 linhas), trilho à direita; em 1280 a linha continua em 1 coluna (cartão de 600 px).
- `disabled` em A (T=0 / `prefs: null`), em **B com `prefs: null`** (PUT falhou — PU-23) e em D; em B (`prefs != null`) e C, habilitado se `T > 0`. **Prefs default: desligados** (REV24-01): `aria-checked` = valor salvo do tipo; sem prefs, `aria-checked="false"` (polegar à esquerda) — **nunca** "ligado" em interruptor desabilitado.
- Grupo: `<div class="push-tipos" role="group" aria-labelledby="conta-notif-tipos" aria-describedby="conta-notif-legenda">` com `<h3 class="push-tipos__titulo" id="conta-notif-tipos">O que você recebe</h3>` e `<p class="push-tipos__legenda" id="conta-notif-legenda">Vale para todos os aparelhos.</p>`.
- Nota de T=0 (A): `<p class="push-tipos__nota">Ative as notificações em um aparelho para escolher.</p>` (em D **não** aparece — `com_nota=False`).

## C73 · Banner de permissão contextual (`.push-banner`) — NP-02

```html
<section class="push-banner" role="region" aria-labelledby="push-pm-t" data-pm="PM-2">
  <div class="push-banner__corpo">
    <h2 class="push-banner__titulo" id="push-pm-t">Avisar quando for sua vez?</h2>
    <p class="push-banner__texto">Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.</p>
  </div>
  <div class="push-banner__acoes">
    <button type="button" class="ms-btn ms-btn--primario ms-btn--48 push-banner__primario" aria-label="Ativar avisos neste aparelho">Ativar avisos</button>
    <button type="button" class="ms-btn ms-btn--terciario push-banner__secundario" aria-label="Agora, não — não perguntar de novo neste aparelho">Agora não</button>
  </div>
</section>
```

- **Onde:** primeiro elemento do conteúdo da tela do momento, depois do título/kicker, antes do corpo; mesma largura da coluna; **nunca modal** (sem `Dialogo`/`aria-modal`/overlay), sem `aria-live` na aparição.
- **Forma:** cartão `--cor-superficie-2`, borda 1 px `--cor-linha`, **barra esquerda 4 px `--cor-primaria`**, raio `--raio-lg`, padding 16. Título em `--fonte-titulo` 17/700; frase 15/`--cor-texto-2`.
- **Geometria [V]:** 360 → 328×240, botões 291×**48** e 291×**44** empilhados (primário primeiro). 1280 → 880×143, botões lado a lado à direita: `[Ativar avisos]` 129×48 + `[Agora não]` 90×44 (gap 8).
- **Estados:** padrão (PM-1/2/3) · **erro de rede** (o banner continua; o primário vira **[Tentar de novo]** com o mesmo `aria-label`; `.ms-alerta` de erro com `role="alert"` logo abaixo) · **bloqueado inline** (`.push-banner--bloqueado`, `role="alert"`, título = «Os avisos estão bloqueados neste navegador.», `[Como desbloquear]` (C74) + `[Entendi]`) · **ativado** (o banner some; a tela mostra o `role="status"` da própria tela: «Avisos ativados neste aparelho.»).
- **aria da região:** `aria-labelledby` → nome acessível = **título** (com «?»). O `aria-label` do secundário explica a consequência («Agora, não — não perguntar de novo neste aparelho»).

## C74 · Painel «Como desbloquear» (`.push-desbloq__painel`)

```html
<button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="push-desbloq-b" data-desbloq
        aria-expanded="false" aria-controls="push-desbloq-p">Como desbloquear<svg class="ms-icone push-seta" …><use href="#i-seta-baixo"/></svg></button>
<div class="push-desbloq__painel" id="push-desbloq-p" role="region" aria-labelledby="push-desbloq-b" hidden>
  <p class="ap-p">Clique no cadeado ao lado do endereço → Notificações → Permitir. Recarregue a página. Depois toque em «Já desbloqueei, verificar».</p>
  <div class="push-desbloq__acoes">
    <button type="button" class="ms-btn ms-btn--secundario ms-btn--48">Já desbloqueei, verificar</button>
    <!-- no banner bloqueado também: <button class="ms-btn ms-btn--terciario">Entendi</button> -->
  </div>
</div>
```

- Expande **no lugar** (`aria-expanded` no botão, `hidden` no painel, `aria-controls` ligando os dois); seta `#i-seta-baixo` gira 180° sem animação quando `aria-expanded="true"`.
- **Esc** recolhe e devolve foco ao botão (só este componente; o painel não é modal e não prende foco).
- Painel: `--cor-superficie-2` (no banner: `--cor-superficie-1`), borda 1 px `--cor-linha`, **barra esquerda 4 px `--cor-aviso`**, raio `--raio-md`, padding 12×16.
- [Como desbloquear] 48 · [Já desbloqueei, verificar] 48 · [Entendi] 44. Instrução = uma das 6 da copy do PU1 (Chrome/Edge/Brave no computador, Chrome Android, Firefox no computador, Safari no Mac, iPhone/iPad com app, sem identificação).

## C75 · Faixa de reativação (`.push-faixa`) — NP-05

```html
<div class="app-banner ms-banner ms-banner--aviso push-faixa" role="status" data-banner="push-reativar">
  <svg class="ms-icone" width="18" height="18" aria-hidden="true"><use href="#i-alerta"/></svg>
  <div class="ms-banner__corpo">Este aparelho parou de receber avisos.</div>
  <div class="ms-banner__acoes">
    <button type="button" class="ms-btn ms-btn--secundario push-faixa__reativar" aria-label="Reativar avisos neste aparelho">Reativar</button>
    <button type="button" class="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso">
      <svg class="ms-icone" width="20" height="20" aria-hidden="true"><use href="#i-x"/></svg></button>
  </div>
</div>
```

- Reusa `.ms-banner--aviso` (tom de aviso) dentro de `.app-banners` (mesma posição das faixas existentes de `Shells.jsx`, **depois** de offline/WS/limite e antes de «nova versão»); `role="status"`, **não** `role="alert"`.
- [Reativar] 90×**44**, [×] **44×44**, gap 8. 360: a faixa quebra em 2 linhas (360×91) — corpo na linha 1, ações alinhadas à direita na linha 2; 1280: 1 linha (61 de altura).
- **Variante bloqueada** (`.push-faixa--bloqueada`, `np-05-bloqueado.html` — FIX-PU1/REV24-10: `ativou='1'` e a permissão virou `denied`): mesma faixa, texto «Os avisos estão bloqueados neste navegador.», **sem [Reativar]**; `[Como desbloquear]` (C74, 200×48, `aria-expanded`) + `[×]` 44×44; o painel ocupa a linha inteira (`flex: 1 1 100%`) abaixo do corpo e traz a instrução do navegador + `[Entendi]` (71×44) para dispensar a faixa na sessão.

```html
<div class="app-banner ms-banner ms-banner--aviso push-faixa push-faixa--bloqueada" role="status" data-banner="push-bloqueado">
  <svg class="ms-icone" width="18" height="18" aria-hidden="true"><use href="#i-alerta"/></svg>
  <div class="ms-banner__corpo">Os avisos estão bloqueados neste navegador.</div>
  <div class="ms-banner__acoes">
    <button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="push-faixa-desbloq" data-desbloq
            aria-expanded="false" aria-controls="push-faixa-painel">Como desbloquear<svg class="ms-icone push-seta" …><use href="#i-seta-baixo"/></svg></button>
    <button type="button" class="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso">…</button>
  </div>
  <div class="push-desbloq__painel" id="push-faixa-painel" role="region" aria-labelledby="push-faixa-desbloq" hidden>
    <p class="ap-p">…instrução do navegador…</p>
    <div class="push-desbloq__acoes"><button type="button" class="ms-btn ms-btn--terciario">Entendi</button></div>
  </div>
</div>
```

## C76 · Estado informativo discreto (`.push-info`) — E / F / G

```html
<p class="push-info">Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.</p>

<div class="push-info push-info--ios">
  <p class="push-info__titulo">No iPhone e iPad, é preciso instalar o app</p>
  <p class="ap-p">As notificações só funcionam com o Mestral instalado na Tela de Início. …</p>
</div>

<p class="push-info">As notificações estão indisponíveis no momento.</p>
```

- **Sem tom de erro:** `--cor-superficie-2`, borda 1 px `--cor-linha`, **barra esquerda 4 px `--cor-linha-forte`** (neutra), texto `--cor-texto-2`, título `--cor-texto`. **Nenhum ícone de alerta, nenhum vermelho, nenhum botão.**
- Em E/F/G **não** há apoio, interruptor, tipos, nota de privacidade.
- **E** tem duas copy (FIX-PU1): «Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.» (`np-01-e.html`) e, em endereço sem HTTPS (`!isSecureContext`), «Neste navegador não dá para receber avisos do Mestral.» (`np-01-e-http.html`).

## C77 · Bloco «Notificações» (`.push-bloco`) — NP-01

```html
<section class="conta-sec push-bloco" id="conta-notificacoes" aria-labelledby="conta-notif-t" data-variante="B">
  <h2 class="conta-sec__titulo" id="conta-notif-t">Notificações</h2>
  <p class="ap-p push-apoio">Avisamos neste aparelho quando for sua vez no combate, quando o mestre marcar sessão e quando alguém aceitar o seu convite.</p>

  <!-- A/B/C/D: linha do interruptor (C71) — em A é o ÚNICO controle (FIX-PU1/REV24-09); em D fica disabled -->
  <div class="push-mestre">
    <button type="button" class="push-switch" id="conta-notif-mestre" role="switch" aria-checked="true" aria-describedby="conta-notif-estado">…</button>
    <p class="push-este" id="conta-notif-estado">Avisos ativos neste aparelho.</p>
  </div>

  <!-- C72 ×3 (grupo) -->

  <!-- UMA região live por bloco (REV24-08): sempre no DOM, vazia em repouso; esvazia em ~8 s -->
  <p class="push-feedback" id="conta-notif-feedback" role="status" aria-live="polite" aria-atomic="true"></p>

  <!-- C78 (só quando há outros aparelhos) -->
  <p class="ap-note push-nota">Os avisos usam o serviço de notificações do seu navegador. Você pode desligar a qualquer momento — sem afetar a sua conta nem a mesa. Detalhes na <a href="/privacidade">Política de Privacidade</a></p>
</section>
```

- **Ordem no `/conta`:** entre «Senha» e «Sair» (clone do `AuthShell largo`; cartão 600 px em ≥720, direto na página em 360). **[V]** bloco em 360: 328 de largura; em 1280: 558 de largura. Altura numa **base única** (`corte.fim − corte.topo` do `medicoes.json`): **360** → A 674 · A+outros 730 · B 643 · B+outros 730 · B com `prefs: null` 808 · C 749 · D 748 · D expandido 916; **1280** → A 599 · A+outros 656 · B 568 · B+outros 656 · B com `prefs: null` 711 · C 656 · D 654 · D expandido 783 — abaixo da dobra, alcançado por rolagem natural. (E/F/G/H/I são curtos: 94–246 px.)
- **A (avisos ainda não pedidos, T=0):** um único controle — a linha `role="switch"` **desligada** (`aria-checked="false"`, 328×48 em 360 · 558×48 em 1280, `aria-describedby="conta-notif-estado"`); o clique/`Space`/`Enter` pede a permissão do navegador (`aria-busy` → B). **Não existe botão «Ativar notificações neste aparelho»** (FIX-PU1/REV24-09). Linha «Avisos desligados neste aparelho.»; tipos **desabilitados e desligados** (`aria-checked="false"` + polegar à esquerda — `REV29-01`) + nota T=0; nota de privacidade. `D-PU2-01`.
- **A+outros (T>0 sem id local):** mesma linha desligada + tipos **habilitados** (prefs da conta) + C78 «todos».
- **B / B+outros:** linha `role="switch"` ligada (`aria-checked="true"`, 48 de alvo, trilho 52×30); linha «Avisos ativos neste aparelho.». **B:** tipos ligados (o cartão salva `{true,true,true}`). **B+outros:** + C78 «outros».
- **B com `prefs: null` (`np-01-b-prefs-null.html`, PU-23 / `REV29-09`):** POST da assinatura ok, PUT `/prefs` falhou. Linha `role="switch"` **ligada** + «Avisos ativos neste aparelho.»; logo abaixo (antes de «O que você recebe») `.ms-alerta ms-alerta--auth ms-alerta--status push-alerta` **`role="alert"`** «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + `[Tentar de novo]` (48, repete **só** o `PUT`); os 3 tipos saem **desabilitados e desligados** (`aria-checked="false"`, sem nota de T=0); nota de privacidade.
- **C (avisos liberados no navegador, sem assinatura):** linha desligada (`aria-checked="false"`); texto «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.» (REV24-14); tipos habilitados (exemplo com prefs mistas: vez ligada, sessão desligada, convite ligado); **C78 «todos»** quando `T > 0` sem id local — na amostra T=1: «Você recebe avisos em 1 aparelho.» + `[Desativar em todos os aparelhos]` (`REV29-02`).
- **D (bloqueado):** linha `disabled` (fora do Tab) com `aria-describedby="conta-notif-estado"` apontando para a linha de bloqueio dentro do `.ms-alerta ms-alerta--aviso ms-alerta--auth` (**sem** `role` no estado estático F-04; `role="alert"` quando vem de negação F-01 3b) + [Como desbloquear] (C74, recolhido; `np-01-d-expandido.html` mostra aberto); tipos desabilitados e desligados; nota de privacidade.
- **E / F / G:** só C76 (ver acima).
- **H (carregando):** `<p class="ap-nota push-carregando" role="status" aria-busy="true">Carregando notificações</p>` + 2 linhas de `.ms-esqueleto` (`aria-hidden="true"`), dentro de `.push-mestre`.
- **I (offline)** `np-01-i.html`: `.ms-alerta ms-alerta--auth` com `role="alert"`, título «Sem conexão», texto «Abrir as notificações precisa de conexão.», `[Tentar de novo]` (48). **I (5xx)** `np-01-i-erro.html`: título «Não consegui abrir suas notificações», texto «Tente de novo em instantes.».

## C78 · Linha «outros aparelhos» (`.push-outros`) — REV24-07

```html
<!-- T > 1 com id local -->
<div class="push-outros">
  <p class="ap-p push-outros__texto">Você também recebe avisos em 2 outros aparelhos.</p>
  <button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-outros__btn" aria-label="Desativar avisos nos outros aparelhos">Desativar nos outros aparelhos</button>
</div>

<!-- T > 0 sem id local (keep:null) — vale em A+outros, B+outros e C -->
<div class="push-outros">
  <p class="ap-p push-outros__texto">Você recebe avisos em 2 aparelhos.</p>
  <button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-outros__btn" aria-label="Desativar avisos em todos os aparelhos">Desativar em todos os aparelhos</button>
</div>

<!-- C, T=1 sem id local (REV29-02): singular -->
<div class="push-outros">
  <p class="ap-p push-outros__texto">Você recebe avisos em 1 aparelho.</p>
  <button type="button" class="ms-btn ms-btn--secundario ms-btn--48 push-outros__btn" aria-label="Desativar avisos em todos os aparelhos">Desativar em todos os aparelhos</button>
</div>
```

- Botão 48, largura do bloco em 360, `auto` em ≥768 (`align-self:flex-start`); sem confirmação (reversível).
- Singular/plural: «em 1 outro aparelho» / «em 2 outros aparelhos»; «em 1 aparelho» / «em 2 aparelhos».

## Tabela de alvos e `aria` (contrato)

| Peça | Elemento | Alvo [V] | `aria`/semântica |
|---|---|---|---|
| C71 interruptor | `button.push-switch[role=switch]` | 328×48 (360) / 558×48 (1280); trilho 52×30 | `aria-checked`, `aria-describedby="conta-notif-estado"`, `disabled` em D; **único** controle em A |
| C72 tipo | `button.push-tipo__btn[role=switch]` | 328×48 / 558×48 | `aria-checked`, `aria-describedby="conta-notif-{vez|sessao|convite}-d"` |
| C73 primário | `button.ms-btn--primario.ms-btn--48` | 291×48 (360) / 129×48 (1280) | `aria-label="Ativar avisos neste aparelho"` |
| C73 secundário | `button.ms-btn--terciario` | 291×44 / 90×44 | `aria-label="Agora, não — não perguntar de novo neste aparelho"` |
| C74 | `button.ms-btn--secundario--48` / `terciario` | `[Como desbloquear]` 200×48 (bloco/faixa) · 291×48 (banner bloqueado 360) · 171×48 (banner 1280); `[Já desbloqueei, verificar]` 209×48 (bloco/banner 1280) · 254×48 (banner 360); `[Entendi]` 254×44 (banner 360) · 71×48 (banner 1280) · 71×44 (faixa) | `aria-expanded`, `aria-controls`; painel `role=region aria-labelledby hidden`; **no banner bloqueado `[Entendi]` fica dentro de `.push-desbloq__acoes`** |
| C75 | `button.ms-btn--secundario` / `ms-btn--icone` | 90×44 · 44×44 | `role=status` na faixa; `aria-label="Fechar aviso"` no ×; `aria-label="Reativar avisos neste aparelho"` |
| C77 feedback | `p.push-feedback#conta-notif-feedback` | — | `role=status aria-live=polite aria-atomic=true` (único do bloco; vazio em repouso; esvazia em ~8 s) |
| C77 linha de estado | `p.push-este#conta-notif-estado` | — | **sem** `role`/`aria-live`; `id="conta-notif-estado"` (alvo do `aria-describedby` do interruptor) |
| C77 alerta PU-23 | `div.ms-alerta.push-alerta[role=alert]` | botão `[Tentar de novo]` 146×48 | `role="alert" aria-atomic="true"`; só em B com `prefs: null` |
| C78 | `button.ms-btn--secundario.ms-btn--48` | 328×48 (360) / 268×48 («todos» em 1280) · 256×48 («outros» em 1280) | `aria-label` conforme a copy («em todos» / «nos outros») |
| Link Política | `a` dentro de `.ap-note` | 118×44 | `min-height:44` pelo `auth.css` (`alvo-min`) |

**Teclado [V] (ordem medida por Tab em 360, tema escuro):** NP-01 B → `Receber notificações neste aparelho` → `«É sua vez» no combate` → `Sessão marcada pelo mestre` → `Convite aceito` → `Política de Privacidade`. NP-01 A → `Receber notificações neste aparelho` → `Política de Privacidade` (os 3 tipos estão `disabled`). NP-01 B com `prefs: null` → `Receber notificações neste aparelho` → `Tentar de novo` → `Política de Privacidade` (os 3 tipos estão `disabled`). NP-01 C → `Receber notificações neste aparelho` → 3 tipos → `Desativar avisos em todos os aparelhos` → `Política de Privacidade`. NP-01 D → `Como desbloquear` → `Política de Privacidade`. NP-02 → `Ativar avisos` → `Agora não`. NP-05 bloqueada → `Como desbloquear` → `Fechar aviso` → `Entendi`. Anel real: `outline: solid 2px`, offset 2 px, `:focus-visible = true` em todos os controles do pacote.
