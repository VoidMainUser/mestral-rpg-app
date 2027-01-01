# 06 · Handoff curto — PU3 (artefatos + `ux\04…08`) e PU5 (`app\web`)

- **Card:** PU2 · **Data:** 2027-01-01 · **Pacote:** `ux\27-push-ui\` · **Base visual:** «Vela e tinta» (`ux\05`); **copy/estados:** `ux\26-push` (**FIX-PU1**, commit `c830403`, sobre `80f4ae2`) **+ R20** (`REV24-xx`).
- **Arquivo que o PU5 copia:** `css\extensoes-push.css` (10 tokens + C71–C78, nenhum hex novo). Amostras 1:1 em `telas\*.html` (o HTML gerado é a referência literal de classe/aria).

## 1 · Para o PU3 (artefatos + `ux\04…08`)

**Artefatos (2 temas, 360 e 1280):**
- **NP-01** — 15 quadros: A (`np-01-a`), A+outros (`np-01-a-outros`), B (`np-01-b`), B+outros (`np-01-b-outros`), **B com `prefs: null`** (`np-01-b-prefs-null`), C (`np-01-c`), D (`np-01-d`), D expandido (`np-01-d-expandido`), E (`np-01-e`), E sem HTTPS (`np-01-e-http`), F (`np-01-f`), G (`np-01-g`), H (`np-01-h`), I offline (`np-01-i`), I erro (`np-01-i-erro`). Bloco entre «Senha» e «Sair» em `/conta` (CM-01 ganha 1 linha). Prints `-rodape` (bloco mais alto que a viewport): `np-01-b-prefs-null` (360 e 1280), `np-01-c` (360), `np-01-d` (360), `np-01-d-expandido` (360 e 1280) — 12 prints.
- **NP-02** — PM-1 (Convites), PM-2 (Combate), PM-3 (Caderno → Sessões), **bloqueado inline** (PM-2), **erro** (PM-2).
- **NP-05** — faixa na Mesa (`.app-banners`): reativar (`np-05`) e bloqueada (`np-05-bloqueado`).
- **C71/C72** — folha de estados (2 temas) em `telas\_estados.html`.
- **Badge NP-03 (P1)** — `03-dossiers\badge-96.svg` / `prints\badge-96.png`.
- **Print da página inteira?** Não: os quadros de NP-01 rolam até o bloco (o topo do cartão fica acima); é o recorte que interessa ao artefato.

**Emendas de documento sugeridas (não feitas aqui — `ux\04…08` são do PU3):**
- `ux\04` §4: registrar a estrutura fechada — **A/B/C/D = só a linha `role="switch"`** (em A o clique pede a permissão; em D `disabled`), 1 parada de Tab · linha persistente **sem `role`** (`#conta-notif-estado`, alvo do `aria-describedby`) · **uma** região `role=status` (`#conta-notif-feedback`) por bloco, esvaziando em ~8 s; D estático sem `role`, D por negação com `role=alert`. Acrescentar: em **A** (e D) os 3 tipos saem **desligados** (`aria-checked="false"`, polegar à esquerda — `REV29-01`); em **C** o C78 «todos» aparece (T > 0 sem id local — `REV29-02`); **B com `prefs: null`** (POST ok + PUT `/prefs` falho, PU-23) = interruptor ligado + 3 tipos `disabled` + alerta `role="alert"` + `[Tentar de novo]` (`REV29-09`).
- `ux\03` §1: estado A sem interruptor; `.push-este` (não-live) + `.push-feedback` (live); C com o texto de REV24-14; C78 com as duas copy (REV24-07) e **o C78 aparece em C** (T > 0 sem id local).
- `ux\08`: incorporar `PU-01…PU-56` (+ `PU-57…PU-61` do FIX) como AC; anotar E/F/G sem tom de erro, alvos ≥ 44 / primários 48, AA nos 2 temas.

## 2 · Para o PU5 (`app\web`) — markup, aria, classes e tokens

### 2.1 `src/screens/Conta.jsx` — bloco NP-01 (entre «Senha» e «Sair»)

```jsx
<section className="conta-sec push-bloco" id="conta-notificacoes" aria-labelledby="conta-notif-t" data-variante={variante}>
  <h2 className="conta-sec__titulo" id="conta-notif-t">Notificações</h2>
  {/* A–D, H: apoio */}
  <p className="ap-p push-apoio">Avisamos neste aparelho quando for sua vez no combate, quando o mestre marcar sessão e quando alguém aceitar o seu convite.</p>

  {/* A/B/C/D: UM controle — a linha role="switch" (48 de alvo). Em A é aria-checked=false e o clique pede a permissão; em D fica disabled. */}
  <div className="push-mestre">
    <button type="button" className="push-switch" id="conta-notif-mestre" role="switch"
            aria-checked={thisAparelho} aria-describedby="conta-notif-estado" aria-busy={ocupado || undefined}
            disabled={bloqueado || semSuporte || indisponivel} onClick={alternarAqui}>
      <span className="push-switch__rotulo">Receber notificações neste aparelho</span>
      <span className="ms-switch" aria-hidden="true"><span className="ms-switch__polegar"></span></span>
    </button>
    {/* `#conta-notif-estado` vive AQUI quando não é D; em D vive no alerta — NUNCA os dois (REV29-04) */}
    {!bloqueado && <p className="push-este" id="conta-notif-estado">{linhaDeEstado /* A: "Avisos desligados…" · B: "Avisos ativos…" · C: "Os avisos já estão liberados…" */}</p>}
  </div>

  {/* B com prefs === null (POST ok + PUT /prefs falhou — PU-23, REV29-09): alerta + [Tentar de novo] (repete SÓ o PUT) */}
  {variante === 'B' && prefs === null && (
    <div className="ms-alerta ms-alerta--auth ms-alerta--status push-alerta" role="alert" aria-atomic="true">
      <Icon n="alerta" s={20} />
      <div className="ms-alerta__corpo">
        <p className="ms-alerta__texto ms-alerta__texto--unico">Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.</p>
        <div className="ms-alerta__acao"><button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={tentarSalvarPrefs}>Tentar de novo</button></div>
      </div>
    </div>
  )}

  {/* D: aviso (sem role no estático; role="alert" quando vem de negação) + C74 */}
  <div className="ms-alerta ms-alerta--aviso ms-alerta--auth ms-alerta--status push-alerta" role={veioDeNegacao ? 'alert' : undefined} aria-atomic="true">
    <Icon n="alerta" s={20} />
    <div className="ms-alerta__corpo">
      <p className="ms-alerta__texto ms-alerta__texto--unico push-este" id="conta-notif-estado">Os avisos estão bloqueados neste navegador.</p>
      <div className="ms-alerta__acao">
        <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="push-desbloq-b"
                aria-expanded={aberto} aria-controls="push-desbloq-p" onClick={alternarPainel}>Como desbloquear<span className="push-seta" aria-hidden="true"><Icon n="seta-baixo" s={18} /></span></button>
      </div>
    </div>
  </div>
  <div className="push-desbloq__painel" id="push-desbloq-p" role="region" aria-labelledby="push-desbloq-b" hidden={!aberto}>
    <p className="ap-p">{instrucaoDoNavegador}</p>
    <div className="push-desbloq__acoes">
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={verificarDesbloqueio}>Já desbloqueei, verificar</button>
    </div>
  </div>

  {/* C72 ×3 */}
  <div className="push-tipos" role="group" aria-labelledby="conta-notif-tipos" aria-describedby="conta-notif-legenda">
    <h3 className="push-tipos__titulo" id="conta-notif-tipos">O que você recebe</h3>
    <p className="push-tipos__legenda" id="conta-notif-legenda">Vale para todos os aparelhos.</p>
    {TIPOS.map((t) => (
      <div className="push-tipo" key={t.id}>
        <button type="button" className="push-tipo__btn" role="switch" aria-checked={prefs[t.id]} aria-describedby={`conta-notif-${t.id}-d`}
                disabled={tiposDesabilitados} aria-busy={salvando === t.id || undefined} onClick={() => alternarTipo(t.id)}>
          <span className="push-tipo__rotulo">{t.rotulo}</span>
          <span className="ms-switch" aria-hidden="true"><span className="ms-switch__polegar"></span></span>
        </button>
        <p className="push-tipo__desc" id={`conta-notif-${t.id}-d`}>{t.desc}</p>
      </div>
    ))}
    {tiposDesabilitados && !bloqueado && <p className="push-tipos__nota">Ative as notificações em um aparelho para escolher.</p>}
  </div>

  {/* UMA região live por bloco — SEMPRE montada (vazia em repouso); só o texto muda */}
  <p className="push-feedback" id="conta-notif-feedback" role="status" aria-live="polite" aria-atomic="true">{feedback}</p>

  {/* C78: `mostrarOutros` = T > 0 sem id local («todos») ou T > 1 com id local («outros») — inclui C (T=1) */}
  {mostrarOutros && (
  <div className="push-outros">
    <p className="ap-p push-outros__texto">{textoOutros}</p>
    <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 push-outros__btn" aria-label={ariaOutros} onClick={desativarOutros}>{rotuloOutros}</button>
  </div>
  )}

  <p className="ap-note push-nota">Os avisos usam o serviço de notificações do seu navegador. Você pode desligar a qualquer momento — sem afetar a sua conta nem a mesa. Detalhes na <Link to="/privacidade">Política de Privacidade</Link></p>
</section>
```

**Regras de estado (o cliente decide; ver `02-analysis\02` §4 e `05` §2):**
- `A` = linha `role=switch` **desligada** (único controle; clique pede a permissão); `B/C` = linha ligada/desligada; `B` com `prefs: null` = linha ligada + alerta de PU-23; `D` = linha `disabled` + aviso; `E/F/G` = `.push-info` (sem apoio/tipos/nota); `H` = `role="status" aria-busy` + 2 `.ms-esqueleto`; `I` = `.ms-alerta` de erro com `[Tentar de novo]`.
- Tipos: `prefs === null` → **todos desligados** (`aria-checked=false`, polegar à esquerda) e `disabled` em A/D; em B/C, habilitados se `T > 0` **e `prefs !== null`**; **B com `prefs === null` → desabilitados + alerta de PU-23** (`role="alert"` + `[Tentar de novo]`, sem nota de T=0); `T === 0` em B/C → `disabled` + nota. `aria-checked="true"` só em interruptor **habilitado**. O banner salva só o tipo do momento.
- C78: `T > 1` com id local → «em {N−1} outros aparelhos» + `[Desativar nos outros aparelhos]`; `T > 0` sem id local → «em {N} aparelho(s)» + `[Desativar em todos os aparelhos]` (`keep: null`) — **vale também em C** (T=1 → «Você recebe avisos em 1 aparelho.»).
- **Nunca** trocar `#conta-notif-estado` por live; **nunca** montar `#conta-notif-feedback` condicionalmente (deixar sempre no DOM, vazio quando não há mensagem; esvaziar em ~8 s ou no início da próxima ação); **nunca** `role=status` na linha persistente; **nunca** dois `id="conta-notif-estado"` no mesmo bloco (`REV29-04`: em D o id vive no alerta; no `.push-mestre` só quando `!bloqueado`); **nunca** `aria-checked="true"` em interruptor `disabled`. **Nunca** criar um botão «Ativar notificações neste aparelho» (o FIX-PU1 o removeu).
- Foco: fica no controle acionado; em erro o `role=alert` anuncia e o foco **não** se move; `Esc` fecha o painel e devolve foco a `[Como desbloquear]`.
- `aria-busy` no controle durante a ação; `disabled` só em D/G/E/F e tipos desabilitados.

### 2.2 `Campanha.jsx` (Convites), `Combate.jsx`, `Caderno.jsx` (Sessões) — NP-02

```jsx
<section className="push-banner" role="region" aria-labelledby="push-pm-t" data-pm="PM-2">
  <div className="push-banner__corpo">
    <h2 className="push-banner__titulo" id="push-pm-t">Avisar quando for sua vez?</h2>
    <p className="push-banner__texto">Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.</p>
  </div>
  <div className="push-banner__acoes">
    <button type="button" className="ms-btn ms-btn--primario ms-btn--48 push-banner__primario" aria-label="Ativar avisos neste aparelho" aria-busy={ativando || undefined} onClick={ativarPeloBanner}>Ativar avisos</button>
    <button type="button" className="ms-btn ms-btn--terciario push-banner__secundario" aria-label="Agora, não — não perguntar de novo neste aparelho" onClick={agoraNao}>Agora não</button>
  </div>
</section>
```
- **Posição:** primeiro elemento do conteúdo (depois do `h1`/`meta`; no PM-1 depois do `StatusBanner` de confirmação do convite), antes do corpo; dentro do `.app-col`. Sem foco na aparição, sem `aria-live`.
- **Erro:** o banner continua; primário vira `Tentar de novo` (mesmo `aria-label`); abaixo, `<div className="ms-alerta ms-alerta--auth ms-alerta--status push-alerta push-banner-erro" role="alert" aria-atomic="true">…«Não consegui ativar os avisos agora. Nada mudou. Tente de novo.»…</div>`.
- **Bloqueado (negou no prompt):** markup literal igual à amostra `telas\np-02-bloqueado.html` e à `01` C74 — `[Como desbloquear]` sozinho em `.push-banner__acoes`; `[Já desbloqueei, verificar]` **e** `[Entendi]` dentro de `.push-desbloq__acoes` (somem junto com o painel recolhido; `REV29-03`):
```jsx
<div className="push-banner push-banner--bloqueado" role="alert" aria-labelledby="push-pm-t">
  <div className="push-banner__corpo"><p className="push-banner__titulo" id="push-pm-t">Os avisos estão bloqueados neste navegador.</p></div>
  <div className="push-banner__acoes">
    <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="push-desbloq-b" aria-expanded={aberto} aria-controls="push-desbloq-p">Como desbloquear<span className="push-seta" aria-hidden="true"><Icon n="seta-baixo" s={18} /></span></button>
  </div>
  <div className="push-desbloq__painel" id="push-desbloq-p" role="region" aria-labelledby="push-desbloq-b" hidden={!aberto}>
    <p className="ap-p">{instrucaoDoNavegador}</p>
    <div className="push-desbloq__acoes">
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48">Já desbloqueei, verificar</button>
      <button type="button" className="ms-btn ms-btn--terciario" onClick={entendi}>Entendi</button>
    </div>
  </div>
</div>
```

### 2.3 `components/Shells.jsx` (`Banners`) — NP-05

```jsx
<div className="app-banner ms-banner ms-banner--aviso push-faixa" role="status" data-banner="push-reativar">
  <Icon n="alerta" s={18} />
  <div className="ms-banner__corpo">Este aparelho parou de receber avisos.</div>
  <div className="ms-banner__acoes">
    <button type="button" className="ms-btn ms-btn--secundario push-faixa__reativar" aria-label="Reativar avisos neste aparelho" onClick={reativar}>Reativar</button>
    <button type="button" className="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso" onClick={fechar}><Icon n="x" s={20} /></button>
  </div>
</div>
```
- Depois das faixas existentes (offline/WS/limite) e antes de «nova versão»; `role="status"`; `[Reativar]` 44, `[×]` 44×44.
- **Variante bloqueada** (`ativou='1'` + `permission==='denied'`, FIX-PU1/REV24-10): mesma faixa com `push-faixa--bloqueada`, corpo «Os avisos estão bloqueados neste navegador.», **sem `[Reativar]`**, `[Como desbloquear]` (C74, `aria-expanded`/`aria-controls`) + `[×]`, painel `push-desbloq__painel` com a instrução + `[Entendi]` (44) para dispensar na sessão.

```jsx
<div className="app-banner ms-banner ms-banner--aviso push-faixa push-faixa--bloqueada" role="status" data-banner="push-bloqueado">
  <Icon n="alerta" s={18} />
  <div className="ms-banner__corpo">Os avisos estão bloqueados neste navegador.</div>
  <div className="ms-banner__acoes">
    <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn" id="push-faixa-desbloq"
            aria-expanded={aberto} aria-controls="push-faixa-painel">Como desbloquear<span className="push-seta" aria-hidden="true"><Icon n="seta-baixo" s={18} /></span></button>
    <button type="button" className="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso" onClick={fechar}><Icon n="x" s={20} /></button>
  </div>
  <div className="push-desbloq__painel" id="push-faixa-painel" role="region" aria-labelledby="push-faixa-desbloq" hidden={!aberto}>
    <p className="ap-p">{instrucaoDoNavegador}</p>
    <div className="push-desbloq__acoes"><button type="button" className="ms-btn ms-btn--terciario" onClick={entendi}>Entendi</button></div>
  </div>
</div>
```

### 2.4 Outros deltas
| Arquivo | Delta |
|---|---|
| `src/push.js` (ou bloco em `pwa.js`) | `estado()`/`ativar()`/`desativarEste()`/`desativarOutros()`/`sincronizar()`/`lerPrefs()`/`gravarPrefs()` — (PU1 §09 §5.1); **não** há UI aqui |
| `sw/sw-template.js` | `push`/`notificationclick` (PU1 §09 §5.1); sem UI |
| `screens/Legais.jsx` | texto da Política do PU1 §08 §5 — **incluir «Microsoft (Edge no Windows)»** (R20/REV24-11) |
| `public/icons/badge-96.png` (P1) | copiar `ux\27-push-ui\03-dossiers\prints\badge-96.png` (96×96 RGBA, vela branca sobre transparente) |
| `src/styles/` | colar `css\extensoes-push.css` **depois** de `ds.css`/`app.css`/`auth.css` (mesmo bloco de imports de `main.jsx`) |
| `src/screens/{Campanha,Combate,Caderno}.jsx` | gravar `mestral.push.visto.PM-x='1'` na 1ª exibição (nunca reexibe aquele momento); PM-2 exige personagem do jogador no combate (FIX-PU1/REV24-06, -13) |

### 2.5 O que o PU5 NÃO deve fazer
- Não usar `Dialogo`/`<dialog>`/`aria-modal`; não pôr o banner no primeiro carregamento; não usar `role=alert` no NP-05; não usar tom de erro em E/F/G; não redesenhar o interruptor com hex (use os tokens `--push-*`); não reescrever a copy de `ux\26-push\03` (corrigida pelo FIX); não desabilitar o texto com `--cor-texto-desabilitado`; não fazer `:empty { display:none }` no `.push-feedback`.

## 3 · Snapshot de classes e tokens (checklist de cópia)

- **Tokens (10):** `--push-trilho-largura`, `--push-trilho-altura`, `--push-polegar-tam`, `--push-alvo`, `--push-trilho-on`, `--push-trilho-off`, `--push-trilho-borda`, `--push-polegar-on`, `--push-polegar-off`, `--push-polegar-desab`.
- **Classes novas:** `.ms-switch`, `.ms-switch__polegar`, `.push-switch`, `.push-switch__rotulo`, `.push-tipo`, `.push-tipo__btn`, `.push-tipo__rotulo`, `.push-tipo__desc`, `.push-tipos`, `.push-tipos__titulo`, `.push-tipos__legenda`, `.push-tipos__nota`, `.push-bloco`, `.push-apoio`, `.push-mestre`, `.push-este`, `.push-feedback`, `.push-alerta`, `.push-outros`, `.push-outros__texto`, `.push-outros__btn`, `.push-nota`, `.push-carregando`, `.push-esqueleto`, `.push-desbloq__btn`, `.push-desbloq__painel`, `.push-desbloq__acoes`, `.push-seta`, `.push-banner`, `.push-banner--bloqueado`, `.push-banner__corpo`, `.push-banner__titulo`, `.push-banner__texto`, `.push-banner__acoes`, `.push-banner__primario`, `.push-banner__secundario`, `.push-banner-erro`, `.push-faixa`, `.push-faixa--bloqueada`, `.push-faixa__reativar`, `.push-faixa__fechar`, `.push-info`, `.push-info__titulo`.
- **Estados forçados (só catálogo/folha):** `.is-hover`, `.is-pressionado`, `.is-foco` em `.push-switch`/`.push-tipo__btn`.

## 4 · Snapshot de medições (para conferência rápida do PU5)

90 quadros (22 telas × 4 + 2 da folha) · 102 prints (88 + 12 `-rodape` + 2 da folha) · **0** falhas de texto/UI/alvo/overflow/aria/reduced-motion · texto ≥ **5,44:1** · UI ≥ **3,23:1** · foco ≥ **5,22:1** · alvo mínimo 44 · primários 48 · trilho 52×30. Detalhe: `03-dossiers\prints\medicoes.json`.

## 5 · Ajustes do R20c (`FIX-PU2`, `REV29-01…09`)

- **Estado A desligado (`REV29-01`):** em A os 3 `.push-tipo__btn` saem `aria-checked="false"` + `disabled` e com o polegar à **esquerda** (o gerador passou a derivar o default de `checked` de `habilitados`); `medir.mjs` ganhou a asserção (A/D: 3 tipos `false` + `disabled` + polegar na metade esquerda; `[role=switch]:disabled` sempre `false`). A amostra `np-01-a.html` é a referência literal.
- **C78 no C (`REV29-02`):** `np-01-c.html` mostra o C78 «todos» com T=1 — «Você recebe avisos em 1 aparelho.» + `[Desativar em todos os aparelhos]` (regra do PU1 `ux\26-push\03:28`).
- **B com `prefs: null` (`REV29-09` / PU-23):** nova amostra `np-01-b-prefs-null.html` (interruptor ligado; 3 tipos `disabled` + `aria-checked="false"`; `.ms-alerta` `role="alert"` «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + `[Tentar de novo]` 146×48 que repete só o `PUT`); a regra do §2.1/§2.2 agora é `prefs !== null` para habilitar os tipos em B.
- **Handoff (`REV29-03/04`):** `[Entendi]` dentro de `.push-desbloq__acoes`; `#conta-notif-estado` só num lugar (`.push-mestre` quando `!bloqueado`; no alerta em D).
- **Polimentos (`REV29-05…08`):** contagens (90 quadros · 102 prints · 15 estados NP-01); alturas em base única `corte.fim − corte.topo`; comentários do delta CSS; larguras do `04` §3 conferidas com o JSON; clone de `/conta` com «Excluir minha conta» + BackLink inferior em `.ms-auth__links`.
