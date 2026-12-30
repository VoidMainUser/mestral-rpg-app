# J4 — Catálogo/NPC por campos, notas `gm_only` × públicas, sessões/crônica, export→import

- **App real:** https://mestral-rpg.fly.dev — `GET /api/auth/status` → `{"setupRequired":false}`; `GET /api/health` → `status:ok`, `schemaVersion:013-death-save-events.sql`.
- **Card:** t_2db45cef (J4). **Data:** 2026-12-30 (Brasília).
- **Credencial:** login do cofre usado (entrada «Mestral-RPG», handle do cofre — senha nunca impressa). O cofre deste perfil retornou 1 item disponível (`available:true`, identificador `beta-mestre@mestral.local`); o login foi submetido pelo `browser_vault fill` + clique em Entrar, sem digitar senha.
- **Personas:** Mestre (`beta-mestre@mestral.local`, sessão `j4-gm`) e Jogador/Jogador J4 (`beta-j4-jogador@mestral.local`, sessão isolada `j4-player`; conta de teste criada pelo convite — senha de teste gerada localmente, nunca em relatório).
- **Campanhas (só prefixo BETA-J4):** `BETA-J4` (`0b708476-2c04-47a5-a59c-db9b28b250d1`, mestre + 1 jogador) e `BETA-J4-import` (`c4e19f5c-1394-4982-863a-930b79cde658`, vazia criada para o ciclo — ver Passo 4 sobre o destino real do import). Nenhuma campanha de terceiros foi tocada; sem logout/revogação/troca de senha na conta compartilhada.
- **Viewports:** 1280×720 (desktop) e 360×800 (mobile) — prints Playwright nas duas; exploração comportamental via `browser_exec` em sessões isoladas por papel.
- **Leitura de contexto (só leitura):** `app/docs/fase-b/contrato-api.md` (§2.4 catálogo, §2.11 notas, §2.12 sessões, §2.14 NPCs, §2.15 transferência); `ux/02-jornadas.md` (J03/J10/J11) e `ux/08-criterios-aceite.md` (AC-046/AC-048/AC-060/AC-087–AC-100) na raiz do workspace — o card indicava `app/ux/…`, mas os arquivos estão em `ux/…` (registro de caminho, sem impacto no teste).

## Resumo por passo

| Passo | Esperado (contrato) | Visto | Gravidade |
|---|---|---|---|
| 1. Catálogo/NPC + filtro por campos + visibilidade | Busca `q`+`type`; guardar monstro → biblioteca; compartilhar campo a campo (1–18); jogador só vê campos marcados; `privateNotes` nunca | OK nos dois papéis (antes/depois do filtro; projeção de 5 campos idêntica mestre×jogador) | — (ver BETA-J4-01/02) |
| 2. Notas `gm_only` × públicas | GM vê todas; jogador só públicas; `gm_only` 404 p/ jogador (nem lista, nem DOM) | OK: jogador sem `SEGREDO-GM-J4`/`XYZGMONLY` na lista, no HTML e na rota direta («Esta nota não está aqui») | — |
| 3. Sessões/crônica | Lista `date DESC`; persistência após reload nos dois papéis | OK: Sessão 2 (30/12) antes da Sessão 1 (20/12), antes e depois do F5, mestre e jogador | — (ver BETA-J4-03) |
| 4. Export→import sem duplicar | Export `mestral-campaign` v2; import vira campanha nova íntegra; mesmo arquivo 2× não duplica; `gm_only` segue oculta | OK: export 5.237 bytes; import com 1 ficha/2 notas/2 sessões/1 NPC/4 eventos; 2º import abriu a existente; jogador sem a `gm_only` na importada | — (ver BETA-J4-04 sobre o destino) |

---

## Passo 0 — Preparação (campanhas + jogador)

### Passos executados
1. `GET /api/auth/status` → `setupRequired:false` (não é setup vazio).
2. Cofre (perfil beta-tester): `browser_vault list target=browser` → 1 item «Mestral-RPG» disponível. `fill` (2 campos) + Entrar → `/campanhas` («Bem-vindo, beta-mestre!»).
3. UI: Criar campanha → `BETA-J4` → abre direto na Mesa como Mestre.
4. Convites → Gerar link (72 h, Jogador) → prévia pública em contexto isolado («Você foi convidado para BETA-J4», papel Jogador) → Aceitar → conta `beta-j4-jogador@mestral.local` («Jogador J4») → cai na Mesa como Jogador («2 na mesa · ao vivo»).
5. Criar campanha → `BETA-J4-import` (vazia).

### Esperado × visto
Esperado: mestre logado, campanha própria com jogador, campanha vazia separada. Visto: exatamente isso. Lista de campanhas já mostrava campanhas das jornadas irmãs (J1/J2/J3/J5) — nenhuma foi aberta/alterada.

---

## Passo 1 — Catálogo/NPC compartilhado na mesa (filtro por campos + visibilidade)

### Passos executados
1. Biblioteca → Catálogo: busca vazia mostra «14 tipos · 1326 registros» e os 14 atalhos com contagem.
2. Busca `goblin` (Tipo = Todos) → **10 resultados** para “goblin” (inclui não-monstros por casar no resumo: `Antipathy/Sympathy`/Magias, `Deck of Illusions`/Itens mágicos). Print antes: `imgs/j4/j4-02-catalogo-resultados-goblin-1280.png`.
3. Filtro por campo **Tipo = Monstros** + Buscar → **8 resultados** para “goblin” · tipo: Monstros — só monstros; `Antipathy/Sympathy` e `Deck of Illusions` somem. Print depois: `imgs/j4/j4-03-catalogo-filtro-monstros-1280.png`.
4. Detalhe `Goblin Warrior` (CA 15 · PV 10 · CR 0.25 · CC BY 4.0) → **Guardar na minha biblioteca** → «Salvo na Minha biblioteca» → Abrir.
5. Editar: o monstro guardado abre com CA/PV/atributos **vazios**; salvar sem eles é barrado («Confira os campos CA… PV… Força…»). Preenchi com os valores do SRD (CA 15, PV 10, 3d6, 30 ft., ND 0.25, FOR 8/DES 14/CON 10/INT 10/SAB 8/CAR 8), nome `NPC-J4 Goblin`, descrição, etiquetas `mata, emboscada-j4`, traços/ações e **Anotações privadas** `SEGREDO-PRIVADO-NPC-J4` → Salvar («NPC salvo», «Privado — só você vê»).
6. Compartilhar nesta campanha: 18 campos desmarcados, botão desabilitado; marquei **5** (Nome, Descrição, CA, PV, Etiquetas) → «5 de 18 campos marcados» → Compartilhar → «NPC compartilhado (5 campos)» / «Na mesa · 5 campos compartilhados». `privateNotes` não existe na lista.
7. Conferência como **mestre** em NPCs da mesa: só nome/descrição/CA 15/PV 10/etiquetas. Print: `imgs/j4/j4-04-gm-npc-mesa-detalhe-1280.png`.
8. Conferência como **jogador** (contexto separado) no mesmo detalhe: idêntico (5 campos). Prova DOM: `SEGREDO-PRIVADO-NPC-J4` ausente; campo não marcado de exemplo (`Nimble Escape`/Traços) ausente. Print: `imgs/j4/j4-11-jogador-npc-mesa-1280.png`. Jogador não vê a sub-aba «Minha biblioteca» (só Catálogo/NPCs da mesa).

### Esperado × visto
Esperado pelo contrato (§2.4/§2.14, AC-048/AC-092/AC-096): filtro por tipo restringe; compartilhamento campo a campo; jogador só vê marcados. Visto: bate. O filtro por **nome** (`goblin`) casa também no resumo — por isso 2 não-monstros aparecem sem filtro de tipo; com Tipo=Monstros, só os 8 monstros ficam (prova por subtração dos dois itens).

### Achados deste passo
- **BETA-J4-01 — Atrito (UX/Functional):** «Guardar na biblioteca» copia o monstro sem CA/PV/atributos; o editor abre vazio e o Salvar exige redigitar 8 números que a tela de detalhe acabou de mostrar (CA/PV). Impacto: o mestre que guarda um monstro para usar “agora” precisa caçar os valores na memória/na aba anterior. Severidade pelo card: Atrito.
- **BETA-J4-02 — Polimento (UX):** etiquetas compartilhadas renderizam coladas na projeção (`mataemboscada-j4` sem separador no texto extraído). Visualmente são chips; no texto/DOM perdem a separação. Impacto baixo.

---

## Passo 2 — Notas `gm_only` × públicas (contraste nos dois papéis)

### Passos executados
1. Caderno → Nova nota (padrão «Só mestre») → título `SEGREDO-GM-J4`, texto `…XYZGMONLY…` → Salvar. Lista do mestre: «1 nota · 0 públicas», selo «Só mestre».
2. Nova nota → título `PUBLICA-J4`, texto `…XYZPUBLIC…`, Quem vê = **Pública** → Salvar. Lista: «2 notas · 1 pública».
3. Como **jogador** (contexto separado): Caderno → «1 nota pública» — só `PUBLICA-J4`/`XYZPUBLIC`. Provas: `innerText` sem `SEGREDO-GM-J4` e sem `XYZGMONLY`; `innerHTML` também sem ambos.
4. Rota direta como jogador para a nota `gm_only` (`/caderno/notas/1aaa0acf-…`): «Esta nota não está aqui — Ela é Só mestre ou foi removida…» + «Voltar às notas» (sem título/texto, coerente com 404 do contrato).

### Esperado × visto
Esperado (§2.11, AC-046/AC-087): jogador só lê públicas; `gm_only` nem lista nem rota. Visto: bate integralmente.

### Prints do contraste (obrigatórios)
- Mestre com a nota: `imgs/j4/j4-05-gm-notas-lista-1280.png` (lista com as duas e selos) e `imgs/j4/j4-06-gm-nota-gmonly-detalhe-1280.png` (detalhe `SEGREDO-GM-J4`).
- Jogador sem a nota, mesmo trecho: `imgs/j4/j4-10-jogador-notas-sem-gmonly-1280.png` (só a pública) e `imgs/j4/j4-16-jogador-notas-sem-gmonly-360.png` (mobile, sem overflow).
- Confirmado por inspeção visual das imagens (mestre vê as 2 com selos; jogador vê só a pública, contagem «1 nota pública»).

---

## Passo 3 — Sessões/crônica (ordenação + persistência)

### Passos executados
1. Caderno → Sessões → Registrar sessão (data padrão = hoje): `Sessao 1 J4 - A travessia`, `2026-12-20`, resumo → Salvar («Sessão registrada», crônica 20/12/2026, 0 notas vinculadas).
2. `Sessao 2 J4 - O encontro`, `2026-12-30` → lista: **Sessão 2 antes da Sessão 1** (data desc). Print: `imgs/j4/j4-07-gm-sessoes-ordem-1280.png`.
3. Reload (F5) na mesma URL como mestre: mesma ordem e contagem (2). Como jogador: mesma lista/ordem, antes e depois do reload. Print jogador: `imgs/j4/j4-12-jogador-sessoes-1280.png`.
4. Detalhe da sessão abre a crônica (título, data, «registrada pelo mestre», resumo, notas vinculadas) nos dois papéis.

### Esperado × visto
Esperado (§2.12 `date DESC`, AC-090): mais recente primeiro; persiste. Visto: bate nos dois papéis antes/depois do reload.

### Achado deste passo
- **BETA-J4-03 — Atrito (UX/Confiabilidade):** a conexão cai e volta com frequência durante a sessão (banner «Sem conexão…» repetido); enquanto dura, o botão «Salvar sessão» fica desabilitado e Ajustes/Convites mostram «precisam de conexão». Recupera sozinha (segundos) ou no reload. Impacto para mesa real: um salvamento no fim da noite pode ser adiado sem explicação do motivo da queda; o texto digitado fica na tela, mas a ação some. Não é perda de dados observada.

---

## Passo 4 — Export → import (integridade, não-duplicação, segredo preservado)

### Passos executados
1. Ajustes → Exportar dados (JSON) na `BETA-J4`. Aviso da tela: vai campanha/membros/fichas/notas (inclusive Só mestre)/sessões/NPCs com compartilhamentos/eventos; não vai sussurros/convites/códigos/senhas. Toast: «Exportado: mestral-campanha-beta-j4-20261230T052536Z.json».
2. Arquivo baixado: **JSON `mestral-campaign` v2** (`schemaVersion:2`), **5.237 bytes**. Conteúdo conferido: `characters:1` (Heroi J4), `notes:2` (`SEGREDO-GM-J4`/gm_only + `PUBLICA-J4`/public), `sessions:2` (20/12 e 30/12), `statblocks:1`, `members:2`, `events:4`. (Cópia de trabalho no scratch foi apagada ao final; o original em Downloads também foi removido por esta jornada.)
3. **Nota de destino (importante):** o import do app **cria uma campanha nova** (“vira uma campanha nova”) — ele não despeja dentro de uma campanha vazia pré-criada. Importei pela UI (Importar campanha → anexar o JSON) e o resultado foi uma campanha **nova chamada `BETA-J4`** (`b98774db-46de-436a-b69b-3224d8304b60`): «1 fichas · 2 notas · 2 sessões · 1 NPCs · 4 eventos do feed». A `BETA-J4-import` pré-criada ficou vazia e intocada (o importador não oferece “importar para a campanha X”). Ver BETA-J4-04.
4. Integridade na importada (como mestre): notas 2 (1 pública) com os mesmos títulos/visibilidades; sessões 2 na mesma ordem; ficha `Heroi J4` (PV 10/10); NPC da mesa com os 5 campos. Prints: `imgs/j4/j4-08-gm-importada-notas-1280.png`, `imgs/j4/j4-09-gm-importada-npcs-1280.png`.
5. **Não-duplicação:** importei o **mesmo arquivo de novo** → «Este arquivo já foi importado — abrindo a campanha existente» na mesma campanha (`b98774db-…`); a lista de campanhas segue com 2× “BETA-J4” (origem + importada) e 1× `BETA-J4-import` — nenhuma terceira cópia.
6. **Segredo na importada:** convidei o jogador para a importada (conta existente → «Entrar nesta mesa»). Como jogador: notas = só `PUBLICA-J4` («1 nota pública»); `SEGREDO-GM-J4`/`XYZGMONLY`/`SEGREDO-PRIVADO-NPC-J4` ausentes do texto e do HTML; rota direta da `gm_only` → «Esta nota não está aqui». NPC importado abre com os 5 campos e sem o privado. Prints: `imgs/j4/j4-13-jogador-importada-sem-gmonly-1280.png`, `imgs/j4/j4-15-gm-importada-notas-360.png`, `imgs/j4/j4-17-jogador-importada-sem-gmonly-360.png`.
7. Personagem do ciclo: `Heroi J4` (Guerreiro/Humano/Criminoso, criado pelo template; PV 10/10, CA 16) — voltou íntegro no import (evento de PV `8 → 10` presente no feed da importada, da criação).

### Esperado × visto
Esperado (§2.15, AC-060/AC-100): v2, conteúdo essencial de volta, sem duplicar, segredo oculto. Visto: bate em tudo — inclusive a nota `gm_only` **viaja** no arquivo (está no export e na importada como mestre) mas **continua invisível ao jogador**.

### Achado deste passo
- **BETA-J4-04 — Atrito (UX):** o fluxo do card (“criar vazia `BETA-J4-import` e importar nela”) não existe no produto por desenho: importar sempre cria campanha nova com o nome do arquivo. Quem segue o roteiro literal não encontra “importar para esta campanha”. Impacto: baixo para backup/restore (é o comportamento documentado), mas confunde quem tentou preparar o destino. Severidade pelo card: Atrito (de expectativa/instrução), não defeito de dados.

---

## Achados (consolidação)

| ID | Persona | Gravidade | Categoria | Resumo | Evidência |
|---|---|---|---|---|---|
| BETA-J4-01 | Mestre | Atrito | Functional/UX | Monstro guardado do catálogo abre no editor sem CA/PV/atributos; salvar exige redigitar 8 valores já exibidos no detalhe. | Passo 1.5 (toast «Confira os campos…») |
| BETA-J4-02 | Mestre/Jogador | Polimento | Visual/Content | Etiquetas do NPC coladas (`mataemboscada-j4`) no texto da projeção. | Passo 1.8; `j4-11` |
| BETA-J4-03 | Mestre/Jogador | Atrito | UX/Confiabilidade | «Sem conexão» recorrente desabilita salvamentos (sessão) e some com ações (Ajustes/Convites) por segundos; recupera sozinha/reload; sem perda observada. | Passo 3; `j4-03` (1ª captura caiu no banner; refeita conectado) |
| BETA-J4-04 | Mestre | Atrito | UX | Import sempre cria campanha nova (nome do arquivo); não há “importar para a campanha vazia escolhida” — `BETA-J4-import` pré-criada permanece vazia. | Passo 4.3–4.5 |

Contagens J4: **Bloqueador 0 · Atrito 3 · Polimento 1**. Nenhum vazamento de `gm_only`/`privateNotes` observado nos dois papéis, nas duas campanhas, nas duas viewports.

## O que NÃO foi testado (e por quê)

- **Import para dentro de `BETA-J4-import`:** não existe essa ação (BETA-J4-04); o ciclo foi verificado na campanha nova criada pelo import (`b98774db-…`), que é o destino real do produto. A `BETA-J4-import` vazia foi criada conforme o card e permaneceu vazia.
- **Handout das notas** (publicar no feed): fora do escopo J4 do card (é J2); só confirmei o evento de nota pública no feed da importada.
- **Busca do catálogo em português** (“lobo”→“Wolf”, fallback PT→EN de J03): fora do recorte; o filtro por campos foi provado por Tipo+nome em inglês.
- **Fila offline de mensagens/rolagens e reconexão com drenagem:** fora do escopo J4; a oscilação de conexão foi registrada como fricção (BETA-J4-03), sem exercitar a fila.
- **Tema claro, teclado/foco detalhado e contraste medido (AC-012/019/028):** não foram objeto desta jornada; a leitura mobile limitou-se a overflow/corte/alvos nos prints 360×800.
- **Import de arquivo inválido/>8 MiB e export sem conexão:** não executados (o ciclo válido + não-duplicação cobrem o critério); o comportamento offline de Ajustes foi observado passivamente (BETA-J4-03).

## Limpeza / integridade

- Escrita apenas em `evidencia/beta/` (prints `imgs/j4/` + este relatório). Nenhum código do produto alterado, nenhum commit/push.
- Scripts efêmeros (Playwright no scratch do perfil: captura de prints 1280/360, refiltro do catálogo) e arquivos temporários (cópia do export, links de convite, cookies de sessão do scratch) **removidos ao final**; a senha do jogador de teste permanece só no scratch efêmero do perfil (nunca em relatório/log/print) e o arquivo baixado em Downloads foi apagado por esta jornada.
- `git -C …\app status --porcelain` → `?? .tmp-p3-pyramid/` (pré-existente) e `?? evidencia/beta/` (destino autorizado). HEAD inalterado: `892eb2d13da8bdb7f3750acea2c89e9be5387cf9`.

## RESUMO-J4
- Jornada concluída? **sim** (catálogo/NPC com filtro por campos, contraste `gm_only`×público nos dois papéis/viewports, crônica persistindo após reload e export→import verificado sem duplicação e sem vazamento)
- Bloqueador: 0 · Atrito: 3 · Polimento: 1
- Ressalva de destino: o import criou campanha nova `BETA-J4` (`b98774db-…`); a vazia `BETA-J4-import` permaneceu vazia por desenho do produto (BETA-J4-04).
