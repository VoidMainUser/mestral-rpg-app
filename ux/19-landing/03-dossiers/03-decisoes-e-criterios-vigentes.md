# 03 · Decisões e critérios vigentes citados (o que o H1 herda e o que ele supera)

- **Card:** H1 · **Data:** 2026-12-30
- **Regra:** só o que já está decidido/escrito no repo; onde o H1 muda uma regra anterior, o texto diz **explicitamente** «superado por H1» e o que o H3 deve emendar.

## 1 · ADRs

| Fonte | O que diz (literal/resumo) | Efeito no H1 |
|---|---|---|
| `decisoes\ADR-0005-cortes-menos-e-mais.md:28-29` | «Criar campanha: sistema `dnd5e-2024`, status ativo, **você mestre** — só o nome»; «Convite: validade 72 h, papel jogador; link mostrado uma vez com Copiar» | Criar campanha continua só-nome e «você mestre» — por **campanha** (o H1 troca a frase do diálogo para «mestre **dela**»). O item do convite foi superado pelo G1/G2 (convite por e-mail); nada do H1 mexe no convite. |
| `decisoes\ADR-0005-cortes-menos-e-mais.md:38-41` | 24 cortes ratificados; «a ausência é silenciosa onde o servidor não tem o conceito…» | Os cortes do §7 de `01-mapa…` seguem a mesma política; nada de «em breve» nem promessa de mapa/voz. |
| `decisoes\ADR-0006-direcao-visual.md:1, :48, :76` | «Vela e tinta»: caderno à luz de vela, âmbar de chama, serifa de livro; «nada de gradiente de marca, vidro fosco, neon, sombra colorida ou animação de dado» | A landing usa só a direção e os tokens existentes; **sem** glow/gradiente/ilustração/animação de dado (H2). |
| `decisoes\ADR-0009-tema-claro.md:20-28` | Tema claro = sobrescrita dos mesmos tokens; aplicação **antes do primeiro paint** via `localStorage.mestral.tema`; controle C22 | A landing nasce no tema certo (LA-16); o botão de tema da landing é o `BotaoTema`/padrão herdado. |
| `decisoes\ADR-0011-sessao-auth.md:20` | Senhas Argon2id 10–200; `setup` só com 0 usuários, em transação imediata; login 5/min por `ip:email` | O `setup` como **tela** é aposentado (LA-30); o endpoint/limites não são escopo do H1. |
| `decisoes\ADR-0011-sessao-auth.md:21` | «o reset delegado violava a **fronteira de conta** (papel por campanha, conta global)» | Reforça a regra do H1: conta é global sem papel; papel é por campanha. |
| `decisoes\ADR-0011-sessao-auth.md:30` | «papéis fixos `gm`/`player`» na autorização | Lido como **por campanha** (`campaign_members.role`) — é o que o H1 ratifica. |
| `decisoes\ADR-0011-sessao-auth.md:31` | CSP `default-src 'self'`; sem `unsafe-eval` | A landing não carrega fonte/script/imagem de terceiros (LA-08/LA-17). |
| `decisoes\ADR-0012-aceite-convite-conta-existente.md:18-25` | `/join` para conta existente; `accept` mantido; prévia inalterada; `404 invite_invalid` | Preservado integralmente; F-04/F-10 não mudam o convite. |

## 2 · Pesquisa, arquitetura e revisão

| Fonte | O que diz | Efeito no H1 |
|---|---|---|
| `ux\01-pesquisa.md:8-13` | Personas: Rafaela (mestra, 34), Léo (jogador, 22), Nina (visitante do convite, 29) | Landing fala com os três: Rafaela/Léo já têm conta → [Entrar]; Nina vem do e-mail → prévia (não passa pela landing); quem não conhece → [Criar conta]. |
| `ux\01-pesquisa.md:36-50` | Princípios: celular primeiro; uma tela um propósito; vazio que ensina; servidor é a verdade; privado por padrão; linguagem de mesa; tudo sem rede externa | LA-02/LA-03 (360 primeiro), L-02 (vazio que ensina), LA-17 (sem terceiros), LA-37 (linguagem de mesa). |
| `ux\01-pesquisa.md:56` | Anti-meta: «**Cadastro antes do valor**: o convite tem prévia pública» | A landing não pede nada para mostrar o que é; o convite mantém prévia sem conta; a linha do convite manda ao e-mail. |
| `ux\01-pesquisa.md:62-93` | 24 cortes (sem mapa/grade, voz/vídeo, 3D, push, PDF, level-up, tradução do SRD…) | Lista fechada de promessas permitidas na landing (LA-04). |
| `ux\03-arquitetura-informacao.md:106-171` | Rotas públicas do Auth v2 (AV-01…AV-10); `/primeiro-acesso` = «Setup do 1º mestre» | O H1 **substitui** `/primeiro-acesso` por redirect (LA-30) e troca a entrada `/` → `/entrar` por `/` → landing/redirect. H3 atualiza. |
| `ux\03-arquitetura-informacao.md:423-441` | §7: «Jogador (retorno) … sempre abre na Mesa»; «Primeiro acesso do mestre (0 usuários) … `/primeiro-acesso`» | A regra «retorno abre na Mesa» informa DL-04 (1 campanha ativa → Mesa); a linha do «Primeiro acesso do mestre» é superada (H3 emenda). |
| `ux\03-arquitetura-informacao.md:448-470` | §8.1 estados de entrada; `/campanhas` vazia com «Sua mesa ainda não tem campanhas»; `/primeiro-acesso` | Deltas de estado em `01-mapa…` §5; H3 emenda a tabela. |
| `ux\03-arquitetura-informacao.md:654` | §9.3 «Entender em ~5 segundos: título / estado / ação principal» | Base de LA-02/LA-09. |
| `ux\09-revisao-critica.md:15-31` | «Menos é mais» aprovado com ressalvas; acúmulos; controle raro; anti-padrões | Landing curta (hero+4 blocos+fecho), sem seções de vaidade; `/campanhas` vazia com dois blocos e um terciário. |
| `ux\12-splashscreen.md:§1` | Símbolo = `#i-dado` existente + wordmark «Mestral»; **sem subtítulo «RPG»** no lockup; splash 1×/sessão ≤ 1,2 s, não bloqueia | A **marca** no cabeçalho continua «Mestral» (lockup existente); o `h1` da landing é «Mestral RPG» (texto, não lockup) — como pedido. A landing aparece depois do splash, sem mudança no splash (AC-106). |
| `ux\05-design-system\index.html` | Tokens «Vela e tinta» (escuro/claro), `#i-dado`, C23, C22, C24–C32, C42–C50; pares AA medidos | H2 reusa e mede; nada de hex novo. |

## 3 · Critérios de aceite vigentes que tocam o H1 (`ux\08-criterios-aceite.md`)

| AC | O que exige hoje | Relação com o H1 |
|---|---|---|
| **AC-001** (`:109`) | 360×800 sem rolagem horizontal em todas as rotas | Vale para L-01…L-05 (LA-02, LA-39). |
| **AC-023** (`:137`) | Sem recurso externo (roda offline) | Vale para L-01 (LA-08/LA-13/LA-17: zero origem externa). |
| **AC-027** (`:144`) | Tema aplicado antes do paint (sem flash) | Vale para L-01…L-05 (LA-16, LA-38). |
| **AC-029** (`:146`) | Alvos ≥ 44 px nos dois temas | Vale para L-01…L-05 (LA-02, LA-35, LA-36). |
| **AC-035** (`:155`) | Apontamento de 1º uso (só nas abas) | Não muda (landing/público não tem apontamento). |
| **AC-036** (`:156`) | Cartão «Próximo passo»: passo 1 «Gerar link de convite» | G3 já emendou o passo 1 para **[Convidar jogadores]** (IV-01/AC-179); H3 soma a nota de que o passo 2/3 seguem iguais e que a criação da campanha leva ao cartão. |
| **AC-037** (`:157`) | «Vazio que ensina» em toda lista vazia | O vazio de `/campanhas` passa a ser L-02/L-04 (dois caminhos + bloco da só-jogadora); H3 anota. |
| **AC-038** (`:158`) | Nenhum fluxo crítico tem beco | L-02/L-03/L-04 têm saída (criar, colar link, importar, abrir mesa); `/setup` redireciona para algo útil (LA-30). |
| **AC-044** (`:167`) | Visitante do convite não vê conteúdo da mesa | Inalterado; a landing não mostra dado de campanha (é estática). |
| **AC-052** (`:190`) | **Setup do 1º mestre** (`/primeiro-acesso`, botão «Criar conta de mestre», `?motivo=configurada`) | **Superado pelo H1**: não existe mais tela de setup; a 1ª conta nasce no cadastro (AV-02) e não é «mestre». H3 **substitui** AC-052 por LA-30…LA-32. |
| **AC-053** (`:191`) | Login com saídas do Auth v2 | Ganha nota: **sem** `?motivo=configurada`; a marca do topo leva a `/` (landing). O resto (botões, erros, offline) fica. |
| **AC-054…AC-056** | Reset/convite | AC-054 já substituído (U3); AC-055/056 ampliados pelo G3; o H1 não mexe no convite. |
| **AC-060** (`:395`) | Importar campanha (importador vira mestre, dedupe) | Preservado; o atalho [Importar campanha] continua na `/campanhas` (vazia como terciário). |
| **AC-099** (`:453`) | Convites (reformado pelo G3) | Inalterado. |
| **AC-106** (`:178`) | Splash (símbolo + «Mestral», 1×/sessão ≤ 1,2 s) | Inalterado; a landing aparece **depois** do splash. |
| **AC-137** (`:253`) | Aceite de convite com Google/conta existente | Inalterado (F-04/F-10 e LA-29/LA-40). |
| **AC-179…AC-212** (`:329-389`) | Convite por e-mail (G1/G3) | Inalterados; o H1 só adiciona o caminho «colar o link» na `/campanhas` vazia. |

**Numeração livre para o H3:** os critérios novos entram como **AC-213…AC-252** (= LA-01…LA-40).

## 4 · O que o H1 supera (para o H3 emendar, não apagar em silêncio)

| Regra anterior | Onde | O que o H1 decide |
|---|---|---|
| `/` roteia: 0 contas → `/primeiro-acesso`; sem sessão → `/entrar`; logado → `/campanhas` | `router.js:88-92`; `03:108-121`; `13\…\01:45-46` | `/` deslogado = **landing** (qualquer `setupRequired`); logado = Mesa (1 ativa) ou `/campanhas` — LA-01, LA-11, LA-12 |
| `/primeiro-acesso` (AV-08) = «setup do 1º mestre»; `setupRequired=true` → só ele alcançável | `13\…\01:48`; `03:164`; `AC-052` | **aposentado**: redirect → `/criar-conta` (0 contas) ou `/entrar` (≥ 1); `setupRequired` não gateia mais — LA-30, LA-33 |
| «A mesa já está configurada. Entre com a sua conta.» (`?motivo=configurada`) | `router.js:94`; `Publicas.jsx:101-102` | **removido** — LA-31 |
| Vazio de `/campanhas`: «Sua mesa ainda não tem campanhas» + «você como mestre» | `Publicas.jsx:545` | **substituído** por L-02/L-04 (sem papel global) — LA-18, LA-27 |
| `ux\03` §7 «Primeiro acesso do mestre (0 usuários) → `/primeiro-acesso`» | `03:430` | vira «Primeira conta → `/criar-conta` → `/campanhas` vazia (L-02) → criar campanha» — H3 emenda |
| `ux\03` §8.1 linha `/primeiro-acesso` e `/campanhas` vazia | `03:448-470` | H3 emenda com os estados de L-01/L-02/L-03 |
| `/` → `/entrar` no diagrama e na tabela de rotas públicas | `03:108-171` | H3 emenda: `/` = L-01 |

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\01-fontes-lidas.md
 -> Lista completa de fontes com linhas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> §5 (deltas) e §1 (modelo de papéis)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> Emendas propostas no ux\08 (AC-052, AC-053, AC-036, AC-037)
