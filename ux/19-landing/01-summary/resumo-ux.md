# Resumo UX — Landing `/` + papéis por campanha + onboarding pós-cadastro

- **Card:** H1 · **Data:** 2026-12-30 · **Escopo:** landing pública, decisão do logado em `/`, modelo de papéis, `/campanhas` vazia, setup aposentado. Nada implementado; `ux\04…08` intocados.

**Veredito:** hoje `/` não é uma página: é um **roteador** que manda `setupRequired` → `/primeiro-acesso`, sem sessão → `/entrar`, com sessão → `/campanhas` (`router.js:88-92`). E o único caminho de entrada de quem cria conta é o **cadastro público do Auth v2**, que ainda não tem tela própria no app (`Publicas.jsx:144`). O desenho fecha o pedido do dono com **5 telas/estados (`L-01…L-05`), 10 fluxos (`F-01…F-10`) e 40 critérios (`LA-01…LA-40`)** — e **ratifica** a decisão do orchestrator com **um ajuste de rota**: o cadastro canônico é **`/criar-conta`** (AV-02, já fixado em `03`, `08`, `13`, `14`, `18`), não `/cadastrar`; `/setup` e `/primeiro-acesso` redirecionam para `/criar-conta` (0 contas) ou `/entrar` (≥ 1 conta).

**As 8 decisões que definem o desenho**
1. **Conta = identidade; papel é por campanha (ratificado).** Nenhum papel global no servidor nem no copy: quem **cria** uma campanha é mestre **dela**; quem **aceita** um convite é jogador **daquela** mesa; a mesma conta pode ser os dois; cadastrar-se **não** faz ninguém mestre. O cartão em `/campanhas` mostra «Mestre»/«Jogador» **por campanha**; a página nunca rotula a conta/pessoa como «mestre» ou «jogador».
2. **Landing em `/` para quem não tem sessão — e só.** Com 0 contas o `/` também é a landing (o setup deixa de ser entrada). Logado, `/` **nunca** mostra a landing: 0 ou ≥ 2 campanhas → `/campanhas`; **1 campanha ativa → `/c/:id/mesa`**; durante o boot aparece um esqueleto neutro («Abrindo o Mestral…»), sem flash. `https://mestral-rpg.com.br` é o app para quem tem conta e a porta para quem não tem (mesmo domínio, PWA `start_url: /`).
3. **CTAs: [Criar conta] primário → `/criar-conta`; [Entrar] secundário → `/entrar`.** Duas ações, na dobra, com os rótulos do Auth v2. O rodapé traz os 3 links legais. Nada mais é clicável na landing além de: marca (→ `/`), tema, CTAs, links legais (e a linha textual do convite).
4. **Landing curta: hero + prova real + 4 blocos + fecho + rodapé.** 4 blocos — **Mesa ao vivo** (chat+rolagem tempo real), **Ficha que faz as contas** (5e 2024: CA, PV, iniciativa, perícias), **Regra à mão e NPCs** (SRD 5.2.1, 1.326 registros; NPCs com notas privadas do mestre), **Sem sinal, a mesa continua** (PWA, leitura offline, fila de mensagem/rolagem). **Prova visual:** só capturas reais do app (Mesa e Ficha em 360×800); se H3 não tiver captura real, a seção **não existe** — nunca ilustração, mock ou promessa.
5. **Pós-cadastro = `/campanhas` vazia com dois caminhos.** Conta que confirmou o e-mail cai em `/campanhas` (`Minhas campanhas` → **«Nenhuma campanha ainda»** + «Peça um convite ao seu mestre ou crie a sua.»): **(A) [Criar minha primeira campanha]** (primário; mini passo a passo de 3 linhas; abre o diálogo só-nome que já existe; cria → `/c/:id/mesa` com «Próximo passo»; vira mestre daquela campanha) e **(B) [Tenho um convite]** (secundário expansível; explica que o convite chega no e-mail; campo «Cole o link do convite» → abre `/convite/<token>`). «Importar campanha» segue como terciário.
6. **Contas só-jogadora e mista.** Só-jogadora (≥ 1 mesa como jogador, nenhuma própria) vê a lista dela + bloco compacto **«Nenhuma campanha sua ainda»** + «Peça um convite ao seu mestre ou crie a sua.» + [Criar campanha]. Mista (mestre numa, jogadora noutra) vê **as duas** na mesma lista, com o papel de cada cartão; sem seção obrigatória e sem rótulo global. Quem entra por convite continua caindo direto na Mesa.
7. **Setup aposentado de vez.** `/setup` e `/primeiro-acesso` deixam de ter tela e formulário: **0 contas → `/criar-conta`**, **≥ 1 conta → `/entrar`**, com `replace` (Back não volta). `setupRequired` deixa de bloquear `/`, `/criar-conta`, `/entrar`, `/esqueci-senha`. A **primeira conta** nasce pelo cadastro comum (AV-02 → link 24 h → AV-06 → `/campanhas` vazia) e só vira mestre **quando cria a primeira campanha**. Somem os textos «Sua mesa começa aqui», «conta de mestre», «Criar conta de mestre», «Primeiro acesso · 0 usuários» e o `?motivo=configurada`.
8. **Estados e acessibilidade desde o rascunho.** 360×800 primeiro (h1 e os dois CTAs na dobra; topo de [Criar conta] < 400 px), 1280×720 com hero em 2 colunas e tudo acima da dobra; alvos ≥ 44 px (ações ≥ 48); skip-link; `h1` único; um `h2` por seção; foco visível 2 px; teclado completo; dois temas **só com tokens** «Vela e tinta»; sem animação automática; `prefers-reduced-motion`; boot/offline/erro desenhados (landing abre offline; «criar/entrar precisam de internet»).

**O que fica de fora (cortes):** preços/assinatura/planos, blog/notícias, formulário de contato, newsletter, depoimentos/prova social numérica, contagem de usuários, app stores, links sociais, vídeo, animação de dados, mapa/grade, voz/vídeo, 3D, push, PDF, level-up assistido, multissistema, tradução do SRD, captcha, seletor de idioma, cookie banner (não há cookies de rastreio), rota `/cadastrar`. Detalhe em `02-analysis\01-mapa… §7`.

**O que muda para os próximos cards**
- **H2 (UI):** desenhar L-01…L-05 em 360×800 primeiro, 2 temas: landing (hero, prova, 4 blocos, fecho, rodapé), `/campanhas` vazia (2 caminhos + estado expandido/erro do link), só-jogadora, mista. Reusa `PublicShell`, `BotaoTema`, `Dialogo`, botões C1, `Vazio`/cartão, alerta; a landing é composição nova (sem componente de terceiros). Tokens existentes; se faltar um tamanho de seção, criar token nomeado (H2 decide).
- **H3 (artefatos + `ux\08`):** criar **L-01…L-05** em wireframes/mockups/protótipo; **incorporar LA-01…LA-40 como AC-213…AC-252**; **emendar AC-052** (setup substituído), **AC-036** (passo 1 = convidar pelo e-mail), **AC-037** (vazios de campanhas), **AC-053** (login sem `?motivo=configurada`; marca → `/`), **AC-054…** (nota de que `/entrar` não fala mais em «mesa configurada»); deltas em `ux\03` (§2.1 diagrama/rotas, §3.7, §8.1, §9.3) e `ux\13` (regra 1 do roteador — U1 §2.3 — deixa de valer); `ux\02` J01/J02 (primeiro acesso → primeira conta).
- **U4 (spec):** rota pública `/` = landing; `/` → redirect logado (0/1/2+ campanhas); redirects de `/setup` e `/primeiro-acesso`; `setupRequired` deixa de gatear as rotas de auth; `POST /api/auth/setup` **não é mais chamado pelo cliente** (retirar ou manter só como bootstrap interno — DL-03); `/campanhas` vazia sem mudança de API (o link colado só navega; a prévia resolve); `GET /api/auth/me` continua sem papel global (confirmar); manifest `start_url` permanece `/`. **Nada de API nova obrigatória** — se U4 quiser, `GET /api/auth/status` pode deixar de expor `setupRequired` para o cliente (DL-03).

**Decisões abertas para o dono (mínimas, cada uma com recomendação — `07-decisoes-abertas.md`):**
- **DL-01** rota do cadastro: manter `/criar-conta` (recomendo) × criar `/cadastrar` como alias · **DL-02** primeira conta num servidor sem provedor de e-mail ativo: exigir o provedor (recomendo) × ativação imediata só com 0 contas · **DL-03** destino de `POST /api/auth/setup` (retirar do cliente agora; manter rota interna até o Resend estar no ar — recomendo) · **DL-04** logado em `/`: 1 campanha ativa → Mesa direto (recomendo) × sempre `/campanhas` · **DL-05** prova visual: capturas reais (recomendo) × landing só tipográfica. **DL-02 e DL-04 bloqueiam o U4** se o dono não aceitar a recomendação.

**Confiança e limites:** análise de arquivos, código e ADRs deste repo (evidência `arquivo:linha` em `03-dossiers\01-fontes-lidas.md`); **não** verificado: teste de 5 s com pessoas (LA-09 é `[NV]`), leitor de tela real, iOS/TalkBack, LCP/tempos reais, capturas reais (dependem de H3/U5), entregabilidade de e-mail (G1), redirecionamentos HTTP reais (`/setup` no app SPA é redirect de cliente).

SOURCES (NAVEGAÇÃO — CAMADA 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Modelo de papéis, 5 telas/estados, rotas/redirects, deltas e cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\02-fluxos-e-estados.md
 -> F-01…F-10, matrizes de estado e regras de roteamento
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\03-copy-pt-br.md
 -> Copy PT-BR final da landing, da /campanhas vazia e dos convites
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> ~5 s, estruturas ASCII 360→1280, foco, atributos, alvos, aria, tema
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\05-heuristicas-e-riscos.md
 -> 10 heurísticas aplicadas, riscos e o que se evita
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-01…LA-40 (tela, método, esperado) — base do H3 e do U6
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\07-decisoes-abertas.md
 -> DL-01…DL-07 para o dono, com recomendação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\08-handoff-h2-h3-u4.md
 -> O que H2, H3, U4 e U5/U6 consomem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\01-fontes-lidas.md
 -> Evidência bruta `arquivo:linha` de tudo que foi lido
