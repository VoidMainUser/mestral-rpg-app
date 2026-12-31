# 22 · Medições — saída comentada de `medir.mjs` (Chromium headless / Playwright)

- **Card:** M2 · **Data:** 2026-12-30 · **Comando:** `node ux/22-conta-membros-ui/03-dossiers/medir.mjs` (depois `gerar_catalogo.py` de novo para o catálogo exibir os números).
- **Bruto:** `prints/medicoes.json` · **Prints:** 53 PNGs 1:1 de `.fr__moldura` (360×800 / 1280×720, escuro/claro) + `og/mestral-rpg-1200x630.png`.
- **Quadros varridos:** 128 (64 estados × 2 viewports) · **prints:** 53

## 1 · Varredura do DOM (128 quadros × 2 temas)

| Medida | Escuro | Claro |
|---|---|---|
| Nós de texto | 3004 | 3004 |
| Menor razão de texto | 5,93:1 | 4,65:1 |
| Onde | ms-btn ms-btn--48 ms-btn--bloco ms-btn-- — «Excluir minha conta» | ms-btn ms-btn--perigo ms-btn--48 — «Sair da campanha» |
| Falhas de texto | 0 | 0 |
| Isentos | 28 | 28 |
| Menor isento | 4,07:1 | 2,7:1 |
| Controles | 997 | 997 |
| Menor alvo (px) | 44 | 44 |
| Onde (alvo) | a.ms-auth-topo__marca «Mestral» 98×44 | a.ms-auth-topo__marca «Mestral» 98×44 |
| Alvos < 44 px | 0 | 0 |
| Ações 48 < 48 px | 0 | 0 |
| Quadros com overflow horizontal | 0 | 0 |

**Pares de token (36):** menor texto `--cor-destrutivo-borda / --cor-fundo — 4,65:1 no claro` · menor UI escuro **3,57** · claro **3,84** · 0 falhas.

**Molduras de componente (21):** 118 textos · mín **4.65:1** · 28 controles · mín alvo **44 px** · 0 falhas de texto · 0 alvos < 44.

## 2 · Dobra em 360×800 (tema escuro)

| Tela · estado | h1 (px) | 1º bloco/ação (px) | Observação |
|---|---|---|---|
| CM-01 · padrao | 156 | 72 | h1 + e-mail + «Como você entra» acima da dobra; perigo abaixo |
| CM-01 · so-google | 156 | 72 | h1 + e-mail; [Definir senha] no bloco Senha |
| CM-01 · sair-fila | 156 | 72 | confirmação inline no bloco Sair |
| CM-01 · erro | 156 | 72 | alerta + [Tentar de novo] |
| CM-02 · padrao | 156 | 72 | h1 + campo + [Salvar senha] |
| CM-03 · padrao | 169 | 244 | h1 + 1ª linha + ações na linha do jogador |
| CM-03 · confirmar-remover | 169 | 244 | grupo inline na linha da Marina (foco em Cancelar) |
| CM-03 · confirmar-transferir | 169 | 244 | painel inline de transferir |
| CM-03 · mestre-unico | 169 | 545 | vazio (convite) + bloco Sair da mesa + [Abrir Ajustes] |
| CM-03 · carregando | 169 | — | esqueleto 5 linhas |
| CM-04 · padrao | 125 | 853 | h1 + lista somente leitura |
| CM-04 · confirmando | 125 | — | confirmação inline de sair |
| CM-05 · padrao | 96 | 318 | h1 + aviso (role=status) + Google |
| CM-05 · credencial | 96 | 242 | 401 do login = erro de campo, sem aviso de sessão |

**Rolagem em 360:** 39 de 64 estados rolam (altura > 800).

## 3 · 1280×720 — altura real (px)

| Quadro | h1 | 1ª ação | 1ª linha | altura | cabe em 720? |
|---|---|---|---|---|---|
| fr-cm-01-padrao-1280 | 205 | 125 | — | 788 | não (rola 68) |
| fr-cm-01-so-google-1280 | 205 | 125 | — | 811 | não (rola 91) |
| fr-cm-01-so-google-sem-1280 | 205 | 125 | — | 732 | não (rola 12) |
| fr-cm-01-so-senha-1280 | 205 | 125 | — | 788 | não (rola 68) |
| fr-cm-01-sair-fila-1280 | 205 | 125 | — | 891 | não (rola 171) |
| fr-cm-01-erro-sair-1280 | 205 | 125 | — | 901 | não (rola 181) |
| fr-cm-01-sucesso-1280 | 266 | 125 | — | 849 | não (rola 129) |
| fr-cm-01-carregando-1280 | 205 | 125 | — | 720 | sim |
| fr-cm-01-erro-1280 | 205 | 125 | — | 720 | sim |
| fr-cm-01-offline-1280 | 205 | 125 | — | 720 | sim |
| fr-cm-01-erro-429-1280 | 205 | 125 | — | 720 | sim |
| fr-cm-01-longos-1280 | 205 | 125 | — | 836 | não (rola 116) |
| fr-cm-02-padrao-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-vazio-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-curta-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-enviando-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-ja-tem-senha-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-erro-429-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-erro-5xx-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-offline-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-carregando-1280 | 209 | 129 | — | 720 | sim |
| fr-cm-02-longos-1280 | 227 | 129 | — | 720 | sim |
| fr-cm-03-padrao-1280 | 137 | 221 | 285 | 792 | não (rola 72) |
| fr-cm-03-confirmar-remover-1280 | 137 | 221 | 285 | 1054 | não (rola 334) |
| fr-cm-03-confirmar-remover-2p-1280 | 137 | 221 | 285 | 1054 | não (rola 334) |
| fr-cm-03-confirmar-remover-3p-1280 | 137 | 221 | 285 | 1054 | não (rola 334) |
| fr-cm-03-arquivada-1280 | 137 | 221 | 285 | 792 | não (rola 72) |
| fr-cm-03-arquivada-confirmar-1280 | 137 | 221 | 285 | 1090 | não (rola 370) |
| fr-cm-03-removendo-1280 | 137 | 221 | 285 | 1054 | não (rola 334) |
| fr-cm-03-erro-remover-404-1280 | 137 | 285 | 349 | 1179 | não (rola 459) |
| fr-cm-03-erro-remover-5xx-1280 | 137 | 221 | 285 | 1114 | não (rola 394) |
| fr-cm-03-confirmar-transferir-1280 | 137 | 221 | 285 | 1063 | não (rola 343) |
| fr-cm-03-transferir-marcado-1280 | 137 | 221 | 285 | 1063 | não (rola 343) |
| fr-cm-03-transferindo-1280 | 137 | 221 | 285 | 1063 | não (rola 343) |
| fr-cm-03-erro-transferir-403-1280 | 137 | 221 | 285 | 1124 | não (rola 404) |
| fr-cm-03-erro-transferir-offline-1280 | 137 | 221 | 285 | 1124 | não (rola 404) |
| fr-cm-03-sucesso-remover-1280 | 137 | 285 | 349 | 755 | não (rola 35) |
| fr-cm-03-sucesso-remover-2p-1280 | 137 | 285 | 349 | 755 | não (rola 35) |
| fr-cm-03-sucesso-remover-0p-1280 | 137 | 285 | 349 | 774 | não (rola 54) |
| fr-cm-03-vazio-1280 | 137 | 499 | 221 | 720 | sim |
| fr-cm-03-mestre-unico-1280 | 137 | 499 | 221 | 800 | não (rola 80) |
| fr-cm-03-carregando-1280 | 137 | None | 248 | 720 | sim |
| fr-cm-03-erro-carga-1280 | 137 | 394 | — | 720 | sim |
| fr-cm-03-offline-1280 | 137 | 285 | 349 | 856 | não (rola 136) |
| fr-cm-03-erro-429-1280 | 137 | 285 | 349 | 1188 | não (rola 468) |
| fr-cm-03-longos-1280 | 137 | 221 | 285 | 811 | não (rola 91) |
| fr-cm-04-padrao-1280 | 113 | 729 | 196 | 809 | não (rola 89) |
| fr-cm-04-confirmando-1280 | 113 | None | 196 | 1015 | não (rola 295) |
| fr-cm-04-confirmando-3p-1280 | 113 | None | 196 | 1037 | não (rola 317) |
| fr-cm-04-arquivada-1280 | 113 | 729 | 196 | 809 | não (rola 89) |
| fr-cm-04-saindo-1280 | 113 | None | 196 | 911 | não (rola 191) |
| fr-cm-04-erro-409-1280 | 113 | 854 | 261 | 934 | não (rola 214) |
| fr-cm-04-erro-429-1280 | 113 | 789 | 196 | 869 | não (rola 149) |
| fr-cm-04-erro-5xx-1280 | 113 | 789 | 196 | 869 | não (rola 149) |
| fr-cm-04-offline-1280 | 113 | 793 | 261 | 873 | não (rola 153) |
| fr-cm-04-carregando-1280 | 113 | None | 224 | 720 | sim |
| fr-cm-04-erro-carga-1280 | 113 | 370 | — | 720 | sim |
| fr-cm-05-padrao-1280 | 161 | 369 | — | 823 | não (rola 103) |
| fr-cm-05-so-aviso-1280 | 161 | 299 | — | 753 | não (rola 33) |
| fr-cm-05-perdidos-1-1280 | 161 | 369 | — | 823 | não (rola 103) |
| fr-cm-05-voltar-convite-1280 | 161 | 369 | — | 902 | não (rola 182) |
| fr-cm-05-credencial-1280 | 161 | 293 | — | 747 | não (rola 27) |
| fr-cm-05-offline-1280 | 161 | 295 | — | 749 | não (rola 29) |
| fr-cm-05-erro-429-1280 | 161 | 273 | — | 727 | não (rola 7) |

## 4 · Cartão OG — `og/mestral-rpg-1200x630.png`

| Medida | Valor | Limite |
|---|---|---|
| Arquivo | 1200×630 px · 179,1 KB | 1200×630 · ≤ 300 KB |
| Tipo | RGB (color type 2) · opaco | PNG opaco |
| Lockup | 288..912 × 163..467 px (624×304) · dentro dos 90%: sim · dentro do recorte 1:1: sim | 90% centrais + recorte 1:1 (285..915) |
| Margem | 163 px | ≥ 64 px |
| Cap height | 67 px (16,8 px em 300×157) | ≥ 60 px (≥ 15 px) |
| Contraste wordmark | 15,75:1 | ≥ 4,5:1 |
| Contraste símbolo | 10,10:1 | ≥ 3:1 |
| `ok` | **True** | — |

## 5 · Telas vivas — roteiro de foco/interação (saída do `medir.mjs`)

```text
conta.html: ativo=h1 · e-mail=P · inputs=0 (só a busca do navegador? não: 0 na tela) · overflow=0px · [Sair] → role=group «t-conf-sair-tela» foco=«Cancelar» · Esc → grupo some, foco=«Sair» · membros-mestre.html: ativo=h1 linhas=4 overflow=0px · [Remover Marina] → role=group «Remover Marina Costa da mesa?» foco=«Cancelar» · Esc → grupo fecha, foco=«Remover Marina Costa da mesa» · confirmar → linhas=3 status=«Marina Costa não está mais na mesa. O personagem fica na mesa.» foco=h1 marina=false · [Transferir mestre p/ Bia] → role=group «Transferir mestre para Bia Nunes?» foco=«Cancelar» checkbox=true label=105px aria-describedby=ajuda-sair-vivo «Seus personagens e as suas mensagens ficam na mesa.» · Tab painel: cancelar → Tab → confirmar-transferir → Shift+Tab → cancelar → Shift+Tab → checkbox → Tab → cancelar (ok=true) · confirmar → status=«Agora Bia Nunes é o mestre desta mesa. Você passou a jogador.» ações=0 subabas=false seloBia=«Mestre» papelEu=«Jogador» · membros-jogador.html: ativo=h1 botõesLinha=0 subabas=false overflow=0px · [Sair da campanha] → role=group «Sair de «Crônicas do Vale»?» foco=«Cancelar» · Esc → grupo=false foco=«Sair da campanha» · confirmar → status=«Você saiu de «Crônicas do Vale». (Destino: /campanhas)» foco=h1 · conta-definir-senha.html: ativo=h1 overflow=0px altura=800px · vazio → «Digite uma senha.» aria-invalid=true foco=f-nova-senha-tela · curta → «A senha precisa de pelo menos 10 caracteres.» foco=f-nova-senha-tela · enviando → aria-busy=true botão=«Salvando…» · fim → status=«Senha criada. Agora você também entra com e-mail e senha.» foco=h1 formVisivel=false · entrar-sessao.html: ativo=h1 aviso=status «Sua sessão expirou.Entre de novo para continuar.Depois de entrar, você volta par…» alert=0 overflow=0px altura=800px
```

Resumo do que foi exercitado (todas passaram):

- **`conta.html`**: foco inicial no `h1`; e-mail é `<p>` e `inputs = 0`; overflow 0; [Sair] → `role=group` com `aria-labelledby`, foco em «Cancelar»; `Esc` fecha e devolve o foco a «Sair».
- **`membros-mestre.html`**: 4 linhas; [Remover Marina] → grupo na linha, foco em «Cancelar»; `Esc` → foco volta a «Remover Marina Costa da mesa»; confirmar → 3 linhas, status «Marina Costa não está mais na mesa. O personagem fica na mesa.», foco no `h1`; [Transferir mestre p/ Bia] → grupo com checkbox (label 105 px, `aria-describedby` → «ajuda-sair-vivo»), foco em «Cancelar»; sequência de Tab do painel exercitada (cancelar → Tab → confirmar-transferir → Shift+Tab → cancelar → Shift+Tab → checkbox → Tab → cancelar); confirmar → status «Agora Bia Nunes é o mestre desta mesa. Você passou a jogador.», **0 ações de mestre restantes**, sub-abas somem, Bia ganha selo e o cabeçalho vira «Jogador».
- **`membros-jogador.html`**: 0 botões de linha, sem `tablist`; [Sair da campanha] → grupo, foco em «Cancelar»; `Esc` devolve o foco; confirmar → status e foco no `h1`.
- **`conta-definir-senha.html`**: vazio → «Digite uma senha.» + `aria-invalid=true` + foco no campo; curta → «A senha precisa de pelo menos 10 caracteres.»; válida → `aria-busy=true`, botão «Salvando…», depois banner de sucesso e foco no `h1` (formulário oculto).
- **`entrar-sessao.html`**: foco no `h1`; aviso `role=status` «Sua sessão expirou.…»; `role=alert` = 0; overflow 0.

## 6 · Prints (`03-dossiers/prints/`)

53 arquivos PNG nomeados `cm-0X-<estado>-<vp>--<tema>.png` (ex.: `cm-01-padrao-360--escuro.png`, `cm-01-padrao-1280--claro.png`, `cm-03-confirmar-transferir-360--claro.png`, `cm-05-padrao-360--claro.png`). Quadros-chave:

- **CM-01:** padrão (360/1280, escuro/claro), só-Google, sair-fila, erro, **erro-sair**, offline, carregando, longos, sucesso
- **CM-02:** padrão (360/1280), vazio, curta, já-tem-senha, enviando (1280)
- **CM-03:** padrão (360 escuro/claro, 1280), confirmar-remover (escuro/claro), **confirmar-remover-3p**, **arquivada**, **arquivada-confirmar**, confirmar-transferir (escuro/claro), transferir-marcado (1280), erro-remover-5xx, mestre-unico, vazio (claro), offline, carregando, sucesso-remover (1280), **sucesso-remover-2p**, longos
- **CM-04:** padrão (360 escuro, 1280 claro), confirmando (escuro/claro), **confirmando-3p**, **arquivada**, erro-409
- **CM-05:** padrão (360 escuro/claro, 1280), credencial, voltar-convite, offline, so-aviso (claro)

## 7 · Reproduzir

```bash
python3 ux/22-conta-membros-ui/03-dossiers/gerar_catalogo.py
node ux/22-conta-membros-ui/03-dossiers/medir.mjs
python3 ux/22-conta-membros-ui/03-dossiers/gerar_catalogo.py   # embute os números no catálogo
python3 ux/22-conta-membros-ui/03-dossiers/gerar_dossie_medicoes.py
```

## SOURCES (NAVEGAÇÃO — DOSSIER)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\prints\medicoes.json` → números brutos
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\medir.mjs` → script de medição/exportação
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\02-analysis\04-contraste-alvos-medicoes.md` → leitura dos números
