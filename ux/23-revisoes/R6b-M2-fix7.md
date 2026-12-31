# R6b · Re-review curto do FIX7 — confirmar os REV7 do M2

- **Card:** R6b · Re-review curto do FIX7 (`t_fb536f05`) · **Data:** 2026-12-30 · **HEAD revisado:** `ee5ac07` («docs(ux): ajustes da revisao R6 (M2)», FIX7) — todo `arquivo:linha` é do estado atual de `ux\22-conta-membros-ui\` nesse HEAD (árvore de terceiros em `ux\04…06` + `.tmp-p3-pyramid/` untracked, não tocada; M3/X fora do HEAD). **Nada foi corrigido** — só este arquivo foi criado. `web\` do original não foi lido.
- **Método:** leitura de `R6-M2-conta-membros-ui.md` (REV7-01…06) e `evidencia\pos-fase-b\fix7-r6.md`, conferência linha a linha contra o M1 pós-FIX6 (`03-copy`, `04-hierarquia`, `06-criterios`) + greps de resíduo/contagem + **medição própria em Chromium** (Playwright de `app\e2e`): as 5 amostras vivas em 360×800 e 1280×720 nos 2 temas (título, overflow, alvos, 0 erro JS), clique real em [Remover]→confirmar (status de sucesso) e no painel de transferir com Tab/Shift+Tab + conferência do `aria-describedby` nos 2 temas. Scratch removido antes do commit.

## Veredito do FIX7

**APROVADO — 6/6 REV7 confirmados CORRIGIDOS no M2; 0 abertos.** O bloqueador caiu de verdade: o sucesso ao remover saiu com o literal aprovado («não está mais na mesa.») nas 3 variantes 0/1/2+ e as confirmações de remover/sair ganharam o «e mais {k}» para 3+ — «foi removido»/`dele`/`dela` = **0** no catálogo, nas 5 telas vivas e no gerador (as 4 ocorrências restantes em docs são negações/explicações do FIX7, ver REV7-01). Títulos com o sufixo único «· Mestral RPG», checkbox com ajuda em `aria-describedby`, cobertura FIX6 completa (DM-07 ramo (a) com selo «Arquivada», MC-01…MC-58 → AC-253…AC-310, quadro `fr-cm-01-erro-sair-*`), contagens alinhadas ao JSON (3 004 nós/tema) e a sequência de Tab do painel exercitada no harness. Medição própria bate com o pacote: 0 erro JS, 0 overflow, 0 alvo <44 px nas 5 telas × 2 viewports × 2 temas; JSON do pacote: 128 quadros, 3 004 nós/tema, 997 controles/tema, 0 falhas AA/alvo, mín. texto 5,93:1 (escuro) / 4,65:1 (claro).

## Por REV7

| REV | Status | Evidência (`arquivo:linha` atual) |
|---|---|---|
| **REV7-01** Bloqueador — copy de remover pós-FIX6 (sucesso sem pronome/gênero + «e mais {k}» 3+) | **CORRIGIDO** | Sucesso 0/1/2+ no gerador `03-dossiers\gerar_catalogo.py:830,837,844` («…não está mais na mesa.» / «… O personagem fica na mesa.» / «… Os personagens ficam na mesa.») e no JS vivo (`:2078`); quadros `fr-cm-03-sucesso-remover{,-2p,-0p}-*` no catálogo. Confirmação 3+ em `frase_personagens_confirm`/`frase_personagens_sair` (`gerar_catalogo.py:509-533`, ramo ≥3 com `e mais {len-2}`); quadros `fr-cm-03-confirmar-remover-3p-360`, `fr-cm-04-confirmando-3p-360`. Docs corrigidas: `02-analysis\01-componentes-novos.md:117`, `03-telas-e-estados.md:12`. Grep `foi removido\|dele fica\|dela fica` = 0 em `index.html`+`telas\*.html`+gerador; as 4 ocorrências em `.md` são negações («sem «foi removido»», `05-handoff…:82`), explicação do FIX7 ou «não foi removido» (kicker). **Medido em Chromium:** confirmar a remoção da Marina → `role=status` «Marina Costa não está mais na mesa. O personagem fica na mesa.», foco de volta ao `h1` (2 temas). Fonte M1: `ux\21…\03-copy-pt-br.md:80,84,103`. |
| **REV7-02** Atrito — `<title>` com «· Mestral RPG» | **CORRIGIDO** | `telas\conta.html:6` «Sua conta · Mestral RPG» · `conta-definir-senha.html:6` «Definir senha · Mestral RPG» · `membros-mestre.html:6`/`membros-jogador.html:6` «Membros · Mestral RPG» · `entrar-sessao.html:6` «Entrar · Mestral RPG»; grep `<title>…· Mestral</title>` = 0 nas 5. **Medido:** `document.title` nas 5 telas × 2 viewports × 2 temas confere. Contrato M1 `03:24,51,71,99,113` (MC-01). |
| **REV7-03** Atrito — ajuda da checkbox em `aria-describedby` | **CORRIGIDO** | Vivo: `<input id="chk-sair-vivo" aria-describedby="ajuda-sair-vivo">` + `<small id="ajuda-sair-vivo">` (`telas\membros-mestre.html`, JS do painel); catálogo/gerador com `aria-describedby="ajuda-sair-*"` + `id` casado (17 ocorrências pareadas em `index.html`, sufixo por quadro). Doc: `01-componentes-novos.md:115`, `05-handoff…:44`. **Medido em Chromium (2 temas):** `aria-describedby=ajuda-sair-vivo` → «Seus personagens e as suas mensagens ficam na mesa.»; o `<small>` segue dentro do `<label>` visual, mas agora referenciado só como descrição (M1 `04:321`). |
| **REV7-04** Atrito — cobertura FIX6 (arquivada, MC-57/58, erro de logout) | **CORRIGIDO** | (a) DM-07 **ramo (a)**: selo «Arquivada» na meta da cabeça («4 membros · 1 mestre · 3 jogadores · Arquivada»), na meta das linhas e `ms-papel--arquivada` **no topo da confirmação** antes do `h3` (catálogo `fr-cm-03-arquivada*`, `fr-cm-04-arquivada*`; gerador `def_selo_arquivada`/`selo_arq`); doc `03-telas…:92`. (b) `05-handoff…:15,90` e `01-summary\resumo-ui.md:40,59`: «MC-01…MC-58 como AC-253…AC-310» com MED-VOLTA/MC-57; grep `MC-56/AC-308` travado = 0 em `ux\22`. (c) Quadro `fr-cm-01-erro-sair-360/1280` com `role="alert"` «Não foi possível sair agora. Nada mudou. Tente de novo.» + [Tentar de novo] no bloco «Sair» (gerador `:327`; docs `01:47`, `03:10,59`, `05:76`) — distinto do erro de carga. Fonte M1: `03:36,92`, `06` MC-57/MC-58. |
| **REV7-05** Polimento — contagens alinhadas ao JSON | **CORRIGIDO** | Prosa e JSON em **3 004** nós de texto/tema: `04-contraste…:10` (×2), `resumo-ui.md:8,26`, `medicoes-conta-membros-ui.md:11`; grep `2 468\|2488` = 0 em `ux\22`. JSON (`prints\medicoes.json`): `tema.{escuro,claro}.nos_texto=3004`, `controles=997`, `falhas_texto=0`, `quadros=128`, `prints=53`; catálogo com 128 ids `fr-*` únicos (0 duplicado) — 64 estados × 2 viewports × 2 temas como doc declarado. |
| **REV7-06** Polimento — harness exercita Tab do painel + `aria-describedby` | **CORRIGIDO** | `03-dossiers\medir.mjs:410` (`ariaDesc`), `:428` (`tabSeq` os 4 passos), `:502-503,511` (resumo/`foco.passos.mestre.tabSeq`); JSON: `tabSeq.ok=true`, `m4.ariaDesc=ajuda-sair-vivo`. **Reproduzido por medição própria em Chromium (2 temas):** abre em [Cancelar] → `Tab` → [Transferir mestre] → `Shift+Tab` → [Cancelar] → `Shift+Tab` → checkbox → `Tab` → [Cancelar] (MC-24 / M1 `04:317,354`). |

## O que não foi verificado

- **AT real** (NVDA/JAWS/VoiceOver/TalkBack): `aria-describedby`/anúncios de `role=status` conferidos no DOM e por teclado, não com leitor de tela — o U6 herda o roteiro do `medir.mjs`, mas a escuta com AT segue `[NV]`.
- **Safari/iOS, Firefox, zoom 200% / alto contraste do Windows** — não executados; só Chromium.
- **Re-execução do pipeline** (`gerar_catalogo.py` → `medir.mjs` → dossier): não rodei o gerador (só leitura + probe independente sobre os artefatos servidos); os números do JSON foram confrontados com grep/prosa e com a medição própria nas telas vivas, não regenerados. Pixels dos 53 prints e do PNG do OG além de IHDR/tamanho (1200×630 RGB opaco conferido) — não re-medidos pixel a pixel.
- **Rede real, callback Google/`voltar`, validadores de OG e `<head>` servido** — são do U4/U5/U6; as amostras simulam sucesso local (com «(Destino: …)», declarado na doc do M2).
- **M3/X e a árvore de terceiros** (`ux\04…06` modificados não commitados, `.tmp-p3-pyramid/`) — fora do HEAD `ee5ac07`, ignorados; ramo (b) da DM-07 segue decisão do dono (sem quadro, como o FIX7 declara).

SOURCES (NAVEGAÇÃO — RE-REVIEW)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R6-M2-conta-membros-ui.md
 -> REV7-01…06 originais com evidência e correção mínima
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix7-r6.md
 -> Mapa REV7 → correção do FIX7 alegado (conferido aqui artefato a artefato)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\gerar_catalogo.py
 -> Gerador: sucesso 0/1/2+, «e mais {k}», selo Arquivada, erro-sair, títulos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medir.mjs
 -> Harness: tabSeq do painel, aria-describedby, foco/Esc/sucesso (roteiro U6)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\telas\membros-mestre.html
 -> Amostra viva medida em Chromium (sucesso ao remover, Tab, aria-describedby)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\03-copy-pt-br.md
 -> Literais aprovados (títulos, erro de logout, arquivada, sucesso ao remover)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\04-hierarquia-acessibilidade-360-1280.md
 -> Foco/Tab/Shift+Tab, `aria-describedby` do checkbox, alvos
