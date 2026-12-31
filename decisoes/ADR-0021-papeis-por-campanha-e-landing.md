# ADR-0021 — Papéis por campanha, landing pública em `/` e aposentadoria do setup como porta de entrada

- **Status:** **adotada** — decisão do dono (landing + modelo de papéis, 30/12/2026), ratificada pelo arquiteto no card U4.
- **Data:** 2026-12-30
- **Decisores:** dono (escopo) · technical-architect (card U4)
- **Contexto de origem:** card U4 (acréscimo de escopo, 17:21); `ux\19-landing\01-summary`, `02-analysis\01-mapa-telas-rotas-e-cortes.md` §1–§6, `02-fluxos-e-estados.md`, `07-decisoes-abertas.md` DL-01…DL-07, `08-handoff-h2-h3-u4.md` §3; `ux\19-landing\deltas-para-U4-U5-U6.md` (FIX2); `ux\08` AC-213…AC-252 (LA-01…LA-40); `app\server\src\routes\auth.route.js:40-54` (`status`/`setup`), `campaigns.route.js:82-102` (`GET /campaigns` com `role`/`status`), `app\web\src\App.jsx:136`, `router.js:83-84`.
- **Evidência:** `[V]` código citado; `[D]` decisão desta ADR.

## Contexto

- Hoje `/` redireciona para `/entrar` (ou `/primeiro-acesso` quando `setupRequired`); o primeiro mestre nasce em `POST /api/auth/setup` (só com 0 usuários) e o papel `gm`/`player` é **derivado só de `memberships`** (`001-init.sql:30-36`; `access.js`), mas o bloco «Sua mesa começa aqui» e a noção de «conta de mestre» persistem na UI/UX.
- O dono pediu landing pública com **Entrar** e **Criar conta**, e fixou: **conta = identidade sem papel fixo; papel é por campanha** (quem cria a campanha é `gm` dela; quem aceita convite é `player`; a mesma conta pode ser os dois; cadastrar-se não torna ninguém mestre; `/setup` deixa de ser caminho de entrada).
- O R2/H1 apontou 3 bloqueadores de contrato (FIX2): `checarAcesso` precisa de `{id, role, status}`; destino do logado em `/` + teto de boot de 10 s; offline da raiz em 2 ramos.

## Decisão

1. **Modelo de papéis — por campanha, sem papel global:** a conta é identidade (`users` + provedores); o papel vive em `memberships.role` (`gm`|`player`) por campanha. `POST /api/campaigns` cria a campanha e a membership `gm` do criador (`campaigns.route.js:53-80`); o aceite de convite cria `player` (ADR-0012). **`GET /api/auth/me` não expõe (e não vai expor) `role`** — contrato: `{ user: { id, email, name, hasPassword, hasGoogle } }` somente. `GET /api/campaigns` mantém `{ id, name, system, status, role, createdAt }` por campanha (já é o retorno atual).
2. **`GET /api/campaigns` — contrato da projeção do boot:** o cliente projeta `campanhas: [{ id, role, status }]` (`App.jsx:136` hoje projeta só `{id, role}`; `router.js:83-84` documenta `{id, role}` — ambos passam a incluir `status`). «Ativa» = `status !== 'archived'`. **Sem mudança de API** (o campo já existe).
3. **Rota pública `/` (landing):** deslogado → **L-01** em qualquer `setupRequired` (nunca redireciona para `/entrar`/`/primeiro-acesso`); logado → `replace` para destino contando campanhas **ativas**: exatamente 1 → `/c/<idDaAtiva>/mesa`; 0 ou ≥ 2 → `/campanhas`; **nunca** a landing. A marca do topo (`PublicShell`) aponta **sempre** para `/`. É roteamento do SPA (mesmo `index.html`); `/api` não muda.
4. **`/setup` e `/primeiro-acesso` aposentados como tela:** o roteador só redireciona (`replace`, query descartada): `setupRequired=true` → `/criar-conta`; senão → `/entrar`. Nenhum componente de setup é renderizado; `?motivo=configurada` sai do contrato de `/entrar`.
5. **`GET /api/auth/status`:** `{ setupRequired, providers: { google, email } }`. **`setupRequired`** continua existindo **somente** para o redirect acima (e para saber se há 0 contas); **não** gateia `/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email` nem `/`. `POST /api/auth/setup` **deixa de ser chamado pelo cliente** e fica **deprecado** no servidor (mantido apenas como bootstrap interno de 0 usuários **até** o provedor de e-mail estar no ar — DL-02/DL-03; depois vira `404`/`410` num card posterior). A primeira conta nasce pelo cadastro comum (ADR-0018) **sem papel**.
6. **Boot, teto e offline (FIX2, deltas de cliente):** dono do teto de **10 s** = `AuthContext.iniciar` (cadeia `/api/auth/status` → `/api/auth/me` → `/api/campaigns`; estouro → `erro` → landing + faixa «Não consegui falar com o servidor agora…» + [Tentar de novo]); `Campanhas.carregar` com o mesmo teto → `BlocoErro`; `App` não dispara timeout próprio. Offline na raiz em 2 ramos: (a) sessão guardada válida → app em cache (`offlineBoot`), a landing nunca aparece; (b) sem sessão guardada → L-01 + faixa. `App.jsx:180-182` (`auth.erro && raiz → <PrimeiroAcesso/>`) é **removido**; splash C23 é irmão do app e não conta como frame da landing.
7. **Meta/OG:** `<head>` estático de `app\web\index.html` com `title`/`description`/`canonical`/OG/Twitter literais de `ux\21\03` §8 (= H1 `03` §1.1) e `og:image` de **marca** 1200×630 (`/og/mestral-rpg-1200x630.png`, estático servido pelo app, sem sessão/CSP especial; emenda LA-08, DM-04); `theme-color` `#12100d`/`#ece3d0` trocado antes do paint pelo `tema.js`; `canonical` sempre `https://mestral-rpg.com.br/` (nunca `.fly.dev`, ADR-0023); `robots index,follow` na raiz. **Sem** analytics/terceiros (DL-07).
8. **Sem API nova para a landing:** o campo «Tenho um convite» valida o formato/host localmente e navega para `/convite/<token>` (a prévia pública já decide).

## Alternativas descartadas

- **Papel global por conta** (`users.role` `gm`/`player`) — impede a mesma pessoa de ser mestre de uma mesa e jogadora noutra; é o oposto do modelo que o produto já usa (`memberships`).
- **Entrada só por convite** (sem cadastro público) — o dono quer «Criar conta» na landing e o cadastro aberto (ADR-0018).
- **`/` sempre para `/campanhas`** (DL-04 alternativa) — um toque a mais para quem tem uma mesa só; a regra «1 ativa → Mesa» é a que o app já usa no retorno.
- **Manter o setup como porta de entrada** — «conta de mestre» contradiz papel-por-campanha e cria caminho especial de bootstrap; com e-mail no ar, a 1ª conta é igual às outras.
- **Landing como página estática à parte (prerender/HTML próprio)** — duplica o roteador/PWA e o shell; a landing no bundle é offline-friendly e não muda `/api`.
- **Analytics de terceiros / `og:image` com captura fingida** — quebra CSP `default-src 'self'` e a direção «sem prova ilustrativa» (LA-10); o cartão OG é de marca.
- **Manter `?motivo=configurada`** — não existe mais setup; o motivo sai do contrato e da UI.

## Consequências

- **Positivas:** zero API nova para a landing; `status`/`me`/`campaigns` já bastam; papel por campanha reutiliza o modelo existente (sem migração); setup deixa de ser superfície pública de bootstrap; boot com teto e offline definidos.
- **Negativas / custos:** `App.jsx`/`router.js`/`AuthContext.jsx`/`Shells.jsx`/`Publicas.jsx` mudam (U5); `ux\08` teve AC-052/053/036/037 emendados e AC-242…AC-244 substituem o AC-139; o `POST /api/auth/setup` fica deprecado (documentado, com data de retirada atada ao provedor de e-mail); `setupRequired` continua no contrato com semântica reduzida.
- **Riscos:** (a) sem provedor de e-mail, aposentar o setup deixaria 0 contas sem entrada → **ordem de implantação obrigatória: e-mail no ar → depois landing/setup aposentado** (DL-02); (b) flash da landing para logado → esqueleto de boot + `status` no `checarAcesso` (AC-224); (c) link colado com host externo → validação local (LA-22/23), sem open redirect.
- **Testes (U6):** `landing.spec` (LA-11 A–E, LA-12, LA-13, LA-14, LA-15, LA-16, LA-22/23, LA-34), `onboarding.spec` (F-09), `papeis.spec` (MED-PAPEL), `setup-aposentado.spec` (LA-30/31/33/34), `og.spec` (MC-49…MC-53) e regressão LA-40.

## Não decidido aqui / não verificado

- `DL-02`/`DL-03`/`DL-04`/`DL-05`/`DL-07` — recomendações adotadas e marcadas no checklist do dono (`arquitetura-auth.md` §8).
- Data de retirada efetiva (404/410) de `POST /api/auth/setup` — atada à verificação do domínio de e-mail no Resend.
- Capturas reais para a seção «A mesa por dentro» (LA-10/DL-05) — se não houver, a seção não existe.

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §1, §4, §6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` §6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\19-landing\deltas-para-U4-U5-U6.md`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0018-cadastro-ativacao-vinculo.md` · `ADR-0022-conta-membros-e-sessao-expirada.md` · `ADR-0023-dominio-canonico-e-links.md`
