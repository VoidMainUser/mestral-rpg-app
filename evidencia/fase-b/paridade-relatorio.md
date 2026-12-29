# B4 · Relatório de paridade (resumo da matriz)

Matriz completa: `app\docs\fase-b\paridade-final.md` (23 linhas). Resumo:

| Status | Linhas | Itens |
|---|---|---|
| OK | 13 | 1 acesso · 2 campanhas · 3 convites · 6 rolagem · 7 V/D · 8 ficha · 9 template · 12 catálogo · 17 PWA · 18 tema claro · 19 splash · 22 erros/estados · 23 licença |
| PARCIAL | 5 | 4 convite-logado (`/join` verde no servidor; «outra mesa» não dirigida no e2e) · 5 mesa/WS (F1) · 10 combate (F5) · 20 ajuda 1º uso · 21 acessibilidade (F6) |
| FALHA | 4 | 11 morte no combate (F5) · 13 NPC projeção (F4) · 14 notas/handout (F2/F3) · 15 export/import `death_save` (F7) |
| SEM TESTE | 1 | 16 retrato no e2e (upload pelo SO não dirigido; servidor coberto por `join-portrait.test.js`) |

**Suítes:** server 98/98 · web 88/88 (`npm test` na raiz de `app\`). **Contrato:** 76 rotas provadas por `contrato-rotas.test.js`.

**E2e (app real):** 1280×720 e 360×800 — 55 OK / 9 FALHA / 1 NV por viewport (65 checagens). Falhas concentradas em: entrega ao jogador (sussurro/handout/Caderno/NPC), turno do caído, foco ao fechar diálogo (Esc) e reimport com `death_save`. Detalhe, passos e prints em `resumo-validacao.md` §3. Veredito: **REPROVADO**.

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md -> matriz linha a linha com teste nomeado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\resumo-validacao.md -> F1–F7 reproduzíveis com prints
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\screenshots\ -> 60 prints (30/viewport)
