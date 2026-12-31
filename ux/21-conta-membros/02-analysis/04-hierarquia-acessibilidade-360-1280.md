# 04 · Hierarquia, 360→1280 e acessibilidade — Sua conta · Membros · sessão expirada · OG

- **Card:** M1 · **Data:** 2026-12-30 · **Telas:** CM-01…CM-05, CM-OG.
- **Lê antes:** `03-copy-pt-br.md` (literais) e `02-fluxos-e-estados.md` (estados).
- **Escopo:** estrutura, ordem de leitura, foco, atributos, alvos, teclado, `aria` e 2 temas. **Sem** escolher paleta/tipografia/sombra: reusa os tokens e componentes «Vela e tinta» do DS (`ux\05-design-system`); onde faltar um tamanho/medida, o UI Designer cria o token nomeado.
- **Evidência:** `[D]` decisão M1; medidas `[NV]` até validação em navegador (Chromium 360×800 e 1280×720, 2 temas).

## 1 · O que se vê em ~5 s (por tela)

| Tela | 1ª coisa lida | Em ~5 s o usuário responde | Ação principal visível | `h1` único | Foco inicial |
|---|---|---|---|---|---|
| **CM-01** `/conta` | `h1` «Sua conta» + nome/e-mail | «é aqui que vejo meu e-mail, como entro, trocar senha e — no fim — apagar a conta» | [Trocar senha] / [Definir senha] (secundário; **não há** primário) | sim | `h1` (`tabindex=-1`) |
| **CM-02** `/conta/definir-senha` | `h1` «Definir senha» | «é para criar uma senha e continuar entrando pelo Google» | [Salvar senha] (primário 48) | sim | `h1` |
| **CM-03** Membros (mestre) | `h1` «Membros» + linhas + [Transferir mestre]/[Remover] | «quem está na mesa; eu tiro alguém; eu passo o papel de mestre; e eu não saio sozinho» | §1º: nenhuma (é uma lista); [Transferir mestre]/[Remover] nas linhas; [Ir para Convites] no topo | sim | `h1` |
| **CM-04** Membros (jogador) | `h1` «Membros» + lista somente leitura | «quem está na mesa; e eu saio no bloco de baixo» | [Sair da campanha] (destrutivo contorno, último bloco) | sim | `h1` |
| **CM-05** `/entrar?motivo=sessao` | `h1` «Entrar na mesa» + aviso «Sua sessão expirou.» | «minha sessão acabou; entro de novo e volto para onde estava» | [Continuar com o Google] / [Entrar] (AV-01) | sim | `h1` |
| **CM-OG** cartão | símbolo + «Mestral RPG» | «é o Mestral» (em 300×157 e em 1:1) | — (não é tela) | — | — |

**Regra de dobra 360×800:** em CM-01, `h1` + bloco «Seu e-mail» + «Como você entra» acima do primeiro scroll; [Sair] e «Excluir minha conta» **abaixo** (o perigo nunca aparece na dobra como 1ª ação). Em CM-03/CM-04, `h1` + primeiras 3 linhas da lista na dobra; o bloco «Sair da mesa/campanha» é **depois** da lista. Em CM-02, `h1` + campo + botão na dobra (teclado aberto: campo e botão alcançáveis por rolagem — MED-TECLADO).

## 2 · Estruturas ASCII

### CM-01 `/conta` — 360×800 (primeiro)

```
┌──────────────────────────────────────────────┐  pub-cab (56)
│ 🎲 Mestral                              ◐   │  marca → /campanhas · tema
├──────────────────────────────────────────────┤
│ ← Minhas campanhas                           │  44
│                                              │
│ Sua conta                          kicker    │
│ Sua conta                          h1 (foco) │
│ ┌──────────────────────────────────────────┐ │
│ │ (L)  Léo Andrade                         │ │  avatar iniciais + nome
│ └──────────────────────────────────────────┘ │
│ Seu e-mail                         h2        │
│ leo.andrade@exemplo.com.br        (quebra)  │  somente leitura
│ Ainda não dá para trocar o e-mail aqui.      │
│ Como você entra                    h2        │
│ Você entra com e-mail e senha e com o        │
│ Google.                                      │
│ Senha                              h2        │
│ Para trocar a sua senha, confirme a atual    │
│ e escolha a nova.                            │
│ [ Trocar senha ]                  (48 sec)   │
│ ──────────────────────────────────────────── │
│ Sair                               h2        │
│ Você sai neste aparelho. O que estava        │
│ guardado para ler offline é apagado.         │
│ [ Sair ]                          (48 sec)   │
│ ════════════════════════════════════════════ │  bloco de perigo (fim)
│ Excluir minha conta                h2        │
│ Apaga sua conta, seus personagens e o que    │
│ você escreveu nas mesas. Não tem volta.      │
│ [ Excluir minha conta ]      (48 destrutivo) │  último, nunca foco inicial
│ Antes de confirmar, mostramos exatamente o   │
│ que é apagado e o que fica.                  │
│                                              │
│ Privacidade: Política de Privacidade ·      │
│ Termos de Serviço                            │
└──────────────────────────────────────────────┘
```

### CM-01 `/conta` — 1280×720

```
┌────────────────────────────────────────────────────────────────────┐ pub-cab
│ 🎲 Mestral                                                   ◐    │
├────────────────────────────────────────────────────────────────────┤
│ ← Minhas campanhas                                                 │
│                                                                    │
│ ┌──────────────────────────┐   ┌────────────────────────────────┐  │
│ │ Sua conta          kicker│   │ Seu e-mail                   h2│  │
│ │ Sua conta          h1    │   │ leo.andrade@exemplo.com.br     │  │  coluna 1: identidade
│ │ (L) Léo Andrade          │   │ Ainda não dá para trocar…      │  │  (h1 + nome + e-mail)
│ │                          │   │ Como você entra             h2│  │
│ │                          │   │ Você entra com e-mail e senha  │  │  coluna 2: os blocos
│ │                          │   │ e com o Google.                │  │
│ │                          │   │ Senha                       h2│  │
│ │                          │   │ … [Trocar senha]               │  │
│ └──────────────────────────┘   │ Sair                        h2│  │
│                                │ … [Sair]                       │  │
│                                └────────────────────────────────┘  │
│ ┌───────────────────────────────────────────┐ ── perigo, coluna      │
│ │ Excluir minha conta            h2         │    largura do cartão   │
│ │ … [Excluir minha conta]                   │                        │
│ └───────────────────────────────────────────┘                       │
│ Privacidade: Política de Privacidade · Termos de Serviço          │
└────────────────────────────────────────────────────────────────────┘
```

> No 1280 o `h1` e os blocos só trocam para 2 colunas a partir de ~ 900 px (CSS `@media`); o **perigo continua por último em ordem de leitura e de DOM** (coluna 2 / bloco final), nunca na coluna 1.

### CM-02 `/conta/definir-senha` — 360×800 (e 1280 = mesmo cartão central)

```
┌──────────────────────────────────────────────┐
│ 🎲 Mestral                              ◐   │
├──────────────────────────────────────────────┤
│ ← Sua conta                                  │ 44
│ Sua conta · Léo Andrade            kicker    │
│ Definir senha                      h1 (foco) │
│ Sua conta entra pelo Google. Crie uma senha  │
│ para entrar também com e-mail e senha. O      │
│ Google continua funcionando.                  │
│ Nova senha                                    │
│ ┌──────────────────────────────────────┬───┐ │
│ │ ••••••••••••                         │👁 │ │  type=password + [Mostrar]
│ └──────────────────────────────────────┴───┘ │
│ Pelo menos 10 caracteres. Pode ser uma frase.│
│ [ Salvar senha ]         (primário 48, bloco)│
└──────────────────────────────────────────────┘
(estado «já tem senha»)
│ Definir senha                      h1        │
│ Esta conta já tem senha. Para trocar, use    │
│ «Trocar senha».                               │
│ [ Ir para Trocar senha ]                (48) │
```

### CM-03 `/c/:id/campanha` — Membros (mestre) — 360×800

```
┌──────────────────────────────────────────────┐  CampaignShell
│ ← Crônicas do Vale · Mestre  ● 3  [?] [⚙]   │  ⚙ = ativo
├──────────────────────────────────────────────┤
│ [ Membros | Convites | Ajustes ]  (sub-abas) │  só mestre
│ Campanha · Membros                 kicker    │
│ Membros                            h1 (foco) │
│ 4 membros · 1 mestre · 3 jogadores           │
│ [ Ir para Convites ]             (48 sec)   │
│ ┌──────────────────────────────────────────┐ │
│ │ (L) Léo Andrade (você)            Mestre │ │  selo em palavra
│ │ Mestre · desde 12/12/2026                │ │
│ ├──────────────────────────────────────────┤ │
│ │ (M) Marina Costa                         │ │
│ │ Jogador · desde 14/12/2026               │ │
│ │ Personagem: Lira                         │ │
│ │ [ Transferir mestre ]  [ Remover ]       │ │  48 sec · 48 destrutivo
│ ├──────────────────────────────────────────┤ │
│ │ (R) Rui Alves                            │ │
│ │ Jogador · desde 15/12/2026               │ │
│ │ [ Transferir mestre ]  [ Remover ]       │ │
│ └──────────────────────────────────────────┘ │
│ Sair da mesa                       h2        │
│ Você é o mestre desta mesa. Para sair,       │
│ primeiro transfira o papel de mestre — toque │
│ em «Transferir mestre» ao lado do nome de    │
│ quem fica no seu lugar.                      │
└──────────────────────────────────────────────┘
```

**Confirmação inline de remover (substitui os botões da linha):**

```
│ (M) Marina Costa                         │
│ Jogador · desde 14/12/2026              │
│ Personagem: Lira                          │
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐ │  role=group, aria-labelledby
│ │ Remover Marina Costa da mesa?         │ │  h3 (id)
│ │ Marina Costa perde o acesso a esta    │ │
│ │ mesa agora. O personagem Lira fica na │ │
│ │ mesa: você continua vendo a ficha e   │ │
│ │ pode apagá-la em Ficha. As mensagens  │ │
│ │ e rolagens que ela já mandou ficam no │ │
│ │ feed. Para voltar, só com um convite  │ │
│ │ novo.                                 │ │
│ │ [ Cancelar ]            (44, foco)    │ │  vem ANTES no DOM
│ │ [ Remover da mesa ]     (48 destr.)   │ │
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘ │
```

**Painel inline de transferir:**

```
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐ │  role=group
│ │ Transferir mestre para Marina Costa?  │ │  h3 (id)
│ │ Marina Costa passa a ser o mestre     │ │
│ │ desta mesa e ganha as ações de mestre:│ │
│ │ convidar, remover e ajustes.          │ │
│ │ Você passa a ser jogador e continua   │ │
│ │ na mesa. Seus personagens continuam   │ │
│ │ seus.                                 │ │
│ │ [ ] Sair da mesa depois de transferir │ │  checkbox ≥ 44
│ │     Seus personagens e as suas        │ │
│ │     mensagens ficam na mesa.          │ │
│ │ [ Cancelar ]   (44, foco inicial)     │ │
│ │ [ Transferir mestre ]  (48 primário)  │ │
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘ │
```

**Vazio (0 jogadores) e mestre único:**

```
│ ┌──────────────────────────────────────────┐ │
│ │ 🎲  Convide seus jogadores para a mesa   │ │
│ │ O convite chega por e-mail e vale 7 dias.│ │
│ │ Quem aceita entra como Jogador.          │ │
│ │ [ Ir para Convites ]       (48 primário) │ │
│ └──────────────────────────────────────────┘ │
│ Sair da mesa                       h2        │
│ Você é o único membro desta mesa. Enquanto   │
│ for assim, não dá para sair: transfira o     │
│ papel de mestre — precisa de outra pessoa na │
│ mesa — ou exclua a campanha.                 │
│ [ Abrir Ajustes ]               (48 sec)     │
```

### CM-04 `/c/:id/campanha` — Membros (jogador) — 360×800

```
┌──────────────────────────────────────────────┐
│ ← Crônicas do Vale · Jogador ● 3  [?] [⚙]   │  ⚙ abre Membros (sem sub-abas)
├──────────────────────────────────────────────┤
│ Campanha · Membros                 kicker    │
│ Membros                            h1 (foco) │
│ 4 membros · 1 mestre · 3 jogadores           │
│ ┌──────────────────────────────────────────┐ │
│ │ (L) Léo Andrade                   Mestre │ │
│ │ Mestre · desde 12/12/2026                │ │
│ ├──────────────────────────────────────────┤ │
│ │ (M) Marina Costa (você)                  │ │
│ │ Jogador · desde 14/12/2026               │ │
│ │ Personagem: Lira                         │ │
│ ├──────────────────────────────────────────┤ │
│ │ (R) Rui Alves                            │ │
│ │ Jogador · desde 15/12/2026               │ │
│ └──────────────────────────────────────────┘ │  nenhum botão nas linhas
│ Sair da campanha                   h2        │  bloco final
│ Você deixa de ver esta mesa e de receber as  │
│ mensagens dela. Seu personagem Lira fica na  │
│ mesa — você não vai poder editá-lo; o mestre │
│ continua vendo a ficha e pode apagá-la. As   │
│ mensagens e rolagens que você já mandou ficam│
│ no feed. Se voltar com um convite novo,      │
│ usando a mesma conta, seus personagens       │
│ voltam a ser seus.                            │
│ Você continua com a sua conta — isto só sai  │
│ desta mesa.                                   │
│ [ Sair da campanha ]   (48 destrutivo contorno)
└──────────────────────────────────────────────┘
```

**Confirmação inline de sair:**

```
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┐ │  role=group
│ │ Sair de «Crônicas do Vale»?           │ │  h3
│ │ Você perde o acesso agora. Seu        │ │
│ │ personagem Lira fica na mesa — você    │ │
│ │ não vai poder editá-lo; o mestre       │ │
│ │ continua vendo a ficha e pode apagá-la.│ │
│ │ As mensagens e rolagens que você já    │ │
│ │ mandou ficam no feed. Para voltar,     │ │
│ │ precisa de um convite novo — se voltar │ │
│ │ com a mesma conta, seus personagens    │ │
│ │ voltam a ser seus.                     │ │
│ │ [ Cancelar ]            (44, foco)     │ │
│ │ [ Sair da campanha ]    (48 destr.)    │ │
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘ │
```

> Em 1280, CM-03/CM-04 mantêm a **mesma estrutura em coluna única** (lista de até ~ 680 px, bloco «Sair» abaixo); as ações da linha ficam à direita do nome (a largura sobra), sem mudar a ordem de leitura (nome → papel/meta → personagens → ações).

### CM-05 `/entrar?motivo=sessao` — 360×800

```
┌──────────────────────────────────────────────┐
│ 🎲 Mestral                              ◐   │  PublicShell
├──────────────────────────────────────────────┤
│ Entrar na mesa                     h1 (foco) │
│ ┌──────────────────────────────────────────┐ │  role="status" (Aviso info)
│ │ ⓘ  Sua sessão expirou.                   │ │
│ │    Entre de novo para continuar.         │ │
│ │    Depois de entrar, você volta para     │ │  só se houver `voltar`
│ │    onde estava.                          │ │
│ │    Você tinha 2 itens ainda não enviados │ │  só se `perdidos=N`
│ │    — eles não foram entregues.           │ │
│ └──────────────────────────────────────────┘ │
│ [ Continuar com o Google ]    (48 primário)  │  AV-01
│ ── ou entre com e-mail e senha ──            │
│ E-mail      [__________________________]     │
│ Senha       [___________________] [Mostrar]  │
│ [ Entrar ]                     (48 primário) │
│ Esqueci minha senha · Criar conta            │
│ (Voltar ao convite — se `voltar` de convite) │
└──────────────────────────────────────────────┘
```

No 1280 o cartão do AV-01 fica centralizado (como U1); o aviso é o mesmo bloco acima do formulário.

### CM-OG — cartão 1200×630 (proporção; execução visual = UI Designer)

```
┌──────────────────────────────────────────────────────────────────┐  1200 × 630
│ ··························· margem ≥ 64 px ···················· │
│                                                                │
│                                                                │
│                    ┌───────┐   Mestral RPG                     │
│                    │  🎲   │   (wordmark, caixa ≥ 60 px)       │
│                    └───────┘                                    │
│                    └──── tudo dentro dos 90% centrais ────┘    │
│                                                                │
│ ······························································· │
└──────────────────────────────────────────────────────────────────┘
       ↑ recorte 1:1 central (630×630) contém símbolo + wordmark inteiros
       ↑ prévia 300×157: wordmark ≥ 15 px de caixa, ainda legível
```

Fundo escuro «Vela e tinta»; **só** símbolo `#i-dado` + «Mestral RPG»; sem mais nada (ver `03 §8`).

## 3 · Foco, ordem de Tab, atributos e `aria`

### 3.1 Regras transversais

- **Foco inicial** ao abrir cada tela: o `h1` (`tabindex="-1"`). **Nunca** um campo (AX-04); **nunca** o bloco de perigo.
- **Anel de foco** 2 px visível nos 2 temas em todos os controles (botões, links, checkbox, [Mostrar], abas da sub-navegação).
- **Ordem de Tab = ordem visual** declarada nos ASCII. Nas confirmações inline, a ordem no DOM é: texto (não foca) → **checkbox** (só no painel de transferir) → **[Cancelar]** → **[ação]**; o **foco inicial é [Cancelar]**. Consequência testável no painel de transferir (`MC-24`): com foco em [Cancelar], **`Tab` → [Transferir mestre]** e **`Shift+Tab` → checkbox «Sair da mesa depois de transferir»** (do checkbox, `Tab` → [Cancelar] → [Transferir mestre]) — o checkbox nunca é pulado em silêncio; `Esc` fecha e devolve o foco ao gatilho (`[Remover]`/`[Transferir mestre]`/`[Sair da campanha]`/`[Sair]`).
- **Após sucesso:** remover/transferir → foco no `h1` «Membros» + `role="status"`; transferir+sair / sair → foco no `h1` da tela de destino (`/campanhas`) + status; definir senha → `/conta` com aviso `role="status"` e foco no `h1`.
- **`aria-live`:** mensagens de sucesso em `role="status"` (polite — um nó só por mensagem); erros de ação em `role="alert"` (assertive) **dentro** da confirmação/painel; contagem de `429` **não** usa `aria-live` por segundo — só o texto final no alerta (AX-25).
- **Busy:** `aria-busy="true"` no botão + `disabled` + texto «Removendo…» / «Transferindo…» / «Saindo…» / «Salvando…»; a lista/painel fica visível (sem piscar).
- **Checkbox** «Sair da mesa depois de transferir»: `<input type="checkbox">` + `<label>` clicável com o texto; a ajuda vem em `aria-describedby`; alvo (registro + rótulo) ≥ 44 px de altura.
- **Lista de membros:** `ul` com `aria-label="Membros da mesa"`; cada `li` é um cartão-linha; o papel é dito **em palavra** (`Mestre`/`Jogador`) e ainda pelo selo `Mestre` — nunca só cor. «(você)» no nome faz parte do texto visível.
- **Nomes acessíveis dos botões da linha:** «Remover {nome} da mesa» e «Transferir mestre para {nome}» — começam com o texto visível (label-in-name, WCAG 2.5.3), e não repetem o nome duas vezes para o leitor de tela (o botão já está dentro do `li` com o nome — se o leitor anunciar «Remover Marina Costa da mesa, botão», ok; evitar `aria-describedby` redundante).
- **Grupos inline:** `role="group"` + `aria-labelledby` → título (`<h3>`/`<p>` com `id`); o texto de consequência é lido em ordem natural antes dos botões; não usar `aria-modal`/`dialog` (nada de modal; nada de prender foco).
- **`aria-label` das abas/ícones:** sub-abas com `role="tablist"` como hoje; `⚙` com `aria-label="Campanha"` (como hoje), agora também para o jogador; o `←` volta para `/campanhas` (fora do shell) ou para a aba anterior (shell).
- **Idioma:** `lang="pt-BR"` (raiz); nenhum texto só em ícone (o 👁 [Mostrar]/[Ocultar] tem texto visível e `aria-pressed`).
- **Zoom 200% / texto grande:** sem perda de função; as colunas do 1280 colapsam para 1 (a 200% o layout vira empilhado).

### 3.2 Campos (atributos exatos — MED-DOM)

| Campo | Onde | `type` | `autocomplete` | `enterkeyhint` | Outros | Sem `autofocus` |
|---|---|---|---|---|---|---|
| Nova senha | CM-02 | `password` | `new-password` | `send` | `minlength="10"`, `maxlength="200"`, `name="novaSenha"`, [Mostrar] `aria-pressed` | sim |
| (AV-10 — Senha atual / Nova senha) | fora de M1 | como U1 | `current-password` / `new-password` | — | — | sim |

Não há campos em CM-01, CM-03, CM-04, CM-05 (além dos campos de AV-01, que U1 define) — em CM-01 o e-mail **não** é `<input>`. **Nenhum** `autofocus` nas telas de M1 (o foco inicial é o `h1`).

### 3.3 Alvos (MED-ALVO)

| Controle | Altura mínima | Observação |
|---|---|---|
| Botão primário/secundário (padrão) | 44 px (recomendado 48) | `.ms-btn--48` onde já há padrão |
| **Ação destrutiva** ([Remover da mesa], [Excluir minha conta], [Sair da campanha], [Sair mesmo assim]) | **48 px** | `.ms-btn--destrutivo--48` (E1/G1) |
| **[Cancelar]** | 44 px | foco inicial nas confirmações |
| Checkbox + rótulo | 44 px de altura de linha tocável | alvo é o `<label>` inteiro |
| Link de rodapé / [← Minhas campanhas] | 44 px de área tocável | espaçamento ≥ 8 px entre alvos |
| ⚙ / ? do cabeçalho | 44 × 44 (já) | inalterado |
| Alvos vizinhos | ≥ 8 px de distância | inclusive [Cancelar] × [ação] em 360 |

### 3.4 Teclado (MED-FOCO)

- CM-01: Tab → marca → tema → [← Minhas campanhas] → [Trocar senha]/[Definir senha] → [Sair] → [Excluir minha conta] → [Política de Privacidade] → [Termos de Serviço]. **Ordem do DOM = ordem visual**; o bloco de perigo é o último.
- CM-02: Tab → [← Sua conta] → Nova senha → [Mostrar] (Espaço/Enter alterna `type` e `aria-pressed`) → [Salvar senha]; Enter no campo envia.
- CM-03: Tab → sub-abas (`Membros`→`Convites`→`Ajustes`) → [Ir para Convites] → linha 1 (sem botões) → linha 2 ([Transferir mestre] → [Remover]) → linha 3 … → [Abrir Ajustes] (se único). Com a confirmação aberta: foco em [Cancelar]; Tab → ação; `Esc` fecha e devolve o foco ao gatilho. Com o **painel de transferir** aberto: foco em [Cancelar]; `Tab` → [Transferir mestre]; `Shift+Tab` → checkbox «Sair da mesa depois de transferir»; do checkbox, `Tab` → [Cancelar].
- CM-04: Tab → [? ] (cabeçalho) → [⚙] → [Sair da campanha] (primeiro controle do conteúdo; **não é** foco inicial); confirmação: [Cancelar] → [Sair da campanha]; `Esc`.
- CM-05: igual a AV-01 (U1); o aviso não é foco, é `role="status"`; o `h1` é o foco inicial.

## 4 · Dois temas e contraste

- **Só tokens semânticos** do DS («Vela e tinta»), escuro (padrão) e claro (opção do dispositivo, `ADR-0009`); **nenhum valor de cor solto** (`var(--…)` obrigatório). O tema nasce antes do paint (`tema.js`), sem flash; nenhum componente duplicado.
- **Contraste (MED-CONTRASTE):** texto ≥ 4,5:1 e UI/estado (borda de campo, anel de foco, selo, checkbox) ≥ 3:1 **nos dois temas** — nos textos novos, no selo `Mestre`, no bloco de perigo, nos avisos (`role=status`/`alert`) e nos botões desabilitados (estado distinguível ≥ 3:1 contra o fundo ou sublinhado/ícone).
- O botão de tema (`BotaoTema`) está presente em CM-01…CM-05 (PublicShell) e na campanha (cabeçalho/shell); trocar o tema em `/conta` persiste e não perde estado (sem refetch).
- **Imagem OG:** única (tema escuro), não participa do tema do app; requisitos de contraste do cartão em `03 §8`/`02 §7`.

## 5 · Layout 360 sem quebra

- E-mail de até 254 caracteres e nome de até 80 quebram com `overflow-wrap:anywhere` (não há `min-width` nem `nowrap`);
- Nome de campanha de até 120 no título «Sair de «{mesa}»?» quebra em linha própria;
- Dois botões por linha (CM-03) em 360: se não couberem lado a lado, empilham em largura total, mantendo [Transferir mestre] antes de [Remover] na ordem visual e de DOM; nunca rolam horizontalmente;
- O cartão de confirmação inline substitui os botões da linha **sem** mover o resto da lista (sem salto de rolagem — o painel nasce no lugar; `scrollIntoView({block:'nearest'})` se necessário);
- Zero rolagem horizontal em 360 e 1280 em qualquer estado (medido por `scrollWidth <= clientWidth`).

## 6 · Reconferência de implementação (para o UI Designer e U5)

- **Componentes reusados:** `PublicShell` (CM-01, CM-02, CM-05), `CampaignShell` + `SubAbas` (CM-03/CM-04), `Avatar`, `Selo`, `Campo`, `Vazio`, `BlocoErro`, `EsqueletoLinhas`, `Aviso`/`.ms-alerta`, `Link`, `Icon`, `BotaoTema`, `.ms-btn--primario/--secundario/--destrutivo--48`.
- **Novos (do UI Designer):** cartão de confirmação inline (grupo com título/corpo/ações) — variantes destrutiva e de transferência; bloco de perigo reutilizado de E2 (`SC-01`/`SC-02`); checkbox com rótulo; cartão OG 1200×630.
- **Não usar:** `Dialogo`/`<dialog>`/`aria-modal` em CM-03/CM-04; toast como única confirmação de erro; `alert()`; campos para o e-mail em CM-01.
- **Medidas a conferir no navegador (U5/UI):** dobras de `01 §1`, alvos ≥ 44/48, contraste nos 2 temas, ordem de Tab, foco após sucesso, zero overflow 360/1280, `prefers-reduced-motion` (não há animação automática; o cartão aparece sem animação obrigatória).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md
 -> Literais de cada elemento desenhado aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md
 -> Critérios mensuráveis (MED-FOCO, MED-ALVO, MED-CONTRASTE, MED-TEMA, MED-DOM)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Padrão de AV-01/AV-10 que CM-02/CM-05 herdam
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md
 -> Padrão de SC-01/SC-02 que o bloco de perigo de CM-01 herda
