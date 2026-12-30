# 13 · Auth v2 — UX do login (Google, criar conta, recuperação por e-mail) — índice da pirâmide

- **Card:** U1 · UX do login v2 (planejamento — **não implementado**) · **Data:** 2026-12-30
- **Cadeia:** U1 (este) → U2 (UI) → U3 (wireframe/mockup/protótipo/DS + `ux\08`) → U4 (spec técnica) → [passos do dono] → U5–U9 (implementação).
- **Escopo:** superfícies públicas/de entrada do auth — fora do shell da campanha (sem barra de abas). A arquitetura de 5 abas, o shell, o splash (que permanece antes do auth) e as telas internas não são redesenhados aqui.
- **Fronteira:** só `ux\13-auth-ux\`. Não altera `ux\04…08`, código, `decisoes\` nem `app\`. Não implementa nada.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. O `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\13-auth-ux\
├── 00-index.md                              ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ux.md                  ← L1: veredito, decisões que definem o desenho, o que muda p/ U2/U3/U4, aberturas
├── 02-analysis\                             ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-mapa-telas-rotas-e-cortes.md      ← "quais telas/rotas existem, o que cada uma resolve, o que ficou de fora" (AV-01…AV-10, API esperada, 18 cortes)
│   ├── 02-fluxos-e-estados.md               ← "como cada fluxo anda e o que aparece em vazio/carregando/erro/offline" (F-01…F-09, Google, e-mails, saídas)
│   ├── 03-copy-pt-br.md                     ← "qual é o texto final de cada tela/erro" (títulos, botões, ajudas, erros, motivos)
│   ├── 04-hierarquia-acessibilidade-360-1280.md ← "o que se vê em ~5 s, ordem de foco, atributos, alvos, aria, teclado, 360 → 1280"
│   ├── 05-ajuda-primeiro-uso.md             ← "como o auth se encaixa nas 3 camadas de ajuda e o que não insiste"
│   ├── 06-heuristicas-e-riscos.md           ← "o que sustenta o desenho nas 10 heurísticas, contra a tela atual, e o que pode falhar"
│   ├── 07-criterios-aceite-ax.md            ← "como se prova que ficou certo" (AX-01…AX-36: tela, método, esperado, P0/P1) — base do U3 e do U7
│   └── 08-decisoes-abertas.md               ← "o que depende do dono e o que se recomenda" (D-01…D-07)
└── 03-dossiers\                             ← L3: evidência bruta (biblioteca de referência, plana)
    ├── fontes-lidas.md                      ← tudo que foi lido, com `arquivo:linha`
    ├── api-auth-hoje.md                     ← rotas de auth que existem, erros, limites e o que não existe
    ├── ui-atual-auth.md                     ← trechos literais das telas públicas atuais (código do app deste repo)
    └── decisoes-e-criterios-vigentes.md     ← citações de ADR-0002/0011/0012/0015, `03 §7/§8.1`, `08 AC-052…056/AC-106`, `01` princípios
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\08-decisoes-abertas.md` · `01-mapa-telas-rotas-e-cortes.md` §7 |
| UI Designer (U2) | `04-hierarquia-acessibilidade-360-1280.md` · `03-copy-pt-br.md` | `02-fluxos-e-estados.md` · `01-mapa…` §1–2 |
| U3 (artefatos + `ux\08`) | `02-fluxos-e-estados.md` · `07-criterios-aceite-ax.md` | `03-copy` · `04-hierarquia` · `01-mapa` §8 |
| U4 (spec técnica) | `01-mapa…` §2–6 · `02-fluxos` §0–4 | `07-criterios-aceite-ax.md` (AX-16…AX-32) · `03-dossiers\api-auth-hoje.md` |
| U7 (e2e) | `07-criterios-aceite-ax.md` (métodos e esperados) | `02-fluxos-e-estados.md` §2–3 · `03-copy` |
| Quem audita | `03-dossiers\fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `ux\01-pesquisa.md`, `ux\02-jornadas.md`, `ux\03-arquitetura-informacao.md`, `ux\05-design-system\README.md`, `ux\08-criterios-aceite.md`, `ux\12-splashscreen.md`; `decisoes\ADR-0002`, `ADR-0011`, `ADR-0012`, `ADR-0015` (e as demais ADRs só para contexto); `docs\api\referencia.md`; `app\docs\fase-b\contrato-api.md`; código deste repo em `app\web\src\` (`Publicas.jsx`, `router.js`, `App.jsx`, `Shells.jsx`, `Ajuda.jsx`), `app\e2e\tests\01-acesso.spec.mjs`; listagem de `app\server\src\routes\`.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`, `mestral-rpg-app-design`.
- **Não alterado:** `ux\04…08`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = fato lido neste repo (linha em `03-dossiers\fontes-lidas.md`); `[D]` = decisão de design desta análise (U1); `[NV]` = não verificado (teste com pessoas, leitor de tela real, iOS/TalkBack, tempo de resposta e entregabilidade de e-mail).
- **Domínio `mestral-rpg.com.br`:** a operação (commits `30b9a51`/`09aa699`, 30/12/2026) já o definiu como **canônico** do app — `https://mestral-rpg.com.br` (apex), `www`→301, `https://mestral-rpg.fly.dev` como alias; `docs\operacao\dominio.md:12-15`, `app\fly.toml:20`. A zona DNS do registro.br ainda está vazia (registros a digitar pelo dono) e o e-mail (MX/SPF/DKIM/DMARC — rumo Resend, `dominio.md:49`) é card próprio. Evidência em `03-dossiers\fontes-lidas.md` §7.
- **O que ainda não existe e esta pirâmide pressupõe do U4:** rotas de cadastro público/verificação/recuperação/Google, envio de e-mail e o bloqueio do roteador quando `setupRequired=true` (`01` §6; `03-dossiers\api-auth-hoje.md` §3).
- **Para os documentos futuros (U3+):** o `ux\08` ainda tem o **AC-054** antigo (código do mestre); este pacote o substitui por `AX-28…AX-30` — a substituição é do U3, não feita aqui.

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\01-summary\resumo-ux.md` → L1: veredito e o que fazer
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md` → mapa de telas, rotas, API esperada, cortes
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md` → fluxos, estados, Google, e-mails
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md` → copy final PT-BR
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → hierarquia, foco, atributos, 360/1280
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\05-ajuda-primeiro-uso.md` → ajuda de 1º uso e não-insistência
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\06-heuristicas-e-riscos.md` → heurísticas, riscos, bordas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md` → critérios AX-01…AX-36
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md` → decisões D-01…D-07 para o dono
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md` → evidência `arquivo:linha`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\api-auth-hoje.md` → API de auth atual
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\ui-atual-auth.md` → telas públicas atuais
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\decisoes-e-criterios-vigentes.md` → ADRs e critérios vigentes citados
