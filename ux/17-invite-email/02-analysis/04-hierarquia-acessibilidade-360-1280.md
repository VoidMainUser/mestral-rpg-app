# 04 · Hierarquia, 360×800 primeiro, 1280×720, foco, atributos, alvos, aria, teclado e 2 temas

- **Card:** G1 · **Data:** 2026-12-30
- **Regra:** 360×800 primeiro; o 1280×720 é o mesmo layout com cartão centrado (largura de leitura ~640–720 px) e linhas mais horizontais. **Sem cor/tipografia/sombra aqui** — isso é do G2 sobre «Vela e tinta» (`ux\05`, `ux\14`, `ux\16`). O que importa nesta camada: ordem, o que se vê em ~5 s, foco, alvos e atributos.
- **Convenção:** `[ ]` = controle acionável; altura entre parênteses em px (mínimo); `▸` = `details/summary`.

## 1 · O que se vê em ~5 s (acima da dobra)

| Tela/estado | `h1` (o que é) | Bloco de estado (o que aconteceu/importa) | Ação principal | Campos no caminho |
|---|---|---|---|---|
| **IV-01 Convites (GM)** | `Convites` | — (lista: 1ª linha, se houver) | **`[Enviar convite]`** | 2 (e-mail + apelido) + validade em «Mais opções» |
| **IV-01 enviado (uniforme)** | `Convites` | `Convite enviado para {email}` (`role=status`) | `[Enviar outro convite]` | 0 (campo já limpo) |
| **IV-02 linha Pendente** | — | e-mail + selo `Pendente` + `vale até …` | `[Reenviar]` (secundário), `[Revogar]` (destrutivo) | 0 |
| **IV-03 prévia (deslogado)** | `Você foi convidado para «{mesa}»` | cartão Mesa/Papel/Para/Validade | **`[Aceitar convite]`** | 0 |
| **IV-04 aceite** | `Entrar em «{mesa}»` | divisor «ou crie sua conta com e-mail e senha» | **`[Aceitar convite e entrar]`** (Google é a 1ª ação: `[Continuar com o Google]`) | 3 |
| **IV-05(a/b) com sessão** | `Você foi convidado para «{mesa}»` | aviso de sessão (+ aviso de e-mail diferente) | **`[Entrar nesta mesa]`** | 0 |
| **IV-05(c) já membro** | `Você já está nesta mesa` | «Sua conta já participa de «{mesa}» como Jogador.» | **`[Ir para a mesa]`** | 0 |
| **IV-06 não vale mais** | `Este convite não vale mais` | motivos + «Peça a quem te convidou um novo convite pelo e-mail.» | **`[Já tenho conta — entrar]`** (deslogado) / **`[Ir para Minhas campanhas]`** (logado) | 0 |

**Regra de dobra (360×800):** `h1` com topo < 120 px; em IV-01 o formulário e `[Enviar convite]` inteiros acima de 400 px (o `h1` + meta + 1 campo + apelido + «Mais opções» + botão cabem — se estourar, o apelido desce para «Mais opções», ver §2 nota); em IV-03/05/06, `h1` + 1º bloco + 1ª ação < 400 px. Em 1280×720, IV-03/05/06 cabem sem rolagem e IV-01 mostra o formulário **e** a 1ª linha da lista sem rolar.

**Uma ação primária por tela:** IV-01 `[Enviar convite]` (ou `[Enviar outro convite]` no estado enviado — só ele); IV-03 `[Aceitar convite]`; IV-04 `[Aceitar convite e entrar]` + `[Continuar com o Google]` como primeira ação visual (padrão AV-01/AV-09 do U1: os dois em destaque, Google em cima — não é violação, é o desenho aprovado); IV-05 `[Entrar nesta mesa]` ou `[Ir para a mesa]`; IV-06 saída única em destaque.

## 2 · Estruturas ASCII

### 2.1 IV-01 · Campanha → Convites — 360×800 (deslogado do problema: GM, online, 1 pendente + 1 aceito)

```
┌──────────────────────────────────────┐
│ ← Campanhas   Crônicas do Vale  ?    │  cabeçalho do shell (← volta, nome, Ajuda)
│ ⚙ Campanha                           │
│  Membros │ Convites │ Ajustes        │  sub-abas (role=tablist; Convites = ativa)
├──────────────────────────────────────┤
│ Campanha · só mestre                 │  kicker
│ Convites                             │  h1 (foco ao abrir)
│ Convide um jogador pelo e-mail. Ele  │
│ recebe um e-mail com o link para     │
│ entrar na mesa como Jogador.         │
│                                      │
│ ┌ Convidar por e-mail ─────────────┐ │
│ │ E-mail do jogador                │ │
│ │ [ ana@exemplo.com              ] │ │ 44
│ │ É para este endereço que o       │ │ ajuda
│ │ convite vai.                     │ │
│ │                                  │ │
│ │ Nome ou apelido (opcional)       │ │
│ │ [ Ana                          ] │ │ 44
│ │ Só você vê na lista — ajuda a    │ │
│ │ lembrar de quem é o e-mail.      │ │
│ │                                  │ │
│ │ ▸ Mais opções · vale por 7 dias  │ │ 44
│ │                                  │ │
│ │ [      Enviar convite         ]  │ │ 48 primário
│ │ O convite vai só para o e-mail   │ │ nota
│ │ acima — não aparece nenhum link  │ │
│ │ aqui para copiar.                │ │
│ └──────────────────────────────────┘ │
│                                      │
│   (aqui entra o bloco «Convite       │
│    enviado…» — role=status — depois  │
│    do envio; some ao enviar outro)   │
│                                      │
│ Convites desta mesa     [ Atualizar ]│ h2 + 44
│ ┌──────────────────────────────────┐ │
│ │ ana@exemplo.com      [Pendente]  │ │  e-mail (título) + selo textual
│ │ «Ana»                            │ │  nota (só GM)
│ │ enviado 30/12, 18:20 ·           │ │
│ │ vale até 06/01, 18:20            │ │
│ │ [ Reenviar ]      [ Revogar ]    │ │ 44 · 44 (destrutivo)
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ bia@exemplo.com        [Aceito]  │ │
│ │ aceito em 30/12, 19:02 · por Bia │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```

> **Nota de dobra:** se em 360 o formulário com os dois campos não caber acima de 400 px, o campo **Nome ou apelido** entra em **«Mais opções»** junto da validade (o e-mail e o botão ficam acima da dobra). O G2 mede; a ordem dos campos em §2.2 vale nos dois casos.

### 2.2 IV-01 · 1280×720 (mesma ordem; cartão centrado ~640–720 px; linha = e-mail + meta à esquerda, ações à direita)

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ← Campanhas   Crônicas do Vale                                    ? Ajuda     │
├───────────────────────────────────────────────────────────────────────────────┤
│  Campanha · só mestre                                                         │
│  Convites                                                                     │
│  Convide um jogador pelo e-mail. Ele recebe um e-mail com o link para entrar  │
│  na mesa como Jogador.                                                        │
│                                                                               │
│  ┌ Convidar por e-mail ──────────────────────────────────────────────────────┐│
│  │ E-mail do jogador                         Nome ou apelido (opcional)      ││
│  │ [ ana@exemplo.com                    ]    [ Ana                       ]   ││
│  │ ▸ Mais opções · vale por 7 dias                                           ││
│  │ [            Enviar convite             ]                                 ││
│  └───────────────────────────────────────────────────────────────────────────┘│
│                                                                               │
│  [ Convite enviado para ana@exemplo.com — role=status, logo abaixo do botão ] │
│                                                                               │
│  Convites desta mesa                                             [ Atualizar ]│
│  ┌───────────────────────────────────────────────────────────────────────────┐│
│  │ ana@exemplo.com   [Pendente]  «Ana» · enviado 30/12 18:20 · vale 06/01   ││
│  │                                     [ Reenviar ]        [ Revogar ]        ││
│  ├───────────────────────────────────────────────────────────────────────────┤│
│  │ bia@exemplo.com   [Aceito]    aceito em 30/12 19:02 · por Bia            ││
│  └───────────────────────────────────────────────────────────────────────────┘│
└───────────────────────────────────────────────────────────────────────────────┘
```

### 2.3 IV-02 · estados da linha (360) — o que troca em cada um

```
Pendente                         Pendente · e-mail não saiu
┌──────────────────────────────┐ ┌──────────────────────────────┐
│ ana@exemplo.com   [Pendente] │ │ ana@exemplo.com   [Pendente] │
│ «Ana» · enviado 30/12 18:20  │ │ o e-mail não saiu — toque em │
│ vale até 06/01, 18:20        │ │ Reenviar · criado 30/12 18:20│
│ [ Reenviar ]    [ Revogar ]  │ │ [ Reenviar ]    [ Revogar ]  │
└──────────────────────────────┘ └──────────────────────────────┘

Cooldown (mesma linha)           Confirmando revogação (mesma linha)
┌──────────────────────────────┐ ┌──────────────────────────────┐
│ ana@exemplo.com   [Pendente] │ │ ana@exemplo.com   [Pendente] │
│ «Ana» · enviado 30/12 18:20  │ │ Revogar este convite? O link │
│ vale até 06/01, 18:20        │ │ enviado por e-mail deixa de  │
│ [Reenviar em 0:45] [Revogar] │ │ funcionar.                   │
│  disabled                    │ │ [ Revogar convite ]          │  destrutivo
└──────────────────────────────┘ │ [ Cancelar ]  ← foco          │  44
                                 └──────────────────────────────┘

Aceito                           Revogado / Expirado
┌──────────────────────────────┐ ┌──────────────────────────────┐
│ bia@exemplo.com    [Aceito]  │ │ caio@exemplo.com [Expirado]  │
│ aceito em 30/12 19:02 ·      │ │ expirou em 06/01, 18:20      │
│ por Bia                      │ │ [ Convidar de novo ]         │ 44
└──────────────────────────────┘ └──────────────────────────────┘

Legado (sem e-mail)
┌──────────────────────────────┐
│ convite por link (anterior)  │
│ [Pendente]                   │
│ criado 29/12 10:00 · expira  │
│ 01/01 10:00                  │
│ [ Revogar ]                  │
└──────────────────────────────┘
```

### 2.4 IV-03 · prévia (deslogado) — 360×800 e 1280×720

```
360                                    1280
┌──────────────────────────────┐      ┌──────────────────────────────────────────────┐
│ Mestral            ? Tema    │      │  Mestral                                Tema │
│ Convite                      │      │  Convite                                     │
│ Você foi convidado para      │      │  Você foi convidado para «Crônicas do Vale»  │
│ «Crônicas do Vale»           │      │                                              │
│ Léo convidou você pelo       │      │  ┌ Mesa     Crônicas do Vale               ┐ │
│ e-mail. Veja a mesa e o seu  │      │  │ Papel    [Jogador]                       │ │
│ papel antes de aceitar.      │      │  │ Para     a•••@exemplo.com                │ │
│ ┌ Mesa    Crônicas do Vale ┐ │      │  │ Validade até 06/01/2027, 20:00           │ │
│ │ Papel   [Jogador]        │ │      │  └──────────────────────────────────────────┘ │
│ │ Para    a•••@exemplo.com │ │      │  [              Aceitar convite            ] │
│ │ Validade até 06/01, 20:00│ │      │  [ Já tenho conta — entrar                 ] │
│ └──────────────────────────┘ │      │  O convite cria sua conta e leva você direto  │
│ [   Aceitar convite        ] │ 48   │  para a Mesa. Se o seu e-mail já tem conta no │
│ [ Já tenho conta — entrar  ] │ 48   │  Mestral, use «Já tenho conta» — o convite é  │
│ O convite cria sua conta e   │      │  aceito com a sua conta.                      │
│ leva você direto para a Mesa.│      └──────────────────────────────────────────────┘
│ Se o seu e-mail já tem conta │
│ no Mestral, use «Já tenho    │
│ conta» — o convite é aceito   │
│ com a sua conta.              │
└──────────────────────────────┘
```

### 2.5 IV-04 · aceite — 360×800 (o 1280 é o mesmo cartão centrado)

```
┌──────────────────────────────┐
│ Mestral            Tema      │
│ Passo 2 de 2                 │  kicker
│ Entrar em «Crônicas do Vale» │  h1
│ Você entra como Jogador e cai│
│ direto na Mesa. A Ficha vazia│
│ ensina a criar o personagem  │
│ depois.                      │
│ [ Continuar com o Google   ] │ 48  (1º alvo)
│ ── ou crie sua conta com ──  │
│ ── e-mail e senha ─────────  │
│ Seu nome                     │
│ [                          ] │ 44
│ E-mail                       │
│ [                          ] │ 44
│ Senha                        │
│ [                       ] [Mostrar] 44 · 44
│ Pelo menos 10 caracteres.    │
│ Pode ser uma frase.          │
│ [  Aceitar convite e entrar ]│ 48
│ Já tem conta? Entrar         │ 44 → /entrar?voltar=
│ Voltar à prévia do convite   │ 44
└──────────────────────────────┘
```

### 2.6 IV-05 · com sessão (as 3 variantes) e IV-06

```
IV-05(a) mesmo e-mail                 IV-05(b) outro e-mail logado
┌──────────────────────────────┐      ┌──────────────────────────────┐
│ …cabeçalho + h1 + cartão …   │      │ …cabeçalho + h1 + cartão …   │
│ ┌ Você está conectado como   ┐│      │ ┌ Este convite foi enviado   ┐│
│ │ Léo (leo@exemplo.com).     ││      │ │ para a•••@exemplo.com.     ││
│ │ «Entrar nesta mesa» usa a  ││      │ │ Você está conectado como   ││
│ │ sua conta atual — sem      ││      │ │ b•••@outro.com.            ││
│ │ criar conta nova.          ││      │ └────────────────────────────┘│
│ └────────────────────────────┘│      │ [ Entrar nesta mesa     ] 48 │
│ [ Entrar nesta mesa      ] 48 │      │ [ Sair e usar outra conta ] 48│
│ [ Ir para Minhas campanhas ] 48│      │ Ao sair, você volta para esta│
│ Prefere usar outra conta?     │      │ mesma página.                │
│ Saia em Minhas campanhas e    │      └──────────────────────────────┘
│ abra o link de novo.          │
└──────────────────────────────┘

IV-05(c) já membro                    IV-06 não vale mais
┌──────────────────────────────┐      ┌──────────────────────────────┐
│ Convite                      │      │ Convite                      │
│ Você já está nesta mesa      │      │ Este convite não vale mais   │
│ Sua conta já participa de    │      │ ┌ Convite inválido         ┐ │
│ «Crônicas do Vale» como      │      │ │ Ele pode ter expirado,    │ │
│ Jogador.                     │      │ │ sido revogado pelo mestre │ │
│ [ Ir para a mesa         ] 48│      │ │ ou já ter sido usado.     │ │
│ Se você abriu o convite por  │      │ └───────────────────────────┘ │
│ engano, pode fechar esta     │      │ Peça a quem te convidou um   │
│ página.                      │      │ novo convite pelo e-mail.    │
└──────────────────────────────┘      │ [ Já tenho conta — entrar ] 48│
                                       │ [ Ir para o início ]        44│
                                       └──────────────────────────────┘
```

### 2.7 IV-E1 · e-mail — estrutura (não é tela do app; G2 desenha sobre «Vela e tinta»)

```
┌────────────────────────────────────────────┐
│  Mestral                                   │  marca no topo (texto; sem imagem remota)
│                                            │
│  Léo convidou você para a mesa             │  h1 do e-mail
│  «Crônicas do Vale»                        │
│  Você entra como Jogador.                  │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │          Aceitar convite             │  │  botão (CTA único) → /convite/<token>
│  └──────────────────────────────────────┘  │
│  Se o botão não abrir, copie e cole este   │
│  endereço no navegador:                    │  link em texto puro
│  https://mestral-rpg.com.br/convite/<tok>  │
│                                            │
│  Se você já tem conta no Mestral, entre    │
│  com ela e toque em «Entrar nesta mesa».   │
│  Se ainda não tem, o link cria a sua conta.│
│                                            │
│  O convite vale até 06/01/2027, 20:00      │
│  (horário de Brasília).                    │
│                                            │
│  Não esperava este e-mail? Ignore — o      │
│  convite expira sozinho.                   │
│  ───────────────────────────────────────── │
│  Mestral · você recebeu este e-mail porque │
│  Léo convidou este endereço.               │
│  Privacidade · Termos                      │
└────────────────────────────────────────────┘
```

## 3 · Ordem de foco e teclado (DOM = visual)

**IV-01 (abertura):** `h1` (`tabindex=-1`, foco) → skip/marca (padrão do shell) → sub-abas (Membros · Convites · Ajustes) → **E-mail do jogador** → **Nome ou apelido** → ▸ Mais opções (validade) → **[Enviar convite]** → **[Atualizar]** → por linha, na ordem: **[Reenviar]** → **[Revogar]** → (**[Revogar convite]** → **[Cancelar]** só na confirmação) → **[Convidar de novo]**.
- No **estado enviado**: `h1` → … → campo e-mail (limpo) → … → **[Enviar outro convite]** → **[Atualizar]** → linhas. O bloco `role=status` **não** recebe foco (é anunciado); o foco vai para **[Enviar outro convite]**.
- **Enter** no formulário envia; **Enter** com campo inválido não sai (validação local) e leva o foco ao campo.
- Na **confirmação de revogar**: foco em **[Cancelar]**; **Esc** cancela e devolve o foco ao **[Revogar]** da linha; **Enter** em [Revogar convite] confirma.
- **▸ Mais opções** abre com Enter/Espaço (`details/summary` nativo); o `<select>` de validade é operável por setas/Home/End.

**IV-03/IV-05:** `h1` → (aviso, sem foco) → **[Aceitar convite]** → **[Já tenho conta — entrar]** (ou **[Entrar nesta mesa]** → **[Ir para Minhas campanhas]** / **[Sair e usar outra conta]**; em (c) só **[Ir para a mesa]**) → rodapé (Licença etc.).
**IV-04:** `h1` → **[Continuar com o Google]** → Seu nome → E-mail → Senha → **[Mostrar]** → **[Aceitar convite e entrar]** → `Já tem conta? Entrar` → `Voltar à prévia do convite` (ordem = `13\02\04:136-142`).
**IV-06:** `h1` → saída principal → saída secundária → rodapé.

## 4 · Atributos e semântica

| Elemento | Atributos |
|---|---|
| Form «Convidar por e-mail» | `<form novalidate>` · `aria-busy` enquanto envia · erros inline + `role="alert"` no bloco de erro do envio |
| Campo E-mail (GM) | `<label for>` visível · `type="email"` · `name="email"` · `autocomplete="off"` · `inputmode="email"` · `autocapitalize="none"` · `spellcheck="false"` · `maxlength="254"` · `required` · `aria-invalid` + `aria-describedby` (ajuda + erro) |
| Campo Apelido (GM) | `type="text"` · `maxlength="40"` · `autocomplete="off"` · `aria-describedby` (ajuda) |
| Validade | `<select>` dentro de `details > summary` com rótulo `Validade do convite`; padrão `7` |
| Botão Enviar | `type="submit"` · `min-height:48px` · `disabled` durante envio; texto muda para `Enviando…` (não só spinner) |
| Bloco «Convite enviado» | `role="status"` (`aria-live="polite"` implícito) · contém o e-mail e a data em texto |
| Bloco de erro de envio | `role="alert"` · foco programático no alerta (ou no campo, se inline) |
| Lista de convites | `<ul>` com `<li>` por convite; **não** é `role=table` · cada linha tem `h3` (ou `strong`) com o e-mail |
| Selo de status | texto (`Pendente`, `Aceito`, `Revogado`, `Expirado`) + ícone decorativo `aria-hidden`; **nunca só cor** |
| Botões da linha | `aria-label` completo: `Reenviar convite para {email}`, `Revogar convite para {email}`, `Convidar de novo {email}` (o texto visível continua curto) |
| Reenviar em cooldown | `disabled` + `aria-describedby` apontando a linha meta «pode reenviar a partir de {hora}»; **sem** `aria-live` por segundo |
| Confirmação inline | contêiner `role="group"` com `aria-label="Confirmar revogação"`; texto + botões; foco em [Cancelar] |
| Linha após revogar | título da linha recebe foco (`tabindex="-1"`) e o status é anunciado em `role="status"` |
| Esqueleto | `aria-busy="true"` + `aria-label`/texto `Carregando os convites` (não só blocos cinza) |
| Aviso de offline | faixa `role="status"` com o texto de `03` §3 (não `alert`: não é erro novo) |
| IV-03/04/05/06 | `h1` `tabindex="-1"` focado na abertura; `PublicShell` sem barra de abas (`03:83`) |
| E-mail mascarado | texto simples em `<span>`; `title` opcional ausente (não expor o completo) |
| Botão Google | componente C24–C32 do U1; sem logo/imagem externa (`13\02\02:22`) |

## 5 · Alvos (≥ 44×44; ações ≥ 48 de altura) e espaçamento

| Controle | Mínimo | Observação |
|---|---|---|
| `[Enviar convite]` / `[Enviar outro convite]` | 48 de altura, bloco | formulário |
| Campos (e-mail, apelido, select de validade) | 44 | `select` também ≥ 44 |
| `▸ Mais opções` (summary) | 44 | |
| `[Reenviar]`, `[Revogar]`, `[Convidar de novo]`, `[Atualizar]` | 44 × 44 | no 360 empilham com folga ≥ 8 px se necessário |
| `[Revogar convite]` (confirmação) | 48 | destrutivo |
| `[Cancelar]` | 44 | foco inicial da confirmação |
| `[Aceitar convite]`, `[Já tenho conta — entrar]`, `[Entrar nesta mesa]`, `[Ir para a mesa]`, `[Ir para Minhas campanhas]`, `[Sair e usar outra conta]` | 48 | bloco |
| `[Ir para o início]`, link `Já tem conta? Entrar`, `Voltar à prévia` | 44 | |
| `[Mostrar]/[Ocultar]` senha | 44 | |
| Botão do e-mail `[Aceitar convite]` | ≥ 44 de altura no cliente (botão de largura confortável, 100% em 320–600 px) | e-mail |
| Links de rodapé no e-mail (Privacidade · Termos) | toque ≥ 44 com espaçamento | e-mail |

## 6 · Texto longo, sem quebra e zoom

- **E-mail do convite** até 254 chars: título da linha com `overflow-wrap:anywhere`; botões da linha descem para a própria linha (não espremem o e-mail).
- **Nome da mesa** 120 chars em IV-03/04/05/06: `overflow-wrap:anywhere` no `h1` e no cartão; `h1` não empurra o botão para fora da dobra.
- **Assunto do e-mail**: o nome da mesa entra truncado no preheader (≤ ~90 chars antes do corte do cliente) — G2 define.
- **Nota** 40 chars: não estoura; `text-overflow` proibido em texto que a pessoa precisa ler (quebra em 2 linhas).
- **Zoom 200%** em 1280: sem rolagem horizontal (checklist padrão do `ux\08`).

## 7 · Anúncios (`aria-live`) — o que fala e quando

| Evento | Papel | Texto anunciado |
|---|---|---|
| Envio concluído (uniforme) | `role=status` | `Convite enviado para …` |
| Duplicado | `role=status` | `Este e-mail já tem um convite pendente…` |
| Erro de envio / 429 / offline | `role=alert` | texto de `03` §2 |
| Reenvio concluído | `role=status` | `Convite reenviado para …` |
| Reenvio em cooldown | **nenhum** (só o botão `disabled`/texto; anúncio **uma vez** no início, não a cada segundo) | — |
| Cooldown acabou | `role=status` | `Pode reenviar para … de novo.` |
| Revogar concluído | `role=status` | `Convite revogado.` |
| Confirmando revogação | foco + `role=group` (sem live) | leitor lê o grupo pelo label |
| Carregando lista | `aria-busy` + texto do esqueleto | — |
| IV-03/05/06 carregando | `aria-busy` + `Conferindo o convite…` | — |

## 8 · Dois temas

- Os 6 estados + linha + depoimentos do e-mail precisam existir nos temas **escuro** e **claro** (padrão do app: Ajuda → Aparência; ADR-0009) e o tema precisa ser aplicado **antes do paint** nas rotas públicas (mesmo `PublicShell`; `ux\12`/E1 ED-10).
- **Sem paleta aqui:** o G2 escolhe tokens de «Vela e tinta» (`ux\05`/`ux\14`/`ux\16`) e **mede**: texto ≥ 4,5:1; elementos de UI/estado (borda de campo inválido, anel de foco, selo) ≥ 3:1; nos dois temas. O selo de status é **palavra + cor** (o texto basta sozinho); o erro inline traz ícone + texto; a confirmação destrutiva é identificada por **texto** («Revogar…?»), não por cor.
- O e-mail **não** segue o tema do app: tem o próprio desenho claro/escuro do cliente de e-mail (G2 descreve; `prefers-color-scheme` no HTML do e-mail é opcional e não medido aqui).
- Tema do aparelho persiste ao ir de IV-01 para IV-03/04/05/06 (rota pública lê o mesmo armazenamento local — padrão do U1/`PublicShell`).

## 9 · Rastreio (requisito → como se mede)

| Requisito | Medição |
|---|---|
| `h1`/estado/ação na dobra | MED-DOM (`getBoundingClientRect().top`) em 360×800 e 1280×720 |
| Zero rolagem horizontal | `scrollWidth <= innerWidth` nos 2 viewports e 2 temas, com e-mail/mesa de 254/120 chars |
| Alvos | MED-ALVO em todos os botões/links/campos (ação ≥ 48) |
| Foco | MED-FOCO do início ao fim + `activeElement` ao abrir cada rota/estado |
| Teclado | MED-FOCO sem mouse repetindo F-01…F-03 e F-07 |
| Anúncios | inspeção DOM/CDP de `role=alert`, `role=status`, `aria-busy`, `aria-live` |
| Contraste | MED-CONTRASTE nos 2 temas (texto e UI) |
| Tema | MED-TEMA (Ajuda → Claro, abrir 01→03→04→05→06; F5; sem flash) |
| Toque | MED-TOQUE (sem hover) repetindo 1 ação por tela |

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> Textos literais desenhados aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md
 -> Critérios IV-02, IV-09, IV-17, IV-32, IV-33 cobram estas medidas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md
 -> Formato e métodos seguidos (E1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Contrato de AV-09 (ordem de foco, atributos, alvos) referenciado
