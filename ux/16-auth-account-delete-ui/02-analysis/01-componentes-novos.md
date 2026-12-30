# 01 · Componentes novos (C33–C41) — anatomia, tokens, estados, aria e teclado

- **Card:** E2 · **Data:** 2026-12-30 · **Fonte única de CSS:** `css\account-delete-ui.css` (= `ux\14-auth-ui\css\auth-ui.css` + `css\extensoes-ds.css`).
- **Reusados sem mudança:** C1 (`.ms-btn` + `--secundario`/`--destrutivo`/`--48`/`--bloco`/`--icone`/`is-carregando`), C2 (`.ms-campo*`), C3 (`.ms-selecao`), C7 (`.ms-cartao`), C15 (`dialog.ms-dialogo*`), C17 (`.ms-esqueleto`), C18/C28 (`.ms-alerta`), C24 (`.ms-auth*`), C26 (`.ms-campo-senha` + `__alternar`), C29 (`.ms-alerta--status` + `--compacto`), C30 (`.ms-btn-link`), C31 (`is-carregando` + `.ms-girando` + `aria-busy`).
- **Convenção:** `[V]` = medido no navegador (`03-dossiers\prints\medicoes.json`); `[D]` = decisão de design desta camada.

## Índice

| ID | Componente | Classe raiz | Onde aparece |
|---|---|---|---|
| C33 | Moldura de tela de conta | `.ms-conta` · `.ms-conta__cartao` · `.ms-conta-sec` · `.ms-conta__voltar` · `.ms-conta-id` | SC-01, SC-02, SC-03 |
| C34 | Zona de perigo | `.ms-perigo` | SC-01 |
| C35 | Lista de consequências | `.ms-conseq` | SC-02 |
| C36 | Cartão de mesa no aviso | `.ms-mesa` | SC-02 |
| C37 | Linha «Falta: …» | `.ms-falta` | SC-02, C39 |
| C38 | Bloco «Confirmar a exclusão» | `.ms-confirmar` | SC-02 |
| C39 | Diálogo destrutivo da conta (C15 estendido) | `dialog.ms-dialogo--conta` | componente (fora do fluxo) |
| C40 | Tela final «conta excluída» | `.ms-fim` | SC-03 |
| C41 | Deltas do cartão da conta e da Ajuda | `.ms-cartao-conta` | `/campanhas`, Ajuda |

---

## C33 · Moldura de tela de conta

**Estrutura** (mesmo DOM nos 2 viewports):

```html
<div class="ms-auth ms-conta">
  <header class="ms-auth-topo">…marca + BotaoTema (C24)…</header>
  <main class="ms-auth__principal">
    <div class="ms-auth__cartao ms-conta__cartao">
      <span class="ms-auth__marca">…</span>            <!-- só ≥ 720 -->
      <div class="ms-auth__cabeca">
        <p class="ms-auth__kicker">Sua conta</p>
        <h1 class="ms-auth__titulo" tabindex="-1">Sua conta</h1>
        <p class="ms-auth__apoio">…</p>
      </div>
      <a class="ms-btn-link ms-conta__voltar" href="/conta">‹ Sua conta</a>
      <section class="ms-conta-sec" aria-labelledby="h-…">
        <h2 class="ms-conta-sec__titulo" id="h-…">…</h2>
      </section>
    </div>
  </main>
</div>
```

- **Tokens:** `--largura-conta-cartao` (600 px, **novo**) · `--cor-fundo` · `--cor-superficie-1` · `--cor-linha` · `--cor-linha-forte` · `--raio-lg` · `--sombra-2` · `--altura-cabecalho` (56) · `--esp-3…6`.
- **Container query:** `@container (min-width:720px)` sobre `.ms-auth` (`container-type:inline-size`). **Não use `@media` em quadro de catálogo** — o quadro responde à largura da tela, não da janela (mesma regra do U2).
- **Ritmo compacto em ≥ 720 [D]:** `--principal` padding 12/20/12, cartão `padding:16` e `gap:12`, marca sem `margin-bottom`, perigo sem `margin-top`. Sem isso SC-01 mede 779 px em 720×720 e não caberia (ED-03). Com o ritmo: **720 px exatos** `[V]`.
- **Identidade (`.ms-conta-id`):** avatar 48 px com a inicial (`.ms-conta-id__avatar`, decorativo `aria-hidden`), nome (`--t-lg`/600) e e-mail em `--fonte-dado` (`--cor-texto-2`), ambos com `overflow-wrap:anywhere`.
- **Rodapé (`.ms-conta__rodape`):** `<span>Privacidade:</span>` + 2 links `.ms-btn-link--sm` (44 de altura) com `gap: 0 8px` — sem separador `·` órfão na quebra de linha.
- **Foco:** `h1` com `tabindex="-1"` recebe `focus({preventScroll:true})` ao abrir a rota (as 3 telas). O `h1` não tem anel (destino de foco, não controle) — herdado do U2.

## C34 · Zona de perigo (SC-01)

```html
<section class="ms-perigo" aria-labelledby="t-perigo">
  <h2 class="ms-perigo__titulo" id="t-perigo"><svg aria-hidden="true">⚠</svg> Excluir minha conta</h2>
  <p class="ms-perigo__texto">Apaga sua conta, seus personagens e o que você escreveu nas mesas. <b>Não tem volta.</b></p>
  <a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo" href="/conta/excluir">Excluir minha conta</a>
  <p class="ms-perigo__nota">Antes de confirmar, mostramos exatamente o que é apagado e o que fica.</p>
</section>
```

- **Divisor** `--cor-linha-forte` (1 px) + `padding-top: var(--esp-5)`; em ≥ 720 `padding-top:16`, `margin-top:0`.
- **Ícone** `aria-hidden`, 20 px, `--cor-destrutivo-borda` (6,68:1 no escuro / 5,45:1 no claro sobre o cartão `[V]`).
- **Botão:** `.ms-btn--destrutivo--48--bloco` (48 de altura, largura total). **Nunca primário**; nunca o primeiro controle focável (ED-01/02).
- **Perigo não é cor:** `h2` + «Não tem volta.» em `<b>` (mesmo em escala de cinza o bloco se lê).

## C35 · Lista de consequências

`<ul class="ms-conseq"><li class="ms-conseq__item"><b>Termo:</b> texto</li>…</ul>` — marcador redondo em `::before` (6 px, `--cor-texto-3`), texto `--cor-texto-2`, negrito `--cor-texto`, `overflow-wrap:anywhere`. Lista comum (`ul/li`) — o leitor de tela anuncia «lista com N itens»; o marcador não é texto. Sem cartão por item (o cartão é a página). 6 itens em «O que é apagado» e 3 em «O que não é apagado» (copy do E1 §2.1/§2.3).

## C36 · Cartão de mesa no aviso

```html
<div class="ms-mesa">
  <p class="ms-mesa__texto">Em «Crônicas do Vale» você é <b>mestre</b> e há 3 outras pessoas…</p>
  <div class="ms-mesa__campo">
    <label class="ms-campo__rotulo" for="sel-m1">Quem passa a ser mestre em «Crônicas do Vale»</label>
    <select class="ms-selecao" id="sel-m1" aria-required="true" aria-describedby="erro-sel-m1" aria-invalid="true">…</select>
    <p class="ms-campo__erro" id="erro-sel-m1">Escolha uma pessoa.</p>
  </div>
</div>
```

- **Superfície:** `--cor-superficie-1` no 360 (sobre o fundo) e `--cor-superficie-2` em ≥ 720 (dentro do cartão S1) `[D]`.
- **`<select>`** = C3 (`.ms-selecao`, 48 de altura, `min-width:0; max-width:100%` para nome longo não estourar). 1ª opção `value=""` «— Escolha —»; opções = **outros** membros (nome), nunca o próprio nem e-mail.
- **Casos:** mestre com outros (com `<select>`), mestre único (sem `<select>`), jogador com/sem personagem, sem mesas. Ordem: mestre primeiro, depois jogador, cada um por nome (E1 §2.2).

## C37 · Linha «Falta: …»

```html
<p class="ms-falta" role="status" aria-live="polite">Falta: digitar a senha atual · digitar EXCLUIR · escolher quem passa a ser mestre em «Crônicas do Vale».</p>
```

- `role="status"` + `aria-live="polite"`; **nunca** recebe foco. Itens na ordem fixa do E1 §2.5 ligados por « · »; ponto final.
- Vazia quando nada falta: `:empty{ visibility:hidden; min-height:20px }` reserva a altura — sem pulo de layout e sem texto fantasma `[D]`.
- **Anúncio:** o app deve anunciar na mudança do *conjunto* de pendências (blur/submit), não a cada tecla (ED-11).

## C38 · Bloco «Confirmar a exclusão» (SC-02)

```html
<section class="ms-confirmar" aria-labelledby="h-confirmar">
  <h2 class="ms-conta-sec__titulo" id="h-confirmar">Confirmar a exclusão</h2>
  <div class="ms-alerta ms-alerta--auth" role="alert" tabindex="-1">…</div>   <!-- só em erro de ação -->
  <p class="ms-confirmar__introducao"><b>Não tem volta.</b> Para liberar o botão, confirme que é você e digite <b>EXCLUIR</b>.</p>
  <form class="ms-auth__form" novalidate>
    <!-- Senha atual (C26) OU E-mail da conta -->
    <!-- Digite EXCLUIR -->
    <p class="ms-falta" role="status" aria-live="polite">…</p>
    <div class="ms-confirmar__acoes">
      <a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--secundario ms-btn--quebra" href="/conta">Cancelar</a>
      <button type="submit" class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--destrutivo ms-btn--quebra" disabled>Excluir minha conta</button>
    </div>
  </form>
</section>
```

- **Campos:** `Senha atual` (`type=password`, `autocomplete=current-password`, `maxlength=200`, [Mostrar] C26, ajuda «Sua senha atual.») **ou** `E-mail da conta` (`type=email`, `inputmode=email`, `autocomplete=off`, `autocapitalize=none`, `spellcheck=false`, ajuda com o eco) + `Digite EXCLUIR` (`text`, `autocomplete=off`, `autocapitalize=characters`, `spellcheck=false`, `maxlength=20`).
- **Erros:** campo → `.ms-campo--erro` + `aria-invalid="true"` + `aria-describedby="ajuda-… erro-…"` + `<p class="ms-campo__erro">` colado abaixo; ação → `role="alert"` **acima** dos campos, com `tabindex="-1"` (recebe foco).
- **Enviando:** form `aria-busy="true"`, campos `disabled`, botão `disabled` com `.is-carregando` + «Excluindo…» e o rótulo de repouso em `.ms-sr` (nome acessível estável). [Cancelar] também fica inerte (`aria-disabled` + `tabindex="-1"`).
- **Ações:** 48 de altura; 360 → coluna, largura total, 12 px de folga; ≥ 720 → linha, `flex:1 1 0`. **DOM: [Cancelar] antes do destrutivo.**
- **`.ms-btn--quebra`** `[D]`: libera `white-space` para nome de mesa de 120 chars dentro de botão (ED-04) — ver `06-divergencias-e-decisoes.md` §4.

## C39 · Diálogo destrutivo da conta (C15 estendido) — fora do fluxo

- **Por que existe:** pedido explícito do card E2. **Por que não está no fluxo:** E1 §04 §2.4 + **ED-26 (P0)** («nenhum diálogo/modal/confirm»). Entrega: componente reutilizável + variante pronta; o fluxo canônico é a página SC-02.
- **Estrutura:** `<dialog class="ms-dialogo ms-dialogo--conta" aria-labelledby="dlg-titulo" aria-describedby="dlg-desc">` → `.ms-dialogo__caixa` → cabeça (título + [×] `aria-label="Fechar"`) → `.ms-dialogo__consequencia` (o que é apagado) → `[role=alert]` (só em erro) → `<form class="ms-dialogo__form">` → C26 (senha) + `Digite EXCLUIR` → `.ms-falta` → `.ms-dialogo__acoes` ([Cancelar] com `autofocus` → destrutivo `disabled`).
- **Foco e teclado `[V]`:** `showModal()` → `role=dialog` + `aria-modal` nativos; **foco inicial em [Cancelar]** (`autofocus`); `Tab` circula dentro; `Esc` fecha (`aberto=false`); o foco volta ao botão que abriu (`#abrir`); o destrutivo nasce `disabled` e nunca é o default.
- **Altura:** cabe inteiro em 360×800 (consequência + 2 campos + 2 botões); em telas menores rola dentro (`max-height: calc(100dvh - 24px); overflow-y:auto`).
- **Acesso na página:** catálogo §2 (palco congelado + botão «Abrir diálogo destrutivo» ao vivo) e `telas\dialogo-excluir.html`.

## C40 · Tela final «conta excluída» (SC-03)

```html
<div class="ms-fim">
  <div class="ms-fim__topo">
    <span class="ms-fim__selo" aria-hidden="true">✓</span>
    <p class="ms-auth__apoio">Apagamos sua conta e o que era seu. Você saiu de todas as mesas e de todos os aparelhos.</p>
  </div>
  <div class="ms-alerta ms-alerta--auth ms-alerta--info ms-alerta--status ms-alerta--compacto" role="status">Se você ainda usa o e-mail leo@exemplo.com, mandamos uma confirmação para lá.</div>
  <p class="ms-auth__apoio">Não guardamos cópia para recuperar depois. Se quiser voltar, crie uma conta nova — ela começa vazia.</p>
  <div class="ms-fim__acoes">
    <a class="ms-btn ms-btn--48 ms-btn--bloco ms-btn--primario" href="/entrar">Entrar</a>
    <a class="ms-btn-link" href="/criar-conta">Quero criar outra conta</a>
  </div>
</div>
```

- Selo 44 px (era 56 no primeiro desenho): em 360 o [Entrar] precisa começar **< 400 px** (ED-03) — com 56 o botão caía em 464 px; com 44 e o banner compacto ficou em **382 px** `[V]`.
- Eco do e-mail e faixa da última conta (`onlyUser`) são `role="status"` e **somem após F5** (o servidor não devolve `emailSent`/`onlyUser` de novo).
- Uma só ação primária: [Entrar]. «Quero criar outra conta» é `.ms-btn-link` (44). Nada que sugira desfazer.

## C41 · Deltas — cartão da conta (`/campanhas`) e bloco Conta (Ajuda)

- `.ms-cartao-conta` (C7 + identidade) com `.ms-cartao-conta__acoes` = **[Sua conta]** (secundário, 48) **antes** de [Sair] (48). 360 → coluna; ≥ 720 → linha.
- Ajuda → bloco «Conta»: mesmo par + [Trocar senha] (e [Sair da conta]).
- **Nenhum controle de exclusão nessas telas** (ED-01). Nota «Sair é o único lugar de sair da conta.» preservada.

---

## Resumo de aria (contrato)

| Peça | Atributo |
|---|---|
| `h1` das 3 telas | `tabindex="-1"` + foco programático ao abrir; sem anel |
| Alerta de ação | `role="alert"` + `tabindex="-1"` (1 por erro, recebe foco) |
| «Falta: …» | `role="status"` + `aria-live="polite"` (nunca recebe foco) |
| Eco/faixa/`Conferindo…`/`Excluindo…` | `role="status"` |
| Carregando | `aria-busy="true"` no contêiner + texto «Carregando/Conferindo…» |
| Campo em erro | `aria-invalid="true"` + `aria-describedby="ajuda-… erro-…"` |
| [Mostrar] senha | `type="button"`, `aria-pressed`, `aria-label` «Mostrar senha»/«Ocultar senha», `aria-controls` |
| Select de mestre | `<label for>` visível, `aria-required="true"`, erro em `aria-describedby` |
| Diálogo (C39) | `aria-labelledby` + `aria-describedby`, `showModal()`, `autofocus` no [Cancelar] |
| Selo de sucesso / ícone de perigo | `aria-hidden="true"` (decorativos) |
