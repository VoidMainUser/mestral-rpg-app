# 06 · Handoff — SES3 (artefatos + `ux\04…08`) e SES5 (web, `app\web\`)

- **Card:** SES2 · **Data:** 2026-01-01 · **Base:** `01-componentes-sessoes.md` (anatomia), `02-tokens-novos.md` (tokens), `03-telas-e-estados.md` (amostras), `05-decisoes-e-divergencias.md` (D/DIV), `ux\28-sessions\02-analysis\09-handoff-ses2-ses3-ses4-ses5.md` (contrato).
- **Em conflito com a L2, a L2 vence.** Números medidos: `03-dossiers\prints\medicoes.json`.

## 1 · Para o SES3 (artefatos + `ux\04…08`)

1. **Componentes novos:** **C79…C88** (10) de `01-componentes-sessoes.md` §1 — copie a tabela e o markup de referência.
2. **Amostras:** `telas\` (16 amostras + `_estados.html`); em `ux\06`/`ux\07`, incorporar **SS-01** (A–I: `ss-01-a…ss-01-i-longos`) e **SS-02** (A–D: `ss-02-a-1-outro…ss-02-d-5xx`) ao mockup de `/conta` (**CM-01**, `ux\21`/`ux\22`), **entre «Notificações» e «Sair»**; 2 temas; 360 e 1280. **SS-03** = reuso de CM-05 (`ux\22-conta-membros-ui\telas\entrar-sessao.html`), sem peça nova.
3. **`ux\08`:** anotar que o bloco é UI de **SES-01…SES-48** (critérios UX de `ux\28\06-criterios-aceite-ses.md`); **não renumerar** os critérios; se a faixa de AC (artefato) precisar de entradas, siga a regra do card (**após as AC-343 — o SES3 começa em AC-344**; conferir o maior AC vigente antes de numerar; **não** é desta camada numerar AC). P1: SES-06, 21, 30, 32, 38, 42, 47, 48.
4. **`ux\21` (MC-56):** a parte «não existe gerenciar sessões/aparelhos, sair de todos os aparelhos» sai (o bloco existe agora) — já previsto por SES1 `09` §2; a ordem da CM-01 ganha a linha do bloco novo.
5. **`ux\03` §8.1/§8.7:** estados de `/conta` ganham o bloco de sessões; **sem rota nova** em §7.
6. **`README.md`:** a proposta «Gerenciar sessões ativas / dispositivos por usuário» só sai quando o **SES5 entrar no deploy** (anotar no card de fechamento do SES5, como em PU1/RL1).
7. **`decisoes\`:** fora do SES3 (nota de ADR em `ux\28\08` §7 — arquiteto/SES4).

## 2 · Para o SES5 (`app\web\`)

### 2.1 · Onde monta
- `app\web\src\screens\Conta.jsx` — componente próprio (ex.: `SecaoSessoes` em `Conta.jsx` ou `components/sessoes.jsx` — decisão do SES5) montado **entre a seção «Notificações» (PU1) e a seção «Sair»** (`Conta.jsx:111-112`, `<section className="conta-sec"><h2 className="conta-sec__titulo">Sair</h2>`). Se o PU1 ainda não estiver no código, montar **entre «Senha» (`Conta.jsx:91-92`) e «Sair»**.
- **Raiz:** `<section className="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t" data-variante="B">` com `<h2 className="conta-sec__titulo ses-bloco__titulo" id="conta-sessoes-t" tabIndex={-1}>Onde você está conectado</h2>`.
- **Não** alterar «Sair», «Excluir minha conta», «Notificações», `router.js`, `App.jsx`, `AuthContext.sair`.
- **CSS:** copiar `css\extensoes-sessoes.css` (8 tokens + C79–C88, sem hex novo) para o local de estilos do app (ex.: `styles/sessoes.css` importado junto de `auth.css`; o concat `css\sessoes-ui.css` é só das amostras).

### 2.2 · Estado e chamadas
| Ação | Chamada | Sucesso | Erros → estado |
|---|---|---|---|
| montar / refazer | `get('/api/auth/sessions')` (`api.js`; **sem** `noAuthRedirect` — 401 cai no fluxo global) | 200 `{sessions, total}` → B (`total ≥ 2`) ou C (`total = 1`) | `err.status === 0` (offline) → D: `TX_ERRO_OFFLINE`; `5xx` → D: `TX_ERRO_5XX`; `401` → global (ADR-0022 §6) |
| [Sair deste aparelho] | `del('/api/auth/sessions/' + encodeURIComponent(id))` | **`204`** (nova **ou** 204 idempotente — SES-39; REV36-04) → F-03: remove a linha, anúncio normal de saída (03 §7: «Você saiu de {rotulo}.…»), `GET` silencioso; **`404`** → F-04/H: remove a linha, anúncio «Esse aparelho já não estava conectado. A lista foi atualizada.», `GET` silencioso | `409 current_session` → alerta «Esse é o aparelho onde você está» / «Para sair aqui, use Sair.» + `GET`; `429` → F (usar `err.retryAfter`); offline/5xx → alerta (03 §6: «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.» · «Não consegui desconectar o aparelho» / «Nada mudou. Tente de novo.») + [Tentar de novo] que repete **a mesma** chamada |
| [Sair dos outros aparelhos (N)] | 1º clique → abre SS-02 (C85) | — | — |
| confirmar SS-02 | `post('/api/auth/sessions/revoke-others', {})` | 200 `{revogadas: N}` → lista vira C; anúncio 03 §7 (N=0 → «Não havia outros aparelhos conectados.»); foco → `h2` | `429` (com `retryAfter`); offline → «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.»; 5xx → «Não consegui desconectar os aparelhos» / «Nada mudou — eles continuam conectados. Tente de novo.» — grupo **continua aberto** para retentar (SS-02 D) |

- **`ApiError`:** `err.status === 0` = offline; `err.retryAfter` (número, header `Retry-After`); `err.code === 'too_many_requests'`; helpers existentes `mensagem429(err)` e `mensagemRede(tipo)` (`components/auth.jsx:243-258`) usam o mesmo texto de 429 («Muitas tentativas. Aguarde {N} s e tente de novo.»).
- **Lista não é cacheada:** não usar `guardarCache`/`lerCache`/`localStorage`.
- **Revalidação no foco (F-10 / SES-29):** `visibilitychange`/foco da janela, usuário logado, `navigator.onLine !== false`: `get('/api/auth/me', { noAuthRedirect: true })` com throttle 30 s; 401 → `window.dispatchEvent(new CustomEvent('mestral:nao-autorizado'))`; sem `setInterval`; aba oculta não dispara. (É do `AuthContext`/`App`, não do bloco.)
- **Datas:** helper de `03` §2 (rótulo local) + `<time dateTime={iso} title="{dd/mm/aaaa} às {HH:MM}">`. O texto do rótulo vem do `rotulo` do servidor (nunca re-derivar no cliente).

### 2.3 · Markup/aria (referência = `01-componentes-sessoes.md` §2–§11 e `telas\*.html`)
- **Região viva única:** `<div className="ms-sr" role="status" aria-live="polite" aria-atomic="true">{anuncio}</div>` **no fim do `<section>`**, presente desde o estado A (vazia na carga). Limpar ao começar nova ação, preencher no fim. Nunca conter lista/botões.
- **`aria-disabled` (REV26-02, P0):** botões ocupados/aguardando NÃO recebem `disabled`; recebem `ariaDisabled="true"` + `ariaBusy="true"` (React: `aria-disabled="true"`), com guarda no `onClick` (`if (ocupado) return`). O `disabled` só seria aceito se o foco fosse reposto manualmente — o desenho **não** usa `disabled` em nenhum botão do bloco. Vale para: `.ses-acao` («Saindo…»), `.ses-em-massa__btn` (429), confirmar e [Cancelar] do SS-02 (ocupado).
- **429 (REV26-11):** mostrar a mensagem com a contagem em `.ms-alerta.ms-alerta--aviso.ses-espera` **sem `role`/`aria-live`** (o texto muda 1×/s, com `setInterval` de 1 s local até zerar, e reabilita o botão ao fim); o anúncio sai **uma vez** pela região viva (`role="status"`). Icon: `info` (`ICONE("info", 20)`), não `alerta`.
- **Erro (C87) — alinhado a `ux\28\04` §4 (REV36-02 / FIX-SES2; canônico = `ux\28\04` §4, apoiado por `ux\28\03` §8 e `ux\28\09` §5.3):** usar o `AlertaAuth` existente com `foco={false}` (o alerta é `role="alert"`; o componente põe `tabIndex=-1` no alerta). **O foco vai programaticamente para [Tentar de novo]** do alerta em todo erro de carga D (inclusive no retry que falha) e em todo alerta de erro de revogação com retry (DELETE/POST); o `409 current_session` (sem retry) mantém o foco onde estava. **Não** espera o usuário tabular (texto antigo desta §2.3, superado — veja DIV-07 em `05-decisoes-e-divergencias.md`). Um alerta por vez; some no sucesso.
- **Selo (C82):** `<span className="ms-selo ses-selo"><span className="ses-selo__ponto" aria-hidden="true"/>{'Este aparelho'}<span className="ms-sr">{' (onde você está agora)'}</span></span>`.
- **Linha (C81):** `<ul className="ses-lista" aria-label="Aparelhos conectados">` + `<li className={"ses-linha" + (atual ? " ses-linha--atual" : "") + (saindo ? " ses-linha--saindo" : "")}>`; botão da linha: `aria-label={'Sair deste aparelho — ' + s.rotulo}`; **`s.rotulo` renderizado como texto**.
- **Foco após remover a linha (F-03 / `ux\28\04` §4 — canônico; esta §2.3 só reproduz, ver DIV-07):** ir para o botão «Sair deste aparelho» da próxima linha de outro aparelho; se não houver, para `document.getElementById('conta-sessoes-t').focus()` (o `h2` tem `tabIndex={-1}` e `.ses-bloco__titulo:focus` desenha o anel). Confirme que o elemento ainda existe depois do re-render (`useEffect`/`ref`).
- **SS-02 (C85):** `<div className="ms-confirmar ses-confirmar" role="group" aria-label="Confirmar saída dos outros aparelhos" aria-describedby="ses-conf-corpo">`; `[Cancelar]` com `autoFocus` (ou `useEffect` → `.focus()`), confirmar com rótulo TX-15a (1 outro) / TX-15b (2+); **os dois** `.ms-btn--secundario .ms-btn--48`; `Esc` fecha e devolve foco ao gatilho; ao abrir, o gatilho some. **Nunca** `Dialogo`/`<dialog>`/`aria-modal`.
- **Sem hover-only, sem spinner, sem colapso animado.** Contagem do 429 sem animação.
- **Notas do rodapé (TX-03 e TX-03c):** `<div className="ses-notas">` com dois `<p className="ap-note ses-em-massa__nota">` — **TX-03** «O aparelho onde você está agora só sai pelo botão **Sair**, logo abaixo.» (com `<b>Sair</b>`) e **TX-03c** «O último uso é atualizado a cada 5 minutos.» — no fim do bloco, **em todos os estados** (inclusive A, sob o esqueleto, e D, sob o alerta; e no SS-02 A–D, sob o grupo). SES-46 (P0): a TX-03c fica **sempre** visível no bloco — a histerese de 5 min do `last_seen_at` torna o «Último uso» aproximado.

### 2.4 · Textos (literais de `ux\28\03`; NÃO copiar de `02` §4 — DIV-02)
`03` §1–§8. Em especial: «Onde você está conectado» · TX-02 · TX-03 · **TX-03c** («O último uso é atualizado a cada 5 minutos.» — sempre junto da TX-03, em `.ses-notas`) · «Este aparelho» · «Sair deste aparelho» · «Sair dos outros aparelhos» / «(N)» · «Saindo…» · «Você só está conectado neste aparelho.» · «Carregando onde você está conectado…» · erros de `03` §6 · SS-02 de `03` §5 · anúncios de `03` §7.

### 2.5 · Testes (sugestão de e2e — `sessions.spec.mjs`)
- estados A–I com `page.route`/stubs: 200 (1 sessão, 2+), 500, offline (`route.abort`), 429 com `retry-after`; `DELETE` 204 (nova) / **204 idempotente (SES-39 → anúncio normal, F-03)** / 404 (→ H) / 409 / offline / 500; `POST revoke-others` 200 `{revogadas:0|1|2}`/429/500.
- Tab: ordem = DOM (linhas → massa); foco não vai para `document.body` ao clicar em «Sair…» (REV26-02: `document.activeElement` continua o botão enquanto `aria-busy="true"`); foco vai à próxima linha/`h2` após remover.
- SS-02: foco em [Cancelar]; `Esc` devolve ao gatilho; confirmação → C + foco no `h2`.
- `aria-live` não muda 1×/s no 429 (observar `MutationObserver` na região `.ms-sr` = 1 mutação por 429; `.ses-espera` não tem `role`).
- Sem `disabled` em botões do bloco (assertiva de DOM — o `medir.mjs` desta camada já reprova).
- **TX-03c presente em todos os estados** do bloco (A, B, C, D, E, F, H, I, SS-02 A–D): `expect(bloco).toContainText('O último uso é atualizado a cada 5 minutos.')`; a nota não é anunciada em região viva (é texto estático).
- `visibilitychange` com `page.evaluate` → `GET /api/auth/me` 401 → fluxo global para `/entrar?motivo=sessao&voltar=%2Fconta`.
- `Legais.jsx`: parágrafo de `ux\28\08` §5 em «Quais dados guardamos» (quando o deploy for do SES5; `VIGENCIA` com o dono).

## 3 · Rastreabilidade (o que esta camada prova)

| Critério SES1 | Evidência nesta camada |
|---|---|
| SES-01…07 (IA/encaixe/visual) | `03-telas-e-estados.md` §1–§2; prints 360/1280 × 2 temas; bloco entre «Notificações» e «Sair» `[V]` |
| SES-10/11 (C: só este) | `ss-01-c.html` — `.ses-vazio`, sem botão, TX-03 + TX-03c |
| SES-12…16 (E/H) | `ss-01-e-linha-saindo`, `ss-01-e-linha-removida`, `ss-01-h-ja-nao-estava`; `aria-disabled` (REV26-02); **REV36-04:** `204` (novo ou idempotente, SES-39) = anúncio normal (amostra E); só `404` = H (amostra H) |
| SES-17…20 (SS-02) | `ss-02-a…d`; 2 botões secundários 48; `role=group`; `autofocus` em Cancelar |
| SES-21/22 (erro ao revogar) | `ss-01-d-*`, `ss-02-d-*` (C87) |
| SES-23 (429) | `ss-01-f-429`; contagem não-live + anúncio único (REV26-11) |
| SES-24 (erro de carga) | `ss-01-d-offline`, `ss-01-d-5xx` |
| SES-43…48 (a11y/datas) | `04-contraste-alvos-medicoes.md`: 0 falhas AA/UI/foco/alvo/overflow; `<time datetime>` válido; literais de `03` conferidos; **TX-03c** (§2.4) nas 16 amostras (`EXIGE` do `medir.mjs`) e bucket «há 4 h» no `_estados` |
| REV26-02 / REV26-11 / REV26-01 / REV26-10 | D-SES2-06/07/11; DIV-04/05 |

> O que é do SES4 (rotas, banco, `user_agent`, `rotulo`, `409`, rate limit) e do SES5 (implementação/testes/Política) **não** é provado aqui.

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md` → anatomia C79–C88 (markup/aria)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\02-tokens-novos.md` → tokens do delta
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\05-decisoes-e-divergencias.md` → D-SES2 / DIV
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\css\extensoes-sessoes.css` → delta entregável
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\index.html` → catálogo 1:1
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\09-handoff-ses2-ses3-ses4-ses5.md` → contrato de rotas (SES1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Conta.jsx` → onde montar (somente leitura)
