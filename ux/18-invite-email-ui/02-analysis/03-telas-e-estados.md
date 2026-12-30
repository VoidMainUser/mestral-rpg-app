# 03 · Telas e estados — IV-01…IV-06 + 2 deltas, dobra, foco e amostras

- **Card:** G2 · **Data:** 2026-12-30 · **Copy:** literal do G1 (`ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md`) — nenhuma linha nova.
- **Convenção:** `[V]` medido (`medicoes.json`); `[D]` decisão desta camada (`06-divergencias-e-decisoes.md`); `[NV]` não verificado.
- **Catálogo:** `index.html` §4 — **70 quadros 1:1** = 35 estados lógicos × 2 viewports (360×800 e 1280×720); cada quadro tem alternador de tema (escuro/claro) e o topo tem o alternador global de tema e de viewport.

## 1 · Mapa das telas

| ID | Rota / contexto | Papel | Título (`<title>`) | `h1` | Ação principal | Estados no catálogo |
|---|---|---|---|---|---|---|
| **IV-01** | `/c/:id/campanha/convites` (dentro do shell, sub-aba Convites) | mestre | Convites · {mesa} · Mestral | `Convites` | `[Enviar convite]` (48, primário) | 16 |
| **IV-02** | componente da lista (recorte da seção «Convites desta mesa») | mestre | — | `Convites` | `[Reenviar]` / `[Revogar]` (44) | 5 recortes (+10 no palco do C46) |
| **IV-03** | `/convite/:token` (fora do shell) | público | Convite · Mestral | `Você foi convidado para «{mesa}»` | `[Aceitar convite]` (48, primário) | 4 |
| **IV-04** | `/convite/:token/aceitar` | público | Entrar em «{mesa}» · Mestral | `Entrar em «{mesa}»` | Google (48, 1º alvo) + `[Aceitar convite e entrar]` (48) | 2 |
| **IV-05** | `/convite/:token` (com cookie) | público | Convite · Mestral | `Você foi convidado para «{mesa}»` · (c) `Você já está nesta mesa` | `[Entrar nesta mesa]` · (c) `[Ir para a mesa]` | 3 |
| **IV-06** | `/convite/:token` (404) e `/convite` | público | Convite · Mestral | `Este convite não vale mais` · `Link de convite incompleto` | `[Já tenho conta — entrar]` · logado `[Ir para Minhas campanhas]` | 3 |
| **DELTA-PASSO** | Mesa · cartão «Próximo passo» (passo 1) | mestre | — | `Mesa` | `[Convidar jogadores]` (48) → Convites | 1 |
| **DELTA-MEMBROS** | Campanha → Membros (vazio «só você») | mestre | — | `Membros` | `[Ir para Convites]` (48) | 1 |

## 2 · IV-01 · Campanha → Convites — os 16 estados

Estrutura fixa: cabeçalho C42 (`← Campanhas · Crônicas do Vale · Mestre · ?` + faixa `⚙ Campanha` + sub-abas) → kicker `Campanha · só mestre` → `h1` `Convites` → meta → **cartão C43** → (bloco de estado) → **seção C45**.

| # | Estado | Formulário | Bloco de estado | Lista |
|---|---|---|---|---|
| 1 | `padrao` | vazio, «Mais opções» fechado | — | 4 linhas: Pendente (`ana`), Aceito (`bia`), Expirado (`caio`), Revogado (`davi`) |
| 2 | `opcoes` | `details[open]`: validade (C3) visível | — | padrão |
| 3 | `enviando` | campos/select `disabled`, form `aria-busy`, botão «⟳ Enviando…» | — | padrão |
| 4 | `enviado` | vazio (limpo) | **C44** `role=status` «Convite enviado para ana@exemplo.com» + validade `06/01/2027, 20:00` + `[Enviar outro convite]` | nova Pendente no topo (`enviado 30/12, 20:00 · vale até 06/01/2027, 20:00`) |
| 5 | `duplicado` | vazio | C44 sem ação: «Este e-mail já tem um convite pendente — ele está na lista abaixo.» (`role=status`) | padrão (foco vai ao `[Reenviar]` da linha) |
| 6 | `nao-saiu` | vazio | `role=alert` «Convite criado, mas o e-mail não saiu» + «O convite está na lista. Toque em «Reenviar» para tentar de novo.» | 1ª linha: Pendente + aviso `o e-mail não saiu — toque em Reenviar` |
| 7 | `erro-campo` | erro inline «Digite o e-mail do jogador.» (`aria-invalid`) | — | padrão |
| 8 | `erro-formato` | `ana@exemplo` + «Use um e-mail como nome@exemplo.com.» | — | padrão |
| 9 | `erro-429` | vazio | `role=alert` «Muitos convites seguidos» + «Aguarde 45 s e tente de novo.» | padrão |
| 10 | `erro-5xx` | vazio | `role=alert` «Não consegui enviar o convite» + «Não foi possível enviar o convite agora. Nenhum convite foi criado — tente de novo em instantes.» | padrão |
| 11 | `offline` | vazio | `role=alert` «Enviar convite precisa de conexão» + «Nada foi enviado. Tente de novo quando o sinal voltar.» | padrão |
| 12 | `carregando` | botão `disabled` | — | C45 carregando: `role=status` + `aria-busy` + «Carregando os convites» + 4 esqueletos |
| 13 | `vazio` | vazio | — | C16 dentro de C7: «Nenhum convite ainda» + texto |
| 14 | `erro-lista` | vazio | — | C16/C7: «Não consegui carregar os convites» + `[Tentar de novo]` |
| 15 | `offline-lista` | botão `disabled` | — | banner `role=status` `--aviso` «Sem conexão: esta é a última lista guardada…» + selo `--cache` «guardado no aparelho» + ações `disabled` |
| 16 | `longos` | e-mail de **253** + apelido de **40**; mesa de **120** no cabeçalho | — | linha com e-mail de 253 + nota de 40 |

**Ordem de foco (IV-01):** `h1` (`tabindex=-1`) → sub-abas → `#f-email` → `#f-apelido` → `summary` «Mais opções» → `#f-validade` → `[Enviar convite]` → `[Atualizar]` → por linha `[Reenviar]` → `[Revogar]` (→ na confirmação `[Revogar convite]` → `[Cancelar]`) → `[Convidar de novo]`. No estado enviado o foco vai para `[Enviar outro convite]` (o `role=status` não recebe foco). `[V]` ordem real em `telas\convites.html`: `← Campanhas → [Ajuda] → Membros → Convites → Ajustes → f-email → f-apelido → summary → f-validade → Enviar convite → Atualizar → Reenviar → Revogar → …`.

## 3 · IV-02 · Linha de convite — os 5 recortes

| Estado | O que muda na linha |
|---|---|
| `cooldown` | 1ª linha com `[Reenviar em 0:45]` `disabled` + `aria-describedby` → meta `… · pode reenviar a partir de 18:21`; `[Revogar]` ativo |
| `confirmando` | 1ª linha sem ações: bloco **C47** `role=group` + `[Revogar convite]` (destrutivo 48) + `[Cancelar]` (44, anel de foco) |
| `reenviando` | `[⟳ Reenviando…]` `disabled` + `[Revogar]` `disabled` |
| `revogando` | `[⟳ Revogando…]` destrutivo `disabled` |
| `legado` | 1ª linha: `h3` «Convite por link (anterior)», selo Pendente, `criado em 29/12, 10:00 · expira em 01/01, 10:00`, só `[Revogar]` |

Os outros 5 estados do C46 (pendente, não saiu, aceito, revogado, expirado) estão no palco do componente (§2 do catálogo) e na lista padrão de IV-01.

## 4 · IV-03 · Prévia (deslogado) — 4 estados

- **padrão:** kicker `Convite` → `h1` «Você foi convidado para «Crônicas do Vale»» → apoio «Léo convidou você pelo e-mail. Veja a mesa e o seu papel antes de aceitar.» → **C48** (Mesa · Seu papel `Jogador` · Para `a•••@exemplo.com` · Validade `até 06/01/2027, 20:00`) → `[Aceitar convite]` (primário 48) → `[Já tenho conta — entrar]` (secundário 48 → `/entrar?voltar=/convite/{token}`) → nota «O convite cria sua conta e leva você direto para a Mesa. Se o seu e-mail já tem conta no Mestral, use «Já tenho conta» — o convite é aceito com a sua conta.»
- **carregando:** `h1` «Convite» + esqueleto do cartão + `aria-busy="true"` + «Conferindo o convite…».
- **offline:** `h1` «O convite precisa de conexão para ser conferido» + «O convite não fica guardado no aparelho. Conecte-se e abra o link de novo.» + `[Tentar de novo]` (48).
- **5xx:** `h1` «Não consegui conferir o convite agora» + «Tente de novo em instantes.» + `[Tentar de novo]` (48).

**Foco:** `h1` (`tabindex=-1`) → `[Aceitar convite]` → `[Já tenho conta — entrar]` → `Licença e créditos`.

## 5 · IV-04 · Aceite (AV-09) — 2 estados

- **padrão:** kicker `Passo 2 de 2` → `h1` «Entrar em «Crônicas do Vale»» → apoio → **`[Continuar com o Google]` (C25, 48, 1º alvo)** → divisor «ou crie sua conta com e-mail e senha» (C32) → **Seu nome** (`maxlength=80`, `autocomplete=name`) · **E-mail** (`autocomplete=email`) · **Senha** (C26, `minlength=10`, `[Mostrar]` 44 + requisito C27 «Pelo menos 10 caracteres.» + nota «Pode ser uma frase.») → `[Aceitar convite e entrar]` (primário 48) → `Já tem conta? Entrar` (C30) → `Voltar à prévia do convite`.
- **409:** `h1` + alerta `--aviso` `role=alert` `tabindex="-1"`: «Este e-mail já tem conta no Mestral» + «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» + `[Entrar]` (48) → `/entrar?voltar=…` + `Voltar à prévia do convite`.

**Foco:** `h1` → Google → nome → e-mail → senha → `[Mostrar]` → `[Aceitar convite e entrar]` → `Já tem conta? Entrar` → `Voltar à prévia do convite` (ordem do G1 §3). `[D]` O Google é a **primeira** ação (ordem do G1/AV-01); o `ux\14\telas\aceite-convite.html` tinha o formulário antes do Google — ver `06` §5.

## 6 · IV-05 · Convite com sessão — 3 variantes

| Variante | `h1` | Bloco | Ações | Nota |
|---|---|---|---|---|
| **(a)** mesmo e-mail | `Você foi convidado para «Crônicas do Vale»` | C48 + **C49 `--info`** «Você está conectado como Léo (leo@exemplo.com).» / ««Entrar nesta mesa» usa a sua conta atual — sem criar conta nova.» | `[Entrar nesta mesa]` (primário 48) + `[Ir para Minhas campanhas]` (secundário 48) | «Prefere usar outra conta? Saia em Minhas campanhas e abra o link de novo.» |
| **(b)** outro e-mail | idem | C48 + **C49 `--aviso`** «Este convite foi enviado para a•••@exemplo.com.» / «Você está conectado como Nina (nina@outro.com). «Entrar nesta mesa» usa a sua conta atual.» | `[Entrar nesta mesa]` (primário 48) + `[Sair e usar outra conta]` (secundário 48) | «Ao sair, você volta para esta mesma página.» |
| **(c)** já membro | `Você já está nesta mesa` | apoio «Sua conta já participa de «Crônicas do Vale» como Jogador.» (sem C48, sem C49) | `[Ir para a mesa]` (primário 48) | «Se você abriu o convite por engano, pode fechar esta página.» |

`[V]`: as três cabem em 800 px (360) e 720 px (1280).

## 7 · IV-06 · O convite não vale mais — 3 estados

- **deslogado:** kicker `Convite` → `h1` «Este convite não vale mais» → cartão C7 «Convite inválido» / «Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.» → **C50** «Peça a quem te convidou um novo convite pelo e-mail.» → `[Já tenho conta — entrar]` (primário 48) + `[Ir para o início]` (secundário 48).
- **logado:** mesmo corpo + só `[Ir para Minhas campanhas]` (primário 48).
- **link incompleto:** `h1` «Link de convite incompleto» + «Abra o e-mail de novo. Se o botão não funcionar, copie o endereço inteiro do e-mail e cole no navegador.» + a frase-chave + as saídas de deslogado.

## 8 · Deltas mínimos

- **DELTA-PASSO (Mesa):** cartão C7 com kicker `Próximo passo`, `h2` «1 · Convide seus jogadores», texto «Quem você convidar pelo e-mail entra na mesa como Jogador.» e `[Convidar jogadores]` (primário 48) → `/c/:id/campanha/convites` com `#f-email` focado. `[D]` o texto de apoio e o título do passo são a versão mínima do G1 §4.3 (o G1 só fixa o rótulo do botão e o destino).
- **DELTA-MEMBROS:** sub-aba **Membros** ativa; C16 dentro de C7 com ícone de grupo, `h2` «Só você nesta mesa» `[D]`, texto «Convide seus jogadores pelo e-mail para a mesa.» (G1 §4.3) e `[Ir para Convites]` (primário 48).

## 9 · Dobra `[V]`

**360×800 (tema escuro):**

| Tela | topo do `h1` | topo da 1ª ação | Leitura |
|---|---|---|---|
| IV-01 padrão | 169 px | **683 px** | `h1`, formulário e `[Enviar convite]` **acima de 800**; rola até 1 392 px (lista) |
| IV-01 enviado | 169 px | 683 px | idem; altura 1 595 |
| IV-03 padrão | 96 px | 436 px | `h1` + cartão + `[Aceitar convite]` na 1ª dobra |
| IV-04 padrão | 96 px | 227 px (Google) | rola (847 px) |
| IV-05 (a / b / c) | 96 px | 556 / 575 / 193 px | cabem em 800 |
| IV-06 deslogado | 96 px | 376 px | cabe em 800 |
| DELTA-PASSO / DELTA-MEMBROS | 96 / 169 px | 273 / 412 px | — |

**1280×720 `[V]`:** IV-03 (720), IV-05 a/b/c (720) e IV-06 (720) **cabem sem rolagem**; IV-01 padrão tem a 1ª linha de convite em **621 px** (a linha inteira fecha antes de 720; a lista continua abaixo — altura 991); IV-01 enviado empurra a lista para 766 (rola, por desenho); IV-04 padrão rola (862 px).

**Rolagem interna em 360:** 17 dos 35 quadros rolam (os 16 de IV-01 e IV-04 padrão); os outros 18 cabem em 800.

## 10 · Amostras 1:1 standalone (`telas\`)

| Arquivo | Tela | O que é vivo |
|---|---|---|
| `convites.html` | IV-01 | validação local (`Digite o e-mail do jogador.` / `Use um e-mail como nome@exemplo.com.`), envio simulado → C44 + linha nova no topo + foco em `[Enviar outro convite]`; `[Reenviar]` → «⟳ Reenviando…» → status + `[Reenviar em 0:45]` que conta até 0 e termina com «Pode reenviar para … de novo.»; `[Revogar]` → C47 com foco em `[Cancelar]`, `Esc` cancela e devolve o foco, confirmar → «⟳ Revogando…» → selo Revogado + «Convite revogado.» + foco no `h3`; `[Convidar de novo]` → preenche `#f-email` e foca o campo. Tema e `localStorage.mestral.tema` aplicados antes do paint (`?tema=claro`). |
| `convite.html` | IV-03 | prévia; foco no `h1`; tema |
| `convite-aceitar.html` | IV-04 | formulário; `[Mostrar]` alterna `type`, rótulo e `aria-pressed`; requisito C27 vivo |
| `convite-sessao.html` | IV-05(a) | aviso `--info` e ações |
| `convite-invalido.html` | IV-06 | 404 único e frase-chave |

`[V]` roteiro de `convites.html`: `activeElement=h1` na abertura · `h1 top=169px` · `overflow=0px` · submit vazio → `«Digite o e-mail do jogador.»`, `aria-invalid=true`, foco `f-email` · formato → «Use um e-mail como nome@exemplo.com.», foco `f-email` · envio → status «Convite enviado para nova@exemplo.com…», foco «Enviar outro convite», 5 linhas, campo vazio, `aria-busy=null` · reenviar → botão «Reenviar em 0:45» `disabled`, `aria-describedby=meta-…`, status «Convite reenviado para nova@exemplo.com.» · revogar → `role=group` «Confirmar revogação», foco «Cancelar» · `Esc` → grupo some, foco «Revogar convite para ana@exemplo.com» · confirmar → selo «Revogado», meta «revogado em 30/12, 20:02», ação «Convidar de novo», foco `ms-conv-linha__email` «ana@exemplo.com», status «Convite revogado.» · convidar de novo → campo «ana@exemplo.com», foco `f-email`.

**Telas públicas em 360 `[V]`:** `convite.html` foco `h1` (top 96 px), overflow 0, altura 800 · `convite-aceitar.html` foco `h1`, 843 px · `convite-sessao.html` foco `h1`, 800 px · `convite-invalido.html` foco `h1`, 800 px.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\index.html
 -> catálogo: os 70 quadros 1:1 e os alternadores de tema/viewport
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\01-componentes-novos.md
 -> anatomia e atributos de C42–C50
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\06-divergencias-e-decisoes.md
 -> decisões [D] citadas (dobra, passos, Google primeiro)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> fluxos F-01…F-09 e matrizes de estado do G1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\medicoes-invite-email-ui.md
 -> as medições quadro a quadro
