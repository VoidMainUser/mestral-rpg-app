# 07 · Decisões abertas para o dono (mínimas) — com recomendação

- **Card:** H1 · **Data:** 2026-12-30
- **Regra:** só entra aqui o que muda escopo, custo, segurança ou comportamento de produto e **não** é decisão de UX. Cada item já vem com a **recomendação assumida no plano** — H2/H3 seguem sem esperar; o dono pode mudar antes do U4/U5.
- **Bloqueia U4:** 02 e 04 (valores/rotas do contrato). 01 e 03 só bloqueiam se o dono recusar a recomendação. Os demais seguem com a recomendação.

| ID | Pergunta | Recomendação (assumida no plano) | Alternativa | Bloqueia |
|---|---|---|---|---|
| **DL-01** | **Rota do cadastro:** manter **`/criar-conta`** (já fixada pelo Auth v2 — AV-02) ou criar **`/cadastrar`** (nome citado no enunciado do card)? E `/setup` → qual destino? | **Manter `/criar-conta`.** O Auth v2 (U1/U2/U3) já nomeou e desenhou AV-02 nessa rota (`ux\13\…\01:30`; `03:160`; `08:239`; `ux\14`, `ux\18`). `/setup` e `/primeiro-acesso` redirecionam para `/criar-conta` (0 contas) ou `/entrar` (≥ 1). Zero rota duplicada; zero retrabalho em U3/H3. | criar `/cadastrar` como **alias** que redireciona para `/criar-conta` (não uma segunda tela); ou renomear tudo para `/cadastrar` (retrabalho em 4 documentos + UI + e2e, sem ganho) | não (se aceitar a recomendação); **sim** se quiser renomear |
| **DL-02** | **Primeira conta num servidor com 0 contas e sem provedor de e-mail no ar:** o cadastro do Auth v2 só ativa a conta por **link no e-mail** (24 h). Sem e-mail, ninguém consegue criar a primeira conta depois de aposentar o setup. O que fazer? | **Exigir o provedor de e-mail (Resend + domínio) antes de aposentar o setup** (`ux\13` D-02; `docs\operacao\dominio.md:49`; G1 já depende dele). Aí a 1ª conta nasce igual a qualquer outra (F-09) — nenhum caminho especial, nenhum «conta de mestre». | ativação imediata (sem link) **só** quando há 0 contas: resolve o bootstrap sem e-mail, mas cria um segundo comportamento de cadastro e um risco de «primeiro que chegar vira dono» se o servidor ficar exposto antes do dono criar a conta | **sim** (ordem de implantação U4/U5) |
| **DL-03** | **`POST /api/auth/setup` e `setupRequired` no contrato:** o que fazer com o endpoint e o campo depois que o setup deixa de ser tela? | **O cliente nunca mais chama `/api/auth/setup`.** Manter o endpoint **no servidor** apenas como bootstrap interno (sem UI) **até o Resend estar no ar** (DL-02); retirar (404/410) depois. `setupRequired` continua existindo só para o redirect de `/setup`/`/primeiro-acesso` (LA-30) — não gateia mais `/entrar`, `/criar-conta`, `/esqueci-senha` nem `/`. | remover o endpoint já (mais limpo, mas sem rede de segurança para a 1ª conta se o e-mail atrasar); ou expor `setupRequired` como está (mais simples, mas o cliente precisa deixar de gatear) | **sim** (contrato U4; recomendação já é o desenho) |
| **DL-04** | **Logado em `/`:** sempre `/campanhas` ou ir direto para a Mesa quando a conta tem **1 campanha ativa**? | **1 campanha ativa → `/c/:id/mesa` direto**; 0 ou ≥ 2 → `/campanhas`; se a única estiver arquivada → `/campanhas`. É a regra que já existe no app («sempre abre na Mesa — é onde a noite está», `03:423-441`), aplicada ao retorno pela raiz/PWA. Quem tem 2+ escolhe na lista. | sempre `/campanhas` (mais previsível, 1 toque a mais para quem tem 1 mesa); ou lembrar a última mesa aberta (exige estado novo no cliente/servidor) | **sim** (U4) |
| **DL-05** | **Prova visual da landing:** capturas reais do app (Mesa e Ficha em 360×800) ou landing só tipográfica? | **Capturas reais**, feitas pelo H3/U5 da tela rodando, com legenda e `alt` do que está visível — no máximo 2, ≤ 400 kB somadas. Sem captura real garantida, a seção **não existe** (LA-10). | landing só tipográfica (mais leve, 0 imagem; perde a prova visual que o dono pediu) | não (H2/H3) |
| **DL-06** | **Repetir a linha do convite em `/entrar`?** (hoje ela existe só na landing e no bloco «Tenho um convite» da `/campanhas` vazia) | **Não agora.** O convite chega por **link direto no e-mail** (IV-03) e quem já tem conta volta por `/entrar?voltar=/convite/<token>`; a linha na landing já cobre quem digita o domínio. Se o dono quiser, é só uma frase informativa (sem link) em `/entrar` — não muda rota nem API. | acrescentar «Recebeu um convite? Abra o link que chegou no seu e-mail.» abaixo dos links do `/entrar` (1 linha; copy de U4) | não |
| **DL-07** | **Medição/analytics na landing:** rastreador de terceiros (Plausible/GA etc.) ou nada? | **Nada de terceiros.** A regra do app é sem script/CDN externo (CSP `default-src 'self'`; `01:50`; `ADR-0011:31`) e a privacidade não fala em analytics. Se o dono quiser medir, usar **métricas agregadas no próprio servidor** (contagem de `GET /` sem cookie/identificador), a decidir no U4 — nunca pixel/UTM no cliente. | script de analytics externo (quebra CSP, exige aviso de privacidade/cookies e contradiz a direção) | não |

**Decidido no FIX2 (revisão R2, REV3-01…09; não reabre DL-01…07):** a marca do topo aponta **sempre** para `/` (`Shells.jsx:39` → `to="/"`; logado, o destino é a regra da DL-04: 1 ativa → Mesa; senão `/campanhas`); teto de 10 s do boot com dono (`AuthContext.iniciar`); offline na raiz em 2 ramos (sessão guardada → app em cache; sem → landing + faixa); splash C23 é irmão do app e não conta no MED-BOOT; `theme-color` claro `#ece3d0` obrigatório antes do paint; `localhost` só em dev no link colado. — **Nada mais está em aberto.** O que é decisão de UX está fechado em `01`–`06`: landing em `/` para deslogado (com 4 blocos, CTAs **Criar conta**/**Entrar**, prova real, rodapé legal, estados); logado → app (Mesa se 1 campanha ativa; senão `/campanhas`); papel **por campanha**; `/campanhas` vazia com dois caminhos (criar a 1ª campanha / colar link do convite); só-jogadora e mista; `/setup` e `/primeiro-acesso` → `/criar-conta` ou `/entrar`; nenhum texto de setup; acessibilidade, 2 temas e LA-01…LA-40.

## O que o dono precisa saber antes de decidir (efeitos colaterais)

- **DL-02** é a única com risco de ficar sem saída: sem provedor de e-mail, `Criar conta` emite um link que não chega — e, sem o setup, ninguém entra. Ordem recomendada: **e-mail no ar → depois aposentar o setup**.
- **DL-04** muda onde o PWA instalado abre para quem tem uma mesa só: direto na Mesa. Quem tem duas ou mais continua caindo em `/campanhas` (e pode abrir uma mesa).
- **DL-05** é irreversível só quanto ao custo de captura: se a captura não for feita no H3, a landing fica só com texto (nada de mock).
- **DL-01/DL-03** são nomes/contrato: aceitar a recomendação mantém `ux\03`, `ux\08`, `ux\13`, `ux\14`, `ux\18` coerentes e evita duplicar rotas.

## Decisões de UX fechadas na revisão R2 (FIX2) — para o U4/U5 não adivinharem

| Achado | Decisão do H1 |
|---|---|
| REV3-01 | `checarAcesso` recebe `campanhas: [{id, role, status}]` (`App.jsx:136` projeta `status`; `router.js:83-84` atualiza o contrato); «ativa» = `status !== 'archived'` e a contagem de ativas (0 / 1 / ≥ 2) é feita no `checarAcesso`. |
| REV3-02(1) | A marca do topo (`Shells.jsx:39`) aponta **sempre** para `/` (`to="/"`); logado, `/` aplica a regra do H1 (1 ativa → Mesa; senão `/campanhas`). |
| REV3-02(2) | Teto de **10 s** do boot: dono = `AuthContext.iniciar` (cadeia `/status` → `/me` → `/campaigns`); `Campanhas.carregar` com o mesmo teto → `BlocoErro`; `App` não dispara timeout próprio. |
| REV3-02(3) | O splash C23 (`index.html:62-68`, 1×/sessão) é irmão do app; não conta como frame da landing no MED-BOOT (LA-12) nem precede o `h1` focado (LA-35). |
| REV3-03 | Offline na raiz em **2 ramos** (F-07 ⟲): sessão guardada válida → app em cache; sem sessão → L-01 + faixa. `App.jsx:180-182` é **removido** (LA-14). |
| REV3-04 | `theme-color` do tema claro (`#ece3d0`) é **obrigatório** e trocado antes do paint pelo `tema.js` (LA-16). |
| REV3-05 | Frase do hero sem «ao vivo»: só «em tempo real», uma vez. |
| REV3-06 | `Esc` fecha o painel «Tenho um convite» e devolve o foco ao botão (LA-21); `localhost` só é aceito no link colado em dev — em produção o host precisa ser o do Mestral (LA-22/23). |
| REV3-07 | LA-02: < 400 px sem faixa / < 520 px com faixa; LA-09: ≥ 80% (n≥3; com n=5, ≥ 4 de 5); LA-17: LCP do `h1` após o boot (≤ 2,5 s em 4G lento, `[NV]`) separado de 0 terceiros/CLS. |
| REV3-08 | «NPCs da mesa com o que o mestre publicou; as notas dele ficam só com ele.» (posse no mestre) e «em 1 toque» no bloco da ficha. |
| REV3-09 | `robots index,follow` na raiz fica como sinal, **sem LA próprio** (o app autenticado não é indexável na prática; o crawler que executa JS vê a landing). |

Delta curto e operacional para U4/U5/U6: `ux\19-landing\deltas-para-U4-U5-U6.md`.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Alternativas de rota (DL-01), nascimento da 1ª conta (DL-02), regra do `/` logado (DL-04), cortes (DL-07)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-10 (prova visual), LA-11 (logado), LA-30…LA-33 (setup)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> D-02 (Resend/domínio) e formato herdado
