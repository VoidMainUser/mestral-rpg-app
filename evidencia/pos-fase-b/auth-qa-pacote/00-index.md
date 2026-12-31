# Evidência — QA do auth v2 (U7, navegador real)

Pacote de aceitação do auth v2: suítes reais + probe Playwright próprio
(1280×720 e 360×800, teclado, 2 temas) contra `app\server` local com DB
temporário e mailer stub (`MAIL_TRANSPORT=memory`, `NODE_ENV=e2e`).
Scripts temporários fora do projeto, em
`%LOCALAPPDATA%\hermes\profiles\qa-engineer\cache\scratch\u7-probe\`
(`probe.mjs`, `probe2.mjs`, `probe3.mjs` + `results3.json`).

- **Resumo/veredito:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\auth-qa.md`
- **Matriz de paridade:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md`
- **Prints deste probe:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\auth-shots\` (arquivos numerados `01-`…`14-`, `41-42`, `61-72`)

SOURCES (navegação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\auth-qa.md
 -> veredito, tabela OK/FALHA/NV completa, falhas com esperado×obtido, NV
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md
 -> matriz atualizada com as linhas do auth v2 (tela → rota → teste → status)
C:\Users\jonna\AppData\Local\hermes\profiles\qa-engineer\cache\scratch\u7-probe\results3.json
 -> medições brutas do probe 3 (JSON; probes 1–2 no mesmo diretório)
