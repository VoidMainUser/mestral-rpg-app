# Notas de campo (L3) — P4 parcial

- `GET /api/auth/status` → `{"setupRequired":true}` (200, no-store). Raiz `/` → `/primeiro-acesso`.
- Setup vazio (1280): inner/scroll=1280, overflow direita=0; alvos: skip 183×47, logo 97×44, inputs 560×48, CTA 560×48, Entrar 34×44. 360×800: iw=sw=360, overflow=0.
- Validação setup vazio: “Confira os campos / Informe seu nome (2–80). / Informe um e-mail válido. / A senha precisa de pelo menos 10 caracteres.” aria-invalid não setado nos inputs (null) — observação p/ AC-039.
- Login vazio: “Não foi possível entrar — Informe e-mail e senha.”; aviso “A senha só é trocada pelo próprio usuário conectado… O Mestral não envia e-mail nem gera código de redefinição pelo mestre.”
- Redefinir (produção): “Entre com a sua conta para trocar a senha… o mestre não gera código nem redefine a senha de ninguém.” ≠ ux/02 J15 (código do GM). Confirmar contrato.
- Convite inválido: título/texto/CTA em L2. Licença: SRD 5.2.1 CC BY 4.0 integral.
- Foco computado: `outline: rgb(155,212,255) solid 2px; borderColor idem; boxShadow none`.
- Tema/splash (visitante): `mestral.tema=null`, `mestral.splash.visto=1` (sessionStorage), html `class=sem-splash` pós-visita.
- Manifest: name/short/lang/id/start/scope/display standalone/orientation any/theme+background #12100d, ícones 192+512+maskable-512. SW scope https://mestral-rpg.fly.dev/.
- Offline CDP: reload /entrar offline serviu shell; DOM incluiu “Abrindo o Mestral…” + login; frame capturado = splash logo-only (img/11).
- Cofre: list=[]; save_login → prompt_unavailable (headless). Nenhuma senha digitada/lida.
- Nenhum script efêmero em repo; prints só em evidencia/beta/imgs (12 arquivos).

SOURCES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\imgs\ -> prints 01-12
