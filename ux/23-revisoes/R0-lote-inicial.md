# R0 · Revisão paralela do lote inicial (auth v2) — U1–U3, E1–E3, G1–G2

- **Card:** R0 · Revisão retroativa ao lote já entregue · **Data:** 2026-12-30 · **HEAD revisado:** `20d7e5e` («UI de convite por email») — todo `arquivo:linha` abaixo é do **HEAD commitado**, não da árvore de trabalho (ver §0).
- **Escopo:** fidelidade em cadeia UX→UI→artefatos, DS «Vela e tinta» (tokens, 2 temas, AA, ≥44), «menos é mais», fluxo sem becos, acessibilidade, copy PT-BR, contagens/índices/links, telas antigas, coerência wireframe↔mockup↔protótipo↔critérios. **Nada foi corrigido** — só este arquivo foi criado.
- **Método:** leitura das pirâmides `ux\13…18` + artefatos `ux\03…08` no HEAD; Chromium real sobre o protótipo local (1280×720 e 360×800 via emulação, Tab real, foco, alvos, overflow); GitHub Pages conferido por HTTP/hash. Prints do protótipo: nenhum salvo (medições em texto, abaixo).

## 0 · Estado da árvore e do publicado (contexto, não é achado contra o lote)

- A árvore de trabalho tinha edição **não commitada de terceiro** em `ux\04-wireframes\index.html` (e, durante a revisão, também em `ux\05-design-system\index.html`) — parece o G3/consistência em curso (contagens 73→79, blocos IV-01…IV-03). **Fora do HEAD `20d7e5e`, não foi revisada nem tocada.** Por isso `git_status` final não pode ser «limpo» sem incluir trabalho alheio: o commit do R0 leva **só** `ux\23-revisoes\R0-lote-inicial.md` e o push ff publica só ele; os arquivos de terceiro continuam sujos na árvore local.
- **GitHub Pages ≠ HEAD local:** `HEAD` local = remoto (`20d7e5e` via `git ls-remote`), mas o conteúdo servido em `voidmainuser.github.io/mestral-rpg-app/ux/04…07` difere do HEAD (hashes SHA-256 distintos; ex.: `04` local 390.357 B vs servido 317.188 B; `07` local 616.005 B vs servido 521.423 B — o servido tem `EXCLUIR`×0 e `Enviar convite`×0, ou seja, está **atrás** do commit da exclusão). Páginas respondem 200, mas **não** mostram o lote E/G completo. → REV-11.

## 1 · Veredito por card

| Card | Veredito | Síntese (1 linha) |
|---|---|---|
| **U1** UX login v2 (`ux\13`) | **APROVADO** | Mapa, fluxos, copy, hierarquia e AX-01…36 fecham sem becos; as decisões que o U2/U3 seguiram estão todas na pirâmide. |
| **U2** UI login v2 (`ux\14`) | **AJUSTES** | Componentes C24…C32 fiéis ao U1 com AA/alvos medidos, mas o aceite põe o formulário antes do Google (REV-07) e a ordem de foco diverge do desenho ASCII sem o U1 ter confirmado (REV-10). |
| **U3** Login v2 nos artefatos (`4e8f066`) | **AJUSTES** | AV-01…10 entraram em 04/05/06/07/08/03 de forma coerente, mas sobrou o código do mestre vivo no protótipo (REV-03), AC-052/053 ficaram contraditórios (REV-04) e a prévia/aceite do protótipo ignora a sessão como no U1 (REV-08/09). |
| **E1** UX exclusão (`ux\15`) | **APROVADO** | Página (não modal), 2 travas, consequências e ED-01…36 testáveis; o conflito com o card E2 está declarado, não escondido. |
| **E2** UI exclusão (`ux\16`) | **AJUSTES** | SC-01…03 fiéis ao E1 com medições, mas entrega o diálogo C39 que o E1/ED-26 proíbe no fluxo — como componente fora do fluxo está correto; o risco é o E3/U6 o ligarem sem rever o ED-26 (REV-06). |
| **E3** Exclusão nos artefatos (`40e9e27`) | **APROVADO** | O mais fiel do lote: página SC-02, sem diálogo no fluxo, C39 só como componente congelado, AC-143…178 um-a-um dos ED. |
| **G1** UX convite por e-mail (`ux\17`) | **APROVADO** | Modelo nominal por e-mail fechado (uniforme, reenviar/revogar, IV-01…34); a única tensão (dobra 400 px) está declarada para o G2/G3. |
| **G2** UI convite por e-mail (`ux\18`) | **AJUSTES** | C42…C50 fiéis ao G1 com AA/alvos medidos e telemetria honesta da dobra, mas com 2 desvios de forma a confirmar (REV-12) — e o G3 ainda não entrou nos artefatos (REV-01/02). |

**Resumo:** 4 APROVADO (U1, E1, E3, G1) · 4 AJUSTES (U2, U3, E2, G2). Contagem de achados: **Bloqueador 3 · Atrito 8 · Polimento 2** (REV-01…13).

## 2 · Achados

### Bloqueadores

**REV-01 · Bloqueador · Dono: G3 (card ainda não entregue) · Dono sugerido: frontend**
- **Evidência:** `ux\07-prototipo\index.html:5933,5938` («Gerar link de convite», botão `gerar-convite`), `:5922,5926` («Este link aparece uma só vez aqui — copie agora» + [Copiar link]); `ux\04-wireframes\index.html:4207,4223,4226`; `ux\06-mockups\index.html:2323-2325` («Convite é link (sem campo de e-mail)… uma só vez»); `ux\05-design-system\index.html:3641` («Gerar link de convite»); `ux\03-arquitetura-informacao.md:312,380`.
- **Errado:** o G1/G2 decidiram **remover** o «copiar link» do GM (DI-01 do G1: token só no e-mail; recuperação = reenviar/revogar) e o G2 foi entregue (`ux\18`, commit `20d7e5e`), mas **nenhum** artefato `04…08` incorporou IV-01…06/C42…C50 no HEAD: busca por `IV-0`, `Enviar convite`, `Convidar por e-mail` e `ms-conv-` nos 6 artefatos = **0 ocorrências**. Quem abre o protótipo/DS hoje aprende o fluxo **antigo e proibido** pelo G1 (link copiável por WhatsApp, quebra a nominalidade).
- **Correção mínima:** card G3 (já previsto na cadeia G1→G2→G3): trocar G2 (wireframe)/convites (mockup+protótipo) pelo formulário por e-mail + lista C46, registrar C42…C50 no DS, incorporar IV-01…34 como AC-179…212 e emendar AC-099/055/056. Até lá, este achado é o bloqueio — não é defeito do G1/G2.

**REV-02 · Bloqueador · Dono: U1/U3 (critérios) · Dono sugerido: ux**
- **Evidência:** `ux\08-criterios-aceite.md:391` (AC-099 «Convites: gerar, copiar, prévia, revogar»), `:505` (P-47 «gerar (72 h), copiar…»), `:193` (AC-055 «Peça um novo link ao mestre»), `:194` (AC-056 «use Entrar e peça um novo convite»); contra `ux\17-invite-email\01-summary\resumo-ux.md` (decisão 1) e `02-analysis\06-criterios-aceite-iv.md` (IV-01…34).
- **Errado:** o `ux\08` continua **testando o fluxo que o G1 aboliu** (gerar/copiar link, token uma vez). Um QA que rode P-47/AC-099 aprova o comportamento errado e reprova o certo (enviar por e-mail, reenviar com cooldown, revogar inline).
- **Correção mínima:** no G3, emendar AC-099/055/056 e o roteiro P-47 e incorporar os IV como AC novos; marcar AC-099 antigo como substituído (como foi feito com AC-054 em `:192,200`).

**REV-03 · Bloqueador · Dono: U3 · Dono sugerido: frontend**
- **Evidência:** `ux\07-prototipo\index.html:6713-6717` («compatibilidade: código do mestre (Campanha → Membros) ainda vale como token do link» + `authCodigoDeCampanha`), `:5894` (botão «Código de redefinição» em Membros), `:7863-7879` (`gerar-codigo`); `ux\08-criterios-aceite.md:390` (AC-098), `:506` (P-48 «usá-lo em Redefinir senha (público)… AC-054»).
- **Errado:** o auth v2 **aposentou** o código do mestre (`/redefinir-senha` virou link do e-mail; AC-054 substituído por AC-134…136, `ux\08:192,200`). O protótipo ainda **gera, exibe e aceita** o código como credencial válida — tela antiga remanescente que contradiz U1/U2/U3 e ensina um caminho que não existirá.
- **Correção mínima:** remover do protótipo o botão/diálogo «Código de redefinição» e o ramo `authCodigoDeCampanha` em `/redefinir-senha`; emendar AC-098/P-48 (Membros sem código; recuperação só por e-mail). Se o código ficar por compatibilidade de API, registrar a decisão em ADR — hoje não há nenhuma.

### Atrito

**REV-04 · Atrito · Dono: U3 · Dono sugerido: ux**
- **Evidência:** `ux\08-criterios-aceite.md:190` (AC-052 «botão desabilitado até válido; força de senha comunicada»), `:191` (AC-053 «links de saída sempre visíveis (Redefinir senha…)»); contra `ux\14-auth-ui\02-analysis\05-handoff-u3.md:58` («nenhum botão desabilitado por validação local», achado 6), `ux\13-auth-ux\02-analysis\03-copy-pt-br.md` (sem medidor de força) e AC-114/128 do próprio `08`.
- **Errado:** AC-052/053 (antigos, mantidos «valendo» em `:200`) contradizem os AC novos: botão **sempre habilitado** com erro inline, **sem** medidor de força, e em `/entrar` o link é [Esqueci minha senha] (não «Redefinir senha»). Dois critérios testáveis e opostos para a mesma tela.
- **Correção mínima:** emendar AC-052 (sem `disabled` por campo vazio, sem força) e AC-053 (nomes de saída do auth v2) ou marcá-los substituídos pelos AC-107…142.

**REV-05 · Atrito · Dono: U3/G3 · Dono sugerido: ux**
- **Evidência:** `ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md:76,102` (prévia com `Para: a•••@exemplo.com`; «Removido: Copiar mensagem para o mestre»); `ux\07-prototipo\index.html:4020,6793` ([Copiar mensagem para o mestre]), `:3989,4027,6786,6789` («peça um novo convite/link ao mestre»); `ux\04-wireframes\index.html:1643`; `ux\03-arquitetura-informacao.md:424`.
- **Errado:** a saída do `409` no protótipo ainda é «copiar mensagem para o mestre» — exatamente o texto que o G1 removeu (com convite por e-mail, o 409 tem saída direta: [Entrar] → `voltar` → [Entrar nesta mesa]). A copy «peça um novo link ao mestre» também sobrevive em 4 lugares, contra o «Peça a quem te convidou um novo convite pelo e-mail» do G1.
- **Correção mínima:** no G3, trocar a saída do 409 e as 4 frases; manter `mensagemConviteMestre` só se houver decisão contrária registrada.

**REV-06 · Atrito · Dono: E2/E3 · Dono sugerido: ui**
- **Evidência:** `ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md:42-46` («Por que página, não diálogo… Nada de modal»); `ux\16-auth-account-delete-ui\02-analysis\06-divergencias-e-decisoes.md:5,13,15` (entrega dupla: página canônica + C39); `ux\05-design-system\index.html:5171-5172,6227` (C39 no catálogo, «fora do fluxo — ED-26»); `ux\06-mockups\index.html:3248-3253` (CT-DLG congelado, sem `role=dialog`).
- **Errado:** não é erro de desenho — é **risco de cadeia**: o card E2 pedia diálogo, o E1/ED-26 (P0) proíbe, e o E2 entregou os dois. O E3 fez certo (C39 só como componente), mas qualquer U5/U6 que ligue o C39 ao [Excluir minha conta] reprova no ED-26 sem perceber, porque o componente está pronto e no DS com palco vivo (`ux\05:6274`).
- **Correção mínima:** manter como está e travar no handoff do U4/U6: «C39 fora do fluxo; ligar ao fluxo exige rever E1 §2.4 + ED-26 (P0) + ED-06». O DS já diz isso (`:5309`); falta o aviso no `ux\08` além de AC-168 — hoje só AC-143…178 citam C39 em `:268`. Aceitável se o orchestrator confirmar que o aviso basta.

**REV-07 · Atrito · Dono: U2 · Dono sugerido: ui**
- **Evidência:** `ux\14-auth-ui\telas\aceite-convite.html` (formulário antes do Google, citado em `ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md:5(§5)`, `ux\18…\02-analysis\03-telas-e-estados.md:71`); replicado nos artefatos: `ux\06-mockups\index.html:2646`, `ux\04-wireframes\index.html:1635-1637`, `ux\07-prototipo\index.html:4042-4045` (3 campos + [Aceitar] → divisor «ou» → Google).
- **Errado:** em AV-01 o Google é a **1ª ação**; no aceite do U2 (e nos 3 artefatos do U3) ele é a **alternativa depois do formulário**. O G2 corrigiu no convite por e-mail (Google primeiro, IV-04) e mandou o G3 alinhar — ou seja, o lote tem **duas ordens** para a mesma tela AV-09. Não é beco (os dois caminhos funcionam), mas é infidelidade U1→U2 e inconsistência AV-01×AV-09.
- **Correção mínima:** escolher uma ordem (recomendo a do G2: Google primeiro, padrão AV-01) e aplicá-la em `ux\14\telas\aceite-convite.html` + `04/06/07` AV-09; registrar a divergência no `06` do G2 como já decidido.

**REV-08 · Atrito · Dono: U3 · Dono sugerido: frontend**
- **Evidência:** `ux\07-prototipo\index.html:3982-3989` (prévia com sessão: «Este convite vale para uma conta nova… o Mestral ainda não junta um convite à conta que já existe», botão leva ao aceite que recusa) e `:4013-4023` (aceite com sessão = «não entra na sua conta atual» + copiar mensagem).
- **Errado:** o U1 (decisão 7, `ux\13…\01-summary\resumo-ux.md`) e o G1 (IV-05) definem: com sessão, [Entrar nesta mesa] **entra** (`POST /join`, 1 toque); conta diferente só avisa. O protótipo mantém o limite honesto pré-v2 (só conta nova; «exige rota nova — decisão do dono», `:3986`) — ou seja, o U3 aplicou o auth v2 nas telas públicas mas **não** no ramo «com sessão» do convite, que é o caminho principal de quem já tem conta.
- **Correção mínima:** no G3, implementar IV-05(a/b/c) no protótipo (mesmo e-mail / outro e-mail / já membro) e aposentar o texto de `:3986,4018`.

**REV-09 · Atrito · Dono: U3 · Dono sugerido: ux**
- **Evidência:** `ux\07-prototipo\index.html:3975-3980` (cartão da prévia: Mesa · Sistema · Seu papel · Validade · Na mesa — **sem** «Para» mascarado nem «quem convidou»); `ux\06-mockups\index.html:1853-1857` (idem, com «Peça um novo link ao mestre» em `:1861`); contra `ux\17…\03-copy…md:76` e `ux\18…\03-telas…md:59` (C48: Mesa · Papel · **Para** · Validade + «{Mestre} convidou você pelo e-mail»).
- **Errado:** a prévia nos artefatos é a pré-G1: mostra «Sistema» e «Na mesa» (que o G1 trocou) e omite as duas linhas que identificam o convite nominal. Quem confere o protótipo não vê o «Para mascarado» que o `ux\03:327` já promete na rota.
- **Correção mínima:** no G3, trocar o cartão para C48 (4 linhas do G2) em `04/06/07`; «Sistema»/«Na mesa» podem ficar como apoio fora do cartão, se o G3 justificar.

**REV-10 · Atrito · Dono: U1/U2 · Dono sugerido: ux**
- **Evidência:** `ux\14-auth-ui\02-analysis\05-handoff-u3.md:53` (achado 1: «U1 §2 desenha Esqueci acima de [Entrar], mas declara a ordem [Entrar]→[Esqueci] e DOM=visual»); aplicado em `ux\04-wireframes\index.html:1371,1381` e no protótipo medido (Tab: Google→E-mail→Senha→Mostrar→Entrar→Esqueci→Criar conta).
- **Errado:** prevaleceu a ordem de Tab (correta para teclado/leitor), mas o U1 nunca confirmou a troca do desenho ASCII — a pirâmide U1 continua mostrando o link acima do submit. É divergência UX×UI aberta, não defeito de implementação.
- **Correção mínima:** o dono/U1 emenda o ASCII do U1 §2 (links depois do submit) ou aceita por escrito; 1 linha em `ux\13…\08-decisoes-abertas.md`.

**REV-11 · Atrito · Dono: ops/publicação · Dono sugerido: frontend**
- **Evidência:** §0 acima (hashes locais × Pages; `EXCLUIR`×0 no servido). URLs respondem 200 (`/ux/04…07/`), mas o conteúdo é de commit anterior ao `40e9e27` (exclusão) — e, portanto, anterior também ao G3 quando ele vier.
- **Errado:** o dono que valida pelo link público vê artefatos **sem** a exclusão de conta (e sem o convite por e-mail, quando o G3 entrar), enquanto o repo já tem os dois. Divergência repo×publicado sem sinalização.
- **Correção mínima:** `git push origin main` (ff) já está feito no remoto (`20d7e5e`); aguardar/reforçar o rebuild do Pages e conferir hash publicado × HEAD nos 4 artefatos antes de divulgar o link. Registrar no card X (já existe como filho deste R0).

### Polimento

**REV-12 · Polimento · Dono: G1/G2 → G3 · Dono sugerido: ux**
- **Evidência:** `ux\17-invite-email\02-analysis\04-hierarquia…md` §1 («[Enviar convite] inteiro acima de 400 px; h1 < 120 px»); `ux\18-invite-email-ui\02-analysis\06-divergencias…md:1(§1)` (medido: `h1` 169 px, botão 683 px — «não atingível neste shell»); `ux\18…\02-analysis\06…md:4(§4)` (crítica à hierarquia de IV-05(b): primário em [Entrar nesta mesa] com outra conta logada).
- **Errado:** nada de errado no desenho — são 2 tensões **honestamente registradas** pelo G2 que o G3 precisa fechar: (a) o AC de dobra do G1 (IV-02/IV-09) está impossível no shell real; (b) IV-05(b) destaca «entrar com a conta errada» em vez de «trocar de conta». Se o G3 copiar os AC do G1 sem emendar, o teste reprova o desenho certo.
- **Correção mínima:** ao incorporar os IV no `ux\08`, escrever a dobra como «acima de 800 px no 360 (formulário visível)» e decidir IV-05(b) com o dono (manter G1 ou inverter com DI-03).

**REV-13 · Polimento · Dono: U3 · Dono sugerido: frontend**
- **Evidência:** `ux\06-mockups\index.html:1523` («escuro mínimo 4,50:1») × corpo do mesmo arquivo e `ux\08:220` (AC-116 «Medido: mockups 2.449 nós…»); `ux\14…\01-summary` (mínimo claro 5,11:1) e `ux\16/18` (mínimos 5,93/5,11).
- **Errado:** o mínimo escuro de **4,50:1** no mockup é o passo riscado do «Próximo passo» (M2, estado feito) — passa AA por 0,00. Não é falha (≥4,5), mas é o par mais frágil do lote e está enterrado numa meta longa; o AC-116 cita contagem antiga (2.449 nós) que não bate com os 4.102 atuais do `:1523`.
- **Correção mínima:** escurecer o texto riscado um degrau (`--cor-texto-2`→`--cor-texto`) ou registrar o 4,50 como exceção aceita; atualizar a contagem do AC-116.

## 3 · O que está certo (para não reabrir à toa)

- **Cadeia do login (U1→U2→U3) fiel no essencial:** 10 telas AV-01…10, Google redirect puro com rótulo único, senha 10+ com [Mostrar] texto 44×44, respostas uniformes (cadastro/recuperação), `/trocar-senha` separada — presentes e coerentes em `04` (E1–E18), `05` (C24…C32), `06` (AV-01…10), `07` (rotas `#/entrar` etc.) e `08` (AC-107…142 = AX-01…36 um-a-um).
- **Exclusão (E1→E2→E3) é o elo mais forte:** página SC-02 com 5 blocos, 2 travas (senha/e-mail + EXCLUIR), «Falta:…», botão destrutivo só no fim (2447 px no 360), C39 fora do fluxo, AC-143…178 = ED-01…36. No protótipo medido: 0 diálogos no fluxo, 0 overflow.
- **DS «Vela e tinta» respeitado:** tokens reutilizados (110/111), 2 temas por sobrescrita dos mesmos nomes, AA medido nos 3 pacotes UI (mín. texto 5,93 escuro / 5,11 claro no auth e no convite), alvos ≥44 e ações ≥48 — **confirmado por medição própria** no protótipo (ver §5).
- **Critérios sem buracos de numeração:** `ux\08` tem AC-001…178 contínuos, sem duplicados; AC-107…142 (36) e AC-143…178 (36) batem com AX/ED. O problema é de **conteúdo antigo contraditório** (REV-02/04), não de furo.
- **Copy de mesa:** «Não tem volta.», «Nada foi apagado», «Falta:…», «Pode ser uma frase.» fiéis entre E1/E2/E3 e U1/U2/U3; jargão (`token`, códigos HTTP) fora do texto visível das telas novas.

## 4 · Coerência entre artefatos (mapa rápido)

| Tema | Wireframe `04` | DS `05` | Mockup `06` | Protótipo `07` | Critérios `08` | IA `03` |
|---|---|---|---|---|---|---|
| Login v2 / Google / senha | ✅ E1–E18 | ✅ C24–C32 | ✅ AV-01…10 | ✅ rotas novas | ✅ AC-107…142 (+REV-04) | ✅ §3.7/§7/§8.1 |
| Exclusão de conta | ✅ E19–E24 | ✅ C33–C41 | ✅ CT-01…03O+DLG | ✅ `#/conta…` | ✅ AC-143…178 | ✅ `/conta…` |
| Convite por e-mail (G1/G2) | ❌ só-link (G2 antigo) | ❌ sem C42–C50 | ❌ só-link | ❌ só-link + código mestre | ❌ AC-099/P-47 antigos | ❌ §3.6 link 72 h |

Rotas: `/entrar`, `/criar-conta(/enviado)`, `/esqueci-senha(/enviado)`, `/confirmar-email`, `/redefinir-senha`, `/primeiro-acesso`, `/trocar-senha`, `/conta(/excluir,/excluida)`, `/convite/:token(/aceitar)` consistentes entre `03 §3.7`, `04`, `06`, `07` e `08` — **exceto** o comportamento do convite (linha 3 acima), que é o REV-01.

## 5 · Medições próprias (Chromium, protótipo local)

- **1280×720 (janela padrão):** rotas `#/entrar`, `#/criar-conta`, `#/convite/vale-7k2p`, `#/c/cr/campanha/convites`, `#/conta`, `#/conta/excluir`, `#/conta/excluida`, `#/redefinir-senha` — 0 overflow horizontal, 0 `[role=dialog]`/`[aria-modal]`; botões de ação 48 px de altura (Entrar 398×48, Criar conta 398×48, Exportar/Cancelar/Excluir 48).
- **360×800 (emulação):** `#/entrar` — 0 controles <44 px, foco inicial no `h1`, **ordem de Tab real:** Google → E-mail → Senha → [Mostrar] → [Entrar] → [Esqueci minha senha] → [Criar conta] → Licença (confere REV-10). Sem botão de tema na tela pública (o tema mora em Ajuda — por desenho, `03 §6.4`).
- **Setup:** `#/primeiro-acesso` com `setupFeito=true` redireciona a `#/entrar` com aviso — comportamento correto (AC-139).
- **Tema claro:** não alternado no protótipo público (controle em Ajuda logado); cobertura vem das medições dos pacotes UI (`ux\14/16/18` dossiers) — ver §6.

## 6 · O que não verificou (e por quê)

- **Leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS, Firefox, zoom 200%, alto contraste do Windows:** fora do Chromium desta máquina; os pacotes declaram `[NV]` — mantido.
- **Tema claro fim-a-fim no protótipo logado (Ajuda→Claro→admin):** exigia sessão demo completa; conferido só pela documentação/medidas dos pacotes UI e pelo CSS (`data-tema`), não por navegação logada.
- **Estados offline/429/5xx interativos do convite por e-mail e da exclusão:** o protótipo do HEAD nem tem o convite por e-mail (REV-01); offline do login foi conferido por leitura (copy em `04/03 §8`), não por toggle de rede em todas as ações.
- **E-mail transacional (entregabilidade, Resend/SPF/DKIM), OAuth Google real, viewport com teclado virtual iOS:** dependem de U4/dono (D-02) — só a copy/layout (IV-E1) foi revisada.
- **Árvore suja de terceiro em `04`/`05`:** não revisada (fora do HEAD); os achados REV-01/02/05 podem já estar parcialmente endereçados pelo G3 em curso — o orchestrator deve revalidar contra esse trabalho antes de duplicar cards.
- **`ux\02-jornadas.md` e READMEs dos artefatos:** lidos por amostragem (contagens); a reconciliação completa deles é o card X (filho deste R0).
- **GitHub Pages em navegador (só HTTP/hash):** conteúdo conferido por bytes, não por rolagem visual das 4 páginas.

## SOURCES

- `ux\13-auth-ux\01-summary\resumo-ux.md` → U1: decisões e AX-01…36 que U2/U3 deviam seguir
- `ux\14-auth-ui\02-analysis\05-handoff-u3.md` → U2: achados 1…9 e o que o U3 devia resolver
- `ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md` → E1: página × diálogo (ED-26)
- `ux\16-auth-account-delete-ui\02-analysis\06-divergencias-e-decisoes.md` → E2: entrega dupla página + C39
- `ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md` → G1: copy do convite por e-mail e remoção do «copiar link»
- `ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md` → G2: dobra, IV-05(b) e ordem Google-primeiro
- `ux\08-criterios-aceite.md:190-263,390-391,505-506` → critérios antigos contraditórios (REV-02/03/04)
- `ux\07-prototipo\index.html:3975-4023,5922-5938,6713-6717` → protótipo ainda só-link/código (REV-01/03/08/09)
