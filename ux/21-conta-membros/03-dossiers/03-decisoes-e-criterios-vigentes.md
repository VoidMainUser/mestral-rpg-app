# 03 · Decisões e critérios vigentes citados (ADRs, E1, U1, G1, H1, `ux\03`, `ux\08`)

- **Card:** M1 · **Data:** 2026-12-30 · Citações literais (curtas) com fonte; o que **muda** com M1 está marcado **[emenda M1]** e é autorizado pelo card do dono (ou vai a `DM-xx`).

## ADRs

| Fonte | Citação | Efeito em M1 |
|---|---|---|
| `ADR-0001-abas.md` §Decisão 1-3 | «**Cinco abas primárias** … iguais para Mestre e Jogador»; «**Segundo nível pelo cabeçalho (não são abas):** **⚙ Campanha** (Membros · Convites · Ajustes; só mestre — o botão não existe para jogador) e **? Ajuda** …» | 5 abas intactas; `/conta` fica fora do shell (não é aba). **[emenda M1]** o `⚙ Campanha` passa a existir para o jogador abrindo **só Membros** (DM-02) — não é aba nova; a geografia das 5 abas continua. |
| `ADR-0001` §O que fica de fora | «tela de conta dentro da campanha»; «Qualquer destino que hoje não existe no servidor (não há rota para «sair da campanha» pelo jogador, troca de senha autenticada, papéis etc. — `03` §12)» | A «conta» não entra na campanha (segue global em `/conta`); as rotas de sair/transferir são **novas** de M1 (EMENDA autorizada). |
| `ADR-0009-tema-claro.md` §1–5 | «**Escuro continua o padrão; o claro é opcional e do dispositivo.**»; «Tema claro = sobrescrita dos mesmos tokens semânticos, sem duplicar componentes»; «Aplicação antes do primeiro paint, sem piscar»; «controle vive em Ajuda → Este dispositivo → Aparência» | CM-01…CM-05 usam só tokens; nada de cor solta; `theme-color` alterna como LA-16; o tema não vai ao servidor. |
| `ADR-0011-sessao-auth.md` §1, §3, §4, §5, §6, §9 | «cookie `mestral_sid` … HttpOnly, SameSite=Lax … Max-Age 30 dias»; «Troca de senha é `POST /api/auth/change-password` autenticado, com `currentPassword` + `newPassword` (10–200…)»; «`Origin` … divergente em escrita → `403 forbidden`»; «toda requisição revalida a sessão no banco (`getSessionUser`); WS faz sweep de sessão/membership a cada `publish` (**sessão revogada → fecha 4401**…). Sem cache de autorização entre eventos.»; «**Cliente:** 401/4401 → `/entrar?motivo=sessao`; logout limpa cache escopado e outbox (avisa se há fila); nenhum token em URL.» | É a base de F-11/F-12 e da matriz `02 §3`/`§6`. «avisa se há fila» é o que M1 implementa com `perdidos=N` (hoje `on401` limpa sem avisar). `change-password` exige `currentPassword` → `set-password` é rota **nova** condicional (DM-03). |
| `ADR-0011` §Não decidido | «Multi-device/sessões ativas por usuário (não há tela de gerenciar sessões; só revogação no logout/reset).» | Gerenciar sessões fica fora (proposta futura; `01 §7.4`). |
| `ADR-0012-aceite-convite-conta-existente.md` §Decisão 3, 4 | «**UX (sem redesenho):** … O texto «O convite cria uma conta nova nesta mesa» continua correto para o aceite sem sessão …»; «retry de rede nunca duplica membership (PK) e não consome dois convites.» | `POST /api/invites/:token/join` continua como está; `/join` sem sessão → `401` → sessão expirada com `voltar=/convite/<token>` (G1 IV-24; MC-40). |
| `ADR-0012` §Alternativas descartadas | «**Deixar o jogador sair da campanha** (pedido irmão adiado no Gate 0) — continua fora.» | **[emenda M1]** autorizada pelo card do dono: «Sair da campanha» entra (F-10; `DELETE …/memberships/me`). |

## `ux\03`, `ux\08` e `ux\02`

| Fonte | Citação | Efeito em M1 |
|---|---|---|
| `ux\03:357` | «**Papel é da campanha, não da conta (§1.7):** … Em **Membros**, o papel listado é o daquela campanha, não um rótulo da conta — a interface nunca chama a conta de «conta de mestre/jogador» e o `/api/auth/me` não expõe papel global.» | CM-01 nunca rotula a pessoa; `/me` só ganha `hasPassword`/`hasGoogle` (sem `role`); MC-08. |
| `ux\03:360` | «**Membros:** lista `{nome, papel, desde}`; **Remover** (confirmação: «O personagem dele fica na campanha; ele perde o acesso» [V]) … o mestre não vê «Remover» para si [V]. **Vazio** (só você): «Convide seus jogadores pelo e-mail para a mesa.» + **[Ir para Convites]**.» | Mantida a regra e o vazio; confirmação vira **inline** com o texto ampliado (`03 §3`); `Remover` só para jogador; **[emenda M1]** Membros passa a aceitar jogador (CM-04) e ganha transferir/sair. |
| `ux\03:412` | «**? Ajuda** — `/c/:id/ajuda` (todos): **Este dispositivo** … · Glossário de mesa … · **Sua conta** — identidade, **[Sua conta] → `/conta`** (a casa global, fora do shell) e [Trocar senha] · **Licença e créditos** … A Ajuda **não** tem controle de exclusão (E1/ED-01): a exclusão vive em `/conta`.» | Ajuda ganha [Sua conta]; [Trocar senha] corrigido para `/trocar-senha`; [Sair da conta] mantido; sem exclusão. |
| `ux\03:427` | «`/conta` | **Sua conta** (SC-01): identidade (avatar, nome, e-mail), como você entra (senha / Google / ambos), [Trocar senha] (única ação principal), [← Minhas campanhas], e o **bloco final de perigo** [Excluir minha conta] → `/conta/excluir` (último bloco, nunca o 1º foco, nunca primário); rodapé Privacidade · Termos» | CM-01 é esta tela **ampliada**: e-mail em bloco próprio somente leitura, «Senha» separada, «Sair» adicionado antes do perigo; perigo inalterado como último bloco. |
| `ux\03:434` | «**Sair:** único lugar = `/campanhas` (conta). Sair limpa o que está guardado no aparelho e a fila; se há N itens na fila, avisa antes [V 00 §5.8].» | **[emenda M1]** Sair também em `/conta` (DM-05) e (como já no código) na Ajuda; o aviso de fila vale para os três; `03` é emendado pelo card de artefatos. |
| `ux\03:436` | «**Sua conta:** `/conta` é a **casa global** da conta (fora do shell, sem barra de abas) … `/campanhas` → [Sua conta] (antes de [Sair]) ou Ajuda → Sua conta → [Sua conta] → `/conta` → [Excluir minha conta] → `/conta/excluir` … São **2 toques** do hub ao aviso (3 de dentro de uma mesa).» | Idêntico; M1 só amplia o conteúdo de `/conta` e mantém o percurso. |
| `ux\03:450` | «**⚙ Campanha** | Membros · Convites · Ajustes … | **não existe** [para jogador]» | **[emenda M1]** `⚙` visível ao jogador, abrindo só Membros (DM-02); Convites/Ajustes seguem bloqueados. |
| `ux\03:538` | «**Sessão expirada / revogada (4401)** | qualquer tela → `/entrar?motivo=sessao` («Sua sessão expirou. Entre de novo.»); se havia fila, avisa «N itens guardados serão perdidos ao sair» antes de limpar …» | F-11/CM-05: o aviso da fila vira `perdidos=N` na tela de `/entrar` (não dá para perguntar antes de uma sessão já invalidada); texto literal de U1; toast duplicado sai. |
| `ux\03:623-626` | Tabela de estados: Membros («só você: «Convide seus jogadores pelo e-mail para a mesa.» + **Ir para Convites** …»; «Membros guardados no aparelho com selo»); Ajuda («funciona offline»); linhas de sessão expirada | Base da matriz `02 §2`; os estados de Membros são atualizados para as 2 visões. |
| `ux\03:880` | «**Mudanças que só o dono autoriza (exigem servidor):** … **sair da campanha pelo jogador**; reset do GM; …» | **[emenda M1]** o dono autorizou »sair da campanha pelo jogador» e «transferir mestre» (fora da exclusão de conta); o card M1 é a autorização. «reset do GM» continua fora. |
| `ux\08:24` (sumário da numeração) | «… P-65…P-69 são do Auth v2 … AC-107…AC-142; P-70…P-71 … AC-143…AC-178; P-72…P-73 … AC-179…AC-212; P-74…P-75 … AC-213…AC-252.» | MC-01…MC-58 entram como **AC-253…AC-310** no card de artefatos (58 critérios; MC-57/58 do FIX6). |
| `ux\08:259` AC-140 | «**AC-140 — «Trocar senha» mudou de rota e funciona para os 2 tipos de conta.** … Ajuda → Sua conta → [Trocar senha] → conferir `/trocar-senha` … conta só-Google → mensagem «Sua conta entra pelo Google e ainda não tem senha…» + [Ir para Esqueci minha senha] (sem campos)…» | Mantido; M1 só corrige o ponteiro da Ajuda (`Ajuda.jsx:111`) e, se DM-03, acrescenta a linha de CM-02. |
| `ux\08:275` AC-143 | «A exclusão só existe em «Sua conta» e a barra continua com 5 abas … `/conta` tem [Excluir minha conta] apenas como **último bloco**, depois de [Trocar senha] …» | Continua verdadeiro em CM-01 (o perigo é o último bloco, depois de Senha e Sair); MC-03. |
| `ux\08:716` P-70 | Roteiro de exclusão (2 contextos, MED-FOCO, MED-ALVO) | Reusado como referência de método; MC-03/06 citam o mesmo padrão. |
| `ux\02:72-96, 133-177` | J01 (mestre: conta → campanha → convite → ficha) · J02 (jogador: convite → mesa → ficha) | Contexto; M1 acrescenta as jornadas de **sair** e **transferir** sem mudar J01/J02. |

## U1 — Auth v2 (`ux\13-auth-ux`)

| Fonte | Citação | Efeito em M1 |
|---|---|---|
| `13\01:29, 38, 51` | AV-01 `/entrar` (`?motivo=`, `?erro=`, `?voltar=`); AV-10 `/trocar-senha`; «4. Sessão expirada em qualquer tela (401/4401) → `/entrar?motivo=sessao` (já existe [V 03:387]).» | CM-05 é estado de AV-01; AV-10 é o destino de [Trocar senha]; a regra 4 é o ponto de partida de F-11. |
| `13\03 §1` | `motivo=sessao`: «Sua sessão expirou. Entre de novo para continuar.» | Literal mantido em `03 §5` (o card parafraseava «— entre de novo»); MC-54. |
| `13\03 §10` (AV-10) | «Conta só-Google: `h1` **Trocar senha** · «Sua conta entra pelo Google e ainda não tem senha. Para criar uma, use «Esqueci minha senha» — mandamos um link no seu e-mail.» · **[Ir para Esqueci minha senha]**» | Se DM-03 não passar, este estado **fica** como está; se passar, ganha [Definir senha] → `/conta/definir-senha`. |
| `13\04` (AV-10) | Tabela de campos: «Nova senha … `autocomplete=new-password` `minlength="10"` …»; «Senha atual … `current-password`»; «nenhum campo com `autofocus`» | CM-02 segue a mesma tabela (Nova senha). |
| `13\07` AX-01/04/05/07/08/12/25/34/35/36 | «foco no `h1` ao abrir»; «erro de campo inline e erro de ação com saída; nenhum código na tela»; «`429` com `Retry-After` em todas as ações»; **AX-36** «`401` → `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo para continuar.»; `voltar` externo (inclui `//` e `https:`) é descartado; `voltar` interno volta ao destino após login.» | Herdados por MC-04/05/06/39/40/42/54; M1 amplia `voltar` (limite 512, rotas de auth/`/` descartadas) e acrescenta `perdidos`. |
| `13\01:119` | «`me` / `status` … pode ganhar `emailVerified` / `hasPassword` / `googleLinked`» | M1 fixa `hasPassword` + `hasGoogle` no `/me` (um nome só; alinhado a E1). |

## E1 — Exclusão da própria conta (`ux\15-auth-account-delete`)

| Fonte | Citação | Efeito em M1 |
|---|---|---|
| `15\01:40` | SC-01 `/conta` — «Identidade (nome, e-mail), forma de entrar (senha / Google / ambos), [Trocar senha] → `/trocar-senha`, bloco final **Excluir minha conta** → `/conta/excluir` | ← Minhas campanhas · Política de Privacidade · Termos de Serviço» | CM-01 = SC-01 + bloco «Seu e-mail» (somente leitura) + «Sair» + «Senha» (trocar/definir); perigo inalterado. |
| `15\01 §4.2` | Deltas: `/campanhas` cartão da conta → [Sua conta] antes de [Sair]; Ajuda → bloco «Conta» → [Sua conta] (sem excluir); «Ajustes: nenhum delta»; `/entrar`: nenhum delta (aqui M1 adiciona `perdidos` — emenda de M1). | Reusado em `01 §4`; MC-14. |
| `15\01 §6.4` | «**Transferir mestre sem excluir a conta** e **«sair da mesa»** — continuam fora (ADR-0012:37). A transferência só existe **dentro** do fluxo de exclusão e é obrigatória.» | **[emenda M1]** transferir e sair existem em Membros; o fluxo de exclusão continua com `transfers` obrigatório e usa a **mesma regra** (F-05/MC-38). |
| `15\03 §1` | «bloco final (perigo) — `h2` **Excluir minha conta** … «Apaga sua conta, seus personagens e o que você escreveu nas mesas. **Não tem volta.**» … [Excluir minha conta] → `/conta/excluir` (destrutivo, 48, nunca primário; nunca é o primeiro controle da página)» | Literal mantido em CM-01 (`03 §1`); MC-03. |
| `15\07` ED-12/ED-14/ED-26 | «Copy de mesa, sem jargão nem código»; «Nenhum estado é beco»; «sem modal/diálogo» | Reusados em MC-54/55/21/24/32. |
| `15\01 §7` | `GET /api/auth/account/impact` → `{ user: {name, email, hasPassword, hasGoogle}, … }`; `POST /api/auth/account/delete` com `transfers` | M1 usa os mesmos nomes `hasPassword`/`hasGoogle` no `/me`; E1 segue dono do fluxo de exclusão. |
| `15\02:103-104` | «Outro aparelho conectado: … `401` → `/entrar?motivo=sessao` … o WS da mesa fecha **4401** … A tela que estava aberta não diz «conta excluída» — só a sessão expira (proposital…)» | Base de F-11/`02 §6`; MC-43. |

## G1 — Convite por e-mail (`ux\17-invite-email`)

| Fonte | Citação | Efeito em M1 |
|---|---|---|
| `17\02:120` / `17\06` IV-24 | «`401` no `/join` → redireciona a `/entrar?motivo=sessao&voltar=/convite/<token>`; login → volta a IV-05(a)» | MC-40 cita o caso de `/convite/<token>` com sessão; `/join` **não** usa `noAuthRedirect`. |
| `17\03 §3` / `ux\03:360` | Confirmação **inline** para «Revogar» (`role=group`, foco em [Cancelar], `Esc`, sem modal) | Padrão herdado por remover/transferir/sair (M1). |

## H1 — Landing e papéis (`ux\19-landing`)

| Fonte | Citação | Efeito em M1 |
|---|---|---|
| `19\03 §1.1` | `title` «Mestral RPG — sua mesa de D&D 5e 2024 ao vivo»; `description` «Chat e rolagem em tempo real, fichas de D&D 5e 2024 com derivados, catálogo SRD e NPCs. No celular e sem sinal.»; «`og:image` **só** se existir captura real da Mesa (1200×630, caminho próprio; nunca imagem ilustrativa)»; `twitter:card=summary` (só se houver `og:image`) | `03 §8` usa os mesmos literais de `title`/`description`; **[emenda M1/DM-04]** `og:image` passa a ser o cartão de marca 1200×630 (símbolo + «Mestral RPG»), `twitter:card=summary_large_image`. |
| `19\06` LA-08 | «… `og:image` só existe se for captura real (nenhum placeholder/arte); zero ocorrência do alias técnico do Fly em qualquer tag/URL; Network: 100% das requisições para a própria origem …» | **[emenda M1]** a cláusula de `og:image` é substituída pelo cartão de marca (MC-50/51/53); o resto de LA-08 continua (canonical, literais, zero terceiro, zero `.fly.dev`). |
| `ux\19-landing\02-analysis\06-criterios-aceite-la.md:26` (LA-10) | «**LA-10 — Prova visual é real; sem captura, a seção não existe.** … **se não houver** — zero `<figure>`/`<img>` e nenhum placeholder/«em breve»; `h2` «A mesa por dentro» só existe com as imagens; zero imagem de banco/ilustração/mockup.» | **[não muda]** a landing continua sem `<img>`/`<figure>`: o cartão OG vive no `<head>`/asset, não no corpo (MC-53). |
| `19\06` LA-26 | «o papel é do cartão/campanha; a conta nunca é rotulada globalmente … `/api/auth/me` não expõe papel global» | Mantido: `/me` ganha só `hasPassword`/`hasGoogle`; `/conta` não rotula; MC-08. |
| `19\02:40` | «`/` … deslogado (0 contas ou não) → **L-01 landing** …» | O `<head>` estático agora é o da landing; o crawler que não executa JS lê esses literais (CM-OG). |
| `19\08:50` | «**Meta/SEO:** `index.html` estático pode manter o título/descrição atuais (a landing define `document.title` e o `meta description`/`canonical` dinamicamente ou no HTML); se houver prerender/estático, usar os literais de `03 §1.1`. **Sem** `og:image` sem captura real; **sem** o alias técnico do Fly.» | M1 escolhe **estático** (crawlers sociais não executam JS) — emenda a opção «dinamicamente»; o resto do handoff de H1 segue. |

## Resumo das emendas que o card de artefatos/`ux\08` precisa registrar

1. `ADR-0001` item 3 e `ux\03:450`: `⚙ Campanha` passa a existir para o jogador (só **Membros**) — DM-02.
2. `ADR-0012` item «Deixar o jogador sair … continua fora», `ux\03:880`, `ux\15 §6.4`: **sair da campanha** e **transferir mestre** entram (autorizado pelo card).
3. `ux\03:434`: [Sair] também em `/conta` — DM-05.
4. `ux\19` LA-08 / `19\08:50`: `og:image` = cartão de marca 1200×630 + `twitter:card=summary_large_image`; LA-10 intacto — DM-04.
5. `ux\13` §2.3 regra 4 / AX-36: 401 → `motivo=sessao` + `voltar` sanitizado + `perdidos`; sem toast duplicado; `motivo` sai da URL.
6. `ux\03` §3.6 (Membros), §3.7/§10.1 (rotas `/conta`, `/conta/definir-senha`, `⚙` do jogador, Ajuda com [Sua conta] e ponteiro `/trocar-senha`), §8.1/§8.7 (estados novos).
7. `ux\08`: AC-253…AC-310 (MC-01…MC-58) + emenda do AC de LA-08 + nota em AC-140 (linha de CM-02 se DM-03).

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\07-decisoes-abertas.md
 -> DM-01…DM-07 que correspondem às emendas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\08-handoff-ui-u5-u6.md
 -> §2 lista as emendas que o card de artefatos/ux\08 deve registrar
