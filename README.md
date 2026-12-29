# Mestral RPG — reconstrução UI-driven (Fase A · UX)

**Estado atual:** **Fase A (UX) concluída — Gate 0 aprovado pelo dono; ajustes do card S (splash da marca) incorporados.** A Fase B (código de
produção) **não foi iniciada**: não existe `app\`, não há build, servidor nem dependências neste
repositório. O relatório do Gate 0 está em
[`gate-0\relatorio.md`](C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md).

- **O que é:** pacote de UX para reconstruir, do zero e a partir da interface, a mesa online de
  D&D 5e 2024 (SRD 5.2.1) em pt-BR — mestre + jogadores, celular 360×800 primeiro e desktop 1280×720.
- **Regra da reconstrução:** o app original (`C:\Users\jonna\Documents\mestral-rpg-app`) foi lido
  **somente** no servidor / docs permitidos (inventário em `ux\00`), **somente leitura**; a interface
  atual do original (`web\`), designs anteriores e relatórios de terceiros **não** foram consultados.
- **Sem código de produção nesta fase:** HTMLs autocontidos, offline, sem CDN, sem fontes externas.
- **Remoto:** nenhum. Repositório git local em `main` (ver `CONTRIBUTING.md`).

---

## O que revisar primeiro (ordem recomendada para o dono)

1. **Relatório do Gate 0** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md`
   (o que foi entregue, o que ficou aberto, decisões que precisam de você, pedido de aprovação,
   completude dos 13 itens do briefing e contagens).
2. **Protótipo, nos dois viewports** — abra em **1280×720** e **360×800** (celular primeiro) com o
   comando abaixo; use o botão **Roteiro** (12 paradas) e o painel **Demo** (papel · rede · estado ·
   aparência) para percorrer a noite de jogo: primeiro uso → convite → mesa → ficha → combate →
   biblioteca → caderno → export/import → offline → tema claro. Guia de rotas e do que é simulado:
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md`.
3. **Jornadas e Arquitetura de informação** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md`
   (J01–J16) e `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md`
   (5 abas, matriz GM × jogador, estados, ajuda, medidas 360×800).
4. **Critérios e evidência** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md`
   (AC-001…AC-106 + roteiro P-01…P-64), a revisão crítica
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md`, as correções
   `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` e os
   prints/validações em `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\`.

### Comando exato para abrir o protótipo

```bash
python3 -m http.server 8123 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/07-prototipo
```

Depois abra: **http://localhost:8123/index.html**

- A porta `8123` é a sugestão do guia; qualquer porta livre serve (troque nos dois lugares).
- Abrir `index.html` direto por `file://` também funciona (nada usa módulos nem `fetch`), mas sirva
  por HTTP para reproduzir o comportamento de produção. Nenhuma requisição de rede é feita ao abrir.
- Primeira abertura: cai em `#/campanhas` com dados de exemplo («Crônicas do Vale»). Para começar do
  zero: barra do protótipo → **Demo → Zerar (primeiro uso)**.

### Outros HTMLs do pacote (cada um tem README próprio)

```bash
# Wireframes lo-fi (58 telas × 2 viewports) — A4
python3 -m http.server 8104 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/04-wireframes
# Design system «Vela e tinta» (tokens, C1–C23, tema claro) — A5/T
python3 -m http.server 8105 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/05-design-system
# Mockups hi-fi (25 telas-chave × 2 viewports = 50 quadros) — A6
python3 -m http.server 8106 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/06-mockups
```

---

## Índice de artefatos (caminhos absolutos)

### Relatório e controle

| Artefato | Caminho absoluto |
|---|---|
| Relatório do Gate 0 (pedido de aprovação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` |
| Convenção de commits / fluxo | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\CONTRIBUTING.md` |
| Log da inicialização do git (card G3) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\git-init-log.md` |

### Fase A — UX (`ux\`)

| Card | Artefato | Caminho absoluto |
|---|---|---|
| A1 | Inventário funcional verificado do original | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` |
| A2 | Pesquisa, personas, princípios e cortes | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` |
| A2 | Jornadas — roteiro de uma noite de jogo (J01–J16) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` |
| A3 | Arquitetura de informação (5 abas, fluxo, ajuda, estados) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` |
| A4 | Wireframes lo-fi anotados (58 telas, incl. S0 splash) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\README.md` |
| A5/T | Design system «Vela e tinta» (tokens, C1–C23, tema claro) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md` |
| A6 | Mockups hi-fi (25 telas × 2 viewports = 50 quadros; S0/S0C splash) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\README.md` |
| A7 | Protótipo funcional navegável (arquivo único; splash real do card S) + README | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md` |
| A8 | Critérios de aceite por tela + roteiro de teste (AC-001…AC-106) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` |
| A10 | Revisão crítica do pacote (19 achados) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md` |
| D | Testes de morte (PV 0) — fluxo e estados | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\10-testes-de-morte.md` |
| D | Vantagem e desvantagem — fluxo e estados | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\11-vantagem-desvantagem.md` |
| S | Splashscreen de abertura (web e mobile) com o símbolo da marca — spec | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md` |

### Decisões (`decisoes\`)

| ADR | Caminho absoluto |
|---|---|
| ADR-0001 · 5 abas | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` |
| ADR-0002 · Ajuda no primeiro uso | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0002-ajuda-primeiro-uso.md` |
| ADR-0003 · Templates de personagem | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0003-templates-de-personagem.md` |
| ADR-0004 · Chat e rolagem ao vivo (+ Emenda A11) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0004-chat-e-rolagem-ao-vivo.md` |
| ADR-0005 · Cortes do «menos é mais» | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0005-cortes-menos-e-mais.md` |
| ADR-0006 · Direção visual «Vela e tinta» | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0006-direcao-visual.md` |
| ADR-0007 · Testes de morte (pendente de ratificação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0007-testes-de-morte.md` |
| ADR-0008 · Vantagem/desvantagem (pendente de ratificação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0008-vantagem-desvantagem.md` |
| ADR-0009 · Tema claro (pendente de ratificação do tom) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0009-tema-claro.md` |

### Evidência e validação (`evidencia\`)

| Artefato | Caminho absoluto |
|---|---|
| Resumo da validação A9 (veredito, falha, NV, teardown) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md` |
| Validação A9 — 1280×720 (104 critérios) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\validacao-1280x720.md` |
| Validação A9 — 360×800 (104 critérios) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\validacao-360x800.md` |
| Prints da validação A9 (58 PNG) — 1280×720 (30) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\screenshots\1280x720\` |
| Prints da validação A9 (58 PNG) — 360×800 (28) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\screenshots\360x800\` |
| Correções pós-revisão A11 (tabela achado → correção → verificação) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` |
| Revalidação A11 — medições, roteiro P-05…P-13 e 11 prints | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-revisao\notas.md` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-revisao\` |
| Revalidação do card S — splash nos 2 viewports e 2 temas (11 prints + medições) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash.md` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash\` |

### O que ficou fora desta fase

- **Fase B (produção):** não iniciada por decisão do Gate 0. Não há `app\`, `package.json`, build,
  servidor nem service worker neste repositório.
- **Fora de escopo do produto (ADR-0005):** mapa tático/tabuleiro, áudio/voz/vídeo, dado 3D, push,
  e-mail/SMTP, multissistema. Nada disso entrou no protótipo.
- **Propostas e decisões pendentes do dono:** listadas em `gate-0\relatorio.md` §3 e §4.

---

## Contagens resumidas (conferidas no disco em 2026-12-29)

| Item | Número |
|---|---|
| Abas primárias | 5 (Mesa · Ficha · Combate · Caderno · Biblioteca) |
| Telas no protótipo | 36 rotas + 404 |
| Telas nos wireframes | 58 (× 2 viewports = 116 quadros) |
| Telas nos mockups | 25 (× 2 = 50 quadros) |
| ADRs | 9 (ADR-0001…ADR-0009) |
| Critérios de aceite | 106 (AC-001…AC-106) |
| Achados da revisão A10 | 19 (4 Bloqueador · 9 Atrito · 6 Polimento) — 18 corrigidos, 1 justificado (R-11) |
| Screenshots em `evidencia\` | 80 PNG (58 em `screenshots\` + 11 em `pos-revisao\` + 11 em `pos-splash\`) |
| Itens do briefing | 13 → 4 OK · 9 PARCIAL · 0 FALTA (detalhe no relatório do Gate 0) |

**Gate 0:** **aprovado pelo dono.** O ajuste pedido na aprovação — o **splashscreen** com o símbolo da marca (web e mobile) — está em `ux\12-splashscreen.md`, no DS (C23), nos wireframes (S0), nos mockups (S0/S0C), no protótipo (`#splash`) e em AC-106. **A Fase B (código de produção) ainda não foi iniciada.**

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md`
  → relatório de fechamento do Gate 0: entregas A1–A11, abertos, decisões do dono, fora de escopo, completude dos 13 itens, contagens e higiene.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md`
  → rotas, painel Demo, Roteiro de 12 paradas, o que é simulado × real, comando de abertura, splash real e correções do A11.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md`
  → régua de aceite (AC-001…AC-106), métodos de medição, roteiro P-01…P-64, gate de prova da Fase B.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md`
  → achados R-01…R-19 e lacunas; origem das correções do A11.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md`
  → o que mudou após a revisão, com medição e status de cada achado.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md`
  → veredito da validação A9, FALHA-1, lista de NÃO VERIFICÁVEIS e teardown.
