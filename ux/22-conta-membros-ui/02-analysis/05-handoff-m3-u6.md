# 05 · Handoff — o que o M3 (artefatos + `ux\08`) e o U6 consomem

- **Card:** M2 · **Data:** 2026-12-30 · **Base:** `01`–`04` desta pirâmide. **Delta curto para U5/U6:** ver `ux\21-conta-membros\deltas-para-U4-U5-U6.md` (M1) + as classes/atributos abaixo.

## 1 · O que copiar (M3 → DS / artefatos)

| Peça | Onde está | O que fazer |
|---|---|---|
| **CSS fonte única** | `css\conta-membros-ui.css` | auth-ui + E2 + G2 + delta. Para o DS entram **só** `css\extensoes-conta-membros.css` (C59–C65 + `--largura-conta-ampla`). Nada de valor dos blocos herdados foi alterado. |
| **Token novo** | `--largura-conta-ampla: 980px` | 1 medida; sem sobrescrita no claro. Os 5 tokens `--og-*` ficam no escopo `.ms-og` (peça escura). |
| **Telas** | `index.html` §4 | CM-01…CM-05, 64 estados × 360/1280 (128 quadros). Para wireframes/mockups, os quadros-chave estão em `03-dossiers\prints\*.png` (53 PNGs). |
| **Cartão OG** | `og\mestral-rpg-1200x630.png` | Prancha própria (fora do fluxo de telas): 1200×630, prévia 300×157 e recorte 1:1 (o catálogo §4b e C65 já mostram as três). **Não** vai para o corpo da landing (LA-10). |
| **Amostras vivas** | `telas\*.html` | ligar no protótipo: `#/conta`, `#/conta/definir-senha` (se DM-03), `#/c/:id/campanha` (mestre e jogador), `#/entrar?motivo=sessao&voltar=…`, e `/campanhas` → [Sua conta], Ajuda → [Sua conta], `⚙` do jogador. |

**`ux\08`:** incorporar MC-01…MC-58 (M1) como AC-253…AC-310; MED novos de M1 (MED-401, MED-4401, MED-CONTA, MED-OG, MED-VOLTA, MED-COPY); **emendar LA-08** (og:image de marca 1200×630; `twitter:card=summary_large_image`) e manter **LA-10** (landing sem `<img>`); AC-143+ (E1) ganha a nota de que `/conta` foi ampliada (ED-01…ED-36 intactos).

**`ux\03` (emendas já propostas por M1 `08` §2):** Membros para todos os membros; `⚙` do jogador abre só Membros; `/conta` ampliada e `[Sair]` também em `/conta`; Ajuda → [Sua conta] + [Trocar senha] → `/trocar-senha`; `/entrar` com `voltar` + `perdidos`.

## 2 · Classes, seletores e atributos (para U5/U6)

### CM-01 `/conta` — raiz `.ms-auth.ms-conta.ms-conta--ampla`
- `.ms-conta__cartao` (980 px) · `.ms-conta__voltar` (link 44) · `.ms-conta__cabeca` (kicker + `h1.ms-auth__titulo[tabindex="-1"]`) · `.ms-conta-id` (`.ms-conta-id__avatar`, `.ms-conta-id__nome`)
- `.ms-conta-grade` › `.ms-conta-grade__col` (×2) — em ≥ 900 vira grid 2 colunas
- `.ms-conta-sec` (`aria-labelledby` → `.ms-conta-sec__titulo` `h2`) · `.ms-conta-sec__texto` · `.ms-conta-sec__acoes`
- **`.ms-conta__email[data-readonly="true"]`** — `<p>`, mono; **nunca `<input>`**
- `.ms-perigo` (C34 de E2, inalterado: `h2`, texto, `.ms-btn--destrutivo.ms-btn--48.ms-btn--bloco`, nota) · `.ms-conta__rodape` (`.ms-btn-link--sm` ×2)
- Confirmação de sair com fila: `.ms-memb-conf.ms-memb-conf--destrutivo[role="group"]` dentro da seção «Sair» (título «Confirmar saída», `[Cancelar]` → `[Sair mesmo assim]` `.ms-btn--perigo.ms-btn--48`)
- Estados: `h1` sempre presente; `carregando` = `.ms-conta-esq[role="status"][aria-busy="true"]` + `.ms-sr` «Carregando sua conta»; `erro`/`offline`/`429` = `.ms-alerta.ms-alerta--auth` (com [Tentar de novo] 48; no 429 `disabled`).

### CM-02 `/conta/definir-senha` — `.ms-auth.ms-conta`
- Cartão 600 px (`.ms-conta__cartao`, sem `--ampla`) · `h1` «Definir senha» · `.ms-auth__apoio`
- Form `.ms-auth__form` › `.ms-campo.ms-campo-senha` (`label`, `input[type=password][autocomplete=new-password][minlength=10][maxlength=200][enterkeyhint=send]`, `.ms-campo-senha__alternar[aria-pressed][aria-controls]`, `.ms-campo__dica`, `.ms-campo__erro`)
- Erro geral: `.ms-alerta.ms-alerta--auth` (429/5xx com `role="alert"`; offline `--aviso` `role="status"`)
- Estado «já tem senha»: sem `<form>`; texto + `.ms-btn--secundario.ms-btn--48.ms-btn--bloco` «Ir para Trocar senha»
- Busy: `form[aria-busy="true"]` + campos `disabled` + botão `.is-carregando` com `.ms-girando` + «Salvando…»

### CM-03 / CM-04 `/c/:id/campanha` — `.ms-campanha` (C42)
- Cabeçalho `.ms-cab` (voltar 44, título da mesa + `small` Mestre/Jogador, [Ajuda] 44), faixa `.ms-cab__faixa` com `.ms-cab__secao` `⚙ Campanha` + `.ms-subabas[role="tablist"]` (**só mestre**; no jogador a faixa fica só com `⚙ Campanha`, sem `tablist`)
- Cabeça `.ms-pagina__cabeca` (`kicker` «Campanha · Membros», `h1.ms-pagina__titulo[tabindex="-1"]`, `.ms-pagina__meta`)
- Ação do topo (mestre): `.ms-membros-cab` › `a.ms-btn.ms-btn--secundario.ms-btn--48` «Ir para Convites»
- Lista: `ul.ms-membros[aria-label="Membros da mesa"]` › `li.ms-membro[data-membro][data-papel]` (`.ms-membro__topo`, `.ms-membro__avatar`, `.ms-membro__quem` › `.ms-membro__nome` + `.ms-membro__meta`, `.ms-membro__personagens`, `.ms-membro__acoes`)
- Selo: `span.ms-selo.ms-papel.ms-papel--mestre` (só na linha do mestre)
- Botões da linha (só mestre, só jogador): `[data-acao="transferir"]` `.ms-btn--secundario.ms-btn--48`, `[data-acao="remover"]` `.ms-btn--perigo.ms-btn--48` — `aria-label` «Transferir mestre para {nome}» / «Remover {nome} da mesa»
- Confirmação inline: `.ms-memb-conf.ms-memb-conf--destrutivo|--transferir[role="group"][aria-labelledby]` › `h3.ms-memb-conf__titulo` + `.ms-memb-conf__texto` + `.ms-memb-conf__alerta` (erro) + (transferir) `label.ms-conf-check` › `input.ms-conf-check__entrada[aria-describedby="ajuda-sair-*"]` + `.ms-conf-check__marca` + `.ms-conf-check__texto` › `small#ajuda-sair-*` + `.ms-memb-conf__acoes` (`[data-acao="cancelar"]` primeiro, depois `[data-acao="confirmar-remover"|"confirmar-transferir"]`)
- **Mesa arquivada (DM-07 ramo (a)):** palavra «Arquivada» na meta da cabeça e na meta de cada linha («Jogador · desde … · Arquivada») + `span.ms-selo.ms-papel.ms-papel--arquivada` no topo do grupo C62 (acima do `h3`); remover/transferir/sair usam os mesmos literais da mesa ativa (MC-58).
- Vazio: `.ms-cartao` › `.ms-vazio.ms-vazio--compacto` (`i-grupo`, `h3.ms-vazio__titulo`, `.ms-vazio__texto`, `.ms-btn--primario.ms-btn--48` «Ir para Convites»)
- Carregando: `.ms-membros-esq[role="status"][aria-busy="true"]` › texto «Carregando os membros» + 5 `li.ms-membro.ms-membro--esq[aria-hidden]`
- Erro de carga: `.ms-cartao` › `.ms-vazio.ms-vazio--compacto` com «Não consegui carregar os membros.»
- Offline: `.ms-alerta.ms-alerta--aviso[role="status"]` + ações `disabled` (+ `aria-disabled="true"` no link [Ir para Convites])
- Bloco final: `section.ms-memb-sair[aria-labelledby]` › `h2.ms-memb-sair__titulo` + `.ms-memb-sair__texto` + `.ms-memb-sair__nota` (jogador) + `.ms-memb-sair__acoes` › `[data-acao="sair-campanha"]` `.ms-btn--perigo.ms-btn--48`; **mestre único** → `a.ms-btn--secundario.ms-btn--48` «Abrir Ajustes»; **mestre com jogadores** → sem botão
- Confirmação de sair: `.ms-memb-conf.ms-memb-conf--destrutivo[role="group"]` dentro de `.ms-memb-sair` (`[data-acao="cancelar-sair"]` → `[data-acao="confirmar-sair-campanha"]`)

### CM-05 `/entrar?motivo=sessao` — `.ms-auth[data-tela="CM-05"]` (AV-01)
- `.ms-alerta.ms-alerta--info.ms-alerta--auth.ms-sessao-aviso[role="status"]` logo após o `h1`; título «Sua sessão expirou.»; linhas opcionais `.ms-alerta__texto`; o restante é AV-01 (U1/U2)
- **Não** é `alert`, **não** é toast, **não** recebe foco.

### CM-OG
- `og\og-1200x630.html` (fonte) → `og\mestral-rpg-1200x630.png` (exportado por `medir.mjs`). U5 copia o PNG para `app\web\public\og\mestral-rpg-1200x630.png`; `<head>` estático com os literais de M1 `03` §8 (`og:image` e `twitter:image` absolutos em `https://mestral-rpg.com.br/og/mestral-rpg-1200x630.png`; `og:image:alt` = «Símbolo do dado do Mestral e o nome Mestral RPG»).

## 3 · Notas de implementação para U5 (o que os estados não mostram)

1. **Rolagem da confirmação:** ao abrir o grupo, focar `[Cancelar]` e chamar `grupo.scrollIntoView({block:'nearest'})` — em 360 os botões do grupo podem nascer abaixo da dobra (o CSS já tem `scroll-margin-top`).
2. **Foco depois de sucesso:** remover/transferir (sem sair) → `h1` «Membros» + `role="status"`; transferir+sair / sair → `h1` de `/campanhas` + status/toast; definir senha → `/conta` com `role="status"` «Senha criada. Agora você também entra com e-mail e senha.» (uma vez; some no F5).
3. **Transição da transferência:** a tela **relê** a campanha e vira CM-04 (sub-abas somem, ações somem, selo muda, bloqueio de sair vira «Sair da campanha»). A amostra `telas\membros-mestre.html` faz essa transição completa.
4. **`409 gm_must_transfer`** ao sair: alerta no bloco + relê (a tela passa a CM-03). **`404 campaign_not_found`** → `/campanhas` com o aviso existente.
5. **`401` de sessão** em qualquer ação: o handler **não** mostra alerta próprio — o redirect para `/entrar?motivo=sessao&voltar=…[&perdidos=N]` (M1 F-11) prevalece.
6. **`429`**: usar `Retry-After` (ou o N s de M1); botão reabilita ao zerar; o texto é «Muitas tentativas. Aguarde {N} s e tente de novo.».
7. **`⚙ Campanha` visível para todos**; `router.js` deixa de considerar `aba === 'campanha'` inteira como `rotaGm` (só `convites`/`ajustes`).
8. **E-mail é texto** em `/conta` (`<p data-readonly="true">`) — sem campo, sem lápis, sem «trocar e-mail».
9. **Tema:** `.ms-auth` e `.ms-campanha` são container queries; em produção o container é a viewport (o mesmo CSS funciona em página real).

## 4 · U6 (e2e Playwright) — roteiro mínimo

| Roteiro | Critérios (M1) | O que a UI garante |
|---|---|---|
| `conta.spec` | MC-01…MC-14 | entradas (`/campanhas` e Ajuda), `[data-readonly]` no e-mail (`input` = 0), método por tipo de conta, [Sair] com/sem fila (grupo inline, foco em Cancelar), estados carregando/erro/offline/429; **erro ao sair offline/5xx** → alerta «Não foi possível sair agora…» + [Tentar de novo], nada limpo (MC-10/11) |
| `definir-senha.spec` (se DM-03) | MC-15…MC-19 | conta só-Google; vazio/curta inline + `aria-invalid`; 409 → «já tem senha» sem campos; 401 → sessão com `voltar=/conta/definir-senha` |
| `membros-mestre.spec` | MC-20…MC-28 + MC-58 | linha sem [Remover] no mestre; remover inline (`role=group`, `aria-labelledby`, foco em Cancelar, `Esc` devolve ao gatilho); **sucesso sem pronome** («{nome} não está mais na mesa.») com 0/1/2+ personagens; **confirmação com 3+ personagens** («e mais {k}»); transferir com checkbox (`aria-describedby` na ajuda); sequência de Tab do painel (MC-24: cancelar → Tab → ação, Shift+Tab → checkbox, do checkbox Tab → cancelar); erros 404/403/429/offline/5xx; foco no `h1` após sucesso; **mesa arquivada** (selo na meta/linha/confirmação, ramo (a)) |
| `membros-jogador.spec` | MC-29…MC-38 + MC-58 | `⚙` do jogador abre Membros sem `tablist`; lista sem `.ms-membro__acoes`; sair inline; **confirmação com 3+ personagens** («e mais {k}»); 409 vira CM-03; personagens/mensagens ficam; **mesa arquivada** (selo na meta/linha) |
| `sessao-expirada.spec` | MC-39…MC-48 + MC-57 | `.ms-sessao-aviso[role="status"]` só em `motivo=sessao`; `perdidos` singular/plural; `voltar` sanitizado **também pelo Google/callback do servidor** (MED-VOLTA, MC-57); offline/5xx/403/404/429/`invalid_credentials` **não** disparam |
| `og.spec` | MC-49…MC-53 | PNG 200 sem cookie, 1200×630, ≤ 300 KB, opaco; tags do `<head>` sem JS; sem `.fly.dev`; landing sem `<img>` (LA-10) |
| copy | MC-54…MC-58 | grep de proibições nos `innerText`/`aria-label`/`title`/`og:*`; nada de «Minha conta» como título; nada de termo de sistema; **sucesso ao remover sem «foi removido»/pronome** (MC-22) |

## SOURCES (NAVEGAÇÃO — ANÁLISE)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\01-componentes-novos.md` → anatomia e aria de C59–C65
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\03-telas-e-estados.md` → estados e foco por tela
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\telas\membros-mestre.html` → transição completa da transferência (amostra)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\deltas-para-U4-U5-U6.md` → delta operacional de M1 (API, rotas, critérios)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md` → MC-01…MC-58
