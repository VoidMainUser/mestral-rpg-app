# 02 · Estado atual — rotas, redirects, copy e telas de hoje (o que muda)

- **Card:** H1 · **Data:** 2026-12-30
- **Fonte:** `app\web\src\router.js`, `App.jsx`, `screens\Publicas.jsx`, `components\Shells.jsx`, `index.html`, `manifest.webmanifest`, `app\server\src\routes\invites.route.js`, `catalog.route.js`; `docs\api\referencia.md`; `docs\operacao\dominio.md`. `[V]` = lido no repo.

## 1 · Roteador de hoje — `/` e `/primeiro-acesso` `[V]`

`app\web\src\router.js:83-98`:

```js
/* Redirects de acesso (puro — testável). ctx: {setupRequired, user, campanhas} */
export function checarAcesso(r, ctx) {
  const { setupRequired, user, campanhas = [] } = ctx || {}
  ...
  if (r.nome === 'raiz') {
    if (setupRequired) return { para: '/primeiro-acesso' }
    if (!user) return { para: '/entrar' }
    return { para: '/campanhas' }
  }
  if (r.nome === 'primeiro-acesso') {
    if (!setupRequired) return { para: '/entrar?motivo=configurada', aviso: { titulo: 'A mesa já está configurada.', texto: 'Entre com a sua conta.', tipo: 'info' } }
    return null
  }
  const publicas = ['entrar', 'redefinir-senha', 'convite', 'convite-aceitar', 'licenca', 'privacidade', 'termos', 'documentos', 'nao-encontrada']
  if (publicas.includes(r.nome)) return null
  ...
}
```

- `ROTAS` (`:4-15`): `/`, `/primeiro-acesso`, `/entrar`, `/redefinir-senha`, `/convite/:token`, `/convite/:token/aceitar`, legais, `/campanhas`, `/campanhas/importar`, `/c/:id/*`.
- `casarRota` (`:41`): `/` → `nome='raiz'`; (`:54`) `/primeiro-acesso` → `nome='primeiro-acesso'`.
- `/setup` **não existe no roteador do app** — `/setup` é o nome do endpoint (`POST /api/auth/setup`) e o nome usado no pedido do dono/ADR; no protótipo/app a rota equivalente é `/primeiro-acesso`. O H1 aposenta **as duas**.

## 2 · `App.jsx` — onde a raiz é resolvida `[V]`

- `:132-138`: `if (auth.carregando) return null` no `useMemo` do redirect; `checarAcesso(rota, { setupRequired, user, campanhas })` — a projeção em `:136` é `(auth.campanhas || []).map((c) => ({ id: c.id, role: c.role }))`, **sem `status`** (delta REV3-01: passa a `{ id, role, status }`).
- `:154-162`: `titulos` tem `raiz: ''`; `document.title = (t ? t + ' · ' : '') + 'Mestral RPG'` → na raiz hoje o título fica só «Mestral RPG».
- `:172-179`: em `auth.carregando` o app devolve `<div className="app app--publica" aria-busy="true">` com o esqueleto «Carregando o Mestral» (já existe esqueleto de boot).
- `:180-182`: `if (auth.erro && rota.nome === 'raiz') return <PrimeiroAcesso />` — **é o que hoje mostra o setup quando o boot falha na raiz**; o H1 proíbe (LA-14).
- `:184-206`: `switch (rota.nome)` — `raiz → <NaoEncontrada />` (só alcançável se o redirect não atuou), `primeiro-acesso → <PrimeiroAcesso />`, `entrar → <Entrar />`, etc.

## 3 · Copy e telas que saem ou mudam `[V]`

### 3.1 `PrimeiroAcesso` (`Publicas.jsx:32-86`) — sai

| Linha | Texto hoje |
|---|---|
| `:67` | `Primeiro acesso · 0 usuários` |
| `:68` | `Sua mesa começa aqui` |
| `:70` | `Você é o primeiro a chegar: crie a <b>conta de mestre</b>. Depois a mesa guia convite → ficha → primeira rolagem.` |
| `:82` | botão `Criar conta de mestre` |
| `:83` | `Já tem uma mesa configurada? <Link to="/entrar">Entrar</Link>.` |
| `:39-49` | submit `POST /api/auth/setup`; `409 setup_closed` → toast + `/entrar?motivo=configurada` |

### 3.2 `Entrar` (`Publicas.jsx:88-152`) — deltas

| Linha | Texto/código hoje | Depois do H1 |
|---|---|---|
| `:101-102` | `motivo === 'configurada'` → «A mesa já está configurada. Entre com a sua conta.» | removido (sem produtor) |
| `:136` | `autoFocus` no campo E-mail | (Auth v2 já troca por foco no `h1`; fora do escopo do H1 além de não regredir) |
| `:143-149` | links «Trocar senha», «Voltar ao convite», legais | Auth v2 (AV-01) tem «Esqueci minha senha» / «Criar conta» / «Voltar ao convite» / licença — não é delta do H1 |
| `:151` | `A mesa ainda não foi configurada. <Link to="/primeiro-acesso">Criar a conta de mestre</Link>.` | **removido** (o setup não é mais caminho) |

### 3.3 `Campanhas` (`Publicas.jsx:492-611`) — vazia hoje

```jsx
// :540-551
else if (!minhas.length) {
  corpo = (
    <>
      <h1 className="ap-h1" tabIndex={-1}>Minhas campanhas</h1>
      <div className="ms-cartao">
        <Vazio icone="dado" titulo="Sua mesa ainda não tem campanhas" texto="Crie a primeira campanha — só o nome basta. O resto já vem posto: D&D 5e 2024, ativo, você como mestre.">
          <button ... onClick={() => { setErroForm(''); setDlg(true) }}>Criar campanha</button>
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/campanhas/importar">Importar campanha</Link>
        </Vazio>
      </div>
    </>
  )
}
```

- `:554-576` lista com cartões: `c.role === 'gm' ? 'Mestre' : 'Jogador'` na meta (`:571`) — **é o papel por campanha que o H1 ratifica**; selo «Arquivada» quando `status === 'archived'`.
- `:581-589` cartão da conta (avatar, nome, e-mail, [Sair]).
- `:593-608` diálogo «Criar campanha»: texto `:596` «Só o nome basta. A campanha nasce D&D 5e 2024, ativa, com você como **mestre**.»; campo `Nome da campanha` `maxLength=120` (`:600-602`); botões [Cancelar]/[Criar campanha] (`:603-605`).
- `:510-523` `criar()`: valida nome, bloqueia offline («Criar campanha precisa de conexão.»), `POST /api/campaigns`, `toast('Campanha criada: …')`, `navegar('/c/' + r.campaign.id + '/mesa')`.
- `:538` carregando: `h1` + `EsqueletoCartoes n={3} rotulo="Carregando suas campanhas"`.
- `:539` erro: `BlocoErro titulo="Não consegui carregar suas campanhas." texto={offline ? 'Sem conexão e sem lista guardada neste aparelho.' : 'Você continua na sua conta. Tente de novo em instantes.'} onTentar={carregar}`.
- `:562` offline com lista: nota «Sem conexão: esta é a última lista guardada. «Criar» e «Importar» precisam de conexão; abrir uma mesa ainda funciona pelo cache.»

### 3.4 `PublicShell` e `BotaoTema` (`Shells.jsx:17-51`) — reuso

- `:37` `<a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>`.
- `:39` `<Link className="pub-marca" to={auth.user ? '/campanhas' : '/'} aria-label="Mestral — início">` — já aponta para `/` quando deslogado (o destino agora é a landing). Delta REV3-02(1): passa a `to="/"` **sempre** (logado também); o destino efetivo sai da regra do `raiz` (1 ativa → Mesa; senão `/campanhas` — LA-11/LA-34).
- `:17-31` `BotaoTema` — botão 44 px, `aria-label` «Mudar para o tema claro/escuro».
- `:33-51` `<main className="pub-corpo" id="conteudo">` com `pub-col`/`pub-col--largo`.

### 3.5 `index.html` e `manifest.webmanifest` `[V]`

- `index.html:2` `<html lang="pt-BR">`; `:7` `theme-color #12100d`; `:8` `<title>Mestral RPG</title>`; `:9` description meta atual (será substituída pela da landing ou atualizada pelo app no `/`); `:10` manifest; `:20` `<script src="/tema.js"></script>` no `<head>` (tema antes do paint).
- `manifest.webmanifest:2-3` `name: "Mestral RPG"`, `short_name: "Mestral"`; `:8` `start_url: "/"`.

## 4 · Fatos que sustentam os 4 blocos da landing `[V]`

| Bloco | Fato verificado | Evidência |
|---|---|---|
| **Mesa ao vivo** | feed único via WebSocket; rolagem em 1 gesto com expressão, dados e total; registro no feed (8 tipos de evento, incluindo `roll`/`message`) | `ux\01-pesquisa.md:16-34`, `:36-50` (princípios 5–6); `ADR-0004`; `ux\00-inventario-funcional.md:23-24` |
| **Ficha que faz as contas** | CA, PV, iniciativa, perícias derivados no servidor; template de personagem; rolar pela perícia | `ux\01-pesquisa.md:27, :40`; `ux\08` AC-073…AC-075; `app\server\src\sheet-calc*.js` |
| **Regra à mão e NPCs da mesa** | catálogo SRD 5.2.1 com **14 tipos e 1.326 registros** (339 magias, 341 monstros, 277 itens mágicos, 182 equipamentos, 12 classes…); NPCs da biblioteca do mestre com 18 campos compartilháveis e `privateNotes` nunca exibido | `ux\00-inventario-funcional.md:26-46, :417-430, :500`; `catalog.js:264-287` |
| **Sem sinal, a mesa continua** | PWA instalável; service worker precache; cache de `GET /api/campaigns` e `…/{id}/…` (exceto invites/export); catálogo **não** é cacheado; fila só para mensagem/sussurro/rolagem | `ux\00-inventario-funcional.md:455`; `ux\03:448-470` (estados offline) |

> O que **não** está nesses fatos e por isso não entra na landing: mapa/grade, voz/vídeo, dado 3D, push, app nativo, PDF, level-up assistido, multissistema, tradução do SRD (`ux\01-pesquisa.md:62-93`).

## 5 · Convite hoje (o que a landing/onboarding não muda) `[V]`

- Token: `randomBytes(32).toString('base64url')` = 43 caracteres (`invites.route.js:90`); link do e-mail `https://mestral-rpg.com.br/convite/<token>` (IV-E1, `ux\17`).
- Prévia `GET /api/invites/:token` (`invites.route.js:137-145`) → `404 invite_invalid` único; aceite `POST …/accept` cria conta e abre sessão (`:147-192`); `POST …/join` para conta existente (`ADR-0012:18-25`).
- O campo «Cole o link do convite» (L-03) só valida formato e navega — **nenhuma chamada nova** a `/api/invites/…`.

## 6 · Rotas e o que vira o quê (resumo para U5)

| Hoje (`[V]`) | Depois do H1 |
|---|---|
| `/` → `/primeiro-acesso` (0 contas) · `/entrar` (sem sessão) · `/campanhas` (logado) | `/` deslogado → **landing**; logado → `/c/:id/mesa` (1 ativa) ou `/campanhas` (0/≥2/arquivada) |
| `/primeiro-acesso` → tela «Sua mesa começa aqui» | rota aposentada → `/criar-conta` (0 contas) ou `/entrar` (≥ 1), `replace` |
| `/setup` (não existe no roteador; só `POST /api/auth/setup`) | rota aposentada com o mesmo redirect; endpoint nunca chamado pelo cliente |
| `/campanhas` vazia → «Sua mesa ainda não tem campanhas» + [Criar campanha] + [Importar] | «Nenhuma campanha ainda» + dois caminhos (criar a 1ª / colar convite) + importar terciário |
| `/entrar` com `?motivo=configurada` e a linha «A mesa ainda não foi configurada. Criar a conta de mestre.» | sem `?motivo=configurada`; sem a linha; Auth v2 como está |
| `/campanhas` com mesas → cartão «Mestre»/«Jogador» por campanha | **igual** (é o modelo que o H1 ratifica) + bloco «Nenhuma campanha sua ainda» só para só-jogadora |

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> §3 e §5: a tabela de rotas e os deltas que saem destes trechos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\02-analysis\06-criterios-aceite-la.md
 -> LA-14, LA-18, LA-30, LA-31, LA-40 (que dependem destes fatos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\03-dossiers\01-fontes-lidas.md
 -> Lista completa de fontes com linha
