# 05 · Hierarquia, ergonomia e acessibilidade — 360×800 primeiro, 1280×720 depois

- **Card:** E1 · **Data:** 2026-12-30
- **Regras herdadas:** U1 `04-hierarquia-acessibilidade-360-1280.md` (mesmo contrato de foco, campos, alvos e anúncios); `03:604-616` (medidas 360 e alvos ≥ 44), `03:642-665` (~5 s e acessibilidade); `03:328` (`/trocar-senha` é o padrão de tela autenticada fora do shell — `PublicShell`).
- **Não é wireframe estético:** é contrato de ordem, foco, rótulo, atributo e alvo. Cor, tipo e espaçamento são do E2 (DS «Vela e tinta», C24…C32 + tokens).

## 1 · Em ~5 segundos (título → estado → ação)

| Tela | 1 · Título | 2 · Estado | 3 · O que faço | Campos |
|---|---|---|---|---|
| **SC-01 `/conta`** | «Sua conta» | nome · e-mail · «Você entra com…» | **[Trocar senha]** (e, no fim, «Excluir minha conta» — **não** é a ação principal) | 0 |
| **SC-02 `/conta/excluir`** | «Excluir minha conta» | «Apaga a sua conta e o que é seu. **Não tem volta.** …» + 1ª consequência | rolar e ler; no fim: [Excluir minha conta] | 2–3 + 0–N selects |
| **SC-03 `/conta/excluida`** | «Sua conta foi excluída» | «Apagamos sua conta e o que era seu…» | **[Entrar]** | 0 |

**Meta de dobra (360×800):** SC-01 → `h1` + identidade + [Trocar senha] nos primeiros **400 px**; o bloco «Excluir minha conta» fica **abaixo** de tudo (rolagem). SC-02 → `h1` + intro + o `h2` «O que é apagado» com o primeiro item nos primeiros **400 px**; o botão destrutivo **não** está na dobra (tem de rolar — é intencional: ler antes). SC-03 → `h1` + corpo + [Entrar] nos primeiros **400 px**. Em 1280×720: SC-01 e SC-03 cabem sem rolagem (cartão-coluna ~560 px); SC-02 rola (é a página longa por natureza). **Nenhum campo tem `autofocus`.**

## 2 · Estrutura por tela (360×800, uma coluna; mesmo DOM no 1280×720)

### SC-01 `/conta`

```
┌────────────────────────────────────────────┐
│ ◈ Mestral                          [tema]  │ 56   PublicShell (já existe)
├────────────────────────────────────────────┤
│  Sua conta                                 │ kicker
│  Sua conta                                 │ h1  (foco ao abrir)
│                                            │
│  (avatar)  Léo                             │ dados da conta
│            leo@exemplo.com                 │
│  Você entra com e-mail e senha.            │ linha de apoio
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │            Trocar senha              │  │ 48  único botão de ação da tela
│  └──────────────────────────────────────┘  │
│  ← Minhas campanhas                        │ 44  link
│                                            │
│  ────────────────────────────────────────  │ separação de bloco (perigo)
│  Excluir minha conta                       │ h2
│  Apaga sua conta, seus personagens e o     │
│  que você escreveu nas mesas. Não tem       │
│  volta.                                    │
│  ┌──────────────────────────────────────┐  │
│  │        Excluir minha conta           │  │ 48  destrutivo (não primário)
│  └──────────────────────────────────────┘  │
│  Antes de confirmar, mostramos exatamente  │ ap-nota
│  o que é apagado e o que fica.             │
│                                            │
│  Privacidade: Política de Privacidade ·    │ links 44
│  Termos de Serviço                         │
└────────────────────────────────────────────┘
```

Ordem de tabulação (DOM = visual): skip-link → marca → tema → **h1** → [Trocar senha] → [← Minhas campanhas] → **[Excluir minha conta]** → [Política de Privacidade] → [Termos de Serviço].

### SC-02 `/conta/excluir`

```
┌────────────────────────────────────────────┐
│ ◈ Mestral                          [tema]  │ 56
├────────────────────────────────────────────┤
│  Sua conta · Léo                           │ kicker
│  Excluir minha conta                       │ h1  (foco ao abrir)
│  Apaga a sua conta e o que é seu. Não tem  │
│  volta. Veja com calma o que acontece       │
│  antes de confirmar.                       │
│  ← Sua conta                               │ 44
│                                            │
│  O que é apagado                           │ h2
│  • Sua conta: seu nome, seu e-mail, sua    │
│    senha e o acesso pelo Google.            │
│  • Todos os aparelhos: você sai de onde     │
│    estiver conectado.                      │
│  • Seus personagens e fichas, com os        │
│    retratos.                               │
│  • Sua biblioteca de NPCs e os convites     │
│    que você criou.                          │
│  • Suas mensagens, sussurros e rolagens     │
│    nas mesas em que você é jogador.         │
│  • Os sussurros com você são apagados dos   │
│    dois lados — eles já expiravam em 30 d.  │
│                                            │
│  (faixa, se única conta)  Você é a única    │ role=status
│  conta do Mestral…                          │
│                                            │
│  Suas mesas                                │ h2
│  ┌──────────────────────────────────────┐  │ cartão por mesa
│  │ Em «Crônicas do Vale» você é mestre   │  │
│  │ e há 3 outras pessoas. A mesa         │  │
│  │ continua — fichas, notas, sessões,    │  │
│  │ handouts e o feed ficam como estão —  │  │
│  │ e o seu nome nesses lugares vira      │  │
│  │ «Conta excluída». Escolha quem passa  │  │
│  │ a ser o mestre:                       │  │
│  │ Quem passa a ser mestre em «Crônicas  │  │ rótulo visível
│  │ do Vale»                              │  │
│  │ ┌──────────────────────────────────┐  │ 48  <select>
│  │ │ — Escolha —                    ▾ │  │
│  │ └──────────────────────────────────┘  │
│  │ (erro inline: Escolha uma pessoa.)    │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ Em «Mesa do Rafa» você é jogador.     │  │
│  │ Você sai da mesa; seu personagem       │  │
│  │ Thorin sai das fichas; suas mensagens  │  │
│  │ e rolagens saem do feed. A mesa        │  │
│  │ continua com o mestre e os outros.     │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ Em «One-shot» você é o único membro.  │  │
│  │ A mesa inteira é apagada: fichas,     │  │
│  │ notas, sessões, combate, convites e    │  │
│  │ o feed.                               │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  O que não é apagado                       │ h2
│  • Os dados das outras pessoas…            │
│  • As cópias de segurança do servidor…     │
│  • Não guardamos seu nome nem seu e-mail…  │
│  Detalhes na Política de Privacidade.      │ link 44
│                                            │
│  Quer guardar uma cópia antes?             │ h2
│  Em «Crônicas do Vale», você pode baixar   │
│  a mesa inteira em JSON, como em Ajustes.  │
│  ┌──────────────────────────────────────┐  │
│  │   Exportar «Crônicas do Vale» (JSON) │  │ 48  secundário
│  └──────────────────────────────────────┘  │
│  Não vão: sussurros, convites, senhas e    │
│  códigos.                                  │
│  (se só jogador) Suas mensagens e a sua    │
│  ficha não têm download. Se quiser         │
│  guardar algo, copie da Mesa ou da Ficha   │
│  antes de excluir.                         │
│  Baixar a cópia não exclui nada — a         │
│  exclusão é só no botão lá embaixo.        │
│                                            │
│  (alerta de erro do envio — se houver)     │ role=alert, acima do bloco
│  Confirmar a exclusão                      │ h2
│  Não tem volta. Para liberar o botão,      │
│  confirme que é você e digite EXCLUIR.     │
│  Senha atual                               │
│  ┌──────────────────────────────────────┐  │
│  │ ••••••••••••••••••••••    [Mostrar]  │  │ 48  (ou: E-mail da conta)
│  └──────────────────────────────────────┘  │
│  Sua senha atual.                          │ ajuda (id → aria-describedby)
│  Digite EXCLUIR                            │
│  ┌──────────────────────────────────────┐  │
│  │ EXCLUIR                              │  │ 48
│  └──────────────────────────────────────┘  │
│  A palavra EXCLUIR, para você não excluir  │ ajuda
│  por engano.                               │
│  Falta: digitar a senha atual · digitar    │ role=status (aria-live=polite)
│  EXCLUIR · escolher quem passa a ser       │
│  mestre em «Crônicas do Vale».             │
│  ┌──────────────────┐ ┌─────────────────┐  │
│  │     Cancelar     │ │ Excluir minha   │  │ 48  [Cancelar] antes no DOM
│  │                  │ │ conta (disabled)│  │     destrutivo; largura total
│  └──────────────────┘ └─────────────────┘  │     no 360 (empilha: Cancelar em
│                                            │     cima, destrutivo embaixo)
└────────────────────────────────────────────┘
```

> No 360 os dois botões finais **empilham** (largura total, um sobre o outro) — [Cancelar] em cima, [Excluir minha conta] embaixo; no 1280 ficam lado a lado e o destrutivo é o **último** no DOM de qualquer forma. O E2 decide a moldura (cartão em ≥ 720 px, como no U2).

Ordem de tabulação (DOM = visual): skip-link → marca → tema → **h1** → [← Sua conta] → **[select de mestre] (se houver)** → [Exportar «…» (JSON)] → Senha atual (ou E-mail da conta) → [Mostrar] → Digite EXCLUIR → **[Cancelar]** → **[Excluir minha conta]** → [Política de Privacidade] (se houver). O alerta de erro, quando presente, recebe foco (`tabindex="-1"`), como no U1 §4.

### SC-03 `/conta/excluida`

```
┌────────────────────────────────────────────┐
│ ◈ Mestral                          [tema]  │ 56
├────────────────────────────────────────────┤
│  Mestral                                   │ kicker
│  Sua conta foi excluída                    │ h1  (foco ao abrir)
│  Apagamos sua conta e o que era seu. Você  │
│  saiu de todas as mesas e de todos os       │
│  aparelhos.                                │
│  (se veio da exclusão) Se você ainda usa o  │ role=status (informativo)
│  e-mail leo@exemplo.com, mandamos uma       │
│  confirmação para lá.                       │
│  (se era a única conta) Como esta era a     │
│  única conta do Mestral, daqui em diante    │
│  o app vai pedir o primeiro acesso.         │
│  Não guardamos cópia para recuperar depois. │
│  Se quiser voltar, crie uma conta nova —    │
│  ela começa vazia.                          │
│  ┌──────────────────────────────────────┐  │
│  │                Entrar                │  │ 48  primário
│  └──────────────────────────────────────┘  │
│  Quero criar outra conta                   │ 44  link
│  Licença e créditos                        │ 44
└────────────────────────────────────────────┘
```

Ordem: skip-link → marca → tema → **h1** → [Entrar] → [Quero criar outra conta] → [Licença e créditos].

### 1280×720 (todas)

- **Mesmo DOM e mesma ordem** do 360; só muda a moldura: cartão em coluna única (~560–600 px, como o U2 no auth) e o `h1` no topo do cartão. SC-01 e SC-03 cabem inteiras; SC-02 rola (uma coluna longa é mais legível que duas para um texto de consequências).
- **Sem duas colunas, sem hover obrigatório, sem menu suspenso, sem acordeão** (nada de «mostrar detalhes» escondendo consequência).

## 3 · Contrato dos campos e controles

| Controle (tela) | `type` | `inputmode` | `autocomplete` | Extras | `aria` |
|---|---|---|---|---|---|
| Senha atual (SC-02, conta com senha) | `password` | — | `current-password` | sem `minlength`; `maxlength=200`; sem `autofocus` | `aria-describedby` → ajuda + erro (`aria-invalid="true"`) |
| [Mostrar]/[Ocultar] | `type="button"` | — | — | `aria-pressed="false"→"true"`; alterna `type` e rótulo; 44×44 dentro do campo; não submete | `aria-label` «Mostrar senha»/«Ocultar senha» |
| E-mail da conta (SC-02, só-Google) | `email` | `email` | `off` | `autocapitalize="none"` `spellcheck="false"` `autocorrect="off"`; sem `autofocus` | `aria-describedby` → ajuda (com o eco do e-mail) + erro |
| Digite EXCLUIR (SC-02) | `text` | — | `off` | `autocapitalize="characters"` `spellcheck="false"` `autocorrect="off"`; `maxlength=20` | `aria-describedby` → ajuda + erro |
| Select «Quem passa a ser mestre em «{mesa}»» (SC-02) | — (`<select>`) | — | — | rótulo **visível** (`<label for>`); 1ª opção vazia «— Escolha —» (`value=""`); opções = outros membros (nome) | `aria-describedby` → erro; `aria-required="true"` |
| [Excluir minha conta] | `submit`/`button` | — | — | `disabled` até nada faltar; ocupado «Excluindo…» + `aria-busy` no form; 48 de altura; `.ms-btn--destrutivo` | — |
| [Cancelar] | `button`/link → `/conta` | — | — | 48; secundário; **antes** do destrutivo no DOM | — |
| [Exportar «{mesa}» (JSON)] | `button` | — | — | 48; secundário; ocupado «Exportando…» | — |
| Linha «Falta: …» | `<p>` | — | — | `role="status"` (`aria-live="polite"`); vazia quando nada falta | — |
| Alerta de erro da página | bloco | — | — | `role="alert"` + `tabindex="-1"`; título + texto; **um** por erro | — |

Regras: `<form novalidate>`; validação local em PT-BR (sem balão do navegador); `autocapitalize="none"` em todo e-mail; **nunca** `autofocus`; o `<form>` só envia quando todas as condições locais estão satisfeitas (o botão está `disabled`; Enter com o form incompleto não dispara requisição); erro de campo: mensagem **colada abaixo** do campo, `aria-invalid="true"`, `aria-describedby` apontando o `<p id="erro-…">`, valor preservado (senha selecionada para re-digitar), foco no primeiro campo com erro.

## 4 · Alvos, teclado, foco, anúncios, tema

| Requisito | Contrato |
|---|---|
| Alvos | todo botão/link/select/opção ≥ 44×44; botões de ação (Trocar senha, Exportar, Cancelar, Excluir minha conta, Entrar) **≥ 48** de altura; alvos vizinhos ≥ 8 px de folga; [← Sua conta]/[← Minhas campanhas] com linha de toque ≥ 44 |
| Overflow | 0 rolagem horizontal em 360: nome de mesa 120 chars, nome de membro 80, e-mail 120, nome de personagem 120 quebram com `overflow-wrap:anywhere` sem empurrar botões; `<select>` não estoura (opções longas truncam por CSS do DS; o rótulo visível é o `label`, não a opção) |
| Teclado virtual | 360×800: campos em uma coluna; `100dvh`; `scroll-padding-bottom`; ao focar cada campo ele sobe acima do teclado; o botão final é alcançável rolando após o último campo; nenhuma barra fixa cobre campo/botão; [Cancelar]/[Excluir] nunca sob o teclado (`[NV]` iOS/TalkBack) |
| Foco ao entrar na rota | `h1` com `tabindex="-1"` recebe `focus({preventScroll:true})` nas 3 telas (na SC-02, mesmo com o formulário longo, o foco fica no topo: ler antes) |
| Foco após erro | erro de campo → o campo; erro de ação (`409`/`429`/`5xx`) → o bloco `role="alert"`; erro de select → o select |
| Foco após sucesso | o `h1` de SC-03 |
| Foco visível | contorno 2 px com offset 2 (token do DS), nos 2 temas, em todos os controles; nunca `outline:none` |
| Teclado | Tab/Shift+Tab na ordem declarada; Enter em qualquer campo tenta enviar (bloqueado enquanto faltar algo); Espaço/Enter acionam botões; `<select>` nativo (setas/Home/End); [Mostrar] alterna `type` e `aria-pressed`; Esc não é necessário (não há diálogo) |
| `aria-live` | erro de ação: `role="alert"` (1×); «Falta: …», «Conferindo…», «Excluindo…», sucesso/eco: `role="status"` (`aria-live="polite"`); contagem de `429` **não** anuncia cada segundo (só o início e o «pode tentar de novo»); esqueleto com `aria-busy="true"` no contêiner + texto «Carregando» |
| Estado nunca só por cor | «Não tem volta» é texto; o bloco de perigo é uma seção com `h2` próprio; `disabled` é atributo + a linha «Falta: …»; erro = texto + `aria-invalid`; foco = contorno |
| Nunca só hover | nenhum controle exige hover; `:hover` só realce em dispositivo com mouse; nada de tooltip |
| Tema | `PublicShell` já traz `BotaoTema` (`Shells.jsx`); as 3 telas herdam Escuro/Claro (`ADR-0009:19,29`); texto ≥ 4,5:1 e gráficos/estado ≥ 3:1 nos 2 temas; o bloco de perigo não pode depender de vermelho para ser entendido (tem texto); `disabled` e `role=alert` legíveis no claro e no escuro |
| Movimento | nenhuma animação essencial; transições respeitam `prefers-reduced-motion` |
| Idioma | `<html lang="pt-BR">`; `title` por rota (`03` §1–3) |
| Splash | as 3 telas seguem o splash do U1 (`12-splashscreen.md`): 1× por sessão, sem roubar foco; deep link `/conta/excluir` funciona com/sem splash |

## 5 · Erros — como aparecem (padrão único, herdado do U1 §5)

1. **Campo:** abaixo do campo, `aria-invalid="true"` + `aria-describedby`; valor preservado (senha selecionada); foco no primeiro inválido; some ao corrigir.
2. **Ação:** bloco `role="alert"` no **início do bloco «Confirmar a exclusão»** (acima dos campos), título em 1 linha + o que fazer; o resto do formulário intacto; foco no alerta.
3. **`409` (mesa mudou):** alerta + [Conferir de novo] (botão dentro do alerta); refaz `GET …/impact`; **não** apaga o que foi preenchido além da senha.
4. **`429`:** texto único com `{N}` = `Retry-After`; botão que disparou `disabled` até zerar; contagem em `role="status"` sem spam; o resto volta sozinho.
5. **`5xx`/rede:** alerta «Nada foi apagado» + o botão continua disponível para tentar de novo (mesmos campos; a senha é limpa).
6. **Nunca** mostrar código HTTP, `snake_case`, nome de rota, stack; nada de `alert()` nativo.

## 6 · O que o E3/U6 vai medir (ligado a ED-01…ED-36)

- **MED-360** nas 3 telas, 2 viewports, 2 temas, com dados injetados (mesa 120 chars, membro 80, e-mail 120, personagem 120) → `scrollWidth <= innerWidth`.
- **MED-ALVO** em todos os controles das 3 telas (incluindo links de saída e o select): `width>=44 && height>=44`; ações `height>=48`.
- **MED-FOCO** por teclado em SC-01, SC-02 (senha, só-Google, com selects) e SC-03; conferir ordem contra §2 e foco inicial no `h1`.
- **MED-DOM** dos atributos da tabela §3 (tipos, `autocomplete`, `aria-*`, `disabled`, ausência de `autofocus`).
- **MED-CONTRASTE** nos 2 temas (texto, ajuda, «Não tem volta», linha «Falta», `disabled`, `role=alert`, link de saída).
- **MED-TEMA** nas 3 telas (claro persiste, sem piscar).
- **MED-TECLADO** em 360×800 com altura útil ~440 px: campos e botões alcançáveis.
- **MED-REDE** (offline) na carga de SC-01/SC-02, no envio e no export.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\03-copy-pt-br.md
 -> Textos exatos que ocupam cada bloco
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md
 -> ED-01…ED-36 (os critérios que este contrato alimenta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Contrato de campos/foco/alvos do U1, herdado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\14-auth-ui\02-analysis\05-handoff-u3.md
 -> Padrão de cartão em ≥ 720 px e PublicShell do U2
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md
 -> `03:604-616, 642-665`; `Shells.jsx`; `Publicas.jsx:188-213` (Padrão TrocarSenha)
