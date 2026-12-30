# 05 · Heurísticas de Nielsen aplicadas, riscos e o que se evita

- **Card:** H1 · **Data:** 2026-12-30
- **Lê antes:** `01-mapa-telas-rotas-e-cortes.md`; `02-fluxos-e-estados.md`; `03-copy-pt-br.md`.
- **Convenção:** `[V]` = fato; `[D]` = decisão; `[NV]` = não verificado.
- **Método:** cada heurística é confrontada com a landing (L-01), a `/campanhas` vazia (L-02/L-03), só-jogadora (L-04) e mista (L-05) — e com o que existia antes.

| # | Heurística | Como o desenho aplica | Onde provar |
|---|---|---|---|
| 1 | **Visibilidade do estado do sistema** | Boot nunca é tela em branco (`role=status` «Abrindo o Mestral…»); logado vai direto ao app sem piscar a landing; offline e erro de boot têm faixa com [Tentar de novo]; `/campanhas` mantém esqueleto/erro; o campo colado diz o que aconteceu (erro inline) e a prévia diz se o convite vale; tema aplicado antes do paint. | LA-11, LA-13, LA-14, LA-15, LA-16, LA-23, LA-25 |
| 2 | **Correspondência com o mundo real** | Copy de mesa: «mesa», «rolagem», «ficha», «CA/PV», «perícia», «NPC», «d20»; nada de «dashboard», «feed», «login», «token», «cadastro». A landing diz o que é em termos de quem joga — e não finge ser VTT (sem mapa) nem app de voz. | LA-04, LA-37; checklist `03` §6 |
| 3 | **Controle e liberdade do usuário** | O visitante que só quer entrar tem [Entrar] ao lado do primário; a landing não prende ninguém (sem modal, sem pop-up, sem rolagem sequestrada); no «Tenho um convite» o painel fecha pelo botão **ou por Esc** e devolve o foco; o diálogo de criar campanha cancela com Esc/[Cancelar]; a marca leva a `/`; `/entrar` e `/criar-conta` continuam com as saídas do Auth v2. | LA-05, LA-18, LA-21, LA-35, LA-36 |
| 4 | **Consistência e padrões** | Mesmos botões (C1), campos (C2), cartões, alerta e cabeçalho (`PublicShell`/`BotaoTema`) do resto do app; mesmos rótulos do Auth v2 («Criar conta», «Entrar»); papel mostrado **como no cartão de campanha de hoje** («Mestre»/«Jogador» no cartão); a única tela que «faz mestre» é o ato de criar campanha, como já era. | LA-05, LA-20, LA-26, LA-36 |
| 5 | **Prevenção de erro** | O campo de convite valida **antes** de navegar (vazio, texto qualquer, outro caminho, e URL absoluta de host que não é o do Mestral em produção — `localhost` só em dev) e não chama API à toa; o botão de criar campanha só é disparado no diálogo; «Criar minha primeira campanha» mostra os 3 passos antes do nome; o cadastro usa a política de senha do U1 («Pelo menos 10 caracteres. Pode ser uma frase.»). Nada de ação destrutiva na landing/onboarding (não há excluir/revogar aqui). | LA-19, LA-21, LA-22, LA-23 |
| 6 | **Reconhecer em vez de lembrar** | O convite é explicado onde a dúvida aparece («O convite chega no seu e-mail, com um link para a mesa. Se você já tem o link, cole aqui.»); a confirmação de que o link é o certo acontece na prévia (mesa, papel, Para, validade), não na memória de quem digitou; o que o produto faz está escrito na página, não num manual. | LA-04, LA-20, LA-24; IV-03 |
| 7 | **Flexibilidade e eficiência** | Quem já tem conta tem o atalho [Entrar] na dobra; quem foi convidado abre o e-mail e cai direto na prévia (não passa pela landing); quem tem 1 campanha ativa e abre o PWA cai direto na Mesa (`/` logado); quem só joga vê a lista em 0 toques extras; [Importar campanha] continua a um clique para quem migra. | F-02, F-07, F-10, LA-11, LA-33, LA-34 |
| 8 | **Estética e minimalismo** | Hero com uma frase e dois botões; 4 blocos curtos; nenhuma seção de preço/blog/contato/testemunho; prova visual só se for real; `/campanhas` vazia tem dois blocos e um link terciário — nada mais. | LA-02, LA-04, LA-17; `01` §7 |
| 9 | **Ajudar a reconhecer, diagnosticar e recuperar de erros** | Erros dizem o que houve e o que fazer, em português de mesa: «Cole o link que veio no seu e-mail.» / «Esse link não parece um convite. Ele deve terminar em /convite/ seguido do código.» / «Criar campanha precisa de conexão.» / «Não consegui falar com o servidor agora. Tente de novo em instantes.» + [Tentar de novo]; 404 do convite diz «Peça a quem te convidou um novo convite pelo e-mail.» (G1). Sem código HTTP na cara. | LA-13, LA-14, LA-21, LA-23, LA-25; IV-06 |
| 10 | **Ajuda e documentação** | Landing é a própria explicação (4 blocos); não há manual paralelo; o app mantém as 3 camadas de ajuda do ADR-0002 nas telas internas; a landing não inventa «Saiba mais» para página que não existe. | LA-04; `03` §6 |

## Riscos e como o desenho os trata

| Risco | Probabilidade | Impacto | Tratamento |
|---|---|---|---|
| **A landing atrasa a vida de quem já usa** (sessão válida caindo em página de marketing) | Alta se mal roteado | Alto | `/` logado nunca renderiza L-01: boot + redirect (LA-11/LA-12); 1 campanha ativa → Mesa; PWA `start_url: /` mantém o app como app. |
| **Flash da landing antes de saber a sessão** | Média | Médio | Esqueleto neutro durante o boot (LA-12); a landing só renderiza depois que a sessão é sabida ausente. |
| **Visitante acha que é VTT/ mapa/ voz** | Média (o nome «mesa online» puxa isso) | Médio | Os 4 blocos dizem exatamente o que existe; `01` §7 proíbe prometer mapa/voz; a landing não usa imagens de tabuleiro. |
| **«Cadastro antes do valor» na landing** (pedir conta para ver algo) | Baixa | Médio | A landing não pede nada; o visitante com convite cai direto na prévia (IV-03 mostra mesa e papel sem conta) e a linha do convite manda para o e-mail. |
| **Promessa que o servidor não cumpre** (preço, número, «em breve») | Média | Alto | Checklist de copy (`03` §6): zero preço, zero contagem de usuários, zero «em breve»; número do SRD é estático e rastreável (`00-inventario:26-46`). |
| **Prova visual falsa** (mockup ilustrativo passando por produto) | Média | Alto | Só captura real; sem captura, a seção **não existe** (LA-10); legenda/alt descrevem o que está visível. |
| **O setup aposentado deixa a instância vazia sem primeiro acesso** (e-mail não configurado) | Média | Alto | Fluxo normal é o cadastro; DL-02 (provedor de e-mail antes de aposentar; recomendação) e U4 garantem `POST /signup` + verificação no ar; nenhum atalho de «conta de mestre». |
| **Link antigo `/setup` ou `/primeiro-acesso` em favoritos/e-mails** | Alta | Baixo | Redirect determinístico (LA-30) — 0 contas → cadastro; ≥ 1 → login; `replace`. |
| **A conta virar «mãe de todas as mesas»** (usuário achar que ser mestre é global) | Média | Médio | Copy per-campanha (LA-26); cartão «Mestre»/«Jogador» é da mesa; `03` §6 bane rótulo global. |
| **Duas ações competindo na `/campanhas` vazia** | Média | Médio | Hierarquia: criar a 1ª campanha é o primário (é o caminho que não depende de outra pessoa); «Tenho um convite» é secundário e só abre um campo quando tocado. |
| **Link colado errado leva a tela de erro sem sentido** | Média | Baixo | Validação local antes de navegar (LA-21/LA-23), inclusive host canônico (`localhost` só em dev); a prévia tem o 404 único do G1. |
| **Tema claro com contraste insuficiente na landing** (texto 3, primário) | Média | Médio | Só tokens do DS, que já têm AA medido (5,11:1 pior texto) — MED-CONTRASTE em H2/H3 (LA-16). |
| **Peso da landing** (imagens grandes, fontes externas) | Baixa | Médio | Sem fontes externas; capturas otimizadas e lazy; orçamento em LA-17. |
| **Leitor de tela anuncia o símbolo ou a imagem como conteúdo** | Baixa | Baixo | Símbolo `aria-hidden`; `alt` descritivo só nas capturas reais; `h1` é texto. |

## O que se evita (anti-padrões)

- **Landing «SaaS genérica»**: gradiente, glow, dashboard ilustrado, logo de cliente, «Trusted by», contador de usuários, seção de planos.
- **Dark pattern**: «grátis para sempre», contagem regressiva, «só hoje», newsletter pré-marcada, pop-up de saída.
- **Falso quiz/onboarding longo**: perguntar «você é mestre ou jogador?» no cadastro — o modelo nem tem isso; a resposta é a campanha, não a conta.
- **Botão «Criar conta de mestre»** (e qualquer variante) — o cadastro não é papel.
- **Pedir nome da campanha antes de a pessoa querer criar** — o diálogo só abre pelo botão.
- **Esconder o campo de convite na landing ou no login** — quem tem convite está no e-mail; o campo vive onde a pessoa está logada e sem mesa.
- **Modal/pop-up de tema, cookies ou boas-vindas**.
- **Mudar o convite (G1/G2) para caber na landing** — `/convite/:token` continua igual.
- **Rota nova de cadastro `/cadastrar`** para «combinar com o enunciado» — uma só rota (`/criar-conta`).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Alternativas e cortes que a heurística 8 e a tabela de riscos citam
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md
 -> Literais citados nas heurísticas 2, 5, 9
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-04, LA-10…LA-16, LA-21, LA-23, LA-25, LA-26, LA-35…LA-37
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\07-decisoes-abertas.md
 -> DL-01…DL-05 ligadas aos riscos
