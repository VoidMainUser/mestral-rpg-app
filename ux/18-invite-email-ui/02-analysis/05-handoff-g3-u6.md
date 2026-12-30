# 05 · Handoff para o G3 e o U6 — classes, tokens, seletores, ordem de foco, layout do e-mail

- **Card:** G2 · **Data:** 2026-12-30 · **Regra:** este arquivo não repete copy nem critérios — aponta o que copiar e onde está.
- **Convenção:** `[V]` medido (`medicoes.json`); `[D]` decisão desta camada (`06`).

## 1 · O que o G3 copia (artefatos + `ux\08` + `ux\05` + `ux\03`)

**CSS (fonte única):** `css\invite-email-ui.css` — é `ux\14-auth-ui\css\auth-ui.css` + `css\extensoes-convite.css`, nessa ordem. Só as extensões (`extensoes-convite.css`) são novidade; o base do auth é literal.

**Classes novas (por componente):**

| Comp. | Classes |
|---|---|
| C42 | `.ms-campanha`, `.ms-cab`, `.ms-cab__voltar`, `.ms-cab__titulo`, `.ms-cab__ajuda`, `.ms-cab__faixa`, `.ms-cab__secao`, `.ms-conteudo`, `.ms-conteudo__col`, `.ms-pagina__cabeca`, `.ms-pagina__kicker`, `.ms-pagina__titulo`, `.ms-pagina__meta` |
| C43 | `.ms-conv-form`, `.ms-conv-form__titulo`, `.ms-conv-form__form`, `.ms-conv-form__grade`, `.ms-conv-mais`, `.ms-conv-mais__resumo`, `.ms-conv-mais__corpo`, `.ms-conv-form__acoes`, `.ms-conv-form__enviar`, `.ms-conv-form__nota` |
| C44 | `.ms-conv-enviado` (sobre `.ms-alerta.ms-alerta--sucesso`) |
| C45 | `.ms-conv-secao`, `.ms-conv-lista-cab`, `.ms-conv-lista-cab__t`, `.ms-conv-secao__titulo`, `.ms-conv-lista`, `.ms-conv-lista__carregando`, `.ms-conv-esqueleto` *(wrapper role=status)* |
| C46 | `.ms-conv-linha`, `__corpo`, `__topo`, `__email`, `__nota`, `__meta`, `__aviso`, `__acoes` + `.ms-btn--perigo` (C1) |
| C47 | `.ms-conv-confirmar`, `__texto`, `__acoes` + `.ms-btn--destrutivo` (C1, copiado) |
| C48 | `.ms-conv-dados`, `__linha`, `__rot`, `__val`, `.ms-conv-cartao` (largura pública), `.ms-conv-publico` (moldura) |
| C49 | `.ms-conv-sessao`, `__titulo`, `__texto`, `--aviso` |
| C50 | `.ms-conv-final`, `.ms-conv-final__proximo`, `.ms-conv-nota` |
| deltas | `.ms-conv-passo`, `__kicker`, `__titulo`, `__texto`, `__acoes` |

**`ux\04` (wireframes) / `ux\06` (mockups) / `ux\07` (protótipo):** grupo novo **«Convite»** com IV-01…IV-06 (16 + 5 + 4 + 2 + 3 + 3 estados) + os 2 deltas; nos 2 viewports e nos 2 temas, com os mesmos rótulos de estado deste pacote (`padrao`, `opcoes`, `enviando`, `enviado`, `duplicado`, `nao-saiu`, `erro-campo`, `erro-formato`, `erro-429`, `erro-5xx`, `offline`, `carregando`, `vazio`, `erro-lista`, `offline-lista`, `longos`, `cooldown`, `confirmando`, `reenviando`, `revogando`, `legado`, `409`, `a`, `b`, `c`, `deslogado`, `logado`, `incompleto`). As amostras 1:1 do §2 do catálogo servem de referência visual.

**`ux\05` (design system):** registrar **C42–C50** e o token `--largura-convite-cartao` (560 px); **C13 não ganha variante nova** (os 5 status usam `--pendente/--sucesso/--erro/--aviso/--neutro` + `--cache`); C1 ganha a variante **`.ms-btn--perigo`** (contorno destrutivo). Copiar CSS de `css\extensoes-convite.css`.

**`ux\06` (mockups, seção G2 «Campanha → Convites»):** substituir o cartão «Gerar link / o link aparece uma só vez» (o G2 atual de `ux\06`, linhas ~2318-2342) pelo formulário C43 + estado C44 + lista C46; a prévia/aceite (`ux\06` grupo Auth, AV-09) ganha C48/C49/C50.

**`ux\03` (IA):** §3.6 Campanha → Convites (formulário por e-mail, lista com status, sem «Gerar link»), §3.7 `/convite/:token` (Para mascarado + quem convidou; com sessão: entrar/já membro/outro e-mail; 404 único), §8.1 linhas de Convites e `/convite*`, §8.2 cartão «Próximo passo» (passo 1 → `[Convidar jogadores]`).

**`ux\08` (critérios):** incorporar **IV-01…IV-34** do G1 como AC-179…AC-212 (25 P0, 9 P1) e as emendas listadas em `ux\17…\08-handoff-g2-g3-u4.md` §2; as medidas que este pacote já entrega `[V]` podem ser citadas como evidência (contraste, alvos, overflow, ordem de foco, roteiro vivo).

**`evidencia\pos-fase-b\convite-artefatos.md`** (o G3 cria): pode apontar para `03-dossiers\medicoes-invite-email-ui.md` e para os 22 prints.

## 2 · Tokens

- **Novo:** `--largura-convite-cartao: 560px` (sem sobrescrita no claro).
- **Copiados do DS (sem mudança):** C1 destrutivo, C3 `.ms-selecao`, C5 `.ms-subabas`, C7 `.ms-cartao`, C13 `.ms-selo*`, C16 `.ms-vazio*`, C17 `.ms-esqueleto-lista*`.
- **Sem cor nova** (detalhe em `02-tokens-novos.md`).

## 3 · Seletores e ganchos de teste (U6)

| Peça | Seletor | Estado / atributo | Critério (G1) |
|---|---|---|---|
| Moldura GM | `.ms-campanha` · `.ms-cab` · `.ms-subabas` | `role="tab"` + `aria-selected="true"/"false"`; inativa `tabindex="-1"` | IV-01 |
| Form | `.ms-conv-form` · `#f-email` · `#f-apelido` · `#f-validade` | `type=email` · `inputmode=email` · `autocomplete=off` · `maxlength=254/40` · `required` | IV-03/04 |
| Erro de campo | `.ms-campo--erro #erro-email` · `#f-email[aria-invalid="true"]` | `aria-describedby="dica-email erro-email"` | IV-03/04 |
| Mais opções | `details.ms-conv-mais` · `summary.ms-conv-mais__resumo` | `open` quando aberto; 44 px | IV-02 |
| Enviar | `.ms-conv-form__enviar` (`.ms-btn--primario.ms-btn--48`) | `disabled` + form `aria-busy="true"` + texto «Enviando…» (`.is-carregando`) | IV-05/06 |
| Convite enviado | `.ms-conv-enviado[role="status"]` | título `Convite enviado para {email}` + validade + `[Enviar outro convite]` | IV-05 (uniforme A/B/C) |
| Duplicado | `.ms-conv-enviado[role="status"]` sem `.ms-alerta__acao` | «Este e-mail já tem um convite pendente…» | IV-07 |
| Erro de envio | `.ms-alerta[role="alert"][tabindex="-1"]` | 429 · 5xx · offline · `emailSent:false` | IV-08/30 |
| Lista | `.ms-conv-secao` · `ul.ms-conv-lista` · `li.ms-conv-linha` | 4 exemplos por status | IV-09/10/11 |
| Vazia / carregando / erro | `.ms-vazio` · `.ms-conv-esqueleto[role="status"][aria-busy="true"]` · `.ms-cartao .ms-vazio` com `[Tentar de novo]` | — | IV-15/28/29 |
| Offline da lista | `.ms-alerta--aviso[role="status"]` + `.ms-selo--cache` | ações `disabled` | IV-29 |
| Selo | `.ms-conv-linha .ms-selo` | `--pendente` · `--sucesso` · `--erro` · `--aviso` | IV-09/10/11 |
| E-mail da linha | `.ms-conv-linha__email` (`h3[tabindex="-1"]`) | recebe foco depois de revogar | IV-13 |
| Reenviar | `.ms-conv-linha__acoes [aria-label^="Reenviar convite para"]` | cooldown: `disabled`, texto `Reenviar em m:ss`, `aria-describedby="meta-…"` | IV-12 |
| Revogar | `.ms-conv-linha__acoes .ms-btn--perigo` | `aria-label="Revogar convite para {email}"` | IV-13 |
| Confirmação inline | `.ms-conv-confirmar[role="group"][aria-label="Confirmar revogação"]` | foco em `[Cancelar]`; `Esc` cancela; devolve foco ao `[Revogar]` | IV-13 |
| Revogar convite | `.ms-conv-confirmar .ms-btn--destrutivo` | `.is-carregando` + «Revogando…» `disabled` | IV-13 |
| Convidar de novo | `.ms-conv-linha__acoes [aria-label^="Convidar de novo"]` | preenche `#f-email` e foca | IV-14 |
| Atualizar | `.ms-conv-lista-cab .ms-btn` | «Atualizando…» durante o GET | IV-16 |
| Prévia | `.ms-conv-dados` · `__rot`/`__val` · `.ms-selo--info` | Mesa · Seu papel · Para · Validade | IV-17/18 |
| Sessão | `.ms-conv-sessao` · `.ms-conv-sessao--aviso` | `role="status"` | IV-21/22 |
| Já membro | `h1` «Você já está nesta mesa» + `.ms-auth__acoes .ms-btn--primario` | `[Ir para a mesa]` | IV-23 |
| Não vale mais | `.ms-conv-final__proximo` · `.ms-auth__acoes` | frase-chave + saídas por sessão | IV-25/26/27 |
| Aceite | `.ms-btn-google` · `#f-nome` · `#f-email` · `#f-senha` · `.ms-campo-senha__alternar` | AV-09 (C24–C32); 409 = `.ms-alerta--aviso[role="alert"]` com `[Entrar]` | IV-19/20 |
| Tema | `html[data-tema="claro"]` · `?tema=claro` · `localStorage.mestral.tema` | script antes do paint | IV-33 |

**Atalhos de estado congelado (só catálogo/amostras):** `.ms-btn.is-foco` (anel de foco), `.is-carregando`, `.ms-campo--erro`, `.ms-campo__erro`. Em produção valem os **atributos**: `disabled`, `aria-invalid`, `aria-describedby`, `aria-busy`, `role=alert`, `role=status`, `role=group`, `aria-selected`, `tabindex="-1"`, `open`.

## 4 · Ordem de foco e anúncios (U6)

- **IV-01:** `h1` (`tabindex=-1`) → sub-abas → `#f-email` → `#f-apelido` → `summary` → `#f-validade` → `[Enviar convite]` → `[Atualizar]` → por linha `[Reenviar]` → `[Revogar]` (→ `[Revogar convite]` → `[Cancelar]`, foco inicial em `[Cancelar]`) → `[Convidar de novo]`. Estado enviado: foco em `[Enviar outro convite]`.
- **IV-03/05:** `h1` → `[Aceitar convite]` → `[Já tenho conta — entrar]` (ou `[Entrar nesta mesa]` → `[Ir para Minhas campanhas]` / `[Sair e usar outra conta]`; (c) só `[Ir para a mesa]`) → `Licença e créditos`.
- **IV-04:** `h1` → `[Continuar com o Google]` → nome → e-mail → senha → `[Mostrar]` → `[Aceitar convite e entrar]` → `Já tem conta? Entrar` → `Voltar à prévia do convite`.
- **IV-06:** `h1` → saída principal → saída secundária → rodapé.
- **Anúncios:** `role=status` no enviado/duplicado/reenviado/revogado/cooldown-acabou/sessão; `role=alert` em 429/5xx/offline/não saiu/409; `aria-busy` em enviando/carregando/IV-03 carregando; **nunca** `aria-live` por segundo no cooldown; `role=group` sem live na confirmação.

## 5 · Nota de layout do e-mail (IV-E1 — **não renderizado**)

O e-mail **não** é tela do app e **não** segue o tema do app (tem o desenho do cliente de e-mail). O que o G3/U4/U5 precisam saber, com a copy literal do G1 (`03` §5):

| Aspecto | Decisão de layout/copy |
|---|---|
| Largura | coluna única de **~600 px** (máx.; 100 % até 320 px), sem imagem remota |
| Marca | «Mestral» em texto (sem logotipo remoto), no topo |
| Título | `{Mestre} convidou você para a mesa «{mesa}»` (sem `{Mestre}`: «Você foi convidado para a mesa «{mesa}»») |
| Papel | `Você entra como Jogador.` |
| CTA | **um só botão** `[Aceitar convite]` → `https://mestral-rpg.com.br/convite/<token>` — largura confortável, **≥ 44 px de altura**, contraste AA no cliente (fundo escuro de marca + texto claro ou o inverso), sem UTM/parâmetros |
| Link em texto | logo abaixo do botão: `Se o botão não abrir, copie e cole este endereço no navegador: https://mestral-rpg.com.br/convite/<token>` (o mesmo link, copiável) |
| Conta existente | `Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa». Se ainda não tem, o link cria a sua conta.` |
| Validade | `O convite vale até {dd/mm/aaaa, hh:mm} (horário de Brasília).` — data absoluta em `America/Sao_Paulo`, nunca «7 dias» |
| Não esperava | `Não esperava este e-mail? Ignore — o convite expira sozinho.` |
| Rodapé | `Mestral · você recebeu este e-mail porque {Mestre} convidou este endereço.` + links `Privacidade` (`/privacidade`) e `Termos` (`/termos`) com toque ≥ 44 e espaçamento |
| Assunto | `{Mestre} convidou você para a mesa «{mesa}»` (limites 80/120; G2 trunca o preheader em ~90 chars) |
| Preheader | `Entre como Jogador — o convite vale até {dd/mm, hh:mm}.` (oculto no corpo) |
| Formato técnico | `multipart/alternative`: o **texto puro** é o do G1 `03` §5 (mesmo assunto, mesmo link); o HTML usa o mesmo texto + o botão |
| Uniformidade | texto **idêntico** para e-mail com ou sem conta (só `{Mestre}`/`{mesa}`/data/URL mudam); **sem** «Olá {nome}» |
| Reenvio | mensagem idêntica (mesmo assunto, mesma URL) — agrupa por thread na caixa do convidado |
| Proibido | pixel de rastreio, UTM, imagem remota, script, segundo CTA, «token» no texto, «clique aqui», «conta nova», preheader com nome do destinatário |

**Por que não foi renderizado:** o G1 pede para **não** desenhar o e-mail (`08` §1) e o card G2 pede «descrição curta do layout do e-mail (não renderizar — nota de copy/estrutura)». `[NV]` clientes reais/entregabilidade.

## 6 · Comandos (reproduzir)

```bash
python3 ux/18-invite-email-ui/03-dossiers/gerar_catalogo.py   # CSS + index.html + telas/
node ux/18-invite-email-ui/03-dossiers/medir.mjs               # prints/medicoes.json + 22 PNGs
python3 ux/18-invite-email-ui/03-dossiers/gerar_catalogo.py   # regera o catálogo com as tabelas da §5
# abrir: ux/18-invite-email-ui/index.html (offline) · telas/convites.html?tema=claro
```

O `gerar_catalogo.py` só escreve dentro de `ux\18-invite-email-ui\` e só lê `ux\14-auth-ui\` (`auth-ui.css`, `index.html`). O `medir.mjs` precisa do `@playwright/test` de `app\e2e` (já instalado).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\01-componentes-novos.md
 -> anatomia completa de cada classe citada aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\03-telas-e-estados.md
 -> estados por tela e a ordem de foco medida
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md
 -> desvios sobre o G1 e o DS
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> §5: texto literal do e-mail (assunto, corpo, texto puro, regras)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\08-handoff-g2-g3-u4.md
 -> o que o G3 e o U4 consomem do G1
