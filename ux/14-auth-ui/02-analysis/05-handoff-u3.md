# 05 · Handoff para o U3 (e para o U1/U7)

- **Card:** U2 · **Data:** 2026-12-30 · **Espelho em HTML:** `index.html` §6 (abrível offline)
- **O que o U3 faz com isto:** (a) promove AV-01…AV-10 a telas em `ux\04-wireframes` / `ux\06-mockups` / `ux\07-prototipo`; (b) incorpora **AX-01…AX-36** ao `ux\08` como AC-107+ **substituindo o AC-054**; (c) mantém `ux\14-auth-ui\css\auth-ui.css` como fonte única de CSS do auth; (d) resolve (ou registra) os achados do §4.

## 1 · Componentes: nome → classe → tokens → onde aparece

| ID | Componente | Classe(s) | Tokens que importam | Telas |
|---|---|---|---|---|
| C24 | Tela + cartão de auth | `.ms-auth` · `.ms-auth-topo` · `.ms-auth__principal` · `.ms-auth__cartao` · `.ms-auth__marca` · `.ms-auth__kicker` · `.ms-auth__titulo` · `.ms-auth__apoio` · `.ms-auth__rodape` | `--largura-auth-cartao` (novo) · `--cor-fundo` · `--cor-superficie-1` · `--cor-linha` · `--sombra-2` · `--altura-cabecalho` | todas |
| C25 | Botão «Continuar com o Google» | `.ms-btn-google` · `.ms-btn-google__g` (+ `.g-azul`/`--verde`/`--amarelo`/`--vermelho`) | `--cor-google-*` (10 novos, 5 com claro) | AV-01, AV-02, AV-09 |
| C26 | Campo de senha com mostrar/ocultar | `.ms-campo.ms-campo-senha` · `.ms-campo-senha__alternar` | `--alvo-min` · `--cor-texto-2` · `--cor-superficie-3` · `--cor-primaria` | AV-01, AV-02, AV-07, AV-08, AV-09, AV-10 |
| C27 | Lista de requisitos de senha | `.ms-req-senha` · `.ms-req-senha__item` (+ `.is-ok`) · `.ms-req-senha__nota` · `.ms-auth__req` | `--cor-texto-2` · `--cor-texto-3` · `--cor-sucesso` | AV-02, AV-07, AV-08, AV-09, AV-10 |
| C28 | Alerta inline de erro | `.ms-alerta.ms-alerta--auth` (+ `--aviso`, `--info`) `[role=alert][tabindex=-1]` · `.ms-alerta__acao` | `--cor-erro*` · `--cor-aviso*` · `--raio-md` | AV-01, AV-02, AV-04, AV-07, AV-09, AV-10 |
| C29 | Banner de status (motivo/sucesso/aviso) | `.ms-alerta--info|--sucesso|--aviso` + `.ms-alerta--status` (+ `--compacto`) `[role=status]` | `--cor-info*` · `--cor-sucesso*` · `--cor-aviso*` | AV-01 (motivo), AV-03, AV-05, offline |
| C30 | Botão-link | `.ms-btn-link` (+ `--sm`, `--forte`, `--desabilitado`) | `--cor-primaria` · `--alvo-min` | todas (links e rodapé) |
| C31 | Estado «enviando» | `.is-carregando` + `.ms-girando` + `aria-busy="true"` + `disabled` · `.ms-auth__esqueleto` | `--cor-superficie-2` · `--cor-texto-desabilitado` · `--cor-superficie-3` | AV-01, AV-02, AV-04, AV-07 (+ esqueleto em AV-06/AV-07) |
| C32 | Divisor «ou» | `.ms-auth-divisor` | `--cor-linha` · `--cor-texto-3` | AV-01, AV-02, AV-09 |

Detalhe de anatomia/aria/teclado de cada um em `01-componentes-novos.md` (ou no catálogo §2, que tem o palco de estados vivo nos 2 temas).

## 2 · O que vira quadro (mockups A6 / protótipo A7)

| Tela | Rota | Estados que viram quadro | Quadros |
|---|---|---|---|
| **AV-01** | `/entrar` | padrão · motivo (status) · enviando · enviando (Google) · erro de campo · erro geral (401) · conta não ativada (403) · muitas tentativas (429) · erro do Google | 9 × 2 = 18 |
| **AV-02** | `/criar-conta` | padrão · enviando · erro de campo · erro geral (rede) | 4 × 2 = 8 |
| **AV-03** | `/criar-conta/enviado` | padrão (link enviado) · cooldown · sucesso do reenvio · sem e-mail (F5) | 4 × 2 = 8 |
| **AV-04** | `/esqueci-senha` | padrão · enviando · erro de campo · erro geral | 4 × 2 = 8 |
| **AV-05** | `/esqueci-senha/enviado` | padrão · cooldown · sucesso do reenvio | 3 × 2 = 6 |
| **AV-06** | `/confirmar-email` | carregando · sucesso · link expirado/usado · sem token | 4 × 2 = 8 |
| **AV-07** | `/redefinir-senha?token=…` | conferindo o link · válido · enviando · erro de campo · link expirado/usado · sem token · erro geral | 7 × 2 = 14 |
| **AV-08** | `/primeiro-acesso` | padrão · erro de campo | 2 × 2 = 4 |
| **AV-09** | `/convite/:token/aceitar` | padrão · e-mail já tem conta (409) | 2 × 2 = 4 |
| **AV-10** | `/trocar-senha` | padrão · senha atual incorreta · conta só-Google | 3 × 2 = 6 |
| | | **Total** | **42 estados · 84 quadros** |

**Ainda sem quadro (o U3 desenha nos mockups):** offline por ação, 5xx/rede com [Tentar de novo], AV-01 com `?voltar=` («Voltar ao convite»), AV-09 com sessão («Conectado como…» + [Entrar nesta mesa]), AV-08 `409 setup_closed`.

**Contagem para o `ux\06-mockups`:** 10 telas novas (AV-01…AV-10) — AV-01/AV-07 são reformas do que já existe; AV-02…07 são novas; AV-10 é a antiga «Trocar senha» movida de rota. O `ux\06` hoje tem 25 telas / 50 quadros; o U3 decide se entra como grupo «Auth v2» (recomendado: 10 telas × 2 viewports = 20 quadros + os estados de erro como quadros extras).

## 3 · Como copiar sem quebrar (4 regras)

1. **Container, não media query.** A troca 360 → cartão de 440 é `@container (min-width: 720px)` sobre `.ms-auth` (`container-type: inline-size`). Num quadro de mockup com largura fixa, `@media` olharia a **janela** e desenharia o layout errado (foi o primeiro bug corrigido aqui). Quem copiar o CSS mantém o `container-type`; quem usar `<iframe>` pode trocar por `@media`.
2. **O G é SVG inline, não `<use>`.** Seletor CSS não entra na shadow tree do `<use>` e as 4 cores do logotipo são obrigatórias. Os demais glifos (`#i-dado`, `#i-alerta`, `#i-info`, `#i-check`, `#i-circulo`, `#i-sol`, `#i-lua`, `#i-seta-esquerda`) continuam no sprite inline do documento.
3. **Dois temas, um só componente.** Claro = `html[data-tema="claro"]` no app; no catálogo, `data-tema` no contêiner do quadro. Nenhum componente duplicado; nenhum hex fora dos blocos de token.
4. **Estados congelados só no catálogo.** `.is-carregando`, `.is-ok`, `.is-hover`… existem para a moldura estática. O que é **atributo de verdade** em produção: `role="alert"` + `tabindex="-1"` (C28), `role="status"` (C29), `aria-busy="true"` + `disabled` (C31), `aria-pressed` + `aria-label` (C26), `aria-invalid` + `aria-describedby` (campos), `aria-controls` (C26).

## 4 · Achados e decisões que o U3/U1 precisam registrar

| # | Achado | O que o U2 fez | O que fica para o U3/U1 |
|---|---|---|---|
| 1 | **Ordem de tabulação × desenho ASCII.** U1 §2 desenha «Esqueci minha senha» acima de [Entrar], mas declara a ordem de foco [Entrar] → [Esqueci] → [Criar conta] e a regra «DOM = visual». | Prevaleceu a **ordem de tabulação** (AX-04): os links ficam depois do submit. Em 1280 os dois links viram uma linha (mesma ordem). | ✅ **Confirmado no FIX0/REV-10:** vale a ordem de tabulação (`[Entrar]` → `[Esqueci minha senha]` → `[Criar conta]`, DOM = visual). O desenho ASCII do U1 §2 (`ux\13-auth-ux\02-analysis\04-hierarquia-acessibilidade-360-1280.md`) foi corrigido e a decisão está em `08-decisoes-abertas.md`. |
| 2 | **AX-01 «cartão inteiro cabe sem rolagem em 1280×720»** não é alcançável nas 3 telas de 3 campos com os alvos 44/48 do DS: medido AV-02 **834 px**, AV-08 **767 px**, AV-09 **865 px**. | Ritmo compacto em ≥ 720 (padding 20, gaps 12, links em linha, requisitos em linha). Os quadros rolam dentro da moldura e a legenda marca «rola». | Decidir: **(a)** aceitar rolagem de 47–145 px nessas 3 telas (recomendo — o formulário está inteiro até o submit e o `h1` está em 72–96 px); ou **(b)** pedir o nome depois do cadastro (muda o U1 §2/§5). |
| 3 | **Raio do botão Google:** a diretriz pede 4 px; o DS usa 10 px (`--raio-md`). | `--raio-xs` (4 px) — única exceção de raio do pacote. | Confirmar se a marca é inegociável (recomendo manter 4 px; está documentado na anatomia do C25). |
| 4 | **Rótulo do Google:** U1 fixou «Continuar com o Google» (D-03 tinha a opção literal «Entrar com o Google»). | Um único rótulo em AV-01, AV-02 e AV-09, exatamente «Continuar com o Google» (AX-16). | Se D-03 mudar, troca-se uma string em 3 lugares. |
| 5 | **Botão de senha é TEXTO** («Mostrar»/«Ocultar»), não ícone de olho. | Texto visível + `aria-label` «Mostrar senha»/«Ocultar senha» + `aria-pressed`; o nome acessível contém o texto visível (SC 2.5.3). | Registrado; documentar no AX-22 que não é ícone. |
| 6 | **«Criar conta» habilitado com campos vazios** — validação só no submit/blur (U1 §2 / AX-07). | O submit nasce ativo; o erro nasce inline no campo; nenhum `disabled` por campo vazio. | Manter no U4/e2e: nenhum botão desabilitado por validação local. |
| 7 | **Splash antes do auth** (C23): ~1 s, 1× por sessão, sem prender foco; o auth monta por baixo e o `h1` recebe o foco. | Nenhum componente do auth repete o lockup grande; o lockup do cartão (32 + 20 px) é só em ≥ 720. | No protótipo (A7), ligar o `#splash` existente antes de `/entrar` e `/redefinir-senha?token=…` (AX-11). |
| 8 | **Foco no `h1`** (tabindex −1) sem anel. | `.ms-auth__titulo:focus-visible{outline:none}` — o `h1` é destino de foco, não controle; o anel de 2 px fica para todos os controles. | Registrar em AX-04 que o `h1` é a única exceção ao anel. |
| 9 | **Estados fora dos 84 quadros** (offline, 5xx, `?voltar=`, AV-09 com sessão, `409 setup_closed`). | Copy e posição estão em `03-telas-estados-splash.md` §2 e em U1 `03-copy`. | Desenhar nos mockups/protótipo. |

## 5 · Arquivos

| Arquivo | O que é |
|---|---|
| `00-index.md` | índice da pirâmide (navegação + proveniência) |
| `01-summary\resumo-ui.md` | L1 — veredito, decisões, o que o U3 consome, aberturas |
| `02-analysis\01-componentes-novos.md` | L2 — C24…C32: anatomia, tokens, estados, aria, teclado |
| `02-analysis\02-tokens-novos.md` | L2 — 10 tokens novos (5 com claro) e por que não há outros |
| `02-analysis\03-telas-estados-splash.md` | L2 — mapa tela × estado, dobra, splash → auth, foco |
| `02-analysis\04-contraste-alvos.md` | L2 — pares AA, alvos, varredura, rolagem por quadro |
| `02-analysis\05-handoff-u3.md` | L2 — este arquivo |
| `03-dossiers\medicoes-auth-ui.md` | L3 — saída bruta das medições |
| `03-dossiers\prints\` | PNGs 1:1 dos quadros-chave + `medicoes.json` |
| `css\auth-ui.css` | fonte única: 100 tokens do DS + 10 novos + C1/C2/C17/C18/C23 + C24…C32 |
| `index.html` | catálogo offline (`python3 -m http.server 8114 --directory ux/14-auth-ui`) |
| `telas\*.html` | 10 amostras standalone (`?tema=claro`; [Mostrar]/[Ocultar], tema e requisitos vivos) |

## 6 · Comandos de reprodução

```bash
# catálogo
python3 -m http.server 8114 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/14-auth-ui
# amostra no tema claro
# http://localhost:8114/telas/entrar.html?tema=claro
```
A medição foi feita com um script Playwright (Chromium headless) que percorre os 84 quadros nos dois temas e lê `getComputedStyle` + `getBoundingClientRect`; os números estão em `03-dossiers\medicoes-auth-ui.md` e os dados brutos em `03-dossiers\prints\medicoes.json`.
