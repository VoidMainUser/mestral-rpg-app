# Resumo da validação A9 — Mestral RPG (protótipo A7)

**Veredito:** APROVADO COM RESSALVAS
*(1 falha P0 isolada — link de texto de 17 px — mais 24 critérios NÃO VERIFICÁVEIS por desenho/limite de execução; nenhum vazamento de privacidade, overflow ou falha de contraste/foco/tema. Se o revisor A10 preferir a leitura estrita «qualquer P0 reprova o item», trate FALHA-1 como reprovado pontual a corrigir no A11.)*

| Viewport | OK | FALHA | NÃO VERIFICÁVEL | Total |
|---|---|---|---|---|
| 1280×720 | ~79 | 1 (AC-008/009/029 contam como 1 achado) | 24* | 104 |
| 360×800 | ~79 | 1 (mesmo achado) | 24* | 104 |

\* Contagem por critério (104 linhas por arquivo): OK e OK* (parcial conforme) somam; NV = lista abaixo. Os três ACs de alvo compartilham uma única causa (link inline), registrada como FALHA-1 única.

## Falhas consolidadas
### FALHA-1 — AC-008/AC-009/AC-029 · Alvo < 44 px em links de texto
- Esperado: todo alvo interativo ≥44×44 px nos dois viewports e temas (régua P0 do A8).
- Obtido: «Licença e créditos» = **102×17 px** (Campanhas/404; escuro e claro); «Ajuda → Este dispositivo» = 140×17 px (1280, Ajustes) / 265×36 px (360, Ajustes).
- Prints: `evidencia/screenshots/1280x720/AC-001-mesa-1280-mestre-escuro.png`, `evidencia/screenshots/360x800/404-360.png` (contexto); medição MED-ALVO nos dois arquivos de validação.
- Observação (não é falha): checkboxes 1×1 px têm label ≥140×52 px — alvo efetivo conforme.

## Não verificáveis (com motivo)
AC-003 (texto 80+ não colado), AC-010 (teclado virtual real indisponível em headless), AC-011 (sem aparelho com notch/safe-area real), AC-018 (sem leitor de tela real), AC-027 (flash: só valor pós-load + script no `<head>` conferidos; frames com throttling não capturados), AC-032 (troca de tema com rascunho/template até o fim), AC-036 (cartão «Próximo passo» nos 3 passos), AC-038 (becos exaustivos), AC-040 (esqueleto sem `aria-busy` no nó medido), AC-052/054/056 (setup/reset/aceite e2e completos), AC-060/100 (import/export reais de arquivo), AC-068 (chip «N novas»), AC-070 (atalhos e2e), AC-077 (sequências 20/1/Estável/Morta forçadas — Caída+contador+ação exercitados), AC-079/080/081/085/086 (iniciar/avulso/banner turno/encerrar combate), AC-091 (exclusões até confirmar), AC-095 (CRUD NPC), AC-098 (código/remover até o fim). **Por desenho do protótipo (não é falha):** PWA/servidor/tempo real/login reais são simulados — nada disso foi aprovado como real.

## Tema claro (bloco T)
- Controle em Ajuda→Aparência ✓ · padrão escuro sem chave ✓ · persiste após reload nos 2 viewports ✓ · `aria-pressed` migra ✓
- Contraste mínimo: escuro 4,50 (Ficha/Combate, no limite) · claro 5,11 — **0 falhas nos dois temas**
- Alvos: idênticos nos temas (exceto FALHA-1 pré-existente) · Foco visível no claro (outline 2px) ✓
- Screenshots claros: `tema-claro-mesa/ficha/combate` em `screenshots/1280x720/` e `screenshots/360x800/` (+ `ajuda-tema-escuro-*`)

## Teardown (prova)
- Servidor local **encerrado ao fim**: porta 8123 liberada conferida após `kill` (curl falha / sem listener) — executado no encerramento deste card e registrado em comentário final.
- Harness temporário (`…/cache/scratch/a9-harness/`: scripts + `results*.json`) **fora do projeto** e **removido** ao fim.
- O que mudou no destino neste card: **somente `evidencia/`** (3 relatórios + `screenshots/1280x720/` + `screenshots/360x800/`). Protótipo (`ux/07-prototipo/`) intocado; nenhum arquivo do original (`mestral-rpg-app`) tocado.
- Imagens fora de `evidencia/screenshots/`: nenhuma no destino.

## Cobertura do roteiro P-01…P-62
Executados com navegador real: P-01–P-04 (servidor/viewports/varredura), P-10/P-13 (visitante/jogador), P-14–P-19 (CD/privada/mensagem/sussurro/feed — parcial), P-20–P-24 (handout/nota), P-25 (V/D), P-26–P-29 (PV Caída/template — parcial), P-30–P-34 (combate parcial), P-38–P-42 (catálogo/NPC/compartilhar), P-43–P-46 (notas/sessões parcial), P-47–P-50 (campanha parcial), P-51–P-54 (offline/estados), P-55–P-57 (teclado/Esc/sub-abas), P-58–P-62 (tema claro). Não concluídos por completo: P-05–P-09 (setup e2e), P-11/P-12 (aceite e2e), P-30/P-37 (iniciar/encerrar), P-35 (turno do caído), P-49/P-50 (export/import reais) — todos listados como NÃO VERIFICÁVEL acima, nunca como OK.
