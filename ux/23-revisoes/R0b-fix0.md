# R0b · Re-review curto do FIX0 — confirmar REV-01…13 (R0) nos artefatos

- **Card:** R0b · Re-review do FIX0 · **Data:** 2026-12-30 · **HEAD revisado:** `7b4c660` («re-review do FIX2») — FIX0 em `d96f7c7`, evidência Pages em `e9e4588`. Todo `arquivo:linha` abaixo é do HEAD commitado.
- **Escopo:** confirmar, REV a REV, se os ajustes do FIX0 (`d96f7c7`) + o que o G3 (`b1b21cb`) já tinha resolvido estão de fato nos artefatos `ux\03…08`, `ux\13`, `ux\14`, `ux\18`. **Nada foi corrigido** — só este arquivo.
- **Método:** leitura de `ux\23-revisoes\R0-lote-inicial.md` + `evidencia\pos-fase-b\fix0-r0.md`; grep/linha no HEAD para cada REV; Chromium real sobre o protótipo local nos pontos tocados (prévia com sessão, Membros); HTTP + conteúdo do GitHub Pages. O FIX1 (`t_d5888205`, REV2-01…06 do R1) estava **running em paralelo, sem commit** durante esta revisão — nada dele foi assumido como feito; onde o FIX1 pode tocar o mesmo ponto, está indicado.

## 1 · Veredito do FIX0: **AJUSTES**

11 de 13 confirmados fechados (corrigidos, já resolvidos pelo G3 ou verificados na publicação). Restam **2 abertos de forma residual** — nenhum é falha de desenho, ambos são **corpo de critério antigo que continua prescrevendo o fluxo abolido**:

- **REV-02 residual de 2ª ordem:** o corpo de **AC-137(e)** (`ux\08-criterios-aceite.md:253`) ainda manda testar «[Copiar mensagem para o mestre] disponível no 409» e o «Esperado» fecha com «(a)–(e) como descrito». A Nota G3 anexada diz que o passo (e) «sai», mas o corpo segue testável — exatamente o defeito que o FIX0 corrigiu em AC-036/055/056 e que o R0 apontou como REV-02 («um QA que rode aprova o comportamento errado»). P-68 (`:613`) referencia AC-137, então o roteiro carrega a prescrição.
- **REV-12(b) segue sem decisão:** a hierarquia de IV-05(b) continua com 3 versões vivas (G1/AC-200 secundário · mockup primário · protótipo [Sair] primário). O FIX0 registrou como «decisão do dono» — correto não escolher sozinho, mas **enquanto o dono não decidir, o achado continua aberto** (e é o mesmo REV2-03 do R1, a cargo do FIX1 alinhar quando houver decisão).

Contagem: CORRIGIDO 5 (REV-03, 04, 07, 10, 13) · JÁ RESOLVIDO (G3) 4 (REV-01, 08, 09 + REV-05) · NÃO SE APLICA/justificado 1 (REV-06) · verificado na publicação 1 (REV-11) · **AINDA ABERTO 2** (REV-02 residual em AC-137, REV-12b). REV-02 conta como aberto pelo resíduo; REV-12(a) está fechado pela redação de 800 px (ver tabela).

| REV | Status | Evidência atual (`arquivo:linha`) |
|---|---|---|
| **REV-01** | **JÁ RESOLVIDO (G3)** | Convite por e-mail nos 6 artefatos: `ux\04` grupo IV-01…IV-06 (75×`IV-0`, 18×«Enviar convite»); `ux\06` 73×`IV-0`; `ux\07` 4×«Enviar convite»; `ux\08:342` AC-179 «sem «Gerar link»». Grep `Gerar link\|Copiar link` em `04/05/06/07` = **0 ação viva** (só negativas). |
| **REV-02** | **AINDA ABERTO (residual)** | AC-099 reformado (`ux\08:453`), P-47 refeito (`:567`), AC-180 usa 800 px (`:343`) — mas **AC-137(e) `:253`** ainda prescreve «[Copiar mensagem para o mestre] disponível no 409» + «(a)–(e) como descrito», referenciado por P-68 (`:613`). Corrigir o corpo (não só a nota) fecha o REV-02. |
| **REV-03** | **CORRIGIDO** | Protótipo: 0×`gerar-codigo`/`authCodigoDeCampanha`/`Código de redefinição` em `04/07`; `ux\03:315` «Sem código de redefinição» e `:433` «Não existe código do mestre… não é aceito» (negativas); `ux\08:452` AC-098 e `:568` P-48 reescritos (conferir ausência). Chromium: `#/c/cr/campanha` Membros sem botão, 0 overflow. |
| **REV-04** | **CORRIGIDO** | `ux\08` AC-052 (`:190`) «[Criar conta de mestre] nasce habilitado — nenhum botão fica `disabled` por campo vazio… sem medidor de força»; AC-053 (`:191`) «[Entrar] nasce habilitado; saídas do auth v2: [Esqueci minha senha], [Criar conta]». Nota de substituição (`:200`) atualizada. |
| **REV-05** | **JÁ RESOLVIDO (G3)** | 0×`mensagemConviteMestre` no protótipo; «Copiar mensagem» só em negativas (`ux\04:1646,4579,4607,4616`; `ux\08:194` AC-056, `:366` AC-197). 409 → [Entrar] → `voltar`. **Exceção: AC-137(e) `:253`** — contada no REV-02 acima; a superfície/app está certo, o corpo do critério é que ficou. |
| **REV-06** | **NÃO SE APLICA (justificado)** | C39 fora do fluxo: `ux\08:268` «Decisão de fluxo (ED-26, P0): o caminho canônico é página (SC-02) — nenhum diálogo… C39 existe no DS fora do fluxo» + AC-168 (`:312`). Protótipo: 0 `[role=dialog]`/`aria-modal` na rota `#/conta/excluir` (medido). O aviso pedido já está no `08`, não só no DS. |
| **REV-07** | **CORRIGIDO** | `ux\14-auth-ui\telas\aceite-convite.html:36`: `ms-btn-google` **antes** do `<form>` (Google 1ª ação → divisor «ou crie sua conta com e-mail e senha» → 3 campos → [Aceitar convite e entrar]). `04/06/07` já estavam (G3). AC-056 (`ux\08:194`) e AC-197 (`:366`) dizem «[Continuar com o Google] é a 1ª ação». |
| **REV-08** | **JÁ RESOLVIDO (G3)** | Protótipo `viewConvite` (`ux\07:4260`): ramos `jaMembro` (`:4283`) → «Você já está nesta mesa» (`:4289`), `mesmoEmail` (`:4284`); `viewConviteAceitar` (`:4348`) volta à prévia com sessão. Chromium: sessão membro em `#/convite/convite-pendente` → h1 «Você já está nesta mesa», botão [Ir para a mesa], 0 overflow, 0 diálogos. Sumiu o «ainda não junta…». |
| **REV-09** | **JÁ RESOLVIDO (G3)** | Cartão C48: `conviteCartaoHTML` (`ux\07:4203-4210`) Mesa · Seu papel · **Para** (`emailMascarado`) · Validade; `ux\06:3513` idem. «Sistema»/«Na mesa» fora do cartão. Prévia deslogada não re-medida ao vivo (sessão demo persiste no proto) — conferida por código + Pages (abaixo). |
| **REV-10** | **CORRIGIDO** | U1 ASCII corrigido: `ux\13…\04-hierarquia…md:55` ([Esqueci] no bloco) + `:63` ordem de tabulação e `:65` «Ajuste FIX0/REV-10… links depois do [Entrar]»; decisão em `ux\13…\08-decisoes-abertas.md:17`. |
| **REV-11** | **CORRIGIDO (publicação)** | 5 URLs Pages = **200** (`/`, `04`, `05`, `06`, `07`); conteúdo novo servido: `06` contém «FIX0/REV-13» ×1, `04` contém «FIX0/REV-03» ×2, `07` sem `gerar-codigo` (×0) e com «Você já está nesta mesa» ×1 (= local ×1). Hashes brutos diferem por publicação (CRLF/escaper do Pages) — conteúdo confere, não byte a byte. |
| **REV-12** | **AINDA ABERTO (b) / (a) fechado** | (a) dobra: `ux\08:338,343` já escrevem «acima da dobra de 800 px» (decisão G2) — redação fechada, falta só o OK do dono. (b) IV-05(b): AC-200 (`ux\08:369`) pede [Entrar] **secundário**; protótipo `ux\07:4314-4315` põe [Entrar] secundário e **[Sair] primário**; mockup desenha Entrar primário. **3 hierarquias vivas** — decisão do dono pendente (= REV2-03 do R1). |
| **REV-13** | **CORRIGIDO** | `.ms-passos li`/`li.is-feito` com `--cor-texto-2` em `05:865,867`, `06:608,610`, `07:865,867`; meta do `06:1734` (escuro mín. 5,44:1; 5.072 nós; M2 4,50→6,62:1) e AC-116 (`ux\08:220`) com a contagem nova. |

## 2 · O que não verificou

- **Prévia deslogada do convite ao vivo** (cartão «Para» mascarado em `#/convite/…` sem sessão): a sessão demo do protótipo não sai pela UI pública medida; conferida por código (`conviteCartaoHTML`) e conteúdo do Pages, não por clique deslogado.
- **409 ao vivo** (passo (e) do AC-137): não exercitado em Chromium — a divergência é documental (corpo × nota), não de comportamento; o app nem tem a ação «copiar mensagem» (0× no proto).
- **Contraste por nó refeito:** aceitas as medições do FIX0 (§3.2 da evidência) + leitura do CSS/meta atual; não rodei a varredura de 5.072 nós de novo.
- **Hash byte-a-byte local × Pages:** diferem por publicação; conferido por conteúdo (strings/marcadores), não por SHA.
- **FIX1 (REV2-04/05/06) running em paralelo sem commit:** fora do HEAD revisado; se o FIX1 emendar AC-137 ou alinhar IV-05(b) depois desta revisão, re-marcar REV-02/REV-12(b) como «corrigido pelo FIX1» num R-b posterior.

## 3 · Correção mínima sugerida (para o próximo card, não feita aqui)

1. **AC-137** (`ux\08:253`): reescrever o corpo nos moldes de AC-055/056 — remover o passo (e) prescritivo e o «(a)–(e) como descrito», deixando (a)–(d) + remissão à Nota G3/AC-197/AC-199…201. 1 linha de corpo, sem tocar artefato.
2. **REV-12(b):** decisão do dono entre (A) G1/AC-200 (nenhum primário) e (B) [Sair] primário com DI nova; depois alinhar `05/06/07` + AC-200 numa tacada (já é o REV2-03 do FIX1).

## SOURCES

- `ux\23-revisoes\R0-lote-inicial.md` → REV-01…13 originais (base)
- `evidencia\pos-fase-b\fix0-r0.md` → tabela e medições do FIX0 (`d96f7c7`)
- `ux\08-criterios-aceite.md:190-200,220,253,268,338-369,452-453,567-568,613` → AC-052/053/116/137/168/180/197/200, AC-098/099, P-47/48/68
- `ux\07-prototipo\index.html:4203-4348` → `conviteCartaoHTML`, `viewConvite` (ramos IV-05), `viewConviteAceitar`
- `ux\14-auth-ui\telas\aceite-convite.html:36` → AV-09 com Google primeiro
- `ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md:55,63,65` + `08-decisoes-abertas.md:17` → ordem de foco (REV-10)
- `ux\03-arquitetura-informacao.md:315,433` → Membros/recuperação sem código (REV-03)
