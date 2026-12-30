# Dossier · Decisões e critérios vigentes que restringem o desenho

- **Card:** E1 · **Data:** 2026-12-30
- **Uso:** citações literais (com linha) que qualquer alternativa desta UX teve de respeitar. Leitura obrigatória para quem for contestar uma decisão (ex.: «por que não 6ª aba?», «por que a sessão cai em `/entrar`?», «por que o jogador não sai da mesa?»).

## 1 · ADRs

### ADR-0001 — 5 abas e segundo nível (`decisoes\ADR-0001-abas.md`)
> «a direção «abas […]» foi **adotada**; a forma foi adaptada para **5 abas** iguais para os dois papéis, barra inferior no celular, abas no topo no desktop, e **segundo nível (Campanha, Ajuda) fora da barra**.» (`:3`)
>
> «O celular **360×800** é cidadão de primeira classe; alvos ≥ 44 px; nada depende de hover; acessibilidade desde o wireframe.» (`:8`)
>
> «o papel muda **ações**, não a geografia»; `requireGm` bloqueia mutações no servidor e «a UI não deve oferecer botão que o servidor recusaria». (`:11`)

**Consequência para E1:** não se abre 6ª aba; a exclusão **não** pode ficar num lugar que o jogador não vê (Ajustes é só mestre); a UI não mostra controle que o servidor negaria.

### ADR-0002 — Ajuda no primeiro uso (`decisoes\ADR-0002-ajuda-primeiro-uso.md`)
> «**Três camadas, todas no lugar do conteúdo, nenhuma em modal**» (`:22`)
>
> «**Nunca modal, nunca overlay, nunca rouba foco**» (`:35`)
>
> «**Persistência local:** chave `mestral.ajuda.v1.<userId>` […] Não vai para o servidor» (`:38`)

**Consequência para E1:** nada de diálogo/modal; o aviso de exclusão é página (e não modal); a Ajuda não é dona de dados da conta (só leva a `/conta`).

### ADR-0009 — Tema claro (`decisoes\ADR-0009-tema-claro.md`)
> «o claro é opcional e do dispositivo. […] `localStorage`, chave `mestral.tema` […] e **não** é dado de campanha nem vai para o servidor.» (`:19`)
>
> «**Onde o controle vive: Ajuda → «Este dispositivo» → Aparência**, como **primeiro bloco** da tela Ajuda (rota `/c/:id/ajuda` […]), todos os papéis.» (`:29`)

**Consequência para E1:** o bloco «Excluir minha conta» precisa ser legível nos **dois temas**; `/conta` e `/conta/excluir` herdam o `PublicShell` (que já traz o BotaoTema) e não ganham um controle de tema próprio; o tema não é apagado pela exclusão (é do aparelho, não da conta).

### ADR-0011 — Sessão e autenticação (`decisoes\ADR-0011-sessao-auth.md`)
> «cookie `mestral_sid` opaco […] **HttpOnly**, **SameSite=Lax**, **Secure** […], `Max-Age = SESSION_TTL_DAYS × 86400` (**30 dias**), expiração fixa por `expires_at`, revogação por `revoked_at`» (`:19`)
>
> «Troca de senha é `POST /api/auth/change-password` autenticado […] sucesso **revoga TODAS as sessões** do usuário e abre nova» (`:21`)
>
> «o hook global `onRequest` […] para todo `POST|PUT|PATCH|DELETE` em `/api/*`: se `Origin` presente e diferente de `Host` → `403 forbidden`; em `NODE_ENV=production`, **`Origin` ausente → `403 forbidden`**» (`:24`)
>
> «toda requisição revalida a sessão no banco (`getSessionUser`); WS faz sweep de sessão/membership a cada `publish` (**sessão revogada → fecha 4401**; perdeu papel → corta entrega). Sem cache de autorização entre eventos.» (`:29`)
>
> «sessão expirada/revogada → `/entrar?motivo=sessao` com «Sua sessão expirou. Entre de novo.»» (`:14`)

**Consequência para E1:** a exclusão usa `POST` (não `DELETE` com corpo), com `Origin` obrigatório e rate limit; apagar as sessões faz o outro aparelho cair em `/entrar?motivo=sessao` e o WS fechar 4401 — a UX **não** inventa um «aviso de conta excluída para o outro aparelho» (não vaza).

### ADR-0012 — Aceite de convite / escopo (`decisoes\ADR-0012-aceite-convite-conta-existente.md`)
> «**Deixar o jogador sair da campanha** (pedido irmão adiado no Gate 0) — **continua fora**.» (`:37`)
>
> «o vínculo a uma mesa é a linha em `memberships` (PK `campaign_id,user_id`, `role`)»; «o convite continua sendo **sempre `player`**» (`:10`)

**Consequência para E1:** o fluxo de exclusão **não** cria um «sair da mesa» avulso; a saída do jogador só acontece como consequência de apagar a conta.

## 2 · Arquitetura de informação (`ux\03-arquitetura-informacao.md`)

> «**Segundo nível** (não são abas; entram pelo cabeçalho): **Campanha** (⚙, só mestre: Membros · Convites · Ajustes) e **Ajuda** (?).» (`:24`)
>
> «Se o uso é […] **uma vez na vida da campanha** (configurar, arquivar, excluir) → segundo nível dentro de Campanha.» (`:85`)
>
> «**Tema não vira nível nem aba:** […] mora dentro de **Ajuda → Este dispositivo → Aparência** […] não vai para **Campanha → Ajustes** (não é dado da campanha).» (`:87`)
>
> «? Ajuda — `/c/:id/ajuda` (todos): **Este dispositivo** […] · Como usar · **Rever apontamentos** […] · Glossário de mesa […] · **Licença e créditos** → `/licenca`.» (`:315`)
>
> «**Ajustes:** […] **Exportar dados (JSON)** com o aviso do que vai e do que não vai («Não vai: sussurros»; «contém notas privadas» [V 00 §5.7]); **Excluir campanha** (confirmação forte com o nome: «apaga a campanha inteira… Não tem volta» [V]).» (`:313`)
>
> «`/campanhas` | Minhas campanhas: cartões […] conta («Léo · e-mail · **Sair**»), link Licença | autenticado» (`:330`)
>
> «`/trocar-senha` | […] em Ajuda → Sua conta | autenticado» (`:328`)
>
> «**Sair:** único lugar = `/campanhas` (conta). Sair limpa o que está guardado no aparelho e a fila» (`:333`)
>
> «Nova versão […]» etc. (contexto); «alvos ≥ 44×44» (`:611`); «~5 s: título/estado/ação; nenhuma tela com duas ações primárias lado a lado» (`:642-652`); acessibilidade (`:654-665`)

**Consequência para E1:** `Campanha` e `Ajuda` são **por campanha**; a conta é global → precisa de casa própria fora do shell (`/conta`), como `/trocar-senha` já é. O botão da Ajuda leva a `/conta`, não apaga.

## 3 · Critérios de aceite vigentes que a exclusão precisa respeitar (`ux\08-criterios-aceite.md`)

| Critério | Texto (trecho) | Linha | Ligação com E1 |
|---|---|---|---|
| **AC-058** | «Minhas campanhas […] conta («Léo · e-mail · Sair») […]» | `267` | o delta [Sua conta] entra nesse cartão; o resto do AC segue |
| **AC-100** | «Ajustes: renomear, arquivar, excluir, exportar» — inclui baixar o `.json` com «sussurros fora» | `328`; roteiro P-49 (`443`) | o export existente é reusado na alternativa (ED-22) |
| **AC-140** | «Trocar senha» mudou de rota e funciona para os 2 tipos de conta […] `/trocar-senha`; conta só-Google sem campos […]» | `259` | `/conta` linka para `/trocar-senha`; a conta só-Google é tratada na exclusão sem campo de senha (ED-24) |
| **AC-107…AC-142** | bloco Auth v2 (AV-01…AV-10, 36 critérios) | `197-262` | os 36 `ED` entram **depois** como AC-143…AC-178; nenhum AC existente muda |
| **AC-023** | «Sem recurso externo (roda offline)» | `137` | `/conta*` não carrega terceiros; o botão [Mostrar] e o resto são do próprio app |
| **AC-043** | «Nenhum controle do mestre visível (ou renderizado) ao jogador» | `166` | `/conta` e a exclusão valem para os dois papéis — a exclusão não renderiza controle de mestre (o select só aparece para quem é mestre de fato) |
| **MED-*** | MED-360, MED-ALVO, MED-FOCO, MED-CONTRASTE, MED-TEMA | `40-48` | herdados inteiros; ver `07` §Métodos |

## 4 · Teses do U1 que a E1 reusa (e não reabre)

- Tom e vocabulário: «Entrar, Sair, Sua conta, Criar conta»; proibição de `login/logout/token/API/401…` (`13-auth-ux\03-copy-pt-br.md` §0).
- Padrão de tela autenticada fora do shell: `/trocar-senha` (kicker «Sua conta · {nome}», `h1` com `tabIndex=-1`, `PublicShell`) — `Publicas.jsx:188-213`; `13-auth-ux\02-analysis\04…` AV-10.
- Foco no `h1` ao abrir a rota, nunca `autofocus` em campo; erro inline no campo, erro de ação em `role=alert`; `429` com `Retry-After` e botão desabilitado até zerar; offline diz «precisa de conexão» e não enfileira (`AX-07, AX-08, AX-09, AX-14, AX-25`, `07-criterios-aceite-ax.md`).
- `voltar` só aceita caminho interno (`AX-20`), `401` → `/entrar?motivo=sessao` (`AX-36`).
- Não revelar existência de conta: cadastro e recuperação com resposta uniforme (`AX-23, AX-28`). **A E1 estende isso ao login de uma conta excluída** (ED-33).
- Sem modal, sem tooltip, sem tour (`AX-13` → AC-119). **A E1 respeita em SC-01/02/03.**

## 5 · O que o dono pediu (requisito de origem, este card)

> «além de cadastrar por e-mail+senha e entrar com Google, o usuário precisa poder **excluir a própria conta**» (corpo do card E1).
>
> Itens exigidos: onde vive (sem 6ª aba) · fluxo com aviso do que é apagado e das consequências por papel · confirmação forte (senha atual / Google) · efeito e pós-exclusão (prazo, sessões, e-mail via Resend, tela final, segunda chance) · estados e critérios `ED-01…` · perguntas ao dono · commit local.

**Conferência de cobertura:** `01` (lugar) · `02` (fluxos, consequências, estados, e-mail) · `03` (copy) · `04` (confirmação/efeitos/pós) · `05` (360/teclado/aria/2 temas) · `07` (ED-01…ED-36) · `08` (DE-01…DE-06) · `09` (handoff).

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md
 -> Todas as linhas citadas, por arquivo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> Rotas, esquema, retenção, textos legais
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\07-criterios-aceite-ax.md
 -> AX-01…AX-36 citados (§4)
