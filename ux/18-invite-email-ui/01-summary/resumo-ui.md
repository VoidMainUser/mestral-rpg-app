# Resumo — UI do convite por e-mail sobre «Vela e tinta» (L1)

- **Card:** G2 · **Data:** 2026-12-30 · **Base:** G1 `ux\17-invite-email` (copy e critérios IV-01…IV-34), DS `ux\05` + Auth v2 `ux\14` (C24–C32).
- **Convenção:** `[V]` = medido no navegador (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada (`02-analysis\06-divergencias-e-decisoes.md`); `[NV]` = não verificado.

## Veredito

A UI do convite por e-mail está desenhada e **medida** nos dois temas e nos dois viewports: **9 componentes novos (C42–C50)**, **1 token novo** (`--largura-convite-cartao`), **6 telas** do G1 (IV-01…IV-06) **+ 2 deltas**, em **70 quadros 1:1** (35 estados lógicos × 360×800 e 1280×720) e **5 amostras standalone vivas** (`telas\*.html`). `[V]` **0 falhas de texto** (menor razão **5,93:1** no escuro e **5,11:1** no claro), **0 alvos < 44 px** entre 626 controles, **0 ações < 48 px**, **0 rolagem horizontal** em 70 quadros × 2 temas, e o roteiro vivo de `telas\convites.html` (enviar → reenviar/cooldown → revogar inline → Esc → convidar de novo) passa de ponta a ponta.

## As decisões que definem o desenho

1. **A aba Convites do GM é a mesma rota, dentro do shell** — cabeçalho `← Campanhas · mesa · Ajuda`, faixa `⚙ Campanha` + sub-abas `Membros · Convites · Ajustes` (C5) e coluna de leitura de 880 px (`--largura-coluna`). O `h1` é «Convites» e o corpo tem **dois blocos**: o cartão **Convidar por e-mail** (C43) e a seção **Convites desta mesa** (C45 → linhas C46). `[D]` em ≥ 720 a faixa `⚙ Campanha` e as sub-abas ficam na mesma linha (economiza ~28 px e faz a 1ª linha da lista caber na dobra).
2. **«Convite enviado» é uniforme e é um `role=status`** (C44): mesmo texto, mesma altura e o mesmo botão `[Enviar outro convite]` para e-mail com ou sem conta — só o endereço digitado muda. O foco vai para `[Enviar outro convite]` (não para o bloco).
3. **A linha de convite (C46) é o objeto novo**: e-mail em `h3` (`tabindex="-1"`), selo C13 (Pendente tracejado · Aceito · Revogado · Expirado · legado) + 5ª cor neutra, nota do GM, aviso «o e-mail não saiu» em `--cor-aviso`, meta em `--cor-texto-3` e ações `[Reenviar]` (secundário) / `[Revogar]` (contorno destrutivo — C1 `--perigo`). Cooldown: `[Reenviar em 0:45]` `disabled` + `aria-describedby` → meta «pode reenviar a partir de …», **sem** `aria-live` por segundo.
4. **Revogar não tem modal** (E1 ED-26): a linha troca as ações por um bloco `role="group"` (C47) com a pergunta, `[Revogar convite]` (C1 destrutivo cheio, 48) e `[Cancelar]` (44) — **foco inicial em `[Cancelar]`**, `Esc` cancela e devolve o foco ao `[Revogar]` da linha; depois de confirmar, o foco vai para o `h3` da linha e «Convite revogado.» é anunciado (`role=status`).
5. **O lado do jogador é o auth v2**: moldura pública `.ms-auth` (marca no cabeçalho no 360; cartão de **560 px** em ≥ 720), campos C2/C26, botão Google C25, alerta C28. Novos só o **cartão de dados da prévia** (C48: Mesa · Seu papel · Para mascarado · Validade), o **aviso de sessão** (C49: `--info` mesmo e-mail, `--aviso` outro e-mail) e a **tela «não vale mais»** (C50, 404 único + link incompleto).
6. **Nenhum token/link/copiar na tela do GM** (DI-01 do G1): a nota do formulário diz isso em texto e a recuperação é `[Reenviar]` / `[Revogar]` / `[Convidar de novo]`.

## Números `[V]`

| Medida | Escuro | Claro | Limite |
|---|---|---|---|
| Nós de texto medidos (70 quadros) | 1 630 | 1 630 | — |
| Menor razão de texto | **5,93:1** (`[Revogar convite]`) | **5,11:1** (kicker «Campanha · só mestre») | ≥ 4,5:1 |
| Falhas de texto | 0 | 0 | 0 |
| Menor par de token de texto | 4,65:1 (`--cor-destrutivo-borda` / `--cor-fundo`) | idem | ≥ 4,5:1 |
| Menor par de UI (token) | 3,57:1 (`--cor-linha-forte` / S1) | 3,84:1 | ≥ 3:1 |
| Controles medidos | 626 | 626 | — |
| Menor alvo | **44 px** (`← Campanhas`) | 44 px | ≥ 44 px |
| Alvos < 44 px · ações (48) < 48 px | 0 · 0 | 0 · 0 | 0 |
| Molduras de componente (`.cat-est`) | 40 (233 textos, mín. 5,45:1, 73 controles, mín. 44) | — | — |
| Rolagem horizontal | 0 | 0 | 0 |

**Dobra 360×800** `[V]`: IV-01 `h1` 169 px · `[Enviar convite]` 683 px (acima da dobra de 800); IV-03 `h1` 96 · `[Aceitar convite]` 436; IV-04 96 · Google 227; IV-05 (a/b/c) 96 · 556/575/193; IV-06 96 · 376; deltas 96/169 · 273/412.
**1280×720** `[V]`: IV-03, IV-05 e IV-06 **cabem sem rolagem** (altura 720); IV-01 (padrão) mostra o formulário e a **1ª linha inteira** (topo 621); IV-04 rola (862 — é o AV-09 com 3 campos).
**17 de 35** quadros 360 rolam: os 16 de IV-01 (formulário + lista) e IV-04 padrão (847).

## O que muda para o G3 e o U6

- **G3 copia** `css\invite-email-ui.css` (auth-ui.css + extensões) e as classes `.ms-campanha`, `.ms-cab*`, `.ms-conteudo*`, `.ms-pagina__*` e `.ms-conv-*` (C42–C50) + o bloco C1 destrutivo/perigo. `ux\04`/`ux\06` ganham IV-01…IV-06 + 2 deltas; `ux\05` registra C42–C50 (são 9 componentes **novos**, não existiam no DS); `ux\07` simula GM convidando → linha Pendente → reenviar/revogar → link como visitante; `ux\08` recebe os IV como AC; a nota de layout do e-mail (§`05-handoff` §5) entra como descrição, sem renderizar.
- **U6 (e2e)** tem o mapa de seletores e atributos em `05-handoff-g3-u6.md` §3 (`#f-email`, `#f-apelido`, `#f-validade`, `.ms-conv-enviado[role=status]`, `.ms-conv-confirmar[role=group]`, `.ms-conv-linha__email[tabindex="-1"]`, `.ms-conv-sessao`, `.ms-conv-final__proximo`…), a ordem de foco (§4) e os estados que geram `alert`/`status`/`aria-busy`/`group`.
- **Amostras 1:1:** `telas\convites.html` (viva), `convite.html`, `convite-aceitar.html`, `convite-sessao.html`, `convite-invalido.html`; catálogo completo em `index.html` (70 quadros, alternador de tema e de viewport).

## Aberturas e atenção

- **`[D]` dobra de 400 px (G1 §1) não é atingível no 360**: com cabeçalho do shell (56) + faixa `⚙ Campanha`/sub-abas (~76), o `h1` fica em 169 px e `[Enviar convite]` em 683 px — **tudo visível dentro de 800 px**, mas acima de 400. O campo «Nome ou apelido» **não** desce para «Mais opções» (decisão registrada em `06` §1).
- **`[D]` selo «Pendente» é o `--pendente` do DS** (tracejado, neutro), não o `--atencao` âmbar (que é a cor de ação).
- **`[D]` `[Revogar]` da linha é contorno destrutivo** (`.ms-btn--perigo`); o destrutivo cheio é o 2º toque (`[Revogar convite]`).
- **IV-05(b)** mantém `[Entrar nesta mesa]` como primário (G1 F-07 b) com o aviso `--aviso` acima; a crítica de hierarquia (o caminho seguro seria destacar `[Sair e usar outra conta]`) fica registrada em `06` §4 para o dono decidir, **sem** mudar o desenho pedido pelo G1.
- **Não verificado `[NV]`:** leitor de tela real, Safari/iOS, Firefox, zoom 200%, alto contraste, clientes/entregabilidade de e-mail, tempos de resposta (o cooldown e o envio foram simulados no cliente).
