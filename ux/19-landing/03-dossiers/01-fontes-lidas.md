# 01 · Fontes lidas — evidência bruta (`arquivo:linha`)

- **Card:** H1 · **Data:** 2026-12-30
- **Regra:** só este repo (`C:\Users\jonna\Documents\mestral-rpg-ui-driven`). Nada de `web\` do original. Tudo que foi lido para decidir está abaixo, com o trecho que importa.

## 1 · Código do app (somente leitura)

| Arquivo | Linhas | O que foi lido / por que importa |
|---|---|---|
| `app\web\src\router.js` | `:4-15` | lista `ROTAS` — `/` + `/primeiro-acesso` + `/entrar` + `/convite/:token` + legais |
| `app\web\src\router.js` | `:41` | `!seg.length` → `nome='raiz'`, `path='/'` |
| `app\web\src\router.js` | `:54` | `/primeiro-acesso` → `nome='primeiro-acesso'` (rota do protótipo) |
| `app\web\src\router.js` | `:83-98` | `checarAcesso`: `raiz` → `setupRequired ? '/primeiro-acesso' : (!user ? '/entrar' : '/campanhas')`; `primeiro-acesso` sem setup → `/entrar?motivo=configurada`; lista `publicas` |
| `app\web\src\App.jsx` | `:132-138` | `checarAcesso` chamado com `{setupRequired, user, campanhas}`; `auth.carregando` → `null`; `:136` projeta `(auth.campanhas \|\| []).map((c) => ({ id: c.id, role: c.role }))` — **sem `status`** (delta REV3-01) |
| `app\web\src\router.js` | `:83-84` | comentário do contrato: `campanhas: [{id, role}]` (sem `status`) — delta REV3-01 |
| `app\web\src\context\AuthContext.jsx` | `:45-76` | `iniciar`: `/api/auth/status` → `/api/auth/me` → `/api/campaigns`; **sem timeout**; erro offline com `lerSessaoLocal()` reabre sessão em cache (`:63-72`) — base de REV3-02(2) e REV3-03 |
| `app\web\src\screens\Publicas.jsx` | `:504-508` | `Campanhas.carregar()` → `auth.carregarCampanhas()` sem timeout (`carregando`/`erro`) — teto de 10 s (LA-15) |
| `app\server\src\routes\campaigns.route.js` | `:110, :122` | `GET /api/campaigns` devolve `role` e `status` por campanha — base de REV3-01 |
| `app\web\src\App.jsx` | `:154-162` | mapa de títulos: `raiz: ''` → `document.title = 'Mestral RPG'` |
| `app\web\src\App.jsx` | `:172-179` | boot: `<div className="app app--publica" aria-busy="true">` com esqueleto «Carregando o Mestral» |
| `app\web\src\App.jsx` | `:180-182` | `auth.erro && rota.nome === 'raiz'` → renderiza `<PrimeiroAcesso />` (o que LA-14 proíbe) |
| `app\web\src\App.jsx` | `:184-206` | `switch (rota.nome)`: `raiz` → `NaoEncontrada`; `primeiro-acesso` → `PrimeiroAcesso`; `entrar` → `Entrar`; etc. |
| `app\web\src\screens\Publicas.jsx` | `:22-29` | `NaoEncontrada` (botão «Ir para Minhas campanhas») |
| `app\web\src\screens\Publicas.jsx` | `:32-86` | `PrimeiroAcesso` — kicker «Primeiro acesso · 0 usuários» (`:67`), `h1` «Sua mesa começa aqui» (`:68`), texto «crie a conta de mestre» (`:70`), botão «Criar conta de mestre» (`:82`), «Já tem uma mesa configurada? Entrar.» (`:83`) |
| `app\web\src\screens\Publicas.jsx` | `:88-152` | `Entrar` — `motivo=configurada` → «A mesa já está configurada. Entre com a sua conta.» (`:101-102`); `autoFocus` no e-mail (`:136`); link «Trocar senha» (`:143`); `:151` «A mesa ainda não foi configurada. Criar a conta de mestre.» (legado) |
| `app\web\src\screens\Publicas.jsx` | `:492-611` | `Campanhas` — estado vazio atual (`:540-551`): `<Vazio titulo="Sua mesa ainda não tem campanhas" texto="Crie a primeira campanha — só o nome basta. O resto já vem posto: D&D 5e 2024, ativo, você como mestre.">` + [Criar campanha] + [Importar campanha] (`:545-547`); lista com `role === 'gm' ? 'Mestre' : 'Jogador'` por cartão (`:571`); diálogo «Criar campanha» com «…com você como **mestre**.» (`:596`) e campo Nome `maxLength=120` (`:600-602`); conta/cartão de sair (`:581-589`) |
| `app\web\src\components\Shells.jsx` | `:17-31` | `BotaoTema` (44 px, `aria-label` «Mudar para o tema claro/escuro») |
| `app\web\src\components\Shells.jsx` | `:33-51` | `PublicShell` — skip-link (`:37`), marca → `auth.user ? '/campanhas' : '/'` com `aria-label="Mestral — início"` (`:39`), `BotaoTema`, `<main id="conteudo">` |
| `app\web\index.html` | `:1-22` | `lang="pt-BR"` (`:2`), `color-scheme: dark light` (`:6`), `theme-color #12100d` (`:7`), `<title>Mestral RPG</title>` (`:8`), description (`:9`), manifest (`:10`), `tema.js` no head (`:20`), sem fonte externa |
| `app\web\index.html` | `:62-68` | `#splash` C23 (irmão do app, `role="status"`, «Abrindo o Mestral…») — citado por F-01/MED-BOOT (REV3-02(3)) |
| `app\web\public\manifest.webmanifest` | `:2-8` | `name: "Mestral RPG"`, `short_name: "Mestral"`, `start_url: "/"` |
| `app\web\src\screens\Legais.jsx` | `:28` | link [Licença e créditos] |
| `app\web\src\screens\Legais.jsx` | `:149-150` | Termos §4 — SRD 5.2.1, © Wizards, CC BY 4.0; «O Mestral **não é afiliado, patrocinado nem endossado pela Wizards of the Coast**»; marcas |
| `app\web\src\screens\Legais.jsx` | `:135` | Termos — «mesa online de D&D 5e 2024 em português do Brasil: feed ao vivo, fichas, rolagens, combate, caderno e biblioteca, com catálogo … SRD 5.2.1» |
| `app\server\src\routes\invites.route.js` | `:89-96` | criação do convite: `token = randomBytes(32).toString('base64url')` (43 chars), hash no banco |
| `app\server\src\routes\invites.route.js` | `:137-145` | `GET /api/invites/:token` — prévia; `404 invite_invalid` único |
| `app\server\src\routes\invites.route.js` | `:147-192` | `POST /api/invites/:token/accept` — cria conta e devolve sessão (`:192`) |
| `app\server\src\routes\catalog.route.js` | `:35` | `GET /api/catalog/search` com `preHandler: auth` (catálogo exige login → landing não consulta) |
| `app\server\src\catalog-snapshot.js` | `:3, :84` | snapshot SRD 5.2.1 (`srd-5.2.1.json`) |
| `app\server\src\catalog.js` | `:264, :273, :287` | tipos `spells`, `monsters`, `conditions` etc. (14 tipos no manifesto) |
| `docs\api\referencia.md` | `:29` | `POST /api/auth/setup` — pública + Origin; `{email, name, password}` → `201`; `409 setup_closed` |
| `docs\operacao\dominio.md` | `:12-15` | canônico `https://mestral-rpg.com.br` (apex), `www` → 301, alias técnico do Fly (não citar como URL do app) |
| `docs\operacao\dominio.md` | `:49` | «E-mail (MX/SPF/DKIM/DMARC) NÃO entra aqui. Serão definidos nos cards de e-mail (Resend…)» |

## 2 · Documentos de UX lidos (somente leitura)

| Arquivo | Linhas | O que foi lido |
|---|---|---|
| `ux\01-pesquisa.md` | `:8-13` | personas Rafaela (mestra, 34), Léo (jogador, 22), Nina (visitante do convite, 29) |
| `ux\01-pesquisa.md` | `:16-34` | trabalhos (jobs) e jornadas |
| `ux\01-pesquisa.md` | `:36-50` | 13 princípios (celular primeiro, uma tela um propósito, vazio que ensina, servidor é a verdade, privado por padrão, linguagem de mesa, tudo sem rede externa) |
| `ux\01-pesquisa.md` | `:52-60` | anti-metas — inclui «Cadastro antes do valor: o convite tem prévia pública» (`:56`) |
| `ux\01-pesquisa.md` | `:62-93` | cortes ratificados (sem mapa, voz, 3D, push, PDF, level-up, tradução do SRD etc.) |
| `ux\03-arquitetura-informacao.md` | `:106-171` | §2.1 diagrama da raiz e tabela de rotas públicas (Auth v2: `/entrar`, `/criar-conta`, …, `/primeiro-acesso`) |
| `ux\03-arquitetura-informacao.md` | `:423-441` | §7 rotas de entrada por papel (inclui «Primeiro acesso do mestre (0 usuários)» e «Jogador (retorno) … sempre abre na Mesa») |
| `ux\03-arquitetura-informacao.md` | `:448-470` | §8.1 estados de entrada (tabela por tela; `/campanhas` vazia; `/primeiro-acesso`) |
| `ux\03-arquitetura-informacao.md` | `:550-677` | §9 comportamento 360/1280; §9.3 entender em ~5 s (`:654`) |
| `ux\05-design-system\index.html` | `:7, :29-60` | «Vela e tinta»; tokens do escuro (`--cor-fundo #12100d`, `--cor-texto #f2e8d5`, `--cor-primaria #f0b24a`…) |
| `ux\05-design-system\index.html` | `:175-205` | tokens do claro (`--cor-fundo #ece3d0`, `--cor-texto #1f180e`, `--cor-primaria #82540a`…) |
| `ux\05-design-system\index.html` | `:1077-1078` | C23 — marca e splash; «a geometria é o hexágono do sprite `#i-dado` — nada é redesenhado» |
| `ux\05-design-system\index.html` | `:1885` | `<symbol id="i-dado" viewBox="0 0 24 24">` (3 paths) |
| `ux\05-design-system\index.html` | `:1925-1926` | índice de componentes (C22 tema, C23 marca/splash, C24–C32 auth, C33–C41 exclusão, C42–C50 convite) |
| `ux\09-revisao-critica.md` | `:15-31` | «menos é mais» aprovado; cortes reais; acúmulos; anti-padrões |
| `ux\12-splashscreen.md` | `§1` | símbolo `#i-dado` + «Mestral», sem subtítulo; splash 1× por sessão; 1,2 s; não bloqueia; dois temas |
| `ux\13-auth-ux\01-summary\resumo-ux.md` | `:1-30` | Auth v2: 10 telas AV-01…AV-10, `/criar-conta`, cadastro uniforme 202 + ativação por e-mail 24 h, Google redirect |
| `ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md` | `:24-52` | AV-01…AV-10; rotas que não mudam; ajuste do roteador (`setupRequired:true` → só `/primeiro-acesso`) |
| `ux\13-auth-ux\02-analysis\03-copy-pt-br.md` | `:1-110` | vocabulário fixo e literais de AV-01/AV-02/AV-03 |
| `ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md` | `:33-66` | AX-16 (Google), AX-22 (senha), AX-23 (uniforme), AX-33 (setup), AX-35 (copy) |
| `ux\14-auth-ui\00-index.md` | `:1-40` | UI do Auth v2 (10 telas, 42 estados, 84 quadros); mock `AV-01` com marca → `/` |
| `ux\17-invite-email\01-summary\resumo-ux.md` | `:1-30` | G1: IV-01…IV-06 + IV-E1; link do e-mail `https://mestral-rpg.com.br/convite/<token>` |
| `ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md` | `:60-90` | mapa de IV-01…IV-06; prévia (0 campos), aceite AV-09, «não vale mais» 404 único |
| `ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md` | `:14-88` | IV-01…IV-34, grupos e matriz; base de AC-179…AC-212 |
| `ux\18-invite-email-ui\01-summary\resumo-ui.md` | `:1-40` | G2: 9 componentes C42–C50, 1 token novo, medidas AA/alvos |
| `ux\08-criterios-aceite.md` | `:24, :27` | índice (AC-107…142 auth, 143…178 exclusão, 179…212 convite) e prioridades |
| `ux\08-criterios-aceite.md` | `:109-125` | AC-001 (360 sem rolagem), AC-014 (Esc/overlay) |
| `ux\08-criterios-aceite.md` | `:155-158` | AC-035 apontamento, AC-036 cartão «Próximo passo», AC-037 vazio que ensina, AC-038 sem beco |
| `ux\08-criterios-aceite.md` | `:167, :190-200` | AC-044 (nada vaza), AC-052 (setup do mestre — a emendar), AC-053 (login), AC-054/055/056 |
| `ux\08-criterios-aceite.md` | `:178` | AC-106 splash (símbolo + «Mestral») |
| `ux\08-criterios-aceite.md` | `:253, :329-389` | AC-137 (aceite convite), seção 2.1.3 AC-179…AC-212 |
| `ux\08-criterios-aceite.md` | `:453, :487, :495-497, :615-618` | AC-099 reformado; roteiro P-07, P-10…P-12, P-72/P-73 |
| `ux\00-inventario-funcional.md` | `:24-46` | 14 tipos de catálogo; 1.326 registros (339 magias, 341 monstros, 277 itens mágicos, 182 equipamentos, …) |
| `ux\00-inventario-funcional.md` | `:417-430` | §5.4 catálogo (busca, resumo por tipo, cópia de monstro para NPC) |
| `ux\00-inventario-funcional.md` | `:455` | service worker: cache de `GET /api/campaigns` e `…/{id}/…` (exceto invites/export), catálogo não cacheado |
| `ux\00-inventario-funcional.md` | `:464` | `/api/catalog/license` — SRD 5.2.1, texto em inglês mantido, CC BY 4.0 |
| `decisoes\ADR-0005-cortes-menos-e-mais.md` | `:28-29, :38-41` | padrões sensatos (criar campanha = só nome + «você mestre»; convite com papel jogador); 24 cortes ratificados; como o corte aparece na tela |
| `decisoes\ADR-0006-direcao-visual.md` | `:1, :48, :76` | «Vela e tinta»; «nada de gradiente de marca, vidro fosco, neon, sombra colorida ou animação de dado» |
| `decisoes\ADR-0009-tema-claro.md` | `:20-28` | tema claro = sobrescrita de tokens; aplicação antes do paint (`localStorage.mestral.tema`); C22 |
| `decisoes\ADR-0011-sessao-auth.md` | `:20` | cookie/senha; `setup` só com 0 usuários, em transação imediata |
| `decisoes\ADR-0011-sessao-auth.md` | `:21` | «o reset delegado violava a fronteira de conta (papel por campanha, conta global)» |
| `decisoes\ADR-0011-sessao-auth.md` | `:30` | papéis fixos `gm`/`player` (por campanha) |
| `decisoes\ADR-0011-sessao-auth.md` | `:31` | CSP `default-src 'self'` |
| `decisoes\ADR-0012-aceite-convite-conta-existente.md` | `:18-25` | `/join`; `alreadyMember`; `accept` mantido; prévia inalterada; fluxo sem sessão idêntico |
| `app\web\index.html` / `README.md` | `:7-24` / `:8-14` | estado atual: produção em Fly; README cita o alias técnico do Fly (o DV fará a varredura de docs; aqui vale o canônico) |

## 3 · Não lido (proibido) e não alterado

- **Não lido:** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`; designs anteriores; `docs\plano\`; `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `ux\13`, `ux\17`, `decisoes\`, `app\`, `docs\` (só leitura). Único lugar escrito: `ux\19-landing\` e o commit de documentação.

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\02-estado-atual-e-rotas.md
 -> Os trechos de código que este dossiê cita, reproduzidos com contexto
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> ADRs e critérios citados, com o que cada um impõe a H1
