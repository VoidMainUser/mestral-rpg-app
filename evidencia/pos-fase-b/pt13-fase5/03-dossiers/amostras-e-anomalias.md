# PT-13 · Amostras (antes/depois), anomalias do EN e ajustes editoriais

## 1 · Quatro amostras EN → PT (revisão editorial própria)

### 1.1 `monsters/adult-red-dragon` — «Dragão vermelho adulto», `actions[2].desc` (Fire Breath: save, área, falha/sucesso)

**EN:** «Dexterity Saving Throw: DC 21, each creature in a 60-foot Cone. Failure: 59 (17d6) Fire damage. Success: Half damage.»
**PT:** «Teste de resistência de Destreza: CD 21, cada criatura em um Cone de 60 pés. Falha: 59 (17d6) de dano de fogo. Sucesso: Metade do dano.»

**Conferido:** `21`, `60`, `59 (17d6)` idênticos; `DC` → «CD»; `60-foot Cone` → «Cone de 60 pés» (sem conversão); tipo de dano em minúscula; `Half damage` → «Metade do dano» (termo do glossário); cabeçalhos `Dexterity Saving Throw:`/`Failure:`/`Success:` → «Teste de resistência de Destreza:»/«Falha:»/«Sucesso:».

### 1.2 `monsters/lich` — sem `nomePt` (auto-homônimo), `actions[3].desc` (Spellcasting) + `special_abilities[1].desc` (Spirit Jar)

**EN (`actions[3].desc`):** «The lich casts one of the following spells, using Intelligence as the spellcasting ability (spell save DC 20):»
**PT:** «O lich conjura uma das seguintes magias, usando Inteligência como atributo de conjuração (CD de resistência de magia 20):»

**EN (`special_abilities[1].desc`):** «If destroyed, the lich reforms in 1d10 days if it has a spirit jar, reviving with all its Hit Points. The new body appears in an unoccupied space within the lich’s lair.»
**PT:** «Se for destruído, o lich se reforma em 1d10 dias se tiver um frasco de espírito, revivendo com todos os seus pontos de vida. O novo corpo aparece em um espaço desocupado dentro do covil do lich.»

**Conferido:** `20`, `1d10` idênticos; `spell save DC` → «CD de resistência de magia», `spellcasting ability` → «atributo de conjuração», `Hit Points` → «pontos de vida»; termos novos `spirit jar` → «frasco de espírito» e `lair` → «covil»; «o lich» em EN (nome sem `nomePt`); a lista de magias de `spellcasting.spells` é dado mecânico e segue EN (§3 da evidência).

### 1.3 `monsters/vampire-vampire` — «Vampiro, forma de vampiro», `bonus_actions[1].desc` (Shape-Shift: `[hover]`, tamanhos, Deslocamento de Voo, Resistência a todo dano)

**EN:** «If the vampire isn’t in sunlight or running water, it shape-shifts into a Tiny bat (Speed 5 ft., Fly Speed 30 ft.) or a Medium cloud of mist (Speed 5 ft., Fly Speed 20 ft. [hover]), or it returns to its vampire form. Anything it is wearing transforms with it. While in bat form, the vampire can’t speak. Its game statistics, other than its size and Speed, are unchanged. While in mist form, the vampire can’t take any actions, speak, or manipulate objects. It is weightless and can enter an enemy’s space and stop there. If air can pass through a space, the mist can do so, but it can’t pass through liquid. It has Resistance to all damage, except the damage it takes from sunlight.»

**PT:** «Se o vampiro não estiver à luz do sol ou em água corrente, ele se transforma em um morcego Minúsculo (Deslocamento 5 pés, Deslocamento de Voo 30 pés) ou em uma nuvem de névoa Média (Deslocamento 5 pés, Deslocamento de Voo 20 pés [pairando]), ou retorna à sua forma de vampiro. Qualquer coisa que ele esteja vestindo se transforma com ele. Na forma de morcego, o vampiro não pode falar. Suas estatísticas de jogo, exceto pelo seu tamanho e Deslocamento, não mudam. Na forma de névoa, o vampiro não pode realizar ações, falar ou manipular objetos. Ele não tem peso e pode entrar no espaço de um inimigo e parar ali. Se o ar puder passar por um espaço, a névoa também pode, mas ela não pode passar através de líquido. Ele tem Resistência a todo dano, exceto o dano que sofre da luz do sol.»

**Conferido:** `5`, `30`, `20` idênticos; `Speed`/`Fly Speed` → «Deslocamento»/«Deslocamento de Voo»; `Tiny`/`Medium` → Minúsculo/Média; `in sunlight` → «à luz do sol» (glossário); `Resistance to all damage` → «Resistência a todo dano» (padrão da fase 4, `night-hag`); `[hover]` → `[pairando]` (colchetes preservados); apóstrofo reto no PT (o EN usa `’`); `shape-shifts` → «se transforma» (nome `Shape-Shift` fica EN no `name`).

### 1.4 `monsters/tarrasque` — sem `nomePt` (lista canônica EN), `special_abilities[2].desc` (Reflective Carapace: `Magic Missile` canônica, `1–5`)

**EN:** «If the tarrasque is targeted by a Magic Missile spell or a spell that requires a ranged attack roll, roll 1d6. On a 1–5, the tarrasque is unaffected. On a 6, the tarrasque is unaffected and reflects the spell, turning the caster into the target.»
**PT:** «Se o tarrasque for alvo de uma magia Magic Missile ou de uma magia que exige uma jogada de ataque à distância, role 1d6. Em um 1–5, o tarrasque não é afetado. Em um 6, o tarrasque não é afetado e reflete a magia, transformando o conjurador no alvo.»

**Conferido:** `1d6`, `1–5` (U+2013 preservado), `6` idênticos; `Magic Missile` canônica em EN (lint 1=1); `jogada de ataque` (glossário); «o tarrasque» em EN (sem `nomePt`).

## 2 · Anomalias do EN preservadas (recorte 617 campos)

| Anomalia EN | Ocorrências EN | PT | Onde |
|---|---:|---|---|
| `−` U+2212 (`a −2 penalty to AC`) | 2 | 2 — «uma penalidade de −2 na CA» | `adult-green-dragon`/`ancient-green-dragon` `legendary_actions[1]` |
| `–` U+2013 (`On a 1–5`) | 1 | 1 — «Em um 1–5» | `tarrasque` `special_abilities[2]` |
| `—` U+2014 colado (`Response—Wisdom Saving Throw:`) | 1 | 1 — «Resposta — Teste de resistência de Sabedoria:» (travessão espaçado, convenção PT/da fase 4) | `chain-devil` `reactions[0]` |
| `5+` / `20+` (`5+ feet`, `20+ feet`) | 1 / 1 | 1 / 1 — «5+ pés», «20+ pés» | `erinyes` `special_abilities[2]`, `mammoth` `actions[1]` |
| `Hit or Miss:` | 2 | 2 — «Acerto ou erro:» | `ice-devil` `actions[1]` (Ice Spear), `solar` `actions[1]` (Flying Sword) |
| `Failure or Success:` | 22 | 22 — «Falha ou sucesso:» | dragões, `aboleth`, `balor`, `lich`… |
| `First Failure:` / `Second Failure:` | 4 / 7 | 4 / 7 — «Primeira falha:» / «Segunda falha:» | `adult-brass-dragon`/`ancient-brass-dragon` (Sleep Breath), `medusa`, `sphinx-of-valor`… |
| apóstrofo curvo `’` do EN | 182 | **0** no PT — convenção do overlay: `'` reto (`d'água` ×4) | todo o recorte |
| `[hover]` | 3 | 3 — `[pairando]` | `vampire-vampire`/`vampire-bat`/`vampire-mist` `bonus_actions[1]` |
| `ancient-copper-dragon` `legendary_actions[2]`: `name` truncado no snapshot («Spike (level 5 version)») e `desc` só com a frase de recarga | — | preservado como está: «O dragão não pode realizar esta ação novamente até o início do próximo turno dele.» (o `name` fica EN, o `desc` é traduzido como os outros 44 do template) | `ancient-copper-dragon` `legendary_actions[2]` |
| `Miss:` isolado | 0 | 0 — não existe no recorte (os 2 `Miss:` EN estão dentro de `Hit or Miss:`) | — |

## 3 · Os 40 ajustes editoriais (35 campos) — 1ª passada → decisão

| Grupo | Antes (divergência) | Depois (fórmula única) | Ajustes |
|---|---|---|---:|
| Shape-Shift das 3 formas do vampiro | «ou × nem em água corrente»; «nuvem Média de névoa × nuvem de névoa Média»; «[hover] [pairando] × [pairando] [hover]» | texto único: «não estiver à luz do sol **ou** em água corrente… nuvem de névoa Média… `[pairando]`» | 3 |
| Misty Escape (3 formas) | «cair **para** × **a** 0 pontos de vida»; «Se ele não puder usar ShapeShift × Se não puder usar Shape-Shift»; «Depois de estar × Uma vez em» | texto único com «cair para 0 pontos de vida», «ShapeShift» (como no EN), «Uma vez em seu local de descanso» | 3 |
| Bite (2 campos) | «tenha **as condições** × **a condição**»; «em uma **quantidade** × um **valor** igual ao dano» | «…que tenha a condição Agarrado, Incapacitado ou Impedido… em uma quantidade igual ao dano necrótico sofrido… iguais a essa quantidade» (fórmula da fase 4, `vampire-spawn` `:3530`; o PT-13 tinha harmonizado em «valor» e o FIX-PT-G alinhou os 2 campos à fase 4 — REV37-03) | 2 |
| Charm das 3 formas | «**recebedor** voluntário × **destinatário** voluntário» | «destinatário voluntário do Bite do vampiro» | 2 |
| Stake to the Heart (3 formas) | «enquanto o vampiro tem × enquanto ele tem»; «até a arma ser removida × até que a arma seja removida» | «…enquanto ele tem a condição Incapacitado… até que a arma seja removida» | 2 |
| Deathless Strike (3 formas) | «metade de seu Deslocamento, e realiza × metade do seu Deslocamento e realiza» | «O vampiro se move até metade do seu Deslocamento e realiza um ataque de Grave Strike.» | 1 |
| Rend lendário (18 dragões) | 2 outliers «metade de seu Deslocamento, e realiza» (adult-brass, adult-white) | «O dragão se move até metade do seu Deslocamento e realiza um ataque de Rend.» (16 iguais) | 2 |
| Inscrutable (2 esfinges) | «observar… à distância × remotamente»; «sem a permissão dela × sem sua permissão»; «para determinar × para verificar» | texto único «à distância… sem a permissão dela… para determinar» | 1 |
| Ice Walk (3 dragões brancos) | «não custa movimento extra a ele × não lhe custa movimento extra» | «superfícies congeladas … não custa movimento extra a ele» (fórmula da fase 4, `white-dragon-wyrmling` `:3744`; o FIX-PT-G alinhou os 3 campos à fase 4 — REV37-03) | 1 |
| Diabolical Restoration (4 diabos) | chain-devil «o corpo dele desaparece» | «seu corpo desaparece» (3 iguais) | 1 |
| Cloaked Flight (2 dragões azuis) | «em si mesmo e pode voar × em si mesmo, e pode voar» | «…em si mesmo, e pode voar…» | 1 |
| Teleport / Arcane Prowl (2 esfinges) | «pode **se** teleportar…, e realiza × pode teleportar… e realiza» | «A esfinge pode teleportar até 30 pés… e realiza um ataque de Claw.» | 1 |
| Agarrão (3 campos) | «Impedido até **o agarrão terminar**»; marilith sem vírgula | «…(CD N para escapar), e tem a condição Impedido **até que o agarrão termine**.» (fase 4: `couatl`, `roper`, `salamander`; a fórmula tem **10 campos** no overlay, **7** deles no 5c) | 3 |
| Cloud of Insects (2 dragões negros) | ancient: «para manter Concentração» | «para manter **a** Concentração» (Concentração maiúsculo, fase 4) | 1 |
| Sleep Breath (3 dragões de latão) | adult: «**gastar** uma ação para acordá-lo»; ancient: «**Esse** efeito termina» | «**Este** efeito termina… **realizar** uma ação para acordá-lo» (fase 4, `brass-dragon-wyrmling`) | 2 |
| Noxious Miasma (2 dragões verdes) | ancient: «Deslocamento do alvo **é** reduzido à metade» | «**fica** reduzido à metade» (fase 4) | 1 |
| Slowing Breath (ancient-copper) | «não pode realizar **reações**; **seu** Deslocamento é reduzido… em **seu** turno» | «não pode realizar **Reações**; **o Deslocamento dele fica** reduzido à metade; … no **turno dele**, não ambas» (fase 4, `copper-dragon-wyrmling`) | 1 |
| Weakening Breath / Paralyzing Breath (dourado/prata) | «não **está** atualmente afetada»; «encerrando o efeito **sobre si** em um sucesso»; «Após 1 minuto, **tem** sucesso»; «condição Paralisado**, e** repete» | «não **esteja** atualmente afetada»; «encerrando o efeito **em si mesmo** em um sucesso»; «Após 1 minuto, **ele tem** sucesso automaticamente»; «condição Paralisado**, e** repete» (fórmula da fase 4, `silver-dragon-wyrmling` `:3320`; o FIX-PT-G alinhou `adult`/`ancient`/`young-silver-dragon` e `sphinx-of-valor` à fase 4 — REV37-03) | 10 |
| Giggling Magic (2 dragões de cobre) | adult: «sempre que **realiza** um teste de habilidade» | «sempre que **faz** um teste de habilidade» (fase 4, `commoner`; **0** «realiza um teste de habilidade» × **4** «faz um teste de habilidade» no overlay) | 1 |
| `guardian-naga` `special_abilities[0]` | «a menos que **Dissipar o Mal e o Bem** seja conjurada» | «a menos que **Dispel Evil and Good** seja conjurada» (nv 5 → EN) | 1 |

**Ajustes posteriores do FIX-PT-G (REV37-01…03) nesta tabela:** «Bite» e «Ice Walk» e «Paralisado» passaram à fórmula da fase 4 (linhas acima); `mummy-lord` `actions[1]` «se transforma em pó» → «vira poeira» (fase 4, `mummy` `:2976`); `oni` `actions[3]` «Exceto pelo tamanho» → «Além do tamanho» (fase 4, `night-hag` `bonus_actions[0]` `:2990`); `turns to dust` fica com 2 renderizações por sujeito — «vira poeira» (criaturas: `mummy`, `mummy-lord`) e «se transforma em poeira» (objetos: `night-hag` bolsa, `erinyes` corda). Nome de arma no corpo: fica o `name` EN do bloco de ação (nenhum `nomePt` da fase 3 no corpo). Detalhe em `evidencia\\pos-fase-b\\fixpt-g.md`.

**Depois da 2ª rodada:** 0 grupo de EN idêntico com PT divergente, exceto o caso legítimo `The dragon can breathe air and water.` — 12 dragões «O dragão pode respirar ar e água.» × `dragon-turtle` «A tartaruga-dragão pode respirar ar e água.» (sujeito diferente, tabela de sujeito do guia).
