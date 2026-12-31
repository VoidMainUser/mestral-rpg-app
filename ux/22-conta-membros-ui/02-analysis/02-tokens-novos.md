# 02 · Tokens — 1 novo, 112 herdados e 5 locais do cartão OG

- **Card:** M2 · **Data:** 2026-12-30 · **Fonte:** `css\extensoes-conta-membros.css` + `css\conta-membros-ui.css` (gerado).
- **Regra:** zero cor nova no tema do app; a única variável nova é uma **medida em px**. O cartão OG (peça única, escura) define 5 tokens no escopo `.ms-og` que **não** participam do tema.

## 1 · Token novo (tema do app) — 1

| Token | Valor | Onde | Tema claro | Por quê |
|---|---|---|---|---|
| `--largura-conta-ampla` | `980px` | `:root` | sem sobrescrita (medida) | CM-01 tem 4 blocos novos (e-mail, como entra, senha, sair) + perigo; 600 px (E2) fica só para CM-02/SC-02. Com 980 px a grade de 2 colunas abre em ≥ 900 px com 32 px de gutter. |

## 2 · Herdados (consumidos sem mudar)

| Origem | Tokens | Uso em M2 |
|---|---|---|
| `ux\14-auth-ui\css\auth-ui.css` | **110 declarações no `:root`** (100 do DS + 10 do Auth v2) e **49 sobrescritas no claro** | superfícies, tinta, âmbar, luar (foco), erro/aviso/sucesso/info, medida de auth, Google, tipografia (`--t-*`, `--lh-*`, `--peso-*`), espaço (`--esp-*`), raio, sombra, alvo (`--alvo-min`, `--alvo-campo`), altura de cabeçalho, largura de coluna |
| `ux\16-auth-account-delete-ui\css\extensoes-ds.css` | `--largura-conta-cartao` (600px) | cartão de CM-02 e das telas de E2 (SC-01/SC-02) reusadas |
| `ux\18-invite-email-ui\css\extensoes-convite.css` | `--largura-convite-cartao` (560px) | não usado em M2 (vem junto no pacote para o C42–C50) |

**Total do tema do app:** 110 + 1 (E2) + 1 (G2) + 1 novo = **113** declarados; **49** sobrescritos no claro (os mesmos 49 do DS/Auth; o token novo é px e não muda).

## 3 · Tokens locais do cartão OG (`.ms-og`) — 5, fora do tema

| Token | Valor | Uso |
|---|---|---|
| `--og-fundo` | `#12100d` | fundo do cartão (tema escuro «Vela e tinta») |
| `--og-halo` | `#2a2116` | parada do halo radial atrás do símbolo |
| `--og-linha` | `#3d362c` | moldura fina a 40 px da borda |
| `--og-tinta` | `#f3e9d4` | wordmark «Mestral RPG» |
| `--og-primaria` | `#f0b24a` | traço do símbolo `#i-dado` (e `drop-shadow`) |

Contraste medido `[V]`: wordmark sobre `--og-fundo` **15,75:1**; símbolo sobre `--og-fundo` **10,10:1**. A moldura é decorativa (isenta).

## 4 · Blocos do DS que entraram no pacote (sem mudança de valor)

| Origem | O que entra | Usado por |
|---|---|---|
| `auth-ui.css` | C1 (botão), C2 (campo), C17 (esqueleto), C18 (alerta), C23 (marca), C24–C32 (auth, Google, senha com [Mostrar], alertas, banner de status, botão-link, divisor) | CM-01/CM-02/CM-05 |
| `extensoes-ds.css` | C33 (moldura `.ms-conta`, identidade, `.ms-conta-sec`), C34 (zona de perigo), C41 (deltas) | CM-01 (perigo, identidade, seções) |
| `extensoes-convite.css` | C42 (shell `.ms-campanha`/`.ms-cab*`/`.ms-subabas`), C13 (`.ms-selo`), C16 (`.ms-vazio`), C17 lista de esqueleto, `.ms-btn--perigo`, C1 destrutivo | CM-03/CM-04, selos, vazio, confirmação |
| `extensoes-conta-membros.css` | 1 token + C59–C65 | este pacote |

**Nota de manutenção (M3):** o delta que vira C59–C65 no DS é `css\extensoes-conta-membros.css` inteiro; `conta-membros-ui.css` é só o empacotamento (auth + E2 + G2 + delta) que o catálogo e as amostras consomem.

## SOURCES (NAVEGAÇÃO — ANÁLISE)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\css\extensoes-conta-membros.css` → token novo + tokens do OG
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\css\conta-membros-ui.css` → pacote completo (3 blocos herdados + delta)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md` → 120 tokens do DS (2.11–2.15)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\22-conta-membros-ui\03-dossiers\prints\medicoes.json` → `pares` (36 pares medidos) e `og`
