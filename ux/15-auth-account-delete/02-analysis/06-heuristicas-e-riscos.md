# 06 · Heurísticas, comparação com o hoje e riscos — Excluir a própria conta

- **Card:** E1 · **Data:** 2026-12-30
- **Base:** 10 heurísticas de Nielsen (`ux-methodology\references\usability-heuristics.md`), os princípios do `01-pesquisa.md` (linguagem de mesa, «menos é mais», nada de modal, celular primeiro) e a evidência dos dossiers.

## 0 · O hoje (ponto de partida) `[V]`

| Onde | O que existe hoje | Problema |
|---|---|---|
| Rotas de auth | `status`, `setup`, `login`, `logout`, `me`, `change-password` — **6** (`referencia.md:24-35`) | **Não existe rota para excluir a conta.** O usuário não tem como exercer o direito de eliminação pelo app. |
| Política de Privacidade | «Para encerrar a conta e pedir a exclusão dos seus dados, use o canal de contato abaixo.» (`Legais.jsx:112`) + «Contato do responsável: pendente de definição» (`Legais.jsx:16,118`) | Manda para um canal que **não existe** — beco. |
| Ajuda → bloco «Conta» | nome · e-mail · [Trocar senha] · [Sair da conta] (`Ajuda.jsx:107-115`) | Nada sobre excluir; e a rota da Ajuda é por campanha (`/c/:id/ajuda`). |
| `/campanhas` — cartão da conta | avatar · nome · e-mail · [Sair] (`Publicas.jsx:583-592`) | Só sair; nenhuma porta para «sua conta». |
| Campanha → Ajustes | [Excluir campanha] com confirmação por nome (`Campanha.jsx:329-346`) | É da **mesa**, não da conta; só o mestre vê. |
| Páginas legais | Privacidade/Termos/Licença são públicas (`router.js:6`) | §6/§7 precisarão citar o autoatendimento. |

**Conclusão do hoje:** o requisito do dono (poder apagar a própria conta) não tem **nenhum** caminho — nem manual completo (o canal está pendente). A UX fecha com 3 telas, 2 deltas e 2 rotas de API.

## 1 · As 10 heurísticas aplicadas

| # | Heurística | Como o desenho cumpre | Onde |
|---|---|---|---|
| 1 | **Visibilidade do estado** | SC-02 carrega («Conferindo o que será apagado…»), envia («Excluindo…» com `aria-busy`), termina em tela própria («Sua conta foi excluída»); a linha «Falta: …» diz em texto o que ainda impede o botão; o impacto é lido do servidor, nunca estimado no cliente; erro de rede diz «Nada foi apagado». | `02` §2, §3; `03` §2.5 |
| 2 | **Mundo real** | «mesa», «mestre», «jogador», «personagem», «ficha», «mensagens e rolagens», «notas, sessões e handouts», «sussurro»; nada de «deletar usuário/registro», «payload», «banco». | `03` §0, §6 |
| 3 | **Controle e liberdade** | [Cancelar] ao lado do destrutivo; [← Sua conta] no topo; página (não modal) → o «Voltar» do navegador funciona; a exclusão não acontece até o `200`; o usuário escolhe **quem** herda cada mesa; o usuário pode exportar antes. | `01` §4; `02` F-01/F-03 |
| 4 | **Consistência** | Mesmo padrão de «Excluir campanha»: digitar exatamente o nome — aqui a palavra **EXCLUIR** (+ e-mail na conta só-Google); mesmo botão `.ms-btn--destrutivo` de 48; mesma exibição de erro inline (AV-10) e `role=alert`; mesma tela autenticada fora do shell (`/trocar-senha`); mesmos textos de `401/429`/offline do U1. | `04` §2; `05` §5 |
| 5 | **Prevenção de erro** | Destrutivo **não** está no cartão, no cabeçalho, na Ajuda nem em Ajustes; o botão nasce desabilitado e só libera com as travas; mesa com outros membros exige escolha de novo mestre; `409` reabre o impacto em vez de apagar com dados velhos; nada de `autofocus` (o teclado não cobre o aviso). | `01` §2–3; `04` §1 |
| 6 | **Reconhecer em vez de lembrar** | O e-mail a digitar está ecoado na ajuda do campo; os nomes das mesas, papéis e personagens vêm do impacto (não de memória); o que acontece em cada mesa está escrito ali, não atrás de um link para a política; os membros que podem herdar a mesa aparecem por nome. | `03` §2.2, §2.5 |
| 7 | **Flexibilidade e eficiência** | Um só lugar resolve várias mesas (um select por mesa de mestre, na mesma página); o export é por mesa, com 1 toque; quem não tem mesa vai direto ao essencial; a tecla Enter não dispara nada por engano. | `02` F-03; `03` §2.4 |
| 8 | **Estético e minimalista** | Uma página = um propósito; a tela não tem nada além de consequências, cópia e confirmação; sem banners, sem tour, sem «próximo passo», sem venda; SC-03 tem só o fecho e 2 saídas. | `05` §2 |
| 9 | **Reconhecer e recuperar de erros** | Inline no campo (senha/e-mail); alerta com saída (`[Conferir de novo]`, `[Tentar de novo]`); 429 com espera; «Nada foi apagado» em todo erro; cada estado tem ≥ 1 saída nomeada. | `02` §3; `05` §5 |
| 10 | **Ajuda e documentação** | O próprio fluxo explica (sem abrir Ajuda); o link `[Política de Privacidade]` está onde a pessoa se pergunta «e os backups?»; a Ajuda (o `?` da mesa) ganha [Sua conta]; a Ajuda nunca vive dentro do fluxo. | `03` §2.3; `01` §4.2 |

## 2 · Decisões de design que as heurísticas forçaram

| Situação | Tentação | Decisão |
|---|---|---|
| Escrever «Excluir conta» no cartão de `/campanhas` | 1 toque | **2 toques** até o aviso (hub → `/conta` → `/conta/excluir`); o cartão ganha só [Sua conta] (h.#5, #3). |
| `confirm()` / diálogo | rápido | **Página**; conteúdo longo e por mesa; «Voltar» funciona (h.#3, #8). |
| Perguntar «tem certeza?» depois do botão | parece seguro | não: o botão já é a 2ª trava; o `EXCLUIR` é a 1ª (h.#4, #5). |
| Mostrar contagem de itens («3 mensagens, 42 rolagens…») | «parece preciso» | **não**; contagens envelhecem entre a carga e o envio e viram promessa quebrada; nomeia-se o **tipo** e as **mesas** (h.#1, #4). |
| Um botão [Excluir] num diálogo dentro da própria mesa (Ajuda) | perto | não: escopo errado e some sem mesa; a Ajuda só leva à `Sua conta` (h.#2, #5). |
| Deixar o mestre apagar a mesa ao sair | simples | não: com outros membros é transferência obrigatória; só apaga a mesa se for o único (h.#5; R4/R5). |
| Dizer «conta excluída. Entre de novo» na tela de login | parece simpático | não: login de e-mail que não existe devolve o mesmo erro genérico (não revela existência — U1 AX-23; h.#1). |
| Carência de 30 dias com «cancelar» | marketing | não: LGPD, e-mail preso, mais estados (DE-01; `04` §3). |

## 3 · Riscos (produto, dados, segurança, acessibilidade)

| Risco | Prob. | Impacto | Mitigação no desenho | Dono |
|---|---|---|---|---|
| Excluir a conta por engano (toque) | baixa | alto (irreversível) | 2 toques + página + 2 travas + botão nunca habilitado à toa + «Não tem volta» em texto + export antes | E1/E2; DE-01 |
| Mestre sai e a mesa fica sem mestre | média | alto p/ terceiros | escolha obrigatória de novo mestre; sem select o botão não libera; `409` protege contra mudança entre carga e envio | `02` F-03 |
| Mestre sai e leva/apaga notas e handouts | média | alto p/ terceiros | decisão R5: mesa fica como está, autoria vira «Conta excluída» (não se apaga dado de terceiro) | **DE-02** |
| Jogador sai e o feed perde falas que o grupo citava | média | baixo | as mensagens/rolagens dele são dele (pedido do dono); a tela avisa antes | R3; DE-02 |
| Dados em cópia de segurança (até 90 dias) | certa | baixo | aviso explícito; cópia expira; não restaura conta | `Legais.jsx:102`; §0 R7 |
| Sessão roubada em conta só-Google | baixa | alto | e-mail+EXCLUIR (fricção) — não é prova; **DE-03** (re-auth Google) manda no dono; ver `04` §7 | DE-03 |
| E-mail de confirmação não sai (sem provedor/DNS) | média | baixo | exclusão não depende dele; tela confirma na hora; `emailSent=false` é silencioso | U1 D-02; U4 |
| E-mail é re-registrado e herda algo | improvável | crítico | nada é herdado: conta nova nasce vazia (R1); nenhum `user_id` antigo é reutilizado | U4 (teste) |
| `DELETE` em `users` falha por FK (eventos/convites/rolls) | **alta se ignorado** | médio | migração/rotina do U4: anular `events.actor_user_id`, `invites.used_by`; apagar/anonimizar `rolls` e mensagens conforme R3/R5 | U4; `03-dossiers\02…` §3 |
| Erro no meio deixa estado parcial | média | crítico | transação única; `200` só depois do commit; nada é apagado em erro | U4 |
| Texto legal desatualizado (manda ao canal inexistente) | certa hoje | médio (confiança) | requisito do U4 de revisar `Legais.jsx:112,117,118`; DE-05 (canal oficial) | U4/DE-05 |
| Leitor de tela não entende o botão `disabled` | baixa | médio | `disabled` + linha «Falta: …» em `role=status` (texto, não só atributo) | ED-11/ED-25 |
| Alvo < 44 em link de saída/「←» | média se esquecido | médio | contrato de alvos em `05` §4 + ED-05 | E2/U6 |
| `409` apaga o que a pessoa digitou | baixa | baixo | senha limpa; EXCLUIR e escolhas válidas ficam | `05` §5 |
| Usuário quer só «sair da mesa» e cai na exclusão | baixa | alto | o aviso lista as mesas e o que acontece em cada uma; a ação se chama «Excluir minha conta»; «sair da mesa» segue corte (ADR-0012:37) | E1/E2 |

## 4 · O que se evita (anti-padrões vetados)

- **Modal de confirmação com «Sim/Não»** ou `window.confirm`.
- **Checkbox «Estou ciente de que não tem volta»** como única trava (toque acidental; o `EXCLUIR` é texto).
- **Botão de excluir estilizado como ação primária** ou em primeiro lugar.
- **Contagem regressiva / «última chance» / urgência** — não há promoção, não há pressa.
- **Culpa ou ameaça** («você perderá TUDO e NUNCA mais poderá voltar!»): escreve-se o que acontece, em tom de mesa.
- **Contagens prometidas** («42 mensagens»).
- **Confirmar exclusão por e-mail antes** (muda o modelo de «imediato»; cria estado pendente).
- **Esconder o que é apagado atrás de um link** («veja a política»).
- **Tela final com dados do usuário** além do e-mail ecoado; **botão que pareça desfazer**.
- **«Conta excluída» no erro de login** (revela existência de conta).
- **Reaproveitar o diálogo de «Excluir campanha»** para a conta (objetos diferentes, consequência diferente).
- **Trocar o tema para «claro» ao mostrar algo destrutivo** ou usar vermelho como único sinal de perigo.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Onde vive e o porquê das alternativas descartadas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md
 -> Riscos residuais e decisões de confirmação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md
 -> Como cada mitigação vira critério testável
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> Rotas, esquema, FKs e páginas legais que sustentam §0 e §3
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\06-heuristicas-e-riscos.md
 -> Mesmo método de heurísticas do U1
