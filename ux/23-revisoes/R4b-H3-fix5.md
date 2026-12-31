# R4b · Re-review curto do FIX5 — confirmar os REV5-01…07 do H3 (artefatos)

- **Card:** R4b · Re-review curto do FIX5 (`ux\04-wireframes\`, `ux\05-design-system\`, `ux\06-mockups\`, `ux\07-prototipo\`, `ux\08`, `ux\03`) · **Data:** 2026-12-30 · **HEAD revisado:** `8308e5b` («docs(review): revisao paralela do M1 (conta e membros)»; FIX5 em `bf28dd2` «docs(ux): ajustes da revisao R4 (H3)», sobre a R4 `cb28e9a`, H3 em `8b1e584`) — todo `arquivo:linha` abaixo é do HEAD commitado lido no disco. **Nada foi corrigido** — só este arquivo foi criado. Paralelos de terceiros no disco (`ux\21-conta-membros\` modificado, `ux\22-conta-membros-ui\` e `.tmp-p3-pyramid\` untracked) não foram tocados.
- **Escopo:** confirmar, um a um, os `REV5-01…07` da R4 (`R4-H3-landing-artefatos.md` §2) no estado pós-FIX5, contra a evidência `evidencia\pos-fase-b\fix5-r4.md` — sem reabrir o que a R4 já aprovou em §3 (literais pós-FIX4, papéis, AC-213…252, percurso do protótipo).
- **Método:** leitura do diff `cb28e9a..bf28dd2` nos 6 artefatos + greps dirigidos no estado atual (`configurada`, `theme-color`, `documentos`, textos antigos do setup) e **medição própria em Chromium** (Playwright de `app\e2e`, artefatos em 360×800 e 1280×720, claro por clique real/alternador e por `localStorage` pré-paint). `web\` do original **não** foi lido nem tocado.

## 1 · Veredito do FIX5

**APROVADO — 7/7 REV5-01…07 confirmados CORRIGIDOS, 0 AINDA ABERTO.** As três telas aposentadas viraram quadro de redirect sem `h1`/formulário (REV5-01), AC-139/AC-142/P-69 foram emendados/reescritos para o redirect (REV5-02), o DS parou de ensinar `?motivo=configurada` (REV5-03), o `theme-color` entrou nos 4 `<head>` trocando junto com o tema — medido (REV5-04), `/documentos` foi desenhada e é alcançável (REV5-05), e a anotação do boot e a cobertura foram limpas (REV5-06/07). Nenhum resíduo REV5 para o X propagar; o único registro para o passe global é o alcance de `/documentos` (§2, REV5-05).

## 2 · REV5-01…07, um a um

**REV5-01 · Bloqueador — CORRIGIDO.**
- `ux\04-wireframes\index.html:1328-1365`: E1 virou `k:'estado'`, `mode:'plain'` — o corpo (`:1334-1341`) é só o cartão «/primeiro-acesso · /setup — aposentadas (replace)» com as duas linhas (0 contas → `/criar-conta`; ≥ 1 → `/entrar`), `five`/`focus`/`beh` do AC-242 e ponteiro para LN-07; sem `h1`, sem formulário, sem [Criar conta de mestre]. O índice (`:865`) rotula «E1 (ficha de redirect — sem tela…)».
- `ux\06-mockups\index.html:2975-2997`: AV-08 manteve o id com `nome` de redirect (`:2977`) e corpo sem `h1`/formulário (`:2980-2995`), na mesma redação.
- Medido: `#e1` no wireframe com **0 `h1`** e **0 `input`/`form`**; `#t-av08` no mockup idem (0/0). Os textos antigos («Sua mesa começa aqui», «Criar conta de mestre»)/`configurada` sobrevivem só em anotações negativas (`beh`/`why`: «0 frames do formulário antigo…», «não existe mais») — nenhum renderiza como tela, que era o cerne do achado.

**REV5-02 · Bloqueador — CORRIGIDO.**
- `ux\08-criterios-aceite.md:255`: AC-139 ganhou «SUBSTITUÍDO por AC-242…AC-244 (LA-30…LA-32)» no título + nota H3/FIX5 («sem tela, sem formulário, sem `409` e sem `?motivo=configurada`») — mesma emenda do AC-052 (`:190`, padrão aceito na R4 §3; o corpo histórico fica sob a nota, não como expectativa executável).
- `:261`: AC-142 — o método abriu só `sessao|senha|saiu|confirmado` (saiu `configurada`) + nota «some `?motivo=configurada`… `/entrar?motivo=configurada` mostra a AV-01 normal, sem faixa».
- `:685`: P-69 reescrito como exercício do redirect (V/360+1280; «Setup aposentado — redirect (AC-242)»; 0 `h1`/formulário/POST; `replace`; cita AC-242/243/245), e `:200` (§2.1.1) registra a emenda AC-139/AC-142.
- Medido no protótipo: `#/setup` e `#/primeiro-acesso` → `#/entrar` (contexto com contas demo), e `#/entrar?motivo=configurada` → AV-01 «Entrar na mesa» **sem faixa** «A mesa já está configurada» (360 e 1280).

**REV5-03 · Bloqueador — CORRIGIDO.**
- `ux\05-design-system\index.html:4970`: a descrição do C29 lista só «sessão, senha, saiu, e-mail confirmado»; `:4988-4993`: o estado «aviso · motivo=configurada» virou «aviso · offline» («Você está sem conexão…»). Grep `configurada` em `ux\05` = **0**, e medido: o texto do documento não contém «A mesa já está configurada». Extra de coerência do FIX5 conferido: no wireframe as menções a «mesa configurada» como motivo saíram de E2/E12 (`ux\04:1393,1703`), ficando só a nota negativa.

**REV5-04 · Atrito — CORRIGIDO.**
- Meta nos 4 `<head>` (`ux\04:8`, `ux\05:7`, `ux\06:7`, `ux\07:7`, `#12100d`) + troca junto com o tema: pré-paint em `ux\05:16-21` e `ux\07:16-21`; toggles em `ux\05:7328-7330` (`aplicarTema`), `ux\07:3432-3434`, `ux\04:1197-1199` (`setTemaDoc`) e no alternador por quadro do mockup (`ux\06:4522-4524`).
- Medido: claro → `#ece3d0` nos 4 (DS e wireframe por clique real; mockup pelo alternador «Claro» do quadro; protótipo e DS também pelo caminho pré-paint com `localStorage=claro` + reload, em 360 e 1280); voltando ao escuro, `#12100d`. Era `null` nos 2 temas no R4; agora fecha o par com `data-tema`/`data-wf-tema`.

**REV5-05 · Atrito — CORRIGIDO (ramo desenhar).**
- Wireframe: E13b «Documentos — índice das páginas legais» (`ux\04:1771-1820`; `h1` «Documentos», 1 frase, 3 cartões com botão de 48 px, [Voltar para Entrar]), citado no texto de cobertura (`:476`); total de telas foi a 87 (medido: 87 `section.screen`, `#e13b` com `h1` «Documentos»).
- Protótipo: `documentos` entrou nas rotas públicas **antes** do guarda (`ux\07:3571-3572`), `viewDocumentos()` (`:7256-7272`) + `case 'documentos'` (`:7290`), e as páginas legais apontam de volta (`:4628` em `/licenca`, `:7250` em `/privacidade`/`/termos`) — mesmo DOM do app registrado na evidência do FIX5.
- `ux\03:170,200,818` atualizadas (índice em E13b/`#/documentos`). Medido: `#/documentos` em 360 e 1280 abre **sem sair da rota** (não cai mais em `#/campanhas`), `h1` recebe o foco inicial, 3 cartões (Privacidade · Termos · Licença e créditos), **0 alvo < 44 px**, overflow 0.
- **Alcance (registro, não reabertura):** DS e mockups não desenham `/documentos` (grep `documentos` = 0 em `ux\05`/`ux\06`) — o mesmo alcance de `/licenca` hoje, que no mockup é só `href` no rodapé, sem tela legal nomeada. A correção mínima pedia desenhar **ou** retirar de `ux\03`; desenhou-se onde a rota vive (wireframe + protótipo). Se o X quiser a tela legal também no mockup/DS, é decisão do passe global, não resíduo do REV5-05.

**REV5-06 · Polimento — CORRIGIDO.** `ux\04:4829`: «Boot (LN-02): esqueleto de boot — lockup de marca (símbolo 96 + «Mestral» 34), **não o splash C23** — …». Grep «lockup do C23» = 0 no wireframe (o splash C23 continua irmão do app, contrato do MED-BOOT intacto).

**REV5-07 · Polimento — CORRIGIDO.** `ux\08:715`: a linha de cobertura virou «Auth v2 (entrar/criar/recuperar/trocar; **setup aposentado → P-74/P-75, AC-242**) | P-65–P-69 | AC-107–AC-142».

## 3 · Medições próprias (Chromium, 360×800 e 1280×720)

| Artefato | Medido | Resultado |
|---|---|---|
| `ux\07` protótipo | `#/documentos` 360/1280: hash mantido, `h1` «Documentos» com foco, 3 cartões, 0 alvo < 44, overflow 0; `#/setup`/`#/primeiro-acesso` → `#/entrar` sem texto antigo; `#/entrar?motivo=configurada` sem faixa; claro pré-paint `#ece3d0`, escuro `#12100d` | OK |
| `ux\04` wireframes | 87 telas; `#e1` 0 `h1`/0 campo; `#e13b` `h1` «Documentos»; toggle «Claro» → `theme-color #ece3d0` + `data-wf-tema=claro`; overflow 0 (360) | OK |
| `ux\06` mockups | 103 telas (contagem intacta); `#t-av08` 0 `h1`/0 `form`/`input`; alternador «Claro» → `theme-color #ece3d0`; overflow 0 (360) | OK |
| `ux\05` DS | clique no segmento «Claro» → `data-tema=claro` + `#ece3d0`; «A mesa já está configurada» ausente do texto; overflow 0 (360) | OK |

**0 erro de console / `pageerror`** em todos os passos. Os números batem com a evidência do FIX5 (`evidencia\pos-fase-b\fix5-r4.md` §2) — conferida linha a linha, não só repetida.

## 4 · O que não verificou

- **Ramo 0 contas do redirect no protótipo** (`ux\07:3568-3570`: `setupFeito ? #/entrar : #/criar-conta`): o storage limpo re-semeia contas demo, então mediu-se o ramo ≥ 1 conta → `#/entrar`; o ramo 0 → `#/criar-conta` foi **lido**, não exercitado com base zerada (mesma ressalva do R4 e do FIX5).
- **`/documentos` logado:** medido deslogado; logado segue o mesmo `return null` das públicas (`ux\07:3571-3572`), lido no código, sem percurso logado repetido.
- **Contraste AA re-medido e matriz de Tab completa:** não re-executados — confio nos números commitados (H2 FIX4/R3b; DS) + probe de alvos/overflow/foco pontual. O cartão C29 «offline» usa os mesmos tokens já medidos.
- **Leitor de tela real, Safari/iOS, Firefox, zoom 200%, LCP/CLS, MED-5S (LA-09):** fora do alcance headless — nada aqui aprova esses eixos.
- **GitHub Pages (publicado × HEAD):** não re-conferido por HTTP (o FIX5 registrou 5 URLs 200 idênticas ao seu HEAD; rebuild é do fechamento/ops/X).

## SOURCES

- `ux\23-revisoes\R4-H3-landing-artefatos.md` §2 → REV5-01…07 (evidência e correção mínima) · `evidencia\pos-fase-b\fix5-r4.md` → correções aplicadas e medições do FIX5
- `ux\04-wireframes\index.html:8,1197-1199,1328-1365,1393,1703,1771-1820,4829` → E1 redirect (REV5-01), E2/E12 sem `configurada`, E13b (REV5-05), boot (REV5-06), `theme-color` (REV5-04)
- `ux\05-design-system\index.html:7,16-21,4970,4988-4993,7328-7330` → C29 sem `configurada` (REV5-03), `theme-color` (REV5-04)
- `ux\06-mockups\index.html:7,2975-2997,4522-4524` → AV-08 redirect (REV5-01), `theme-color` (REV5-04)
- `ux\07-prototipo\index.html:7,16-21,3432-3434,3568-3572,4628,7250,7256-7272,7290` → redirect do setup (REV5-02), `theme-color` (REV5-04), `/documentos` pública (REV5-05)
- `ux\08-criterios-aceite.md:190,200,255,261,685,715` → AC-139/AC-142/P-69/cobertura (REV5-02/07) · `ux\03-arquitetura-informacao.md:170,200,818` → `/documentos` desenhada
- Chromium (Playwright `app\e2e`): protótipo 360×800+1280×720 (`#/documentos` h1/foco/3 cartões/0 alvo < 44/overflow 0, `#/setup`+`#/primeiro-acesso`→`#/entrar`, `?motivo=configurada` sem faixa, claro/escuro pré-paint) + DS (clique «Claro») + wireframes (87 telas, `#e1` 0/0, `#e13b`, toggle) + mockups (103 telas, `#t-av08` 0/0, alternador) — 0 erro JS
