# 01 · Componentes novos (C59–C65) — anatomia, tokens, estados, `aria` e teclado

- **Card:** M2 · **Data:** 2026-12-30 · **Fonte de CSS:** `css\extensoes-conta-membros.css` (concatenado a `auth-ui.css` + `extensoes-ds.css` + `extensoes-convite.css` → `css\conta-membros-ui.css`).
- **Reuso obrigatório (não recriado):** C1 botão (primário/secundário/terciário/48/bloco/perigo/destrutivo), C2 campo, C5 sub-abas, C7 cartão, C13 selo, C16 vazio, C17 esqueleto, C18 alerta/banner, C24 tela + cartão de auth, C26 senha com [Mostrar], C28 alerta inline, C29 banner de status, C30 botão-link, C31 «enviando», C33 moldura de conta, C34 zona de perigo, C41 deltas, C42 shell da campanha.
- **Novos (7):** C59 (seção «Sua conta»), C60 (selo de papel), C61 (linha de membro), C62 (confirmação inline de membro + checkbox), C63 (bloco «Sair da mesa/campanha»), C64 (aviso de sessão expirada), C65 (cartão OG 1200×630).
- **Convenção:** `[V]` medido (`prints\medicoes.json`); `[D]` decisão desta camada (`06-divergencias-e-decisoes.md`).

---

## C59 · Seção «Sua conta» — `.ms-conta--ampla`, `.ms-conta-grade`, `.ms-conta__email`, `.ms-conta-sec`

**O que é.** A casa ampliada da conta: cabeça (`kicker` «Sua conta» + `h1` «Sua conta»), identidade (avatar de iniciais + nome), **«Seu e-mail» somente leitura**, «Como você entra» (3 frases), «Senha» ([Trocar senha] / [Definir senha] / só o texto), «Sair», perigo (C34, E2) e rodapé legal.

```html
<div class="ms-auth ms-conta ms-conta--ampla">
  <header class="ms-auth-topo">…marca + BotaoTema…</header>
  <main class="ms-auth__principal">
    <div class="ms-auth__cartao ms-conta__cartao">
      <span class="ms-auth__marca">…</span>
      <a class="ms-btn-link ms-conta__voltar" href="/campanhas">← Minhas campanhas</a>
      <div class="ms-conta-grade">
        <div class="ms-conta-grade__col">
          <div class="ms-conta__cabeca"><p class="ms-auth__kicker">Sua conta</p>
            <h1 class="ms-auth__titulo" tabindex="-1">Sua conta</h1></div>
          <div class="ms-conta-id"><span class="ms-conta-id__avatar" aria-hidden="true">L</span>
            <div><p class="ms-conta-id__nome">Léo Andrade</p></div></div>
          <section class="ms-conta-sec" aria-labelledby="t-email">
            <h2 class="ms-conta-sec__titulo" id="t-email">Seu e-mail</h2>
            <p class="ms-conta__email" data-readonly="true">leo.andrade@exemplo.com.br</p>
            <p class="ms-nota">Ainda não dá para trocar o e-mail aqui.</p></section>
        </div>
        <div class="ms-conta-grade__col">
          <!-- Como você entra / Senha / Sair -->
        </div>
      </div>
      <section class="ms-perigo" aria-labelledby="t-perigo">…C34…</section>
      <p class="ms-conta__rodape">…links legais…</p>
    </div>
  </main>
</div>
```

**Tokens.** `--largura-conta-ampla` 980 px **[novo]** · `--cor-superficie-1` (cartão em ≥ 720, E2) · `--cor-linha` · `--cor-texto` / `-2` / `-3` · `--cor-primaria` (kicker, avatar) · `--cor-primaria-suave` (avatar) · `--cor-destrutivo*` (perigo) · `--fonte-dado` (e-mail) · `--fonte-titulo` (h1/h2) · `--t-lg`/`--t-2xl`/`--t-3xl` · `--esp-*` · `--lh-*`.

**Container queries.** `@container (min-width: 720px)` sobre `.ms-auth` (E2 + este arquivo): cartão com superfície/borda/sombra, `h1` 26 px, perigo compacto. `@container (min-width: 900px)`: grade de 2 colunas (`minmax(0,.9fr) minmax(0,1.1fr)`, gap 32), cartão 980 px com padding 16/32, `h1` 34 px, seções com padding-top 16, perigo no fim — **o perigo nunca vai para a coluna 1** (M1 `04` §2).

**Estados (CM-01).** padrão (senha + Google) · só-Google com [Definir senha] · só-Google sem a rota (DM-03 não) · só senha · confirmação inline de sair (com fila) · **erro ao sair** (`role="alert"` «Não foi possível sair agora. Nada mudou. Tente de novo.» + [Tentar de novo] no bloco «Sair» — a tela não sai nem limpa nada; pós-REV6-02 do FIX6) · sucesso de CM-02 (`role=status`) · carregando (**esqueleto + texto visível «Carregando sua conta» em `role=status` e `aria-busy="true"`**) · erro («Não consegui abrir sua conta» + [Tentar de novo]) · offline («Abrir sua conta precisa de conexão.» + [Tentar de novo]) · `429` (botão desabilitado). **O `h1` existe em todos os estados** (inclusive carregando/erro) — foco inicial sempre no `h1`.

**`aria`/teclado.** O e-mail é `<p data-readonly="true">` (nunca `<input>`); cada bloco é `<section aria-labelledby>` com `h2`. Ordem de Tab: marca → tema → [← Minhas campanhas] → [Trocar/Definir senha] → [Sair] → [Excluir minha conta] → [Política de Privacidade] → [Termos de Serviço].

---

## C60 · Selo de papel — `.ms-papel--mestre` / `.ms-papel--jogador`

Deriva C13 (`.ms-selo`): `Mestre` = fundo `--cor-primaria-suave`, borda e texto `--cor-primaria`; `Jogador` = neutro (`--cor-linha-forte` / `--cor-texto-2`); `Arquivada` = neutro idêntico ao Jogador (`.ms-papel--arquivada`, FIX7, DM-07 ramo (a)). Palavra + cor; nunca só cor. Nas linhas, **só o mestre leva selo** — o papel do jogador já está em palavra na meta («Jogador · desde …»); o «Arquivada» aparece como **palavra na meta** de cada linha («Jogador · desde … · Arquivada») e na meta da cabeça, mais o selo no topo de cada confirmação (C62). `[V]` contraste do selo Mestre (texto/borda sobre `--cor-primaria-suave`): escuro **6,97:1**, claro **5,33:1**; selo Jogador/Arquivada (`--cor-texto-2`): 8,85 / 9,77 sobre S1 e 7,99 / 10,37 sobre S2 (pares existentes).

---

## C61 · Linha de membro — `.ms-membros`, `.ms-membro`, `.ms-membro__*`

```html
<ul class="ms-membros" aria-label="Membros da mesa">
  <li class="ms-membro" data-membro="marina" data-papel="player">
    <div class="ms-membro__topo">
      <span class="ms-membro__avatar" aria-hidden="true">M</span>
      <div class="ms-membro__quem">
        <p class="ms-membro__nome">Marina Costa</p>
        <p class="ms-membro__meta">Jogador · desde 14/12/2026</p>
      </div>
    </div>
    <p class="ms-membro__personagens">Personagem: Lira</p>
    <div class="ms-membro__acoes">
      <button type="button" class="ms-btn ms-btn--secundario ms-btn--48"
              aria-label="Transferir mestre para Marina Costa" data-acao="transferir">Transferir mestre</button>
      <button type="button" class="ms-btn ms-btn--perigo ms-btn--48"
              aria-label="Remover Marina Costa da mesa" data-acao="remover">Remover</button>
    </div>
  </li>
</ul>
```

- **360:** coluna (topo → personagens → ações). Os dois botões ficam lado a lado com `flex: 1 1 auto` (cabem em 328 px `[V]`; `Remover` é contorno e mais estreito).
- **≥ 720:** grid `minmax(0,1fr) auto` — nome/meta/personagens à esquerda, ações à direita à altura do nome; a confirmação (C62) ocupa a linha inteira (`grid-column: 1 / -1`).
- **Linha do mestre:** avatar, «(você)», meta «Mestre · desde …», selo `Mestre`, **sem botões**.
- **Personagens:** «Personagem: Lira» / «Personagens: Tomo e Yara» (some quando não há).
- **`aria`:** botões com `aria-label` contextual que **começa pelo texto visível** (WCAG 2.5.3); o avatar é decorativo; o papel é texto.
- **Vazio (0 jogadores):** C7 + C16 (`.ms-vazio--compacto`): `i-grupo` + «Convide seus jogadores para a mesa» + texto de convite por e-mail + [Ir para Convites] primário 48.
- **Carregando:** `.ms-membros-esq` com `role="status"` `aria-busy="true"`, texto «Carregando os membros» + 5 linhas-cartão de esqueleto `aria-hidden`.
- **Erro de carga:** C7 + C16 (alerta): «Não consegui carregar os membros.» + «Tente de novo em instantes.» + [Tentar de novo] 48.
- **Offline:** banner C29 `--aviso` `role="status"` («Sem conexão: esta é a última lista guardada…») + lista com todas as ações `disabled`.

---

## C62 · Confirmação inline de membro — `.ms-memb-conf` (+ `.ms-conf-check`)

```html
<div class="ms-memb-conf ms-memb-conf--destrutivo" role="group" aria-labelledby="t-conf-rem-marina">
  <h3 class="ms-memb-conf__titulo" id="t-conf-rem-marina">Remover Marina Costa da mesa?</h3>
  <p class="ms-memb-conf__texto">Marina Costa perde o acesso a esta mesa agora.</p>
  <p class="ms-memb-conf__texto">O personagem Lira fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.</p>
  <p class="ms-memb-conf__texto">As mensagens e rolagens que Marina Costa já mandou ficam no feed.</p>
  <p class="ms-memb-conf__texto">Para voltar, só com um convite novo.</p>
  <!-- erro: <div class="ms-alerta ms-memb-conf__alerta" role="alert">…</div> -->
  <div class="ms-memb-conf__acoes">
    <button type="button" class="ms-btn ms-btn--secundario" data-acao="cancelar">Cancelar</button>
    <button type="button" class="ms-btn ms-btn--destrutivo ms-btn--48" data-acao="confirmar-remover">Remover da mesa</button>
  </div>
</div>
```

**Variantes.** `--destrutivo` (remover e sair: fundo `--cor-erro-fundo`, borda `--cor-erro-borda`) · `--transferir` (fundo `--cor-superficie-2`, borda tracejada, ação primária 48, checkbox `.ms-conf-check`). O grupo mora **dentro do `<li>`** (remover/transferir) ou **dentro do bloco «Sair da campanha»** (sair) — nunca em `<dialog>`, nunca `aria-modal`, nunca prender foco (ED-26).

**Ordem do DOM = visual:** `h3` → parágrafos de consequência → (checkbox) → **[Cancelar]** → ação. Foco inicial em [Cancelar]; nos grupos de remover/sair, Tab → ação; no **painel de transferir**, Tab → [Transferir mestre], `Shift+Tab` → checkbox, do checkbox Tab → [Cancelar] (MC-24, exercitado no `medir.mjs` `[V]`); `Esc` fecha e devolve o foco ao gatilho; `Enter` confirma. **Erro da ação:** `role="alert"` dentro do grupo (`.ms-memb-conf__alerta` — fundo `--cor-fundo` para destacar dentro das duas variantes); o handler de `401` de sessão **não** mostra alerta próprio. **Busy:** `aria-busy="true"` no `<form>`/botão + `disabled` + «Removendo…»/«Transferindo…»/«Saindo…» com `.ms-girando`. No 360 os botões empilham (largura total); em ≥ 720, em linha.

**Checkbox «Sair da mesa depois de transferir».** `<label class="ms-conf-check">` com `input` 1×1 (`aria-describedby="ajuda-sair-*"` — a ajuda é descrição, não nome acessível, M1 `04:321` `[V]` no DOM) + `.ms-conf-check__marca` (22 px, anel de foco via `:focus-visible + marca`, marca desenhada com `--cor-texto-sobre-primaria` sobre `--cor-primaria`) + `.ms-conf-check__texto` (rótulo + `<small id="ajuda-sair-*">` de ajuda). Alvo = o label inteiro: **105 px de altura em 360** `[V]` (mínimo 52 px).

**Personagens na confirmação (M1 `03` §3–4, pós-FIX6).** 1: «O personagem {X} fica na mesa…» · 2: «Os personagens {X} e {Y} ficam na mesa…» · 3+: «Os personagens {X}, {Y} **e mais {k}** ficam na mesa…» (`k` = total − 2; idem no sair do jogador: «Seus personagens {X}, {Y} e mais {k}…»). **Sucesso ao remover:** «{nome} não está mais na mesa.» + (0: nada · 1: «O personagem fica na mesa.» · 2+: «Os personagens ficam na mesa.») — sem «foi removido», sem pronome, sem nomes.

**Textos de erro (de M1 `03` §3–4).** 404 alvo: «Essa pessoa já não está na mesa. A lista foi atualizada.» · 403 remover: «Só o mestre da mesa faz isso.» · 403 transferir: «Você não é mais o mestre desta mesa.» · 429: «Muitas tentativas. Aguarde 30 s e tente de novo.» · offline: «Remover precisa de conexão. Nada mudou.» / «Transferir precisa de conexão. Nada mudou.» / «Sair precisa de conexão. Nada mudou.» · 5xx: «Não consegui remover {nome} agora. Nada mudou. Tente de novo.».

---

## C63 · Bloco «Sair da mesa» / «Sair da campanha» — `.ms-memb-sair`, `.ms-memb-sair__*`

```html
<section class="ms-memb-sair" aria-labelledby="t-sair-camp">
  <h2 class="ms-memb-sair__titulo" id="t-sair-camp">Sair da campanha</h2>
  <p class="ms-memb-sair__texto">Você deixa de ver esta mesa… Seu personagem Lira fica na mesa…</p>
  <p class="ms-memb-sair__nota">Você continua com a sua conta — isto só sai desta mesa.</p>
  <!-- confirmação (C62) substitui o botão -->
  <div class="ms-memb-sair__acoes">
    <button type="button" class="ms-btn ms-btn--perigo ms-btn--48">Sair da campanha</button>
  </div>
</section>
```

- **Mestre com jogadores:** só o texto que aponta [Transferir mestre] — **sem botão**.
- **Mestre único:** texto «Você é o único membro desta mesa…» + **[Abrir Ajustes]** (secundário 48 → `/c/:id/campanha/ajustes`). Excluir campanha vive em Ajustes, nunca aqui.
- **Jogador:** consequência (com/sem personagens) + nota fixa + [Sair da campanha] (contorno destrutivo 48, **último controle**, nunca primário). 360: botão em largura total; ≥ 720: `min-width: 220px`.
- `border-top: 1px solid var(--cor-linha-forte)` + `margin-top 8` + `padding-top 20`: separação mais forte que os divisores internos da lista.
- Estados de erro (409/404/429/offline/5xx) ficam no `.ms-memb-conf__alerta` dentro do bloco.

---

## C64 · Aviso de sessão expirada — `.ms-sessao-aviso` (sobre C29/C28)

```html
<div class="ms-alerta ms-alerta--info ms-alerta--auth ms-sessao-aviso" role="status">
  <svg class="ms-icone ms-alerta__icone" aria-hidden="true"><use href="#i-info"/></svg>
  <div class="ms-alerta__corpo">
    <p class="ms-alerta__titulo">Sua sessão expirou.</p>
    <p class="ms-alerta__texto ms-alerta__texto--unico">Entre de novo para continuar.</p>
    <p class="ms-alerta__texto">Depois de entrar, você volta para onde estava.</p>            <!-- só se voltar -->
    <p class="ms-alerta__texto">Você tinha 2 itens ainda não enviados — eles não foram entregues.</p> <!-- só se perdidos=N≥1 -->
  </div>
</div>
```

- Posição: **logo abaixo do `h1` «Entrar na mesa»**, antes do Google. `role="status"` (polite) — **não** recebe foco; o foco inicial continua no `h1`.
- Título `--t-lg` (17 px) em `--cor-info`; corpo em `--cor-texto`; fundo `--cor-info-fundo`, borda esquerda 4 px `--cor-info` (herdado de C29).
- **Nunca** para offline, 5xx, 403, 404, 429 nem para `401 invalid_credentials` (esse é C28 de erro de campo — quadro `fr-cm-05-credencial-*`).
- `perdidos=1` usa o singular («Você tinha 1 item ainda não enviado — ele não foi entregue.»).

---

## C65 · Cartão de compartilhamento (OG) 1200×630 — `.ms-og`, `.ms-og__simbolo`, `.ms-og__nome`

```html
<div class="ms-og" role="img" aria-label="Símbolo do dado do Mestral e o nome Mestral RPG">
  <svg class="ms-og__simbolo" viewBox="0 0 24 24" aria-hidden="true"><path …/></svg>  <!-- mesmo traço do #i-dado -->
  <p class="ms-og__nome">Mestral RPG</p>
</div>
```

- **Tokens do escopo `.ms-og`** (único bloco de cor do cartão; peça única, não segue o tema): `--og-fundo #12100d`, `--og-halo #2a2116`, `--og-linha #3d362c`, `--og-tinta #f3e9d4`, `--og-primaria #f0b24a`.
- **Composição:** fundo tinta + halo radial (520×420) atrás do símbolo + moldura fina a 40 px (raio 18); coluna centrada com **símbolo 186 px** (traço 1,5 no viewBox, `drop-shadow` âmbar 22 %) e **wordmark 96 px / 700 / serifa** (`Georgia, "Iowan Old Style", …`), gap 22.
- **Contrato de M1 §8 `[V]`:** arquivo `og\mestral-rpg-1200x630.png` · 1200×630 · 179,1 KB · RGB opaco (color type 2) · lockup 288..912 × 163..467 (624×304) · margem 163 px (≥ 64) · dentro dos 90 % (60..1140 × 63..567) e do recorte 1:1 central (285..915) · cap height 67 px (16,8 px na prévia 300×157) · contraste wordmark 15,75:1 · símbolo 10,10:1.
- **Só** símbolo + «Mestral RPG»: sem captura, UI, tagline, CTA, URL, QR, preço, selo, logo de terceiro, marca d'água, UTM. `og:image` absoluto = `https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png`; `og:image:alt` = o `aria-label` acima.

## SOURCES (NAVEGAÇÃO — ANÁLISE)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\css\extensoes-conta-membros.css` → fonte da verdade das classes e tokens de C59–C65
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\index.html` → palco de estados de cada componente (§2) e anatomia em `<details>`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\03-telas-e-estados.md` → onde cada componente aparece nas telas e nos estados
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\04-contraste-alvos-medicoes.md` → números citados aqui
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md` → copy literal usada em cada estado (M1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\18-invite-email-ui\02-analysis\01-componentes-novos.md` → padrão G2 (C47) que C62 amplia
