# 07 · Decisões abertas (DP-01…DP-10) — para o dono, com recomendação

- **Card:** PU1 · **Data:** 2026-12-31 · **Legenda:** **status** = `decidida por esta UX` (vale já para PU2–PU5, está nas camadas L2) × `aberta` (recomendação forte; se o dono decidir diferente, o delta entra no PU2/PU4/PU5 antes de implementar).
- **Nenhuma das abertas (`DP-03`, `DP-05`, `DP-07`, `DP-08`, `DP-10`) bloqueia o PU2.** **DP-01** bloqueia o PU4.

| ID | Pergunta | Recomendação (e por quê) | Alternativa | Status |
|---|---|---|---|---|
| **DP-01** | Quais tipos de aviso no v1? | **Os 3**: `convites` (aceito), `vez`, `sessao`. Todos saem de fato que o app já gera e tem destinatário ≠ ator (`01` §2) | Só `vez`; ou incluir sussurro/mensagem (expõe conteúdo privado) | **decidida por esta UX** (aberta ao dono; bloqueia PU4) |
| **DP-02** | Quiet hours no v1? | **Não.** Frequência baixa; o SO já silencia. Barato e eficaz: não notificar quem está online na campanha + um aviso por mudança de turno + `tag` que substitui | Quiet hours por fuso (exige agendador, fuso por usuário, migração e mais estados) | **decidida por esta UX** |
| **DP-03** | Ativar pelo cartão de `/conta` liga quantos tipos? | **Os 3** (a lista está à vista; a usuária desliga o que não quer). Ativar pelo banner liga **só** o tipo do momento — e, como `GET /status` devolve `prefs: null` para quem nunca escolheu, o `PUT` do banner manda os outros dois `false` (REV24-01); se o `PUT` falhar, o usuário fica assinado mas sem tipo ligado (nada é enviado) | Ligar nenhum e obrigar a escolher 3 toggles (mais um passo, risco de zero avisos) | aberta (recomendo) |
| **DP-04** | Listar aparelhos ou só o total + «desativar nos outros»? | **Só o total + «Desativar nos outros aparelhos»** no v1. Lista por aparelho pertence ao SES1 (sessões), que mostra rótulo/último uso | Lista por aparelho no push (duplica a tela e exige `user_agent`, DP-09) | **decidida por esta UX** |
| **DP-05** | Push de «convite recebido» para o convidado? | **Não.** Já existe o e-mail do convite (Resend, ADR-0017); o token só existe em hash (`invites.route.js:255-263`, ADR-0020) → não há URL para abrir; o push só diria «olhe o e-mail» | Aviso seco «Você foi convidado» → `/campanhas` (valor baixo, mais um tipo para gerenciar) | aberta (recomendo) |
| **DP-06** | Desativar este aparelho sem conexão? | **Sim:** cancela a assinatura local na hora (para de receber de fato) e envia o `DELETE` quando a rede voltar (`pendenteRemocao`) | Exigir conexão (mais simples, mas pior para revogar privacidade) | **decidida por esta UX** |
| **DP-07** | Pedir por banner contextual ou só no cartão? | **3 momentos + cartão**, com **uma exibição por momento e por aparelho** (`visto.<momento>='1'`, no máximo 3 ao todo — REV24-06) e dispensa permanente por aparelho (`dispensado='1'`) | Só o cartão em `/conta` (menos chance de ativação; a usuária nunca descobre) | aberta (recomendo) |
| **DP-08** | iOS fora do PWA instalado | **Instrução inline** («No iPhone e iPad, é preciso instalar o app» + o texto de instalação que já existe) na variante F; nenhum banner | Esconder o bloco no iOS (a usuária instalada nunca descobre que existe) | aberta (recomendo) |
| **DP-09** | Guardar `user_agent` da assinatura? | **Não no v1** (minimização; não é exibido para ninguém). Guardar `id`, datas e `revoked_at` | Guardar UA truncado para o SES1 rotular aparelho (ajusta a Política e o contrato) | aberta (recomendo) |
| **DP-10** | Quem edita a Política e qual vigência? | **PU5** aplica o texto de `08` §5 em `Legais.jsx` no mesmo deploy e sobe `VIGENCIA` para a data do deploy (hoje `30 de dezembro de 2026`, `Legais.jsx:15`); o contato do responsável continua o `CONTATO_PENDENTE` | Deixar a Política para um card à parte (o push no ar sem o texto viola a finalidade) | aberta (recomendo) |

## Nota de rastreio
- **DP-01** → `01` §2; `09` §4.
- **DP-02** → `02` §3; `09` §4.
- **DP-03** → `02` F-01 3a × F-02 3a; `09` §5.
- **DP-04 / DP-09** → `01` §4.1; `08` §3.
- **DP-05** → `01` §2 linha 5; `08` §1.
- **DP-06** → `02` F-05; `09` §5.
- **DP-07** → `01` NP-02; `06` PU-03…06.
- **DP-08** → `03` §1 F; `06` PU-08.
- **DP-10** → `08` §5; `09` §5.
