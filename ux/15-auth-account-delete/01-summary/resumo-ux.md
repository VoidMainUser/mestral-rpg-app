# Resumo UX — Excluir a própria conta (Sua conta → Excluir minha conta)

- **Card:** E1 · **Data:** 2026-12-30 · **Escopo:** só a exclusão da própria conta (conta global). Nada implementado; `ux\04…08` intocados.

**Veredito:** hoje o usuário **não tem** como apagar a própria conta: não existe rota de exclusão (`referencia.md:24-35`), nem tela; a Política de Privacidade manda «usar o canal de contato abaixo» e o canal está **pendente** (`Legais.jsx:112,118`). O desenho fecha isso com **3 telas (`SC-01…SC-03`), 6 fluxos (`F-01…F-06`) e 36 critérios (`ED-01…ED-36`)** — sem 6ª aba, sem modal, sem rota que apague dados de terceiros.

**As 8 decisões que definem o desenho**
1. **Onde vive:** em **`Sua conta` (`/conta`)**, rota autenticada fora do shell → bloco final **«Excluir minha conta»** → **`/conta/excluir`** (aviso + confirmação). Entra-se por `/campanhas` (cartão da conta → [Sua conta]) e por **Ajuda → Conta → [Sua conta]**. Nunca em `Campanha → Ajustes` (é da campanha, e o mestre ali exclui a *campanha*), nunca no cabeçalho, nunca em `/entrar`. 2 toques do hub ao aviso, 3 de dentro de uma mesa (`01` §2–3).
2. **Página, não diálogo:** o aviso é longo e muda por mesa (inventário + bloco por mesa + cópia + confirmação) — não cabe num modal em 360×800 e precisa de link direto e do botão «Voltar» (`01` §4).
3. **O que é apagado:** conta (nome, e-mail, senha, login Google), sessões em todos os aparelhos, personagens/fichas/retratos, biblioteca privada de NPCs, convites criados, participações e **mensagens/sussurros/rolagens** nas mesas onde é **jogador** (`02` §1).
4. **Mesas:** **jogador** → sai; o personagem sai das fichas e da mesa; a mesa continua. **Mestre e único membro** → a mesa inteira é apagada (cascata). **Mestre com outros membros** → **é obrigatório escolher quem passa a ser mestre**; a mesa continua **como está** (fichas, notas, sessões, handouts, feed) e o nome/e-mail do antigo mestre vira **«Conta excluída»** — não se apaga dado de terceiros (`02` §1; DE-02).
5. **O que não é apagado:** os dados das outras pessoas; as mesas que continuam; as cópias de segurança (expiram sozinhas em até 90 dias — `Legais.jsx:102`); registros técnicos sem nome/e-mail. A tela diz isso (`03`).
6. **Confirmação forte:** conta com senha → **senha atual** + digitar **EXCLUIR**; conta só-Google → **e-mail da conta** (ecoado) + **EXCLUIR**, **sem** ida ao Google; botão destrutivo desabilitado até tudo válido **e** a razão dita em texto (sem botão mudo). «Não tem volta» com todas as letras (`04`).
7. **Efeito imediato, sem carência e sem segunda chance:** exclusão na hora (LGPD; evita «e-mail em uso» num login que «não existe»); sessões revogadas em todos os aparelhos (cookie limpo, WS fecha 4401, outra aba cai em `/entrar?motivo=sessao`); **e-mail de confirmação** por Resend (sem link); tela final **`/conta/excluida`** → **[Entrar]**; o e-mail fica livre para uma conta nova, **vazia**; login de novo responde o genérico «E-mail ou senha não conferem…» (`04` §2–6).
8. **Alternativa antes:** «Quer guardar uma cópia antes?» — para cada mesa em que é **mestre**, [Exportar «{mesa}» (JSON)] (rota existente `GET /api/campaigns/:id/export`, `referencia.md:176`); para **jogador**, texto honesto (não há download). Exportar da conta inteira fica como pergunta (DE-04).

**O v2 não faz (cortes):** export da conta inteira (rota nova), re-autenticação Google, carência de 30 dias com «cancelar exclusão», «pausar conta», 2FA, apagar só as mensagens mantendo a conta, «sair da mesa» (ADR-0012:37), canal de contato/suporte.

**O que muda para os próximos cards**
- **E2 (UI):** desenhar 3 telas em 360×800 primeiro (contrato em `05`), 2 temas, mais 2 deltas: botão [Sua conta] no cartão da conta de `/campanhas` e na Ajuda → Conta. Reusa `.ms-btn--destrutivo--48`, campos e alertas do DS.
- **E3 (artefatos + `ux\08`):** rotas novas `/conta`, `/conta/excluir`, `/conta/excluida` (`excluida` na lista de públicas do router); **incorporar ED-01…ED-36 como AC-143+**; atualizar `03` (§3.6 Ajuda → Conta, §3.7 rotas, §7 «Sair/Conta») e `08`.
- **U4 (spec):** `GET /api/auth/account/impact` + `POST /api/auth/account/delete` (corpo estrito com `confirm:'EXCLUIR'`, `password` ou `email`, `transfers`), transferência de GM, revisão das FKs (`events.actor_user_id`, `invites.used_by`, `rolls.user_id`), rate limit/CSRF, e-mail Resend e **revisão dos textos legais** (`Legais.jsx:112,117,118`).

**Decisões abertas para o dono (mínimas, cada uma com recomendação — `08-decisoes-abertas.md`):** DE-01 exclusão imediata × carência de 30 dias (recomendo imediata) · DE-02 o que fica da mesa que o mestre entrega (recomendo: fica, autoria «Conta excluída») · DE-03 conta só-Google: e-mail+EXCLUIR (recomendo) × re-autenticar no Google · DE-04 «baixar meus dados»: só o export existente (recomendo) × export da conta inteira · DE-05 canal de contato oficial (hoje pendente; não invento endereço) · DE-06 última conta pode se excluir (recomendo: sim, volta ao primeiro acesso). **DE-01, DE-02, DE-03 e DE-05 bloqueiam o U4** se o dono não aceitar a recomendação.

**Confiança e limites:** análise de arquivos, código e ADRs deste repo (evidência `arquivo:linha` em `03-dossiers\01-fontes-lidas.md`); **não** verificado: teste com pessoas, leitor de tela real, iOS/TalkBack, tempo de resposta, entregabilidade do e-mail e a própria existência do envio (depende do card de e-mail — U1 D-02).

SOURCES (NAVEGAÇÃO — CAMADA 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Onde a ação mora (alternativas descartadas), 3 telas/rotas, deltas mínimos, API esperada, cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Matriz do destino de cada dado, fluxos F-01…F-06, matriz de estados, saídas, e-mail
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md
 -> Copy PT-BR final de SC-01…SC-03, blocos por mesa, erros, e-mail
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\04-confirmacao-forte-e-efeitos.md
 -> Confirmação (senha / só-Google / EXCLUIR), irreversível, sem carência, efeitos e pós-exclusão
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md
 -> ~5 s, ASCII 360→1280, foco, atributos, alvos, aria, teclado, 2 temas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\06-heuristicas-e-riscos.md
 -> 10 heurísticas, riscos e o que se evita
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md
 -> ED-01…ED-36 (24 P0, 11 P1, 1 P2) com tela, método, esperado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\08-decisoes-abertas.md
 -> DE-01…DE-06 para o dono, com recomendação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\09-handoff-e2-e3-u4.md
 -> O que E2, E3, U4 e U5/U6 consomem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md
 -> Evidência bruta `arquivo:linha` de tudo que foi lido
