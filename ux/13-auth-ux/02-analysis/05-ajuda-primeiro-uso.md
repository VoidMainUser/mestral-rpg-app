# 05 · Ajuda de 1º uso e não-insistência no Auth v2

- **Card:** U1 · **Data:** 2026-12-30
- **Base:** `decisoes\ADR-0002-ajuda-primeiro-uso.md` (3 camadas, nunca modal, dispensável, reabrível pelo «?»), `ux\03-arquitetura-informacao.md:330-357`, `01-pesquisa.md:46` («Ajuda ensina fazendo e sai da frente»), `01:57-60` (anti-metas).
- **Pergunta:** como o auth v2 entra nas 3 camadas de ajuda — e o que **não** entra.

## 1 · Onde o auth está na geografia

O auth vive **fora do shell** (`03:83`): `/entrar`, `/criar-conta`, `/esqueci-senha`, `/confirmar-email`, `/redefinir-senha`, `/primeiro-acesso`, `/convite/:token` — sem barra de abas, sem cabeçalho de campanha, **sem `? Ajuda`**. Logo, das 3 camadas do ADR-0002:

| Camada | Vive no shell (pós-entrada) | No auth |
|---|---|---|
| **A · Cartão «Próximo passo»** (Mesa nova, mestre) | sim | **não** — não há mesa ainda; o primeiro uso do mestre começa depois de `/primeiro-acesso`, em `/campanhas` → Mesa |
| **B · Apontamentos por aba** (1ª visita a cada aba) | sim | **não** — não há abas |
| **C · Verdade/dever operacional no lugar** | sim | **sim, só a frase necessária** (§2) |

**Depois da entrada** as 3 camadas seguem exatamente como estão hoje (`ADR-0002`, `03 §6`): `/campanhas` vazio ensina a criar campanha; a Mesa nova mostra o cartão «Próximo passo» (convite → ficha → rolagem); Ficha vazia ensina a criar personagem. O v2 **não** muda nada disso.

## 2 · Camada C no auth — as únicas linhas de verdade (1 frase cada)

| Tela | Linha | Por quê |
|---|---|---|
| AV-02 / AV-08 / AV-09 (aceite) / AV-07 / AV-10 | «Pelo menos 10 caracteres. Pode ser uma frase.» | a regra de senha é a única coisa que a pessoa precisa saber antes de digitar; dizer que pode ser frase evita a suposição de símbolos/números |
| AV-03 | «Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha.» | a pessoa entende por que a tela não diz se a conta existe |
| AV-04 | «Digite o e-mail da sua conta. Mandamos um link para você criar uma nova senha.» | o que vai acontecer em 1 frase |
| AV-05 | «Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha.» | resposta uniforme dita com honestidade (não é «erro») |
| AV-01 | «ou entre com e-mail e senha» (separador) | explica que são dois caminhos, não duas etapas |
| AV-09 aceite | «O convite cria uma conta nova nesta mesa. Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».» | verdade de operação do convite (ADR-0012) — substitui o texto atual que só dizia «cria uma conta nova» |
| AV-09 `409 email_taken` | «Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».» | tira o beco |
| AV-10 conta só-Google | «Sua conta entra pelo Google e ainda não tem senha. Para criar uma, use «Esqueci minha senha»…» | única forma de criar senha para conta Google (sem tela de conta) |

Nenhuma dessas linhas é dica de primeiro uso: são **verdade de operação** (como o ADR-0002:61 já diz para convite e sussurro). Ficam sempre visíveis, não se dispensam, não voltam pelo «?».

## 3 · O que **não** aparece no auth (não-insistência)

- Nenhum **tour**, **modal**, **overlay**, **spotlight**, **tooltip** ou **slide de boas-vindas** (`ADR-0002:44-53`).
- Nenhum **banner promocional** de Google («entre mais rápido com Google»), nenhum aviso repetido depois que a pessoa já viu.
- Nenhum **pedido de instalação do PWA** (o cartão de instalação vive só na Mesa — `03:474`).
- Nenhum **cookie banner** (não há cookie de rastreio; só o `mestral_sid` essencial).
- Nenhum **indicador de força** de senha, nenhum toast de «conta criada» antes de a conta existir de fato.
- Nenhuma **ajuda de «como jogar»** (é papel da Ajuda pós-entrada: glossário, Como usar).
- O aviso global de **nova versão do PWA** (`app\docs\fase-b\pwa-update.md`) segue como está: não é do auth e pode aparecer em qualquer rota; não bloqueia formulário (banner dispensável).
- O **splash** (`12-splashscreen.md`) continua sendo a única abertura: 1× por sessão, ≤ ~1 s, dispensável por toque/Enter/Esc, offline, nunca bloqueia (o auth já está montado por baixo).

## 4 · Como a pessoa aprende a nova entrada sem ajuda extra

| Situação | O que a tela já ensina sozinha |
|---|---|
| Nunca viu o app, entrou por convite | Prévia (mesa, papel, validade) → [Aceitar convite] → formulário com a frase do convite e 3 campos → Mesa. Sem texto de tutorial. |
| Quer criar conta sem convite | Em `/entrar`, link [Criar conta] ao lado de [Esqueci minha senha]. |
| Só lembra do Google | Botão [Continuar com o Google] é a 1ª ação de `/entrar`. |
| Esqueceu a senha | Link [Esqueci minha senha], logo depois do [Entrar] (ordem de foco do auth v2 — REV-10). |
| Chega por link de e-mail (cadastro ou senha) | A tela diz o estado e uma saída ([Ir para Entrar] / [Pedir novo link]) — sem beco. |

## 5 · Ajuda pós-entrada que muda (só o mínimo)

- **Ajuda → Conta** (`app\web\src\screens\Ajuda.jsx:104-113`): o botão [Trocar senha] passa a apontar para `/trocar-senha` (era `/redefinir-senha`, que no v2 é o link do e-mail). Nada mais muda: nome · e-mail, [Trocar senha], [Sair da conta].
- **Tema do dispositivo**: continua no `PublicShell` (`Shells.jsx:44`) e em Ajuda → Este dispositivo → Aparência — as telas públicas herdam o tema e mantêm o botão de tema no cabeçalho público (já existe). Não se cria controle novo de tema no auth.
- **Glossário**: sem termo novo obrigatório; «convite», «mesa», «mestre/jogador» já estão lá. (Opcional do U3: nenhuma linha é necessária.)
- **Persistência**: nada novo em `localStorage`/`sessionStorage` além de: `mestral.auth.emailPendente` (o e-mail digitado, só para ecoar em AV-03/AV-05; apagado ao sair da tela ou após 24 h) e as chaves já existentes (`mestral.tema`, `sessionStorage.mestral.splash.visto`). Nada de auth vai para `localStorage` (sessão é cookie HttpOnly — `ADR-0011:19,38`).

## 6 · Regra de ouro de copy (para o U2/U3 não escorregar)

Se um texto no auth não for (a) a **regra** que a pessoa precisa para acertar um campo, (b) a **verdade** do que o botão vai fazer, ou (c) o **estado** que impede um beco — ele **não entra**. O auth não ensina a jogar; apresenta a porta.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\01-mapa-telas-rotas-e-cortes.md
 -> Telas AV e rotas onde cada linha vive
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\03-copy-pt-br.md
 -> Copy completa por tela
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md
 -> AX-13 (não-insistência) e AX-34 (Ajuda → Conta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\03-dossiers\decisoes-e-criterios-vigentes.md
 -> ADR-0002 (3 camadas), `03 §6` e `12-splashscreen.md` citados
