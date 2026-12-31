# 06 · Mockups hi-fi — Card A6

Arquivo único: **`index.html`** (HTML + CSS + JS inline; sem build, sem CDN, sem fontes externas; roda offline).
**103 telas-chave × 2 viewports = 206 quadros** com viewport literal — **360×800** (celular, desenhado primeiro) e **1280×720** (desktop) — consumindo os **tokens e as classes `.ms-*`** do design system A5/T («Vela e tinta»), **nos dois temas**: **escuro é o padrão**, claro é opção do dispositivo (ADR-0009).

## Como abrir

```bash
python3 -m http.server 8106 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/06-mockups
# depois abra http://localhost:8106/
```

Ou abra `index.html` direto no navegador (`file:///…/ux/06-mockups/index.html`) — não há módulos, fetch nem recursos externos.

## O que tem na página

- **Como ler e medir** — o que significa cada quadro (viewport, 1:1 em px CSS, alvos, foco) e a legenda dos chips de cada tela (**título · estado · ação principal** + tema).
- **Índice** — 103 telas com link direto para a tela e para o quadro **360×800** e o **1280×720** (412 links).
- **Telas** — uma seção por tela, com código (o mesmo dos wireframes A4 quando existe), papel, os três chips de leitura em ~5 s, a razão de desenho e dois quadros rotulados (`QUADRO 1 · 360×800 · celular` e `QUADRO 2 · 1280×720 · desktop`).
- **Conferência** — o que foi medido no navegador e o que ficou «Não verificado».

### Controles do harness (revisão, não são do app)

- **Viewport**: **Ambos** · **360×800** · **1280×720** — filtra os quadros; persiste em `localStorage` (`mestral.mock.view.v1`).
- **Tema do quadro**: cada quadro tem um alternador **Escuro | Claro** que troca só a paleta *daquele* quadro (`data-tema` + `aria-pressed`), para revisar qualquer tela nos dois temas. Não persiste.
- Em janela menor que 1280 px, o **quadro desktop rola dentro do próprio contêiner** (`.mk-palco`); a página nunca rola de lado.
- Os quadros estão nas cores do tema por `getComputedStyle`; todo o app é estático (os controles do app são `<span>` estilizados nas telas do shell e campos/botões reais nas telas de auth/convite, como nos pacotes U2/U3/G2 — sem parada falsa de Tab).

## Temas

- **Escuro (padrão)**: 170 quadros. **Claro**: 36 quadros — **M3 Mesa ao vivo (jogador)**, **C1, C2, C5 Combate**, **S0C Splash**, **AV-01C, AV-02C, AV-04C, AV-07C** (Auth v2), **CT-01C, CT-02C, CT-03C** (Conta), **IV-01C, IV-02C, IV-03C, IV-04C** (Convite por e-mail) e **LN-01C, LN-05C** (Landing), nos dois viewports.
- **Nota de cobertura (A11 · R-17)**: os quadros claros **não** são «cobertura do tema claro» — o tema é revisável em **todo** quadro pelo alternador **Escuro | Claro** do harness (103 grupos / 206 botões); os 36 claros são: M3, C1, C2, C5, S0C, AV-01C/02C/04C/07C, CT-01C/02C/03C, IV-01C/02C/03C/04C e LN-01C/05C. O estado impresso claro é minoritário por escolha (mostra o mesmo layout nos dois temas nos casos-chave); o resto se revisa no alternador.
- No app, o controle de tema (C22, segmented **Escuro | Claro**) vive em **Ajuda → «Este dispositivo» → Aparência** (ux/03 §6.4; desenhado em A1), **não no cabeçalho** — e não há alternador global: cada quadro traz o seu, só para revisão.
- Nenhum componente é duplicado: os quadros claros usam `[data-tema="claro"]` sobre os mesmos tokens.

## Telas (24)

| | Tela | Papel | Tema |
|---|---|---|---|
| S0 | Splash de abertura (cold start) — escuro (padrão) | Público | escuro |
| S0C | Splash de abertura (cold start) — claro (opcional) | Público | **claro** |
| A1 | Ajuda — primeiro uso, apontamentos e Aparência (tema) | Mestre | escuro |
| E4 | Convite por e-mail — prévia pública (quem convidou, «Para» mascarado, validade) + a amostra do convite inválido | Público | escuro |
| E7 | Minhas campanhas — vazio da primeira campanha | Autenticado | escuro |
| M2 | Mesa nova — «Próximo passo» passo 1 «Convide seus jogadores» [Convidar jogadores] | Mestre | escuro |
| M1 | Mesa ao vivo — Mestre (feed + compositor de 2 linhas) | Mestre | escuro |
| M3 | Mesa ao vivo — Jogador (mesmo feed, filtrado) | Jogador | **claro** |
| M9 | Mesa vazia — «A mesa ainda está em silêncio» | Jogador | escuro |
| F1 | Ficha do personagem — Lira, Guerreira 1 (derivados do servidor) | Jogador (dono) | escuro |
| F6 | Criar personagem por template — raça/classe/antecedente | Jogador (ou mestre) | escuro |
| C1 | Combate em andamento — Mestre (iniciativa, turno, condição, dano, encerrar) | Mestre | **claro** |
| C2 | Combate em andamento — Jogador («Sua vez») | Jogador | **claro** |
| C5 | Ações do combate — encerrar (folha no celular, diálogo no desktop) | Mestre | **claro** |
| B1 | Biblioteca · Catálogo — busca no SRD 5.2.1 | Mestre e jogador | escuro |
| B4 | Biblioteca · NPCs da mesa — só os campos compartilhados | Mestre e jogador | escuro |
| K1 | Caderno · Notas (mestre) — Só mestre × Públicas | Mestre | escuro |
| K3 | Editor de nota — «Só mestre» por padrão e publicar como handout | Mestre | escuro |
| K4 | Caderno · Sessões — a crônica da noite e as notas vinculadas | Mestre | escuro |
| G3 | Campanha · Ajustes — exportar/importar, arquivar, excluir | Mestre | escuro |
| E-CAR | Carregando — esqueleto de 3 cartões no feed | Mestre | escuro |
| E-ERR | Erro — «Não consegui abrir a mesa agora» + cartão de envio rejeitado | Mestre | escuro |
| E-OFF | Offline / reconexão — cache, fila e «guardada · aguardando conexão» | Jogador | escuro |
| E-DLG | Diálogo destrutivo — excluir campanha com o nome digitado | Mestre | escuro |

> O antigo **G2 «Campanha · Convites — o link aparece uma só vez»** (token/link/«Copiar o link», validade 72 h) saiu: o convite agora é **por e-mail** e mora no grupo **Convite · e-mail** (C42–C50), mais abaixo. E4 deixou de ser a prévia genérica e passou a ser a prévia do convite por e-mail (quem convidou, «Para» mascarado, validade) com a frase do 404 único; M2 mostra o **passo 1** do «Próximo passo» com [Convidar jogadores].

## Auth v2 (U3 — U1/U2 aplicados)

O grupo **Auth v2** acrescenta **27 telas** (54 quadros) sobre os tokens e classes do DS — `C24` tela + cartão de auth, `C25` botão «Continuar com o Google», `C26` campo de senha com [Mostrar]/[Ocultar], `C27` requisitos, `C28` alerta inline, `C29` banner de status, `C30` botão-link, `C31` «enviando» e `C32` divisor «ou» — mais os 10 tokens novos (`--largura-auth-cartao`, `--cor-google-*`; 5 com sobrescrita no claro).

| Código | Tela | Tema |
|---|---|---|
| AV-01 | Entrar na mesa — Google + e-mail e senha | escuro |
| AV-02 | Criar conta — 3 campos + requisito único | escuro |
| AV-03 | Verifique seu e-mail — link enviado do cadastro | escuro |
| AV-04 | Esqueci minha senha — 1 campo | escuro |
| AV-05 | Verifique seu e-mail — link de nova senha | escuro |
| AV-06 | Confirmar e-mail — deep link (carregando) | escuro |
| AV-07 | Redefinir senha — link válido (1 campo + [Mostrar] + requisito) | escuro |
| AV-08 | Primeiro acesso — setup do 1º mestre (sem Google) | escuro |
| AV-09 | Aceitar convite — Google **primeiro**, divisor «ou crie sua conta com e-mail e senha», 3 campos + [Mostrar] + [Aceitar convite e entrar] | escuro |
| AV-10 | Trocar senha — conta autenticada | escuro |
| AV-01E · F · G · H · O · R · V | Entrar — 401 · 403 conta não ativada · 429 · erro do Google · offline · rede/5xx · `?voltar=` | escuro |
| AV-02E | Criar conta — erro de campo (3 campos + requisito pendente) | escuro |
| AV-06E | Confirmar e-mail — link expirado/usado | escuro |
| AV-07E | Redefinir senha — «Este link não vale mais» (sem campos) | escuro |
| AV-09E | Aceitar convite — «Este e-mail já tem conta no Mestral»: o convite continua valendo + [Entrar] (sem campos, sem copiar texto) | escuro |
| AV-09S | Convite com sessão (IV-05a) — «Você está conectado como Léo» + [Entrar nesta mesa] + [Ir para Minhas campanhas] | escuro |
| AV-10E | Trocar senha — conta só-Google (sem campos) | escuro |
| AV-01C · AV-02C · AV-04C · AV-07C | Entrar, Criar conta, Esqueci e Redefinir no **tema claro** | **claro** |

Os quadros de auth são **o mesmo DOM** de `ux\14-auth-ui`: em 360 a tela é plana (marca no cabeçalho de 56 px) e em 1280 vira cartão de 440 px — a troca é a `@container (min-width: 720px)` sobre `.ms-auth` (`container-type: inline-size`), não `@media`. **AV-09, AV-09E e AV-09S foram realinhados ao G2**: o aceite passou a ter o **Google primeiro** (ordem do G1/AV-01, decisão `[D]` do G2 §5), o 409 mostra o alerta novo com **[Entrar]** e **não** oferece «copiar mensagem para o mestre» (o convite não vira link copiável, DI-01), e a prévia com sessão é a **IV-05A** (C48 + C49 `--info` + [Entrar nesta mesa] + [Ir para Minhas campanhas]). 13 dos 54 quadros rolam dentro da moldura (telas de 3 campos e estados com alerta); 0 escapam para o lado.

**Elenco de exemplo (consistente com A4):** campanha «Crônicas do Vale»; mestre «Você»; jogadores Léo (Tomo, Mago 1), Nina (Yara, Ladina 1) e Rafa (Lira, Guerreira 1, PV 9/12, CA 16, iniciativa +2); combate «Emboscada na estrada» (Rodada 2 · Turno 1/5 · Lira atual · próximo Goblin A); sessão «A cripta de Valen» (28/12/2026). No convite por e-mail, quem convida é **Léo** (mestre) e o convidado é **a•••@exemplo.com** (mascarado), com o convite valendo até **06/01/2027, 20:00**.

## Convite por e-mail (G2 — C42–C50)

O grupo **Convite · e-mail** acrescenta **20 telas** (40 quadros) e **substitui o antigo G2 «o link aparece uma só vez»**. É o fluxo do G1 (`ux\17-invite-email`) desenhado no G2 (`ux\18-invite-email-ui`): o mestre convida **pelo e-mail do jogador**, o convidado recebe um link e cai na prévia antes de criar conta. Componentes novos — `C42` moldura da aba Convites (`.ms-campanha`, `.ms-cab*`, `.ms-conteudo*`, `.ms-pagina__*`), `C43` formulário «Convidar por e-mail» (`.ms-conv-form*`, `.ms-conv-mais*`), `C44` bloco «Convite enviado» uniforme, `C45` seção/lista, `C46` linha de convite, `C47` confirmação inline de revogar, `C48` cartão de dados da prévia, `C49` aviso de sessão, `C50` tela do convite que não vale mais, mais a variante `C1 .ms-btn--perigo` (contorno destrutivo) e o token `--largura-convite-cartao: 560px`. O CSS é o de `ux\18-invite-email-ui\css\extensoes-convite.css`, copiado para o bloco **«CONVITE POR E-MAIL (G2/G3)»** do `<style>`; a marcação/cópia é a de `ux\18-invite-email-ui\telas\*.html` (mesmas classes `.ms-conv-*`).

| Código | Tela | Tema |
|---|---|---|
| IV-01 | Convites — formulário «Convidar por e-mail» + «Mais opções · vale por 7 dias» + lista (Pendente, Aceito, Expirado, Revogado) | escuro |
| IV-02 | Linha de convite — Pendente, e-mail não saiu, Aceito, Revogado, Expirado e legado | escuro |
| IV-03 | Convite — prévia deslogada (quem convidou, «Para» mascarado, validade) | escuro |
| IV-04 | Aceite — [Continuar com o Google] primeiro, divisor, 3 campos + [Mostrar], [Aceitar convite e entrar] | escuro |
| IV-05A | Convite com sessão — mesmo e-mail: «Você está conectado como Léo» + [Entrar nesta mesa] + [Ir para Minhas campanhas] | escuro |
| IV-05B | Convite com sessão — outro e-mail: aviso âmbar + [Sair e usar outra conta] | escuro |
| IV-05C | Convite — já membro: «Você já está nesta mesa» + [Ir para a mesa] | escuro |
| IV-06 | Convite que não vale mais — 404 único + «Peça a quem te convidou um novo convite pelo e-mail.» | escuro |
| IV-01F | Convites — erro de campo: «Use um e-mail como nome@exemplo.com.» inline | escuro |
| IV-01N | Convites — «o e-mail não saiu» (emailSent:false) + amostra do duplicado | escuro |
| IV-01X | Convites — 429 «Muitos convites seguidos» + amostras de 5xx e offline | escuro |
| IV-01K | Convites — carregando (esqueleto, aria-busy) + amostras de vazio, erro de lista e offline da lista | escuro |
| IV-02K | Linha — cooldown «Reenviar em 0:45» e confirmação inline de revogar (foco em [Cancelar]) | escuro |
| IV-06L | Convite que não vale mais — logado (só [Ir para Minhas campanhas]) + amostra «Link de convite incompleto» | escuro |
| IV-01C · IV-02C · IV-03C · IV-04C | Convites, Linha, Prévia e Aceite no **tema claro** | **claro** |
| DEL-01 | Mesa — «Próximo passo», passo 1 «Convide seus jogadores» + [Convidar jogadores] | escuro |
| DEL-02 | Membros (vazio) — «Convide seus jogadores pelo e-mail para a mesa.» + [Ir para Convites] | escuro |

**Decisões do G2 respeitadas:** selo **Pendente** = `ms-selo--pendente` (tracejado, neutro; Aceito `--sucesso`, Revogado `--erro`, Expirado `--aviso`, legado `--pendente`, «guardado no aparelho» `--cache`); **[Revogar]** na linha = contorno destrutivo (`.ms-btn--perigo`) e **[Revogar convite]** = destrutivo cheio (`.ms-btn--destrutivo`); a revogação é **inline na linha** (`role="group"`, foco em [Cancelar], Esc cancela) — **sem modal / `role="dialog"`**; **sem token, sem «Gerar link», sem «Copiar link»** na tela do mestre (DI-01); «Para» **mascarado** (`a•••@exemplo.com`); **Google primeiro** no aceite (IV-04/AV-09); domínio canônico `https://mestral-rpg.com.br` (rota do link `/convite/<token>`). Os 6 quadros de estados e os 2 deltas são a extensão pedida pelo G3: o mesmo DOM do catálogo do G2, com as amostras estáticas (sem `role="alert"`) quando o quadro mostra mais de um estado — o app mostra um por vez. E4/AV-09/AV-09E/AV-09S, o **passo 1** do «Próximo passo» em M2 e o **vazio de Membros** (DEL-02) foram atualizados junto.

## Exclusão da conta (E3 — E1/E2 aplicados: C33–C41)

O grupo **Conta · exclusão** acrescenta **22 telas** (44 quadros) sobre os tokens e as classes do DS — `C33` moldura de tela de conta (cartão de 600 px via `@container`, 360 plano), `C34` zona de perigo, `C35` lista de consequências, `C36` cartão de mesa no aviso, `C37` linha «Falta: …», `C38` bloco «Confirmar a exclusão», `C39` diálogo destrutivo (**componente fora do fluxo**), `C40` tela final e `C41` deltas — mais o token `--largura-conta-cartao` e, do próprio DS, `.ms-btn--quebra`, a superfície do campo `:disabled` e o erro do select (`.ms-campo--erro .ms-selecao`), todos em `ux/16-auth-account-delete-ui/css/extensoes-ds.css`.

| Código | Tela | Tema |
|---|---|---|
| CT-01 | Sua conta — SC-01 (`/conta`): identidade, «Você entra com e-mail e senha.», [Trocar senha], [← Minhas campanhas] e o bloco final «Excluir minha conta» | escuro |
| CT-01C | Sua conta — tema claro | **claro** |
| CT-01K | Sua conta — carregando: esqueleto do cartão (`aria-busy`, «Carregando sua conta…») | escuro |
| CT-01X | Sua conta — erro de carga «Não consegui abrir sua conta» + amostra offline («Abrir sua conta precisa de conexão.») | escuro |
| CT-02 | Excluir minha conta — SC-02 (`/conta/excluir`): padrão misto (mestre com 3 outros + `<select>`, jogador com Thorin, mestre único), destrutivo desabilitado e linha «Falta: …» | escuro |
| CT-02C | Excluir minha conta — tema claro | **claro** |
| CT-02F | Excluir minha conta — pronto: senha + EXCLUIR + «Ana»; linha «Falta» vazia, botão habilitado | escuro |
| CT-02E | Excluir minha conta — senha atual errada: «Senha atual incorreta.» inline | escuro |
| CT-02409 | Excluir minha conta — 409 «A mesa mudou» + [Conferir de novo], select em «— Escolha —» com erro inline | escuro |
| CT-02G | Excluir minha conta — conta só-Google: «E-mail da conta» com o eco na ajuda, sem senha | escuro |
| CT-02J | Excluir minha conta — só jogador: personagem Thorin e o aviso de cópia sem download | escuro |
| CT-02U | Excluir minha conta — mestre único: «One-shot» é apagada, sem `<select>` | escuro |
| CT-02S | Excluir minha conta — sem mesas + faixa «Você é a única conta do Mestral…» | escuro |
| CT-02429 | Excluir minha conta — 429 «Muitas tentativas. Aguarde 12 s e tente de novo.» e botão desabilitado | escuro |
| CT-025XX | Excluir minha conta — 5xx «Não foi possível excluir» + amostra offline («Excluir sua conta precisa de conexão.») | escuro |
| CT-02ENV | Excluir minha conta — enviando: «Excluindo…», campos travados, `aria-busy` no form | escuro |
| CT-03 | Conta excluída — SC-03 (`/conta/excluida`) com o e-mail ecoado e [Entrar] | escuro |
| CT-03C | Conta excluída — tema claro | **claro** |
| CT-03O | Conta excluída — única conta (`onlyUser`) sem o eco do e-mail | escuro |
| CT-DLG | Diálogo destrutivo da conta (C39) — **componente fora do fluxo**: palco congelado, sem `role=dialog` (ED-26 fixa página) | escuro |
| DEL-01 | Minhas campanhas — cartão da conta com **[Sua conta] antes de [Sair]** (C41) | escuro |
| DEL-02 | Ajuda → bloco «Conta» — [Sua conta] + [Trocar senha] + [Sair da conta], sem controle de exclusão (C41) | escuro |

O fluxo canônico é **página**: `/conta` → `/conta/excluir` → `/conta/excluida` — **nenhum** `role="dialog"`, `aria-modal` ou `window.confirm` nas telas do fluxo (ED-26); o C39 existe só como componente (o quadro o mostra como palco estático sobre a página escurecida). A troca 360 → cartão de 600 px é `@container (min-width: 720px)` sobre `.ms-auth` (não `@media`); os deltas (no shell, sem `.ms-auth`) respondem por `.fr-d`. Copy literal do E1 (`03-copy-pt-br.md`). Em 1280, SC-01 e SC-03 cabem inteiras em 720 px; os **24 quadros** de SC-02 (12 telas × 2 viewports) rolam dentro da moldura — a página do aviso é longa por natureza (ED-03/ED-15).

## Cobertura de morte e V/D (A11 · R-16)

Os quadros hi-fi **não** trazem o turno do caído (C7–C11) nem a folha em PV 0 / o feed com V/D (F7/F8/M10/M11): essas telas foram validadas em **lo-fi** (`ux/04-wireframes`) e no **protótipo** (`ux/07-prototipo`) — registrado aqui em vez de criar dois quadros novos nesta rodada (decisão do A11: polimento registrado, sem redesenho).

## Landing `/` e onboarding pós-cadastro (H1/H2/H3 — C51…C58)

O grupo **Landing** acrescenta **10 telas (20 quadros)**: a landing pública `/` deslogado **LN-01** (escuro) e **LN-01C** (claro) — herói com kicker, `h1` «Mestral RPG», 1 frase, **[Criar conta]** e **[Entrar]** 48, linha do convite, 4 blocos numerados («O que tem na mesa»), fecho «Comece a sua mesa» e rodapé legal; **sem prova ilustrativa** (LA-10: sem captura real, a seção não existe); estados **LN-02** boot («Abrindo o Mestral…», `aria-busy`, sem landing), **LN-03** offline (faixa info `role=status`) e **LN-04** erro de boot (faixa erro + [Tentar de novo] 48); e o onboarding pós-cadastro **LN-05** `/campanhas` vazia (L-02: «Nenhuma campanha ainda» + os dois caminhos), **LN-05C** no claro, **LN-06** «Tenho um convite» aberto (L-03: painel inline, sem modal), **LN-07** só-jogadora (L-04: «Jogador» no cartão + bloco «Nenhuma campanha sua ainda») e **LN-08** mista (L-05: «Mestre»/«Jogador» por cartão, sem bloco de vazio). O CSS da landing (`.ms-land*`, 8 tokens, `@container 720 px`) é copiado de `ux/20-landing-ui/css/extensoes-landing.css` (H2 FIX4); o app usa `land: true` (`.app--land`), e os quadros medem 1:1 em 360×800/1280×720. Medido: 20 quadros, 130 controles (0 < 44; 0 ações 48 < 48), 446 nós de texto (mín. **6,02:1** escuro · **5,11:1** claro; 0 falhas), 0 overflow, 0 erro de console.

## Base, escopo e limites

- Consome **`ux/05-design-system`** (tokens `:root` + `[data-tema="claro"]` e C1–C23 copiados literalmente; sprite SVG inline; regra de `prefers-reduced-motion`), **`ux/04-wireframes`** (textos, rotas, estados), **`ux/14-auth-ui`** (C24–C32), **`ux/16-auth-account-delete-ui`** (C33–C41 + `extensoes-ds.css`) e **`ux/18-invite-email-ui`** (C42–C50 + `extensoes-convite.css`, com as amostras 1:1 de `telas\*.html`) — base em `ux/03-arquitetura-informacao.md`, ADR-0001..0012.
- Desenho folha em branco: nada do `web/` original, de material de design anterior ou de relatório de terceiros foi consultado.
- Fase A: sem código de produção e sem a pasta `app/`.
- Menos é mais: 1 ação primária por tela (48 px no terço inferior no celular); abas do desktop no topo (5 × 48) e dock do polegar no celular (5 × 72×56); ajuda no lugar (cartão «Próximo passo» + apontamento), nunca modal; nenhuma tela é beco (toda tela tem título, estado e ação/volta; vazios ensinam).

## Conferência (Chrome headless 1440×1000, 390×844, 360×800)

- **206 quadros** medidos com `getBoundingClientRect()`: 103 com 360×800 e 103 com 1280×720 exatos (1:1); **0 elementos escapam** das laterais do quadro; **0 erros de console**; **0 recursos externos**. Os 40 quadros novos do grupo **Convite · e-mail** têm 359 controles (`a`, `button`, `input`, `select`), **0 abaixo de 44 px**, **0** com `scrollWidth > clientWidth` e 0 rolagem horizontal (21 dos 40 rolam só na vertical dentro da moldura). No Auth v2 são 54 quadros, 403 controles, 0 abaixo de 44 px e 13 rolam na vertical; nos 44 quadros de Conta, 358 controles, 0 abaixo de 44 px. Os **20 quadros da Landing** (H3) têm 130 controles, 0 abaixo de 44 px e 0 ações 48 abaixo de 48 px.
- **0 rolagem horizontal da página** nas 9 combinações medidas (1440, 390 e 360 px × Ambos, 360×800 e 1280×720).
- **Contraste AA (texto)**: **5.072 nós de texto** por tema na varredura de 2026-12-30 (quadros anteriores × 2 temas; inclui Auth v2, Conta e Convite) — escuro mínimo **4,50:1** (passo ainda não feito do cartão «Próximo passo», M2), claro mínimo **5,11:1** (kicker «Convite», E4), **0 falhas** (< 4,5:1). Só nos 40 quadros de Convite: 1.006 nós por tema, escuro mínimo **5,93:1** ([Revogar convite], branco sobre `--cor-destrutivo`) e claro mínimo **5,11:1** (kicker «Campanha · só mestre»); os selos `--cache` (hachura) leram 15,63:1 / 13,78:1. Isentos (WCAG 1.4.3): 44 nós desabilitados/travados/esqueleto por tema, mínimo **4,07:1** no escuro (botão desabilitado) e **2,70:1** no claro ([Mostrar] de um campo travado em CT-02ENV). Só nos **20 quadros da Landing** (LN-01…LN-08): 446 nós — escuro 343 nós, mínimo **6,02:1** («Você vira mestre da campanha que criar…»), claro 103 nós, mínimo **5,11:1** (kicker); **0 falhas**.
- **Alvos ≥ 44 px**: **1.259 controles** (`a`, `button`, `input`, `select` dos 206 quadros) medidos; menor lado **44 px** (o link da marca, 98×44), **0 abaixo**; nenhuma ação `.ms-btn--48` abaixo de 48 px de altura. Os 40 quadros novos têm 359 controles, 0 abaixo de 44.
- **Rolagem interna de propósito**: **70** quadros cortam conteúdo abaixo da dobra (feed da Mesa em M1/M3 nos dois viewports, Ajuda/Ficha/template/editor/Ajustes/diálogo de campanha em 360, E4 nos dois, 13 quadros do Auth v2 — inclui AV-09 —, os 24 quadros de SC-02 e 21 do grupo Convite: IV-01/IV-01C, IV-02/IV-02C, IV-04/IV-04C, IV-01F/N/X/K e IV-02K) — nos `.ap-rolar` o `.is-cut` recebe máscara de 26 px no rodapé; nos `.app--auth` (Auth v2, Conta e Convite) rola o próprio quadro; os outros **116** cabem inteiros (os 4 quadros do Splash S0/S0C cabem inteiros).
- **Harness**: viewport com persistência; tema por quadro (103 grupos / 206 botões) troca o fundo computado do frame `rgb(18,16,13)` ↔ `rgb(236,227,208)` e o `aria-pressed`; **412 links** no índice; **0 `role="dialog"`/`aria-modal`/`<dialog>`** no fluxo do convite; JS validado com `node --check`.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS (`safe-area`, `visualViewport` com teclado, zoom de campo), Firefox (`color-mix()`), zoom 200% e alto contraste do Windows, e o e-mail em clientes reais (Gmail/Outlook/Apple Mail, `prefers-color-scheme`, entregabilidade) — o e-mail não foi renderizado (nota de layout em `ux\18-invite-email-ui\02-analysis\05-handoff-g3-u6.md`). O documento é estático: nenhum controle do app é clicável de verdade — só o harness é vivo.

## Splash de abertura (card S — S0 / S0C)

O splash é a **abertura real** do app (cold start, web e mobile) com o símbolo da marca: o **hexágono em linha do `#i-dado`** (mesma geometria do logo que já aparece nos cabeçalhos `Mestral`) em `--cor-primaria` + o wordmark **«Mestral»** em `--fonte-titulo` `--t-3xl`, centralizados sobre `--cor-fundo`. Dois quadros por tema (360×800 e 1280×720), estáticos, 1:1: **S0** no escuro (padrão) e **S0C** no claro (paleta do dispositivo). O componente é o **C23** do DS (`.ms-splash`, `.ms-marca`); spec, frequência (1× por sessão), dispensabilidade (toque/clique/Enter/Esc) e `prefers-reduced-motion` estão em `ux/12-splashscreen.md`; critério **AC-106** em `ux/08-criterios-aceite.md`. No mockup o splash cobre o frame (`.fr .ms-splash{position:absolute}`) e não anima — na vida real ele ocupa a viewport e some em ≤ 1,2 s.
