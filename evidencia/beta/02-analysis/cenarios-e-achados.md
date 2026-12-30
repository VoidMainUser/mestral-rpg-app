# Cenários e achados — P4 beta (parcial)

Ambiente: prod Fly, navegador real via browser_exec, sessões isoladas `beta-gm` (visitante também), 1280×720 + 360×800 via CDP Emulation. API pública: `GET /api/auth/status → {"setupRequired":true}`.

## J01 · Setup do mestre — PARCIAL (passos 1 ok; 2–6 bloqueados)
- Passos: abrir `/` → redireciona `/primeiro-acesso` (“PRIMEIRO ACESSO · 0 USUÁRIOS”, nome/e-mail/senha≥10, CTA único). Submeter vazio → “Confira os campos” + 3 mensagens inline PT-BR, formulário preservado. Medido 1280: `scrollWidth=1280=innerWidth`, 0 elementos à direita; alvos 560×48. 360: `sw=360`, 0 overflow.
- Esperado (ux/02 J01.1): validação local antes de enviar; offline diz precisa de conexão. Visto: validação ok; offline só no shell público (ver J12 parcial).
- BETA-01 Bloqueador/Capability: **setup resolvido em prod** (`setupRequired:false`, `/entrar` sem “0 usuários”, img/13), mas **cofre do perfil `beta-tester` vazio** (`browser_vault list items=[]` em `browser` e `preview`). Não digitei senha. Campanha/convite/template do GM = não executados. Evidência: imgs/01,07,10,13; curl `/api/auth/status`+`/api/health`.
- BETA-02 Atrito/Visual: foco azul `outline rgb(155,212,255) 2px` (computed style) — visível (bom), clashing com marca. imgs/01,07.
- BETA-04 (resolvido em prod) Polimento/Content: “0 USUÁRIOS” expunha estado interno; hoje `/api/auth/status setupRequired:false` e `/entrar` limpo (img/13). Mantido no histórico como observado na 1ª passagem.
- BETA-05 Polimento/Acessibilidade: link “Entrar” ~34×44 (1280 medido; texto ~18px altura em 360 no print) abaixo de 44px de altura plena.
- BETA-06 Polimento/Visual: terço/metade inferior vazia nos dois viewports.

## J02 · Visitante do convite — prévia inválida OK; aceite bloqueado
- Token inválido `…/convite/token-invalido-BETA`: “Este convite não vale mais / Convite inválido / Ele expirou, já foi usado ou foi revogado. Peça um novo link ao mestre.” + “Já tenho conta — entrar” + Licença. **Nada da mesa vaza** (AC-044 parcial ok). 1280+360. Evidência: imgs/03,09.
- Aceite com conta nova, ficha template 5e2024 (5 escolhas), editar ficha: **não executado** (sem GM→convite válido; sem credencial BETA).

## J03/J04/J05/J06/J07/J08/J09/J10/J11/J13/J14/J15/J16 — NÃO EXECUTADOS (autenticados)
Mesa ao vivo (mensagem, sussurro par GM↔jogador, handout pública/gm_only, CD 1 gesto, rolagem privada GM, tempo real 2 sessões, retomada por seq após reload), ficha→rolagem/V-D/cancelamento, combate (iniciar das fichas, turno, condição, dano, PV0→teste de morte cobrado no turno, 3×3, estável/morto, cura, pular turno, encerrar), catálogo/NPC por campos, notas gm_only×públicas, sessões/crônica, export/import, tema claro persistindo (Ajuda→Este dispositivo→Aparência), splash timing 1× sessão, reset senha: todos exigem sessão. Motivo único: BETA-01. Não-testado ≠ aprovado.

## Superfície pública extra (evidência real)
- `/entrar`: “A mesa ainda não foi configurada. Criar a conta de mestre.” Submeter vazio → “Informe e-mail e senha.” Ordem Tab: skip→logo→h1(-1)→e-mail→senha→Entrar→Trocar senha→Licença→Criar conta. imgs/02,08.
- `/licenca`: SRD 5.2.1 CC BY 4.0 completo, público sem login; “Voltar para Entrar”. img/04. OK (AC-057 P2).
- `/rota-que-nao-existe-BETA`: “Página não encontrada” + “Ir para Minhas campanhas” (sem beco). img/05. OK.
- `/redefinir-senha` (produção diverge de ux/02 J15): “Trocar senha — Entre com a sua conta… o mestre não gera código” + “Entrar para trocar a senha”. Registrar como **divergência de contrato** a confirmar com P3/K-ref: journey J15 do roteiro da noite não se aplica a esta build. Severidade: Atrito/docs (contado em BETA-03? não — observação, sem print nomeado; texto DOM em L3).
- Privacidade visitante (parcial): prévia inválida e 404 não mostram conteúdo/controles de GM. Privacidade jogador×GM autenticada: não testada.

## J12 · Offline/PWA — PARCIAL (shell público)
- Manifest válido (nome Mestral RPG, standalone, ícones 192/512/maskable, theme #12100d); SW registrado escopo `/`.
- CDP offline + reload `/entrar`: shell servido do cache com login visível; DOM traz “Mestral / Abrindo o Mestral…” (splash) junto. Print img/11 capturado em frame de splash (só logo+wordmark, sem texto “Abrindo…” visível no frame) → **BETA-03 Atrito/UX**: em travamento de frame, splash sem texto/indicador parece tela travada; timing ≤1,2s e fila/reconexão sem duplicar exigem sessão autenticada — não verificados.
- Voltar online: login recarrega normal. img/12.

## Tema claro / splash (autenticado) — NÃO VERIFICADO
Controle em Ajuda→Aparência, persistência `mestral.tema`, flash, contraste claro: exigem conta. Público: `localStorage mestral.tema=null` (padrão escuro), `sessionStorage mestral.splash.visto=1`, `html class=sem-splash` após primeira visita na sessão.

| ID | Sev. | Persona | Título | Evidência |
|---|---|---|---|---|
| BETA-01 | Bloqueador | GM/visitante | Setup OK (`setupRequired:false`); cofre do perfil vazio | imgs/01,07,13; curl status/health; vault list=[] |
| BETA-02 | Atrito | todos | Foco azul fora da marca | computed outline; imgs/01,07,10 |
| BETA-03 | Atrito | todos | Splash offline sem feedback legível no frame | img/11 |
| BETA-04 | Polimento (resolvido) | visitante | “0 USUÁRIOS” exposto na 1ª passagem; hoje ausente | imgs/01,07,13 |
| BETA-05 | Polimento | visitante | Alvo “Entrar” <44px altura | medição 34×44 / print 360 |
| BETA-06 | Polimento | todos | Grande vazio inferior | imgs/01,07 |

SOURCES
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\beta\03-dossiers\notas-de-campo.md -> textos DOM e medições
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md -> esperado J01-J16
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md -> ACs citados
