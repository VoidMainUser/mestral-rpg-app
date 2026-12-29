# ADR-0009 — Tema claro opcional: escuro continua o padrão, claro por sobrescrita de tokens e controle em Ajuda → Este dispositivo

- **Status:** **ratificada** — decisão do card T, a pedido do dono (lacuna apontada após o A5); revisa o limite «um tema só» do ADR-0006 **sem** trocar a direção «Vela e tinta» nem o padrão escuro. Em implementação na Fase B (tema do dispositivo, nunca no servidor).
- **Emenda (ratificação):** Ratificada pelo dono na aprovação do Gate 0 (29/12/2026). Implementação na Fase B: `ADR-0010-arquitetura-fase-b.md` e `ADR-0011-sessao-auth.md` (o tema não vai ao servidor).
- **Data:** 2026-12-29
- **Decisores:** frontend-engineer (Fase A / UX), a pedido do dono
- **Contexto de origem:** card T (`t_a8eb7aa3`): «o dono aprovou a direção «Vela e tinta» e apontou uma lacuna: falta a função de modo claro — tanto nos wireframes (A4) quanto no design system (A5). Tema escuro continua sendo o padrão; o claro é uma opção que o usuário liga (e persiste no dispositivo)». Base: `ux\03-arquitetura-informacao.md` §6.4, `ux\05-design-system\index.html` (temas, C22, contraste nos dois temas), `ux\04-wireframes\index.html` (A1), `decisoes\ADR-0006-direcao-visual.md`.
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md`; `[D]` = decisão desta reconstrução; `[M]` = medido no design system (Chrome headless 159, 1440×1000 / 390×844 / 360×800, com o JS do próprio arquivo).

## Contexto

- O **ADR-0006** fixou a direção «Vela e tinta» **escura** e, junto, o corte «um tema só» (corte 20 do A2): «sem botão de tema, sem modo claro». O design system (A5) nasceu com `:root` escuro, 97 tokens, 21 componentes, 39 pares de contraste e 17 alvos.
- O **dono aprovou a direção** e apontou uma lacuna concreta: **não existe modo claro** — nem nos wireframes (`ux\04`, A4) nem no design system (`ux\05`, A5). A mesa também acontece de dia, em sala clara ou no celular sob luz forte; quem não tolera bem tela escura simplesmente não tem alternativa hoje.
- Restrições que continuam valendo: **menos é mais**; 5 abas + `Campanha`/`Ajuda` no cabeçalho (ADR-0001); **celular 360×800 primeiro**, alvos ≥ 44 px; AA em texto (4,5:1) e UI (3:1); foco visível, nada dependendo de hover; **offline**, sem CDN, sem fontes externas, sem build; **nenhum dado novo no servidor** (não há rota de preferência [V 70 rotas]).
- O escuro é a identidade aprovada e o **padrão**; o claro precisa ser **a mesma mesa de dia** — os mesmos componentes, os mesmos nomes de token — e não um segundo design.

## Decisão

1. **Escuro continua o padrão; o claro é opcional e do dispositivo.** Nada muda por `prefers-color-scheme`: o app só sai do escuro quando a pessoa escolhe **Claro**. A escolha persiste no dispositivo (`localStorage`, chave `mestral.tema` = `"escuro"` | `"claro"`) e **não** é dado de campanha nem vai para o servidor. (Uma eventual «sugestão pelo SO» ficaria só como texto documentado em Ajuda — nunca troca silenciosa.)
2. **Tema claro = sobrescrita dos mesmos tokens semânticos, sem duplicar componentes.** `:root` é o escuro; `html[data-tema="claro"]` redefine **44 dos 97 tokens** (cor e sombra; tipografia, espaço, raio, movimento, medidas e camadas são iguais), com `color-scheme: dark`/`light`. Todo `.ms-*` lê os mesmos nomes; não existe classe condicional de tema. Paleta clara («papel ao sol»):
   - superfícies: fundo `#ece3d0` → cartão `#faf5e9` → campo `#fffcf4` → pressionado `#e4d9c1`; selecionada/primária suave `#f7e7c2`; linha `#d6c9ae`; linha forte `#8a7a5f`; borda de campo `#75664c`;
   - texto: `#1f180e` / `#473d2e` / `#615642` (terciário), desabilitado `#958974` (isento); texto sobre primária `#fffdf7`;
   - ação: **âmbar fundo `#82540a`** (hover `#6c4505` — escurece, em vez de clarear; pressionado `#573703`), porque o âmbar de chama `#f0b24a` não passa AA como texto sobre papel (1,73:1); destrutivo mantém o lacre `#b23a31` (`hover`/`pressionado` iguais) com borda `#b23a31`; foco vira luar profundo `#1f5f99`;
   - semântica: sucesso `#1e6b3f`/`#e3f2e7`/`#3f8a5e` · aviso `#7a5200`/`#fbf0d2`/`#a8791f` · erro `#9b2c22`/`#fbe4e0`/`#b85248` · info `#1b5a86`/`#e2eef8`/`#3f7fa8`;
   - participantes (mesma ordem 1–6): Brasa `#8a4a00` · Musgo `#3c6b1f` · Mar `#155f86` · Ameixa `#6f3d85` · Ocre `#6b5400` · Coral `#99403f` (nome sobre cartão e avatar com texto claro, AA);
   - sombras quentes e curtas (`rgba(60,45,20,.16/.20/.24)`) no lugar das pretas; `::backdrop`/scrim mais leves.
3. **Aplicação antes do primeiro paint, sem piscar.** Um script inline no `<head>` lê `localStorage.mestral.tema` e, só se for `"claro"`, põe `data-tema="claro"` no `<html>` antes do CSS pintar. (`try/catch` para navegação privada/`file://`.)
4. **Controle de tema (novo componente C22): segmented «Escuro | Claro»** — `role="group"` com `aria-label="Tema"` e dois `<button>` com `aria-pressed`, rótulo visível, ícones decorativos (lua/sol), cada opção ≥ 44×44 px, foco 2 px `--cor-foco` offset 2; seleção marcada por fundo (`--cor-superficie-selecionada`), borda (`--cor-primaria`) e texto — nunca só cor; `←`/`→`/`Home`/`End` movem e selecionam. Ao trocar: `aria-pressed` migra, `html[data-tema]` muda na hora, a escolha é gravada; nada recarrega e o estado em andamento não se perde.
5. **Onde o controle vive: Ajuda → «Este dispositivo» → Aparência**, como **primeiro bloco** da tela Ajuda (rota `/c/:id/ajuda`, segundo nível pelo `?` do cabeçalho, todos os papéis). Justificativa (detalhada em `ux\03` §6.4):
   - **não compete com a ação principal** nem com `?`/`⚙` no cabeçalho de 56 px (que em 360 px já sustenta `←`, título, `?` e `⚙`);
   - **não depende de hover** e **não vira 6ª aba** (a barra tem 5 × 72 px em 360 px — ADR-0001);
   - **alcançável pelo polegar no 360:** 1 toque no `?` (44×44, sempre no cabeçalho) → o bloco é o primeiro da tela, acima da dobra, com o segmented ocupando a largura do cartão e 44 px de altura por opção;
   - **não mora em Campanha → Ajustes:** é preferência do dispositivo, igual para mestre e jogador (o jogador nem tem `⚙`), não vai no export;
   - fica ao lado da outra preferência local já existente (apontamentos, `mestral.ajuda.v1.<userId>`).
6. **Wireframes (A4) atualizados no lugar, sem tela nova:** A1 (Ajuda) ganha o bloco «Este dispositivo → Aparência» com o segmented desenhado (44 px de altura por opção; selo textual «Escuro (padrão)»), nos dois viewports, e a anotação «tema claro existe; escuro é o padrão; a escolha persiste neste dispositivo e é aplicada antes do paint; não vai para o servidor». G3 (Ajustes) registra que tema **não** mora ali. O wireframe continua **lo-fi cinza** (nenhuma tela é colorida); o próprio doc do wireframe ganha um alternador «Tema (prévia)» que só clareia o harness e muda o desenho do controle em A1 + a anotação. Total de telas: **57 → 57** (sem tela nova).
7. **Design system (A5) atualizado no lugar:** bloco `html[data-tema="claro"]` com os 44 tokens; seção **2.11** (tabela escuro × claro dos 44 tokens); tabela de contraste **com coluna por tema** (53 pares × 2 temas, medidos no navegador); alvos remedidos nos dois temas (18 elementos); **C22** (componente + anatomia); regra 6.2-8 reescrita; 6.5 «Tema claro — receita de consumo»; alternador «Tema da página» na barra fixa para revisão; Verificação atualizada. `21 → 22` componentes; `97` tokens (os mesmos nomes; 44 sobrescritos).
8. **Mockups (A6), protótipo, critérios e validação passam a cobrir os dois temas.** Todo par de cor novo entra na tabela de contraste dos **dois** temas antes de virar token; contraste, foco visível, alvos e estados são critério de aceite nos dois temas.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Só tema automático pelo SO (`prefers-color-scheme`)** | Tira do usuário a escolha (não há como voltar ao escuro numa demonstração ou projeção), troca de tema no meio da noite quando o SO muda de horário, e não dá para testar os dois estados sob demanda. O SO pode ser no máximo sugestão documentada — nunca troca silenciosa. |
| **Claro como padrão** | O dono aprovou «Vela e tinta» escura e o tema escuro é a identidade e o padrão; a mesa acontece à noite. Inverter o padrão apagaria a direção visual e o destaque do total no feed. |
| **Segundo design (componentes/arquivo só para o claro)** | Dobra a manutenção de componentes, quebra «um só design» e a promessa de que mockups e produção consomem os mesmos tokens/classes. Com sobrescrita de tokens, o tema custa 44 linhas de valores, não um segundo sistema. |
| **Tema por usuário no servidor (campanha ou perfil)** | Não há rota de preferência nas 70 rotas [V]; exigiria migração, sync e decisão por campanha sobre um gosto pessoal/de dispositivo. O dispositivo é a casa natural (e já guarda os apontamentos). Fica registrado em `ux\03` §12 como mudança que só o dono autoriza. |
| **Botão de tema no cabeçalho / 6ª aba / Campanha → Ajustes** | Cabeçalho: 3º ícone compete com `?`/`⚙` e com a ação principal e aperta o título em 360 px. 6ª aba: quebra a barra de 5 × 72 px e não é superfície de jogo. Ajustes: é do mestre e da campanha; o jogador precisa do claro também. |
| **Duas paletas sem token (overrides de componentes)** | Cada componente ganharia regras de tema; qualquer componente novo nasceria quebrado num tema. Sobrescrita de tokens mantém um só contrato. |
| **Claro com o mesmo âmbar `#f0b24a`** | Como texto/link/borda sobre papel dá 1,73:1 (reprova AA e UI). O âmbar de chama continua existindo no escuro; no claro vira âmbar fundo `#82540a`. |
| **Tema global com `color-scheme` só** | `color-scheme` só ajusta controles nativos/barras; não define a paleta «papel ao sol». É usado junto (dark/light), não sozinho. |

## Consequências

- **Fase A:** `ux\05-design-system\index.html` (bloco `html[data-tema="claro"]`, 2.11, tabela de contraste com coluna Claro, alvos nos dois temas, C22, regra 6.2-8, 6.5, Verificação, alternador de revisão); `ux\05-design-system\README.md`; `ux\04-wireframes\index.html` (A1 com «Este dispositivo → Aparência», anotação e alternador de prévia; G3; Decisões; 57 telas mantidas); `ux\03-arquitetura-informacao.md` (§0, §1.4, §2.2, §3.6, §4, §6.4, §8.7, §9.4, §11, §12); esta ADR. Revisa o limite «um tema só» do ADR-0006 (o ADR-0006 permanece como direção visual; o corte 20 fica revisto só quanto ao tema).
- **Medição real (`[M]`):** no navegador, **53 pares por tema**, **0 falhas** nos dois: escuro mínimo de texto **4,68:1** (texto terciário sobre S3) e de UI **3,19:1** (borda de informação); claro mínimo de texto **4,92:1** (texto sobre destrutivo em hover) e de UI **3,56:1** (borda de aviso). Alvos: **18 elementos**, menor lado **44 px** (C22 incluso: 89×44), **0 abaixo** nos dois temas. Sem rolagem horizontal em 1440/390/360. Persistência e aplicação antes do paint conferidas (com `mestral.tema="claro"` salvo, a página já abre com `<html data-tema="claro">` e o controle sincronizado).
- **Custo aceito:** duas paletas para manter (44 tokens cada sobrescrita) e **matriz de QA dobrada** (contraste, foco, alvos e estados nos dois temas; mockups e Fase B validam os dois). Mitigado por uma única tabela de contraste (colunas por tema) e um só contrato de tokens.
- **Risco controlado:** em telas claras, **sombras e elevação** precisam de mais borda do que sombra (já refletido em `--sombra-*` mais fracas + `--cor-linha-forte`); o âmbar fundo reduz a «chama» no claro — decisão consciente para manter AA.
- **O que não muda:** direção «Vela e tinta» (ADR-0006), 5 abas (ADR-0001), ajuda (ADR-0002), compositor (ADR-0004), cortes do «menos é mais» (ADR-0005) — exceto o corte «um tema só», agora revisto. Nenhuma rota nova, nenhum dado novo no servidor, nenhuma dependência externa.

## Não decidido aqui / não verificado

- Ratificação do dono quanto ao tom exato do claro (a paleta está medida e passou AA; ajustes finos de gosto são bem-vindos).
- Leitor de tela real (NVDA/VoiceOver/TalkBack) e Safari/iOS/Firefox: `data-tema` no `<html>`, `color-scheme`, `::backdrop` e `localStorage` seguem os mesmos limites já registrados no DS §7 (não verificados em aparelho real).
- Contraste em imagens/retratos e em conteúdo dinâmico em cores livres: o DS não usa imagem; notas são texto puro.
- Fase B: script de tema antes do paint no HTML do servidor/PWA, `theme-color`/`color-scheme` da barra do navegador e (se um dia aprovado) sugestão pelo SO em Ajuda.

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` — `:root` (escuro) + `html[data-tema="claro"]` (44 tokens), 2.11, contraste 53 pares × 2 temas, alvos 18, C22, 6.5, Verificação.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md` — como abrir e revisar nos dois temas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` — A1 (Este dispositivo → Aparência), alternador de prévia do harness, Decisões do card T.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §6.4 (onde o controle vive), §9.4 (tema na acessibilidade).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0006-direcao-visual.md` — direção «Vela e tinta» e o limite «um tema só» aqui revisto.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` · `ADR-0002-ajuda-primeiro-uso.md` · `ADR-0005-cortes-menos-e-mais.md`.
