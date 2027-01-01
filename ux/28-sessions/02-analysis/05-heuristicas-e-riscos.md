# 05 · Heurísticas de Nielsen aplicadas, riscos e o que se evita

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01`–`04`; heurísticas (Nielsen, 10) aplicadas ao bloco «Onde você está conectado» em `/conta`.
- **Convenção:** cada linha diz **o que** a heurística exige aqui, **como** o desenho cumpre e **qual critério** prova (`06-criterios-aceite-ses.md`).

## 1 · As 10 heurísticas

| # | Heurística | Exigência neste bloco | Como o desenho cumpre | Critério |
|---|---|---|---|---|
| 1 | **Visibilidade do estado** | Saber, sem adivinhar: quantos aparelhos, qual é o meu, o que está acontecendo agora, o que aconteceu depois | selo «Este aparelho» na linha atual; frase «Você só está conectado neste aparelho.» no vazio; botão em massa mostra a contagem; «Saindo…» + `aria-busy` durante a ação; linha some e anúncio `role="status"` no fim; esqueleto no carregando; contagem regressiva no 429 | SES-08…15, 17, 23, 34 |
| 2 | **Correspondência com o mundo real** | «Aparelho/navegador» em palavras comuns; nenhum jargão | rótulos «Chrome · Android», «Safari · iPhone»; título «Onde você está conectado»; verbos «Sair deste aparelho» / «Sair dos outros aparelhos» (o que a pessoa quer fazer); sem «sessão», «token», «UA», «IP» | SES-35 |
| 3 | **Controle e liberdade do usuário** | Desfazer/cancelar; sair de uma ação sem consequência | confirmação **inline** de SS-02 com [Cancelar] focado e `Esc` que fecha e devolve o foco; a revogação de um aparelho é reversível (entra de novo); a sessão atual nunca é tocada por engano — o servidor recusa `DELETE` do id atual (`409 current_session`) e o cliente não oferece o botão | SES-12, 17, 36, 37 |
| 4 | **Consistência e padrões** | Reusar o que o app já ensinou | mesmo `AuthShell largo` e bloco `.conta-sec` de M1; mesma confirmação inline `.ms-confirmar` do «Sair» com fila (`Conta.jsx:120-127`); mesmo `AlertaAuth` + «Tentar de novo» de `ExcluirConta`; mesmo esqueleto `role="status" aria-busy`; mesma frase de 429 do resto do app («Muitas tentativas. Aguarde N s…»); mesmo 401→`/entrar?motivo=sessao` (M1) | SES-05, 24, 38 |
| 5 | **Prevenção de erro** | Impedir o erro antes que aconteça | sessão atual sem botão de sair (não há como apagar a si mesmo por engano); ação em massa confirmada com o número de aparelhos e o aviso de fila offline dos outros (`TX-13`); botão em massa só existe com ≥ 1 outro; botão ocupado com `aria-disabled` + guarda no clique durante o envio (foco permanece); idempotência (`204` — novo ou idempotente — é sucesso normal; só `404` → estado H «já não estava»); lista nunca vem de cache | SES-10, 17, 32, 39, 40 |
| 6 | **Reconhecer em vez de lembrar** | A pessoa não precisa saber o que é `user_agent` nem qual data é a de qual aparelho | rótulo legível derivado do UA pelo servidor; «Último uso {quando}» e «Entrou em {data}» juntos e rotulados; ordem = atual primeiro, depois último uso mais recente | SES-08, 41 |
| 7 | **Flexibilidade e eficiência** | 1 clique para o caso comum (sair de um aparelho); 1 ação para todos | **[Sair deste aparelho]** sem confirmação (F-03); **[Sair dos outros aparelhos (N)]** em 2 cliques (gatilho + confirmar); o caso «para sair de tudo, saio deste também» continua a 1 clique abaixo («Sair»); a lista já vem pronta quando `/conta` abre | SES-12, 17 |
| 8 | **Estética e minimalismo** | Só o que decide | nenhuma coluna «IP», «nome do dispositivo editável», «expira em»; um botão por linha e um em massa; 1 frase de apoio + 1 nota; nenhum modal | SES-35, 42 |
| 9 | **Ajudar a reconhecer, diagnosticar e recuperar de erros** | Erro explica, não culpa, e diz o que fazer | mensagens de `03` §6: dizem **«Nada mudou»** e oferecem **[Tentar de novo]**; `409 current_session` explica onde a pessoa está e o que usar; «já não estava conectado» não é erro; 429 mostra o número exato de segundos e reabilita sozinho | SES-21…24, 43 |
| 10 | **Ajuda e documentação** | A medida certa de ajuda | a frase de apoio dá o conselho de segurança («se não reconhece, saia e troque a senha») sem abrir tela de ajuda; a Política de Privacidade (rodapé de `/conta`) ganha o parágrafo do UA (`08` §5); `Ajuda → Conta` **não** muda | SES-44 |

## 2 · Riscos (com mitigação)

| Risco | Probabilidade | Impacto | Mitigação no desenho |
|---|---|---|---|
| **Sessão atual marcada errada** (servidor não distingue; `getSessionUser` hoje não devolve `sessionId`) | média (é código novo) | alto — pessoa revoga a si mesma ou não entende | SES4 devolve `sessionId` em `request.user` e marca `atual`; `409 current_session` no `DELETE` do atual; critério SES-36/37 |
| **Aparelho revogado continua parecendo logado** numa aba esquecida (sem requests) | média | médio — segurança percebida | SLA 1 request (servidor já cumpre) + revalidação no `visibilitychange`/foco com throttle 30 s (SES5, critério SES-28/29); nada de cache da lista |
| **Fila offline perdida em outro aparelho** ao revogar em massa | baixa | médio | confirmação inline de SS-02 diz isso por extenso (`TX-13`); revogar um só não confirma mas atinge só um aparelho escolhido |
| **Rótulo errado/confuso** (UA de iPad pede desktop, Samsung, browsers derivados) | média | baixo | tabela de derivação com ordem explicada (`01` §3); `sistema` desconhecido → `null` (só navegador) e fallback «Aparelho desconhecido»; iPad com UA desktop anotado; nunca prometer modelo exato («Galaxy S24») |
| **Privacidade**: guardar UA/IP além do necessário ou vazar UA bruto na API | baixa se o contrato for seguido | médio/alto (LGPD) | **não** guardar IP; UA truncado em 256 e só usado para derivar rótulo; API devolve só campos enumerados (`01` §3, `08`) |
| **Lista longa** (bot/automação criando sessões) | baixa | baixo/médio (UI poluída, custo) | ordenar por atual→último uso; sem scroll interno; botão em massa resolve em 1 ação; limite natural: 1 sessão por login/entrada; `revoke-others` independe do tamanho — **SES4 pode limitar** a resposta a, p.ex., 50 itens (decisão do backend; o UX só precisa que a lista continue honesta: se truncar, informar «Mostrando as 50 mais recentes») |
| **429 em rajada** (clique repetido, 2 abas) | baixa | baixo | `aria-disabled` + guarda no clique durante o envio; idempotência; contagem regressiva (anúncio 1×); alvos não duplicam o envio |
| **Confirmação em massa ser lida como destrutiva** (medo de perder dados) | baixa | baixo | botão **não** é `--destrutivo`; título é pergunta; texto diz o que continua; `TX-13` só é a consequência real |
| **Conflito com o bloco «Notificações»** (PU1) ou com o bloco «Sair» | baixa | baixo | ordem fixada em `01` §1; «Sair» não muda; nenhum texto cruza os dois assuntos |
| **Leitor de tela** ler «Sair deste aparelho» repetido e não saber qual | alta se faltar `aria-label` | médio | `aria-label` contextual por linha + anúncio curto na região viva (`03` §7) |

## 3 · O que se evita (explicito)

- Modal/`<dialog>`/`aria-modal` e foco preso — o único passo extra é uma confirmação inline.
- Toast para resultado de revogação — o resultado fica no bloco (linha some) + região viva.
- Cor sozinha para «Este aparelho» ou para o estado ocupado (`aria-disabled` + texto «Saindo…»).
- Mostrar IP, cidade, UA bruto, id de sessão, `expira em`, contagem de dias restantes.
- Botão «Sair de todos os aparelhos» (promete derrubar o atual — não faz).
- Botão de sair na linha atual (duplicaria «Sair» sem limpar o aparelho).
- Confirmação para revogar **um** aparelho (fricção que atrapalha a ação de segurança).
- Polling em segundo plano ou `setInterval` para detectar revogação.
- Cachear a lista de sessões em `localStorage`.
- Ação em massa **acima** da lista (destaca o atalho perigoso antes do conteúdo).
- Tocar a ordem/estilos de `ux\21` (M1) fora do encaixe do bloco entre «Notificações» e «Sair».
