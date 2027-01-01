# 03 · Copy PT-BR — texto final da tela, linhas, botões, confirmação, estados e `aria` (fixe, não reescreva)

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01-onde-vive…` §1–3, `02-fluxos-e-estados.md` §1–4; tom de `ux\21` (E1/M1) e «Vela e tinta».
- **Regra:** os textos abaixo são **os textos finais** — SES2 desenha em cima deles; SES5 copia literalmente (acento, pontuação, maiúscula). Placeholders `{…}` em chaves; plural entre parênteses.
- **Tom:** direto, sem jargão técnico («sessão», «token», «user agent», «IP» **não** aparecem na tela), sem culpa, sem alarme; diz o que acontece com o outro aparelho.

## 1 · Cabeçalho e frase de apoio

| ID | Onde | Texto exato |
|---|---|---|
| `TX-01` | `h2` do bloco | «Onde você está conectado» |
| `TX-02` | frases de apoio (1–2 linhas, `ap-p`) | «Estes são os aparelhos que entram na sua conta agora. Se você não reconhece um deles, saia dele e troque a sua senha.» |
| `TX-03` | nota do rodapé do bloco (`ap-note`) | «O aparelho onde você está agora só sai pelo botão **Sair**, logo abaixo.» |
| `TX-03b` | frase do vazio C (`ap-p`) | «Você só está conectado neste aparelho.» |
| `TX-03c` | nota do bloco (`ap-note`, junto de `TX-03`) | «O último uso é atualizado a cada 5 minutos.» |

> **Por que `TX-02` inclui «troque a sua senha»:** é conselho de segurança padrão quando há aparelho estranho — e o app já tem «Trocar senha» no bloco de cima. Não é botão dentro do bloco (a ação fica onde já mora).

## 2 · Linha (item) de sessão — anatomia textual

Ordem na linha (visual de cima para baixo em 360; em 1280 rótulo + metadados à esquerda e ação à direita):

| Parte | Texto exato | Observação |
|---|---|---|
| Título | `{rotulo}` — ex.: «Chrome · Android», «Safari · macOS», «Aparelho desconhecido» | `rotulo` vem do servidor (`01` §3). **Não** escrever «Sessão nº …» nem «Dispositivo». |
| Selo (só na atual) | «Este aparelho» | `.ms-selo`/equivalente do DS; `aria-label` do conjunto: «Este aparelho (onde você está agora)» |
| Metadados | «Último uso {quando} · Entrou em {data}» | exemplo: «Último uso há 12 min · Entrou em 29/12/2026»; dia atual: «Último uso agora mesmo · Entrou hoje». Se `criadaEm` for nula (não deve ocorrer): omitir o trecho. |
| Ação (só nas outras) | «Sair deste aparelho» | `aria-label`: «Sair deste aparelho — {rotulo}» (ex.: «Sair deste aparelho — Chrome · Android»). Sem ícone obrigatório; se houver ícone, `sair` 18 como no botão Sair |
| Nota (só na atual) | «Para sair aqui, use **Sair** logo abaixo.» | em `ap-note`, sob os metadados; **sem** botão |

**Sem** «IP», **sem** «Última atividade», **sem** «Expira em …», **sem** localização aproximada, **sem** UA bruto, **sem** identificador de sessão visível.

### Datas e horas (render local, `[D]`)
- `ultimoUsoEm` (do mais recente ao mais antigo): «agora mesmo» (< 60 s) → «há {N} min» (< 60 min) → «há 1 h» / «há {N} h» (< 24 h) → «ontem, {HH:MM}» (dia anterior no fuso local) → «{dd/mm/aaaa}, {HH:MM}» (qualquer outro). O `<title>` do `<time>` traz `{dd/mm/aaaa} às {HH:MM}`. Diferença negativa (relógio adiantado) → «agora mesmo». Sem ponto final.
- `criadaEm`: «hoje» (mesmo dia local) · «ontem» · «{dd/mm/aaaa}» (o ano é sempre exibido — a sessão dura 30 dias e pode cruzar a virada). Forma nas linhas: «Entrou em 29/12/2026» · «Entrou hoje».
- Sempre `<time dateTime="{ISO da API}">`. Fuso do aparelho, nunca UTC na tela.
- **Histerese de 5 min (REV26-03):** `ultimoUsoEm` = `sessions.last_seen_at`, que só é gravado quando ≥ 5 min desde o último toque (`auth.js:165,183-185`; `ADR-0011:19`). O «Último uso» é portanto **aproximado** (pode estar até ~5 min defasado; o próprio aparelho atual pode mostrar «há 4 min» em vez de «agora mesmo»). O bloco mostra sempre a nota `TX-03c` — «O último uso é atualizado a cada 5 minutos.» (`ap-note`, junto de `TX-03`) — e os buckets acima não mudam. **Não** atualizar `last_seen_at` no `GET`.

## 3 · Botão de ação em massa (só com ≥ 1 outro aparelho)

| Estado | Texto |
|---|---|
| Normal, 1 outro | «Sair dos outros aparelhos» |
| Normal, 2+ outros | «Sair dos outros aparelhos ({N})» — ex.: «Sair dos outros aparelhos (2)» |
| Ocupado | «Saindo…» (`aria-disabled="true"` + guarda no clique, `aria-busy="true"`; focável, o foco permanece nele) |
| Com contagem de 429 | «Sair dos outros aparelhos» + texto de espera (§6) |

`aria-label` quando houver contagem: o próprio texto já a contém (não duplicar).

## 4 · Estados do bloco (SS-01)

| Variante | Texto exato |
|---|---|
| **A · carregando** | `role="status" aria-busy="true" aria-label="Carregando onde você está conectado"` + texto visível «Carregando onde você está conectado…» (o esqueleto tem 2 linhas) |
| **B · lista** | «Este aparelho» · linhas · botão `TX-05`/`TX-06` · `TX-03` |
| **C · só este** | Linha da atual + `TX-03b` «Você só está conectado neste aparelho.» (substitui o botão em massa; `TX-03` e `TX-03c` continuam) |
| **D · erro de carga (offline)** | Título: «Sem conexão» · Texto: «Ver os aparelhos conectados precisa de conexão. Nada mudou.» · Botão: «Tentar de novo» |
| **D · erro de carga (5xx)** | Título: «Não consegui ver seus aparelhos» · Texto: «Nada mudou. Tente de novo em instantes.» · Botão: «Tentar de novo» |
| **E · revogando (linha)** | botão da linha: «Saindo…» (`aria-busy="true"`, `aria-disabled="true"` + guarda no clique — **não** `disabled` nativo, para o foco permanecer no botão); demais ações do bloco **ficam habilitadas** — durante a chamada, só o botão daquela linha fica ocupado; o botão em massa segue habilitado (ações independentes) |
| **E · revogando (em massa)** | botão do grupo SS-02: «Saindo…» (`aria-disabled="true"` + guarda no clique, `aria-busy="true"`); [Cancelar] também com `aria-disabled="true"` + guarda no clique (os dois seguem focáveis; o foco permanece no botão acionado) |
| **F · 429** | «Muitas tentativas. Aguarde {N} s e tente de novo.» (N = `Retry-After`; singular: «Aguarde 1 s») — anunciado **uma vez** na região viva com o N inicial; a contagem visível desce 1×/s num elemento **não-live** (`aria-hidden="true"` no número que muda; ver §6) |
| **H · já não estava** | «Esse aparelho já não estava conectado. A lista foi atualizada.» — **só no `404`** (REV36-04); o `204` idempotente de SES-39 usa o anúncio normal de saída (variante E: «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.») |

## 5 · Confirmação inline SS-02 — «Sair dos outros aparelhos»

| ID | Elemento | Texto exato |
|---|---|---|
| `TX-10` | `role="group" aria-label` | «Confirmar saída dos outros aparelhos» |
| `TX-11` | título (negrito) | «Sair dos outros aparelhos?» |
| `TX-12a` | corpo (1 outro) | «Você continua conectado neste aparelho. O outro aparelho ({rotulo}) vai precisar entrar de novo.» |
| `TX-12b` | corpo (2+ outros) | «Você continua conectado neste aparelho. Os {N} outros aparelhos vão precisar entrar de novo.» |
| `TX-13` | nota (2+ outros) | «Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.» |
| `TX-14` | botão cancelar | «Cancelar» (foco inicial, `autoFocus`) |
| `TX-15a` | botão confirmar (1 outro) | «Sair do aparelho» |
| `TX-15b` | botão confirmar (2+) | «Sair dos outros aparelhos» (com contagem no texto: «Sair dos outros aparelhos ({N})») |
| `TX-15c` | botão confirmar ocupado | «Saindo…» |
| `TX-16` | erro inline (5xx) acima do grupo | Título «Não consegui desconectar os aparelhos» · Texto «Nada mudou — eles continuam conectados. Tente de novo.» · Botão «Tentar de novo» |
| `TX-17` | erro inline (rede) | Título «Sem conexão» · Texto «Nada mudou — os aparelhos continuam conectados.» · Botão «Tentar de novo» |

> **Nota:** a confirmação **não** usa classe `.ms-btn--destrutivo` — não apaga dado, só encerra sessão; usa `.ms-btn--secundario ms-btn--48`. O `TX-13` é a única frase de consequência.

## 6 · Erros e limites (lista completa de mensagens do bloco)

| Situação | Região | Título | Texto | Ação |
|---|---|---|---|---|
| `GET` offline | `role="alert"` (AlertaAuth) | «Sem conexão» | «Ver os aparelhos conectados precisa de conexão. Nada mudou.» | «Tentar de novo» |
| `GET` 5xx | `role="alert"` | «Não consegui ver seus aparelhos» | «Nada mudou. Tente de novo em instantes.» | «Tentar de novo» |
| `DELETE` offline | `role="alert"` | «Sem conexão» | «Nada mudou — os aparelhos continuam conectados.» | «Tentar de novo» |
| `DELETE` 5xx | `role="alert"` | «Não consegui desconectar o aparelho» | «Nada mudou. Tente de novo.» | «Tentar de novo» |
| `POST revoke-others` 5xx | `role="alert"` | «Não consegui desconectar os aparelhos» | «Nada mudou — eles continuam conectados. Tente de novo.» | «Tentar de novo» |
| `409 current_session` | `role="alert"` | «Esse é o aparelho onde você está» | «Para sair aqui, use Sair.» | (nenhuma; refaz o `GET`) |
| `429` | `role="status"` — **1×** (N inicial) | — | «Muitas tentativas. Aguarde {N} s e tente de novo.» | ação (`aria-disabled="true"` + guarda) reabilita ao fim da contagem; a contagem visível fica **fora** da região viva |
| `401` | — | — | (fluxo global de M1 — `ADR-0022` §6; nenhuma copy nova) | — |

> **429 sem reanúncio:** o texto completo vai **uma vez** para a região viva (`role="status"`) com o número inicial do `Retry-After`; a contagem que desce 1×/s aparece ao lado da ação num elemento **não-live** (`aria-live="off"` ou número com `aria-hidden="true"` e o texto fixo «Aguarde … s» ao lado) — o leitor de tela ouve uma vez, não a cada segundo.

## 7 · Anúncios `aria-live` (região `role="status"` da seção, uma só por bloco)

| Situação | Texto |
|---|---|
| Saiu de um | «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» (rótulo desconhecido → «Você saiu do aparelho que não sabemos qual. Ele vai precisar entrar de novo.») |
| Já não estava | «Esse aparelho já não estava conectado. A lista foi atualizada.» — exclusivo do **`404`** (estado H); `204` (novo ou idempotente, SES-39) → «Saiu de um» (REV36-04) |
| Saiu dos outros, N = 1 | «Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.» |
| Saiu dos outros, N ≥ 2 | «Você saiu dos {N} outros aparelhos. Eles vão precisar entrar de novo.» |
| N = 0 | «Não havia outros aparelhos conectados.» |
| 429 (**uma vez**, com o N inicial) | «Muitas tentativas. Aguarde {N} s e tente de novo.» |
| Atualização da contagem do 429 | **não** entra na região viva (elemento não-live, `aria-hidden="true"` no número que muda) |
| Lista recarregada após voltar o foco (se mudou) | «A lista foi atualizada: {N} aparelho(s) conectado(s).» (só se `total` mudou desde a última leitura) |

- A região viva fica no DOM desde a variante A; é **limpa** ao começar nova ação e preenchida no fim; nunca contém a lista.
- Troca de texto **não** usa `aria-live="assertive"`; alerta de erro usa `role="alert"` (assertive), o resto `polite`.

## 8 · `aria` de estrutura e controles

| Elemento | `aria` |
|---|---|
| `<section>` | `aria-labelledby="conta-sessoes-t"` |
| `h2` | `id="conta-sessoes-t"`, `tabIndex="-1"` (recebe foco quando a linha gatilho some) |
| Lista | `<ul aria-label="Aparelhos conectados">` + `<li>` por sessão (ou `<div role="list">` equivalente); a linha atual traz o texto «Este aparelho» como parte do conteúdo visível **e** o selo tem `<span class="ms-sr">(onde você está agora)</span>` ou `aria-label` no contêiner |
| Botão por linha | `aria-label="Sair deste aparelho — {rotulo}"` |
| Botão em massa | texto visível; `aria-describedby` apontando para a região viva quando houver contagem? **Não** — para não ler em dobro; apenas o texto |
| Esqueleto | `role="status" aria-busy="true" aria-label="Carregando onde você está conectado"` |
| Grupo SS-02 | `role="group" aria-label="Confirmar saída dos outros aparelhos"` e `aria-describedby` para o corpo |
| Alertas | `AlertaAuth` (`role="alert"`) com **`foco={false}`** (padrão das chamadas de `/conta` — `Conta.jsx:115,422`; `AlertaAuth` tem `foco=true` por padrão e não tem `autoFocus`); o foco vai para o botão «Tentar de novo» quando o alerta é erro de carga/revogação (ver `04` §4) |
| Botão ocupado | `aria-disabled="true"` + `aria-busy="true"` + guarda no `onClick` — **não** `disabled` nativo (com `disabled` o foco cai no `body`); o botão continua no Tab |
| Região viva | `<div class="ms-sr" role="status" aria-live="polite" aria-atomic="true"></div>` (vazia na carga) |

## 9 · O que **não** deve ser dito (anti-copy)

- «Sessão expirada» no lugar de «Sair» — a sessão **não** expirou quando você clica; o texto fala «Sair».
- «Você foi desconectado» sem dizer quem/o quê — para o aparelho derrubado vale o texto existente de `/entrar?motivo=sessao` (M1), que não muda.
- «Todos os dispositivos serão desconectados» (alarmista) ou «Tem certeza?» genérico — a confirmação diz **o que** continua (este aparelho) e **o que** os outros vão precisar fazer (entrar de novo).
- «Seu IP», «Localização», «Navegador: Mozilla/5.0…» — proibido (privacidade e ruído).
- «Sair de todos os aparelhos» — a ação nunca derruba o atual; prometer isso seria mentira. O rótulo é «Sair dos outros aparelhos» e a frase confirma «Você continua conectado neste aparelho.»

## 10 · Efeito no resto de `/conta` (textos vizinhos)

- Bloco «Sair» (linha `Conta.jsx:112-113`): **não muda** — «Você sai neste aparelho. O que estava guardado para ler offline é apagado.» Passa a dialogar com `TX-03` («só sai pelo botão **Sair**, logo abaixo»).
- Bloco «Notificações» (PU1): **não muda** — o push é outro assunto (avisos), a sessão é acesso. Nenhum texto mistura os dois.
- `Ajuda → bloco «Conta»`: **não muda** (não é lugar de sessões; a porta já é [Sua conta]).
- Política de Privacidade: entra o parágrafo do `08-privacidade-lgpd…` §5 (não é texto de tela).
