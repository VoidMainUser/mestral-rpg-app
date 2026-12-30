# Resumo UX — Convite por e-mail (o GM convida pelo e-mail; aceite pelo link que chegou no e-mail)

- **Card:** G1 · **Data:** 2026-12-30 · **Escopo:** só o convite por e-mail (lado GM e lado jogador) + o texto do e-mail. Nada implementado; `ux\04…08` intocados.

**Veredito:** hoje o mestre **gera um link com token** que aparece **uma só vez** e precisa copiar para mandar por fora (`Campanha.jsx:178-190`; `invites.route.js:53-99`); a lista não tem e-mail, não tem reenviar e o status é «válido/usado/revogado/expirado» (`Campanha.jsx:32-37`). O pedido do dono — **tudo por e-mail** (Resend + domínio próprio) — muda o modelo: o convite passa a ser **nominal, entregue por e-mail**, e o token só viaja no e-mail. O desenho fecha isso com **6 telas/estados (`IV-01…IV-06`) + 1 e-mail (`IV-E1`), 9 fluxos (`F-01…F-09`) e 34 critérios (`IV-01…IV-34`)** — sem rota nova no GM, sem modal, sem link copiável.

**As 8 decisões que definem o desenho**
1. **Tudo por e-mail; «copiar link» sai.** O formulário da aba **Convites** (onde o convite sempre viveu) pede **E-mail do jogador** + [Enviar convite]; o token **não aparece em tela nenhuma do GM** — vai só dentro do e-mail. Recuperação de «não chegou» = **[Reenviar]** (cooldown 60 s) ou **[Revogar]** + convite novo. Manter «copiar link» traria de volta o link por WhatsApp e quebraria a nominalidade — **recomendo remover** (DI-01).
2. **Estado «Convite enviado» uniforme.** Para e-mail **com** conta e **sem** conta: mesmo código (`201`), mesmo texto, mesma aparência, campos limpos — a única diferença é o endereço digitado. Nada de «já tem conta», «vai criar conta» ou «convite para conta nova» no lado GM (`02` §5; `IV-05`).
3. **Validade padrão 7 dias** (168 h — teto que o servidor já aceita, `referencia.md:54`), escolhível em «Mais opções» (1 / 3 / 7 dias). **Reenviar não estende** a validade; expirado resolve com **[Convidar de novo]** (novo convite, mesmo e-mail) (DI-02).
4. **Lista com 4 status + histórico**: **Pendente** (e-mail, «enviado em…», «vale até…»), **Aceito** (nome de quem entrou + data), **Revogado**, **Expirado** — mais o legado «convite por link (anterior)» sem e-mail. Ações: Pendente → **[Reenviar]** (secundário) + **[Revogar]** (destrutivo); Aceito → nenhuma; Expirado/Revogado → **[Convidar de novo]**. Histórico nunca some.
5. **Revogar pede confirmação inline na própria linha** («Revogar este convite? O link enviado por e-mail deixa de funcionar.» + [Revogar convite] + [Cancelar], foco em **[Cancelar]**) — sem modal, no padrão de página do E1 (`15\02\07` ED-26). **Reenviar** tem cooldown de 60 s vindo do servidor e persiste após F5; o contador não pisca em leitor de tela.
6. **Lado jogador = AV-09 do login v2 + o que o e-mail acrescenta.** Prévia (0 campos): Mesa, Papel (Jogador), **Para: a•••@exemplo.com**, validade, **quem convidou**; [Aceitar convite] → aceite com **[Continuar com o Google]** (1ª ação), 3 campos (Seu nome, E-mail, Senha 10+) e «Já tem conta? Entrar». Com sessão: **[Entrar nesta mesa]** (`/join`, 1 toque). **Já membro** → aviso «Você já está nesta mesa» + [Ir para a mesa]. **Conta diferente** do e-mail convidado → aviso + [Entrar nesta mesa] / [Sair e usar outra conta].
7. **Expirado / revogado / já usado / token inválido = uma tela só** («Este convite não vale mais» + motivos + «Peça a quem te convidou um novo convite pelo e-mail» + saída). O servidor responde `404 invite_invalid` para todos de propósito (`invites.route.js:137-145`; ADR-0012) — a tela não distingue, e isso é correto (DI-04). **Link incompleto** (sem token) tem tela própria.
8. **E-mail:** assunto «**{Mestre} convidou você para a mesa «{Campanha}»**»; corpo com **um** botão **[Aceitar convite]** (link canônico `https://mestral-rpg.com.br/convite/<token>`), o mesmo link em texto puro, o parágrafo «Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa». Se ainda não tem, o link cria a sua conta.», a data de validade em pt-BR, «Ignore se não esperava» e o rodapé de Privacidade. **Sem rastreio**; o texto **não muda** conforme exista conta (`03` §5; `IV-34`).

**O v2 não faz (cortes):** link copiável no GM, pré-visualização do e-mail no app, «enviar sem e-mail de confirmação», reenvio automático agendado, e-mail de lembrete antes de expirar, bounce/entrega por endereço, vínculo do convite ao e-mail como trava, lista de «quem convidou quem» fora da aba, modal de confirmação, som/notificação push de «alguém entrou» (`02` §7).

**O que muda para os próximos cards**
- **G2 (UI):** desenhar em 360×800 primeiro (contrato em `04`), 2 temas: **form convidar por e-mail** (vazio/erro/enviando/enviado/duplicado/e-mail não saiu), **linha de convite** (4 status + legado, [Reenviar] cooldown, [Revogar] confirmação inline, [Convidar de novo], [Atualizar]), **prévia/aceite** (deslogado, logado, já membro, conta diferente, inválido, link incompleto). Reusa C24–C32 (auth v2) e cartões/listas do DS; a linha de convite é componente novo. Descrição curta do **layout do e-mail** (não renderizar).
- **G3 (artefatos + `ux\08`):** novas telas **IV-01…IV-06** em wireframes/mockups/protótipo (`#/c/:id/campanha/convites` reformado; `#/convite/:token` com estados novos) + **IV-E1** como bloco de copy; **incorporar IV-01…IV-34 como AC-179…AC-212**; **emendar AC-099** (deixa de ser «gerar link/copiar»), **AC-055/AC-056/AC-137** (prévia com e-mail mascarado/quem convidou; aceite = AV-09) e deltas em `ux\03` (§3.6 Convites, §3.7 rotas, §8.1/§8.2) e `ux\02` (J01/J02).
- **U4 (spec):** coluna `email` (+ `note`, `last_sent_at`, `resend_available_at`), `POST …/invites` com `{email, note?, expiresInDays?}` sem token na resposta, `POST …/invites/:id/resend` com cooldown 60 s, `emailMasked`/`inviterName`/`sessionEmailMatches`/`alreadyMember` na prévia, envio por **Resend** com domínio verificado (D-02 do U1), copy uniforme, taxa de envio e limpeza de cache.

**Decisões abertas para o dono (mínimas, cada uma com recomendação — `07-decisoes-abertas.md`):** DI-01 «copiar link» sai de vez (recomendo) ou fica como opção secundária · DI-02 validade padrão 7 dias (recomendo) × 72 h · DI-03 vínculo do convite ao e-mail: não travar, só avisar em conta diferente (recomendo) · DI-04 API distinguir expirado/revogado/usado (recomendo **não** — manter 404 único) · DI-05 campo opcional «Nome ou apelido» visível só ao GM (recomendo incluir) · DI-06 cooldown de reenvio 60 s (recomendo) × 5 min. **DI-01, DI-02 e DI-06 bloqueiam o U4** se o dono não aceitar a recomendação.

**Confiança e limites:** análise de arquivos, código e ADRs deste repo (evidência `arquivo:linha` em `03-dossiers\01-fontes-lidas.md`); **não** verificado: teste com pessoas, leitor de tela real, iOS/TalkBack, tempos de resposta, **entregabilidade do e-mail** (SPF/DKIM/DMARC, caixa de spam, Resend — dependem do dono/U4).

SOURCES (NAVEGAÇÃO — CAMADA 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Onde o convite mora, 6 telas/estados + IV-E1, deltas, API esperada e cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> F-01…F-09, matrizes de estado, regras de uniformidade e de servidor
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> Copy PT-BR final das telas, estados, erros e do e-mail
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> ~5 s, estruturas ASCII 360→1280, foco, atributos, alvos, aria, tema
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\05-heuristicas-e-riscos.md
 -> 10 heurísticas aplicadas, riscos e o que se evita
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md
 -> IV-01…IV-34 (tela, método, esperado) — base do G3 e do U6
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\07-decisoes-abertas.md
 -> DI-01…DI-06 para o dono, com recomendação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\08-handoff-g2-g3-u4.md
 -> O que G2, G3, U4 e U5/U6 consomem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\01-fontes-lidas.md
 -> Evidência bruta `arquivo:linha` de tudo que foi lido
