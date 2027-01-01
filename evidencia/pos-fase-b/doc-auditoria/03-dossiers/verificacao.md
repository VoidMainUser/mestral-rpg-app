# Verificação — saídas reais (31/12/2026)

## Testes e contagens

```
$ cd app && npm test -w server
 Test Files  32 passed (32)
      Tests  229 passed (229)

$ cd app && npm test -w web
 Test Files  22 passed (22)
      Tests  223 passed (223)
```

Rotas HTTP (fonte): `app/server/test/contrato-rotas.test.js` → `ROUTES` com 88 entradas (`expect(ROUTES).toHaveLength(88)`); 20 arquivos `*.route.js`; grep de chamadas dá 90 = 88 + 2 de `test-support.route.js` (só `NODE_ENV=test/e2e`).

Rotas do SPA: `app/web/src/router.js` → `ROTAS.length = 50` (+ catch-all 404).

Migrações: `app/server/migrations/` → `001-init.sql` … `014-auth-v2.sql` (14 arquivos).

ADRs: `decisoes/ADR-*.md` → 23 (0001–0023).

E2E (estático, suíte não re-executada): 18 specs versionados (`01-acesso` … `18-pt2-traducao`), soma de `test(` = 84 × 2 projetos.

Tradução: `app/server/catalog/pt-BR/manifest.pt-BR.json` → `entries: 198` (15 condições + 183 magias nv 0–3); `lint:i18n` 198/198 e `catalog-ptbr --check` 198/198 (registrados em `pt5-fase2.md`; suíte server acima também verde).

## Produção (curl ao vivo, 31/12/2026)

```
$ curl -sS https://mestral-rpg.com.br/api/health
{"status":"ok","rssMb":84,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":634880,"walBytes":78312,"schemaVersion":"014-auth-v2.sql","lastBackupAt":null}

$ curl -sS https://mestral-rpg.com.br/api/auth/status
{"setupRequired":false,"providers":{"google":true,"email":true}}
```

## DNS de e-mail (nslookup contra 8.8.8.8)

```
_dmarc.mestral-rpg.com.br   text = "v=DMARC1; p=none;"
resend._domainkey.mestral-rpg.com.br text = "p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDGiPzBQva6Tu3g+GJ5/GsHqV7gZVDO7M6MplXMmXr9QzowVOmFCpqdbXMPpzfBlFnGhqAFOIKisr17b9LOb3pVtsCd6S5NczwzmDQjVYD9VNnV/TUwsoJE2vL3175DdRROrEQCQ2rxUKSsjVRncaKMWf3r5/LDnAxz74G6Jp+E2QIDAQAB"
send.mestral-rpg.com.br    canonical name = send.forge.rmta.net
send.forge.rmta.net text = "v=spf1 include:_spf.forge.rmta.net ~all"
```

## Links relativos (docs editados)

Resolvedor Python sobre `README.md`, `CONTRIBUTING.md`, `app/README.md`, `docs/operacao/*.md`, `docs/api/referencia.md`, `docs/auditoria-drift.md`, `app/docs/fase-b/traducao-srd/proposta.md` → **0 links quebrados**.

## Evidências de estado (arquivo de rodada)

- `evidencia/pos-fase-b/deploy-auth.md` — U9: release v12, schema `014-auth-v2.sql`, providers true.
- `evidencia/pos-fase-b/deploy-ib-pt.md` — DEP-IBPT: release **v14**, CI run `53068445508` verde, smoke público/Chromium.
- `evidencia/pos-fase-b/pt3-condicoes.md` — fase 1 (15/15 condições).
- `evidencia/pos-fase-b/pt5-fase2.md` — fase 2 (183/183 magias nv 0–3; overlay 198; server 32/229).

SOURCES (LAYER 3 NAVIGATION)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria.md
 -> tabela completa das correções e dúvidas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\doc-auditoria\03-dossiers\arquivos-alterados.md
 -> inventário de arquivos alterados e fora do lane
