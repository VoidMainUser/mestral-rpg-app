# 06 · Avaliação heurística e riscos do Auth v2

- **Card:** U1 · **Data:** 2026-12-30
- **Método:** revisão do desenho proposto (`01`–`05`) contra as 10 heurísticas de Nielsen + casos de borda; não é teste com usuários (`[NV]`). Base de comparação: tela atual de `/entrar` (`03-dossiers\ui-atual-auth.md`).

## 1 · As 10 heurísticas aplicadas ao Auth v2

| # | Heurística | Como o desenho cumpre | Onde | O que ainda pode falhar |
|---|---|---|---|---|
| 1 | **Visibilidade do estado** | Botão muda ao toque («Entrando…», «Abrindo o Google…», «Salvando…»); motivo de sessão/senha/saída anunciado no topo; carregando com esqueleto e `aria-busy`; nenhum total/sucesso antes do servidor | `02` F-01…F-09; `04` §4 | rede lenta sem timeout definido (U4 define; UX pede erro ≤ 10 s) |
| 2 | **Mundo real** | Linguagem de mesa: «Entrar na mesa», «Sua mesa começa aqui», «convite», «mesa»; sem «login», «token», «0 usuários» | `03` §0, §8 | — |
| 3 | **Controle e liberdade** | Toda tela tem saída nomeada (`02` §3): [Voltar a entrar], [Trocar e-mail], [Pedir novo link], [Ir para Entrar]; `voltar` devolve ao convite/rota; nenhum modal bloqueante | `02` §3; `AX-15` | link aberto em navegador errado → a pessoa pode copiar e abrir onde quiser (o link funciona em qualquer aparelho) |
| 4 | **Consistência e padrões** | Mesmo formulário base em AV-01/02/08/09/10 (rótulo acima, erro abaixo, botão 48, [Mostrar] sempre no mesmo lugar); mesma família de erro; um só rótulo Google | `03`; `04` §2–3 | `/entrar` tem Google em 1º e `/criar-conta` em 2º — proposital (intenção diferente), mas U2 deve manter a mesma altura/estilo dos dois botões |
| 5 | **Prevenção de erro** | Validação local antes de enviar; `type/inputmode/autocomplete` corretos; sem confirmação de senha (menos erro); [Mostrar]; cooldown no reenvio; botão desabilitado durante envio | `04` §3; `AX-07`, `AX-22` | senha < 10 só é dita ao digitar/enviar (não a cada tecla — decisão: validar no blur/submit para não acusar enquanto digita) |
| 6 | **Reconhecer em vez de lembrar** | Botão Google à vista; [Esqueci minha senha] logo depois do [Entrar]; e-mail ecoado nas telas de «enviado» (quando em memória); motivo de sessão mostra por que a pessoa está ali; autocomplete/preenchimento do gerenciador | `03` §1–5; `02` §4 | após refresh em AV-03/05 o e-mail some (fallback copy existe) |
| 7 | **Flexibilidade e eficiência** | 1 toque no Google; login com 2 campos e Enter; recuperação com 1 campo; atalhos de teclado nativos (Tab/Enter); gerenciador de senhas preenche (`autocomplete`) | `02` F-01/F-02/F-05 | usuários de teclado no celular: `enterkeyhint` cobre «Próximo/Enviar» |
| 8 | **Estética e minimalismo** | 1 a 3 campos por tela; 1 ação primária; links de saída discretos; nenhum tour, banner ou força de senha | `04` §1; `05` §3 | — |
| 9 | **Recuperação de erro** | Erro = o que aconteceu + o que fazer, em PT-BR, sem código; campo errado é focado e preservado; `429` diz a espera e desabilita; erro de link expirado dá [Pedir novo link] | `03` §1–10; `02` §3 | — |
| 10 | **Ajuda e documentação** | Só a verdade operacional em 1 frase no lugar; ajuda completa só depois de entrar (Ajuda no shell); nenhum manual paralelo | `05` §2 | — |

## 2 · Comparação objetiva com a tela atual (o que era «pobre»)

| Ponto atual (evidência) | No v2 |
|---|---|
| `/entrar` só tem e-mail + senha e um link «Trocar senha» que, sem sessão, manda «Entre para trocar a senha» (`Publicas.jsx:144,189`) | Google como 1ª ação; 「Esqueci minha senha」 e 「Criar conta」 no lugar; «Trocar senha» só autenticado (`/trocar-senha`) |
| Sem cadastro público (só setup do 1º e convite) (`referencia.md:35`) | `/criar-conta` com resposta uniforme + ativação por e-mail |
| Sem recuperação (`referencia.md:35`; `Publicas.jsx:148` diz que não há e-mail) | `/esqueci-senha` → link de 30 min → `/redefinir-senha` |
| `autoFocus` no e-mail (`Publicas.jsx:136`) | sem autofocus; foco no `h1`; teclado não cobre a 1ª ação |
| Erro de campo inexistente (só alerta único `Publicas.jsx:134,104`) | erro inline por campo + `aria-invalid`/`aria-describedby` + foco |
| Setup com termo técnico «0 usuários» (`Publicas.jsx:67`) e sem [Mostrar] | «Primeiro acesso»; [Mostrar] em todas as senhas |
| `409 email_taken` no aceite diz «peça um novo convite» (`02:148`; `Publicas.jsx:420-427`) | «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» |

## 3 · Riscos e mitigação (o que pode dar errado)

| Risco | Probabilidade | Impacto | Mitigação desenhada |
|---|---|---|---|
| E-mail de ativação/reset cai em Spam | média | pessoa não acha o link | copy diz «Olhe em Spam ou Lixo eletrônico»; [Reenviar link]; validade 24 h (cadastro); remetente no domínio próprio (`D-01/D-02` no `08`) |
| Pessoa abre o link de e-mail em outro aparelho (celular vs PC) | alta | nenhum (token é portátil) — mas a sessão nasce no aparelho do link | comportamento esperado e seguro; a tela de sucesso do cadastro diz «Você já está na sua conta» (AV-06) e o reset devolve ao `/entrar` |
| Link compartilhado/acessado por engano | baixa | uso único: o segundo cai em «Este link não vale mais» | mensagem + [Pedir novo link]; validade curta no reset (30 min); token fora de título/analytics |
| Enumeração de contas por tempo de resposta | média (se servidor não equalizar) | descoberta de e-mails cadastrados | UX exige **corpo e status idênticos**; tempo equalizado é requisito para U4 (`01` §6); `[NV]` até U4 |
| Pessoa tenta criar conta com e-mail que já existe e não entende | média | fricção | tela AV-03 explica: «Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha» + o e-mail enviado diz claramente que já existe conta |
| `429` atinge uma casa inteira atrás do mesmo IP (NAT) | média em provedores móveis | bloqueio temporário | limite por IP+identificador no login (já é `ip:email`); para cadastro/recuperação, U4 deve usar cota generosa por IP + por e-mail (ex.: 5/15 min por IP e 1/min por e-mail); a tela diz `Retry-After` e libera sozinha |
| Google mal configurado no servidor (client id/redirect URI) | média | botão falha | erro `google_falhou`/`google_indisponivel` com mensagem e formulário como saída; botão nunca é beco |
| `state` do OAuth vazado/replay | baixa | CSRF de login | `state` de uso único amarrado à sessão de OAuth + PKCE (U4); falha cai no mesmo `google_falhou` |
| `voltar` malicioso (`//evil`, `https://…`) | média | open redirect | `voltar` só interno (`/…`, não `//`), validado no cliente (`Publicas.jsx:99`) e no servidor (U4) em `start` e `callback` |
| Conta Google é criada por engano quando `setupRequired=true` | baixa | fecha o setup do dono | `/api/auth/google/*` bloqueado quando `setupRequired=true` → `/primeiro-acesso` (`01` §2.3) |
| Convite consumido em `409 email_taken` | baixa | jogador perde o convite | UX afirma «Seu convite continua valendo» — **U4 deve confirmar que o `409` não marca o convite** (teste exigido em `AX-31`) `[NV]` |
| `409 email_taken` ainda entrega enumeração a quem tem token válido | baixa | dono do convite vê se e-mail existe | aceito: quem tem convite já é da mesa; o texto agora encaminha para [Entrar] |
| `/redefinir-senha` antigo (favorito) abre a tela de link sem token | média | pessoa pensa que quebrou | estado «Link incompleto» com [Pedir novo link] e [Voltar a entrar] |
| Mensagem de `?erro=google_*` ou `?motivo=` reaparece no F5 | baixa | ruído | `refetch`/replaceState limpam o parâmetro após anunciar (U3/U5); o texto é informativo, não erro |
| Texto longo sem quebra (e-mail gigante em AV-03/05, nome de mesa longo em AV-09) | média | overflow em 360 | `overflow-wrap:anywhere` no e-mail/mesa; `maxlength` nos campos; `AX-02` |
| Pressionar Enter 2× / duplo toque | média | envio duplicado | botão `disabled` no 1º toque; `requestId` não se aplica a login; para `signup`/`forgot` idempotência natural (202) |
| Sessão expira durante o formulário | baixa | perda de digitação | auth não exige sessão; o 401 de outras rotas cai em `/entrar?motivo=sessao` (já existe) |
| Sem JavaScript / navegador antigo | — | app é SPA | fora de escopo (`[D]`, não tratado) |

## 4 · Casos de borda cobertos (checklist por estado)

| Estado | Coberto em |
|---|---|
| vazio (sem dados) | AV-03/05 sem e-mail em memória; AV-06/07 sem token; AV-10 conta só-Google; `/convite` inválido |
| carregando | esqueleto em AV-01 (boot), AV-06, AV-07 (link), envios com botão ocupado |
| erro de campo | inline + foco (todos os formulários) |
| erro de ação | 401/403/409/429/5xx/rede com `role=alert` e saída |
| offline | todas as 10 telas com frase própria; nada enfileira; nenhuma tela finge sessão |
| foco visível / teclado só | `AX-04`, `AX-05` |
| texto longo sem quebra | `AX-02` + regra `overflow-wrap:anywhere` |
| parcial (status/me lentos) | esqueleto + botões desabilitados até responder (`AX-01`/`AX-14`) |
| duplo envio | botão `disabled` no 1º toque (`AX-25`) |
| sessão existente abrindo tela de auth | redireciona para `/campanhas`/`voltar` (exceto `/convite/:token`) |

## 5 · Não verificado aqui (honesto)

- Teste com pessoas reais (5 usuários) — não feito; os textos e a ordem são hipótese fundamentada.
- Tempo de resposta equalizado e comportamento real de SMTP/Google — dependem do U4 e de credenciais (D-02).
- Leitor de tela real (NVDA/VoiceOver/TalkBack) e teclado virtual em aparelho real — `[NV]` (`05-DS/README:54` já registra o mesmo limite).
- Entregabilidade de e-mail (SPF/DKIM/DMARC) — depende do dono (D-02).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Rotas, decisões e cortes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> Fluxos e matriz de estados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> Critérios AX que provam cada mitigação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\ui-atual-auth.md
 -> Linhas da tela atual citadas acima
