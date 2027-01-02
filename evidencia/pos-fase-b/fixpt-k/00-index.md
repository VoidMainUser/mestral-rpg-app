# FIX-PT-K · Polimentos do PT-22 (fase 8) + contagens dos docs — índice da pirâmide

- **Escopo:** aplicar os `REV42-06`, `-08`, `-09` (polimentos do PT-22, `app\docs\fase-b\traducao-srd\revisao-fase8.md`, commit `1b9e36b`) e o `REV42-03` (contagens dos docs de estado) no DESTINO autorizado. **4 de 4 achados aplicados** (REV42-06 em 2 arquivos = 5 itens). Os 2 atritos do PT-22 (REV42-01/07) e o REV42-02 são de outros cards, já resolvidos fora deste.
- **Repo / base:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` · HEAD de partida `5066310` (FIX-I18N-PATHS) · snapshot `app\server\catalog\srd-5.2.1.json` sha256 `20cab21f…` (intocado, 1.966.533 B) · overlay `973.194 B` / `9290abd2…` (1.326) → **`973.192 B` / `57d12e95…`** (2 strings em 2 entradas; 1.324/1.326 `deep-equal` ao HEAD) · glossário `103.999 B` / `e392e39a…` → **`104.393 B` / `8ab81ff4…`** (só `regras.fase8`: (3) `dados.js:34-104`, (6) só `Nature's Ward`, (9) nova; `termos` 213 intactos) · manifesto `6bcc5cf5…` → **`623aff35…`** (328 B, `sha256 57d12e95…`, `bytes 973192`, `entries 1326`).
- **Leitor:** orchestrator / revisor do PT-22b / dono do projeto (drift de docs).
- **Evidência completa (espelho):** `evidencia\pos-fase-b\fixpt-k.md`.
- **Camadas:** [resumo (1 tela)](01-summary/resumo-docs.md) · [mapa doc↔código](02-analysis/mapa-codigo-doc.md) · dossiês: [validação (saídas reais)](03-dossiers/validacao.md).
- **Validação:** `catalog-ptbr.mjs --check` 1326/1326 ok (exit 0) · `i18n-lint.mjs` 1326/1326 ok (exit 0) · `cd app\server && npm test` 35 arquivos / **347/347** · `ids-fase8.md` 80/80 linhas com EN e PT conferidos · round-trip JSON `True`, LF, 0 CR · commit local, sem push.
- **Aberto (fora do DESTINO):** `regras.fase8` (1) ainda diz «paths fora da lista fechada do validador (`catalog-i18n.js:40-56`)», mas o `5066310` (REV42-02) já aceita os 9 templates novos (`catalog-i18n.js:69-120`) — a prosa de `classes`/`backgrounds` segue EN (0 chars no overlay; 16.813 chars / 122 caminhos a traduzir); `README.md:227` («Última entrega registrada») ainda cita a fase 3 (PT-9); `revisao-fase8.md` não é reescrito por card de polimento.

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k.md
 -> evidência completa (placar REV42, antes → depois, glossário, validação, decisões)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\01-summary\resumo-docs.md
 -> resumo em 1 tela
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\02-analysis\mapa-codigo-doc.md
 -> arquivo:linha, EN do snapshot, convenções, arquivos alterados
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k\03-dossiers\validacao.md
 -> saídas reais dos comandos e da auditoria própria
```
