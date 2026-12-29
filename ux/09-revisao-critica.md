# 09 · Revisão crítica do pacote — Fase A (UX) (Card A10)

- **Escopo:** pacote inteiro da reconstrução UI-driven — `ux\00` a `ux\11`, wireframes (`04`), design system (`05`), mockups (`06`), protótipo (`07`), critérios (`08`), validação (`evidencia\`, A9) e ADRs 0001–0009. Não só o protótipo.
- **Método:** leitura integral dos docs; inspeção dos HTMLs com `arquivo:linha`; abertura em navegador real (Chromium via harness) do protótipo — Mesa, Ficha e prévia do convite — e dos mockups; conferência cruzada com a evidência do A9 (58 prints, 2 viewports). **Não editei artefato de ninguém**; nenhuma correção foi aplicada (isso é o card A11).
- **Data:** 2026-12-29.

---

## 1 · Veredito

**APROVADO COM RESSALVAS** — o pacote é uma mesa de jogo de verdade (feed único, rolar em 1 gesto, privacidade honesta), mas carrega divergências entre seus próprios documentos e três lacunas herdadas sem tela (retrato, visita com conta, PV do avulso nos critérios) que o A11 precisa fechar antes da Fase B.

Contagem de achados: **Bloqueador 4 · Atrito 9 · Polimento 6**.

---

## 2 · Julgamento das direções do dono

### 2.1 Menos é mais — **aprovado, com duas telas que acumulam**

O corte é real e consistente: 24 cortes ratificados (`ux\01-pesquisa.md:66-93`, ADR-0005), «raro desce» aplicado (Campanha/Ajuda fora da barra, `ux\03-arquitetura-informacao.md:76-83`), padrões sensatos em vez de formulário (criar campanha = só o nome; rolar = `1d20` pronto; nota nasce `Só mestre`). Nenhum botão que o servidor recusaria é renderizado ao jogador — verificado no protótipo (sem ⚙, sem «Privada», sem Minha biblioteca).

Duas acumulações sobrevivem ao corte:

- **Ficha é declaradamente duas naturezas** — «ao vivo + preparação» (`ux\03-arquitetura-informacao.md:95`): rolar/dano/cura ao vivo **e** editor completo + template na mesma aba. É justificável (a ficha é um documento), mas é a única aba que mistura os dois tempos; a folha PT/EN e os 18 botões de perícia em coluna longa em 360×800 são o custo visível (ver R-09).
- **Biblioteca guarda três propósitos** sob uma aba só — Catálogo (consulta de regra), NPCs da mesa (projeção pública) e Minha biblioteca (acervo privado do mestre) (`ux\03-arquitetura-informacao.md:22`, `:256`). Dividido em sub-abas, mas o jogador que só quer «a regra» atravessa uma tira com um destino que não existe para ele («Minha biblioteca» some — correto, mas a ausência muda a geometria sem explicação).

**Controle raro na mesa?** Não na Mesa em si: o compositor tem 7 controles permanentes em 2 linhas, todos de uso por sessão. O raro migrou bem para folhas (Expressão, CD, Destinatário, Filtrar). O problema inverso aparece no protótipo: **duas ações primárias amarelas lado a lado** — «Enviar» (ícone, `ux\07-prototipo\index.html:3489`) e «Rolar» (`:3493`) — competindo em ~5 s (verificado em print; R-16).

### 2.2 Dividir para conquistar — **aprovado**

Uma tela = um propósito é a regra mais bem cumprida do pacote: 5 abas = 5 propósitos (ADR-0001), ao vivo × preparação separados por aba (`ux\03:89-99`), segundo nível com rota própria e volta. O feed nunca mostra editor; o Caderno nunca mostra feed. A exceção honesta é a Ficha (acima).

### 2.3 Abas — nomes, quantidade, thumb — **aprovado**

5 abas × 72 px em 360 px, barra inferior no celular e topo no desktop (`ux\03:26`, ADR-0001). Nomes em linguagem de mesa e estáveis entre celular/desktop: **Mesa · Ficha · Combate · Caderno · Biblioteca** (`ux\03:60-72`). Badges textuais («R2», «Sua vez», «N novas») em vez de ponto colorido — verificado no protótipo (badge «R2» na aba Combate) e nos mockups. Thumb: ação primária no terço inferior em todas as abas (Rolar/Enviar, Próximo turno, Rolar teste de morte). Nada depende de hover em nenhuma faixa.

Ressalva menor: a ordem do compositor diverge entre documento e desenho — ADR-0004/03 desenham **rolagem em cima, mensagem embaixo** (`decisoes\ADR-0004-chat-e-rolagem-ao-vivo.md:18-20`; `ux\03:516-517`), enquanto wireframes/protótipo/DS desenham **mensagem em cima, rolagem embaixo** («a linha do polegar rola», `ux\04-wireframes\README.md:104`). O desenho está certo (polegar), o texto do ADR/03 ficou invertido — é divergência D-01 abaixo, não defeito de UX.

### 2.4 Ajuda de primeiro uso — **aprovado no desenho, frágil no fechamento**

Três camadas no lugar, nunca modal: cartão «Próximo passo» (só mestre, mesa nova), apontamento de 1 frase por aba na 1ª visita, vazio que ensina (`ux\03:329-355`, ADR-0002). Dispensa em 1 toque («Entendi»), reabre pelo «?» do cabeçalho — verificado no protótipo (`apontamentoHTML`, `ux\07-prototipo\index.html:3451-3456`; «Rever apontamentos», `:5087-5091`).

Fragilidades:

- O **visitante do convite não tem ajuda nem tema**: fora do shell não há «?» nem Ajuda (`ux\07-prototipo\index.html:3072` — prévia só com Aceitar/Entrar). O AC-034 exige o contrário («Ajuda de mestre, jogador e visitante», `ux\08-criterios-aceite.md:151`) — critério impossível como escrito (R-07).
- O apontamento da Mesa nasce **atrás do cartão de instalação do PWA** no protótipo: `instalarCardHTML()` entra antes de `apontamentoHTML('mesa')` no feed (`ux\07-prototipo\index.html:3538-3539`). Na primeira abertura, o primeiro uso compete com «Instale o Mestral» (R-08).

### 2.5 Fluxo bem definido — **aprovado, com um beco declarado e um criado**

Todo vazio ensina (frase + ação), todo erro diz o que fazer, `409` vira «recarregar», fins alternativos levam ao objeto (import já-feito abre a existente; combate já ativo abre o existente) — `ux\02-jornadas.md:841-848`, `ux\03:478-485`, AC-037/038. Os 16 fluxos têm começo/retorno/fim escritos.

Becos:

- **Visitante com conta existente** — o servidor não tem aceite com conta logada (`409 email_taken`); o desenho avisa e manda para «Entrar» + pedir novo link (`ux\03:379`, `ux\02-jornadas.md:169`). É um beco honesto, declarado como lacuna de servidor — mas continua sendo beco para a Nina do convite (R-04).
- **Retrato sem tela** — ver §6/R-03: o beco aqui é de cobertura, não de fluxo.

### 2.6 Templates de personagem — **aprovado**

5 decisões (Nome → Classe → Espécie → subespécie → Antecedente → N perícias), resto com padrão sensato e editável depois (ADR-0003; `ux\00-inventario-funcional.md:537-549`). O protótipo exercita o ciclo completo (salvar → folha com derivados → editar) e o A9 mediu «template-salvo» nos 2 viewports. Limites declarados com honestidade: nível 1, subclasse só ≥3, nomes do catálogo em inglês (`ux\00:551-562`). Um deslize de implementação: a folha exibe «Human · Artisan» em inglês na identidade (dados `nome:'Human'`/`'Artisan'`, `ux\07-prototipo\index.html:1661,1670`), embora o dado tenha o rótulo PT-BR `pt:'Humano'`/`'Artesão'` sem uso — linguagem de mesa quebrada justamente na ficha nova (R-12).

### 2.7 Chat + rolagem ao vivo — **aprovado (é o coração do pacote)**

Um feed cronológico único (8 tipos de evento), um compositor em 2 linhas, **Rolar em 1 gesto** sem confirmação, cartão «Rolando…» → resultado do servidor, **nunca total inventado no cliente** (ADR-0004; `ux\02-jornadas.md:249-262`). CD opcional com veredito «Passou/Falhou · CD N», sem CD = neutro, crítico acompanha sem substituir. Privada só do mestre; sussurro com «quem vê» dito antes de enviar. Verificado em navegador + A9 (rolagem com CD, privada, fila offline). É a decisão mais fiel ao teste de mesa: o número aparece para todos, na ordem da conversa, e fica registrado.

### 2.8 Celular 360×800 — **aprovado com ressalva de medição**

Desenhado primeiro (ADR-0001, `ux\03:491-565`): barra inferior 5×72, compositor que sobe com `visualViewport`, barra some ao digitar, alvos ≥44, campo 16px sem zoom iOS. A9 mediu **0 overflow horizontal** nas 36 rotas + 404 nos 2 viewports e só 1 falha de alvo (link de texto, R-01). Ressalva: teclado virtual real e safe-area foram **não verificáveis** no headless (AC-010/011) — a regra está escrita e o CSS existe, mas ninguém viu o teclado cobrindo/não cobrindo o campo em aparelho (R-11).

### 2.9 Acessibilidade — **aprovado no papel, parcial na prova**

Foco visível 2px, ordem lógica declarada, `aria-current` nas abas, `role=tablist` nas sub-abas com setas, `aria-live` só no cartão que chega, estado nunca só por cor (selos textuais), contraste AA medido nos 2 temas (DS: 53 pares × 2, mínimo escuro 4,68:1 / claro 4,92:1; A9: escuro 4,50 no limite, claro 5,11). O que falta é prova: leitor de tela real, teclado virtual e safe-area ficaram NÃO VERIFICÁVEIS (24 itens no A9) — o pacote sabe disso e registra, não finge (R-11). A falha concreta é o link de texto de 17px (R-01, P0 no A8).

### 2.10 Linguagem de mesa (não de software) — **aprovado, com dois vazamentos**

Abas, selos e erros em PT-BR de mesa («Sussurro», «Só mestre», «guardada · aguardando conexão», «em cache») — zero código HTTP/`snake_case` na cara do usuário (AC-022). Vazamentos:

- **«em cache»** é termo de software repetido em toda tela offline (`ux\07-prototipo\index.html:3520`, `:3622`, `:3711`, `:4075`…) — o jogador de 22 anos não sabe o que é cache; «o que já foi carregado» (que o banner do PWA já usa) ensina sem jargão (R-13).
- **«logado»/«logout»** em texto visível («Sair é o único lugar de logout», `ux\07-prototipo\index.html:3204`) e **«Human/Artisan»** na ficha (R-12). Pequenos, mas são exatamente o tipo de palavra que a regra promete não usar.

---

## 3 · A pergunta-chave: «isso é uma mesa de jogo ou um formulário?»

**Mesa de jogo.** E não por declaração — por evidência:

1. **O feed é a cena, não uma tabela.** Um único rio cronológico mistura fala, dado, sussurro, handout, PV e combate na ordem em que aconteceram (`ux\03:201-212`). Formulário não tem «20:58 · Combate iniciado» entre duas falas; mesa tem.
2. **Rolar é 1 gesto, sem formulário entre o gesto e o número.** Toque em Rolar → cartão no feed → total do servidor (`ux\02-jornadas.md:246-256`). Reduzir fricção a 1 toque é decisão de mesa; formulário pediria confirmação.
3. **A verdade mora no servidor e a tela não finge** («Rolando…», nunca total chutado; derivados Calculado pelo servidor) — comportamento de árbitro auditável, não de campo validado no cliente.
4. **O vazio ensina em voz de mesa** («A mesa ainda está em silêncio — diga oi ou role um d20»), não «Nenhum item encontrado».
5. **O segredo tem casa e etiqueta** (Sussurro só do par, Privada só do mestre, Só mestre nunca no feed) — como um sussurro de verdade, dito antes de enviar.

Onde o pacote **flerta com formulário** (e por isso as ressalvas): a **folha de ficha** em coluna longa de 18 perícias + salvaguardas + ataques em 360×800 lê-se como formulário até o primeiro toque em «Furtividade» (R-09); o **template** é um mini-formulário de 5 blocos — inevitável e curto, mas é formulário; e a **lista de campanhas / Ajustes** é a tela mais «software» do conjunto (cartões, renomear, arquivar, exportar JSON). Nenhuma das três quebra a tese: são os momentos de preparação, não a noite. A noite em si — Mesa, combate, ficha ao vivo — é mesa.

---

## 4 · Achados

Legenda: **B** = Bloqueador · **A** = Atrito · **P** = Polimento. Cada achado traz a correção mínima sugerida (para o A11; não corrigi nada).

### Bloqueadores

**R-01 (B) · Link de texto de 17 px viola o alvo ≥44 (P0 do A8)**
- *Tela/artefato:* protótipo — «Licença e créditos» em Campanhas/404/prévia.
- *Evidência:* medido pelo A9: **102×17 px** (`evidencia\resumo-validacao.md:14-18`); reconfirmado nesta revisão em navegador: `Licença e créditos 102x17 href=#/licenca`. Origem: `<a href="#/licenca">` inline sem classe de alvo em 3 lugares (`ux\07-prototipo\index.html:3029`, `:3091` este é botão — ok, `:3204` e `:4707` inline). Viola AC-008/009/029.
- *Errado:* é a única falha P0 da validação; link de licença é também o único caminho para o crédito CC BY — quem precisa dele no celular mira 17 px.
- *Correção mínima:* dar ao link inline `min-height:44px; display:inline-flex; align-items:center` (ou virar `ms-btn--terciario` onde há espaço), nos 3 pontos. Sem mudar aparência além da altura do alvo.

**R-02 (B) · AC-084 promete PV no avulso que o modelo não tem**
- *Tela/artefato:* critérios × IA/protótipo.
- *Evidência:* AC-084 exige «avulso guarda o próprio PV» (`ux\08-criterios-aceite.md:230`). O modelo não guarda PV de avulso: corte 7 (`ux\01-pesquisa.md:76`), lacuna declarada (`ux\01:107`), IA diz «não mostra barra de PV para avulso; oferece Vincular» (`ux\03:236`) e o protótipo cumpre (`ux\07-prototipo\index.html:4133` — «sem ficha vinculada», sem PV).
- *Errado:* o critério instruirá o A11/validador a reprovar o comportamento correto, ou a «consertar» desenhando PV que o servidor não persiste.
- *Correção mínima:* reescrever o AC-084 (e o passo P-34, `:340`): avulso **sem** PV, com oferta de vincular; dano/cura só no vinculado. Registrar a retificação no próprio 08.

**R-03 (B) · Retrato do personagem não tem tela (escopo herdado sem superfície)**
- *Tela/artefato:* cobertura do pacote.
- *Evidência:* o inventário exige lista com retrato + upload (`ux\00-inventario-funcional.md:492`) e as rotas existem (`:165-170`). O 03 menciona retrato uma vez, de passagem (`ux\03:218` — «com dono e retrato»). **Zero** ocorrências de `retrato` em `08`, `07` e `06` (busca executada nesta revisão); o protótipo usa avatar de letra colorida (`ux\07-prototipo\index.html:2376-2378`).
- *Errado:* metade da capacidade (dono/GM envia PNG/JPEG/WebP ≤2MiB; membro lê; não-membro 404) não foi desenhada, não tem critério e não tem estado (erro de tipo/tamanho, offline, remoção implícita no DELETE do personagem).
- *Correção mínima:* desenhar o mínimo — avatar na lista/folha (iniciais sem retrato) + ação «Trocar retrato» no editor (dono/GM) com validações de tipo/tamanho em PT-BR + AC novo. Se o dono cortar o retrato, registrar o corte como ADR/decisão, não como ausência silenciosa.

**R-04 (B) · Beco do aceite com conta existente não tem saída além de «peça outro link»**
- *Tela/artefato:* convite × visitante com conta.
- *Evidência:* prévia diz «Já tenho conta — entrar» (`ux\07-prototipo\index.html:3092`); o aceite com e-mail existente barra em `409 email_taken` com «use Entrar e peça um novo convite» (`ux\03:404`). O servidor não tem rota de aceite logado (`ux\03:379`; lacuna em `ux\02-jornadas.md:169`).
- *Errado:* para quem já tem conta (caso comum: jogador de outra mesa), o link vira beco — ele entra, mas continua fora **desta** mesa, sem caminho desenhado nem mensagem ao mestre. O fluxo promete «entrar em um passo» (persona Nina, `ux\01:12`) e entrega dois.
- *Correção mínima:* dentro do possível sem servidor — (a) a prévia, ao detectar sessão ativa, oferecer «Entrar nesta mesa» com o aviso honesto do limite; (b) a tela de erro do aceite gerar o artefato de saída («copiar mensagem para o mestre» com o nome da mesa). E registrar no 03 que a saída completa exige rota nova (decisão do dono) — não desenhar o botão fantasma.

### Atritos

**R-05 (A) · Arquivo de export: 08 e protótipo divergem entre si**
- *Evidência:* AC-100 espera JSON «`mestral-campaign`» baixado pelo navegador (`ux\08-criterios-aceite.md:255`); o protótipo exporta «`mestral-campaign` v1» (`ux\07-prototipo\README.md:154`) e importa v1/v2. O formato real é v2 (`ux\00:446-447`).
- *Correção mínima:* alinhar o protótipo ao v2 (ou declarar v1 como limitação do protótipo no README **e** baixar o AC-100 para «apresentação do fluxo»). Não deixar os dois textos afirmarem coisas diferentes.

**R-06 (A) · F5 no meio do template: AC-104 promete o que 03 proíbe**
- *Evidência:* AC-104 espera que F5 «restaure a tela» com «nenhum estado de jogo se perde» e cita template meio-preenchido (`ux\08:262`). O 03 decide o oposto: rascunhos «não sobrevivem a recarregar a página» (`ux\03:653`). O protótipo persiste tudo em `localStorage` (`mestral.proto.v1`), então passa «por acidente» — critério e IA se contradizem.
- *Correção mínima:* decidir uma regra só (sugiro a do 03: rota restaura, rascunho não — é a honesta) e reescrever o AC-104 para não prometer preservação de rascunho.

**R-07 (A) · AC-034 exige Ajuda ao visitante; o shell público não tem Ajuda**
- *Evidência:* AC-034/AC-101 falam em «Ajuda de mestre, jogador e visitante» (`ux\08:151`, `:259`). A Ajuda é rota do shell (`/c/:id/ajuda`, membro — `ux\03:646`) e a prévia pública não a oferece (`ux\07-prototipo\index.html:3072`). O tema em si passa (é global do documento), mas o **controle** não existe para o visitante.
- *Correção mínima:* reescrever AC-034 para «os três papéis veem o mesmo tema aplicado» (sem prometer controle na prévia) — ou desenhar um bloco «Aparência» mínimo na prévia. A primeira é a correção de uma linha.

**R-08 (A) · Cartão de instalação precede o apontamento de primeiro uso na Mesa**
- *Evidência:* ordem no feed: `instalarCardHTML()` (`ux\07-prototipo\index.html:3538`) antes de `apontamentoHTML('mesa')` (`:3539`); verificado em navegador — na abertura, «Instale o Mestral» ocupa o topo e o apontamento desce.
- *Errado:* a primeira coisa que um navegador novo lê não é «como rolar», é «instale o app» — exatamente o que o ADR-0002 proíbe (ajuda não compete com o gesto).
- *Correção mínima:* inverter a ordem (apontamento primeiro) ou suprimir o cartão de instalação enquanto o apontamento da Mesa não for dispensado.

**R-09 (A) · Folha de ficha em 360×800 é a tela mais «formulário» do pacote**
- *Evidência:* página única com PV/CA/iniciativa, segmento V/D + CD, 6 atributos, 6 salvaguardas, **18 perícias roláveis**, ataques, condições, traços e equipamento (`ux\07-prototipo\index.html:3753-3830` em diante; lista conferida em navegador). São ~30 alvos de rolagem em coluna.
- *Errado:* não é defeito de correção (cada linha rola para o feed — AC-075), é custo de leitura: em 360px a folha vira inventário, e o «entender em ~5s» (AC-005) fica no limite.
- *Correção mínima:* sem redesenhar — destacar o bloco ao vivo (PV/CA/iniciativa + última linha usada) no topo e recolher «todas as perícias» atrás de «Ver todas as perícias»? Não: mais simples e fiel — manter a folha, mas **fixar o resumo** (PV/CA/iniciativa) sticky no topo da aba Ficha, como o estado do Combate já faz. Uma linha de CSS + um bloco; zero fluxo novo.

**R-10 (A) · Selos «Calculado/Manual» prometidos, só «Calculado» desenhado**
- *Evidência:* IA e AC-074 exigem selo **Manual** onde há override (`ux\03:219`; `ux\08:217`). O protótipo só renderiza a nota «Selos **Calculado**: …» (`ux\07-prototipo\index.html:3810`); `Manual` aparece **uma única vez** no arquivo — no glossário (`:5122`). Nenhum derivado exibe o selo no exemplo.
- *Correção mínima:* ou desenhar o estado Manual num derivado de exemplo (ex.: CA com nota de ajuste), ou rebaixar a promessa em 03/08 para «selo Calculado; Manual quando o editor gravar override» com o exemplo mínimo. O A9 marcou AC-074 conforme — o critério não exige o par junto; a IA, sim.

**R-11 (A) · 24 critérios NÃO VERIFICÁVEIS: a prova de acessibilidade/mobile real não existe**
- *Evidência:* A9 registrou 24 NV (`evidencia\resumo-validacao.md:20-21`): teclado virtual (AC-010), safe-area real (AC-011), leitor de tela (AC-018), flash de tema medido em frames (AC-027), sequências de morte forçadas (AC-077), iniciar/encerrar combate e2e (AC-079–086), import/export reais (AC-060/100), entre outros. O próprio A9 lista os passos não concluídos (P-05–P-09 setup e2e, P-11/12 aceite, P-35 turno do caído…).
- *Errado:* não é falha do protótipo — é o limite declarado do headless. Mas «APROVADO COM RESSALVAS» sobre 104 critérios com 24 não provados é exatamente isso: ressalva.
- *Correção mínima:* plano de fechamento antes da Fase B (não no A11): 1 aparelho físico ou emulador com teclado virtual + 1 sessão com leitor de tela + frames de reload com throttling. Registrar como critério de aceite da Fase B, não como pendência vaga.

**R-12 (A) · Identidade da ficha nova em inglês na cara do usuário**
- *Evidência:* a folha abre «Lira · Guerreiro 1 · **Human · Artisan**» (conferido em navegador). Os dados têm `pt:'Humano'`/`'Artesão'` não usados (`ux\07-prototipo\index.html:1661`, `:1670`).
- *Correção mínima:* usar o campo `pt` na identidade salva (espécie/antecedente) — troca de uma variável, sem tocar no catálogo (que segue em inglês, com crédito).

**R-13 (A) · «em cache» e «logout» como linguagem de software**
- *Evidência:* «em cache» em selo e notas de todas as abas offline (`ux\07-prototipo\index.html:3520`, `:3622`, `:3711`, `:4075`, `:4360`, `:4475`, `:4750`, `:4949`); «logout» em texto visível (`:3204`).
- *Correção mínima:* trocar o selo para «**guardado no aparelho · HH:mm**» (a frase que o próprio banner de instalação já usa, `ux\02-jornadas.md:680`) e «logout» por «sair». Glossário mantém o verbete «em cache» apontando para o rótulo novo, se quiser.

### Polimentos

**R-14 (P) · Ícone de enviar sem rótulo visível compete com «Rolar»**
- *Evidência:* botão de enviar é só ícone de avião (`ux\07-prototipo\index.html:3489`, `aria-label` correto); «Rolar» é o outro sólido amarelo (`:3493`). Em print, os dois brigam por «ação principal».
- *Correção mínima:* rótulo «Enviar» visível no botão (como o DS C21 desenha em texto) ou rebaixar o enviar para secundário. Manter ≥44px.

**R-15 (P) · «Carregar eventos anteriores (5)» expõe contagem de implementação**
- *Evidência:* o botão mostra o número de eventos não carregados (`ux\07-prototipo\index.html:3540`); a IA define só «Carregar eventos anteriores» quando `hasMore` (`ux\03:206`).
- *Correção mínima:* remover o `(N)` — a contagem é ruído de paginação, não informação de mesa.

**R-16 (P) · Mockups não cobrem morte/V-D fora dos wireframes**
- *Evidência:* os 23 quadros hi-fi (`ux\06-mockups\README.md:35-61`) não incluem C7–C11/F7/F8/M10/M11; a cobertura visual dessas telas existe só em lo-fi (`ux\04`) e no protótipo. O DS também só exemplifica vantagem (`ux\05-design-system\index.html:2472`).
- *Correção mínima:* 2 quadros hi-fi bastam (turno do caído no Combate + folha em PV 0) — ou registrar explicitamente que morte/V-D foram validados só em lo-fi/protótipo.

**R-17 (P) · Tema claro nos mockups: 8 de 46 quadros**
- *Evidência:* confirmado em navegador: 46 quadros, 8 nós `[data-tema="claro"]` (M3 + C1/C2/C5 × 2 viewports). Todos os quadros têm alternador de revisão, mas o **estado impresso** do claro é minoritário — quem folheia o PDF mental do pacote vê um app escuro.
- *Correção mínima:* nenhum redesenho — nota no README dos mockups («claro é revisável em todo quadro pelo alternador») basta. Já existe em texto; falta só não vender os 8 como «cobertura».

**R-18 (P) · Ordem do compositor invertida entre ADR/03 e desenho**
- *Evidência:* ADR-0004 §Decisão 1 e `ux\03:516-517` desenham rolagem em cima; wireframes/protótipo/DS desenham mensagem em cima (`ux\04-wireframes\README.md:104`; `ux\07-prototipo\index.html:3485-3496`).
- *Correção mínima:* emenda de uma linha no ADR-0004/03 («ordem vertical: mensagem em cima, rolagem embaixo — polegar»), sem tocar no desenho, que está certo.

**R-19 (P) · Setup/login/reset e aceite sem prova e2e no A9**
- *Evidência:* P-05–P-09, P-11/P-12 estão na lista de não concluídos do A9 (`evidencia\resumo-validacao.md:36`); AC-052/054/056 ficaram NV.
- *Correção mínima:* o A11, ao corrigir R-01/R-03, roda o roteiro P-05–P-13 completo e anexa os prints — é o fechamento barato da maior lacuna de prova.

---

## 5 · Cobertura — o que está bem coberto e onde estão as lacunas

### Cobre bem
- Acesso completo (setup, login, reset por código) com estados por tela (`ux\03:396-407`).
- Mesa ao vivo inteira: feed único, sussurro, handout com redação de `gm_only`, presença, filtro, histórico, fila offline idempotente (A9 mediu fila e reconexão).
- Rolagem da ficha com expressão derivada, V/D simétrico com cancelamento, CD opcional, privada do mestre.
- Combate completo **no desenho**: iniciar das fichas, ordem auditável, condições ficha × tracker, turno do caído com escapatórias do GM (ADR-0007).
- Biblioteca: catálogo 14 tipos com fallback PT→EN, NPC por 18 campos com `privateNotes` nunca compartilhável, projeção honesta ao jogador.
- Caderno: nota nasce privada, sessão como crônica sem geração automática, exclusões com consequência dita.
- Campanha: convite de uso único com prévia pública, código de reset, export sem sussurros, import com dedupe.
- Tema claro como sobrescrita de tokens (não segundo design), escuro padrão, sem flash prometido e medido por valor.

### Lacunas (escopo herdado sem tela/fluxo/critério)
| Lacuna | Evidência | Tratamento |
|---|---|---|
| **Retrato** (upload ≤2MiB, leitura por membro) | `ux\00:165-170,492`; zero em 06/07/08 | R-03 |
| **Aceite com conta existente** | `ux\03:379,404` | R-04 (beco honesto, sem saída desenhada) |
| **PV do avulso nos critérios** | AC-084 × corte 7 | R-02 (critério errado, não tela faltando) |
| **Selos Manual na folha** | `ux\03:219` × protótipo | R-10 |
| **«Sair da campanha» pelo jogador / reset do GM / crônica no servidor** | lacunas declaradas (`ux\01:107`, `ux\03:695`) | Corretamente **não** desenhados como promessa; aparecem como ausência silenciosa/explicada — aprovado |

Nenhum item fora de escopo proibido (mapa, voz, dado 3D, push, e-mail) foi desenhado — os cortes foram respeitados nos artefatos, não só no papel.

### Divergências entre IA (03) × wireframes (04) × mockups (06) × protótipo (07) × critérios (08)

| # | Divergência | Onde |
|---|---|---|
| D-01 | Ordem vertical do compositor (texto × desenho) | ADR-0004/`ux\03:516` × `04`/`07` — R-18 |
| D-02 | PV do avulso: critério promete, modelo/IA/protótipo negam | `08:230` × `01:76`/`03:236`/`07:4133` — R-02 |
| D-03 | F5 preserva rascunho: critério promete, IA nega | `08:262` × `ux\03:653` — R-06 |
| D-04 | `mestral-campaign` v1 × v2 | `07\README:154` × `08:255`/`00:446` — R-05 |
| D-05 | Ajuda/tema ao visitante: critério exige, shell público não oferece | `08:151` × `03:646`/`07:3072` — R-07 |
| D-06 | Selo Manual: IA promete em todo derivado, protótipo só desenha Calculado | `03:219` × `07:3810` — R-10 |
| D-07 | Morte e V/D têm wireframe + protótipo, **não** têm mockup hi-fi | `04` C7–C11/F7/F8 × `06\README:35-61` — R-16 |

---

## 6 · O que esta revisão **não** verificou

- **Leitor de tela real** (NVDA/VoiceOver/TalkBack): conferi atributos, ordem de foco e `aria-live` no DOM e em código; nenhum leitor foi executado. Idem para o A9 — os dois cards compartilham este limite.
- **Aparelho físico**: teclado virtual real, safe-area com notch/home-indicator, toque real e `visualViewport` foram conferidos por CSS/viewport emulado, não em device (AC-010/011 seguem NV).
- **Safari/iOS e Firefox**: `color-mix`, `<dialog>`, zoom de campo 16px e `env(safe-area-*)` não foram exercitados nesses motores.
- **Zoom 200% e alto contraste do Windows**: não testados em nenhum artefato.
- **360×800 literal em janela**: o harness abriu em viewport próprio (762×428); os quadros 360×800/1280×720 foram conferidos nos mockups 1:1 e nas medições do A9 (58 prints), não re-medidos por mim em janela 360. A Mesa/Ficha foram exercitadas em navegador real, mas não nas duas larguras exatas — para isso o pacote já tem a evidência do A9, que cruzei em vez de duplicar.
- **Código do original**: não reli `server\src` (o inventário 00 já o verificou; esta revisão julga o pacote da reconstrução, não a paridade com o servidor) — e, por regra do card, não abri `web\`, design anterior nem os relatórios proibidos.
- **PWA real** (instalação, service worker, cache): o protótipo simula por desenho; nada aqui aprova PWA como real.

Esta é, portanto, uma **revisão com verificação em navegador do protótipo e dos mockups + análise estática dos demais artefatos** — não uma auditoria de código de produção (que não existe na Fase A).

---

### SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md`
 -> IA decidida: 5 abas, matriz GM×Jogador, estados por tela, ajuda em 3 camadas, medidas 360/desktop (§0–§11) — base dos julgamentos §2 e das divergências D-01…D-07

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md`
 -> Comportamento verificado no servidor (70 rotas, eventos, ficha, combate, catálogo, NPCs): base de [V] e da tabela de lacunas (§6)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` · `ux\01-pesquisa.md`
 -> Jornadas J01–J16, personas, princípios e 24 cortes aplicados (§2, §3)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md` (+ `validacao-1280x720.md`, `validacao-360x800.md`, 58 prints)
 -> Validação A9 em Chromium: 1 falha P0 (R-01), 24 não verificáveis (R-11/R-19), cobertura dos dois viewports

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md`
 -> 104 critérios AC-001…AC-104 — réguas citadas em R-02, R-06, R-07 e D-02…D-05

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` (+ README)
 -> Protótipo exercitado em navegador nesta revisão: compositor, folha, prévia do convite; origem das evidências R-08…R-15

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` · `ux\06-mockups\index.html` · `ux\05-design-system\index.html`
 -> Wireframes 57 telas, mockups 23×2 quadros (8 claros — R-17) e DS «Vela e tinta» C1–C22: base visual dos julgamentos §2.3/§2.8/§2.9

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001..0009`
 -> Decisões formais (abas, ajuda, template, compositor, cortes, direção visual, morte, V/D, tema claro) — divergência D-01 é entre ADR-0004 e o desenho
