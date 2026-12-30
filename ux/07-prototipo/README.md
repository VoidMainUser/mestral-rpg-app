# A7 · Protótipo funcional navegável — Mestral RPG

Protótipo **HTML + CSS + JS estáticos** da reconstrução UI-driven do Mestral RPG (mesa online de D&D 5e 2024 / SRD 5.2.1, em pt-BR, GM + jogadores). É o entregável do card **A7** da Fase A (UX): um **arquivo único** [`index.html`](index.html) (~503 KB, HTML + CSS + JS inline) que percorre o roteiro de uma noite de jogo inteira, **offline**, **sem build**, **sem CDN**, **sem fontes externas**, **sem backend e sem login real**.

- Tokens e componentes: o CSS do design system «Vela e tinta» (`ux/05-design-system`) foi copiado inteiro (tokens, `html[data-tema="claro"]`, C1–C23 `.ms-*` — incluindo a marca e o splash do card S), sem edição; o protótipo só acrescenta CSS de layout por cima.
- O sprite SVG é inline (24 ícones do DS + 10 ícones novos para ações do protótipo).
- Só existe um `data:` no documento: o favicon vazio. Nenhuma requisição de rede é feita ao abrir.
- Dados de exemplo plausíveis, persistentes em `localStorage` (chave `mestral.proto.v1`), com **reset** pelo painel Demo.

---

## Como abrir

```bash
python3 -m http.server 8123 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/07-prototipo
```

Depois abra: **http://localhost:8123/index.html**

- Qualquer servidor estático serve; a porta 8123 é só a sugestão do card.
- Abrir `index.html` direto por `file://` também funciona (nada usa módulos/fetch), mas sirva por HTTP para reproduzir o comportamento de produção.
- Testado em Chrome/Chromium (desktop e headless via CDP) em **1280×720** e **360×800**.

Na primeira abertura você cai em `#/campanhas` com **dados de exemplo** já carregados (campanha «Crônicas do Vale», 3 fichas, combate ativo «Emboscada na estrada», 3 NPCs, 4 notas — 2 só-mestre e 2 públicas —, 2 sessões, 17 eventos no feed). Para começar do zero: barra do protótipo → **Demo → Reiniciar dados de exemplo** ou **Zerar (primeiro uso)**; o **Roteiro** também tem o passo «Primeiro uso do mestre».

---

## A barra do protótipo (não faz parte do app)

No topo de todas as telas há uma faixa de 56 px com dois botões — **Demo** (mostra papel · rede · estado da tela) e **Roteiro**. Ela é cromo do protótipo, existe só para validação, e nenhuma tela do app depende dela.

### Demo

| Seção | Controles | O que fazem |
|---|---|---|
| **Papel na mesa** | `Mestre` · `Jogador (Rafa)` · `Visitante (convite)` | Troca o usuário logado e reabre a Mesa. `Jogador` entra como Rafa (personagem Lira); `Visitante` abre a prévia de um convite válido. Alterna também o que é renderizado: **nenhum controle do mestre aparece para o jogador**. |
| **Rede** | `Online` · `Offline` | Offline: o cacheado continua legível (Mesa, Ficha, Ajuda); mensagens e rolagens vão para a fila (até 50); PV/CA, catálogo, convites, exportar e importar avisam que precisam de conexão. Voltar a Online mostra «Conexão restabelecida.» e drena a fila. |
| **Estado da tela atual** | `Normal` · `Carregando` · `Erro` · `Vazio` | Troca o estado da tela aberta (esqueleto, alerta com «Tentar de novo», estado vazio com CTA). Vale para a aba atual; «Recarregar»/«Tentar de novo» voltam ao normal. |
| **Aparência** | `Escuro` · `Claro` | Mesma chave do app (`localStorage · mestral.tema`), aplicada antes do paint. O controle oficial do app fica em **Ajuda → Este dispositivo → Aparência**. |
| **Abertura (splash)** | **Rever splash (cold start)** | Reexibe o splash de abertura sem recarregar (o real aparece só ao abrir o app, 1× por sessão — `sessionStorage · mestral.splash.visto`). Some em ~1 s ou com toque/clique/Enter/Esc. |
| **Exclusão de conta (E3)** | Perfil: `Padrão (mestre com outros)` · `Só Google` · `Mestre único` · `Sem mesas` · `Única conta`; erro simulado do envio: `Sem erro` · `409` · `429` · `5xx` | Troca o que o impacto de `#/conta` e `#/conta/excluir` mostra (um cartão de mesa por vínculo, o campo de senha ou de e-mail, a faixa de única conta). O erro simulado vale para o próximo envio (uma vez); senha errada e e-mail que não confere são validados de verdade (senha da demo: `mesa-forte-2026`). O papel (Mestre/Jogador) vem de «Papel na mesa». |
| **Eventos e dados** | Simular «nova versão» · Simular fala de outro jogador · Oferta de instalação · Reiniciar dados de exemplo · Zerar (primeiro uso) | Demonstram banner de nova versão, evento de outro membro chegando, banner de instalação do PWA, reset e estado inicial de primeira vez. |

### Roteiro (14 passos)

Abre um diálogo com o roteiro da noite em 14 paradas; cada botão prepara os dados (quando precisa) e leva à tela do passo:

1. **Primeiro uso do mestre** — setup (E1) → campanha (E7/E8) → convite (G2) → primeira ficha por template (F6), guiado pelo cartão «Próximo passo» (3 passos com `is-feito`/`is-atual`).
2. **Jogador entra pelo convite e abre a ficha** — visitante vê a prévia do convite (E4), aceita criando a conta (E5), cai na Mesa e abre Ficha (vazia → «Criar personagem»).
3. **Rolagem rápida com CD (1 gesto)** — na Mesa como jogador: «CD —» → 15 → Rolar; o mesmo cartão aparece para todos.
4. **Sussurro do mestre e handout** — destinatário «Sussurro para …»; Caderno → nota pública → «Publicar no feed (handout)».
5. **Rolagem a partir da ficha** — perícia, salvaguarda, ataque (acerto/dano); Dado: Normal/Vantagem/Desvantagem.
6. **Combate: iniciar, turno, condição, dano, teste de morte, encerrar** — «⋯ Ações do combate», folha de PV, próximo turno, zerar o PV de Lira para ver Caída + contador 3×3 + teste de morte.
7. **NPC do catálogo compartilhado na mesa** — Catálogo → Goblin Boss → guardar → compartilhar por campos → jogador vê em «NPCs da mesa».
8. **Notas, sessão e crônica** — notas só-mestre × públicas, handout, sessão com título/data/resumo, e as notas na crônica.
9. **Exportar e importar JSON** — Ajustes → Exportar campanha (baixa `.json`); Campanhas → Importar campanha (arquivo ou exemplo).
10. **Queda de rede, leitura offline, reconexão e PWA** — Demo → Offline → enviar/rolar → Online; cartão de instalação no topo da Mesa.
11. **Ajuda de primeiro uso, dispensar, reabrir e tema** — apontamentos por aba, «?» reabre, «Próximo passo» na mesa nova, Aparência (Escuro padrão · Claro) em Ajuda → Este dispositivo.
12. **Splash de abertura (cold start)** — rever o splash real: símbolo (hexágono `#i-dado`) + «Mestral» ao centro, fundo do tema do dispositivo, auto-dispensa ≤ ~1,2 s, toque/clique/Enter/Esc dispensam, `prefers-reduced-motion` sem animação; o app continua montado por baixo (nunca bloqueia).
13. **Entrar, criar conta e recuperar a senha (Auth v2)** — sai para `#/entrar`: «Continuar com o Google» (simulado — fora do protótipo) + e-mail e senha com [Mostrar]. «Criar conta» → «Verifique seu e-mail» (resposta uniforme, com ou sem conta). «Esqueci minha senha» → «Verifique seu e-mail» → «Abrir o link do e-mail (simulação)» → nova senha → `#/entrar?motivo=senha`. `#/redefinir-senha?token=expirado` e sem token mostram «Este link não vale mais» / «Link incompleto». Ajuda → Sua conta → [Trocar senha] abre `#/trocar-senha`.
14. **Excluir a própria conta (E1/E2)** — Minhas campanhas → [Sua conta] (ou `?` Ajuda → Sua conta) → [Excluir minha conta]: o aviso completo em página (o que é apagado · suas mesas com o select de quem passa a ser mestre · o que não é apagado · exportar a cópia · confirmar com senha/e-mail + EXCLUIR) → tela final «Sua conta foi excluída». Em **Demo → Exclusão de conta (E3)** troque o perfil (só Google, mestre único, sem mesas, única conta) e o erro (409, 429, 5xx). **Nunca há diálogo no caminho** (ED-26).

---

## Índice de telas e rotas

A rota vive no hash (`#/...`), é recarregável e o botão voltar do navegador funciona. Rota desconhecida cai em **404** («Página não encontrada» + «Ir para Minhas campanhas»). Total: **47 rotas + 404**.

### Acesso e campanhas (shell público, sem abas)

| Rota | Tela |
|---|---|
| `#/primeiro-acesso` | Setup do mestre (AV-08): kicker «Primeiro acesso» (sem «0 usuários»), 3 campos + [Mostrar] + requisito 10+, **sem Google**; validação inline no campo e alerta para erro de ação. |
| `#/entrar` | Entrar na mesa (AV-01): «Continuar com o Google» (**simulado — fora do protótipo**, mostra aviso), divisor «ou entre com e-mail e senha», E-mail + Senha com [Mostrar], [Entrar], [Esqueci minha senha], [Criar conta], `?motivo=` (sessao/senha/saiu/configurada/confirmado), `?erro=google_*`, `?voltar=` interno (link [Voltar ao convite]) e atalhos de demonstração. |
| `#/criar-conta` | Criar conta (AV-02): 3 campos, requisito único ao vivo, submit antes do Google; 202 sempre → `#/criar-conta/enviado`. |
| `#/criar-conta/enviado` | Verifique seu e-mail (AV-03): link enviado (24 h), [Reenviar link] com cooldown de 30 s, [Trocar e-mail] e [Já tenho conta — entrar]. |
| `#/esqueci-senha` | Esqueci minha senha (AV-04): 1 campo E-mail → 202 → `#/esqueci-senha/enviado`. |
| `#/esqueci-senha/enviado` | Verifique seu e-mail (AV-05): copy condicional (30 min), [Reenviar link], [Usei outro e-mail], [Voltar a entrar] e a simulação «Abrir o link do e-mail» → `#/redefinir-senha?token=…`. |
| `#/confirmar-email?token=…` | Deep link do cadastro (AV-06): `token=expirado/usado/invalido` → «Não deu para confirmar este e-mail»; sem token → «Link incompleto»; válido → «E-mail confirmado» + [Continuar]. |
| `#/redefinir-senha?token=…` | Redefinir senha (AV-07): token do e-mail (gerado em `#/esqueci-senha`) ou `exemplo-valido` → 1 campo Nova senha + [Mostrar] + requisito → `#/entrar?motivo=senha`; `expirado`/`usado`/desconhecido → «Este link não vale mais»; sem token → «Link incompleto». Aceita também o código do mestre (Campanha → Membros) como token. |
| `#/trocar-senha` | Trocar senha (AV-10, conta autenticada; Ajuda → Sua conta): senha atual + nova com [Mostrar] e requisito; senha atual incorreta → inline; conta só-Google → mensagem + [Ir para Esqueci minha senha]. Sem sessão → `#/entrar?voltar=/trocar-senha`. |
| `#/convite/:token` | Prévia do convite (E4): campanha, quem convidou, validade, papel; inválido/expirado/revogado têm estado próprio; **com sessão ativa** (conta de fora da mesa) avisa o limite e oferece «Entrar nesta mesa». |
| `#/convite/:token/aceitar` | Aceite (E5): criar conta (nome, e-mail, senha) e entrar; e-mail já existente é barrado com dica + «Copiar mensagem para o mestre» (nome da mesa); com sessão ativa, mostra o limite honesto e a mesma saída. |
| `#/licenca` | Licença e créditos (SRD 5.2.1 · CC BY 4.0; o crédito é link de texto, não carrega nada). |
| `#/campanhas` | Minhas campanhas (E6/E7): lista com papel, nº de membros e estado; vazia → «Crie sua primeira campanha»; criar campanha (só nome); Importar. |
| `#/campanhas/importar` | Importar campanha (JSON `mestral-campaign` v1/v2, até 8 MiB) por arquivo ou exemplo; resultado e dedupe. |
| `#/conta` | **Sua conta (SC-01)**: identidade (avatar, nome, e-mail), como você entra, [Trocar senha], [← Minhas campanhas] e o **bloco final de perigo** [Excluir minha conta] (último bloco, nunca o 1º foco, nunca primário); estados carregando/erro/offline; rodapé Privacidade · Termos. |
| `#/conta/excluir` | **Excluir minha conta (SC-02)**: 5 blocos em página (o que é apagado · suas mesas com select por mesa de mestre · o que não é apagado · exportar a cópia · confirmar com senha/e-mail + EXCLUIR, linha «Falta: …» e botão travado até não faltar nada). Erros: senha errada/e-mail (inline), 409 «A mesa mudou» + [Conferir de novo], 429 (12 s), 5xx, offline. **Sem diálogo/modal** (ED-26). |
| `#/conta/excluida` | **Conta excluída (SC-03)**, pública: h1, selo ✓, corpo, eco do e-mail e linha da única conta (só em memória — somem no F5), [Entrar] e «Quero criar outra conta». |
| `#/privacidade` · `#/termos` | Resumo público do protótipo dos textos legais (§6 Retenção e encerramento, §7 Seus direitos, Termos §6) com o caminho «Sua conta → Excluir minha conta». |

### Shell da campanha (`:id` = id da campanha; abas Mesa · Ficha · Combate · Caderno · Biblioteca + ⚙ Campanha + ? Ajuda)

| Rota | Tela |
|---|---|
| `#/c/:id/mesa` | Mesa ao vivo: feed cronológico único, presença, filtro, compositor (mensagem/sussurro em cima, Rolar embaixo com CD e privada do mestre), cartão «Próximo passo», **apontamento de 1º uso antes do cartão de instalação**, «Carregar eventos anteriores» sem contagem. |
| `#/c/:id/ficha` | Fichas: GM vê todas (estado, PV, dono); jogador vê as suas; vazia → CTA «Criar personagem». |
| `#/c/:id/ficha/novo` | Criar personagem por template 5e 2024: Nome · Classe · Espécie (→ subespécie) · Antecedente · N perícias da classe (contagem ao vivo + dica); resumo e inserção na Mesa. |
| `#/c/:id/ficha/:fid` | Ficha derivada: resumo **PV/CA/Iniciativa fixo no topo (sticky)** + Percepção passiva/Deslocamento, avatar/retrato, atributos, salvaguardas, perícias roláveis, ataques (acerto/dano), condições, magias, traços, estado de morte (contador 3×3 + «Rolar teste de morte (1d20)») quando PV 0, Dado Normal/Vantagem/Desvantagem; selos **Calculado** e **Manual** (CA ajustada à mão em Editar). |
| `#/c/:id/ficha/:fid/editar` | Editar ficha: **Retrato (Trocar/Remover — PNG/JPEG/WebP ≤ 2 MiB, validação em PT-BR)**, identidade, PV máx/CA/deslocamento/nota de CA (mudar a CA marca **Manual**), atributos, proficiências de salvaguarda e perícia, ataques (nome, expr. de acerto, expr. de dano), condições, magias, traços; validação e regras de dono/GM. |
| `#/c/:id/combate` | Combate: «Rodada N · Turno X/Y · Próximo: …» + «· última rodada»/«· nova rodada», selos «Sua vez»/«Turno atual», ordem por iniciativa, linha do combatente (PV, contador de morte, condições, dano/cura por linha/folha), banner `aria-live` do turno do caído, «Rolar por <nome> (1d20)» e «Pular turno do caído», ações do mestre (⋯): adicionar avulso, rolar iniciativas, próximo/anterior, encerrar; linha clicável abre a folha do combatente (iniciativa, ficha vinculada, condições com duração/nível, remover). Vazio → «Nenhum combate ativo» + «Iniciar combate das fichas». |
| `#/c/:id/combate/iniciar` | Iniciar combate: título «Combate de hoje» (editável), todas as fichas marcadas por padrão, «Rolar iniciativas e começar». Se já existe combate ativo, explica e oferece abrir. |
| `#/c/:id/caderno` | Notas: lista com selo Só mestre/Pública, busca, «Nova nota». |
| `#/c/:id/caderno/notas/nova` · `#/c/:id/caderno/notas/:nid/editar` | Editor de nota: Título (1–120), Texto (≤ 20.000, contador), visibilidade (padrão «Só mestre»), salvar; depois de salvar: «Publicar no feed (handout)», Excluir. |
| `#/c/:id/caderno/notas/:nid` | Leitor de nota (pública para todos; só-mestre barra o jogador com «Esta nota não está aqui»); GM tem Editar/Excluir/Publicar. |
| `#/c/:id/caderno/sessoes` | Sessões em ordem de data desc: título, data, resumo curto; «Registrar sessão». |
| `#/c/:id/caderno/sessoes/nova` · `#/c/:id/caderno/sessoes/:sid/editar` | Registrar/editar sessão: Título, Data (padrão hoje), Resumo; validação. |
| `#/c/:id/caderno/sessoes/:sid` | Crônica da sessão: texto completo + notas vinculadas; GM pode Editar/Excluir (confirmação com aviso). |
| `#/c/:id/biblioteca` | Catálogo SRD (amostra local): busca (q + tipo), total «14 tipos · 1.326 registros», atalhos por tipo, resultados com estado vazio e «Limpar busca». |
| `#/c/:id/biblioteca/catalogo/:tipo/:slug` | Registro do catálogo (blocos de estatística em EN), crédito CC BY 4.0, «Guardar na minha biblioteca» (só GM). |
| `#/c/:id/biblioteca/npcs-da-mesa` | NPCs compartilhados nesta campanha (visível a GM e jogadores). |
| `#/c/:id/biblioteca/npcs-da-mesa/:nid` | Ficha do NPC **projetada só nos campos compartilhados** (as anotações privadas nunca aparecem). |
| `#/c/:id/biblioteca/minha` *(só GM)* | Minha biblioteca: lista de NPCs, privacidade, estado de compartilhamento; «Novo NPC». |
| `#/c/:id/biblioteca/minha/novo` · `#/c/:id/biblioteca/minha/:nid/editar` | Editor de NPC pelos **18 campos compartilháveis** + Anotações privadas (nunca compartilhadas). |
| `#/c/:id/biblioteca/minha/:nid` | Detalhe do NPC na minha biblioteca, com «Compartilhar…» (um a um dos 18 campos), duplicar e excluir. |
| `#/c/:id/campanha` *(só GM)* | Membros: papel, personagem, desde, remover (menos o último mestre); «Gerar código de redefinição» (30 min). |
| `#/c/:id/campanha/convites` *(só GM)* | Convites: gerar link (validade 1 h / 24 h / 72 h padrão / 7 dias, prévia + revogar), lista com estado válido/expirado/revogado, copiar link, abrir prévia. |
| `#/c/:id/campanha/ajustes` *(só GM)* | Renomear, Exportar campanha (JSON), Arquivar/Desarquivar, Excluir com confirmação forte. |
| `#/c/:id/ajuda` | Ajuda: «Este dispositivo → Aparência» (**Escuro padrão · Claro**), glossário da mesa, «Rever apontamento da aba …» (rearma o callout de 1º uso daquela aba), voltar à aba de origem. |
| qualquer outra | **404** — «Página não encontrada» + «Ir para Minhas campanhas». |

### Diálogos e overlays (não têm rota própria)

Abrir destino (Para: a mesa / Sussurro para … / Sussurro para o mestre), Dado (expressão, CD, privada), Filtrar, CD, Presença, Ações do combate, Folha do combatente, Folha de PV, Compartilhar NPC, Exportar, Confirmar exclusão/encerrar, Demo, Roteiro, Ajuda rápida de apontamento. Todos fecham com **Esc**, com o botão × / ação secundária e com clique no fundo (voltando o foco ao gatilho).

---

## O que está implementado (resumo por regra)

- **Papéis**: GM e jogador (e visitante do convite). O que é do mestre não é só escondido — não é renderizado para o jogador (⚙ Campanha, Minha biblioteca, Convites/Ajustes, criar/editar nota e sessão, ações do combate, controles de PV pela folha do GM…). Rotas do GM digitadas à mão redirecionam com «Só o mestre da mesa faz isso.». Ficha: dono edita a sua; GM edita todas; jogador vê as dos outros em leitura.
- **Mesa**: feed cronológico único com 9 tipos de evento (mensagem, rolagem, sussurro, handout, pendente, rejeitada, sessão, combate, PV). Filtro por tipo (chips), «Carregar eventos anteriores» (abre mostrando os 12 últimos; o botão traz os anteriores), auto-seguir só quando perto do fim, chip flutuante «N novas ↓» ≥ 44 px, dedupe por `id`/`requestId`, pendentes «Rolando… / Enviando… / guardada · aguardando conexão», sem editar/excluir. Presença por perfil; «ao vivo / ao vivo pausado» e «Salvando… / salvo» no sub-cabeçalho.
- **Dados**: expressões `NdS`, `NdS+mod`, `vantagem = 2d20kh1`, `desvantagem = 2d20kl1`; CD opcional com veredito («Passou · CD 15» / «Falhou · CD 15»), dano não tem V/D; rolagem privada só do GM; erros de expressão viram cartão de rejeitada com exemplos; testes de morte (`1d20`, CD 10): 20 → «Sucesso crítico — volta com 1 PV», 1 → «Falha crítica — 2 falhas», 3 sucessos → Estável, 3 falhas → Morta, cura > 0 zera contadores (ADR-0007); V/D (ADR-0008).
- **Combate**: ordem `inciativa DESC, posição ASC, id ASC`; rodadas/turnos; iniciar das fichas (rola iniciativas no ato) e avulsos (−99..999, «sem ficha vinculada» + «Vincular a uma ficha»); 15 condições com duração 1–40 e nível 1–6 só para Exaustão; dano/cura na linha e na folha de PV; no turno do caído, banner `aria-live` e ação única de 48 px «Rolar por <nome> (1d20)» ou «Rolar teste de morte (1d20)»; o mestre pode pular o turno do caído, curar/marcar Estável/Morta e encerrar.
- **Ficha**: derivados no cliente a partir dos mesmos campos do template (`pv`, `ca`, iniciativa, percepção passiva, atributos, salvaguardas, perícias, ataques, magias, traços, condições); edição com validação (nome, nível 1–20, atributos 1–30, PV máx 1–999, CA 1–40, expressões de ataque); template com 12 classes, 9 espécies (Elf → 3 subespécies), 4 antecedentes e a contagem exata de perícias da classe (ex.: Guerreiro 2, Ladino 4), com PV inicial = dado de vida + mod. CON.
- **Caderno**: notas (padrão só-mestre; pública aparece no feed só como handout — nunca o texto); handout pelo título com trecho de prévia e confirmação «Publicar só o título»; sessão com Data=hoje; ordem por `posição, criado_em` / data desc; excluir só com confirmação e aviso de vínculo.
- **Biblioteca**: catálogo com busca e filtro por tipo (amostra de 167 registros cobrindo os 14 tipos; os contadores exibem os totais reais 1.326); guardar registro → NPC na minha biblioteca; compartilhar marcando **campos um a um** (18 campos; nada marcado por padrão; `privateNotes` nunca listada nem projetada); «NPCs da mesa» mostra só os campos marcados.
- **Campanha**: criar só com nome; arquivar/desarquivar; renomear; excluir com confirmação que exige digitar o nome; convites com validade de 1 h / 24 h / 72 h / 7 dias, prévia, revogar (histórico) e copiar link (com fallback que seleciona o campo se o clipboard falhar); código de redefinição de 6 caracteres válido por 30 min; remover membro; exportar JSON (sem sussurros, como no app) e importar (validação de formato, dedupe por `exportadoEm|nome`, abre a campanha existente).
- **Ajuda e primeiro uso**: apontamentos por aba na 1ª visita com «Entendi» (persistidos em `localStorage · mestral.ajuda.v1.<...>`), «Rever apontamento da aba …» na Ajuda, glossário da mesa; cartão «Próximo passo» da mesa nova com 3 passos que se marcam sozinhos (convite → ficha → rolagem) e some ao completar; PWA: cartão «Instale o app» dispensável, banner de oferta, banner «Nova versão disponível» com «Atualizar» (bloqueado se houver fila offline).
- **Queda de rede**: mensagens e rolagens enfileiram (até 50; cheia → aviso), fila visível no compositor; ao voltar Online, `idempotência` por `requestId`, planta a fila, banner «Conexão restabelecida.» e toast de quantos subiram; em offline: leitura **guardada no aparelho** (selo «guardado no aparelho · HH:mm») do feed/ficha/notas, avisos explícitos para o que precisa de servidor (PV/CA, catálogo, convites, exportar, importar, sessão/nota/NPC).
- **Splash de abertura** (card S): o splash **real** no carregamento (cold start, web e mobile) — `#splash.ms-splash` é irmão do `#app`, com o símbolo da marca (`#i-dado`, o hexágono) + wordmark «Mestral» em `--fonte-titulo`, nos dois temas. Aparece **1× por sessão do app** (`sessionStorage · mestral.splash.visto`; decidido no `<head>` antes do paint → não pisca), **auto-dispensa em ~1 s** (`--splash-duracao: 1000ms`, incluindo o fade de `--dur-media`; teto de 1,2 s do AC-106) e também a qualquer **toque/clique** ou **Enter/Esc/Espaço**. `prefers-reduced-motion: reduce` desliga a animação (sem fade, saída direta). Não bloqueia: o app é renderizado por baixo e assume; o splash não tem controle focável nem armadilha de foco. Spec: `ux/12-splashscreen.md`; componente C23 do DS; critério AC-106. Revalidado em `evidencia/pos-splash.md`.
- **Tema claro** (ADR-0009): escuro é o padrão; claro só por escolha neste dispositivo em **Ajuda → Este dispositivo → Aparência** (48 px, `aria-pressed`, persistido em `localStorage · mestral.tema`, aplicado antes do primeiro paint por script no `<head>`); o app nunca liga o claro por `prefers-color-scheme`; o alternador do painel Demo usa a mesma chave; na troca as transições de cor são desligadas por 320 ms (`html.tema-trocando`) para não piscar meio-termo.
- **Acessibilidade**: `lang="pt-BR"`, skip-link «Pular para o conteúdo», `<main id="conteudo">`, `aria-current="page"` no item ativo (abas no desktop, dock no celular), sub-abas `role=tablist` com setas/Home/End, foco no `h1` ao trocar de rota/aba, foco visível 2 px, `aria-live`/`role=status`/`role=alert` nos avisos, `aria-invalid` + resumo de erros com foco no primeiro campo inválido, `aria-pressed` nos toggles, Esc/backdrop fecham diálogos e devolvem o foco ao gatilho, `prefers-reduced-motion` herdado do DS, nada depende de hover, alvos ≥ 44 px.
- **Mobile (360×800 primeiro)**: abas viram dock inferior de 5 itens; sub-abas viram tira horizontal; `env(safe-area-inset-*)` respeitada; `#app` ocupa a altura da `dvh` (com ajuste por `visualViewport`); o campo do compositor usa 16 px (sem zoom no iOS); 0 rolagem horizontal.

---

## Como simular GM × jogador × visitante

1. **Papel**: barra do protótipo → **Demo → Papel na mesa** → `Mestre` / `Jogador (Rafa)` / `Visitante (convite)`.
   - `Jogador` entra como Rafa (u-rafa), que é dono de **Lira**; abre direto a Mesa da campanha ativa. Nenhum controle do mestre é renderizado; se a Mesa tiver combate, o tracker aparece em leitura com «Sua vez» quando é o turno de Lira.
   - `Visitante` desloga e abre `#/convite/<token válido>` (cria a conta em «Aceitar convite» e já entra na Mesa; se não houver convite válido, cai no exemplo de convite expirado).
2. **Rede**: **Demo → Rede → Offline/Online**. Em Offline, o botão do topo mostra `Demo · <papel> · Offline` e a Mesa exibe o selo «guardado no aparelho · HH:mm».
3. **Estados**: **Demo → Estado da tela atual** → `Carregando` / `Erro` / `Vazio` (esqueleto, alerta com «Tentar de novo», vazio com CTA).
4. **Dados**: **Demo → Reiniciar dados de exemplo** (volta ao estado do início) ou **Zerar (primeiro uso)** (cai em `#/primeiro-acesso` com tudo vazio). O **Roteiro** já deixa cada passo no papel certo.
5. **Conta**: para testar login use `#/entrar` (demo: «Entrar como mestre»/«Entrar como jogador», ou o e-mail/senha de exemplo exibidos). Para criar conta, `#/criar-conta`; para recuperar a senha, `#/esqueci-senha` → «Verifique seu e-mail» → «Abrir o link do e-mail (simulação)» → nova senha; para trocar a senha logado, Ajuda → Sua conta → [Trocar senha].

---

## O que é simulado / o que está fora do protótipo

| Item | No protótipo | No app real |
|---|---|---|
| Servidor, banco, API | **Não existe.** Tudo roda em memória + `localStorage` (`mestral.proto.v1`) | API Node + Postgres; o servidor é a verdade |
| Login / contas | Simulado: usuários de exemplo guardados no próprio `localStorage` (senhas em texto, visíveis se abrir o DevTools). Sem e-mail, sem SMTP; a recuperação é simulada com um token local e o «link do e-mail» é um atalho da tela («Abrir o link do e-mail (simulação)»). **Google: simulado — fora do protótipo** (o botão só explica; não abre popup nem navega) | Sessão real, convite/reset por e-mail, OAuth Google com redirect de topo |
| Retrato do personagem | Simulado: a imagem escolhida em **Editar ficha → Retrato** é lida com `FileReader` (valida tipo e ≤ 2 MiB), guardada como data URL no `localStorage` e exibida no avatar; sem upload real | `PUT`/`DELETE` da imagem no servidor (≤ 2 MiB), membro lê, não-membro 404, some no DELETE do personagem |
| Rolagem | `Math.random` no cliente, com a **mesma sintaxe** (`NdS+mod`, `kh1`/`kl1`), mesma regra de CD/veredito e cartões | Rolagem determinística/auditável no servidor (`POST /rolls`), com `requestId` idempotente |
| Sussurro | “Expira em ~30 dias e não vai para o backup” é texto informativo | Expiração real e exclusão do export |
| Tempo real | Simulado: eventos novos entram no clique (envio, rolagem, «Simular fala de outro jogador»); sem WebSocket | WS/SSE com reconexão por sequência |
| PWA | **Simulado**: cartões/banners de instalação, estados «Instalado»/«Agora não», banner de nova versão; **não há service worker, manifest nem cache offline real** | PWA instalável de verdade, com leitura offline real |
| Offline | Simulado pela chave Demo → Rede: fila em memória/localStorage, leitura do cache local, avisos | Service worker + fila real idempotente |
| Exportar | **Real**: gera e baixa um `.json` (`mestral-campaign` **v2**, o formato real do servidor) sem sussurros pelo navegador | Igual, pelo servidor |
| Importar | **Real**: lê o arquivo escolhido (FileReader), valida formato/versão (v2; aceita v1 legado) e deduplica | Igual, no servidor |
| Catálogo SRD | **Amostra local** de 167 registros cobrindo os 14 tipos; contadores mostram os totais reais (1.326) | Catálogo completo (14 tipos · 1.326 registros) |
| Copiar link | `navigator.clipboard` com fallback que seleciona o campo e avisa | Idem |
| Tema | **Real** e persistido; o valor também vai em `db.tema` só como espelho | Preferência do dispositivo, nunca no servidor |
| Splash de abertura | **Real**: camada `#splash` (C23) com o símbolo da marca + «Mestral», 1× por sessão (`sessionStorage`), auto-dispensa em ~1 s e dispensa por toque/clique/Enter/Esc, `prefers-reduced-motion` respeitado | Mesmo componente; no PWA instalado, o mesmo símbolo vira o ícone do manifest |
| Impressão/PDF da ficha | **Fora do protótipo** (não há botão) | PDF/impressão do servidor |

Fora de escopo do produto (não existem aqui, por decisão do dono — ADR-0005): mapa tático/tabuleiro, áudio/voz/vídeo, dado 3D, push, e-mail/SMTP, multissistema. Também **não** há: compartilhamento de ficha por link, upload de arquivos **além do retrato do personagem** (R-03: PNG/JPEG/WebP ≤ 2 MiB; no protótipo vira data URL no `localStorage`, no app real é upload no servidor) e qualquer código de produção (`app/` não foi criada — Fase A).

---

## Auth v2 no protótipo (U3 — U1/U2 aplicados)

- **Rotas novas (6):** `#/criar-conta`, `#/criar-conta/enviado`, `#/esqueci-senha`, `#/esqueci-senha/enviado`, `#/confirmar-email`, `#/trocar-senha`; reescritas `#/entrar`, `#/redefinir-senha`, `#/primeiro-acesso` e o aceite de convite (`#/convite/:token/aceitar`). Total **42 rotas + 404**.
- **Marcação:** `authShell()` usa as classes de `ux\14-auth-ui\css\auth-ui.css` (`.ms-auth`, `.ms-auth__cartao`, `.ms-auth-topo`, `.ms-btn-google`, `.ms-campo-senha`, `.ms-req-senha`, `.ms-alerta`, `.ms-esqueleto`…) e os 10 tokens novos; a troca 360 ↔ cartão é `@container (min-width:720px)`.
- **Simulado:** o Google é **simulado — fora do protótipo** (o botão exibe aviso e não navega); a redefinição é um token local (`#/esqueci-senha` gera `#/redefinir-senha?token=…`, e `?token=exemplo-valido` já funciona); o «link do e-mail» é o atalho «Abrir o link do e-mail (simulação)»; o cooldown do reenvio é de 30 s; o código do mestre (Campanha → Membros) continua aceito como token em `#/redefinir-senha`.
- **Medido (Chromium headless, 360×800 e 1280×720, 2 temas):** 0 erro, 0 overflow; 0 controles < 44 px em `#/entrar`, `#/criar-conta`, `#/criar-conta/enviado`, `#/esqueci-senha`, `#/esqueci-senha/enviado`, `#/redefinir-senha?token=exemplo-valido`, `#/confirmar-email?token=expirado`, `#/primeiro-acesso`, `#/trocar-senha`; contraste de texto mínimo 6,53:1 (escuro) e 5,11:1 (claro).

## Exclusão de conta no protótipo (E3 — E1/E2 aplicados)

- **Rotas novas (5):** `#/conta`, `#/conta/excluir`, `#/conta/excluida` (pública) e o resumo público `#/privacidade` · `#/termos`; `#/campanhas` ganhou [Sua conta] antes de [Sair] e `#/c/:id/ajuda` ganhou [Sua conta] no bloco «Sua conta». Total **47 rotas + 404**.
- **Fluxo em página (ED-26):** `#/conta` → `#/conta/excluir` → `#/conta/excluida`, sem `[role=dialog]`, `[aria-modal]` ou `window.confirm` no caminho (medido: 0 no DOM de SC-02).
- **SC-01:** identidade, forma de entrar, [Trocar senha] (única ação principal), [← Minhas campanhas] e o bloco final de perigo com «Não tem volta.» e [Excluir minha conta] (último bloco, nunca o 1º foco).
- **SC-02:** os 5 blocos (o que é apagado · suas mesas · o que não é apagado · exportar a cópia · confirmar a exclusão). «Suas mesas» é calculado do estado da demo (um cartão por vínculo: mestre com outros → `<select>` só com os outros membros; mestre único → aviso de cascata sem select; jogador → nome do personagem). A linha `role="status"` «Falta: …» lista o que falta na ordem do E1 e fica **vazia** quando nada falta; o botão destrutivo fica `disabled` até não faltar nada; [Cancelar] vem antes no DOM.
- **Erros simulados:** senha errada → inline «Senha atual incorreta.» (validação real contra a senha da demo `mesa-forte-2026`); só-Google → campo «E-mail da conta» e inline «O e-mail não confere com esta conta.»; `409` → «A mesa mudou» + [Conferir de novo]; `429` → «Muitas tentativas. Aguarde 12 s…» com o botão contando; `5xx` → «Não foi possível excluir» + «Nada foi apagado»; offline (chip Rede) → «Excluir sua conta precisa de conexão. Nada foi apagado.».
- **SC-03:** pública, sobrevive ao F5 **sem** o e-mail ecoado e sem a linha da única conta (ficam só em memória, como manda o ED-31); [Entrar] 48 px e «Quero criar outra conta». Com `onlyUser`, `setupFeito` volta a `false` e `#/entrar` cai em `#/primeiro-acesso` (ED-36).
- **Demo → Exclusão de conta (E3):** perfis `Padrão · Só Google · Mestre único · Sem mesas · Única conta` e erros `Sem erro · 409 · 429 · 5xx`. O papel (Mestre/Jogador) vem de «Papel na mesa» (jogador = Rafa, com a ficha Lira).
- **Medido (Chromium headless, 360×800 e 1280×720, 2 temas, 3 rotas):** 0 erro de console; 0 overflow horizontal; 0 alvos < 44 px (7–12 controles por rota); contraste de texto mínimo **5,93:1** (escuro e claro) e 0 falhas; `node --check` OK.

## Conferência (o que foi medido)

Ferramentas: `node --check` no JS extraído e Chrome/Chromium headless via CDP (viewport emulado). Scripts de medição rodaram sobre a build final; números abaixo são dessa build.

- **Sintaxe**: `node --check` OK (JS único). 0 erros de runtime (`window.onerror`/`unhandledrejection`) nos fluxos exercitados.
- **Recursos externos**: 0 requisições de rede; 0 `<link rel=stylesheet>`, 0 `<script src>`, 0 `fetch`/XHR, 0 `@import`. URLs no arquivo: `http://www.w3.org/2000/svg` (namespace do sprite, 2×) e um link de crédito em texto.
- **Viewports**: 1280×720 e 360×800 (mobile, DPR 2). Em 360×800: `scrollWidth == clientWidth == 360` e **0 alvos interativos < 44×44** em 27 rotas auditadas (26 do shell + convite); em 1280×720: 0 overflow em 24 rotas.
- **Contraste AA** (texto normal ≥ 4,5:1; grande ≥ 3:1; amostragem de todo nó de texto visível, fundo efetivo composto):
  - Escuro: 604 nós em 10 rotas (Mesa, Ficha, Combate, Caderno, Biblioteca, NPC, Convites, Ajuda, Campanhas, Entrar) — **mínimo 5,44:1**, 0 falhas.
  - Claro (aplicado via `localStorage` antes do paint): mesmas 10 rotas — **mínimo 5,11:1**, 0 falhas.
  - Correções feitas nessa medição: cor do autor do sussurro → token de info (como nas peças C9 do DS) e escopo do texto do cartão de conta para não pintar o avatar.
- **Tema**: alternador em Ajuda e no painel Demo grava `mestral.tema`; `html[data-tema="claro"]` é aplicado pelo script do `<head>` antes do paint; recarregar preserva; `aria-pressed` e status atualizam; funciona para GM, jogador e visitante.
- **Diálogos**: abrem/fecham por botão, Esc e backdrop; o elemento `<dialog>` é removido do DOM ao fechar; foco devolvido ao gatilho.
- **Fluxos exercitados de ponta a ponta** (cliques reais, inclusive mobile): primeiro uso (setup → campanha → convite → template → rolagem), convite → aceite → mesa → ficha vazia, mensagem/sussurro/filtro/presença, CD/V-D/privada, ficha (rolagens, editar, PV, morte por 20/1/3 falhas, cura), combate (iniciar das fichas, avulso, condição, dano, próximo turno até virar rodada, rolagem por Lira, encerrar), catálogo (busca, registro, guardar, compartilhar por campos, NPCs da mesa projetados), notas (criar, validar, publicar handout, tornar pública, excluir), sessões (criar, detalhe, excluir), convites (gerar, copiar fallback, revogar), membros (código de redefinição → nova senha), ajustes (renomear, exportar, arquivar), importar (inválido, exemplo, arquivo real), offline (fila, cache, bloqueios, reconexão), PWA (instalar/dispensar, nova versão), estados simulados nas 6 abas.

### Não verificado

- Leitor de tela real (NVDA/VoiceOver/TalkBack) — só atributos/ordem de foco conferidos em DOM.
- Safari/iOS (área segura real, `visualViewport`, zoom de campo) e Firefox (suporte a `color-mix` e `<dialog>`).
- Zoom 200% e modo de alto contraste do Windows.
- Instalação real de PWA, service worker, offline de navegador (por desenho, tudo isso é simulado).
- Toque real em aparelho físico (medidas feitas por viewport emulado).

---

## Estrutura e dados

- `ux/07-prototipo/index.html` — o protótipo inteiro (HTML + CSS do DS + CSS de layout + sprite + JS).
- `ux/07-prototipo/README.md` — este arquivo.
- Chaves em `localStorage`: `mestral.proto.v1` (banco de demonstração: campanhas, fichas, eventos, notas, sessões, NPCs, convites, fila, importados, usuários, preferências do painel), `mestral.tema` (`escuro`|`claro`), `mestral.ajuda.v1.<apontamento>` (apontamentos dispensados). Em `sessionStorage`: `mestral.splash.visto` (splash já visto nesta sessão do app). Para limpar tudo: DevTools → Application → Local Storage, ou o próprio painel Demo → Reiniciar.
- O DOM é remontado a cada rota (`#app`), o estado vive em `S.db` (persistido) e `UI` (efêmero: diálogos, filtro, aba de origem do Ajuda, dado da ficha, scroll do feed). Rota atual = `location.hash`.
- Sem dependências, sem etapa de build. Se quiser editar: o JS está em um único `<script>` no fim do arquivo, precedido do CSS (`<style>`), com o script de tema no `<head>`.

## Decisões que o validador pode querer conferir

- O protótipo reutiliza o **CSS do DS sem alterar o `ux/05-design-system/index.html`**; o CSS de layout do app fica num bloco separado (marcado «Protótipo A7 »).
- Ícones extras (filtro, seta-cima, lixo, lápis, olho, sair, chave, convite, coração, ⋯) foram adicionados ao sprite só porque o app real precisa deles; os originais do DS estão intactos.
- O botão «Sobre / Aparência» do app não fica no cabeçalho (ADR-0009): o tema só se troca em **Ajuda → Este dispositivo → Aparência**; o painel Demo é cromo do protótipo e repete o controle por conveniência de validação.
- Combate: no turno do caído o mestre tem **duas** saídas imediatas na barra — «Rolar por <nome> (1d20)» e «Pular turno do caído» — e as escapatórias completas em ⋯ Ações (curar > 0, marcar Estável/Morta, encerrar).
- `#/c/:id/campanha` é o hub de Membros/Convites/Ajustes; a engrenagem do cabeçalho leva a ele.

## Correções da revisão crítica (card A11)

Mudanças aplicadas neste arquivo a partir de `ux/09-revisao-critica.md` (detalhe e verificação em `evidencia/correcoes-pos-revisao.md`):

- **R-01**: todo link de texto inline (`.ap-nota a`, `.ap-meta a`, `.ap-p a`, `.ms-cartao__meta a`) tem alvo ≥ 44 px — `Licença e créditos` e `Ajuda → Este dispositivo` inclusos.
- **R-03**: retrato do personagem — avatar (foto ou inicial) na lista e na folha; **Editar ficha → Retrato** com «Trocar retrato» / «Remover retrato» (PNG/JPEG/WebP ≤ 2 MiB, erros em PT-BR, offline bloqueia).
- **R-04**: convite com sessão ativa mostra o limite (aceite só cria conta nova) e oferece «Entrar nesta mesa»; o erro de aceite e a tela logada dão a saída «Copiar mensagem para o mestre» com o nome da mesa.
- **R-08**: na Mesa o apontamento de 1º uso vem **antes** do cartão de instalação.
- **R-09**: a folha fixa **PV · CA · Iniciativa** no topo (sticky) ao rolar.
- **R-10**: selo **Manual** na folha quando a CA é ajustada à mão em Editar (a ficha de exemplo da Yara já traz um ajuste) e legenda dos dois selos.
- **R-12**: identidade em PT-BR (espécie/antecedente pelo rótulo `pt` do catálogo) — a folha nova abre «Humano · Artesão».
- **R-13**: «em cache» virou selo/notas «guardado no aparelho · HH:mm»; «logout/logado» em texto visível virou «sair/sua conta».
- **R-14**: o botão de enviar é secundário (ícone, 44 px) — «Rolar» é a única ação primária amarela do compositor.
- **R-15**: «Carregar eventos anteriores» sem contagem.
- **R-05 / R-18**: export v2 no README (o código já exportava v2); ordem do compositor documentada (mensagem em cima, rolagem embaixo).


## Splash de abertura — como validar em 1 minuto (card S)

1. Abra `index.html` em uma **aba/janela nova** (sessão nova) e observe: o splash aparece com o hexágono âmbar + «Mestral» ao centro sobre a tinta; o app (`#/campanhas`) já está montado por baixo.
2. Espere: ele **some sozinho em ~1 s** (é `--splash-duracao: 1000ms` incluindo o fade de `--dur-media`; teto de 1,2 s do AC-106).
3. **Recarregue (F5)** na mesma aba: o splash **não** aparece de novo (1× por sessão — `sessionStorage · mestral.splash.visto`).
4. Em outra aba nova, dispense com **toque/clique**, **Enter** ou **Esc**: a camada sai (fade de 180 ms ou direta com `prefers-reduced-motion`) e o app continua utilizável.
5. Troque o tema em **Ajuda → Este dispositivo → Aparência → Claro**, abra uma aba nova: o splash nasce no claro (papel quente + âmbar fundo `#82540a`), sem flash do tema errado.
6. **Demo → Abertura (splash) → Rever splash** (ou Roteiro, passo 12) reexibe sem recarregar. `prefers-reduced-motion: reduce` no SO/DevTools: o splash aparece sem animação e sai direto.
