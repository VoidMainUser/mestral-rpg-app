# 03 · Tokens — 10 novos (`--push-*`), reuso e pares medidos nos 2 temas

- **Card:** PU2 · **Data:** 2027-01-01 · **Base:** tokens de «Vela e tinta» (`app\web\src\styles\ds.css` → `ux\05-design-system`), tema claro por `html[data-tema="claro"]` (ADR-0009; o push não usa `prefers-color-scheme`).
- **Regra:** **nenhum hex novo** no delta (`css\extensoes-push.css`). Todo token novo é geométrico ou um **alias semântico** de token existente — por isso os 2 temas funcionam sem sobrescrita.

## 1 · Tokens novos (10) — declarados em `:root`

| Token | Valor | Onde é consumido |
|---|---|---|
| `--push-trilho-largura` | `52px` | largura do trilho (C71) |
| `--push-trilho-altura` | `30px` | altura do trilho (C71) |
| `--push-polegar-tam` | `22px` | diâmetro do polegar (C71) |
| `--push-alvo` | `48px` | altura mínima da linha clicável do interruptor (C71/C72) |
| `--push-trilho-on` | `var(--cor-primaria)` | trilho ligado |
| `--push-trilho-off` | `var(--cor-superficie-2)` | preenchimento do trilho desligado/desabilitado |
| `--push-trilho-borda` | `var(--cor-linha-forte)` | borda 2 px do trilho desligado e desabilitado (3:1 nos 2 temas) |
| `--push-polegar-on` | `var(--cor-texto-sobre-primaria)` | polegar ligado |
| `--push-polegar-off` | `var(--cor-texto-2)` | polegar desligado |
| `--push-polegar-desab` | `var(--cor-texto-desabilitado)` | polegar desabilitado |

Geometria **fixa e não tokenizada** (registrada em `D-PU2-04`): borda do trilho 2 px; deslocamento do polegar 2 px do canto; anel de foco 2 px + offset 2 px (global do DS); barra esquerda 4 px de `.push-banner`/`.push-info`/`.push-desbloq__painel`; barra 3 px de `.push-feedback`.

## 2 · Reuso (sem token novo)

| Peça | Vem de | Tokens |
|---|---|---|
| Botões (`[Ativar notificações neste aparelho]`, `[Ativar avisos]`, `[Agora não]`, `[Desativar nos outros aparelhos]`, `[Como desbloquear]`, `[Já desbloqueei, verificar]`, `[Entendi]`, `[Reativar]`, `[×]`, `[Tentar de novo]`) | `.ms-btn` + `--primario / --secundario / --terciario` + `--48` + `--bloco` + `--icone` (C1 do DS, `ds.css` 351–385) | `--cor-primaria`, `--cor-primaria-hover`, `--cor-primaria-pressionada`, `--cor-texto-sobre-primaria`, `--cor-texto`, `--cor-texto-2`, `--cor-borda-campo`, `--cor-superficie-2/3` |
| Alertas (D aviso, erro de rede, I offline/5xx, feedback de sucesso do convite na amostra PM-1) | `.ms-alerta` + `--auth` + `--aviso / --sucesso` + `role="alert"|"status"` (C18/`AlertaAuth`/`StatusBanner`) | `--cor-aviso`, `--cor-aviso-fundo`, `--cor-aviso-borda`, `--cor-erro`, `--cor-erro-fundo`, `--cor-erro-borda`, `--cor-sucesso`, `--cor-sucesso-fundo` |
| Faixa NP-05 | `.ms-banner` + `--aviso` (`app.css` 61–63; `Shells.jsx` `Banners`) | `--cor-aviso*`, `--cor-texto`, `--cor-texto-2` |
| Esqueleto (H) | `.ms-esqueleto` + `--texto` / `--texto-2` (C17) | `--cor-superficie-3` |
| Bloco em `/conta` | `.conta-sec` / `.conta-sec__titulo` (clone do `AuthShell largo`) + `.ap-p` / `.ap-note` / `.conta-acoes` | `--cor-linha`, `--cor-texto`, `--cor-texto-2/3`, `--cor-primaria` |
| Cartão / banner / painel / info | mesmos tokens do `.ms-cartao`: borda `--cor-linha`, superfície `--cor-superficie-2`, raio `--raio-md`/`--raio-lg` | — |
| Foco | `:focus-visible` global 2 px `--cor-foco` offset 2 (`ds.css` 214, `app.css` 1537) | `--cor-foco` |
| Tipografia | `.ap-h1`, `.ms-auth__titulo`, `--fonte-titulo`, `--t-md`/`--t-sm`, `--peso-forte`/`--peso-maximo` | — |

## 3 · Pares de contraste (tokens, 2 temas) [V]

Mínimos: texto 4,5:1 (3:1 para texto grande ≥ 24 px ou ≥ 18,66 px em 700 — nenhum texto do pacote chega lá); UI (trilho/polegar/foco/barra) 3:1.

| Par | escuro | claro | AA |
|---|---|---|---|
| Rótulo do interruptor / tipo (--cor-texto) × cartão (--cor-superficie-1) | 14.41:1 | 16.15:1 | ✓ |
| Apoio e descrição (--cor-texto-2) × cartão | 8.85:1 | 9.77:1 | ✓ |
| Nota / legenda (--cor-texto-3) × cartão | 6.02:1 | 6.61:1 | ✓ |
| Rótulo × página (--cor-fundo · 360) | 15.63:1 | 13.78:1 | ✓ |
| Descrição (--cor-texto-2) × página (360) | 9.6:1 | 8.34:1 | ✓ |
| Nota (--cor-texto-3) × página (360) | 6.53:1 | 5.64:1 | ✓ |
| Descritor do polegar desabilitado × trilho desligado | 4.07:1 | 3.35:1 | ✓ |
| Borda do trilho desligado (--cor-linha-forte) × cartão | 3.57:1 | 3.84:1 | ✓ |
| Borda do trilho desligado × página (360) | 3.88:1 | 3.27:1 | ✓ |
| Polegar desligado (--cor-texto-2) × trilho desligado (--cor-superficie-2) | 7.99:1 | 10.37:1 | ✓ |
| Trilho ligado (--cor-primaria) × cartão | 9.32:1 | 5.99:1 | ✓ |
| Trilho ligado × página (360) | 10.1:1 | 5.11:1 | ✓ |
| Polegar ligado (--cor-texto-sobre-primaria) × trilho ligado | 9.72:1 | 6.41:1 | ✓ |
| Anel de foco (--cor-foco) × cartão | 11.05:1 | 6.12:1 | ✓ |
| Anel de foco × página (360) | 11.99:1 | 5.22:1 | ✓ |
| Botão primário: texto × primária | 9.72:1 | 6.41:1 | ✓ |
| Botão primário hover: texto × primária-hover | 11.36:1 | 8.29:1 | ✓ |
| Botão primário pressionado: texto × primária-pressionada | 7.33:1 | 10.57:1 | ✓ |
| «Agora não» (--cor-texto-2) × banner (--cor-superficie-2) | 7.99:1 | 10.37:1 | ✓ |
| Banner (--cor-superficie-2) × página | 1.2:1 | 1.24:1 | ✓ |
| Alerta de aviso: título (--cor-aviso) × aviso-fundo | 9.61:1 | 6.1:1 | ✓ |
| Alerta de erro: título (--cor-erro) × erro-fundo | 8.45:1 | 6.22:1 | ✓ |
| Barra do banner (--cor-primaria) × superficie-2 | 8.41:1 | 6.36:1 | ✓ |
| Barra do info discreto (--cor-linha-forte) × superficie-2 | 3.23:1 | 4.07:1 | ✓ |

> O par «Banner (`--cor-superficie-2`) × página» é **informativo** (não é texto nem controle; serve para ver a separação de superfície) e está fora do gate (`min = 1`).
> **Menor contraste real medido em tela:** texto **5,44:1** (nota `--cor-texto-3` sobre `--cor-fundo`, claro, 360) · UI **3,23:1** (barra do `.push-info` `--cor-linha-forte` × `--cor-superficie-2`, escuro; e borda do trilho em hover) · anel de foco **5,22:1** (claro, foco × página).

## 4 · Onde os tokens são aplicados (mapa rápido)

```
C71/C72  .ms-switch (borda --push-trilho-borda · fundo --push-trilho-off · ligado --push-trilho-on)
         .ms-switch__polegar (--push-polegar-off / -on / -desab)
         .push-switch / .push-tipo__btn (alvo --push-alvo · hover --cor-superficie-2 · active --cor-superficie-3)
C73      .push-banner (fundo --cor-superficie-2 · borda --cor-linha · barra --cor-primaria)
C74      .push-desbloq__painel (fundo --cor-superficie-2 · barra --cor-aviso)
C75      .push-faixa → .ms-banner--aviso (--cor-aviso-fundo / -borda / -aviso)
C76      .push-info (fundo --cor-superficie-2 · barra --cor-linha-forte)
C77      .push-bloco (.conta-sec) · .push-este (--cor-texto-2) · .push-feedback (--cor-sucesso*)
C78      .push-outros (botão .ms-btn--secundario--48)
```
