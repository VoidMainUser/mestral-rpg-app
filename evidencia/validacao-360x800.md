# Validação A9 — 360×800 — Mestral RPG (protótipo A7)

## Ambiente
- Navegador: Chromium 156.0.8078.4 (Playwright, headless) · SO: Windows 11 · viewport **360×800 CSS**, `isMobile=true`, `hasTouch`, DPR 2 (emulação iPhone via `devices`, viewport forçado a 360×800) · screenshots **720×1600 px físicos** (deviceScaleFactor 2)
- Servidor: `python3 -m http.server 8123 --directory …/ux/07-prototipo` (efêmero; encerrado ao fim)
- Git do protótipo validado: `b3fe0b3` · Data: 2026-12-29 · Papéis: mestre / jogador (Rafa) / visitante
- Nota de ambiente honesta: uma primeira passada com `deviceScaleFactor:2` sem device iPhone caiu em viewport 980×2178 (bug do harness, **descartado**); todos os números/screenshots abaixo são da passada válida com viewport CSS 360×800 confirmada (`innerWidth=360, innerHeight=800`).
- Screenshots: `screenshots/360x800/*.png` (28 arquivos úteis 720×1600; 4 regenerados na passada válida).

## Medições-base (iguais ao 1280 salvo onde indicado)
- **Overflow:** 20 rotas — `scrollWidth == innerWidth == 360` em todas; nenhum elemento estoura pela direita (checagem `right <= innerWidth+1` verdadeira nas rotas críticas).
- **Alvos:** mínimo 44×44 px, **exceto** link «Licença e créditos» 102×17 px (FALHA-1, idêntica ao desktop) e «Ajuda → Este dispositivo» 265×36 px em Ajustes (<44 de altura). Abas viram dock inferior de 5 itens tocáveis; sub-abas em tira horizontal.
- **Contraste:** escuro idêntico ao 1280 (Mesa 5,44; Ficha/Combate 4,50 no limite — 0 falhas); claro Mesa 5,61 / Ficha 5,64 / Combate 5,11 — 0 falhas.
- **Foco/Esc/Sub-abas/Tema:** mesmos resultados do 1280 (outline 2px; Esc devolve foco; seta troca sub-aba; Claro persiste após reload). Prints `teclado-foco-360.png`, `overlay-destinatario-360.png`, `tema-claro-*-360.png`.

## Resultado por critério
Mesma régua do arquivo 1280×720. Divergências próprias do viewport móvel marcadas; o restante replica o veredito do desktop (evidência em `screenshots/360x800/`).

| AC | Resultado | Evidência / diferença no 360 |
|---|---|---|
| AC-001 | OK | scrollWidth=360=innerWidth nas 20 rotas; `AC-001-mesa-360-mestre-escuro.png` |
| AC-002 | OK | overlay Destinatário cabe em 360, alvos internos ≥44 (`overlay-destinatario-360.png`) |
| AC-003 | NV | palavra longa não colada |
| AC-004 | OK | título/estado/ação principal legíveis; compositor acima do dock |
| AC-005 | OK | título+estado no topo nas 5 abas |
| AC-006 | OK | Rolar em 1 gesto (`rolagem-cd-360.png`) |
| AC-007 | OK | dock inferior 5 abas alcançável, `aria-current` na ativa |
| AC-008 | FALHA | link 17 px (FALHA-1) — única não conformidade de alvo além do Ajustes 36 px |
| AC-009 | OK* | vale nos dois; falha é a mesma do desktop (FALHA-1) |
| AC-010 | NV | teclado virtual real indisponível |
| AC-011 | NV | sem aparelho com recorte |
| AC-012 | OK | foco 2px visível (`teclado-foco-360.png`) |
| AC-013 | OK | ordem com abas por último no DOM móvel (amostra) |
| AC-014 | OK | Esc fecha e devolve foco |
| AC-015 | OK* | setas selecionam; Home sem retorno (observação) |
| AC-016 | OK | skip-link 1º Tab |
| AC-017 | OK | nomes acessíveis dos chips |
| AC-018 | NV | sem leitor de tela |
| AC-019 | OK | contraste escuro 0 falhas |
| AC-020 | OK | tudo por toque/Enter |
| AC-021 | OK | selos textuais |
| AC-022 | OK | PT-BR de mesa |
| AC-023 | OK | 0 recursos externos |
| AC-024 | OK | Aparência primeiro bloco da Ajuda (`ajuda-tema-escuro-360.png`) |
| AC-025 | OK | escuro padrão |
| AC-026 | OK | persiste após reload |
| AC-027 | NV | flash não capturado frame a frame |
| AC-028 | OK | claro/escuro 0 falhas |
| AC-029 | FALHA | FALHA-1 persiste no claro |
| AC-030 | OK* | estados legíveis no claro (amostra) |
| AC-031 | OK | Mesa/Ficha/Combate claros sem quebra (`tema-claro-*-360.png`) |
| AC-032 | NV | não exercitado até o fim |
| AC-033 | OK* | teclado no segmented |
| AC-034 | OK | 3 papéis, mesmo tema |
| AC-035 | OK* | apontamento por aba |
| AC-036 | NV | 3 passos não percorridos |
| AC-037 | OK* | vazio ensina |
| AC-038 | NV | exaustivo não feito |
| AC-039 | OK | `aria-invalid`+foco (`editar-erro-360.png`, 1080×2400 descartado→regenerado 720×1600) |
| AC-040 | NV | esqueleto sem `aria-busy` medido |
| AC-041 | OK | fila offline sem total (`offline-fila-360.png`) |
| AC-042 | OK | sem duplicar após reload (1→1) |
| AC-043 | OK | jogador sem controles de mestre (`mesa-jogador-360-escuro.png`) |
| AC-044 | OK | visitante só prévia (`convite-previa-360.png`) |
| AC-045 | OK* | sussurro direcional |
| AC-046 | OK | nota só-mestre invisível + rota direta negada |
| AC-047 | OK | handout só título ao jogador |
| AC-048 | OK | projeção por campos (`npc-lobo-projetado-360.png`) |
| AC-049 | OK* | privada só mestre |
| AC-050 | OK | rota GM redireciona |
| AC-051 | OK | dono edita, alheia leitura |
| AC-052 | NV | parcial (`primeiro-uso-360.png`) |
| AC-053 | OK* | alerta de login |
| AC-054 | NV | fluxo válido não executado |
| AC-055 | OK | prévia e estados |
| AC-056 | NV | aceite e2e não executado |
| AC-057 | OK | licença |
| AC-058 | OK* | lista por papel |
| AC-059 | OK* | criar campanha (amostra) |
| AC-060 | NV | importar real não executado |
| AC-061 | OK | feed único 9 tipos |
| AC-062 | OK* | presença/badge |
| AC-063 | OK | destinatário por papel |
| AC-064 | OK | mensagem+rolagem mesmo compositor |
| AC-065 | OK | CD com veredito |
| AC-066 | OK* | gramática na folha Expressão |
| AC-067 | OK* | Filtrar chips ≥44 |
| AC-068 | NV | chip «N novas» não exercitado |
| AC-069 | OK | pendentes honestos |
| AC-070 | NV | parcial |
| AC-071 | OK | fichas por papel |
| AC-072 | OK | contagem exata 3 do Bardo; bloqueio com mensagem |
| AC-073 | OK | «Borin A9… PV 8/8 CA 11» (`template-salvo-360.png`) |
| AC-074 | OK* | derivados+selos (amostra) |
| AC-075 | OK* | rolar da folha |
| AC-076 | OK | V/D com descartado visível |
| AC-077 | OK* | Caída+contador (`ficha-caida-360.png`); sequências NV |
| AC-078 | OK* | validação editar |
| AC-079 | NV | vazio por papel parcial |
| AC-080 | NV | iniciar não executado |
| AC-081 | NV | avulso/vínculo não executados |
| AC-082 | OK | rodada/turno/próximo avança (`combate-folha-360.png`) |
| AC-083 | OK* | condição removível |
| AC-084 | OK* | dano/cura folha PV |
| AC-085 | NV | turno do caído não exercitado |
| AC-086 | NV | encerrar não executado |
| AC-087 | OK | caderno por papel (`caderno-jogador-360.png`) |
| AC-088 | OK | padrão Só mestre (`nota-editor-360.png`) |
| AC-089 | OK | aviso handout (`handout-aviso-360.png`) |
| AC-090 | OK* | sessões/crônica (amostra) |
| AC-091 | NV | exclusões não concluídas |
| AC-092 | OK | buscas Wolf/lobo/vazio (`catalogo-busca-360.png`) |
| AC-093 | OK* | registro/crédito (amostra) |
| AC-094 | OK | NPC mesa (`npc-mesa-jogador-360.png`) |
| AC-095 | NV | CRUD NPC não executado |
| AC-096 | OK | compartilhar 0→desabilitado (`compartilhar-npc-360.png`) |
| AC-097 | OK | ⚙ só mestre |
| AC-098 | NV | parcial |
| AC-099 | OK* | convites (amostra) |
| AC-100 | NV | export/import real não executados |
| AC-101 | OK* | ajuda por papel |
| AC-102 | OK* | glossário (amostra) |
| AC-103 | OK | 404 com saída (`404-360.png` regenerado válido) |
| AC-104 | OK* | recarregável |

## Falhas
Idêntica ao desktop — **FALHA-1 (AC-008/009/029)**: link «Licença e créditos» 102×17 px (e «Ajuda → Este dispositivo» 265×36 px em Ajustes) abaixo de 44 px. Esperado ≥44×44; obtido 17/36 px de altura. Print: `screenshots/360x800/campanhas` via MED-ALVO (contexto em `404-360.png`). Severidade P0 pela régua A8; correção no A11.
