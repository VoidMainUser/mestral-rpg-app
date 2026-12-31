# Evidência — Frontend do Auth v2 (U6) · 2 viewports × 2 temas

- **Card:** U6 (`t_b6b9f989`) · **Data:** 2026-12-31 · **Doc de implementação:** `app\docs\fase-b\auth-v2\implementacao-web.md`.
- **Ambiente:** servidor local real (`app\server\src\server.js`, `NODE_ENV=e2e`, `MAIL_TRANSPORT=memory`, DB temporário em `%TEMP%`, `GOOGLE_CLIENT_ID` stub), build real de `app\web\dist`; Chromium headless via Playwright (`app\e2e\node_modules`).
- **Script usado:** `%LOCALAPPDATA%\hermes\profiles\frontend-engineer\cache\scratch\auth-shots.mjs` (fora do repo) — cria GM + conta nova + campanha + 1 convite pendente, percorre 13 telas em 360×800 e 1280×720, nos temas escuro e claro (`localStorage mestral.tema`, splash dispensado), mede `scrollWidth - innerWidth`, varre todos os controles visíveis (`a,button,input,select,summary,[role=button]`) e grava `medicoes.json`.
- **Prints (52 PNG, 1:1):** `evidencia\pos-fase-b\auth-shots\<tela>-<360|1280>-<escuro|claro>.png` + `medicoes.json`.

## 1 · Telas capturadas (13 × 2 viewports × 2 temas = 52)

| Tela | Rota | h1 conferido |
|---|---|---|
| landing | `/` (deslogado) | Mestral RPG |
| entrar | `/entrar` | Entrar na mesa |
| entrar-sessao | `/entrar?motivo=sessao&voltar=/campanhas&perdidos=2` | Entrar na mesa |
| criar-conta | `/criar-conta` | Criar conta |
| esqueci-senha | `/esqueci-senha` | Esqueci minha senha |
| link-enviado | `/esqueci-senha/enviado` | Verifique seu e-mail |
| redefinir-senha | `/redefinir-senha?token=abc` | Redefinir senha |
| redefinir-invalido | `/redefinir-senha` (sem token) | Link incompleto |
| campanhas-vazia | `/campanhas` (conta nova) | Minhas campanhas |
| conta | `/conta` | Sua conta |
| conta-excluir | `/conta/excluir` | Excluir minha conta |
| membros | `/c/:id/campanha` (mestre) | Membros |
| convites | `/c/:id/campanha/convites` (mestre) | Convites |

## 2 · Medições (saída real do script)

```
TELAS: 52  FALHAS: 0
RESUMO {"overflow":0,"alvos":0}
```

| Medida | Resultado | Limite |
|---|---|---|
| Capturas | 52 (26 em 360×800, 26 em 1280×720; 26 escuro, 26 claro) | — |
| Telas com overflow horizontal (`scrollWidth - innerWidth > 1px`) | **0** | 0 |
| Controles visíveis com menor lado < 44 px | **0** (na 2ª passada) | 0 |
| `h1` de cada tela igual ao esperado | 52/52 | 52 |
| `meta[name=theme-color]` | `#12100d` em 26 (escuro) · `#ece3d0` em 26 (claro) | LA-16 |

**Achado corrigido durante a medição (1ª passada):** 12 quadros com alvo < 44 px — links de texto inline (Política de Privacidade / Termos de Serviço em `.ap-note`/`.ficha-lista-txt`/`.conta-rodape`) e o link «Termos» do rodapé da landing (41×44). Corrigido em `web\src\styles\auth.css` (`.ap-note a, .ficha-lista-txt a, .conta-rodape a { min-height: 44 }`) e `landing.css` (`.ln-rodape__links a { min-width: 44 }`); a 2ª passada (após rebuild) deu **0** alvos pequenos e **0** overflow.

## 3 · Inspeção visual (amostras)

- `entrar-360-escuro.png`: hierarquia ok (kicker → h1 → Google → divisor → E-mail → Senha [Mostrar] → Entrar → links → Licença); sem sobreposição; alvos confortáveis.
- `landing-1280-claro.png`: hero com dado + «Mestral RPG», frase, CTAs lado a lado, grade de 4 cartões; contraste ok no tema claro. O rodapé fica abaixo da dobra em 720 px (página rola normalmente).
- `convites-360-escuro.png`: form «Convidar por e-mail» (e-mail, apelido, «Mais opções», [Enviar convite]) cabe em 360 sem overflow; «Convites desta mesa»/[Atualizar] continua abaixo da dobra (`.app-corpo` rolável, dock fixo não cobre o conteúdo).

## 4 · Suítes (números reais, 2026-12-31)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` | **15 arquivos · 149 testes · 149 pass · 0 fail** |
| `cd app\web && npm run build` | **ok** (Vite 8.4.6; `dist/config.json`, `dist/og/mestral-rpg-1200x630.png`, `sw.js` com 29 arquivos) |
| `cd app\e2e && npm run e2e` | **128 passed · 0 failed** (64 testes × 2 projetos: `desktop-1280x720` e `mobile-360x800`; 5,6 min) |

Cobertura e2e nova: `09-auth-v2` (4), `10-google-stub` (2), `11-landing-papeis` (4), `12-conta-membros-sessao-og` (5), `13-exclusao` (2), `14-convite-email` (4) + `01`/`02`/`06`/`08` atualizados.

## 5 · Não verificado nesta evidência

- Conta Google real / JWKS de produção (GIS e `/api/auth/google` foram **stubados** no e2e e no Vitest).
- Envio real de e-mail (Resend): harness usa o mailer stub (`/api/test/mail-outbox`).
- Leitor de tela real (NVDA/VoiceOver), Safari/iOS, Firefox, zoom 200% e alto contraste.
- Contraste AA automatizado por nó: não foi refeito nesta medição — os componentes reutilizam tokens e pares já medidos em `ux\14-auth-ui\02-analysis\04-contraste-alvos.md` e `ux\22-conta-membros-ui`; as cores novas (`--cor-google-*`) vêm da diretriz Google e dos tokens do pacote U2.
- Convite expirado por tempo (não criável pela API pública; coberto no servidor) e «já membro» no GET (o `/join` do servidor consome o convite — ver `implementacao-web.md` §2.6/§6).

## SOURCES (navegação)

- `app\docs\fase-b\auth-v2\implementacao-web.md` — mapa tela/rota → componente, diferenças do protótipo, envs, não verificado.
- `app\docs\fase-b\auth-v2\implementacao-backend.md` — rotas, mailer stub e envs (U5).
- `evidencia\pos-fase-b\auth-shots\medicoes.json` — medição bruta (52 registros: rota, tela, viewport, tema, h1, overflowPx, controles, alvosPequenos, themeColor, print).
- `app\e2e\tests\09…14-*.spec.mjs` — specs novos do auth v2.
