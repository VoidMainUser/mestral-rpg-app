# Medições — PU2 · Notificações push (saída comentada do `medir.mjs`)

- **Card:** PU2 · **Data da medição:** 2027-01-01 · **Motor:** Chromium headless (Playwright de `app\e2e\node_modules`).
- **Bruto:** `03-dossiers\prints\medicoes.json` · **Script:** `03-dossiers\medir.mjs` · **Prints:** `03-dossiers\prints\*.png`.

## Resumo

| Métrica | Valor |
|---|---|
| quadros medidos (tela × viewport × tema) | **90** |
| prints 1:1 | **102** |
| falhas de contraste de texto (AA 4,5:1) | **0** |
| falhas de contraste de UI (trilho/polegar/foco 3:1) | **0** |
| alvos < 44 px | **0** |
| ações primárias < 48 px | **0** |
| quadros com rolagem horizontal | **0** |
| falhas de aria/estrutura | **0** |
| <use> com getBBox 0×0 | **0** |
| falhas de reduced-motion | **0** |
| menor contraste de texto | **5.44** |
| menor contraste de UI | **3.23** |
| menor contraste do anel de foco | **5.22** |
| falhas totais | **0** |

## Pares de contraste (tokens, 2 temas)

| Par | escuro | claro | AA |
|---|---|---|---|
| Rótulo do interruptor / tipo (--cor-texto) × cartão (--cor-superficie-1) | 14.41:1 | 16.15:1 | ok |
| Apoio e descrição (--cor-texto-2) × cartão | 8.85:1 | 9.77:1 | ok |
| Nota / legenda (--cor-texto-3) × cartão | 6.02:1 | 6.61:1 | ok |
| Rótulo × página (--cor-fundo · 360) | 15.63:1 | 13.78:1 | ok |
| Descrição (--cor-texto-2) × página (360) | 9.6:1 | 8.34:1 | ok |
| Nota (--cor-texto-3) × página (360) | 6.53:1 | 5.64:1 | ok |
| Descritor do polegar desabilitado × trilho desligado | 4.07:1 | 3.35:1 | ok |
| Borda do trilho desligado (--cor-linha-forte) × cartão | 3.57:1 | 3.84:1 | ok |
| Borda do trilho desligado × página (360) | 3.88:1 | 3.27:1 | ok |
| Polegar desligado (--cor-texto-2) × trilho desligado (--cor-superficie-2) | 7.99:1 | 10.37:1 | ok |
| Trilho ligado (--cor-primaria) × cartão | 9.32:1 | 5.99:1 | ok |
| Trilho ligado × página (360) | 10.1:1 | 5.11:1 | ok |
| Polegar ligado (--cor-texto-sobre-primaria) × trilho ligado | 9.72:1 | 6.41:1 | ok |
| Anel de foco (--cor-foco) × cartão | 11.05:1 | 6.12:1 | ok |
| Anel de foco × página (360) | 11.99:1 | 5.22:1 | ok |
| Botão primário: texto × primária | 9.72:1 | 6.41:1 | ok |
| Botão primário hover: texto × primária-hover | 11.36:1 | 8.29:1 | ok |
| Botão primário pressionado: texto × primária-pressionada | 7.33:1 | 10.57:1 | ok |
| «Agora não» (--cor-texto-2) × banner (--cor-superficie-2) | 7.99:1 | 10.37:1 | ok |
| Banner (--cor-superficie-2) × página | 1.2:1 | 1.24:1 | ok |
| Alerta de aviso: título (--cor-aviso) × aviso-fundo | 9.61:1 | 6.1:1 | ok |
| Alerta de erro: título (--cor-erro) × erro-fundo | 8.45:1 | 6.22:1 | ok |
| Barra do banner (--cor-primaria) × superficie-2 | 8.41:1 | 6.36:1 | ok |
| Barra do info discreto (--cor-linha-forte) × superficie-2 | 3.23:1 | 4.07:1 | ok |

## Por tela (menor contraste de texto, menor UI, alvos, overflow)

| Tela | viewport | tema | menor texto | menor UI | alvos (n) | alvo mín | overflow | aria |
|---|---|---|---|---|---|---|---|---|
| np-01-a | 360x800 | escuro | 6.53 | 3.88 | 5 | 44 | 0 | True |
| np-01-a | 360x800 | claro | 5.64 | 3.27 | 5 | 44 | 0 | True |
| np-01-a | 1280x720 | escuro | 6.02 | 3.57 | 5 | 44 | 0 | True |
| np-01-a | 1280x720 | claro | 6.61 | 3.84 | 5 | 44 | 0 | True |
| np-01-a-outros | 360x800 | escuro | 6.53 | 3.88 | 6 | 44 | 0 | True |
| np-01-a-outros | 360x800 | claro | 5.64 | 3.27 | 6 | 44 | 0 | True |
| np-01-a-outros | 1280x720 | escuro | 6.02 | 3.57 | 6 | 44 | 0 | True |
| np-01-a-outros | 1280x720 | claro | 6.61 | 3.84 | 6 | 44 | 0 | True |
| np-01-b | 360x800 | escuro | 6.53 | 9.72 | 5 | 44 | 0 | True |
| np-01-b | 360x800 | claro | 5.64 | 5.11 | 5 | 44 | 0 | True |
| np-01-b | 1280x720 | escuro | 6.02 | 9.32 | 5 | 44 | 0 | True |
| np-01-b | 1280x720 | claro | 6.61 | 5.99 | 5 | 44 | 0 | True |
| np-01-b-outros | 360x800 | escuro | 6.53 | 9.72 | 6 | 44 | 0 | True |
| np-01-b-outros | 360x800 | claro | 5.64 | 5.11 | 6 | 44 | 0 | True |
| np-01-b-outros | 1280x720 | escuro | 6.02 | 9.32 | 6 | 44 | 0 | True |
| np-01-b-outros | 1280x720 | claro | 6.61 | 5.99 | 6 | 44 | 0 | True |
| np-01-b-prefs-null | 360x800 | escuro | 6.53 | 9.72 | 6 | 44 | 0 | True |
| np-01-b-prefs-null | 360x800 | claro | 5.64 | 5.11 | 6 | 44 | 0 | True |
| np-01-b-prefs-null | 1280x720 | escuro | 6.02 | 9.32 | 6 | 44 | 0 | True |
| np-01-b-prefs-null | 1280x720 | claro | 6.61 | 5.99 | 6 | 44 | 0 | True |
| np-01-c | 360x800 | escuro | 6.53 | 3.88 | 6 | 44 | 0 | True |
| np-01-c | 360x800 | claro | 5.64 | 3.27 | 6 | 44 | 0 | True |
| np-01-c | 1280x720 | escuro | 6.02 | 3.57 | 6 | 44 | 0 | True |
| np-01-c | 1280x720 | claro | 6.61 | 3.84 | 6 | 44 | 0 | True |
| np-01-d | 360x800 | escuro | 6.53 | 11.99 | 6 | 44 | 0 | True |
| np-01-d | 360x800 | claro | 5.64 | 5.22 | 6 | 44 | 0 | True |
| np-01-d | 1280x720 | escuro | 6.02 | 11.05 | 6 | 44 | 0 | True |
| np-01-d | 1280x720 | claro | 6.61 | 6.12 | 6 | 44 | 0 | True |
| np-01-d-expandido | 360x800 | escuro | 6.53 | 11.99 | 7 | 44 | 0 | True |
| np-01-d-expandido | 360x800 | claro | 5.64 | 5.22 | 7 | 44 | 0 | True |
| np-01-d-expandido | 1280x720 | escuro | 6.02 | 11.05 | 7 | 44 | 0 | True |
| np-01-d-expandido | 1280x720 | claro | 6.61 | 6.12 | 7 | 44 | 0 | True |
| np-01-e | 360x800 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-e | 360x800 | claro | 10.37 | 5.22 | 0 | None | 0 | True |
| np-01-e | 1280x720 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-e | 1280x720 | claro | 10.37 | 6.12 | 0 | None | 0 | True |
| np-01-e-http | 360x800 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-e-http | 360x800 | claro | 10.37 | 5.22 | 0 | None | 0 | True |
| np-01-e-http | 1280x720 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-e-http | 1280x720 | claro | 10.37 | 6.12 | 0 | None | 0 | True |
| np-01-f | 360x800 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-f | 360x800 | claro | 10.37 | 5.22 | 0 | None | 0 | True |
| np-01-f | 1280x720 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-f | 1280x720 | claro | 10.37 | 6.12 | 0 | None | 0 | True |
| np-01-g | 360x800 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-g | 360x800 | claro | 10.37 | 5.22 | 0 | None | 0 | True |
| np-01-g | 1280x720 | escuro | 7.99 | 9.98 | 0 | None | 0 | True |
| np-01-g | 1280x720 | claro | 10.37 | 6.12 | 0 | None | 0 | True |
| np-01-h | 360x800 | escuro | 9.6 | 11.99 | 0 | None | 0 | True |
| np-01-h | 360x800 | claro | 8.34 | 5.22 | 0 | None | 0 | True |
| np-01-h | 1280x720 | escuro | 8.85 | 11.05 | 0 | None | 0 | True |
| np-01-h | 1280x720 | claro | 9.77 | 6.12 | 0 | None | 0 | True |
| np-01-i | 360x800 | escuro | 8.45 | 11.99 | 1 | 48 | 0 | True |
| np-01-i | 360x800 | claro | 6.22 | 5.22 | 1 | 48 | 0 | True |
| np-01-i | 1280x720 | escuro | 8.45 | 11.05 | 1 | 48 | 0 | True |
| np-01-i | 1280x720 | claro | 6.22 | 6.12 | 1 | 48 | 0 | True |
| np-01-i-erro | 360x800 | escuro | 8.45 | 11.99 | 1 | 48 | 0 | True |
| np-01-i-erro | 360x800 | claro | 6.22 | 5.22 | 1 | 48 | 0 | True |
| np-01-i-erro | 1280x720 | escuro | 8.45 | 11.05 | 1 | 48 | 0 | True |
| np-01-i-erro | 1280x720 | claro | 6.22 | 6.12 | 1 | 48 | 0 | True |
| np-02-pm1 | 360x800 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-pm1 | 360x800 | claro | 6.41 | 6.49 | 2 | 44 | 0 | True |
| np-02-pm1 | 1280x720 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-pm1 | 1280x720 | claro | 6.41 | 6.49 | 2 | 44 | 0 | True |
| np-02-pm2 | 360x800 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-pm2 | 360x800 | claro | 6.41 | 6.49 | 2 | 44 | 0 | True |
| np-02-pm2 | 1280x720 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-pm2 | 1280x720 | claro | 6.41 | 6.49 | 2 | 44 | 0 | True |
| np-02-pm3 | 360x800 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-pm3 | 360x800 | claro | 6.41 | 6.49 | 2 | 44 | 0 | True |
| np-02-pm3 | 1280x720 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-pm3 | 1280x720 | claro | 6.41 | 6.49 | 2 | 44 | 0 | True |
| np-02-bloqueado | 360x800 | escuro | 8.85 | 9.98 | 3 | 44 | 0 | True |
| np-02-bloqueado | 360x800 | claro | 9.77 | 6.49 | 3 | 44 | 0 | True |
| np-02-bloqueado | 1280x720 | escuro | 8.85 | 9.98 | 3 | 48 | 0 | True |
| np-02-bloqueado | 1280x720 | claro | 9.77 | 6.49 | 3 | 48 | 0 | True |
| np-02-erro | 360x800 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-erro | 360x800 | claro | 6.41 | 5.48 | 2 | 44 | 0 | True |
| np-02-erro | 1280x720 | escuro | 7.99 | 9.98 | 2 | 44 | 0 | True |
| np-02-erro | 1280x720 | claro | 6.41 | 5.48 | 2 | 44 | 0 | True |
| np-05 | 360x800 | escuro | 12.65 | 9.7 | 2 | 44 | 0 | True |
| np-05 | 360x800 | claro | 15.47 | 5.86 | 2 | 44 | 0 | True |
| np-05 | 1280x720 | escuro | 12.65 | 9.7 | 2 | 44 | 0 | True |
| np-05 | 1280x720 | claro | 15.47 | 5.86 | 2 | 44 | 0 | True |
| np-05-bloqueado | 360x800 | escuro | 8.85 | 9.7 | 3 | 44 | 0 | True |
| np-05-bloqueado | 360x800 | claro | 9.77 | 5.86 | 3 | 44 | 0 | True |
| np-05-bloqueado | 1280x720 | escuro | 8.85 | 9.7 | 3 | 44 | 0 | True |
| np-05-bloqueado | 1280x720 | claro | 9.77 | 5.86 | 3 | 44 | 0 | True |

## Alertas / observações

- NP-01 B (prefs: null) 360 escuro: bloco mais alto que a viewport (808px) → 2º print «-rodape»
- NP-01 B (prefs: null) 360 claro: bloco mais alto que a viewport (808px) → 2º print «-rodape»
- NP-01 B (prefs: null) 1280 escuro: bloco mais alto que a viewport (711px) → 2º print «-rodape»
- NP-01 B (prefs: null) 1280 claro: bloco mais alto que a viewport (711px) → 2º print «-rodape»
- NP-01 C 360 escuro: bloco mais alto que a viewport (749px) → 2º print «-rodape»
- NP-01 C 360 claro: bloco mais alto que a viewport (749px) → 2º print «-rodape»
- NP-01 D 360 escuro: bloco mais alto que a viewport (748px) → 2º print «-rodape»
- NP-01 D 360 claro: bloco mais alto que a viewport (748px) → 2º print «-rodape»
- NP-01 D expandido 360 escuro: bloco mais alto que a viewport (916px) → 2º print «-rodape»
- NP-01 D expandido 360 claro: bloco mais alto que a viewport (916px) → 2º print «-rodape»
- NP-01 D expandido 1280 escuro: bloco mais alto que a viewport (783px) → 2º print «-rodape»
- NP-01 D expandido 1280 claro: bloco mais alto que a viewport (783px) → 2º print «-rodape»

## Reproduzir

```bash
python3 ux/27-push-ui/03-dossiers/gerar_catalogo.py
node ux/27-push-ui/03-dossiers/medir.mjs
python3 ux/27-push-ui/03-dossiers/gerar_catalogo.py   # 2º passe embute os números
```
