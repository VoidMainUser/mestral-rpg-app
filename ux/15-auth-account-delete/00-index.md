# 15 · Excluir a própria conta — UX (onde vive, fluxo, confirmação forte, consequências, critérios) — índice da pirâmide

- **Card:** E1 · UX da exclusão da própria conta pelo dono · **Data:** 2026-12-30
- **Cadeia:** E1 (este) → E2 (UI) → E3 (artefatos + `ux\08`) → U4 (spec técnica) → U5/U6 (implementação).
- **Escopo:** o usuário apagar a **própria conta** (conta global) — a ação, o aviso, a confirmação forte, o que acontece com cada mesa, os efeitos e a tela final. **Fora:** «excluir campanha» (já existe em `Campanha → Ajustes`), «remover membro» (já existe), «sair da mesa» (corte do ADR-0012), exportar dados da conta inteira (não existe — decisão DE-04), implementação.
- **Fronteira:** só `ux\15-auth-account-delete\`. Não altera `ux\04…08`, `decisoes\`, `app\`, `docs\`. Não implementa nada. Sem `kanban_create`.
- **Regra de leitura:** cada camada é auto-contida. Comece pela L1; desça só ao que precisar. O `00-index` é **só navegação e proveniência** — não contém veredito nem achados.

## Estrutura

```
ux\15-auth-account-delete\
├── 00-index.md                                  ← este arquivo (navegação + proveniência)
├── 01-summary\resumo-ux.md                      ← L1: veredito, decisões que definem o desenho, o que muda p/ E2/E3/U4, aberturas
├── 02-analysis\                                 ← L2: por dimensão (comece pelo que a sua pergunta pede)
│   ├── 01-onde-vive-e-mapa-telas.md             ← "onde a ação mora, com que caminho, quais telas/rotas" (SC-01…SC-03, deltas, API esperada, cortes)
│   ├── 02-fluxos-e-consequencias.md             ← "o que acontece com cada dado, quais fluxos, quais estados" (F-01…F-06, matriz do destino dos dados, matriz de estados, saídas, e-mail)
│   ├── 03-copy-pt-br.md                         ← "qual é o texto final de cada tela, bloco, erro e e-mail" (PT-BR de mesa)
│   ├── 04-confirmacao-forte-e-efeitos.md        ← "por que esta confirmação, sem carência, o que muda nas sessões/e-mail/login depois"
│   ├── 05-hierarquia-acessibilidade-360-1280.md ← "o que se vê em ~5 s, ordem de foco, estrutura ASCII, atributos, alvos, aria, teclado, 2 temas"
│   ├── 06-heuristicas-e-riscos.md               ← "o que sustenta o desenho nas 10 heurísticas, riscos, o que se evita"
│   ├── 07-criterios-aceite-ed.md                ← "como se prova que ficou certo" (ED-01…ED-36: tela, método, esperado, P0/P1/P2) — base do E3 e do U6
│   ├── 08-decisoes-abertas.md                   ← "o que depende do dono e o que se recomenda" (DE-01…DE-06)
│   └── 09-handoff-e2-e3-u4.md                   ← "o que E2, E3, U4 e U5/U6 consomem daqui" (telas, componentes, rotas, AC, contrato, migração, textos legais)
└── 03-dossiers\                                 ← L3: evidência bruta (biblioteca de referência, plana)
    ├── 01-fontes-lidas.md                       ← tudo que foi lido, com `arquivo:linha`
    ├── 02-api-dados-e-legal-hoje.md             ← o que existe de rota/export/membros, o que o esquema faria num DELETE, retenções e páginas legais
    └── 03-decisoes-e-criterios-vigentes.md      ← citações de ADR-0002/0009/0011/0012, `03`, `08` (AC-058/AC-140), U1 (`13`)
```

## Como consumir por papel

| Consumidor | Lê primeiro | Depois (se precisar) |
|---|---|---|
| Dono / orquestrador | `01-summary\resumo-ux.md` | `02-analysis\08-decisoes-abertas.md` · `01-onde-vive-e-mapa-telas.md` §2–3 |
| UI Designer (E2) | `05-hierarquia-acessibilidade-360-1280.md` · `03-copy-pt-br.md` | `02-fluxos-e-consequencias.md` · `01-onde-vive…` §3–4 |
| E3 (artefatos + `ux\08`) | `02-fluxos-e-consequencias.md` · `07-criterios-aceite-ed.md` | `03-copy` · `05-hierarquia` · `09-handoff-e2-e3-u4.md` |
| U4 (spec técnica) | `01-onde-vive…` §7 · `02-fluxos…` §0–1, §6 · `04-confirmacao-forte-e-efeitos.md` | `07-criterios-aceite-ed.md` · `03-dossiers\02-api-dados-e-legal-hoje.md` · `09-handoff…` §4 |
| U6 (e2e) | `07-criterios-aceite-ed.md` (métodos e esperados) | `02-fluxos…` §2–3 · `03-copy` |
| Quem audita | `03-dossiers\01-fontes-lidas.md` | qualquer camada L2 → L3 |

## Proveniência e limites (o que esta pirâmide é e o que não é)

- **Base lida (somente leitura):** `ux\13-auth-ux\` (U1 — telas AV-01…AV-10, fluxos, copy, critérios AX, decisões), `ux\14-auth-ui\01-summary\resumo-ui.md` (U2), `ux\03-arquitetura-informacao.md` (5 abas, segundo nível, rotas, ajuda, estados), `ux\08-criterios-aceite.md` (AC-058, AC-107…AC-142), `decisoes\ADR-0001…0015`, `docs\api\referencia.md`, `app\docs\fase-b\contrato-api.md`, `app\docs\fase-b\modelo-dados.md`, `app\docs\fase-b\arquitetura.md`, `docs\operacao\dominio.md`, `docs\operacao\runbook.md`; código deste repo: `app\server\src\housekeeping.js`, `app\web\src\screens\Ajuda.jsx`, `Publicas.jsx`, `Campanha.jsx`, `Legais.jsx`, `router.js`.
- **Não lido (proibido):** `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\`, designs anteriores, `docs\plano\`, `docs\investigacao\`, `mestral-rpg-app-design`.
- **Não alterado:** `ux\04…08`, `decisoes\`, `app\`, `docs\`.
- **Convenção de evidência:** `[V]` = fato lido neste repo (linha em `03-dossiers\01-fontes-lidas.md`); `[D]` = decisão de design desta análise (E1); `[NV]` = não verificado (teste com pessoas, leitor de tela real, iOS/TalkBack, entregabilidade de e-mail, tempos de resposta).
- **O que ainda não existe e esta pirâmide pressupõe do U4/U5:** rota de impacto e rota de exclusão; regra de transferência de GM (hoje **não há** rota para trocar o papel de mestre de uma mesa — `referencia.md` §2/§3); serviço de e-mail (Resend — U1 D-02) para a mensagem de confirmação; migrações para neutralizar as FKs `events.actor_user_id`, `invites.used_by`, `rolls.user_id` (a cascata atual **não** apaga nem anonimiza direito — `03-dossiers\02-api-dados-e-legal-hoje.md`).
- **Textos legais existentes que esta pirâmide manda revisar (não altera aqui):** a Política de Privacidade (§6) diz «para encerrar a conta, use o canal de contato abaixo» e o canal está **pendente de definição** (`Legais.jsx:112,118`); o canal de contato também aparece no e-mail de confirmação — vira pergunta ao dono (DE-05).

## SOURCES (NAVEGAÇÃO — ENTRADA)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\01-summary\resumo-ux.md` → L1: veredito, decisões, o que muda p/ E2/E3/U4, aberturas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md` → onde a ação mora, rotas e telas, deltas, API esperada, cortes
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md` → destino de cada dado, fluxos F-01…F-06, matriz de estados, saídas, e-mail
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md` → copy PT-BR final das 3 telas, blocos, erros e e-mail
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md` → por que esta confirmação, sem carência, efeitos e pós-exclusão
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md` → ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, temas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\06-heuristicas-e-riscos.md` → 10 heurísticas, riscos, o que se evita
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md` → ED-01…ED-36 testáveis (tela, método, esperado, prioridade)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\08-decisoes-abertas.md` → DE-01…DE-06 para o dono, com recomendação
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\09-handoff-e2-e3-u4.md` → o que cada card seguinte consome daqui
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md` → evidência `arquivo:linha`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md` → rotas, esquema, retenções e páginas legais de hoje
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\03-decisoes-e-criterios-vigentes.md` → ADRs e critérios vigentes citados
