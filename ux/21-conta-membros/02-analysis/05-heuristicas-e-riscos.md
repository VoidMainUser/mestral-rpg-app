# 05 · Heurísticas de Nielsen, riscos e o que se evita — M1

- **Card:** M1 · **Data:** 2026-12-30 · **Avaliação:** desenho proposto (CM-01…CM-05, CM-OG) contra as 10 heurísticas, com o que já existe no app.

| # | Heurística | Como o desenho atende | Onde prova |
|---|---|---|---|
| 1 | **Visibilidade do estado do sistema** | Botões de escrita mudam para «Removendo…»/«Transferindo…»/«Saindo…»/«Salvando…» com `aria-busy`; «(você)» e «Mestre»/«Jogador» em palavra; aviso `role=status` de sucesso; aviso de sessão expirada logo abaixo do `h1`; `perdidos=N` informa o que se perdeu; o estado de perigo de `/conta` é o último bloco (não some nem aparece «do nada»). | `02 §1–2`; `04 §3` |
| 2 | **Correspondência com o mundo real** | Vocabulário de mesa: «Sua conta», «Membros», «Sair da campanha», «Transferir mestre», «Remover da mesa», «Seus personagens e mensagens ficam». Nada de «usuário», «deletar», «banir», «logout», `token`. | `03 §0, §6` |
| 3 | **Controle e liberdade do usuário** | Toda confirmação tem **[Cancelar]** como foco inicial; `Esc` cancela e devolve o foco; sair só confirma quando há fila; nada de modal que prenda; o bloco de remoção/transferência fecha sem efeito; o botão [Remover] não é acionado antes dos dois toques; «← Minhas campanhas»/«← Sua conta»/`←` do shell em todas as telas. | `02 §1 F-04/F-06/F-07/F-10`; `04 §3.1` |
| 4 | **Consistência e padrões** | Reusa E1 (`/conta`, bloco de perigo, textos), G1/G2 (confirmação inline `role=group` com [Cancelar] à frente, destrutivo 48, «cooldown/`429` sem piscar»), U1 (AV-01/AV-10, `motivo=sessao`, `voltar` interno), `PublicShell`/`CampaignShell`. Mesmo padrão de «Remover/Transferir/Sair» = inline, na própria linha/bloco. O `⚙` é o mesmo «Campanha» de `ADR-0001`. | `01 §4`; `02 §0.4` |
| 5 | **Prevenir erro** | Nenhum controle perigoso na 1ª dobra nem como primário; [Remover]/[Transferir]/[Sair] só nas linhas/de blocos certos; mestre não vê [Remover] para si nem [Sair]; o servidor também recusa (`400`/`409`); o servidor valida alvo e papel na transação; o `voltar` é sanitizado; `Perdidos` avisa antes de sair com fila; `hasPassword` só vem do servidor (não chuta o tipo de conta); a transferência diz **o que muda** antes de confirmar. | `02 §1`; `01 §6` |
| 6 | **Reconhecer em vez de lembrar** | O texto da confirmação **repete as consequências** («o personagem fica», «mensagens ficam», «para voltar, só com convite novo»); [Sair da campanha] e [Sair] dizem a diferença nas próprias telas; `/conta` mostra e-mail e forma de entrar lado a lado; `voltar` é transparente («Depois de entrar, você volta para onde estava»). | `03 §1, §3–5` |
| 7 | **Eficiência de uso** | 2 toques do hub ao aviso de exclusão (E1) e 3 de dentro de uma mesa; 1 toque do `?` → Sua conta; sair da campanha em 1 toque (jogador) + confirmação; transferir em 1 toque + 1 confirmação; `⚙` para o jogador abre direto Membros (sem sub-abas). | `01 §1`; `04 §1` |
| 8 | **Estética e minimalismo** | Sem 6ª aba; `/conta` em 5 blocos curtos + perigo; «Membros» sem parágrafos de desenvolvimento; o cartão OG só com símbolo + nome; o vazio de Membros tem 1 frase + 1 botão. Nada de anúncio/tour; o que é raro (transferir) mora na linha, não no topo. | `01 §2`; `04 §2` |
| 9 | **Ajudar a reconhecer e recuperar de erros** | Mensagem literal em português de mesa, com **o que fazer** e **saída**: `429` diz esperar N s; offline diz «precisa de conexão. Nada mudou.»; `404` em remover/transferir diz que a lista foi atualizada e relê; `409 gm_must_transfer` explica «Agora você é o mestre…»; a sessão expirada devolve à rota exata; `401 invalid_credentials` é erro de campo (não desloga); erro nunca apaga a linha (botão reabilita); nenhum código na tela. | `02 §1 F-06, F-07, F-10, F-11–12`; `03` |
| 10 | **Ajuda e documentação** | «Ajuda → Conta» aponta para a casa (`/conta`) e mantém [Trocar senha]/[Sair da conta]; o texto de ajuda de cada bloco é de **operação**, não tour (`13\05 §2`): «Ainda não dá para trocar o e-mail aqui», «Você sai neste aparelho…», «Você continua com a sua conta — isto só sai desta mesa», «O convite chega por e-mail e vale 7 dias». O cartão OG não precisa de ajuda. | `03 §0–4`; `01 §4` |

## O que se evita (anti-padrões recusados deliberadamente)

| Anti-padrão | Por que não | Alternativa adotada |
|---|---|---|
| Modal de confirmação para remover/transferir/sair | E1/ED-26 e G1/G2 já tiraram o modal; em 360 o modal cobre o contexto («quem é Marina?») e prende o foco | confirmação **inline** na linha/bloco, com o nome e a consequência no lugar |
| 6ª aba ou ⚙ de conta no cabeçalho | «menos é mais» (`09:15-30`); cabeçalho já tem 4 elementos em 360 | Ajuda → Conta e cartão de `/campanhas` |
| [Sair] direto para o GM ou [Sair] sem aviso da fila | sair sendo único deixaria mesa sem mestre (órfã); fila perdida sem aviso é perda silenciosa | mensagem clara + [Abrir Ajustes]/«transfira»; confirmação inline com N |
| Botão «Remover» só com o nome «Remover» (repetido 5×) | leitor de tela não sabe de quem | nome acessível «Remover {nome} da mesa» (label-in-name) |
| `confirm()`/`alert()` nativos, `Dialogo` em Membros | inconsistentes com o DS; foco e ESC fora de controle | grupo inline com foco em [Cancelar] |
| E-mail como `<input readonly>` | sugere que dá para editar | texto + nota «Ainda não dá para trocar o e-mail aqui.» |
| Botão [Definir senha] apontando para rota inexistente / prometida no copy | link quebrado / promessa | condicional a DM-03: sem a rota, o botão **não existe** e o texto só informa |
| [Excluir campanha] dentro de Membros | duplica a ação destrutiva (Ajustes já tem a confirmação forte); no lugar errado (Membros é gente) | só **[Abrir Ajustes]** no bloco do mestre único |
| Toast «Sua sessão expirou» + aviso na tela | mesmo evento anunciado 2×; o toast pode engolir o foco | só o aviso `role=status` em `/entrar` |
| Tratar rede/5xx/403/429 como sessão expirada | desloga sem motivo, apaga cache/fila do usuário à toa | matriz `F-12`: só `401 unauthorized`/`4401` disparam |
| `voltar` como URL livre | open redirect | só caminho interno, descartando esquema/`//`, rotas de auth e `/` |
| Imagem OG ilustrativa / captura de tela | LA-10 (a landing não finge prova); o card pede marca | cartão símbolo + «Mestral RPG» em 1200×630, fora do corpo da landing |
| OG lido por JS em runtime | WhatsApp/Facebook/Discord não executam JS | tags no `<head>` **estático** de `index.html` |
| Guardar `motivo`/`perdidos` na URL indefinidamente | F5 repete o aviso; histórico sujo | `replaceState` após anunciar; só `voltar` fica até o login |
| «Sair» local mesmo com o POST falho (achatando que o cookie expira sozinho) | o cookie `mestral_sid` é opaco e dura 30 dias (`ADR-0011:11,19`): sem o POST entregue, a sessão segue válida no servidor e «ressuscita» no próximo boot com rede (`/auth/me` 200) | bloquear com «Não foi possível sair agora. Nada mudou.» + [Tentar de novo] e não limpar nada (F-04; MC-10) |
| Mostrar «O personagem dele fica na campanha; ele perde o acesso» como nota de dev | texto de dev no rodapé, hoje em `Campanha.jsx:101-103` | consequência **dentro** da confirmação; nota de dev sai |

## Riscos e mitigação

| Risco | Prob. | Impacto | Mitigação |
|---|---|---|---|
| **Jogador descobre que não tem `Sair`** porque `⚙` continua «só mestre» no código (delta não aplicado em U5) | média | alto (feature morta) | delta explícito em `08-handoff… §5` (`router.js`: `rotaGm` sem `campanha`; `Shells.jsx`: `⚙` para todos); critérios MC-29/32 |
| **Servidor não tem `transfer-gm`/`memberships/me`** e as telas ficam com botão morto | média | alto | telas só entregues junto com as rotas (U4/U5); sem rota, o bloco não aparece? **Não**: o card aprovou a feature; o gate é do U4/U5, não da UI. Critérios MC-24–27, MC-32–34 |
| **GM transfere e a aba velha continua mostrando ações de mestre** | média | alto (erro 403 confuso) | após sucesso, reler campanha; em `403`/`404`, reler e re-renderizar; servidor valida na transação; critério MC-27 |
| **Duas abas: uma remove, a outra tenta remover/sair** | baixa | médio | `404` com «a lista foi atualizada» + releitura; critério MC-23/34 |
| **Personagem fica sem dono e o jogador que voltou não o recupera** (outra conta, outro e-mail) | baixa | médio | texto diz «usando a mesma conta»; o mestre pode apagar; reatribuir é proposta (corte 6) |
| **Perda de mensagens/rolagens na fila ao expirar a sessão** | média | médio | `perdidos=N` no aviso; `contarFila` antes de `limparLocal`; critério MC-45 |
| **Fila contada depois de limpar → N errado** | baixa | baixo | contar antes de `limparLocal` (ordem no fluxo F-11) |
| **`og:image` publicado depois das tags (404 temporário)** | média | médio | deploy junto; critério MC-51/52; fallback texto |
| **Cartão OG ilegível no WhatsApp (300×157)** | média | médio | wordmark ≥ 60 px de caixa; validação em prévia 300×157 e 1:1; critério MC-51 |
| **Head estático sobrescrito por SPA/route-guard** | baixa | baixo | OG não muda em runtime; `curl` sem UA em `/`; critério MC-52 |
| **«Sua conta» divergente de E1/E2 (que já desenharam SC-01) — retrabalho de UI** | alta | baixo | CM-01 é SC-01 + 4 blocos (e-mail, método, senha, sair); a UI de E2 reusa o mesmo padrão de cartão; lista de deltas em `01 §4` |
| **Leitor de tela anuncia `role=status` antes do usuário chegar** (montagem) | baixa | baixo | texto no DOM, `h1` focado antes; teste real `[NV]`; critério MC-39 |
| **Conta só-Google pede `Esqueci minha senha` e cria senha por link** (U1) em vez de CM-02 | média | baixo | DM-03: oferecer `definir-senha`; sem a rota, o estado de U1 continua valendo (nada quebra) |
| **`/me` sem `hasPassword`/`hasGoogle`** → não dá para saber o método | média | médio | campo aditivo exigido pelo card; se U4 não entregar, `/conta` mostra «Como você entra» só depois do campo existir — o critério MC-08 fica bloqueado, não se chuta |
| **Persona confunde [Sair] com [Sair da campanha]** | baixa | médio | blocos com textos distintos e nota «Você continua com a sua conta — isto só sai desta mesa»; resolve pela leitura |

## Confiança e limites

Análise sobre código/docs/ADRs deste repo (`03-dossiers\01-fontes-lidas.md`). **Não verificado (`[NV]`):** teste com pessoas, leitor de tela real, iOS/VoiceOver/TalkBack, validadores externos de OG (WhatsApp/Facebook/Discord/Telegram), tempos de resposta, comportamento real do WS 4401, envio de e-mail.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> Critérios MC-01…MC-58 que cobram estes pontos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\07-decisoes-abertas.md
 -> DM-01…DM-07 (nomes, ⚙ jogador, definir senha, OG, sair em /conta, retenção, campanha arquivada)
