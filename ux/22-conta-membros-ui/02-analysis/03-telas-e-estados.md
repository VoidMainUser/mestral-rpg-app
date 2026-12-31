# 03 · Telas e estados — CM-01…CM-05 e CM-OG (64 estados × 2 viewports = 128 quadros)

- **Card:** M2 (ajustes FIX7 da revisão R6) · **Data:** 2026-12-30 · **Copy:** M1 `03-copy-pt-br.md` pós-FIX6 (não reescrita) · **Catálogo:** `index.html` §4/§4b · **Amostras vivas:** `telas\*.html`.
- **Viewports:** 360×800 (primeiro) e 1280×720; **temas:** escuro (padrão) e claro (tokens). Cada quadro do catálogo tem alternador de tema; medição varre os 128 nos 2 temas.

## 1 · Matriz de estados (quadros do catálogo)

| Tela | Rota | Viewport | Estados (id do quadro = `fr-<tela>-<estado>-<vp>`) | Total |
|---|---|---|---|---|
| **CM-01** | `/conta` | 360, 1280 | `padrao` (senha+Google) · `so-google` ([Definir senha]) · `so-google-sem` (DM-03 não: só texto) · `so-senha` · `sair-fila` (grupo inline «Confirmar saída», 2 itens) · `erro-sair` (alerta «Não foi possível sair agora. Nada mudou. Tente de novo.» no bloco «Sair» + [Tentar de novo]; **não** é o erro de carga) · `sucesso` (banner «Senha criada…») · `carregando` (esqueleto + `role=status` «Carregando sua conta») · `erro` · `offline` · `erro-429` · `longos` (nome 80, e-mail 254) | 12 |
| **CM-02** | `/conta/definir-senha` | 360, 1280 | `padrao` · `vazio` («Digite uma senha.») · `curta` («A senha precisa de pelo menos 10 caracteres.») · `enviando` («Salvando…» + `aria-busy`) · `ja-tem-senha` (sem campos, [Ir para Trocar senha]) · `erro-429` · `erro-5xx` · `offline` · `carregando` · `longos` (nome 80 no kicker) | 10 |
| **CM-03** | `/c/:id/campanha` (mestre) | 360, 1280 | `padrao` (4 membros) · `confirmar-remover` (Marina, 1 personagem) · `confirmar-remover-2p` (Bia, 2 personagens) · `confirmar-remover-3p` (Bia, 3 personagens: «e mais 1») · `arquivada` (selo «Arquivada» na meta e nas linhas, DM-07 ramo (a)) · `arquivada-confirmar` (selo «Arquivada» no topo da confirmação de remover) · `removendo` · `erro-remover-404` · `erro-remover-5xx` · `confirmar-transferir` · `transferir-marcado` (checkbox marcada) · `transferindo` · `erro-transferir-403` · `erro-transferir-offline` · `sucesso-remover` (1 personagem: «O personagem fica na mesa.») · `sucesso-remover-2p` («Os personagens ficam na mesa.») · `sucesso-remover-0p` (só «{nome} não está mais na mesa.») · `vazio` (0 jogadores) · `mestre-unico` (vazio + [Abrir Ajustes]) · `carregando` (5 linhas) · `erro-carga` · `offline` (ações `disabled`) · `erro-429` · `longos` (nome 80, mesa 120) | 24 |
| **CM-04** | `/c/:id/campanha` (jogador) | 360, 1280 | `padrao` · `confirmando` · `confirmando-3p` (3 personagens: «e mais 1») · `arquivada` (selo «Arquivada» na meta e nas linhas) · `saindo` («Saindo…») · `erro-409` (virou mestre → relê) · `erro-429` · `erro-5xx` · `offline` · `carregando` · `erro-carga` | 11 |
| **CM-05** | `/entrar?motivo=sessao` | 360, 1280 | `padrao` (aviso + `voltar` + `perdidos=2`) · `so-aviso` (sem `voltar`/`perdidos`) · `perdidos-1` (singular) · `voltar-convite` ([Voltar ao convite]) · `credencial` (`401 invalid_credentials` = erro de campo, **sem** aviso de sessão) · `offline` (campos preservados) · `erro-429` | 7 |
| **CM-OG** | `og\mestral-rpg-1200x630.png` | 1200×630 | peça única (escura) + prévias 300×157 e recorte 1:1 (catálogo §4b e C65) | — |

> Nomes de API/status não aparecem em texto visível; os ids acima são só do catálogo/medição (ver a lista de proibições de M1 `03` §6).

## 2 · O que cada tela é, em uma frase

- **CM-01** «minha identidade, meu e-mail (só leitura), como eu entro, a senha, sair e — no fim — apagar a conta».
- **CM-02** «minha conta entra pelo Google; quero criar uma senha para também entrar com e-mail e senha».
- **CM-03** «quem está na mesa; eu tiro alguém; eu passo o papel de mestre; e eu não saio sozinho».
- **CM-04** «quem está na mesa e como eu saio dela sabendo o que fica».
- **CM-05** «sua sessão expirou; entre de novo e você volta para onde estava».
- **CM-OG** «o cartão que aparece quando alguém compartilha o Mestral: símbolo + nome».

## 3 · Estruturas (resumo dos ASCII de M1 `04` §2, já realizados)

### CM-01 `/conta` — 360 (coluna única) / 1280 (2 colunas, grade ≥ 900 px)

```
360                                          1280 (cartão 980 px)
pub-cab (56)                                 pub-cab (56)
[← Minhas campanhas]                         ┌ cartão ─────────────────────────────────────────┐
Sua conta (kicker) · Sua conta (h1, foco)    │ marca · [← Minhas campanhas]                    │
(L) Léo Andrade                              │ ┌ col.1 (.9fr) ──────┐ ┌ col.2 (1.1fr) ───────┐ │
Seu e-mail                                   │ │ kicker · h1        │ │ Como você entra      │ │
leo.andrade@exemplo.com.br  (mono, sem caixa)│ │ (L) Léo Andrade    │ │ Senha · [Trocar]     │ │
Ainda não dá para trocar o e-mail aqui.      │ │ Seu e-mail         │ │ Sair · [Sair]        │ │
Como você entra                              │ │  leo.andrade@…     │ │                      │ │
Você entra com e-mail e senha e com o Google.│ │  Ainda não dá…     │ │                      │ │
Senha                                        │ └────────────────────┘ └──────────────────────┘ │
Para trocar a sua senha, confirme a atual…   │ ─────────────────────────────────────────────── │
[ Trocar senha ] (sec 48)                    │ ⚠ Excluir minha conta                        h2 │
Sair                                         │ Apaga sua conta… Não tem volta.                 │
Você sai neste aparelho…                     │ [ Excluir minha conta ] (destrutivo 48, auto)   │
[ Sair ] (sec 48)                            │ Antes de confirmar, mostramos…                  │
════════ perigo (fim) ════════               │ Privacidade: Política · Termos                  │
⚠ Excluir minha conta                        └─────────────────────────────────────────────────┘
Apaga sua conta… Não tem volta.
[ Excluir minha conta ] (destrutivo 48)
Antes de confirmar…
Privacidade: Política de Privacidade · Termos de Serviço
```

- O perigo **nunca** aparece na 1ª dobra em 360 (`[Sair]` já começa depois de ~y 760; em 360 a página rola) e nunca na coluna 1 em 1280.
- A confirmação de sair (`.ms-memb-conf--destrutivo`, `role=group`, «Confirmar saída») substitui o botão [Sair] dentro da seção «Sair» quando há fila (N=1 usa o singular).
- **Erro ao sair** (`erro-sair`, pós-REV6-02 do FIX6): quando o `POST /logout` falha (rede/`5xx`), a tela **não** sai e **não** limpa nada — o bloco «Sair» mostra `role="alert"` «Não foi possível sair agora. Nada mudou. Tente de novo.» + [Tentar de novo], e o [Sair] continua disponível. É distinto do erro de carga (`erro`) e do offline (`offline`).
- Estados `carregando`/`erro`/`offline`/`erro-429` **mantêm o `h1`** e o `[← Minhas campanhas]`; só o corpo muda (esqueleto ou alerta + [Tentar de novo]).

### CM-02 `/conta/definir-senha` — cartão 600 px (360 e 1280)

`marca · [← Sua conta] · kicker «Sua conta · Léo Andrade» · h1 «Definir senha» · apoio · [alerta se erro geral] · campo Nova senha (C26: `autocomplete="new-password"`, `minlength=10`, `maxlength=200`, `enterkeyhint="send"`, [Mostrar] `aria-pressed`) + dica «Pelo menos 10 caracteres. Pode ser uma frase.» + erro inline · [Salvar senha] primário 48 (bloco)`. Estado `ja-tem-senha` troca o formulário por texto + [Ir para Trocar senha] (sem campos). `carregando` mantém kicker + h1.

### CM-03 / CM-04 — shell da campanha (C42) + Membros

```
360 (CM-03 mestre)                                 1280
[← Campanhas]  Crônicas do Vale / Mestre  [?]      [← Campanhas]  Crônicas do Vale  Mestre            [?]
⚙ Campanha   [Membros | Convites | Ajustes]        ⚙ Campanha   [Membros | Convites | Ajustes]
CAMPANHA · MEMBROS                                  CAMPANHA · MEMBROS
Membros  (h1)                                       Membros  (h1)
4 membros · 1 mestre · 3 jogadores                  4 membros · 1 mestre · 3 jogadores
[ Ir para Convites ] (sec 48)                       (nome/meta/personagens)         [Transferir mestre] [Remover]
┌ (L) Léo Andrade (você)            Mestre ┐        (linhas com ações à direita)
│ Mestre · desde 12/12/2026                │
├ (M) Marina Costa                         ┤
│ Jogador · desde 14/12/2026               │
│ Personagem: Lira                         │
│ [ Transferir mestre ]  [ Remover ]       │
├ (R) Rui Alves …                          ┤
├ (B) Bia Nunes … Personagens: Tomo e Yara ┤
════════════════════════════════════════════        (mesma sequência, ações à direita)
Sair da mesa  (h2)
Você é o mestre desta mesa. Para sair, primeiro transfira o papel de mestre — toque em
«Transferir mestre» ao lado do nome de quem fica no seu lugar.
```

- No **jogador (CM-04)** não há sub-abas, nem [Ir para Convites], nem ações nas linhas; o bloco final é «Sair da campanha» com a consequência, a nota «Você continua com a sua conta — isto só sai desta mesa.» e [Sair da campanha] (contorno 48).
- **Confirmação de remover/transferir:** grupo C62 **dentro do `<li>`**, no lugar dos botões da linha; o resto da lista não se move. Em 1280 o grupo ocupa a linha inteira.
- **Campanha arquivada (DM-07, ramo (a) — default de M1):** as regras são as mesmas da mesa ativa (remover/transferir/sair com os mesmos literais); o selo «Arquivada» aparece **na meta** da cabeça («… · Arquivada») — palavra, nunca só cor — e **no topo de cada confirmação** (`.ms-papel--arquivada` dentro de C62). O ramo (b) (congelar com `409`) segue como copy de contingência de M1 `03` §3 — não desenhado aqui (a decisão é do dono; sem resposta vale (a)).
- **Vazio** (0 jogadores): cartão com `i-grupo` + «Convide seus jogadores para a mesa» + texto do convite por e-mail + [Ir para Convites] primário 48; abaixo, o bloco «Sair da mesa» de mestre único com [Abrir Ajustes].
- **Mestre único:** linha só do mestre + vazio + bloco com [Abrir Ajustes].
- **Offline:** banner `--aviso` no topo; linhas com `disabled` em todos os botões; o link [Ir para Convites] com `aria-disabled="true"`; bloco «Sair da mesa» intacto.

### CM-05 `/entrar?motivo=sessao` — AV-01 + C64

```
360                                         1280
pub-cab (marca + tema)                      pub-cab
MESTRAL · D&D 5E 2024                       (cartão 440, centralizado)
Entrar na mesa  (h1, foco)                  [marca]
┌ ⓘ Sua sessão expirou.          role=status │ MESTRAL · D&D 5E 2024
│   Entre de novo para continuar.            │ Entrar na mesa
│   Depois de entrar, você volta para onde…  │ ┌ ⓘ Sua sessão expirou. … ┐
│   Você tinha 2 itens ainda não enviados…   │ │ …                         │
└────────────────────────────────────────────┘ └───────────────────────────┘
[ Continuar com o Google ] 48                [ Continuar com o Google ]
── ou entre com e-mail e senha ──            ── ou entre com e-mail e senha ──
E-mail  [_____________________]              E-mail [__________] Senha [______][Mostrar]
Senha   [________________] [Mostrar]         [ Entrar ] (primário 48)
[ Entrar ] primário 48                       Esqueci minha senha · Criar conta
Esqueci minha senha · Criar conta            Licença e créditos
(Voltar ao convite — só se `voltar` de convite)
```

- `voltar`/`perdidos` são linhas extras opcionais do aviso; `voltar` inválido é descartado pelo U5 (sem a linha «volta para onde estava»).
- O aviso é `role="status"`; **não** há `role="alert"` nem toast nessa tela quando veio de sessão expirada. No estado `credencial` o alerta é C28 (`role="alert"`, `tabindex="-1"`) e o aviso de sessão **não** aparece.

## 4 · Dobra e altura (medidas `[V]`)

**360×800 — topo do `h1` e do primeiro bloco/ação (px a partir do topo da tela):**

| Tela · estado | h1 | 1º bloco/ação | Observação |
|---|---|---|---|
| CM-01 · padrão | 156 | 72 ([← Minhas campanhas]) | h1 + e-mail + «Como você entra» acima da dobra; [Sair] e perigo abaixo |
| CM-01 · só-Google | 156 | 72 | [Definir senha] no bloco Senha |
| CM-01 · erro | 156 | 72 | alerta + [Tentar de novo] |
| CM-02 · padrão | 156 | 72 ([← Sua conta]) | h1 + campo + [Salvar senha] na dobra |
| CM-03 · padrão | 169 | 244 ([Ir para Convites]) | h1 + 1ª linha + ações na linha do jogador |
| CM-03 · confirmar-remover | 169 | 244 | grupo inline na linha da Marina |
| CM-03 · mestre único | 169 | 545 ([Ir para Convites] do vazio) | bloco «Sair da mesa» + [Abrir Ajustes] depois |
| CM-03 · carregando | 169 | — | esqueleto de 5 linhas |
| CM-04 · padrão | 125 | 853 ([Sair da campanha]) | h1 + lista somente leitura |
| CM-04 · confirmando | 125 | — | confirmação inline no bloco final |
| CM-05 · padrão | 96 | 318 ([Continuar com o Google]) | h1 + aviso (`role=status`) + Google |
| CM-05 · credencial | 96 | 242 | 401 do login = erro de campo; sem aviso de sessão |

**Rolagem interna em 360×800:** 39 dos 64 estados rolam (listas de 4 membros, confirmações abertas, formulário de AV-01 com aviso). **Nenhum** tem rolagem horizontal.

**1280×720 — altura real da tela (px):** CM-02 cabe em todos os estados (720). CM-01: padrão **788**, só-Google 811, só-Google sem botão 732, só-Senha 788, sair-fila 891, erro-sair 901, sucesso 849, longos 836, carregando/erro/offline/429 720. CM-03: padrão 792, arquivada 792, arquivada-confirmar 1 090, vazio 720, carregando 720, erro-carga 720, mestre único 800, sucesso-remover (1 pers.) 755, sucesso-remover-2p 755, sucesso-remover-0p 774, com confirmação aberta 1 054–1 188. CM-04: padrão 809, arquivada 809, confirmando-3p 1 037. CM-05: padrão 823, só-aviso 753. Em CM-01 padrão, **tudo que importa (h1, e-mail, como entra, senha, sair, o bloco de perigo inteiro até a nota) fica dentro dos 720 px**; só o rodapé legal passa (rola 68 px). Em CM-03/04 o cartão «Sair» fica abaixo da dobra — desejado.

## 5 · Foco, ordem de Tab e `aria` (verificado nas amostras vivas `[V]`)

- **Foco inicial:** sempre o `h1` (`tabindex="-1"`), inclusive em carregando/erro. Nunca um campo; nunca o bloco de perigo. `[V]` `conta.html`, `membros-mestre.html`, `membros-jogador.html`, `conta-definir-senha.html`, `entrar-sessao.html` abrem com `activeElement = h1`.
- **CM-01 (ordem):** marca → tema → [← Minhas campanhas] → [Trocar senha]/[Definir senha] → [Sair] → [Excluir minha conta] → [Política de Privacidade] → [Termos de Serviço]. DOM = ordem visual. No estado `sair-fila`, `role="group"` → [Cancelar] (foco) → [Sair mesmo assim]; `Esc` fecha e devolve o foco a [Sair] `[V]`.
- **CM-02:** marca → tema → [← Sua conta] → Nova senha → [Mostrar] (alterna `type` e `aria-pressed`, texto «Mostrar»/«Ocultar») → [Salvar senha]. Enter no campo envia; vazio → «Digite uma senha.» + `aria-invalid` + foco no campo; curta → «A senha precisa de pelo menos 10 caracteres.»; válida → `aria-busy` + «Salvando…» e depois banner de sucesso + foco no `h1` `[V]`.
- **CM-03:** marca → [?] → sub-abas → [Ir para Convites] → linha do mestre (sem botões) → linhas dos jogadores ([Transferir mestre] → [Remover]) → [Abrir Ajustes] (se único). Com o grupo aberto: **foco em [Cancelar]**; Tab → ação; `Esc` fecha e devolve o foco a [Remover Marina Costa da mesa] `[V]`. No **painel de transferir**, com foco em [Cancelar]: `Tab` → [Transferir mestre], `Shift+Tab` → checkbox «Sair da mesa depois de transferir» (ajuda em `aria-describedby`), do checkbox `Tab` → [Cancelar] — sequência exercitada no `medir.mjs` (`foco.passos.mestre.tabSeq.ok = true`) `[V]`. Confirmar remove → linha some, `role="status"` **«Marina Costa não está mais na mesa. O personagem fica na mesa.»** (pós-FIX6: sem «foi removido», sem pronome; 2+ personagens → «Os personagens ficam na mesa.») e foco no `h1` `[V]`. Transferir (sem sair) → status «Agora Bia Nunes é o mestre desta mesa. Você passou a jogador.», **sub-abas somem**, as ações de mestre somem, Bia ganha o selo `Mestre`, o cabeçalho passa a «Jogador», o bloco vira «Sair da campanha» e o foco vai ao `h1` `[V]` (a amostra viva faz a transição completa).
- **CM-04:** marca → [?] → [Sair da campanha] (primeiro controle do conteúdo; não é foco inicial). Confirmar → `Esc` → fecha; confirmar → «Você saiu de «Crônicas do Vale».» + foco no `h1` `[V]`.
- **CM-05:** como AV-01 (U1); o aviso não é foco; `activeElement = h1` `[V]`.

## 6 · Amostras vivas (`telas\*.html`) — o que é interativo

| Arquivo | Tela | Interação real na amostra |
|---|---|---|
| `conta.html` | CM-01 | `?tema=claro`; [Sair] abre a confirmação inline (foco em Cancelar), `Esc` fecha e devolve o foco; `?fila=1` abre já confirmando |
| `conta-definir-senha.html` | CM-02 | [Mostrar]; submit vazio/curta → erro inline + `aria-invalid` + foco; válida → «Salvando…» + banner «Senha criada…» + foco no `h1` |
| `membros-mestre.html` | CM-03 | lista renderizada de estado; [Remover]/[Transferir mestre] abrem o grupo na linha (foco em Cancelar); `Esc`; confirmar remover remove a linha + status + foco no `h1`; confirmar transferir vira a tela para a visão jogador (sub-abas somem, ações somem, selo muda) |
| `membros-jogador.html` | CM-04 | [Sair da campanha] abre o grupo no bloco (foco em Cancelar); `Esc`; confirmar → status + foco no `h1` |
| `entrar-sessao.html` | CM-05 | [Mostrar]; aviso `role="status"`; foco no `h1` |

O que **não** é simulado: rede, `401`/`409` reais, `scrollIntoView` e destinos de rota (os textos de status indicam «(Destino: /campanhas)»).

## 7 · CM-OG — cartão 1200×630

Fonte `og\og-1200x630.html`; exportado por `medir.mjs` em `og\mestral-rpg-1200x630.png`; visto no catálogo em 600×315 (½), 300×157 (¼) e no recorte 1:1 central (630×630 a ½). Números completos em `04-contraste-alvos-medicoes.md` §4.

## SOURCES (NAVEGAÇÃO — ANÁLISE)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md` → estruturas ASCII, foco, alvos e aria pedidos por M1
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\02-fluxos-e-estados.md` → F-01…F-12 e matrizes de estado
- `ux\22-conta-membros-ui\index.html` → os 128 quadros e os estados ao vivo do catálogo
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\telas\conta.html` → amostra viva de CM-01
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\telas\membros-mestre.html` → amostra viva de CM-03
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medicoes-conta-membros-ui.md` → medições de dobra/altura/foco
