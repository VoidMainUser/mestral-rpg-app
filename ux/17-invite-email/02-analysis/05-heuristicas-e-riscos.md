# 05 · Heurísticas de Nielsen aplicadas, riscos e o que se evita

- **Card:** G1 · **Data:** 2026-12-30
- **Uso:** checklist de revisão do G2/G3 (o desenho tem que sustentar cada linha) e insumo do U6.

## 1 · As 10 heurísticas neste fluxo

| # | Heurística | Como o desenho cumpre | Onde |
|---|---|---|---|
| 1 | **Visibilidade do estado** | O botão muda para «Enviando…»; o estado «Convite enviado» aparece colado no formulário e diz para qual e-mail e até quando vale; cada linha diz o status em palavra; o cooldown mostra «Reenviar em 0:45» e persiste após F5 (`resendAvailableAt` do servidor); a lista recarrega ao voltar o foco (IV-16). | `02` §1–3; `03` §2–3; `04` §7 |
| 2 | **Mundo real** | «Mesa», «mestre», «jogador», «convite», «e-mail»; o GM vê «Convide um jogador pelo e-mail» (não «token», não «link», não «disparar e-mail»); o jogador vê «Você foi convidado para «X»» e «Peça a quem te convidou um novo convite pelo e-mail». | `03` §6 |
| 3 | **Controle e liberdade** | Toda tela tem saída nomeada: [Enviar outro convite], [Atualizar], [Cancelar] na confirmação, [Ir para Minhas campanhas], [Já tenho conta — entrar], [Sair e usar outra conta], [Ir para o início]. Revogar pede confirmação e o foco vai para [Cancelar]; Esc cancela. Sem modal bloqueante; o ← do navegador funciona. | `01` §3; `02` F-02/F-08 |
| 4 | **Consistência e padrões** | Mesma rota/aba de sempre (`Campanha → Convites`, `03:312`); o aceite é o AV-09 do U1 (Google → 3 campos → [Aceitar convite e entrar]); Gmail-like de e-mail transacional (um CTA, link em texto); 404 de convite já é uma tela conhecida («Este convite não vale mais»). O CTA do e-mail diz `Aceitar convite` — igual ao botão que a pessoa encontra. | `01` §2–4; `03` §5 |
| 5 | **Prevenção de erro** | E-mail validado antes de enviar (`z.email`/local); e-mail normalizado (`trim`/minúsculas); convite **duplicado pendente** não cria outro (devolve o existente e manda o foco ao [Reenviar] da linha); botões desabilitados no envio/cooldown; revogar exige 2º toque; o formulário não deixa enviar sem e-mail; o e-mail errado resolve com Revogar + novo convite. | `02` F-02/F-03/F-09; `03` §2–3 |
| 6 | **Reconhecer × lembrar** | «Mais opções · vale por 7 dias» já diz o padrão sem abrir; a linha mostra e-mail, apelido e datas; o e-mail mascarado na prévia lembra **para qual conta** o convite foi (ajuda a escolher Google × senha); o aviso de e-mail diferente diz o que vai acontecer ([Entrar nesta mesa] usa a conta atual). | `03` §1–4; `04` §2 |
| 7 | **Flexibilidade e eficiência** | [Enviar outro convite] limpa o form e devolve o foco; [Convidar de novo] pré-preenche o e-mail e foca o campo; o cartão «Próximo passo» leva ao campo focado; o mestre que já sabe o e-mail digita e envia em 2 toques; o jogador com conta entra em 1 toque depois do login (volta ao convite — `voltar` do U1). | `01` §3; `02` F-01/F-06 |
| 8 | **Estética e minimalismo** | Um formulário (2 campos + 1 botão), um estado, uma lista; nada de token, nada de link copiável, nada de «abrir como visitante» (não faz sentido sem link); e-mail com um único CTA. | `01` §2, §6 |
| 9 | **Ajudar a reconhecer e recuperar de erros** | Erro inline com foco no campo; `401` devolve ao login e **volta** ao convite (`voltar` interno); convite venceu no meio → tela de 404 com saída; `429` diz quanto esperar; falha do provedor diz «o convite foi criado, mas o e-mail não saiu — toque em Reenviar» (não perde o trabalho); todo erro tem `role=alert` e saída. | `02` §1–3; `03` §2–4 |
| 10 | **Ajuda e documentação** | A própria tela ensina: meta do `h1`, ajuda abaixo do campo («É para este endereço que o convite vai.»), nota «não aparece nenhum link aqui para copiar», ajuda de validade; glossário ganha 1 linha (delta, `01` §4.3). Nada de tutorial. | `03` §1; `01` §4.3 |

## 2 · O que se evita (decisões negativas do desenho)

| Evitado | Por que |
|---|---|
| Devolver o token na resposta do `POST`/lista ou mostrar «link» no GM | O token só existe no e-mail (`invites.route.js:53-99`); qualquer exibição reabre o link encaminhável e a nominalidade. |
| «Copiar link» como opção secundária | Cria dois métodos de entrega, dois vocabulários e o hábito de mandar por WhatsApp (DI-01). |
| Texto diferente para e-mail com conta | Vira oráculo de conta para o GM e quebra a promessa «tudo por e-mail» (`02` §5; `IV-05`). |
| Aviso «este e-mail não tem conta — vai criar cadastro» | Mesmo oráculo; o e-mail já resolve isso com a frase «Se ainda não tem, o link cria a sua conta». |
| Modal para revogar | E1 (ED-26) já disse não a diálogo no caminho destrutivo; inline na linha é mais leve e mantém o contexto. |
| Reenviar estender a validade | O convite reenviado é o **mesmo** (mesmo token, mesma `expires_at`); expirado resolve com [Convidar de novo]. |
| Contador de cooldown anunciando a cada segundo | Spam em leitor de tela (`aria-live` só no início e no fim). |
| `window.confirm` / diálogo nativo | Inacessível para estilização/tema e fora do padrão do DS. |
| Polling agressivo para ver «Aceito» | Sem necessidade: refetch no foco da janela + [Atualizar]. |
| E-mail com pixel/UTM | Rastreio contra a privacidade do produto (sem terceiros, sem script). |
| Travar o convite ao e-mail (só quem tem aquele e-mail entra) | Fricção real (Google pessoal × e-mail digitado errado) e mudaria o modelo de token; recomendo não (DI-03) — só avisar quando o e-mail da sessão é outro. |
| Exibir «destinatário não recebeu / spam» | Não há dado confiável (sem bounce/webhook); a linha Pendente + Reenviar já dá o controle que o mestre precisa. |

## 3 · Riscos e mitigação

| Risco | Prob. | Impacto | Mitigação no desenho |
|---|---|---|---|
| **E-mail não chega** (DNS SPF/DKIM/DMARC não digitados, provedor) | média | alto | `emailSent:false` visível no GM + [Reenviar]; `docs\operacao\dominio.md:49, :124` lista a dependência; `[NV]` entregabilidade só se fecha com o domínio verificado (U4/dono). |
| **Entregabilidade** (spam): remetente `nao-responda@`, texto com um CTA, link só do domínio canônico | média | alto | sem imagem, sem rastreio, texto puro alternativo; assunto claro com nome do mestre; `[NV]` — medir com o provedor no U5. |
| **Oráculo de existência de conta pelo GM** | baixa | alto | uniformidade por construção (`02` §5); critério IV-05 compara respostas/DOM/capturas. |
| **Oráculo pelo lado do jogador** (prévia diz se é membro?) | baixa | médio | só com sessão e só para o próprio usuário; 404 único para todos os motivos; prévia pública só mostra mesa/papel/quem convidou/e-mail mascarado (`ADR-0012:43`). |
| **Link reencaminhado** (convite usado por outra pessoa) | baixa | médio | não tem como impedir sem vínculo ao e-mail (DI-03); a prévia mostra o e-mail mascarado (a pessoa percebe que não é dela); o GM pode revogar antes. |
| **E-mail errado digitado pelo GM** | média | médio | apelido + revisão no [Convidar de novo]; revogar e criar outro; nada de token perdido. |
| **E-mail antigo/link expirado em acesso salvos** | baixa | baixo | IV-06 com próxima ação e saídas. |
| **Reenvio em massa involuntário** (botão repetido) | média | médio | cooldown 60 s + `disabled` + servidor `429`; `requestId` deduplica o gesto. |
| **PII de e-mails no cache do aparelho** (mestre emprestado) | baixa | médio | cache por usuário, limpo no logout/401 (`api.js:76-85`); `01` §8; U4 confirma. |
| **E-mail com nome de mesa/pessoa malicioso** (quebra de HTML) | baixa | médio | escape no servidor; uma linha; `[mesa]` e `[Mestre]` vindos do banco com limites (120/80). |
| **Lista cresce sem limite** | baixa | baixo | histórico é pequeno por mesa (convites/campanha); paginação fora de escopo — nota ao U4 se passar de ~200. |
| **Jogador logado em conta errada consome o convite** | média | baixo | aviso de e-mail diferente antes do [Entrar nesta mesa] (IV-05b); `/join` é explícito. |
| **Convite já aceito e a pessoa clica no link de novo** | média | baixo | logado → IV-05(c) «Você já está nesta mesa» + [Ir para a mesa] (a lista do `/me`/`campaigns` resolve antes do 404); deslogado → IV-06 com saída [Já tenho conta — entrar]. |

## 4 · O que ainda não é verificável aqui (`[NV]`)

- Entregabilidade real (Resend, domínio verificado), taxa de spam, tempo de entrega.
- Leitura em clientes de e-mail reais (Gmail, Outlook, Apple Mail, Yahoo) — layout e botão do e-mail.
- Leitor de tela real (NVDA/VoiceOver/TalkBack), teclado virtual, `safe-area`.
- Comportamento de `visibilitychange`/focus em navegadores móveis (recarga da lista).
- Tempo de resposta do `POST`/`resend` com o provedor no caminho.

## 5 · Comparação com o que existe hoje

| Hoje `[V]` | Este desenho `[D]` | Ganho |
|---|---|---|
| GM gera link, vê o token **uma vez** com aviso «copie agora» (`Campanha.jsx:183`), botão [Copiar link], fallback de clipboard | GM digita e-mail → [Enviar convite] → estado uniforme; sem token na tela | não há token para perder/clipboard falhar; entrega direta |
| Lista mostra «convite {id}» e meta criado/expira/usado/revogado (`:217-228`) | Lista mostra **e-mail** (+ apelido), status em palavra, ações por status | o mestre reconhece de quem é cada convite; [Reenviar] resolve «não chegou» |
| Revogar sem confirmação (`:154-158`) | Confirmação inline com foco em [Cancelar] | evita revogar por engano no toque |
| Sem cooldown de reenvio | 60 s imposto pelo servidor, visível na linha | evita rajada de e-mails e 429 |
| Prévia sem «para quem» nem «quem convidou» (`Publicas.jsx:297-302`) | «Léo convidou você» + `Para: a•••@exemplo.com` | escolha certa entre Google/senha/conta nova |
| Com sessão: «Você já está na sua conta» genérico (`:304-309`) | (a) mesmo e-mail · (b) **outro e-mail** avisado · (c) já membro | evita consumir convite na conta errada; já-membro para de ver «Entrar nesta mesa» |
| 404: «Peça um novo link ao mestre» (`:280-281`) | «Peça a quem te convidou um novo convite pelo e-mail» + saída logado/deslogado | próxima ação explícita e coerente com o canal (e-mail) |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> Fluxos e matrizes que sustentam as heurísticas 1, 3, 5, 9
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md
 -> Critérios que verificam as mitigações
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md
 -> O que existe hoje (linhas `[V]` citadas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> ADR-0012, U1, E1 citados nas heurísticas 2, 4 e nos riscos
