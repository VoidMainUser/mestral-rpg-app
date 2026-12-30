# Resumo UX — Login v2 (Google, criar conta, recuperação por e-mail)

- **Card:** U1 · **Data:** 2026-12-30 · **Escopo:** só a camada de entrada (fora do shell). Nada implementado.

**Veredito:** o login atual é pobre por três ausências objetivas, não por falta de estilo: não há Google, não há cadastro público e não há recuperação (`docs\api\referencia.md:35`; `Publicas.jsx:144,148`) — e a única tela existente ainda erra o básico (autofocus que abre o teclado antes do conteúdo, `Publicas.jsx:136`; erro só em alerta único; sem mostrar/ocultar senha; termo «0 usuários»). O v2 fecha isso com **10 telas públicas/entrada (`AV-01…AV-10`), 9 fluxos (`F-01…F-09`) e 36 critérios de aceite (`AX-01…AX-36`)**, sem tocar no shell, sem modal e sem script externo.

**As 7 decisões que definem o desenho**
1. **Google = redirect puro** (Authorization Code + PKCE no servidor; sem popup, sem script/imagem do Google) com botão próprio «Continuar com o Google» em `/entrar` (1ª ação), `/criar-conta` e no aceite do convite (`02` §0).
2. **Google com e-mail verificado de conta que já existe → vincula automático** (mesma conta, senha antiga continua); e-mail do Google não verificado ou ausente → recusa com saída (`02` §0; `AX-19`).
3. **Cadastro público com resposta uniforme + ativação por e-mail** (`/criar-conta` → sempre `/criar-conta/enviado` → link 24 h → `/confirmar-email`): é o único jeito de não revelar quem tem conta (`01` §2, §6; `AX-23`, `AX-27`).
4. **Recuperação: `/esqueci-senha` → sempre `/esqueci-senha/enviado` → link 30 min → `/redefinir-senha?token=…` → sucesso volta a `/entrar?motivo=senha`**; link inválido/expirado/usado = uma mensagem só com [Pedir novo link] (`AX-28…AX-30`).
5. **Senha: 10 caracteres, sem exigência de símbolo/número/maiúscula, «Pode ser uma frase.», sempre [Mostrar]/[Ocultar], sem campo de confirmação** — mesma regra em setup, cadastro, aceite, redefinir e trocar (`01` §5; `AX-22`).
6. **«Trocar senha» sai de `/redefinir-senha` e vira `/trocar-senha`** (autenticada, via Ajuda → Conta); `/redefinir-senha` passa a ser o link do e-mail (`01` §2; `AX-34`).
7. **Convite pelo fluxo mínimo:** o login (senha ou Google) volta para a prévia com sessão → **1 toque em «Entrar nesta mesa»** (`/join`); sem `join` automático; `409 email_taken` passa a dizer «Seu convite continua valendo…» (`01` §4; `AX-31`, `AX-32`).

**O que o v2 não faz (cortes):** 2FA, magic link, outros provedores, CAPTCHA, popup/GIS, «lembrar de mim», confirmação de senha, medidor de força, Google no setup do 1º mestre, tela de conta/logins vinculados, encerrar sessões por dispositivo, e-mails promocionais (`01` §7).

**O que muda para os próximos cards**
- **U2 (UI):** desenhar 10 telas em 360×800 primeiro (contrato de ordem/foco/alvos em `04`), dois temas, botão Google sem logo externo.
- **U3 (artefatos + `ux\08`):** criar AV-01…AV-10 (novas AV-02..07, reformadas AV-01/07, movida AV-10, deltas AV-08/09), **substituir AC-054** e incorporar `AX-01…AX-36` como AC-107+.
- **U4 (spec):** rotas novas de cadastro/verificação/recuperação/Google, envio de e-mail (SMTP + `mestral-rpg.com.br`), respostas uniformes, `403 email_not_verified`, e o roteador bloqueando tudo em `/primeiro-acesso` enquanto `setupRequired=true`.

**Decisões abertas para o dono (mínimas, cada uma com recomendação — `08-decisoes-abertas.md`):** **D-01 já respondida** pela operação (card D1): app canônico em `https://mestral-rpg.com.br`, `www`→301, `.fly.dev` como alias (falta o dono digitar os 5 registros DNS). Em aberto: D-02 credenciais/DNS do e-mail (rumo Resend já registrado em `docs\operacao\dominio.md:49`) · D-03 rótulo «Continuar com o Google» (opção literal «Entrar com o Google») · D-04 senha 10 (opção 8) · D-05 cadastro uniforme com ativação (recomendo) · D-06 vínculo automático do Google (recomendo) · D-07 sem Google no setup. **D-02, D-05 e D-06 bloqueiam o U4** se o dono não aceitar a recomendação.

**Confiança e limites:** análise de arquivos e código deste repo (evidência `arquivo:linha` em `03-dossiers\fontes-lidas.md`); **não** verificado: teste com usuários, leitor de tela real, aparelho iOS/TalkBack, tempo de resposta e entregabilidade de e-mail (dependem do U4/dono).

SOURCES (NAVEGAÇÃO — CAMADA 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Mapa das 10 telas/rotas (AV-01…AV-10), política de senha, API esperada e 18 cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> Fluxos F-01…F-09, decisões do Google, matriz vazio/carregando/erro/offline e e-mails
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Copy PT-BR final de todas as telas e erros
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Hierarquia ~5 s, estruturas ASCII 360→1280, atributos de campo, foco, alvos, aria, tema
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\05-ajuda-primeiro-uso.md
 -> Encaixe nas 3 camadas de ajuda, linhas de verdade e não-insistência
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\06-heuristicas-e-riscos.md
 -> 10 heurísticas de Nielsen aplicadas, comparação com a tela atual, riscos e bordas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> AX-01…AX-36 (22 P0, 14 P1) com tela, método, esperado — base do U3 e do U7
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\08-decisoes-abertas.md
 -> D-01…D-07 para o dono, com recomendação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md
 -> Evidência bruta `arquivo:linha` de tudo que foi lido
