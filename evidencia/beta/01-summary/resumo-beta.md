# Resumo beta — parcial (blocked: cofre do perfil vazio; setup já resolvido)

**Veredito:** NÃO LIBERAR como “pass completo”. Superfície pública OK com ressalvas; 6 de 7 blocos de jornada sem executar. **2ª tentativa:** `GET /api/auth/status → {"setupRequired":false}` e `/api/health ok`, `/entrar` sem “0 usuários” (img/13) — a conta existe. O bloqueio agora é só o cofre: `browser_vault list` deste perfil (`beta-tester`) retorna `items=[]` em `browser` e `preview`; sem item, não entro sem digitar senha (proibido).

| Gravidade (card) | Contagem (parcial) |
|---|---|
| Bloqueador | 1 (BETA-01 acesso/setup em produção) |
| Atrito | 2 (BETA-02 foco azul fora da marca; BETA-03 splash/offline sem texto de estado) |
| Polimento | 3 (BETA-04 “0 usuários” exposto; BETA-05 link Entrar <44px; BETA-06 metade inferior vazia) |

Top achados: setup vazio valida bem em PT-BR nos dois viewports (sem overflow, alvos 48px); convite inválido honesto sem vazar mesa; 404 com saída; licença pública completa. Foco visível é azul `rgb(155,212,255)` — acessível, mas fora da paleta “vela e tinta”.

Próxima ação (operador): tornar o login «Mestral-RPG» visível **para o perfil `beta-tester`** no cofre (Desktop → Settings → Passwords & Logins no escopo desse perfil, ou `hermes vault add` sob esse perfil) → desbloquear/comentar → retomar sessões beta-gm/beta-player para J01–J13 (campanha, convite válido, template 5e2024, mesa ao vivo/sussurro/handout/CD/privada, ficha→rolagem/V-D, combate/morte, NPC/notas/sessões, export/import, tema claro persistindo, PWA offline fila).

SOURCES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\02-analysis\cenarios-e-achados.md -> detalhe por jornada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\03-dossiers\notas-de-campo.md -> medições DOM
