# 04 · Hierarquia, ergonomia e acessibilidade — 360×800 primeiro, 1280×720 depois

- **Card:** U1 · **Data:** 2026-12-30
- **Regras herdadas:** `03:552-566` (medidas 360), `03:594-606` (~5 s: título/estado/ação; nenhuma tela com duas ações primárias lado a lado), `03:608-616` (acessibilidade), `05-DS/README` (tokens e componentes; **visual é do U2/U3**, aqui só estrutura e interação).
- **Não é wireframe estético:** é contrato de ordem, foco, rótulo, atributo e alvo.

## 1 · Em ~5 segundos (título → estado → ação principal)

| Tela | 1 · Título (o quê) | 2 · Estado (como está) | 3 · Ação principal (o que faço) | Campos |
|---|---|---|---|---|
| AV-01 `/entrar` | «Entrar na mesa» | mensagem de motivo (se houver), ou nada | [Continuar com o Google]; no formulário, [Entrar] | 2 + botão Google |
| AV-02 `/criar-conta` | «Criar conta» | «Sua conta serve para todas as mesas…» | [Criar conta] | 3 |
| AV-03 `/criar-conta/enviado` | «Verifique seu e-mail» | «Mandamos um link para {e-mail}… 24 horas» | [Reenviar link] | 0 |
| AV-04 `/esqueci-senha` | «Esqueci minha senha» | «Digite o e-mail da sua conta…» | [Enviar link] | 1 |
| AV-05 `/esqueci-senha/enviado` | «Verifique seu e-mail» | «Se existir uma conta com {e-mail}… 30 minutos» | [Reenviar link] | 0 |
| AV-06 `/confirmar-email` | «Confirmar e-mail» | «Confirmando seu e-mail…» / «E-mail confirmado» / «Não deu para confirmar…» | automático; fallback [Continuar] ou [Ir para Entrar] | 0 |
| AV-07 `/redefinir-senha` | «Redefinir senha» | «Conferindo o link…» / «Crie uma nova senha…» / «Este link não vale mais» | [Salvar nova senha] (ou [Pedir novo link]) | 1 |
| AV-08 `/primeiro-acesso` | «Sua mesa começa aqui» | «Você é o primeiro a chegar…» | [Criar conta de mestre] | 3 |
| AV-09 prévia | «Você foi convidado para «X»» | mesa · papel · validade | [Aceitar convite] (ou [Entrar nesta mesa] com sessão) | 0 |
| AV-09 aceite | «Entrar em «X»» | «O convite cria uma conta nova nesta mesa…» | [Aceitar convite e entrar] | 3 + [Continuar com o Google] |
| AV-10 `/trocar-senha` | «Trocar senha» | «Sua conta: {nome} · {e-mail}» | [Trocar senha] | 2 |

**Meta de dobra:** em 360×800, `h1` + estado + ação principal **cabem nos primeiros 400 px** (sem rolagem); em 1280×720, o cartão inteiro da tela cabe sem rolagem. **Nenhum campo tem `autofocus`:** ao abrir, o foco vai para o `h1` (`tabindex="-1"`); o teclado só sobe quando a pessoa toca no campo — o botão Google e o título nunca nascem cobertos (defeito atual corrigido: `Publicas.jsx:136` tem `autoFocus` no e-mail).

## 2 · Estrutura por tela (360×800, uma coluna; o mesmo DOM no 1280×720)

### AV-01 `/entrar` — 360×800

```
┌────────────────────────────────────────────┐
│ ◈ Mestral                          [tema]  │ 56   PublicShell (já existe)
├────────────────────────────────────────────┤
│                                            │
│  Mestral · D&D 5e 2024                     │ kicker
│  Entrar na mesa                            │ h1  (foco ao abrir)
│                                            │
│  (mensagem de motivo — se houver)           │ role=status
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │      Continuar com o Google          │  │ 48  ação primária (1º alvo)
│  └──────────────────────────────────────┘  │
│             ou entre com e-mail            │
│                     e senha                │
│  E-mail                                    │
│  ┌──────────────────────────────────────┐  │
│  │ voce@exemplo.com                     │  │ 48  type=email · inputmode=email
│  └──────────────────────────────────────┘  │
│  Senha                                     │
│  ┌──────────────────────────────────────┐  │
│  │ ••••••••••••                 [Mostrar]│  │ 48  botão interno 44×44
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │                Entrar                │  │ 48  submit do formulário
│  └──────────────────────────────────────┘  │
│  Esqueci minha senha                       │ 44  link (toque)
│  Criar conta                               │ 44  link
│  (Voltar ao convite — só quando há voltar) │ 44
│                                            │
│  Licença e créditos                        │ 44  rodapé
└────────────────────────────────────────────┘
```

Ordem de tabulação (DOM = visual): skip-link → marca → tema → **h1** → (mensagem) → **[Continuar com o Google]** → E-mail → Senha → [Mostrar] → [Entrar] → [Esqueci minha senha] → [Criar conta] → [Voltar ao convite] → [Licença e créditos].

> **Ajuste FIX0/REV-10 (ordem de foco × ASCII):** prevalece a ordem de tabulação acima — **os links [Esqueci minha senha] e [Criar conta] ficam depois do [Entrar] no DOM e no visual** (DOM = visual, AX-04). O desenho ASCII desta seção foi corrigido para refletir isso; o Tab medido no protótipo (`#/entrar`, 360×800) confere com a lista: Google → E-mail → Senha → [Mostrar] → [Entrar] → [Esqueci minha senha] → [Criar conta].

### AV-02 `/criar-conta` (3 campos)

```
◈ Mestral [tema]
h1 Criar conta
«Sua conta serve para todas as mesas que você jogar ou mestrar.»
Seu nome   [________________________]
E-mail     [________________________]
Senha      [__________________ [Mostrar]]
           Pelo menos 10 caracteres. Pode ser uma frase.
[           Criar conta              ]   48 (primário)
                  ou
[      Continuar com o Google        ]   48 (secundário)
Já tem conta? Entrar
```

Ordem: h1 → Seu nome → E-mail → Senha → [Mostrar] → [Criar conta] → [Continuar com o Google] → [Entrar] → Licença.

### AV-04 `/esqueci-senha` (1 campo)

```
h1 Esqueci minha senha
«Digite o e-mail da sua conta. Mandamos um link para você criar uma nova senha.»
E-mail [__________________]
[           Enviar link            ]   48
Voltar a entrar
```

### AV-03 / AV-05 `/…/enviado` (0 campos)

```
h1 Verifique seu e-mail
<p> corpo com o e-mail e a validade (ver 03-copy)
[         Reenviar link          ]   48  (desabilitado em cooldown: «Reenviar em 47 s»)
Trocar e-mail        Já tenho conta — entrar   (AV-05: Usei outro e-mail · Voltar a entrar)
```

### AV-07 `/redefinir-senha` (1 campo, 3 estados)

```
(carregando)  h1 Redefinir senha · esqueleto 2 linhas · «Conferindo o link…»
(válido)      h1 Redefinir senha
              «Crie uma nova senha para a sua conta. Ao salvar, as outras sessões desta conta serão encerradas.»
              Nova senha [___________ [Mostrar]]   ajuda 10+
              [        Salvar nova senha        ]   48
(sem token)   h1 Link incompleto · «Abra o link do e-mail de novo, ou peça um novo.»
              [ Pedir novo link ]  [ Voltar a entrar ]
(inválido)    h1 Este link não vale mais · «Ele expirou ou já foi usado…»
              [ Pedir novo link ]  [ Voltar a entrar ]
```

### AV-06 `/confirmar-email` (0 campos, automático)

```
h1 Confirmar e-mail · «Confirmando seu e-mail…»  (aria-busy, aria-live=polite)
→ sucesso: redireciona (fallback: h1 E-mail confirmado + [Continuar])
→ falha:   h1 Não deu para confirmar este e-mail · [Ir para Entrar] [Criar conta de novo]
```

### AV-08 `/primeiro-acesso` (3 campos; igual a AV-02, muda o texto e a ação)

```
kicker Primeiro acesso
h1 Sua mesa começa aqui
«Você é o primeiro a chegar: crie a conta de mestre. Depois a mesa guia convite → ficha → primeira rolagem.»
Seu nome / E-mail / Senha ([Mostrar], ajuda 10+)
[        Criar conta de mestre       ]   48
Já tem uma mesa configurada? Entrar
```

### AV-09 aceite (3 campos + Google)

```
h1 Entrar em «X»
«O convite cria uma conta nova nesta mesa. Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».»
Seu nome / E-mail / Senha ([Mostrar], ajuda 10+)
[        Aceitar convite e entrar     ]   48
                ou
[      Continuar com o Google         ]   48
Já tenho conta — entrar
```

### AV-10 `/trocar-senha` (2 campos)

```
kicker Sua conta · Léo
h1 Trocar senha
«Confirme a senha atual e escolha a nova. Ao salvar, as outras sessões desta conta serão encerradas.»
Senha atual [_______________]
Nova senha  [_______________ [Mostrar]]  ajuda 10+
[             Trocar senha            ]   48
(conta só-Google: texto + [Ir para Esqueci minha senha])
```

### 1280×720 (todas)

- **Mesmo DOM e mesma ordem** do 360; só muda a moldura: cartão centralizado em coluna única de **~400–440 px** (decisão do U2), `h1` no topo do cartão, ação principal visível sem rolagem (o cartão mais alto — AV-01 com mensagem de motivo — tem ~ 560 px < 720 − 56 cabeçalho).
- **Nada de duas colunas, nada de hover obrigatório, nada de menu suspenso.** Foco visível idêntico (2 px, offset 2).
- `max-width` do cartão e espaçamentos são tokens do DS (U2/U3); **não** se define cor/fonte aqui.

## 3 · Contrato dos campos (todos os formulários)

| Campo (telas) | `type` | `inputmode` | `autocomplete` | `enterkeyhint` | Extras | `aria` |
|---|---|---|---|---|---|---|
| Seu nome (AV-02, AV-08, AV-09) | `text` | — | `name` | `next` | `autocapitalize="words"`, `maxlength="80"` | `aria-describedby` → erro |
| E-mail de login (AV-01) | `email` | `email` | `username` | `next` | `autocapitalize="none"` `spellcheck="false"` `autocorrect="off"` | igual |
| E-mail de cadastro/recuperação (AV-02, AV-04, AV-08, AV-09) | `email` | `email` | `email` | `next` / `send` (AV-04) | idem | igual |
| Senha de login (AV-01) | `password` | — | `current-password` | `send` | sem `minlength` | igual |
| Senha de cadastro/setup/aceite (AV-02, AV-08, AV-09) | `password` | — | `new-password` | `send` | `minlength="10"` `maxlength="200"` | igual |
| Nova senha (AV-07, AV-10) | `password` | — | `new-password` | `send` | `minlength="10"` `maxlength="200"` | igual |
| Senha atual (AV-10) | `password` | — | `current-password` | `next` | — | igual |
| Botão [Mostrar]/[Ocultar] | `type="button"` | — | — | — | `aria-pressed="false"` → `"true"`; alterna `type` do campo e o rótulo; alvo 44×44 dentro do campo; não submete | `aria-label="Mostrar senha"` / `"Ocultar senha"` |

Regras: `autocapitalize="none"` e `spellcheck="false"` em todo e-mail; nunca `autofocus`; `noValidate` no `<form>` (validação própria em PT-BR, sem balão do navegador); o `<form>` envia com `Enter` em qualquer campo (`enterkeyhint=send` no último); `aria-invalid="true"` no campo com erro e `aria-describedby` apontando o `<p id="erro-…">` colado ao campo; erro de ação em `role="alert"` (uma vez por mensagem), sucesso/status em `role="status"`/`aria-live="polite"`.

## 4 · Alvos, teclado, foco, anúncios, tema

| Requisito | Contrato |
|---|---|
| Alvos | todo botão/link/toggle ≥ 44×44; botões de ação 48 de altura, largura total do cartão; alvos vizinhos ≥ 8 px de folga; links de texto com linha de toque ≥ 44 (padding vertical, não só o texto) (`03:563`) |
| Overflow | 0 rolagem horizontal em 360 (ninguém com conteúdo longo: e-mail longo quebra com `overflow-wrap:anywhere`; `maxlength` nos campos) |
| Teclado virtual | campos em uma coluna, `100dvh`, `scroll-padding-bottom`; ao focar o campo, ele é rolado para ficar acima do teclado (`visualViewport`); o botão de envio é alcançável por rolagem logo após o último campo; nenhuma barra fixa cobre campo/botão; links de saída ficam abaixo (rolam) — nunca sobre o teclado |
| Foco ao entrar na rota | `h1` com `tabindex="-1"` recebe `focus({preventScroll:true})` (sem autofocus em campo); o splash não interfere (não prende foco; `12-splashscreen.md:35`) |
| Foco após erro | primeiro campo inválido (erro de campo) ou o bloco `role="alert"` (erro de ação: 401/429/rede) — nunca «sem foco» |
| Foco após sucesso | no destino (`/campanhas`/`/entrar?motivo=…`): o `h1` da tela; a mensagem de motivo é `role="status"` |
| Foco visível | contorno 2 px com offset 2 (token do DS), em todos os controles, nos dois temas; nunca `outline:none` |
| Teclado | Tab/Shift+Tab na ordem declarada; Enter envia de qualquer campo; Espaço/Enter aciona botões; Esc não é necessário (não há diálogo/modal no auth) |
| `aria-live` | erros de ação: `role="alert"`; motivo/sucesso/cooldown: `role="status"` (`aria-live="polite"`); **o cooldown anuncia o estado inicial e o «pode pedir de novo», não cada segundo**; carregando: `aria-busy="true"` no contêiner do esqueleto + texto oculto «Carregando» |
| Estado nunca só por cor | erro = texto + ícone; sucesso = texto; foco = contorno; botão desabilitado = atributo `disabled` + texto («Entrando…»/«Aguarde {N} s») |
| Nunca só hover | nenhum controle exige hover; `:hover` só realce em dispositivo com mouse; nada de tooltip |
| Tema | `PublicShell` já traz `BotaoTema` (`Shells.jsx:44`); as 10 telas herdam o par Escuro/Claro; texto ≥ 4,5:1 e gráficos ≥ 3:1 nos dois (`05-DS/README:25`) |
| Movimento | nenhuma animação essencial; qualquer transição respeita `prefers-reduced-motion` |
| Idioma | `<html lang="pt-BR">`; `title` da rota como em `03-copy` §1–10; botão Google com texto visível (nome acessível = texto) |
| Splash | splash 1× por sessão antes do auth (`12-splashscreen.md`); com `sessionStorage.mestral.splash.visto=1` (F5, navegação interna) ele não aparece; deep link `?token=` funciona igual com ou sem splash |

## 5 · Erros — como aparecem (padrão único)

1. **Campo:** a mensagem nasce **abaixo** do campo, no mesmo bloco (`aria-describedby`), borda/estado de erro + `aria-invalid="true"`; o campo mantém o valor digitado; o foco vai para o primeiro com erro. Erro desaparece ao corrigir o campo (validação no blur/submit).
2. **Ação (formulário):** bloco no topo do `<form>` (acima do primeiro campo / abaixo do `h1`), `role="alert"`, título em 1 linha («Não foi possível entrar», «Este link não vale mais», «Falta confirmar seu e-mail») + texto com o que fazer; os campos não são limpos (exceto a senha, que pode ser re-selecionada para re-digitar); o botão volta ao estado normal quando a espera termina.
3. **`429`:** texto único com `{N}` = `Retry-After`; o botão que disparou fica `disabled` até zerar; a contagem é em `role="status"` sem spam; ao zerar, «Tente de novo» fica ativo (não precisa recarregar).
4. **Rede/`5xx`:** alerta com «Tentar de novo» — tentar de novo reenvia o mesmo formulário (não limpa nada).
5. **Nunca** mostrar código HTTP, `snake_case`, nome de rota, stack.

## 6 · Verificação de medidas (o que o U3/U7 vai medir)

- **MED-360** em todas as 10 telas (2 viewports, 2 temas): `scrollWidth <= innerWidth`.
- **MED-ALVO** em todos os controles das 10 telas: `width >= 44 && height >= 44`; botões de ação `height >= 48`.
- **MED-FOCO** por teclado em AV-01 (login completo), AV-02 (cadastro), AV-04 (esqueci), AV-07 (redefinir válido), AV-08, AV-09 aceite, AV-10; conferir ordem contra §2 e foco inicial no `h1`.
- **MED-CONTRASTE** nos dois temas (pares de texto, links, estados de erro, botão desabilitado, textos de ajuda).
- **MED-TEMA** em AV-01 e AV-07 (as duas telas mais densas): tema claro persiste e não pisca.
- **Teclado virtual:** em 360×800, emular viewport útil de ~ 440 px (DevTools device metrics) e conferir que o campo focado e o submit estão alcançáveis sem overflow horizontal; em aparelho real (iOS Safari/TalkBack) = **não verificado** aqui.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Os textos exatos citados (rótulos, erros, ajudas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> Critérios AX correspondentes (AX-01…AX-15, AX-22, AX-35)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\02-fluxos-e-estados.md
 -> Estados que ocupam cada bloco
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\fontes-lidas.md
 -> `03:552-566, 594-616`, `12-splashscreen.md:28-35`, `Shells.jsx:33-51`, `Publicas.jsx:136`
