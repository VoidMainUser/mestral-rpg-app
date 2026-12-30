# 08 · Handoff — o que H2, H3, U4 e U5/U6 consomem daqui

- **Card:** H1 · **Data:** 2026-12-30
- **Regra:** cada card seguinte lê só o que está apontado na sua linha; nada aqui substitui os arquivos de origem.

## 1 · H2 · UI (`ux\20-landing-ui`)

**Lê:** `03-copy-pt-br.md` (literais), `04-hierarquia-acessibilidade-360-1280.md` (estrutura, foco, atributos, alvos, temas), `01-mapa-telas-rotas-e-cortes.md` §4 (L-01…L-05), `02-fluxos-e-estados.md` §2 (estados).

**Entrega:**
- **5 telas/estados** em 360×800 primeiro e 1280×720 depois, **2 temas** (escuro padrão, claro):
  1. **L-01 landing** — hero (símbolo `#i-dado`, kicker, `h1` «Mestral RPG», 1 frase, **[Criar conta]** primário + **[Entrar]** secundário, linha do convite), prova visual (2 figuras, **só se houver captura real**), 4 blocos, fecho («Comece a sua mesa» + 2 CTAs), rodapé legal+crédito; estados boot/offline/erro de boot.
  2. **L-02 `/campanhas` vazia** — cartão «Nenhuma campanha ainda» + caminho A (3 passos + **[Criar minha primeira campanha]**) + caminho B (`h3` «Entrar por convite» + texto + **[Tenho um convite]**) + terciário importar.
  3. **L-03 convite colado** — painel aberto (campo, ajuda, **[Abrir convite]**, lembrete) + erro inline (vazio/formato); fechar pelo botão **ou por `Esc`** (foco volta ao botão [Tenho um convite] — H1, LA-21).
  4. **L-04 só-jogadora** — lista + bloco compacto «Nenhuma campanha sua ainda» + texto + [Criar campanha].
  5. **L-05 mista** — lista com «Mestre»/«Jogador» por cartão (sem bloco novo).
- **Reuso obrigatório:** `PublicShell` + `BotaoTema` (cabeçalho e tema), botões C1 (primário/secundário/terciário, 48/44), `Campo`/`Dialogo` existentes para o diálogo «Criar campanha» (delta só no texto: «…mestre **dela**.»), cartões/listas e `Vazio` do DS, padrões de foco/aria de `ux\13`/`ux\18`. **Sem** componente de terceiros, sem fonte externa, sem hex solto.
- **Tokens:** só os do DS «Vela e tinta». Se precisar de medida nova (ex.: largura da coluna da landing, tamanho do símbolo do hero), criar **token nomeado** no DS e listar no README — não repetir valores soltos.
- **Prova visual:** se capturas reais não estiverem disponíveis no H2, entregar a landing **sem** a seção «A mesa por dentro» e registrar a pendência para H3/U5 (nunca desenhar mockup fingindo de captura). Se estiverem, usar as legendas/`alt` de `03` §1.2.
- **Medições a entregar** (como em `ux\18\…\04`): topo de `h1`/1º alvo em 360×800 (< 400 px **sem faixa de estado**; < 520 px **com faixa** — LA-02), dobra em 1280×720, contraste de nós de texto e pares de UI nos 2 temas (0 falhas AA), alvos < 44 px (0), ações < 48 px (0), overflow horizontal (0), foco/teclado (ordem de `04` §3), tema antes do paint.
- **Fora do H2:** implementar no app, alterar `ux\04…08`, copy nova (a copy é `03`), capturar telas do app (H3/U5), textos legais.

## 2 · H3 · artefatos (`ux\04…08`) + nota de evidência

**Lê:** `06-criterios-aceite-la.md`, `02-fluxos-e-estados.md`, `03-copy-pt-br.md`, `04-hierarquia…`, `01-mapa…` §5–6, `03-dossiers\02-estado-atual-e-rotas.md`.

**Entrega:**
- **Wireframes (`ux\04`):** L-01…L-05 nos 2 viewports, com anotação de ~5 s, foco, estados e alvos; grupo novo (ex.: «Landing e entrada», antes de E1/AV). Rota aposentada documentada como nota (não como tela).
- **Design system (`ux\05`):** o que o H2 criar (tokens/componentes novos, se houver) registrado; reuso de C1/C2/C23/C24–C32/C42–C50.
- **Mockups (`ux\06`):** L-01…L-05 (estados-chave: landing padrão/offline/erro de boot; campanhas vazia/convite aberto/erro/carregando/erro/offline; só-jogadora; mista) em 360×800 e 1280×720, escuro+claro.
- **Protótipo (`ux\07`):** rotas `/` (landing ↔ app conforme sessão simulada), `/campanhas` vazia com o diálogo de criar, o campo de colar link e o estado só-jogadora/mista (atores Demo); redirect de `/setup`/`/primeiro-acesso`; passos de roteiro novos (sugestão P-74…P-77: landing, onboarding da 1ª campanha, convite colado, só-jogadora/mista, setup aposentado).
- **`ux\08`:** incorporar **LA-01…LA-40 como AC-213…AC-252** (27 P0, 13 P1); **emendas**: AC-052 substituído (LA-30…LA-32), AC-053 nota (sem `?motivo=configurada`, marca → `/`), AC-036 nota (já G3), AC-037 nota (vazio de campanhas), AC-001/AC-023/AC-027/AC-029 valem para L-01…L-05; **seção 2.1.4** (ou posição equivalente) com o grupo Landing/papéis; rastreio LA→AC→onde prova.
- **`ux\03`:** §2.1 (diagrama: `/` → landing/redirect; `/setup` e `/primeiro-acesso` aposentadas), tabela de rotas públicas, §3.7 (linha «Primeira conta» no lugar de «Primeiro acesso do mestre»; `/campanhas` vazia com dois caminhos), §8.1 (estados de `/`, `/campanhas` e rotas legadas), §9.3 (novo primeiro passo: landing). **`ux\02`** J01/J02: primeiro acesso vira cadastro → `/campanhas` vazia → criar campanha.
- **Evidência:** `evidencia\pos-fase-b\landing-artefatos.md` (como em G3) com medições das telas novas.
- **Prova visual real:** capturar as telas reais do app (Mesa e Ficha em 360×800) se forem usadas; se não, registrar que a seção fica fora (LA-10).

## 3 · U4 · spec técnica (o que precisa ser decidido/escrito)

**Lê:** `01-mapa…` §1–3, §6; `02-fluxos…` §0–1, §4–6; `03-copy…` §6; `03-dossiers\02-estado-atual-e-rotas.md`; `06-criterios…`; `07-decisoes-abertas.md`.

**Itens de contrato:**
1. **Rota `/`:** pública; sem sessão renderiza a landing (L-01) em qualquer `setupRequired`; com sessão → redirect contando **campanhas ativas** (`status !== 'archived'`): 0 ou ≥ 2 ativas → `/campanhas`; **exatamente 1 ativa → `/c/<idDaAtiva>/mesa`** (mesmo com arquivadas ao lado). `replace` em ambos. **Contrato (REV3-01):** `checarAcesso` recebe `campanhas: [{id, role, status}]` — `App.jsx:136` hoje projeta só `{id, role}` e `router.js:83-84` documenta `{id, role}`; a projeção e o comentário passam a incluir `status`.
2. **`/setup` e `/primeiro-acesso`:** rota aposentada no roteador (não renderiza componente): `setupRequired=true` → `/criar-conta`; senão → `/entrar`; `replace`; sem query preservada.
3. **`setupRequired`:** deixa de gatear `/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email`, Google start; permanece só para o redirect de `/setup` (ou o que o U4 definir para distinguir 0 contas).
4. **`POST /api/auth/setup`:** cliente nunca chama; manter/retirar conforme **DL-03** (recomendação: manter interno até o e-mail estar no ar e então retirar). Remover `?motivo=configurada` do contrato de `/entrar` (ou ignorá-lo).
5. **Auth v2:** confirmar as rotas já especificadas em `ux\13` (`/criar-conta`, `/criar-conta/enviado`, `/confirmar-email`, `/esqueci-senha*`, `/redefinir-senha`, `/trocar-senha`, Google, Resend) — são pressuposto de LA-32/LA-40 e de F-01/F-09.
6. **`GET /api/campaigns`:** mantém `role` e **`status`** por campanha (`campaigns.route.js:110,122`); o cliente deriva 0/1/≥2 **ativas**, só-jogadora, mista. **Confirmar que `GET /api/auth/me` não expõe (e não vai expor) papel global.**
7. **Convite colado:** nenhuma API nova — o campo só valida formato localmente e navega para `/convite/<token>`; a prévia existente (`GET /api/invites/:token`) é quem decide.
8. **`manifest.webmanifest`:** `start_url: "/"` mantido; `name`/`short_name` mantidos.
9. **Meta/SEO:** `index.html` estático pode manter o título/descrição atuais (a landing define `document.title` e o `meta description`/`canonical` dinamicamente ou no HTML); se houver prerender/estático, usar os literais de `03` §1.1. **Sem** `og:image` sem captura real; **sem** o alias técnico do Fly. **`theme-color`:** `#12100d` no escuro e `#ece3d0` no claro, trocado pelo `tema.js` antes do paint (obrigatório — LA-16). **`robots`:** `index,follow` na raiz fica como sinal; **não é cobrado por LA** (o app autenticado não é indexável na prática; o crawler que executa JS vê a landing) — REV3-09.
10. **Logado e PWA:** o service worker deve continuar servindo o shell para `/` (a landing é parte do bundle); offline da landing coberto por LA-13.
11. **Boot e teto de 10 s (REV3-02(2)):** dono = `AuthContext.iniciar` (cadeia `/api/auth/status` → `/api/auth/me` → `/api/campaigns`; timer/abort de 10 s → `erro` → LA-14/LA-15); `Campanhas.carregar` (`Publicas.jsx:504-508`) com o mesmo teto → `BlocoErro` (LA-25); `App` não dispara timeout próprio. **Offline na raiz (REV3-03):** 2 ramos (F-07 ⟲) — sessão guardada válida → app em cache (`AuthContext.jsx:63-72`); sem sessão → landing + faixa; `App.jsx:180-182` (`auth.erro && raiz → <PrimeiroAcesso/>`) é **removido**.
12. **Marca do topo (REV3-02(1)):** `PublicShell` (`Shells.jsx:39`) → `to="/"` sempre (inclusive logado); o destino efetivo sai da regra do `raiz` (LA-11/LA-34).
13. **Splash × landing (REV3-02(3)):** o splash C23 (`index.html:62-68`, 1×/sessão ≤ 1,2 s) é irmão do app e **não muda** (`ux\12`); não conta como frame da landing no MED-BOOT (LA-12) e não precede o `h1` focado (LA-35).
14. **Painel L-03 (REV3-06):** `Esc` fecha e devolve o foco ao botão [Tenho um convite] (LA-21); o campo de convite aceita URL absoluta só com host `mestral-rpg.com.br`/`www.mestral-rpg.com.br` — `localhost`/`127.0.0.1` só em dev; em produção, outro host → erro inline, sem navegar (LA-22/23).

**Fora do U4:** UI/CSS, copy (é `03`), artefatos, implementação.

## 4 · U5 / U6 · implementação e e2e

**U5 (implementação):**
- `router.js`: retirar `raiz → /entrar | /primeiro-acesso`; incluir `landing` em `raiz` quando sem sessão; redirect logado por contagem de **campanhas ativas** (`status !== 'archived'`; 1 ativa → `/c/<idDaAtiva>/mesa`; 0/≥ 2 → `/campanhas`); `checarAcesso` com contrato `campanhas: [{id, role, status}]` (atualizar o comentário `:83-84`); aposentar `primeiro-acesso` e `/setup` (redirect); tirar `motivo=configurada`.
- `App.jsx`: rota `raiz` deslogada → tela `Landing`; esqueleto de boot; **remover `auth.erro && raiz → PrimeiroAcesso` (`:180-182`) — prova LA-14** (a raiz com erro/sem sessão mostra a landing + faixa; com sessão guardada e offline o boot reabre o app em cache — F-07 ramo (a), LA-11/LA-13); **projetar `{ id, role, status }` em `:136`**; título da landing em `raiz`.
- `Shells.jsx:39`: marca do topo → `to="/"` (sem o ternário `auth.user ? '/campanhas' : '/'` — LA-34).
- `AuthContext.jsx:45-76`: teto de 10 s no `iniciar` (abortar e virar `erro`) e no `carregarCampanhas`; `App` não dispara timeout próprio. `Publicas.jsx:504-508` (`Campanhas.carregar`) usa o mesmo teto → `BlocoErro`.
- `Campanhas` L-03: `Esc` fecha o painel e devolve o foco ao botão [Tenho um convite]; validação do link com host canônico em produção / `localhost` só em dev (`02` §3).
- `tema.js`: alternar `meta[name=theme-color]` junto com `data-tema` (`#12100d` ↔ `#ece3d0`) antes do paint (LA-16).
- `Publicas.jsx`: remover `PrimeiroAcesso`; `Campanhas` vazia → L-02/L-03; bloco compacto L-04; diálogo com o texto novo; `Entrar` sem `motivo=configurada`.
- Componente `Landing` (L-01) — estático, com `PublicShell`, 4 blocos, prova condicionada a assets reais, rodapé; `title`/meta/canonical.
- Logica de parse do link colado (`02` §3) isolada e testável.
- Testes de unidade: `checarAcesso` (raiz deslogado/logado 0, 1 ativa, 2 ativas, 1 ativa+1 arquivada, só arquivada; setup/primeiro-acesso 0×≥1); parser do link (inclui host canônico × `localhost` em dev); derivação só-jogadora/mista.
- Assets: capturas reais (se DL-05 aceita).

**U6 (e2e Playwright, 2 projetos 360/1280, já existente em `app/e2e`):**
- `landing.spec`: LA-01, LA-02/03 (dobra — com e sem faixa de estado), LA-05, LA-07/08/16 (`theme-color` nos 2 temas), LA-13 (offline sem sessão guardada) e o ramo (a) da offline com sessão guardada (LA-11 com cache), LA-14 (500 no `/me`), LA-15 (atraso > 10 s → erro de boot), LA-12 (sem flash, com atraso no `/me`; o splash C23 não conta).
- `onboarding.spec`: F-09 (base zerada → `/criar-conta` → e-mail (duplo/outbox) → `/confirmar-email` → `/campanhas` → L-02 → criar → Mesa), LA-18…LA-20, LA-25.
- `convite-colado.spec`: LA-21…LA-24 (inclui `Esc` em LA-21 e host/localhost em LA-22/23).
- `papeis.spec`: MED-PAPEL (A/B/C/D) — LA-26…LA-29; LA-11 com o caso E (1 ativa + 1 arquivada → Mesa da ativa) e a marca logada (→ `/` → regra).
- `setup-aposentado.spec`: LA-30, LA-31, LA-33, LA-34.
- Regressão: LA-40 (specs existentes do auth/convite/importar).

## 5 · Ordem recomendada e dependências

1. **DL-02 e DL-04** (dono) e **DL-03** (contrato) antes do U4.
2. **H2** (UI) em paralelo com **H3** (artefatos) — o H3 usa a UI e incorpora LA no `ux\08`.
3. **U4** (spec) depois de DL-02/03/04 e com `ux\13` (Auth v2) já especificado.
4. **U5** (app) e **U6** (e2e) por último — a landing depende do roteamento do Auth v2 e do cadastro/verificação no ar (DL-02). Nenhum código é tocado por este card.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Telas/deltas/API que H2/H3/U4 consomem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-01…LA-40 e emendas ao ux\08
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\07-decisoes-abertas.md
 -> DL-01…DL-07 (bloqueios para o U4)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\02-estado-atual-e-rotas.md
 -> Código/rotas de hoje que o U5 altera
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> D-02 (Resend) e dependências do Auth v2
