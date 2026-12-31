# 01 · Onde a ação vive, mapa de telas e rotas, deltas, API esperada e cortes

- **Card:** E1 · **Data:** 2026-12-30
- **Lê antes:** `13-auth-ux\01-mapa-telas-rotas-e-cortes.md` (AV-01…AV-10, `/trocar-senha`) e `03-arquitetura-informacao.md` §1.4/§3.6/§3.7/§6.4 (`03:76-88, 308-333, 397-407`).
- **Convenção:** `→` navegação; `[ ]` ação/toque; `[V]` = fato lido (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão desta análise; `[NV]` = não verificado.

## 1 · O problema de lugar (em uma frase)

A conta é **global** (vale em todas as mesas; papel é por campanha — `referencia.md:13`), enquanto **Ajuda** (`/c/:id/ajuda`) e **Campanha** (`/c/:id/campanha`) só existem **dentro de uma mesa** (`03:308-316`; `router.js:18`). Logo, excluir a conta a partir de dentro de uma mesa (a) sugere que o efeito é daquela mesa, (b) some para quem não tem mesa, e (c) cola a ação destrutiva no lugar errado. Não pode ser 6ª aba (há 5 abas fixas — ADR-0001, `03:38-58`) nem morar no cabeçalho (competiria com a ação principal — `03:87`).

## 2 · Alternativas e a escolhida

| Opção | Caminho | Por que não / por que sim |
|---|---|---|
| A. Botão [Excluir conta] direto no cartão da conta de `/campanhas` | `/campanhas` → [Excluir conta] | **Não.** Colado em [Sair] (`Publicas.jsx:584-591`) — risco de toque por engano; sem moldura de escopo («isto vale para todas as suas mesas»); o cartão não tem hierarquia para carregar uma ação irreversível (`03:330` descreve o cartão como «Léo · e-mail · Sair»). |
| B. Ajuda → Conta (link direto para excluir) | `/c/:id/ajuda` → [Excluir conta] | **Não.** Rota por campanha (`router.js:18`), indisponível sem mesa; Ajuda é ajuda e preferência **do dispositivo** (`03:395-407`), não o lugar de apagar a identidade; o bloco «Conta» da Ajuda tem [Trocar senha] e [Sair] — repetiria ali a ação mais perigosa do app (`Ajuda.jsx:107-115`). |
| C. Campanha → Ajustes | `/c/:id/campanha/ajustes` → [Excluir conta] | **Não.** Só existe para o **mestre** (`03:313`, `03:345-350`); ficaria ao lado de **Excluir campanha** (`Campanha.jsx:329-346`) — duas ações destrutivas vizinhas com objetos diferentes (mesa × conta); o jogador não alcança. |
| D. **`Sua conta` (`/conta`) → bloco final «Excluir minha conta» → `/conta/excluir`** | `/campanhas` → [Sua conta] → [Excluir minha conta] · ou `?` Ajuda → [Sua conta] → [Excluir minha conta] | **Escolhida.** Escopo declarado («Sua conta» = conta global, fora do shell, como `/trocar-senha`); o nome «Excluir minha conta» é o termo que a pessoa procura; a ação mora no **fim** de uma tela que não é primária; o aviso fica a um toque; nada compete com a ação do dia a dia. |

**Decisão `[D]`:** `/conta` é a **casa global da conta** (identidade, forma de entrar, [Trocar senha], bloco de perigo). Ela existe porque: (1) Ajuda → Conta é por campanha e o jogador sem mesa não teria porta; (2) `/trocar-senha` já é rota autenticada fora do shell (U1, `03:328`) — «Sua conta» é o mesmo padrão; (3) dá para pôr a exclusão a **dois toques** com uma moldura de escopo clara («isto apaga sua conta, não uma mesa»); (4) o delta nas telas existentes é mínimo (§4).

**Por que não sobe para 6ª aba nem para o menu do avatar:** aba é uso semanal (ADR-0001; `03:85`); exclusão é «uma vez na vida» (`03:85`). O acesso do dia a dia continua em `/campanhas` (cartão da conta) e no `?` da mesa.

## 3 · Caminho, toques e «inalcançável por engano»

| Origem | Até ver o aviso (`/conta/excluir`) | Toques |
|---|---|---|
| Hub (`/campanhas`) | cartão da conta → **[Sua conta]** → **[Excluir minha conta]** | **2** |
| Dentro de qualquer mesa (mestre ou jogador) | `?` (Ajuda) → **[Sua conta]** → **[Excluir minha conta]** | **3** |
| URL digitada | `/conta/excluir` | 0 (mas exige sessão + credencial + EXCLUIR para executar) |

**Achável:** o rótulo do bloco é exatamente «Excluir minha conta»; está na tela «Sua conta». **Longe da ação principal:** em `/conta` é o **último** bloco, depois de identidade e [Trocar senha]; o botão é `.ms-btn--destrutivo` (nunca primário); em `/campanhas` e na Ajuda **não existe** nenhum controle de exclusão. **Inalcançável por engano:** exige 2 toques para chegar ao aviso; na página do aviso não há botão destrutivo no topo; o botão exige credencial **e** a palavra «EXCLUIR» **e** a escolha de novo mestre (quando for o caso); a página não é modal (o botão «Voltar» do navegador funciona); nada de atalho de teclado.

## 4 · Telas e rotas (3 novas + 2 deltas)

### 4.1 Novas

| ID | Rota | Acesso | Título (`<title>`) | O que resolve | Saídas |
|---|---|---|---|---|---|
| **SC-01** | `/conta` | autenticado fora do shell; sem sessão → `/entrar?voltar=/conta` | «Sua conta · Mestral RPG» | Identidade (nome, e-mail), forma de entrar (senha / Google / ambos), [Trocar senha] → `/trocar-senha`, bloco final **Excluir minha conta** → `/conta/excluir` | ← Minhas campanhas · Política de Privacidade · Termos de Serviço |
| **SC-02** | `/conta/excluir` | autenticado; sem sessão → `/entrar?voltar=/conta/excluir` | «Excluir minha conta · Mestral RPG» | O aviso (o que é apagado, bloco por mesa, o que não é apagado), a alternativa (exportar), a **confirmação forte** e o envio | ← Sua conta · [Cancelar] → `/conta` · [Exportar] (por mesa) · [Excluir minha conta] → `/conta/excluida` |
| **SC-03** | `/conta/excluida` | **pública** (entra na lista `publicas` de `router.js:97`) | «Conta excluída · Mestral RPG» | Fim: «Sua conta foi excluída», [Entrar] → `/entrar`, «Quero criar outra conta» → `/criar-conta` | [Entrar] → `/entrar` · `/criar-conta` |

> **Nota de rota:** `/conta/excluida` é pública de propósito — depois da exclusão não há sessão; se for recarregada (F5) a tela continua válida sem o e-mail ecoado (`02` §2 F-06). As rotas de `/conta` e `/conta/excluir` seguem o padrão de `/trocar-senha` (autenticada; sem sessão → `/entrar?voltar=…`, como `03:328` e AX-34). `voltar` só aceita caminho interno (U1 §0).

### 4.2 Deltas mínimos em telas existentes (não é redesenho)

| Tela | Hoje `[V]` | Delta `[D]` | Por quê |
|---|---|---|---|
| `/campanhas` — cartão da conta | avatar + nome + e-mail + [Sair] (`Publicas.jsx:583-592`) | acrescentar **[Sua conta]** (secundário, 48 px, mesmo grupo de [Sair]; ordem: [Sua conta] → [Sair]) | porta principal do hub; não põe ação destrutiva no cartão |
| Ajuda → bloco «Conta» | nome · e-mail + [Trocar senha] + [Sair da conta] (`Ajuda.jsx:107-115`) | acrescentar **[Sua conta]** → `/conta` (secundário, 48 px) | porta de dentro da mesa; leva à mesma casa; **sem** botão de excluir na Ajuda |
| `Campanha → Ajustes` | seção «Excluir campanha» (`Campanha.jsx:329-346`) | **nenhum delta** | «Excluir campanha» continua sendo só da mesa; a tela de `/conta/excluir` explica a diferença quando o mestre tem uma só mesa |
| `/entrar` | — | **nenhum delta** | exclusão não é ação de entrada |

**Nota de consistência (achado, não escopo):** em `Ajuda.jsx:111` o botão «Trocar senha» ainda aponta para `/redefinir-senha` (pré-U1); o U1 (`03:328`) e o AC-140 mandam `/trocar-senha`. O delta de `/conta` usa `/trocar-senha`. O E3/U3 decide se corrige o ponteiro da Ajuda junto.

## 5 · O que é cada tela, em uma frase

- **SC-01 `/conta`** — «quem eu sou no Mestral, como eu entro, trocar senha, e, no fim, a porta para apagar a conta».
- **SC-02 `/conta/excluir`** — «exatamente o que será apagado e o que continua existindo, por mesa; como guardar uma cópia; e a confirmação em duas travas».
- **SC-03 `/conta/excluida`** — «acabou: sua conta e o que era seu foram apagados; você pode entrar com outra conta ou criar uma nova».

## 6 · Cortes (o que esta UX não faz)

1. **Export da conta inteira** (LGPD portabilidade) — não existe hoje; aqui só o export existente da campanha (mestre). Pergunta DE-04.
2. **Re-autenticação pelo Google** (redirect OAuth) — decidido: e-mail + EXCLUIR (`04` §2). Pergunta DE-03.
3. **Carência / «desfazer exclusão em 30 dias»** — decidido: imediato (`04` §3). Pergunta DE-01.
4. **Transferir mestre sem excluir a conta** e **«sair da mesa»** — continuam fora (ADR-0012:37). A transferência só existe **dentro** do fluxo de exclusão e é obrigatória.
5. **Pausar conta / desativar temporariamente** — não existe.
6. **Apagar só as mensagens mantendo a conta** — não existe.
7. **2FA / confirmação por e-mail antes de excluir** — não existe (não há 2FA no produto; o e-mail é só confirmação **depois**, `02` §5).
8. **Canal de contato / formulário de suporte** — não existe (o canal está pendente — `Legais.jsx:118`); o fluxo não depende dele.
9. **Aba, modal, tooltip ou «tour»** — nada disso; página inteira.
10. **Admin excluindo conta de outro** — fora; o app não tem admin (o GM só remove membro da mesa — `referencia.md:46`).

## 7 · API esperada (semântica que a UX exige; o U4 fecha nomes, validação e status)

> A UX descreve **o que** a tela precisa; o formato é proposta para o U4 ratificar. Nada disso existe hoje (`referencia.md:24-35`).

| # | Rota (proposta) | Quem | Para quê | Resposta (mínima) | Erros que a tela trata |
|---|---|---|---|---|---|
| 1 | `GET /api/auth/account/impact` | auth | alimenta SC-02 com o que será apagado, por mesa, e as opções de novo mestre | `{ user: {name, email, hasPassword, hasGoogle}, onlyUser: bool, memberships: [{campaignId, name, role, memberCount, willDeleteCampaign, transferCandidates:[{id,name}], myCharacters:[{id,name}]}] }` | `401` → `/entrar?motivo=sessao`; `5xx`/rede (estado de erro com [Tentar de novo]) |
| 2 | `POST /api/auth/account/delete` | auth + `Origin`; rate limit da família sensível | executa a exclusão numa transação; revoga sessões; limpa cookie; dispara o e-mail | corpo estrito `{ confirm: "EXCLUIR", password? (conta com senha), email? (conta só-Google), transfers?: { "<campaignId>": "<newGmUserId>" } }` → `200 { deletedAt, emailSent }` + `Set-Cookie` expirado | `400 invalid_input`; `401 invalid_credentials` (senha) / `email_mismatch` (e-mail da conta) / sessão; `409 transfer_required` · `transfer_invalid` (membro/mesa mudou) → SC-02 alerta + [Conferir de novo]; `429` (+`Retry-After`); `5xx`/rede → «Nada foi apagado» |
| 3 | `GET /api/campaigns/:campaignId/export` | **já existe** — GM (`referencia.md:176`) | a alternativa «guardar uma cópia» para cada mesa em que é mestre | `200` JSON `mestral-campaign` v2 (sussurros fora) | `403/404`; `413 export_too_large`; `429`; rede |

**Regras que a tela depende e o U4 precisa garantir:**
- A **exclusão é uma transação**: ou apaga tudo (conta, personagens, conteúdo do jogador, sessões, membership, conforme `02` §1) ou **nada** — o erro nunca deixa estado pela metade.
- **Transferência de mestre** exige que o `newGmUserId` seja membro daquela mesa e **não** seja o próprio; todas as mesas `gm` com `memberCount > 1` precisam de `transfers` (ou `409 transfer_required`); mesa `gm` com `memberCount = 1` não aceita transfer e é apagada.
- **Idempotência/retry:** depois do sucesso a sessão não existe mais (uma repetição cai em `401`); não há token de «undo».
- **`onlyUser`**: se era a única conta, `GET /api/auth/status` passa a responder `setupRequired=true` (o roteador já manda `/entrar` para `/primeiro-acesso` — U1 AX-33).

## 8 · Rastreio (decisão → onde foi parar)

| Pergunta | Resposta | Onde |
|---|---|---|
| Onde vive? | `/conta` → bloco final → `/conta/excluir` | §2–3 |
| 6ª aba? | não; 5 abas intactas | §2 |
| Quantas telas? | 3 (`SC-01…SC-03`) + 2 deltas | §4 |
| Modal ou página? | página (aviso longo, dinâmico por mesa; link direto; «Voltar» do navegador) | §4; `04` §2 |
| API? | impacto (leitura) + exclusão (escrita transacional) + export existente | §7 |
| Cortes? | 10 | §6 |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Fluxos F-01…F-06, matriz do destino dos dados, estados e saídas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md
 -> Por que a confirmação é assim e o que acontece depois
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md
 -> Estrutura de cada tela, foco e atributos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> O que existe de rotas, esquema, retenções e textos legais
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md
 -> Linhas citadas de `03`, `Publicas.jsx`, `Ajuda.jsx`, `Campanha.jsx`, `router.js`, `referencia.md`, ADR-0001/0012
