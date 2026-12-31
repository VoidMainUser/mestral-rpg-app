# 08 · Handoff curto — IB2 (UI), IB3 (artefatos), IB4 (implementação) e IB5 (debug)

> **Pergunta desta dimensão:** o que cada consumidor lê, o que produz e qual o critério de pronto?
> **Regra:** este doc não substitui os contratos; ele aponta o caminho mínimo. Em dúvida, o contrato é `02-taxonomia-e-barra-padrao.md` (comportamento) e `06-criterios-aceite-to.md` (verificação).

## 1 · Para o IB2 — UI Designer (`ux\25-barra-topo-icones-ui`)

**Leia:** `02-taxonomia-e-barra-padrao.md` (completo) · `04-fluxos-estados-copy-acessibilidade.md` §3–4 · `03-dossiers\icones-topo-atuais-2x.png`.

**Decide (é seu):** SVG final e acabamento dos ícones; tamanho do glifo dentro do alvo de 44 px; realce visual de `aria-current` e do estado atual; espaçamento do header em 360/1280; tokens/classes novos se necessários; amostras HTML/CSS standalone; prints e medições.

**Não decide (é deste contrato):** taxonomia (engrenagem = configurações, sol/lua = tema, `?` = Ajuda, seta+texto = voltar); ordem tema → Ajuda → ⚙; rótulos/aria (tabela `04` §3.1); comportamento do tema (ícone = estado atual, nome = ação, sem `aria-pressed`, sync com Ajuda); «< Mesa» acima das sub-abas; padrão de rolagem.

**Entregáveis esperados (conforme o card do IB2):**
1. **Catálogo de ícones** no formato do DS (`C..` / `#i-…`): **`#i-engrenagem` novo** (dentes + furo, sem raios, distinto de `#i-sol` em 20 px), **`#i-sol`**, **`#i-lua`**, **`#i-ajuda`** (revisar se preciso), **`#i-seta-esquerda`** (para «< Mesa»/voltar). Testar reconhecibilidade em 20, 24 e 44 px, 2 temas. **TO-01** = inspeção dos glifos; **TO-02** (MED-5S, 5 pessoas, REV16-05) tem dono: o **IB2** entrega os prints 1:1 lado a lado; a rodada é do **IB6** (ou antes do aceite do IB4); até lá `[NV]` declarado — não aprovar por inspeção.
2. **Barra de topo** em 360 e 1280, 2 temas: alvo ≥ 44, respiro ≥ 8, ordem, estados (normal/hover/foco/pressionado/`aria-current`), `aria-label`/`title` (literal única de `Shells.jsx:25`: `Tema escuro — toque para claro` / `Tema claro — toque para escuro`), contraste AA; **estado atual** visualmente distinto sem depender só de cor; o botão de tema em PublicShell/AuthShell e no shell da campanha com a mesma aparência base.
3. **«< Mesa»** igual ao padrão do `VoltarLink`/«Minhas campanhas» (seta + texto, 44), posição acima das sub-abas (M) e acima do kicker (J), foco visível nos 2 temas. O «< Mesa» **não** é sticky (rola com o conteúdo); as sub-abas fixam (celular `top:0`, desktop `top:-20px`, `app.css:72,86`); medir a altura **visível** da faixa sticky em 360 e 1280 e entregar o `scroll-margin-top` do `h1`/alvos ≥ essa altura (REV16-03).
4. **Amostras 1:1** (HTML/CSS com tokens do DS, `telas\…` e um catálogo) + **prints** (360/1280 × escuro/claro) das barras resultantes (Mesa, Ajuda, Membros M, Membros J, Convites, Ajustes, Sua conta, Minhas campanhas como referência) + medições de contraste/alvo/overflow.
5. Handoff de volta ao IB3/IB4: nomes de ícones/classes/tokens, markup/aria de exemplo, print do antes/depois (use `03-dossiers\icones-topo-atuais-2x.png` como «antes»).

**Atenção:** não altere `ux\04…08` nem `app\web`; não reabra a decisão do tema no header (ADR-0009 §5 está superado pelo dono; ver `00-index`). **Ajustes R14 (FIX-IB1) que afetam o IB2:** `title` do tema em literal única (TO-15), prints 1:1 para TO-02 (rodada no IB6), `scroll-margin-top` medido (TO-18).

## 2 · Para o IB3 — artefatos + `ux\08` (e `ux\03`, `ux\04…07`)

**Leia:** `07-deltas-ux03-04-08-app-web.md` §1–6 e §8–9 · `06-criterios-aceite-to.md` (para copiar TO-01…TO-33) · `04-fluxos…` §3.

**Tarefas:**
1. **`ux\08`:** inserir a seção dos **TO-01…TO-33** (mesma redação do `06`), emendar **AC-013** (ordem de foco com tema + `< Mesa`), **AC-024** (cai «nenhum botão de tema no cabeçalho»; mantém sem 6ª aba e o segmented), **AC-016** (foco/rolagem sob sub-abas sticky), **AC-017** (nome do botão de tema = ação, sem `aria-pressed`; segmented com `aria-pressed`); adicionar **P-78…P-81** ao roteiro; atualizar contagem (310 → 343) e a matriz AC ↔ tela; atualizar P-58/P-60 do bloco 3.12.
2. **`ux\03`:** §2.2, §3.6, §6.4, §9.1/9.2, §9.4, §11, §12 conforme delta 1.
3. **`ux\04`:** header das telas de campanha com o botão de tema; `< Mesa` em Membros/Convites/Ajustes (M e J); nota do segmented sincronizado na Ajuda; sem telas novas.
4. **`ux\05`:** catálogo/ícones (a partir do IB2) + padrão de shell com scroller no `<main>` + botão de topo (anatomia/estados) + tabelas de contraste/alvos atualizadas.
5. **`ux\06` e `ux\07`:** refletir header, `< Mesa`, tema global/sync e rolagem; rotas inalteradas (49 + 404).
6. **`ux\21`/`ux\22`:** deltas pontuais em CM-03/CM-04 (`< Mesa`, `aria-label` do `⚙`, nota do tema no header, `/conta` rolável) — sem refazer M1/M2.
7. **`decisoes\`:** abrir/propor emenda em `ADR-0009` §5 e `ADR-0001` item 3 (se este card tiver esse escopo; o IB1 não editou `decisoes`).

**Pronto quando:** `ux\08` tem os 33 critérios e as 4 emendas; `ux\03/04/05/06/07` refletem o contrato; contagens e rastreabilidade fecham (343 ACs); nenhum delta aponta para texto que não existe.

## 3 · Para o IB4 — implementação (`app\web`)

**Leia:** `07-deltas…` §7 (por arquivo:linha) · `02-taxonomia…` §1–6 · `03-rolagem…` §4.

**Ordem sugerida (P0 primeiro):**
1. `index.html:63` — trocar o `#i-engrenagem` pelo SVG aprovado no IB2 (não inventar forma: usar o entregue).
2. `components\auth.jsx` + `styles\auth.css:34,35–39,44` — correção de rolagem do AuthShell (variante C medida); confirmar que `/conta` rola em 360 e 1280; `[add]` `tabIndex={-1}` no `<main id="conteudo">` (`auth.jsx:26`) e foco visível no `h1` (`auth.css:53–54`, hoje `outline:none`) — TO-27 em `/conta` (REV16-06).
3. `theme.js` — assinatura única (`assinarTema`/evento) + `Shells.jsx:16–30` (`BotaoTema` lê/escreve por ela, anúncio vivo, sem `aria-pressed`) + `Ajuda.jsx:7,17,26–30` (sync).
4. `Shells.jsx:189–190` (papel só quando conhecido), `:202–207` (inserir tema antes da Ajuda, `aria-label="Configurações da campanha"`; `aria-current` no `?`/`⚙` **derivado do pathname** com `rotaAtualPath()` — nunca de `aba`, `Ajuda.jsx:47` passa `origem='campanha'`; REV16-02), `VoltarLink` com `ariaLabel`.
5. `screens\Campanha.jsx` — «< Mesa» em todos os retornos de Membros (M/J, carregando, erro), Convites (carregando/principal), Ajustes (offline/carregando/principal) — `to={'/c/' + camp.cid + '/mesa'}`; `Ajuda.jsx:18–21, 48` **normaliza a origem**: `origem='campanha'` → texto «Mesa», `to=/c/:id/mesa` e `ariaLabel="Voltar para a Mesa"` (hoje só o texto vira «Mesa» e o href continua `/campanha`; REV16-01); nas 5 abas, `ariaLabel={'Voltar para ' + nomeOrigem}`.
6. `App.jsx:162–165` — reset do scroller do shell por rota (R-06), mantendo o feed.
7. Testes unitários (tema/sync, header/rotas/aria, «< Mesa», papel) e rodar `cd app\web && npm test` de verdade; gerar `dist\` se versionado; não editar CSS/arquivos fora do escopo do card (não tocar Mesa `.mesa-corpo`/`.mesa-feed`, PublicShell `.pub-corpo`, `router.js` sem rota nova).
8. Conferir TO-01…TO-24 no preview (TO-02 só com a rodada do IB6 — declarar `[NV]` até lá); TO-25…TO-30 ficam com o IB5 (a correção do item 2 é o que o IB5 valida, e TO-27 inclui `/conta` explicitamente).

**Pronto quando:** os 3 botões estão no header em todas as telas da campanha (M e J), o tema alterna em 1 toque e sincroniza com a Ajuda, o `⚙` tem o novo ícone e o nome certo, `< Mesa` está nas configurações, `/conta` rola até o fim, testes passam, `git status` sem resíduo.

## 4 · Para o IB5 — debug/varredura de rolagem (`t_572cd91c`)

**Leia primeiro:** `03-rolagem-documento-de-referencia.md` (completo) · `03-dossiers\02-sonda-rolagem-medicoes.md` · `03-dossiers\sonda-scroll.html`.

**O que já está provado (`[M]`):** a causa no `AuthShell` (`.ms-auth` sem `flex/min-height:0` e `.ms-auth__principal` sem `overflow-y:auto`, com `body{overflow:hidden}`); a correção da variante C (rola 777 px em 360 e 666 px em 1280, cabeçalho fixo, último bloco visível); a variante B é alternativa rejeitada (arranca o cabeçalho).

**O que falta (seu card):** (1) reproduzir no app de verdade em `/conta` (360/1280, 2 temas, com dados longos) e registrar `scrollHeight × clientHeight` antes/depois; (2) aplicar a correção no padrão (não por tela) em `app\web`; (3) varrer **todas** as rotas e scrollers internos do escopo ampliado, com a tabela `rota × viewport × tema → OK/FALHA`; (4) testar o reset de rota (R-06) e o foco/teclado (TO-27); (5) teste de regressão e `npm test` + e2e; (6) `evidencia\pos-fase-b\ib5-scroll-conta.md` (ou `ib5-scroll-telas.md`) com reprodução, causa, diff, medições, testes; (7) confirmar TO-25…TO-30 — **incluindo TO-27 explicitamente em `/conta`**: skip-link → `#conteudo` dentro de `.ms-auth__principal`, sem corte por `overflow:hidden`, e foco visível no `h1`/primeiro controle; o que não for verificável em aparelho real (iOS/Android, leitor de tela) fica `[NV]`.

**Atenção:** usar a `sonda-scroll.html` como reprodução mínima se o app não subir; **não** tocar em `.mesa-corpo`/`.mesa-feed` (`app.css:91,102`) — a Mesa já tem o scroller próprio; não «resolver» encolhendo conteúdo ou escondendo blocos; não editar `ux\` (o IB5 escreve `app\web` + evidência).

## 5 · Ordem e dependências

```
IB1 (este, UX)
 ├─► IB2 (UI: ícones + barra + < Mesa visual) ──► IB4 (implementação usa SVG/classes do IB2)
 ├─► IB3 (artefatos + ux\03..08 usa TO/contrato do IB1)
 └─► IB5 (debug de rolagem; a correção de auth.css pode entrar no IB4 ou no IB5 — se o IB4 corrigir antes, o IB5 valida e busca o restante)
```
- O IB4 não deve esperar o IB3 para implementar: o contrato de comportamento está fechado aqui; o SVG/medidas visuais vêm do IB2.
- Se o IB5 corrigir `auth.css` antes do IB4, o IB4 rebaseia (mesma variante C, ver `03-rolagem…` §4.1) — não criar duas correções divergentes.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> Contrato de produto que todos os consumidores seguem
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Referência de rolagem para IB4/IB5
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> Critérios para IB2/IB3/IB4/IB5/IB6
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md
 -> Lista por arquivo:linha para IB3 e IB4
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\02-sonda-rolagem-medicoes.md
 -> Evidência da rolagem para o IB5
```
