# ADR-0023 — Domínio canônico `mestral-rpg.com.br` como origem dos links, e-mails e do `client_id` Google

- **Status:** **adotada** — registra a decisão operacional do D1 (30/12/2026) e o que o auth v2 passa a depender dela.
- **Data:** 2026-12-30
- **Decisores:** dono (DNS no registro.br + OAuth Client no Google Cloud) · technical-architect (card D1 `t_250ed075`, verificado no card V `t_1e846af1`; spec no card U4)
- **Contexto de origem:** `docs\operacao\dominio.md` §1–§5.1; `evidencia\pos-fase-b\dominio-dns.md`, `dominio-verificacao.md`; `app\fly.toml:18-20` (`CANONICAL_ORIGIN`); `app\server\src\app.js:199-218` (redirect `www`→apex); `app\server\src\config.js:74-89`; `ux\13\02\01` §5; `ux\19` / `ux\21` (meta/OG, links de e-mail).
- **Evidência:** `[V]` leitura direta de `dominio.md` §5.1 (`nslookup`/`flyctl certs check`/`curl`) — apex 200, `www` 301, certs `Issued`; `[D]` decisão registrada aqui.

## Contexto

- O app passa a ter um **domínio próprio** `mestral-rpg.com.br`; o D1 configurou IPs, certificados e o redirect `www`→apex e o card V verificou DNS/certificados/HTTPS. Não havia ADR que fixasse **o que fica canônico** nos links e no remetente de e-mail — e o auth v2 introduz links absolutos (e-mail de ativação, redefinição, convite, metalink), o `og:image`/`canonical` e o `client_id` Google com origens JS autorizadas.
- `docs\operacao\dominio.md` §4 registra que a validação de origem é **por host** (`Origin` == `Host`) e que não existe `PUBLIC_URL`/`BASE_URL` no servidor — logo, o redirect/links exigem uma base explícita.

## Decisão

1. **Canônico:** `https://mestral-rpg.com.br` (apex). `https://www.mestral-rpg.com.br` → **301** para o apex em `GET`/`HEAD` fora de `/api` e `/ws` (caminho e query preservados). `https://mestral-rpg.fly.dev` continua como **alias** que serve (PWAs instalados, smoke/e2e), **sem** redirecionar.
2. **Base dos links de e-mail:** `https://mestral-rpg.com.br` (do `CANONICAL_ORIGIN`; override opcional `MAIL_LINK_BASE`, e em dev `http://localhost:3000`). Links absolutos nos e-mails: `/confirmar-email?token=…`, `/redefinir-senha?token=…`, `/convite/<token>`, `/entrar` (`existing_account`), `/criar-conta` + `/privacidade` (`account_deleted`).
3. **Destinos pós-ação no cliente:** sempre caminhos internos relativos (`/campanhas`, `/c/…`, `/convite/…`) — nunca URL absoluta; `voltar` interno sanitizado (ADR-0022 §6); o host colado em «Tenho um convite» só é aceito se for `mestral-rpg.com.br`/`www.mestral-rpg.com.br` (ou `localhost`/`127.0.0.1` em dev).
4. **`canonical`/OG:** `https://mestral-rpg.com.br/` no `<head>` estático; **nunca** `.fly.dev` (ADR-0021 §7).
5. **Origem do Google:** `GOOGLE_CLIENT_ID` com origens JS autorizadas exatamente `https://mestral-rpg.com.br`, `https://www.mestral-rpg.com.br`, `https://mestral-rpg.fly.dev`, `http://localhost:5173` (as 4 conferidas pelo dono em 30/12/2026). O fluxo GIS (ADR-0016) não usa `redirect_uri`, então não há URI de callback a cadastrar.
6. **CSRF/`Origin`:** a checagem continua sendo `Origin` `host` == `Host` (sem allowlist fixa) — o domínio novo já funciona e nada foi adicionado; `/api/*` e `/ws` **nunca** redirecionam `www`→apex (um 301 quebraria `Origin` e o WS).
7. **Cookies:** `mestral_sid` é **host-only** — sessão aberta em `www` vale em `www` e a navegação cai no apex (login no apex); sessão aberta em `.fly.dev` não vale no domínio novo (esperado).
8. **E-mail (Resend):** o domínio remetente é `mestral-rpg.com.br` (`MAIL_FROM = Mestral RPG <nao-responda@mestral-rpg.com.br>`), com MX/SPF/DKIM/DMARC na mesma zona DNS do registro.br onde já vivem os 5 registros do D1 — nada deles conflita (`docs\operacao\dominio.md` §2 nota).

## Alternativas descartadas

- **Usar `.fly.dev` como canônico** — endereço técnico, não é o que o dono quer nos e-mails/OG; o alias continua existindo só para PWA antigo/smoke/e2e.
- **`www` como canônico** — o apex é o que já está nos certificados e é mais curto; o redirect é o inverso e já implementado.
- **Base dinâmica pelo `Host` da requisição** — e-mails disparados em background (fora da requisição) não têm `Host`; e um `Host` forjado vazaria link para host errado. Base fixa em config evita isso.
- **Cadastrar `redirect_uri` do Google no domínio** — desnecessário no GIS (sem redirect); só as origens JS importam.
- **Registro `CAA` imperativo / proxy CDN na frente** — fora do escopo; nada no caminho de auth depende disso.

## Consequências

- **Positivas:** links de e-mail e `canonical` coerentes e testáveis; `Origin`/cookie já compatíveis; o dono tem um lugar só (`dominio.md`) para DNS; o e2e pode continuar em `.fly.dev`/`localhost`.
- **Negativas / custos:** `www` e `.fly.dev` continuam servindo — quem abre sessão em `www` não a leva ao apex (host-only), o que é aceitável; qualquer URL absoluta futura tem de usar `CANONICAL_ORIGIN` (regra registrada no contrato §1).
- **Riscos:** (a) registros MX/SPF/DKIM/DMARC no registro.br podem conflitar com os `_acme-challenge` — não conflitam (nomes distintos), mas o dono deve digitar exatamente o que o Resend mostrar; (b) e-mail de `www` redirecionado para apex quebra o link? Não — os links usam sempre o apex.
- **Testes (U5/U6):** links gerados nos e-mails começam com `https://mestral-rpg.com.br`; `curl` de `https://mestral-rpg.com.br/restrito` → 200/SPA; `www` → 301 com path+query; `/api/health` em `www` → 200 sem redirect; `<head>` da landing com `canonical`/OG no apex (MC-49, LA-01, AC-220); e-mails sem `.fly.dev`.

## Não decidido aqui / não verificado

- Registros de e-mail (MX/SPF/DKIM/DMARC) ainda **não** cadastrados no registro.br — checklist do dono em `arquitetura-auth.md` §8; entregabilidade `[NV]`.
- Se um dia o dono quiser `app.mestral-rpg.com.br` ou outro subdomínio, a regra é a mesma (`flyctl certs add` + DNS + `CANONICAL_ORIGIN`).
- Publicação do app Google em Production (origens JS já configuradas; status a confirmar pelo dono).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\dominio.md` §1–§6
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` §8 (checklist do dono: Google, Resend/DNS)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §1 (links e base)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0016-google-sign-in-gis.md` · `ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0021-papeis-por-campanha-e-landing.md`
