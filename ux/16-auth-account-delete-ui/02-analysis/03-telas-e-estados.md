# 03 · Telas, estados, dobra e foco — SC-01, SC-02, SC-03 + 2 deltas

- **Card:** E2 · **Data:** 2026-12-30 · **Contrato de ordem/aria/copy:** E1 `05-hierarquia-acessibilidade-360-1280.md` e `03-copy-pt-br.md` (não foram reescritos; só ganharam forma visual).
- **Quadros 1:1:** 58 no total (29 × 360×800 + 29 × 1280×720), cada um alternável nos 2 temas no catálogo (`index.html` §4). Molduras 360 em grade; 1280 em coluna única (o quadro de 1280 é literal: `width:1280px;height:720px`).
- **Onde o catálogo rola até o bloco de confirmação:** os quadros de SC-02 com `data-ancora="confirmar"` (falta, pronto, senha errada, só-Google, 409, 429, 5xx, offline, enviando) — o resto da página fica acima.

## 1 · SC-01 · `/conta` — Sua conta

| Estado | O que muda | Quadros |
|---|---|---|
| `padrao` | identidade + «Você entra com e-mail e senha.» + [Trocar senha] + [← Minhas campanhas] + **zona de perigo** + rodapé | 360, 1280 |
| `so-google` | linha de apoio: «Você entra com o Google.» | 360, 1280 |
| `ambos` | linha de apoio: «Você entra com e-mail e senha e com o Google.» | 360, 1280 |
| `carregando` | esqueleto do cartão + `aria-busy="true"` + `aria-label="Carregando sua conta"` + `role=status` «Carregando sua conta…» | 360, 1280 |
| `erro` | `role=alert` «Não consegui abrir sua conta» / «Tente de novo em instantes.» / **[Tentar de novo]** (sem bloco de perigo) | 360, 1280 |
| `offline` | `role=alert` (variante aviso) «Abrir sua conta precisa de conexão.» / **[Tentar de novo]** | 360, 1280 |

**Ordem (DOM = visual):** skip-link → marca → tema → **h1** → [Trocar senha] → [← Minhas campanhas] → **[Excluir minha conta]** → [Política de Privacidade] → [Termos de Serviço].
**Dobra 360 `[V]`:** h1 em **96 px**, [Trocar senha] em **248 px** (alvo: < 400). **1280×720:** cabe inteira (720 px exatos).

## 2 · SC-02 · `/conta/excluir` — Excluir minha conta

Ordem fixa dos blocos (ED-15): **intro → «O que é apagado» → «Suas mesas» → «O que não é apagado» → «Quer guardar uma cópia antes?» → «Confirmar a exclusão»**.

| Estado | O que muda | Quadros |
|---|---|---|
| `carregando` | esqueleto + `aria-busy` + «Conferindo o que será apagado…» | 360, 1280 |
| `padrao` (topo) | perfil misto: mestre com 3 outros (`<select>`), jogador com personagem, mestre único; botão destrutivo desabilitado | 360, 1280 |
| `padrao` (confirmar) | «Falta: digitar a senha atual · digitar EXCLUIR · escolher quem passa a ser mestre em «Crônicas do Vale».» + destrutivo `disabled` | 360, 1280 |
| `pronto` | senha preenchida, EXCLUIR digitado, «Ana» escolhida, linha «Falta» vazia, botão habilitado | 360, 1280 |
| `senha-errada` | erro inline «Senha atual incorreta.» + `aria-invalid` + foco no campo; EXCLUIR e select preservados | 360, 1280 |
| `so-google` | campo `E-mail da conta` (sem senha) com o eco na ajuda | 360, 1280 |
| `409` | `role=alert` «A mesa mudou» + «Nada foi apagado…» + **[Conferir de novo]**; senha limpa; EXCLUIR preservado; select em «— Escolha —» | 360, 1280 |
| `429` | `role=alert` «Muitas tentativas. Aguarde 12 s e tente de novo.»; botão `disabled` | 360, 1280 |
| `5xx` | `role=alert` «Não foi possível excluir» / «… Nada foi apagado. Tente de novo em instantes.» | 360, 1280 |
| `offline` | `role=alert` «Excluir sua conta precisa de conexão. Nada foi apagado.» | 360, 1280 |
| `enviando` | form `aria-busy`, campos `disabled`, botão «Excluindo…» (`.is-carregando` + `.ms-sr` « Excluir minha conta»), [Cancelar] inerte | 360, 1280 |
| `so-jogador` | 2 cartões de jogador (um com personagem, um sem) + texto honesto de cópia | 360, 1280 |
| `mestre-unico` | cartão de mestre único sem `<select>` + 1 botão de exportar | 360, 1280 |
| `sem-mesas` | «Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.» (sem bloco de cópia) | 360, 1280 |
| `ultima-conta` | faixa `role=status` «Você é a única conta do Mestral…» no topo de «Suas mesas» | 360, 1280 |
| `erro-carga` | `role=alert` «Não consegui conferir o que será apagado» / «Nada foi apagado. Tente de novo em instantes.» / **[Tentar de novo]** | 360, 1280 |
| `offline-carga` | `role=alert` (aviso) «Conferir o que será apagado precisa de conexão. Nada foi apagado.» / **[Tentar de novo]** | 360, 1280 |
| `dados-longos` | mesa 120 chars, membro 80, personagem 120 — prova de `overflow-wrap:anywhere` + `.ms-btn--quebra` | 360, 1280 |

**Ordem de foco (DOM = visual, `[V]` na amostra standalone):** `h1` (ao abrir) → [← Sua conta] → `<select>` de mestre → [Exportar «…» (JSON)] → [Política de Privacidade] → `Senha atual`/`E-mail da conta` → [Mostrar] → `Digite EXCLUIR` → **[Cancelar]** → **[Excluir minha conta]**.
> **Divergência com o ED-06:** o critério lista «Privacidade» como último controle; a estrutura do E1 §2 põe o link no bloco 3. Prevalece a estrutura (DOM = visual) — ver `06-divergencias-e-decisoes.md` §2.

**Dobra 360 `[V]`:** h1 em **96 px**; h2 «O que é apagado» em **296 px**; o botão destrutivo só aparece em **2 447 px** (fora da dobra, por desenho). Altura total da página: **2 515 px** (360) / **2 150 px** (1280).
**Dobra 1280:** SC-02 **rola** (página longa por natureza — E1 §1).

## 3 · SC-03 · `/conta/excluida` — Conta excluída (pública)

| Estado | O que muda | Quadros |
|---|---|---|
| `email` | corpo 1 + eco «Se você ainda usa o e-mail leo@exemplo.com, mandamos uma confirmação para lá.» (`role=status`, compacto) + corpo 4 + [Entrar] + «Quero criar outra conta» + [Licença e créditos] | 360, 1280 |
| `sem-email` | igual, **sem** o eco (após F5) | 360, 1280 |
| `onlyuser-email` | eco + faixa «Como esta era a única conta do Mestral…» | 360, 1280 |

**Dobra 360 `[V]`:** h1 em **96 px**, [Entrar] em **382 px** (alvo < 400). **1280×720:** cabe inteira (720 px).
**Ordem:** h1 → [Entrar] → «Quero criar outra conta» → [Licença e créditos]. Sem barra de abas; sem dado do usuário além do e-mail ecoado.

## 4 · Deltas (E1 §4.2)

| Delta | O que mostra | Quadros |
|---|---|---|
| `/campanhas` | cartão da conta (identidade + **[Sua conta]** 48 antes de [Sair] 48 + nota «Sair é o único lugar de sair da conta.») — **nenhum controle de exclusão** | 360, 1280 |
| Ajuda → bloco «Conta» | identidade + **[Sua conta]** + [Trocar senha] + [Sair da conta] — **nenhum controle de exclusão** | 360, 1280 |

## 5 · Estados congelados × atributos reais

Os estados do catálogo são **congelados** (`.is-carregando`, `disabled`, `aria-invalid`). Em produção o que vale é o atributo:

| Estado | Atributo real |
|---|---|
| Carregando | `aria-busy="true"` no contêiner + `role=status` com o texto |
| Enviando | `aria-busy="true"` no `<form>`, `disabled` nos campos e nas ações, `.is-carregando` no botão, rótulo de repouso em `.ms-sr` |
| Erro de campo | `aria-invalid="true"` + `aria-describedby` + `<p class="ms-campo__erro">` |
| Erro de ação | `role="alert"` + `tabindex="-1"` (recebe foco) |
| Falta | `.ms-falta` com `role="status"` + `aria-live="polite"` (vazia quando nada falta) |
| Desabilitado | atributo `disabled` (botão) — nunca só classe |
| Foco | `:focus-visible` 2 px + offset 2 (nunca `outline:none`) |

## 6 · Amostras standalone (`telas\*.html`)

| Arquivo | O que é | Interação viva |
|---|---|---|
| `telas\conta.html` | SC-01 padrão (1:1, `?tema=claro`) | tema + foco no h1 |
| `telas\conta-excluir.html` | SC-02 padrão (1:1) | [Mostrar]/[Ocultar], validação local das 2 travas + selects → linha «Falta: …» e `disabled` do botão; **envio simulado** (mostra «Excluindo…» e vai para `conta-excluida.html`; sem servidor) |
| `telas\conta-excluida.html` | SC-03 com eco (1:1) | tema + foco no h1 |
| `telas\dialogo-excluir.html` | C39 ao vivo | abre com `showModal()`, foco em [Cancelar], Esc fecha, validação das travas |

Abrir: `python3 -m http.server 8116 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/16-auth-account-delete-ui` (ou `file://`).
