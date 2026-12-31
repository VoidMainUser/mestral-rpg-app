# 01 · Inventário do estado atual — cada ícone/botão do topo por tela (`app\web`, somente leitura)

> **Pergunta desta dimensão:** o que existe hoje no topo de cada tela, onde está o troca-tema, onde está o `⚙`, por que ele parece um sol, onde falta «< Mesa» e como a rolagem é montada?
> **Como ler:** `[V]` = lido no código (`arquivo:linha`); `[M]` = medido na sonda (`03-dossiers\02-sonda-rolagem-medicoes.md`); `[NV]` = não verificado.

## 1 · Os três shells que desenham o topo

Toda tela do app é renderizada por um de três shells. Não há um quarto cabeçalho.

| Shell | Onde é definido | Quem usa | Tem tema? | Tem `?` Ajuda? | Tem `⚙`? |
|---|---|---|---|---|---|
| **PublicShell** | `src\components\Shells.jsx:32–50` | Landing, Legais, Convites, Licença, **Campanhas**, Importar, 404 `[V]` | **Sim** — `<BotaoTema />` em `Shells.jsx:43` | não | não |
| **AuthShell** | `src\components\auth.jsx:8–49` | Entrar, Criar conta, Esqueci/Redefinir/Confirmar, **Trocar senha** (`Auth.jsx`), **Sua conta**, Definir senha, Excluir minha conta, Conta excluída (`Conta.jsx`) `[V]` | **Sim** — `<BotaoTema />` em `auth.jsx:24` | não | não |
| **CampaignShell** | `src\components\Shells.jsx:186–220` | Todas as rotas `/c/:id/*`: as 5 abas + Ajuda + Membros/Convites/Ajustes `[V]` | **NÃO** (só o segmented dentro da Ajuda) | **Sim** (`?`) | **Sim** (para mestre e jogador) |
| *Boot/esqueleto, splash, erro fatal* | `App.jsx:61–69, 187–192`; `main.jsx` (LimiteErro) | telas transitórias | não há cabeçalho | — | — |

**Conclusão de cobertura:** o botão de tema já existe em **todo o app fora do shell da campanha**; a ausência está exatamente no `CampaignShell` `[V]`. A exceção de carregamento/splash não tem topo (não há como trocar tema ali; aceitável, não é tela).

## 2 · O `BotaoTema` atual (o que «Sua conta» mostra)

`Shells.jsx:16–30` — um `<button type="button">`:

| Aspecto | Hoje | Linha |
|---|---|---|
| Ícone | `Icon n={claro ? 'sol' : 'lua'}` → mostra o **tema atual** | `Shells.jsx:27` |
| Classe | `ms-btn ms-btn--terciario ms-btn--icone pub-tema` | `Shells.jsx:22` |
| `aria-label` | `claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'` (ação) | `Shells.jsx:24` |
| `title` | `claro ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro'` | `Shells.jsx:25` |
| Ação | `setTema(definirTema(claro ? 'escuro' : 'claro'))`; estado local só do botão | `Shells.jsx:23` |
| `aria-pressed` | **não existe** | — |
| Largura/altura | `ms-btn` mín. 44 + `.pub-tema{flex:none;margin-left:4px}` (`app.css:469`); em `AuthShell` `.ms-auth-topo .pub-tema{margin-left:auto;color:var(--cor-texto-2)}` (`auth.css:43`) | `[V][NV]` alvo exato medido no IB2 |

O tema em si (`src\theme.js`): `mestral.tema` em `localStorage`; `aplicarTema` põe/remove `data-tema="claro"` no `<html>` e atualiza `meta[name=theme-color]` (`theme.js:12–21`); `definirTema` grava, aplica e adiciona `html.tema-trocando` por 320 ms (`theme.js:23–30`); `temaAtual()` lê o atributo (`theme.js:32–34`). Script `/tema.js` no `<head>` (`index.html:41`) aplica antes do paint `[V]`.

**Segundo controle de tema (dentro da Ajuda):** `Ajuda.jsx:56–59` — segmented `.ms-tema` com dois `<button>` «Escuro» (lua) e «Claro» (sol), `role="group" aria-label="Aparência: Escuro (padrão) ou Claro"`, `aria-pressed` em cada um; estado é **local da Ajuda** (`Ajuda.jsx:17,26–30`), não compartilhado com `BotaoTema`; `trocar()` dispara toast e atualiza `tema-status` (`Ajuda.jsx:26–30, 60`) `[V]`. Hoje não há como eles coexistirem na mesma tela (o shell de campanha não tem `BotaoTema`); **quando o IB4 puser o botão no cabeçalho, os dois vão coexistir na Ajuda e precisam de sincronia** (ver `02-taxonomia…` §4.4).

## 3 · O cabeçalho da campanha (CampaignShell) — botão por botão

`Shells.jsx:194–208` (render dentro de `.app` > `header.app-cab`):

| Ordem | Elemento | Destino | Ícone / sprite | Texto visível | Nome acessível | Linha |
|---|---|---|---|---|---|---|
| 1 | Voltar | `/campanhas` | `seta-esquerda` (`#i-seta-esquerda`, `index.html:61`) | «Campanhas» **só ≥ 768 px** (`.app-cab__voltar-t{display:none}` em `app.css:55`, `display:inline` em `app.css:79`) | `aria-label="Voltar para Campanhas"` | `Shells.jsx:195–197` |
| 2 | Título | — | — | nome da campanha (ou «Campanha») + `<small>` «Mestre»/«Jogador» | texto | `Shells.jsx:198–201` |
| 3 | Ajuda | `/c/:id/ajuda` | `ajuda` (`#i-ajuda`, `index.html:62`: círculo + `?`) | — | `aria-label="Ajuda"` | `Shells.jsx:202–204` |
| 4 | Campanha (⚙) | `/c/:id/campanha` | `engrenagem` (`#i-engrenagem`, `index.html:63`) | — | `aria-label="Campanha"` | `Shells.jsx:205–207` |
| — | Tema | — | — | — | **não existe** | — |

- Os dois ícones usam `ms-btn ms-btn--secundario ms-btn--icone`, sem `title` e sem `aria-current`.
- O bloco de abas desktop (`AbasDesktop`, `Shells.jsx:73–95`) tem 5 abas (`ABAS`, `Shells.jsx:52–58`): Mesa, Ficha, Combate, Caderno, Biblioteca; **Ajuda e Campanha não são abas** (rotas em `router.js:24–25`; `ABAS` do router `router.js:28` só para casar rota).
- No celular as abas são o dock inferior (`DockCelular`, `Shells.jsx:97–117`); no desktop, a barra de abas fica acima do conteúdo (`Shells.jsx:209`).
- O `CampaignShell` não distingue mestre e jogador nos botões: `?` e `⚙` aparecem para os dois (DM-02 confirmada); o `papel` só muda o texto `<small>` `[V]`.

### 3.1 · Por que o `⚙` «parece um sol»

Os dois símbolos usam **a mesma gramática**: círculo `r=4` + 8 traços radiais retos, mudando só o comprimento/posição dos traços.

| Símbolo | `index.html` | Geometria literal |
|---|---|---|
| `#i-engrenagem` | `:63` | `<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>` (círculo r=4) + `<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>` — raios de r=9 a r=6 |
| `#i-sol` | `:69` | `<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>` (o **mesmo** círculo r=4) + `<path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>` — raios de r=9,5 a r=7 |

`[V]` literal em `index.html:63,69`; `[M]` print `03-dossiers\icones-topo-atuais-2x.png`: em 20 e 24 px os dois são praticamente o mesmo glifo (círculo + 8 raios). O ícone vira um «sol de raios curtos». O `?` (`#i-ajuda`, `index.html:62`) é um círculo com interrogação legível `[M]`; a lua (`#i-lua`, `index.html:70`) é um crescente inequívoco `[M]`. O sprite inteiro tem 35 símbolos (`index.html:46–80`); `#i-engrenagem` só é usado em `Shells.jsx:206`; `#i-sol`/`#i-lua` só em `BotaoTema` (`Shells.jsx:27`) e no segmented da Ajuda (`Ajuda.jsx:57–58`); `#i-ajuda` em `Shells.jsx:203` `[V]`.

**Outros fatores que colaboram para a confusão:**
- Os dois botões são vizinhos, do mesmo tamanho e do mesmo estilo (`.ms-btn--secundario.ms-btn--icone`), sem `title` — a única diferença visual é o desenho.
- O nome acessível do `⚙` é **«Campanha»** (substantivo, a seção), não «Configurações» — não ajuda nem quem ouve.
- Na tela da campanha não há sol/lua em lugar nenhum; o `?` é o único ícone «redondo» além do falso-engrenagem, e o dono o leu como troca-tema `[V]` (o relato).

## 4 · Telas de configuração (Membros, Convites, Ajustes) e o «< Mesa»

| Tela / rota | Render | Sub-abas (`SubCampanha`, `Campanha.jsx:35–44`) | Existe «< Mesa» / `VoltarLink`? |
|---|---|---|---|
| Membros mestre `/c/:id/campanha` | `Campanha.jsx:225–340` (`<SubCampanha ativo="membros" />` em `:226`) | sim: Membros · Convites · Ajustes | **Não** `[V]` |
| Membros jogador `/c/:id/campanha` | `Campanha.jsx:225–340` (`{gm ? <SubCampanha…> : null}` em `:226`) | **não** (sem abas) | **Não** `[V]` |
| Membros carregando/erro | `Campanha.jsx:209–217` | sim (loading/erro) | **Não** `[V]` |
| Convites `/c/:id/campanha/convites` | `Campanha.jsx:537–667` (`SubCampanha` em `:541`, loading em `:537`) | sim | **Não** `[V]` |
| Ajustes `/c/:id/campanha/ajustes` | `Campanha.jsx:683–782` (`SubCampanha` em `:686, :693, :741`) | sim | **Não** `[V]` |
| Ajuda `/c/:id/ajuda` | `Ajuda.jsx:46–134` | não (é seção da Ajuda) | **Sim** — `VoltarLink` para `/c/:cid/:origem`, texto = nome da aba de origem (`Ajuda.jsx:18–21, 48`); por padrão «Mesa». Com origem `campanha` (configurações): texto «Mesa» mas `href` `/c/:cid/campanha` — texto e destino divergem `[V]` (REV16-01) |

- As sub-abas são `SubAbas` (`components\ui.jsx:146–180`): `role="tablist"` + `<a role="tab" aria-selected>` com setas/Home/End; ficam dentro de `.app-subabas` (`app.css:72–75`, sticky `top:0` no celular dentro de `.app-corpo`).
- `Membros` para o jogador **não desenha sub-abas** (confirmado `[V]`, linha 226) — o jogador chega pelo `⚙`, só lê a lista e tem o bloco «Sair da campanha» (M1/CM-04).
- A guarda de rota continua mandando jogador que digita `/campanha/convites` ou `/ajustes` de volta para a Mesa (`router.js:165–177`) `[V]`.
- A `Ajuda` guarda a origem em `sessionStorage` (`App.jsx:178–180`) com o valor de `rota.aba`; quando a origem é `campanha` (configurações), `ABAS.find(a => a.id === 'campanha')` não acha e o **texto** cai em «Mesa» (`Ajuda.jsx:21`), mas o `href` continua `'/c/' + cid + '/campanha'` (`Ajuda.jsx:48`) → hoje o único «< Mesa» que existe aparece com texto «Mesa» e **destino errado** (`/campanha`, não `/mesa`) `[V]`; corrigir normalizando a origem (REV16-01/TO-19).
- A `Ajuda` tem o bloco «Este dispositivo → Aparência» com o segmented (`Ajuda.jsx:53–61`) e uma nota em Ajustes que diz que o tema não é ajuste de campanha (`Campanha.jsx:769`) `[V]` — continua verdadeiro (o botão do topo é do aparelho, não da campanha).

## 5 · Tela «Sua conta» (`/conta`) e as demais

| Tela | Shell | Topo (esquerda → direita) | Tema? | Fonte |
|---|---|---|---|---|
| Sua conta `/conta` | AuthShell | marca «Mestral» (link `/`) · `BotaoTema` | **Sim** | `Conta.jsx:73`; `auth.jsx:19–25` |
| Filhas (`/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`, `/trocar-senha`) | AuthShell | idem | **Sim** | `Conta.jsx:243, 403, 507, 689`; `Auth.jsx:782` |
| Auth (entrar/criar/recuperar/confirmar/redefinir) | AuthShell | idem | **Sim** | `Auth.jsx` (35 usos de `AuthShell`) |
| Minhas campanhas `/campanhas` | PublicShell | marca · **avatar** (`aria-label="Sua conta: {nome}"`, `Publicas.jsx:480–484`) · `BotaoTema` | **Sim** | `Publicas.jsx:576`; `Shells.jsx:41–43` |
| Landing, legais, convite, importar, 404 | PublicShell | marca · `BotaoTema` | **Sim** | `Landing.jsx:18`; `Legais.jsx:20–60`; `Publicas.jsx:25–377, 610–686` |
| Ajuda | CampaignShell + `VoltarLink` | `←` · «Campanha» · «Mestre/Jogador» · `?` · `⚙` + segmented dentro do conteúdo | **Só dentro do conteúdo** | `Ajuda.jsx:48, 53–61` |
| Shell da campanha (5 abas, Membros/Convites/Ajustes) | CampaignShell | `←` · nome · «Mestre/Jogador» · `?` · `⚙` | **Não** | `Shells.jsx:194–208` |

- Em `/conta`, o primeiro conteúdo é `BackLink` «Minhas campanhas» (`Conta.jsx:73` via `antes`) — o padrão de voltar de tela de segundo nível é seta + texto, como a Ajuda (`VoltarLink`, `Shells.jsx:239–245`: `class="voltar-link"`, ícone 18 + texto, alvo ≥ 44 em `app.css:157`).
- A lista de campanhas (`Campanhas`, `Publicas.jsx:403–606`) tem `direita` = avatar que faz `scrollIntoView` até o cartão da conta (`Publicas.jsx:480–484`) e o cartão da conta com link «Sua conta» (`Publicas.jsx:585`) — nada relacionado a `⚙`.

## 6 · O que a rolagem faz hoje (hipótese do IB1; confirmação é do IB5)

**Cadeia de altura:** `html,body{height:100%}` (`app.css:6`), `body{display:flex;flex-direction:column;overflow:hidden;height:var(--vvh,100dvh)}` (`app.css:8–15`), `body>#app{flex:1 1 0;min-height:0;display:flex;flex-direction:column}` (`app.css:14`), `.app{flex:1 1 0;min-height:0;height:100%;display:flex;flex-direction:column}` (`app.css:33`).

| Shell / região | Regra de rolagem | Rola? |
|---|---|---|
| PublicShell `.pub-corpo` | `flex:1 1 0; min-height:0; overflow-y:auto` (`app.css:42`) | **Sim** (é o padrão correto já usado) |
| CampaignShell `.app-corpo` | `flex:1 1 0; min-height:0; overflow-y:auto; overflow-x:hidden` (`app.css:64–67`) | **Sim** |
| Mesa `.app-corpo.mesa-corpo` | `overflow:hidden; display:flex; flex-direction:column` (`app.css:91`) e `.mesa-feed{flex:1 1 0;min-height:0;overflow-y:auto}` (`app.css:102`) | **Sim, pelo feed** (intencional: compositor e dock fixos) |
| **AuthShell `.ms-auth` / `.ms-auth__principal`** | `.ms-auth{display:flex;flex-direction:column;min-height:100dvh}` (`auth.css:34`) — **sem `flex:1 1 0`, sem `min-height:0`, sem `overflow-y`**; `.ms-auth__principal{flex:1 1 auto;padding}` (`auth.css:44`) — **sem rolagem** | **NÃO**: o conteúdo cresce (min-height não limita), o `body` recorta com `overflow:hidden` e nenhum ancestral tem `overflow-y:auto` |

**Medição `[M]`** (sonda com o CSS real e o DOM do AuthShell, 12 blocos; detalhe em `03-dossiers\02-sonda-rolagem-medicoes.md`):

| Viewport | `.ms-auth` client/scroll | `documentElement` scrollHeight | `window.scrollY` | `body.scrollTop` | `.ms-auth.scrollTop` | Último bloco visível? |
|---|---|---|---|---|---|---|
| 360×800 hoje | 800 / 1577 | 1577 | **0** | **0** | **0** | não (bottom 1561 > 800) |
| 360×800 corrigido (`.ms-auth` flex + `__principal` overflow) | 800 / 1577 (`__principal` 744 / 1521) | 800 | 0 | 0 | 0 (rola `__principal`: 777) | **sim** |
| 1280×720 hoje | 720 / 1386 | 1386 | **0** | **0** | **0** | não (bottom 1353 > 720) |
| 1280×720 corrigido | 720 / 1386 (`__principal` 664 / 1330) | 720 | 0 | 0 | 0 (rola `__principal`: 666) | **sim** |

Consequência: em `/conta` (AuthShell, `Conta.jsx:73`, com conteúdo que estoure a altura — blocos até «Excluir minha conta» e rodapé) o dedo/roda **não rola**: o `html` reporta transbordo (1577 px), mas o `body{overflow:hidden}` recorta e **nenhum** container tem `overflow-y:auto` — o bloco de perigo e o rodapé ficam inalcançáveis no aparelho, e a tela «parece que dá para rolar e não dá», exatamente o relato. (Com conteúdo curto que caiba em 800 px, o defeito não aparece — por isso o dono só o viu em `/conta`.)

**Nota lateral (para o IB5 confirmar):** `App.jsx:162–165` zera `window.scrollTo(0,0)` e reancora `#feed-mesa` a cada `path`, mas **não** zera `scrollTop` de `.app-corpo` / `.pub-corpo` / `.ms-auth__principal`. Em troca de aba dentro do mesmo `CampaignShell` (mesmo DOM), a rolagem pode persistir de uma aba para outra `[V]` (não medido nesta sonda — hipótese a testar).

## 7 · Estado do cabeçalho durante carregamento/erro

- `CampaignShell` usa `const gm = camp.gm` e `const papel = gm ? 'Mestre' : 'Jogador'` (`Shells.jsx:189–190`); em `CampaignContext`, `papel = membros.find(...)?.role || null` e `gm = papel === 'gm'` (`CampaignContext.jsx:55–60`). Enquanto `carregando` é `true` (estado inicial `CampaignContext.jsx:40`), `papel` é `null` → `gm` é `false` → **um mestre vê «Jogador» no cabeçalho** até os dados chegarem; em erro sem cache, fica «Jogador» `[V]`.
- O nome cai para «Campanha» quando `campanha` ainda é `null` (`Shells.jsx:199`) `[V]`.
- `Banners` (offline, limite, reconectando, nova versão, arquivada) ficam entre o cabeçalho e o `<main>` (`Shells.jsx:210–212`), dentro de `.app-banners{flex:none}` (`app.css:60–63`) `[V]`.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\01-fontes-lidas.md
 -> Lista completa de fontes e linhas que sustentam este inventário

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\02-sonda-rolagem-medicoes.md
 -> Medições da sonda de rolagem (seção 6) e limites

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\03-sprite-e-codigo-bruto.md
 -> Trechos literais do sprite, CampaignShell, BotaoTema e AuthShell

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\icones-topo-atuais-2x.png
 -> Print dos ícones atuais lado a lado (engrenagem × sol)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> O que fazer com esse inventário: taxonomia, barra padrão, «< Mesa», tema
```
