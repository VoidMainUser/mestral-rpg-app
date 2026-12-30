# 08 · Handoff — o que G2, G3, U4 e U5/U6 consomem daqui

- **Card:** G1 · **Data:** 2026-12-30
- **Regra:** este arquivo **não** repete copy/critérios — aponta o que cada card lê e o que precisa produzir.

## 1 · G2 · UI (`ux\18-invite-email-ui`) — «Vela e tinta»

**Lê primeiro:** `04` (estruturas, foco, atributos, alvos) · `03` (copy literal) · `01` §4.1–4.2 (lista de estados) · `02` §2–3 (matrizes).

**O que produzir**
- **Telas/estados (2 temas, 360×800 primeiro, 1280×720):**
  - **IV-01** Convites: formulário «Convidar por e-mail» + `▸ Mais opções` (validade) + estado **«Convite enviado» uniforme** + erro inline + enviando + duplicado + e-mail não saiu + 429 + 5xx + offline + carregando + vazio + erro de lista.
  - **IV-02** Linha de convite (componente **novo** — não existe no DS): Pendente, Pendente · e-mail não saiu, cooldown (`Reenviar em 0:45`), confirmando revogação (foco em [Cancelar]), Aceito, Revogado, Expirado, legado «convite por link (anterior)».
  - **IV-03** prévia deslogada; **IV-04** aceite (AV-09 — reusar C24–C32 do `ux\14`); **IV-05** (a) sessão mesmo e-mail, (b) outro e-mail, (c) já membro; **IV-06** não vale mais (deslogado/logado) + link incompleto + carregando/offline/5xx.
  - **Deltas:** cartão «Próximo passo» (passo 1: `[Convidar jogadores]`), `Membros` vazio (texto), meta da aba Convites.
- **Reuso obrigatório do DS:** cartão, campos (C28–C30), botão Google (C24–C27 conforme `ux\14`), botões primário/secundário/destrutivo (48), alerta (`role=alert`/`status`), selo, esqueleto, `PublicShell` (fora do shell). **Novo:** só o que não existir — provavelmente a **linha de convite** e o **selo de status com 4+1 valores** (se o selo atual não cobrir).
- **Nota de layout do e-mail (IV-E1)** — **não renderizar**: descrever (largura ~600 px, um CTA, botão de largura confortável ≥ 44 de altura, link em texto puro, rodapé, `multipart/alternative`, sem imagem remota/pixel) + o texto de `03` §5; **não** usar o tema do app como tema do e-mail.
- **Handoff para G3/U6:** tokens/classes/`aria`/alvos de cada componente novo; **medir** contraste (2 temas), alvos (≥ 44; ações ≥ 48), overflow (e-mail 254 chars, mesa 120), ordem de foco; catálogo offline com as amostras 1:1 (padrão do `ux\16`).
- **Atenção específica:** `aria-label` das ações da linha com o e-mail (`Reenviar convite para {email}`); **não** desenhar contador com `aria-live` por segundo; selo nunca só cor; confirmação sem modal.

## 2 · G3 · Artefatos + `ux\08`

**Lê primeiro:** `06` (IV-01…IV-34) · `02` (fluxos) · `03` (copy) · `04` (ASCII) · `01` §4.3 (deltas).

**O que produzir**
- **Wireframes (`ux\04`) / mockups (`ux\06`) / protótipo (`ux\07`):** telas/estados **IV-01…IV-06** (grupo «Convites/Convite» novo no catálogo) — incluindo os 4 status + legado, cooldown, confirmação inline, as 3 variantes de IV-05 e IV-06 (deslogado/logado/incompleto); rota `#/c/:id/campanha/convites` reformada e `#/convite/:token` / `#/convite/:token/aceitar` com os estados novos; demo com **perfis/erros**: 429, 5xx, offline, e-mail não saiu, duplicado, legado; roteiro de demo com os fluxos F-01…F-09.
- **`ux\08-criterios-aceite.md`:** incorporar **IV-01…IV-34 como AC-179…AC-212** (25 P0, 9 P1); **emendar**:
  - **AC-099** — nota de reforma: o fluxo de convites do GM passa a ser por e-mail (IV-01/02/08/11/12/13); não exige mais «token exibido uma vez/copiar link».
  - **AC-055** — prévia ganha «quem convidou» + e-mail mascarado (IV-17/18).
  - **AC-056** — aceite = AV-09 (IV-19/20); `409` com o texto novo do U1.
  - **AC-137** — mantido; soma-se o e-mail mascarado na prévia.
  - **AC-044** — mantido (vale para IV-03/05/06: nada da mesa vaza no 404).
  - Métodos novos (MED-UNIFORME, MED-EMAIL, MED-COOLDOWN, MED-STATUS) + roteiro P-07/P-10/P-11/P-12/P-47 ajustados para o convite por e-mail.
- **`ux\03-arquitetura-informacao.md` (deltas):** §3.6 Campanha → Convites (novo texto, lista com status/e-mail, sem «Gerar link»), §3.7 linha `/convite/:token` (prévia com Para/quem convidou; com sessão: entrar/já membro/diferente), §8.1 linhas de Convites e `/convite*`, §8.2 cartão «Próximo passo» (passo 1), §7 (regra de convite), §1.4 se citar.
- **`ux\02-jornadas.md` (deltas):** J01 passo 4 («convidar pelo e-mail», estado uniforme, lista) e J02 (e-mail; saídas de expirado/revogado/«peça um novo convite pelo e-mail»); tabela de becos (linha «Aceitar convite com conta existente» já resolvida — manter; acrescentar «convite expirado → peça novo pelo e-mail»).
- **`ux\05-design-system`:** só se o G2 criar componente novo (linha de convite/selo de status) — registrar.
- **Cuidado:** `ux\04…07` só pelo G3; `99` não mexer.

## 3 · U4 · Spec técnica

**Lê primeiro:** `01` §7–8 (API esperada, cache/PII) · `02` §0, §4–6 (regras de servidor, e-mail, uniformidade, cooldown) · `03` §5 (literal do e-mail) · `06` §A–E (o que a tela cobra). **Evidência:** `03-dossiers\02-api-esquema-e-limites-hoje.md`.

**O que decidir/garantir**
1. **Esquema (`invites`):** `email TEXT NULL`, `note TEXT NULL`, `last_sent_at TEXT NULL` (+ índice parcial único de pendente por `(campaign_id, lower(email))` para o `duplicate`); linha antiga `email NULL` = legado; `expiresInDays` 1–7 padrão 7 (DI-02).
2. **Rotas:** `POST /api/campaigns/:id/invites` reformada (`{email, note?, expiresInDays?, requestId?}` → `201 {invite:{id,email,note,role,status,expiresAt,createdAt,emailSent,emailSentAt,resendAvailableAt}, duplicate?}`, **sem token**; `200 {invite, duplicate:true}` se pendente; `emailSent:false` se o provedor falhar; nunca consultar/expor existência de conta — `IV-05`); `GET …/invites` estendida (`status` derivado, `email`, `note`, `lastSentAt`, `resendAvailableAt`, `emailSentLast`, `acceptedByName?`, `legacyLinkOnly?`); `POST …/invites/:inviteId/resend` (mesmo token/validade; cooldown **60 s** → `429` + `Retry-After`; `409 invite_not_pending`; `404`); `DELETE` existente (recomendo `409 invite_not_pending` em aceito — a UI não oferece); `GET /api/invites/:token` estendida (`inviterName`, `emailMasked`; com cookie: `sessionEmailMatches`, `alreadyMember`, `campaignId`); `accept`/`join` inalterados.
3. **E-mail (Resend):** domínio remetente + SPF/DKIM/DMARC (depende do dono — U1 D-02, `dominio.md:49, :124`); remetente `Mestral <nao-responda@mestral-rpg.com.br>`, sem Reply-To; `multipart/alternative`; texto literal de `03` §5; link canônico `https://mestral-rpg.com.br/convite/<token>`; sem pixel/UTM; template com escape; data em `America/Sao_Paulo`; falha → `emailSent:false` + log **sem** token/e-mail completo.
4. **Rate limit/CSRF:** `Origin` em todas as escritas (já há); família sensível para envio/reenvio (120/min), cooldown de 60 s por convite; `requestId` do `POST` devolve o convite existente **sem** reenviar.
5. **Cache/PII:** `invites:*` no cache do aparelho do GM (limpo no logout/401 — `api.js:76-85`); não usar `resendAvailableAt` cacheado como verdade; e-mail do convidado fora de logs/métricas.
6. **Textos legais:** nada a mudar em `Legais.jsx`; o e-mail só aponta `/privacidade` e `/termos`.
7. **Migração de retorno:** se o dono escolher DI-01 = manter copiar link, o `token` volta à resposta — decidir **antes** de implementar (bloqueia U4). DI-02 e DI-06 também bloqueiam valores.

## 4 · U5/U6 · Implementação e e2e

**Lê primeiro:** `06` (IV-01…IV-34, métodos e esperados) · `02` §1–3 (fluxos/matrizes) · `03` (literais).

**Testes e2e mínimos (Playwright, com provedor em duplo):**
- GM: criar convite por e-mail (uniforme A/B/C — IV-05), duplicado (IV-07), falha do provedor (IV-08), lista por status (IV-09/10/11), reenviar + cooldown + F5 (IV-12), revogar com confirmação inline e foco (IV-13), convidar de novo (IV-14), vazio (IV-15), refetch no foco (IV-16).
- Jogador: prévia com máscara/quem convidou (IV-17/18); aceite Google (mock) e e-mail+senha → Mesa (IV-19/20); sessão mesmo e-mail → join → Mesa (IV-21); sessão outro e-mail → avisar/sair (IV-22); já membro (IV-23); sessão expirada (IV-24); 404 × 4 idênticos (IV-25/27); link incompleto (IV-26).
- Transversais: carregando (IV-28), offline (IV-29), 429/5xx (IV-30), copy (IV-31), acessibilidade (IV-32), 2 temas (IV-33), e-mail (IV-34, duplo — entregabilidade real `[NV]`).

## 5 · O que estes cards **não** podem fazer

- Alterar `ux\04…08` fora do G3 (G1 só escreve em `ux\17-invite-email\`).
- Reintroduzir token/link/copiar na tela do GM sem decisão do dono (DI-01).
- Trocar o texto do estado uniforme por algo que dependa de existência de conta (quebra IV-05).
- Usar modal/`window.confirm` para revogar (E1 ED-26; IV-13).
- Prometer entregabilidade de e-mail antes de o domínio/provedor estarem verificados (`[NV]`).

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md
 -> §4 telas/deltas, §6 cortes, §7 API, §8 cache
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> §4–6 regras de e-mail, uniformidade e servidor
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\06-criterios-aceite-iv.md
 -> IV-01…IV-34 e matriz de rastreio
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\07-decisoes-abertas.md
 -> DI-01…DI-06 (o que bloqueia o U4)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md
 -> Base técnica de hoje para o U4
