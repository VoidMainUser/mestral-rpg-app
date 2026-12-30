# 03 · Telas, estados e a passagem do splash

- **Card:** U2 · **Data:** 2026-12-30 · **Fonte:** `index.html` §4 (84 quadros 1:1) · `telas\*.html` (amostras) · `css\auth-ui.css`
- **Base:** U1 `01-mapa-telas-rotas-e-cortes.md` (AV-01…AV-10, rotas, copy) e `04-hierarquia-acessibilidade-360-1280.md` (ordem, foco, alvos).

## 1 · Moldura: um DOM, dois viewports

| | 360×800 (celular — desenhado primeiro) | 1280×720 (desktop) |
|---|---|---|
| Superfície | plana sobre `--cor-fundo` (sem cartão) | cartão 440 px: `--cor-superficie-1`, `--cor-linha`, `--raio-lg`, `--sombra-2`, padding 20 |
| Marca | no cabeçalho de 56 px (`#i-dado` 24 + «Mestral» 17 px) | no topo do cartão (`#i-dado` 32 + «Mestral» 20 px); cabeçalho só com o tema |
| `h1` | `--t-2xl` 26 px | `--t-3xl` 34 px (lh 1,15) |
| Campos | 48 px, largura total | 48 px, largura do cartão (400 úteis) |
| Links de saída | empilhados (44 cada) | mesma ordem, **numa linha** (gap 16) |
| Requisitos | 2 linhas (item + nota) | 1 linha (item + nota) |
| Ritmo | paddings 16, gaps 12 | paddings 20, gaps 12 |
| Rodapé | «Licença e créditos» no fim do fluxo, centrado | idem, abaixo do cartão |

- A troca é **`@container (min-width: 720px)`** sobre `.ms-auth` (`container-type: inline-size`), não `@media` — num quadro de largura fixa a janela é maior que o quadro. Em página standalone (`telas\*.html`) o container é a viewport e o resultado é o mesmo.
- **Nada de duas colunas**, nada de menu suspenso, nada que dependa de hover (U1 §2).
- `[V]` Cartão em AV-01 padrão no 1280: 440 × 527 px; cabe inteiro em 720 com 72 px acima e o rodapé abaixo.

## 2 · Telas e estados (42 estados → 84 quadros)

| Tela | Rota | `h1` | Estados (quadros) | Ação principal |
|---|---|---|---|---|
| **AV-01** | `/entrar` | Entrar na mesa | padrão · motivo (sessão expirada) · enviando · **enviando (Google)** · erro de campo · erro geral (401) · conta não ativada (403) · muitas tentativas (429) · erro do Google | Continuar com o Google (1º alvo) · Entrar |
| **AV-02** | `/criar-conta` | Criar conta | padrão · enviando · erro de campo · erro geral (rede) | Criar conta |
| **AV-03** | `/criar-conta/enviado` | Verifique seu e-mail | padrão (link enviado) · cooldown do reenvio · sucesso do reenvio · sem e-mail (F5) | Reenviar link |
| **AV-04** | `/esqueci-senha` | Esqueci minha senha | padrão · enviando · erro de campo · erro geral | Enviar link |
| **AV-05** | `/esqueci-senha/enviado` | Verifique seu e-mail | padrão · cooldown · sucesso do reenvio | Reenviar link |
| **AV-06** | `/confirmar-email` | Confirmar e-mail | carregando · sucesso · link expirado/usado · sem token | automático (sem ação) |
| **AV-07** | `/redefinir-senha?token=…` | Redefinir senha | conferindo o link · válido (padrão) · enviando · erro de campo · link expirado/usado · sem token · erro geral | Salvar nova senha · Pedir novo link |
| **AV-08** | `/primeiro-acesso` | Sua mesa começa aqui | padrão · erro de campo | Criar conta de mestre (**sem Google**) |
| **AV-09** | `/convite/:token/aceitar` | Entrar em «X» | padrão · e-mail já tem conta (409) | Continuar com o Google (1º alvo) → Aceitar convite e entrar (FIX0/REV-07) |
| **AV-10** | `/trocar-senha` | Trocar senha | padrão · senha atual incorreta · conta só-Google | Trocar senha |

**Cada estado existe nos 2 viewports e nos 2 temas** (84 molduras no catálogo; o alternador Escuro | Claro troca todos os quadros ou um só).

### O que cada estado muda (rápido)

| Estado | O que aparece | Foco |
|---|---|---|
| padrão | — | `h1` |
| motivo | C29 info `role="status"` abaixo do `h1` (5 textos do U1 §1) | `h1` |
| enviando | C31 no submit («Entrando…» / «Criando conta…» / «Enviando…» / «Salvando…»), campos + Google `disabled` | fica onde estava |
| enviando (Google) | C25 `.is-carregando` «Abrindo o Google…» + `aria-busy`; formulário travado | botão Google |
| erro de campo | `.ms-campo--erro` + `aria-invalid` + `.ms-campo__erro` (ícone + texto); valor preservado | 1º campo inválido |
| erro geral (401) | C28 título «Não foi possível entrar» + texto; e-mail preservado | o bloco `role="alert"` |
| conta não ativada (403) | C28 `--aviso` «Falta confirmar seu e-mail» + [Reenviar link de ativação] | o bloco `role="alert"` |
| muitas tentativas (429) | C28 só texto «Muitas tentativas. Aguarde 47 s e tente de novo.» + [Entrar] `disabled` | o bloco `role="alert"` |
| erro do Google | C28 «Não consegui concluir o acesso pelo Google…»; Google e formulário continuam | o bloco `role="alert"` |
| cooldown (AV-03/05) | botão `disabled` + linha `role="status"` «Reenviar em 47 s» | botão |
| sucesso do reenvio | C29 sucesso compacto | — (anunciado) |
| link expirado/usado (AV-06/07) | `h1` «Este link não vale mais» + [Pedir novo link] + [Voltar a entrar] — **sem campo de senha** | `h1` |
| e-mail já tem conta (409) | C28 `--aviso` «Este e-mail já tem conta no Mestral» + [Entrar] | o bloco `role="alert"` |
| conta só-Google (AV-10) | texto + [Ir para Esqueci minha senha], sem campos | `h1` |

**Estados que o U3 ainda deve desenhar nos mockups (não estão como quadro aqui):** offline por ação («Entrar precisa de conexão…», «Continuar com o Google precisa de conexão.»), 5xx/rede com [Tentar de novo], AV-01 com `?voltar=` (link «Voltar ao convite»), AV-09 com sessão («Conectado como…» + [Entrar nesta mesa]), AV-06 sem token, AV-08 `409 setup_closed` (toast → `/entrar?motivo=configurada`). Copy em `ux\13-auth-ux\02-analysis\03-copy-pt-br.md`.

## 3 · Dobra em 360×800 (AX-01)

`h1` + estado + ação principal nos primeiros ~5 s. Medido com `getBoundingClientRect().top` relativo à tela:

| Tela | h1 (px) | 1ª ação (px) | Observação |
|---|---|---|---|
| AV-01 | 96 | 142 | Google é o 1º alvo — 1 ação principal visível em ~5 s |
| AV-02 | 72 | 463 | 3 campos antes do submit (U1 §2): a ação fica em 463 px, dentro dos 800 |
| AV-03 | 72 | 236 | [Reenviar link] |
| AV-04 | 72 | 252 | [Enviar link] |
| AV-05 | 72 | 214 | [Reenviar link] |
| AV-06 | 72 | — | automático (sem ação) — o esqueleto/estado é a ação |
| AV-07 | 72 | 296 | 1 campo antes do submit |
| AV-08 | 96 | 509 | 3 campos antes do submit (U1 §2) |
| AV-09 | 72 | 225 (Google) · 609 (submit) | Google é a 1ª ação (FIX0/REV-07); 3 campos antes do submit: o botão fica em 609 px, dentro dos 800 |
| AV-10 | 96 | 426 | 2 campos antes do submit |

- `h1` sempre entre 72 e 96 px do topo da tela (nunca abaixo de 100 px).
- Em AV-01 a 1ª ação (Google) começa em **142 px** — título, estado e ação cabem folgados antes dos 400 px.
- Nas telas de **3 campos** (AV-02, AV-08, AV-09) o submit vem **depois dos campos** por ordem do próprio U1 §2, então ele começa entre 463 e 609 px (AV-09 em 609 px, já com o Google em primeiro — FIX0/REV-07); fica **inteiro dentro dos 800 px** (sem rolar no estado padrão). A regra «topo < 400 px» do AX-01 só é alcançável com ≤ 2 campos — achado §6.4-2 do handoff.
- Em 1280×720 o cartão de AV-01 cabe inteiro (527 px); as 3 telas de 3 campos passam de 720 px (ver §4 da `04-contraste-alvos.md`).

## 4 · Ordem de foco e teclado (resumo por tela)

- **AV-01:** `h1` → [Continuar com o Google] → E-mail → Senha → [Mostrar] → [Entrar] → [Esqueci minha senha] → [Criar conta] → (Voltar ao convite) → Licença e créditos.
- **AV-02:** `h1` → Seu nome → E-mail → Senha → [Mostrar] → [Criar conta] → [Continuar com o Google] → Entrar → Licença.
- **AV-03/AV-05:** `h1` → [Reenviar link] → links de saída → Licença.
- **AV-04:** `h1` → E-mail → [Enviar link] → [Voltar a entrar] → Licença.
- **AV-07 (válido):** `h1` → Nova senha → [Mostrar] → [Salvar nova senha] → Licença.
- **AV-08:** `h1` → Seu nome → E-mail → Senha → [Mostrar] → [Criar conta de mestre] → Entrar → Licença.
- **AV-09:** `h1` → [Continuar com o Google] → Seu nome → E-mail → Senha → [Mostrar] → [Aceitar convite e entrar] → Já tenho conta — entrar → Licença. *(Ordem alinhada ao G1/G2 no FIX0/REV-07: Google é a 1ª ação e o 1º alvo, como AV-01; medido no `telas/aceite-convite.html` em 360×800 e 1280×720, 2 temas.)*
- **AV-10:** `h1` → Senha atual → Nova senha → [Mostrar] → [Trocar senha] → Licença.

Regras: **DOM = visual**; nenhum campo com `autofocus`; `h1[tabindex="-1"]` recebe foco na entrada da rota; após erro de campo o foco vai ao primeiro inválido, após erro de ação ao bloco `role="alert"`; Enter em qualquer campo envia (`enterkeyhint` do U1 §3); [Mostrar] com Enter/Espaço alterna sem enviar.

## 5 · Splash antes do auth (C23 → C24)

- O **splash é o C23** (`ux\12-splashscreen.md`, `.ms-splash` + `.ms-marca` com `#i-dado`): camada `position: fixed; inset: 0; z-index: var(--z-splash)` **irmã** do app, 1× por sessão (`sessionStorage.mestral.splash.visto`), auto-dispensa em ~1 s (`--splash-duracao`), dispensa por toque/Enter/Esc, **não prende foco**, `prefers-reduced-motion` sem animação.
- **Ordem real:** `head` decide tema e splash **antes do primeiro paint** → o splash cobre a viewport → a tela de auth (C24) **já está montada por baixo** → o splash sai e o foco vai para o `h1` da tela (que já estava com `tabindex="-1"`). Nada de tela em branco entre os dois.
- **Deep link com token** (`/redefinir-senha?token=…`, `/confirmar-email?token=…`): o splash não toca na URL; o `token` chega intacto (AX-11). A tela mostra esqueleto («Conferindo o link…» / «Confirmando seu e-mail…») enquanto valida.
- **O auth não repete o lockup grande do splash.** O lockup do cartão (símbolo 32 + «Mestral» 20 px, só em ≥ 720) é uma assinatura discreta; em 360 a marca está no cabeçalho de 56 px. O símbolo é o **mesmo** `#i-dado` (zero desenho novo).
- `F5`/navegação interna não repete o splash (`sessionStorage`); o tema é aplicado antes do paint (sem piscar). `[NV]` o splash nativo do SO no PWA instalado (Fase B).
- No catálogo, o splash **não** é uma moldura de auth: fica no DS (`C23`) e nos mockups `S0`/`S0C`. A sequência está registrada aqui e no `index.html` §1.

## 6 · Tema e tema claro

- Escuro é o padrão; o claro é opção do dispositivo (`localStorage.mestral.tema`, aplicado no `head` antes do paint) — **não** segue `prefers-color-scheme` sozinho (ADR-0009).
- No catálogo: alternador global **Tema dos quadros: Escuro | Claro** + alternador por quadro; cada quadro guarda o seu `data-tema`.
- Nas amostras: `?tema=claro` (persiste em `localStorage`) ou o botão de tema do cabeçalho.
- Nenhum componente é duplicado: tudo lê os mesmos tokens.
