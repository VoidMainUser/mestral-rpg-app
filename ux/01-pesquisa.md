# 01 · Pesquisa — personas, trabalhos, princípios e cortes (Card A2)

**Data:** 2026-12-29 · **Desenho folha em branco** (nenhuma interface, CSS ou material de design anterior consultado) · **Base:** `ux\00-inventario-funcional.md` (verificado no servidor) e as docs permitidas (`docs\fichas.md`, `docs\combate.md`, `docs\catalogo-mesa.md`, `docs\pwa.md`, `docs\exportacao.md`).
**Convenção:** `[V]` verificado (com `00 §x`) · `[D]` decisão de design desta reconstrução · `[NV]` não verificável. As personas são hipótese de projeto derivada do escopo verificado e das direções do dono — **não** de entrevistas [NV].

## 1 · Personas

**Mestre — "Rafa", 34.** Prepara no notebook entre as sessões; conduz do celular. **Precisa:** ligar a mesa em minutos, esconder o que ainda não revelou, rolar em segredo, conduzir o combate sem parar a cena, fechar a noite com registro. **Detesta:** formulário longo, perder o fio procurando botão, vazar segredo, não saber se salvou. **Sucesso:** a mesa anda e ninguém pergunta "como é que faz?".

**Jogador — "Léo", 22.** Entrou por um link; joga do celular. **Precisa:** entrar sem atrito, rolar a partir da ficha, ver o que o mestre publicou, saber de quem é a vez, não perder a rolagem quando o sinal cai. **Detesta:** cadastro comprido, rolagem que "não valeu", não entender o que aconteceu. **Sucesso:** rolou na frente de todos antes de o mestre terminar a frase.

**Visitante do convite — "Nina", 29.** Chega por link, sem conta; decide em segundos. **Precisa:** ver o nome da mesa e o papel (jogadora) antes de digitar nada; entrar em um passo; entender o que é pedido. **Detesta:** "erro" sem explicação, formulário antes de mostrar a mesa. **Sucesso:** viu a mesa, criou a conta, caiu dentro dela.

## 2 · Trabalhos de cada uma (jobs)

| Trabalho | Quem | Resultado que a pessoa quer | Jornada |
|---|---|---|---|
| Preparar a campanha (mesa, link, fichas) | Mestre | "a mesa existe e dá para chamar a galera" | J01 |
| Entrar pelo convite | Visitante → Jogador | "estou na mesa certa" | J02 |
| Preparar um NPC para a mesa | Mestre | "tenho o bicho pronto e só mostro o que quero" | J03 |
| Rolar rápido, com ou sem CD | Todos | "o número aparece para todos e fica registrado" | J04 |
| Sussurrar / entregar um papel | Mestre ↔ Jogador | "só quem deve viu" | J05 |
| Rolar a partir da ficha | Jogador / Mestre | "toquei em Furtividade e virou rolagem" | J06 |
| Cuidar da ficha (dano, cura, descanso) | Dono / Mestre | "PV certo, ficha válida, mesa sabe" | J07 |
| Consultar uma regra | Todos | "achei a magia ou o monstro em segundos" | J14 |
| Improvisar (NPC, condição, segredo) | Mestre | "puxo na hora sem sair da cena" | J03, J05, J09, J14 |
| Conduzir o combate | Mestre | "ordem, turno, condição, dano, fim" | J08, J09 |
| Acompanhar o combate | Jogador | "sei de quem é a vez e quanto tenho" | J09 |
| Encerrar a noite | Mestre + todos | "ficou registrado; a próxima continua daqui" | J10 |
| Proteger a campanha | Mestre | "tenho um arquivo que posso restaurar" | J11 |
| Não perder o fio sem rede | Todos | "li o que tinha; a rolagem não sumiu" | J12 |
| Ter o app na mão | Todos | "abri pela tela inicial" | J13 |
| Destravar o acesso de um jogador | Mestre + Jogador | "o jogador voltou para a mesa" | J15 |
| Arquivar, remover gente, excluir | Mestre | "a mesa continua sob controle" | J16 |

## 3 · Princípios de design

1. **Celular primeiro: 360×800 é o padrão, desktop é o bônus.** Ação principal ao alcance do polegar; alvo ≥ 44 px; área segura; o teclado não cobre o campo; nada depende de hover.
2. **Uma tela, um propósito.** Ao vivo e preparação não dividem a mesma superfície.
3. **Toda tela tem um próximo passo — inclusive vazia.** O vazio é a instrução: uma frase do que falta e uma ação que resolve. Nenhum beco.
4. **Toda ação tem começo, retorno imediato e fim.** Nada de "enviado?" em silêncio; o retorno é local (o cartão muda) e global (o feed registra).
5. **O servidor é a verdade; a interface nunca finge.** Resultado de dado, derivados (CA, PV, iniciativa) e visibilidade nascem no servidor. Enquanto ele não respondeu, o cartão diz "Rolando…" — nunca um total inventado.
6. **Rolar em 1 gesto, para todos, com o dado na mesa.** Um toque; CD opcional e sem atrapalhar; resultado legível por quem está fora da conversa (expressão, dados, total, veredito); sem animação.
7. **Privado é o padrão — e se diz em voz alta.** `gm_only` é o padrão da nota; rolagem do mestre é escolha explícita; sussurro é do par; `privateNotes` de NPC nunca é compartilhável.
8. **Pouca escolha, boa escolha.** Padrão sensato em vez de formulário longo; o raro desce para "Avançado"; toda escolha mostra a consequência.
9. **Ajuda ensina fazendo e sai da frente.** Nasce onde a dúvida aparece, em uma frase, dispensável, reabrível pelo "?" — sem manual paralelo.
10. **Offline é estado desenhado, não erro.** Leitura marcada "em cache"; o enfileirável ganha selo "aguardando conexão"; o resto diz que precisa de rede sem culpar ninguém.
11. **Acessível desde o papel.** Foco visível, ordem lógica, rótulo/`aria`, contraste AA, ≥ 44 px; estado nunca só por cor; teclado faz o que o toque faz.
12. **Linguagem de mesa em PT-BR.** "Mesa, ficha, rolagem, sussurro, handout, combate, rodada, turno, CD, PV, CA, iniciativa". Zero termo de API na cara do usuário.
13. **Tudo roda sem rede externa.** Nenhuma fonte, biblioteca ou CDN de fora; o único serviço é o próprio servidor.

## 4 · Anti-metas — o que não queremos ser

- **VTT:** sem mapa, tokens, grade, distância. · **Sala de voz/vídeo:** a mesa conversa por fora.
- **Wiki de campanha:** worldbuilding ilimitado não é nosso trabalho; notas servem à mesa.
- **Espetáculo de dados:** sem 3D, animação ou som — o número é o espetáculo. · **Dashboard:** sem gráficos, analytics ou gamificação.
- **Assistente de regras/level-up:** o template cobre o nível 1; o resto é edição direta. · **Canal de notificação:** sem push/e-mail.
- **Cadastro antes do valor:** o convite tem prévia pública. · **Controle do feed:** sem editar/apagar mensagem, sussurro ou rolagem.
- **Adivinhação:** nenhuma ação só por hover; nenhum erro sem motivo; nenhum "abortado" mudo. · **Estado escondido:** o ativo, quem está online, de quem é a vez, o que está na fila — sempre visível.
- **Edição colaborativa de ficha em tempo real:** um dono (ou o mestre) por vez; conflito explícito, nunca sobrescrita em silêncio.

## 5 · Fora da mesa — lista de cortes

**Fora de escopo (só com aprovação do dono):** mapa tático/tabuleiro/grade · áudio/voz/vídeo · dado 3D, animação e som (ADR-0015) · push · e-mail/SMTP · multissistema (ADR-0014).

**Cortes do "menos é mais" (decididos nesta reconstrução):**

| # | Corte | Por quê | O que fica no lugar |
|---|---|---|---|
| 1 | Sem editar/apagar mensagem, sussurro ou rolagem | o feed é registro; não há rota | publicar a correção como nova fala |
| 2 | Sem histórico de combates encerrados | servidor só expõe o ativo [V 00 §5.3] | eventos do combate no feed |
| 3 | Papéis fixos: sem transferir GM, promover ou admin global | não há rota | GM é quem criou a campanha (ou importou) |
| 4 | Sem "sair da campanha" pelo jogador | só o GM remove [V 00 §2.2] | pedir ao mestre |
| 5 | Reset de senha só pelo código do GM, e só para jogador; sem troca autenticada | rotas existentes [V 00 §2.17] | código do GM (lacuna: GM não tem reset) |
| 6 | Sem e-mail de convite | sem SMTP | link entregue por fora |
| 7 | Sem PV para combatente avulso | o modelo não guarda PV [V 00 §5.3] | vincular à ficha; avulso tem ordem e condições |
| 8 | Sem "vantagem" como modo de tela | a gramática resolve (`2d20kh1`) [V 00 §5.2] | expressão como atalho |
| 9 | Sem markdown/HTML em notas, descrições e resumos | texto puro [docs/catalogo-mesa.md] | quebras preservadas |
| 10 | Sem busca full-text em notas e sessões | não há rota | lista curta + sessão e etiquetas |
| 11 | Sem crônica gerada pelo servidor | não existe rota; AR-5 [NV] | sessão = data + resumo + notas vinculadas |
| 12 | Sem anexos além do retrato | upload é só retrato [V 00 §2.7] | imagens por fora; notas descrevem |
| 13 | Sem PDF/impressão da ficha | só export JSON da campanha | export JSON (GM) |
| 14 | Sem level-up assistido ou multiclasse guiada | template cobre o nível 1 [V 00 §7.4] | edição direta |
| 15 | Sem biblioteca de NPCs compartilhada entre GMs / marketplace | biblioteca é pessoal [V 00 §5.5] | compartilhar por campos, em cada campanha |
| 16 | Sem busca fuzzy nem paginação no catálogo | determinística, limite 50 [V 00 §5.4] | refinar por tipo e termo |
| 17 | Sem alvo de CA na rolagem | servidor guarda só CD 0–100 | CD opcional; CA fica na ficha |
| 18 | Sem sussurro entre jogadores | servidor só permite GM↔jogador | falar na mesa |
| 19 | Sem lembretes/agenda de sessão | sem push/e-mail | sessão registrada com data |
| 20 | Sem tema/preferências de dado | ADR-0015 | uma apresentação só |
| 21 | Sem tradução do SRD | licença CC BY 4.0, texto em inglês [V 00 §5.9] | rótulos PT-BR de metadados |
| 22 | Sem rolagem automática por turno | iniciativa é rolagem do GM | GM avança o turno |
| 23 | Sem histórico de versões da ficha | PUT com conflito explícito [V 00 §5.1] | 409 → "recarregar" |
| 24 | Sem múltiplas rolagens num cartão | cada rolagem é um evento | dois botões: acerto e dano |

## 6 · Tensões que o desenho resolve

| Tensão | Resposta |
|---|---|
| Ao vivo × preparação | superfícies separadas; a Mesa é para o que está acontecendo |
| Segredo × transparência da rolagem | rolagem pública por padrão (ou "só para mim" do mestre); segredo tem casa (nota `gm_only`, sussurro, rolagem `gm`) |
| Mesa ágil × ficha completa | ao vivo mostra o que se usa; inventário, magias e ajustes são edição |
| Offline × servidor como verdade | leitura do que carregou; fila só do que o servidor aceita enfileirar (mensagem, sussurro, rolagem) |
| Novo × conforme | template para começar; a ficha é a fonte; tudo editável depois [V 00 §7.3] |

## 7 · Lacunas verificadas e não verificável

**Lacunas (viram beco e estão tratadas nas jornadas):** conta existente não aceita convite (`409 email_taken`, sem rota de adicionar membro) · jogador não sai da campanha · GM não redefine a própria senha · combatente avulso sem PV · sem crônica no servidor · rolagem não leva rótulo da perícia.

**Não verificável:** personas/trabalhos (hipótese, sem entrevistas) · comportamento de cliente do original (`web/` proibido) · crônica AR-5 (doc fora da lista) · veredito por CA (cliente; servidor só guarda CD) · `NOTICE.md` (fora da lista).

### SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — inventário verificado (70 rotas, eventos, visibilidade, ficha, rolagem, combate, NPC, notas, export, PWA): base de todo `[V]`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — as 16 jornadas que aplicam estas personas, princípios e cortes.
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\` — `fichas.md`, `combate.md`, `catalogo-mesa.md`, `pwa.md`, `exportacao.md` (comportamento documentado usado nas jornadas).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\invites.route.js` — aceite de convite (cria usuário; `409 email_taken`).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\` e `server\migrations\` — regras de servidor por trás de cada afirmação (detalhe no 00).
