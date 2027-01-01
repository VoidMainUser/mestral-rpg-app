# Medições — SES2 · Sessões / aparelhos em «Sua conta» (saída comentada do `medir.mjs`)

- **Card:** SES2 · **Data da medição:** 2027-01-01 · **Motor:** Chromium headless (Playwright de `app\e2e\node_modules`).
- **Bruto:** `03-dossiers\prints\medicoes.json` · **Script:** `03-dossiers\medir.mjs` · **Prints:** `03-dossiers\prints\*.png`.

## Resumo

| Métrica | Valor |
|---|---|
| quadros medidos (tela × viewport × tema) | **66** |
| prints 1:1 | **82** |
| falhas de contraste de texto (AA 4,5:1) | **0** |
| falhas de contraste de UI (selo/divisória/borda/foco 3:1) | **0** |
| alvos < 44 px | **0** |
| botões do bloco < 48 px | **0** |
| quadros com rolagem horizontal | **0** |
| falhas de aria/estrutura | **0** |
| falhas de reduced-motion | **0** |
| menor contraste de texto | **5.44** |
| menor contraste de UI | **3.23** |
| menor contraste do anel de foco | **5.22** |
| salto A → B (1 outro) em 360 px | **1** |
| salto A → B (1 outro) em 1280 px | **1** |
| falhas totais | **0** |

## Pares de contraste (tokens, 2 temas)

| Par | escuro | claro | AA |
|---|---|---|---|
| Rótulo da linha (--cor-texto) × cartão (--cor-superficie-1 · 1280) | 14.41:1 | 16.15:1 | ok |
| Rótulo da linha × página (--cor-fundo · 360) | 15.63:1 | 13.78:1 | ok |
| Metadados (--cor-texto-2) × cartão | 8.85:1 | 9.77:1 | ok |
| Metadados × página (360) | 9.6:1 | 8.34:1 | ok |
| Nota da linha / TX-03 (--cor-texto-3) × cartão | 6.02:1 | 6.61:1 | ok |
| Nota da linha / TX-03 × página (360) | 6.53:1 | 5.64:1 | ok |
| Selo «Este aparelho»: texto (--ses-selo-texto) × fundo (--ses-selo-fundo) | 9.72:1 | 6.41:1 | ok |
| Selo: borda (--ses-selo-borda) × cartão | 9.32:1 | 5.99:1 | ok |
| Selo: borda × página (360) | 10.1:1 | 5.11:1 | ok |
| Selo: fundo (--ses-selo-fundo) × cartão | 9.32:1 | 5.99:1 | ok |
| Selo: fundo × página (360) | 10.1:1 | 5.11:1 | ok |
| Divisória (--ses-divisoria) × cartão | 3.57:1 | 3.84:1 | ok |
| Divisória × página (360) | 3.88:1 | 3.27:1 | ok |
| Botão secundário: texto (--cor-texto) × cartão | 14.41:1 | 16.15:1 | ok |
| Botão secundário: borda (--cor-borda-campo) × cartão | 4.24:1 | 5.13:1 | ok |
| Botão secundário: borda × página (360) | 4.6:1 | 4.38:1 | ok |
| Botão secundário hover: fundo (--cor-superficie-2) × cartão (texto --cor-texto) | 14.41:1 | 16.15:1 | ok |
| Botão desabilitado «Saindo…»: texto (--cor-texto-desabilitado) × --cor-superficie-2 | 4.07:1 | 3.35:1 | ok |
| Botão desabilitado: borda (--cor-linha-forte) × --cor-superficie-2 | 3.23:1 | 4.07:1 | ok |
| SS-02: texto (--cor-texto) × --ses-confirmar-fundo | 13.01:1 | 17.14:1 | ok |
| SS-02: corpo (--cor-texto-2) × --ses-confirmar-fundo | 7.99:1 | 10.37:1 | ok |
| SS-02: nota (--cor-texto-3) × --ses-confirmar-fundo | 5.44:1 | 7.02:1 | ok |
| SS-02: borda (--ses-confirmar-borda) × cartão | 3.57:1 | 3.84:1 | ok |
| SS-02: fundo (--cor-superficie-2) × cartão (--cor-superficie-1) | 1.11:1 | 1.06:1 | ok |
| Alerta de erro: título (--cor-erro) × --cor-erro-fundo | 8.45:1 | 6.22:1 | ok |
| Alerta de erro: texto (--cor-texto) × --cor-erro-fundo | 14.03:1 | 14.45:1 | ok |
| Alerta de erro: borda (--cor-erro-borda) × cartão | 3.25:1 | 4.45:1 | ok |
| 429 aviso: texto (--cor-texto) × --cor-aviso-fundo | 12.65:1 | 15.47:1 | ok |
| 429 aviso: ícone (--cor-aviso) × --cor-aviso-fundo | 9.61:1 | 6.1:1 | ok |
| 429 aviso: borda (--cor-aviso-borda) × cartão | 3.67:1 | 3.56:1 | ok |
| Anel de foco (--cor-foco) × cartão | 11.05:1 | 6.12:1 | ok |
| Anel de foco × página (360) | 11.99:1 | 5.22:1 | ok |
| Anel de foco × --ses-confirmar-fundo | 9.98:1 | 6.49:1 | ok |

## Por tela (menor contraste de texto, menor UI, alvos, overflow, aria)

| Tela | viewport | tema | menor texto | menor UI | alvos (n) | alvo mín | overflow | aria |
|---|---|---|---|---|---|---|---|---|
| ss-01-a | 360x800 | escuro | 6.53 | 3.88 | 0 | None | 0 | True |
| ss-01-a | 360x800 | claro | 5.64 | 3.27 | 0 | None | 0 | True |
| ss-01-a | 1280x720 | escuro | 6.02 | 3.57 | 0 | None | 0 | True |
| ss-01-a | 1280x720 | claro | 6.61 | 3.84 | 0 | None | 0 | True |
| ss-01-b | 360x800 | escuro | 6.53 | 3.88 | 3 | 48 | 0 | True |
| ss-01-b | 360x800 | claro | 5.64 | 3.27 | 3 | 48 | 0 | True |
| ss-01-b | 1280x720 | escuro | 6.02 | 3.57 | 3 | 48 | 0 | True |
| ss-01-b | 1280x720 | claro | 6.41 | 3.84 | 3 | 48 | 0 | True |
| ss-01-b-1-outro | 360x800 | escuro | 6.53 | 3.88 | 2 | 48 | 0 | True |
| ss-01-b-1-outro | 360x800 | claro | 5.64 | 3.27 | 2 | 48 | 0 | True |
| ss-01-b-1-outro | 1280x720 | escuro | 6.02 | 3.57 | 2 | 48 | 0 | True |
| ss-01-b-1-outro | 1280x720 | claro | 6.41 | 3.84 | 2 | 48 | 0 | True |
| ss-01-c | 360x800 | escuro | 6.53 | 9.72 | 0 | None | 0 | True |
| ss-01-c | 360x800 | claro | 5.64 | 5.11 | 0 | None | 0 | True |
| ss-01-c | 1280x720 | escuro | 6.02 | 9.32 | 0 | None | 0 | True |
| ss-01-c | 1280x720 | claro | 6.41 | 5.99 | 0 | None | 0 | True |
| ss-01-d-offline | 360x800 | escuro | 6.53 | 4.13 | 1 | 48 | 0 | True |
| ss-01-d-offline | 360x800 | claro | 5.64 | 4.59 | 1 | 48 | 0 | True |
| ss-01-d-offline | 1280x720 | escuro | 6.02 | 4.13 | 1 | 48 | 0 | True |
| ss-01-d-offline | 1280x720 | claro | 6.22 | 4.59 | 1 | 48 | 0 | True |
| ss-01-d-5xx | 360x800 | escuro | 6.53 | 4.13 | 1 | 48 | 0 | True |
| ss-01-d-5xx | 360x800 | claro | 5.64 | 4.59 | 1 | 48 | 0 | True |
| ss-01-d-5xx | 1280x720 | escuro | 6.02 | 4.13 | 1 | 48 | 0 | True |
| ss-01-d-5xx | 1280x720 | claro | 6.22 | 4.59 | 1 | 48 | 0 | True |
| ss-01-e-linha-saindo | 360x800 | escuro | 6.53 | 3.23 | 3 | 48 | 0 | True |
| ss-01-e-linha-saindo | 360x800 | claro | 5.64 | 3.27 | 3 | 48 | 0 | True |
| ss-01-e-linha-saindo | 1280x720 | escuro | 6.02 | 3.23 | 3 | 48 | 0 | True |
| ss-01-e-linha-saindo | 1280x720 | claro | 6.41 | 3.35 | 3 | 48 | 0 | True |
| ss-01-e-linha-removida | 360x800 | escuro | 6.53 | 3.88 | 2 | 48 | 0 | True |
| ss-01-e-linha-removida | 360x800 | claro | 5.64 | 3.27 | 2 | 48 | 0 | True |
| ss-01-e-linha-removida | 1280x720 | escuro | 6.02 | 3.57 | 2 | 48 | 0 | True |
| ss-01-e-linha-removida | 1280x720 | claro | 6.41 | 3.84 | 2 | 48 | 0 | True |
| ss-01-f-429 | 360x800 | escuro | 6.53 | 3.23 | 3 | 48 | 0 | True |
| ss-01-f-429 | 360x800 | claro | 5.64 | 3.27 | 3 | 48 | 0 | True |
| ss-01-f-429 | 1280x720 | escuro | 6.02 | 3.23 | 3 | 48 | 0 | True |
| ss-01-f-429 | 1280x720 | claro | 6.41 | 3.35 | 3 | 48 | 0 | True |
| ss-01-h-ja-nao-estava | 360x800 | escuro | 6.53 | 3.88 | 2 | 48 | 0 | True |
| ss-01-h-ja-nao-estava | 360x800 | claro | 5.64 | 3.27 | 2 | 48 | 0 | True |
| ss-01-h-ja-nao-estava | 1280x720 | escuro | 6.02 | 3.57 | 2 | 48 | 0 | True |
| ss-01-h-ja-nao-estava | 1280x720 | claro | 6.41 | 3.84 | 2 | 48 | 0 | True |
| ss-01-i-longos | 360x800 | escuro | 6.53 | 3.88 | 6 | 48 | 0 | True |
| ss-01-i-longos | 360x800 | claro | 5.64 | 3.27 | 6 | 48 | 0 | True |
| ss-01-i-longos | 1280x720 | escuro | 6.02 | 3.57 | 6 | 48 | 0 | True |
| ss-01-i-longos | 1280x720 | claro | 6.41 | 3.84 | 6 | 48 | 0 | True |
| ss-02-a-1-outro | 360x800 | escuro | 6.53 | 3.83 | 3 | 48 | 0 | True |
| ss-02-a-1-outro | 360x800 | claro | 5.64 | 3.27 | 3 | 48 | 0 | True |
| ss-02-a-1-outro | 1280x720 | escuro | 6.02 | 3.57 | 3 | 48 | 0 | True |
| ss-02-a-1-outro | 1280x720 | claro | 6.41 | 3.84 | 3 | 48 | 0 | True |
| ss-02-b-2-outros | 360x800 | escuro | 5.44 | 3.83 | 4 | 48 | 0 | True |
| ss-02-b-2-outros | 360x800 | claro | 5.64 | 3.27 | 4 | 48 | 0 | True |
| ss-02-b-2-outros | 1280x720 | escuro | 5.44 | 3.57 | 4 | 48 | 0 | True |
| ss-02-b-2-outros | 1280x720 | claro | 6.41 | 3.84 | 4 | 48 | 0 | True |
| ss-02-c-ocupado | 360x800 | escuro | 5.44 | 3.23 | 4 | 48 | 0 | True |
| ss-02-c-ocupado | 360x800 | claro | 5.64 | 3.27 | 4 | 48 | 0 | True |
| ss-02-c-ocupado | 1280x720 | escuro | 5.44 | 3.23 | 4 | 48 | 0 | True |
| ss-02-c-ocupado | 1280x720 | claro | 6.41 | 3.35 | 4 | 48 | 0 | True |
| ss-02-d-offline | 360x800 | escuro | 5.44 | 3.83 | 5 | 48 | 0 | True |
| ss-02-d-offline | 360x800 | claro | 5.64 | 3.27 | 5 | 48 | 0 | True |
| ss-02-d-offline | 1280x720 | escuro | 5.44 | 3.57 | 5 | 48 | 0 | True |
| ss-02-d-offline | 1280x720 | claro | 6.22 | 3.84 | 5 | 48 | 0 | True |
| ss-02-d-5xx | 360x800 | escuro | 5.44 | 3.83 | 5 | 48 | 0 | True |
| ss-02-d-5xx | 360x800 | claro | 5.64 | 3.27 | 5 | 48 | 0 | True |
| ss-02-d-5xx | 1280x720 | escuro | 5.44 | 3.57 | 5 | 48 | 0 | True |
| ss-02-d-5xx | 1280x720 | claro | 6.22 | 3.84 | 5 | 48 | 0 | True |

## Alertas / observações

- SS-01 I longos 360 escuro: bloco mais alto que a viewport (1022px) → 2º print «-rodape»
- SS-01 I longos 360 claro: bloco mais alto que a viewport (1022px) → 2º print «-rodape»
- SS-01 I longos 1280 escuro: bloco mais alto que a viewport (714px) → 2º print «-rodape»
- SS-01 I longos 1280 claro: bloco mais alto que a viewport (714px) → 2º print «-rodape»
- SS-02 B 2 outros 360 escuro: bloco mais alto que a viewport (816px) → 2º print «-rodape»
- SS-02 B 2 outros 360 claro: bloco mais alto que a viewport (816px) → 2º print «-rodape»
- SS-02 C ocupado 360 escuro: bloco mais alto que a viewport (816px) → 2º print «-rodape»
- SS-02 C ocupado 360 claro: bloco mais alto que a viewport (816px) → 2º print «-rodape»
- SS-02 D offline 360 escuro: bloco mais alto que a viewport (976px) → 2º print «-rodape»
- SS-02 D offline 360 claro: bloco mais alto que a viewport (976px) → 2º print «-rodape»
- SS-02 D offline 1280 escuro: bloco mais alto que a viewport (719px) → 2º print «-rodape»
- SS-02 D offline 1280 claro: bloco mais alto que a viewport (719px) → 2º print «-rodape»
- SS-02 D 5xx 360 escuro: bloco mais alto que a viewport (996px) → 2º print «-rodape»
- SS-02 D 5xx 360 claro: bloco mais alto que a viewport (996px) → 2º print «-rodape»
- SS-02 D 5xx 1280 escuro: bloco mais alto que a viewport (719px) → 2º print «-rodape»
- SS-02 D 5xx 1280 claro: bloco mais alto que a viewport (719px) → 2º print «-rodape»

## Reproduzir

```bash
python3 ux/29-sessions-ui/03-dossiers/gerar_catalogo.py
node ux/29-sessions-ui/03-dossiers/medir.mjs
python3 ux/29-sessions-ui/03-dossiers/gerar_catalogo.py   # 2º passe embute os números
```
