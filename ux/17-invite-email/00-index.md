# 17 · Convite por e-mail (GM convida pelo e-mail; lista/status, reenviar, revogar; aceite pelo link do e-mail) — índice da pirâmide

- **Card:** G1 · UX do convite por e-mail · **Data:** 2026-12-30
- **Cadeia:** G1 (este) → G2 (UI, `ux\18-invite-email-ui`) → G3 (artefatos + `ux\08`) → U4 (spec técnica) → U5/U6 (implementação).
- **Escopo:** o GM convida **pelo e-mail do jogador** (não mais gera link para copiar); a lista de convites com e-mail, status, **reenviar** e **revogar**; o estado «convite enviado» uniforme; o aceite pelo link que chegou **por e-mail** (deslogado: Google / e-mail+senha / criar conta; logado: entrar na mesa; já membro: aviso; expirado/revogado: tela clara); o **texto do e-mail** (assunto, corpo, CTA); estados, copy PT-BR de mesa, acessibilidade, 2 temas e critérios **IV-01…IV-34**. **Fora:** implementação, UI/CSS (G2), alteração de `ux\04…08`, textos legais, “sair da mesa”, vínculo do convite ao e-mail como trava de conta (pergunta DI-03).
- **Fronteira:** só `ux\17-invite-email\`. Não altera `ux\04…08`, `decisoes\`, `app\`, `docs\`. Sem `kanban_create`. Sem commit de código.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. O `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\17-invite-email\
├── 00-index.md                                   ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ux.md                       ← L1: veredito, decisões que definem o desenho, o que muda p/ G2/G3/U4, aberturas
├── 02-analysis\                                  ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-onde-vive-e-mapa-telas.md              ← onde o convite mora, telas/estados IV-01…IV-06 + IV-E1, deltas, API esperada, cortes
│   ├── 02-fluxos-e-estados.md                    ← fluxos F-01…F-09, matrizes vazio/carregando/erro/offline/429, regras de servidor e de uniformidade
│   ├── 03-copy-pt-br-e-email.md                  ← texto final de cada tela, estado, erro e do **e-mail** (assunto, corpo, CTA, texto puro)
│   ├── 04-hierarquia-acessibilidade-360-1280.md  ← ~5 s, estruturas ASCII 360→1280, foco, atributos, alvos, aria, teclado, 2 temas
│   ├── 05-heuristicas-e-riscos.md                ← 10 heurísticas de Nielsen aplicadas, riscos, o que se evita
│   ├── 06-criterios-aceite-iv.md                 ← IV-01…IV-34 testáveis (tela/estado, método, esperado, P0/P1/P2) — base do G3 e do U6
│   ├── 07-decisoes-abertas.md                    ← DI-01…DI-06 para o dono, com recomendação
│   └── 08-handoff-g2-g3-u4.md                    ← o que G2, G3, U4 e U5/U6 consomem daqui
└── 03-dossiers\                                  ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                        ← tudo que foi lido, com `arquivo:linha`
    ├── 02-api-esquema-e-limites-hoje.md           ← rotas, esquema, limites, o que NÃO existe (e-mail/Resend, coluna `email`)
    └── 03-decisoes-e-criterios-vigentes.md        ← citações de ADR-0012/0011, U1 (`13`), E1 (`15`), `02`, `03`, `08`
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\07-decisoes-abertas.md` · `01-onde-vive-e-mapa-telas.md` §1–4 |
| UI Designer (G2) | `04-hierarquia-acessibilidade-360-1280.md` · `03-copy-pt-br-e-email.md` | `02-fluxos-e-estados.md` · `01-onde-vive…` §4 |
| G3 (artefatos + `ux\08`) | `06-criterios-aceite-iv.md` · `02-fluxos-e-estados.md` | `03-copy` · `04-hierarquia` · `08-handoff…` |
| U4 (spec técnica) | `01-onde-vive…` §6 · `02-fluxos…` §0–1, §4–6 · `03-copy…` §5 | `06-criterios-aceite-iv.md` · `03-dossiers\02-api-esquema-e-limites-hoje.md` · `08-handoff…` §3 |
| U6 (e2e) | `06-criterios-aceite-iv.md` | `02-fluxos…` §1–4 · `03-copy…` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `ux\02-jornadas.md` (J01/J02, `:77-96`, `:133-177`), `ux\03-arquitetura-informacao.md` (§3.6, §3.7, §8.1, `:312, :322, :327, :380, :423-424, :457-458`), `ux\08-criterios-aceite.md` (AC-044, AC-055, AC-056, AC-099, AC-137, `:167, :192-194, :253, :391`), `ux\13-auth-ux\` (U1: AV-09, F-08, copy, AX-31/32, D-02), `ux\15-auth-account-delete\` (E1: padrão de página, copy, ED, DE), `decisoes\ADR-0012`, `docs\api\referencia.md` (§3 Convites, `:50-61`), `app\docs\fase-b\contrato-api.md` (§2.3, §3.1, `:60-70, :220-231, :503`), `app\docs\fase-b\arquitetura.md` (`:28, :313`), `docs\operacao\dominio.md` (`:12-15, :49`), código deste repo: `app\server\src\routes\invites.route.js`, `join.route.js`, `app\server\migrations\001-init.sql:39-51`, `app\web\src\screens\Campanha.jsx:32-37, 117-235`, `Publicas.jsx:216-218, 220-229, 231-318, 321-455`, `app\web\src\router.js:5-6, 61-62, 97`, `app\web\src\api.js:66-85`.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`.
- **Não alterado:** `ux\04…08`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = fato lido neste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise (G1); `[NV]` = não verificado (teste com pessoas, leitor de tela real, iOS/TalkBack, **entregabilidade de e-mail**, tempos de resposta, provedor Resend).
- **O que ainda não existe e esta pirâmide pressupõe do U4/U5:** a coluna `email` (e `note`, `last_sent_at`) em `invites`; o envio transacional (**Resend**, domínio remetente/SPF/DKIM/DMARC — `docs\operacao\dominio.md:49, :124`; U1 D-02 `13\02\08:10`); a rota de reenvio; o `emailMasked`/`inviterName` na prévia; o registro de que **não há** e-mail/SMTP no servidor hoje (`app\docs\fase-b\arquitetura.md:313`).
- **Textos legais:** esta pirâmide **não** altera `Legais.jsx`; o rodapé do e-mail aponta para `/privacidade` e `/termos` como estão.

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\01-summary\resumo-ux.md` → L1: veredito, decisões, o que muda p/ G2/G3/U4, aberturas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md` → onde o convite mora, telas/estados, deltas, API esperada, cortes
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md` → fluxos F-01…F-09, matrizes de estado, regras de uniformidade e de servidor
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md` → copy PT-BR final das telas, estados, erros e do e-mail
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\05-heuristicas-e-riscos.md` → 10 heurísticas, riscos, o que se evita
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md` → IV-01…IV-34 testáveis (tela, método, esperado, prioridade)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\07-decisoes-abertas.md` → DI-01…DI-06 para o dono, com recomendação
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\08-handoff-g2-g3-u4.md` → o que cada card seguinte consome daqui
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\01-fontes-lidas.md` → evidência `arquivo:linha`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md` → rotas, esquema, limites e o que não existe hoje
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\03-decisoes-e-criterios-vigentes.md` → ADRs e critérios vigentes citados
