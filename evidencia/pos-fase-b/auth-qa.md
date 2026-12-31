# QA do auth v2 (U7) — paridade + aceitação em navegador real

- **Card:** U7 (`t_ca94ae4c`) · **Data:** 2026-12-31 · **Base:** `b7067ac` (HEAD no início; o FIX-U6 `t_3a4a03d5` editava `app\web`/`app\e2e` em paralelo, sem commit, durante esta aceitação — ver §5)
- **Método:** Playwright/Chromium real contra `app\server` local (DB temporário, `NODE_ENV=e2e`, `MAIL_TRANSPORT=memory`), viewports **1280×720** e **360×800**, **teclado** (Tab/Enter/Esc), **2 temas** (escuro/claro via `localStorage mestral.tema`). Probe próprio em 3 corridas (scripts em `%LOCALAPPDATA%\hermes\profiles\qa-engineer\cache\scratch\u7-probe\`, resultados em `results3.json`) + suítes versionadas completas. Prints em `evidencia\pos-fase-b\auth-shots\` (prefixos `01-`…`14-`, `41-42`, `61-72` são deste probe; os demais são do U6).
- **Régua:** `ux\13-auth-ux` AX-01…36 + `ux\08` AC-107…310 (auth v2 AC-107…142, exclusão AC-143…178/ED-01…36, convite AC-179…212/IV-01…34, landing AC-213…252/LA-01…40, conta/membros AC-253…310/MC-01…58). Matriz atualizada: `app\docs\fase-b\paridade-final.md` (linhas 24–41).

## 1 · Veredito: **COM RESSALVAS**

O auth v2 está funcional e bem coberto: as três suítes estão verdes, o probe próprio passou na maioria dos critérios (foco, atributos, erro de campo, 429, offline, uniformidade de cadastro/esqueci no contrato, landing/papéis, `/privacidade`+`/termos`, convite por e-mail na UI, exclusão com confirmação forte). As ressalvas são **três comportamentos de tela** que o probe reprovou (U7-A1 redefinir com token usado; U7-A3 sessão expirada sem aviso em 1 de 2 tentativas; U7-A2 harness do cooldown de 60 s) e os pontos **REV11-02/03/04 já conhecidos do FIX-U6** em andamento — nenhum bloqueador de segurança ou de fluxo principal foi encontrado, mas A1 e A3 merecem correção no U8/FIX-U6 antes do push (U9).

**Contagem do probe próprio (checks nomeados): OK 41 · FALHA 5 · NV 4** (50 checks somando as 3 corridas; retestes de harness contam como check, mas a causa está indicada em cada falha — ver §4). Suítes: server **154/154** (27 arquivos) · web **149/149** (15 arquivos) · e2e **127 passed + 1 flaky** (128 execuções; §3).

## 2 · Tabela de aceitação (probe próprio + suítes)

| Critério | Verificação | Status | Evidência |
|---|---|---|---|
| AX-01/AC-107 título+ação em ~5 s | landing e `/entrar` nos 2 viewports, h1 focado | OK | foco inicial `H1 "Entrar na mesa"`; prints 01–05 |
| AX-02/AC-108 0 overflow horizontal | `scrollWidth ≤ innerWidth` (landing, entrar, legais, excluir) | OK | 360: sw=360; 1280: sw=1280; prints 01–04, 13–14 |
| AX-03/AC-109 alvos ≥44, ações ≥48 | medição de todos os controles focáveis | OK | landing 0 <44 (CTAs 48 px); `/entrar` 0; excluir 0 |
| AX-04/AC-110 foco visível/ordem/h1 | Tab completo em `/entrar`; `activeElement` na abertura | OK | `Google → E-mail(username) → Senha → Mostrar → Entrar → links`; h1 no load |
| AX-05/AC-111 tudo por teclado | Enter envia; Mostrar com Enter; login só por Enter a 360 | OK | login Enter 360 → `/campanhas`; Mostrar alterna `type=text`+`aria-pressed` |
| AX-07/AC-113 atributos sem autofocus | MED-DOM em `/entrar` | OK | e-mail `autocomplete=username, autocapitalize=none, spellcheck=false, inputmode=email`; senha `current-password` sem minlength; `form novalidate`; 0 autofocus |
| AX-08/AC-114 erro de campo/ação sem códigos | submit vazio; senha curta (criar/redefinir); credencial errada; trocar atual errada | OK com ressalva | inline+foco OK; credencial → «E-mail ou senha não conferem» (sem 401); **§4 U7-A4** (`aria-describedby` órfão quando só há erro = REV11-03) |
| AX-10/AC-116 contraste AA, nunca só por cor | medição automática de texto nos 2 temas (landing, entrar) | OK | 0 pares < AA (4,5:1 texto) na landing ×2 temas e em `/entrar` 360; texto carrega o significado |
| AX-11/AC-117 tema+splash+deep link | deep links com token (confirmar/redefinir) | OK | token intacto na URL; splash some sem roubar foco (probe dismiss); tema claro sem flash medido nas telas |
| AX-14/AC-120 offline | contexto offline em `/entrar` | OK | «Entrar precisa de conexão. Tente de novo…» em ≤1,5 s, campos preservados, sem fila; print 07 |
| AX-16/AC-122 botão Google | presença/rótulo/altura nas telas de entrada | OK | «Continuar com o Google» 48 px, `disabled=false` (provider ligado no harness); print 05 |
| AX-18/AC-124 erros do Google | `/entrar?erro=google_cancelado` | OK | «Você cancelou o acesso pelo Google…» exibido; (demais códigos cobertos por `auth-v2.test.jsx`) |
| AX-19/AC-125 conta Google (5 cenários) | server `google-auth.test.js` + `auth-v2.test.js`; e2e `10-google-stub` | PARCIAL → NV | contrato coberto com JWKS local; **conta Google real/JWKS de produção = NV** (§6) |
| AX-22/AC-128 cadastro enxuto, senha 10+ | 9 chars → inline; `mesas longas` (10, com espaço) aceita | OK | erro inline+foco no campo; 10 aceito → `/criar-conta/enviado`; print 08 |
| AX-23/AC-129 cadastro uniforme | novo × existente (verificado) no mesmo navegador | OK | mesma tela «Verifique seu e-mail», sem «já está cadastrado», sem sessão; e-mail `verify_email` no stub; print 10 |
| AX-24/AC-130 tela «Verifique seu e-mail» | após cadastro; cooldown/reenvio | PARCIAL | texto/validade 24 h OK; reenvio moldado pelo cooldown de 60 s (ver U7-A2) — coberto por `auth-v2.test.jsx` + e2e 09 |
| AX-25/AC-131 429 com Retry-After | mock com corpo real `{error:too_many_requests}` + `Retry-After: 12` | OK | «Muitas tentativas. Aguarde 12 s e tente de novo.», botão `disabled`; print 41 (o 1º mock do probe 1 usou corpo inventado `rate_limited` e caiu no texto genérico — harness do probe, não do app) |
| AX-27/AC-133 confirmar e-mail | válido; reuso anônimo; sem sessão | OK | válido → «E-mail confirmado»; reuso → «Não deu para confirmar… expirou ou já foi usado» + saídas; print 64 |
| AX-28/AC-134 esqueci uniforme | API (existe×inexiste) + UI | OK no contrato | API: 202×2 e 429×2 idênticos (`too_many_requests`); UI: ver U7-A2 (cooldown) |
| AX-29/AC-135 redefinir sem token / token lixo | `/redefinir-senha` e `?token=lixo123` | PARCIAL | sem token → «Link incompleto» + saídas OK; token lixo **pré-submit** mostra o formulário sem pré-validação (divergência registrada pelo U6 §2.3: o 410 só aparece ao enviar) |
| AX-30/AC-136 redefinir válido | link real do stub → curta → válida → login com a nova | OK | curta → `aria-invalid=true`; válida → `/entrar?motivo=senha`; login com a nova → `/campanhas`; prints 61–62 |
| **AX-29 (token usado)** | **reabrir o mesmo link após o reset** | **FALHA** | **§4 U7-A1** — print 63 |
| AX-31/32, IV, AC-137/138 convite+voltar | prévia pública; aceite; conta existente/outro e-mail/Google | OK | prévia sem conteúdo da mesa, e-mail mascarado `c•••@u7.local`; e2e 02/14 verdes; print 69 |
| AX-33 emendado (AC-242…244) setup aposentado | `/setup`, `/primeiro-acesso` | OK | `/setup` → `/entrar` (≥1 conta), sem tela/`motivo=configurada` |
| AX-34/AC-140 trocar senha | atual errada; campos; só-Google | OK | «Senha atual incorreta.» inline + foco; campos `current-password,new-password`; print 65 (só-Google = coberto por teste/e2e do FIX-U6 em curso) |
| AX-36/AC-142 motivos em `/entrar` | `?motivo=sessao`, `?erro=google_cancelado` | OK | textos exibidos; `voltar` externo = coberto por `router.test.js` |
| ED (AC-143…178) exclusão | página sem diálogo; EXCLUIR; senha errada/certa; login pós-exclusão | OK | [Cancelar] antes do destrutivo, linha «Falta:…»; EXCLUIR errado bloqueia; senha errada → inline e `GET /me`=200; certa → `/conta/excluida` e login=401; prints 71–72 |
| IV (AC-179…212) convite por e-mail | UI do GM convida → pendente; prévia | OK | lista mostra o e-mail pendente; e-mail `invite` no stub; print 68 (reenviar/revogar/cooldown = e2e 14) |
| LA (AC-213…252) landing + papéis | 2 vp × 2 temas; `/` logado; campanhas vazia | OK | 0 overflow, CTAs 48 px, 0 contraste < AA, reduced-motion sem animações; `/` logado → `/mesa`; prints 01–04 |
| MC (AC-253…310) conta/membros/sessão/OG | `/conta`; Membros; OG | PARCIAL | `/conta` OK; OG OK (1200×630); Membros: GM único OK, foco [Cancelar] OK, **Esc não fecha (REV11-04)**; sessão expirada = **U7-A3** |
| Legais `/privacidade` `/termos` | públicas, h1 único, 360 | OK | prints 13–14 (conteúdo = `legais.test.jsx`) |
| Transversais teclado virtual (AX-12) | altura reduzida emulada | NV | campo/submit alcançáveis nos probes; teclado iOS real = NV (§6) |

## 3 · Suítes reais (rodadas de verdade pelo U7)

| Suíte | Comando | Resultado |
|---|---|---|
| server | `cd app\server && npm test` (Vitest) | **154/154** em 27 arquivos (6,6 s) — inclui `auth-v2*`, `google-auth`, `mailer`, `auth-security`, `routes-coverage`, `ws*`, morte (`death-unit`, `hp-unit`, `combat-death`), V/D (`dice`, `rolls`) |
| web | `cd app\web && npm test` (Vitest) | **149/149** em 15 arquivos (6,3 s) — inclui `auth-v2`, `legais`, `auth-401`, `router`, `tema`, `ficha`, `feed`, `compositor`, `pwa*`, `outbox` |
| e2e | `cd app\e2e && npm run e2e` (Playwright, 2 projetos) | **127 passed + 1 flaky** de 128 execuções (6,0 min) — flaky: `02-convites` mobile «aceite com conta nova a partir do link cai direto na Mesa» passou no retry. **Ressalva:** o FIX-U6 editou `app\web` e specs de `app\e2e` durante esta corrida (build feito no início, specs lidos ao longo dela), então o número mistura código pré/pós-FIX; o teardown encerrou o servidor (PID 27276) e removeu o dataDir |

As suítes antigas (auth, morte, V/D, offline/outbox, mesa/feed, combate, catálogo, export/import) seguem verdes nas três — nenhuma regressão detectada nas linhas 1–23 da paridade.

## 4 · Falhas (esperado × obtido) — não corrigidas aqui

### U7-A1 — Redefinir com token já usado mostra o formulário em vez de «não vale» (AX-29/AC-135, P0)
- **Esperado:** abrir `/redefinir-senha?token=<já usado>` → mesma tela «Este link não vale mais» ([Pedir novo link] / [Voltar a entrar]), **sem** campo de senha.
- **Obtido:** o formulário «Redefinir senha / Nova senha» aparece normalmente (campo visível); o comportamento é o mesmo do token lixo pré-submit — o `410 link_invalid` só aparece ao **enviar**. O link usado foi consumido no reset anterior (single-use no servidor OK: o envio com a senha nova funcionou e o token não autentica de novo), mas a **tela** não antecipa o estado inválido.
- **Evidência:** `auth-shots\63-redefinir-token-usado-1280.png` (probe 3). Mitigação parcial: no envio, o servidor responde 410 e a UI mapeia para «não vale» (coberto por `auth-v2.test.jsx`). **Correção sugerida (U8/FIX):** pré-validar o token ao abrir (ou manter a divergência documentada pelo U6 §2.3 e emendar o AC-135). Dono: frontend (U6/FIX-U6).

### U7-A2 — «Esqueci» ×2 ao mesmo e-mail em sequência colide no cooldown de 60 s (harness × produto)
- **Esperado (AX-28):** dois pedidos (existe × não existe) terminam na mesma tela «enviado» para comparação visual direta.
- **Obtido:** o 2º pedido ao **mesmo** e-mail dentro de 60 s responde `429` (bucket uniforme REV10-01, correto por segurança) e a tela volta a «Esqueci minha senha» com «Muitas tentativas. Aguarde…». O contrato de uniformidade está OK na API (202×2; 429×2 com o mesmo corpo `{"error":"too_many_requests"}`) — a colisão é do **teste**, não enumeração. Registrado para o U9 não repetir o padrão nos testes manuais/e2e (usar e-mails distintos por caso, como faz o e2e 09).

### U7-A3 — Sessão expirada cai em `/entrar?voltar=…` sem o aviso `motivo=sessao` (MC/AC-291…300, P1)
- **Esperado:** com a sessão invalidada por outra sessão, a próxima chamada autenticada → `/entrar?motivo=sessao` mostrando «Sua sessão expirou…» (com `voltar`/`perdidos`).
- **Obtido (probe 3):** caiu em `/entrar?voltar=%2Fcampanhas` **sem** faixa de motivo (o guard de rota levou a `/entrar` por falta de sessão, não pelo caminho 401→motivo). No probe 1 o mesmo cenário não chegou ao destino (página travou na rota). O e2e versionado `12-conta-membros-sessao-og` está **verde nos 2 viewports** para este fluxo (401 real → motivo → login → volta), então o comportamento existe; o que falta é o guard de navegação direta (`/campanhas` sem sessão) também carregar o motivo — ou o probe não ter forçado o caminho 401 que o app usa. **Correção sugerida:** unificar o guard com o caminho 401 (motivo + voltar) e cobrir com um caso e2e de navegação direta deslogada. Dono: frontend (U6/FIX-U6).

### U7-A4 — `aria-describedby` órfão quando o campo só tem erro (AX-08/AC-114) — **conhecido: REV11-03 do FIX-U6**
- Campo com erro: `aria-invalid=true` e foco corretos, mas `aria-describedby="campo-_r_0_-desc"` aponta para um id **inexistente** quando não há texto de ajuda. Em criar-conta (com ajuda) o id existe. Não é achado novo: é o REV11-03, já em correção no FIX-U6 (`t_3a4a03d5`). Validado como pendente no código do início da aceitação.

### U7-A5 — Esc não fecha as confirmações inline de Membros (MC/AC-272…290) — **conhecido: REV11-04 do FIX-U6**
- Abrir «Remover» foca **[Cancelar]** (correto); pressionar Esc **não** cancela nem devolve o foco ao gatilho. É o REV11-04, já em correção no FIX-U6. Print: `auth-shots\67-membros-remover-confirmacao-360.png`. (O efeito da remoção pela UI não foi confirmado neste probe — botão seguinte removeu o grupo errado; o e2e 12 cobre remover/sair/transferir nos 2 viewports e está verde.)

### Observações (não são falhas novas)
- **429 genérico com corpo fora do contrato** (probe 1): mock com `{error:"rate_limited"}` caiu no texto «Não consegui falar com o servidor…» — o contrato real é `too_many_requests` (provado OK no probe 3). Vale o registro para quem mockar a API.
- **Teto de 10 s do boot** (REV11-02) e copy «Sair da campanha» (REV11-01): conhecidos do FIX-U6, não re-medidos aqui.

## 5 · Interação com o FIX-U6 em paralelo

O FIX-U6 (`t_3a4a03d5`) editava 8 arquivos de `app\web\src` + `tema.js` + specs de `app\e2e` (10, 11, 12, 14) e adicionava `test\r10-ajustes.test.jsx`/`test\contraste.test.js` **durante** esta aceitação, sem commit até o fechamento. Consequências honestas:
1. Os probes 1–3 mediram o código de `b7067ac` (build anterior) — os REV11-01…09 aparecem como **pendentes conhecidos**, não como achado novo (conforme a nota do orchestrator).
2. A corrida e2e completa do U7 (127+1 flaky) reaproveitou o `dist` do início e leu specs editados no meio — o verde é real para aquele script, mas **não é prova do estado final pós-FIX**. Recomenda-se uma re-execução curta (specs 09–14) após o commit do FIX-U6, no U9.
3. Os números de `app\web` (149/149) são pré-FIX; o FIX adiciona arquivos de teste cujos totais entram na re-execução.

## 6 · O que não deu para verificar (NV)

- **Conta Google real / JWKS de produção:** fluxo GIS exercitado só com stub (script/resposta interceptados no e2e 10; chaves locais no servidor). Origens JS/consent screen = checklist do dono (U9).
- **Envio real de e-mail (Resend):** só o mailer stub (`memory`) foi exercitado; entregabilidade/SPF/DKIM = U9.
- **Leitor de tela real (NVDA/VoiceOver), Safari/iOS, Firefox:** validação em Chromium headless + árvore/medidas DOM; leitores reais = NV (já declarado desde o A9/B4).
- **Teclado virtual em aparelho real** (AX-12): campo/submit alcançáveis na emulação; iOS Safari/TalkBack = NV.
- **Convite expirado por tempo:** não criável via API (TTL mínimo 1 dia); coberto no servidor (`auth-v2-invites`) e pela tela de link inválido.
- **Seção «A mesa por dentro» da landing:** não implementada no U6 (sem capturas reais) — fora do aceite, registrado na doc do U6.

## 7 · Teardown (prova)

Todos os servidores efêmeros do probe morreram com o processo-filho (sem `LISTENING` nas portas 64176/52806/59529 após o fim): probe 1 PID 10544 (morto), probe 2 PID 37092 (`taskkill` + sem LISTENING), probe 3 PID 37616 (morto). O e2e versionado encerrou o servidor 27276 no teardown (`[e2e] teardown: servidor 27276 encerrado, dataDir … removido`). Nenhum servidor ficou de pé; o git só tem os arquivos deste card + os do FIX-U6 em andamento + `.tmp-p3-pyramid/` de terceiro.

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md
 -> matriz completa (B4 1–23 intactas + auth v2 24–41 com status U7)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\auth-shots\
 -> prints numerados deste probe (01–14, 41–42, 61–72) + capturas do U6
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\revisao-u6.md
 -> REV11-01…09 (conhecidos do FIX-U6, validados como pendentes)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> AX-01…36 (régua deste QA)
C:\Users\jonna\AppData\Local\hermes\profiles\qa-engineer\cache\scratch\u7-probe\results3.json
 -> medições brutas do probe (JSON)
