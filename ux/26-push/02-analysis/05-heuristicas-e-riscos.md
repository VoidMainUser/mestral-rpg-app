# 05 · Heurísticas de Nielsen aplicadas, riscos e o que se evita

- **Card:** PU1 · **Data:** 2026-12-31 · **Base:** `01`–`04`. **Evidência:** `[V]`/`[D]`/`[NV]` como no `00-index`.

## 1 · As 10 heurísticas no desenho do push

| # | Heurística | Como o desenho aplica | Onde se prova |
|---|---|---|---|
| 1 | **Visibilidade do estado** | O bloco diz em texto o estado deste aparelho («Avisos ativos neste aparelho.» / «Avisos desligados…» / «bloqueados…»); cada interruptor tem estado visual + `aria-checked` + linha de texto; o sucesso e o erro aparecem na mesma região (`role=status`/`role=alert`); nada de «ativado» antes do servidor responder (sem otimismo) | NP-01, §2 | PU-14, 15, 17, 20 |
| 2 | **Falar a língua do usuário** | «Avisos», «Este aparelho», «É sua vez», «Sessão marcada», «Convite aceito»; nunca «push», «subscription», «VAPID», «endpoint», «permissão do sistema»; o que será avisado está escrito por extenso em cada tipo | `03` §1 | PU-31–33, 55 |
| 3 | **Controle e liberdade do usuário** | «Agora não» dispensa e não volta; desligar este aparelho é 1 toque; desligar outros é 1 botão; desativar funciona offline; a saída de cada tipo está na mesma tela; nada é modal; nada bloqueia a página | NP-01, NP-02 | PU-06, 24, 25, 27 |
| 4 | **Consistência e padrões** | O bloco usa `conta-sec`/`conta-sec__titulo` como os demais de `/conta`; o banner é da família `.ms-banner`/`.ms-cartao`; `.ms-alerta` para erro; o padrão de `role="switch"` é o do DS; as rotas-destino são as que já existem; a linguagem de erro é a de `ux\21` («Nada mudou. Tente de novo.») | `04` §2–4 | PU-13, 29, 55 |
| 5 | **Prevenção de erros** | Não há como pedir permissão sem clique; sem suporte não há botão; sem VAPID não há botão; com `denied` o botão de ativar não aparece (o navegador não deixa repetir); a assinatura criada antes de um `POST` que falhou é desfeita; cliques duplos em toggles são serializados | `02` F-01/F-07 | PU-01, 02, 10, 22, 39 |
| 6 | **Reconhecer em vez de lembrar** | O estado está todo à vista no bloco (sem memorizar em qual aparelho ativou); a linha «outros aparelhos» diz o que existe sem a usuária precisar lembrar; o banner contextual diz o que será avisado e onde desligar; as instruções de desbloqueio são copiáveis por navegador — a usuária não precisa descobrir o caminho | `03` §1, §6 | PU-26, 31, 11 |
| 7 | **Flexibilidade e eficiência** | Dois caminhos: o explícito (Sua conta) e o contextual (3 momentos); o caminho de `/conta` funciona em qualquer estado; «Desativar nos outros aparelhos» resolve em 1 clique o que exigiria ir a cada aparelho; «Já desbloqueei, verificar» evita recarregar | `02` F-02, F-06, F-09 | PU-03–05, 27, 12 |
| 8 | **Estética e minimalismo** | O bloco tem 4 peças (interruptor, 3 tipos, outros aparelhos, nota); não há «testar notificação», nem contagem de enviadas, nem quiet hours, nem lista de aparelhos com rótulo; estados sem suporte cabem em 1–3 linhas; nenhum ícone decorativo carrega significado | `04` §1 | PU-09, 10, 28 |
| 9 | **Ajudar a reconhecer e corrigir erros** | Todo erro diz o que aconteceu, que nada mudou e o que fazer, com o botão ao lado («Tentar de novo»); o bloqueado tem o caminho nas configurações do navegador certo; `429` traz a espera em segundos; o `401` é do fluxo global de sessão (não duplica alerta) | `03` §7; `02` §4 | PU-19, 21, 38, 40, 41 |
| 10 | **Ajuda e documentação** | A nota de rodapé do bloco diz de onde vêm os avisos e linka a Política; a Ajuda → Este dispositivo ganha 1 parágrafo (P1) apontando para `/conta`; a Política explica dados, finalidade e revogação | `08` §5 | PU-54 |

**Heurísticas extras que o card pede (fora das 10):** *acessibilidade* (foco, Tab, ≥44, contraste, reduced-motion — `04` §3–7 e PU-55/56) e *confiança/LGPD* (consentimento explícito, finalidade, revogação, minimização — `08` e PU-53/54).

## 2 · Riscos e mitigação

| Risco | Por que importa | Mitigação nesta UX | De quem depende |
|---|---|---|---|
| **R1 — Pedir no primeiro acesso (o clássico)** | Negação quase permanente: o navegador bloqueia e a UI não pode perguntar de novo; a usuária perde a feature sem entender | Proibido por PU-01/PU-02; só por clique; 3 momentos com benefício concreto; **uma exibição por momento e por aparelho** (`visto.<momento>='1'`, no máximo 3) + dispensa por aparelho (`dispensado='1'`) | PU5 (não chamar em efeito/boot) |
| **R2 — Push como spam (muitos avisos por turno)** | Combate avança rápido e o badge «Sua vez» pisca; notificação repetida vira ruído e a usuária desliga tudo | Um envio por mudança de turno + `tag` `vez-{cid}` (substitui) + não notificar quem está online na campanha; sem lembretes agendados no v1 | PU4 (dedupe, presença) |
| **R3 — Vazar conteúdo privado na tela bloqueada** | Sussurro/mensagem no corpo da notificação aparece para quem olha o aparelho | Só 3 tipos, nenhum com conteúdo do feed; sussurro/mensagem fora; payload sem token/senha/texto | PU4 (payload), PU5 (SW só exibe o contrato) |
| **R4 — Entrega para o usuário errado no mesmo navegador** | Outro usuário loga no mesmo navegador e recebe avisos do anterior | No logout o `pushId` vai no corpo do `POST /api/auth/logout` (o servidor revoga a assinatura na mesma requisição, autenticado); depois do `204` o cliente desassina localmente e apaga `mestral.push.id`, `.ativou`, `.dispensado`, `.visto.*`, `.pendenteRemocao`; excluir a conta idem (cascata no servidor); `id` local por usuário | PU5 (F-13/PU-60), PU4 (escopo por `user_id` + delta do logout) |
| **R5 — Assinatura zumbi (410/404 silenciosos)** | A usuária pensa que está recebendo e não recebe; ou o banco acumula lixo | Servidor apaga em 404/410 e o cliente re-sincroniza em silêncio no boot (id local presente e ausente de `itens` → re-`POST`; id local ausente = C → nada — R-PU1b-01); só avisa na faixa NP-05 se falhar. **Limite aceito:** a linha revogada por «Desativar nos outros» é retida por 7 dias e marcada `revogado:true`; o aparelho que só voltar a abrir o app depois da purga (com `mestral.push.id` presente e `ativou='1'`) vê o `id` ausente de `itens` e se re-assina uma vez | PU4, PU5 |
| **R6 — «Desativar nos outros» × re-assinatura automática** | Aparelho B com o app aberto se re-assina sozinho e «desfaz» a escolha de A | Regra do `F-08`/`F-14` (R-PU1b-01): só **re-assina com `mestral.push.id` presente**; `id` local em `itens` com `revogado:true` → limpa o estado local e fica em C (precedência); `id` local presente e ausente de `itens` (limpeza 410/404) → re-`POST` em silêncio; `id` local **ausente** (C pós-F-05) → **nada** (0 chamadas a `subscribe`/`POST`) | PU5 |
| **R7 — iOS: prometer o que não existe** | No iPhone, fora do PWA instalado, não há Web Push; pedir permissão ali nunca funciona | Variante F detectada por `emModoApp()`; instrução de instalar que já existe; nenhum banner no iOS fora do PWA | PU5 (deteção), PU2 (estado) |
| **R8 — Servidor sem VAPID derruba a tela** | `GET /api/push/status` poderia dar 500 e quebrar `/conta` | `configurado:false` é resposta normal (200); variante G; restante de `/conta` não depende de `/api/push/*` | PU4 |
| **R9 — Fricção no desbloqueio** | A instrução do navegador errado faz a usuária desistir | Instrução por plataforma detectada + «Já desbloqueei, verificar» (relê a permissão sem recarregar) | PU2 (copy do §6), PU5 (detecção) |
| **R10 — LGPD: consentimento não registrado / finalidade vaga** | Notificação é comunicação; a Política precisa dizer o que é guardado e por onde passa | Consentimento = clique, registrado por `created_at`/`updated_at`; finalidade escrita por tipo; Política com parágrafo novo e subprocessadores; revogação em 1 toque; texto pronto em `08` §5 | PU5 (Legais), PU4 (campos/datas) |
| **R11 — Muitas superfícies para a mesma coisa** | Banner + cartão + faixa + Ajuda podem virar 4 avisos sobre o mesmo | O banner e a faixa são exclusivos entre si (ativou × nunca ativou); a Ajuda é só um parágrafo apontando; nunca dois banners de push ao mesmo tempo | PU2, PU5 |
| **R12 — Acessibilidade do `role="switch"`** | Switch mal feito some com o foco, não anuncia estado ou tem alvo pequeno | `aria-checked` real, `aria-describedby`, alvo ≥44, foco visível, `Space`/`Enter`, mudança sem animação com reduced-motion, estado em texto | PU2 |

## 3 · O que se evita (decisões negativas)

- **Nada de modal/dialog** para pedir permissão, para desligar outros aparelhos ou para desbloquear.
- **Nada de contagem regressiva, urgência ou gamificação** («Não perca o seu turno!»).
- **Nada de requestPermission fora de clique** (nem em `focus`, nem em `visibilitychange`, nem em `beforeunload`).
- **Nada de «permissão do sistema»** como rótulo: é «o navegador».
- **Nada de notificar quem já está na mesa** (presença) nem para eventos que a própria pessoa causou.
- **Nada de payload com conteúdo do feed**; nada de log de endpoint/chaves.
- **Nada de quiet hours** sem agendador/fuso; nada de lembretes de sessão agendados no v1.
- **Nada de lista de aparelhos com rótulo/remoção individual** (fica com SES1) e nada de `user_agent` guardado no v1 (DP-09).
- **Nada de estado do push em `localStorage` além das chaves do `01` §4.3** (`id`, `ativou`, `dispensado`, `visto.<momento>`, `pendenteRemocao`) — o estado real continua sendo o navegador + o servidor.
- **Nada de botão «Testar notificação»** (multiplica estados; o primeiro evento real é o teste).
- **Nada de «reativar» automático para quem desligou de propósito**: banners só para quem nunca ativou; faixa só para quem já ativou e quebrou.

## 4 · Checklist rápido de revisão (para quem audita a implementação)
- [ ] `grep -n "requestPermission" app/web/src` → só dentro de handler de clique (PU-01/02).
- [ ] `grep -n "addEventListener('push'" app/web/sw` → existe; `install`/`activate`/`fetch` do SW inalterados (PU-44).
- [ ] `grep -n "conta-notif-t" app/web/src/screens/Conta.jsx` → 1 ocorrência, entre Senha e Sair (PU-13).
- [ ] Nenhum `aria-modal`/`dialog` novo no fluxo (PU-29).
- [ ] Print 360×800 e 1280×720 nos 2 temas, com contraste e alvo medidos (PU-55).
- [ ] `Legais.jsx` tem «Notificações (push)» e a linha de serviços de push (PU-54).
- [ ] Payload do push sem campos privados (PU-53); `convites` leva `inviteId` (`tag` `convite-{inviteId}`, PU-44/45).
- [ ] `GET /api/push/status` devolve `prefs: null` sem linha, `itens[].revogado`, e `notification_prefs` nasce com `DEFAULT 0` (PU-34/50; REV24-01/04).
- [ ] `AuthContext` manda `pushId` no corpo do `POST /api/auth/logout` e só limpa `mestral.push.*` + `unsubscribe()` depois do `204` (PU-60).
- [ ] `sincronizar()` no boot só re-assina com `mestral.push.id` presente no `localStorage`; `id` ausente (C pós-F-05) → 0 chamadas a `subscribe`/`POST`; `revogado:true` tem precedência (PU-58/59; R-PU1b-01).
