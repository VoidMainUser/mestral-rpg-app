# 01 · Componentes novos (C42–C50) — anatomia, tokens, estados, `aria` e teclado

- **Card:** G2 · **Data:** 2026-12-30 · **Fonte de CSS:** `css\extensoes-convite.css` (concatenado a `ux\14-auth-ui\css\auth-ui.css` → `css\invite-email-ui.css`).
- **Reuso obrigatório (não recriado):** C1 botão (primário/secundário/terciário/48/ícone), C2 campo, C3 seleção, C5 sub-abas, C7 cartão, C13 selo (5 status), C16 vazio, C17 esqueleto, C18 alerta/banner, C24 tela+cartão de auth, C25 botão Google, C26 senha com [Mostrar], C27 requisitos, C28 alerta inline, C29 banner de status, C30 botão-link, C31 «enviando», C32 divisor.
- **Novos:** C42 (moldura da aba Convites), C43 (formulário convidar), C44 (bloco «Convite enviado» uniforme), C45 (seção/lista), C46 (linha de convite), C47 (confirmação inline de revogar), C48 (cartão de dados da prévia), C49 (aviso de sessão), C50 (tela «não vale mais»). Mais uma **variante** de C1: `.ms-btn--perigo` (contorno destrutivo) e o bloco C1 destrutivo (copiado do `ux\16`).
- **Convenção:** `[V]` medido (`medicoes.json`); `[D]` decisão desta camada (`06-divergencias-e-decisoes.md`).

---

## C42 · Moldura da aba Convites (shell da campanha) — `.ms-campanha`, `.ms-cab*`, `.ms-conteudo*`, `.ms-pagina__*`

**O que é.** O shell real do app em volta da tela do GM: cabeçalho de 56 px com **← Campanhas** (link, 44 de altura, 112×44 `[V]`), nome da mesa em serifa + `Mestre` e **[Ajuda]** (ícone 44×44, `aria-label="Ajuda"`); faixa `⚙ Campanha` + sub-abas C5 (`role="tablist"`); e a coluna de leitura `--largura-coluna` (880 px) com padding 16 (360) / 24 (≥ 720).

```html
<div class="ms-campanha">
  <header class="ms-cab">
    <a class="ms-btn ms-btn--terciario ms-cab__voltar" href="/campanhas">…Campanhas</a>
    <div class="ms-cab__titulo"><b>Crônicas do Vale</b><small>Mestre</small></div>
    <button type="button" class="ms-btn ms-btn--icone ms-btn--terciario ms-cab__ajuda" aria-label="Ajuda">…</button>
  </header>
  <div class="ms-cab__faixa">
    <p class="ms-cab__secao">…Campanha</p>
    <div class="ms-subabas" role="tablist" aria-label="Seções da campanha">
      <button type="button" role="tab" class="ms-subaba" aria-selected="false" tabindex="-1">Membros</button>
      <button type="button" role="tab" class="ms-subaba" aria-selected="true">Convites</button>
      <button type="button" role="tab" class="ms-subaba" aria-selected="false" tabindex="-1">Ajustes</button>
    </div>
  </div>
  <main class="ms-conteudo"><div class="ms-conteudo__col">…</div></main>
</div>
```

**Tokens.** `--cor-superficie-1` (cabeçalho/faixa) · `--cor-linha` · `--cor-texto` / `-2` · `--cor-primaria` (ícone do ⚙) · `--altura-cabecalho` 56 · `--largura-coluna` 880 · `--esp-*` · `--fonte-titulo`.

**Container query.** `@container (min-width:720px)` sobre `.ms-campanha` — a moldura responde à **largura da tela** (quadro do catálogo 360/1280), não à janela. Em ≥ 720: `← Campanhas` + nome + Ajuda na mesma linha; `⚙ Campanha` e as sub-abas na mesma faixa; `h1` em `--t-3xl`.

**Estados.** Sub-aba ativa = `aria-selected="true"` + borda inferior `--cor-primaria` (C5). O nome da mesa trunca com `text-overflow: ellipsis` no cabeçalho; o `h1` quebra (`overflow-wrap:anywhere`).

**Teclado/foco.** O `h1` da página recebe foco na abertura (`tabindex="-1"`); sub-abas vêm depois; `[Ajuda]` é um botão comum.

---

## C43 · Formulário «Convidar por e-mail» — `.ms-conv-form*`, `.ms-conv-mais*` + C2 + C3

**O que é.** Cartão C7 com `h2` «Convidar por e-mail» e `<form novalidate>`: **E-mail do jogador** (C2) + **Nome ou apelido (opcional)** (C2) — lado a lado em ≥ 720 (`grid 1.15fr 1fr`) —, `<details class="ms-conv-mais">` com `<summary>` «Mais opções · vale por 7 dias» (44 de altura, chevron CSS que gira no `open`) contendo o `<select class="ms-selecao">` de validade (1 / 3 / 7 dias, padrão 7) e o `<button type="submit" class="ms-btn ms-btn--primario ms-btn--48 … ms-conv-form__enviar">Enviar convite</button>` (largura total no 360; `min-width:200px` ao lado da nota em ≥ 720). A nota embaixo: «O convite vai só para o e-mail acima — não aparece nenhum link aqui para copiar.»

**Atributos do campo de e-mail** (copy/estrutura do G1 `04` §4): `id="f-email" name="email" type="email" inputmode="email" autocomplete="off" autocapitalize="none" spellcheck="false" autocorrect="off" enterkeyhint="send" maxlength="254" required placeholder="ana@exemplo.com" aria-describedby="dica-email"` (+ `aria-invalid="true"` e `aria-describedby="dica-email erro-email"` em erro). Apelido: `id="f-apelido" type="text" autocomplete="off" maxlength="40" aria-describedby="dica-apelido"`. Select: `id="f-validade" aria-describedby="dica-validade"`.

**Estados** (todos no palco do C43 e em IV-01):

| Estado | Como aparece |
|---|---|
| padrão | campos vazios (placeholder), «Mais opções» fechado, botão primário |
| «Mais opções» aberto | `details[open]`; select + dica visíveis (`max-width:300px`) |
| erro inline (vazio) | `.ms-campo--erro` + `aria-invalid="true"` + `<p class="ms-campo__erro" id="erro-email">` «Digite o e-mail do jogador.» (ícone + texto) — foco no campo |
| erro inline (formato) | «Use um e-mail como nome@exemplo.com.» |
| enviando | `<form aria-busy="true">`, campos e select `disabled`, botão `.is-carregando` `disabled` com giro + «Enviando…» |
| carregando (1ª carga) | botão `disabled` (a primeira carga da lista ainda não terminou) |
| offline | botão `disabled` + o alerta de offline acima da lista |
| textos longos | e-mail de 253 e apelido de 40 — sem estourar 360 `[V]` |

**Teclado.** Enter envia; erro local não sai do formulário e foca o campo; `summary` abre com Enter/Espaço; `select` por setas/Home/End.

**Tokens.** C2/C3/C7 · `--cor-texto-3` (dica/nota) · `--cor-erro` (erro) · `--cor-linha` (divisor do «Mais opções») · `--alvo-min` 44 · `--alvo-campo` 48.

---

## C44 · Bloco «Convite enviado» uniforme — `.ms-alerta.ms-alerta--sucesso.ms-conv-enviado[role="status"]`

**O que é.** O banner de status C29 com o título grande: `[✓]` decorativo + `Convite enviado para {email}` + corpo «A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até {data absoluta}.» + `[Enviar outro convite]` (secundário 48). **Igual** para e-mail com ou sem conta (uniformidade do G1 `02` §5); variante sem ação para o `200 duplicate` («Este e-mail já tem um convite pendente — ele está na lista abaixo.»).

**Regras.** `role="status"` (anúncio educado; **não** recebe foco). O título usa `overflow-wrap:anywhere` (e-mail de 253). Depois do `201` o campo é limpo e o foco vai para **[Enviar outro convite]**; o bloco some ao começar o próximo envio. `[V]` no roteiro vivo: `status="Convite enviado para nova@exemplo.com…"`, `activeElement` = «Enviar outro convite», lista com 5 linhas, campo vazio.

**Tokens.** `--cor-sucesso-fundo` · `--cor-sucesso-borda` · `--cor-sucesso` (título/ícone) · `--cor-texto` (corpo). Contraste `[V]` 12,73:1 / 15,16:1 (corpo sobre sucesso-fundo).

---

## C45 · Seção «Convites desta mesa» — `.ms-conv-secao`, `.ms-conv-lista-cab`, `.ms-conv-lista` + C16 + C17

**O que é.** `h2` «Convites desta mesa» + `[Atualizar]` (secundário, 44) e uma `<ul class="ms-conv-lista">` de linhas-cartão (C46) com 8 px entre si. Em ≥ 720 o botão fica à direita do `h2`.

**Estados.**

| Estado | O que aparece |
|---|---|
| lista | 4 linhas de exemplo: Pendente (`ana@exemplo.com`, «Ana»), Aceito (`bia@exemplo.com`), Expirado (`caio@exemplo.com`), Revogado (`davi@exemplo.com`) |
| vazia | cartão C7 com C16 (ícone envelope, `h3` «Nenhum convite ainda», texto do G1 `03` §3) |
| carregando | `<div role="status" aria-busy="true">` + texto visível «Carregando os convites» + 4 linhas de esqueleto `aria-hidden="true"` |
| erro | cartão C7 com C16 (ícone alerta, «Não consegui carregar os convites», «Tente de novo em instantes.», `[Tentar de novo]` 48) |
| offline | banner `role="status"` `--aviso` + selo `C13 --cache` «guardado no aparelho» ao lado do `h2` + linhas com ações `disabled` |

**`aria`.** A lista é `ul/li` (não é tabela); o `h2` tem `id="h-lista"` e a `<section aria-labelledby="h-lista">`. O esqueleto tem `role="status"` + `aria-busy="true"` e texto visível (nunca só blocos cinza). O aviso de offline é `role="status"` (não é erro novo).

**Teclado.** `[Atualizar]` refaz o GET (sem toast quando nada mudou). A lista também recarrega no foco/visibilidade da janela.

---

## C46 · Linha de convite — `.ms-conv-linha*` + C13 + `.ms-btn--perigo`

**Anatomia.**

```html
<li class="ms-conv-linha" data-email="ana@exemplo.com" data-meta-id="meta-c1">
  <div class="ms-conv-linha__corpo">
    <div class="ms-conv-linha__topo">
      <h3 class="ms-conv-linha__email" tabindex="-1">ana@exemplo.com</h3>
      <span class="ms-selo ms-selo--pendente">Pendente</span>
    </div>
    <p class="ms-conv-linha__nota">«Ana»</p>
    <!-- opcional: <p class="ms-conv-linha__aviso">o e-mail não saiu — toque em Reenviar</p> -->
    <p class="ms-conv-linha__meta" id="meta-c1">enviado 30/12, 18:20 · vale até 06/01, 18:20</p>
  </div>
  <div class="ms-conv-linha__acoes">
    <button type="button" class="ms-btn ms-btn--secundario" aria-label="Reenviar convite para ana@exemplo.com">Reenviar</button>
    <button type="button" class="ms-btn ms-btn--perigo" aria-label="Revogar convite para ana@exemplo.com">Revogar</button>
  </div>
</li>
```

**Selo (C13 — sem classe nova).** Pendente = `ms-selo--pendente` (tracejado, `--cor-texto-2`) · Aceito = `--sucesso` · Revogado = `--erro` · Expirado = `--aviso` · legado = `--pendente`. `[V]` contrastes: 8,85 / 8,95 / 8,45 / 9,61 / 10,21 no escuro e 9,77 / 5,61 / 6,22 / 6,10 / 6,25 no claro. **Palavra + cor** — o texto basta sozinho.

**Estados da linha.**

| Estado | Selo | Corpo | Ações |
|---|---|---|---|
| pendente | Pendente | `«Ana»` + `enviado 30/12, 18:20 · vale até 06/01, 18:20` | `[Reenviar]` `[Revogar]` |
| pendente · e-mail não saiu | Pendente | aviso `o e-mail não saiu — toque em Reenviar` + `criado em 30/12, 18:20 · vale até 06/01, 18:20` | `[Reenviar]` `[Revogar]` |
| reenviando | Pendente | — | `[⟳ Reenviando…]` `disabled` `.is-carregando` + `[Revogar]` `disabled` |
| cooldown | Pendente | meta + `· pode reenviar a partir de 18:21` | `[Reenviar em 0:45]` `disabled` + `aria-describedby="meta-c1"` + `[Revogar]` |
| confirmando | Pendente | corpo | bloco C47 no lugar das ações |
| revogando | Pendente | corpo | `[⟳ Revogando…]` destrutivo `disabled` |
| aceito | Aceito | `aceito em 30/12, 19:02 · por Bia` | nenhuma (histórico; remover = `Membros → Remover`) |
| revogado | Revogado | `revogado em 29/12, 16:45` | `[Convidar de novo]` |
| expirado | Expirado | `expirou em 28/12, 09:10` | `[Convidar de novo]` |
| legado | Pendente | `h3` «Convite por link (anterior)» + `criado em 29/12, 10:00 · expira em 01/01, 10:00` | só `[Revogar]` |

**`aria` das ações.** `aria-label` completo (`Reenviar convite para {email}`, `Revogar convite para {email}`, `Convidar de novo {email}`) porque o texto visível é curto. No cooldown: `aria-label="Reenviar convite para {email} — em 0:45"`, `disabled`, `aria-describedby` → meta. **Nenhum `aria-live` por segundo**: o anúncio é uma vez no início e uma vez no fim («Pode reenviar para {email} de novo.» em `role=status`). Depois de revogar, o foco vai para o `h3` da linha (`tabindex="-1"`) e «Convite revogado.» é `role=status`.

**Layout.** 360: empilhado; ações com `flex:1 1 120px` (dois botões lado a lado; descem se não couber). ≥ 720: corpo à esquerda (`flex:1 1 0`) e ações à direita (`margin-left:auto`), botões `flex:none`.

**Texto longo.** E-mail de 253 e apelido de 40: `overflow-wrap:anywhere` no `h3`/nota/meta/aviso; os botões nunca são espremidos (`[V]` 0 overflow).

**Tokens.** `--cor-superficie-1` · `--cor-linha` · `--cor-texto` / `-2` / `-3` · `--cor-aviso` · `--cor-destrutivo-borda` (texto e borda do `[Revogar]`; 6,68:1 escuro / 5,45:1 claro) · `--cor-erro-fundo` (hover do `[Revogar]`; 6,50 / 4,88) · `--raio-md`.

---

## C47 · Confirmação inline de revogar — `.ms-conv-confirmar[role="group"]`

```html
<div class="ms-conv-confirmar" role="group" aria-label="Confirmar revogação">
  <p class="ms-conv-confirmar__texto">Revogar este convite? O link enviado por e-mail deixa de funcionar.</p>
  <div class="ms-conv-confirmar__acoes">
    <button type="button" class="ms-btn ms-btn--destrutivo ms-btn--48" aria-label="Confirmar revogação do convite para ana@exemplo.com">Revogar convite</button>
    <button type="button" class="ms-btn ms-btn--secundario" aria-label="Cancelar revogação do convite para ana@exemplo.com">Cancelar</button>
  </div>
</div>
```

- **Sem modal** (E1 ED-26): o bloco mora dentro da própria linha, com fundo `--cor-erro-fundo` e borda `--cor-erro-borda`.
- **Foco inicial em `[Cancelar]`**; `Esc` cancela e devolve o foco ao `[Revogar]` da linha; Enter em `[Revogar convite]` confirma. `[V]` roteiro vivo: `role=group`, `aria-label="Confirmar revogação"`, `activeElement` = «Cancelar»; `Esc` → grupo some e foco volta a «Revogar convite para ana@exemplo.com».
- `role="group"` + `aria-label` (o leitor lê o grupo pelo nome; sem `aria-live`).
- 360: botões empilhados (largura total; destrutivo 48, Cancelar 44); ≥ 720: em linha, alinhados à esquerda.
- Depois de confirmar: botão «Revogando…» `disabled` `.is-carregando`; `204` → selo vira `Revogado`, meta «revogado em 30/12, 20:02», ação `[Convidar de novo]`, foco no `h3`, status «Convite revogado.» `[V]`.

---

## C48 · Cartão de dados do convite (prévia) — `.ms-conv-dados*`

```html
<dl class="ms-conv-dados">
  <div class="ms-conv-dados__linha"><dt class="ms-conv-dados__rot">Mesa</dt><dd class="ms-conv-dados__val">Crônicas do Vale</dd></div>
  <div class="ms-conv-dados__linha"><dt class="ms-conv-dados__rot">Seu papel</dt><dd class="ms-conv-dados__val"><span class="ms-selo ms-selo--info">Jogador</span></dd></div>
  <div class="ms-conv-dados__linha"><dt class="ms-conv-dados__rot">Para</dt><dd class="ms-conv-dados__val">a•••@exemplo.com</dd></div>
  <div class="ms-conv-dados__linha"><dt class="ms-conv-dados__rot">Validade</dt><dd class="ms-conv-dados__val">até 06/01/2027, 20:00</dd></div>
</dl>
```

- Rótulo em 80 px (`--cor-texto-2`, 13 px forte) + valor (`--cor-texto`, 15 px, `overflow-wrap:anywhere`).
- **Superfície:** `--cor-superficie-1` no 360 (sobre o fundo) e **`--cor-superficie-2` em ≥ 720** (dentro do cartão da página, que já é S1).
- O e-mail mascarado é texto simples (sem `title` com o completo); o selo «Jogador» é `C13 --info` (redundante com a palavra).
- Mesa de 120 caracteres: quebra sem estourar `[V]`.

---

## C49 · Aviso de sessão no convite — `.ms-conv-sessao` (e `--aviso`)

```html
<div class="ms-conv-sessao" role="status">
  <p class="ms-conv-sessao__titulo">Você está conectado como Léo (leo@exemplo.com).</p>
  <p class="ms-conv-sessao__texto">«Entrar nesta mesa» usa a sua conta atual — sem criar conta nova.</p>
</div>
```

- **`--info`** (borda esquerda 4 px `--cor-info`, fundo `--cor-info-fundo`): (a) mesmo e-mail.
- **`--aviso`** (`--cor-aviso*`): (b) «Este convite foi enviado para a•••@exemplo.com.» + corpo «Você está conectado como Nina (nina@outro.com). «Entrar nesta mesa» usa a sua conta atual.»
- (c) **não usa caixa**: o `h1` é «Você já está nesta mesa» + apoio «Sua conta já participa de «Crônicas do Vale» como Jogador.» + `[Ir para a mesa]`.
- `role="status"` (lido ao terminar a prévia; não recebe foco); fica depois do C48 e antes das ações.

---

## C50 · Tela do convite que não vale mais — `.ms-conv-final*` (com C7 e a moldura C24/C33)

- `h1` «Este convite não vale mais» → cartão C7 «Convite inválido» + «Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.» → `<p class="ms-conv-final__proximo">` «Peça a quem te convidou um novo convite pelo e-mail.» (fundo `--cor-primaria-suave`, borda `--cor-primaria`, negrito) → saídas: deslogado `[Já tenho conta — entrar]` (primário 48) + `[Ir para o início]` (secundário 48); logado só `[Ir para Minhas campanhas]` (primário 48).
- Variante **link incompleto**: `h1` «Link de convite incompleto» + corpo «Abra o e-mail de novo. Se o botão não funcionar, copie o endereço inteiro do e-mail e cole no navegador.» + mesma frase-chave e saídas.
- Um **404 único** para expirado/revogado/usado/inválido (ADR-0012:21) — nada da mesa aparece. `h1` com `tabindex="-1"` focado ao abrir.
- 360 e 1280: cabe em 800 e 720 `[V]` (altura 720).

---

## C1 · variante `.ms-btn--perigo` (contorno destrutivo) e `.is-foco` (só catálogo)

```css
.ms-btn--perigo{ background: transparent; border-color: var(--cor-destrutivo-borda); color: var(--cor-destrutivo-borda); }
.ms-btn--perigo:hover:not(:disabled):not([aria-disabled="true"]){ background: var(--cor-erro-fundo); }
```

Usada só no `[Revogar]` da linha. `[V]` 6,68:1 (escuro) / 5,45:1 (claro) sobre S1; hover 6,50 / 4,88 sobre erro-fundo. O preenchimento destrutivo cheio (`.ms-btn--destrutivo`, copiado do `ux\16`) fica para o `[Revogar convite]` do C47 — `[V]` 5,93:1 nos dois temas. `.ms-btn.is-foco` desenha o anel de foco nos quadros congelados (em produção vale `:focus-visible`).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\css\extensoes-convite.css
 -> CSS dos C42–C50 (fonte da verdade das classes e tokens)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\index.html
 -> catálogo: palco de estados de cada componente (§2) e anatomia em <details>
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\03-telas-e-estados.md
 -> onde cada componente aparece nas telas e nos estados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\04-contraste-alvos-medicoes.md
 -> números de contraste e alvo citados aqui
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\03-copy-pt-br-e-email.md
 -> copy literal usada em cada estado (G1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> atributos, ordem de foco e alvos pedidos pelo G1
