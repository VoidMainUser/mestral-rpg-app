# Validação A9 — 1280×720 — Mestral RPG (protótipo A7)

## Ambiente
- Navegador: Chromium 156.0.8078.4 (Playwright, headless) · SO: Windows 11 · viewport 1280×720 · DPR 1
- Servidor: `python3 -m http.server 8123 --directory …/ux/07-prototipo` (efêmero; encerrado ao fim — ver resumo)
- Git do protótipo validado: `b3fe0b3` · Data: 2026-12-29 · Papéis: mestre / jogador (Rafa) / visitante
- Harness temporário fora do projeto (scratch do perfil), removido no teardown. Nenhum arquivo do protótipo alterado neste card.
- Screenshots desta pasta: `screenshots/1280x720/*.png` (30 arquivos, PNG 1280×720).

## Medições-base (repetidas em 360×800 com os mesmos números, salvo indicação)
- **Overflow (MED-360):** 20 rotas medidas — `scrollWidth == innerWidth == 1280` em todas; nenhum elemento com `right > innerWidth+1`.
- **Alvos (MED-ALVO):** mínimo 44×44 px em todas as rotas, **exceto** links de texto inline do rodapé (17 px de altura): «Licença e créditos» 102×17 (AC-008/AC-009/AC-029 → ver FALHA-1) e «Ajuda → Este dispositivo» 140×17 em Ajustes. Checkboxes do editor têm caixa 1×1 px mas **label clicável ≥140×52 px** (alvo efetivo OK; registrado como observação, não falha). Linhas roláveis (perícias/ataques) ≥44 px.
- **Contraste escuro (MED-CONTRASTE):** Mesa mín 5,44:1 (96 nós); Ficha 4,50:1 — exatamente no limite, texto «PV» (161 nós, 0 abaixo de 4,5); Combate 4,50:1 («1», 60 nós); Ajuda 6,02; Campanhas 8,85; Convite 6,02. **0 falhas.**
- **Contraste claro:** Mesa 5,61; Ficha 5,64; Combate 5,11 — **0 falhas**.
- **Externo (AC-023):** 0 `<link rel=stylesheet>`, 0 `<script src>`, sem `@import`, 0 erros de página/console/requisição nos fluxos exercitados.
- **Foco (MED-FOCO):** sequência Tab a partir do skip-link com `outline 2px solid` em todas as paradas amostradas (skip → Campanhas → ?/⚙ → abas → presença → compositor); `teclado-foco-1280.png`.
- **Esc (AC-014):** Destinatário aberto por Enter/foco, fechado com Esc, foco devolvido a «Para: a mesa ▾» (`overlay-destinatario-1280.png`).
- **Sub-abas (AC-015):** Biblioteca — ArrowRight selecionou «NPCs da mesa» (`aria-selected` migrou); Home permaneceu (não voltou a Catálogo — ver observação no resumo).
- **Tema:** inicial `localStorage.mestral.tema=null`, `data-tema` ausente (escuro) ✓; Claro → `ls='claro'`, `data-tema='claro'`, `aria-pressed=true` ✓; após reload mantido ✓; Escuro final `ls='escuro'`, `data-tema` ausente ✓. Flash frame-a-frame **não** capturado (ver NÃO VERIFICÁVEL).

## Resultado por critério
Legenda: **OK** = exercitado e conforme · **FALHA** = exercitado e divergente · **NV** = não verificável/parcial neste card (motivo no resumo). Caminhos de screenshot relativos a `evidencia/screenshots/1280x720/`.

| AC | Resultado | Evidência / medição |
|---|---|---|
| AC-001 | OK | 20 rotas, scrollWidth=1280=innerWidth; `AC-001-mesa-1280-mestre-escuro.png` |
| AC-002 | OK | overlay Destinatário cabe, alvos ≥44 dentro (`overlay-destinatario-1280.png`); MED-360 com overlay aberto |
| AC-003 | NV | palavra 80+ não colada nesta execução |
| AC-004 | OK | Mesa: título «Crônicas do Vale», «4 na mesa · ao vivo», Rolar/Enviar no terço inferior |
| AC-005 | OK | Ficha/Combate/Caderno/Biblioteca com título+estado no topo e ação principal visível |
| AC-006 | OK | Rolar (1 gesto) gerou cartão no feed, sem confirmação (`rolagem-cd-1280.png`) |
| AC-007 | OK | 5 abas visíveis no topo (desktop); no 360 viram dock inferior — ver arquivo 360 |
| AC-008 | FALHA | links de texto 17 px («Licença e créditos» 102×17) — FALHA-1 |
| AC-009 | FALHA | idem em 1280 (mesma medição) — FALHA-1 |
| AC-010 | NV | teclado virtual real indisponível (headless/emulado) |
| AC-011 | NV | sem aparelho com recorte; regra `env(safe-area)` só por inspeção — não aprovado |
| AC-012 | OK | outline 2px em todas as paradas Tab; `teclado-foco-1280.png` |
| AC-013 | OK | ordem: skip → cabeçalho → conteúdo → compositor → abas (amostra Mesa) |
| AC-014 | OK | Esc fecha Destinatário e devolve foco ao gatilho |
| AC-015 | OK* | setas migram seleção; Home não retornou (observação) |
| AC-016 | OK | 1º Tab = «Pular para o conteúdo» → `#conteudo`; troca de rota foca o destino |
| AC-017 | OK | «Para: a mesa ▾», chip «CD —», «Privada» com nomes acessíveis |
| AC-018 | NV | banners exercitados (reconxão visível); anúncio `aria-live` sem leitor de tela — parcial |
| AC-019 | OK | contraste escuro: 0 falhas (mín 4,50 nas rotas críticas; Mesa 5,44) |
| AC-020 | OK | ações essenciais por clique/Enter/teclado (overlays, folhas) |
| AC-021 | OK | selos textuais: Privada, Sussurro, Sua vez, Turno atual, Arquivada observados |
| AC-022 | OK | PT-BR de mesa nos textos amostrados; sem código HTTP/snake_case visível |
| AC-023 | OK | 0 links/scripts externos, 0 requisições falhas |
| AC-024 | OK | Ajuda → Aparência Escuro/Claro primeiro bloco, `aria-pressed`; `ajuda-tema-escuro-1280.png` |
| AC-025 | OK | virgem: escuro (sem chave); não clareia sozinho |
| AC-026 | OK | Claro persiste após reload; Escuro grava `escuro` |
| AC-027 | NV | valor pós-load correto, script no `<head>` presente; flash frame-a-frame não capturado |
| AC-028 | OK | claro 0 falhas (mín 5,11); escuro 0 falhas |
| AC-029 | FALHA | alvos no claro = escuro, mas link 17 px persiste — FALHA-1 |
| AC-030 | OK* | estados no claro legíveis nas telas exercitadas (erro vazio foco via matriz) |
| AC-031 | OK | Mesa/Ficha/Combate no claro sem overflow novo; `tema-claro-*-1280.png` |
| AC-032 | NV | troca com rascunho/template não exercitada até o fim |
| AC-033 | OK* | segmented operável; setas/Home/End completos não exaustivos |
| AC-034 | OK | tema do dispositivo vale para os 3 papéis (Demo troca sem limpar) |
| AC-035 | OK* | apontamento «Entendi» presente; dispensar/reabrir parcial |
| AC-036 | NV | cartão «Próximo passo» não percorrido nos 3 passos |
| AC-037 | OK* | vazio da Mesa ensina («A mesa ainda está em silêncio…»); demais vazios parciais |
| AC-038 | NV | becos varridos por amostragem; cobertura exaustiva não feita |
| AC-039 | OK | login e editar ficha: erro inline, `aria-invalid`, foco no campo (`editar-erro-1280.png`) |
| AC-040 | NV | esqueleto «conectando…» visível; `aria-busy` **ausente** no elemento medido — parcial |
| AC-041 | OK | offline: fila «guardada · aguardando conexão», «2 guardadas», sem total (`offline-fila-1280.png`) |
| AC-042 | OK | reconexão: banner + drenagem; ocorrência 1 antes/depois de reload (sem duplicar) |
| AC-043 | OK | como jogador: sem ⚙, sem «Privada», sem ações de combate (ver matriz jogador) |
| AC-044 | OK | visitante: só prévia pública (`convite-previa-1280.png`) |
| AC-045 | OK* | sussurro Mestre→Léo visível ao mestre; terceiro (Rafa) exercitado só por amostragem |
| AC-046 | OK | jogador: Caderno só públicas; rota n2 → «Esta nota não está aqui» |
| AC-047 | OK | handout só-mestre ao jogador: título + «o mestre publicou uma nota Só mestre…» |
| AC-048 | OK | NPC Maren projeta só campos marcados; Lobo (2 campos) projeta só nome/descrição (`npc-lobo-projetado-1280.png`) |
| AC-049 | OK* | mestre vê «Privada — só o mestre vê»; ausência ao jogador confirmada na Mesa |
| AC-050 | OK | rota GM como jogador redireciona à Mesa (URL final `#/c/cr/mesa`) |
| AC-051 | OK | Rafa edita Lira (própria); em Tomo sem Editar/Cuidar; mestre edita todas |
| AC-052 | NV | setup `Sua mesa começa aqui` exercitado; preenchimento completo por teclado parcial (`primeiro-uso-1280.png`) |
| AC-053 | OK* | login errado → `role=alert` «E-mail ou senha não conferem» |
| AC-054 | NV | tela de redefinição aberta; fluxo válido não executado |
| AC-055 | OK | prévia válida/inválida/sem token com mensagens próprias |
| AC-056 | NV | aceite e2e (criar conta → Mesa) não executado |
| AC-057 | OK | Licença SRD 5.2.1 CC BY 4.0 legível, link de texto |
| AC-058 | OK* | lista com papel/membros/arquivada; vazio/erro/offline por matriz |
| AC-059 | OK* | criar campanha (1 campo) — via dados de exemplo; fluxo manual parcial |
| AC-060 | NV | importar arquivo real não executado |
| AC-061 | OK | feed único com selos dos 9 tipos observados |
| AC-062 | OK* | presença «4 na mesa · ao vivo»; badge R2/Sua vez; simulação de fala parcial |
| AC-063 | OK | Destinatário lista destinos do papel; sussurro nomeia quem vê |
| AC-064 | OK | mensagem por Enter + Rolar no mesmo compositor |
| AC-065 | OK | CD 15 → «Passou · CD 15» no feed (`rolagem-cd-1280.png`) |
| AC-066 | OK* | folha Expressão com gramática/atualhos; rejeitada 1d21 parcial (dialogo aberto) |
| AC-067 | OK* | Filtrar com chips ≥44; voltar a Tudo parcial |
| AC-068 | NV | «Carregar eventos anteriores» presente; chip «N novas» não exercitado |
| AC-069 | OK | pendentes «guardada…/Rolando…» sem total antecipado |
| AC-070 | NV | atalhos «Abrir nota»/«Ver combate» presentes; navegação completa parcial |
| AC-071 | OK | lista por papel (mestre: todas; jogador: suas) |
| AC-072 | OK | template 5 escolhas, contagem «2 de 3»→bloqueio, erro «Escolha exatamente 3 perícias… (marcadas: 2)» |
| AC-073 | OK | Bard/Elf/Artisan salvo → folha «Borin A9… PV 8/8 CA 11» (`template-salvo-1280.png`); rolar/editar pós-salvar parciais |
| AC-074 | OK* | derivados visíveis PV/CA/INIC/PASSIVA/DESLOC; selos Calculado/Manual por amostragem |
| AC-075 | OK* | perícia rolada da folha; cartão no feed por amostragem |
| AC-076 | OK | Vantagem `aria-pressed=true`; feed 2d20kh1 com descartado |
| AC-077 | OK* | dano 12 → «Caída PV 0/12» + contador + «Rolar teste de morte (1d20)» (`ficha-caida-1280.png`); sequências 20/1/3 não forçadas |
| AC-078 | OK* | nome vazio → `aria-invalid`+foco (`editar-erro-1280.png`); demais faixas parciais |
| AC-079 | NV | vazio de combate exercitado só por amostragem (combate ativo presente) |
| AC-080 | NV | «já existe ativo» confirmado; iniciar das fichas não executado (exige encerrar antes) |
| AC-081 | NV | avulso/vínculo não executados |
| AC-082 | OK | «Rodada 2 · Turno 1/5 · Próximo: Goblin A» → avançou para 2/5 (`combate-folha-1280.png`) |
| AC-083 | OK* | condição «Envenenado · 2 rodadas» removível presente; aplicar/remover parcial |
| AC-084 | OK* | folha PV dano/cura exercitada; linha avulso parcial |
| AC-085 | NV | banner «Turno de…» não exercitado (PV zerado fora do turno) |
| AC-086 | NV | encerrar não executado |
| AC-087 | OK | jogador vê só públicas; mestre contagem+selos (`caderno-jogador-1280.png`) |
| AC-088 | OK | editor nasce «Só mestre» com frase explícita (`nota-editor-1280.png`) |
| AC-089 | OK | aviso prévio só-mestre «Publicar só o título» (`handout-aviso-1280.png`) |
| AC-090 | OK* | sessões lista/crônica por amostragem; data inválida não forçada |
| AC-091 | NV | exclusões com confirmação não executadas até o fim |
| AC-092 | OK | «Wolf» e «lobo» acham Wolf; vazio → «Nada encontrado…» (`catalogo-busca-1280.png`) |
| AC-093 | OK* | crédito CC BY e «Guardar» só-GM por amostragem |
| AC-094 | OK | NPCs da mesa como jogador (`npc-mesa-jogador-1280.png`) |
| AC-095 | NV | criar/duplicar/excluir NPC não executados |
| AC-096 | OK | 0 marcados → confirmar desabilitado; anotações nunca listadas (`compartilhar-npc-1280.png`) |
| AC-097 | OK | ⚙ só mestre; jogador sem engrenagem |
| AC-098 | NV | código de redefinição parcial; remover último mestre não executado |
| AC-099 | OK* | gerar/revogar representar apenas por amostragem visual; clipboard fallback parcial |
| AC-100 | NV | export/import real não executados |
| AC-101 | OK* | Ajuda por papel; «Primeiros passos» só mestre |
| AC-102 | OK* | glossário presente (amostra) |
| AC-103 | OK | 404 «Página não encontrada» + «Ir para Minhas campanhas» (`404-1280.png`) |
| AC-104 | OK* | hash recarregável; reload de Mesa/Ajuda manteve tela/tema |

## Falhas
### FALHA-1 — AC-008 / AC-009 / AC-029 (link de texto 17 px)
- Esperado: todo alvo interativo ≥44×44 px (MED-ALVO), nos dois temas/viewports.
- Obtido: «Licença e créditos» 102×17 px (Campanhas e 404, escuro e claro, 1280 e 360); «Ajuda → Este dispositivo» 140×17 px em Ajustes.
- Screenshot: `screenshots/1280x720/AC-001-mesa-1280-mestre-escuro.png` (contexto) + medição MED-ALVO acima.
- Severidade: **P0** pela régua do A8 (alvo <44). Correção vai ao A11 — não corrigir aqui.

## Não verificáveis (motivo)
AC-003, AC-010, AC-011, AC-018 (leitor de tela), AC-027 (frames), AC-032, AC-036, AC-038 (exaustivo), AC-040 (`aria-busy`), AC-052/054/056 (fluxos completos), AC-060, AC-068, AC-070, AC-077 (sequências), AC-079/080/081/085/086 (combate iniciar/encerrar), AC-091, AC-095, AC-098, AC-100 — ver `resumo-validacao.md`. PWA real e tempo real/servidor são simulados por desenho do protótipo (registrado, não aprovado).
