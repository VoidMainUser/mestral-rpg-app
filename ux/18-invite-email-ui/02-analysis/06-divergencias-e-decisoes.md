# 06 · Divergências, decisões `[D]` e ajustes sobre o G1 e o DS

- **Card:** G2 · **Data:** 2026-12-30 · **Convenção:** `[V]` medido (`medicoes.json`); `[D]` decisão de design desta camada; `[NV]` não verificado.
- **Regra:** nada aqui muda copy, rotas, status ou fluxo do G1 (`ux\17-invite-email`) — são decisões de **forma** e duas tensões declaradas.

## 1 · `[D]` Dobra de 400 px do G1 × cabeçalho do shell (IV-01, 360×800)

O G1 §1 pede, no 360, `h1` com topo **< 120 px** e, em IV-01, o formulário e `[Enviar convite]` **inteiros acima de 400 px**. Com o shell real (cabeçalho de 56 px + faixa `⚙ Campanha` + sub-abas ≈ 76 px = **~137 px** de cromo) e o `h1` + kicker + meta (3 linhas) do G1, isso não é atingível sem esconder o formulário ou mutilar a meta. Medido `[V]`:

| Elemento | 360×800 | Alvo do G1 |
|---|---|---|
| topo do `h1` «Convites» | **169 px** | < 120 px |
| topo de `[Enviar convite]` | **683 px** (termina em 731) | < 400 px |
| dobra real da tela | **800 px** → formulário inteiro **visível** | — |

**O que foi feito:** o formulário cabe **inteiro acima da dobra de 800** (com a nota sob o botão); a meta de 400 px fica registrada como não atingível neste shell. **O campo «Nome ou apelido» continua visível no 360** (não desce para «Mais opções»), porque o botão já cabe na 1ª tela — a nota do G1 §2.1 só mandava mover o apelido «se estourar a dobra». No 1280 a faixa `⚙ Campanha` e as sub-abas ficam **na mesma linha** (`[D]`), o que traz a 1ª linha da lista para **621 px** (inteira dentro de 720) `[V]`. **Ação para o G3:** ajustar o texto do AC de dobra (IV-02/IV-09 do G1) para «acima da dobra de 800 px no 360», ou aceitar o desvio documentado.

## 2 · `[D]` Selo «Pendente» é o `--pendente` do DS (tracejado, neutro)

O G1 §4.2 deixa o tom do selo Pendente para o G2 («`sucesso`/neutro — G2 decide o tom AA»). Escolha: **C13 `ms-selo--pendente`** (borda tracejada, texto `--cor-texto-2`) — `[V]` 8,85:1 (escuro) / 9,77:1 (claro). **Não** se usa `--atencao` (que no DS é âmbar **preenchido**, a cor de ação — competiria com `[Enviar convite]` e com o selo de foco). Os outros: Aceito `--sucesso`, Revogado `--erro`, Expirado `--aviso`, legado `--pendente`; «guardado no aparelho» `--cache`. Nenhuma classe nova de selo.

## 3 · `[D]` `[Revogar]` na linha é contorno destrutivo (`.ms-btn--perigo`)

O DS só tem o C1 destrutivo **cheio** (usado no `ux\16` na zona de perigo). Numa lista, um botão vermelho cheio em **cada** linha venceria a hierarquia do `[Enviar convite]`. Decisão: `[Revogar]` = contorno na cor destrutiva (`--cor-destrutivo-borda`, texto e borda; `[V]` 6,68:1 / 5,45:1), hover com `--cor-erro-fundo` (6,50 / 4,88); o preenchimento cheio fica guardado para o **segundo toque** (`[Revogar convite]` no C47, `[V]` 5,93:1). O perigo continua legível pelo texto («Revogar…?») — a cor é reforço, nunca o único sinal.

## 4 · Tensão declarada — hierarquia em IV-05(b) (outro e-mail logado)

O G1 (F-07 b / §4.3 / §1) define **`[Entrar nesta mesa]` como ação primária** também em (b), com `[Sair e usar outra conta]` ao lado e o aviso de e-mail diferente. Foi o que ficou desenhado (o aviso usa `--aviso` e diz explicitamente quem está conectado). **Crítica registrada (não aplicada):** quando a sessão é de **outra** conta, o caminho seguro é trocar de conta — um destaque em `[Sair e usar outra conta]` (e `[Entrar nesta mesa]` em secundário) evitaria o toque por engano. **Por que não mudei:** o G1 fixa a ação primária e o DI-03 recomenda **não** travar o convite ao e-mail (o e-mail é só entrega). Se o dono decidir travar (DI-03 = sim), a hierarquia de (b) deve ser invertida **junto com o G1**.

## 5 · `[D]` Ordem do aceite (IV-04): Google primeiro

O G1 §1 e §2.5 põem `[Continuar com o Google]` como **1ª ação/1º alvo**; o `ux\14-auth-ui\telas\aceite-convite.html` (U2) tinha o formulário **antes** do botão Google. Aqui vale o G1/AV-01: `h1` → **Google (48)** → divisor «ou crie sua conta com e-mail e senha» → **Seu nome → E-mail → Senha** → `[Aceitar convite e entrar]` → `Já tem conta? Entrar` → `Voltar à prévia do convite`. O G3 alinhou `ux\06` (mockup AV-09) a esta ordem e o **FIX0/REV-07** alinhou também `ux\14-auth-ui\telas\aceite-convite.html` (Google primeiro, divisor «ou crie sua conta com e-mail e senha»; medido 360×800 e 1280×720 nos 2 temas: 0 erro, 0 overflow, alvos ≥ 44).

## 6 · Sem modal (mantido) e onde ficam os alertas

- A confirmação de revogar é **inline na linha** (C47), como fixam o G1 (F-02) e o E1 ED-26. O card G2 diz «ações reenviar/revogar com confirmação» — cumprido com o bloco inline; **nenhum `dialog`/`role=dialog`** existe no fluxo.
- Os alertas de envio (429, 5xx, offline, «não saiu», duplicado, enviado) ficam **entre o cartão do formulário e a seção da lista** (`extra`), não dentro do cartão: o G1 diz «logo abaixo do botão», e no 360 manter o cartão C43 com altura estável evita que o erro empurre o botão para baixo do que já está na dobra.
- O aviso de offline **da lista** é `role="status"` (não é erro novo) e vem **antes** das linhas; as ações das linhas ficam `disabled`.

## 7 · `[D]` Cartão público de 560 px (não 440 nem 600)

`--largura-convite-cartao: 560px`: o `h1` em uma linha no 1280, os dois botões de 48 lado a lado, e IV-03/IV-05/IV-06 **cabendo em 720 px** `[V]`. Com 520 px e ações empilhadas, IV-03 ficava em 749 px, IV-05(a) em 766 e IV-05(b) em 786 (todos rolando). No 1280 as ações públicas viram **linha** (`flex-direction: row`, `flex:1 1 0`) — no 360 continuam empilhadas em bloco.

## 8 · `[D]` Deltas — textos mínimos

- **Mesa · «Próximo passo»:** o G1 fixa só o rótulo (`[Convidar jogadores]`) e o destino (Convites com o campo focado). O cartão ganhou kicker «Próximo passo», `h2` «1 · Convide seus jogadores» e o apoio «Quem você convidar pelo e-mail entra na mesa como Jogador.». O G3 pode trocar os textos; a classe (`.ms-conv-passo`) e o destino ficam.
- **Membros vazio:** o G1 fixa o texto «Convide seus jogadores pelo e-mail para a mesa.» e `[Ir para Convites]`; o `h2` «Só você nesta mesa» é `[D]` (o G1 não define título para o vazio).

## 9 · Ajustes sobre o DS/Auth (sem token novo)

| Ajuste | Por quê |
|---|---|
| `.ms-selecao` ganha chevron no claro (`%2375664c`) | o `data:` do `ux\16` usava a cor do escuro (`#c4b79e`); no claro ficava lavado (decoração, mas agora legível) |
| `.ms-btn--perigo` (C1) | contorno destrutivo para ação de linha (ver §3) |
| `.ms-btn.is-foco` | anel de foco congelado para os quadros do catálogo; em produção só `:focus-visible` |
| `.ms-btn--destrutivo` copiado | o `auth-ui.css` (U2) não tinha a variante destrutiva; copiada literal do `ux\16` (DS) — sem ela o `[Revogar convite]` caía no botão base |
| `.ms-campo__entrada:disabled` mantém `--cor-superficie-2` | mesmo ajuste do `ux\16`: campos travados no estado «enviando» continuam legíveis (`[V]` 4,07:1 / 3,35:1 — isento) |
| `.ms-cab__faixa` em linha única em ≥ 720 | economiza ~28 px e faz a 1ª linha da lista caber na dobra do 1280 (ver §1) |
| `--largura-convite-cartao` | ver §7 |

## 10 · O que **não** mudou (seguido literalmente do G1)

- Rotas (`/c/:id/campanha/convites`, `/convite/:token`, `/convite/:token/aceitar`) e o `title`/`h1` de cada tela.
- Copy de todos os estados e erros (incluindo `Convite enviado para {email}`, «Este e-mail já tem um convite pendente — ele está na lista abaixo.», «Revogar este convite? O link enviado por e-mail deixa de funcionar.», «Peça a quem te convidou um novo convite pelo e-mail.», «Este convite não vale mais»).
- Status e ordem de derivação (Pendente · Aceito · Revogado · Expirado · legado) e o 404 único.
- Alvos (≥ 44, ações ≥ 48), ordem de foco, anúncios (`role=status`/`role=alert`/`aria-busy`/`role=group`), cooldown de 60 s sem `aria-live` por segundo.
- Uniformidade do estado «Convite enviado» (mesmo texto/altura/botão para e-mail com ou sem conta) e a ausência de token/link/copiar na tela do GM.
- O e-mail: **não** foi renderizado (nota de layout em `05-handoff` §5).

## 11 · Discrepância de artefato corrente (para o G3)

O `ux\06-mockups\index.html` (grupo G2 «Campanha · Convites», ~linhas 2318-2342) ainda mostra o desenho **antigo** («o link aparece uma só vez», «Copiar o link», validade 72 h). Este card não o alterou (só o G3 altera `ux\04…08`). O G3 deve substituir aquele mockup pelo fluxo daqui (C43 + C44 + C46) e o mockup do AV-09 pela ordem do §5.

## 12 · Riscos e o que evitar (lembrete ao U6)

- Não reintroduzir `[Copiar link]` nem exibir o token na tela do GM (DI-01).
- Não usar `window.confirm`/modal para revogar (ED-26; IV-13).
- Não anunciar o contador de cooldown a cada segundo (um `aria-live` por segundo).
- Não deixar o botão `[Reenviar]` reabilitar antes do `resendAvailableAt` do servidor (o cliente não é a verdade — G1 `02` §0).
- Não prometer «e-mail entregue/aberto»: o status é Pendente mesmo quando o provedor falha (`emailSent:false` → aviso na linha + `[Reenviar]`).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> regra de dobra, ASCII das telas, alvos e anúncios do G1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> F-01…F-09 e matrizes que originam os estados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\07-decisoes-abertas.md
 -> DI-01…DI-06 (as decisões aqui pressupõem as recomendações)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\01-componentes-novos.md
 -> anatomia dos componentes citados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\03-dossiers\medicoes-invite-email-ui.md
 -> números [V] usados neste arquivo
