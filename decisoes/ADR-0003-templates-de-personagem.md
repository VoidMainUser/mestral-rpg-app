# ADR-0003 — Templates de personagem por raça/classe: o template é um produtor de `sheet` (nível 1, 5 decisões)

- **Status:** **adaptada** — a direção «criação de personagem por template de raça/classe 5e 2024, editável depois» foi **adotada**; a forma foi adaptada aos limites verificados do catálogo/servidor: **nível 1**, **sem rota nova** (o app monta o documento `sheet` e grava pelas rotas existentes), **mapa local de habilidade de conjuração**, nomes do catálogo em inglês, subclasse só a partir do nível 3.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (Fase A / UX)
- **Contexto de origem:** direção obrigatória do dono (card A3); `ux\03-arquitetura-informacao.md` §3.2, §7; `ux\00-inventario-funcional.md` §7.
- **Evidência:** `[V]` = `ux\00-inventario-funcional.md` §7 (mapa template→ficha e lacunas do catálogo); `[D]` = decisão desta reconstrução.

## Contexto

O dono pediu criação de personagem por **template de raça/classe 5e 2024**, editável depois. Isso é **feature nova**: não existe rota nem endpoint de template/wizard no servidor (70 rotas verificadas) [V 00 §7.4]. O que existe é o **material** do catálogo SRD 5.2.1 (12 classes, 9 espécies, 24 subespécies, 4 antecedentes, 17 talentos, 339 magias, 182 equipamentos — 38 armas, 13 armaduras, 1 escudo —, 68 traços) e o **modelo de ficha** estrito que o servidor valida e de onde deriva CA, PV, iniciativa, perícias, salvaguardas, ataques, espaços e preparadas [V 00 §5.1, §7.1–7.2].

Limites verificados que condicionam o template [V 00 §7.4]:
1. **Progressão:** `classes[].class_levels` é uma URL em string (não há tabela 2024 por nível nem características de classe no snapshot) → o template cobre **nível 1** com folga (dado de vida, salvaguardas, perícias, equipamento inicial); acima disso só edição direta (e subclasse só a partir do nível 3, regra do schema).
2. **Habilidade de conjuração** não vem no registro da classe → precisa de **mapa fixo local** para as 8 classes conjuradoras.
3. **Tamanho/idiomas** de espécie não têm campo na ficha (`size` ausente em `human`/`tiefling`) → vão para `notes`/`features` se desejado.
4. **Nomes/descrições em inglês** (licença CC BY 4.0; o corte 21 de 01 §5 mantém o SRD em inglês; rótulos PT-BR só de metadados: 18 perícias, 15 condições, e os campos).
5. **A ficha nova nasce com 8 PV** (`hp.current` padrão) — para ficar jogável é preciso gravar `hp.current = derived.hp.max` num segundo `PUT` [V 00 §7.3 passo 9].
6. **O nome do personagem** vive em `characters.name` (≤ 80), não no JSON da ficha [V 00 §7.1].

## Decisão

1. **O template é um produtor de documento `sheet` no cliente; nenhuma rota nova.** Ele monta o `sheet` válido a partir do catálogo e grava com `POST /api/campaigns/:id/characters {name}` + `PUT /api/characters/:id/sheet {sheet}` (e um segundo `PUT` de `hp.current = max`), rotas que já existem [V 00 §2.5–2.6]. Nenhuma mudança de servidor, nenhuma migração, nenhum documento de template persistido.
2. **Cinco decisões no caminho básico, nesta ordem:** **Nome** (do personagem, 1–80) → **Classe** (12, com dado de vida e «escolher N perícias») → **Espécie** (9; se houver subespécie, ela aparece em seguida — 24 no total) → **Antecedente** (4, com o talento de origem) → **Perícias da classe** (escolher exatamente `N` = o `choose` da classe, 1–4). Tudo o mais é preenchido com **padrão sensato** e fica editável depois.
3. **Padrões sensatos (determinísticos, não aleatórios):**
   - `identity.classes[0] = { name: <nome do catálogo>, level: 1, hitDie: 'd'+hit_die, subclass: null }`;
   - `proficiencies.saves`: as 2 salvaguardas da classe; `skills`: as `choose` escolhidas em classe + as fixas do antecedente (proficiente);
   - `identity.species` + `identity.speed` (do catálogo); traços de espécie/subespécie em `features[]` (nome + descrição do catálogo de traços);
   - `identity.background { name, originFeat }`; bônus de atributo: `+2/+1` na ordem em que o antecedente lista os três atributos (padrão; a alocação `+1/+1/+1` e outra ordem ficam em **Avançado**), atributos base **10**; validado pelo schema [V 00 §7.3 passo 6];
   - **Equipamento:** primeira opção de equipamento inicial da classe → armadura/escudo viram `inventory` com o tipo `armor` (`base/dexCap`/`bonus` do catálogo); armas viram `attacks` (`damageDice` do catálogo, `mastery`, `ability` por `finesse`/ranged → destreza, senão força, `proficient: true` quando a classe é proficiente na categoria); demais itens e dinheiro → `inventory`/`notes`;
   - **Conjuração (8 classes):** `spellcasting.ability` pelo **mapa fixo local** (Bardo Carisma, Clérigo Sabedoria, Druida Sabedoria, Feiticeiro Carisma, Mago Inteligência, Bruxo Carisma, Paladino Carisma, Patrulheiro Sabedoria) [V 00 §7.3 passo 8 e §7.4 lacuna 2]; magias filtradas do catálogo por classe e nível ≤ 1: **2 truques** (`prepared: false` — o schema rejeita truque preparado) e **até 2 magias de nível 1** das primeiras em ordem alfabética (marcadas `prepared: true`), espaços e limite de preparadas **derivados pelo servidor**;
   - `hp.current` = `derived.hp.max` após o primeiro `PUT` (segundo `PUT`), `hitDiceUsed 0`, `deathSaves 0/0`.
4. **Duas escritas, com falha honesta:** se o primeiro `PUT` falhar, nada foi perdido (o personagem existe sem ficha; o template oferece «Tentar de novo»); se o primeiro `PUT` passar e o segundo (PV atual) falhar, a ficha está salva com 8 PV e a tela diz «A ficha foi salva, mas o PV atual ficou 8 — ajuste em Ficha» (não é beco; o editor resolve).
5. **Onde entra:** Ficha vazia («Criar personagem») e Fichas da mesa (mestre); rota `/c/:id/ficha/novo` (segundo nível). «Preencher ficha em branco» continua como opção secundária [D]; o template não substitui o editor.
6. **Editável depois:** o resultado é um `sheet` comum — o editor existente (dono/mestre) vale integralmente [V 00 §7.3 passo 10]; a ficha nova já aparece com PV cheios e derivados do servidor.
7. **Nomes exibidos como no catálogo** (inglês) para classes/espécies/antecedentes; rótulos de campo em PT-BR; 18 perícias e 15 condições em PT-BR (ruleset). Consistente com o corte 21.
8. **Sem levantar `503 catalog_unavailable` como beco:** o template depende do catálogo (rotas autenticadas, não cacheadas [V 00 §5.8]) → offline e 503 mostram mensagem clara + «Tentar de novo»; nada é enfileirado.

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Criar endpoint/servidor de templates (`/api/templates`, `/characters/from-template`) | fora do escopo da Fase A; exigiria rotas, validação e migração; o catálogo já tem os dados e a ficha é um documento válido pelas rotas existentes |
| Wizard com todos os campos da ficha (atributos, inventário, magias, ajustes) | formulário longo, fere «menos é mais / padrão sensato em vez de formulário longo»; o raro já vive em «Avançado» do editor |
| Fichas prontas hard-coded (12 × 9 × 4 combinações) | 432 documentos para manter, envelhecem, e conflitam com a atribuição CC BY 4.0; o catálogo é a fonte |
| Personagem aleatório (rolar tudo) | não ensina nem dá escolha; jogador quer escolher classe/espécie; não há rota de geração no servidor |
| Perguntar a habilidade de conjuração na tela | campo a mais no caminho básico; a classe determina (mapa de 8 entradas) — o paladino/patrulheiro é o único caso «força e carisma», resolvido pelo mapa |
| `hold` de template no servidor para retomar depois | exige rota e armazenamento; rascunho em memória/tela única resolve |
| Traduzir classes/espécies/antecedentes para PT-BR no template | o corte 21 mantém o texto do SRD em inglês; só rótulos de campo e perícias/condições estão em PT-BR |
| Copiar ficha de outro personagem («clonar») | não há rota de clonagem; o template já é o atalho |
| Deixar magias vazias para conjuradores | a ficha não ficaria jogável; o padrão (2 truques + 2 magias de nível 1) é editável em Avançado |
| Pedir nível > 1 | o catálogo não tem progressão por nível; subclasse só ≥ 3; o nível 1 é o que o material cobre com folga |

## Consequências

**O que muda em telas / protótipo:**
- Nova tela de 2º nível **Template de personagem** (`/c/:id/ficha/novo`), em uma página de 5 blocos (Nome, Classe, Espécie/Subespécie, Antecedente, Perícias), com o botão «Salvar personagem» no rodapé (polegar) e o resumo vivo dos derivados **depois** de salvo (antes, não inventar número: mostrar só o que o catálogo dá — dado de vida, nº de perícias).
- Estados a desenhar (A4): carregando (listas do catálogo), erro de escolha («Escolha uma classe», «Escolha exatamente N perícias»), `503 catálogo` com «Tentar de novo», offline («precisa de conexão»), salvando, sucesso (abre a ficha com derivados do servidor), falha parcial do PV (aviso + link para Ficha).
- Tabela local de habilidade de conjuração (8 entradas) e de mapeamento de equipamento/armas precisa existir no código da Fase B (documentada no `03` §3.2 e em `00` §7.3).
- Ajustes em A4/A5: a ficha aberta depois do template é a folha normal (sem modo «template»).

**O que fica de fora:**
- Level-up assistido, multiclasse guiada, subclasse no nível 1, escolha de talentos/ferramentas/equipamento no caminho básico (tudo em Avançado ou edição), tradução do SRD, espécies/classes homebrew, templates salvos/compartilhados, rolagem de atributos (array padrão 10 + bônus do antecedente), tamanho/idiomas como campos (não existem no schema), rota de servidor (só com aprovação do dono).

## Referências
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — §7 (template→ficha passo a passo, lacunas do catálogo), §5.1 (validações/derivados), §2.5–2.6 (rotas de personagem e ficha), §5.4 (busca do catálogo).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` — §3.2 (Ficha; template), §7 (rota de entrada), §8.3 (estados).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` — J01 (passos 4–5 e becos), J02 (passo 4).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` — corte 14 (sem level-up assistido), corte 21 (sem tradução do SRD), princípio 8 (padrão sensato).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0005-cortes-menos-e-mais.md` — cortes ratificados.
