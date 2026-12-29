# ADR-0005 — Cortes do «menos é mais»: política «raro desce», padrões sensatos e 24 cortes ratificados

- **Status:** **adotada** — a direção «menos é mais (uma tela resolve uma coisa; padrão sensato em vez de formulário longo; raro desce para segundo nível)» foi adotada como política de produto da Fase A e aplicada tela a tela; os 24 cortes de `ux\01-pesquisa.md` §5 ficam ratificados.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (Fase A / UX)
- **Contexto de origem:** direção obrigatória do dono (card A3); `ux\03-arquitetura-informacao.md` §1.4, §1.5; `ux\01-pesquisa.md` §5 (cortes).
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` (§x); `[D]` = decisão desta reconstrução.

## Contexto

O dono pediu «menos é mais»: uma tela resolve uma coisa; padrão sensato em vez de formulário longo; o raro desce para segundo nível. Ao mesmo tempo, a reconstrução cobre **tudo** o que o servidor faz (70 rotas, 8 tipos de evento, ficha 5e, combate, catálogo SRD, NPCs, notas, sessões, export/import, PWA, licença) [V 00 §2–§5] e o público é uma mesa real (mestre de 34 anos preparando no notebook e conduzindo no celular, jogador de 22 anos pelo link do convite, visitante que decide em segundos — 01 §1).

O risco de «menos é mais» mal aplicado é cortar o que a mesa usa (e virar beco) ou esconder o que é essencial. O risco do oposto é formigar a tela com opções raras (formulário longo, tab explosion) em 360×800.

O card A2 já derivou 24 cortes e 6 lacunas verificadas (01 §5, §7). Falta fixar **a política** que os sustenta — para que os cards seguintes (A4, A5) e a Fase B não «reintroduzam» o que foi cortado nem cortem o que foi mantido por engano.

## Decisão

### 1. Critério permanente × segundo nível (a regra que decide)
- **Permanente** = uso **semanal ou mais** na mesa: as 5 abas (Mesa, Ficha, Combate, Caderno, Biblioteca), presença/conexão, compositor (mensagem/rolagem), Rolar nas linhas da Ficha, «?» Ajuda, banners e cartão «Próximo passo» enquanto a mesa é nova.
- **Segundo nível** = uso **uma vez por noite ou por incidente** (iniciar combate, adicionar combatente/condição, editar ficha, criar personagem, nova nota, registrar sessão, compartilhar NPC, importar campanha, filtrar o feed) ou **uma vez na vida da campanha** (Campanha: membros, convites, ajustes, export, arquivar, excluir) e **ajuda rara** (Ajuda).
- **Nada fica a um toque de distância nem escondido em «Mais»:** o segundo nível é sempre alcançável por um botão visível (cabeçalho, «⋯», «Mais opções» recolhido) e volta pelo «←»/voltar.

### 2. Padrões sensatos (o formulário é curto porque o padrão já está posto)

| Tela | O que já vem preenchido | O que a pessoa escolhe no caminho básico |
|---|---|---|
| Criar campanha | sistema `dnd5e-2024`, status ativo, você mestre | só o **nome** |
| Convite | validade 72 h, papel jogador; link mostrado uma vez com **Copiar** | nada (1 toque em «Gerar link de convite»); validade em segundo nível |
| Template de personagem | atributos 10 + bônus do antecedente (+2/+1), equipamento inicial da classe, magias iniciais de conjurador, PV = máximo | **Nome · Classe · Espécie (→ subespécie) · Antecedente · N perícias** |
| Rolar | expressão `1d20`, sem CD, pública (mestre: privada desligada) | nada (1 toque) ou expressão/CD |
| Combate — iniciar | título «Combate de hoje»/data; **todas** as fichas marcadas | título (opcional) e desmarcar quem não entra |
| Nota | `Quem vê = Só mestre`; sem sessão/etiquetas; ordem no fim | Título · Texto · Quem vê |
| Sessão | data = hoje | Título · Data · Resumo |
| Compartilhar NPC | nenhum campo marcado; botão desabilitado até ter ≥ 1 | marcar campos (atalho «marcar os úteis»; 18 campos, nunca as Anotações privadas) |
| Código de redefinição | validade 30 min | escolher o jogador → Gerar → Copiar |

### 3. Os 24 cortes ficam ratificados como decisão de produto da Fase A
Valem os 24 cortes de `01-pesquisa.md` §5 (sem editar/apagar evento; sem histórico de combates encerrados; papéis fixos; sem «sair da campanha» pelo jogador; reset só pelo código do mestre e só para jogador; sem e-mail de convite; sem PV de combatente avulso; sem modo «vantagem»; sem markdown/HTML; sem busca full-text; sem crônica gerada pelo servidor; sem anexos além do retrato; sem PDF/impressão; sem level-up assistido; sem marketplace de NPCs; sem fuzzy/paginação no catálogo; sem alvo de CA; sem sussurro entre jogadores; sem lembretes/agenda; sem tema/preferências de dado; sem tradução do SRD; sem rolagem automática por turno; sem histórico de versões da ficha; sem múltiplas rolagens num cartão).

**Como o corte aparece na tela (sem beco, sem botão fantasma):** a ausência é *silenciosa* onde o servidor não tem o conceito (não existe «Editar» em cartão do feed; não existe «Sair da campanha»; não existe «Histórico de combates» na aba Combate; não existe campo de e-mail em Convites), e *explicada* onde a pessoa poderia esperar (ao encerrar o combate: «O histórico deste combate não fica guardado à parte — o que fica é o registro no feed»; ao excluir uma sessão: «As notas desta sessão continuam na campanha, sem sessão»; no export: «Não vai: sussurros»; no sussurro: «expira em ~30 dias e não vai para o backup»; na nota `Só mestre` → handout: «os jogadores veem só o título»).

### 4. Regra de reversão de um corte
Um corte só é revertido com **aprovação do dono** e, quando depender de comportamento que o servidor não tem, **mudança de servidor** (fora da Fase A). Candidatos declarados (os 6 itens de `02-jornadas.md` «exigem mudança de servidor»): aceite de convite com conta existente; rótulo da rolagem para todos; PV de combatente avulso; «sair da campanha» pelo jogador; reset do GM; crônica no servidor. Nenhum deles é desenhado como promessa nesta fase.

### 5. Cortes que esta IA acrescenta ao desenho (não são cortes de funcionalidade)
- **Sem filtro permanente no feed:** o filtro é botão «Filtrar» (segundo nível), padrão «Tudo», não persiste — o feed é a cena, não uma tabela.
- **Sem página de «Minha conta» dentro da campanha:** o «Sair» vive em `/campanhas`; a conta não é um destino da mesa.
- **Sem «Mais»/hambúrguer:** destino enterrado é corte de padrão, não de função.
- **Feed abre com os últimos 100 e «Carregar eventos anteriores»** (sem rolagem infinita para o passado).

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Manter tudo em uma tela com seções recolhíveis (acordeão) | vira dashboard; ao vivo × preparação misturados; no celular o feed e a ficha competem pelo mesmo polegar |
| Cortar mais (ex.: remover Importar, Biblioteca, Campanha, combate avulso) | remove capacidades verificadas com uso real (backup, regra, convites, improvisar); transformaria o app menor do que a mesa precisa |
| Manter tudo visível com «Avançado» em todo lugar | opções raras ocupam o caminho básico (360×800) e escondem o que é essencial; o «Avançado» só existe onde há de fato um bloco raro (editor de ficha, template, nota) |
| Colocar o raro atrás de gesto secreto (swipe, long-press) | anti-meta «adivinhação»; sem hover no celular; descoberta zero |
| Contornar as lacunas com UI «esperta» (ex.: botão «sair da campanha» que só falha) | botão que o servidor recusaria — proibido; a lacuna é dita ao usuário no lugar certo |
| Guardar estado de ajuda/preferência no servidor | não há rota; exigiria migração e API fora do escopo |
| Prometer «voltar em breve» o que foi cortado | ruído; o corte é decisão, não promessa |

## Consequências

**O que muda em telas / protótipo:**
- A checagem de A4/A5 é «a tela tem só o permanente + o que o segundo nível abriu?». Qualquer botão de ação mutadora que o servidor recusaria (403) ou que não tem rota não é desenhado (matriz GM × Jogador de `03` §4).
- Formulários ficam no tamanho da tabela do §2 deste ADR: criar campanha (1 campo), convite (0–1), template (5 blocos), nota (3 campos), sessão (3), iniciar combate (2), compartilhar NPC (lista de caixas) — o resto em «Mais opções»/«Avançado»/segundo nível.
- Os textos de consequência dos cortes entram no protótipo (lista do §3): encerrar combate, excluir sessão, exportar, sussurro, handout de nota privada, remover membro, excluir campanha, importar.
- O que fica de fora está listado em `01` §5 (24 cortes + fora de escopo) e `03` §12 (mudanças que só o dono autoriza). Nenhum item fora dessa lista pode ser reintroduzido por outro card sem nova ADR.

**O que fica de fora (do escopo do produto, salvo aprovação do dono):**
- mapa tático/tabuleiro/grade, áudio/voz/vídeo, dado 3D/animação/som, push, e-mail/SMTP, multissistema; os 24 cortes; e os 6 itens que dependem de servidor.

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §1.4 (permanente × segundo nível), §1.5 (ao vivo × preparação), §8 (vazios/erros/offline sem beco), §12 (fora de escopo).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — §4 (anti-metas), §5 (24 cortes), §6 (tensões).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — becos por jornada; itens que exigem mudança de servidor.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — §2 (70 rotas; o que não existe), §5.3 (sem histórico de encerrados), §5.5 (18 campos), §5.6 (notas/sessões), §5.7 (export).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` · `ADR-0002-ajuda-primeiro-uso.md` · `ADR-0003-templates-de-personagem.md` · `ADR-0004-chat-e-rolagem-ao-vivo.md` — decisões que aplicam esta política.
