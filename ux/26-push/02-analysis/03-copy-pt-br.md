# 03 · Copy PT-BR — tela, banner contextual, notificação do SO, instruções, erros e aria

- **Card:** PU1 · **Data:** 2026-12-31 · **Tela:** NP-01…NP-05 · **Momentos:** PM-1…PM-3.
- **Tom:** linguagem de mesa, não de software (`ux\13\03 §0`; `ux\21\03 §0`). «Você», voz ativa, frase curta, sem culpa, sem termo de sistema. A mesa é «mesa», a pessoa é «mestre» ou «jogador», o aparelho é «aparelho» (ou «navegador» quando a instrução é do navegador).
- **Convenção:** `[texto]` = botão/link · «texto» = título/ajuda/mensagem · `{variável}` = dado do servidor · **`aria`** = rótulo falado pelo leitor de tela. **[novo]** = tudo aqui é novo (o push não tem texto hoje).
- **Vocabulário fixo:** **Notificações** (o bloco e o substantivo), **avisos** (sinônimo curto no corpo/banner: «Ativar avisos», «Avisos ativos neste aparelho»), **Este aparelho**, **Outros aparelhos**, **«É sua vez»**, **«Sessão marcada»**, **«Convite aceito»**, **Sua conta**, **Política de Privacidade**.
- **Não usar:** «push», «Web Push», «permissão» na copy visível (usar «avisos liberados», «o navegador liberou os avisos», «bloqueados neste navegador» — REV24-14), «subscription», «endpoint», «VAPID», «token», «usuário», «notificação push» como rótulo visível, «bloqueado pelo administrador», «habilitar/desabilitar» (usar «ativar/desativar»), «receber alertas» (é «avisos»), «pop-up», «login», «logout», «deletar».

## 1 · NP-01 — bloco «Notificações» em `/conta`

| Elemento | Texto |
|---|---|
| `h2` (id `conta-notif-t`) | **Notificações** |
| Apoio (sempre que o bloco A/B/C estiver visível) | «Avisamos neste aparelho quando for sua vez no combate, quando o mestre marcar sessão e quando alguém aceitar o seu convite.» |
| Interruptor-mestre — rótulo | **Receber notificações neste aparelho** · `aria`: «Receber notificações neste aparelho» (`role="switch"`, `aria-checked="true\|false"`) |
| Ação do estado **A** | **Sem botão extra** (REV24-09): o interruptor-mestre é o **único** controle — acioná-lo pede a permissão do navegador (`aria-checked="false"` → `aria-busy` → `aria-checked="true"` em B). Não existe o rótulo «Ativar notificações neste aparelho» em nenhuma tela |
| Linha de estado — **A** | «Avisos desligados neste aparelho.» |
| Linha de estado — **B** | «Avisos ativos neste aparelho.» |
| Linha de estado — **C** | «Os avisos já estão liberados neste navegador. Ligue para voltar a receber.» |
| Linha de estado — **D** | «Os avisos estão bloqueados neste navegador.» |
| Título da lista de tipos | **O que você recebe** |
| Legenda da lista | «Vale para todos os aparelhos.» |
| Tipo 1 — rótulo | **«É sua vez» no combate** · descrição (abaixo, `aria-describedby`): «Quando o turno chegar ao seu personagem, se você não estiver com a mesa aberta.» |
| Tipo 2 — rótulo | **Sessão marcada pelo mestre** · descrição: «Quando o mestre marcar ou mudar uma sessão da mesa.» |
| Tipo 3 — rótulo | **Convite aceito** · descrição: «Quando alguém que você convidou entrar na mesa.» |
| Tipos desabilitados (T = 0) — nota | «Ative as notificações em um aparelho para escolher.» |
| Linha «outros aparelhos» — este aparelho ativo (`id` local em `aparelhos.itens` com `revogado:false`) e `total > 1` | «Você também recebe avisos em {N} outro(s) aparelho(s)» (N = total − 1; singular: «em 1 outro aparelho»; plural: «em {N} outros aparelhos») + **[Desativar nos outros aparelhos]** · `aria`: «Desativar avisos nos outros aparelhos» |
| Linha «aparelhos» — este aparelho desligado (`id` local ausente ou revogado) e `total > 0` | «Você recebe avisos em {N} aparelho(s)» (N = total; singular: «em 1 aparelho»; plural: «em {N} aparelhos») + **[Desativar em todos os aparelhos]** · `aria`: «Desativar avisos em todos os aparelhos» |
| Nota de rodapé do bloco | «Os avisos usam o serviço de notificações do seu navegador. Você pode desligar a qualquer momento — sem afetar a sua conta nem a mesa. Detalhes na [Política de Privacidade]» (link `/privacidade`) |
| Variante **E** (sem suporte) | «Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.» · em endereço sem HTTPS (`!isSecureContext`): «Neste navegador não dá para receber avisos do Mestral.» |
| Variante **F** (iOS sem PWA) — título | «No iPhone e iPad, é preciso instalar o app» |
| Variante **F** — corpo | «As notificações só funcionam com o Mestral instalado na Tela de Início. No iPhone/iPad (Safari): toque em Compartilhar → «Adicionar à Tela de Início». Depois de instalar, abra o Mestral pelo ícone e ative aqui.» (a instrução é a de `instrucoesInstalacao()`, `pwa.js:65`) |
| Variante **G** (sem VAPID) | «As notificações estão indisponíveis no momento.» |
| Variante **H** (carregando) | linha de apoio `role="status"` «Carregando notificações» (`aria-busy="true"`) + esqueleto de 2 linhas |
| Variante **I** — offline | título «Sem conexão» · «Abrir as notificações precisa de conexão.» · **[Tentar de novo]** |
| Variante **I** — erro | título «Não consegui abrir suas notificações» · «Tente de novo em instantes.» · **[Tentar de novo]** |
| Variante **I** — `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» (contagem no botão) |

**Estados de sucesso/erro do bloco (linhas `role="status"` / `role="alert"`):** a tabela abaixo é o **feedback transitório** da região `role="status"` (uma por bloco, `aria-live="polite" aria-atomic="true"`, separada da linha de estado persistente que não é live; some depois de ~8 s — REV24-08, `04` §4).

| Ação | Sucesso (`role="status"`, `aria-live="polite"`) | Erro (`role="alert"`) |
|---|---|---|
| Ativar (A→B) | «Avisos ativados neste aparelho.» (A é acionado pelo **interruptor-mestre** — não há botão «Ativar…» no bloco) | «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» + [Tentar de novo] (rede) · «Muitas tentativas. Aguarde {N} s e tente de novo.» (`429`) · «Isto precisa de conexão. Nada mudou.» (offline) |
| Ativar — fechou o prompt sem escolher | «Nenhuma mudança. Você pode ativar quando quiser.» | — |
| Ativar — negação no prompt | — | «Os avisos estão bloqueados neste navegador.» + [Como desbloquear] |
| Ativar — assinou mas pref falhou | — | «Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.» + [Tentar de novo] (enquanto o `PUT` não resolver, `prefs` é `null`: nada é enviado) |
| Desativar (B→C) | «Avisos desativados neste aparelho.» | (offline funciona: «Avisos desativados neste aparelho. O servidor será avisado quando a conexão voltar.») |
| Desativar outros | «Avisos desativados nos outros aparelhos.» · «Avisos desativados em todos os aparelhos.» (`keep:null`) · «Não havia outros aparelhos com avisos.» (0) | «Não consegui desativar nos outros aparelhos. Nada mudou. Tente de novo.» |
| Tipo ligado | ««É sua vez» ligado.» · ««Sessão marcada» ligado.» · ««Convite aceito» ligado.» | «Não consegui salvar. Nada mudou. Tente de novo.» |
| Tipo desligado | ««É sua vez» desligado.» · ««Sessão marcada» desligado.» · ««Convite aceito» desligado.» | idem |
| Re-sincronização falhou (em `/conta`) | — | «Não consegui religar os avisos deste aparelho. Tente de novo.» |
| [Já desbloqueei, verificar] | (sucesso = segue o fluxo de ativar → «Avisos ativados neste aparelho.») | «Ainda está bloqueado. No Chrome ou Edge: clique no cadeado ao lado do endereço → Notificações → Permitir. Depois toque em «Já desbloqueei, verificar» de novo.» · «O navegador ainda não liberou os avisos. Ligue «Receber notificações neste aparelho» e confirme quando o navegador perguntar.» |

## 2 · NP-02 — Banner contextual de ativação (3 momentos)

Estrutura comum: **título** + **1 frase** + **[Ativar avisos]** + **[Agora não]**. `role="region"` + `aria-labelledby` (o título). Nada recebe foco na aparição do banner; quando o estado bloqueado inline substitui o banner (o usuário acabou de clicar), o foco vai para o botão **[Como desbloquear]** — nunca para o `body`.

| Momento | Tela | `aria-label` da região | Título | Frase | Primário | Secundário |
|---|---|---|---|---|---|---|
| **PM-1** (mestre, após enviar convite) | Convites | «Avisar quando aceitarem o convite» | **Avisar quando aceitarem o convite?** | «Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta.» | **[Ativar avisos]** | **[Agora não]** |
| **PM-2** (jogador, em Combate com combate ativo) | Combate | «Avisar quando for sua vez» | **Avisar quando for sua vez?** | «Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.» | **[Ativar avisos]** | **[Agora não]** |
| **PM-3** (jogador, em Caderno → Sessões com sessão marcada) | Caderno → Sessões | «Avisar quando marcarem sessão» | **Avisar quando marcarem sessão?** | «Mandamos um aviso quando o mestre marcar ou mudar uma sessão da mesa. Dá para desligar depois em Sua conta.» | **[Ativar avisos]** | **[Agora não]** |

**Estados do banner:**

| Estado | Texto |
|---|---|
| Bloqueado (após negar no prompt) — `role="alert"` | «Os avisos estão bloqueados neste navegador.» + **[Como desbloquear]** + **[Entendi]** · instrução do navegador detectado (ver §6) |
| Ativado | (banner some) `role="status"`: «Avisos ativados neste aparelho.» |
| Erro de rede | `role="alert"`: «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» + o banner continua; [Ativar avisos] vira **[Tentar de novo]** |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Offline | «Isto precisa de conexão. Nada mudou.» |
| Já dispensado / nunca elegível | (nada) |

**aria do banner:** `aria-label` do primary: «Ativar avisos neste aparelho»; do secundário: «Agora, não — não perguntar de novo neste aparelho» (o texto visível é «Agora não»; o `aria-label` explica a consequência).

## 3 · NP-03 — Notificação no sistema operacional (payloads)

> `title` ≤ 60 caracteres · `body` ≤ 120 (truncar o nome da campanha com «…» para caber; nunca truncar o título no meio de uma palavra). O servidor monta o texto; se o PU4 preferir montar no SW, os literais são os desta tabela.

| Tipo | `title` | `body` | `tag` | `data.url` | `icon` |
|---|---|---|---|---|---|
| `vez` | **É sua vez em «{campanha}»** | «{personagem} · rodada {rodada}» | `vez-{campanhaId}` | `/c/{campanhaId}/combate` | `/icons/icon-192.png` |
| `sessao` (`created`) | **Sessão marcada em «{campanha}»** | «{título} · {data}» (data = `DD/MM/AAAA`, como `dataBR` da tela) | `sessao-{campanhaId}-{sessionId}` | `/c/{campanhaId}/caderno/sessoes` | `/icons/icon-192.png` |
| `sessao` (`updated`) | **Sessão alterada em «{campanha}»** | «{título} · {data}» | `sessao-{campanhaId}-{sessionId}` (substitui a de criação) | `/c/{campanhaId}/caderno/sessoes` | `/icons/icon-192.png` |
| `convites` (aceito) | **Convite aceito em «{campanha}»** | «{nome} entrou na mesa.» | `convite-{inviteId}` | `/c/{campanhaId}/campanha` | `/icons/icon-192.png` |

- **`sessao` `deleted`:** não notifica.
- `renotify: false` · `requireInteraction: false` · `silent: false` · sem `vibrate` próprio · `timestamp` = hora do evento (`createdAt`).
- `badge` (P1): `/icons/badge-96.png` (monocromático; PU2 desenha; PU5 gera) — sem ele, o SO usa o ícone do app.
- **Nunca** no `title`/`body`: texto de mensagem/sussurro, trecho de nota, ficha, e-mail, token, id numérico cru, nome de quem não é membro.
- **Fallback de campos:** campanha sem nome → «Mestral»; personagem sem nome → «Seu personagem»; sessão sem título → «Sessão»; data ausente → omitir o « · {data}».

## 4 · NP-04 — Aterrissagem (sem copy nova)

Nenhum literal novo: o destino usa as telas existentes (Combate / Caderno → Sessões / Membros) e, se a sessão tiver expirado, o aviso já aprovado em `ux\21` CM-05: `role="status"` «Sua sessão expirou.» + «Entre de novo para continuar.» e volta exata à rota da notificação (`voltar`). Mesa onde não é mais membro → tela de erro existente (sem texto de push).

## 5 · NP-05 — Faixa «este aparelho parou de receber» (na campanha)

| Elemento | Texto |
|---|---|
| Texto da faixa | «Este aparelho parou de receber avisos.» |
| Ação | **[Reativar]** · `aria`: «Reativar avisos neste aparelho» |
| Fechar | **[×]** · `aria-label`: «Fechar aviso» (dispensa só nesta sessão; a faixa volta no próximo carregamento se ainda estiver quebrado) |
| Reativou com sucesso | faixa some; `role="status"` «Avisos reativados neste aparelho.» |
| Falhou | `role="alert"` «Não consegui reativar os avisos agora. Tente de novo.» · «Isto precisa de conexão. Nada mudou.» |
| Bloqueado (`ativou='1'` e a permissão vira `denied` — REV24-10) | a faixa troca por: «Os avisos estão bloqueados neste navegador.» + **[Como desbloquear]** (expande; mesma instrução de §6) — **sem [Reativar]**; dispensa com [Entendi] |

## 6 · Instruções de desbloqueio (PT-BR, por navegador detectado)

Escolher **uma** instrução pela plataforma (mesma lógica de `plataformaInstalacao`, `pwa.js:54-58`; o desktop cobre Chrome/Edge/Firefox/Safari com a frase genérica quando não é possível distinguir). **iPad com UA de computador** (`navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1`) conta como iPhone/iPad (REV24-15) — usa a linha de iPhone/iPad.

| Plataforma | Texto (para o bloco «Como desbloquear» e para o erro de [Já desbloqueei, verificar]) |
|---|---|
| **Chrome / Edge / Brave no computador** | «Clique no cadeado ao lado do endereço → Notificações → Permitir. Recarregue a página. Depois toque em «Já desbloqueei, verificar».» |
| **Chrome no Android** | «Toque no cadeado ao lado do endereço → Permissões → Notificações → Permitir. Depois toque em «Já desbloqueei, verificar».» |
| **Firefox no computador** | «Clique no cadeado ao lado do endereço → «Bloqueou notificações» → «Limpar bloqueio». Recarregue a página e permita quando o navegador perguntar.» |
| **Safari no Mac** | «No menu Safari → Ajustes → Sites → Notificações → mestral-rpg.com.br → Permitir. Depois toque em «Já desbloqueei, verificar».» |
| **iPhone / iPad (app instalado)** | «Abra Ajustes → Notificações → Mestral → Permitir. Depois volte ao app e toque em «Já desbloqueei, verificar».» |
| **Sem identificação (outro)** | «Abra as configurações do site no seu navegador (ícone ao lado do endereço) e permita notificações para mestral-rpg.com.br. Depois toque em «Já desbloqueei, verificar».» |

**iOS sem PWA instalada (variante F do NP-01):** instrução de instalação = `instrucoesInstalacao()` (`pwa.js:65`: «No iPhone/iPad (Safari): toque em Compartilhar → «Adicionar à Tela de Início».»).

**Botões da lista «Como desbloquear»:** `[Como desbloquear]` (alterna a expansão; `aria-expanded="false|true"`, `aria-controls` no painel) → expandido: instrução + **[Já desbloqueei, verificar]** + (no banner) **[Entendi]**.

## 7 · Tabela consolidada de erros e estados

| Código / situação | Texto (na tela) | Onde |
|---|---|---|
| `status` offline | «Sem conexão» · «Abrir as notificações precisa de conexão.» | NP-01 I |
| `status` 5xx | «Não consegui abrir suas notificações» · «Tente de novo em instantes.» | NP-01 I |
| `429` | «Muitas tentativas. Aguarde {N} s e tente de novo.» | NP-01 I; qualquer ação |
| `400`/`409`/`422` inesperado | «Não consegui salvar agora. Nada mudou. Tente de novo.» | Ações de escrita |
| `401` | (nenhum texto de push) → fluxo global de sessão expirada | R7 |
| `403` | (não deve existir) → tratar como `404` | — |
| `404` em `DELETE` | sucesso silencioso (já não existia) | F-05 |
| Push service `404`/`410` | (invisível ao usuário) — servidor apaga | §3 do `02` |
| `subscribe()` lançou | «Não consegui ativar os avisos agora. Nada mudou. Tente de novo.» | F-01 3d |
| `configurado:false` | «As notificações estão indisponíveis no momento.» | NP-01 G |
| Sem suporte | «Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.» | NP-01 E |
| Contexto inseguro (`!isSecureContext`) | «Neste navegador não dá para receber avisos do Mestral.» | NP-01 E |
| iOS sem PWA | «No iPhone e iPad, é preciso instalar o app» + §1 F | NP-01 F |

## 8 · `aria-label`, regiões vivas e foco (resumo falado)

| Elemento | `role` / atributo | Texto falado |
|---|---|---|
| Bloco | `<section aria-labelledby="conta-notif-t">` | «Notificações, região» |
| Interruptor-mestre | `role="switch"` `aria-checked` `aria-describedby` (linha de estado) | «Receber notificações neste aparelho, interruptor, desligado/ligado» |
| Tipos | `role="switch"` + `aria-describedby` (descrição do tipo) | ««É sua vez» no combate, interruptor, ligado — Quando o turno chegar ao seu personagem, se você não estiver com a mesa aberta.» |
| Lista de tipos | `role="group"` `aria-labelledby` («O que você recebe») + legenda | «O que você recebe, grupo» |
| Linha outros aparelhos | `<p>` + botão com `aria-label` | «Desativar avisos nos outros aparelhos, botão» |
| Linha de estado persistente (não-live) | `<p id="conta-notif-estado">` **sem** `role="status"`/`aria-live`; alvo do `aria-describedby` do interruptor | «Avisos ativos neste aparelho.» (o estado deste aparelho, sempre visível — REV24-08) |
| Feedback de ação | `role="status"` `aria-live="polite"` `aria-atomic="true"` — **uma região de feedback por bloco**, separada da linha persistente (sempre no DOM, vazia em repouso; o texto some depois de ~8 s ou quando a próxima ação começa) | lê a mensagem transitória de sucesso («Avisos ativados neste aparelho.», ««É sua vez» ligado.»…) |
| Erro | `role="alert"` (`.ms-alerta`) | lê título + texto + botão |
| Bloqueado | linha + botão `aria-expanded` | «Como desbloquear, botão, recolhido/expandido» |
| Banner | `role="region"` `aria-labelledby` | «Avisar quando for sua vez, região» (sem `aria-live`: não interrompe) |
| Faixa NP-05 | `role="status"` (aparece sozinha) | «Este aparelho parou de receber avisos.» |
| Notificação do SO | `title` + `body` do §3 | — |

## 9 · Textos legais

Ficam em `08-privacidade-lgpd-e-nota-adr.md` §5 (parágrafos prontos para a Política de Privacidade: §1 «Notificações (push)», §2 «Para que usamos», §4 subprocessadores, §7 revogação). **Esta pirâmide não altera `Legais.jsx`** — entrega o texto.

## 10 · O que ficou de fora da copy (de propósito)
«Testar notificação», «Notificações push», «Permissão de notificações», «Ligue as notificações para não perder o turno», contagem regressiva de quiet hours, «0 notificações enviadas», «Você recebeu notificação porque…», qualquer frase que peça a permissão no primeiro acesso.
