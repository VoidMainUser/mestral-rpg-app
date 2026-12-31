# 03 · Trechos literais — sprite, cabeçalho, BotaoTema, AuthShell, CSS de rolagem

> **O que é:** cópia fiel (somente leitura) dos trechos que sustentam o inventário e os deltas. Nada foi editado no código-fonte.
> **Convenção:** `arquivo:linha` no topo de cada bloco; recortes podem omitir linhas não relevantes marcadas com `…`.

## 1 · Sprite SVG — `app\web\index.html` (linhas 61–70)

```html
61|  <symbol id="i-seta-esquerda" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>
62|  <symbol id="i-ajuda" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.3c-.6.3-1.1.9-1.1 1.7v.5"/><path d="M12 17v.5"/></symbol>
63|  <symbol id="i-engrenagem" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></symbol>
…
69|  <symbol id="i-sol" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></symbol>
70|  <symbol id="i-lua" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></symbol>
```

**Comparação:**
- `i-engrenagem` (:63) = círculo `r=4` (`M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z`) + 8 traços `3→6` px do centro (`M12 3v3`, `M12 18v3`, `M3 12h3`, `M18 12h3`, diagonais `5.6↔7.7`/`16.3↔18.4`).
- `i-sol` (:69) = **o mesmo** círculo `r=4` + 8 traços `7→9,5` px do centro (`M12 2.5v2.5`, `M12 19v2.5`, etc.).
- Único uso de `#i-engrenagem` no app: `Shells.jsx:206` (`<Icon n="engrenagem" s={20} />`). Usos de `#i-sol`/`#i-lua`: `Shells.jsx:27` (BotaoTema) e `Ajuda.jsx:57–58` (segmented).

## 2 · `BotaoTema` — `app\web\src\components\Shells.jsx:16–30`

```jsx
16| export function BotaoTema() {
17|   const [tema, setTema] = useState(() => temaAtual())
18|   const claro = tema === 'claro'
19|   return (
20|     <button
21|       type="button"
22|       className="ms-btn ms-btn--terciario ms-btn--icone pub-tema"
23|       onClick={() => setTema(definirTema(claro ? 'escuro' : 'claro'))}
24|       aria-label={claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'}
25|       title={claro ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro'}
26|     >
27|       <Icon n={claro ? 'sol' : 'lua'} s={20} />
28|     </button>
29|   )
30| }
```

- Estado local do botão (`useState`, :17) — não compartilhado com `Ajuda.jsx`.
- Sem `aria-pressed`; `aria-label` = ação; ícone = tema atual.

## 3 · `CampaignShell` — `Shells.jsx:186–220` (recorte do header)

```jsx
186| export function CampaignShell({ aba, children, rodape, classeCorpo, classeCol }) {
187|   const camp = useCampanha()
188|   const c = camp.campanha
189|   const gm = camp.gm
190|   const papel = gm ? 'Mestre' : 'Jogador'
…
192|     <div className="app" data-shell="1">
193|       <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
194|       <header className="app-cab">
195|         <Link className="ms-btn ms-btn--terciario app-cab__voltar" to="/campanhas" aria-label="Voltar para Campanhas">
196|           <Icon n="seta-esquerda" s={20} /><span className="app-cab__voltar-t">Campanhas</span>
197|         </Link>
198|         <div className="app-cab__t">
199|           <b>{c ? c.name : 'Campanha'}</b>
200|           <small>{papel}</small>
201|         </div>
202|         <Link className="ms-btn ms-btn--secundario ms-btn--icone" to={'/c/' + camp.cid + '/ajuda'} aria-label="Ajuda">
203|           <Icon n="ajuda" s={20} />
204|         </Link>
205|         <Link className="ms-btn ms-btn--secundario ms-btn--icone" to={'/c/' + camp.cid + '/campanha'} aria-label="Campanha">
206|           <Icon n="engrenagem" s={20} />
207|         </Link>
208|       </header>
209|       <AbasDesktop ativa={aba} />
210|       <div className="app-banners" id="banners">
211|         <Banners />
212|       </div>
213|       <main className={'app-corpo' + (classeCorpo ? ' ' + classeCorpo : '')} id="conteudo">
214|         <div className={'app-col' + (classeCol ? ' ' + classeCol : '')}>{children}</div>
215|       </main>
216|       {rodape}
217|       <DockCelular ativa={aba} />
218|     </div>
```

- **Não há** `<BotaoTema />` aqui; `?` (`aria-label="Ajuda"`) e `⚙` (`aria-label="Campanha"`) são os únicos botões do header; sem `aria-current`.
- Papel cai para «Jogador» quando `gm` é `false` (:190); `gm` é `false` enquanto `papel` é `null` (`CampaignContext.jsx:55–60`).

## 4 · `PublicShell`, `ABAS` e `VoltarLink` — `Shells.jsx`

```jsx
32| export function PublicShell({ children, direita, largo }) {
33|   return (
34|     <div className="app app--publica">
…
36|       <header className="pub-cab">
…
42|         {direita}
43|         <BotaoTema />
44|       </header>
…
52| export const ABAS = [
53|   { id: 'mesa', nome: 'Mesa', icone: 'mesa' },
54|   { id: 'ficha', nome: 'Ficha', icone: 'ficha' },
55|   { id: 'combate', nome: 'Combate', icone: 'combate' },
56|   { id: 'caderno', nome: 'Caderno', icone: 'caderno' },
57|   { id: 'biblioteca', nome: 'Biblioteca', icone: 'biblioteca' },
58| ]
…
239| export function VoltarLink({ to, children }) {
240|   return (
241|     <Link className="voltar-link" to={to}>
242|       <Icon n="seta-esquerda" s={18} />{children}
243|     </Link>
244|   )
245| }
```

## 5 · Ajuda — `app\web\src\screens\Ajuda.jsx` (recortes)

```jsx
17|   const [tema, setTema] = useState(() => temaAtual())
18|   const origem = (() => {
19|     try { return sessionStorage.getItem('mestral.ajuda.origem') || 'mesa' } catch { return 'mesa' }
20|   })()
21|   const nomeOrigem = (ABAS.find((a) => a.id === origem) || { nome: 'Mesa' }).nome
…
26|   function trocar(novo) {
27|     const t = definirTema(novo)
28|     setTema(t)
29|     toast(t === 'claro' ? 'Claro selecionado — vale só neste aparelho.' : 'Escuro selecionado (padrão) — vale só neste aparelho.', { tipo: 'info' })
30|   }
…
48|       <VoltarLink to={'/c/' + camp.cid + '/' + origem}>{nomeOrigem}</VoltarLink>
…
56|           <div className="ms-tema ap-seg" role="group" aria-label="Aparência: Escuro (padrão) ou Claro">
57|             <button type="button" className="ms-tema__opcao" data-tema-opcao="escuro" aria-pressed={tema === 'escuro' ? 'true' : 'false'} onClick={() => trocar('escuro')}><Icon n="lua" s={18} />Escuro</button>
58|             <button type="button" className="ms-tema__opcao" data-tema-opcao="claro" aria-pressed={tema === 'claro' ? 'true' : 'false'} onClick={() => trocar('claro')}><Icon n="sol" s={18} />Claro</button>
59|           </div>
60|           <p className="ap-note" id="tema-status" role="status">{tema === 'claro' ? 'Claro selecionado — vale só neste aparelho.' : 'Escuro selecionado (padrão) — vale só neste aparelho.'}</p>
```

- `nomeOrigem` cai em «Mesa» quando `origem === 'campanha'` (configurações) — o único «Mesa» que já existe hoje, por fallback (:21).

## 6 · Configurações da campanha — `app\web\src\screens\Campanha.jsx` (recortes)

```jsx
2| import { CampaignShell } from '../components/Shells.jsx'
…
35| function SubCampanha({ ativo }) {
36|   const camp = useCampanha()
37|   return (
38|     <SubAbas grupo="Campanha" ativo={ativo} itens={[
39|       { id: 'membros', nome: 'Membros', href: '/c/' + camp.cid + '/campanha' },
40|       { id: 'convites', nome: 'Convites', href: '/c/' + camp.cid + '/campanha/convites' },
41|       { id: 'ajustes', nome: 'Ajustes', href: '/c/' + camp.cid + '/campanha/ajustes' },
42|     ]} />
43|   )
44| }
…
209|   if (camp.carregando && !c) return <CampaignShell aba="campanha"><SubCampanha ativo="membros" />…
212|       <CampaignShell aba="campanha">
213|         <SubCampanha ativo="membros" />
…
225|     <CampaignShell aba="campanha">
226|       {gm ? <SubCampanha ativo="membros" /> : null}
…
537|   if (camp.carregando && !camp.campanha) return <CampaignShell aba="campanha"><SubCampanha ativo="convites" />…
540|     <CampaignShell aba="campanha">
541|       <SubCampanha ativo="convites" />
…
685|       <CampaignShell aba="campanha">
686|         <SubCampanha ativo="ajustes" />
…
693|   if (!c) return <CampaignShell aba="campanha"><SubCampanha ativo="ajustes" />…
740|     <CampaignShell aba="campanha">
741|       <SubCampanha ativo="ajustes" />
…
769|       <p className="ap-nota">Tema não é ajuste de campanha: a aparência (Escuro | Claro) é do dispositivo e vive em <Link to={'/c/' + camp.cid + '/ajuda'}>Ajuda → Este dispositivo</Link>.</p>
```

- Nenhum `VoltarLink`/«Mesa» em `Campanha.jsx` (`grep -c VoltarLink` = 0).

## 7 · `AuthShell` — `components\auth.jsx:16–27` e `styles\auth.css:33–46`

```jsx
16|   return (
17|     <div className="ms-auth">
18|       <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
19|       <header className="ms-auth-topo">
20|         <Link className="ms-auth-topo__marca" to="/" aria-label="Mestral — início">
21|           <svg className="ms-auth-topo__simbolo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-dado"></use></svg>
22|           <span className="ms-auth-topo__nome">Mestral</span>
23|         </Link>
24|         <BotaoTema />
25|       </header>
26|       <main className="ms-auth__principal" id="conteudo">
27|         <div className={'ms-auth__cartao' + (largo ? ' ms-auth__cartao--largo' : '')}>
```

```css
33|/* C24 · tela + cartão de auth */
34|.ms-auth{ display: flex; flex-direction: column; min-height: 100dvh; background: var(--cor-fundo); color: var(--cor-texto); container-type: inline-size; }
35|.ms-auth-topo{
36|  display: flex; align-items: center; justify-content: space-between; gap: var(--esp-3);
37|  min-height: var(--altura-cabecalho); padding: 0 var(--esp-4);
38|  background: var(--cor-fundo); border-bottom: 1px solid var(--cor-linha);
39|}
40|.ms-auth-topo__marca{ display: inline-flex; align-items: center; gap: var(--esp-2); min-height: var(--alvo-min); color: var(--cor-texto); text-decoration: none; }
…
43|.ms-auth-topo .pub-tema{ margin-left: auto; color: var(--cor-texto-2); }
44|.ms-auth__principal{ flex: 1 1 auto; width: 100%; padding: var(--esp-4); }
```

- `.ms-auth` sem `flex:1 1 0`, sem `min-height:0`, sem `overflow-y`; `.ms-auth__principal` sem `min-height:0`/`overflow-y`; `.ms-auth-topo` sem `flex:none`.

## 8 · Altura/overflow do layout — `styles\app.css` (recortes)

```css
6|html, body{ height: 100%; margin: 0; }
7|html{ -webkit-text-size-adjust: 100%; }
8|body{
9|  display: flex; flex-direction: column; overflow: hidden;
…
14|body > #app{ flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; }
15|body{ height: var(--vvh, 100dvh); }
…
33|.app{ flex: 1 1 0; min-height: 0; height: 100%; display: flex; flex-direction: column; background: var(--cor-fundo); }
34|.pub-cab{
35|  flex: none; display: flex; align-items: center; gap: 8px; min-height: calc(var(--altura-cabecalho) + env(safe-area-inset-top, 0px));
…
42|.pub-corpo{ flex: 1 1 0; min-height: 0; overflow-y: auto; padding: 20px 16px calc(28px + env(safe-area-inset-bottom, 0px)); }
43|.pub-col{ width: 100%; max-width: 560px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
…
47|.app-cab{
48|  flex: none; display: flex; align-items: center; gap: 6px;
49|  min-height: calc(var(--altura-cabecalho) + env(safe-area-inset-top, 0px));
…
53|.app-cab .ms-btn{ flex: none; min-width: 44px; }
54|.app-cab__voltar{ text-decoration: none; padding: 0 8px; }
55|.app-cab__voltar-t{ display: none; }
56|.app-cab__t{ flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; padding: 2px 0; }
57|.app-cab__t b{ font-family: var(--fonte-titulo); font-size: var(--t-lg); line-height: 1.15; font-weight: var(--peso-maximo); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
…
64|.app-corpo{
65|  flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
66|  padding: 12px 16px calc(20px + env(safe-area-inset-bottom, 0px)); scroll-padding-bottom: 120px;
67|}
…
72|.app-subabas{ position: sticky; top: 0; z-index: 3; margin: 0 -16px; padding: 0 8px; background: var(--cor-fundo); overflow-x: auto; overflow-y: hidden; border-bottom: 1px solid var(--cor-linha); scrollbar-width: none; }
…
91|.app-corpo.mesa-corpo{ padding: 0; overflow: hidden; display: flex; flex-direction: column; scroll-padding-bottom: 0; }
…
102|.mesa-feed{ flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; padding: 12px 16px 10px; display: flex; flex-direction: column; gap: 8px; }
…
123|.ms-dialogo{ max-height: calc(var(--vvh, 100dvh) - 16px); }
124|.ms-dialogo__caixa{ max-height: calc(var(--vvh, 100dvh) - 16px); overflow: hidden; }
125|.ms-dialogo__corpo{ display: flex; flex-direction: column; gap: 12px; min-height: 0; overflow-y: auto; padding-right: 2px; }
…
157|.voltar-link{ display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; min-height: 44px; padding: 0 10px 0 4px; background: transparent; border: 0; border-radius: var(--raio-sm); color: var(--cor-texto-2); font-family: var(--fonte-ui); font-size: var(--t-sm); font-weight: var(--peso-medio); text-decoration: underline; text-underline-offset: 3px; }
…
427|html.tema-trocando *, html.tema-trocando *::before, html.tema-trocando *::after{ transition: none !important; }
…
469|.pub-tema{ flex: none; margin-left: 4px; }
```

## 9 · Tema — `app\web\src\theme.js` (completo, 1–34)

```js
1|/* Tema (ADR-0009): escuro é padrão; claro só por escolha neste dispositivo.
2|   Aplicado antes do paint por /tema.js no <head> (script externo — CSP sem inline). */
4|export const TEMA_KEY = 'mestral.tema'
6|export function lerTemaSalvo() {
7|  try { return localStorage.getItem(TEMA_KEY) === 'claro' ? 'claro' : 'escuro' } catch { return 'escuro' }
8|}
10|export const THEME_COLOR = { escuro: '#12100d', claro: '#ece3d0' }
12|export function aplicarTema(t) {
13|  const raiz = document.documentElement
14|  if (t === 'claro') raiz.setAttribute('data-tema', 'claro')
15|  else raiz.removeAttribute('data-tema')
16|  /* LA-16: o meta theme-color acompanha o tema (escuro #12100d ↔ claro #ece3d0). */
17|  try {
18|    const meta = document.querySelector('meta[name="theme-color"]')
19|    if (meta) meta.setAttribute('content', t === 'claro' ? THEME_COLOR.claro : THEME_COLOR.escuro)
20|  } catch { /* ignora */ }
21|}
23|export function definirTema(t) {
24|  const valor = t === 'claro' ? 'claro' : 'escuro'
25|  try { localStorage.setItem(TEMA_KEY, valor) } catch { /* ignora */ }
26|  document.documentElement.classList.add('tema-trocando')
27|  aplicarTema(valor)
28|  setTimeout(() => document.documentElement.classList.remove('tema-trocando'), 320)
29|  return valor
30|}
32|export function temaAtual() {
33|  return document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'escuro'
34|}
```

## 10 · Papel durante o carregamento — `context\CampaignContext.jsx:40, 54–60`

```js
40|    carregando: true, erro: null, campanha: null, membros: [], personagens: [], combate: null,
…
54|  const papel = useMemo(() => {
55|    const m = estado.membros.find((x) => x.userId === uid)
56|    return m?.role || null
57|  }, [estado.membros, uid])
58|  const gm = papel === 'gm'
```

## 11 · Scroll por rota e origem da Ajuda — `App.jsx:162–165, 178–180`

```jsx
162|  useEffect(() => {
163|    window.scrollTo(0, 0)
164|    const feed = document.getElementById('feed-mesa')
165|    if (feed) feed.scrollTop = feed.scrollHeight
…
178|    if (rota.nome === 'campanha-shell' && rota.aba && rota.aba !== 'ajuda') {
179|      try { sessionStorage.setItem('mestral.ajuda.origem', rota.aba) } catch { /* ignora */ }
180|    }
```

## 12 · Guarda de rota do jogador — `router.js:165–177` (recorte)

```js
165|  if (r.nome === 'campanha-shell') {
166|    const c = campanhas.find((x) => x.id === r.cid)
…
169|    const gm = c.role === 'gm'
170|    const rotaGm = (r.aba === 'campanha' && !!r.sub)
171|      || (r.aba === 'biblioteca' && r.sub === 'minha')
172|      || (r.aba === 'caderno' && r.sub === 'notas' && r.sub2 === 'nova')
173|      || (r.aba === 'caderno' && r.sub === 'sessoes' && r.sub2 === 'nova')
174|      || (r.aba === 'caderno' && r.sub === 'sessoes' && r.sub3 === 'editar')
175|      || (r.aba === 'combate' && r.sub === 'iniciar')
176|    if (!gm && rotaGm) return { para: '/c/' + r.cid + '/mesa', aviso: { titulo: 'Só o mestre da mesa faz isso.', texto: 'Peça ao mestre da sua mesa.', tipo: 'aviso' } }
177|    return null
178|  }
```

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Onde cada trecho é interpretado (inventário)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Interpretação dos trechos 7, 8 e 11 (rolagem)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\01-fontes-lidas.md
 -> Lista completa de fontes e linhas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\icones-topo-atuais-2x.png
 -> Print dos símbolos 1 (engrenagem × sol) lado a lado
```
