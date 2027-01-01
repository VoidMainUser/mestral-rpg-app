# FIX-PT-F · Recontagem das 3 notas (REV34-06)

Método das outras 22 notas da fase 4 e do `ocorrencias.metodo = prosa`: ocorrências do **termo EN** (case-insensitive, `\b`) nos **773 campos de prosa** (`*.desc` dos 5 arrays) dos 251 monstros do recorte.

| termo | `glossario.json` | nota antes | nota depois | desc | name | languages | `ocorrenciasSnapshot` (inalterado) |
|---|---|---:|---:|---:|---:|---:|---:|
| `Cube` | `:543` | 20 | **19** | 19 | 1 («Ooze Cube») | 0 | 79 |
| `Swarm` | `:597` | 40 | **33** | 33 | 8 (`Swarm`, `Swarm of Grasping Hands`) | 0 | 58 |
| `Telepathy` | `:639` | 9 | **1** | 1 | 1 («Shark Telepathy») | 8 | 30 |

Os outros 22 termos novos da fase 4 conferem com a contagem nos 773 `*.desc` (recontados: Bloodied 19 · Cone 21 · Line 6 · Sphere 1 · Cylinder 0 · escape DC 26 · Half damage 30 · Total Cover 3 · Disengage 9 · Hide action 10 · Ethereal Plane 5 · Material Plane 6 · Stable 2 · GM 12 · Trigger 12 · Response 12 · First Failure 5 · Second Failure 5 · Critical Hit 2 · Long Jump 5 · High Jump 3 · In sunlight 7).

`evidencia\pos-fase-b\pt11-fase4.md:12` — `bonus_actions[].desc`: **57 campos em 54 monstros** (51 monstros com 1 campo + 3 monstros com 2 = 57); antes dizia «44 monstros».
