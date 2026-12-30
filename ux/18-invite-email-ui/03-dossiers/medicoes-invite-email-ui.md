# 18 · Convite por e-mail — medições (saída comentada do `medir.mjs`)

- **Card:** G2 · UI do convite por e-mail · **Data:** 2026-12-30
- **Comando:** `node ux/18-invite-email-ui/03-dossiers/medir.mjs` (Chromium headless via Playwright de `app/e2e`, viewport 1440×1000, `file://` no `index.html` do catálogo).
- **Saída bruta:** `03-dossiers/prints/medicoes.json` · **prints 1:1:** `03-dossiers/prints/*.png`
- **Convenção:** `[V]` = medido nesta execução; `[NV]` = não verificado (leitor de tela real, Safari/iOS, Firefox, zoom 200%, alto contraste do Windows, entregabilidade de e-mail, clientes de e-mail reais, tempos de resposta).

## 1 · Totais — varredura do DOM dos 70 quadros × 2 temas

| Medida | Escuro | Claro | Limite |
|---|---|---|---|
| Quadros varridos (35 × 360×800 + 35 × 1280×720) | 70 | 70 | — |
| Nós de texto medidos (visíveis; fora de desabilitado/esqueleto/sr-only) | 1630 | 1630 | — |
| Menor razão de texto | **5,93:1** | **5,11:1** | ≥ 4,5:1 |
| Onde | `ms-btn ms-btn--destrutivo ms-btn--48 — «Revogar convite»` | `ms-pagina__kicker — «Campanha · só mestre»` | — |
| Falhas de texto | 0 | 0 | 0 |
| Nós isentos (desabilitado/carregando/esqueleto) — menor razão | 18 · 4,07:1 | 18 · 3,35:1 | isento (WCAG 1.4.3) |
| Controles medidos (a, button, input, select, summary) | 626 | 626 | — |
| Menor lado de alvo | **44 px** | **44 px** | ≥ 44 px |
| Onde | `a.ms-btn ms-btn--terciario ms-cab__voltar «Campanhas» 112×44` | `a.ms-btn ms-btn--terciario ms-cab__voltar «Campanhas» 112×44` | — |
| Alvos < 44 px | 0 | 0 | 0 |
| Ações (`.ms-btn--48` / `.ms-btn-google`) com altura < 48 px | 0 | 0 | 0 |
| Quadros com rolagem horizontal (`scrollWidth > innerWidth`) | 0 | 0 | 0 |

**Isentos menores (escuro):** ms-auth__enviando «Enviando…» 4,07:1 (rgb(139, 128, 109) / rgb(38, 34, 28)); ms-btn ms-btn--primario ms-btn--48 ms-bt «Enviar convite» 4,07:1 (rgb(139, 128, 109) / rgb(38, 34, 28)); ms-btn ms-btn--primario ms-btn--48 ms-bt «Enviar convite» 4,07:1 (rgb(139, 128, 109) / rgb(38, 34, 28)); ms-btn ms-btn--secundario «Reenviar» 4,07:1 (rgb(139, 128, 109) / rgb(38, 34, 28))

**Isentos menores (claro):** ms-auth__enviando «Enviando…» 3,35:1 (rgb(149, 137, 116) / rgb(255, 252, 244)); ms-btn ms-btn--primario ms-btn--48 ms-bt «Enviar convite» 3,35:1 (rgb(149, 137, 116) / rgb(255, 252, 244)); ms-btn ms-btn--primario ms-btn--48 ms-bt «Enviar convite» 3,35:1 (rgb(149, 137, 116) / rgb(255, 252, 244)); ms-btn ms-btn--secundario «Reenviar» 3,35:1 (rgb(149, 137, 116) / rgb(255, 252, 244))

## 2 · Molduras de componente (§2 do catálogo — `.cat-est`, cada uma no seu tema)

- Molduras varridas: **40** · nós de texto: **233** · menor razão: **5.45:1** (`claro · ms-btn ms-btn--perigo — «Revogar»`) · falhas: **0**
- Controles: **73** · menor lado de alvo: **44 px** · alvos < 44 px: **0**

## 3 · Pares de token (fórmula WCAG 2.x, `:root` × `[data-tema="claro"]`)

| Par | Tokens | Escuro | | Claro | |
|---|---|---|---|---|---|
| Texto principal / fundo | `--cor-texto / --cor-fundo` | 15,63 | AA ✓ | 13,78 | AA ✓ |
| Texto principal / cartão (S1) | `--cor-texto / --cor-superficie-1` | 14,41 | AA ✓ | 16,15 | AA ✓ |
| Texto principal / superfície 2 (S2) | `--cor-texto / --cor-superficie-2` | 13,01 | AA ✓ | 17,14 | AA ✓ |
| Texto secundário / fundo | `--cor-texto-2 / --cor-fundo` | 9,6 | AA ✓ | 8,34 | AA ✓ |
| Texto secundário / cartão (S1) | `--cor-texto-2 / --cor-superficie-1` | 8,85 | AA ✓ | 9,77 | AA ✓ |
| Texto secundário / S2 (dados da prévia) | `--cor-texto-2 / --cor-superficie-2` | 7,99 | AA ✓ | 10,37 | AA ✓ |
| Texto terciário (meta/nota) / fundo | `--cor-texto-3 / --cor-fundo` | 6,53 | AA ✓ | 5,64 | AA ✓ |
| Texto terciário (meta/nota) / cartão (S1) | `--cor-texto-3 / --cor-superficie-1` | 6,02 | AA ✓ | 6,61 | AA ✓ |
| Placeholder / campo (S2) | `--cor-texto-3 / --cor-superficie-2` | 5,44 | AA ✓ | 7,02 | AA ✓ |
| Kicker / botão-link sobre fundo | `--cor-primaria / --cor-fundo` | 10,1 | AA ✓ | 5,11 | AA ✓ |
| Kicker / botão-link sobre cartão (S1) | `--cor-primaria / --cor-superficie-1` | 9,32 | AA ✓ | 5,99 | AA ✓ |
| Texto sobre botão primário | `--cor-texto-sobre-primaria / --cor-primaria` | 9,72 | AA ✓ | 6,41 | AA ✓ |
| Texto sobre primária em hover | `--cor-texto-sobre-primaria / --cor-primaria-hover` | 11,36 | AA ✓ | 8,29 | AA ✓ |
| Texto sobre destrutivo | `--cor-texto-sobre-destrutivo / --cor-destrutivo` | 5,93 | AA ✓ | 5,93 | AA ✓ |
| Texto sobre destrutivo em hover | `--cor-texto-sobre-destrutivo / --cor-destrutivo-hover` | 4,92 | AA ✓ | 4,92 | AA ✓ |
| [Revogar] contorno: texto/borda / cartão (S1) | `--cor-destrutivo-borda / --cor-superficie-1` | 6,68 | AA ✓ | 5,45 | AA ✓ |
| [Revogar] contorno: texto/borda / fundo | `--cor-destrutivo-borda / --cor-fundo` | 7,25 | AA ✓ | 4,65 | AA ✓ |
| [Revogar] contorno em hover / erro-fundo | `--cor-destrutivo-borda / --cor-erro-fundo` | 6,5 | AA ✓ | 4,88 | AA ✓ |
| Selo Pendente: texto / cartão (S1) | `--cor-texto-2 / --cor-superficie-1` | 8,85 | AA ✓ | 9,77 | AA ✓ |
| Selo Aceito: texto / sucesso-fundo | `--cor-sucesso / --cor-sucesso-fundo` | 8,95 | AA ✓ | 5,61 | AA ✓ |
| Selo Revogado: texto / erro-fundo | `--cor-erro / --cor-erro-fundo` | 8,45 | AA ✓ | 6,22 | AA ✓ |
| Selo Expirado: texto / aviso-fundo | `--cor-aviso / --cor-aviso-fundo` | 9,61 | AA ✓ | 6,1 | AA ✓ |
| Selo Jogador: texto / info-fundo | `--cor-info / --cor-info-fundo` | 10,21 | AA ✓ | 6,25 | AA ✓ |
| Aviso «e-mail não saiu» / cartão (S1) | `--cor-aviso / --cor-superficie-1` | 10,95 | AA ✓ | 6,36 | AA ✓ |
| Confirmação inline: texto / erro-fundo | `--cor-texto / --cor-erro-fundo` | 14,03 | AA ✓ | 14,45 | AA ✓ |
| Bloco enviado: corpo / sucesso-fundo | `--cor-texto / --cor-sucesso-fundo` | 12,73 | AA ✓ | 15,16 | AA ✓ |
| Aviso de sessão: corpo / info-fundo | `--cor-texto / --cor-info-fundo` | 13,31 | AA ✓ | 14,91 | AA ✓ |
| Aviso de sessão (b): corpo / aviso-fundo | `--cor-texto / --cor-aviso-fundo` | 12,65 | AA ✓ | 15,47 | AA ✓ |
| Frase-chave «peça um novo convite» / primária-suave | `--cor-texto / --cor-primaria-suave` | 10,78 | AA ✓ | 14,36 | AA ✓ |
| Borda do campo / campo (S2) | `--cor-borda-campo / --cor-superficie-2` | 3,83 | AA ✓ | 5,45 | AA ✓ |
| Borda de painel (linha-forte) / cartão (S1) | `--cor-linha-forte / --cor-superficie-1` | 3,57 | AA ✓ | 3,84 | AA ✓ |
| Anel de foco / fundo | `--cor-foco / --cor-fundo` | 11,99 | AA ✓ | 5,22 | AA ✓ |
| Anel de foco / cartão (S1) | `--cor-foco / --cor-superficie-1` | 11,05 | AA ✓ | 6,12 | AA ✓ |
| Texto desabilitado / S2 (isento — WCAG 1.4.3) | `--cor-texto-desabilitado / --cor-superficie-2` | 4,07 | isento | 3,35 | isento |
| Divisor (linha) / cartão (isento — decorativo) | `--cor-linha / --cor-superficie-1` | 1,47 | isento | 1,51 | isento |

- **Menor par de texto:** --cor-destrutivo-borda / --cor-fundo — 4,65:1 no claro
- **Menor par de UI:** 3,57:1 (escuro) · 3,84:1 (claro) — limite 3:1

## 4 · Dobra em 360×800 (tema escuro)

| Tela | topo do h1 (px) | topo da 1ª ação (px) | Observação |
|---|---|---|---|
| IV-01 · padrao | 169 | 683 | h1 + formulário + [Enviar convite] — a coluna começa depois do cabeçalho do shell (56) + faixa ⚙ Campanha/sub-abas |
| IV-01 · enviado | 169 | 683 | estado uniforme abaixo do cartão; botão [Enviar outro convite] |
| IV-03 · padrao | 96 | 436 | h1 + cartão de dados + [Aceitar convite] |
| IV-04 · padrao | 96 | 227 | h1 + [Continuar com o Google] |
| IV-05 · a | 96 | 556 | h1 + cartão + aviso de sessão + [Entrar nesta mesa] |
| IV-05 · b | 96 | 575 | h1 + cartão + aviso (outro e-mail) |
| IV-05 · c | 96 | 193 | h1 + [Ir para a mesa] |
| IV-06 · deslogado | 96 | 376 | h1 + cartão + frase-chave + [Já tenho conta — entrar] |
| DELTA-PASSO · padrao | 96 | 273 | delta · cartão «Próximo passo» |
| DELTA-MEMBROS · padrao | 169 | 412 | delta · Membros vazio |

## 5 · 1280×720 — dobra e altura

| Quadro | h1 | 1ª ação | 1ª linha de convite | altura | cabe em 720? |
|---|---|---|---|---|---|
| `fr-iv-01-padrao-1280` | 137 | 484 | 621 | 991 | não (rola) |
| `fr-iv-01-enviado-1280` | 137 | 484 | 766 | 1136 | não (rola) |
| `fr-iv-01-carregando-1280` | 137 | 484 | 649 | 937 | não (rola) |
| `fr-iv-03-padrao-1280` | 157 | 434 | — | 720 | sim |
| `fr-iv-03-carregando-1280` | 133 | None | — | 720 | sim |
| `fr-iv-03-offline-1280` | 163 | 269 | — | 720 | sim |
| `fr-iv-03-5xx-1280` | 163 | 239 | — | 720 | sim |
| `fr-iv-04-padrao-1280` | 157 | 250 | — | 862 | não (rola) |
| `fr-iv-04-409-1280` | 157 | 336 | — | 720 | sim |
| `fr-iv-05-a-1280` | 157 | 515 | — | 720 | sim |
| `fr-iv-05-b-1280` | 157 | 535 | — | 720 | sim |
| `fr-iv-05-c-1280` | 157 | 227 | — | 720 | sim |
| `fr-iv-06-deslogado-1280` | 157 | 354 | — | 720 | sim |
| `fr-iv-06-logado-1280` | 157 | 354 | — | 720 | sim |
| `fr-iv-06-incompleto-1280` | 157 | 310 | — | 720 | sim |
| `fr-delta-passo-padrao-1280` | 92 | 255 | — | 720 | sim |
| `fr-delta-membros-padrao-1280` | 137 | 388 | — | 720 | sim |

> **Leitura:** em 1280×720 as telas públicas **IV-03, IV-05 (a/b/c) e IV-06 cabem sem rolagem** (altura 720). **IV-04 (aceite) rola** (862 px — 3 campos + Google + 2 links, igual ao AV-09 do `ux\14`). **IV-01 padrão** mostra o formulário e a **1ª linha de convite inteira** (topo em 621 px; a linha termina dentro de 720) — a lista continua abaixo (991 px). O estado «enviado» empurra a lista (766 px) por causa do bloco de status — rola, por desenho.

## 6 · Altura real de cada quadro 360×800 (rolagem interna)

| Quadro | altura (px) | rola? |
|---|---|---|
| `fr-iv-01-padrao-360` | 1392 | rola |
| `fr-iv-01-opcoes-360` | 1523 | rola |
| `fr-iv-01-enviando-360` | 1392 | rola |
| `fr-iv-01-enviado-360` | 1595 | rola |
| `fr-iv-01-duplicado-360` | 1516 | rola |
| `fr-iv-01-nao-saiu-360` | 1522 | rola |
| `fr-iv-01-erro-campo-360` | 1441 | rola |
| `fr-iv-01-erro-formato-360` | 1441 | rola |
| `fr-iv-01-erro-429-360` | 1480 | rola |
| `fr-iv-01-erro-5xx-360` | 1519 | rola |
| `fr-iv-01-offline-360` | 1499 | rola |
| `fr-iv-01-carregando-360` | 1181 | rola |
| `fr-iv-01-vazio-360` | 1141 | rola |
| `fr-iv-01-erro-lista-360` | 1178 | rola |
| `fr-iv-01-offline-lista-360` | 1324 | rola |
| `fr-iv-01-longos-360` | 1256 | rola |
| `fr-iv-02-cooldown-360` | 800 | cabe |
| `fr-iv-02-confirmando-360` | 800 | cabe |
| `fr-iv-02-reenviando-360` | 800 | cabe |
| `fr-iv-02-revogando-360` | 800 | cabe |
| `fr-iv-02-legado-360` | 800 | cabe |
| `fr-iv-03-padrao-360` | 800 | cabe |
| `fr-iv-03-carregando-360` | 800 | cabe |
| `fr-iv-03-offline-360` | 800 | cabe |
| `fr-iv-03-5xx-360` | 800 | cabe |
| `fr-iv-04-padrao-360` | 847 | rola |
| `fr-iv-04-409-360` | 800 | cabe |
| `fr-iv-05-a-360` | 800 | cabe |
| `fr-iv-05-b-360` | 800 | cabe |
| `fr-iv-05-c-360` | 800 | cabe |
| `fr-iv-06-deslogado-360` | 800 | cabe |
| `fr-iv-06-logado-360` | 800 | cabe |
| `fr-iv-06-incompleto-360` | 800 | cabe |
| `fr-delta-passo-padrao-360` | 800 | cabe |
| `fr-delta-membros-padrao-360` | 800 | cabe |

> 17 de 35 quadros 360 rolam: os 16 quadros de IV-01 (o formulário + a lista) e IV-04 padrão (847 px). Os 17 quadros restantes (IV-02, IV-03, IV-05, IV-06, deltas) cabem em 800 px.

## 7 · Roteiro vivo — `telas/convites.html` (360×800, clique + teclado)

```
telas/convites.html: activeElement=h1 · h1 top=169px · overflow=0px · role=status=0 · aria-busy=0 · linhas=4 · submit vazio → «Digite o e-mail do jogador.» aria-invalid=true foco=f-email · formato → «Use um e-mail como nome@exemplo.com.» foco=f-email · envio → status=«Convite enviado para nova@exemplo.comA pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até 06/01/2027, 20:00.Enviar outro convi» foco=«Enviar outro convite» linhas=5 campo=«» aria-busy=null · reenviar → botão=«Reenviar em 0:45» disabled=true describedby=meta-c1798668707234 status=«Convite reenviado para nova@exemplo.com.» · revogar → role=group «Confirmar revogação» foco=«Cancelar» · Esc → grupo=false foco=«Revogar convite para ana@exemplo.com» · confirmar → selo=«Revogado» meta=«revogado em 30/12, 20:02» ação=«Convidar de novo» foco=ms-conv-linha__email «ana@exemplo.com» status=«Convite revogado.» · convidar de novo → campo=«ana@exemplo.com» foco=f-email
```

**Ordem de foco (DOM) em `convites.html`:**

`ms-btn ms-btn--terciario ms-ca` → `ms-btn ms-btn--icone ms-btn--t` → `ms-subaba` → `ms-subaba` → `ms-subaba` → `f-email` → `f-apelido` → `ms-conv-mais__resumo` → `f-validade` → `ms-btn ms-btn--primario ms-btn` → `ms-btn ms-btn--secundario` → `ms-btn ms-btn--secundario` → `ms-btn ms-btn--perigo` → `ms-btn ms-btn--secundario` → `ms-btn ms-btn--secundario`

**Telas públicas (foco inicial e altura em 360×800):**

- convite.html: foco=h1 h1=«Você foi convidado para «Crônicas do Vale»» (top 96px) overflow=0px altura=800px
- convite-aceitar.html: foco=h1 h1=«Entrar em «Crônicas do Vale»» (top 96px) overflow=0px altura=843px [Mostrar]
- convite-sessao.html: foco=h1 h1=«Você foi convidado para «Crônicas do Vale»» (top 96px) overflow=0px altura=800px
- convite-invalido.html: foco=h1 h1=«Este convite não vale mais» (top 96px) overflow=0px altura=800px

## 8 · Prints 1:1 (`03-dossiers/prints/`)

`iv-01-padrao-360--escuro.png`, `iv-01-padrao-360--claro.png`, `iv-01-padrao-1280--escuro.png`, `iv-01-padrao-1280--claro.png`, `iv-01-opcoes-360--escuro.png`, `iv-01-enviado-360--escuro.png`, `iv-01-erro-campo-360--escuro.png`, `iv-01-nao-saiu-360--escuro.png`, `iv-01-offline-lista-360--escuro.png`, `iv-01-textos-longos-360--escuro.png`, `iv-01-enviado-1280--escuro.png`, `iv-02-confirmando-360--escuro.png`, `iv-02-confirmando-360--claro.png`, `iv-02-cooldown-360--claro.png`, `iv-02-legado-360--escuro.png`, `iv-03-padrao-360--escuro.png`, `iv-03-padrao-1280--escuro.png`, `iv-04-padrao-360--escuro.png`, `iv-05-outro-email-360--escuro.png`, `iv-06-nao-vale-360--escuro.png`, `iv-06-nao-vale-360--claro.png`, `delta-membros-360--escuro.png`

## 9 · O que NÃO foi verificado `[NV]`

- leitor de tela real (NVDA/VoiceOver/TalkBack) e ordem de anúncio dos `role=status`/`role=alert`
- Safari/iOS (`safe-area`, `100dvh`, `color-scheme` antes do paint) e Firefox
- zoom 200% e alto contraste do Windows
- leitor de e-mail e clientes reais (Gmail, Outlook, Apple Mail), entregabilidade (Resend, SPF/DKIM/DMARC) e `prefers-color-scheme` no HTML do e-mail — o e-mail **não** foi renderizado (nota de layout)
- tempos de resposta reais (o cooldown de 60 s e o envio foram simulados no cliente, em 45 s e 0,6–0,9 s)
