# 08 · Decisões abertas para o dono (mínimas) — com recomendação

- **Card:** U1 · **Data:** 2026-12-30
- **Regra:** só o que muda escopo/segurança/custo e não é decisão de UX. **Cada item já vem com a recomendação adotada no plano** — U2/U3 seguem sem esperar; o dono pode mudar antes do U4/U5.
- Os itens marcados **bloqueia U4** exigem resposta (ou aceite da recomendação) antes da spec técnica; os outros podem seguir com a recomendação.

| ID | Pergunta | Recomendação (assumida no plano) | Alternativa | Bloqueia |
|---|---|---|---|---|
| **D-01** | O app passa a ser servido também em `https://mestral-rpg.com.br` (domínio novo) ou continua só em `https://mestral-rpg.fly.dev` com e-mails saindo de `@mestral-rpg.com.br`? | **Servir o app em `https://mestral-rpg.com.br`** (apex; `www` redireciona; Fly com certificado no domínio) — links de e-mail, cookie e marca no mesmo domínio; `fly.dev` continua como alias. Coerência e entregabilidade | manter só `fly.dev` e apontar os links para ele (funciona, mas remetente e destino em domínios diferentes) | **bloqueia U4/U5** (URL dos links e cookie) |
| **D-02** | Qual provedor de e-mail transacional (SMTP/API) envia os 2 e-mails (ativação e nova senha), e quem configura SPF/DKIM/DMARC de `mestral-rpg.com.br`? | **Provedor transacional com API/SMTP e domínio verificado** (ex.: Resend/Postmark/SES — escolha técnica do U4 + credenciais do dono); remetente «Mestral `nao-responda@mestral-rpg.com.br`», sem Reply-To. Sem isso não há o fluxo de recuperação | — | **bloqueia U4/U5** (dependência de infra) |
| **D-03** | Rótulo do botão Google: «Continuar com o Google» ou «Entrar com o Google»? | **«Continuar com o Google»** — serve para entrar e para criar conta, um só rótulo em todas as telas | «Entrar com o Google» (o pedido literal); troca 1 string | não (só copy) |
| **D-04** | Senha mínima: manter **10** caracteres (regra atual do servidor) ou baixar para 8? | **10 caracteres, sem exigir símbolo/número/maiúscula**; «Pode ser uma frase.» — uma regra só em todas as telas, sem migrar regra do servidor | 8 caracteres (exige baixar o limite em setup/aceite/troca e é política nova) | não (recomendação já vale para a UI; 8 só se o dono pedir) |
| **D-05** | Cadastro público: resposta **uniforme** com ativação por e-mail (ninguém entra antes de clicar no link) ou login imediato com `409` para e-mail existente? | **Uniforme com ativação** — única forma de não revelar quem tem conta; custa 1 passo (abrir o e-mail) e ganha-se «e-mail confirmado» para o vínculo com Google | login imediato + `409` (menos atrito, mas enumera contas) | **bloqueia U4** (desenho das rotas de signup/verify) |
| **D-06** | Vincular automaticamente o Google a uma conta que já existe com o mesmo e-mail (verificado pelo Google), mantendo a senha antiga? | **Sim, vincular automático** — e-mail verificado pelo Google prova a posse; evita beco de «e-mail já existe» e conta duplicada | exigir a senha atual para vincular (mais seguro contra e-mail comprometido, mas vira beco para quem esqueceu a senha) | **bloqueia U4** |
| **D-07** | Botão Google também no Setup do 1º mestre (`/primeiro-acesso`)? | **Não** — o setup segue só com nome + e-mail + senha (bootstrap de 1 conta é transação única); o dono vincula o Google depois entrando com ele | incluir «Continuar com o Google» no setup (mais uma forma de fechar o bootstrap; +1 caminho de teste) | não |

**Nada mais está em aberto.** O que é decisão de UX já está fechado em `01`–`06` (redirect-only, vínculo automático, senha 10 sem composição, sem confirmação de senha, sem 2FA/magic link/CAPTCHA/outros provedores, `join` não automático no convite, «Trocar senha» em `/trocar-senha`, domínio do remetente, prazos 30 min / 24 h).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Onde D-01…D-07 encostam nas rotas e na API esperada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> Fluxos que dependem de D-01, D-02, D-05, D-06
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\api-auth-hoje.md
 -> Estado atual sem e-mail/Google e restrições de segurança
