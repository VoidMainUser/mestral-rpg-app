# 05 · Handoff para o E3 (artefatos + `ux\08` + `ux\03`) e o U6 (e2e)

- **Card:** E2 · **Data:** 2026-12-30 · **Espelho em HTML:** `index.html` §6 (abrível offline).
- **Regra:** o E3 **copia** classes e CSS; o U6 **consulta** seletores e atributos. Nada aqui muda fluxo, ordem, copy ou critérios do E1 — quando mudou algo visual, está em `06-divergencias-e-decisoes.md`.

## 1 · Arquivos a consumir

| Arquivo | O que é |
|---|---|
| `css\account-delete-ui.css` | fonte única (auth-ui.css + extensões). **Copiar inteiro** para mockups/protótipo, ou copiar só `css\extensoes-ds.css` sobre o `auth-ui.css` que o U3 já usa |
| `css\extensoes-ds.css` | só o delta: 1 token + C1 destrutivo + C3 seleção + C7 cartão + C15 diálogo + C33–C41 |
| `index.html` | catálogo offline (componentes C33–C41 com palco nos 2 temas + 58 quadros 1:1 + tabelas medidas + handoff) |
| `telas\conta.html` · `telas\conta-excluir.html` · `telas\conta-excluida.html` | amostras 1:1 com `?tema=claro` (a de excluir tem validação local viva; envio simulado) |
| `telas\dialogo-excluir.html` | C39 ao vivo (fora do fluxo) |
| `03-dossiers\prints\*.png` | 19 prints 1:1 dos quadros-chave (360/1280, escuro/claro) |
| `03-dossiers\prints\medicoes.json` | números brutos de contraste/alvo/overflow/dobra/foco |
| `03-dossiers\gerar_catalogo.py` · `03-dossiers\medir.mjs` | gerador do pacote e da medição (reprodutíveis) |

## 2 · Mapa componente → classe → tokens → telas

| ID | Componente | Classes | Tokens que importam | Telas |
|---|---|---|---|---|
| C33 | Moldura de tela de conta | `.ms-auth.ms-conta` · `.ms-conta__cartao` · `.ms-conta__cabeca` · `.ms-conta__voltar` · `.ms-conta-sec` · `.ms-conta-sec__titulo` · `.ms-conta-sec__texto` · `.ms-conta-id` (+`__avatar`/`__nome`/`__email`) · `.ms-conta__rodape` · `.ms-nota` | `--largura-conta-cartao` (novo) · `--cor-fundo` · `--cor-superficie-1` · `--cor-linha` · `--cor-linha-forte` · `--raio-lg` · `--sombra-2` · `--altura-cabecalho` | SC-01, SC-02, SC-03, deltas |
| C34 | Zona de perigo | `.ms-perigo` · `__titulo` · `__texto` · `__nota` | `--cor-linha-forte` · `--cor-destrutivo-borda` · C1 destrutivo | SC-01 |
| C35 | Lista de consequências | `.ms-conseq` · `__item` | `--cor-texto-2` · `--cor-texto` · `--cor-texto-3` | SC-02 |
| C36 | Cartão de mesa | `.ms-mesa` · `__texto` · `__campo` + `.ms-selecao` (C3) | `--cor-superficie-1/2` · `--cor-linha` · `--raio-md` · `--cor-erro` | SC-02 |
| C37 | Linha «Falta: …» | `.ms-falta` | `--cor-texto-2` | SC-02, C39 |
| C38 | Bloco «Confirmar a exclusão» | `.ms-confirmar` · `__introducao` · `__acoes` · `__enviando` | `--cor-linha-forte` · C2/C26/C28/C31 · C1 destrutivo | SC-02 |
| C39 | Diálogo destrutivo (fora do fluxo) | `dialog.ms-dialogo.ms-dialogo--conta` · `.ms-dialogo__caixa/__cabeca/__titulo/__consequencia/__acoes/__form` | `--largura-dialogo` · `--sombra-3` · `--cor-erro*` · `--z-dialogo` | componente |
| C40 | Tela final | `.ms-fim` · `__topo` · `__selo` · `__acoes` | `--cor-sucesso*` · `--cor-primaria` · C29 | SC-03 |
| C41 | Deltas | `.ms-cartao-conta` · `__acoes` · `.ms-cartao` (C7) | `--cor-superficie-1` · `--cor-linha` | `/campanhas`, Ajuda |

## 3 · Seletores e ganchos de teste (U6)

| Peça | Seletor | Estado / atributo | Critério |
|---|---|---|---|
| Moldura | `.ms-conta .ms-auth__cartao` | — | ED-03 |
| Zona de perigo | `.ms-perigo` | último bloco de `/conta` | ED-01 |
| Botão de entrada | `.ms-perigo .ms-btn--destrutivo` | `href="/conta/excluir"` · 48 px | ED-02 |
| Voltar | `.ms-conta__voltar` | `href="/conta"` / `/campanhas` | ED-02 |
| Mesa de mestre | `.ms-mesa .ms-selecao` | `aria-required="true"` · `aria-invalid` | ED-16/17 |
| Exportar | `.ms-conta-sec .ms-btn--secundario` | `ms-btn--quebra` (nome longo) | ED-22 |
| Linha «Falta» | `.ms-falta` | `role="status"` · `:empty` quando nada falta | ED-25/11 |
| Bloco de confirmação | `.ms-confirmar` | — | ED-15 |
| Senha atual | `#f-senha` · `.ms-campo-senha__alternar` | `type=password` · `autocomplete=current-password` · `aria-pressed` | ED-23 |
| E-mail da conta | `#f-email` | `type=email` · `autocomplete=off` · `aria-describedby="ajuda-email"` | ED-24 |
| Palavra EXCLUIR | `#f-excluir` | `autocapitalize="characters"` · `maxlength=20` | ED-25 |
| Ação destrutiva | `.ms-confirmar .ms-btn--destrutivo` | `disabled` → habilitado · `.is-carregando` + `aria-busy` no `<form>` | ED-25/26 |
| Ação segura | `.ms-confirmar .ms-btn--secundario` | **antes** do destrutivo no DOM · `href="/conta"` | ED-06/07 |
| Alerta de ação | `.ms-confirmar .ms-alerta[role=alert]` | `tabindex="-1"` · 1 por erro | ED-11/27–29 |
| Tela final | `.ms-fim` | `h1` · `[role=status]` eco | ED-31 |
| Diálogo (fora do fluxo) | `dialog.ms-dialogo--conta` | `showModal()` · `autofocus` no [Cancelar] | **ED-26: não usar** |

> Os `id` (`f-senha`, `f-email`, `f-excluir`, `sel-…`) são os do catálogo/amostras; o U5/U6 pode prefixar por rota (`conta-excluir-f-senha`) mantendo os `aria-describedby` coerentes.

## 4 · Ordem de foco de SC-02 (fonte: DOM = visual)

`h1` → `[← Sua conta]` → `[select de mestre]` → `[Exportar «…» (JSON)]` → `[Política de Privacidade]` → `Senha atual` → `[Mostrar]` → `Digite EXCLUIR` → `[Cancelar]` → `[Excluir minha conta]`.

**Atenção (divergência com o ED-06):** o critério lista `[Política de Privacidade]` como **último** controle; a estrutura do E1 §2 (e o ASCII de `05` §2) coloca o link no bloco 3 («O que não é apagado»), antes dos campos. O E3/U6 deve conferir esta ordem (e ajustar o texto do AC-148/ED-06), **não** a do ED-06. Detalhe em `06-divergencias-e-decisoes.md` §2.

## 5 · O que vira quadro no E3

- **Wireframes (`ux\04`):** SC-01 (6 estados), SC-02 (mínimo: falta/pronto, senha errada, 409, só-Google, mestre com outros, mestre único, jogador), SC-03 (3), 2 deltas.
- **Mockups (`ux\06`):** as 3 telas × 2 viewports × 2 temas + os estados acima; **a dobra** de SC-02 em 360 (destrutivo fora) e a rolagem de SC-02 em 1280.
- **Protótipo (`ux\07`):** `#/conta`, `#/conta/excluir`, `#/conta/excluida` (pública), perfis de demo (senha / só-Google / mestre com outros / mestre único / jogador / sem mesas / única conta) e os erros (senha errada, 409, 429, 5xx, offline). Deltas em `#/campanhas` e `#/c/:id/ajuda`.
- **`ux\08`:** AC-143…AC-178 (um por ED), com a nota da ordem de foco do §4.
- **`ux\03`:** deltas do E1 §2 (não feitos aqui).

## 6 · Como copiar sem quebrar (5 regras)

1. **Container, não media query.** A troca 360 → cartão de 600 px é `@container (min-width:720px)` sobre `.ms-auth` (`container-type:inline-size`). Em `<iframe>` pode trocar por `@media`; em quadro do catálogo, **não**.
2. **Dois temas, um só componente.** Claro = `html[data-tema="claro"]` no app; no catálogo, `data-tema` no contêiner do quadro. Nenhum componente duplicado; nenhum hex fora dos tokens.
3. **Estados congelados só no catálogo.** Em produção valem os atributos: `disabled`, `aria-invalid`, `aria-describedby`, `aria-busy`, `role="alert"`, `role="status"`, `aria-pressed`, `autofocus` (só no C39).
4. **O diálogo C39 não entra no fluxo da conta** (ED-26). Se o E3 desenhar protótipo, o caminho é `#/conta` → `#/conta/excluir` → `#/conta/excluida`, sem `[role=dialog]`.
5. **Ritmo compacto em ≥ 720 é necessário**: sem ele SC-01 mede 779 px e não cabe em 720 (ED-03). Está no `@container` de `extensoes-ds.css`.

## 7 · Comandos

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven
python3 ux/16-auth-account-delete-ui/03-dossiers/gerar_catalogo.py
node    ux/16-auth-account-delete-ui/03-dossiers/medir.mjs
python3 -m http.server 8116 --directory ux/16-auth-account-delete-ui
# http://localhost:8116/  ·  http://localhost:8116/telas/conta-excluir.html?tema=claro
```
