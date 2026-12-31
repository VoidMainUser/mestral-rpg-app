# 02 · C66 (botão de topo), C67 (barra da campanha) e C70 (barra pública/conta)

- **Card:** IB2 · **Data:** 2026-12-31 · **Contrato:** `ux\24-barra-topo-icones\02-taxonomia-e-barra-padrao.md` §2 e §4 (DT-02, DT-03, DT-05) + `04-fluxos…` §3–4. Aqui fica a **forma** (tamanho, cor, estados, geometria).
- **Fonte de CSS:** `css\extensoes-topo.css` (delta; concatenado em `css\barra-topo-ui.css`). **Medido:** `03-dossiers\prints\medicoes.json` (`[V]`).

## 1 · C66 · Botão de topo só-ícone — `.ms-topo-btn`

Alvo **44×44** (`--alvo-min`), raio 10 (`--raio-md`), glifo **24 px** (`--icone-topo`), um só componente para os três papéis e para os dois shells de fora (C70). Não usa `.ms-btn`: o botão do topo não tem rótulo, não cresce e não deve herdar `padding: 0 16` nem `gap`.

```html
<!-- tema: botão; ícone = tema ATUAL; nome = AÇÃO; sem aria-pressed (DT-03) -->
<button type="button" class="ms-topo-btn ms-topo-btn--tema" data-btn-tema
        aria-label="Mudar para o tema claro" title="Tema escuro — toque para claro">
  <svg class="ms-icone" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-lua"/></svg>
</button>
<!-- Ajuda: link; aria-current="page" só em /c/:id/ajuda -->
<a class="ms-topo-btn" href="/c/1/ajuda" aria-label="Ajuda"><svg class="ms-icone" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-ajuda"/></svg></a>
<!-- Configurações: link; aria-current="page" em /campanha, /campanha/convites, /campanha/ajustes -->
<a class="ms-topo-btn" href="/c/1/campanha" aria-label="Configurações da campanha" aria-current="page"><svg class="ms-icone" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-engrenagem"/></svg></a>
```

Em React (IB4): `<Icon n="engrenagem" s={24} />` já emite `class="ms-icone" width/height aria-hidden focusable="false"` (`ui.jsx:4–9`).

### 1.1 · Estados (forma + cor)

| Estado | Fundo | Borda 1 px | Ícone | Contraste do ícone (escuro / claro) | Gatilho |
|---|---|---|---|---|---|
| **Repouso** | transparente | transparente | `--cor-texto-2` | **8,85 / 9,77** | — |
| **Hover** | `--cor-superficie-2` | `--cor-linha-forte` | `--cor-texto` | **13,01 / 17,14** (borda 3,23 / 4,07) | `:hover` (mouse; não é a única pista) |
| **Pressionado** | `--cor-superficie-3` | `--cor-texto-2` | `--cor-texto` | **11,21 / 12,54** (borda 6,89 / 7,59; `[V]` par no `medicoes.json`) | `:active` |
| **Foco (teclado)** | (mantém) | (mantém) | (mantém) | anel `2 px solid var(--cor-foco)` + `outline-offset: 2px` — **11,05 / 6,12** contra o cabeçalho | `:focus-visible` |
| **Destino atual** (`aria-current="page"`) | `--cor-primaria-suave` | `--cor-primaria` | `--cor-primaria` + **barra inferior de 16×3 px** (`::after`, `bottom: 4px`; geometria fixa, não tokenizada — D-IB2-04) | **6,97 / 5,33** (borda 9,32 / 5,99) | `aria-current="page"` no link de Ajuda/⚙ |
| **Desabilitado** | — | — | — | não existe no topo (o `aria-current` não desabilita) | — |

- **Marca de estado além de cor:** o destino atual muda fundo, borda e **ganha uma barra de 16×3 px** embaixo do glifo (AC-021). O botão do tema não tem estado «atual» — o estado é o próprio ícone (lua/sol) + o nome da ação.
- **Sem `aria-pressed` no botão único do tema** (DT-03): `aria-pressed` + nome mutável confundiria o leitor de tela. O segmented «Aparência» da Ajuda mantém `aria-pressed` por opção (e sincroniza) — `telas\ajuda.html`.
- **`title`** = o literal único de `Shells.jsx:25` (REV16-04): `Tema claro — toque para escuro` / `Tema escuro — toque para claro`. Não existe segunda redação.
- **Rótulos (fonte: IB1 `04` §3.1):** tema `Mudar para o tema claro`/`Mudar para o tema escuro`; Ajuda `Ajuda`; ⚙ `Configurações da campanha`; ← `Voltar para Campanhas`.
- **Movimento:** só `background-color/border-color/color` em `120 ms` (`--dur-rapida`); sem `transform` (o topo não «pula»); `prefers-reduced-motion: reduce` desliga (`extensoes-topo.css`).
- **Sem hover-only:** tudo funciona por toque/Enter/Espaço; o foco real foi medido (`focoReal.outline = 2px solid rgb(155,212,255)` no escuro / `rgb(31,95,153)` no claro; `offset 2px`; `:focus-visible` verdadeiro).

## 2 · C67 · Barra de topo da campanha — `.app-cab` + `.app-cab__acoes`

```html
<header class="app-cab">
  <a class="ms-btn ms-btn--terciario app-cab__voltar" href="/campanhas" aria-label="Voltar para Campanhas">
    <svg class="ms-icone" width="20" height="20" aria-hidden="true" focusable="false"><use href="#i-seta-esquerda"/></svg>
    <span class="app-cab__voltar-t">Campanhas</span></a>
  <div class="app-cab__t"><b>Crônicas do Vale</b><small>Mestre</small></div>
  <div class="app-cab__acoes">
    <!-- tema → Ajuda → ⚙ (ordem visual = ordem de DOM = ordem de Tab) -->
  </div>
</header>
```

**Medidas na prática (`[V]`):**

| | 360×800 | 1280×720 |
|---|---|---|
| Altura do cabeçalho | **56** (safe-area-top soma) | **56** |
| ← Campanhas | **44×44** (só seta; texto `Campanhas` escondido) | **126×44** (seta 20 + texto 15 px) |
| Título (`b`) | **140 px** de largura útil → **trunca com `…`** («Crônicas do Vale» precisa de 147 px; `text-overflow: ellipsis` já em `app.css:57`) | **954 px** (cabe inteiro) |
| Papel (`small`) | 12 px, `--cor-texto-2`, **legível** (8,85 / 9,77) | 13 px, ao lado do título |
| Tema · Ajuda · ⚙ | **44×44** cada, em x = 204 / 256 / 308 | **44×44** cada, em x = 1116 / 1168 / 1220 |
| Respiro entre os 3 botões | **8 / 8** (`--esp-topo`) | **8 / 8** |
| Respiro lateral | 8 px (padding do `.app-cab`) | 16 px |
| Encaixe | 8 + 44 + 6 + 140 + 6 + 148 + 8 = **360** | 16 + 126 + 10 + 954 + 10 + 148 + 16 = **1280** |
| Overflow horizontal | **0** | **0** |

- Regra de ouro: **nenhum alvo encolhe abaixo de 44** e nenhum botão some para «caber»; quem cede é o título (trunca) — o papel continua visível. O respiro título ↔ grupo pode ser 6 px (mobile) / 10 px (≥ 768, `app.css:78`); **entre os três botões é sempre 8** (alvos distintos, não é um controle segmentado).
- **Hover do `← Campanhas`** (REV17-03): o delta sobe a especificidade para `.app-cab .app-cab__voltar:hover` (**0,3,0**, depois de `ds.css`) e vence `.ms-btn--terciario:hover:not(:disabled)` (0,3,0). Medido em hover real (Playwright) nos 2 temas: o fundo muda de `--cor-superficie-1` para `--cor-superficie-2` — `rgb(28,25,21)` → `rgb(38,34,28)` no escuro e `rgb(250,245,233)` → `rgb(255,252,244)` no claro — com texto `--cor-texto` (**13,01 / 17,14**); `fundoMudou: true` nos 28 quadros com campanha; prints `03-dossiers\prints\hover-voltar-1280--escuro.png` e `hover-voltar-1280--claro.png`.
- O `← Campanhas` continua sendo a saída para `/campanhas`; não muda de lugar nem de rótulo. Em 360 o alvo é 44×44; ≥ 768 mostra o texto.
- **Os 3 botões são os mesmos para mestre e jogador** (o texto do papel é que muda). **Campanha carregando/erro:** título `Campanha` (fallback) e papel **omitido** (`<small>` ausente — `telas\campanha-carregando.html`), botões presentes.
- **Ordem de foco medida:** `Pular para o conteúdo → ← Campanhas → tema → Ajuda → ⚙ → (banner) → «< Mesa» (se configurações) → sub-abas (1 Tab) → …`. No desktop as 5 abas ficam entre o header e o conteúdo (ordem atual do DOM, AC-013) — não foi alterada.
- **`aria-current`** vem de `location.pathname` (`rotaAtualPath()`): `?` em `/c/:id/ajuda`; ⚙ em `/c/:id/campanha`, `/convites`, `/ajustes`; **nunca** a prop `aba` — na Ajuda ela vale `campanha` e marcaria o ⚙ por engano (REV16-02).

## 3 · C70 · Barra de topo pública e de conta (`PublicShell`, `AuthShell`)

O botão de tema deixa de ser `ms-btn--terciario` e passa a ser o **mesmo `ms-topo-btn`** (`+ pub-tema` como gancho de margem):

```html
<!-- PublicShell (/campanhas): marca · [avatar] · tema -->
<button type="button" class="ms-topo-btn ms-topo-btn--tema pub-tema" data-btn-tema aria-label="Mudar para o tema claro" title="Tema escuro — toque para claro">…</button>
<!-- AuthShell (/conta): marca · tema (margin-left: auto) -->
```

| Shell | Alvos medidos | Tema |
|---|---|---|
| `Minhas campanhas` (`telas\minhas-campanhas.html`) | marca **97×44**, avatar `Sua conta` **44×44**, tema **44×44** | `--cor-texto-2` 8,85 / 9,77 |
| `Sua conta` (`telas\sua-conta.html`) | marca **98×44**, tema **44×44** | idem (9,60 no escuro medido no shell de conta) |

- Public/Auth **não** ganham `?` nem ⚙ (não há campanha aberta; DT-02/IB1 §2.3).
- O restante da barra (marca `Mestral`, avatar `.pub-cab__conta` círculo 44) fica como está.

## 4 · Matriz tela × controles (o que a UI mostra)

Legenda: ● visível · ◉ visível como destino atual (`aria-current="page"`) · — ausente. (Espelha TB-01…TB-10 de IB1 §2.4; a amostra de cada linha está em `telas\…`.)

| Tela / estado | Amostra | ← Campanhas | Tema | `?` | `⚙` | «< Mesa» |
|---|---|---|---|---|---|---|
| Mesa (aba) | `telas\mesa.html` | ● | ● | ● | ● | — |
| Ajuda | `telas\ajuda.html` | ● | ● | ◉ | ● | — (VoltarLink próprio = «Mesa») |
| Membros (mestre) | `telas\membros-mestre.html` | ● | ● | ● | ◉ | ● acima das sub-abas |
| Membros (jogador) | `telas\membros-jogador.html` | ● | ● | ● | ◉ | ● acima do kicker (sem sub-abas) |
| Convites (mestre) | `telas\convites.html` | ● | ● | ● | ◉ | ● acima das sub-abas |
| Ajustes (mestre) | `telas\ajustes.html` | ● | ● | ● | ◉ | ● acima das sub-abas |
| Sua conta | `telas\sua-conta.html` | — | ● | — | — | — |
| Minhas campanhas | `telas\minhas-campanhas.html` | — | ● | — | — | — |
| Campanha carregando | `telas\campanha-carregando.html` | ● | ● | ● | ● | — (não é configuração) |

- Nas configurações em **carregando/erro** o «< Mesa» também aparece (IB1 §3) — o mesmo bloco `.voltar-mesa` antes do retorno de carregando/erro de `Campanha.jsx` (IB4).

## SOURCES (NAVEGAÇÃO)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css` → C66, C67, C69, C70 (regras literais)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\medicoes.json` → `telas\*.views.*.escuro/claro` (geometria, contraste, foco, ordem)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\prints\catalogo-estados-botao-topo.png` → print 1:1 dos 5 estados (+ tema · escuro) nos 2 temas
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md` → matriz tela × papel e rótulos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx` → `BotaoTema` (16–30), `PublicShell` (32–50), `CampaignShell` (186–220)
