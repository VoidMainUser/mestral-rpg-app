# 06 · Divergências, decisões e limites

- **Card:** M2 · **Data:** 2026-12-30 · Cada item é `[D]` (decisão desta camada) ou `[NV]` (não verificado). Onde M1 já decidiu, a UI **não** reabre — só realiza.

## 1 · Decisões visuais de M2 (o que M1 não fixava)

| # | Decisão | Alternativa descartada | Por quê |
|---|---|---|---|
| D-01 | **CM-01 em 2 colunas só em ≥ 900 px** (container query sobre `.ms-auth`), cartão 980 px | 1 coluna sempre; 2 colunas em 720 | em 720 o cartão de 600 px de E2 comporta 2 colunas apertadas; a partir de 900 a coluna 1 (identidade + e-mail) e a coluna 2 (como entra, senha, sair) respiram com o gutter de 32 px. Em 360, coluna única. |
| D-02 | **E-mail como texto mono, sem caixa** (`.ms-conta__email` 17 px, sem borda/fundo) | manter a caixa `--cor-superficie-1` com borda | a caixa parecia `<input>` desabilitado — falsa affordance numa tela que diz «não dá para trocar». Texto puro lê como dado. `data-readonly="true"` e a nota continuam. |
| D-03 | **Sem ação primária em CM-01**; [Excluir minha conta] destrutivo 48 com largura automática em ≥ 720 | primário em [Trocar senha]; destrutivo `bloco` (100%) em 1280 | a tela é de leitura; o único «primário» seria uma armadilha. O destrutivo de largura total numa linha de 980 px dominava o cartão (visto em revisão visual). Em 360 continua `bloco` (largura total). |
| D-04 | **Gatilho destrutivo = contorno** (`.ms-btn--perigo`); a ação **cheia** só existe dentro do grupo de confirmação | `[Remover]` cheio já na linha | mesma regra de G2 (C47): o cheio é o compromisso; o contorno é a porta. Evita «mar de vermelho» em lista com 3 jogadores. |
| D-05 | **Transferir é neutro (painel `--cor-superficie-2` + ação primária)**; remover/sair são destrutivos (`--cor-erro-fundo`) | tratar transferir como destrutivo | transferir não apaga nada; só a checkbox «Sair da mesa depois de transferir» decide apagar a membership. |
| D-06 | **Checkbox = label inteiro** (C3 do DS: input 1×1 + marca decorativa 22 px; anel de foco na marca) | `<input type=checkbox>` nativo 22 px | alvo nativo fica abaixo de 44 px; com o label a altura medida é 105 px em 360 (mínimo 52 px no CSS). |
| D-07 | **Ordem do DOM na confirmação: `[Cancelar]` antes da ação** | ação antes (como em C47 do G2) | M1 `04` §3 manda [Cancelar] primeiro no DOM e foco inicial nele; o `Esc` devolve ao gatilho. |
| D-08 | **Bloco «Sair da mesa/campanha» com divisor `--cor-linha-forte`** (mais forte que os divisores internos da lista) | mesmo divisor | separa a consequência da mesa das ações por linha; em 1280 fica depois da lista, alinhado à coluna. |
| D-09 | **C64 reusa `.ms-alerta--info.ms-alerta--auth`** + classe `.ms-sessao-aviso` (título `--t-lg`) | componente de alerta novo | M1 pede `role=status` e o visual de «aviso», não de erro; o C29 já tem `--info` medido. |
| D-10 | **OG empilhado e centrado** (símbolo 186 px acima do wordmark 96 px), halo de vela + moldura fina a 40 px | lockup em linha (símbolo ao lado) | o recorte 1:1 central (630×630) exige que todo o lockup caiba em 630 px de largura — em linha não caberia com cap ≥ 60 px. |
| D-11 | **`DM-03` desenhada dos dois lados** (`so-google` com [Definir senha] e `so-google-sem` só com o texto) | desenhar só a versão com botão | se o U4 não ratificar `POST /api/auth/set-password`, o estado sem botão já está pronto e MC-09 não quebra. |
| D-12 | **Campanha arquivada = ramo (a) de DM-07** (FIX7): mesmas regras da mesa ativa + selo «Arquivada» na meta e no topo da confirmação (`.ms-papel--arquivada`, neutro como o selo Jogador) | congelar as ações (ramo (b)) | M1 recomenda (a) e fixa como default se o dono não responder; o ramo (b) (`409` + «Esta mesa está arquivada…») continua como copy de contingência de M1 `03` §3. O selo é palavra (nunca só cor) e herda o contraste 7,99/10,37 do par `--cor-texto-2` sobre S2 e 8,85/9,77 sobre S1 `[V]` (pares existentes, sem token novo). |
| D-13 | **Ajuda da checkbox em `aria-describedby`** (FIX7): `<small id="ajuda-sair-*">` + `aria-describedby` no `<input>` | ajuda dentro do nome acessível do `<label>` | M1 `04:321` exige a ajuda em `aria-describedby`; o rótulo visível fica só com «Sair da mesa depois de transferir» e a ajuda é lida como descrição, não como nome. |

## 2 · Divergências com o material de origem (registradas, não escondidas)

1. **Kicker = h1 em CM-01** («Sua conta» nos dois) — vem literal de M1 `03` §1; mantido para não reescrever copy. Custa ~20 px de altura em 360; não foi removido.
2. **`[Sair]` em CM-01 não é destrutivo cheio** — apesar de apagar o cache offline; M1 o define como secundário 48 (o texto explica a limpeza; a confirmação só aparece com fila).
3. **CM-01 em 1280×720 mede 788 px** (rola 68 px): o bloco de perigo inteiro — inclusive botão e nota — cabe nos 720 px; fica de fora só o rodapé legal. M1 não exigia caber em 720 (exigia em 360 a dobra de h1 + e-mail + como entra).
4. **39 de 64 estados 360 rolam** — listas de 4 membros, confirmações abertas e AV-01 com aviso são mais altas que 800 px. M1 só exige dobra específica em CM-01/02/03.
5. **Amostras vivas não simulam rede**: sucessos mostram status e o texto «(Destino: /campanhas)»; `401`/`409` reais são do U5/U6.

## 3 · Ajustes sobre o DS (o que o M3 deve registrar em `ux\05`)

- **1 token novo**: `--largura-conta-ampla: 980px` (px, sem sobrescrita no claro).
- **7 componentes**: C59–C65 (em `css\extensoes-conta-membros.css`, concatenado ao DS como os blocos de E2/G2).
- **Sem mudança** em C1, C2, C5, C7, C13, C16, C17, C18, C24–C34, C42–C50: só modificadores novos (`.ms-conta--ampla`, `.ms-conta-grade`, `.ms-papel--*`, `.ms-membro*`, `.ms-memb-conf*`, `.ms-conf-check*`, `.ms-memb-sair*`, `.ms-sessao-aviso`, `.ms-og*`).
- **Dependências**: `.ms-membro` usa `.ms-conta-id__avatar` (de E2) como base de avatar? Não — tem a própria `.ms-membro__avatar` (40 px); a de E2 segue 48 px.
- **Nota para o DS:** `.ms-og` é uma peça isolada (não é componente de app); pode morar em `ux\05` como C65 com a ressalva de que a landing não o renderiza (LA-10).

## 4 · Limites e não verificado (`[NV]`)

- Leitores de tela reais (NVDA/JAWS/VoiceOver/TalkBack): `role=group` + `aria-labelledby`, `aria-label` contextual e `aria-live` de `role=status` foram conferidos no DOM, **não** com AT. O par `aria-describedby` da ajuda da checkbox (FIX7/REV7-03) é conferido no DOM pelo harness (`foco.passos.mestre.m4`), não com AT.
- Safari/iOS (`dvh`, `safe-area`, zoom de campo, `scrollIntoView` com `block:'nearest'`), Firefox (`:has` não usado; `color-mix` não usado em M2), alto contraste do Windows, zoom 200 %.
- Contraste do cartão OG em compressão (o PNG é opaco e sem perdas; validadores externos de OG não foram rodados).
- O `<head>` OG estático (tags, `og:image` absoluto) e o asset servido em `/og/…` são do U5; aqui se mediu o **arquivo** e o **DOM da fonte**.
- Tempos de resposta, rede real, envio de e-mail, WS `4401`, `429` com `Retry-After` real.

## 5 · Rastreio (pergunta → resposta → onde)

| Pergunta | Resposta | Onde |
|---|---|---|
| Onde mora a UI de M1? | `ux\22-conta-membros-ui\` (pirâmide + catálogo + telas + OG) | este pacote |
| Quantos componentes novos? | **7** (C59–C65) | `01-componentes-novos.md` |
| Quantas telas/estados? | 5 telas, **64 estados**, **128 quadros** (360/1280), 2 temas | `03-telas-e-estados.md` |
| Contraste menor? | **5,93:1** escuro · **4,65:1** claro · 0 falhas | `04-contraste-alvos-medicoes.md` |
| Menor alvo? | **44 px** · 0 abaixo · 0 ações 48 abaixo de 48 | idem |
| Overflow horizontal? | **0** em 128 quadros | idem |
| OG cumpre M1 §8? | sim — 1200×630, RGB opaco, 179,1 KB, cap 67 px, lockup no recorte 1:1 | idem §4 |
| E-mail é campo? | não — `<p data-readonly="true">` | `01-componentes-novos.md` C59 |
| Confirmação é modal? | não — `role=group` inline; foco em [Cancelar]; `Esc` | C62 |
| CM-02 existe? | condicional a DM-03; os dois estados estão desenhados | `03` §1 |
| O que o M3 copia? | `extensoes-conta-membros.css`, quadros-chave, sprite (inalterado), OG PNG | `05-handoff-m3-u6.md` |

## SOURCES (NAVEGAÇÃO — ANÁLISE)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\02-analysis\07-decisoes-abertas.md` → DM-01…DM-07 (M1)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\16-auth-account-delete-ui\02-analysis\06-divergencias-e-decisoes.md` → ED-26 (diálogo × página) e ED-06
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\01-summary\resumo-ui.md` → resumo das decisões
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\04-contraste-alvos-medicoes.md` → números e não verificado
